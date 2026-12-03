const L = require('./reclib');
(async () => { const { b, ctx, page: p, mw, mh } = await L.setup({ mobile: process.argv[2] === 'm' }); const t0 = Date.now(); const log = m => console.log(((Date.now() - t0) / 1000).toFixed(1), m);
  await L.go(p, '/'); log('go'); const r = await L.startRec(ctx, p, mw, mh); log('rec');
  await L.wait(p, 500); log('wait');
  await L.move(p, 200, 300, 400); log('move');
  await Promise.race([L.scrollTo(p, 900, 800), p.waitForTimeout(30000).then(() => log('SCROLL TIMEOUT'))]); log('scroll ' + await p.evaluate(() => scrollY));
  log('frames ' + r.frames.length);
  await b.close(); })();
