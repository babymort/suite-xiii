const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ proxy: process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY } : undefined, args: ['--ignore-certificate-errors'] }); const ctx = await b.newContext({ viewport: { width: 1600, height: 900 }, acceptDownloads: true }); await ctx.route('**/*', r => (r.request().url().startsWith('http://localhost') || /cdnjs|jsdelivr|unpkg/.test(r.request().url())) ? r.continue() : r.abort());
 await ctx.addInitScript(() => { localStorage.setItem('xiii.tips.off', 'true'); localStorage.setItem('xiii.tour2.syno.hide', '1'); });
 const p = await ctx.newPage(); const E = []; p.on('pageerror', e => E.push(e.message)); p.on('console', m => { if (m.type() === 'error') E.push(m.text().slice(0, 100)); });
 await p.goto('http://localhost:8765/syno.html?desktop=1'); await p.waitForTimeout(3000);
 await p.evaluate(() => { const s = [...document.querySelectorAll('button')].find(x => /Partir d.un exemple/.test(x.textContent)); if (s) s.click(); }); await p.waitForTimeout(3000);
 for (const f of ['png', 'pngw']) { const dl = p.waitForEvent('download', { timeout: 90000 }); await p.evaluate(f => { try { delete window.showSaveFilePicker; } catch (e) { } window.showSaveFilePicker = undefined; document.getElementById('export-format').value = f; document.querySelectorAll('#xt-root').forEach(x => x.remove()); exportVisual(); }, f);
  const D = await dl; await D.saveAs('/tmp/zz/syno_' + f + '.png'); await p.waitForTimeout(800); }
 console.log('thème après export :', await p.evaluate(() => document.body.classList.contains('light-theme') ? 'clair' : 'sombre'), 'erreurs :', E); await b.close(); })();
