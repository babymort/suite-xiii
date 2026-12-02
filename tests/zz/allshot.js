// Captures de tous les outils, avec l'exemple chargé si l'outil en propose un : node allshot.js <theme> <dossier> <app...>
const { chromium } = require('playwright'); const X = require('./xenv'); const fs = require('fs');
const [th, dir, ...apps] = process.argv.slice(2); fs.mkdirSync(dir, { recursive: true });
const EX = { syno: "createTabFromTemplate('builtin', 0)" };
(async () => { const b = await chromium.launch(); const Q = apps.slice(); const log = {};
 await Promise.all([0, 1, 2].map(async () => { while (Q.length) { const a = Q.shift();
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); await X.route(ctx); await X.prep(ctx, a, th === 'defaut' ? '' : th);
  const p = await ctx.newPage(); const E = []; p.on('pageerror', e => E.push(e.message.slice(0, 80))); p.on('dialog', d => d.dismiss().catch(() => { }));
  try { await p.goto('http://localhost:8765/' + a + '.html?desktop=1'); await p.waitForTimeout(2800);
   await p.screenshot({ path: dir + '/' + a + '_0.png' });
   const how = await p.evaluate(ex => { document.querySelectorAll('#xt-root').forEach(x => x.remove());
     if (ex) { try { eval(ex); return 'modèle'; } catch (e) { return 'err'; } }
     const s = [...document.querySelectorAll('button,[role=button],a')].find(x => x.getClientRects().length && /Partir d.un exemple|Charger l.exemple|exemple/i.test(x.textContent || ''));
     if (s) { s.click(); return 'bouton « ' + s.textContent.trim().replace(/\s+/g, ' ').slice(0, 40) + ' »'; } return 'aucun'; }, EX[a] || '');
   await p.waitForTimeout(1500);
   // un éventuel choix d'exemple : prendre le premier
   const how2 = await p.evaluate(() => { const ov = [...document.querySelectorAll('body>*')].filter(e => getComputedStyle(e).position === 'fixed' && e.getBoundingClientRect().width > 250 && /exemple/i.test(e.innerText || '')).pop(); if (!ov) return ''; const c = [...ov.querySelectorAll('button,[data-ex],.card,li')].filter(x => x.getClientRects().length && !/fermer|annuler|retour|✕|×/i.test(x.textContent)).find(x => x.textContent.trim().length > 3 && !/Partir d.un exemple/i.test(x.textContent)); if (c) { c.click(); return ' → ' + c.textContent.trim().replace(/\s+/g, ' ').slice(0, 40); } return ''; });
   await p.waitForTimeout(600);
   const how3 = await p.evaluate(() => { const c = [...document.querySelectorAll('button')].find(x => x.getClientRects().length && /^\s*\S*\s*Charger l.exemple\s*$/i.test(x.textContent)); if (c) { c.click(); return ' → chargé'; } return ''; });
   await p.waitForTimeout(1800);
   // fermer les guides restés ouverts (« Compris », « C'est parti », ✕)
   await p.evaluate(() => { for (let i = 0; i < 3; i++) { const c = [...document.querySelectorAll('button')].find(x => x.getClientRects().length && /^(Compris|C.est parti|Fermer|OK)$/i.test(x.textContent.trim())); if (c) c.click(); } document.querySelectorAll('#xt-root,#xtp').forEach(x => x.remove()); });
   await p.waitForTimeout(500);
   await p.screenshot({ path: dir + '/' + a + '_1.png' });
   log[a] = how + how2 + how3 + (E.length ? ' · ERREURS ' + [...new Set(E)].join(' | ') : '');
  } catch (e) { log[a] = 'ROBOT ' + e.message.slice(0, 60); }
  await ctx.close(); } }));
 fs.writeFileSync(dir + '/log.json', JSON.stringify(log, null, 1)); for (const a of apps) console.log(a.padEnd(12), log[a]); await b.close(); })();
