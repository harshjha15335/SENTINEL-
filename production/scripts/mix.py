"""Final audio mix: original Gemini dialogue + procedural score + SFX, with ducking.
Usage: python mix.py timeline.json processed_dir stems_dir out.wav
"""
import json, subprocess, sys, numpy as np
from scipy.io import wavfile
SR = 48000
TL = json.load(open(sys.argv[1])); PROC, STEMS, OUT = sys.argv[2], sys.argv[3], sys.argv[4]
N = int(TL['duration'] * SR)

def load(path, ss, dur):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(ss), '-t', str(dur), '-i', path, '-f', 's16le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.int16).reshape(-1, 2).astype(float) / 32768
def rd(p):
    sr, x = wavfile.read(p); x = x.astype(float) / 32768; return x[:N] if len(x) >= N else np.vstack([x, np.zeros((N - len(x), 2))])

dia = np.zeros((N, 2)); duck = np.zeros(N)
for d in TL['dialogue']:
    for a, b, _ in d['lines']:
        pre, post = 0.35, 0.45  # handles so breaths/room tone bridge the cut
        ss = max(d['srcStart'], a - pre); seg = load(f"{PROC}/{d['src']}", ss, (b + post) - ss)
        at = d['at'] + (ss - d['srcStart']); i = int(at * SR); j = min(N, i + len(seg)); seg = seg[: j - i]
        fade = int(0.06 * SR); env = np.ones(len(seg)); env[:fade] = np.linspace(0, 1, fade); env[-fade:] = np.linspace(1, 0, fade)
        dia[i:j] += seg * env[:, None] * 1.6
        k0, k1 = int((d['at'] + a - d['srcStart'] - 0.25) * SR), int((d['at'] + b - d['srcStart'] + 0.3) * SR)
        duck[max(0, k0):min(N, k1)] = 1
# narrator voiceover (offline TTS, see reports); 'file' is relative to assets/audio
import os
NAR_DIR = os.path.join(os.path.dirname(os.path.abspath(OUT)))
for n in TL.get('narration', []):
    seg = load(os.path.join(NAR_DIR, n['file']), 0, n['dur'] + 0.1)
    i = int(n['at'] * SR); j = min(N, i + len(seg)); seg = seg[: j - i]
    fade = int(0.03 * SR); env = np.ones(len(seg)); env[:fade] = np.linspace(0, 1, fade); env[-fade:] = np.linspace(1, 0, fade)
    dia[i:j] += seg * env[:, None] * n.get('gain', 1.9)
    duck[max(0, int((n['at'] - 0.25) * SR)):min(N, int((n['at'] + n['dur'] + 0.3) * SR))] = 1
# smooth duck envelope (attack 120 ms, release 400 ms)
sm = np.zeros(N); v = 0.0; a_c, r_c = np.exp(-1 / (0.12 * SR)), np.exp(-1 / (0.4 * SR))
for n in range(0, N, 32):
    tgt = duck[n]; c = a_c if tgt > v else r_c
    for _ in range(32): v = tgt + (v - tgt) * c
    sm[n:n + 32] = v
music, sfx = rd(f'{STEMS}/music.wav'), rd(f'{STEMS}/sfx.wav')
gain_m = 0.62 * (1 - 0.62 * sm)  # ~ -8 dB under dialogue
mix = music * gain_m[:, None] + sfx * 0.7 + dia
peak = np.abs(mix).max(); mix = mix / peak * 0.89 if peak > 0.89 else mix
tmp = OUT.replace('.wav', '_pre.wav'); wavfile.write(tmp, SR, (mix * 32767).astype(np.int16))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:linear=true:print_format=summary', '-ar', str(SR), OUT], check=True)
print('mixed', OUT)
