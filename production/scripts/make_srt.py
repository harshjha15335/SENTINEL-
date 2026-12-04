"""Build exports/SENTINEL_Reel_Captions.srt from timeline.json (dialogue lines + narrator lines).
Usage: python make_srt.py timeline.json out.srt"""
import json, sys
tl = json.load(open(sys.argv[1]))
cues = []
for d in tl['dialogue']:
    for a, b, text in d['lines']:
        t0 = d['at'] + a - d['srcStart']
        cues.append([t0, t0 + (b - a) + 0.25, f"{d['speaker'].upper()}: {text}"])
for n in tl['narration']:
    cues.append([n['at'], n['at'] + n['dur'] + 0.3, f"NARRATOR: {n['text']}"])
cues.sort()
for c, nxt in zip(cues, cues[1:]):
    c[1] = min(c[1], nxt[0] - 0.04)
ts = lambda t: f"{int(t//3600):02d}:{int(t%3600//60):02d}:{int(t%60):02d},{int(round(t%1*1000)) % 1000:03d}"
with open(sys.argv[2], 'w') as f:
    for i, (a, b, t) in enumerate(cues, 1):
        f.write(f"{i}\n{ts(a)} --> {ts(b)}\n{t}\n\n")
print(len(cues), 'cues')
