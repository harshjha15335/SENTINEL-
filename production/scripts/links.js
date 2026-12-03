const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ storageState: '../website-recordings/explore/state.json' }); const p = await ctx.newPage();
await p.goto('https://sentinel-v2-staging.onrender.com/app/demo', { waitUntil: 'networkidle' });
console.log((await p.$$eval('main a', e => e.map(x => x.innerText.trim().slice(0,40) + ' => ' + x.getAttribute('href')))).join('\n')); await b.close(); })();
