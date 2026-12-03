const L = require('./reclib');
(async () => { const env = await L.setup(); const p = env.page; const t0 = Date.now(); const log = m => console.log(((Date.now() - t0) / 1000).toFixed(1), m);
  p.goto(L.BASE + '/', { timeout: 60000 }).then(() => log('loaded')); await p.waitForTimeout(8000); log('after 8s');
  log('scrollH ' + await p.evaluate(() => [document.documentElement.scrollHeight, innerHeight, getComputedStyle(document.documentElement).scrollBehavior, document.scrollingElement.tagName]));
  await Promise.race([L.scrollTo(p, 900, 1000), p.waitForTimeout(15000)]); log('scrolled to ' + await p.evaluate(() => scrollY));
  await Promise.race([L.move(p, 300, 300, 500), p.waitForTimeout(15000)]); log('moved');
  await env.b.close(); })();
