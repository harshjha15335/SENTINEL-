const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const st = '../website-recordings/explore/state.json'; const out = '../website-recordings/explore/';
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, storageState: st }); const p = await ctx.newPage();
  for (const [n, u] of [['case', '/app/cases/6f5d3406-204e-458d-b30e-dc5c1f883f15'], ['tx', '/app/transactions/fb9937db-fa5f-4188-b04c-edde0a21abd9'], ['appdemo', '/app/demo'], ['settings','/app/settings'], ['ops','/app/operations']]) {
    await p.goto('https://sentinel-v2-staging.onrender.com' + u, { waitUntil: 'networkidle', timeout: 120000 }); await p.waitForTimeout(2500);
    await p.screenshot({ path: out + 'd_' + n + '.png', fullPage: true });
    console.log('\n##', n, p.url(), await p.evaluate(() => document.documentElement.scrollHeight)); console.log((await p.innerText('main').catch(() => p.innerText('body'))).slice(0, 1500).replace(/\n+/g, ' | '));
    console.log('BTN', (await p.$$eval('main button, main a', e => e.map(x => (x.innerText || '').trim()).filter(Boolean))).slice(0, 30).join(' / '));
  }
  // high-risk tx: find from cases
  const m = await b.newContext({ viewport: { width: 430, height: 932 }, deviceScaleFactor: 2, storageState: st }); const mp = await m.newPage();
  for (const u of ['/app', '/app/model', '/']) { await mp.goto('https://sentinel-v2-staging.onrender.com' + u, { waitUntil: 'networkidle' }); await mp.waitForTimeout(2500); await mp.screenshot({ path: out + 'm' + u.replace(/\//g, '_') + '.png' }); }
  await b.close(); })();
