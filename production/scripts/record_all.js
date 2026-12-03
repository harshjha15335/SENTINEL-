// Records every product segment from the deployed staging site via the read-only judge demo.
const L = require('./reclib'); const fs = require('fs');
const OUT = require('path').join(__dirname, '../website-recordings/raw');
const CASE = '/app/cases/00e8b821-b94d-40d0-8f4b-43ea5c0de934', TX = '/app/transactions/6e7c92f1-df9a-4f9a-857a-e1b02f6a1bd7';
const has = async (p, sel) => (await p.locator(sel).count()) > 0;
const segs = {
  // ---------- DESKTOP ----------
  async d01_landing_wallet({ page: p, ctx, mw, mh }) {
    await L.go(p, '/'); await L.wait(p, 300); const r = await L.startRec(ctx, p, mw, mh);
    await L.wait(p, 2500); await L.move(p, 260, 560, 1400); await L.wait(p, 900); await L.move(p, 980, 470, 1500); await L.wait(p, 1200);
    const H = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    for (let i = 1; i <= 7; i++) { await L.scrollTo(p, Math.min(H, i * 900), 2200); await L.wait(p, 1300); }
    await L.stopRec(r, 'd01_landing_wallet', OUT);
  },
  async d02_login_to_app({ page: p, ctx, mw, mh }) {
    await L.go(p, '/login'); await L.wait(p, 300); const r = await L.startRec(ctx, p, mw, mh);
    await L.wait(p, 1800); await L.moveTo(p, 'input[type=email]', 1300); await L.wait(p, 700); await L.moveTo(p, 'text=Evaluating SENTINEL?', 1100); await L.wait(p, 500);
    await L.click(p, 'text=One-click judge demo', 1000); await p.waitForURL('**/app/**', { timeout: 60000 }); await p.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {}); await L.slowAnims(p);
    await L.wait(p, 2200); await L.moveTo(p, 'text=Open the prepared investigation workbench', 1500); await L.wait(p, 900);
    await L.click(p, 'nav >> text=Command Center', 1300); await p.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {}); await L.slowAnims(p); await L.wait(p, 2500);
    await L.stopRec(r, 'd02_login_to_app', OUT);
    await ctx.storageState({ path: require('path').join(__dirname, '../website-recordings/explore/state.json') });
  },
  async d03_command_center({ page: p, ctx, mw, mh }) {
    await L.go(p, '/app'); await L.wait(p, 300); const r = await L.startRec(ctx, p, mw, mh);
    await L.wait(p, 1500); await L.moveTo(p, 'text=Investigate flagged payments.', 1300); await L.wait(p, 700);
    await L.moveTo(p, 'text=open cases', 1200); await L.wait(p, 900); await L.moveTo(p, 'text=Investigate this case', 1200); await L.wait(p, 1000);
    await L.scrollTo(p, 560, 2600); await L.wait(p, 800); await L.move(p, 800, 600, 1200); await L.wait(p, 600); await L.move(p, 800, 700, 900); await L.wait(p, 900);
    await L.stopRec(r, 'd03_command_center', OUT);
  },
  async d04_transactions({ page: p, ctx, mw, mh }) {
    await L.go(p, '/app/transactions'); await L.wait(p, 300); const r = await L.startRec(ctx, p, mw, mh);
    await L.wait(p, 1500); await L.moveTo(p, 'select >> nth=1', 1200).catch(() => {}); await L.wait(p, 600);
    for (const y of [470, 520, 570, 620]) { await L.move(p, 900, y + 160, 500); await L.wait(p, 250); }
    await L.scrollTo(p, 300, 2000); await L.wait(p, 800);
    await L.go(p, TX); await L.wait(p, 1600); await L.moveTo(p, 'text=Risk assessment', 1200); await L.wait(p, 600);
    await L.scrollToEl(p, 'text=Risk assessment', 90, 2400); await L.wait(p, 900);
    await L.move(p, 1000, 420, 1300); await L.wait(p, 700); await L.move(p, 1000, 640, 1300); await L.wait(p, 1200);
    await L.stopRec(r, 'd04_transactions', OUT);
  },
  async d05_model({ page: p, ctx, mw, mh }) {
    await L.go(p, '/app/model'); await L.wait(p, 300); const r = await L.startRec(ctx, p, mw, mh);
    await L.wait(p, 1500); await L.moveTo(p, 'text=Review capacity exceeded', 1300); await L.wait(p, 900);
    await L.scrollToEl(p, 'text=Held-out test results', 80, 2600); await L.wait(p, 900);
    await L.moveTo(p, 'text=PR-AUC', 1100); await L.wait(p, 500); await L.move(p, 1000, page_y(p) , 10).catch(()=>{});
    await L.move(p, 1000, 260, 900); await L.wait(p, 600); await L.move(p, 1000, 520, 1400); await L.wait(p, 700);
    const H = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    await L.scrollTo(p, Math.min(H, (await p.evaluate(() => scrollY)) + 800), 2800); await L.wait(p, 1200); await L.scrollTo(p, H, 2800); await L.wait(p, 1400);
    await L.stopRec(r, 'd05_model', OUT);
  },
  async d06_investigation({ page: p, ctx, mw, mh }) {
    await L.go(p, CASE); await L.wait(p, 300); const r = await L.startRec(ctx, p, mw, mh);
    await L.wait(p, 1600); await L.scrollTo(p, 380, 2200); await L.wait(p, 1200);
    for (const t of ['Evidence & packets', 'Decision & approvals', 'Notes & activity']) {
      await L.scrollTo(p, 0, 1200); await L.click(p, `[role=tab]:has-text("${t}"), button:has-text("${t}")`, 1000); await p.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {}); await L.wait(p, 1500);
      await L.scrollTo(p, 420, 2200); await L.wait(p, 1500);
    }
    await L.stopRec(r, 'd06_investigation', OUT);
  },
  async d07_policy({ page: p, ctx, mw, mh }) {
    await L.go(p, '/app/policy'); await L.wait(p, 300); const r = await L.startRec(ctx, p, mw, mh);
    await L.wait(p, 1500); await L.moveTo(p, 'text=Proposed policy', 1200); await L.wait(p, 600);
    await L.scrollToEl(p, 'text=Proposed policy', 90, 2200); await L.wait(p, 900);
    const sl = p.locator('input[type=range]').first();
    if (await sl.count()) { const bb = await sl.boundingBox(); await L.move(p, bb.x + bb.width * 0.3, bb.y + bb.height / 2, 1000); await p.mouse.down();
      await L.move(p, bb.x + bb.width * 0.55, bb.y + bb.height / 2, 1600); await p.mouse.up(); await L.wait(p, 800); }
    await L.scrollToEl(p, 'text=Baseline versus proposed', 90, 2400); await L.wait(p, 1500); await L.move(p, 900, 500, 1200); await L.wait(p, 600);
    await L.scrollTo(p, (await p.evaluate(() => scrollY)) + 700, 2600); await L.wait(p, 1500);
    await L.stopRec(r, 'd07_policy', OUT);
  },
  async d08_monitoring({ page: p, ctx, mw, mh }) {
    await L.go(p, '/app/monitoring'); await L.wait(p, 300); const r = await L.startRec(ctx, p, mw, mh);
    await L.wait(p, 1500); await L.scrollToEl(p, 'text=Current window', 90, 2400); await L.wait(p, 1400);
    await L.move(p, 700, 400, 1200); await L.wait(p, 500); await L.scrollTo(p, (await p.evaluate(() => scrollY)) + 800, 2800); await L.wait(p, 1500);
    await L.stopRec(r, 'd08_monitoring', OUT);
  },
  async d09_refunds_disputes({ page: p, ctx, mw, mh }) {
    await L.go(p, '/app/refunds'); await L.wait(p, 300); const r = await L.startRec(ctx, p, mw, mh);
    await L.wait(p, 2000); await L.move(p, 800, 360, 1200); await L.scrollTo(p, 400, 2400); await L.wait(p, 1500);
    await L.go(p, '/app/disputes'); await L.wait(p, 2000); await L.move(p, 800, 420, 1200); await L.scrollTo(p, 400, 2400); await L.wait(p, 1500);
    await L.stopRec(r, 'd09_refunds_disputes', OUT);
  },
  async d10_network({ page: p, ctx, mw, mh }) {
    await L.go(p, '/app/network'); await L.wait(p, 300); const r = await L.startRec(ctx, p, mw, mh);
    await L.wait(p, 2500); await L.move(p, 900, 450, 1500); await L.scrollTo(p, 450, 2600); await L.wait(p, 1800);
    await L.stopRec(r, 'd10_network', OUT);
  },
  async d11_settings_gateway({ page: p, ctx, mw, mh }) {
    await L.go(p, '/app/settings'); await L.wait(p, 300); const r = await L.startRec(ctx, p, mw, mh);
    await L.wait(p, 2000); await L.moveTo(p, 'text=PayPal REST (sandbox host)', 1300); await L.wait(p, 1500); await L.moveTo(p, 'text=OAuth2 token', 1100); await L.wait(p, 1800);
    await L.stopRec(r, 'd11_settings_gateway', OUT);
  },
  async d12_dossier({ page: p, ctx, mw, mh }) {
    await L.go(p, '/demo-payment'); await L.wait(p, 300); const r = await L.startRec(ctx, p, mw, mh);
    await L.wait(p, 1800); await L.click(p, 'button:has-text("Established pattern")', 1200); await L.wait(p, 1800);
    await L.click(p, 'button:has-text("Amount deviation")', 1200); await L.wait(p, 1500);
    await L.click(p, 'button:has-text("Timeline")', 1100); await L.wait(p, 1800); await L.scrollTo(p, 500, 2400); await L.wait(p, 1500);
    await L.stopRec(r, 'd12_dossier', OUT);
  },
  // ---------- MOBILE (exact 1080x1920) ----------
  async m01_landing_story({ page: p, ctx, mw, mh }) {
    await L.go(p, '/'); await L.wait(p, 300); const r = await L.startRec(ctx, p, mw, mh);
    await L.wait(p, 2200); const H = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    for (let i = 1; i <= 9; i++) { await L.scrollTo(p, Math.min(H, i * 700), 2000); await L.wait(p, 1100); }
    await L.stopRec(r, 'm01_landing_story', OUT);
  },
  async m02_command_center({ page: p, ctx, mw, mh }) {
    await L.go(p, '/app'); await L.wait(p, 300); const r = await L.startRec(ctx, p, mw, mh);
    await L.wait(p, 1500); await L.scrollTo(p, 330, 2200); await L.wait(p, 1500); await L.moveTo(p, 'text=Investigate this case', 1000); await L.wait(p, 600);
    await L.scrollTo(p, 1150, 2600); await L.wait(p, 1500); await L.scrollTo(p, 1900, 2600); await L.wait(p, 1500);
    await L.stopRec(r, 'm02_command_center', OUT);
  },
  async m03_risk_assessment({ page: p, ctx, mw, mh }) {
    await L.go(p, TX); await L.wait(p, 300); const r = await L.startRec(ctx, p, mw, mh);
    await L.wait(p, 1500); await L.scrollToEl(p, 'text=Risk assessment', 80, 2400); await L.wait(p, 1800);
    await L.scrollTo(p, (await p.evaluate(() => scrollY)) + 520, 2600); await L.wait(p, 1800); await L.scrollTo(p, (await p.evaluate(() => scrollY)) + 520, 2600); await L.wait(p, 1500);
    await L.stopRec(r, 'm03_risk_assessment', OUT);
  },
  async m04_model({ page: p, ctx, mw, mh }) {
    await L.go(p, '/app/model'); await L.wait(p, 300); const r = await L.startRec(ctx, p, mw, mh);
    await L.wait(p, 1200); await L.scrollToEl(p, 'text=Held-out test results', 60, 2600); await L.wait(p, 1800);
    await L.scrollTo(p, (await p.evaluate(() => scrollY)) + 500, 2600); await L.wait(p, 1800);
    await L.stopRec(r, 'm04_model', OUT);
  },
  async m05_investigation({ page: p, ctx, mw, mh }) {
    await L.go(p, CASE); await L.wait(p, 300); const r = await L.startRec(ctx, p, mw, mh);
    await L.wait(p, 1500); await L.scrollTo(p, 400, 2200); await L.wait(p, 1200);
    await L.click(p, `button:has-text("Evidence"), [role=tab]:has-text("Evidence")`, 900); await L.wait(p, 1500); await L.scrollTo(p, 900, 2400); await L.wait(p, 1500);
    await L.scrollTo(p, 300, 1500); await L.click(p, `button:has-text("Decision"), [role=tab]:has-text("Decision")`, 900); await L.wait(p, 1500); await L.scrollTo(p, 900, 2400); await L.wait(p, 1500);
    await L.stopRec(r, 'm05_investigation', OUT);
  },
};
function page_y() { return 0; }
(async () => {
  const only = process.argv.slice(2); fs.mkdirSync(OUT, { recursive: true });
  for (const [name, fn] of Object.entries(segs)) {
    if (only.length && !only.some(o => name.startsWith(o))) continue;
    const mobile = name.startsWith('m'); const env = await L.setup({ mobile, state: name !== 'd02_login_to_app' });
    try { await Promise.race([fn(env), new Promise((_, rej) => setTimeout(() => rej(new Error("segment timeout")), 600000))]); } catch (e) { console.log('FAIL', name, e.message.split('\n')[0]); } finally { await env.b.close(); }
  }
})();
