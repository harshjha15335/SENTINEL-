// Deterministic frame-by-frame capture of real browser interactions on the deployed site.
// Each frame: apply scroll/cursor state -> wait for paint -> screenshot. Clicks are real clicks on real elements.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path'); const { execFileSync } = require('child_process');
const BASE = 'https://sentinel-v2-staging.onrender.com'; const STATE = path.join(__dirname, '../website-recordings/explore/state.json');
const OUT = path.join(__dirname, '../website-recordings/raw'); const SCR = '/tmp/claude-0/-home-user-SENTINEL-/875176bf-5000-5d8f-ac17-9f995c4ac681/scratchpad';
const CURSOR = fs.readFileSync(path.join(__dirname, 'reclib.js'), 'utf8').match(/const CURSOR = (`[\s\S]*?`);/)[1];
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const CASE = '/app/cases/00e8b821-b94d-40d0-8f4b-43ea5c0de934', TX = '/app/transactions/6e7c92f1-df9a-4f9a-857a-e1b02f6a1bd7';
// step types: hold n | scroll y n | scrollEl sel off n | move x y n | moveTo sel n | click sel | goto path
const SEGS = {
  d05_model: { m: 0, start: '/app/model', steps: [['hold', 20], ['moveTo', 'text=Review capacity exceeded', 30], ['hold', 30], ['scrollEl', 'text=Held-out test results', 80, 45], ['hold', 15], ['moveTo', 'text=PR-AUC', 25], ['move', 1050, 500, 45], ['hold', 30], ['scrollBy', 600, 50], ['hold', 40]] },
  d06_investigation: { m: 0, start: CASE, steps: [['hold', 25], ['scroll', 360, 40], ['hold', 30], ['scroll', 0, 25], ['moveTo', 'button:has-text("Evidence"), [role=tab]:has-text("Evidence")', 25], ['click', 'button:has-text("Evidence"), [role=tab]:has-text("Evidence")'], ['hold', 20], ['scroll', 420, 40], ['hold', 30], ['scroll', 0, 25], ['moveTo', 'button:has-text("Decision"), [role=tab]:has-text("Decision")', 25], ['click', 'button:has-text("Decision"), [role=tab]:has-text("Decision")'], ['hold', 20], ['scroll', 420, 40], ['hold', 40]] },
  d12_dossier: { m: 0, start: '/demo-payment', steps: [['hold', 20], ['moveTo', 'button:has-text("Established pattern")', 30], ['click', 'button:has-text("Established pattern")'], ['hold', 35], ['moveTo', 'button:has-text("Amount deviation")', 25], ['click', 'button:has-text("Amount deviation")'], ['hold', 30], ['moveTo', 'button:has-text("Timeline")', 25], ['click', 'button:has-text("Timeline")'], ['hold', 25], ['scroll', 450, 45], ['hold', 40]] },
  d09_refunds_disputes: { m: 0, start: '/app/refunds', steps: [['hold', 25], ['move', 900, 400, 30], ['scroll', 300, 40], ['hold', 40], ['goto', '/app/disputes'], ['hold', 25], ['move', 900, 450, 30], ['scroll', 300, 40], ['hold', 40]] },
  d13_ai_investigation: { m: 0, start: CASE, steps: [['scrollEl', 'text=AI agent:', 140, 1], ['hold', 30], ['move', 760, 260, 30], ['hold', 40], ['scrollBy', 330, 60], ['hold', 50], ['scrollBy', 380, 60], ['hold', 60]] },
  d11b_settings_gateway: { m: 0, start: '/login', steps: [['click', 'text=One-click judge demo'], ['hold', 5], ['goto', '/app/settings'], ['hold', 30], ['move', 700, 380, 40], ['hold', 40], ['move', 720, 520, 30], ['hold', 40]] },
  d11_settings_gateway: { m: 0, start: '/app/settings', steps: [['hold', 20], ['moveTo', 'text=PayPal REST (sandbox host)', 35], ['hold', 30], ['moveTo', 'text=OAuth2 token', 25], ['hold', 50]] },
  m03_risk_assessment: { m: 1, start: TX, steps: [['hold', 20], ['scrollEl', 'text=Risk assessment', 70, 50], ['hold', 40], ['scrollBy', 520, 55], ['hold', 40], ['scrollBy', 450, 50], ['hold', 35]] },
  m04_model: { m: 1, start: '/app/model', steps: [['hold', 20], ['scrollEl', 'text=Held-out test results', 50, 50], ['hold', 45], ['scrollBy', 480, 55], ['hold', 45]] },
  m05_investigation: { m: 1, start: CASE, steps: [['hold', 20], ['scroll', 380, 40], ['hold', 30], ['scrollBy', 600, 50], ['hold', 40]] },
};
async function run(name) {
  const sg = SEGS[name]; const b = await chromium.launch({ args: ['--hide-scrollbars'] });
  const ctx = await b.newContext({ storageState: STATE, ...(sg.m ? { viewport: { width: 432, height: 768 }, deviceScaleFactor: 2.5 } : { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1.5 }) });
  await ctx.addInitScript(CURSOR); const p = await ctx.newPage(); const vw = sg.m ? 432 : 1440, vh = sg.m ? 768 : 900;
  const load = async (u) => { await p.goto(BASE + u, { waitUntil: 'load', timeout: 120000 }); await p.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {}); await p.waitForTimeout(3500); };
  await load(sg.start);
  const dir = fs.mkdtempSync(SCR + '/fr-'); let i = 0; let pos = { x: vw * 0.62, y: vh * 0.55 }; await p.mouse.move(pos.x, pos.y);
  const snap = async () => { await p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))); await p.waitForTimeout(30); await p.screenshot({ path: `${dir}/${String(i++).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 92 }); };
  const sy = () => p.evaluate(() => scrollY);
  for (const st of sg.steps) {
    const [k, ...a] = st;
    if (k === 'hold') for (let n = 0; n < a[0]; n++) await snap();
    else if (k === 'scroll' || k === 'scrollBy' || k === 'scrollEl') {
      const y0 = await sy(); let y1 = k === 'scroll' ? a[0] : k === 'scrollBy' ? y0 + a[0] : await p.locator(a[0]).first().evaluate((el, o) => el.getBoundingClientRect().top + scrollY - o, a[1]);
      y1 = Math.max(0, Math.min(y1, await p.evaluate(() => document.documentElement.scrollHeight - innerHeight))); const n = k === 'scrollEl' ? a[2] : a[1];
      for (let j = 1; j <= n; j++) { await p.evaluate(y => scrollTo(0, y), y0 + (y1 - y0) * ease(j / n)); await snap(); }
    } else if (k === 'move' || k === 'moveTo') {
      let tx, ty, n; if (k === 'move') [tx, ty, n] = a; else { const bb = await p.locator(a[0]).first().boundingBox().catch(() => null); if (!bb) { console.log('  miss', a[0]); continue; } tx = bb.x + bb.width / 2; ty = bb.y + Math.min(bb.height / 2, 14); n = a[1]; }
      const s0 = { ...pos }; for (let j = 1; j <= n; j++) { const e = ease(j / n); pos = { x: s0.x + (tx - s0.x) * e, y: s0.y + (ty - s0.y) * e }; await p.mouse.move(pos.x, pos.y); await snap(); }
    } else if (k === 'click') {
      await p.mouse.down(); await snap(); await p.mouse.up();
      try { await p.locator(a[0]).first().click({ timeout: 5000 }); } catch (e) { console.log('  click fail', a[0]); }
      await p.waitForLoadState('networkidle', { timeout: 6000 }).catch(() => {}); await p.waitForTimeout(600); await snap();
    } else if (k === 'goto') { await load(a[0]); await p.mouse.move(pos.x, pos.y); }
  }
  const out = `${OUT}/${name}.mp4`;
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '30', '-i', `${dir}/%05d.jpg`, '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2', '-c:v', 'libx264', '-crf', '14', '-pix_fmt', 'yuv420p', out]);
  console.log(`REC ${name}: ${i} frames (${(i / 30).toFixed(1)}s) -> ${out}`); fs.rmSync(dir, { recursive: true }); await b.close();
}
(async () => { for (const n of process.argv.slice(2)) { try { await run(n); } catch (e) { console.log('FAIL', n, e.message.split('\n')[0]); } } })();
