const L = require('./reclib');
(async () => { for (const [dsf, mw] of [[1.5, 2160], [1, 1440]]) {
  const { b, ctx, page } = await L.setup(); await page.close();
  const ctx2 = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: dsf, storageState: '../website-recordings/explore/state.json' });
  const p = await ctx2.newPage(); p.__pos = { x: 700, y: 400 };
  await L.go(p, '/app/model'); const r = await L.startRec(ctx2, p, mw, mw * 900 / 1440);
  await p.waitForTimeout(500); await L.scrollTo(p, 600, 2500); await L.scrollTo(p, 0, 2500);
  await L.stopRec(r, 'test_' + dsf, '/tmp/claude-0/-home-user-SENTINEL-/875176bf-5000-5d8f-ac17-9f995c4ac681/scratchpad'); await b.close(); } })();
