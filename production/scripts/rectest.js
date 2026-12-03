const L = require('./reclib');
(async () => { const { b, ctx, page } = await L.setup();
  await L.go(page, '/app/model'); const r = await L.startRec(ctx, page, 2880, 1800);
  await page.waitForTimeout(800); await L.move(page, 700, 400, 1200); await L.scrollTo(page, 600, 2500); await page.waitForTimeout(800);
  await L.stopRec(r, 'test', '/tmp/claude-0/-home-user-SENTINEL-/875176bf-5000-5d8f-ac17-9f995c4ac681/scratchpad'); await b.close(); })();
