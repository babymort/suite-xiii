// AUDIT DES TEXTES : tout ce qu'un nouvel utilisateur lit à la première ouverture (guides, accueils vides, infobulles, menus)
const { chromium } = require('playwright'); const X = require('./xenv'); const fs = require('fs');
const apps = process.argv.slice(2); const OUT = '/tmp/zz/txt'; fs.mkdirSync(OUT, { recursive: true });
(async () => { const b = await chromium.launch(); const Q = apps.slice();
 await Promise.all([0, 1, 2].map(async () => { while (Q.length) { const a = Q.shift();
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); await X.route(ctx);
  await ctx.addInitScript(() => { try { localStorage.setItem('xiii.autosave.later', String(Date.now() + 9e9)); } catch (e) { } }); // première visite réelle : guides et visites guidées non masqués
  const p = await ctx.newPage(); p.on('dialog', d => d.dismiss().catch(() => { }));
  try { await p.goto('http://localhost:8765/' + a + '.html?desktop=1'); await p.waitForTimeout(3500);
   const first = await p.evaluate(() => { const vis = e => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden';
     const layers = [...document.querySelectorAll('body *')].filter(e => vis(e) && getComputedStyle(e).position === 'fixed' && e.getBoundingClientRect().width > 220 && e.getBoundingClientRect().height > 60 && (e.innerText || '').trim().length > 40).filter((e, i, A) => !A.some(o => o !== e && o.contains(e)));
     const btns = [...document.querySelectorAll('#top-bar button,#toolbar button')].filter(vis);
     const lbl = btns.filter(x => { const l = x.querySelector('.btn-label'); return l && l.getBoundingClientRect().width > 2 && l.textContent.trim(); }).length;
     return { layers: layers.map(e => ({ id: e.id || e.className.toString().slice(0, 30), txt: e.innerText.trim(), words: e.innerText.trim().split(/\s+/).length })), nbtn: btns.length, nlabel: lbl,
      titles: [...new Set([...document.querySelectorAll('[title]')].map(e => e.title.trim()).filter(Boolean))], ph: [...new Set([...document.querySelectorAll('[placeholder]')].map(e => e.placeholder.trim()).filter(Boolean))],
      body: document.body.innerText };
   });
   fs.writeFileSync(OUT + '/' + a + '.json', JSON.stringify(first));
   console.log(a.padEnd(12), 'couches au 1er lancement : ' + first.layers.length + ' (' + first.layers.map(l => l.words + ' mots').join(', ') + ') · boutons de barre ' + first.nbtn + ', avec texte visible ' + first.nlabel + ' · infobulles ' + first.titles.length);
  } catch (e) { console.log(a, 'ROBOT', e.message.slice(0, 80)); }
  await ctx.close(); } }));
 await b.close(); })();
