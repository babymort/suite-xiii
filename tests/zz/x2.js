const { chromium } = require('playwright'); const X = require('./xenv');
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ acceptDownloads: true, viewport: { width: 1440, height: 900 } }); await X.route(ctx);
 for (const [pg, fn] of [['planno', 'exportCsv'], ['transporto', 'exportCsv'], ['lumo', 'exportCsv'], ['matos', 'exportCsv'], ['casto', 'exportCsv'], ['sono', 'exportCsv'], ['runo', 'exportCsv'], ['posto', 'exportCsv']]) {
  await X.prep(ctx, pg); await ctx.addInitScript(() => { try { if (!localStorage.getItem('xiii.projets')) localStorage.setItem('xiii.projets', JSON.stringify({ list: [{ id: 'p1', ptype: 'live', title: 'Concert test' }], active: 'p1' })); } catch (e) { } }); const p = await ctx.newPage(); const E = []; p.on('pageerror', e => E.push(e.message));
  await p.goto('http://localhost:8765/' + pg + '.html'); await p.waitForTimeout(2000);
  // charger l'exemple si possible
  await p.evaluate(() => { const t = document.querySelector('.xem-trio [data-k=ex]') || [...document.querySelectorAll('button,a')].find(x => x.offsetWidth && /exemple|planning type/i.test(x.textContent) && x.textContent.length < 60); t && t.click(); });
  await p.waitForTimeout(1500);
  await p.evaluate(() => { const c = [...document.querySelectorAll('button,[role=button],.xm-t,li,div')].filter(x => x.offsetWidth && x.children.length < 6 && /Concert|Live|Plateau TV|Fiction/i.test(x.textContent) && x.textContent.length < 120).pop(); c && c.click(); });
  await p.waitForTimeout(3000);
  const dls = []; p.on('download', d => dls.push(d));
  await p.evaluate(f => { try { window[f] ? window[f]() : eval(f + '()'); } catch (e) { console.error(e) } }, fn); await p.waitForTimeout(3500);
  const bar = await p.evaluate(() => !!document.getElementById('xcsv-bar'));
  for (const d of dls) { const n = d.suggestedFilename(); await d.saveAs('/tmp/zz/x2/' + pg + '__' + n); }
  console.log(pg.padEnd(11), dls.map(d => d.suggestedFilename()).join(' | ') || 'AUCUN', '| bandeau', bar, E.length ? '| ERR ' + E[0] : ''); await p.close(); }
 await b.close(); })();
