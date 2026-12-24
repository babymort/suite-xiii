// SUITE XIII — modules communs, lot 9. Sources : xiii-src/ (suite-motion.js, suite-color.js, suite-barcfg.js)
/* suite-motion.js */ { try {
// =====================================================================
//  SUITE XIII — XMOTION : la fluidité commune à toute la suite (saison 6, phase E)
//  Des mouvements courts et discrets, jamais spectaculaires :
//   · fenêtres (réglages, saisies, confirmations, aperçus) : fondu du voile + la boîte monte de 8 px (0,22 s) ;
//   · menus, listes déroulantes, bulles : fondu + 4 px (0,14 s) ;  · messages (toasts) : glissent depuis le bas ;
//   · changement d'onglet d'un outil : la zone de travail apparaît en fondu (0,18 s) ;
//   · boutons, champs, interrupteurs : couleurs et bordures en transition douce, appui marqué de 1 px ;
//   · volet bibliothèque et panneaux : ouverture glissée.
//  Le réglage « Réduire les animations des outils » garde ses boutons sans transition ; « mouvement réduit » de l'appareil coupe tout.
// =====================================================================
(function () {
    if (window.XMOTION) return;
    const R = document.documentElement, mq = matchMedia('(prefers-reduced-motion: reduce)'), off = () => mq.matches;
    const EASE = 'cubic-bezier(.2,.7,.2,1)';
    const SKIP = /^(xwm|xtm|xt-|xlib-tab|xs-gear|xbug|xoff|xau-chip|xdock-btn|xnf-|xfocus-out|xb-master|xacc-chip|xid-pop|export-loader|xpres|xh-nav|xh-find|top-bar|toolbar|main-layout|library-panel|xd-)/;
    const css = document.createElement('style'); css.id = 'xmotion-css';
    css.textContent = '@media (prefers-reduced-motion:no-preference){' +
        '#top-bar button,#toolbar button,.btn,.xs-seg button,.tab,.lib-item,.xd-r,.xd-l{transition:background-color .15s ease,border-color .15s ease,color .15s ease,box-shadow .18s ease,opacity .15s ease}' +
        '#top-bar button:active:not(:disabled),#toolbar button:active:not(:disabled){transform:translateY(1px)}' +
        'input:not([type=range]):not([type=checkbox]):not([type=radio]),select,textarea{transition:border-color .15s ease,box-shadow .15s ease,background-color .15s ease}' +
        '.xs-sw span,.xs-sw span::before,.xs-sw span::after{transition:background-color .18s ease,transform .2s ' + EASE + '}' +
        
        'details>summary{transition:color .15s}details[open]>*:not(summary){animation:xmoIn .2s ' + EASE + '}' +
        '}@keyframes xmoIn{from{opacity:0;transform:translateY(-3px)}}' +
        'html.xreduce #top-bar button:active,html.xreduce #toolbar button:active{transform:none}';
    (document.head || R).appendChild(css);
    const vis = el => { if (!el.isConnected) return false; const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < .05) return false; const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
    const layerOf = el => { const cs = getComputedStyle(el); return cs.position === 'fixed' || cs.position === 'absolute'; };
    const isToast = el => /toast/i.test(el.id + ' ' + el.className);
    function boxOf(ov) { let best = null, a = 0; const look = (el, d) => { for (const c of el.children) { const r = c.getBoundingClientRect(); if (r.width < 120 || r.height < 60) continue; if (r.width < innerWidth * .95 || r.height < innerHeight * .95) { if (r.width * r.height > a) { a = r.width * r.height; best = c; } } else if (d < 2) look(c, d + 1); } }; look(ov, 0); return best; }
    function enter(el) {
        if (off() || SKIP.test(el.id || '') || el.dataset.xmoSkip) return; const r = el.getBoundingClientRect();
        try {
            if (isToast(el)) { el.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 200, easing: EASE }); return; }
            if (r.width >= innerWidth * .6 && r.height >= innerHeight * .6) { // fenêtre avec voile
                el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, easing: 'ease-out' });
                const b = boxOf(el); if (b && !b.classList.contains('xdock-box')) b.animate([{ opacity: 0, transform: 'translateY(8px) scale(.985)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: EASE });
                return; }
            if (r.width * r.height < innerWidth * innerHeight * .5) el.animate([{ opacity: 0, transform: 'translateY(-4px)' }, { opacity: 1, transform: 'none' }], { duration: 140, easing: EASE }); // menu, bulle
        } catch (e) { }
    }
    // suivi des calques posés sur la page (enfants directs de <body>) : apparition = ajout, ou passage de caché à visible
    const SEEN = new WeakMap(); let armed = false, raf = 0; const pend = new Set();
    const check = () => { raf = 0; pend.forEach(el => { const v = el.isConnected && layerOf(el) && vis(el), was = SEEN.get(el); SEEN.set(el, v); if (armed && v && !was) enter(el); }); pend.clear(); };
    const queue = el => { if (el && el.nodeType === 1 && el.parentElement === document.body) { pend.add(el); if (!raf) raf = requestAnimationFrame(check); } };
    const att = new MutationObserver(ms => ms.forEach(m => queue(m.target)));
    const watch = el => { if (el.nodeType !== 1 || /^(SCRIPT|STYLE|LINK)$/.test(el.tagName)) return; att.observe(el, { attributes: true, attributeFilter: ['style', 'class', 'hidden', 'open'] }); queue(el); };
    function start() {
        [...document.body.children].forEach(el => { watch(el); SEEN.set(el, layerOf(el) && vis(el)); });
        new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(watch))).observe(document.body, { childList: true });
        setTimeout(() => { armed = true; }, 1200); // pas d'animation pour ce qui est déjà là au chargement
        // changement d'onglet : la zone de travail apparaît en fondu
        const tc = document.getElementById('tabs-container'); let act = null;
        const actOf = () => { const a = tc && tc.querySelector('.tab.active'); return a ? [...tc.children].indexOf(a) + '|' + (a.textContent || '').slice(0, 30) : null; };
        if (tc) { act = actOf(); new MutationObserver(() => { const n = actOf(); if (n === act) return; const was = act; act = n; if (!armed || off() || was == null) return;
            const ml = document.getElementById('main-layout'); if (!ml) return; [...ml.children].filter(c => c.id !== 'library-panel' && !SKIP.test(c.id || '') && vis(c)).forEach(c => { try { c.animate([{ opacity: .35 }, { opacity: 1 }], { duration: 180, easing: 'ease-out' }); } catch (e) { } }); })
            .observe(tc, { subtree: true, attributes: true, attributeFilter: ['class'], childList: true }); }
    }
    // volet bibliothèque : glisse à sa taille finale (une transition de largeur écrasait son contenu pendant l'ouverture)
    function libWatch() { let was = document.body.classList.contains('lib-hidden');
        new MutationObserver(() => { const h = document.body.classList.contains('lib-hidden'); if (h === was) return; was = h; if (h || off() || !armed) return; const p = document.getElementById('library-panel'); if (!p) return;
            try { p.animate([{ opacity: 0, transform: 'translateX(-14px)' }, { opacity: 1, transform: 'none' }], { duration: 200, easing: EASE }); } catch (e) { } }).observe(document.body, { attributes: true, attributeFilter: ['class'] }); }
    if (document.body) { start(); libWatch(); } else addEventListener('DOMContentLoaded', () => { start(); libWatch(); });
    window.XMOTION = { enter };
})();

} catch (e) { setTimeout(function () { throw e; }); } }
/* suite-color.js */ { try {
// =====================================================================
//  SUITE XIII — XCOLOR : la couleur de la suite (saison 6, phase P)
//  ⚙️ › « Couleur de la suite » : Couleur XIII (l'orange d'origine) · Couleur du projet (celle du projet en cours dans l'espace
//  de travail) · Couleur perso (sélecteur + 10 teintes proposées). Pour toute la suite (clé xiii.color).
//  L'orange XIII est écrit en dur dans les styles des outils (deux teintes : #f0b378 et l'ambre #f0b429, et leurs rgba).
//  Hors couleur XIII, ce module réécrit à la volée les feuilles de style de la page et les styles posés sur les éléments
//  en remplaçant ces deux teintes par la couleur choisie (et une variante plus dense pour l'ambre). Couleur XIII : il ne touche à rien.
// =====================================================================
(function () {
    if (window.XCOLOR) return;
    const K = 'xiii.color', R = document.documentElement;
    const J = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null || (d != null && typeof d === 'object' && (typeof v !== 'object' || Array.isArray(v) !== Array.isArray(d))) ? d : v; } catch (e) { return d; } };
    const PALETTE = ['#f0b378', '#e57373', '#f06292', '#ba68c8', '#7986cb', '#4fc3f7', '#4db6ac', '#81c784', '#d4e157', '#ffb74d', '#a1887f', '#b0bec5'];
    const hexRgb = h => { h = String(h || '').replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); const n = parseInt(h, 16); return isFinite(n) && h.length === 6 ? [n >> 16 & 255, n >> 8 & 255, n & 255] : null; };
    const toHsl = ([r, g, b]) => { r /= 255; g /= 255; b /= 255; const M = Math.max(r, g, b), m = Math.min(r, g, b), l = (M + m) / 2; let h = 0, s = 0; if (M !== m) { const d = M - m; s = l > .5 ? d / (2 - M - m) : d / (M + m); h = M === r ? (g - b) / d + (g < b ? 6 : 0) : M === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6; } return [h, s, l]; };
    const toRgb = ([h, s, l]) => { if (!s) return [l, l, l].map(v => Math.round(v * 255)); const q = l < .5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q, f = t => { t < 0 && (t += 1); t > 1 && (t -= 1); return t < 1 / 6 ? p + (q - p) * 6 * t : t < .5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; }; return [f(h + 1 / 3), f(h), f(h - 1 / 3)].map(v => Math.round(v * 255)); };
    const hex = c => '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
    function projColor() { const r = J('xiii.ws', null); if (!r || !Array.isArray(r.list)) return null; const w = r.list.find(x => x && x.id === r.cur) || r.list[0]; return w && w.color || null; }
    function chosen() { const c = J(K, {}) || {}; const mode = c.mode || 'xiii'; if (mode === 'projet') return { mode, c: projColor() }; if (mode === 'perso') return { mode, c: c.c || '#4fc3f7' }; return { mode: 'xiii', c: null }; }
    // couleur choisie → teinte « clair » (remplace #f0b378) et teinte « dense » (remplace l'ambre #f0b429)
    function tones(c) { const rgb = hexRgb(c); if (!rgb) return null; const [h, s, l] = toHsl(rgb), A = toRgb([h, Math.min(1, Math.max(.45, s)), Math.min(.78, Math.max(.6, l))]), B = toRgb([h, Math.min(1, Math.max(.6, s + .15)), Math.min(.6, Math.max(.45, l - .08))]); return { A, B }; }
    // remplacements dans un texte CSS (ou un attribut style)
    let T = null;
    const RX = [[/#f0b378\b/gi, () => hex(T.A)], [/#f0b429\b/gi, () => hex(T.B)], [/#f6c79a\b/gi, () => hex(toRgb((([h, s, l]) => [h, s, Math.min(.88, l + .1)])(toHsl(T.A))))],
        [/rgba?\(\s*240\s*,\s*179\s*,\s*120\s*(,\s*[\d.]+\s*)?\)/gi, (m, a) => (a ? 'rgba(' : 'rgb(') + T.A.join(',') + (a || '') + ')'],
        [/rgba?\(\s*240\s*,\s*1[3-8]\d\s*,\s*(?:30|41)\s*(,\s*[\d.]+\s*)?\)/gi, (m, a) => (a ? 'rgba(' : 'rgb(') + T.B.join(',') + (a || '') + ')'], // ambre et lueurs dorées (240,130…185,30/41)
        [/#ff8a3d\b/gi, () => hex(T.B)], [/rgba?\(\s*255\s*,\s*138\s*,\s*61\s*(,\s*[\d.]+\s*)?\)/gi, (m, a) => (a ? 'rgba(' : 'rgb(') + T.B.join(',') + (a || '') + ')']];
    const has = s => /f0b378|f0b429|f6c79a|ff8a3d|240\s*,\s*1[3-8]\d\s*,\s*(120|41|30)|255\s*,\s*138\s*,\s*61/i.test(s);
    const rw = s => RX.reduce((t, [rx, f]) => t.replace(rx, f), s);
    function doStyle(el) { if (el.id === 'xcolor-css') return; if (el.__xo == null) { if (!has(el.textContent)) return; el.__xo = el.textContent; } const want = T ? rw(el.__xo) : el.__xo; el.__xl = want; if (el.textContent !== want) el.textContent = want; }
    function doAttr(el) { const s = el.getAttribute('style'); if (!s) return; if (el.__xso == null || (s !== el.__xsw)) { if (!has(s) && el.__xso == null) return; if (s !== el.__xsw) el.__xso = s; } const want = T ? rw(el.__xso) : el.__xso; if (s !== want) { el.__xsw = want; el.setAttribute('style', want); } else el.__xsw = s; }
    let mo = null;
    function apply() {
        const ch = chosen(); T = ch.mode !== 'xiii' && ch.c ? tones(ch.c) : null; R.dataset.xcolor = T ? ch.mode : 'xiii';
        if (!T && !mo) return; // couleur XIII et rien n'a jamais été modifié : on ne touche à rien
        document.querySelectorAll('style').forEach(doStyle); document.querySelectorAll('[style]').forEach(doAttr);
        if (T) R.style.setProperty('--xiii-c', hex(T.A)); else R.style.removeProperty('--xiii-c');
        if (!mo) { mo = new MutationObserver(ms => { if (!T && !ms.length) return; for (const m of ms) {
                if (m.type === 'attributes') { if (m.target.nodeType === 1 && m.target.getAttribute('style') !== m.target.__xsw) doAttr(m.target); continue; }
                if (m.type === 'characterData' || (m.target.tagName === 'STYLE' && m.type === 'childList')) { const st = m.target.nodeType === 1 ? m.target : m.target.parentElement; if (st && st.tagName === 'STYLE' && st.textContent !== st.__xl) { st.__xo = null; doStyle(st); } continue; } // une réécriture de l'outil (pas la nôtre) : nouvel original
                m.addedNodes.forEach(n => { if (n.nodeType !== 1) return; if (n.tagName === 'STYLE') doStyle(n); else { if (n.hasAttribute('style')) doAttr(n); if (n.firstElementChild) { n.querySelectorAll('style').forEach(doStyle); n.querySelectorAll('[style]').forEach(doAttr); } } }); } });
            mo.observe(R, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['style'] }); }
    }
    // ---------- réglage dans ⚙️ ----------
    function row() {
        const pan = document.getElementById('xs-panel'); if (!pan || document.getElementById('xcolor-sw')) return;
        const ds = document.getElementById('xdense-sw'); if (!ds) return; const after = ds.closest('.xs-f'); if (!after) return; // juste sous « Densité »
        const d = document.createElement('div'); d.className = 'xs-f'; d.id = 'xcolor-sw';
        const draw = () => { const c = J(K, {}) || {}, mode = c.mode || 'xiii', pc = projColor();
            d.innerHTML = '<label>Couleur de la suite<small>Accents, liserés, graphiques… dans tous les outils.</small></label><div class="xs-c xc-box">' +
                '<div class="xs-seg" data-xc="mode"><button type="button" data-v="xiii" class="' + (mode === 'xiii' ? 'on' : '') + '"><i class="xc-dot" style="background:#f0b378"></i>XIII</button><button type="button" data-v="projet" class="' + (mode === 'projet' ? 'on' : '') + '"' + (pc ? '' : ' title="Aucun projet en cours dans l’espace de travail"') + '><i class="xc-dot" style="background:' + (pc || '#888') + '"></i>Projet</button><button type="button" data-v="perso" class="' + (mode === 'perso' ? 'on' : '') + '"><i class="xc-dot" style="background:' + (c.c || '#4fc3f7') + '"></i>Perso</button></div>' +
                (mode === 'perso' ? '<div class="xc-pal">' + PALETTE.map(p => '<button type="button" data-xcp="' + p + '" title="' + p + '" class="' + ((c.c || '').toLowerCase() === p ? 'on' : '') + '" style="background:' + p + '"></button>').join('') + '<label class="xc-pick" title="Choisir une couleur"><input type="color" value="' + (c.c || '#4fc3f7') + '"><span>＋</span></label></div>' : '') + '</div>';
            d.querySelectorAll('[data-xc=mode] button').forEach(b => b.onclick = () => { const v = J(K, {}) || {}; v.mode = b.dataset.v; if (v.mode === 'perso' && !v.c) v.c = '#4fc3f7'; save(v); draw(); });
            d.querySelectorAll('[data-xcp]').forEach(b => b.onclick = () => { save({ mode: 'perso', c: b.dataset.xcp }); draw(); });
            const inp = d.querySelector('.xc-pick input'); if (inp) { inp.oninput = () => save({ mode: 'perso', c: inp.value }, true); inp.onchange = () => { save({ mode: 'perso', c: inp.value }); draw(); }; } };
        draw(); after.after(d);
    }
    function save(v, live) { try { localStorage.setItem(K, JSON.stringify(v)); } catch (e) { } apply(); }
    const css = document.createElement('style'); css.id = 'xcolor-css';
    css.textContent = '#xcolor-sw .xs-seg button{display:inline-flex;align-items:center;gap:6px}#xcolor-sw .xc-dot{width:10px;height:10px;border-radius:50%;display:inline-block;box-shadow:0 0 0 1px rgba(255,255,255,.25)}' +
        '#xcolor-sw .xc-box{display:flex;flex-direction:column;align-items:flex-end;gap:8px}#xcolor-sw .xs-seg button{white-space:nowrap}#xcolor-sw .xc-pal{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:6px;max-width:220px}#xcolor-sw .xc-pal button{width:24px;height:24px;border-radius:50%;border:2px solid transparent;cursor:pointer;padding:0;transition:transform .12s}#xcolor-sw .xc-pal button:hover{transform:scale(1.12)}#xcolor-sw .xc-pal button.on{border-color:#fff;box-shadow:0 0 0 2px rgba(0,0,0,.35)}' +
        '#xcolor-sw .xc-pick{position:relative;width:24px;height:24px;border-radius:50%;border:1px dashed currentColor;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;opacity:.75}#xcolor-sw .xc-pick input{position:absolute;inset:0;opacity:0;cursor:pointer}';
    (document.head || R).appendChild(css);
    addEventListener('storage', e => { if (e.key === K || (e.key === 'xiii.ws' && (J(K, {}) || {}).mode === 'projet')) apply(); });
    const go = () => { apply(); new MutationObserver(() => { if (document.getElementById('xs-panel')) row(); }).observe(document.body, { childList: true, subtree: true }); };
    if (document.body) go(); else addEventListener('DOMContentLoaded', go);
    window.XCOLOR = { apply, chosen };
})();

} catch (e) { setTimeout(function () { throw e; }); } }
/* suite-barcfg.js */ { try {
// =====================================================================
//  SUITE XIII — XBARCFG : les barres à la carte (saison 6, phase P)
//  Une fenêtre « 🧰 Barres à la carte » (clic droit sur la barre, ou ⚙️ › Affichage) :
//   · Ordre des secteurs de la seconde barre (Créer, Afficher, Modifier, Outils métier, Assistants) : glisser ou ↑ ↓ —
//     le même ordre dans tous les outils ;
//   · Boutons de l'outil : ★ en favori (rangés en tête de barre, dans « ★ Favoris ») · place : Barre, Plus (menu) ou Masqué ;
//   · Tout remettre comme à l'origine.
//  Les favoris et boutons masqués sont propres à chaque outil ; l'ordre des secteurs vaut pour toute la suite.
// =====================================================================
(function () {
    if (window.XBARCFG) return;
    const APPX = typeof XIII_APP !== 'undefined' ? XIII_APP : '', $ = id => document.getElementById(id);
    const J = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null || (d != null && typeof d === 'object' && (typeof v !== 'object' || Array.isArray(v) !== Array.isArray(d))) ? d : v; } catch (e) { return d; } };
    const W = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
    const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const KO = 'xiii.ux.bar.order', KF = 'xiii.ux.bar.fav.' + APPX, KH = 'xiii.ctx.hide.' + APPX;
    const ico = b => { const i = b.querySelector('.btn-icon'); if (i) return i.innerHTML; const s = b.querySelector('svg'); return s ? s.outerHTML : esc((b.textContent || '').trim().slice(0, 2)); };
    const css = document.createElement('style'); css.id = 'xbarcfg-css';
    css.textContent =
        '#xbc{position:fixed;inset:0;z-index:99990;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:16px;font:13px/1.45 system-ui,"Segoe UI",sans-serif}' +
        '#xbc .b{width:min(720px,100%);max-height:min(860px,100%);display:flex;flex-direction:column;background:var(--bg-menu,#1d1d21);color:var(--text-main,#eee);border:1px solid var(--border-color,#444);border-radius:16px;box-shadow:0 30px 80px rgba(0,0,0,.5);overflow:hidden}' +
        '#xbc .h{display:flex;align-items:center;gap:10px;padding:14px 18px;border-bottom:1px solid var(--border-color,#333)}#xbc .h b{font-size:16px;flex:1}#xbc button{font:inherit;color:inherit;cursor:pointer}' +
        '#xbc .x{width:32px;height:32px;border-radius:9px;border:1px solid var(--border-color,#555);background:transparent}#xbc .c{overflow:auto;padding:16px 18px;display:flex;flex-direction:column;gap:18px;scrollbar-width:thin}' +
        '#xbc h5{margin:0 0 8px;font-size:11px;opacity:.6}#xbc .hint{font-size:12px;opacity:.6;margin:-4px 0 8px}' +
        '#xbc .ord{display:flex;flex-wrap:wrap;gap:6px}#xbc .ord div{display:flex;align-items:center;gap:6px;height:34px;padding:0 6px 0 12px;border-radius:10px;border:1px solid var(--border-color,#4a4a50);background:var(--bg-panel,#26262b);cursor:grab;transition:transform .15s,border-color .15s}#xbc .ord div.over{border-color:#f0b378;border-style:dashed}#xbc .ord div.drag{opacity:.4}' +
        '#xbc .ord i{font-style:normal;font-weight:800;opacity:.45;font-size:11px}#xbc .ord button{width:22px;height:22px;border-radius:6px;border:0;background:transparent;opacity:.6}#xbc .ord button:hover{opacity:1;background:rgba(255,255,255,.07)}' +
        '#xbc .sec{margin-bottom:10px}#xbc .sec>b{display:block;font-size:12px;opacity:.75;margin:6px 0 4px}#xbc .row{display:flex;align-items:center;gap:10px;padding:5px 8px;border-radius:9px}#xbc .row:hover{background:rgba(255,255,255,.04)}#xbc .row.off{opacity:.45}' +
        '#xbc .row .ic{width:24px;height:24px;display:flex;align-items:center;justify-content:center;flex:none}#xbc .row .ic svg{width:16px;height:16px}#xbc .row .lb{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
        '#xbc .tg{width:30px;height:28px;border-radius:8px;border:1px solid var(--border-color,#4a4a50);background:transparent;font-size:14px;opacity:.55;transition:opacity .15s,background .15s,border-color .15s}#xbc .tg.on{opacity:1;border-color:#f0b378;background:rgba(240,179,120,.16)}' +
        '#xbc .pl{display:inline-flex;border:1px solid var(--border-color,#4a4a50);border-radius:8px;overflow:hidden}#xbc .pl button{height:28px;padding:0 10px;border:0;border-radius:0;background:transparent;font-size:12px}#xbc .pl button+button{border-left:1px solid var(--border-color,#4a4a50)}#xbc .pl button.on{background:rgba(240,180,41,.22);font-weight:600}' +
        '#xbc .f{display:flex;gap:8px;justify-content:space-between;padding:12px 18px;border-top:1px solid var(--border-color,#333)}#xbc .f button{height:32px;padding:0 14px;border-radius:9px;border:1px solid var(--border-color,#555);background:transparent}#xbc .f .ok{background:#f0b378;border-color:#f0b378;color:#1a1208;font-weight:700}';
    (document.head || document.documentElement).appendChild(css);
    const refresh = () => { try { if (window.XCTX) XCTX.applyHidden(); } catch (e) { } try { if (window.XSECT && XSECT.refresh) XSECT.refresh(); } catch (e) { } };
    function open() {
        const S = window.XSECT; if (!S || !S.SECT0) return; close(); const tb = $('toolbar');
        const ov = document.createElement('div'); ov.id = 'xbc'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Barres à la carte');
        ov.innerHTML = '<div class="b"><div class="h"><b>🧰 Barres à la carte</b><button class="x" title="Fermer (Échap)">✕</button></div><div class="c"></div><div class="f"><button data-reset>↺ Tout remettre comme à l’origine</button><button class="ok" data-ok>✓ Terminé</button></div></div>';
        document.body.appendChild(ov); const C = ov.querySelector('.c');
        const draw = () => {
            const O = J(KO, []), base = S.SECT0.slice().sort((a, b) => { const i = O.indexOf(a[0]), j = O.indexOf(b[0]); return (i < 0 ? 99 + S.SECT0.indexOf(a) : i) - (j < 0 ? 99 + S.SECT0.indexOf(b) : j); });
            const F = J(KF, []), H = J(KH, []);
            // boutons de la seconde barre, par secteur
            const groups = []; if (tb) [['fav', '★ Favoris']].concat(base).forEach(([k, n]) => { const g = tb.querySelector(':scope > .xsec[data-sec="' + k + '"]'); if (!g) return; const B = [...g.querySelectorAll('button')].filter(b => b.id !== 'xmore-btn' && (b.offsetWidth > 0 || b.dataset.xctxh || b.dataset.xmore)); if (B.length) groups.push([n, B]); });
            C.innerHTML = '<div><h5>Ordre des secteurs</h5><p class="hint">Glissez ou utilisez ↑ ↓ : le même ordre dans tous les outils. « ★ Favoris » reste en tête.</p><div class="ord">' + base.map(([k, n], i) => '<div draggable="true" data-k="' + k + '"><i>' + (i + 1) + '</i>' + esc(n) + '<button type="button" data-mv="-1" title="Avant">‹</button><button type="button" data-mv="1" title="Après">›</button></div>').join('') + '</div></div>' +
                '<div><h5>Boutons de cet outil</h5><p class="hint">★ : en favori, en tête de barre. « Plus » : rangé dans le menu Plus, avec son nom.</p>' +
                (groups.length ? groups.map(([n, B]) => '<div class="sec"><b>' + esc(n) + '</b>' + B.map(b => { const k = S.keyOf(b), off = H.indexOf(k) > -1, fv = F.indexOf(k) > -1; return '<div class="row' + (off ? ' off' : '') + '" data-key="' + esc(k) + '"><span class="ic">' + ico(b) + '</span><span class="lb">' + esc(S.labOf(b) || k) + '</span><button type="button" class="tg' + (fv ? ' on' : '') + '" data-a="fav" title="Favori">★</button><span class="pl" role="group" aria-label="Place du bouton">' + [['bar', 'Barre'], ['more', 'Plus'], ['off', 'Masqué']].map(([v, t]) => { const cur = off ? 'off' : window.XMORE && XMORE.isMore(k) ? 'more' : 'bar'; return '<button type="button" data-a="' + v + '"' + (cur === v ? ' class="on"' : '') + ' aria-pressed="' + (cur === v) + '">' + t + '</button>'; }).join('') + '</span></div>'; }).join('') + '</div>').join('') : '<p class="hint">Aucun bouton dans la seconde barre de cet outil.</p>') + '</div>';
            // ordre : glisser / flèches
            const ord = C.querySelector('.ord'), keys = () => [...ord.children].map(d => d.dataset.k); let dragK = null;
            ord.querySelectorAll('[data-k]').forEach(d => {
                d.ondragstart = e => { dragK = d.dataset.k; d.classList.add('drag'); e.dataTransfer.effectAllowed = 'move'; };
                d.ondragend = () => { d.classList.remove('drag'); ord.querySelectorAll('.over').forEach(x => x.classList.remove('over')); };
                d.ondragover = e => { if (dragK && dragK !== d.dataset.k) { e.preventDefault(); d.classList.add('over'); } }; d.ondragleave = () => d.classList.remove('over');
                d.ondrop = e => { e.preventDefault(); const L = keys().filter(k => k !== dragK); L.splice(L.indexOf(d.dataset.k), 0, dragK); W(KO, L); refresh(); draw(); };
                d.querySelectorAll('[data-mv]').forEach(b => b.onclick = () => { const L = keys(), i = L.indexOf(d.dataset.k), j = i + +b.dataset.mv; if (j < 0 || j >= L.length) return; L.splice(j, 0, L.splice(i, 1)[0]); W(KO, L); refresh(); draw(); });
            });
            C.querySelectorAll('.row [data-a]').forEach(b => b.onclick = () => { const k = b.closest('.row').dataset.key;
                if (b.dataset.a === 'fav') { const F2 = J(KF, []), i = F2.indexOf(k); if (i > -1) F2.splice(i, 1); else { F2.push(k); if (window.XMORE) XMORE.set(k, false); } W(KF, F2); }
                else { const a = b.dataset.a, H2 = J(KH, []).filter(x => x !== k); if (a === 'off') H2.push(k); W(KH, H2); if (a !== 'off' && window.XMORE) XMORE.set(k, a === 'more'); if (a === 'more') W(KF, J(KF, []).filter(x => x !== k)); }
                refresh(); setTimeout(draw, 60); });
        };
        draw();
        ov.querySelector('.x').onclick = ov.querySelector('[data-ok]').onclick = close; ov.addEventListener('pointerdown', e => { if (e.target === ov) close(); });
        ov.querySelector('[data-reset]').onclick = () => { if (!confirm('Remettre l’ordre des secteurs (toute la suite), les favoris et les boutons masqués (cet outil) comme à l’origine ?')) return; try { localStorage.removeItem(KO); localStorage.removeItem(KF); localStorage.removeItem(KH); } catch (e) { } if (window.XMORE) XMORE.reset(); refresh(); setTimeout(draw, 60); };
        addEventListener('keydown', esc_, true);
    }
    const esc_ = e => { if (e.key === 'Escape' && $('xbc')) { e.preventDefault(); e.stopPropagation(); close(); } };
    function close() { const o = $('xbc'); if (o) o.remove(); removeEventListener('keydown', esc_, true); }
    // entrée dans ⚙️ › Affichage (sous « Couleur de la suite »)
    function row() { const pan = $('xs-panel'); if (!pan || $('xbc-row')) return; const a = $('xcolor-sw') || ($('xdense-sw') && $('xdense-sw').closest('.xs-f')); if (!a) return;
        const d = document.createElement('div'); d.className = 'xs-f'; d.id = 'xbc-row'; d.innerHTML = '<label>Barres à la carte<small>Ordre des secteurs, favoris, boutons masqués.</small></label><div class="xs-c"><button type="button" class="xs-btn">🧰 Personnaliser…</button></div>';
        d.querySelector('button').onclick = () => { try { const x = document.querySelector('#xs-ov .xs-x,#xs-close'); if (x) x.click(); } catch (e) { } setTimeout(open, 120); }; a.after(d); }
    const go = () => new MutationObserver(() => { if ($('xs-panel')) row(); }).observe(document.body, { childList: true, subtree: true });
    if (document.body) go(); else addEventListener('DOMContentLoaded', go);
    window.XBARCFG = { open, close };
})();

} catch (e) { setTimeout(function () { throw e; }); } }