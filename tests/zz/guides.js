const { chromium } = require('playwright'); const X = require('./xenv');
(async () => { const b = await chromium.launch(); for (const a of process.argv.slice(2)) { const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); await X.route(ctx); await X.prep(ctx, a, '');
 const p = await ctx.newPage(); const E = []; p.on('pageerror', e => E.push(e.message)); await p.goto('http://localhost:8765/' + a + '.html?desktop=1'); await p.waitForTimeout(2500);
 const r = await p.evaluate(async () => { const b = [...document.querySelectorAll('button,[onclick]')].find(x => /Guide|help|aide/i.test((x.title || '') + (x.getAttribute('onclick') || '')) && /Guide|openHelp|showHelp|help\(/i.test((x.getAttribute('onclick') || '') + (x.title || ''))); if (b) b.click(); await new Promise(r => setTimeout(r, 900));
  const box = document.querySelector('[data-xgd]'); if (!box) return 'non replié (bouton ' + (b ? (b.title || b.getAttribute('onclick')).slice(0, 40) : 'introuvable') + ')';
  const words = t => t.trim().split(/\s+/).filter(Boolean).length; return 'replié : ' + words(box.innerText) + ' mots visibles, ' + box.querySelectorAll('.xgd-h').length + ' parties'; });
 await p.screenshot({ path: '/tmp/zz/out/guide_' + a + '.png' }); console.log(a.padEnd(12), r, E.length ? E : ''); await ctx.close(); } await b.close(); })();
