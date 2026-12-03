const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 8 });
await p.goto('https://sentinel-v2-staging.onrender.com/login', { waitUntil: 'networkidle' });
const info = await p.evaluate(() => { const a = document.querySelector('a[href="/"]'); const res = { html: a.outerHTML.slice(0, 1500) };
  const walk = el => { const cs = getComputedStyle(el); return { tag: el.tagName, cls: el.className && el.className.baseVal === undefined ? el.className : '', text: el.childNodes.length===1 && el.firstChild.nodeType===3 ? el.textContent : '', w: el.getBoundingClientRect().width, h: el.getBoundingClientRect().height,
    bg: cs.backgroundImage !== 'none' ? cs.backgroundImage : cs.backgroundColor, color: cs.color, radius: cs.borderRadius, font: cs.fontFamily, weight: cs.fontWeight, size: cs.fontSize, ls: cs.letterSpacing, shadow: cs.boxShadow, kids: [...el.children].map(walk) }; };
  res.tree = walk(a); return res; });
console.log(JSON.stringify(info, null, 1));
const a = p.locator('a[href="/"]').first(); await a.screenshot({ path: '../assets/images/logo_lockup_live.png', omitBackground: true });
const tile = a.locator('> *').first(); await tile.screenshot({ path: '../assets/images/logo_tile_live.png', omitBackground: true });
await b.close(); })();
