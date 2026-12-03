const L = require('./reclib');
(async () => { for (const m of [true, false]) { const { b, page: p } = await L.setup({ mobile: m }); await p.goto(L.BASE + '/', { waitUntil: 'load' }); await p.waitForTimeout(3000);
  const r = await p.evaluate(() => { const out = []; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) { const t = n.textContent.trim(); if (/^0\d \/ /.test(t)) { const el = n.parentElement; out.push([t, Math.round(el.getBoundingClientRect().top + scrollY)]); } }
    return { H: document.documentElement.scrollHeight, vh: innerHeight, out }; });
  console.log(m ? 'MOBILE' : 'DESKTOP', JSON.stringify(r)); await b.close(); } })();
