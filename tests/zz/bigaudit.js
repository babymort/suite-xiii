// GRAND AUDIT : chaque page de la suite, bureau 1440 (thème sombre puis clair) + largeur téléphone 390.
// Erreurs, liens, accessibilité, contraste, mise en page, textes. Résultats : /tmp/zz/big/resultats.json + captures.
const { chromium, devices } = require('playwright'); const X = require('./xenv'); const fs = require('fs'); const path = require('path');
const ROOT = '/home/claude/suite-xiii/'; const OUT = '/tmp/zz/big'; fs.mkdirSync(OUT, { recursive: true });
const pages = process.argv.slice(2).length ? process.argv.slice(2) : fs.readdirSync(ROOT).filter(f => f.endsWith('.html')).map(f => f.slice(0, -5));
const PROBE = () => {
  const vis = e => { const r = e.getBoundingClientRect(); if (!(r.width > 0 && r.height > 0)) return false; const s = getComputedStyle(e); return s.visibility !== 'hidden' && s.opacity !== '0' && r.bottom > 0 && r.top < innerHeight * 3; };
  const name = e => (e.getAttribute('aria-label') || e.title || e.innerText || e.value || e.getAttribute('alt') || (e.querySelector('img[alt],svg title') || {}).textContent || '').trim();
  const rgb = c => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,\/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p[3] == null ? 1 : p[3] }; };
  const lum = c => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(c.r) + .7152 * f(c.g) + .0722 * f(c.b); };
  const bgOf = e => { let acc = null; for (let n = e; n; n = n.parentElement) { const s = getComputedStyle(n); if (s.backgroundImage && s.backgroundImage !== 'none' && !/gradient\(.*transparent/.test(s.backgroundImage)) return 'img'; const c = rgb(s.backgroundColor); if (c && c.a > .85) return c; } const b = rgb(getComputedStyle(document.documentElement).backgroundColor); return b && b.a > .5 ? b : { r: 255, g: 255, b: 255 }; };
  const R = { title: document.title, lang: document.documentElement.lang, desc: !!document.querySelector('meta[name=description]'), over: document.documentElement.scrollWidth - innerWidth };
  const ctl = [...document.querySelectorAll('button,a[href],[role=button],input:not([type=hidden]),select,textarea')].filter(vis);
  R.noName = ctl.filter(e => !name(e) && !(e.labels && e.labels.length) && !e.placeholder).slice(0, 40).map(e => e.outerHTML.slice(0, 90));
  R.iconNoTitle = ctl.filter(e => e.tagName === 'BUTTON' && !(e.innerText || '').replace(/[\u{1F000}-\u{1FFFF}☀-➿️✕×▾›‹←→+\-…⋯☰\s]/gu, '') && !e.title && !e.getAttribute('aria-label')).length;
  R.imgNoAlt = [...document.images].filter(i => vis(i) && !i.hasAttribute('alt')).length;
  R.inputNoLabel = [...document.querySelectorAll('input:not([type=hidden]):not([type=button]):not([type=submit]),select,textarea')].filter(e => vis(e) && !(e.labels && e.labels.length) && !e.getAttribute('aria-label') && !e.title && !e.placeholder).length;
  const ids = {}; document.querySelectorAll('[id]').forEach(e => ids[e.id] = (ids[e.id] || 0) + 1); R.dupIds = Object.entries(ids).filter(([k, n]) => n > 1).map(([k, n]) => k + '×' + n).slice(0, 15);
  const txt = [...document.querySelectorAll('body *')].filter(e => vis(e) && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim().length > 1));
  R.ntxt = txt.length; R.lt11 = 0; R.contrast = []; R.caps = 0; R.clipped = [];
  for (const e of txt) { const s = getComputedStyle(e); const fs = parseFloat(s.fontSize); if (fs < 11) R.lt11++; if (s.textTransform === 'uppercase') R.caps++;
    const fg = rgb(s.color); const bg = bgOf(e); if (fg && bg !== 'img' && fg.a > .3) { const a = fg.a; const f = { r: fg.r * a + bg.r * (1 - a), g: fg.g * a + bg.g * (1 - a), b: fg.b * a + bg.b * (1 - a) }; const L1 = lum(f), L2 = lum(bg); const cr = (Math.max(L1, L2) + .05) / (Math.min(L1, L2) + .05); const big = fs >= 24 || (fs >= 18.6 && +s.fontWeight >= 700); if (cr < (big ? 3 : 4.5) && e.getBoundingClientRect().top < innerHeight) R.contrast.push([+cr.toFixed(2), e.textContent.trim().slice(0, 30), e.tagName + '.' + String(e.className).split(' ')[0]]); }
    if ((e.scrollWidth > e.clientWidth + 2) && s.overflow !== 'visible' && s.textOverflow !== 'ellipsis' && e.clientWidth > 20) R.clipped.push(e.textContent.trim().slice(0, 30)); }
  R.contrastN = R.contrast.length; R.contrast = R.contrast.sort((a, b) => a[0] - b[0]).slice(0, 12); R.clipped = R.clipped.slice(0, 10);
  const fx = [...document.querySelectorAll('body *')].filter(e => vis(e) && /fixed|sticky/.test(getComputedStyle(e).position) && e.getBoundingClientRect().top < innerHeight && e.getBoundingClientRect().width > 24 && e.getBoundingClientRect().height < innerHeight * .9).filter((e, i, A) => !A.some(o => o !== e && o.contains(e)));
  R.overlap = []; for (let i = 0; i < fx.length; i++) for (let j = i + 1; j < fx.length; j++) { const a = fx[i].getBoundingClientRect(), b = fx[j].getBoundingClientRect(); const w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); if (w > 8 && h > 8) R.overlap.push((fx[i].id || String(fx[i].className).split(' ')[0] || fx[i].tagName) + ' / ' + (fx[j].id || String(fx[j].className).split(' ')[0] || fx[j].tagName)); }
  R.overlap = R.overlap.slice(0, 8);
  const small = ctl.filter(e => { const r = e.getBoundingClientRect(); return (r.width < 24 || r.height < 24) && !/checkbox|radio|range/.test(e.type || ''); }); R.tiny = small.length;
  const body = document.body.innerText; R.dash = (body.match(/ — /g) || []).length; R.excl = (body.match(/\w ?!/g) || []).length;
  R.eng = [...new Set((body.match(/\b(dashboard|checklist|widgets?|setup|workflow|preview|template|tips?|feedback|upload|download|tracking|loading|settings|save|cancel|delete|edit|undefined|NaN|null)\b/gi) || []).map(x => x.toLowerCase()))];
  R.links = [...document.querySelectorAll('a[href]')].map(a => a.getAttribute('href')).filter(h => /^[\w\-./]+\.html(\?|#|$)/.test(h) && !/^https?:/.test(h)).map(h => h.split(/[?#]/)[0]);
  R.layers = [...document.querySelectorAll('body *')].filter(e => vis(e) && getComputedStyle(e).position === 'fixed' && e.getBoundingClientRect().width > 260 && e.getBoundingClientRect().height > 120 && (e.innerText || '').trim().length > 40).filter((e, i, A) => !A.some(o => o !== e && o.contains(e))).map(e => e.id || String(e.className).split(' ')[0]);
  R.words = body.split(/\s+/).length; R.btnText = ctl.filter(e => e.tagName === 'BUTTON').length;
  return R;
};
(async () => {
  const b = await chromium.launch(); const RES = fs.existsSync(OUT + '/resultats.json') ? JSON.parse(fs.readFileSync(OUT + '/resultats.json')) : {};
  for (const pg of pages) {
    const mobile = /-m$/.test(pg); const R = { errs: [], req: [] };
    for (const mode of mobile ? ['mob'] : ['dark', 'ex', 'light', 'w390']) {
      const ctx = await b.newContext(mode === 'mob' ? { ...devices['iPhone 13'] } : { viewport: mode === 'w390' ? { width: 390, height: 844 } : { width: 1440, height: 900 } });
      await X.route(ctx); await X.prep(ctx, pg.replace(/-m$/, ''), mode === 'light' ? 'light' : ((mode === 'dark' || mode === 'ex') ? 'dark' : ''));
      const p = await ctx.newPage(); p.on('pageerror', e => R.errs.push(mode + ': ' + e.message.slice(0, 120))); p.on('console', m => { if (m.type() === 'error' && !/net::ERR|Failed to load resource|ERR_FAILED/.test(m.text())) R.errs.push(mode + ' console: ' + m.text().slice(0, 120)); });
      p.on('response', r => { if (r.url().startsWith('http://localhost') && r.status() >= 400) R.req.push(r.status() + ' ' + r.url().replace('http://localhost:8765/', '')); });
      p.on('dialog', d => d.dismiss().catch(() => { }));
      try { await p.goto('http://localhost:8765/' + pg + '.html', { waitUntil: 'load', timeout: 20000 }); await p.waitForTimeout(2600);
        if (mode === 'ex') { const ok = await p.evaluate(() => { const c = [...document.querySelectorAll('button,a')].find(x => x.offsetWidth && /exemple/i.test(x.textContent) && x.textContent.length < 50); if (c) { c.click(); return true; } return false; }); R.exClicked = ok; await p.waitForTimeout(1200); await p.evaluate(() => { const c = [...document.querySelectorAll('button,a,[role=menuitem],li,div')].filter(x => x.offsetWidth && x.children.length < 6 && /Exemple type|exemple complet|Charger l.exemple/i.test(x.textContent) && x.textContent.length < 90).pop(); if (c) c.click(); }); await p.waitForTimeout(2500); await p.evaluate(() => { const c = [...document.querySelectorAll('button')].find(x => x.offsetWidth && /^(Charger|Ouvrir|Utiliser|Appliquer|Remplir).{0,30}$/i.test(x.textContent.trim())); if (c) c.click(); }); await p.waitForTimeout(2000); }
        R[mode] = await p.evaluate(PROBE); await p.screenshot({ path: OUT + '/' + pg + '_' + mode + '.png' });
      } catch (e) { R[mode] = { robot: e.message.slice(0, 100) }; }
      await ctx.close();
    }
    R.errs = [...new Set(R.errs)].slice(0, 10); R.req = [...new Set(R.req)].slice(0, 10);
    const L = (R.dark || R.mob || {}).links || []; R.dead = [...new Set(L.filter(h => !fs.existsSync(ROOT + h.replace(/^\.?\//, ''))))];
    RES[pg] = R; fs.writeFileSync(OUT + '/resultats.json', JSON.stringify(RES, null, 1));
    const d = R.dark || R.mob || {}; console.log(pg.padEnd(14), 'err', R.errs.length, '404', R.req.length + R.dead.length, 'contraste', d.contrastN, (R.light ? '/clair ' + R.light.contrastN : ''), 'sansNom', (d.noName || []).length, 'chevauche', (d.overlap || []).length, 'w390', R.w390 ? R.w390.over : '-');
  }
  await b.close();
})();
