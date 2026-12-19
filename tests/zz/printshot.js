const { chromium } = require('playwright'); const X = require('./xenv'); const { execSync } = require('child_process');
(async () => { const b = await chromium.launch(); const out = [];
 for (const pg of process.argv.slice(2)) { const c = await b.newContext({ viewport: { width: 1440, height: 900 } }); await X.route(c); await X.prep(c, pg, 'dark');
  await c.addInitScript(() => { try { localStorage.setItem('xiii.projets', JSON.stringify({ list: [{ id: 'p1', ptype: 'live', title: 'Concert test' }], active: 'p1' })); } catch (e) { } });
  const p = await c.newPage(); await p.goto('http://localhost:8765/' + pg + '.html'); await p.waitForTimeout(2500);
  await p.evaluate(() => { window.__xmQuick = 1; const t = document.querySelector('.xem-trio [data-k=ex]') || [...document.querySelectorAll('button,a')].find(x => x.offsetWidth && /exemple/i.test(x.textContent) && x.textContent.length < 60); t && t.click(); });
  await p.waitForTimeout(1500); await p.evaluate(() => { const c = [...document.querySelectorAll('button')].find(x => x.offsetWidth && /Charger l.exemple|Appliquer/.test(x.textContent)); c && c.click(); }); await p.waitForTimeout(3000);
  await p.evaluate(() => { try { window.XPRINT && XPRINT.before(); } catch (e) { } }); await p.emulateMedia({ media: 'print' }); await p.pdf({ path: '/tmp/zz/pr/' + pg + '.pdf', format: 'A4', printBackground: true });
  execSync('pdftoppm -r 30 -png -f 1 -l 2 /tmp/zz/pr/' + pg + '.pdf /tmp/zz/pr/' + pg); const n = execSync('pdfinfo /tmp/zz/pr/' + pg + '.pdf | grep Pages').toString().trim(); out.push(pg + ' ' + n); await c.close(); }
 console.log(out.join('\n')); await b.close(); })();
