const { chromium } = require('playwright'); const X = require('./xenv');
(async () => { const b = await chromium.launch(); for (const a of ['matos', 'lumo', 'posto']) { const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); await X.route(ctx); await X.prep(ctx, a, '');
 await ctx.addInitScript(() => { if (!localStorage.getItem('xiii.projets')) localStorage.setItem('xiii.projets', JSON.stringify({ active: 'p1', list: [{ id: 'p1', title: 'Concert test', genre: 'live' }] })); });
 const p = await ctx.newPage(); const E = []; p.on('pageerror', e => E.push(e.message)); await p.goto('http://localhost:8765/' + a + '.html?desktop=1'); await p.waitForTimeout(3000);
 await p.evaluate(() => document.querySelector('.xem-trio [data-k=ex]').click()); await p.waitForTimeout(6000);
 console.log(a, '· fenêtre de choix :', await p.evaluate(() => !!document.getElementById('xmd-ov')), '· écran vide encore là :', await p.evaluate(() => !!(document.querySelector('.xem-trio') && document.querySelector('.xem-trio').offsetWidth)), E); await ctx.close(); } await b.close(); })();
