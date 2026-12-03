const { chromium } = require('playwright'); const X = require('./xenv');
(async () => { const b = await chromium.launch(); for (const a of process.argv.slice(2)) { const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); await X.route(ctx); await X.prep(ctx, a, '');
 const p = await ctx.newPage(); await p.goto('http://localhost:8765/' + a + '.html?desktop=1'); await p.waitForTimeout(3000);
 const r = await p.evaluate(() => { const t = document.querySelector('.xem-trio'); if (t && t.offsetWidth) return 'trio : ' + [...t.querySelectorAll('button b')].map(x => x.textContent).join(' / ');
  const cand = [...document.querySelectorAll('[class*=empty],[class*=welcome],[id*=empty],[id*=welcome]')].filter(e => e.offsetWidth > 200 && e.offsetHeight > 80).map(e => (e.id ? '#' + e.id : '.' + String(e.className).split(' ')[0]) + ' « ' + e.innerText.replace(/\s+/g, ' ').slice(0, 70) + ' »');
  return 'PAS DE TRIO · candidats : ' + (cand.slice(0, 2).join(' | ') || 'aucun'); });
 console.log(a.padEnd(12), r); await ctx.close(); } await b.close(); })();
