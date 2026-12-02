const { chromium } = require('playwright'); const X = require('./xenv');
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1600, height: 900 }, acceptDownloads: true }); await X.route(ctx); await X.prep(ctx, 'syno');
 const p = await ctx.newPage(); const E = []; p.on('pageerror', e => E.push(e.message));
 await p.goto('http://localhost:8765/syno.html?desktop=1'); await p.waitForTimeout(3000);
 await p.evaluate(() => createTabFromTemplate('builtin', 0)); await p.waitForTimeout(2000);
 for (const f of ['png', 'pngw', 'jpg']) { const dl = p.waitForEvent('download', { timeout: 90000 }); await p.evaluate(f => { window.showSaveFilePicker = undefined; const s = document.getElementById('export-format'); if (![...s.options].some(o => o.value === f)) return; s.value = f; exportVisual(); }, f);
  try { const D = await dl; await D.saveAs('/tmp/zz/out/syno_' + f + '.' + (f === 'jpg' ? 'jpg' : 'png')); console.log(f, 'ok', D.suggestedFilename()); } catch (e) { console.log(f, 'pas de fichier'); } await p.waitForTimeout(500); }
 console.log(E); await b.close(); })();
