// Deterministic capture of the real scroll-driven landing story: set scroll per frame, wait for paint, screenshot.
const { chromium } = require('playwright'); const fs = require('fs'); const { execFileSync } = require('child_process');
(async () => {
  const b = await chromium.launch({ args: ['--hide-scrollbars'] }); const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1.5 });
  await p.goto('https://sentinel-v2-staging.onrender.com/', { waitUntil: 'load' }); await p.waitForTimeout(4000);
  const dir = fs.mkdtempSync('/tmp/claude-0/-home-user-SENTINEL-/875176bf-5000-5d8f-ac17-9f995c4ac681/scratchpad/lf-');
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const plan = []; let y = 0; for (let i = 0; i < 40; i++) plan.push(0);
  for (let c = 1; c <= 5; c++) { const y1 = c * 564; for (let i = 1; i <= 30; i++) plan.push(y + (y1 - y) * ease(i / 30)); for (let i = 0; i < 24; i++) plan.push(y1); y = y1; }
  for (let i = 0; i < plan.length; i++) {
    await p.evaluate(async (y) => { scrollTo(0, y); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); }, plan[i]);
    await p.waitForTimeout(45);
    await p.screenshot({ path: `${dir}/${String(i).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 92 });
    if (i % 50 === 0) console.log('frame', i, '/', plan.length);
  }
  const out = __dirname + '/../website-recordings/raw/d01_landing_story.mp4';
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '30', '-i', `${dir}/%05d.jpg`, '-c:v', 'libx264', '-crf', '14', '-pix_fmt', 'yuv420p', out]);
  console.log('REC d01_landing_story', plan.length, 'frames ->', out); fs.rmSync(dir, { recursive: true }); await b.close();
})();
