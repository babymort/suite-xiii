const { chromium } = require('playwright'); const X = require('./xenv');
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true }); await X.route(ctx); await X.prep(ctx, 'conduco', '');
 const p = await ctx.newPage(); const E = []; p.on('pageerror', e => E.push(e.message));
 await p.goto('http://localhost:8765/conduco.html?desktop=1'); await p.waitForTimeout(2500);
 await p.evaluate(() => { const s = [...document.querySelectorAll('button')].find(x => /Partir d.un exemple/.test(x.textContent)); s && s.click(); }); await p.waitForTimeout(2500);
 const dl = p.waitForEvent('download', { timeout: 30000 }); await p.evaluate(() => exportXLSX()); const d = await dl; await d.saveAs('/tmp/zz/out/conduco.xlsx'); console.log('ok', E); await b.close(); })();
