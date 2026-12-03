// Real-browser recorder: CDP screencast frames + in-page cursor + eased scroll.
const { chromium } = require('playwright');
const fs = require('fs'); const path = require('path'); const { execFileSync } = require('child_process');
const SLOW = Number(process.env.SLOW || 2.5);
const W = ms => ms * SLOW;
const BASE = 'https://sentinel-v2-staging.onrender.com';
const CURSOR = `(() => { if (window.__cur) return; const mk = () => { if (!document.body) return setTimeout(mk, 50);
  const c = document.createElement('div'); window.__cur = c;
  c.style.cssText = 'position:fixed;left:0;top:0;width:22px;height:22px;z-index:2147483647;pointer-events:none;transform:translate(-100px,-100px);transition:width .15s,height .15s;';
  c.innerHTML = '<svg viewBox="0 0 24 24" width="100%" height="100%"><path d="M4 2l15 9-6.5 1.5L9 19z" fill="#fff" stroke="#3b1f8f" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  const r = document.createElement('div'); r.style.cssText='position:fixed;left:0;top:0;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;border:2px solid rgba(124,77,255,.9);background:rgba(124,77,255,.15);z-index:2147483646;pointer-events:none;opacity:0;transform:scale(.3);transition:opacity .35s, transform .35s;';
  document.body.appendChild(c); document.body.appendChild(r);
  addEventListener('mousemove', e => { c.style.transform = 'translate(' + (e.clientX-3) + 'px,' + (e.clientY-2) + 'px)'; r.style.left=e.clientX+'px'; r.style.top=e.clientY+'px'; }, true);
  addEventListener('mousedown', () => { r.style.transition='none'; r.style.opacity='1'; r.style.transform='scale(.3)'; requestAnimationFrame(()=>{ r.style.transition='opacity .45s, transform .45s'; r.style.opacity='0'; r.style.transform='scale(1.4)'; }); }, true);
}; mk(); })();`;
async function setup({ mobile = false, state = true } = {}) {
  const b = await chromium.launch({ args: ['--hide-scrollbars'] });
  const opts = mobile ? { viewport: { width: 432, height: 768 }, deviceScaleFactor: 2.5 }
                      : { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1.5 };
  if (state && fs.existsSync(path.join(__dirname, '../website-recordings/explore/state.json'))) opts.storageState = path.join(__dirname, '../website-recordings/explore/state.json');
  const ctx = await b.newContext(opts); await ctx.addInitScript(CURSOR);
  await ctx.addInitScript(() => { const s = document.createElement('style'); s.textContent = '::-webkit-scrollbar{display:none}'; document.documentElement.appendChild(s); });
  const page = await ctx.newPage(); page.__cdp = await ctx.newCDPSession(page); await page.__cdp.send('Animation.enable'); page.__pos = { x: opts.viewport.width / 2, y: opts.viewport.height / 2 };
  return { b, ctx, page, vw: opts.viewport.width, vh: opts.viewport.height, mw: Math.round(opts.viewport.width*opts.deviceScaleFactor), mh: Math.round(opts.viewport.height*opts.deviceScaleFactor) };
}
async function startRec(ctx, page, maxW, maxH) {
  const cdp = await ctx.newCDPSession(page); const frames = [];
  cdp.on('Page.screencastFrame', async ({ data, metadata, sessionId }) => { frames.push({ t: metadata.timestamp, data }); try { await cdp.send('Page.screencastFrameAck', { sessionId }); } catch {} });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 90, maxWidth: maxW, maxHeight: maxH, everyNthFrame: 1 });
  return { cdp, frames };
}
async function stopRec(rec, name, outDir) {
  await rec.cdp.send('Page.stopScreencast').catch(() => {});
  const dir = fs.mkdtempSync('/tmp/claude-0/-home-user-SENTINEL-/875176bf-5000-5d8f-ac17-9f995c4ac681/scratchpad/fr-');
  const f = rec.frames; let list = 'ffconcat version 1.0\n';
  f.forEach((fr, i) => { const p = path.join(dir, String(i).padStart(6, '0') + '.jpg'); fs.writeFileSync(p, Buffer.from(fr.data, 'base64'));
    const d = i < f.length - 1 ? f[i + 1].t - fr.t : 0.5; list += `file '${p}'\nduration ${Math.max(d, 0.001).toFixed(4)}\n`; });
  list += `file '${path.join(dir, String(f.length - 1).padStart(6, '0') + '.jpg')}'\n`;
  fs.writeFileSync(path.join(dir, 'list.txt'), list);
  const out = path.join(outDir, name + '.mp4');
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', path.join(dir, 'list.txt'), '-vf', `setpts=PTS/${SLOW},fps=30,scale=trunc(iw/2)*2:trunc(ih/2)*2,format=yuv420p`, '-c:v', 'libx264', '-preset', 'medium', '-crf', '14', out]);
  const dur = f.length ? f[f.length - 1].t - f[0].t : 0;
  console.log(`REC ${name}: ${f.length} frames over ${dur.toFixed(1)}s capture = ${(f.length / dur * SLOW).toFixed(1)} effective fps, ${(dur/SLOW).toFixed(1)}s output -> ${out}`);
  fs.rmSync(dir, { recursive: true, force: true });
}
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
async function move(page, x, y, ms = 900) { ms = W(ms); const s = page.__pos, n = Math.max(6, Math.round(ms / 110));
  for (let i = 1; i <= n; i++) { const k = ease(i / n); await page.mouse.move(s.x + (x - s.x) * k, s.y + (y - s.y) * k); await page.waitForTimeout(ms / n * 0.6); } page.__pos = { x, y }; }
async function moveTo(page, sel, ms = 900) { const el = page.locator(sel).first(); const bb = await el.boundingBox(); if (!bb) return false; await move(page, bb.x + bb.width / 2, bb.y + bb.height / 2, ms); return true; }
async function click(page, sel, ms = 900) { if (await moveTo(page, sel, ms)) { await page.waitForTimeout(W(250)); await page.mouse.down(); await page.waitForTimeout(W(90)); await page.mouse.up(); } else await page.locator(sel).first().click(); }
async function scrollTo(page, y, ms = 2200) { ms = W(ms); await page.evaluate(([y, ms]) => new Promise(res => { const s = scrollY, t0 = performance.now(), e = t => t < .5 ? 4*t*t*t : 1 - Math.pow(-2*t+2, 3)/2;
  const st = n => { const k = Math.min(1, (n - t0) / ms); scrollTo(0, s + (y - s) * e(k)); k < 1 ? requestAnimationFrame(st) : res(); }; requestAnimationFrame(st); }), [y, ms]); }
async function scrollToEl(page, sel, offset = 120, ms = 2200) { const y = await page.locator(sel).first().evaluate((el, o) => el.getBoundingClientRect().top + scrollY - o, offset); await scrollTo(page, Math.max(0, y), ms); }
async function slowAnims(page) { try { await page.__cdp.send('Animation.setPlaybackRate', { playbackRate: 1 / SLOW }); } catch (e) {} }
async function go(page, p) { await slowAnims(page); await page.goto(BASE + p, { waitUntil: 'load', timeout: 120000 }); await page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {}); await slowAnims(page); }
const wait = (page, ms) => page.waitForTimeout(W(ms));
module.exports = { SLOW, W, wait, slowAnims, setup, startRec, stopRec, move, moveTo, click, scrollTo, scrollToEl, go, BASE };
