const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage();
  const out = '../website-recordings/explore/';
  await p.goto('https://sentinel-v2-staging.onrender.com/login', { waitUntil: 'networkidle', timeout: 120000 });
  await p.click('text=One-click judge demo');
  await p.waitForLoadState('networkidle'); await p.waitForTimeout(4000);
  console.log('AFTER DEMO', p.url());
  for (const path of ['/app', '/app/transactions', '/app/cases', '/app/model', '/app/policy', '/app/monitoring', '/demo-payment']) {
    await p.goto('https://sentinel-v2-staging.onrender.com' + path, { waitUntil: 'networkidle', timeout: 120000 });
    await p.waitForTimeout(3000);
    const n = path.replace(/\//g, '_');
    await p.screenshot({ path: out + 'page' + n + '.png', fullPage: true });
    const h = await p.evaluate(() => document.documentElement.scrollHeight);
    console.log('\n##', path, '->', p.url(), 'height', h);
    console.log((await p.innerText('main').catch(()=>p.innerText('body'))).slice(0, 1200).replace(/\n+/g, ' | '));
    const links = await p.$$eval('main a[href]', els => [...new Set(els.map(e => e.getAttribute('href')))].slice(0, 12));
    console.log('LINKS', links.join(' '));
  }
  await ctx.storageState({ path: '../website-recordings/explore/state.json' });
  await b.close();
})();
