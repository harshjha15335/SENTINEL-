import json, sys, numpy as np, subprocess
from PIL import Image, ImageDraw
d = [r for r in json.load(open(sys.argv[1])) if r and 8.0 <= r['t'] <= 10.1]
t = np.array([r['t'] for r in d]); Q = np.array([r['q'] for r in d])  # n,4,2
fit = np.zeros((4, 2, 3))
for c in range(4):
    for k in range(2):
        v = Q[:, c, k]; keep = np.ones(len(t), bool)
        for _ in range(5):
            p = np.polyfit(t[keep], v[keep], 2); e = np.abs(np.polyval(p, t) - v); keep = e < max(1.5, np.percentile(e, 70) * 1.5)
        fit[c, k] = p
out = []
for i in range(int(7.3 * 24), int(10.03 * 24) + 1):
    tt = i / 24; out.append(dict(t=round(tt, 4), q=[[round(float(np.polyval(fit[c, k], tt)) * 1.5, 1) for k in range(2)] for c in range(4)]))
json.dump(dict(note='corners in 1080x1920 space, order TL,TR,BR,BL; source clip time t (s)', frames=out), open(sys.argv[2], 'w'))
for tt in (7.6, 8.2, 9.0, 9.9):
    fr = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(tt), '-i', sys.argv[3], '-frames:v', '1', '-f', 'image2pipe', '-vcodec', 'png', '-'], capture_output=True).stdout
    open('/tmp/claude-0/-home-user-SENTINEL-/875176bf-5000-5d8f-ac17-9f995c4ac681/scratchpad/f.png', 'wb').write(fr)
    im = Image.open('/tmp/claude-0/-home-user-SENTINEL-/875176bf-5000-5d8f-ac17-9f995c4ac681/scratchpad/f.png').convert('RGB'); dr = ImageDraw.Draw(im)
    q = [tuple(np.array([np.polyval(fit[c, k], tt) for k in range(2)])) for c in range(4)]; dr.polygon(q, outline=(0, 255, 0), width=2)
    im.resize((360, 640)).save(f'{sys.argv[4]}_{tt}.png')
