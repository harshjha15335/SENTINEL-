"""Track the blank monitor's four corners in the Arjun clip (per frame) for the screen-insert reveal."""
import subprocess, json, sys, numpy as np, cv2
from PIL import Image, ImageDraw
src, out, dbg = sys.argv[1], sys.argv[2], sys.argv[3]
W, H, FPS = 720, 1280, 24
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
n = len(raw) // (W * H * 3); frames = np.frombuffer(raw, np.uint8).reshape(n, H, W, 3).astype(int)
res = []
for i in range(n):
    f = frames[i]; r, g, b = f[..., 0], f[..., 1], f[..., 2]
    lum = (r * 299 + g * 587 + b * 114) // 1000
    m = ((lum > 38) & (lum < 105) & (b > g + 2) & (b > r - 30)).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)); m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8))
    k, lab, st, _ = cv2.connectedComponentsWithStats(m)
    if k < 2: res.append(None); continue
    j = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA])); M = lab == j
    cols = np.nonzero(M.sum(0) > 40)[0]; rows = np.nonzero(M.sum(1) > 40)[0]
    if len(cols) < 100 or len(rows) < 100: res.append(None); continue
    def fit(a, v):  # robust line v = p0*a + p1 with iterative trimming
        keep = np.ones(len(a), bool)
        for _ in range(6):
            pp = np.polyfit(a[keep], v[keep], 1); e = np.abs(np.polyval(pp, a) - v); keep = e < max(2.0, np.percentile(e[keep], 60) * 2)
        return pp
    top = np.array([np.argmax(M[:, c]) for c in cols]); bot = np.array([H - 1 - np.argmax(M[::-1, c]) for c in cols])
    left = np.array([np.argmax(M[r, :]) for r in rows]); right = np.array([W - 1 - np.argmax(M[r, ::-1]) for r in rows])
    T = fit(cols, top); B = fit(cols, bot); Lf = fit(rows, left); R = fit(rows, right)
    def inter(hl, vl):  # y = hl0*x+hl1 ; x = vl0*y+vl1
        y = (hl[0] * vl[1] + hl[1]) / (1 - hl[0] * vl[0]); return (vl[0] * y + vl[1], y)
    tl, tr, br, bl = inter(T, Lf), inter(T, R), inter(B, R), inter(B, Lf)
    res.append(dict(t=round(i / FPS, 4), area=int(M.sum()), q=[[round(v, 1) for v in p] for p in (tl, tr, br, bl)]))
json.dump(res, open(out, 'w'))
for t in (6.5, 7.5, 8.5, 9.9):
    i = int(t * FPS); im = Image.fromarray(frames[i].astype(np.uint8)); d = ImageDraw.Draw(im)
    if res[i]: d.polygon([tuple(p) for p in res[i]['q']], outline=(0, 255, 0), width=3)
    im.resize((360, 640)).save(f'{dbg}_{t}.png')
print([(r['t'], r['area'], r['q']) for r in res[::24] if r])
