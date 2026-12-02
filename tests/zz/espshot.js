const { chromium } = require('playwright'); const X = require('./xenv');
const [th, out] = process.argv.slice(2);
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); await X.route(ctx); await X.prep(ctx, 'index', th);
 await ctx.addInitScript(() => { try { localStorage.setItem('xiii.tour2.espace.hide', '1'); } catch (e) { } });
 const p = await ctx.newPage(); await p.goto('http://localhost:8765/espace.html'); await p.waitForTimeout(3500);
 for (const f of p.frames()) { try { await f.evaluate(() => { document.querySelectorAll('#xt-root,#xtp,#xoff,#xau-chip').forEach(x => x.remove()); [...document.querySelectorAll('body>*')].filter(e => getComputedStyle(e).position === 'fixed' && /Quoi de neuf|Bienvenue/.test(e.innerText || '')).forEach(x => x.remove()); }); } catch (e) { } }
 await p.waitForTimeout(400); await p.screenshot({ path: out }); await b.close(); })();
