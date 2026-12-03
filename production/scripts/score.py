"""Original procedural score + sound design for the SENTINEL reel (no third-party audio).

Writes 48 kHz stereo stems: music.wav, sfx.wav. Cue times come from remotion/src/timeline.json.
Musical arc: tension -> warm groove -> unease -> anxiety -> hope -> riser/impact -> product groove ->
technical build -> drive -> breakdown -> final resolve.
"""
import json, sys, numpy as np
from scipy.signal import fftconvolve, butter, sosfilt
from scipy.io import wavfile

SR = 48000
TL = json.load(open(sys.argv[1]))
OUT = sys.argv[2]
DUR = TL['duration']
N = int(DUR * SR) + SR
rng = np.random.default_rng(2026)

def buf(): return np.zeros((N, 2))
def t_(d): return np.arange(int(d * SR)) / SR
def env_adsr(n, a=0.01, d=0.1, s=0.7, r=0.2):
    e = np.ones(n) * s; A, D, R = int(a * SR), int(d * SR), int(r * SR)
    A = min(A, n); e[:A] = np.linspace(0, 1, A); D2 = min(D, n - A); e[A:A + D2] = np.linspace(1, s, D2)
    if R < n: e[-R:] *= np.linspace(1, 0, R)
    return e
def lp(x, f, order=2): return sosfilt(butter(order, min(f, SR / 2 - 100) / (SR / 2), 'low', output='sos'), x)
def hp(x, f, order=2): return sosfilt(butter(order, f / (SR / 2), 'high', output='sos'), x)
def bp(x, lo, hi): return sosfilt(butter(2, [lo / (SR / 2), min(hi, SR / 2 - 100) / (SR / 2)], 'band', output='sos'), x)
def place(b, sig, at, gain=1.0, pan=0.0):
    i = int(at * SR)
    if i >= N: return
    if sig.ndim == 1: sig = np.stack([sig * (1 - max(0, pan)), sig * (1 + min(0, pan))], 1)
    j = min(N, i + len(sig)); b[i:j] += sig[: j - i] * gain
def saw(f, d, voices=1, det=0.0):
    t = t_(d); x = np.zeros_like(t)
    for v in range(voices):
        ff = f * (1 + det * (v - (voices - 1) / 2)); ph = rng.random()
        x += 2 * ((t * ff + ph) % 1) - 1
    return x / voices
def midi(n): return 440 * 2 ** ((n - 69) / 12)
def reverb(x, decay=2.2, mix=0.3, pre=0.02):
    n = int(decay * SR); ir = rng.standard_normal((n, 2)) * np.exp(-np.linspace(0, 7, n))[:, None]
    ir[:, 0] = lp(ir[:, 0], 7000); ir[:, 1] = lp(ir[:, 1], 7000); ir = np.vstack([np.zeros((int(pre * SR), 2)), ir])
    wet = np.stack([fftconvolve(x[:, 0], ir[:, 0])[: len(x)], fftconvolve(x[:, 1], ir[:, 1])[: len(x)]], 1)
    wet /= (np.abs(wet).max() + 1e-9) / (np.abs(x).max() + 1e-9)
    return x * (1 - mix) + wet * mix

# ---------------- instruments ----------------
def kick(g=1.0):
    t = t_(0.45); f = 45 + 95 * np.exp(-t * 28); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7.5)
    x[:200] += rng.standard_normal(200) * 0.3 * np.linspace(1, 0, 200); return np.tanh(x * 1.6) * g
def clap():
    x = np.zeros(int(0.35 * SR))
    for k, o in enumerate([0, 0.011, 0.022]):
        n = rng.standard_normal(int(0.3 * SR)) * np.exp(-t_(0.3) * (30 if k < 2 else 13)); i = int(o * SR); x[i:i + len(n)] += n[: len(x) - i]
    return bp(x, 900, 5000) * 0.6
def hat(open_=False):
    d = 0.22 if open_ else 0.05; return hp(rng.standard_normal(int(d * SR)), 7000) * np.exp(-t_(d) * (14 if open_ else 70)) * 0.35
def bass(n, d):
    t = t_(d); f = midi(n); x = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t)
    return np.tanh(1.4 * x) * env_adsr(len(t), 0.005, 0.08, 0.8, 0.06) * 0.5
def pluck(n, d=0.5, bright=3500):
    x = saw(midi(n), d, 2, 0.004) * np.exp(-t_(d) * 6); return lp(x, bright) * 0.5
def pad(notes, d, cutoff=1600, a=1.2, r=1.5):
    x = sum(saw(midi(n), d, 5, 0.006) for n in notes) / len(notes); x = lp(x, cutoff, 2)
    return x * env_adsr(len(x), a, 0.5, 0.85, r) * 0.5
def tick(): return hp(rng.standard_normal(int(0.02 * SR)), 4000) * np.exp(-t_(0.02) * 200) * 0.5
def heartbeat():
    def th(): t = t_(0.25); return np.sin(2 * np.pi * (40 + 30 * np.exp(-t * 30)) * t) * np.exp(-t * 16)
    x = np.zeros(int(0.6 * SR)); a = th(); x[: len(a)] += a; i = int(0.22 * SR); x[i:i + len(a)] += a * 0.7; return x
def riser(d, f0=200, f1=4000):
    t = t_(d); k = t / d; noise = rng.standard_normal(len(t)); out = np.zeros(len(t)); seg = 2048
    for s in range(0, len(t), seg):
        c = f0 * (f1 / f0) ** k[s]; out[s:s + seg] = bp(noise[s:s + seg + 0], max(60, c * 0.7), c * 1.4)[: len(out[s:s + seg])]
    tone = saw(1, d) * 0; fsweep = 110 * (8 ** (k ** 2)); tone = np.sin(2 * np.pi * np.cumsum(fsweep) / SR) * 0.25
    return (out * 0.7 + tone) * (k ** 2.2)
def impact():
    t = t_(3.5); boom = np.sin(2 * np.pi * np.cumsum(30 + 50 * np.exp(-t * 4)) / SR) * np.exp(-t * 1.4)
    crash = hp(rng.standard_normal(len(t)), 2500) * np.exp(-t * 2.2) * 0.35
    return np.tanh(boom * 1.8) * 0.9 + crash
def whoosh(d=0.7, f0=300, f1=3000, rev=False):
    t = t_(d); k = t / d; e = np.sin(np.pi * k) ** 2; noise = rng.standard_normal(len(t)); out = np.zeros(len(t)); seg = 1024
    for s in range(0, len(t), seg):
        c = f0 * (f1 / f0) ** (1 - k[s] if rev else k[s]); out[s:s + seg] = bp(noise[s:s + seg], c * 0.6, c * 1.6)[: len(out[s:s + seg])]
    return out * e * 0.8
def tape_rewind(d):
    t = t_(d); f = 900 * (1 + 3 * t / d); x = np.sin(2 * np.pi * np.cumsum(f) / SR + 3 * np.sin(2 * np.pi * 37 * t)) * 0.25
    return (x + bp(rng.standard_normal(len(t)), 1500, 6000) * 0.35) * np.sin(np.pi * t / d) ** 0.5
def shimmer(root=81, d=2.5):
    x = np.zeros(int(d * SR))
    for i, n in enumerate([0, 7, 12, 16, 19, 24]):
        s = np.sin(2 * np.pi * midi(root + n) * t_(d - i * 0.07)) * np.exp(-t_(d - i * 0.07) * 1.6) * 0.12; j = int(i * 0.07 * SR); x[j:j + len(s)] += s
    return x
def ui_click(): t = t_(0.06); return (np.sin(2 * np.pi * 2400 * t) * np.exp(-t * 90) + hp(rng.standard_normal(len(t)), 5000) * np.exp(-t * 160) * 0.4) * 0.35
def count_tick(): t = t_(0.03); return np.sin(2 * np.pi * 3200 * t) * np.exp(-t * 180) * 0.25

music, sfx = buf(), buf()
cue = TL['cues']; BEAT = 60 / TL['bpm']

# 0. Hook tension: low drone + heartbeat
d = cue['rewind']; dr = lp(saw(midi(33), d + 0.5, 6, 0.01), 400) * env_adsr(int((d + 0.5) * SR), 0.6, 0.2, 0.9, 0.5) * 0.55
place(music, dr, 0.0, 1.3)
for k in np.arange(0.35, d - 0.2, 1.1): place(music, heartbeat(), k, 0.9)
place(music, pad([57, 60, 63], d, 900, 1.0, 0.4), 0.0, 0.25)
# 1. Rewind
place(sfx, tape_rewind(cue['order'] - cue['rewind']), cue['rewind'], 0.7)
# 2. Warm groove (order) : Am9 -> Fmaj7 arpeggio, soft kick
s, e = cue['order'], cue['phone']
arp = [57, 60, 64, 67, 71, 67, 64, 60]; arp2 = [53, 57, 60, 64, 69, 64, 60, 57]
b = 0; tt = s
while tt < e - 0.05:
    seq = arp if (b // 8) % 2 == 0 else arp2; place(music, pluck(seq[b % 8] + 12, 0.5, 4200), tt, 0.32, pan=0.3 * np.sin(b))
    if b % 2 == 0: place(music, kick(0.45), tt, 0.5)
    if b % 4 == 2: place(music, hat(), tt, 0.4)
    tt += BEAT / 2; b += 1
place(music, pad([57, 64, 67, 71], e - s, 1400, 0.8, 0.6), s, 0.22)
# 3. Phone signals: unease - detuned drone, ticks
s, e = cue['phone'], cue['receipts']
place(music, lp(saw(midi(45), e - s + 0.4, 6, 0.03), 700) * env_adsr(int((e - s + 0.4) * SR), 0.4, 0.2, 0.9, 0.3) * 0.4, s, 0.9)
for k in np.arange(s, e, BEAT / 2): place(music, tick(), k, 0.5)
# 4. Receipts: anxious pulse 8ths + clock
s, e = cue['receipts'], cue['arjun']
tt = s; b = 0
while tt < e - 0.05:
    place(music, bass(33 if (b // 8) % 2 == 0 else 29, BEAT / 2 * 0.9), tt, 0.55)
    place(music, tick(), tt, 0.35 if b % 2 else 0.6)
    tt += BEAT / 2; b += 1
place(music, pad([45, 48, 52], e - s, 900, 1.5, 1.0), s, 0.3)
# 5. Arjun: hope - pad opens, gentle plucks (C major add9)
s, e = cue['arjun'], cue['screen']
place(music, pad([48, 55, 60, 64, 67, 74], e - s + 1.0, 2600, 1.0, 1.0), s, 0.85)
for k in np.arange(s + 3 * BEAT * 4 / 2, e, BEAT): place(music, kick(0.35), k, 0.35)
for i, n in enumerate([72, 76, 79, 83, 79, 76, 74, 79, 84, 79, 76, 72]): place(music, pluck(n, 0.8, 5000), s + 0.6 + i * BEAT, 0.55, pan=0.4 * np.sin(i))
# 6. Screen insert: riser into impact
s, imp = cue['screen'], cue['logo']
place(sfx, riser(imp - s, 150, 6000), s, 0.55)
place(sfx, whoosh(0.5, 4000, 300, rev=False)[::-1], imp - 0.5, 0.5)
place(sfx, impact(), imp, 0.95); place(music, shimmer(81, 3.0), imp + 0.15, 0.9)
place(music, pad([45, 52, 57, 60, 64, 71], cue['product'] - imp + 0.6, 2000, 0.05, 1.0), imp, 0.35)

# 7-9. Main groove: product -> intelligence -> control
prog = [(53, [53, 57, 60, 64]), (55, [55, 59, 62, 67]), (57, [57, 60, 64, 67]), (52, [52, 55, 59, 64])]  # Fmaj7 G Am Em
def groove(s, e, level, arp16=False, half=False, intro=0):
    bar = BEAT * 4; tt = s; bi = 0
    while tt < e - 0.05:
        root, ch = prog[bi % 4]; L = min(bar, e - tt)
        place(music, pad([n + 12 for n in ch], L + 0.3, 1800 + 900 * level, 0.08, 0.3), tt, 0.16 + 0.04 * level)
        for q in range(4):
            bt = tt + q * BEAT
            if bt >= e: break
            nok = bi < intro or bi % 8 == 7
            if (not half or q in (0, 2)) and not nok: place(music, kick(0.9), bt, 0.62)
            if (q in (1, 3) and not half) or (half and q == 2): place(music, clap(), bt, 0.42)
            for h in range(2 if not arp16 else 4):
                place(music, hat(open_=(h == 1 and not arp16 and q == 3)), bt + h * BEAT / (2 if not arp16 else 4), 0.28 if h % 2 else 0.2)
            for h in range(2): place(music, bass(root - 12 + (7 if (q == 3 and h == 1) else 0), BEAT / 2 * 0.85), bt + h * BEAT / 2, 0.5)
            if arp16:
                for h in range(4): place(music, pluck(ch[(q * 4 + h) % 4] + 24, 0.25, 6000), bt + h * BEAT / 4, 0.12, pan=0.5 * np.sin(q * 4 + h))
            elif q in (0, 2): place(music, pluck(ch[(q // 2 + bi) % 4] + 24, 0.6, 4500), bt + BEAT / 2, 0.16, pan=0.3)
        tt += bar; bi += 1
groove(cue['product'], cue['intel'], 0.5, intro=2)
groove(cue['intel'], cue['control'], 1.0, arp16=True)
place(sfx, riser(2.4, 300, 5000), cue['control'] - 2.4, 0.35)
place(sfx, impact() * 0.6, cue['control'], 0.6)
groove(cue['control'], cue['final'], 1.0, half=True)
# 10. Breakdown + final resolve
s, e = cue['final'], cue['endcard']
place(music, pad([53, 57, 60, 64, 67], e - s + 0.8, 1800, 0.3, 1.0), s, 0.35)
for i, n in enumerate([72, 76, 79, 81, 79, 76]): place(music, pluck(n, 0.9, 4500), s + 0.3 + i * BEAT * 0.75, 0.2)
place(sfx, whoosh(0.6, 400, 5000), cue['endcard'] - 0.55, 0.4)
place(sfx, impact() * 0.75, cue['endcard'], 0.7); place(music, shimmer(84, 3.5), cue['endcard'] + 0.1, 0.9)
place(music, pad([45, 52, 57, 60, 64, 71, 76], DUR - cue['endcard'] + 0.5, 2200, 0.05, 2.5), cue['endcard'], 0.42)

# Transition + UI sfx from timeline
for w in TL['whooshes']: place(sfx, whoosh(w.get('d', 0.6), w.get('f0', 300), w.get('f1', 3500), w.get('rev', False)), w['t'] - w.get('d', 0.6) * 0.6, w.get('g', 0.45), pan=w.get('pan', 0))
for c in TL['clicks']: place(sfx, ui_click(), c, 0.5)
for c in TL.get('ticks', []): place(sfx, count_tick(), c, 0.6)

music = reverb(music, 2.4, 0.22); sfx = reverb(sfx, 1.8, 0.18)
music = music[: int(DUR * SR)]; sfx = sfx[: int(DUR * SR)]
fade = int(1.8 * SR); music[-fade:] *= np.linspace(1, 0, fade)[:, None] ** 1.5; sfx[-fade:] *= np.linspace(1, 0, fade)[:, None] ** 1.5
for name, x in (('music', music), ('sfx', sfx)):
    x = x / (np.abs(x).max() + 1e-9) * 0.89
    wavfile.write(f'{OUT}/{name}.wav', SR, (x * 32767).astype(np.int16))
print('ok', DUR)
