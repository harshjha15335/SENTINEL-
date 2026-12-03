const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const out = process.argv[2];
  for (const [tag, vw, vh, H] of [['m', 432, 768, 5552], ['d', 1440, 900, 7109]]) {
    const p = await b.newPage({ viewport: { width: vw, height: vh } }); await p.goto('https://sentinel-v2-staging.onrender.com/', { waitUntil: 'load' }); await p.waitForTimeout(3000);
    const n = 12; for (let i = 0; i < n; i++) { const y = Math.round((H - vh) * i / (n - 1)); await p.evaluate(y => scrollTo(0, y), y); await p.waitForTimeout(1200); await p.screenshot({ path: `${out}/ls_${tag}_${String(i).padStart(2, '0')}_${y}.png` }); } await p.close(); }
  await b.close(); })();
