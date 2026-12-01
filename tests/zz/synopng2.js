const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1600, height: 900 }, acceptDownloads: true }); await ctx.route('**/*', r => r.request().url().startsWith('http://localhost') ? r.continue() : r.abort());
 await ctx.addInitScript(() => { localStorage.setItem('xiii.tips.off', 'true'); localStorage.setItem('xiii.tour2.syno.hide', '1');
  window.html2canvas = async (el, o) => { window.__cap = { bg: o.backgroundColor, light: document.body.classList.contains('light-theme'), title: [...el.querySelectorAll('div')].map(d => d.style.color && /SYNO XIII -/.test(d.textContent) ? getComputedStyle(d).color : '').filter(Boolean)[0] }; const c = document.createElement('canvas'); c.width = 400; c.height = 300; const g = c.getContext('2d'); g.fillStyle = o.backgroundColor || '#000'; g.fillRect(0, 0, 400, 300); return c; }; });
 const p = await ctx.newPage(); const E = []; p.on('pageerror', e => E.push(e.message));
 await p.goto('http://localhost:8765/syno.html?desktop=1'); await p.waitForTimeout(3000);
 await p.evaluate(() => { const s = [...document.querySelectorAll('button')].find(x => /Partir d.un exemple/.test(x.textContent)); if (s) s.click(); }); await p.waitForTimeout(3000);
 for (const f of ['png', 'pngw']) { const dl = p.waitForEvent('download', { timeout: 30000 }).catch(() => null); await p.evaluate(f => { window.showSaveFilePicker = undefined; document.getElementById('export-format').value = f; document.querySelectorAll('#xt-root').forEach(x => x.remove()); exportVisual(); }, f);
  const D = await dl; await p.waitForTimeout(500); console.log(f, '→ capture :', JSON.stringify(await p.evaluate(() => window.__cap)), '· fichier :', D ? D.suggestedFilename() : 'aucun', '· thème après :', await p.evaluate(() => document.body.classList.contains('light-theme') ? 'clair' : 'sombre')); }
 await p.evaluate(() => { document.body.classList.add('light-theme'); updateCables(); document.querySelectorAll('#xt-root,#xtp').forEach(x => x.remove()); }); await p.waitForTimeout(500); await p.screenshot({ path: '/tmp/zz/syno_light.png' });
 console.log('erreurs :', E); await b.close(); })();
