import sys, json
from faster_whisper import WhisperModel
m = WhisperModel("small", device="cpu", compute_type="int8")
out = {}
for f in sys.argv[1:]:
    segs, info = m.transcribe(__import__("faster_whisper").decode_audio.__globals__["np"].frombuffer(open(f,"rb").read()[44:],dtype="int16").astype("float32")/32768.0, word_timestamps=True, language="en")
    out[f] = [dict(s=round(s.start,2), e=round(s.end,2), t=s.text.strip(), words=[(round(w.start,2),round(w.end,2),w.word) for w in s.words]) for s in segs]
    for s in out[f]: print(f.split('/')[-1], s['s'], s['e'], s['t'])
json.dump(out, open(sys.argv[0].replace('transcribe.py','transcripts.json'),'w'), indent=1)
