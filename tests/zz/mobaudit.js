// AUDIT DE L'APPLICATION TÉLÉPHONE : chaque page -m sur iPhone 13, première ouverture réelle puis guides fermés
const { chromium, devices } = require('playwright'); const X = require('./xenv'); const fs = require('fs');
const pages = process.argv.slice(2); const OUT = '/tmp/zz/mob'; fs.mkdirSync(OUT, { recursive: true });
(async () => { const b = await chromium.launch(); const R = {};
 for (const pg of pages) { const ctx = await b.newContext({ ...devices['iPhone 13'] }); await X.route(ctx);
  const p = await ctx.newPage(); const E = []; p.on('pageerror', e => E.push(e.message.slice(0, 80))); p.on('dialog', d => d.dismiss().catch(() => { }));
  try { await p.goto('http://localhost:8765/' + pg + '.html'); await p.waitForTimeout(3200);
   await p.screenshot({ path: OUT + '/' + pg + '_0.png' });
   const first = await p.evaluate(() => { const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; };
     const layers = [...document.querySelectorAll('body *')].filter(e => vis(e) && getComputedStyle(e).position === 'fixed' && e.getBoundingClientRect().width > 200 && (e.innerText || '').trim().length > 30).filter((e, i, A) => !A.some(o => o !== e && o.contains(e)));
     return layers.map(e => (e.id || String(e.className).split(' ')[0]) + ' (' + e.innerText.trim().split(/\s+/).length + ' mots)'); });
   // fermer les aides
   await p.evaluate(() => { for (let i = 0; i < 4; i++) { const c = [...document.querySelectorAll('button')].find(x => x.offsetWidth && /^(Compris|C.est parti|Fermer|Passer.*|Plus tard|OK|✕|×)$/i.test(x.textContent.trim())); if (c) c.click(); } document.querySelectorAll('#xt-root,#xtp').forEach(x => x.remove()); });
   await p.waitForTimeout(700); await p.screenshot({ path: OUT + '/' + pg + '_1.png' });
   const m = await p.evaluate(() => { const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.top < innerHeight && r.bottom > 0 && getComputedStyle(e).visibility !== 'hidden'; };
     const T = [...document.querySelectorAll('button,a[href],[role=button],input:not([type=hidden]),select')].filter(vis);
     const small = T.filter(e => { const r = e.getBoundingClientRect(); return (r.width < 44 || r.height < 44) && !/checkbox|radio/.test(e.type || ''); });
     const tiny = T.filter(e => { const r = e.getBoundingClientRect(); return r.width < 32 || r.height < 32; });
     const iconOnly = [...document.querySelectorAll('button')].filter(vis).filter(e => !(e.innerText || '').replace(/[\u{1F000}-\u{1FFFF}☀-➿️✕×▾›‹←→+\-…⋯☰]/gu, '').trim());
     const txt = [...document.querySelectorAll('body *')].filter(e => vis(e) && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim().length > 2));
     const fs = txt.map(e => parseFloat(getComputedStyle(e).fontSize)); const lt12 = fs.filter(x => x < 12).length; const caps = txt.filter(e => getComputedStyle(e).textTransform === 'uppercase').length;
     const fixed = [...document.querySelectorAll('body *')].filter(e => vis(e) && getComputedStyle(e).position === 'fixed' && e.getBoundingClientRect().width > 30).length;
     const body = document.body.innerText; return { over: document.documentElement.scrollWidth - innerWidth, n: T.length, small: small.length, tiny: tiny.length, tinyEx: tiny.slice(0, 4).map(e => (e.title || e.innerText || e.placeholder || e.id || '').trim().slice(0, 18) + ' ' + Math.round(e.getBoundingClientRect().width) + '×' + Math.round(e.getBoundingClientRect().height)), icon: iconOnly.length, ntxt: txt.length, lt12, caps, fixed, dash: (body.match(/ — /g) || []).length, words: body.split(/\s+/).length, h: document.documentElement.scrollHeight }; });
   R[pg] = { first, m, err: [...new Set(E)] };
   console.log(pg.padEnd(15), 'aides au 1er lancement : ' + (first.join(', ') || 'aucune'), '| commandes ' + m.n + ', < 44 px : ' + m.small + ', < 32 px : ' + m.tiny + ' (' + m.tinyEx.join(' ; ') + ') | icônes seules ' + m.icon + ' | textes < 12 px : ' + m.lt12 + '/' + m.ntxt + ' | majuscules ' + m.caps + ' | flottants ' + m.fixed + ' | tirets ' + m.dash + ' | hauteur ' + m.h + (m.over > 2 ? ' | DÉBORDE ' + m.over : '') + (E.length ? ' | ERREURS ' + E[0] : ''));
  } catch (e) { console.log(pg, 'ROBOT', e.message.slice(0, 80)); }
  await ctx.close(); }
 fs.writeFileSync(OUT + '/resultats.json', JSON.stringify(R, null, 1)); await b.close(); })();
