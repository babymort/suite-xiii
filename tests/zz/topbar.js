const { chromium } = require('playwright'); const X = require('./xenv'); const fs = require('fs');
const pages = fs.readdirSync('/home/claude/suite-xiii').filter(f => f.endsWith('.html') && !/-m\.html$/.test(f)).map(f => f.slice(0, -5));
(async () => { const b = await chromium.launch(); const out = {};
 for (const w of [768, 1024, 1280]) { const ctx = await b.newContext({ viewport: { width: w, height: 800 } }); await X.route(ctx);
  for (const pg of pages) { await X.prep(ctx, pg); const p = await ctx.newPage(); p.on('dialog', d => d.dismiss().catch(()=>{}));
   try { await p.goto('http://localhost:8765/' + pg + '.html', { timeout: 15000 }); await p.waitForTimeout(1500);
    const r = await p.evaluate(() => { const vis = e => { const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 && r.top < 110 && getComputedStyle(e).visibility !== 'hidden' && getComputedStyle(e).opacity !== '0'; };
     const btn = [...document.querySelectorAll('button,a[href],input,select')].filter(vis);
     const txt = [...document.querySelectorAll('body *')].filter(e => vis(e) && !e.closest('button,a,select') && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim().length > 2));
     let n = 0, ex = []; for (const t of txt) { const a = t.getBoundingClientRect(); for (const bb of btn) { if (bb.contains(t) || t.contains(bb)) continue; const c = bb.getBoundingClientRect(); const ow = Math.min(a.right, c.right) - Math.max(a.left, c.left), oh = Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top); if (ow > 6 && oh > 6) { n++; if (ex.length < 2) ex.push(t.textContent.trim().slice(0, 25)); break; } } }
     const bb = btn.filter((x, i) => btn.some((y, j) => j > i && !x.contains(y) && !y.contains(x) && (() => { const a = x.getBoundingClientRect(), c = y.getBoundingClientRect(); return Math.min(a.right, c.right) - Math.max(a.left, c.left) > 6 && Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top) > 6; })())).length;
     return { n, bb, ex, over: document.documentElement.scrollWidth - innerWidth }; });
    if (r.n || r.bb || r.over > 2) (out[pg] = out[pg] || {})[w] = r;
   } catch (e) { } await p.close(); }
  await ctx.close(); }
 fs.writeFileSync('/tmp/zz/big/topbar.json', JSON.stringify(out, null, 1));
 for (const [k, v] of Object.entries(out)) console.log(k.padEnd(12), Object.entries(v).map(([w, r]) => w + ': texte/bouton ' + r.n + ' bouton/bouton ' + r.bb + (r.over > 2 ? ' déborde ' + r.over : '') + ' ' + r.ex.join('|')).join('  ;  '));
 await b.close(); })();
