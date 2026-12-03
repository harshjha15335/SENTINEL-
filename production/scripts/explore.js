const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const out = '../website-recordings/explore/';
  for (const path of ['/intro', '/']) {
    await p.goto('https://sentinel-v2-staging.onrender.com' + path, { waitUntil: 'networkidle', timeout: 120000 });
    await p.waitForTimeout(4000);
    const name = path === '/' ? 'root' : path.slice(1);
    await p.screenshot({ path: out + name + '.png' });
    console.log('URL', p.url(), 'TITLE', await p.title());
    const items = await p.$$eval('a,button,input', els => els.map(e => `${e.tagName} ${e.getAttribute('href')||''} ${e.type||''} ${(e.innerText||e.placeholder||e.getAttribute('aria-label')||'').trim().slice(0,50)}`));
    console.log(items.join('\n'));
    console.log('TEXT', (await p.innerText('body')).slice(0, 1500).replace(/\n+/g,' | '));
  }
  await b.close();
})();
