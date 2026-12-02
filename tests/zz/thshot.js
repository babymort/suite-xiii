// Captures d'un outil (avec exemple) et de l'accueil dans un thème donné : node thshot.js <theme> <app...>
const { chromium } = require('playwright'); const X = require('./xenv');
const [th, ...apps] = process.argv.slice(2);
const EX = { syno: "createTabFromTemplate('builtin', 0)" };
(async () => { const b = await chromium.launch();
 for (const a of apps) { const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 }); await X.route(ctx); await X.prep(ctx, a, th);
  const p = await ctx.newPage(); const E = []; p.on('pageerror', e => E.push(e.message.slice(0, 80)));
  await p.goto('http://localhost:8765/' + a + '.html' + (a === 'index' ? '' : '?desktop=1')); await p.waitForTimeout(3000);
  await p.evaluate(ex => { try { if (ex) eval(ex); else { const s = [...document.querySelectorAll('button')].find(x => /Partir d.un exemple|Charger l.exemple|Exemple/.test(x.textContent) && x.getClientRects().length); if (s) s.click(); } } catch (e) { } }, EX[a] || '');
  await p.waitForTimeout(1800);
  await p.evaluate(() => { document.querySelectorAll('#xt-root,#xtp,#xoff,#xau-chip,.xg-ov').forEach(x => x.remove()); document.querySelectorAll('iframe').forEach(f => { try { f.contentDocument.querySelectorAll('#xt-root,#xtp,[id^=xwn],.xwn-ov,#xnew-ov').forEach(x => x.remove()); } catch (e) { } }); const m = [...document.querySelectorAll('body>*')].filter(e => getComputedStyle(e).position === 'fixed' && e.getBoundingClientRect().width > 300 && /exemple/i.test(e.innerText || '')); m.forEach(x => x.remove()); });
  await p.mouse.click(720, 880).catch(() => { }); await p.waitForTimeout(400);
  await p.screenshot({ path: '/tmp/zz/out/th_' + th + '_' + a + '.png' });
  if (process.env.SET) { await p.evaluate(() => { const g = document.getElementById('xs-gear') || document.querySelector('[data-a=settings]'); if (g) g.click(); }); await p.waitForTimeout(1200); await p.screenshot({ path: '/tmp/zz/out/th_' + th + '_' + a + '_set.png' }); }
  console.log(th, a, E.length ? 'ERREURS ' + E.join(' | ') : 'ok'); await ctx.close(); }
 await b.close(); })();
