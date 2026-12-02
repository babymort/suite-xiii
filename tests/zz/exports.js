// AUDIT DES EXPORTS : chaque outil avec son exemple, chaque entrée du menu « Exporter » déclenchée, fichiers gardés
const { chromium } = require('playwright'); const X = require('./xenv'); const fs = require('fs');
const OUT = '/tmp/zz/exp'; const apps = process.argv.slice(2);
const EX = { syno: "createTabFromTemplate('builtin', 0)" };
async function loadExample(p, a) {
 await p.evaluate(ex => { document.querySelectorAll('#xt-root').forEach(x => x.remove()); if (ex) { try { eval(ex); } catch (e) { } return; }
  const s = [...document.querySelectorAll('button,[role=button],a')].find(x => x.getClientRects().length && /Partir d.un exemple|Charger l.exemple/i.test(x.textContent || '')); if (s) s.click(); }, EX[a] || '');
 await p.waitForTimeout(1300);
 await p.evaluate(() => { const ov = [...document.querySelectorAll('body>*')].filter(e => getComputedStyle(e).position === 'fixed' && e.getBoundingClientRect().width > 250 && /exemple/i.test(e.innerText || '')).pop(); if (!ov) return; const c = [...ov.querySelectorAll('button,[data-ex],.card,li')].filter(x => x.getClientRects().length && !/fermer|annuler|retour|✕|×/i.test(x.textContent)).find(x => x.textContent.trim().length > 3 && !/Partir d.un exemple|Pré-remplir|origine/i.test(x.textContent)); if (c) c.click(); });
 await p.waitForTimeout(500);
 await p.evaluate(() => { const c = [...document.querySelectorAll('button')].find(x => x.getClientRects().length && /^\s*\S*\s*Charger l.exemple\s*$/i.test(x.textContent)); if (c) c.click(); });
 await p.waitForTimeout(2500);
 await p.evaluate(() => { for (let i = 0; i < 3; i++) { const c = [...document.querySelectorAll('button')].find(x => x.getClientRects().length && /^(Compris|C.est parti|OK)$/i.test(x.textContent.trim())); if (c) c.click(); } document.querySelectorAll('#xt-root,#xtp').forEach(x => x.remove()); });
}
(async () => { fs.mkdirSync(OUT, { recursive: true }); const b = await chromium.launch(); const Q = apps.slice(); const R = {};
 await Promise.all([0, 1, 2].map(async () => { while (Q.length) { const a = Q.shift(); R[a] = [];
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true }); await X.route(ctx); await X.prep(ctx, a, '');
  await ctx.addInitScript(() => { window.print = () => { window.__printed = (window.__printed || 0) + 1; }; try { delete window.showSaveFilePicker; } catch (e) { } window.showSaveFilePicker = undefined; });
  const p = await ctx.newPage(); const E = []; p.on('pageerror', e => E.push(e.message.slice(0, 90))); p.on('dialog', d => { E.push('dialogue : ' + d.message().slice(0, 80)); d.dismiss().catch(() => { }); });
  try { await p.goto('http://localhost:8765/' + a + '.html?desktop=1'); await p.waitForTimeout(2800); await loadExample(p, a);
   const items = await p.evaluate(() => { const b = document.getElementById('xtop-exp'); if (!b) return null; b.click(); const L = [...document.querySelectorAll('#xb-menu [data-i]')].map(x => x.innerText.replace(/\s+/g, ' ').trim()); document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); document.body.click(); return L; });
   if (!items) { R[a].push({ item: '(pas de menu Exporter)' }); }
   for (let i = 0; items && i < items.length; i++) { const it = items[i]; if (/Fichier du projet|projet en fichier/i.test(it) && i > 0) { /* gardé : export du projet */ }
    const rec = { item: it, files: [], popups: [], notes: [] }; E.length = 0;
    const dls = []; const onDl = d => dls.push(d); p.on('download', onDl); const pops = []; const onPop = q => pops.push(q); ctx.on('page', onPop);
    await p.evaluate(() => { window.__printed = 0; });
    await p.evaluate(i => { const b = document.getElementById('xtop-exp'); b.click(); const x = document.querySelectorAll('#xb-menu [data-i]')[i]; if (x) x.click(); }, i).catch(e => rec.notes.push('clic : ' + e.message.slice(0, 60)));
    await p.waitForTimeout(3500);
    // une fenêtre d'options s'est ouverte ? on la capture puis on valide
    const dlg = await p.evaluate(() => { const W = [...document.querySelectorAll('body>*')].filter(e => e.getClientRects().length && getComputedStyle(e).position === 'fixed' && e.getBoundingClientRect().width > 280 && e.getBoundingClientRect().height > 160 && !/xt-root|xoff|xau-chip/.test(e.id)); const w = W.pop(); if (!w) return null; const btn = [...w.querySelectorAll('button')].filter(b => b.getClientRects().length && /export|génér|télécharg|créer|enregistr|pdf|imprimer|word|excel|csv|png|jpeg|valider|lancer/i.test(b.textContent) && !/annuler|fermer/i.test(b.textContent)).pop(); return { t: (w.innerText || '').replace(/\s+/g, ' ').slice(0, 140), b: btn ? btn.textContent.trim().slice(0, 40) : '' }; });
    if (dlg) { const fn = OUT + '/' + a + '_' + i + '_fenetre.png'; await p.screenshot({ path: fn }); rec.notes.push('fenêtre : ' + dlg.t); rec.dialog = fn;
     if (dlg.b) { rec.notes.push('bouton : ' + dlg.b); await p.evaluate(t => { const W = [...document.querySelectorAll('body>*')].filter(e => e.getClientRects().length && getComputedStyle(e).position === 'fixed' && e.getBoundingClientRect().width > 280); const w = W.pop(); const btn = [...w.querySelectorAll('button')].filter(b => b.getClientRects().length && b.textContent.trim().slice(0, 40) === t).pop(); if (btn) btn.click(); }, dlg.b); await p.waitForTimeout(5000); } }
    for (const d of dls) { const fn = OUT + '/' + a + '_' + i + '_' + d.suggestedFilename().replace(/[^\w.\-]+/g, '_'); try { await d.saveAs(fn); rec.files.push(fn); } catch (e) { rec.notes.push('téléchargement raté'); } }
    for (const q of pops) { try { await q.waitForLoadState('load', { timeout: 8000 }); await q.waitForTimeout(2500); const fn = OUT + '/' + a + '_' + i + '_fenetre-impression'; await q.screenshot({ path: fn + '.png', fullPage: false }); try { await q.pdf({ path: fn + '.pdf', printBackground: true }); rec.files.push(fn + '.pdf'); } catch (e) { } rec.popups.push(q.url().slice(0, 80)); await q.close(); } catch (e) { rec.notes.push('fenêtre : ' + e.message.slice(0, 50)); } }
    const pr = await p.evaluate(() => window.__printed || 0).catch(() => 0); if (pr) { rec.notes.push('impression du navigateur demandée'); const fn = OUT + '/' + a + '_' + i + '_impression.pdf'; try { await p.emulateMedia({ media: 'print' }); await p.pdf({ path: fn, printBackground: true }); await p.emulateMedia({ media: 'screen' }); rec.files.push(fn); } catch (e) { } }
    p.off('download', onDl); ctx.off('page', onPop); if (E.length) rec.notes.push('ERREURS ' + [...new Set(E)].join(' | '));
    // tout fermer avant l'entrée suivante
    await p.keyboard.press('Escape').catch(() => { }); await p.keyboard.press('Escape').catch(() => { }); await p.waitForTimeout(300);
    if (!p.url().includes('/' + a + '.html')) { await p.goto('http://localhost:8765/' + a + '.html?desktop=1'); await p.waitForTimeout(2500); }
    R[a].push(rec); }
  } catch (e) { R[a].push({ item: 'ROBOT', notes: [e.message.slice(0, 120)] }); }
  console.log('· ' + a + ' : ' + R[a].length + ' export(s), ' + R[a].reduce((n, r) => n + ((r.files || []).length), 0) + ' fichier(s)');
  await ctx.close().catch(() => { }); } }));
 fs.writeFileSync(OUT + '/resultats.json', JSON.stringify(R, null, 1)); await b.close(); })();
