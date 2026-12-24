// SUITE XIII — modules communs, lot 11. Sources : xiii-src/ (suite-kmap.js, suite-toolcfg.js, suite-anim.js, suite-pident.js, suite-prof.js, suite-notif.js, suite-a11y3.js, suite-emoji.js, suite-wins.js, suite-xlsx.js, suite-guides.js, suite-alert.js, suite-xlsxcsv.js, suite-picto.js, suite-print.js, suite-base.js, suite-statbar.js, suite-labels.js, suite-rowinsp.js, suite-undodel.js)
/* suite-kmap.js */ { try {
// =====================================================================
//  SUITE XIII — XKMAP : raccourcis clavier personnalisables (saison 6, phase P)
//  · chaque raccourci commun de la suite peut recevoir une autre touche (fenêtre « ⌨️ Raccourcis clavier ») ;
//  · la nouvelle touche est traduite en l'ancienne avant tous les outils : aucun outil n'a besoin d'être modifié ;
//  · l'ancienne touche est libérée (elle ne fait plus rien), sauf si elle est reprise par un autre raccourci ;
//  · profils de touches : enregistrer / charger / supprimer des ensembles (ex. « Plateau », « Montage ») ;
//  · réglage personnel, valable pour tous les projets (clés xiii.keys.*).
// =====================================================================
(function () {
    if (window.XKMAP) return;
    const ACT = [['Ctrl K', 'Rechercher / lancer une action'], ['?', 'Fiche des raccourcis'], ['Ctrl S', 'Enregistrer'], ['Ctrl O', 'Ouvrir un fichier du projet'], ['Ctrl E', 'Exporter'], ['Ctrl Z', 'Annuler'], ['Ctrl Y', 'Rétablir'], ['N', 'Nouvel élément'], ['Ctrl D', 'Dupliquer la sélection'], ['Suppr', 'Supprimer la sélection'], ['F', 'Mode focus'], ['I', 'Panneau des propriétés'], ['Ctrl Maj P', 'Présentation client'], ['[', 'Afficher / masquer la bibliothèque']];
    const KM = 'xiii.keys.map', KP = 'xiii.keys.prof';
    const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
    const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
    let MAP = get(KM, {}); // { combo par défaut : combo choisie }
    const NAMES = { ' ': 'Espace', Delete: 'Suppr', Backspace: 'Retour', Enter: 'Entrée', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', Tab: 'Tab', Home: 'Début', End: 'Fin', PageUp: 'PgPréc', PageDown: 'PgSuiv' };
    const REV = Object.fromEntries(Object.entries(NAMES).map(([a, b]) => [b, a]));
    function combo(e) {
        if (/^(Control|Shift|Alt|Meta|Dead|Unidentified)$/.test(e.key)) return '';
        const one = e.key.length === 1 && e.key !== ' ', mod = e.ctrlKey || e.metaKey, P = [];
        if (mod) P.push('Ctrl'); if (e.altKey) P.push('Alt'); if (e.shiftKey && (mod || e.altKey || !one)) P.push('Maj');
        let k = NAMES[e.key] || (one ? e.key.toUpperCase() : e.key); if (one && (mod || e.altKey) && e.code && /^Key[A-Z]$/.test(e.code)) k = e.code.slice(3); // Ctrl + lettre : la lettre de la touche
        P.push(k); return P.join(' ');
    }
    function fire(t, c) {
        const P = c.split(' '), k = P.pop(), ctrl = P.includes('Ctrl'), sh = P.includes('Maj'), alt = P.includes('Alt');
        let key = REV[k] || k; if (key.length === 1 && /[A-Z]/.test(key)) key = sh ? key : key.toLowerCase();
        const code = /^[A-Za-z]$/.test(key) ? 'Key' + key.toUpperCase() : key === '[' ? 'BracketLeft' : key === 'Delete' ? 'Delete' : '';
        const o = { key, code, ctrlKey: ctrl, metaKey: false, shiftKey: sh, altKey: alt, bubbles: true, cancelable: true, composed: true };
        window.__xkmBusy = true; try { (t || document.body).dispatchEvent(new KeyboardEvent('keydown', o)); (t || document.body).dispatchEvent(new KeyboardEvent('keyup', o)); } finally { window.__xkmBusy = false; }
    }
    const typing = t => t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
    addEventListener('keydown', e => {
        if (window.__xkmBusy || !e.isTrusted || capturing) return; const c = combo(e); if (!c) return;
        const keys = Object.keys(MAP); if (!keys.length) return;
        const def = keys.find(d => MAP[d] === c);
        if (def) { if (typing(e.target) && !/Ctrl|Alt/.test(c)) return; e.preventDefault(); e.stopImmediatePropagation(); fire(e.target, def); return; }
        if (MAP[c] && MAP[c] !== c && !typing(e.target)) { e.preventDefault(); e.stopImmediatePropagation(); } // ancienne touche libérée
    }, true);
    // ---------- fenêtre de réglage ----------
    let capturing = null;
    const css = document.createElement('style'); css.id = 'xkmap-css';
    css.textContent = '#xkm-ov{position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center}#xkm-box{width:min(620px,94vw);max-height:88vh;display:flex;flex-direction:column;background:var(--bg-panel,#1c1c20);color:var(--text-main,#eee);border:1px solid var(--border-color,#333);border-radius:16px;box-shadow:0 20px 60px rgba(0,0,0,.5);font:13.5px system-ui,sans-serif}' +
        '#xkm-box h3{margin:0;padding:16px 18px 6px;font:600 16px system-ui,sans-serif}#xkm-box .xkm-sub{padding:0 18px 10px;opacity:.65;font-size:12.5px}#xkm-l{overflow-y:auto;padding:0 18px}#xkm-l .r{display:flex;align-items:center;gap:10px;padding:8px 0;border-top:1px solid var(--border-color,#2a2a2e)}#xkm-l .r span{flex:1}' +
        '#xkm-box kbd{display:inline-block;min-width:22px;text-align:center;padding:3px 8px;border-radius:7px;border:1px solid var(--border-color,#444);background:rgba(255,255,255,.05);font:600 12px ui-monospace,monospace}#xkm-box kbd.ch{border-color:#f0b378;color:#f6c79a}#xkm-box kbd.wait{animation:xkmB 1s infinite}@keyframes xkmB{50%{opacity:.4}}' +
        '#xkm-box button{padding:5px 10px;border-radius:8px;border:1px solid var(--border-color,#444);background:transparent;color:inherit;cursor:pointer;font:500 12.5px system-ui,sans-serif}#xkm-box button:hover{background:rgba(255,255,255,.06)}#xkm-box .ft{display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:12px 18px;border-top:1px solid var(--border-color,#333)}#xkm-box select{background:transparent;color:inherit;border:1px solid var(--border-color,#444);border-radius:8px;padding:5px}#xkm-box .msg{width:100%;font-size:12px;color:#ef9a9a;min-height:15px}';
    (document.head || document.documentElement).appendChild(css);
    function save() { put(KM, MAP); }
    const cur = d => MAP[d] || d;
    function open() {
        close(); const o = document.createElement('div'); o.id = 'xkm-ov'; o.setAttribute('role', 'dialog');
        o.innerHTML = '<div id="xkm-box"><h3>⌨️ Raccourcis clavier</h3><div class="xkm-sub">Cliquez sur « Changer », puis appuyez sur la nouvelle touche. Valable dans tous les outils et tous les projets.</div><div id="xkm-l"></div><div class="ft"><div class="msg"></div><label>Profil <select id="xkm-p"></select></label><button data-a="ps">💾 Enregistrer le profil…</button><button data-a="pd">🗑</button><span style="flex:1"></span><button data-a="rs">↺ Tout par défaut</button><button data-a="ok" style="font-weight:700">✓ Terminé</button></div></div>';
        document.body.appendChild(o); draw();
        o.addEventListener('click', ev => { if (ev.target === o) close(); const a = ev.target.closest('[data-a]'); if (!a) return; const P = get(KP, {});
            if (a.dataset.a === 'ok') close();
            if (a.dataset.a === 'rs') { MAP = {}; save(); draw(); }
            if (a.dataset.a === 'ps') { const n = (prompt('Nom du profil (ex. Plateau, Montage) :', '') || '').trim(); if (!n) return; P[n] = { ...MAP }; put(KP, P); draw(n); }
            if (a.dataset.a === 'pd') { const n = o.querySelector('#xkm-p').value; if (!n || n === '_std') return; delete P[n]; put(KP, P); draw(); }
            if (a.dataset.a === 'ch') { capturing = a.dataset.d; draw(); }
            if (a.dataset.a === 'rz') { delete MAP[a.dataset.d]; save(); draw(); } });
        o.querySelector('#xkm-p').onchange = ev => { const v = ev.target.value; MAP = v === '_std' ? {} : { ...(get(KP, {})[v] || {}) }; save(); draw(v); };
    }
    function draw(sel) {
        const o = document.getElementById('xkm-ov'); if (!o) return; const P = get(KP, {});
        o.querySelector('#xkm-l').innerHTML = ACT.map(([d, l]) => '<div class="r"><span>' + l + '</span>' + (capturing === d ? '<kbd class="wait">appuyez…</kbd>' : '<kbd class="' + (MAP[d] ? 'ch' : '') + '" title="Par défaut : ' + d + '">' + cur(d) + '</kbd>') + '<button data-a="ch" data-d="' + d + '">Changer</button>' + (MAP[d] ? '<button data-a="rz" data-d="' + d + '" title="Revenir à ' + d + '">↺</button>' : '<button disabled style="visibility:hidden">↺</button>') + '</div>').join('');
        const s = o.querySelector('#xkm-p'); s.innerHTML = '<option value="_std">Standard</option>' + Object.keys(P).map(n => '<option>' + n.replace(/[<>&]/g, '') + '</option>').join('');
        if (sel) s.value = sel; else { const m = JSON.stringify(MAP); const f = Object.keys(P).find(n => JSON.stringify(P[n]) === m); s.value = f || '_std'; }
    }
    function msg(t) { const m = document.querySelector('#xkm-box .msg'); if (m) m.textContent = t || ''; }
    addEventListener('keydown', e => {
        if (!capturing || !document.getElementById('xkm-ov')) return; e.preventDefault(); e.stopImmediatePropagation();
        if (e.key === 'Escape') { capturing = null; draw(); msg(''); return; }
        const c = combo(e); if (!c) return; const d = capturing;
        const other = ACT.map(a => a[0]).find(x => x !== d && cur(x) === c);
        if (other) { msg('« ' + c + ' » est déjà utilisé pour : ' + ACT.find(a => a[0] === other)[1]); capturing = null; draw(); return; }
        if (c === d) delete MAP[d]; else MAP[d] = c; capturing = null; save(); draw(); msg('');
    }, true);
    function close() { capturing = null; const o = document.getElementById('xkm-ov'); if (o) o.remove(); }
    addEventListener('keydown', e => { if (e.key === 'Escape' && !capturing && document.getElementById('xkm-ov')) { e.stopImmediatePropagation(); close(); } }, true);
    addEventListener('storage', e => { if (e.key === KM) MAP = get(KM, {}); });
    // entrée dans ⚙️ › Affichage (sous « Barres à la carte »)
    function row() { const pan = document.getElementById('xs-panel'); if (!pan || document.getElementById('xkm-row')) return; const a = document.getElementById('xbc-row'); if (!a) return;
        const d = document.createElement('div'); d.className = 'xs-f'; d.id = 'xkm-row'; d.innerHTML = '<label>Raccourcis clavier<small>Changer les touches, profils de touches.</small></label><div class="xs-c"><button type="button" class="xs-btn">⌨️ Personnaliser…</button></div>';
        d.querySelector('button').onclick = () => { try { const x = document.querySelector('#xs-ov .xs-x,#xs-close'); if (x) x.click(); } catch (e) { } setTimeout(open, 120); }; a.after(d); }
    const go = () => new MutationObserver(() => { if (document.getElementById('xs-panel')) row(); }).observe(document.body, { childList: true, subtree: true });
    if (document.body) go(); else addEventListener('DOMContentLoaded', go);
    window.XKMAP = { open, close, combo, map: () => ({ ...MAP }) };
})();

} catch (e) { setTimeout(function () { throw e; }); } }
/* suite-toolcfg.js */ { try {
// =====================================================================
//  SUITE XIII — XTOOLCFG : réglages par outil (saison 6, phase P)
//  Fenêtre « 🧰 Réglages par outil » (⚙️ › Affichage, ou page Réglages › Apparence) :
//   · nom affiché, icône (emoji) et couleur de chaque outil — repris sur les tuiles de l'accueil, dans les onglets
//     de l'espace de travail et dans le titre de l'onglet du navigateur ;
//   · outils de démarrage : ouverts automatiquement (en arrière-plan) à l'ouverture de l'espace de travail ;
//   · l'ordre des onglets se règle toujours en les glissant dans la barre des onglets.
//  Réglage personnel, valable pour tous les projets (clés xiii.tools.*).
// =====================================================================
(function () {
    if (window.XTOOLCFG) return;
    const KC = 'xiii.tools.cfg', KD = 'xiii.tools.def';
    const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
    const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
    const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const APP = (location.pathname.split('/').pop() || 'index').replace(/\.html$/, '') || 'index';
    let C = get(KC, {}); // { app: { n: nom, i: emoji, c: couleur, boot: true } }
    // ---------- accueil : relevé des outils (nom, icône, couleur d'origine) + application ----------
    function cards() { return [...document.querySelectorAll('a.card[href$=".html"]')].filter(a => a.querySelector('.card-name')); }
    const appOfA = a => a.getAttribute('href').replace(/\.html.*$/, '');
    function snapshot() {
        const L = cards(); if (!L.length) return; const D = get(KD, {}); let ch = false;
        L.forEach(a => { const k = appOfA(a); if (D[k]) return; const nm = a.querySelector('.card-name'); D[k] = { n: (nm.firstChild && nm.firstChild.nodeType === 3 ? nm.firstChild.textContent : nm.textContent).trim(), i: ((a.querySelector('.card-icon') || {}).textContent || '').trim(), c: (a.style.getPropertyValue('--dc') || '').trim() }; ch = true; });
        if (ch) put(KD, D);
    }
    function applyHome() {
        const D = get(KD, {});
        cards().forEach(a => { const k = appOfA(a), c = C[k] || {}, d = D[k] || {}; const nm = a.querySelector('.card-name'), ic = a.querySelector('.card-icon');
            if (nm && nm.firstChild && nm.firstChild.nodeType === 3) { const v = (c.n || d.n || '') + ' '; if (v.trim() && nm.firstChild.textContent !== v) nm.firstChild.textContent = v; }
            if (ic) { const v = c.i || d.i; if (v && ic.textContent !== v) ic.textContent = v; }
            const col = c.c || d.c; if (col && a.style.getPropertyValue('--dc') !== col) a.style.setProperty('--dc', col); });
    }
    // ---------- outil : titre de l'onglet du navigateur ----------
    function applyTitle() { const c = C[APP]; if (!c || !c.n) return; const D = get(KD, {}), d = D[APP]; if (!d || !d.n) return; if (document.title.indexOf(d.n) === 0) document.title = c.n + document.title.slice(d.n.length); }
    // ---------- espace de travail : onglets (nom, couleur, icône) + outils de démarrage ----------
    function applyEsp() {
        if (typeof T === 'undefined' || typeof CATC === 'undefined') return; const D = get(KD, {});
        Object.keys(D).forEach(k => { const c = C[k] || {}; if (!T.__x) T.__x = {}; if (!(k in T.__x)) T.__x[k] = [T[k], CATC[k]]; const o = T.__x[k]; T[k] = c.n ? c.n.toUpperCase() : o[0]; if (c.c) CATC[k] = c.c; else if (o[1]) CATC[k] = o[1]; else delete CATC[k]; });
        try { draw(); } catch (e) { }
    }
    function iconsEsp() {
        document.querySelectorAll('#tabs .t[data-id] img').forEach(im => { const m = /logos\/([a-z0-9]+)\.png/.exec(im.getAttribute('src') || ''); if (!m) return; const c = C[m[1]]; let s = im.nextElementSibling && im.nextElementSibling.classList.contains('xtc-i') ? im.nextElementSibling : null;
            if (c && c.i) { im.style.display = 'none'; if (!s) { s = document.createElement('i'); s.className = 'xtc-i'; s.style.cssText = 'font-style:normal;font-size:15px;line-height:1;position:static;display:inline;background:none;width:auto;height:auto'; im.after(s); } if (s.textContent !== c.i) s.textContent = c.i; }
            else { if (im.style.display === 'none') im.style.display = ''; if (s) s.remove(); } });
    }
    function bootEsp() {
        let done = false; try { done = sessionStorage.getItem('xiii.tools.boot') === '1'; sessionStorage.setItem('xiii.tools.boot', '1'); } catch (e) { }
        if (done || typeof S === 'undefined' || !S.list) return; const B = Object.keys(C).filter(k => C[k].boot);
        B.forEach(k => { if (!S.list.some(t => (String(t.url).split(/[?#]/)[0].split('/').pop() || '').replace(/\.html$/, '') === k)) try { open(k + '.html', true); } catch (e) { } });
    }
    function applyAll() { if (APP === 'espace') { applyEsp(); iconsEsp(); } else if (APP === 'index') applyHome(); applyTitle(); }
    // ---------- fenêtre ----------
    const css = document.createElement('style'); css.id = 'xtoolcfg-css';
    css.textContent = '#xtc-ov{position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center}#xtc-box{width:min(760px,95vw);max-height:88vh;display:flex;flex-direction:column;background:var(--bg-panel,#1c1c20);color:var(--text-main,#eee);border:1px solid var(--border-color,#333);border-radius:16px;box-shadow:0 20px 60px rgba(0,0,0,.5);font:13.5px system-ui,sans-serif}' +
        '#xtc-box h3{margin:0;padding:16px 18px 4px;font:600 16px system-ui,sans-serif}#xtc-box .sub{padding:0 18px 10px;opacity:.65;font-size:12.5px}#xtc-l{overflow-y:auto;padding:0 18px}#xtc-l .r{display:grid;grid-template-columns:40px minmax(0,1fr) 46px 44px auto 30px;gap:8px;align-items:center;padding:6px 0;border-top:1px solid var(--border-color,#2a2a2e)}' +
        '#xtc-l .r.hd{font-size:11px;opacity:.55;border-top:0}#xtc-l input[type=text]{width:100%;box-sizing:border-box;padding:5px 8px;border-radius:7px;border:1px solid var(--border-color,#444);background:rgba(255,255,255,.04);color:inherit}#xtc-l input.ic{text-align:center;padding:5px 2px}#xtc-l input[type=color]{width:40px;height:28px;border:0;background:none;padding:0;cursor:pointer}#xtc-l .pv{font-size:20px;text-align:center}#xtc-l label{display:flex;gap:5px;align-items:center;font-size:12px;white-space:nowrap}' +
        '#xtc-box button{padding:5px 10px;border-radius:8px;border:1px solid var(--border-color,#444);background:transparent;color:inherit;cursor:pointer;font:500 12.5px system-ui,sans-serif}#xtc-box button:hover{background:rgba(255,255,255,.06)}#xtc-box .ft{display:flex;gap:8px;align-items:center;padding:12px 18px;border-top:1px solid var(--border-color,#333)}';
    (document.head || document.documentElement).appendChild(css);
    function save() { put(KC, C); applyAll(); }
    function open_() {
        close(); const D = get(KD, {}), K = Object.keys(D).filter(k => k !== 'index');
        const o = document.createElement('div'); o.id = 'xtc-ov'; o.setAttribute('role', 'dialog');
        o.innerHTML = '<div id="xtc-box"><h3>🧰 Réglages par outil</h3><div class="sub">Nom, icône et couleur de chaque outil (accueil, onglets, titre). « Au démarrage » : l\'outil s\'ouvre tout seul dans l\'espace de travail. L\'ordre des onglets se règle en les glissant.</div><div id="xtc-l">' +
            (K.length ? '<div class="r hd"><span></span><span>Nom affiché</span><span>Icône</span><span>Couleur</span><span>Démarrage</span><span></span></div>' + K.map(k => { const c = C[k] || {}, d = D[k]; return '<div class="r" data-k="' + k + '"><span class="pv">' + esc(c.i || d.i) + '</span><input type="text" data-f="n" placeholder="' + esc(d.n) + '" value="' + esc(c.n || '') + '"><input type="text" class="ic" data-f="i" maxlength="4" placeholder="' + esc(d.i) + '" value="' + esc(c.i || '') + '"><input type="color" data-f="c" value="' + (/^#[0-9a-f]{6}$/i.test(c.c || d.c || '') ? (c.c || d.c) : '#f0b429') + '"><label><input type="checkbox" data-f="boot"' + (c.boot ? ' checked' : '') + '> au démarrage</label><button data-rz title="Revenir à l\'origine">↺</button></div>'; }).join('') : '<p style="opacity:.7">Ouvrez l\'accueil une fois pour que la liste des outils soit relevée.</p>') +
            '</div><div class="ft"><span style="flex:1"></span><button data-all>↺ Tout remettre à l\'origine</button><button data-ok style="font-weight:700">✓ Terminé</button></div></div>';
        document.body.appendChild(o);
        o.addEventListener('input', e => { const r = e.target.closest('.r[data-k]'); if (!r) return; const k = r.dataset.k, f = e.target.dataset.f, c = C[k] = C[k] || {};
            const v = f === 'boot' ? e.target.checked : e.target.value.trim(); if (f === 'c' && v === (D[k].c || '')) delete c.c; else if (v) c[f] = v; else delete c[f];
            if (!Object.keys(c).length) delete C[k]; r.querySelector('.pv').textContent = (C[k] && C[k].i) || D[k].i; save(); });
        o.addEventListener('click', e => { if (e.target === o || e.target.closest('[data-ok]')) return close();
            const rz = e.target.closest('[data-rz]'); if (rz) { delete C[rz.closest('.r').dataset.k]; save(); open_(); }
            if (e.target.closest('[data-all]') && confirm('Remettre le nom, l\'icône, la couleur et le démarrage de tous les outils à l\'origine ?')) { C = {}; save(); open_(); } });
    }
    function close() { const o = document.getElementById('xtc-ov'); if (o) o.remove(); }
    addEventListener('keydown', e => { if (e.key === 'Escape' && document.getElementById('xtc-ov')) { e.stopImmediatePropagation(); close(); } }, true);
    addEventListener('storage', e => { if (e.key === KC) { C = get(KC, {}); applyAll(); } });
    // entrée dans ⚙️ › Affichage (sous « Raccourcis clavier » / « Barres à la carte »)
    function row() { if (!document.getElementById('xs-panel') || document.getElementById('xtc-row')) return; const a = document.getElementById('xkm-row') || document.getElementById('xbc-row'); if (!a) return;
        const d = document.createElement('div'); d.className = 'xs-f'; d.id = 'xtc-row'; d.innerHTML = '<label>Réglages par outil<small>Nom, icône, couleur, outils de démarrage.</small></label><div class="xs-c"><button type="button" class="xs-btn">🧰 Personnaliser…</button></div>';
        d.querySelector('button').onclick = () => { try { const x = document.querySelector('#xs-ov .xs-x,#xs-close'); if (x) x.click(); } catch (e) { } setTimeout(open_, 120); }; a.after(d); }
    const start = () => {
        if (APP === 'index') snapshot(); applyAll(); if (APP === 'espace') setTimeout(bootEsp, 1500);
        let t = 0; new MutationObserver(() => { if (document.getElementById('xs-panel')) row(); if (APP === 'espace') iconsEsp(); else if (APP === 'index') { clearTimeout(t); t = setTimeout(applyHome, 80); } }).observe(document.body, { childList: true, subtree: true });
    };
    if (document.readyState === 'loading') addEventListener('DOMContentLoaded', start); else start();
    window.XTOOLCFG = { open: open_, close, apply: applyAll };
})();

} catch (e) { setTimeout(function () { throw e; }); } }
/* suite-anim.js */ { try {
// =====================================================================
//  SUITE XIII — XANIM : animations à son goût (saison 6, phase P)
//  Fenêtre « ✨ Animations » (⚙️ › Affichage ou page Réglages) :
//   · vitesse : lente, normale, rapide, très rapide, ou aucune animation ;
//   · intensité : discrète, normale, marquée (amplitude des mouvements d'entrée) ;
//   · style d'entrée des widgets de l'accueil : déroulé (actuel), fondu, glissé, zoom ;
//   · sons d'interface (désactivés par défaut) : petit clic doux sur les boutons, son d'ouverture des fenêtres.
//  La vitesse s'applique à toutes les animations de la suite (CSS et scripts) sans toucher aux outils.
//  Réglage personnel, valable pour tous les projets (clé xiii.anim.cfg). « Réduire les animations » du système = aucune.
// =====================================================================
(function () {
    if (window.XANIM) return;
    const K = 'xiii.anim.cfg', DEF = { sp: 1, it: 1, st: 'roll', snd: false };
    const get = () => { try { return Object.assign({}, DEF, JSON.parse(localStorage.getItem(K)) || {}); } catch (e) { return { ...DEF }; } };
    let C = get();
    const rate = () => C.sp || 1;
    // ---------- vitesse ----------
    const css = document.createElement('style'); css.id = 'xanim-css'; (document.head || document.documentElement).appendChild(css);
    function paint() {
        const off = C.sp === 0; document.documentElement.classList.toggle('xanim-off', off);
        css.textContent = (off ? 'html.xanim-off *,html.xanim-off *::before,html.xanim-off *::after{animation-duration:1ms!important;animation-delay:0s!important;transition-duration:1ms!important;transition-delay:0s!important}' : '') +
            '#xan-ov{position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center}#xan-box{width:min(520px,94vw);background:var(--bg-panel,#1c1c20);color:var(--text-main,#eee);border:1px solid var(--border-color,#333);border-radius:16px;box-shadow:0 20px 60px rgba(0,0,0,.5);font:13.5px system-ui,sans-serif;padding:6px 0 0}' +
            '#xan-box h3{margin:0;padding:12px 18px 4px;font:600 16px system-ui,sans-serif}#xan-box .f{padding:10px 18px;border-top:1px solid var(--border-color,#2a2a2e)}#xan-box .f>b{display:block;font-weight:600;margin-bottom:7px}#xan-box .xan-seg{display:flex;flex-wrap:wrap;gap:4px}' +
            '#xan-box .xan-seg button,#xan-box .ft button{padding:6px 11px;border-radius:8px;border:1px solid var(--border-color,#444);background:transparent;color:inherit;cursor:pointer;font:500 12.5px system-ui,sans-serif}#xan-box .xan-seg button.on{background:rgba(240,179,120,.18);border-color:#f0b378;color:#f6c79a}#xan-box .ft{display:flex;gap:8px;padding:12px 18px;border-top:1px solid var(--border-color,#333)}' +
            '#xan-prev{display:flex;gap:8px;margin-top:10px}#xan-prev i{flex:1;height:34px;border-radius:9px;background:rgba(240,179,120,.16);border:1px solid rgba(240,179,120,.35)}';
    }
    // animations lancées par script (Element.animate) : vitesse appliquée à la création
    const A0 = Element.prototype.animate;
    if (A0 && !A0.__xan) { const A1 = function () { const a = A0.apply(this, arguments); try { if (C.sp === 0) a.finish(); else if (rate() !== 1) a.playbackRate = rate(); } catch (e) { } return a; }; A1.__xan = 1; Element.prototype.animate = A1; }
    // animations et transitions CSS : vitesse appliquée au démarrage
    const onStart = e => { if (C.sp === 0 || rate() === 1) return; try { (e.target.getAnimations ? e.target.getAnimations() : []).forEach(a => { if (a.playbackRate !== rate()) a.playbackRate = rate(); }); } catch (x) { } };
    document.addEventListener('animationstart', onStart, true); document.addEventListener('transitionrun', onStart, true);
    // ---------- style d'entrée des widgets (lu par l'accueil) ----------
    function entry() {
        const k = C.it || 1, y = Math.round(12 * k), s = (1 - .06 * k).toFixed(3);
        if (C.st === 'fade') return [{ opacity: 0 }, { opacity: 1 }];
        if (C.st === 'slide') return [{ opacity: 0, transform: 'translateX(' + (-2 * y) + 'px)' }, { opacity: 1, transform: 'none' }];
        if (C.st === 'zoom') return [{ opacity: 0, transform: 'scale(' + s + ')' }, { opacity: 1, transform: 'none' }];
        return [{ opacity: 0, transform: 'translateY(-' + y + 'px)', clipPath: 'inset(0 0 100% 0 round 14px)' }, { opacity: 1, transform: 'none', clipPath: 'inset(0 0 0% 0 round 14px)' }];
    }
    // ---------- sons d'interface ----------
    let AC = null;
    function tone(f, d, v) { if (!C.snd) return; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime; o.type = 'sine'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * .7, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .005); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + d + .02); } catch (e) { } }
    const click = () => tone(1300, .045, .035), pop = () => { tone(660, .09, .04); setTimeout(() => tone(990, .08, .03), 55); };
    document.addEventListener('pointerdown', e => { if (C.snd && e.isTrusted && e.target.closest && e.target.closest('button,a,[role=button],.t')) click(); }, true);
    let lastPop = 0; new MutationObserver(ms => { if (!C.snd) return; for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1 && (n.getAttribute('role') === 'dialog' || /-ov$/.test(n.id || '')) && Date.now() - lastPop > 400) { lastPop = Date.now(); pop(); return; } }).observe(document.documentElement, { childList: true, subtree: true });
    // ---------- fenêtre ----------
    const OPT = [['sp', 'Vitesse', [[0.6, '🐢 Lente'], [1, 'Normale'], [1.6, 'Rapide'], [2.5, '⚡ Très rapide'], [0, 'Aucune animation']]], ['it', 'Intensité des mouvements', [[0.5, 'Discrète'], [1, 'Normale'], [1.8, 'Marquée']]], ['st', 'Entrée des widgets de l\'accueil', [['roll', 'Déroulé'], ['fade', 'Fondu'], ['slide', 'Glissé'], ['zoom', 'Zoom']]], ['snd', 'Sons d\'interface', [[false, '🔇 Désactivés'], [true, '🔈 Activés']]]];
    function save() { try { localStorage.setItem(K, JSON.stringify(C)); } catch (e) { } paint(); }
    function preview() { const p = document.getElementById('xan-prev'); if (!p) return; [...p.children].forEach((e, i) => { try { e.animate(entry(), { duration: 550, delay: i * 125, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' }); } catch (x) { } }); }
    function open() {
        close(); const o = document.createElement('div'); o.id = 'xan-ov'; o.setAttribute('role', 'dialog');
        o.innerHTML = '<div id="xan-box"><h3>✨ Animations</h3>' + OPT.map(([k, l, V]) => '<div class="f"><b>' + l + '</b><div class="xan-seg">' + V.map(([v, t]) => '<button data-k="' + k + '" data-v=\'' + JSON.stringify(v) + '\' class="' + (C[k] === v ? 'on' : '') + '">' + t + '</button>').join('') + '</div>' + (k === 'st' ? '<div id="xan-prev"><i></i><i></i><i></i><i></i></div>' : '') + '</div>').join('') +
            '<div class="ft"><button data-rs>↺ Par défaut</button><span style="flex:1"></span><button data-ok style="font-weight:700">✓ Terminé</button></div></div>';
        document.body.appendChild(o); preview();
        o.addEventListener('click', e => { if (e.target === o || e.target.closest('[data-ok]')) return close(); if (e.target.closest('[data-rs]')) { C = { ...DEF }; save(); return open(); }
            const b = e.target.closest('[data-k]'); if (!b) return; C[b.dataset.k] = JSON.parse(b.dataset.v); save(); o.querySelectorAll('[data-k="' + b.dataset.k + '"]').forEach(x => x.classList.toggle('on', x === b)); if (b.dataset.k === 'snd' && C.snd) pop(); if (b.dataset.k !== 'snd') preview(); });
    }
    function close() { const o = document.getElementById('xan-ov'); if (o) o.remove(); }
    addEventListener('keydown', e => { if (e.key === 'Escape' && document.getElementById('xan-ov')) { e.stopImmediatePropagation(); close(); } }, true);
    addEventListener('storage', e => { if (e.key === K) { C = get(); paint(); } });
    function row() { if (!document.getElementById('xs-panel') || document.getElementById('xan-row')) return; const a = document.getElementById('xtc-row') || document.getElementById('xkm-row') || document.getElementById('xbc-row'); if (!a) return;
        const d = document.createElement('div'); d.className = 'xs-f'; d.id = 'xan-row'; d.innerHTML = '<label>Animations<small>Vitesse, intensité, entrée des widgets, sons.</small></label><div class="xs-c"><button type="button" class="xs-btn">✨ Personnaliser…</button></div>';
        d.querySelector('button').onclick = () => { try { const x = document.querySelector('#xs-ov .xs-x,#xs-close'); if (x) x.click(); } catch (e) { } setTimeout(open, 120); }; a.after(d); }
    const go = () => new MutationObserver(() => { if (document.getElementById('xs-panel')) row(); }).observe(document.body, { childList: true, subtree: true });
    if (document.body) go(); else addEventListener('DOMContentLoaded', go);
    paint();
    window.XANIM = { open, close, entry, rate, cfg: () => ({ ...C }) };
})();

} catch (e) { setTimeout(function () { throw e; }); } }
/* suite-pident.js */ { try {
// =====================================================================
//  SUITE XIII — XPIDENT : identité du projet (saison 6, phase P)
//  Fenêtre « 🪪 Identité du projet » (page Réglages, ⚙️ › Affichage, ou clic sur la bannière de l'accueil) :
//   · emoji et couleur du projet (registre des projets : pastille de l'espace de travail, onglets, couleur « Projet ») ;
//   · logo (celui de la fiche projet, repris dans les en-têtes et pieds des PDF par la charte graphique) ;
//   · bannière (image recadrée en 4:1, propre au projet) affichée en tête de l'accueil avec l'emoji, le nom et le logo ;
//   · « Appliquer aux exports » : la couleur du projet devient la couleur principale de la charte graphique.
//  Repris aussi : emoji devant le nom du projet dans l'espace de travail et dans la barre des outils.
// =====================================================================
(function () {
    if (window.XPIDENT) return;
    const APP = (location.pathname.split('/').pop() || 'index').replace(/\.html$/, '') || 'index';
    const KB = 'xiii.pid.banner'; // propre au projet (rangé par projet par XWS)
    const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const W = () => (typeof XWS !== 'undefined' && XWS.meta && XWS.meta()) || null;
    const MORE = [['Tournage', '🎬 🎥 📹 📷 📸 🎞️ 📽️ 🎦 🎙️ 🎤 🎧 📺 📡 💡 🔦 🎚️ 🎛️ 🖥️ 💻 🔌 🔋 🎨 🖌️ ✂️ 📝 📋 🗂️'], ['Spectacle', '🎭 🎪 🎟️ 🎫 🩰 🤹 🎻 🎸 🎹 🥁 🎺 🎷 🪕 🪗 🎼 🎵 🎶 💃 🕺 👑 🌟 ✨ 🎆 🎇 🎉 🏆'], ['Lieux', '🏟️ 🏛️ ⛪ 🕌 🏰 🏯 🗼 🗽 🌉 🏙️ 🌆 🏭 🏠 🏡 🏫 🏥 🏨 🎡 🎢 ⛺ 🏝️ 🏖️ 🏜️ 🏔️ 🌋 🗻'], ['Nature', '🌊 🌅 🌄 🌌 🌙 ☀️ ⛅ 🌧️ ❄️ 🔥 🌈 🌿 🌲 🌴 🌵 🌸 🌻 🍂 🍁 🦁 🐺 🦅 🐋 🦋 🐎 🐉'], ['Symboles', '⭐ 💫 💥 ❤️ 🧡 💛 💚 💙 💜 🖤 🤍 ⚡ 🎯 🚀 ✈️ 🚗 🏍️ ⛵ 🧭 🗝️ 💎 🔮 🪐 🌍 🏁 🚩']];
    const EMO = ['🎬', '📺', '🎥', '🎤', '🎭', '🎪', '🎸', '🎻', '🏟️', '⛪', '🏛️', '🌊', '🏔️', '🚀', '⭐', '🔥', '💡', '🎯', '🦁', '🌿'];
    const PAL = ['#f0b429', '#4fc3f7', '#81c784', '#e57373', '#ba68c8', '#ff8a3d', '#4db6ac', '#f06292', '#9575cd', '#d4e157'];
    // ---------- fiche projet (logo) ----------
    const fiches = () => { try { return JSON.parse(localStorage.getItem('xiii.projets') || 'null'); } catch (e) { return null; } };
    const fiche = () => { const s = fiches(); return s && s.list ? s.list.find(f => f && f.id === s.active) || null : null; };
    function setLogo(v) { const s = fiches(); if (!s || !s.list) return false; const f = s.list.find(x => x && x.id === s.active); if (!f) return false; f.logo = v; try { localStorage.setItem('xiii.projets', JSON.stringify(s)); } catch (e) { alert('Stockage plein : logo trop lourd ?'); return false; } return true; }
    const banner = () => { try { return localStorage.getItem(KB) || ''; } catch (e) { return ''; } };
    // bannière rangée dans la réserve d'images (stockage local plein) : lue une fois, puis gardée en mémoire
    let BNC = {}; const bnUrl = bn => { if (typeof XIMGS === 'undefined' || !XIMGS.is(bn)) return bn; if (BNC.ref === bn) return BNC.u; XIMGS.get(bn).then(u => { BNC = { ref: bn, u }; try { home(); } catch (e) { } }); return ''; };
    // image → dataURL réduite (logo carré max 400 px en PNG ; bannière 1600×400 recadrée en JPEG)
    function shrink(file, ban) { return new Promise(res => { const r = new FileReader(); r.onload = () => { const im = new Image(); im.onload = () => { const cv = document.createElement('canvas'), x = cv.getContext('2d');
        if (ban) { cv.width = 1600; cv.height = 400; const k = Math.max(1600 / im.width, 400 / im.height), w = im.width * k, h = im.height * k; x.drawImage(im, (1600 - w) / 2, (400 - h) / 2, w, h); res(cv.toDataURL('image/jpeg', .82)); }
        else { const k = Math.min(1, 400 / Math.max(im.width, im.height)); cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k); x.drawImage(im, 0, 0, cv.width, cv.height); res(cv.toDataURL('image/png')); } }; im.onerror = () => res(''); im.src = r.result; }; r.readAsDataURL(file); }); }
    const pick = ban => new Promise(res => { const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.onchange = async () => res(i.files[0] ? await shrink(i.files[0], ban) : ''); i.click(); });
    // ---------- reprise : accueil (bannière), outils (emoji devant le nom du projet), espace (pastille) ----------
    const css = document.createElement('style'); css.id = 'xpident-css';
    css.textContent = '#xpid-ban{position:relative;margin:0 0 18px;border-radius:18px;overflow:hidden;min-height:96px;display:flex;align-items:flex-end;gap:14px;padding:16px 20px;box-sizing:border-box;cursor:pointer;background:linear-gradient(120deg,var(--xpid-c,#f0b429),rgba(0,0,0,.6));background-size:cover;background-position:center;border:1px solid rgba(255,255,255,.08)}#xpid-ban::before{content:"";position:absolute;inset:0;background:linear-gradient(0deg,rgba(0,0,0,.65),rgba(0,0,0,.05) 70%)}#xpid-ban>*{position:relative}' +
        '#xpid-ban .e{font-size:38px;line-height:1}#xpid-ban b{font:600 24px/1.1 system-ui,sans-serif;color:#fff;text-shadow:0 2px 8px rgba(0,0,0,.5)}#xpid-ban small{display:block;font-size:12px;color:rgba(255,255,255,.75);margin-top:3px}#xpid-ban img{margin-left:auto;max-height:56px;max-width:160px;object-fit:contain;filter:drop-shadow(0 2px 6px rgba(0,0,0,.5))}#xpid-ban .ed{position:absolute;top:10px;right:12px;font-size:11.5px;color:#fff;opacity:0;transition:opacity .2s;background:rgba(0,0,0,.45);padding:4px 9px;border-radius:8px}#xpid-ban:hover .ed{opacity:1}' +
        '#xpid-ov{position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center}#xpid-box{width:min(560px,94vw);max-height:90vh;overflow-y:auto;background:var(--bg-panel,#1c1c20);color:var(--text-main,#eee);border:1px solid var(--border-color,#333);border-radius:16px;box-shadow:0 20px 60px rgba(0,0,0,.5);font:13.5px system-ui,sans-serif}' +
        '#xpid-box h3{margin:0;padding:16px 18px 6px;font:600 16px system-ui,sans-serif}#xpid-box .f{padding:10px 18px;border-top:1px solid var(--border-color,#2a2a2e)}#xpid-box .f>b{display:block;margin-bottom:7px}#xpid-box .row{display:flex;flex-wrap:wrap;gap:5px;align-items:center}#xpid-box .em{width:34px;height:34px;font-size:19px;border-radius:9px;border:1px solid var(--border-color,#444);background:transparent;cursor:pointer;padding:0}#xpid-box .em.on,#xpid-box .sw.on{outline:2px solid #f0b378;outline-offset:1px}' +
        '#xpid-box .sw{width:26px;height:26px;border-radius:50%;border:0;cursor:pointer}#xpid-box button.b{padding:6px 11px;border-radius:8px;border:1px solid var(--border-color,#444);background:transparent;color:inherit;cursor:pointer;font:500 12.5px system-ui,sans-serif}#xpid-box button.b:hover{background:rgba(255,255,255,.06)}#xpid-box .lg{max-height:46px;max-width:140px;object-fit:contain;background:rgba(255,255,255,.06);border-radius:6px;padding:3px}#xpid-box .bn{width:100%;aspect-ratio:4/1;border-radius:10px;background:center/cover;background-color:rgba(255,255,255,.05);margin-bottom:7px}#xpid-box .ft{display:flex;gap:8px;padding:12px 18px;border-top:1px solid var(--border-color,#333)}#xpid-box .ok{color:#81c784;font-size:12px}' +
        '.xpid-e{margin-right:.3em}main>.title-row.xpid-hero{position:relative;isolation:isolate;border-radius:20px;padding:18px 24px!important;margin-bottom:14px;overflow:hidden}main>.title-row.xpid-hero::before{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(90deg,rgba(10,10,12,.82),rgba(10,10,12,.35) 65%,rgba(10,10,12,.15)),var(--xpid-img) center/cover no-repeat;border-radius:inherit}main>.title-row.xpid-hero #ui-proj{text-shadow:0 2px 14px rgba(0,0,0,.6)}' +
        '#xpj-id #xpid-box{width:auto;max-height:none;overflow:visible;box-shadow:none;border:0;background:none;border-radius:0}#xpj-id .f{padding:10px 0!important;border-top:1px solid var(--border-color,#2a2a2e)}';
    (document.head || document.documentElement).appendChild(css);
    const KO = 'xiii.pid.banoff'; const banOff = () => { try { return localStorage.getItem(KO) === '1'; } catch (e) { return false; } };
    function home() {
        const tr = document.querySelector('main > .title-row'); if (!tr) return; const old = document.getElementById('xpid-ban'); if (old) old.remove();
        const w = W(), bn = bnUrl(banner()), on = !!(w && bn && !banOff()); const sig = on ? bn.length + '|' + bn.slice(-40) : '';
        emojiTag(document.getElementById('ui-proj'), w && w.emoji); // le nom est réécrit par l'accueil : l'emoji est remis à chaque passage
        if (tr.dataset.xpid === sig && tr.classList.contains('xpid-hero') === on) return; tr.dataset.xpid = sig; tr.classList.toggle('xpid-hero', on); tr.style.setProperty('--xpid-img', on ? 'url(' + bn + ')' : 'none');
    }
    function emojiTag(el, e) { if (!el) return; let s = el.querySelector(':scope > .xpid-e'); if (!e) { if (s) s.remove(); return; } if (!s) { s = document.createElement('span'); s.className = 'xpid-e'; el.prepend(s); } if (s.textContent !== e) s.textContent = e; }
    function tool_() { const w = W(); const n = document.getElementById('xpj-name'); if (n && n.style.display !== 'none') emojiTag(n, w && w.emoji); }
    function esp() { if (typeof S === 'undefined') return; const pj = document.getElementById('proj'); if (!pj) return; let r = null; try { r = JSON.parse(localStorage.getItem('xiii.ws')); } catch (e) { } const w = r && r.list && r.list.find(x => x.id === (S.ws || r.cur)); const sp = pj.querySelector('span'); if (!sp) return; emojiTag(pj, w && w.emoji); }
    function apply() { try { if (APP === 'espace') esp(); else { if (APP === 'index') home(); tool_(); } } catch (e) { } }
    // ---------- fenêtre ----------
    function render(box) {
        const w = W(); if (!w) { box.innerHTML = '<p style="opacity:.7">Aucun projet XIII en cours.</p>'; return; } const f = fiche(); const lg = f && typeof f.logo === 'string' && /^data:image\//.test(f.logo) ? f.logo : '', bn = bnUrl(banner());
        const o = box;
        o.innerHTML = '<div id="xpid-box" class="xpid-in xgl-keep">' +
            '<div class="f"><b>Emoji</b><div class="row">' + ['', ...EMO].map(e => '<button class="em' + ((w.emoji || '') === e ? ' on' : '') + '" data-e="' + e + '" title="' + (e ? e : 'Aucun') + '">' + (e || '∅') + '</button>').join('') + '<button class="b" data-more>＋ Autre…</button></div><div data-mp hidden style="margin-top:8px">' + MORE.map(g => '<div style="font-size:11px;opacity:.55;margin:8px 0 4px">' + g[0] + '</div><div class="row">' + g[1].split(' ').map(e => '<button class="em' + ((w.emoji || '') === e ? ' on' : '') + '" data-e="' + e + '">' + e + '</button>').join('') + '</div>').join('') + '<div class="row" style="margin-top:8px"><input data-ec maxlength="8" placeholder="ou tapez / collez un emoji" style="width:200px;padding:6px 9px;border-radius:8px;border:1px solid var(--border-color,#444);background:transparent;color:inherit"></div></div></div>' +
            '<div class="f"><b>Couleur</b><div class="row">' + PAL.map(c => '<button class="sw' + ((w.color || '').toLowerCase() === c ? ' on' : '') + '" data-c="' + c + '" title="Couleur ' + c + '" aria-label="Couleur ' + c + '" style="background:' + c + '"></button>').join('') + '<input type="color" data-cc value="' + (/^#[0-9a-f]{6}$/i.test(w.color || '') ? w.color : '#f0b429') + '" style="width:36px;height:28px;border:0;background:none;cursor:pointer"><span style="flex:1"></span><button class="b" data-ch>🎨 Appliquer aux exports</button><span class="ok" data-chok></span></div></div>' +
            '<div class="f"><b>Logo</b><div class="row">' + (lg ? '<img class="lg" src="' + lg + '">' : '<span style="opacity:.6">Aucun logo</span>') + '<span style="flex:1"></span><button class="b" data-lg>📁 Choisir…</button>' + (lg ? '<button class="b" data-lgx>🗑</button>' : '') + '</div>' + (f ? '' : '<div style="opacity:.6;font-size:12px;margin-top:5px">Créez d\'abord la fiche projet (Projet XIII) pour y ranger le logo.</div>') + '</div>' +
            '<div class="f"><b>Bannière de l\'accueil (derrière le nom du projet)</b><label style="display:flex;gap:7px;align-items:center;margin-bottom:8px"><input type="checkbox" data-boff' + (banOff() ? '' : ' checked') + '> Afficher la bannière</label><div class="bn" style="background-image:' + (bn ? 'url(' + bn + ')' : 'linear-gradient(120deg,' + (w.color || '#f0b429') + ',rgba(0,0,0,.6))') + '"></div><div class="row"><span style="opacity:.6;font-size:12px">Image recadrée en 4:1 (1600 × 400).</span><span style="flex:1"></span><button class="b" data-bn>📁 Choisir…</button>' + (bn ? '<button class="b" data-bnx>🗑</button>' : '') + '</div></div>' +
            '</div>';
        const open = () => render(box);
        const set = x => { XWS.set(XWS.id, x); apply(); };
        o.onclick = async e => { const t = e.target;             const em = t.closest('[data-e]'); if (em) { set({ emoji: em.dataset.e || undefined }); return open(); }
            if (t.closest('[data-more]')) { const mp = o.querySelector('[data-mp]'); mp.hidden = !mp.hidden; return; }
            const sw = t.closest('[data-c]'); if (sw) { set({ color: sw.dataset.c }); return open(); }
            if (t.closest('[data-ch]')) { if (typeof XCHARTE !== 'undefined') { await XCHARTE.save(Object.assign(XCHARTE.raw(), { color: W().color })); o.querySelector('[data-chok]').textContent = '✓ couleur des PDF mise à jour'; } return; }
            if (t.closest('[data-lg]')) { const v = await pick(false); if (v && setLogo(v)) { apply(); open(); } return; }
            if (t.closest('[data-lgx]')) { if (setLogo('')) { apply(); open(); } return; }
            if (t.closest('[data-bn]')) { const v = await pick(true); if (v) { if (typeof XIMGS !== 'undefined') { if (!(await XIMGS.saveRaw(KB, v))) alert('Image impossible à enregistrer sur cet appareil.'); } else try { localStorage.setItem(KB, v); } catch (x) { alert('Stockage plein : image trop lourde ?'); } apply(); open(); } return; }
            if (t.closest('[data-bnx]')) { try { localStorage.removeItem(KB); } catch (x) { } apply(); open(); } };
        o.querySelector('[data-boff]').onchange = e => { try { if (e.target.checked) localStorage.removeItem(KO); else localStorage.setItem(KO, '1'); } catch (x) { } apply(); };
        o.querySelector('[data-cc]').onchange = e => { set({ color: e.target.value }); open(); };
        o.querySelector('[data-ec]').onchange = e => { const v = e.target.value.trim(); if (v) { set({ emoji: v }); open(); } };
    }
    // rubrique « 🪪 Identité » de la fiche projet (page de réglage du projet)
    function mount(ov) {
        const body = ov.querySelector('.xpj-body'), nav = ov.querySelector('.xpj-nav'); if (!body || body.querySelector('#xpj-id')) return;
        const sec = document.createElement('section'); sec.id = 'xpj-id'; sec.innerHTML = '<h3>🪪 Identité du projet : emoji, couleur, logo, bannière de l\'accueil</h3><div></div>'; const ref = body.querySelector('#xpj-p'); if (ref) ref.before(sec); else body.appendChild(sec); render(sec.lastElementChild);
        if (nav && !nav.querySelector('a[href="#xpj-id"]')) { const a = document.createElement('a'); a.href = '#xpj-id'; a.textContent = '🪪 Identité'; const r = nav.querySelector('a[href="#xpj-p"]'); if (r) r.before(a); else nav.appendChild(a); a.onclick = ev => { ev.preventDefault(); sec.scrollIntoView({ behavior: 'smooth', block: 'start' }); }; }
    }
    new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1 && n.id === 'xpj-ov') setTimeout(() => mount(n), 0); }))).observe(document.documentElement, { childList: true, subtree: true });
    function open() { if (typeof XPROJET === 'undefined' || !XPROJET.open) return; XPROJET.open(); let n = 0; const go = () => { const s = document.getElementById('xpj-id'); if (!s) { if (++n < 20) setTimeout(go, 100); return; } s.scrollIntoView({ block: 'start' }); }; setTimeout(go, 150); }
    function close() { }
    addEventListener('keydown', e => { if (e.key === 'Escape' && document.getElementById('xpid-ov')) { e.stopImmediatePropagation(); close(); } }, true);
    addEventListener('xiii-ws', apply); addEventListener('storage', e => { if (/xiii\.(ws|projets)|pid\.banner/.test(e.key || '')) apply(); });
    function row() { if (!document.getElementById('xs-panel') || document.getElementById('xpid-row')) return; const a = document.getElementById('xan-row') || document.getElementById('xtc-row') || document.getElementById('xbc-row'); if (!a) return;
        const d = document.createElement('div'); d.className = 'xs-f'; d.id = 'xpid-row'; d.innerHTML = '<label>Identité du projet<small>Emoji, couleur, logo, bannière.</small></label><div class="xs-c"><button type="button" class="xs-btn">🪪 Modifier…</button></div>';
        d.querySelector('button').onclick = () => { try { const x = document.querySelector('#xs-ov .xs-x,#xs-close'); if (x) x.click(); } catch (e) { } setTimeout(open, 120); }; a.after(d); }
    const start = () => { apply(); let t = 0; new MutationObserver(() => { if (document.getElementById('xs-panel')) row(); clearTimeout(t); t = setTimeout(apply, 120); }).observe(document.body, { childList: true, subtree: true }); };
    if (document.readyState === 'loading') addEventListener('DOMContentLoaded', start); else start();
    window.XPIDENT = { open, close, apply };
})();

} catch (e) { setTimeout(function () { throw e; }); } }
/* suite-prof.js */ { try {
// =====================================================================
//  SUITE XIII — XPROF : profils et préréglages (saison 6, phase P)
//  Fenêtre « 💾 Profils et préréglages » (⚙️ › Affichage, page Réglages) :
//   · préréglages prêts : Quotidien, Plateau, Présentation, Calme (thème, densité, mode tournage, animations) ;
//   · mes profils : enregistrer l'ensemble de ses réglages d'affichage (couleur, thème, barres, accueil, raccourcis, animations,
//     réglages par outil…), puis les recharger en un clic ; export / import d'un fichier pour passer d'un appareil à l'autre ;
//   · préréglages du Master : partagés avec toute l'équipe par le Drive du projet (réglages du projet), chacun les applique en un clic.
//  Un profil ne touche qu'à l'affichage personnel : jamais aux données des projets.
// =====================================================================
(function () {
    if (window.XPROF) return;
    const KL = 'xiii.prof.list', KC = 'xiii.prof.cur';
    const KEYS = /^xiii\.(color$|ctheme$|home\.cfg$|tray\.|ux\.|ctx\.hide\.|anim\.cfg$|keys\.map$|tools\.cfg$|theme\.mode$|a11y)/;
    const J = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null || (d != null && typeof d === 'object' && (typeof v !== 'object' || Array.isArray(v) !== Array.isArray(d))) ? d : v; } catch (e) { return d; } };
    const W = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
    const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const anim = o => JSON.stringify(Object.assign({ sp: 1, it: 1, st: 'roll', snd: false }, o));
    // saison 8 : quatre préréglages règlent d'un coup le thème, l'espacement, les libellés des boutons et les animations.
    // Le thème suit le choix clair / sombre déjà en place : un préréglage ne fait jamais passer du clair au sombre sans le vouloir.
    const LIGHT = () => document.body.classList.contains('light-theme');
    const BUILT = [['bureau', '🖥️', 'Quotidien', 'Le style de la suite, confortable.', () => ({ 'xiii.theme.mode': LIGHT() ? 'light' : 'dark', 'xiii.ux.shoot': '0', 'xiii.ux.density': 'confort', 'xiii.anim.cfg': anim({}) })],
        ['plateau', '🎬', 'Plateau', 'Gros boutons, contraste, écran allumé.', () => ({ 'xiii.theme.mode': LIGHT() ? 'sobrec' : 'sobre', 'xiii.ux.shoot': '1', 'xiii.ux.density': 'compact', 'xiii.anim.cfg': anim({ sp: 1.6, it: .5, st: 'fade' }) })],
        ['presentation', '📽️', 'Présentation', 'Pour montrer à un client, tout en fondu.', () => ({ 'xiii.theme.mode': LIGHT() ? 'light' : 'dark', 'xiii.ux.shoot': '0', 'xiii.ux.density': 'confort', 'xiii.anim.cfg': anim({ sp: .8, it: 1, st: 'fade' }) })],
        ['calme', '🧘', 'Calme', 'Neutre, serré, presque sans mouvement.', () => ({ 'xiii.theme.mode': LIGHT() ? 'sobrec' : 'sobre', 'xiii.ux.shoot': '0', 'xiii.ux.density': 'compact', 'xiii.anim.cfg': anim({ sp: 2, it: .2, st: 'fade' }) })]];
    // préréglage en place : celui dont toutes les valeurs correspondent encore (un réglage changé à la main le désactive)
    const DEF = { 'xiii.theme.mode': 'dark', 'xiii.ux.shoot': '0', 'xiii.ux.density': 'confort', 'xiii.anim.cfg': anim({}) };
    const now = k => { let v = localStorage.getItem(k); if (v == null) return k === 'xiii.theme.mode' && LIGHT() ? 'light' : DEF[k]; if (k === 'xiii.anim.cfg') { try { v = anim(JSON.parse(v)); } catch (e) { } } return v; };
    const active = () => (BUILT.find(p => { const o = p[4](); return Object.keys(o).every(k => now(k) === o[k]); }) || [])[0] || '';
    function snap() { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (KEYS.test(k)) o[k] = localStorage.getItem(k); } return o; }
    function apply(o, full, name) {
        try { if (full) { const del = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (KEYS.test(k) && !(k in o)) del.push(k); } del.forEach(k => localStorage.removeItem(k)); }
            Object.keys(o).forEach(k => { if (KEYS.test(k)) localStorage.setItem(k, o[k]); }); W(KC, name || ''); } catch (e) { alert('Stockage plein : profil non appliqué en entier.'); }
        // recharge toute la suite (l'espace de travail et ses onglets) pour que chaque module relise ses réglages
        setTimeout(() => { try { (window.top || window).location.reload(); } catch (e) { location.reload(); } }, 150);
    }
    const pcfg = () => (typeof XPCFG !== 'undefined' ? XPCFG.get() : {}) || {};
    const master = () => { try { return typeof XPCFG === 'undefined' || XPCFG.isMaster(); } catch (e) { return true; } };
    // ---------- fenêtre ----------
    const css = document.createElement('style'); css.id = 'xprof-css';
    css.textContent = '#xpf-ov{position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center}#xpf-box{width:min(620px,94vw);max-height:90vh;overflow-y:auto;background:var(--bg-panel,#1c1c20);color:var(--text-main,#eee);border:1px solid var(--border-color,#333);border-radius:16px;box-shadow:0 20px 60px rgba(0,0,0,.5);font:13.5px system-ui,sans-serif}' +
        '#xpf-box h3{margin:0;padding:16px 18px 2px;font:600 16px system-ui,sans-serif}#xpf-box .sub{padding:0 18px 8px;opacity:.65;font-size:12.5px}#xpf-box .f{padding:10px 18px;border-top:1px solid var(--border-color,#2a2a2e)}#xpf-box .f>b{display:block;margin-bottom:8px}' +
        '#xpf-box .r{display:flex;align-items:center;gap:10px;padding:7px 10px;border:1px solid var(--border-color,#333);border-radius:10px;margin-bottom:6px}#xpf-box .r.on{border-color:#f0b378;background:rgba(240,179,120,.08)}#xpf-box .r .i{font-size:20px}#xpf-box .r div{flex:1;min-width:0}#xpf-box .r small{display:block;opacity:.65;font-size:12px}' +
        '#xpf-box button{padding:5px 10px;border-radius:8px;border:1px solid var(--border-color,#444);background:transparent;color:inherit;cursor:pointer;font:500 12.5px system-ui,sans-serif;white-space:nowrap}#xpf-box button:hover{background:rgba(255,255,255,.06)}#xpf-box button.p{border-color:rgba(240,179,120,.5);background:rgba(240,179,120,.12);color:#f6c79a}#xpf-box .row{display:flex;flex-wrap:wrap;gap:6px}#xpf-box .e{opacity:.6;font-size:12.5px}#xpf-box .ft{display:flex;padding:12px 18px;border-top:1px solid var(--border-color,#333)}';
    css.textContent += '#xpf-pre{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0 0 12px}#xpf-pre button{display:block;text-align:left;padding:12px!important;height:auto!important;min-height:64px;border-radius:10px!important;border:1px solid var(--border-color,#444)!important;background:var(--bg-panel-alt,#2a2622)!important;color:var(--text-main,#eee)!important;cursor:pointer;white-space:normal!important;font:400 13px/1.35 inherit}#xpf-pre button:hover{border-color:var(--text-dim,#999)!important}#xpf-pre button b{display:block;font-size:14px;font-weight:600;margin-bottom:2px}#xpf-pre button small{display:block;font-size:12px;color:var(--text-dim,#aaa)}html body #xs-panel #xpf-pre button[data-b][aria-pressed=true]{border:2px solid rgb(var(--accent,240,179,120))!important;padding:11px!important;box-shadow:none!important}#xs-panel .xtm-grid [data-far]{display:none!important}#xs-panel .xtm-grid.all [data-far]{display:flex!important}#xs-panel .xtm-grid .xtm-more{grid-column:1/-1!important;background:none!important;border:0!important;box-shadow:none!important;color:var(--text-dim,#aaa)!important;text-decoration:underline;text-underline-offset:3px;font-size:12.5px!important}#xpf-pre p{grid-column:1/-1;margin:0;font-size:12px;color:var(--text-dim,#aaa)}' +
        '#xpf-adv{margin-top:8px;border-top:1px solid var(--border-color,#444)}#xpf-adv>summary{cursor:pointer;padding:12px 4px;font-weight:600;font-size:13px;color:var(--text-dim,#bbb)}#xpf-adv>summary:hover{color:var(--text-main,#fff)}';
    (document.head || document.documentElement).appendChild(css);
    function open() {
        close(); const L = J(KL, {}), cur = J(KC, ''), M = master(), TP = pcfg().profiles || {};
        const act = active(), is = id => /^b:/.test(id) ? id === 'b:' + act : cur === id;
        const row = (id, ic, nm, ds, btns) => '<div class="r' + (is(id) ? ' on' : '') + '"><span class="i">' + ic + '</span><div><b>' + esc(nm) + (is(id) ? ' · actif' : '') + '</b><small>' + esc(ds) + '</small></div>' + btns + '</div>';
        const o = document.createElement('div'); o.id = 'xpf-ov'; o.setAttribute('role', 'dialog');
        o.innerHTML = '<div id="xpf-box"><h3>💾 Profils et préréglages</h3><div class="sub">Un profil regroupe tous vos réglages d\'affichage (couleur, thème, barres, accueil, raccourcis, animations, réglages par outil). Il ne touche jamais aux données des projets. Appliquer recharge la suite.</div>' +
            '<div class="f"><b>Préréglages</b>' + BUILT.map(p => row('b:' + p[0], p[1], p[2], p[3], '<button class="p" data-b="' + p[0] + '">Appliquer</button>')).join('') + '</div>' +
            '<div class="f"><b>Mes profils</b>' + (Object.keys(L).length ? Object.keys(L).map(n => row('u:' + n, '👤', n, Object.keys(L[n].k || {}).length + ' réglages · ' + new Date(L[n].at || 0).toLocaleDateString('fr-FR'), '<button class="p" data-u="' + esc(n) + '">Appliquer</button><button data-up="' + esc(n) + '" title="Remplacer par les réglages actuels">↻</button><button data-del="' + esc(n) + '" title="Supprimer">🗑</button>')).join('') : '<p class="e">Aucun profil enregistré.</p>') +
            '<div class="row" style="margin-top:6px"><button class="p" data-save>＋ Enregistrer mes réglages actuels…</button><button data-exp>⬇️ Exporter (fichier)</button><button data-imp>⬆️ Importer…</button></div></div>' +
            '<div class="f"><b>Préréglages du Master (toute l\'équipe)</b>' + (Object.keys(TP).length ? Object.keys(TP).map(n => row('m:' + n, '🎬', n, 'Partagé par le Master · ' + Object.keys(TP[n].k || {}).length + ' réglages', '<button class="p" data-m="' + esc(n) + '">Appliquer</button>' + (M ? '<button data-mdel="' + esc(n) + '" title="Retirer pour toute l\'équipe">🗑</button>' : ''))).join('') : '<p class="e">' + (M ? 'Aucun préréglage partagé.' : 'Le Master n\'a partagé aucun préréglage.') + '</p>') +
            (M ? '<div class="row" style="margin-top:6px"><button class="p" data-share>📤 Partager mes réglages actuels avec l\'équipe…</button></div><p class="e" style="margin:6px 0 0">Enregistré dans les réglages du projet : avec le Drive relié, chaque membre le retrouve sur tous ses appareils.</p>' : '') + '</div>' +
            '<div class="ft"><span style="flex:1"></span><button data-ok style="font-weight:700">✓ Terminé</button></div></div>';
        document.body.appendChild(o);
        o.addEventListener('click', async e => { const t = e.target; if (t === o || t.closest('[data-ok]')) return close(); const g = a => { const x = t.closest('[' + a + ']'); return x ? x.getAttribute(a) : null; };
            let v;
            if ((v = g('data-b'))) { const p = BUILT.find(x => x[0] === v); if (p) apply(p[4](), false, 'b:' + v); return; }
            if ((v = g('data-u'))) { const p = J(KL, {})[v]; if (p) apply(p.k, true, 'u:' + v); return; }
            if ((v = g('data-m'))) { const p = (pcfg().profiles || {})[v]; if (p) apply(p.k, true, 'm:' + v); return; }
            if ((v = g('data-up'))) { if (!confirm('Remplacer le profil « ' + v + ' » par vos réglages actuels ?')) return; const L2 = J(KL, {}); L2[v] = { k: snap(), at: Date.now() }; W(KL, L2); W(KC, 'u:' + v); return open(); }
            if ((v = g('data-del'))) { if (!confirm('Supprimer le profil « ' + v + ' » ?')) return; const L2 = J(KL, {}); delete L2[v]; W(KL, L2); return open(); }
            if (t.closest('[data-save]')) { const n = (prompt('Nom du profil (ex. Bureau, Plateau, Montage) :', '') || '').trim(); if (!n) return; const L2 = J(KL, {}); if (L2[n] && !confirm('Remplacer le profil « ' + n + ' » ?')) return; L2[n] = { k: snap(), at: Date.now() }; if (!W(KL, L2)) alert('Stockage plein.'); W(KC, 'u:' + n); return open(); }
            if (t.closest('[data-exp]')) { const b = new Blob([JSON.stringify({ xiii: 'profils', v: 1, list: J(KL, {}), now: snap() }, null, 1)], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'Profils SUITE XIII.json'; document.body.appendChild(a); HTMLAnchorElement.prototype.click.call(a); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000); return; }
            if (t.closest('[data-imp]')) { const i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json'; i.onchange = () => { const f = i.files[0]; if (!f) return; f.text().then(s => { let d = null; try { d = JSON.parse(s); } catch (x) { } if (!d || d.xiii !== 'profils' || !d.list) { alert('Ce fichier n\'est pas un export de profils SUITE XIII.'); return; } const L2 = Object.assign(J(KL, {}), d.list); W(KL, L2); open(); }); }; i.click(); return; }
            if (t.closest('[data-share]')) { const n = (prompt('Nom du préréglage d\'équipe (ex. Plateau régie, Bureau prod) :', '') || '').trim(); if (!n) return; const P2 = Object.assign({}, pcfg().profiles || {}); P2[n] = { k: snap(), at: Date.now() }; const r = await XPCFG.save({ profiles: P2 }); if (r && r.ok === false) alert('Partage impossible (' + (r.err || 'Drive') + ').'); return open(); }
            if ((v = g('data-mdel'))) { if (!confirm('Retirer « ' + v + ' » pour toute l\'équipe ?')) return; const P2 = Object.assign({}, pcfg().profiles || {}); delete P2[v]; await XPCFG.save({ profiles: P2 }); return open(); }
        });
    }
    function close() { const o = document.getElementById('xpf-ov'); if (o) o.remove(); }
    addEventListener('keydown', e => { if (e.key === 'Escape' && document.getElementById('xpf-ov')) { e.stopImmediatePropagation(); close(); } }, true);
    // ---------- ⚙️ › Affichage : les quatre préréglages en tête, le thème et l'espacement dessous, tout le reste dans « Réglages avancés » ----------
    const KEEP = /^(Thème|Densité|Profils et préréglages)$/;
    function row() {
        const sec = document.querySelector('#xs-panel details[data-sec=aff] > .xs-in'); if (!sec) return;
        if (!document.getElementById('xpf-pre')) {
            const act = active(), d = document.createElement('div'); d.id = 'xpf-pre'; d.setAttribute('role', 'group'); d.setAttribute('aria-label', 'Préréglages d’affichage');
            d.innerHTML = BUILT.map(p => '<button type="button" data-b="' + p[0] + '" aria-pressed="' + (p[0] === act) + '"><b>' + p[2] + '</b><small>' + p[3] + '</small></button>').join('') + (act ? '' : '<p>Affichage personnalisé : aucun préréglage ne correspond à vos réglages.</p>');
            const on = d.querySelector('[aria-pressed=true]'); if (on) { on.style.setProperty('border', '2px solid rgb(var(--accent,240,179,120))', 'important'); on.style.setProperty('padding', '11px', 'important'); } // posé ici : certains thèmes imposent leur bordure à tous les boutons
            d.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { if (b.getAttribute('aria-pressed') === 'true') return; const p = BUILT.find(x => x[0] === b.dataset.b); apply(p[4](), false, 'b:' + p[0]); });
            sec.prepend(d);
            const f = document.createElement('div'); f.className = 'xs-f'; f.id = 'xpf-row'; f.innerHTML = '<label>Profils et préréglages<small>Garder vos réglages, les partager avec l’équipe.</small></label><div class="xs-c"><button type="button" class="xs-btn">Mes profils…</button></div>';
            f.querySelector('button').onclick = () => { try { const x = document.querySelector('#xs-ov .xs-x,#xs-close'); if (x) x.click(); } catch (e) { } setTimeout(open, 120); };
            const v = document.createElement('details'); v.id = 'xpf-adv'; v.innerHTML = '<summary>Réglages avancés</summary><div class="in"></div>'; sec.append(f, v);
        }
        // thèmes : les sept principaux d'abord, les styles d'ambiance (Win 11, rétro, terrain) derrière un bouton
        const tg = sec.querySelector('.xtm-grid'); if (tg && !tg.querySelector('.xtm-more')) {
            const far = [...tg.querySelectorAll('[data-xtm]')].filter(b => !/^(light|dark|auto|glowc?|sobrec?)$/.test(b.dataset.xtm)); far.forEach(b => { b.dataset.far = 1; });
            const m = document.createElement('button'); m.type = 'button'; m.className = 'xtm-more'; const lab = () => { m.textContent = tg.classList.contains('all') ? 'Moins de styles' : 'Plus de styles (' + far.length + ')'; m.setAttribute('aria-expanded', tg.classList.contains('all')); };
            if (far.some(b => b.classList.contains('on'))) tg.classList.add('all'); m.onclick = () => { tg.classList.toggle('all'); lab(); }; lab(); tg.appendChild(m); }
        const HOME = /^(index|)$/.test((location.pathname.split('/').pop() || '').replace(/\.html$/, ''));
        const box = document.querySelector('#xpf-adv > .in'), own = sec.querySelectorAll(HOME ? ':scope > .xs-f' : ':scope > .xs-f:not([data-fk])');
        // les réglages propres à l'outil (data-fk) restent visibles ; ceux de la suite rejoignent l'avancé, dans leur ordre
        own.forEach(e => { const t = ((e.querySelector('label') || e).childNodes[0] || {}).textContent || ''; if (!KEEP.test(t.trim())) box.appendChild(e); });
        const a = box.querySelector('[data-xtray]'), b = box.querySelector('[data-xtrayopt]'); if (a && b && a.checked) a.closest('.xs-f').style.display = 'none'; // le même interrupteur apparaissait deux fois
        [document.getElementById('xpf-row'), document.getElementById('xpf-adv')].forEach(e => { if (e && e.parentNode === sec) { let n = e.nextElementSibling; while (n && /^xpf-/.test(n.id)) n = n.nextElementSibling; if (n) sec.append(e); } });
    }
    const go = () => new MutationObserver(() => { if (document.getElementById('xs-panel')) row(); }).observe(document.body, { childList: true, subtree: true });
    if (document.body) go(); else addEventListener('DOMContentLoaded', go);
    window.XPROF = { open, close, snap, apply };
})();

} catch (e) { setTimeout(function () { throw e; }); } }
/* suite-notif.js */ { try {
// =====================================================================
//  SUITE XIII — XNOTIF : notifications à son goût (saison 6, phase P)
//  Fenêtre « 🔔 Notifications » (⚙️ › Affichage, page Réglages, Démarrer › 🔔 Notifs) :
//   · quoi : chat et mentions, annonces du Master, documents reçus, enregistrements de l'équipe, alertes, tâches terminées ;
//   · comment : pour chacun, bannière (notification du système), son, badge (pastille de Démarrer et de l'icône de l'application) ;
//   · quand : heures calmes (ex. 22 h → 7 h, et/ou le week-end) : ni bannière ni son, le badge reste ; les alertes urgentes
//     peuvent passer quand même.
//  Appliqué partout : notifications des outils (ENCODO…), notifications poussées de l'équipe (service worker), sons, badges.
//  Réglage personnel, valable pour tous les projets (clé xiii.notif.cfg ; copie lue par le service worker).
// =====================================================================
(function () {
    if (window.XNOTIF) return;
    const K = 'xiii.notif.cfg';
    const CATS = [['chat', '💬', 'Chat et mentions'], ['annonce', '📣', 'Annonces et messages du Master'], ['doc', '📥', 'Documents reçus d\'un autre outil'], ['enreg', '📄', 'Enregistrements de l\'équipe'], ['alerte', '🚨', 'Alertes (urgences, incohérences)'], ['tache', '⚙️', 'Tâches terminées (conversions, exports)']];
    const DEF = { c: {}, quiet: { on: false, from: '22:00', to: '07:00', we: false }, urg: true };
    CATS.forEach(c => DEF.c[c[0]] = { ban: true, snd: c[0] === 'chat' || c[0] === 'alerte', badge: true });
    const get = () => { let o = {}; try { o = JSON.parse(localStorage.getItem(K)) || {}; } catch (e) { } const r = JSON.parse(JSON.stringify(DEF)); Object.assign(r.quiet, o.quiet || {}); if (o.urg === false) r.urg = false; CATS.forEach(c => Object.assign(r.c[c[0]], (o.c || {})[c[0]] || {})); return r; };
    let C = get();
    const mins = s => { const m = /^(\d{1,2}):(\d{2})$/.exec(s || ''); return m ? +m[1] * 60 + +m[2] : 0; };
    function quiet(d) { const q = C.quiet; d = d || new Date(); if (!q.on) return false; if (q.we && (d.getDay() === 0 || d.getDay() === 6)) return true; const n = d.getHours() * 60 + d.getMinutes(), a = mins(q.from), b = mins(q.to); return a === b ? false : a < b ? n >= a && n < b : n >= a || n < b; }
    // catégorie d'un message d'après son titre / texte (les outils et le Drive n'en donnent pas toujours une)
    function cat(t) { t = String(t || '').toLowerCase(); return /🚨|urgent|alerte|incoh|danger|annul/.test(t) ? 'alerte' : /@|mention|chat|💬|message de|répond/.test(t) ? 'chat' : /annonce|📣|master|convocation/.test(t) ? 'annonce' : /reçu|envoy|📥|passerelle|intégr/.test(t) ? 'doc' : /enregistr|📄|modifi|sauvegard/.test(t) ? 'enreg' : /termin|convers|export|encodo|✅/.test(t) ? 'tache' : 'annonce'; }
    function ok(c, ch, urgent) { const p = C.c[c] || C.c.annonce; if (!p[ch]) return false; if (ch !== 'badge' && quiet() && !(urgent && C.urg)) return false; return true; }
    // copie pour le service worker (notifications poussées quand la suite est fermée)
    async function toSW() { try { if (!window.caches) return; const c = await caches.open('xnotifs'); await c.put('prefs', new Response(JSON.stringify(C))); } catch (e) { } }
    // ---------- 1. bannières : notifications du système ----------
    const N0 = window.Notification;
    if (N0 && !N0.__xn) { const N1 = function (title, opt) { const u = /🚨|urgent/i.test(title + ' ' + ((opt || {}).body || '')); if (!ok(cat(title + ' ' + ((opt || {}).body || '')), 'ban', u)) return { close() { }, addEventListener() { }, set onclick(v) { }, get onclick() { return null; } }; return new N0(title, opt); };
        Object.setPrototypeOf(N1, N0); N1.prototype = N0.prototype; Object.defineProperty(N1, 'permission', { get: () => N0.permission }); N1.requestPermission = (...a) => N0.requestPermission(...a); N1.__xn = 1; try { window.Notification = N1; } catch (e) { } }
    try { const SR = window.ServiceWorkerRegistration && ServiceWorkerRegistration.prototype; if (SR && SR.showNotification && !SR.showNotification.__xn) { const s0 = SR.showNotification; SR.showNotification = function (title, opt) { const u = /🚨|urgent/i.test(title + ' ' + ((opt || {}).body || '')); if (!ok(cat(title + ' ' + ((opt || {}).body || '')), 'ban', u)) return Promise.resolve(); return s0.apply(this, arguments); }; SR.showNotification.__xn = 1; } } catch (e) { }
    // ---------- 2. sons ----------
    let AC = null; const ding = (f1, f2) => { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const t = AC.currentTime; [[f1, 0], [f2, .11]].forEach(([f, d]) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t + d); g.gain.exponentialRampToValueAtTime(.09, t + d + .015); g.gain.exponentialRampToValueAtTime(.0001, t + d + .35); o.connect(g).connect(AC.destination); o.start(t + d); o.stop(t + d + .4); }); } catch (e) { } };
    function sound(c, urgent) { if (window.top !== window) { try { window.top.postMessage({ xnotifSnd: c, u: !!urgent }, location.origin); } catch (e) { } return; } if (!ok(c, 'snd', urgent)) return; if (c === 'alerte') ding(880, 660); else ding(660, 990); }
    addEventListener('message', e => { if (e.origin === location.origin && e.data && e.data.xnotifSnd && window.top === window) sound(e.data.xnotifSnd, e.data.u); });
    try { if (navigator.serviceWorker) navigator.serviceWorker.addEventListener('message', e => { const d = e.data || {}; if (d.t === 'xiii-push' && window.top === window) { const m = d.m || {}; sound(m.cat || cat((m.title || '') + ' ' + (m.body || '')), m.lvl === 'urg'); } }); } catch (e) { }
    // ---------- 3. badges : pastille de Démarrer + icône de l'application installée ----------
    let lastN = -1;
    function badges() {
        const i = document.querySelector('#xst-b i'); if (!i) return; const n = parseInt(i.textContent, 10) || 0;
        const show = ok('chat', 'badge') || ok('doc', 'badge'); i.style.visibility = show ? '' : 'hidden';
        if (n > lastN && lastN >= 0) sound('chat'); lastN = n;
        try { if (navigator.setAppBadge && window.top === window) { if (show && n) navigator.setAppBadge(n); else navigator.clearAppBadge && navigator.clearAppBadge(); } } catch (e) { }
    }
    // ---------- fenêtre ----------
    const css = document.createElement('style'); css.id = 'xnotif-css';
    css.textContent = '#xnf2-ov{position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center}#xnf2-box{width:min(600px,94vw);max-height:90vh;overflow-y:auto;background:var(--bg-panel,#1c1c20);color:var(--text-main,#eee);border:1px solid var(--border-color,#333);border-radius:16px;box-shadow:0 20px 60px rgba(0,0,0,.5);font:13.5px system-ui,sans-serif}' +
        '#xnf2-box h3{margin:0;padding:16px 18px 2px;font:600 16px system-ui,sans-serif}#xnf2-box .sub{padding:0 18px 8px;opacity:.65;font-size:12.5px}#xnf2-box .f{padding:10px 18px;border-top:1px solid var(--border-color,#2a2a2e)}#xnf2-box .f>b{display:block;margin-bottom:8px}' +
        '#xnf2-box table{width:100%;border-collapse:collapse}#xnf2-box th{font:600 11px system-ui,sans-serif;opacity:.6;padding:4px;text-align:center}#xnf2-box th:first-child{text-align:left}#xnf2-box td{padding:6px 4px;border-top:1px solid var(--border-color,#2a2a2e);text-align:center}#xnf2-box td:first-child{text-align:left}#xnf2-box input[type=checkbox]{width:16px;height:16px;cursor:pointer;accent-color:#f0b378}' +
        '#xnf2-box label.l{display:flex;gap:8px;align-items:center;margin:4px 0}#xnf2-box input[type=time]{background:transparent;color:inherit;border:1px solid var(--border-color,#444);border-radius:7px;padding:4px 6px}#xnf2-box button{padding:6px 11px;border-radius:8px;border:1px solid var(--border-color,#444);background:transparent;color:inherit;cursor:pointer;font:500 12.5px system-ui,sans-serif}#xnf2-box .ft{display:flex;gap:8px;padding:12px 18px;border-top:1px solid var(--border-color,#333)}#xnf2-box .st{font-size:12px;opacity:.75}';
    (document.head || document.documentElement).appendChild(css);
    function save() { try { localStorage.setItem(K, JSON.stringify(C)); } catch (e) { } toSW(); badges(); }
    function open() {
        close(); const o = document.createElement('div'); o.id = 'xnf2-ov'; o.setAttribute('role', 'dialog');
        const perm = window.Notification ? N0.permission : 'na', q = C.quiet;
        o.innerHTML = '<div id="xnf2-box"><h3>🔔 Notifications</h3><div class="sub">Choisissez quoi vous prévient, et comment. Réglage personnel, pour tous les projets.</div>' +
            '<div class="f"><table><tr><th>Quoi</th><th>Bannière</th><th>Son</th><th>Badge</th></tr>' + CATS.map(c => '<tr><td>' + c[1] + ' ' + c[2] + '</td>' + ['ban', 'snd', 'badge'].map(ch => '<td><input type="checkbox" data-c="' + c[0] + '" data-ch="' + ch + '"' + (C.c[c[0]][ch] ? ' checked' : '') + '></td>').join('') + '</tr>').join('') + '</table>' +
            '<p class="st">Bannière : notification du système (même suite fermée, si elle est installée). Badge : pastille sur Démarrer et sur l\'icône de l\'application. ' + (perm === 'granted' ? '✅ Notifications autorisées sur cet appareil.' : perm === 'denied' ? '⛔ Notifications bloquées dans le navigateur (à rouvrir dans ses réglages du site).' : perm === 'na' ? 'Ce navigateur n\'affiche pas de bannières.' : '<button data-perm>Autoriser les bannières sur cet appareil</button>') + '</p></div>' +
            '<div class="f"><b>🌙 Heures calmes</b><label class="l"><input type="checkbox" data-q="on"' + (q.on ? ' checked' : '') + '> Ni bannière ni son pendant les heures calmes</label><div class="l" style="padding-left:24px;flex-wrap:wrap">de <input type="time" data-q="from" value="' + q.from + '"> à <input type="time" data-q="to" value="' + q.to + '"></div><label class="l"><input type="checkbox" data-q="we"' + (q.we ? ' checked' : '') + '> Tout le week-end aussi</label><label class="l"><input type="checkbox" data-urg' + (C.urg ? ' checked' : '') + '> Les alertes urgentes 🚨 passent quand même</label><p class="st">Les badges restent pendant les heures calmes : rien n\'est perdu.' + (quiet() ? ' <b>🌙 Heures calmes en ce moment.</b>' : '') + '</p></div>' +
            '<div class="ft"><button data-test>🔔 Tester</button><span style="flex:1"></span><button data-rs>↺ Par défaut</button><button data-ok style="font-weight:700">✓ Terminé</button></div></div>';
        document.body.appendChild(o);
        o.addEventListener('change', e => { const t = e.target; if (t.dataset.c) { C.c[t.dataset.c][t.dataset.ch] = t.checked; } else if (t.dataset.q) { C.quiet[t.dataset.q] = t.type === 'checkbox' ? t.checked : t.value; } else if (t.hasAttribute('data-urg')) C.urg = t.checked; save(); });
        o.addEventListener('click', e => { const t = e.target; if (t === o || t.closest('[data-ok]')) return close(); if (t.closest('[data-rs]')) { C = JSON.parse(JSON.stringify(DEF)); save(); return open(); }
            if (t.closest('[data-perm]')) { N0.requestPermission().then(open); return; }
            if (t.closest('[data-test]')) { if (quiet()) { alert('🌙 Heures calmes en ce moment : ni bannière ni son.'); return; } sound('chat'); try { if (N0 && N0.permission === 'granted' && ok('chat', 'ban')) new N0('SUITE XIII', { body: '🔔 Test : vos notifications fonctionnent.', icon: 'xiii-icon-192.png' }); } catch (x) { } } });
    }
    function close() { const o = document.getElementById('xnf2-ov'); if (o) o.remove(); }
    addEventListener('keydown', e => { if (e.key === 'Escape' && document.getElementById('xnf2-ov')) { e.stopImmediatePropagation(); close(); } }, true);
    addEventListener('storage', e => { if (e.key === K) { C = get(); badges(); } });
    function row() { if (!document.getElementById('xs-panel') || document.getElementById('xnf2-row')) return; const a = document.getElementById('xpf-row') || document.getElementById('xan-row') || document.getElementById('xbc-row'); if (!a) return;
        const d = document.createElement('div'); d.className = 'xs-f'; d.id = 'xnf2-row'; d.innerHTML = '<label>Notifications<small>Quoi, comment (bannière, son, badge), heures calmes.</small></label><div class="xs-c"><button type="button" class="xs-btn">🔔 Régler…</button></div>';
        d.querySelector('button').onclick = () => { try { const x = document.querySelector('#xs-ov .xs-x,#xs-close'); if (x) x.click(); } catch (e) { } setTimeout(open, 120); }; a.after(d); }
    // lien depuis Démarrer › 🔔 Notifs
    function startLink() { const c = document.querySelector('#xst .xst-c, #xst [data-k="notif"].on'); const box = document.getElementById('xst'); if (!box || !box.classList.contains('on')) return; const nb = box.querySelector('nav button.on'); if (!nb || nb.dataset.k !== 'notif') return; const host = [...box.children].find(x => x.tagName !== 'NAV' && x.querySelector && (x.querySelector('#xst-dig') || x.querySelector('.r') || x.querySelector('.e'))); if (!host || host.querySelector('#xnf2-lk')) return; const b = document.createElement('button'); b.id = 'xnf2-lk'; b.className = 'xst-more'; b.style.cssText = 'width:100%;margin-bottom:8px'; b.textContent = '⚙️ Régler les notifications' + (quiet() ? ' · 🌙 heures calmes' : ''); b.onclick = open; host.prepend(b); }
    const start = () => { toSW(); badges(); let t = 0; new MutationObserver(() => { if (document.getElementById('xs-panel')) row(); clearTimeout(t); t = setTimeout(() => { badges(); startLink(); }, 60); }).observe(document.body, { childList: true, subtree: true, characterData: true }); };
    if (document.body) start(); else addEventListener('DOMContentLoaded', start);
    window.XNOTIF = { open, close, ok, cat, quiet, sound, cfg: () => JSON.parse(JSON.stringify(C)) };
})();

} catch (e) { setTimeout(function () { throw e; }); } }
/* suite-a11y3.js */ { try {
// =====================================================================
//  SUITE XIII — XA11Y3 : accessibilité à la carte (saison 6, phase P)
//  Fenêtre « ♿ Accessibilité » (⚙️ › Affichage, page Réglages) — complète la taille du texte et le contraste renforcé :
//   · contraste : normal / renforcé / maximal (textes blancs ou noirs, bordures marquées, plus de textes estompés) ;
//   · taille des cibles : normale / grande (36 px) / très grande (44 px) pour les boutons, cases et menus ;
//   · curseur agrandi : normal / grand / très grand, en couleur bien visible ;
//   · réduire la transparence : plus d'effet verre ni de flou, panneaux opaques ;
//   · contour de focus épais, liens soulignés, réduire les animations (passe par ✨ Animations).
//  Réglage personnel, valable pour tous les projets (clé xiii.a11y, partagée avec la taille du texte et le contraste).
// =====================================================================
(function () {
    if (window.XA11Y3) return;
    const K = 'xiii.a11y', R = document.documentElement;
    const J = () => { try { return JSON.parse(localStorage.getItem(K)) || {}; } catch (e) { return {}; } };
    const W = o => { try { localStorage.setItem(K, JSON.stringify(o)); } catch (e) { } };
    const svg = (s, hand) => { const k = s / 32; const arrow = '<path d="M3 2 L3 26 L9.5 20 L14 30 L18.5 28 L14 18.5 L23 18.5 Z" fill="#111" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>';
        const hnd = '<path d="M11 3 a2.5 2.5 0 0 1 5 0 V13 h1.5 a2.2 2.2 0 0 1 4.4 0 v1 a2.2 2.2 0 0 1 4.4 0 v1.5 a2.2 2.2 0 0 1 4.2 .8 V22 c0 5 -3.5 8 -8 8 h-3 c-3 0 -5 -1.5 -6.5 -4 L5 18.5 a2.3 2.3 0 0 1 3.6 -2.8 L11 18 Z" fill="#111" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>';
        return 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="' + s + '" height="' + s + '" viewBox="0 0 32 32">' + (hand ? hnd : arrow) + '<circle cx="' + (hand ? 13.5 : 3) + '" cy="' + (hand ? 3 : 2) + '" r="2.4" fill="#ffb74d"/></svg>') + '") ' + (hand ? Math.round(13 * k) + ' ' + Math.round(2 * k) : Math.round(3 * k) + ' ' + Math.round(2 * k)); };
    const css = document.createElement('style'); css.id = 'xa11y3-css';
    css.textContent =
        // contraste maximal
        'html.xa-ctmax body:not(.light-theme){--text-main:#fff;--text-dim:#f2f2f2;--text-muted:#f2f2f2;--border-color:#b9b9b9;--xh-dim:#f2f2f2;--xh-txt:#fff;--xh-line:rgba(255,255,255,.55);color:#fff}' +
        'html.xa-ctmax body.light-theme{--text-main:#000;--text-dim:#111;--text-muted:#111;--border-color:#333;--xh-dim:#111;--xh-txt:#000;--xh-line:rgba(0,0,0,.6);color:#000}' +
        'html.xa-ctmax small,html.xa-ctmax .hint,html.xa-ctmax .dim,html.xa-ctmax .e,html.xa-ctmax .sub,html.xa-ctmax [class*="-dim"]{opacity:1!important}html.xa-ctmax button,html.xa-ctmax input,html.xa-ctmax select,html.xa-ctmax textarea{border-color:var(--border-color)!important}html.xa-ctmax *{text-shadow:none!important}' +
        // cibles
        'html.xa-tgt1:not(#xa-z):not(#xa-y) button:not(.tab-btn),html.xa-tgt1:not(#xa-z):not(#xa-y) [role=button],html.xa-tgt1:not(#xa-z):not(#xa-y) select,html.xa-tgt1:not(#xa-z):not(#xa-y) .tab{min-height:36px!important;min-width:36px!important}html.xa-tgt1:not(#xa-z):not(#xa-y) input[type=checkbox],html.xa-tgt1:not(#xa-z):not(#xa-y) input[type=radio]{width:20px;height:20px}' +
        'html.xa-tgt2:not(#xa-z):not(#xa-y) button:not(.tab-btn),html.xa-tgt2:not(#xa-z):not(#xa-y) [role=button],html.xa-tgt2:not(#xa-z):not(#xa-y) select,html.xa-tgt2:not(#xa-z):not(#xa-y) .tab{min-height:44px!important;min-width:44px!important}html.xa-tgt2:not(#xa-z):not(#xa-y) input[type=checkbox],html.xa-tgt2:not(#xa-z):not(#xa-y) input[type=radio]{width:24px;height:24px}html.xa-tgt2:not(#xa-z):not(#xa-y) input[type=text],html.xa-tgt2:not(#xa-z):not(#xa-y) input:not([type]),html.xa-tgt2:not(#xa-z):not(#xa-y) input[type=number]{min-height:40px}' +
        // curseur
        'html.xa-cur1,html.xa-cur1 *{cursor:' + svg(40) + ',auto!important}html.xa-cur1 a,html.xa-cur1 a *,html.xa-cur1 button,html.xa-cur1 button *,html.xa-cur1 [role=button],html.xa-cur1 [role=button] *,html.xa-cur1 label,html.xa-cur1 select,html.xa-cur1 summary{cursor:' + svg(40, 1) + ',pointer!important}' +
        'html.xa-cur2,html.xa-cur2 *{cursor:' + svg(64) + ',auto!important}html.xa-cur2 a,html.xa-cur2 a *,html.xa-cur2 button,html.xa-cur2 button *,html.xa-cur2 [role=button],html.xa-cur2 [role=button] *,html.xa-cur2 label,html.xa-cur2 select,html.xa-cur2 summary{cursor:' + svg(64, 1) + ',pointer!important}' +
        'html.xa-cur1 input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color]),html.xa-cur1 textarea,html.xa-cur1 [contenteditable=true],html.xa-cur2 input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color]),html.xa-cur2 textarea,html.xa-cur2 [contenteditable=true]{cursor:text!important}' +
        // transparence
        'html.xa-notr *,html.xa-notr *::before,html.xa-notr *::after{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}html.xa-notr body:not(.light-theme){--xh-glass:#1f1f23;--bg-glass:#1f1f23}html.xa-notr body.light-theme{--xh-glass:#f4f4f2;--bg-glass:#f4f4f2}' +
        'html.xa-notr [role=dialog],html.xa-notr .modal,html.xa-notr .modal-box,html.xa-notr #xs-panel,html.xa-notr #xst,html.xa-notr #xh-nav{background-color:var(--bg-panel,#1c1c20)!important}' +
        // focus et liens
        'html.xa-focus :focus-visible{outline:3px solid #ffb74d!important;outline-offset:2px!important;box-shadow:0 0 0 6px rgba(0,0,0,.55)!important}html.xa-links main a:not([class]),html.xa-links p a,html.xa-links li a:not([class]){text-decoration:underline!important;text-underline-offset:2px}' +
        // fenêtre
        '#xa3-ov{position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center}#xa3-box{width:min(560px,94vw);max-height:90vh;overflow-y:auto;background:var(--bg-panel,#1c1c20);color:var(--text-main,#eee);border:1px solid var(--border-color,#333);border-radius:16px;box-shadow:0 20px 60px rgba(0,0,0,.5);font:14px system-ui,sans-serif}' +
        '#xa3-box{display:block!important}#xa3-box .f{flex:none!important;height:auto!important}#xa3-box .xa3-seg{align-items:center!important}#xa3-box .xa3-seg button{height:auto!important;flex:none!important}' +
        '#xa3-box h3{margin:0;padding:16px 18px 2px;font:600 17px system-ui,sans-serif}#xa3-box .sub{padding:0 18px 8px;opacity:.75;font-size:13px}#xa3-box .f{padding:10px 18px;border-top:1px solid var(--border-color,#2a2a2e)}#xa3-box .f>b{display:block;margin-bottom:7px}#xa3-box .xa3-seg{display:flex;flex-wrap:wrap;gap:5px}' +
        '#xa3-box .xa3-seg button,#xa3-box .ft button{padding:7px 12px;border-radius:9px;border:1px solid var(--border-color,#444);background:transparent;color:inherit;cursor:pointer;font:500 13px system-ui,sans-serif}#xa3-box .xa3-seg button.on{background:rgba(240,179,120,.2);border-color:#f0b378;color:#f6c79a}#xa3-box label.l{display:flex;gap:9px;align-items:center;padding:4px 0;cursor:pointer}#xa3-box label.l input{width:18px;height:18px;accent-color:#f0b378}#xa3-box .ft{display:flex;gap:8px;padding:12px 18px;border-top:1px solid var(--border-color,#333)}';
    (document.head || document.documentElement).appendChild(css);
    function apply() {
        const p = J(); R.classList.toggle('xa-contrast', !!p.contrast); R.classList.toggle('xa-ctmax', p.contrast === 'max');
        R.classList.toggle('xa-tgt1', p.tgt === 1); R.classList.toggle('xa-tgt2', p.tgt === 2); R.classList.toggle('xa-cur1', p.cur === 1); R.classList.toggle('xa-cur2', p.cur === 2);
        R.classList.toggle('xa-notr', !!p.notr); R.classList.toggle('xa-focus', !!p.focus); R.classList.toggle('xa-links', !!p.links);
    }
    const OPT = [['contrast', 'Contraste', [[false, 'Normal'], [true, 'Renforcé'], ['max', 'Maximal']]], ['tgt', 'Taille des boutons et cases', [[0, 'Normale'], [1, 'Grande'], [2, 'Très grande']]], ['cur', 'Curseur de la souris', [[0, 'Normal'], [1, 'Grand'], [2, 'Très grand']]]];
    function open() {
        close(); const p = J(), o = document.createElement('div'); o.id = 'xa3-ov'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'Accessibilité');
        const animOff = window.XANIM && XANIM.cfg().sp === 0;
        o.innerHTML = '<div id="xa3-box"><h3>♿ Accessibilité</h3><div class="sub">Pour lire, viser et suivre plus facilement. Réglage personnel, pour tous les projets. La taille du texte se règle aussi au clavier : Ctrl Alt + / −.</div>' +
            OPT.map(([k, l, V]) => '<div class="f"><b>' + l + '</b><div class="xa3-seg" role="radiogroup" aria-label="' + l + '">' + V.map(([v, t]) => { const cur = k === 'contrast' ? (p.contrast === 'max' ? 'max' : !!p.contrast) : (p[k] || 0); return '<button role="radio" aria-checked="' + (cur === v) + '" data-k="' + k + '" data-v=\'' + JSON.stringify(v) + '\' class="' + (cur === v ? 'on' : '') + '">' + t + '</button>'; }).join('') + '</div></div>').join('') +
            '<div class="f"><b>Lisibilité et confort</b>' + [['notr', 'Réduire la transparence (pas d\'effet verre ni de flou, panneaux opaques)'], ['focus', 'Contour épais autour de l\'élément actif au clavier'], ['links', 'Souligner les liens']].map(([k, l]) => '<label class="l"><input type="checkbox" data-c="' + k + '"' + (p[k] ? ' checked' : '') + '> ' + l + '</label>').join('') +
            '<label class="l"><input type="checkbox" data-anim' + (animOff ? ' checked' : '') + '> Réduire les animations (aucune animation)</label></div>' +
            '<div class="ft"><span style="flex:1"></span><button data-rs>↺ Par défaut</button><button data-ok style="font-weight:700">✓ Terminé</button></div></div>';
        document.body.appendChild(o);
        o.addEventListener('click', e => { const t = e.target; if (t === o || t.closest('[data-ok]')) return close(); const q = J();
            if (t.closest('[data-rs]')) { ['contrast', 'tgt', 'cur', 'notr', 'focus', 'links'].forEach(k => delete q[k]); W(q); apply(); return open(); }
            const b = t.closest('[data-k]'); if (b) { const v = JSON.parse(b.dataset.v); if (v === false || v === 0) delete q[b.dataset.k]; else q[b.dataset.k] = v; W(q); apply(); open(); } });
        o.addEventListener('change', e => { const t = e.target, q = J(); if (t.dataset.c) { if (t.checked) q[t.dataset.c] = true; else delete q[t.dataset.c]; W(q); apply(); }
            if (t.hasAttribute('data-anim')) { try { const a = JSON.parse(localStorage.getItem('xiii.anim.cfg') || '{}'); a.sp = t.checked ? 0 : 1; localStorage.setItem('xiii.anim.cfg', JSON.stringify(a)); dispatchEvent(new StorageEvent('storage', { key: 'xiii.anim.cfg' })); } catch (x) { } } });
        const f = o.querySelector('.on,button'); if (f) f.focus();
    }
    function close() { const o = document.getElementById('xa3-ov'); if (o) o.remove(); }
    addEventListener('keydown', e => { if (e.key === 'Escape' && document.getElementById('xa3-ov')) { e.stopImmediatePropagation(); close(); } }, true);
    addEventListener('storage', e => { if (e.key === K) apply(); });
    // bouton « Plus de réglages » sous ⚙️ › Accessibilité (taille du texte, contraste)
    function more() { const s = document.getElementById('xa-set'); if (!s || s.querySelector('#xa3-more')) return; const b = document.createElement('button'); b.type = 'button'; b.id = 'xa3-more'; b.className = 'xs-btn'; b.style.marginTop = '8px'; b.textContent = '♿ Plus de réglages : contraste maximal, boutons, curseur, transparence…'; b.onclick = () => { try { const x = document.querySelector('#xs-ov .xs-x,#xs-close'); if (x) x.click(); } catch (e) { } setTimeout(open, 120); }; s.appendChild(b); }
    const go = () => { apply(); new MutationObserver(() => { if (document.getElementById('xa-set')) more(); }).observe(document.body, { childList: true, subtree: true }); };
    if (document.body) go(); else addEventListener('DOMContentLoaded', go);
    apply();
    window.XA11Y3 = { open, close, apply };
})();

} catch (e) { setTimeout(function () { throw e; }); } }
/* suite-emoji.js */ { try {
// SUITE XIII — saison 6, phase ZZ : tous les émojis de l'interface au trait (contour), jamais en couleur pleine.
// Chaque émoji connu devient une icône au trait (jeu Lucide, licence ISC) qui prend la couleur du texte ;
// pastilles et carrés de couleur (🟢 🔴 🟦…) → petit rond / carré au trait de leur couleur (le sens reste) ;
// drapeaux → code pays (GB, ES…) ; tout autre émoji → silhouette d'une seule couleur.
// Exceptions : champs de saisie, zones éditables, sélecteurs d'émoji (.xgl-keep), la Pause (LUDO), et le réglage « Émojis » (⚙️ › Icônes).
// L'émoji d'origine reste dans la page (caché) : le texte copié et les outils qui le lisent ne changent pas.
(() => {
    if (window.XEMO || (window.XIII_APP || '') === 'ludo') return;
    const I = {"TriangleAlert":"<path d=\"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3\"/><path d=\"M12 9v4\"/><path d=\"M12 17h.01\"/>","CircleCheckBig":"<path d=\"M21.801 10A10 10 0 1 1 17 3.335\"/><path d=\"m9 11 3 3L22 4\"/>","Clapperboard":"<path d=\"M20.2 6 3 11l-.9-2.4c-.3-1.1.3-2.2 1.3-2.5l13.5-4c1.1-.3 2.2.3 2.5 1.3Z\"/><path d=\"m6.2 5.3 3.1 3.9\"/><path d=\"m12.4 3.4 3.1 4\"/><path d=\"M3 11h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z\"/>","Globe":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20\"/><path d=\"M2 12h20\"/>","Settings":"<path d=\"M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/>","Link":"<path d=\"M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71\"/><path d=\"M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71\"/>","Smartphone":"<rect width=\"14\" height=\"20\" x=\"5\" y=\"2\" rx=\"2\" ry=\"2\"/><path d=\"M12 18h.01\"/>","ClipboardList":"<rect width=\"8\" height=\"4\" x=\"8\" y=\"2\" rx=\"1\" ry=\"1\"/><path d=\"M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2\"/><path d=\"M12 11h4\"/><path d=\"M12 16h4\"/><path d=\"M8 11h.01\"/><path d=\"M8 16h.01\"/>","Cloud":"<path d=\"M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z\"/>","Camera":"<path d=\"M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z\"/><circle cx=\"12\" cy=\"13\" r=\"3\"/>","ArrowDown":"<path d=\"M12 5v14\"/><path d=\"m19 12-7 7-7-7\"/>","Download":"<path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\"/><polyline points=\"7 10 12 15 17 10\"/><line x1=\"12\" x2=\"12\" y1=\"15\" y2=\"3\"/>","SmartphoneNfc":"<rect width=\"7\" height=\"12\" x=\"2\" y=\"6\" rx=\"1\"/><path d=\"M13 8.32a7.43 7.43 0 0 1 0 7.36\"/><path d=\"M16.46 6.21a11.76 11.76 0 0 1 0 11.58\"/><path d=\"M19.91 4.1a15.91 15.91 0 0 1 .01 15.8\"/>","MessageSquare":"<path d=\"M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z\"/>","Users":"<path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2\"/><circle cx=\"9\" cy=\"7\" r=\"4\"/><path d=\"M22 21v-2a4 4 0 0 0-3-3.87\"/><path d=\"M16 3.13a4 4 0 0 1 0 7.75\"/>","Hourglass":"<path d=\"M5 22h14\"/><path d=\"M5 2h14\"/><path d=\"M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22\"/><path d=\"M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2\"/>","Package":"<path d=\"M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z\"/><path d=\"M12 22V12\"/><path d=\"m3.3 7 7.703 4.734a2 2 0 0 0 1.994 0L20.7 7\"/><path d=\"m7.5 4.27 9 5.15\"/>","Plus":"<path d=\"M5 12h14\"/><path d=\"M12 5v14\"/>","Upload":"<path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\"/><polyline points=\"17 8 12 3 7 8\"/><line x1=\"12\" x2=\"12\" y1=\"3\" y2=\"15\"/>","Film":"<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M7 3v18\"/><path d=\"M3 7.5h4\"/><path d=\"M3 12h18\"/><path d=\"M3 16.5h4\"/><path d=\"M17 3v18\"/><path d=\"M17 7.5h4\"/><path d=\"M17 16.5h4\"/>","Save":"<path d=\"M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z\"/><path d=\"M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7\"/><path d=\"M7 3v4a1 1 0 0 0 1 1h7\"/>","LibraryBig":"<rect width=\"8\" height=\"18\" x=\"3\" y=\"3\" rx=\"1\"/><path d=\"M7 3v18\"/><path d=\"M20.4 18.9c.2.5-.1 1.1-.6 1.3l-1.9.7c-.5.2-1.1-.1-1.3-.6L11.1 5.1c-.2-.5.1-1.1.6-1.3l1.9-.7c.5-.2 1.1.1 1.3.6Z\"/>","FolderOpen":"<path d=\"m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2\"/>","Pin":"<path d=\"M12 17v5\"/><path d=\"M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z\"/>","MapPin":"<path d=\"M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0\"/><circle cx=\"12\" cy=\"10\" r=\"3\"/>","Palette":"<circle cx=\"13.5\" cy=\"6.5\" r=\".5\" fill=\"currentColor\"/><circle cx=\"17.5\" cy=\"10.5\" r=\".5\" fill=\"currentColor\"/><circle cx=\"8.5\" cy=\"7.5\" r=\".5\" fill=\"currentColor\"/><circle cx=\"6.5\" cy=\"12.5\" r=\".5\" fill=\"currentColor\"/><path d=\"M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z\"/>","Puzzle":"<path d=\"M15.39 4.39a1 1 0 0 0 1.68-.474 2.5 2.5 0 1 1 3.014 3.015 1 1 0 0 0-.474 1.68l1.683 1.682a2.414 2.414 0 0 1 0 3.414L19.61 15.39a1 1 0 0 1-1.68-.474 2.5 2.5 0 1 0-3.014 3.015 1 1 0 0 1 .474 1.68l-1.683 1.682a2.414 2.414 0 0 1-3.414 0L8.61 19.61a1 1 0 0 0-1.68.474 2.5 2.5 0 1 1-3.014-3.015 1 1 0 0 0 .474-1.68l-1.683-1.682a2.414 2.414 0 0 1 0-3.414L4.39 8.61a1 1 0 0 1 1.68.474 2.5 2.5 0 1 0 3.014-3.015 1 1 0 0 1-.474-1.68l1.683-1.682a2.414 2.414 0 0 1 3.414 0z\"/>","Pencil":"<path d=\"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z\"/><path d=\"m15 5 4 4\"/>","House":"<path d=\"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8\"/><path d=\"M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\"/>","Calendar":"<path d=\"M8 2v4\"/><path d=\"M16 2v4\"/><rect width=\"18\" height=\"18\" x=\"3\" y=\"4\" rx=\"2\"/><path d=\"M3 10h18\"/>","CircleX":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"m15 9-6 6\"/><path d=\"m9 9 6 6\"/>","Target":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><circle cx=\"12\" cy=\"12\" r=\"6\"/><circle cx=\"12\" cy=\"12\" r=\"2\"/>","Zap":"<path d=\"M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z\"/>","Image":"<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" ry=\"2\"/><circle cx=\"9\" cy=\"9\" r=\"2\"/><path d=\"m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21\"/>","Lightbulb":"<path d=\"M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5\"/><path d=\"M9 18h6\"/><path d=\"M10 22h4\"/>","Video":"<path d=\"m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5\"/><rect x=\"2\" y=\"6\" width=\"14\" height=\"12\" rx=\"2\"/>","Euro":"<path d=\"M4 10h12\"/><path d=\"M4 14h9\"/><path d=\"M19 6a7.7 7.7 0 0 0-5.2-2A7.9 7.9 0 0 0 6 12c0 4.4 3.5 8 7.8 8 2 0 3.8-.8 5.2-2\"/>","DraftingCompass":"<path d=\"m12.99 6.74 1.93 3.44\"/><path d=\"M19.136 12a10 10 0 0 1-14.271 0\"/><path d=\"m21 21-2.16-3.84\"/><path d=\"m3 21 8.02-14.26\"/><circle cx=\"12\" cy=\"5\" r=\"2\"/>","Drama":"<path d=\"M10 11h.01\"/><path d=\"M14 6h.01\"/><path d=\"M18 6h.01\"/><path d=\"M6.5 13.1h.01\"/><path d=\"M22 5c0 9-4 12-6 12s-6-3-6-12c0-2 2-3 6-3s6 1 6 3\"/><path d=\"M17.4 9.9c-.8.8-2 .8-2.8 0\"/><path d=\"M10.1 7.1C9 7.2 7.7 7.7 6 8.6c-3.5 2-4.7 3.9-3.7 5.6 4.5 7.8 9.5 8.4 11.2 7.4.9-.5 1.9-2.1 1.9-4.7\"/><path d=\"M9.1 16.5c.3-1.1 1.4-1.7 2.4-1.4\"/>","Mail":"<rect width=\"20\" height=\"16\" x=\"2\" y=\"4\" rx=\"2\"/><path d=\"m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7\"/>","User":"<path d=\"M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2\"/><circle cx=\"12\" cy=\"7\" r=\"4\"/>","RefreshCw":"<path d=\"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8\"/><path d=\"M21 3v5h-5\"/><path d=\"M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16\"/><path d=\"M8 16H3v5\"/>","SlidersVertical":"<line x1=\"4\" x2=\"4\" y1=\"21\" y2=\"14\"/><line x1=\"4\" x2=\"4\" y1=\"10\" y2=\"3\"/><line x1=\"12\" x2=\"12\" y1=\"21\" y2=\"12\"/><line x1=\"12\" x2=\"12\" y1=\"8\" y2=\"3\"/><line x1=\"20\" x2=\"20\" y1=\"21\" y2=\"16\"/><line x1=\"20\" x2=\"20\" y1=\"12\" y2=\"3\"/><line x1=\"2\" x2=\"6\" y1=\"14\" y2=\"14\"/><line x1=\"10\" x2=\"14\" y1=\"8\" y2=\"8\"/><line x1=\"18\" x2=\"22\" y1=\"16\" y2=\"16\"/>","Sparkles":"<path d=\"M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z\"/><path d=\"M20 3v4\"/><path d=\"M22 5h-4\"/><path d=\"M4 17v2\"/><path d=\"M5 18H3\"/>","HardDrive":"<line x1=\"22\" x2=\"2\" y1=\"12\" y2=\"12\"/><path d=\"M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z\"/><line x1=\"6\" x2=\"6.01\" y1=\"16\" y2=\"16\"/><line x1=\"10\" x2=\"10.01\" y1=\"16\" y2=\"16\"/>","Search":"<circle cx=\"11\" cy=\"11\" r=\"8\"/><path d=\"m21 21-4.3-4.3\"/>","Bot":"<path d=\"M12 8V4H8\"/><rect width=\"16\" height=\"12\" x=\"4\" y=\"8\" rx=\"2\"/><path d=\"M2 14h2\"/><path d=\"M20 14h2\"/><path d=\"M15 13v2\"/><path d=\"M9 13v2\"/>","Tv":"<rect width=\"20\" height=\"15\" x=\"2\" y=\"7\" rx=\"2\" ry=\"2\"/><polyline points=\"17 2 12 7 7 2\"/>","Lock":"<rect width=\"18\" height=\"11\" x=\"3\" y=\"11\" rx=\"2\" ry=\"2\"/><path d=\"M7 11V7a5 5 0 0 1 10 0v4\"/>","Signature":"<path d=\"m21 17-2.156-1.868A.5.5 0 0 0 18 15.5v.5a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1c0-2.545-3.991-3.97-8.5-4a1 1 0 0 0 0 5c4.153 0 4.745-11.295 5.708-13.5a2.5 2.5 0 1 1 3.31 3.284\"/><path d=\"M3 21h18\"/>","Folder":"<path d=\"M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z\"/>","NotebookPen":"<path d=\"M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4\"/><path d=\"M2 6h4\"/><path d=\"M2 10h4\"/><path d=\"M2 14h4\"/><path d=\"M2 18h4\"/><path d=\"M21.378 5.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z\"/>","SatelliteDish":"<path d=\"M4 10a7.31 7.31 0 0 0 10 10Z\"/><path d=\"m9 15 3-3\"/><path d=\"M17 13a6 6 0 0 0-6-6\"/><path d=\"M21 13A10 10 0 0 0 11 3\"/>","AlarmClock":"<circle cx=\"12\" cy=\"13\" r=\"8\"/><path d=\"M12 9v4l2 2\"/><path d=\"M5 3 2 6\"/><path d=\"m22 6-3-3\"/><path d=\"M6.38 18.7 4 21\"/><path d=\"M17.64 18.67 20 21\"/>","Printer":"<path d=\"M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2\"/><path d=\"M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6\"/><rect x=\"6\" y=\"14\" width=\"12\" height=\"8\" rx=\"1\"/>","Flag":"<path d=\"M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z\"/><line x1=\"4\" x2=\"4\" y1=\"22\" y2=\"15\"/>","Luggage":"<path d=\"M6 20a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2\"/><path d=\"M8 18V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v14\"/><path d=\"M10 20h4\"/><circle cx=\"16\" cy=\"20\" r=\"2\"/><circle cx=\"8\" cy=\"20\" r=\"2\"/>","ChartColumn":"<path d=\"M3 3v16a2 2 0 0 0 2 2h16\"/><path d=\"M18 17V9\"/><path d=\"M13 17V5\"/><path d=\"M8 17v-3\"/>","FileText":"<path d=\"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z\"/><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><path d=\"M10 9H8\"/><path d=\"M16 13H8\"/><path d=\"M16 17H8\"/>","Files":"<path d=\"M20 7h-3a2 2 0 0 1-2-2V2\"/><path d=\"M9 18a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h7l4 4v10a2 2 0 0 1-2 2Z\"/><path d=\"M3 7.6v12.8A1.6 1.6 0 0 0 4.6 22h9.8\"/>","Sun":"<circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 2v2\"/><path d=\"M12 20v2\"/><path d=\"m4.93 4.93 1.41 1.41\"/><path d=\"m17.66 17.66 1.41 1.41\"/><path d=\"M2 12h2\"/><path d=\"M20 12h2\"/><path d=\"m6.34 17.66-1.41 1.41\"/><path d=\"m19.07 4.93-1.41 1.41\"/>","Shuffle":"<path d=\"m18 14 4 4-4 4\"/><path d=\"m18 2 4 4-4 4\"/><path d=\"M2 18h1.973a4 4 0 0 0 3.3-1.7l5.454-8.6a4 4 0 0 1 3.3-1.7H22\"/><path d=\"M2 6h1.972a4 4 0 0 1 3.6 2.2\"/><path d=\"M22 18h-6.041a4 4 0 0 1-3.3-1.8l-.359-.45\"/>","Bus":"<path d=\"M8 6v6\"/><path d=\"M15 6v6\"/><path d=\"M2 12h19.6\"/><path d=\"M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2 0-.4-.1-.8-.2-1.2l-1.4-5C20.1 6.8 19.1 6 18 6H4a2 2 0 0 0-2 2v10h3\"/><circle cx=\"7\" cy=\"18\" r=\"2\"/><path d=\"M9 18h5\"/><circle cx=\"16\" cy=\"18\" r=\"2\"/>","Monitor":"<rect width=\"20\" height=\"14\" x=\"2\" y=\"3\" rx=\"2\"/><line x1=\"8\" x2=\"16\" y1=\"21\" y2=\"21\"/><line x1=\"12\" x2=\"12\" y1=\"17\" y2=\"21\"/>","Trash2":"<path d=\"M3 6h18\"/><path d=\"M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6\"/><path d=\"M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2\"/><line x1=\"10\" x2=\"10\" y1=\"11\" y2=\"17\"/><line x1=\"14\" x2=\"14\" y1=\"11\" y2=\"17\"/>","Archive":"<rect width=\"20\" height=\"5\" x=\"2\" y=\"3\" rx=\"1\"/><path d=\"M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8\"/><path d=\"M10 12h4\"/>","Contact":"<path d=\"M16 2v2\"/><path d=\"M7 22v-2a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v2\"/><path d=\"M8 2v2\"/><circle cx=\"12\" cy=\"11\" r=\"3\"/><rect x=\"3\" y=\"4\" width=\"18\" height=\"18\" rx=\"2\"/>","Plug":"<path d=\"M12 22v-5\"/><path d=\"M9 8V2\"/><path d=\"M15 8V2\"/><path d=\"M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z\"/>","Compass":"<path d=\"m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z\"/><circle cx=\"12\" cy=\"12\" r=\"10\"/>","SlidersHorizontal":"<line x1=\"21\" x2=\"14\" y1=\"4\" y2=\"4\"/><line x1=\"10\" x2=\"3\" y1=\"4\" y2=\"4\"/><line x1=\"21\" x2=\"12\" y1=\"12\" y2=\"12\"/><line x1=\"8\" x2=\"3\" y1=\"12\" y2=\"12\"/><line x1=\"21\" x2=\"16\" y1=\"20\" y2=\"20\"/><line x1=\"12\" x2=\"3\" y1=\"20\" y2=\"20\"/><line x1=\"14\" x2=\"14\" y1=\"2\" y2=\"6\"/><line x1=\"8\" x2=\"8\" y1=\"10\" y2=\"14\"/><line x1=\"16\" x2=\"16\" y1=\"18\" y2=\"22\"/>","LockKeyhole":"<circle cx=\"12\" cy=\"16\" r=\"1\"/><rect x=\"3\" y=\"10\" width=\"18\" height=\"12\" rx=\"2\"/><path d=\"M7 10V7a5 5 0 0 1 10 0v3\"/>","CloudSunRain":"<path d=\"M12 2v2\"/><path d=\"m4.93 4.93 1.41 1.41\"/><path d=\"M20 12h2\"/><path d=\"m19.07 4.93-1.41 1.41\"/><path d=\"M15.947 12.65a4 4 0 0 0-5.925-4.128\"/><path d=\"M3 20a5 5 0 1 1 8.9-4H13a3 3 0 0 1 2 5.24\"/><path d=\"M11 20v2\"/><path d=\"M7 19v2\"/>","Ban":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"m4.9 4.9 14.2 14.2\"/>","Eye":"<path d=\"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/>","StickyNote":"<path d=\"M16 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8Z\"/><path d=\"M15 3v4a2 2 0 0 0 2 2h4\"/>","Wrench":"<path d=\"M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z\"/>","FolderKanban":"<path d=\"M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z\"/><path d=\"M8 10v4\"/><path d=\"M12 10v2\"/><path d=\"M16 10v6\"/>","Star":"<path d=\"M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z\"/>","Landmark":"<line x1=\"3\" x2=\"21\" y1=\"22\" y2=\"22\"/><line x1=\"6\" x2=\"6\" y1=\"18\" y2=\"11\"/><line x1=\"10\" x2=\"10\" y1=\"18\" y2=\"11\"/><line x1=\"14\" x2=\"14\" y1=\"18\" y2=\"11\"/><line x1=\"18\" x2=\"18\" y1=\"18\" y2=\"11\"/><polygon points=\"12 2 20 7 4 7\"/>","Recycle":"<path d=\"M7 19H4.815a1.83 1.83 0 0 1-1.57-.881 1.785 1.785 0 0 1-.004-1.784L7.196 9.5\"/><path d=\"M11 19h8.203a1.83 1.83 0 0 0 1.556-.89 1.784 1.784 0 0 0 0-1.775l-1.226-2.12\"/><path d=\"m14 16-3 3 3 3\"/><path d=\"M8.293 13.596 7.196 9.5 3.1 10.598\"/><path d=\"m9.344 5.811 1.093-1.892A1.83 1.83 0 0 1 11.985 3a1.784 1.784 0 0 1 1.546.888l3.943 6.843\"/><path d=\"m13.378 9.633 4.096 1.098 1.097-4.096\"/>","Scissors":"<circle cx=\"6\" cy=\"6\" r=\"3\"/><path d=\"M8.12 8.12 12 12\"/><path d=\"M20 4 8.12 15.88\"/><circle cx=\"6\" cy=\"18\" r=\"3\"/><path d=\"M14.8 14.8 20 20\"/>","CloudRain":"<path d=\"M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242\"/><path d=\"M16 14v6\"/><path d=\"M8 14v6\"/><path d=\"M12 16v6\"/>","Receipt":"<path d=\"M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z\"/><path d=\"M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8\"/><path d=\"M12 17.5v-11\"/>","GraduationCap":"<path d=\"M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z\"/><path d=\"M22 10v6\"/><path d=\"M6 12.5V16a6 3 0 0 0 12 0v-3.5\"/>","Scale":"<path d=\"m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z\"/><path d=\"m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z\"/><path d=\"M7 21h10\"/><path d=\"M12 3v18\"/><path d=\"M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2\"/>","Moon":"<path d=\"M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z\"/>","Truck":"<path d=\"M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2\"/><path d=\"M15 18H9\"/><path d=\"M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14\"/><circle cx=\"17\" cy=\"18\" r=\"2\"/><circle cx=\"7\" cy=\"18\" r=\"2\"/>","Hand":"<path d=\"M18 11V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2\"/><path d=\"M14 10V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v2\"/><path d=\"M10 10.5V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2v8\"/><path d=\"M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15\"/>","Clock9":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><polyline points=\"12 6 12 12 7.5 12\"/>","CloudSun":"<path d=\"M12 2v2\"/><path d=\"m4.93 4.93 1.41 1.41\"/><path d=\"M20 12h2\"/><path d=\"m19.07 4.93-1.41 1.41\"/><path d=\"M15.947 12.65a4 4 0 0 0-5.925-4.128\"/><path d=\"M13 22H7a5 5 0 1 1 4.9-6H13a3 3 0 0 1 0 6Z\"/>","Paperclip":"<path d=\"m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48\"/>","MailOpen":"<path d=\"M21.2 8.4c.5.38.8.97.8 1.6v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V10a2 2 0 0 1 .8-1.6l8-6a2 2 0 0 1 2.4 0l8 6Z\"/><path d=\"m22 10-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 10\"/>","Megaphone":"<path d=\"m3 11 18-5v12L3 14v-3z\"/><path d=\"M11.6 16.8a3 3 0 1 1-5.8-1.6\"/>","ShoppingBasket":"<path d=\"m15 11-1 9\"/><path d=\"m19 11-4-7\"/><path d=\"M2 11h20\"/><path d=\"m3.5 11 1.6 7.4a2 2 0 0 0 2 1.6h9.8a2 2 0 0 0 2-1.6l1.7-7.4\"/><path d=\"M4.5 15.5h15\"/><path d=\"m5 11 4-7\"/><path d=\"m9 11 1 9\"/>","SunMoon":"<path d=\"M12 8a2.83 2.83 0 0 0 4 4 4 4 0 1 1-4-4\"/><path d=\"M12 2v2\"/><path d=\"M12 20v2\"/><path d=\"m4.9 4.9 1.4 1.4\"/><path d=\"m17.7 17.7 1.4 1.4\"/><path d=\"M2 12h2\"/><path d=\"M20 12h2\"/><path d=\"m6.3 17.7-1.4 1.4\"/><path d=\"m19.1 4.9-1.4 1.4\"/>","BadgeCheck":"<path d=\"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z\"/><path d=\"m9 12 2 2 4-4\"/>","Keyboard":"<path d=\"M10 8h.01\"/><path d=\"M12 12h.01\"/><path d=\"M14 8h.01\"/><path d=\"M16 12h.01\"/><path d=\"M18 8h.01\"/><path d=\"M6 8h.01\"/><path d=\"M7 16h10\"/><path d=\"M8 12h.01\"/><rect width=\"20\" height=\"16\" x=\"2\" y=\"4\" rx=\"2\"/>","Phone":"<path d=\"M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z\"/>","Utensils":"<path d=\"M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2\"/><path d=\"M7 2v20\"/><path d=\"M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7\"/>","BookOpen":"<path d=\"M12 7v14\"/><path d=\"M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z\"/>","CloudLightning":"<path d=\"M6 16.326A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 .5 8.973\"/><path d=\"m13 12-3 5h4l-3 5\"/>","CloudSnow":"<path d=\"M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242\"/><path d=\"M8 15h.01\"/><path d=\"M8 19h.01\"/><path d=\"M12 17h.01\"/><path d=\"M12 21h.01\"/><path d=\"M16 15h.01\"/><path d=\"M16 19h.01\"/>","Repeat":"<path d=\"m17 2 4 4-4 4\"/><path d=\"M3 11v-1a4 4 0 0 1 4-4h14\"/><path d=\"m7 22-4-4 4-4\"/><path d=\"M21 13v1a4 4 0 0 1-4 4H3\"/>","Tag":"<path d=\"M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z\"/><circle cx=\"7.5\" cy=\"7.5\" r=\".5\" fill=\"currentColor\"/>","Handshake":"<path d=\"m11 17 2 2a1 1 0 1 0 3-3\"/><path d=\"m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4\"/><path d=\"m21 3 1 11h-2\"/><path d=\"M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3\"/><path d=\"M3 4h8\"/>","TrendingUp":"<polyline points=\"22 7 13.5 15.5 8.5 10.5 2 17\"/><polyline points=\"16 7 22 7 22 13\"/>","CloudFog":"<path d=\"M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242\"/><path d=\"M16 17H7\"/><path d=\"M17 21H9\"/>","Bell":"<path d=\"M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9\"/><path d=\"M10.3 21a1.94 1.94 0 0 0 3.4 0\"/>","Sunrise":"<path d=\"M12 2v8\"/><path d=\"m4.93 10.93 1.41 1.41\"/><path d=\"M2 18h2\"/><path d=\"M20 18h2\"/><path d=\"m19.07 10.93-1.41 1.41\"/><path d=\"M22 22H2\"/><path d=\"m8 6 4-4 4 4\"/><path d=\"M16 18a4 4 0 0 0-8 0\"/>","Timer":"<line x1=\"10\" x2=\"14\" y1=\"2\" y2=\"2\"/><line x1=\"12\" x2=\"15\" y1=\"14\" y2=\"11\"/><circle cx=\"12\" cy=\"14\" r=\"8\"/>","Sunset":"<path d=\"M12 10V2\"/><path d=\"m4.93 10.93 1.41 1.41\"/><path d=\"M2 18h2\"/><path d=\"M20 18h2\"/><path d=\"m19.07 10.93-1.41 1.41\"/><path d=\"M22 22H2\"/><path d=\"m16 6-4 4-4-4\"/><path d=\"M16 18a4 4 0 0 0-8 0\"/>","Headphones":"<path d=\"M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3\"/>","Earth":"<path d=\"M21.54 15H17a2 2 0 0 0-2 2v4.54\"/><path d=\"M7 3.34V5a3 3 0 0 0 3 3a2 2 0 0 1 2 2c0 1.1.9 2 2 2a2 2 0 0 0 2-2c0-1.1.9-2 2-2h3.17\"/><path d=\"M11 21.95V18a2 2 0 0 0-2-2a2 2 0 0 1-2-2v-1a2 2 0 0 0-2-2H2.05\"/><circle cx=\"12\" cy=\"12\" r=\"10\"/>","Rocket":"<path d=\"M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z\"/><path d=\"m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z\"/><path d=\"M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0\"/><path d=\"M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5\"/>","CalendarDays":"<path d=\"M8 2v4\"/><path d=\"M16 2v4\"/><rect width=\"18\" height=\"18\" x=\"3\" y=\"4\" rx=\"2\"/><path d=\"M3 10h18\"/><path d=\"M8 14h.01\"/><path d=\"M12 14h.01\"/><path d=\"M16 14h.01\"/><path d=\"M8 18h.01\"/><path d=\"M12 18h.01\"/><path d=\"M16 18h.01\"/>","EyeOff":"<path d=\"M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49\"/><path d=\"M14.084 14.158a3 3 0 0 1-4.242-4.242\"/><path d=\"M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143\"/><path d=\"m2 2 20 20\"/>","BadgePlus":"<path d=\"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z\"/><line x1=\"12\" x2=\"12\" y1=\"8\" y2=\"16\"/><line x1=\"8\" x2=\"16\" y1=\"12\" y2=\"12\"/>","Hospital":"<path d=\"M12 6v4\"/><path d=\"M14 14h-4\"/><path d=\"M14 18h-4\"/><path d=\"M14 8h-4\"/><path d=\"M18 12h2a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2h2\"/><path d=\"M18 22V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v18\"/>","Volume2":"<path d=\"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z\"/><path d=\"M16 9a5 5 0 0 1 0 6\"/><path d=\"M19.364 18.364a9 9 0 0 0 0-12.728\"/>","Map":"<path d=\"M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z\"/><path d=\"M15 5.764v15\"/><path d=\"M9 3.236v15\"/>","Vote":"<path d=\"m9 12 2 2 4-4\"/><path d=\"M5 7c0-1.1.9-2 2-2h10a2 2 0 0 1 2 2v12H5V7Z\"/><path d=\"M22 19H2\"/>","Mic":"<path d=\"M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z\"/><path d=\"M19 10v2a7 7 0 0 1-14 0v-2\"/><line x1=\"12\" x2=\"12\" y1=\"19\" y2=\"22\"/>","Coins":"<circle cx=\"8\" cy=\"8\" r=\"6\"/><path d=\"M18.09 10.37A6 6 0 1 1 10.34 18\"/><path d=\"M7 6h1v4\"/><path d=\"m16.71 13.88.7.71-2.82 2.82\"/>","Signal":"<path d=\"M2 20h.01\"/><path d=\"M7 20v-4\"/><path d=\"M12 20v-8\"/><path d=\"M17 20V8\"/><path d=\"M22 4v16\"/>","Stethoscope":"<path d=\"M11 2v2\"/><path d=\"M5 2v2\"/><path d=\"M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1\"/><path d=\"M8 15a6 6 0 0 0 12 0v-3\"/><circle cx=\"20\" cy=\"10\" r=\"2\"/>","Diamond":"<path d=\"M2.7 10.3a2.41 2.41 0 0 0 0 3.41l7.59 7.59a2.41 2.41 0 0 0 3.41 0l7.59-7.59a2.41 2.41 0 0 0 0-3.41l-7.59-7.59a2.41 2.41 0 0 0-3.41 0Z\"/>","ScrollText":"<path d=\"M15 12h-5\"/><path d=\"M15 8h-5\"/><path d=\"M19 17V5a2 2 0 0 0-2-2H4\"/><path d=\"M8 21h12a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1H11a1 1 0 0 0-1 1v1a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v2a1 1 0 0 0 1 1h3\"/>","Newspaper":"<path d=\"M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2\"/><path d=\"M18 14h-8\"/><path d=\"M15 18h-5\"/><path d=\"M10 6h8v4h-8V6Z\"/>","Car":"<path d=\"M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2\"/><circle cx=\"7\" cy=\"17\" r=\"2\"/><path d=\"M9 17h6\"/><circle cx=\"17\" cy=\"17\" r=\"2\"/>","Eraser":"<path d=\"m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21\"/><path d=\"M22 21H7\"/><path d=\"m5 11 9 9\"/>","CaseSensitive":"<path d=\"m3 15 4-8 4 8\"/><path d=\"M4 13h6\"/><circle cx=\"18\" cy=\"12\" r=\"3\"/><path d=\"M21 9v6\"/>","Undo2":"<path d=\"M9 14 4 9l5-5\"/><path d=\"M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11\"/>","PersonStanding":"<circle cx=\"12\" cy=\"5\" r=\"1\"/><path d=\"m9 20 3-6 3 6\"/><path d=\"m6 8 6 2 6-2\"/><path d=\"M12 10v4\"/>","Info":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 16v-4\"/><path d=\"M12 8h.01\"/>","Ruler":"<path d=\"M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z\"/><path d=\"m14.5 12.5 2-2\"/><path d=\"m11.5 9.5 2-2\"/><path d=\"m8.5 6.5 2-2\"/><path d=\"m17.5 15.5 2-2\"/>","SquareParking":"<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M9 17V7h4a3 3 0 0 1 0 6H9\"/>","MicVocal":"<path d=\"m11 7.601-5.994 8.19a1 1 0 0 0 .1 1.298l.817.818a1 1 0 0 0 1.314.087L15.09 12\"/><path d=\"M16.5 21.174C15.5 20.5 14.372 20 13 20c-2.058 0-3.928 2.356-6 2-2.072-.356-2.775-3.369-1.5-4.5\"/><circle cx=\"16\" cy=\"7\" r=\"5\"/>","LockOpen":"<rect width=\"18\" height=\"11\" x=\"3\" y=\"11\" rx=\"2\" ry=\"2\"/><path d=\"M7 11V7a5 5 0 0 1 9.9-1\"/>","Building2":"<path d=\"M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z\"/><path d=\"M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2\"/><path d=\"M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2\"/><path d=\"M10 6h4\"/><path d=\"M10 10h4\"/><path d=\"M10 14h4\"/><path d=\"M10 18h4\"/>","Crown":"<path d=\"M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294z\"/><path d=\"M5 21h14\"/>","HardHat":"<path d=\"M10 10V5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v5\"/><path d=\"M14 6a6 6 0 0 1 6 6v3\"/><path d=\"M4 15v-3a6 6 0 0 1 6-6\"/><rect x=\"2\" y=\"15\" width=\"20\" height=\"4\" rx=\"1\"/>","CircleHelp":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3\"/><path d=\"M12 17h.01\"/>","Projector":"<path d=\"M5 7 3 5\"/><path d=\"M9 6V3\"/><path d=\"m13 7 2-2\"/><circle cx=\"9\" cy=\"13\" r=\"3\"/><path d=\"M11.83 12H20a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h2.17\"/><path d=\"M16 16h2\"/>","Footprints":"<path d=\"M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0Z\"/><path d=\"M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0Z\"/><path d=\"M16 17h4\"/><path d=\"M4 13h4\"/>","TrainFront":"<path d=\"M8 3.1V7a4 4 0 0 0 8 0V3.1\"/><path d=\"m9 15-1-1\"/><path d=\"m15 15 1-1\"/><path d=\"M9 19c-2.8 0-5-2.2-5-5v-4a8 8 0 0 1 16 0v4c0 2.8-2.2 5-5 5Z\"/><path d=\"m8 19-2 3\"/><path d=\"m16 19 2 3\"/>","Plane":"<path d=\"M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z\"/>","Calculator":"<rect width=\"16\" height=\"20\" x=\"4\" y=\"2\" rx=\"2\"/><line x1=\"8\" x2=\"16\" y1=\"6\" y2=\"6\"/><line x1=\"16\" x2=\"16\" y1=\"14\" y2=\"18\"/><path d=\"M16 10h.01\"/><path d=\"M12 10h.01\"/><path d=\"M8 10h.01\"/><path d=\"M12 14h.01\"/><path d=\"M8 14h.01\"/><path d=\"M12 18h.01\"/><path d=\"M8 18h.01\"/>","Trophy":"<path d=\"M6 9H4.5a2.5 2.5 0 0 1 0-5H6\"/><path d=\"M18 9h1.5a2.5 2.5 0 0 0 0-5H18\"/><path d=\"M4 22h16\"/><path d=\"M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22\"/><path d=\"M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22\"/><path d=\"M18 2H6v7a6 6 0 0 0 12 0V2Z\"/>","Music":"<path d=\"M9 18V5l12-2v13\"/><circle cx=\"6\" cy=\"18\" r=\"3\"/><circle cx=\"18\" cy=\"16\" r=\"3\"/>","Telescope":"<path d=\"m10.065 12.493-6.18 1.318a.934.934 0 0 1-1.108-.702l-.537-2.15a1.07 1.07 0 0 1 .691-1.265l13.504-4.44\"/><path d=\"m13.56 11.747 4.332-.924\"/><path d=\"m16 21-3.105-6.21\"/><path d=\"M16.485 5.94a2 2 0 0 1 1.455-2.425l1.09-.272a1 1 0 0 1 1.212.727l1.515 6.06a1 1 0 0 1-.727 1.213l-1.09.272a2 2 0 0 1-2.425-1.455z\"/><path d=\"m6.158 8.633 1.114 4.456\"/><path d=\"m8 21 3.105-6.21\"/><circle cx=\"12\" cy=\"13\" r=\"2\"/>","Book":"<path d=\"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20\"/>","Play":"<polygon points=\"6 3 20 12 6 21 6 3\"/>","Key":"<path d=\"m15.5 7.5 2.3 2.3a1 1 0 0 0 1.4 0l2.1-2.1a1 1 0 0 0 0-1.4L19 4\"/><path d=\"m21 2-9.6 9.6\"/><circle cx=\"7.5\" cy=\"15.5\" r=\"5.5\"/>","Bookmark":"<path d=\"m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z\"/>","Coffee":"<path d=\"M10 2v2\"/><path d=\"M14 2v2\"/><path d=\"M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1\"/><path d=\"M6 2v2\"/>","Siren":"<path d=\"M7 18v-6a5 5 0 1 1 10 0v6\"/><path d=\"M5 21a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-1a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2z\"/><path d=\"M21 12h1\"/><path d=\"M18.5 4.5 18 5\"/><path d=\"M2 12h1\"/><path d=\"M12 2v1\"/><path d=\"m4.929 4.929.707.707\"/><path d=\"M12 12v6\"/>","CreditCard":"<rect width=\"20\" height=\"14\" x=\"2\" y=\"5\" rx=\"2\"/><line x1=\"2\" x2=\"22\" y1=\"10\" y2=\"10\"/>","Hotel":"<path d=\"M10 22v-6.57\"/><path d=\"M12 11h.01\"/><path d=\"M12 7h.01\"/><path d=\"M14 15.43V22\"/><path d=\"M15 16a5 5 0 0 0-6 0\"/><path d=\"M16 11h.01\"/><path d=\"M16 7h.01\"/><path d=\"M8 11h.01\"/><path d=\"M8 7h.01\"/><rect x=\"4\" y=\"2\" width=\"16\" height=\"20\" rx=\"2\"/>","Smile":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M8 14s1.5 2 4 2 4-2 4-2\"/><line x1=\"9\" x2=\"9.01\" y1=\"9\" y2=\"9\"/><line x1=\"15\" x2=\"15.01\" y1=\"9\" y2=\"9\"/>","Bug":"<path d=\"m8 2 1.88 1.88\"/><path d=\"M14.12 3.88 16 2\"/><path d=\"M9 7.13v-1a3.003 3.003 0 1 1 6 0v1\"/><path d=\"M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3c0 3.3-2.7 6-6 6\"/><path d=\"M12 20v-9\"/><path d=\"M6.53 9C4.6 8.8 3 7.1 3 5\"/><path d=\"M6 13H2\"/><path d=\"M3 21c0-2.1 1.7-3.9 3.8-4\"/><path d=\"M20.97 5c0 2.1-1.6 3.8-3.5 4\"/><path d=\"M22 13h-4\"/><path d=\"M17.2 17c2.1.1 3.8 1.9 3.8 4\"/>","ArrowUp":"<path d=\"m5 12 7-7 7 7\"/><path d=\"M12 19V5\"/>","Armchair":"<path d=\"M19 9V6a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v3\"/><path d=\"M3 16a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v1.5a.5.5 0 0 1-.5.5h-9a.5.5 0 0 1-.5-.5V11a2 2 0 0 0-4 0z\"/><path d=\"M5 18v2\"/><path d=\"M19 18v2\"/>","Building":"<rect width=\"16\" height=\"20\" x=\"4\" y=\"2\" rx=\"2\" ry=\"2\"/><path d=\"M9 22v-4h6v4\"/><path d=\"M8 6h.01\"/><path d=\"M16 6h.01\"/><path d=\"M12 6h.01\"/><path d=\"M12 10h.01\"/><path d=\"M12 14h.01\"/><path d=\"M16 10h.01\"/><path d=\"M16 14h.01\"/><path d=\"M8 10h.01\"/><path d=\"M8 14h.01\"/>","Gamepad2":"<line x1=\"6\" x2=\"10\" y1=\"11\" y2=\"11\"/><line x1=\"8\" x2=\"8\" y1=\"9\" y2=\"13\"/><line x1=\"15\" x2=\"15.01\" y1=\"12\" y2=\"12\"/><line x1=\"18\" x2=\"18.01\" y1=\"10\" y2=\"10\"/><path d=\"M17.32 5H6.68a4 4 0 0 0-3.978 3.59c-.006.052-.01.101-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258-.007-.05-.011-.1-.017-.151A4 4 0 0 0 17.32 5z\"/>","Piano":"<path d=\"M18.5 8c-1.4 0-2.6-.8-3.2-2A6.87 6.87 0 0 0 2 9v11a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-8.5C22 9.6 20.4 8 18.5 8\"/><path d=\"M2 14h20\"/><path d=\"M6 14v4\"/><path d=\"M10 14v4\"/><path d=\"M14 14v4\"/><path d=\"M18 14v4\"/>","MessageCircle":"<path d=\"M7.9 20A9 9 0 1 0 4 16.1L2 22Z\"/>","Laptop":"<path d=\"M20 16V7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9m16 0H4m16 0 1.28 2.55a1 1 0 0 1-.9 1.45H3.62a1 1 0 0 1-.9-1.45L4 16\"/>","PhoneOff":"<path d=\"M10.68 13.31a16 16 0 0 0 3.41 2.6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7 2 2 0 0 1 1.72 2v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.42 19.42 0 0 1-3.33-2.67m-2.67-3.34a19.79 19.79 0 0 1-3.07-8.63A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91\"/><line x1=\"22\" x2=\"2\" y1=\"2\" y2=\"22\"/>","Accessibility":"<circle cx=\"16\" cy=\"4\" r=\"1\"/><path d=\"m18 19 1-7-6 1\"/><path d=\"m5 8 3-3 5.5 3-2.36 3.5\"/><path d=\"M4.24 14.5a5 5 0 0 0 6.88 6\"/><path d=\"M13.76 17.5a5 5 0 0 0-6.88-6\"/>","Magnet":"<path d=\"m6 15-4-4 6.75-6.77a7.79 7.79 0 0 1 11 11L13 22l-4-4 6.39-6.36a2.14 2.14 0 0 0-3-3L6 15\"/><path d=\"m5 8 4 4\"/><path d=\"m12 15 4 4\"/>","Hash":"<line x1=\"4\" x2=\"20\" y1=\"9\" y2=\"9\"/><line x1=\"4\" x2=\"20\" y1=\"15\" y2=\"15\"/><line x1=\"10\" x2=\"8\" y1=\"3\" y2=\"21\"/><line x1=\"16\" x2=\"14\" y1=\"3\" y2=\"21\"/>","Rainbow":"<path d=\"M22 17a10 10 0 0 0-20 0\"/><path d=\"M6 17a6 6 0 0 1 12 0\"/><path d=\"M10 17a2 2 0 0 1 4 0\"/>","Videotape":"<rect width=\"20\" height=\"16\" x=\"2\" y=\"4\" rx=\"2\"/><path d=\"M2 8h20\"/><circle cx=\"8\" cy=\"14\" r=\"2\"/><path d=\"M8 12h8\"/><circle cx=\"16\" cy=\"14\" r=\"2\"/>","Asterisk":"<path d=\"M12 6v12\"/><path d=\"M17.196 9 6.804 15\"/><path d=\"m6.804 9 10.392 6\"/>","Radio":"<path d=\"M4.9 19.1C1 15.2 1 8.8 4.9 4.9\"/><path d=\"M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5\"/><circle cx=\"12\" cy=\"12\" r=\"2\"/><path d=\"M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5\"/><path d=\"M19.1 4.9C23 8.8 23 15.1 19.1 19\"/>","ShoppingCart":"<circle cx=\"8\" cy=\"21\" r=\"1\"/><circle cx=\"19\" cy=\"21\" r=\"1\"/><path d=\"M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12\"/>","Clock":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><polyline points=\"12 6 12 12 16 14\"/>","ArrowRight":"<path d=\"M5 12h14\"/><path d=\"m12 5 7 7-7 7\"/>","DoorOpen":"<path d=\"M13 4h3a2 2 0 0 1 2 2v14\"/><path d=\"M2 20h3\"/><path d=\"M13 20h9\"/><path d=\"M10 12v.01\"/><path d=\"M13 4.562v16.157a1 1 0 0 1-1.242.97L5 20V5.562a2 2 0 0 1 1.515-1.94l4-1A2 2 0 0 1 13 4.561Z\"/>","BatteryFull":"<rect width=\"16\" height=\"10\" x=\"2\" y=\"7\" rx=\"2\" ry=\"2\"/><line x1=\"22\" x2=\"22\" y1=\"11\" y2=\"13\"/><line x1=\"6\" x2=\"6\" y1=\"11\" y2=\"13\"/><line x1=\"10\" x2=\"10\" y1=\"11\" y2=\"13\"/><line x1=\"14\" x2=\"14\" y1=\"11\" y2=\"13\"/>","Apple":"<path d=\"M12 20.94c1.5 0 2.75 1.06 4 1.06 3 0 6-8 6-12.22A4.91 4.91 0 0 0 17 5c-2.22 0-4 1.44-5 2-1-.56-2.78-2-5-2a4.9 4.9 0 0 0-5 4.78C2 14 5 22 8 22c1.25 0 2.5-1.06 4-1.06Z\"/><path d=\"M10 2c1 .5 2 2 2 5\"/>","Dices":"<rect width=\"12\" height=\"12\" x=\"2\" y=\"10\" rx=\"2\" ry=\"2\"/><path d=\"m17.92 14 3.5-3.5a2.24 2.24 0 0 0 0-3l-5-4.92a2.24 2.24 0 0 0-3 0L10 6\"/><path d=\"M6 18h.01\"/><path d=\"M10 14h.01\"/><path d=\"M15 6h.01\"/><path d=\"M18 9h.01\"/>","Minus":"<path d=\"M5 12h14\"/>","BrickWall":"<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M12 9v6\"/><path d=\"M16 15v6\"/><path d=\"M16 3v6\"/><path d=\"M3 15h18\"/><path d=\"M3 9h18\"/><path d=\"M8 15v6\"/><path d=\"M8 3v6\"/>","Wind":"<path d=\"M12.8 19.6A2 2 0 1 0 14 16H2\"/><path d=\"M17.5 8a2.5 2.5 0 1 1 2 4H2\"/><path d=\"M9.8 4.4A2 2 0 1 1 11 8H2\"/>","Box":"<path d=\"M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z\"/><path d=\"m3.3 7 8.7 5 8.7-5\"/><path d=\"M12 22V12\"/>","Gem":"<path d=\"M6 3h12l4 6-10 13L2 9Z\"/><path d=\"M11 3 8 9l4 13 4-13-3-6\"/><path d=\"M2 9h20\"/>","PartyPopper":"<path d=\"M5.8 11.3 2 22l10.7-3.79\"/><path d=\"M4 3h.01\"/><path d=\"M22 8h.01\"/><path d=\"M15 2h.01\"/><path d=\"M22 20h.01\"/><path d=\"m22 2-2.24.75a2.9 2.9 0 0 0-1.96 3.12c.1.86-.57 1.63-1.45 1.63h-.38c-.86 0-1.6.6-1.76 1.44L14 10\"/><path d=\"m22 13-.82-.33c-.86-.34-1.82.2-1.98 1.11c-.11.7-.72 1.22-1.43 1.22H17\"/><path d=\"m11 2 .33.82c.34.86-.2 1.82-1.11 1.98C9.52 4.9 9 5.52 9 6.23V7\"/><path d=\"M11 13c1.93 1.93 2.83 4.17 2 5-.83.83-3.07-.07-5-2-1.93-1.93-2.83-4.17-2-5 .83-.83 3.07.07 5 2Z\"/>","CircleDot":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><circle cx=\"12\" cy=\"12\" r=\"1\"/>","Spline":"<circle cx=\"19\" cy=\"5\" r=\"2\"/><circle cx=\"5\" cy=\"19\" r=\"2\"/><path d=\"M5 17A12 12 0 0 1 17 5\"/>","Speech":"<path d=\"M8.8 20v-4.1l1.9.2a2.3 2.3 0 0 0 2.164-2.1V8.3A5.37 5.37 0 0 0 2 8.25c0 2.8.656 3.054 1 4.55a5.77 5.77 0 0 1 .029 2.758L2 20\"/><path d=\"M19.8 17.8a7.5 7.5 0 0 0 .003-10.603\"/><path d=\"M17 15a3.5 3.5 0 0 0-.025-4.975\"/>","Snowflake":"<line x1=\"2\" x2=\"22\" y1=\"12\" y2=\"12\"/><line x1=\"12\" x2=\"12\" y1=\"2\" y2=\"22\"/><path d=\"m20 16-4-4 4-4\"/><path d=\"m4 8 4 4-4 4\"/><path d=\"m16 4-4 4-4-4\"/><path d=\"m8 20 4-4 4 4\"/>","Clock2":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><polyline points=\"12 6 12 12 16 10\"/>","Clock1":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><polyline points=\"12 6 12 12 14.5 8\"/>","Briefcase":"<path d=\"M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16\"/><rect width=\"20\" height=\"14\" x=\"2\" y=\"6\" rx=\"2\"/>","Construction":"<rect x=\"2\" y=\"6\" width=\"20\" height=\"8\" rx=\"1\"/><path d=\"M17 14v7\"/><path d=\"M7 14v7\"/><path d=\"M17 3v3\"/><path d=\"M7 3v3\"/><path d=\"M10 14 2.3 6.3\"/><path d=\"m14 6 7.7 7.7\"/><path d=\"m8 6 8 8\"/>","Joystick":"<path d=\"M21 17a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-2Z\"/><path d=\"M6 15v-2\"/><path d=\"M12 15V9\"/><circle cx=\"12\" cy=\"6\" r=\"3\"/>","Hammer":"<path d=\"m15 12-8.373 8.373a1 1 0 1 1-3-3L12 9\"/><path d=\"m18 15 4-4\"/><path d=\"m21.5 11.5-1.914-1.914A2 2 0 0 1 19 8.172V7l-2.26-2.26a6 6 0 0 0-4.202-1.756L9 2.96l.92.82A6.18 6.18 0 0 1 12 8.4V10l2 2h1.172a2 2 0 0 1 1.414.586L18.5 14.5\"/>","Guitar":"<path d=\"m11.9 12.1 4.514-4.514\"/><path d=\"M20.1 2.3a1 1 0 0 0-1.4 0l-1.114 1.114A2 2 0 0 0 17 4.828v1.344a2 2 0 0 1-.586 1.414A2 2 0 0 1 17.828 7h1.344a2 2 0 0 0 1.414-.586L21.7 5.3a1 1 0 0 0 0-1.4z\"/><path d=\"m6 16 2 2\"/><path d=\"M8.2 9.9C8.7 8.8 9.8 8 11 8c2.8 0 5 2.2 5 5 0 1.2-.8 2.3-1.9 2.8l-.9.4A2 2 0 0 0 12 18a4 4 0 0 1-4 4c-3.3 0-6-2.7-6-6a4 4 0 0 1 4-4 2 2 0 0 0 1.8-1.2z\"/><circle cx=\"11.5\" cy=\"12.5\" r=\".5\" fill=\"currentColor\"/>","Microscope":"<path d=\"M6 18h8\"/><path d=\"M3 22h18\"/><path d=\"M14 22a7 7 0 1 0 0-14h-1\"/><path d=\"M9 14h2\"/><path d=\"M9 12a2 2 0 0 1-2-2V6h6v4a2 2 0 0 1-2 2Z\"/><path d=\"M12 6V3a1 1 0 0 0-1-1H9a1 1 0 0 0-1 1v3\"/>","Clock3":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><polyline points=\"12 6 12 12 16.5 12\"/>","Tent":"<path d=\"M3.5 21 14 3\"/><path d=\"M20.5 21 10 3\"/><path d=\"M15.5 21 12 15l-3.5 6\"/><path d=\"M2 21h20\"/>","Notebook":"<path d=\"M2 6h4\"/><path d=\"M2 10h4\"/><path d=\"M2 14h4\"/><path d=\"M2 18h4\"/><rect width=\"16\" height=\"20\" x=\"4\" y=\"2\" rx=\"2\"/><path d=\"M16 2v20\"/>","MoveHorizontal":"<path d=\"m18 8 4 4-4 4\"/><path d=\"M2 12h20\"/><path d=\"m6 8-4 4 4 4\"/>","Egg":"<path d=\"M12 22c6.23-.05 7.87-5.57 7.5-10-.36-4.34-3.95-9.96-7.5-10-3.55.04-7.14 5.66-7.5 10-.37 4.43 1.27 9.95 7.5 10z\"/>","Clock8":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><polyline points=\"12 6 12 12 8 14\"/>","TestTube":"<path d=\"M14.5 2v17.5c0 1.4-1.1 2.5-2.5 2.5c-1.4 0-2.5-1.1-2.5-2.5V2\"/><path d=\"M8.5 2h7\"/><path d=\"M14.5 16h-5\"/>","Route":"<circle cx=\"6\" cy=\"19\" r=\"3\"/><path d=\"M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15\"/><circle cx=\"18\" cy=\"5\" r=\"3\"/>","Thermometer":"<path d=\"M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z\"/>","Droplet":"<path d=\"M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z\"/>","Highlighter":"<path d=\"m9 11-6 6v3h9l3-3\"/><path d=\"m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4\"/>","SunMedium":"<circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 3v1\"/><path d=\"M12 20v1\"/><path d=\"M3 12h1\"/><path d=\"M20 12h1\"/><path d=\"m18.364 5.636-.707.707\"/><path d=\"m6.343 17.657-.707.707\"/><path d=\"m5.636 5.636.707.707\"/><path d=\"m17.657 17.657.707.707\"/>","ArrowLeft":"<path d=\"m12 19-7-7 7-7\"/><path d=\"M19 12H5\"/>","Heart":"<path d=\"M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z\"/>","Paintbrush":"<path d=\"m14.622 17.897-10.68-2.913\"/><path d=\"M18.376 2.622a1 1 0 1 1 3.002 3.002L17.36 9.643a.5.5 0 0 0 0 .707l.944.944a2.41 2.41 0 0 1 0 3.408l-.944.944a.5.5 0 0 1-.707 0L8.354 7.348a.5.5 0 0 1 0-.707l.944-.944a2.41 2.41 0 0 1 3.408 0l.944.944a.5.5 0 0 0 .707 0z\"/><path d=\"M9 8c-1.804 2.71-3.97 3.46-6.583 3.948a.507.507 0 0 0-.302.819l7.32 8.883a1 1 0 0 0 1.185.204C12.735 20.405 16 16.792 16 15\"/>","Baby":"<path d=\"M9 12h.01\"/><path d=\"M15 12h.01\"/><path d=\"M10 16c.5.3 1.2.5 2 .5s1.5-.2 2-.5\"/><path d=\"M19 6.3a9 9 0 0 1 1.8 3.9 2 2 0 0 1 0 3.6 9 9 0 0 1-17.6 0 2 2 0 0 1 0-3.6A9 9 0 0 1 12 3c2 0 3.5 1.1 3.5 2.5s-.9 2.5-2 2.5c-.8 0-1.5-.4-1.5-1\"/>","Waves":"<path d=\"M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1\"/><path d=\"M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1\"/><path d=\"M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1\"/>","Music4":"<path d=\"M9 18V5l12-2v13\"/><path d=\"m9 9 12-2\"/><circle cx=\"6\" cy=\"18\" r=\"3\"/><circle cx=\"18\" cy=\"16\" r=\"3\"/>","Rewind":"<polygon points=\"11 19 2 12 11 5 11 19\"/><polygon points=\"22 19 13 12 22 5 22 19\"/>","Shirt":"<path d=\"M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z\"/>","VolumeX":"<path d=\"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z\"/><line x1=\"22\" x2=\"16\" y1=\"9\" y2=\"15\"/><line x1=\"16\" x2=\"22\" y1=\"9\" y2=\"15\"/>","Bike":"<circle cx=\"18.5\" cy=\"17.5\" r=\"3.5\"/><circle cx=\"5.5\" cy=\"17.5\" r=\"3.5\"/><circle cx=\"15\" cy=\"5\" r=\"1\"/><path d=\"M12 17.5V14l-3-3 4-3 2 3h2\"/>","Toilet":"<path d=\"M7 12h13a1 1 0 0 1 1 1 5 5 0 0 1-5 5h-.598a.5.5 0 0 0-.424.765l1.544 2.47a.5.5 0 0 1-.424.765H5.402a.5.5 0 0 1-.424-.765L7 18\"/><path d=\"M8 18a5 5 0 0 1-5-5V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v8\"/>","School":"<path d=\"M14 22v-4a2 2 0 1 0-4 0v4\"/><path d=\"m18 10 3.447 1.724a1 1 0 0 1 .553.894V20a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-7.382a1 1 0 0 1 .553-.894L6 10\"/><path d=\"M18 5v17\"/><path d=\"m4 6 7.106-3.553a2 2 0 0 1 1.788 0L20 6\"/><path d=\"M6 5v17\"/><circle cx=\"12\" cy=\"9\" r=\"2\"/>","Leaf":"<path d=\"M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z\"/><path d=\"M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12\"/>","FlagTriangleRight":"<path d=\"M7 22V2l10 5-10 5\"/>","Shield":"<path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\"/>","Glasses":"<circle cx=\"6\" cy=\"15\" r=\"4\"/><circle cx=\"18\" cy=\"15\" r=\"4\"/><path d=\"M14 15a2 2 0 0 0-2-2 2 2 0 0 0-2 2\"/><path d=\"M2.5 13 5 7c.7-1.3 1.4-2 3-2\"/><path d=\"M21.5 13 19 7c-.7-1.3-1.5-2-3-2\"/>","Clock4":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><polyline points=\"12 6 12 12 16 14\"/>","Clock7":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><polyline points=\"12 6 12 12 9.5 16\"/>","FastForward":"<polygon points=\"13 19 22 12 13 5 13 19\"/><polygon points=\"2 19 11 12 2 5 2 19\"/>","Flame":"<path d=\"M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z\"/>","LandPlot":"<path d=\"m12 8 6-3-6-3v10\"/><path d=\"m8 11.99-5.5 3.14a1 1 0 0 0 0 1.74l8.5 4.86a2 2 0 0 0 2 0l8.5-4.86a1 1 0 0 0 0-1.74L16 12\"/><path d=\"m6.49 12.85 11.02 6.3\"/><path d=\"M17.51 12.85 6.5 19.15\"/>","Church":"<path d=\"M10 9h4\"/><path d=\"M12 7v5\"/><path d=\"M14 22v-4a2 2 0 0 0-4 0v4\"/><path d=\"M18 22V5.618a1 1 0 0 0-.553-.894l-4.553-2.277a2 2 0 0 0-1.788 0L6.553 4.724A1 1 0 0 0 6 5.618V22\"/><path d=\"m18 7 3.447 1.724a1 1 0 0 1 .553.894V20a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9.618a1 1 0 0 1 .553-.894L6 7\"/>","TreeDeciduous":"<path d=\"M8 19a4 4 0 0 1-2.24-7.32A3.5 3.5 0 0 1 9 6.03V6a3 3 0 1 1 6 0v.04a3.5 3.5 0 0 1 3.24 5.65A4 4 0 0 1 16 19Z\"/><path d=\"M12 19v3\"/>","Orbit":"<circle cx=\"12\" cy=\"12\" r=\"3\"/><circle cx=\"19\" cy=\"5\" r=\"2\"/><circle cx=\"5\" cy=\"19\" r=\"2\"/><path d=\"M10.4 21.9a10 10 0 0 0 9.941-15.416\"/><path d=\"M13.5 2.1a10 10 0 0 0-9.841 15.416\"/>","Flashlight":"<path d=\"M18 6c0 2-2 2-2 4v10a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V10c0-2-2-2-2-4V2h12z\"/><line x1=\"6\" x2=\"18\" y1=\"6\" y2=\"6\"/><line x1=\"12\" x2=\"12\" y1=\"12\" y2=\"12\"/>","LifeBuoy":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"m4.93 4.93 4.24 4.24\"/><path d=\"m14.83 9.17 4.24-4.24\"/><path d=\"m14.83 14.83 4.24 4.24\"/><path d=\"m9.17 14.83-4.24 4.24\"/><circle cx=\"12\" cy=\"12\" r=\"4\"/>","RefreshCcw":"<path d=\"M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8\"/><path d=\"M3 3v5h5\"/><path d=\"M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16\"/><path d=\"M16 16h5v5\"/>","CaseUpper":"<path d=\"m3 15 4-8 4 8\"/><path d=\"M4 13h6\"/><path d=\"M15 11h4.5a2 2 0 0 1 0 4H15V7h4a2 2 0 0 1 0 4\"/>","TrafficCone":"<path d=\"M9.3 6.2a4.55 4.55 0 0 0 5.4 0\"/><path d=\"M7.9 10.7c.9.8 2.4 1.3 4.1 1.3s3.2-.5 4.1-1.3\"/><path d=\"M13.9 3.5a1.93 1.93 0 0 0-3.8-.1l-3 10c-.1.2-.1.4-.1.6 0 1.7 2.2 3 5 3s5-1.3 5-3c0-.2 0-.4-.1-.5Z\"/><path d=\"m7.5 12.2-4.7 2.7c-.5.3-.8.7-.8 1.1s.3.8.8 1.1l7.6 4.5c.9.5 2.1.5 3 0l7.6-4.5c.7-.3 1-.7 1-1.1s-.3-.8-.8-1.1l-4.7-2.8\"/>","Mailbox":"<path d=\"M22 17a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9.5C2 7 4 5 6.5 5H18c2.2 0 4 1.8 4 4v8Z\"/><polyline points=\"15,9 18,9 18,11\"/><path d=\"M6.5 5C9 5 11 7 11 9.5V17a2 2 0 0 1-2 2\"/><line x1=\"6\" x2=\"7\" y1=\"10\" y2=\"10\"/>","SunDim":"<circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 4h.01\"/><path d=\"M20 12h.01\"/><path d=\"M12 20h.01\"/><path d=\"M4 12h.01\"/><path d=\"M17.657 6.343h.01\"/><path d=\"M17.657 17.657h.01\"/><path d=\"M6.343 17.657h.01\"/><path d=\"M6.343 6.343h.01\"/>","Tornado":"<path d=\"M21 4H3\"/><path d=\"M18 8H6\"/><path d=\"M19 12H9\"/><path d=\"M16 16h-6\"/><path d=\"M11 20H9\"/>","SwitchCamera":"<path d=\"M11 19H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h5\"/><path d=\"M13 5h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-5\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/><path d=\"m18 22-3-3 3-3\"/><path d=\"m6 2 3 3-3 3\"/>","Sofa":"<path d=\"M20 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v3\"/><path d=\"M2 16a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v1.5a.5.5 0 0 1-.5.5h-11a.5.5 0 0 1-.5-.5V11a2 2 0 0 0-4 0z\"/><path d=\"M4 18v2\"/><path d=\"M20 18v2\"/><path d=\"M12 4v9\"/>","MoveVertical":"<path d=\"M12 2v20\"/><path d=\"m8 18 4 4 4-4\"/><path d=\"m8 6 4-4 4 4\"/>","Shrink":"<path d=\"m15 15 6 6m-6-6v4.8m0-4.8h4.8\"/><path d=\"M9 19.8V15m0 0H4.2M9 15l-6 6\"/><path d=\"M15 4.2V9m0 0h4.8M15 9l6-6\"/><path d=\"M9 4.2V9m0 0H4.2M9 9 3 3\"/>","Mouse":"<rect x=\"5\" y=\"2\" width=\"14\" height=\"20\" rx=\"7\"/><path d=\"M12 6v4\"/>","Satellite":"<path d=\"M13 7 9 3 5 7l4 4\"/><path d=\"m17 11 4 4-4 4-4-4\"/><path d=\"m8 12 4 4 6-6-4-4Z\"/><path d=\"m16 8 3-3\"/><path d=\"M9 21a6 6 0 0 0-6-6\"/>","Volleyball":"<path d=\"M11.1 7.1a16.55 16.55 0 0 1 10.9 4\"/><path d=\"M12 12a12.6 12.6 0 0 1-8.7 5\"/><path d=\"M16.8 13.6a16.55 16.55 0 0 1-9 7.5\"/><path d=\"M20.7 17a12.8 12.8 0 0 0-8.7-5 13.3 13.3 0 0 1 0-10\"/><path d=\"M6.3 3.8a16.55 16.55 0 0 0 1.9 11.5\"/><circle cx=\"12\" cy=\"12\" r=\"10\"/>","Factory":"<path d=\"M2 20a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8l-7 5V8l-7 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z\"/><path d=\"M17 18h1\"/><path d=\"M12 18h1\"/><path d=\"M7 18h1\"/>","Castle":"<path d=\"M22 20v-9H2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2Z\"/><path d=\"M18 11V4H6v7\"/><path d=\"M15 22v-4a3 3 0 0 0-3-3a3 3 0 0 0-3 3v4\"/><path d=\"M22 11V9\"/><path d=\"M2 11V9\"/><path d=\"M6 4V2\"/><path d=\"M18 4V2\"/><path d=\"M10 4V2\"/><path d=\"M14 4V2\"/>","Mountain":"<path d=\"m8 3 4 8 5-5 5 15H2L8 3z\"/>","Wine":"<path d=\"M8 22h8\"/><path d=\"M7 10h10\"/><path d=\"M12 15v7\"/><path d=\"M12 15a5 5 0 0 0 5-5c0-2-.5-4-2-8H9c-1.5 4-2 6-2 8a5 5 0 0 0 5 5Z\"/>","HandHeart":"<path d=\"M11 14h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 16\"/><path d=\"m7 20 1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a2 2 0 0 0-2.75-2.91l-4.2 3.9\"/><path d=\"m2 15 6 6\"/><path d=\"M19.5 8.5c.7-.7 1.5-1.6 1.5-2.7A2.73 2.73 0 0 0 16 4a2.78 2.78 0 0 0-5 1.8c0 1.2.8 2 1.5 2.8L16 12Z\"/>","Vibrate":"<path d=\"m2 8 2 2-2 2 2 2-2 2\"/><path d=\"m22 8-2 2 2 2-2 2 2 2\"/><rect width=\"8\" height=\"14\" x=\"8\" y=\"5\" rx=\"1\"/>","MoveDownRight":"<path d=\"M19 13V19H13\"/><path d=\"M5 5L19 19\"/>","Bomb":"<circle cx=\"11\" cy=\"13\" r=\"9\"/><path d=\"M14.35 4.65 16.3 2.7a2.41 2.41 0 0 1 3.4 0l1.6 1.6a2.4 2.4 0 0 1 0 3.4l-1.95 1.95\"/><path d=\"m22 2-1.5 1.5\"/>","Pause":"<rect x=\"14\" y=\"4\" width=\"4\" height=\"16\" rx=\"1\"/><rect x=\"6\" y=\"4\" width=\"4\" height=\"16\" rx=\"1\"/>","CircleAlert":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><line x1=\"12\" x2=\"12\" y1=\"8\" y2=\"12\"/><line x1=\"12\" x2=\"12.01\" y1=\"16\" y2=\"16\"/>","Square":"<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/>","Brain":"<path d=\"M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z\"/><path d=\"M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z\"/><path d=\"M15 13a4.5 4.5 0 0 1-3-4 4.5 4.5 0 0 1-3 4\"/><path d=\"M17.599 6.5a3 3 0 0 0 .399-1.375\"/><path d=\"M6.003 5.125A3 3 0 0 0 6.401 6.5\"/><path d=\"M3.477 10.896a4 4 0 0 1 .585-.396\"/><path d=\"M19.938 10.5a4 4 0 0 1 .585.396\"/><path d=\"M6 18a4 4 0 0 1-1.967-.516\"/><path d=\"M19.967 17.484A4 4 0 0 1 18 18\"/>","Waypoints":"<circle cx=\"12\" cy=\"4.5\" r=\"2.5\"/><path d=\"m10.2 6.3-3.9 3.9\"/><circle cx=\"4.5\" cy=\"12\" r=\"2.5\"/><path d=\"M7 12h10\"/><circle cx=\"19.5\" cy=\"12\" r=\"2.5\"/><path d=\"m13.8 17.7 3.9-3.9\"/><circle cx=\"12\" cy=\"19.5\" r=\"2.5\"/>","TowerControl":"<path d=\"M18.2 12.27 20 6H4l1.8 6.27a1 1 0 0 0 .95.73h10.5a1 1 0 0 0 .96-.73Z\"/><path d=\"M8 13v9\"/><path d=\"M16 22v-9\"/><path d=\"m9 6 1 7\"/><path d=\"m15 6-1 7\"/><path d=\"M12 6V2\"/><path d=\"M13 2h-2\"/>","Cake":"<path d=\"M20 21v-8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8\"/><path d=\"M4 16s.5-1 2-1 2.5 2 4 2 2.5-2 4-2 2.5 2 4 2 2-1 2-1\"/><path d=\"M2 21h20\"/><path d=\"M7 8v3\"/><path d=\"M12 8v3\"/><path d=\"M17 8v3\"/><path d=\"M7 4h.01\"/><path d=\"M12 4h.01\"/><path d=\"M17 4h.01\"/>","HeartPulse":"<path d=\"M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z\"/><path d=\"M3.22 12H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27\"/>","Pill":"<path d=\"m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z\"/><path d=\"m8.5 8.5 7 7\"/>","Store":"<path d=\"m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7\"/><path d=\"M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8\"/><path d=\"M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4\"/><path d=\"M2 7h20\"/><path d=\"M22 7v3a2 2 0 0 1-2 2a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12a2 2 0 0 1-2-2V7\"/>","Croissant":"<path d=\"m4.6 13.11 5.79-3.21c1.89-1.05 4.79 1.78 3.71 3.71l-3.22 5.81C8.8 23.16.79 15.23 4.6 13.11Z\"/><path d=\"m10.5 9.5-1-2.29C9.2 6.48 8.8 6 8 6H4.5C2.79 6 2 6.5 2 8.5a7.71 7.71 0 0 0 2 4.83\"/><path d=\"M8 6c0-1.55.24-4-2-4-2 0-2.5 2.17-2.5 4\"/><path d=\"m14.5 13.5 2.29 1c.73.3 1.21.7 1.21 1.5v3.5c0 1.71-.5 2.5-2.5 2.5a7.71 7.71 0 0 1-4.83-2\"/><path d=\"M18 16c1.55 0 4-.24 4 2 0 2-2.17 2.5-4 2.5\"/>","Fuel":"<line x1=\"3\" x2=\"15\" y1=\"22\" y2=\"22\"/><line x1=\"4\" x2=\"14\" y1=\"9\" y2=\"9\"/><path d=\"M14 22V4a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v18\"/><path d=\"M14 13h2a2 2 0 0 1 2 2v2a2 2 0 0 0 2 2a2 2 0 0 0 2-2V9.83a2 2 0 0 0-.59-1.42L18 5\"/>","Banknote":"<rect width=\"20\" height=\"12\" x=\"2\" y=\"6\" rx=\"2\"/><circle cx=\"12\" cy=\"12\" r=\"2\"/><path d=\"M6 12h.01M18 12h.01\"/>","GlassWater":"<path d=\"M5.116 4.104A1 1 0 0 1 6.11 3h11.78a1 1 0 0 1 .994 1.105L17.19 20.21A2 2 0 0 1 15.2 22H8.8a2 2 0 0 1-2-1.79z\"/><path d=\"M6 12a5 5 0 0 1 6 0 5 5 0 0 0 6 0\"/>","TramFront":"<rect width=\"16\" height=\"16\" x=\"4\" y=\"3\" rx=\"2\"/><path d=\"M4 11h16\"/><path d=\"M12 3v8\"/><path d=\"m8 19-2 3\"/><path d=\"m18 22-2-3\"/><path d=\"M8 15h.01\"/><path d=\"M16 15h.01\"/>","Beer":"<path d=\"M17 11h1a3 3 0 0 1 0 6h-1\"/><path d=\"M9 12v6\"/><path d=\"M13 12v6\"/><path d=\"M14 7.5c-1 0-1.44.5-3 .5s-2-.5-3-.5-1.72.5-2.5.5a2.5 2.5 0 0 1 0-5c.78 0 1.57.5 2.5.5S9.44 2 11 2s2 1.5 3 1.5 1.72-.5 2.5-.5a2.5 2.5 0 0 1 0 5c-.78 0-1.5-.5-2.5-.5Z\"/><path d=\"M5 8v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V8\"/>","ShoppingBag":"<path d=\"M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z\"/><path d=\"M3 6h18\"/><path d=\"M16 10a4 4 0 0 1-8 0\"/>","Link2":"<path d=\"M9 17H7A5 5 0 0 1 7 7h2\"/><path d=\"M15 7h2a5 5 0 1 1 0 10h-2\"/><line x1=\"8\" x2=\"16\" y1=\"12\" y2=\"12\"/>","Atom":"<circle cx=\"12\" cy=\"12\" r=\"1\"/><path d=\"M20.2 20.2c2.04-2.03.02-7.36-4.5-11.9-4.54-4.52-9.87-6.54-11.9-4.5-2.04 2.03-.02 7.36 4.5 11.9 4.54 4.52 9.87 6.54 11.9 4.5Z\"/><path d=\"M15.7 15.7c4.52-4.54 6.54-9.87 4.5-11.9-2.03-2.04-7.36-.02-11.9 4.5-4.52 4.54-6.54 9.87-4.5 11.9 2.03 2.04 7.36.02 11.9-4.5Z\"/>","Gift":"<rect x=\"3\" y=\"8\" width=\"18\" height=\"4\" rx=\"1\"/><path d=\"M12 8v13\"/><path d=\"M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7\"/><path d=\"M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5\"/>","CirclePlay":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><polygon points=\"10 8 16 12 10 16 10 8\"/>","Pointer":"<path d=\"M22 14a8 8 0 0 1-8 8\"/><path d=\"M18 11v-1a2 2 0 0 0-2-2a2 2 0 0 0-2 2\"/><path d=\"M14 10V9a2 2 0 0 0-2-2a2 2 0 0 0-2 2v1\"/><path d=\"M10 9.5V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v10\"/><path d=\"M18 11a2 2 0 1 1 4 0v3a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15\"/>","Bed":"<path d=\"M2 4v16\"/><path d=\"M2 8h18a2 2 0 0 1 2 2v10\"/><path d=\"M2 17h20\"/><path d=\"M6 8v9\"/>","BusFront":"<path d=\"M4 6 2 7\"/><path d=\"M10 6h4\"/><path d=\"m22 7-2-1\"/><rect width=\"16\" height=\"16\" x=\"4\" y=\"3\" rx=\"2\"/><path d=\"M4 11h16\"/><path d=\"M8 15h.01\"/><path d=\"M16 15h.01\"/><path d=\"M6 19v2\"/><path d=\"M18 21v-2\"/>","Music2":"<circle cx=\"8\" cy=\"18\" r=\"4\"/><path d=\"M12 18V2l7 4\"/>","MountainSnow":"<path d=\"m8 3 4 8 5-5 5 15H2L8 3z\"/><path d=\"M4.14 15.08c2.62-1.57 5.24-1.43 7.86.42 2.74 1.94 5.49 2 8.23.19\"/>","Cat":"<path d=\"M12 5c.67 0 1.35.09 2 .26 1.78-2 5.03-2.84 6.42-2.26 1.4.58-.42 7-.42 7 .57 1.07 1 2.24 1 3.44C21 17.9 16.97 21 12 21s-9-3-9-7.56c0-1.25.5-2.4 1-3.44 0 0-1.89-6.42-.5-7 1.39-.58 4.72.23 6.5 2.23A9.04 9.04 0 0 1 12 5Z\"/><path d=\"M8 14v.5\"/><path d=\"M16 14v.5\"/><path d=\"M11.25 16.25h1.5L12 17l-.75-.75Z\"/>","MoveUpRight":"<path d=\"M13 5H19V11\"/><path d=\"M19 5L5 19\"/>","ChevronDown":"<path d=\"m6 9 6 6 6-6\"/>","ChevronUp":"<path d=\"m18 15-6-6-6 6\"/>","Dog":"<path d=\"M11.25 16.25h1.5L12 17z\"/><path d=\"M16 14v.5\"/><path d=\"M4.42 11.247A13.152 13.152 0 0 0 4 14.556C4 18.728 7.582 21 12 21s8-2.272 8-6.444a11.702 11.702 0 0 0-.493-3.309\"/><path d=\"M8 14v.5\"/><path d=\"M8.5 8.5c-.384 1.05-1.083 2.028-2.344 2.5-1.931.722-3.576-.297-3.656-1-.113-.994 1.177-6.53 4-7 1.923-.321 3.651.845 3.651 2.235A7.497 7.497 0 0 1 14 5.277c0-1.39 1.844-2.598 3.767-2.277 2.823.47 4.113 6.006 4 7-.08.703-1.725 1.722-3.656 1-1.261-.472-1.855-1.45-2.239-2.5\"/>","X":"<path d=\"M18 6 6 18\"/><path d=\"m6 6 12 12\"/>","Disc":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><circle cx=\"12\" cy=\"12\" r=\"2\"/>","MailPlus":"<path d=\"M22 13V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h8\"/><path d=\"m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7\"/><path d=\"M19 16v6\"/><path d=\"M16 19h6\"/>","BellOff":"<path d=\"M8.7 3A6 6 0 0 1 18 8a21.3 21.3 0 0 0 .6 5\"/><path d=\"M17 17H3s3-2 3-9a4.67 4.67 0 0 1 .3-1.7\"/><path d=\"M10.3 21a1.94 1.94 0 0 0 3.4 0\"/><path d=\"m2 2 20 20\"/>","Ambulance":"<path d=\"M10 10H6\"/><path d=\"M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2\"/><path d=\"M19 18h2a1 1 0 0 0 1-1v-3.28a1 1 0 0 0-.684-.948l-1.923-.641a1 1 0 0 1-.578-.502l-1.539-3.076A1 1 0 0 0 16.382 8H14\"/><path d=\"M8 8v4\"/><path d=\"M9 18h6\"/><circle cx=\"17\" cy=\"18\" r=\"2\"/><circle cx=\"7\" cy=\"18\" r=\"2\"/>","Ghost":"<path d=\"M9 10h.01\"/><path d=\"M15 10h.01\"/><path d=\"M12 2a8 8 0 0 0-8 8v12l3-3 2.5 2.5L12 19l2.5 2.5L17 19l3 3V10a8 8 0 0 0-8-8z\"/>","TrainTrack":"<path d=\"M2 17 17 2\"/><path d=\"m2 14 8 8\"/><path d=\"m5 11 8 8\"/><path d=\"m8 8 8 8\"/><path d=\"m11 5 8 8\"/><path d=\"m14 2 8 8\"/><path d=\"M7 22 22 7\"/>","Skull":"<path d=\"m12.5 17-.5-1-.5 1h1z\"/><path d=\"M15 22a1 1 0 0 0 1-1v-1a2 2 0 0 0 1.56-3.25 8 8 0 1 0-11.12 0A2 2 0 0 0 8 20v1a1 1 0 0 0 1 1z\"/><circle cx=\"15\" cy=\"12\" r=\"1\"/><circle cx=\"9\" cy=\"12\" r=\"1\"/>","Scroll":"<path d=\"M19 17V5a2 2 0 0 0-2-2H4\"/><path d=\"M8 21h12a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1H11a1 1 0 0 0-1 1v1a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v2a1 1 0 0 0 1 1h3\"/>","Backpack":"<path d=\"M4 10a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z\"/><path d=\"M8 10h8\"/><path d=\"M8 18h8\"/><path d=\"M8 22v-6a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v6\"/><path d=\"M9 6V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2\"/>","Droplets":"<path d=\"M7 16.3c2.2 0 4-1.83 4-4.05 0-1.16-.57-2.26-1.71-3.19S7.29 6.75 7 5.3c-.29 1.45-1.14 2.84-2.29 3.76S3 11.1 3 12.25c0 2.22 1.8 4.05 4 4.05z\"/><path d=\"M12.56 6.6A10.97 10.97 0 0 0 14 3.02c.5 2.5 2 4.9 4 6.5s3 3.5 3 5.5a6.98 6.98 0 0 1-11.91 4.97\"/>","Dumbbell":"<path d=\"M14.4 14.4 9.6 9.6\"/><path d=\"M18.657 21.485a2 2 0 1 1-2.829-2.828l-1.767 1.768a2 2 0 1 1-2.829-2.829l6.364-6.364a2 2 0 1 1 2.829 2.829l-1.768 1.767a2 2 0 1 1 2.828 2.829z\"/><path d=\"m21.5 21.5-1.4-1.4\"/><path d=\"M3.9 3.9 2.5 2.5\"/><path d=\"M6.404 12.768a2 2 0 1 1-2.829-2.829l1.768-1.767a2 2 0 1 1-2.828-2.829l2.828-2.828a2 2 0 1 1 2.829 2.828l1.767-1.768a2 2 0 1 1 2.829 2.829z\"/>","Circle":"<circle cx=\"12\" cy=\"12\" r=\"10\"/>","Umbrella":"<path d=\"M22 12a10.06 10.06 1 0 0-20 0Z\"/><path d=\"M12 12v8a2 2 0 0 0 4 0\"/><path d=\"M12 2v1\"/>","Disc3":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M6 12c0-1.7.7-3.2 1.8-4.2\"/><circle cx=\"12\" cy=\"12\" r=\"2\"/><path d=\"M18 12c0 1.7-.7 3.2-1.8 4.2\"/>","SkipBack":"<polygon points=\"19 20 9 12 19 4 19 20\"/><line x1=\"5\" x2=\"5\" y1=\"19\" y2=\"5\"/>","SkipForward":"<polygon points=\"5 4 15 12 5 20 5 4\"/><line x1=\"19\" x2=\"19\" y1=\"5\" y2=\"19\"/>","BicepsFlexed":"<path d=\"M12.409 13.017A5 5 0 0 1 22 15c0 3.866-4 7-9 7-4.077 0-8.153-.82-10.371-2.462-.426-.316-.631-.832-.62-1.362C2.118 12.723 2.627 2 10 2a3 3 0 0 1 3 3 2 2 0 0 1-2 2c-1.105 0-1.64-.444-2-1\"/><path d=\"M15 14a5 5 0 0 0-7.584 2\"/><path d=\"M9.964 6.825C8.019 7.977 9.5 13 8 15\"/>","BadgeAlert":"<path d=\"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z\"/><line x1=\"12\" x2=\"12\" y1=\"8\" y2=\"12\"/><line x1=\"12\" x2=\"12.01\" y1=\"16\" y2=\"16\"/>","WandSparkles":"<path d=\"m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72\"/><path d=\"m14 7 3 3\"/><path d=\"M5 6v4\"/><path d=\"M19 14v4\"/><path d=\"M10 2v2\"/><path d=\"M7 8H3\"/><path d=\"M21 16h-4\"/><path d=\"M11 3H9\"/>","IdCard":"<path d=\"M16 10h2\"/><path d=\"M16 14h2\"/><path d=\"M6.17 15a3 3 0 0 1 5.66 0\"/><circle cx=\"9\" cy=\"11\" r=\"2\"/><rect x=\"2\" y=\"5\" width=\"20\" height=\"14\" rx=\"2\"/>","AppWindow":"<rect x=\"2\" y=\"4\" width=\"20\" height=\"16\" rx=\"2\"/><path d=\"M10 4v4\"/><path d=\"M2 8h20\"/><path d=\"M6 4v4\"/>","FireExtinguisher":"<path d=\"M15 6.5V3a1 1 0 0 0-1-1h-2a1 1 0 0 0-1 1v3.5\"/><path d=\"M9 18h8\"/><path d=\"M18 3h-3\"/><path d=\"M11 3a6 6 0 0 0-6 6v11\"/><path d=\"M5 13h4\"/><path d=\"M17 10a4 4 0 0 0-8 0v10a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2Z\"/>","Dna":"<path d=\"m10 16 1.5 1.5\"/><path d=\"m14 8-1.5-1.5\"/><path d=\"M15 2c-1.798 1.998-2.518 3.995-2.807 5.993\"/><path d=\"m16.5 10.5 1 1\"/><path d=\"m17 6-2.891-2.891\"/><path d=\"M2 15c6.667-6 13.333 0 20-6\"/><path d=\"m20 9 .891.891\"/><path d=\"M3.109 14.109 4 15\"/><path d=\"m6.5 12.5 1 1\"/><path d=\"m7 18 2.891 2.891\"/><path d=\"M9 22c1.798-1.998 2.518-3.995 2.807-5.993\"/>","FlaskConical":"<path d=\"M10 2v7.527a2 2 0 0 1-.211.896L4.72 20.55a1 1 0 0 0 .9 1.45h12.76a1 1 0 0 0 .9-1.45l-5.069-10.127A2 2 0 0 1 14 9.527V2\"/><path d=\"M8.5 2h7\"/><path d=\"M7 16h10\"/>","PillBottle":"<path d=\"M18 11h-4a1 1 0 0 0-1 1v5a1 1 0 0 0 1 1h4\"/><path d=\"M6 7v13a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7\"/><rect width=\"16\" height=\"5\" x=\"4\" y=\"2\" rx=\"1\"/>","Rows3":"<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M21 9H3\"/><path d=\"M21 15H3\"/>","KeyRound":"<path d=\"M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z\"/><circle cx=\"16.5\" cy=\"7.5\" r=\".5\" fill=\"currentColor\"/>","ConciergeBell":"<path d=\"M3 20a1 1 0 0 1-1-1v-1a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v1a1 1 0 0 1-1 1Z\"/><path d=\"M20 16a8 8 0 1 0-16 0\"/><path d=\"M12 4v4\"/><path d=\"M10 4h4\"/>","Medal":"<path d=\"M7.21 15 2.66 7.14a2 2 0 0 1 .13-2.2L4.4 2.8A2 2 0 0 1 6 2h12a2 2 0 0 1 1.6.8l1.6 2.14a2 2 0 0 1 .14 2.2L16.79 15\"/><path d=\"M11 12 5.12 2.2\"/><path d=\"m13 12 5.88-9.8\"/><path d=\"M8 7h8\"/><circle cx=\"12\" cy=\"17\" r=\"5\"/><path d=\"M12 18v-2h-.5\"/>","Ticket":"<path d=\"M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z\"/><path d=\"M13 5v2\"/><path d=\"M13 17v2\"/><path d=\"M13 11v2\"/>","DollarSign":"<line x1=\"12\" x2=\"12\" y1=\"2\" y2=\"22\"/><path d=\"M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6\"/>","Volume1":"<path d=\"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z\"/><path d=\"M16 9a5 5 0 0 1 0 6\"/>","Volume":"<path d=\"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z\"/>","TreePalm":"<path d=\"M13 8c0-2.76-2.46-5-5.5-5S2 5.24 2 8h2l1-1 1 1h4\"/><path d=\"M13 7.14A5.82 5.82 0 0 1 16.5 6c3.04 0 5.5 2.24 5.5 5h-3l-1-1-1 1h-3\"/><path d=\"M5.89 9.71c-2.15 2.15-2.3 5.47-.35 7.43l4.24-4.25.7-.7.71-.71 2.12-2.12c-1.95-1.96-5.27-1.8-7.42.35\"/><path d=\"M11 15.5c.5 2.5-.17 4.5-1 6.5h4c2-5.5-.5-12-1-14\"/>","TreePine":"<path d=\"m17 14 3 3.3a1 1 0 0 1-.7 1.7H4.7a1 1 0 0 1-.7-1.7L7 14h-.3a1 1 0 0 1-.7-1.7L9 9h-.2A1 1 0 0 1 8 7.3L12 3l4 4.3a1 1 0 0 1-.8 1.7H15l3 3.3a1 1 0 0 1-.7 1.7H17Z\"/><path d=\"M12 22v-3\"/>","Flower":"<circle cx=\"12\" cy=\"12\" r=\"3\"/><path d=\"M12 16.5A4.5 4.5 0 1 1 7.5 12 4.5 4.5 0 1 1 12 7.5a4.5 4.5 0 1 1 4.5 4.5 4.5 4.5 0 1 1-4.5 4.5\"/><path d=\"M12 7.5V9\"/><path d=\"M7.5 12H9\"/><path d=\"M16.5 12H15\"/><path d=\"M12 16.5V15\"/><path d=\"m8 8 1.88 1.88\"/><path d=\"M14.12 9.88 16 8\"/><path d=\"m8 16 1.88-1.88\"/><path d=\"M14.12 14.12 16 16\"/>","Flower2":"<path d=\"M12 5a3 3 0 1 1 3 3m-3-3a3 3 0 1 0-3 3m3-3v1M9 8a3 3 0 1 0 3 3M9 8h1m5 0a3 3 0 1 1-3 3m3-3h-1m-2 3v-1\"/><circle cx=\"12\" cy=\"8\" r=\"2\"/><path d=\"M12 10v12\"/><path d=\"M12 22c4.2 0 7-1.667 7-5-4.2 0-7 1.667-7 5Z\"/><path d=\"M12 22c-4.2 0-7-1.667-7-5 4.2 0 7 1.667 7 5Z\"/>","Clover":"<path d=\"M16.17 7.83 2 22\"/><path d=\"M4.02 12a2.827 2.827 0 1 1 3.81-4.17A2.827 2.827 0 1 1 12 4.02a2.827 2.827 0 1 1 4.17 3.81A2.827 2.827 0 1 1 19.98 12a2.827 2.827 0 1 1-3.81 4.17A2.827 2.827 0 1 1 12 19.98a2.827 2.827 0 1 1-4.17-3.81A1 1 0 1 1 4 12\"/><path d=\"m7.83 7.83 8.34 8.34\"/>","Triangle":"<path d=\"M13.73 4a2 2 0 0 0-3.46 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z\"/>","SquareCheck":"<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"m9 12 2 2 4-4\"/>","Check":"<path d=\"M20 6 9 17l-5-5\"/>","PenTool":"<path d=\"M15.707 21.293a1 1 0 0 1-1.414 0l-1.586-1.586a1 1 0 0 1 0-1.414l5.586-5.586a1 1 0 0 1 1.414 0l1.586 1.586a1 1 0 0 1 0 1.414z\"/><path d=\"m18 13-1.375-6.874a1 1 0 0 0-.746-.776L3.235 2.028a1 1 0 0 0-1.207 1.207L5.35 15.879a1 1 0 0 0 .776.746L13 18\"/><path d=\"m2.3 2.3 7.286 7.286\"/><circle cx=\"11\" cy=\"11\" r=\"2\"/>","Signpost":"<path d=\"M12 13v8\"/><path d=\"M12 3v3\"/><path d=\"M18 6a2 2 0 0 1 1.387.56l2.307 2.22a1 1 0 0 1 0 1.44l-2.307 2.22A2 2 0 0 1 18 13H6a2 2 0 0 1-1.387-.56l-2.306-2.22a1 1 0 0 1 0-1.44l2.306-2.22A2 2 0 0 1 6 6z\"/>","TrendingDown":"<polyline points=\"22 17 13.5 8.5 8.5 13.5 2 7\"/><polyline points=\"16 17 22 17 22 11\"/>","Pickaxe":"<path d=\"M14.531 12.469 6.619 20.38a1 1 0 1 1-3-3l7.912-7.912\"/><path d=\"M15.686 4.314A12.5 12.5 0 0 0 5.461 2.958 1 1 0 0 0 5.58 4.71a22 22 0 0 1 6.318 3.393\"/><path d=\"M17.7 3.7a1 1 0 0 0-1.4 0l-4.6 4.6a1 1 0 0 0 0 1.4l2.6 2.6a1 1 0 0 0 1.4 0l4.6-4.6a1 1 0 0 0 0-1.4z\"/><path d=\"M19.686 8.314a12.501 12.501 0 0 1 1.356 10.225 1 1 0 0 1-1.751-.119 22 22 0 0 0-3.393-6.319\"/>","Axe":"<path d=\"m14 12-8.5 8.5a2.12 2.12 0 1 1-3-3L11 9\"/><path d=\"M15 13 9 7l4-4 6 6h3a8 8 0 0 1-7 7z\"/>","Nut":"<path d=\"M12 4V2\"/><path d=\"M5 10v4a7.004 7.004 0 0 0 5.277 6.787c.412.104.802.292 1.102.592L12 22l.621-.621c.3-.3.69-.488 1.102-.592A7.003 7.003 0 0 0 19 14v-4\"/><path d=\"M12 4C8 4 4.5 6 4 8c-.243.97-.919 1.952-2 3 1.31-.082 1.972-.29 3-1 .54.92.982 1.356 2 2 1.452-.647 1.954-1.098 2.5-2 .595.995 1.151 1.427 2.5 2 1.31-.621 1.862-1.058 2.5-2 .629.977 1.162 1.423 2.5 2 1.209-.548 1.68-.967 2-2 1.032.916 1.683 1.157 3 1-1.297-1.036-1.758-2.03-2-3-.5-2-4-4-8-4Z\"/>","FlaskRound":"<path d=\"M10 2v7.31\"/><path d=\"M14 9.3V1.99\"/><path d=\"M8.5 2h7\"/><path d=\"M14 9.3a6.5 6.5 0 1 1-4 0\"/><path d=\"M5.52 16h12.96\"/>","Bath":"<path d=\"M10 4 8 6\"/><path d=\"M17 19v2\"/><path d=\"M2 12h20\"/><path d=\"M7 19v2\"/><path d=\"M9 5 7.621 3.621A2.121 2.121 0 0 0 4 5v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5\"/>","ShowerHead":"<path d=\"m4 4 2.5 2.5\"/><path d=\"M13.5 6.5a4.95 4.95 0 0 0-7 7\"/><path d=\"M15 5 5 15\"/><path d=\"M14 17v.01\"/><path d=\"M10 16v.01\"/><path d=\"M13 13v.01\"/><path d=\"M16 10v.01\"/><path d=\"M11 20v.01\"/><path d=\"M17 14v.01\"/><path d=\"M20 11v.01\"/>","ToyBrick":"<rect width=\"18\" height=\"12\" x=\"3\" y=\"8\" rx=\"1\"/><path d=\"M10 8V5c0-.6-.4-1-1-1H6a1 1 0 0 0-1 1v3\"/><path d=\"M19 8V5c0-.6-.4-1-1-1h-3a1 1 0 0 0-1 1v3\"/>","Ribbon":"<path d=\"M12 11.22C11 9.997 10 9 10 8a2 2 0 0 1 4 0c0 1-.998 2.002-2.01 3.22\"/><path d=\"m12 18 2.57-3.5\"/><path d=\"M6.243 9.016a7 7 0 0 1 11.507-.009\"/><path d=\"M9.35 14.53 12 11.22\"/><path d=\"M9.35 14.53C7.728 12.246 6 10.221 6 7a6 5 0 0 1 12 0c-.005 3.22-1.778 5.235-3.43 7.5l3.557 4.527a1 1 0 0 1-.203 1.43l-1.894 1.36a1 1 0 0 1-1.384-.215L12 18l-2.679 3.593a1 1 0 0 1-1.39.213l-1.865-1.353a1 1 0 0 1-.203-1.422z\"/>","Anchor":"<path d=\"M12 22V8\"/><path d=\"M5 12H2a10 10 0 0 0 20 0h-3\"/><circle cx=\"12\" cy=\"5\" r=\"3\"/>","Ship":"<path d=\"M12 10.189V14\"/><path d=\"M12 2v3\"/><path d=\"M19 13V7a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v6\"/><path d=\"M19.38 20A11.6 11.6 0 0 0 21 14l-8.188-3.639a2 2 0 0 0-1.624 0L3 14a11.6 11.6 0 0 0 2.81 7.76\"/><path d=\"M2 21c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1s1.2 1 2.5 1c2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1\"/>","Sailboat":"<path d=\"M22 18H2a4 4 0 0 0 4 4h12a4 4 0 0 0 4-4Z\"/><path d=\"M21 14 10 2 3 14h18Z\"/><path d=\"M10 2v16\"/>","CarTaxiFront":"<path d=\"M10 2h4\"/><path d=\"m21 8-2 2-1.5-3.7A2 2 0 0 0 15.646 5H8.4a2 2 0 0 0-1.903 1.257L5 10 3 8\"/><path d=\"M7 14h.01\"/><path d=\"M17 14h.01\"/><rect width=\"18\" height=\"8\" x=\"3\" y=\"10\" rx=\"2\"/><path d=\"M5 18v2\"/><path d=\"M19 18v2\"/>","Tractor":"<path d=\"m10 11 11 .9a1 1 0 0 1 .8 1.1l-.665 4.158a1 1 0 0 1-.988.842H20\"/><path d=\"M16 18h-5\"/><path d=\"M18 5a1 1 0 0 0-1 1v5.573\"/><path d=\"M3 4h8.129a1 1 0 0 1 .99.863L13 11.246\"/><path d=\"M4 11V4\"/><path d=\"M7 15h.01\"/><path d=\"M8 10.1V4\"/><circle cx=\"18\" cy=\"18\" r=\"2\"/><circle cx=\"7\" cy=\"15\" r=\"5\"/>","PlaneLanding":"<path d=\"M2 22h20\"/><path d=\"M3.77 10.77 2 9l2-4.5 1.1.55c.55.28.9.84.9 1.45s.35 1.17.9 1.45L8 8.5l3-6 1.05.53a2 2 0 0 1 1.09 1.52l.72 5.4a2 2 0 0 0 1.09 1.52l4.4 2.2c.42.22.78.55 1.01.96l.6 1.03c.49.88-.06 1.98-1.06 2.1l-1.18.15c-.47.06-.95-.02-1.37-.24L4.29 11.15a2 2 0 0 1-.52-.38Z\"/>","PlaneTakeoff":"<path d=\"M2 22h20\"/><path d=\"M6.36 17.4 4 17l-2-4 1.1-.55a2 2 0 0 1 1.8 0l.17.1a2 2 0 0 0 1.8 0L8 12 5 6l.9-.45a2 2 0 0 1 2.09.2l4.02 3a2 2 0 0 0 2.1.2l4.19-2.06a2.41 2.41 0 0 1 1.73-.17L21 7a1.4 1.4 0 0 1 .87 1.99l-.38.76c-.23.46-.6.84-1.07 1.08L7.58 17.2a2 2 0 0 1-1.22.18Z\"/>","Lamp":"<path d=\"M8 2h8l4 10H4L8 2Z\"/><path d=\"M12 12v6\"/><path d=\"M8 22v-2c0-1.1.9-2 2-2h4a2 2 0 0 1 2 2v2H8Z\"/>","Currency":"<circle cx=\"12\" cy=\"12\" r=\"8\"/><line x1=\"3\" x2=\"6\" y1=\"3\" y2=\"6\"/><line x1=\"21\" x2=\"18\" y1=\"3\" y2=\"6\"/><line x1=\"3\" x2=\"6\" y1=\"21\" y2=\"18\"/><line x1=\"21\" x2=\"18\" y1=\"21\" y2=\"18\"/>","OctagonX":"<path d=\"m15 9-6 6\"/><path d=\"M2.586 16.726A2 2 0 0 1 2 15.312V8.688a2 2 0 0 1 .586-1.414l4.688-4.688A2 2 0 0 1 8.688 2h6.624a2 2 0 0 1 1.414.586l4.688 4.688A2 2 0 0 1 22 8.688v6.624a2 2 0 0 1-.586 1.414l-4.688 4.688a2 2 0 0 1-1.414.586H8.688a2 2 0 0 1-1.414-.586z\"/><path d=\"m9 9 6 6\"/>","ArrowUpFromLine":"<path d=\"m18 9-6-6-6 6\"/><path d=\"M12 3v14\"/><path d=\"M5 21h14\"/>","ArrowLeftRight":"<path d=\"M8 3 4 7l4 4\"/><path d=\"M4 7h16\"/><path d=\"m16 21 4-4-4-4\"/><path d=\"M20 17H4\"/>","Sparkle":"<path d=\"M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z\"/>","Turtle":"<path d=\"m12 10 2 4v3a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1v-3a8 8 0 1 0-16 0v3a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1v-3l2-4h4Z\"/><path d=\"M4.82 7.9 8 10\"/><path d=\"M15.18 7.9 12 10\"/><path d=\"M16.93 10H20a2 2 0 0 1 0 4H2\"/>","Drum":"<path d=\"m2 2 8 8\"/><path d=\"m22 2-8 8\"/><ellipse cx=\"12\" cy=\"9\" rx=\"10\" ry=\"5\"/><path d=\"M7 13.4v7.9\"/><path d=\"M12 14v8\"/><path d=\"M17 13.4v7.9\"/><path d=\"M2 9v8a10 5 0 0 0 20 0V9\"/>","FerrisWheel":"<circle cx=\"12\" cy=\"12\" r=\"2\"/><path d=\"M12 2v4\"/><path d=\"m6.8 15-3.5 2\"/><path d=\"m20.7 7-3.5 2\"/><path d=\"M6.8 9 3.3 7\"/><path d=\"m20.7 17-3.5-2\"/><path d=\"m9 22 3-8 3 8\"/><path d=\"M8 22h8\"/><path d=\"M18 18.7a9 9 0 1 0-12 0\"/>","RollerCoaster":"<path d=\"M6 19V5\"/><path d=\"M10 19V6.8\"/><path d=\"M14 19v-7.8\"/><path d=\"M18 5v4\"/><path d=\"M18 19v-6\"/><path d=\"M22 19V9\"/><path d=\"M2 19V9a4 4 0 0 1 4-4c2 0 4 1.33 6 4s4 4 6 4a4 4 0 1 0-3-6.65\"/>","Sprout":"<path d=\"M7 20h10\"/><path d=\"M10 20c5.5-2.5.8-6.4 3-10\"/><path d=\"M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z\"/><path d=\"M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z\"/>","Bird":"<path d=\"M16 7h.01\"/><path d=\"M3.4 18H12a8 8 0 0 0 8-8V7a4 4 0 0 0-7.28-2.3L2 20\"/><path d=\"m20 7 2 .5-2 .5\"/><path d=\"M10 18v3\"/><path d=\"M14 17.75V21\"/><path d=\"M7 18a6 6 0 0 0 3.84-10.61\"/>","Fish":"<path d=\"M6.5 12c.94-3.46 4.94-6 8.5-6 3.56 0 6.06 2.54 7 6-.94 3.47-3.44 6-7 6s-7.56-2.53-8.5-6Z\"/><path d=\"M18 12v.5\"/><path d=\"M16 17.93a9.77 9.77 0 0 1 0-11.86\"/><path d=\"M7 10.67C7 8 5.58 5.97 2.73 5.5c-1 1.5-1 5 .23 6.5-1.24 1.5-1.24 5-.23 6.5C5.58 18.03 7 16 7 13.33\"/><path d=\"M10.46 7.26C10.2 5.88 9.17 4.24 8 3h5.8a2 2 0 0 1 1.98 1.67l.23 1.4\"/><path d=\"m16.01 17.93-.23 1.4A2 2 0 0 1 13.8 21H9.5a5.96 5.96 0 0 0 1.49-3.98\"/>","PawPrint":"<circle cx=\"11\" cy=\"4\" r=\"2\"/><circle cx=\"18\" cy=\"8\" r=\"2\"/><circle cx=\"20\" cy=\"16\" r=\"2\"/><path d=\"M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.045Q6.52 17.48 4.46 16.84A3.5 3.5 0 0 1 5.5 10Z\"/>","Crosshair":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><line x1=\"22\" x2=\"18\" y1=\"12\" y2=\"12\"/><line x1=\"6\" x2=\"2\" y1=\"12\" y2=\"12\"/><line x1=\"12\" x2=\"12\" y1=\"6\" y2=\"2\"/><line x1=\"12\" x2=\"12\" y1=\"22\" y2=\"18\"/>"}, M = {"⚠":"TriangleAlert","✅":"CircleCheckBig","🎬":"Clapperboard","🌐":"Globe","⚙":"Settings","🔗":"Link","📱":"Smartphone","📋":"ClipboardList","☁":"Cloud","📷":"Camera","⬇":"ArrowDown","📥":"Download","📲":"SmartphoneNfc","💬":"MessageSquare","👥":"Users","⏳":"Hourglass","📦":"Package","➕":"Plus","📤":"Upload","🎞":"Film","💾":"Save","📚":"LibraryBig","📂":"FolderOpen","📌":"Pin","📍":"MapPin","🎨":"Palette","🧩":"Puzzle","✏":"Pencil","🏠":"House","📅":"Calendar","❌":"CircleX","🎯":"Target","⚡":"Zap","🖼":"Image","💡":"Lightbulb","🎥":"Video","💶":"Euro","📐":"DraftingCompass","🎭":"Drama","✉":"Mail","👤":"User","🔄":"RefreshCw","🎚":"SlidersVertical","✨":"Sparkles","💽":"HardDrive","🔎":"Search","🤖":"Bot","📺":"Tv","🔒":"Lock","✍":"Signature","📁":"Folder","📝":"NotebookPen","📡":"SatelliteDish","⏰":"AlarmClock","🖨":"Printer","🏁":"Flag","🧳":"Luggage","📊":"ChartColumn","📄":"FileText","📑":"Files","☀":"Sun","🔀":"Shuffle","🚐":"Bus","🖥":"Monitor","🗑":"Trash2","🗃":"Archive","📇":"Contact","🔌":"Plug","🧭":"Compass","🎛":"SlidersHorizontal","🔐":"LockKeyhole","🌦":"CloudSunRain","⛔":"Ban","👁":"Eye","🗒":"StickyNote","🧰":"Wrench","🗂":"FolderKanban","⭐":"Star","🏛":"Landmark","♻":"Recycle","✂":"Scissors","🌧":"CloudRain","🧾":"Receipt","🎓":"GraduationCap","⚖":"Scale","🌙":"Moon","🚚":"Truck","🙋":"Hand","🕘":"Clock9","🌤":"CloudSun","📎":"Paperclip","📨":"MailOpen","📣":"Megaphone","🧺":"ShoppingBasket","📸":"Camera","🌓":"SunMoon","🆓":"BadgeCheck","⌨":"Keyboard","📞":"Phone","🍽":"Utensils","📖":"BookOpen","🔍":"Search","⛈":"CloudLightning","🌨":"CloudSnow","🔁":"Repeat","🏷":"Tag","🤝":"Handshake","📈":"TrendingUp","🗄":"Archive","🌫":"CloudFog","🔔":"Bell","🌅":"Sunrise","🔧":"Wrench","⏱":"Timer","🌇":"Sunset","🎧":"Headphones","🌍":"Earth","🚀":"Rocket","📆":"CalendarDays","🙈":"EyeOff","🆕":"BadgePlus","🏥":"Hospital","🔊":"Volume2","🗺":"Map","🗳":"Vote","📢":"Megaphone","🎤":"Mic","💰":"Coins","📶":"Signal","🩺":"Stethoscope","🔷":"Diamond","📜":"ScrollText","📰":"Newspaper","🚗":"Car","🧹":"Eraser","🔤":"CaseSensitive","↩":"Undo2","🧍":"PersonStanding","ℹ":"Info","📏":"Ruler","🅿":"SquareParking","🎙":"MicVocal","🔓":"LockOpen","🏢":"Building2","👑":"Crown","🦺":"HardHat","❔":"CircleHelp","📽":"Projector","🚶":"Footprints","🚆":"TrainFront","✈":"Plane","🚫":"Ban","🧮":"Calculator","🏆":"Trophy","🎵":"Music","🔭":"Telescope","📕":"Book","▶":"Play","🔑":"Key","🔖":"Bookmark","☕":"Coffee","🚨":"Siren","💳":"CreditCard","🏨":"Hotel","🙂":"Smile","🐞":"Bug","👋":"Hand","⬆":"ArrowUp","🪑":"Armchair","🌆":"Building","🎮":"Gamepad2","🎹":"Piano","💭":"MessageCircle","💻":"Laptop","📴":"PhoneOff","♿":"Accessibility","🧲":"Magnet","🔢":"Hash","🌈":"Rainbow","📼":"Videotape","✳":"Asterisk","📻":"Radio","🛒":"ShoppingCart","🕰":"Clock","➡":"ArrowRight","❓":"CircleHelp","🚪":"DoorOpen","🔋":"BatteryFull","🍎":"Apple","🎲":"Dices","➖":"Minus","🧱":"BrickWall","💨":"Wind","🧊":"Box","💎":"Gem","🎉":"PartyPopper","🧑":"User","⏺":"CircleDot","🧵":"Spline","🗣":"Speech","❄":"Snowflake","🕑":"Clock2","🕐":"Clock1","💼":"Briefcase","🏗":"Construction","🕹":"Joystick","🛠":"Hammer","😀":"Smile","🎸":"Guitar","🔬":"Microscope","🕒":"Clock3","🎪":"Tent","📓":"Notebook","↔":"MoveHorizontal","🥚":"Egg","🕗":"Clock8","🧪":"TestTube","👉":"ArrowRight","🧽":"Eraser","🍏":"Apple","🥾":"Footprints","🛣":"Route","✋":"Hand","🌡":"Thermometer","💧":"Droplet","📧":"Mail","➰":"Spline","🖍":"Highlighter","🔆":"SunMedium","⬅":"ArrowLeft","❤":"Heart","🤸":"PersonStanding","💄":"Paintbrush","⛅":"CloudSun","🧒":"Baby","🌊":"Waves","🎼":"Music4","⏪":"Rewind","👗":"Shirt","🔇":"VolumeX","🚲":"Bike","📹":"Video","🚻":"Toilet","🏫":"School","🌿":"Leaf","🚩":"FlagTriangleRight","🛡":"Shield","🕶":"Glasses","🕓":"Clock4","🕖":"Clock7","🎆":"Sparkles","⏩":"FastForward","🖌":"Paintbrush","👔":"Shirt","🤔":"CircleHelp","🔥":"Flame","🚓":"Siren","🏟":"LandPlot","⛪":"Church","🌳":"TreeDeciduous","🌌":"Orbit","🔦":"Flashlight","🥶":"Snowflake","🆘":"LifeBuoy","📃":"FileText","🔃":"RefreshCcw","🔠":"CaseUpper","🚦":"TrafficCone","🛸":"Orbit","📬":"Mailbox","🔰":"Shield","⏲":"Timer","🔅":"SunDim","🌀":"Tornado","🤳":"SwitchCamera","🛋":"Sofa","↕":"MoveVertical","🗜":"Shrink","🖱":"Mouse","🌑":"Moon","🛰":"Satellite","🏓":"Volleyball","🏭":"Factory","🏰":"Castle","⛰":"Mountain","🍷":"Wine","👏":"HandHeart","📳":"Vibrate","🪂":"Wind","🌪":"Tornado","↘":"MoveDownRight","💥":"Bomb","⏸":"Pause","❗":"CircleAlert","⏹":"Square","🧠":"Brain","⚽":"Volleyball","🏀":"Volleyball","🌉":"Waypoints","🥵":"Thermometer","🏃":"Footprints","🗼":"TowerControl","🎂":"Cake","⚕":"HeartPulse","💊":"Pill","🚒":"Truck","🏪":"Store","🥖":"Croissant","⛽":"Fuel","🏧":"Banknote","🚰":"GlassWater","🚊":"TramFront","🍺":"Beer","🛍":"ShoppingBag","⛓":"Link2","⚛":"Atom","🗿":"Landmark","🚙":"Car","🔮":"Gem","🎁":"Gift","⏯":"CirclePlay","👆":"Pointer","🛏":"Bed","🚌":"BusFront","🎻":"Music2","🏔":"MountainSnow","🦁":"Cat","📭":"Mailbox","👀":"Eye","👣":"Footprints","↗":"MoveUpRight","🔽":"ChevronDown","🔼":"ChevronUp","🐕":"Dog","📒":"Notebook","✖":"X","📀":"Disc","📩":"MailPlus","🔕":"BellOff","📗":"Book","📘":"Book","🚑":"Ambulance","🤫":"VolumeX","🔶":"Diamond","👾":"Ghost","🛤":"TrainTrack","🥐":"Croissant","💀":"Skull","🧻":"Scroll","🎒":"Backpack","🧼":"Droplets","🍃":"Leaf","🏋":"Dumbbell","👻":"Ghost","⭕":"Circle","☔":"Umbrella","💿":"Disc3","⏮":"SkipBack","⏭":"SkipForward","👕":"Shirt","💪":"BicepsFlexed","👖":"Shirt","🔙":"Undo2","🔜":"ArrowRight","📛":"BadgeAlert","🪄":"WandSparkles","🪪":"IdCard","🪟":"AppWindow","🫧":"Droplets","🧷":"Paperclip","🧯":"FireExtinguisher","🧬":"Dna","🧫":"FlaskConical","🧴":"PillBottle","🪜":"Rows3","🪚":"Hammer","🪛":"Wrench","🧑‍💻":"Laptop","🗝":"KeyRound","🗞":"Newspaper","🛎":"ConciergeBell","🥇":"Medal","🏅":"Medal","🎖":"Medal","🎫":"Ticket","🎟":"Ticket","🎈":"PartyPopper","🎊":"PartyPopper","🎃":"Ghost","🪙":"Coins","💵":"Banknote","💸":"Banknote","💲":"DollarSign","🏦":"Landmark","🧑‍🤝‍🧑":"Users","👨‍👩‍👧":"Users","👩":"User","👨":"User","🧑‍🎨":"Palette","🔉":"Volume1","🔈":"Volume","🎶":"Music","🕳":"Circle","🧨":"Bomb","🌋":"Mountain","🏝":"TreePalm","🏖":"Umbrella","🌴":"TreePalm","🌲":"TreePine","🌻":"Flower","🌸":"Flower2","🌼":"Flower","💐":"Flower2","🌞":"Sun","🌝":"Moon","🌛":"Moon","🌜":"Moon","⛄":"Snowflake","☃":"Snowflake","🌬":"Wind","☂":"Umbrella","☘":"Clover","🍀":"Clover","🔺":"Triangle","🔻":"Triangle","🔘":"CircleDot","☑":"SquareCheck","✔":"Check","☎":"Phone","✒":"PenTool","📯":"Megaphone","🪧":"Signpost","📉":"TrendingDown","🗯":"MessageSquare","🗨":"MessageCircle","💌":"Mail","📮":"Mailbox","📪":"Mailbox","📫":"Mailbox","🔨":"Hammer","⛏":"Pickaxe","⚒":"Hammer","🪓":"Axe","🔩":"Nut","⚗":"FlaskRound","🕯":"Flame","💈":"Scissors","🛁":"Bath","🚿":"ShowerHead","🚽":"Toilet","🧸":"ToyBrick","🎀":"Ribbon","🪅":"PartyPopper","🎏":"Flag","🏳":"Flag","🏴":"Flag","🚧":"Construction","⚓":"Anchor","🚢":"Ship","⛵":"Sailboat","🛥":"Ship","🚤":"Ship","🚇":"TrainFront","🚄":"TrainFront","🚅":"TrainFront","🚈":"TrainFront","🚂":"TrainFront","🚃":"TrainFront","🚋":"TramFront","🚎":"BusFront","🚍":"BusFront","🚘":"Car","🚖":"CarTaxiFront","🚕":"CarTaxiFront","🛵":"Bike","🏍":"Bike","🛴":"Bike","🚛":"Truck","🚜":"Tractor","🏎":"Car","🛻":"Truck","🚔":"Siren","🚏":"Signpost","🛬":"PlaneLanding","🛫":"PlaneTakeoff","🛩":"Plane","🎦":"Film","🖲":"Mouse","🏮":"Lamp","📔":"Notebook","📙":"Book","🧧":"Mail","💹":"TrendingUp","💱":"Currency","🛑":"OctagonX","⏏":"ArrowUpFromLine","🔚":"ArrowRight","🔛":"ArrowLeftRight","🔝":"ArrowUp","🆗":"Check","🆙":"ArrowUp","🆒":"Sparkles","🆖":"X","🅾":"Circle","⚜":"Crown","🔱":"Crown","✴":"Asterisk","❇":"Sparkle","‼":"CircleAlert","⁉":"CircleHelp","〰":"Spline","➿":"Spline","🔟":"Hash","🎗":"Ribbon","🏵":"Flower","🧿":"Eye","🪐":"Orbit","☄":"Sparkles","🌟":"Star","💫":"Sparkles","🌠":"Sparkles","🗓":"CalendarDays","🚁":"Plane","🚉":"TrainFront","📟":"Smartphone","🌒":"Moon","🌔":"Moon","🌕":"Moon","🌖":"Moon","🌗":"Moon","🌘":"Moon","🤠":"Smile","🏞":"Mountain","🧟":"Ghost","🧛":"Ghost","👟":"Footprints","🐢":"Turtle","🩰":"Footprints","🤹":"PersonStanding","🥁":"Drum","🎺":"Music","🎷":"Music","🪕":"Guitar","💃":"PersonStanding","🕺":"PersonStanding","🎇":"Sparkles","🕌":"Landmark","🏯":"Castle","🗽":"Landmark","🏙":"Building2","🏡":"House","🎡":"FerrisWheel","🎢":"RollerCoaster","⛺":"Tent","🏜":"Sun","🗻":"MountainSnow","🌄":"Sunrise","🌵":"Sprout","🍂":"Leaf","🍁":"Leaf","🐺":"Dog","🦅":"Bird","🐋":"Fish","🦋":"Bug","🐎":"PawPrint","🐉":"Flame","👶":"Baby","🔫":"Crosshair","🛟":"LifeBuoy"};
    const DOT = { '🟢': '#43a047', '🔴': '#e53935', '🟠': '#fb8c00', '🟡': '#f9c00f', '🔵': '#1e88e5', '🟣': '#8e24aa', '🟤': '#8d6e63', '⚪': '', '⚫': '', '⭕': '#e53935', '🔘': '' };
    const SQ = { '🟦': '#1e88e5', '🟩': '#43a047', '🟧': '#fb8c00', '🟥': '#e53935', '🟨': '#f9c00f', '🟪': '#8e24aa', '🟫': '#8d6e63', '⬜': '', '⬛': '', '◻': '', '◼': '', '▫': '', '▪': '', '🔲': '', '🔳': '', '◽': '', '◾': '' };
    const HEART = { '❤': '#e53935', '🧡': '#fb8c00', '💛': '#f9c00f', '💚': '#43a047', '💙': '#1e88e5', '💜': '#8e24aa', '🖤': '', '🤍': '', '🤎': '#8d6e63' };
    const RX = /[\u{1F1E6}-\u{1F1FF}]{2}|[0-9#*]️?⃣|\p{Extended_Pictographic}️?(?:‍\p{Extended_Pictographic}️?)*/gu;
    const QUICK = /[‼-㊙\u{1F000}-\u{1FAFF}]/u, PRES = /\p{Emoji_Presentation}|️/u;
    const SKIP = 'input,textarea,select,option,script,style,noscript,svg,canvas,code,pre,title,.xgl-keep,.xgl-e,.xemo,[contenteditable=""],[contenteditable=true],[data-xemo=off]';
    const on = () => { try { return localStorage.getItem('xiii.ux.icons') !== '0'; } catch (e) { return true; } };
    const NS = 'http://www.w3.org/2000/svg';
    const svg = (inner, cls) => { const t = document.createElement('template'); t.innerHTML = '<svg class="xemo-i' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + inner + '</svg>'; return t.content.firstChild; };
    function glyph(e) {
        const k = e.replace(/️/g, ''), base = k.split('‍')[0];
        if (I[M[k]]) return svg(I[M[k]]);
        if (k in DOT) return svg('<circle cx="12" cy="12" r="6.5" style="' + (DOT[k] ? 'stroke:' + DOT[k] + ';fill:' + DOT[k] + '33' : k === '⚫' ? 'fill:currentColor' : '') + '"/>');
        if (k in SQ) return svg('<rect x="5.5" y="5.5" width="13" height="13" rx="2" style="' + (SQ[k] ? 'stroke:' + SQ[k] + ';fill:' + SQ[k] + '33' : /[⬛◼▪◾]/.test(k) ? 'fill:currentColor' : '') + '"/>');
        if (k in HEART) { const s = svg(I.Heart); if (HEART[k]) s.style.stroke = HEART[k]; return s; }
        if (/^[\u{1F1E6}-\u{1F1FF}]{2}$/u.test(k)) { const b = document.createElement('b'); b.className = 'xemo-t'; b.textContent = [...k].map(c => String.fromCharCode(c.codePointAt(0) - 0x1F1E6 + 65)).join(''); return b; }
        if (/⃣/.test(k)) { const b = document.createElement('b'); b.className = 'xemo-t xemo-n'; b.textContent = k[0]; return b; }
        if (I[M[base]]) return svg(I[M[base]]);
        if (!PRES.test(e)) return null; // symbole affiché en texte (ex. → ©) : déjà d'une seule couleur
        const s = document.createElement('span'); s.className = 'xemo-s'; s.textContent = base; return s;
    }
    function fix(n) {
        const v = n.nodeValue; if (!v || !QUICK.test(v)) return;
        const p = n.parentNode; if (!p || p.nodeType !== 1 || p.closest(SKIP)) return;
        RX.lastIndex = 0; let m, last = 0, frag = null;
        while ((m = RX.exec(v))) {
            const g = glyph(m[0]); if (!g) continue;
            if (!frag) frag = document.createDocumentFragment();
            // l'espace collé à l'émoji passe dans l'icône (marge) : il disparaîtrait sinon dans les boutons en flex
            let a = m.index, z = m.index + m[0].length, cl = 'xemo';
            if (v[z] === ' ' && v.slice(z + 1).trim()) { z++; cl += ' xemo-r'; }
            else if (a > last && v[a - 1] === ' ' && v.slice(last, a - 1).trim() && !v.slice(z).trim()) { a--; cl += ' xemo-l'; }
            if (a > last) frag.appendChild(document.createTextNode(v.slice(last, a)));
            const w = document.createElement('span'); w.className = cl; const h = document.createElement('span'); h.className = 'xgl-e'; h.textContent = v.slice(a, z);
            w.appendChild(h); w.appendChild(g); frag.appendChild(w); last = z;
        }
        if (!frag) return; if (last < v.length) frag.appendChild(document.createTextNode(v.slice(last)));
        p.replaceChild(frag, n);
    }
    function run(root) {
        if (!on() || !root) return;
        if (root.nodeType === 3) return fix(root);
        if (root.nodeType !== 1 || !QUICK.test(root.textContent || '')) return;
        if (root.closest && root.closest(SKIP)) return;
        const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), L = []; let n;
        while ((n = w.nextNode())) if (QUICK.test(n.nodeValue)) L.push(n);
        L.forEach(fix);
    }
    // les émojis remis par l'option « Émojis » : on rend le texte d'origine
    function undo() { document.querySelectorAll('.xemo').forEach(w => { const h = w.querySelector('.xgl-e'); w.replaceWith(document.createTextNode(h ? h.textContent : '')); }); }
    function css() {
        const s = document.createElement('style'); s.id = 'xemo-css';
        s.textContent = '.xemo{display:inline;white-space:nowrap}.xemo-r{margin-right:.32em}.xemo-l{margin-left:.32em}.xemo .xgl-e{display:none!important}svg.xemo-i{display:inline-block;width:1.15em;height:1.15em;vertical-align:-.2em;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:0 0 auto}' +
            '.xemo-t{display:inline-block;font:700 .62em/1.5 system-ui,sans-serif;letter-spacing:.04em;padding:0 .35em;border:1.5px solid currentColor;border-radius:.4em;vertical-align:.12em}.xemo-n{border-radius:50%;padding:0 .45em}' +
            '.xemo-s{color:transparent!important;text-shadow:0 0 0 currentColor;opacity:.9}@media print{.xemo-s{color:inherit!important;text-shadow:none;filter:grayscale(1)}}';
        (document.head || document.documentElement).appendChild(s);
    }
    function init() {
        css(); run(document.body);
        new MutationObserver(R => {
            if (!on()) return;
            for (const r of R) {
                if (r.type === 'characterData') { fix(r.target); continue; }
                for (const a of r.addedNodes) { if (a.nodeType === 1 && (a.classList.contains('xemo') || a.matches('svg'))) continue; run(a); }
            }
        }).observe(document.body, { childList: true, subtree: true, characterData: true });
        addEventListener('storage', e => { if (e.key === 'xiii.ux.icons') { if (on()) run(document.body); else undo(); } });
    }
    window.XEMO = { run, undo, glyph };
    if (document.body) init(); else document.addEventListener('DOMContentLoaded', init);
})();

} catch (e) { setTimeout(function () { throw e; }); } }
/* suite-wins.js */ { try {
// SUITE XIII — saison 6, phase ZZ « Toutes les fenêtres sont cliquables » :
//  • tant qu'une grande fenêtre est ouverte, le badge de sauvegarde (🛟, en bas à gauche) s'efface : il ne recouvre plus ses boutons ;
//  • Échap ferme la fenêtre du dessus quand l'outil ne l'a pas déjà fait (via son bouton ✕ / Fermer).
(() => {
    if (window.XWINS) return;
    let BASE = new Set();
    const BIG = () => innerWidth * innerHeight * 0.25;
    function wins() {
        const out = [];
        for (const e of document.body.children) {
            if (e.id === 'xau-chip' || e.id === 'xoff' || e.id === 'xtp' || e.id === 'xt-root' || BASE.has(e)) continue;
            const nm = ((e.id || '') + ' ' + (typeof e.className === 'string' ? e.className : '')).trim();
            if (!/(^|[-_\s])(ov|overlay|modal|dialog|pop|popup|sheet|box|win|book)([-_\s]|$)|modal|overlay|dialog/i.test(nm) && e.getAttribute('role') !== 'dialog' && !e.querySelector(':scope>[role=dialog]')) continue;
            const c = getComputedStyle(e); if (c.position !== 'fixed' || c.display === 'none' || c.visibility === 'hidden' || +c.opacity < .05) continue;
            const r = e.getBoundingClientRect(); if (r.width * r.height < BIG()) continue;
            out.push({ e, z: +c.zIndex || 0 });
        }
        return out.sort((a, b) => a.z - b.z).map(x => x.e); // le dernier = celui du dessus
    }
    const CLOSE = /^\s*(✕|×|✖|x|fermer|close|terminé|ok)\s*$/i;
    function closer(w) {
        // seulement un bouton de l'en-tête de la fenêtre (jamais un ✕ de ligne, qui supprimerait quelque chose)
        let box = w; const kids = [...w.children].filter(k => k.getClientRects().length); if (kids.length === 1) box = kids[0];
        const top = box.getBoundingClientRect().top;
        const L = [...w.querySelectorAll('button,a,span,div,i,b')].filter(b => b.getClientRects().length && b.children.length < 3 && b.getBoundingClientRect().top < top + 64);
        const A = [...w.querySelectorAll('button')].filter(b => b.getClientRects().length && /^\s*(fermer|annuler)\s*$/i.test(b.textContent));
        return L.find(b => CLOSE.test(b.textContent) && b.textContent.length < 12) || L.find(b => /(^|[-_\s])(close|x|fermer)([-_\s]|$)/i.test(b.className + ' ' + (b.id || '')) || /^(fermer|close)/i.test((b.title || '') + (b.getAttribute('aria-label') || ''))) || A[0];
    }
    let tk = 0;
    // la bulle d'astuce 💡 ne recouvre jamais une fenêtre ou un menu ouvert : elle s'efface
    function tipOff() {
        const t = document.getElementById('xtp'); if (!t || !t.getClientRects().length) return; const a = t.getBoundingClientRect();
        for (const e of document.body.children) {
            if (e === t || /^(xau-chip|xoff|xt-root|xred-tip|xws-line)$/.test(e.id)) continue; const c = getComputedStyle(e); if (c.position !== 'fixed' || c.display === 'none' || c.visibility === 'hidden' || +c.opacity < .05) continue;
            const r = e.getBoundingClientRect(); if (r.width * r.height < 20000 || r.width >= innerWidth - 2 && r.height >= innerHeight - 2 && !e.querySelector('button')) continue;
            if (r.left < a.right && r.right > a.left && r.top < a.bottom && r.bottom > a.top && (+c.zIndex || 0) > 0) { t.style.display = 'none'; return; }
        }
    }
    // menus et bulles (Exporter, Partager, nom…) : toujours entièrement à l'écran, quelle que soit la taille du texte
    function clamp(e) {
        if (!e || e.nodeType !== 1 || !e.isConnected) return; const c = getComputedStyle(e); if (c.position !== 'fixed' || c.display === 'none') return;
        const r = e.getBoundingClientRect(); if (!r.width || r.width >= innerWidth - 16 || r.height >= innerHeight - 16) return;
        if (r.right > innerWidth - 6) e.style.left = Math.max(6, innerWidth - r.width - 6) + 'px';
        if (r.left < 0) e.style.left = '6px';
        if (r.bottom > innerHeight - 6) e.style.top = Math.max(6, innerHeight - r.height - 6) + 'px';
    }
    function mark() { tk = 0; document.body.classList.toggle('xwin-on', wins().length > 0); try { tipOff(); } catch (e) { } }
    function init() {
        const s = document.createElement('style'); s.textContent = 'body:has(#xt-root) #xau-chip,body:has(#xt-root) #xoff,body:has(#xnw-ov) #xt-root,body:has(#xmd-ov) #xau-chip,body:has(#xmd-ov) #xoff{display:none!important}' /* saison 7 : une seule aide à la fois (la visite d'abord, les bandeaux ensuite) */ + 'body:has(#xau-chip:not([hidden]):not([style*="display: none"])) #xoff{display:none!important}' /* les deux bandeaux du bas ne se recouvrent plus */ + 'body.xwin-on #xau-chip,body.xwin-on #xoff{display:none!important}body:has(.xinsp.show) #xoff{display:none!important}' +
            // 👥 Équipe et ☁️ Drive : un seul bouton à la fois (sans Drive relié, « Relier le Drive » est dans le menu Équipe)
            'body:has(#xb-solo:not([style*="display: none"]):not(.xs-hidden)) #xdr-btn{display:none!important}'; document.head.appendChild(s);
        new MutationObserver(() => { if (!tk) tk = setTimeout(mark, 120); }).observe(document.body, { childList: true, subtree: false, attributes: true, attributeFilter: ['style', 'class', 'hidden'] });
        new MutationObserver(R => { if (!tk) tk = setTimeout(mark, 120); for (const r of R) for (const n of r.addedNodes) if (n.nodeType === 1 && n.id !== 'xtp') requestAnimationFrame(() => clamp(n)); }).observe(document.body, { childList: true });
        setInterval(mark, 1500);
        // ce qui est déjà à l'écran au chargement fait partie de l'outil, pas une fenêtre
        setTimeout(() => { BASE = new Set([...document.body.children].filter(e => e.getClientRects().length && !/modal|overlay|-ov$/i.test((e.id || '') + ' ' + e.className))); }, 0);
        // Échap : l'outil passe d'abord ; si la fenêtre du dessus est toujours là, on clique son ✕
        addEventListener('keydown', e => {
            if (e.key !== 'Escape' || e.defaultPrevented) return;
            const mn = document.getElementById('xb-menu'); if (mn) { mn.remove(); return; }
            const W = wins(), top = W[W.length - 1]; if (!top) return;
            setTimeout(() => { if (!top.isConnected || getComputedStyle(top).display === 'none' || !top.getClientRects().length) return; const b = closer(top); if (b) b.click(); mark(); }, 30);
        });
    }
    window.XWINS = { wins, mark };
    if (document.body) init(); else document.addEventListener('DOMContentLoaded', init);
})();

} catch (e) { setTimeout(function () { throw e; }); } }
/* suite-xlsx.js */ { try {
// =====================================================================
//  SUITE XIII — XXLSX : vrais classeurs Excel mis en page (après saison 6)
//  Les exports « Excel » de la suite sortaient en CSV ou en .xlsx sans aucune mise en forme
//  (la version libre de SheetJS n'écrit pas les styles). Ce module s'appuie sur ExcelJS (MIT)
//  et applique une seule charte à tous les outils :
//    • bandeau de titre (outil, projet, sous-titre, date) et trait ambre XIII ;
//    • ligne d'en-tête en gras sur fond gris, figée, avec filtres ;
//    • lignes de parties (sections) teintées, lignes alternées très légères, traits fins ;
//    • formats réels : heures (hh:mm:ss), durées ([m]:ss ou [h]:mm:ss), montants (€), nombres, dates ;
//    • texte long renvoyé à la ligne, largeurs de colonnes réglées ;
//    • impression prête : paysage, tenue sur la largeur d'une page, en-tête répété, pied « page n / N ».
//  XXLSX.save(nomFichier, { title, project, subtitle, sheets: [{ name, columns, rows, totals }] })
//    columns : [{ header, width, type: 'text'|'num'|'int'|'money'|'time'|'dur'|'hdur'|'date'|'pct', wrap, align }]
//    rows    : tableaux de valeurs, ou { section: 'PARTIE 1', color: '#f0b378', info: '…' } pour une ligne de partie,
//              ou { cells: [...], color: '#…' } pour colorer le repère de la ligne (1re colonne)
// =====================================================================
(function () {
    if (window.XXLSX) return;
    const URL_LIB = 'https://cdn.jsdelivr.net/npm/exceljs@4.4.0/dist/exceljs.min.js';
    let loading = null;
    const load = () => window.ExcelJS ? Promise.resolve(window.ExcelJS) : (loading = loading || new Promise((ok, ko) => {
        const s = document.createElement('script'); s.src = URL_LIB; s.onload = () => window.ExcelJS ? ok(window.ExcelJS) : ko(new Error('ExcelJS absent'));
        s.onerror = () => { loading = null; ko(new Error('Bibliothèque Excel injoignable (hors connexion ?)')); }; document.head.appendChild(s);
    }));
    const AMBRE = 'FFF0B378', ENCRE = 'FF1F1F1F', GRIS = 'FF5D5D5D', TRAIT = 'FFD9D9D9', ENTETE = 'FFF2F2F2', ALT = 'FFFAFAFA';
    const argb = c => { if (!c) return null; c = String(c).trim(); if (/^#([0-9a-f]{3})$/i.test(c)) c = '#' + c.slice(1).split('').map(x => x + x).join(''); const m = /^#([0-9a-f]{6})$/i.exec(c); return m ? 'FF' + m[1].toUpperCase() : null; };
    const tint = (c, k) => { const a = argb(c); if (!a) return null; const n = [1, 3, 5].map(i => parseInt(a.slice(2).substr(i - 1, 2), 16)); return 'FF' + n.map(v => Math.round(v + (255 - v) * k).toString(16).padStart(2, '0')).join('').toUpperCase(); };
    // « 20:59:50 », « 3:42 », « 1:02:03 », nombre de secondes → fraction de jour Excel
    function toDay(v, kind) {
        if (v == null || v === '') return null; if (typeof v === 'number') return kind === 'sec' ? v / 86400 : v;
        const s = String(v).trim().replace(/^[+−-]/, m => m === '+' ? '' : '-'); const neg = s.startsWith('-'); const p = s.replace(/^-/, '').split(':').map(Number);
        if (p.some(isNaN) || !p.length || p.length > 3) return null;
        let sec = p.length === 3 ? p[0] * 3600 + p[1] * 60 + p[2] : p.length === 2 ? (kind === 'time' ? p[0] * 3600 + p[1] * 60 : p[0] * 60 + p[1]) : p[0];
        return (neg ? -sec : sec) / 86400;
    }
    const FMT = { int: '0', num: '#,##0.##', money: '#,##0.00 "€"', time: 'hh:mm:ss', dur: '[m]:ss', hdur: '[h]:mm:ss', date: 'dd/mm/yyyy', pct: '0 %' };
    function cellValue(v, t) {
        if (v == null) return null; if (typeof v === 'string' && v.trim() === '') return null;
        if (t === 'time' || t === 'dur' || t === 'hdur') { const d = toDay(v, t === 'time' ? 'time' : 'dur'); return d == null ? String(v) : d; }
        if (t === 'money' || t === 'num' || t === 'int' || t === 'pct') { if (typeof v === 'number') return v; const n = parseFloat(String(v).replace(/\s/g, '').replace(',', '.').replace(/[^\d.\-]/g, '')); return isNaN(n) ? String(v) : n; }
        if (t === 'date') { if (v instanceof Date) return v; const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(v)); return m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])) : String(v); }
        if (typeof v === 'string' && /^=/.test(v)) return { formula: v.slice(1) };
        return v;
    }
    async function build(o) {
        const X = await load(); const wb = new X.Workbook(); wb.creator = 'SUITE XIII'; wb.created = new Date();
        for (const sh of o.sheets) {
            const cols = sh.columns, n = cols.length;
            const ws = wb.addWorksheet((sh.name || 'Feuille').replace(/[\\/?*[\]:]/g, ' ').slice(0, 31), {
                views: [{ state: 'frozen', ySplit: 5, showGridLines: false }],
                pageSetup: { orientation: sh.portrait ? 'portrait' : 'landscape', paperSize: 9, fitToPage: true, fitToWidth: 1, fitToHeight: 0, margins: { left: .4, right: .4, top: .5, bottom: .6, header: .25, footer: .3 }, printTitlesRow: '5:5' },
                headerFooter: { oddFooter: '&L&8' + (o.title || 'SUITE XIII').replace(/&/g, '&&') + (o.project ? ' — ' + String(o.project).replace(/&/g, '&&') : '') + '&R&8Page &P / &N' }
            });
            ws.columns = cols.map(c => ({ width: c.width || Math.min(45, Math.max(8, String(c.header).length + 3)) }));
            const font = { name: 'Aptos', size: 10, color: { argb: ENCRE } };
            // bandeau de titre
            ws.mergeCells(1, 1, 1, n); const t = ws.getCell(1, 1); t.value = (o.title || '') + (o.project ? '  ·  ' + o.project : ''); t.font = { ...font, size: 16, bold: true }; ws.getRow(1).height = 26; t.alignment = { vertical: 'middle' };
            ws.mergeCells(2, 1, 2, n); const st = ws.getCell(2, 1); st.value = [sh.subtitle || o.subtitle, 'Édité le ' + new Date().toLocaleDateString('fr-FR')].filter(Boolean).join('  ·  '); st.font = { ...font, color: { argb: GRIS } };
            ws.getRow(3).height = 4; for (let c = 1; c <= n; c++) ws.getCell(3, c).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: AMBRE } };
            ws.getRow(4).height = 6;
            // en-tête
            const h = ws.getRow(5); cols.forEach((c, i) => { const x = h.getCell(i + 1); x.value = c.header; x.font = { ...font, bold: true }; x.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: ENTETE } }; x.border = { bottom: { style: 'medium', color: { argb: 'FF9E9E9E' } } }; x.alignment = { vertical: 'middle', horizontal: /money|num|int|dur|hdur|time|pct/.test(c.type) ? 'right' : 'left', wrapText: true }; }); h.height = 22;
            let r = 6, alt = false;
            for (const row of sh.rows) {
                const R = ws.getRow(r);
                if (row && row.section != null) { // ligne de partie
                    ws.mergeCells(r, 1, r, Math.max(1, n - 1)); const c0 = R.getCell(1); c0.value = String(row.section); c0.font = { ...font, bold: true, size: 11 };
                    const bg = tint(row.color || '#f0b378', .82) || 'FFFFF3E6'; for (let c = 1; c <= n; c++) { R.getCell(c).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bg } }; R.getCell(c).border = { top: { style: 'thin', color: { argb: TRAIT } }, bottom: { style: 'thin', color: { argb: TRAIT } } }; }
                    c0.border = { ...c0.border, left: { style: 'thick', color: { argb: argb(row.color) || AMBRE } } };
                    if (row.info) { const ci = R.getCell(n); ci.value = row.info; ci.font = { ...font, color: { argb: GRIS }, size: 9 }; ci.alignment = { horizontal: 'right' }; }
                    R.height = 20; r++; alt = false; continue;
                }
                const vals = Array.isArray(row) ? row : (row && row.cells) || [];
                cols.forEach((c, i) => { const x = R.getCell(i + 1); const v = cellValue(vals[i], c.type); x.value = v; x.font = font;
                    if (FMT[c.type] && typeof v === 'number') x.numFmt = FMT[c.type]; if (c.type === 'date' && v instanceof Date) x.numFmt = FMT.date;
                    x.alignment = { vertical: 'top', wrapText: c.wrap !== false && (c.wrap || (c.width || 0) >= 24), horizontal: c.align || (/money|num|int|dur|hdur|time|pct/.test(c.type) ? 'right' : 'left') };
                    x.border = { bottom: { style: 'hair', color: { argb: TRAIT } } };
                    if (alt) x.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: ALT } }; });
                if (row && row.color && argb(row.color)) R.getCell(1).border = { left: { style: 'thick', color: { argb: argb(row.color) } }, bottom: { style: 'hair', color: { argb: TRAIT } } };
                if (row && row.bold) cols.forEach((c, i) => R.getCell(i + 1).font = { ...font, bold: true });
                r++; alt = !alt;
            }
            if (sh.totals) { r++; const R = ws.getRow(r); sh.totals.forEach((v, i) => { if (v == null || v === '') return; const c = cols[i] || {}; const x = R.getCell(i + 1); const vv = cellValue(v, c.type); x.value = vv; x.font = { ...font, bold: true }; if (FMT[c.type] && typeof vv === 'number') x.numFmt = FMT[c.type]; x.alignment = { horizontal: /money|num|int|dur|hdur|time|pct/.test(c.type) ? 'right' : 'left' }; x.border = { top: { style: 'medium', color: { argb: ENCRE } } }; }); }
            if (sh.notes) { r += 2; ws.mergeCells(r, 1, r, n); const x = ws.getCell(r, 1); x.value = sh.notes; x.font = { ...font, color: { argb: GRIS }, size: 9 }; x.alignment = { wrapText: true, vertical: 'top' }; ws.getRow(r).height = Math.min(120, 14 * Math.ceil(String(sh.notes).length / 140)); }
            ws.autoFilter = { from: { row: 5, column: 1 }, to: { row: 5, column: n } };
        }
        return new Blob([await wb.xlsx.writeBuffer()], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    }
    async function save(name, o) {
        const toastF = m => { try { (window.XM && XM.toast ? XM.toast : (typeof toast === 'function' ? toast : console.log))(m); } catch (e) { } };
        try { const blob = await build(o); const fn = /\.xlsx$/i.test(name) ? name : name + '.xlsx';
            if (typeof saveFile === 'function') return saveFile(fn, blob);
            const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = fn; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
        } catch (e) { toastF(/injoignable/.test(e.message) ? '📡 Excel indisponible hors connexion la première fois : ⚙️ › Tout préparer pour le tournage, ou exportez en CSV.' : '⚠️ Export Excel impossible : ' + e.message); throw e; }
    }
    window.XXLSX = { save, build, load, toDay };
})();

} catch (e) { setTimeout(function () { throw e; }); } }
/* suite-guides.js */ { try {
// =====================================================================
//  SUITE XIII — XGUIDES : guides courts (saison 7, premier contact)
//  Les guides « 📖 Guide … » faisaient 250 à 400 mots d'un bloc. Ils s'ouvrent maintenant repliés :
//  la phrase d'introduction, puis les titres des parties ; un clic sur une partie la déplie,
//  « Tout afficher » déplie tout. Aucun texte n'est retiré.
// =====================================================================
(function () {
    if (window.XGUIDES) return; window.XGUIDES = 1;
    const css = '.xgd-h{cursor:pointer;user-select:none;display:flex;align-items:center;gap:6px;margin:6px 0!important}.xgd-h::before{content:"";width:6px;height:6px;border:solid currentColor;border-width:0 2px 2px 0;transform:rotate(-45deg);opacity:.6;transition:transform .15s}.xgd-h.xgd-on::before{transform:rotate(45deg)}.xgd-hide{display:none!important}.xgd-all{all:unset;cursor:pointer;font-size:12px;opacity:.75;text-decoration:underline;margin:6px 0 2px;display:inline-block}';
    const st = document.createElement('style'); st.textContent = css; (document.head || document.documentElement).appendChild(st);
    const isGuide = el => /^\W*Guide\b/i.test((el.textContent || '').trim()) && el.textContent.length < 80;
    function fold(box) {
        if (box.dataset.xgd) return; const heads = [...box.querySelectorAll('h4')]; if (heads.length < 2) return;
        box.dataset.xgd = 1; const parts = [];
        heads.forEach(h => { const body = []; let n = h.nextElementSibling; while (n && n.tagName !== 'H4' && !n.classList.contains('hint') && !n.querySelector('button')) { body.push(n); n = n.nextElementSibling; }
            if (!body.length) return; h.classList.add('xgd-h'); body.forEach(b => b.classList.add('xgd-hide')); parts.push([h, body]);
            h.onclick = () => { const on = h.classList.toggle('xgd-on'); body.forEach(b => b.classList.toggle('xgd-hide', !on)); }; });
        if (!parts.length) return;
        const all = document.createElement('button'); all.type = 'button'; all.className = 'xgd-all'; all.textContent = 'Tout afficher';
        all.onclick = () => { const open = all.textContent === 'Tout afficher'; parts.forEach(([h, body]) => { h.classList.toggle('xgd-on', open); body.forEach(b => b.classList.toggle('xgd-hide', !open)); }); all.textContent = open ? 'Replier' : 'Tout afficher'; };
        parts[0][0].parentNode.insertBefore(all, parts[0][0]);
    }
    function scan(root) {
        (root.querySelectorAll ? root.querySelectorAll('h2,h3,.modal-title,.m-title') : []).forEach(t => { if (!isGuide(t)) return; let box = t.parentElement; for (let i = 0; i < 4 && box && box.querySelectorAll('h4').length < 2; i++) box = box.parentElement; if (box) fold(box); });
    }
    const mo = new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1) { scan(n); if (n.parentElement) scan(n.parentElement); } })));
    const go = () => { scan(document.body); mo.observe(document.body, { childList: true, subtree: true }); };
    if (document.body) go(); else document.addEventListener('DOMContentLoaded', go);
})();

} catch (e) { setTimeout(function () { throw e; }); } }
/* suite-alert.js */ { try {
// =====================================================================
//  SUITE XIII — XALERT : fenêtre de message aux couleurs XIII (audit de décembre, lot 4)
//  Les outils appelaient environ 400 fois alert() : fenêtre grise du navigateur « localhost indique… »,
//  hors charte, bloquante, très laide sur téléphone. alert() ouvre maintenant une fenêtre de la suite :
//  même texte, bouton OK, Entrée ou Échap pour fermer, plusieurs messages à la suite sont mis en file.
//  alert() ne bloque plus le code qui suit (il ne bloquait que l'affichage, aucun outil n'en dépend).
//  confirm() et prompt() restent ceux du navigateur : ils doivent rendre une réponse sur-le-champ.
// =====================================================================
(function () {
    if (window.XALERT) return;
    const native = window.alert.bind(window); const Q = []; let open = false;
    const css = '#xal-ov{position:fixed;inset:0;z-index:2147483100;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(0,0,0,.45)}' +
        '#xal{max-width:460px;width:100%;background:var(--bg-panel,#262626);color:var(--text-main,#ececec);border:1px solid rgba(255,255,255,.08);border-top:3px solid #f0b378;border-radius:10px;padding:20px 20px 16px;box-shadow:0 18px 48px rgba(0,0,0,.45);font:15px/1.5 "Segoe UI Variable","Segoe UI",system-ui,-apple-system,Roboto,sans-serif}' +
        '#xal p{margin:0 0 16px;white-space:pre-wrap;overflow-wrap:anywhere;max-height:60vh;overflow:auto}#xal div{text-align:right}' +
        '#xal button{min-width:88px;min-height:40px;padding:0 18px;border:0;border-radius:8px;background:#f0b378;color:#1b1406;font:600 14px inherit;font-family:inherit;cursor:pointer}#xal button:focus-visible{outline:2px solid #fff;outline-offset:2px}' +
        'body.xsobre.xfll #xal,html[data-theme=light] #xal{background:#fff;color:#1f1f1f;border-color:#ddd}';
    function next() {
        if (open || !Q.length) return;
        if (!document.body) { document.addEventListener('DOMContentLoaded', next, { once: true }); return; }
        if (!document.getElementById('xal-css')) { const st = document.createElement('style'); st.id = 'xal-css'; st.textContent = css; document.head.appendChild(st); }
        open = true; const msg = Q.shift(); const prev = document.activeElement;
        const ov = document.createElement('div'); ov.id = 'xal-ov';
        ov.innerHTML = '<div id="xal" role="alertdialog" aria-modal="true"><p></p><div><button type="button">OK</button></div></div>';
        ov.querySelector('p').textContent = msg; document.body.appendChild(ov);
        const btn = ov.querySelector('button');
        const close = () => { document.removeEventListener('keydown', key, true); ov.remove(); open = false; try { prev && prev.focus && prev.focus(); } catch (e) { } next(); };
        const key = e => { if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); } };
        btn.onclick = close; document.addEventListener('keydown', key, true); setTimeout(() => btn.focus(), 0);
    }
    window.alert = function (m) { try { Q.push(m == null ? '' : String(m)); next(); } catch (e) { native(m); } };
    window.XALERT = { native };
})();

} catch (e) { setTimeout(function () { throw e; }); } }
/* suite-xlsxcsv.js */ { try {
// =====================================================================
//  SUITE XIII — XCSV2X : les exports « tableur » sortent en vrai Excel mis en page (saison 7, phase D)
//  Une vingtaine d'outils proposaient « Excel » mais téléchargeaient un CSV : séparateurs, accents ou dates
//  mal lus selon le logiciel, aucune mise en forme. Ce module intercepte le téléchargement d'un .csv,
//  le relit et produit à la place un classeur .xlsx avec la charte XXLSX (titre, en-tête figée, filtres,
//  dates et heures reconnues, une feuille par tableau quand le CSV en contient plusieurs).
//  Le CSV brut reste à portée : un bandeau propose « Télécharger le CSV » pendant 10 secondes.
//  Exclus : les outils qui ont déjà leur propre Excel (CONDUCO, DEVISO) et les CSV destinés à un autre
//  logiciel (DPAE, paie, import). Hors connexion la première fois : le CSV part tel quel.
// =====================================================================
(function () {
    if (window.XCSV2X) return; window.XCSV2X = 1;
    const PAGE = (/([a-z-]+)\.html$/i.exec(location.pathname) || [])[1] || '';
    if (/^(conduco|deviso)$/.test(PAGE)) return;
    const RAW = /dpae|paie|import|edl|\.srt|resolve|premiere|avid/i;
    const blobs = new Map(); const oCreate = URL.createObjectURL.bind(URL), oRevoke = URL.revokeObjectURL.bind(URL);
    URL.createObjectURL = function (o) { const u = oCreate(o); try { if (o instanceof Blob && o.size < 20e6) blobs.set(u, o); } catch (e) { } return u; };
    URL.revokeObjectURL = function (u) { setTimeout(() => blobs.delete(u), 15000); return oRevoke(u); };
    const oClick = HTMLAnchorElement.prototype.click;
    // ---- lecture du CSV (guillemets, ; , ou tabulation)
    function parse(txt) {
        txt = txt.replace(/^\uFEFF/, ''); const first = txt.split(/\r?\n/, 1)[0] || '';
        const sep = [';', '\t', ','].sort((a, b) => first.split(b).length - first.split(a).length)[0];
        const rows = []; let row = [], cell = '', q = false;
        for (let i = 0; i < txt.length; i++) { const c = txt[i];
            if (q) { if (c === '"') { if (txt[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; continue; }
            if (c === '"') q = true; else if (c === sep) { row.push(cell); cell = ''; } else if (c === '\n' || c === '\r') { if (c === '\r' && txt[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; } else cell += c; }
        if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
        return rows.map(r => { while (r.length && r[r.length - 1] === '') r.pop(); return r; });
    }
    // ---- découpe en tableaux : ligne vide = séparation ; une ligne d'une seule case suivie d'un en-tête = titre de feuille
    function blocks(rows) {
        const out = []; let cur = [];
        rows.forEach(r => { if (!r.length) { if (cur.length) out.push(cur); cur = []; } else cur.push(r); }); if (cur.length) out.push(cur);
        const res = [];
        out.forEach((b, i) => { let name = ''; if (b.length > 1 && b[0].length === 1 && b[1].length > 1) name = b.shift()[0];
            // bloc sans titre qui commence par des chiffres (totaux, sous-totaux) : il reste sous le tableau précédent
            if (!name && res.length && b[0].some(isNum)) { const prev = res[res.length - 1]; prev.body.push([], ...b); return; }
            if (!name && i > 0 && b[0][0] && b[0][0].length > 2) name = b[0][0];
            res.push({ name: (name || 'Tableau ' + (res.length + 1)).replace(/[\\/?*[\]:]/g, ' ').slice(0, 31), head: b[0], body: b.slice(1) }); });
        if (res.length === 1 && /^Tableau/.test(res[0].name)) res[0].name = 'Tableau';
        return res;
    }
    const isNum = v => /^-?\d+(?:[.,]\d+)?$/.test(v) && !/^-?0\d/.test(v);
    function colType(h, vals) {
        vals = vals.filter(v => v !== '' && v != null); if (!vals.length) return 'text';
        if (vals.every(v => /^\d{4}-\d{2}-\d{2}$/.test(v))) return 'date';
        if (vals.every(v => /^\d{1,2}:\d{2}(:\d{2})?$/.test(v))) return /dur|temps|longueur/i.test(h) ? (vals.some(v => v.split(':').length === 3) ? 'hdur' : 'dur') : 'time';
        if (vals.every(isNum)) return /€|prix|montant|cachet|co[uû]t|total €|valeur/i.test(h) ? 'money' : (vals.every(v => /^-?\d+$/.test(v)) ? 'int' : 'num');
        return 'text';
    }
    function toBook(txt, fname) {
        const app = ((document.title.split(/[-–—·|]/)[0] || '').trim() || (typeof XIII_APP !== 'undefined' && XIII_APP) || 'SUITE XIII').toUpperCase().replace(/\s+XIII$/, '') + ' XIII';
        let project = ''; try { project = (typeof P !== 'undefined' && P && (P.name || P.title)) || (document.getElementById('project-name') || {}).value || ''; } catch (e) { }
        const sheets = blocks(parse(txt)).filter(b => b.head && b.head.length).map(b => {
            const n = Math.max(b.head.length, ...b.body.map(r => r.length));
            const columns = Array.from({ length: n }, (x, i) => { const h = b.head[i] || ''; const vals = b.body.map(r => r[i]); const w = Math.min(45, Math.max(8, h.length + 2, ...vals.map(v => String(v || '').length + 1)));
                return { header: h, width: w, type: colType(h, vals) }; });
            return { name: b.name, columns, rows: b.body.map(r => columns.map((c, i) => r[i] == null ? '' : r[i])) };
        });
        if (!sheets.length) throw new Error('vide');
        // sous-titre : le nom du fichier sans le projet, sans le nom de l'outil ni la date (« patch lumière », « inventaire »)
        const norm = x => String(x || '').replace(/[_\s]+/g, ' ').trim().toLowerCase();
        let sub = norm(fname.replace(/\.csv$/i, '')); const pj = norm(project), ap = norm(app).replace(/ xiii$/, '');
        if (pj && sub.startsWith(pj)) sub = sub.slice(pj.length).trim();
        sub = sub.replace(new RegExp('^' + ap.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '( xiii)?\\b'), '').replace(/\d{4}-\d{2}-\d{2}$/, '').trim();
        if (pj && sub === pj) sub = '';
        sub = sub ? sub[0].toUpperCase() + sub.slice(1) : '';
        if (sheets.length > 1 && /^Tableau 1$/.test(sheets[0].name) && sub) sheets[0].name = sub.slice(0, 31);
        return { title: app, project, subtitle: sub, sheets };
    }
    function bar(fname, blob) {
        const id = 'xcsv-bar'; let b = document.getElementById(id); if (b) b.remove();
        b = document.createElement('div'); b.id = id; b.setAttribute('role', 'status');
        b.style.cssText = 'position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:2147482000;display:flex;gap:12px;align-items:center;padding:10px 12px 10px 16px;border-radius:10px;background:var(--bg-panel,#262626);color:var(--text-main,#ececec);border:1px solid rgba(255,255,255,.1);box-shadow:0 10px 30px rgba(0,0,0,.4);font:14px/1.4 "Segoe UI Variable","Segoe UI",system-ui,sans-serif;max-width:calc(100vw - 32px)';
        b.innerHTML = '<span>Classeur Excel créé.</span><button type="button" style="min-height:34px;padding:0 12px;border-radius:8px;border:1px solid #f0b378;background:transparent;color:#f0b378;font:600 13px inherit;font-family:inherit;cursor:pointer">Télécharger le CSV</button><button type="button" aria-label="Fermer" title="Fermer" style="min-width:34px;min-height:34px;border:0;background:transparent;color:inherit;font-size:18px;cursor:pointer">×</button>';
        const [csv, x] = b.querySelectorAll('button');
        csv.onclick = () => { raw(fname, blob); b.remove(); }; x.onclick = () => b.remove();
        document.body.appendChild(b); setTimeout(() => b.remove(), 10000);
    }
    function raw(fname, blob) { const a = document.createElement('a'); a.href = oCreate(blob); a.download = fname; document.body.appendChild(a); oClick.call(a); setTimeout(() => { oRevoke(a.href); a.remove(); }, 4000); }
    HTMLAnchorElement.prototype.click = function () {
        const fname = this.download || '', blob = blobs.get(this.href);
        if (!/\.csv$/i.test(fname) || RAW.test(fname) || !blob || !window.XXLSX || window.__xcsvRaw) return oClick.call(this);
        (async () => {
            try { const book = toBook(await blob.text(), fname); await XXLSX.save(fname.replace(/\.csv$/i, '.xlsx'), book); bar(fname, blob); }
            catch (e) { console.warn('XCSV2X', e); raw(fname, blob); }
        })();
    };
    window.XCSV2X = { parse, blocks, toBook };
})();

} catch (e) { setTimeout(function () { throw e; }); } }
/* suite-picto.js */ if (["syno", "plano", "matos", "catalogue", "sono", "lumo", "packingo", "deviso", "cadro"].indexOf(XIII_APP) >= 0) { try {
// =====================================================================
//  SUITE XIII — XPICTO : miniatures d'équipements lisibles (saison 7, phase V)
//  Audit des 67 pictos dessinés (SYNO, PLANO, MATOS, CATALOGUE, SONO, LUMO, PACKINGO, DEVISO, CADRO) :
//  à la taille réelle de la liste (54 × 38 px), les petits objets (PTZ, action cam, micro cravate, carte
//  mémoire, timecode…) n'occupaient qu'un quart du cadre, et les appareils gris foncé disparaissaient sur
//  le fond gris foncé. Deux corrections, sans redessiner :
//  • chaque picto est recadré sur l'objet lui-même (le dessin remplit la vignette) ;
//  • la vignette passe sur un fond gris clair neutre, comme une photo de catalogue, avec un fin contour
//    qui détache les objets clairs (micro studio, parabole, ordinateur).
// =====================================================================
(function () {
    if (window.XPICTO) return; window.XPICTO = 1;
    const st = document.createElement('style'); st.textContent = '.ximg-t{background:linear-gradient(#dcdee2,#c4c7cd)!important;filter:drop-shadow(0 0 .6px rgba(0,0,0,.55))}';
    (document.head || document.documentElement).appendChild(st);
    const done = new Map(), MARK = encodeURIComponent('viewBox="0 0 200 140"');
    let host = null;
    function crop(src) {
        if (done.has(src)) return done.get(src);
        let out = src;
        try {
            const txt = decodeURIComponent(src.slice(src.indexOf(',') + 1));
            if (!host) { host = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); host.setAttribute('style', 'position:absolute;left:-9999px;top:0;width:200px;height:140px;visibility:hidden'); document.body.appendChild(host); }
            host.innerHTML = txt.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
            const b = host.getBBox();
            if (b.width > 4 && b.height > 4 && (b.width < 185 || b.height < 125)) {
                const p = Math.max(b.width, b.height) * 0.06, x = Math.max(0, b.x - p), y = Math.max(0, b.y - p), w = Math.min(200 - x, b.width + 2 * p), h = Math.min(140 - y, b.height + 2 * p);
                out = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(txt.replace('viewBox="0 0 200 140" width="200" height="140"', 'viewBox="' + [x, y, w, h].map(v => v.toFixed(1)).join(' ') + '" width="' + w.toFixed(0) + '" height="' + h.toFixed(0) + '"'));
            }
            host.innerHTML = '';
        } catch (e) { }
        done.set(src, out); return out;
    }
    function fix(img) { const s = img.getAttribute('src') || ''; if (s.startsWith('data:image/svg+xml') && s.includes(MARK)) { const c = crop(s); if (c !== s) img.setAttribute('src', c); } }
    const scan = root => { if (root.tagName === 'IMG') fix(root); else if (root.querySelectorAll) root.querySelectorAll('img[src^="data:image/svg+xml"]').forEach(fix); };
    const go = () => { scan(document.body); new MutationObserver(ms => ms.forEach(m => { if (m.type === 'attributes') fix(m.target); else m.addedNodes.forEach(n => n.nodeType === 1 && scan(n)); })).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] }); };
    if (document.body) go(); else document.addEventListener('DOMContentLoaded', go);
})();

} catch (e) { setTimeout(function () { throw e; }); } }
/* suite-print.js */ if (["posto", "runo", "sono", "lumo", "transporto", "soustitro", "casto", "packingo", "scripto", "calendrier", "planno", "repero"].indexOf(XIII_APP) >= 0) { try {
// =====================================================================
//  SUITE XIII — XPRINT : un vrai document à l'impression (saison 7, phase D, modèle PDF commun)
//  « Imprimer / PDF » sortait une capture de l'interface : marges noires, champs gris foncé, boutons,
//  barres d'outils et pastilles. Ce module donne à tous les outils le même gabarit papier :
//  • papier blanc, texte noir, aucune couleur de fond d'interface (économie d'encre, lisible photocopié) ;
//  • barres d'outils, boutons, fenêtres flottantes et aides masqués ; champs imprimés comme du texte ;
//  • en-tête « OUTIL XIII · projet · date » avec filet ambre ; le pied de page et le logo restent ceux de
//    l'habillage d'impression réglé par l'utilisateur (⚙️ › Impression) ;
//  • tableaux à filets fins, en-tête répété sur chaque page, lignes jamais coupées en deux.
// =====================================================================
(function () {
    if (window.XPRINT || /-m\.html$/.test(location.pathname)) return; window.XPRINT = 1;
    const css = `@media print{
@page{background:#fff}
html:root,html:root body,html body.xsobre,html body.light-theme{background:#fff!important;color:#111!important}
html body *:not(svg):not(svg *):not(img):not(canvas):not(video){background-color:transparent!important;background-image:none!important;box-shadow:none!important;text-shadow:none!important;color:#111!important;border-color:#cfcfcf!important}
body *{animation:none!important;transition:none!important}
button,[role=button]:not(td):not(th),#top-bar,#toolbar,.toolbar,nav,header.app,.xtb,#xt-root,#xtp,#xau-chip,#xoff,#xcsv-bar,#xal-ov,#xle,.xtoast,#toast,.toast,[class*=fab],#xem-first,.xgd-all,.no-print,[data-noprint],[class*=toast],[id*=toast],[class*=snack],[role=status],[role=alert]{display:none!important}
input,select,textarea{border:0!important;background:transparent!important;color:#111!important;-webkit-appearance:none;appearance:none;padding:0!important;font:inherit!important;resize:none!important;box-shadow:none!important}
input::placeholder,textarea::placeholder{color:transparent!important}
input[type=checkbox],input[type=radio]{-webkit-appearance:auto;appearance:auto}
table{border-collapse:collapse!important;width:100%!important}
th,td{border:1px solid #cfcfcf!important;padding:3px 5px!important;vertical-align:top}
th{background:#f1f1f1!important;font-weight:600!important}
thead{display:table-header-group}tr,img,svg,figure,.card,.node{break-inside:avoid;page-break-inside:avoid}
h1,h2,h3,h4{break-after:avoid;page-break-after:avoid}
a{text-decoration:none!important}
#xprint-head{display:block!important;margin:0 0 10px;padding:0 0 6px;border-bottom:2px solid #f0b378!important;font:13px/1.3 "Segoe UI",system-ui,sans-serif}
#xprint-head b{font-size:16px;letter-spacing:.02em}#xprint-head span{color:#555!important}
}
#xprint-head{display:none}`;
    const st = document.createElement('style'); st.id = 'xprint-css'; st.textContent = css; (document.head || document.documentElement).appendChild(st);
    const app = () => (((document.title || '').split(/[-–—·|]/)[0] || 'SUITE XIII').trim().toUpperCase().replace(/\s+XIII$/, '') + ' XIII');
    const project = () => { try { return (typeof P !== 'undefined' && P && (P.name || P.title)) || (document.getElementById('project-name') || {}).value || ((window.xiiiProj && xiiiProj.title) || ''); } catch (e) { return ''; } };
    function before() {
        if (document.getElementById('xprint-head')) return;
        const h = document.createElement('div'); h.id = 'xprint-head'; const pj = project(), d = new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
        h.innerHTML = '<b></b>' + (pj ? ' · <span class="p"></span>' : '') + ' · <span class="d"></span>';
        h.querySelector('b').textContent = app(); if (pj) h.querySelector('.p').textContent = pj; h.querySelector('.d').textContent = d;
        document.body.insertBefore(h, document.body.firstChild);
    }
    function after() { const h = document.getElementById('xprint-head'); if (h) h.remove(); }
    addEventListener('beforeprint', before); addEventListener('afterprint', after);
    window.XPRINT = { before, after };
})();

} catch (e) { setTimeout(function () { throw e; }); } }
/* suite-base.js */ { try {
// =====================================================================
//  SUITE XIII — XBASE : la feuille de base commune (saison 8, « corriger à la source »)
//  Réunit ce que cinq modules ajoutaient après coup : textes lisibles (LEGIBLE), petit écran (NARROW), titres et étiquettes (CALM),
//  boutons sans halo (QUIET), papier blanc à l'impression (PAPER), et les tuiles de chiffres à zéro masquées (ZERO).
//  Les capitales espacées et les tirets longs sont corrigés dans les sources (tools/capitales.py, tools/tirets.js) : plus rien n'est réécrit à l'écran.
// =====================================================================
(function () {
    if (window.XBASE) return; window.XBASE = 1;
    const add = (id, css) => { const s = document.createElement('style'); s.id = id; s.textContent = css; (document.head || document.documentElement).appendChild(s); };
    const APPB = typeof XIII_APP !== 'undefined' ? XIII_APP : '';
    if (APPB !== 'echanges') {
        // ---------- textes lisibles sur chaque fond, contour au clavier, zones tactiles ----------
        const css = '.xem-trio small,#xem-first p,#xem-syno p,.xem-h{color:color-mix(in srgb,var(--text-main,#eee) 74%,transparent)!important}' +
        '#xid-chip.empty span{opacity:1!important;font-style:italic;color:color-mix(in srgb,currentColor 82%,transparent)}' +
        '.xd-l{color:color-mix(in srgb,var(--accent-text,#f0b378) 72%,var(--text-main,#fff))!important}' +
        'body.xregie .xd-c,body.xregie #xh-pinhint,body.xregie #xh-nav,body.xregie section.phase,body.xregie #xd-dash>.xd-hd{background:#0b0000!important;background-image:none!important}' +
        'body.xregie .xd-c *,body.xregie #xh-pinhint,body.xregie #xh-pinhint *,body.xregie #xh-nav .xh-foot,body.xregie .phase-hint{color:#ff6a60!important}' +
        'html body.xregie,html body.xh.xregie{background:#000!important;background-image:none!important}' +
        '#xh-find,#xh-find span,#xh-find kbd,#xd-dash>.xd-hd b{color:color-mix(in srgb,var(--text-main,#eee) 76%,transparent)!important}' +
        'body.xterm #xh-nav,body.xterm #xh-nav .xh-foot{background:#000!important;background-image:none!important}body.xterm #xh-nav .xh-foot{color:#33ff66!important}';
        const touch = 'input[type=date]:focus,input[type=time]:focus,input:focus-visible,select:focus-visible,textarea:focus-visible,button:focus-visible,a:focus-visible,[role=button]:focus-visible{outline:2px solid var(--accent,#f0b378)!important;outline-offset:1px}@media (pointer:coarse){#xlib-tab{min-width:32px!important}#xoff button,#xau-chip button{min-height:34px!important;padding-top:6px!important;padding-bottom:6px!important}}';
        add('xbase-lisible', css + touch);
        // ---------- barre du haut sur petit écran ----------
        const B = '#top-bar [class$="-brand"],#top-bar .brand,#top-bar .app-title';
    const etroit = '@media (max-width:700px){' +
        '#top-bar .ct-sub,#top-bar [class$="-brand"] small,#top-bar #xb-brand{display:none!important}' +
        B.split(',').map(s => s + '{flex:none!important;white-space:nowrap!important;max-width:none!important}').join('') +
        '#top-bar [class$="-brand"] input{max-width:120px!important}' +
        '#top-bar{overflow-x:auto!important;overflow-y:hidden!important;scrollbar-width:none;flex-wrap:nowrap!important;height:auto!important;min-height:48px;gap:8px}' +
        '#top-bar::-webkit-scrollbar,#toolbar::-webkit-scrollbar{display:none}' +
        '#top-bar>div,#top-bar>span{flex:none!important}#top-bar>div{flex-wrap:nowrap!important}' +
        '#toolbar{overflow-x:auto!important;flex-wrap:nowrap!important;scrollbar-width:none}#toolbar>*{flex:none}}';
        add('xbase-etroit', etroit);
        // ---------- titres, filigrane et étiquettes : tailles et graisses ----------
        add('xbase-titres', '.fld>span{font-size:12px!important}' +
        // filigrane : le grand titre gris de 40 px devient une ligne de titre lisible (phase C)
        'html body #ui-watermark #ui-title{font-size:20px!important;font-weight:650!important;letter-spacing:.06em!important;text-shadow:none!important;color:var(--text-dim,#9aa0a6)!important;opacity:1;line-height:1.2!important;margin-bottom:2px!important}html body #ui-watermark #ui-subtitle{color:var(--text-dim,#9aa0a6)!important;text-shadow:none!important;font-size:13px!important;letter-spacing:0!important}html body #ui-watermark::before{display:none!important}' +
        // Sobre et Win 11 effaçaient le titre comme un filigrane : dans les outils à en-tête, c'est le nom du projet, il se lit
        'html body:not(#xs0):not(#xs1):not(#xs2):not(#xs3) #ws-head #ui-title,html body:not(#xs0):not(#xs1):not(#xs2):not(#xs3) #ws-head #ui-title *,html body:not(#xs0):not(#xs1):not(#xs2):not(#xs3) #ws-head #ui-subtitle{color:var(--text-dim,#9aa0a6)!important;-webkit-text-fill-color:currentColor!important}' +
        // titres de partie et étiquettes de chiffres : casse normale, 12-13 px, plus de capitales espacées (phase C)
        '.xem-h,.sub-h,#lib-cat-title,.lib-cat,.lib-sec,.ml-h,.cat-h,.sb-h,.src-h,.cv-type,span.tag,span.ttl,#ws-stats span,#ws-stats small,#ws-stats b,.kp small,.kp span{letter-spacing:.01em!important}' +
        '.xem-h,.sub-h,#lib-cat-title,.lib-cat,.lib-sec,.ml-h,.cat-h,.sb-h,.src-h{font-size:13px!important;font-weight:600!important}');
        // ---------- papier blanc à l'impression ----------
        const T = { 'bg-main': '#fff', 'bg-panel': '#fff', 'bg-panel-alt': '#f6f6f6', 'bg-header': '#eee', 'bg-menu': '#fff', 'bg-input': '#fff', 'bg-topbar': '#fff', 'text-main': '#111', 'text-muted': '#444', 'text-dim': '#555', 'border-color': '#ccc', 'border-soft': '#ddd', 'accent-text': '#b8651f', 'row-alt': '#fafafa', 'ok': '#2e7d32', 'xlamp': 'none', 'xh-lamp': 'none' };
    const vars = Object.keys(T).map(k => '--' + k + ':' + T[k] + '!important').join(';');
        add('xbase-papier', '@media print{@page{background:#fff}html:root,html:root body,html:root body[class]{color-scheme:light!important;background:#fff!important;' + vars + '}' +
        // les lignes de tableau peintes par le thème reviennent au papier ; pastilles et bandeaux de couleur ne sont pas touchés
        'html:root body .sh-table,html:root body .sh-table thead,html:root body .sh-table tbody,html:root body .sh-table tr,html:root body .sh-table tr:not(.ko):not(.band) td,html:root body .sh-table th{background-color:transparent!important;background-image:none!important}' +
        'html:root body .sh-table tfoot td,html:root body .sh-table tr.tot td,html:root body .sh-table tr.total td{background-color:#f1f1f1!important;font-weight:600}}');
        // ---------- moins d'effets : ni halo ni dégradé hors du thème Glow ----------
        add('xbase-calme', [
        'h1>.xemo:first-child,h2>.xemo:first-child,h3>.xemo:first-child{display:none!important}',
        'body:not(.xglow):not(.xglowc) #top-bar .btn-active:not(#_q),body:not(.xglow):not(.xglowc) #toolbar .btn-active,body:not(.xglow):not(.xglowc) #top-bar button.active,body:not(.xglow):not(.xglowc) #toolbar button.active,body:not(.xglow):not(.xglowc) .btn-active{background:rgba(240,180,41,.16)!important;box-shadow:none!important}',
        'body:not(.xglow):not(.xglowc) #snap-toggle-btn,body:not(.xglow):not(.xglowc) #legend-btn,body:not(.xglow):not(.xglowc) #snap-btn,body:not(.xglow):not(.xglowc) #xtop-exp,body:not(.xglow):not(.xglowc) #xtop-exp:hover,body:not(.xglow):not(.xglowc) #top-bar button:hover,body:not(.xglow):not(.xglowc) #toolbar button:hover{box-shadow:none!important}',
        // bouton principal (Exporter…) : orange uni, sans dégradé ni halo
        'body:not(.xglow):not(.xglowc) .xgl-pri:not(#_q):not(#_q),body:not(.xglow):not(.xglowc) .xgl-pri:not(#_q):not(#_q):hover{background:#f0b429!important;box-shadow:none!important}'
    ].join(''));
    }
    // ---------- tuiles de chiffres toutes à zéro : masquées tant qu'il n'y a rien à compter ----------
    if (APPB === 'espace') return;
    add('xbase-zero', '.xzero{display:none!important}');
    function check() {
        document.querySelectorAll('#ws-stats,.kp').forEach(box => {
            // valeurs = feuilles du DOM dont le texte commence par un chiffre (« 0 o », « 0/0 », « 0,0 kg ») ; les libellés (« total 3 copies », « J1 ») sont ignorés
            const vals = [...box.querySelectorAll('*')].filter(e => e.children.length === 0 && /^\s*[-–]?\d/.test(e.textContent)).map(e => e.textContent.trim().match(/^[-–]?[\d.,/: ]+/)[0]);
            if (!vals.length) return;
            box.classList.toggle('xzero', vals.every(v => !/[1-9]/.test(v)));
        });
    }
    let t; const run = () => { clearTimeout(t); t = setTimeout(check, 150); };
    const go = () => { check(); new MutationObserver(run).observe(document.body, { childList: true, subtree: true, characterData: true }); };
    if (document.body) go(); else document.addEventListener('DOMContentLoaded', go);
})();

} catch (e) { setTimeout(function () { throw e; }); } }
/* suite-statbar.js */ { try {
// SUITE XIII — saison 7, phase C « Barre d'état unique en bas » (ordinateur, outils seulement).
// Une seule barre fine en bas de l'écran regroupe ce qui flottait sur le plan de travail :
//   à gauche  l'état de l'enregistrement (« Enregistré à 14:32 · dans ce navigateur », « hors ligne ») ;
//             le crédit, qui était posé en italique sur le plan, reste dans le pied du panneau Paramètres ;
//   au milieu  les messages qui attendent une réponse (sauvegarde, hors ligne, suppression à annuler, résumé du jour) : un seul à la fois,
//             le plus urgent d'abord, au lieu de bandeaux posés sur le plan ;
//   à droite  l'horloge, l'échelle et le zoom de l'outil (#zoom-controls), puis le bouton Paramètres (#xs-gear).
// Les éléments sont déplacés tels quels dans la barre : leurs actions et raccourcis ne changent pas.
// Tout ce qui était collé au bas de l'écran (bandeau de sauvegarde, barre des niveaux PLANO, sélection du
// catalogue, messages…) remonte de la hauteur de la barre ; les zones qui défilent gagnent une marge en bas.
// Sous 700 px de large (fenêtre étroite), rien ne change.
(() => {
    if (window.XSTAT) return; window.XSTAT = 1;
    // outil ouvert dans un autre (PLANNO dans CALENDRIER…) : la barre de la page principale suffit
    if (/^(ludo|index)$/.test(window.XIII_APP || '')) return; // l'accueil a déjà Réglages dans son menu ; // le jeu garde son écran plein
    // …mais un onglet de la suite (espace.html) est l'usage normal : la barre y est
    try { if (/[?&]embed=1/.test(location.search) || (window.top !== window && !/espace(\.html)?$/.test(window.parent.location.pathname))) return; } catch (e) { return; }
    const H = 30;
    const css = document.createElement('style'); css.id = 'xstat-css';
    css.textContent = [
        '#xstat{position:fixed;left:0;right:0;bottom:0;height:' + H + 'px;z-index:990;display:flex;align-items:center;gap:10px;padding:0 10px 0 14px;box-sizing:border-box;',
        'background:var(--bg-panel,var(--panel,#1b1b1d));border-top:1px solid var(--border,rgba(255,255,255,.10));color:var(--text-dim,#9aa0a6);font:12px/1 Inter,system-ui,sans-serif}',
        '#xstat-l{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:11.5px;opacity:.8}',
        '#xstat-r{display:flex;align-items:center;gap:8px;height:100%}',
        '#xstat .xstat-sep{width:1px;height:16px;background:var(--border,rgba(255,255,255,.14))}',
        // messages : une ligne dans la barre, jamais sur le plan de travail
        '#xstat-m{flex:0 1 auto;min-width:0;display:flex;align-items:center;height:100%}#xstat-m:empty{display:none}#xstat:has(#xstat-m>:not(.xm-wait)) #xstat-l{display:none}#xstat:has(#xstat-m>:not(.xm-wait)) #xstat-m{flex:1}',
        'html body #xstat #xstat-m>*{position:static!important;inset:auto!important;transform:none!important;display:flex!important;flex-wrap:nowrap!important;align-items:center;gap:8px;min-width:0;max-width:100%!important;width:auto!important;height:' + H + 'px;padding:0!important;margin:0!important;border:0!important;border-radius:0!important;background:none!important;box-shadow:none!important;backdrop-filter:none!important;color:var(--text-main,#eee)!important;font:12px/1 Inter,system-ui,sans-serif!important;white-space:nowrap;overflow:hidden;animation:none!important}',
        'html body #xstat #xstat-m>.xm-wait{display:none!important}#xstat-m>*::before{content:"";flex:none;width:7px;height:7px;border-radius:50%;background:#f0b429}#xstat-m br,#xstat-m small{display:none!important}#xstat-m svg{width:13px!important;height:13px!important;flex:none}',
        'html body #xstat #xstat-m button{flex:none;height:22px!important;min-height:0!important;padding:0 9px!important;margin:0!important;border-radius:6px!important;font:500 12px/1 Inter,system-ui,sans-serif!important;box-shadow:none!important}',
        'html body #xstat #xud button{border:1px solid rgba(240,180,41,.7)!important;background:rgba(240,180,41,.14)!important;color:var(--text-main,#eee)!important}',
        // zoom, horloge, échelle : en ligne, compacts
        '#xstat #zoom-controls{position:static!important;inset:auto!important;transform:none!important;display:flex!important;align-items:center;gap:6px;height:' + H + 'px;padding:0!important;margin:0!important;background:none!important;border:0!important;box-shadow:none!important;backdrop-filter:none!important;width:auto!important}',
        '#xstat #zoom-controls button{width:24px!important;height:22px!important;min-width:0!important;min-height:0!important;padding:0!important;font-size:12px!important;line-height:1!important;border-radius:5px!important;box-shadow:none!important}',
        '#xstat #zoom-controls .xemo-i{width:13px;height:13px}',
        '#xstat #zoom-level{font-size:12px!important;min-width:38px;text-align:center;text-shadow:none!important}',
        '#xstat #clock,#xstat [id^=clock]{display:flex!important;align-items:baseline;gap:6px;text-shadow:none!important;margin:0 4px 0 0!important}',
        '#xstat #clock *{text-shadow:none!important}',
        '#xstat #clock small,#xstat #clock .lbl{font-size:10.5px!important;opacity:.75}',
        '#xstat #clock-t,#xstat #clock b,#xstat #clock strong{font-size:13px!important}',
        '#xstat #scale-bar{position:static!important;transform:none!important;text-shadow:none!important;height:22px;display:flex;align-items:center;gap:6px;margin:0!important;padding:0!important}',
        '#xstat #scale-bar *{text-shadow:none!important}',
        '#xstat #dev-credit,#dev-credit{display:none!important}',
        // Paramètres : petit bouton de barre
        '#xstat #xs-gear{position:static!important;inset:auto!important;width:26px!important;height:24px!important;min-width:0!important;border-radius:6px!important;box-shadow:none!important;transform:none!important;margin:0!important;display:flex!important;align-items:center;justify-content:center;font-size:14px!important;background:transparent!important;border:1px solid transparent!important}',
        '#xstat #xs-gear:hover{border-color:var(--border,rgba(255,255,255,.18))!important;background:rgba(255,255,255,.05)!important}',
        '#xstat #xs-gear .xemo-i,#xstat #xs-gear svg{width:15px!important;height:15px!important}',
        // panier : dans la barre, à côté de Paramètres (il flottait au bord droit, sur les croix « supprimer » et sur les fenêtres)
        'html body #xstat #xt-tab{position:static!important;inset:auto!important;writing-mode:horizontal-tb!important;display:flex;align-items:center;justify-content:center;gap:4px;width:auto!important;min-width:26px!important;height:24px!important;min-height:0!important;padding:0 6px!important;margin:0!important;border:1px solid transparent!important;border-radius:6px!important;background:transparent!important;box-shadow:none!important;transform:none!important;font-size:14px!important}',
        'html body #xstat #xt-tab:hover{border-color:var(--border,rgba(255,255,255,.18))!important}#xstat #xt-tab::after{margin:0!important}#xstat #xt-tab svg{width:15px!important;height:15px!important}',
        'html.xstat .toast,html.xstat #toast,html.xstat .xtoast{margin-bottom:' + H + 'px}',
        '@media print{#xstat{display:none!important}}'
    ].join('');

    function lift(only) {
        const IH = innerHeight, bar = document.getElementById('xstat');
        // parcours limité aux 4 premiers niveaux (calques, barres et zones de travail y sont tous) : reste léger
        const L = [], walk = (n, d) => { for (const c of n.children) { L.push(c); if (d < 4) walk(c, d + 1); } };
        if (only) only.forEach(n => { if (n.nodeType === 1) { L.push(n); walk(n, 3); } }); else walk(document.body, 1);
        for (const e of L) {
            if (e.dataset.xsb || bar.contains(e)) continue;
            const s = getComputedStyle(e);
            if (s.display === 'none') continue;
            const pos = s.position;
            if (pos !== 'fixed' && pos !== 'absolute' && !(s.overflowY === 'auto' || s.overflowY === 'scroll')) continue;
            const r = e.getBoundingClientRect();
            if (r.width < 8 || r.height < 8 || r.bottom < IH - 44 || r.top > IH) continue;
            // zones qui défilent jusqu'au bas de l'écran : marge en bas pour voir la dernière ligne
            if (pos !== 'fixed' && pos !== 'absolute') {
                if (r.height > 160 && r.bottom >= IH - 2 && e.scrollHeight > e.clientHeight + 4) { e.dataset.xsb = 's'; e.style.paddingBottom = (parseFloat(s.paddingBottom) + H) + 'px'; }
                continue;
            }
            // calques plein écran (fenêtres, voiles) : ils couvrent tout, barre comprise
            if (r.width > innerWidth * .8 && r.height > IH * .8) continue;
            if (pos === 'absolute') { const op = e.offsetParent; if (op && op !== document.body && op.getBoundingClientRect().bottom < IH - 2) continue; }
            const b = s.bottom;
            if (!/px$/.test(b)) continue;
            const v = parseFloat(b);
            if (v > 40 || v < -2) continue;
            e.dataset.xsb = '1';
            e.style.setProperty('bottom', (v + H) + 'px', 'important');
        }
    }

    function build() {
        if (innerWidth < 700 || document.getElementById('xstat')) return;
        const gear = document.getElementById('xs-gear');
        if (!gear) return;
        document.head.appendChild(css);
        document.documentElement.classList.add('xstat');
        const bar = document.createElement('div'); bar.id = 'xstat'; bar.setAttribute('role', 'status'); bar.setAttribute('aria-label', 'Barre d\'état');
        bar.dataset.xnodock = '1';
        const l = document.createElement('div'); l.id = 'xstat-l';
        const hm = d => String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
        let at = null; const t0 = Date.now();
        const say = () => { l.textContent = (at ? 'Enregistré à ' + hm(at) : 'Enregistré dans ce navigateur') + (at ? ' · dans ce navigateur' : '') + (navigator.onLine ? '' : ' · hors ligne'); };
        // chaque écriture de données de l'outil met l'heure à jour (pas les réglages d'affichage ni les aides vues)
        try { const S = Storage.prototype, set = S.setItem; S.setItem = function (k, v) { const r = set.apply(this, arguments); if (this === localStorage && Date.now() - t0 > 4000 && !/\.(ux|ctx|tip|tips|seen|last|ui|tour|help|dock|lib|win|theme)\b/i.test(k)) { at = new Date(); say(); } return r; }; } catch (e) { }
        addEventListener('online', say); addEventListener('offline', say); say();
        const r = document.createElement('div'); r.id = 'xstat-r';
        const m = document.createElement('div'); m.id = 'xstat-m';
        bar.append(l, m, r);
        const MSG = ['xud', 'xoff', 'xau-chip', 'xdg-t']; // par ordre d'urgence
        const msgs = () => { let on = false; MSG.forEach(id => { const e = document.getElementById(id); if (!e) return; if (e.parentElement !== m) m.appendChild(e); e.classList.toggle('xm-wait', on); if (!e.title) e.title = e.textContent.replace(/\s+/g, ' ').trim().slice(0, 200); on = true; }); };
        new MutationObserver(msgs).observe(m, { childList: true });
        document.body.appendChild(bar); msgs(); new MutationObserver(msgs).observe(document.body, { childList: true });
        const zc = document.getElementById('zoom-controls');
        if (zc) { r.appendChild(zc); const sp = document.createElement('span'); sp.className = 'xstat-sep'; r.appendChild(sp); }
        r.appendChild(gear);
        let k = 0; const tray = () => { const b = document.getElementById('xt-tab'); if (b) { if (b.parentElement !== r) r.insertBefore(b, gear); } else if (k++ < 30) setTimeout(tray, 200); }; tray();
        // au plus une passe par seconde (l'horloge change chaque seconde : pas de passe en continu)
        let t = 0, last = 0; const run = () => { if (t) return; t = setTimeout(() => { t = 0; last = Date.now(); lift(); }, Math.max(300, 1000 - (Date.now() - last))); };
        lift(); setTimeout(lift, 1200);
        // un bandeau qui apparaît (ajouté ou rendu visible) est remonté tout de suite, sans attendre la passe complète
        new MutationObserver(ms => { const now = []; for (const m of ms) { if (m.type === 'childList') m.addedNodes.forEach(n => { if (n.nodeType === 1 && n.parentElement === document.body) now.push(n); }); else if (m.target.parentElement === document.body) now.push(m.target); } if (now.length) requestAnimationFrame(() => lift(now)); run(); }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'hidden'] });
        addEventListener('resize', run);
    }
    // le bouton Paramètres est créé par le noyau : on attend qu'il existe
    let n = 0; const wait = () => { if (document.getElementById('xs-gear')) build(); else if (n++ < 40) setTimeout(wait, 150); };
    if (document.readyState === 'loading') addEventListener('DOMContentLoaded', wait); else wait();
})();

} catch (e) { setTimeout(function () { throw e; }); } }
/* suite-labels.js */ { try {
// =====================================================================
//  SUITE XIII — saison 7, phase C « Libellés visibles »
//  Dans la barre des outils, les boutons étaient en icônes seules (réglage « Réduire les animations »).
//  Les actions principales affichent maintenant leur nom à côté de l'icône :
//    • les onglets de l'outil (vues : Projecteurs, Univers DMX, Puissance…) ;
//    • l'action de création (Projecteur, Élément, Talent…) ;
//    • puis les autres outils de la barre, dans l'ordre, 9 noms au plus (la place vient du menu « Plus »).
//  Si la barre manque de place, les libellés partent en commençant par la fin : jamais de chevauchement.
//  Réglage ⚙️ « Libellés des actions principales » (décoché : icônes seules), pour toute la suite (clé xiii.ux.labels).
// =====================================================================
(function () {
    if (window.XLABELS) return;
    const K = 'xiii.ux.labels', R = document.documentElement;
    const on = () => { try { return localStorage.getItem(K) !== '0'; } catch (e) { return true; } };
    const st = document.createElement('style'); st.id = 'xlabels-css';
    st.textContent = 'html.xlabels #toolbar button.xlbl:not(.xlbl-off) .btn-label{display:inline!important}' +
        'html.xlabels #toolbar button.xlbl:not(.xlbl-off){padding-left:10px!important;padding-right:11px!important;width:auto!important;min-width:0!important}' +
        'html.xlabels #toolbar button.xlbl:not(.xlbl-off) .btn-icon{margin-right:6px!important}' +
        'html.xlabels #toolbar button.xlbl:not(.xlbl-off) .btn-label{font-size:12.5px;white-space:nowrap;max-width:none!important;opacity:1!important;margin-left:0!important;overflow:visible!important}';
    // un intitulé (« Projet ») tient sur une ligne : sinon sa hauteur changeait la mesure, donc les boutons nommés, d'un chargement à l'autre
    st.textContent += 'html.xlabels #toolbar label,html.xlabels #toolbar label>span,html.xlabels #toolbar .xpj-lab{white-space:nowrap}';
    (document.head || R).appendChild(st);

    const SKIP = /^(catalogue|focus|propriétés|magnétisme|légende|présentation|annuler|rétablir|plus)$/i;
    const lab = b => ((b.querySelector('.btn-label') || {}).textContent || '').replace(/\s+/g, ' ').trim();
    const vis = b => b.offsetParent && !b.disabled && getComputedStyle(b).display !== 'none';
    function pick(tb) {
        const all = [...tb.querySelectorAll('button')].filter(b => vis(b) && lab(b) && b.querySelector('.btn-icon'));
        const views = all.filter(b => b.dataset.view);
        let P = [];
        if (views.length) {
            const first = all.indexOf(views[0]);
            const add = all.slice(0, first).find(b => !SKIP.test(lab(b)) && /^(ajouter|nouve|créer|\+)/i.test((b.title || '') + ' ' + lab(b)));
            P = views.concat(add ? [add] : []); // les onglets d'abord : ce sont eux qu'on cherche du regard
            P = P.concat(all.filter(b => P.indexOf(b) < 0 && !SKIP.test(lab(b)))).slice(0, Math.max(P.length, 9));
        } else P = all.filter(b => !SKIP.test(lab(b))).slice(0, 9);
        return P;
    }
    const over = r => r.scrollWidth > r.clientWidth + 1 || [...r.children].some(c => { if (c.scrollWidth <= c.clientWidth + 1) return false; const o = getComputedStyle(c).overflowX; return o !== 'auto' && o !== 'scroll'; });
    let P = [];
    function fit() {
        const tb = document.getElementById('toolbar');
        R.classList.toggle('xlabels', on() && innerWidth >= 700);
        if (!tb || !R.classList.contains('xlabels')) return;
        // la barre repart toujours du même état : espacement normal (XFIT la resserrait avant ou après nous, et le choix changeait d'un chargement à l'autre)
        [1, 2, 3, 4, 5].forEach(k => tb.classList.remove('xfit' + k)); tb.classList.add('xfit');
        P.forEach(b => b.classList.remove('xlbl', 'xlbl-off'));
        P = pick(tb); P.forEach(b => b.classList.add('xlbl'));
        // on allume les libellés un à un ; dès que la barre déborde ou qu'un champ (nom du projet, heure…) est écrasé,
        // celui-ci et les suivants restent en icône
        P.forEach(b => b.classList.add('xlbl-off'));
        const F = [...tb.querySelectorAll('input,select,label,span')].filter(e => !e.closest('button') && e.offsetWidth && !e.querySelector('input,select,button') && (/^(INPUT|SELECT)$/.test(e.tagName) || /[a-zà-ÿ]{3}/i.test(e.textContent))) /* un intitulé qui contient son champ rétrécit avec lui : seul le champ compte ; une icône seule n'est pas un texte */;
        const base = F.map(e => [e.offsetWidth, e.offsetHeight]);
        // un champ peut céder de la place : 110 px au moins pour un nom, même long (sinon le choix dépendait du nom déjà arrivé ou non), 70 px pour une heure ; un texte ne doit ni rétrécir ni passer sur deux lignes
        const squeezed = () => over(tb) || F.some((e, k) => /^(INPUT|SELECT)$/.test(e.tagName) ? (e.offsetWidth < base[k][0] - 3 && (/^(text|search|)$/.test(e.type || '') && e.tagName === 'INPUT' ? e.offsetWidth < 110 : e.offsetWidth < 70 || e.scrollWidth > e.clientWidth + 1)) : (e.offsetWidth < base[k][0] - 3 || e.offsetHeight > base[k][1] + 3));
        // les onglets vont ensemble : tous nommés ou aucun (un seul onglet nommé passerait pour l'onglet actif)
        const V = P.filter(b => b.dataset.view), O = P.filter(b => !b.dataset.view);
        if (V.length) { V.forEach(b => b.classList.remove('xlbl-off')); if (squeezed()) { tb.classList.add('xfit1'); if (squeezed()) { V.forEach(b => b.classList.add('xlbl-off')); tb.classList.remove('xfit1'); } } } // un cran plus serré avant de renoncer aux noms des onglets
        for (const b of O) { b.classList.remove('xlbl-off'); if (squeezed()) { b.classList.add('xlbl-off'); break; } }
        if (!over(tb)) tb.__xfs = tb.clientWidth + '|' + [...tb.querySelectorAll('button,select,input')].filter(x => x.offsetWidth).length + '|' + (tb.textContent || '').length; // même signature que XFIT : il n'y revient que si la barre change
        const i = document.querySelector('[data-xlabels]'); if (i) i.checked = on();
    }
    function row() {
        const pan = document.getElementById('xs-panel'); if (!pan || pan.querySelector('[data-xlabels]')) return;
        const ref = pan.querySelector('[data-xred]'), after = ref && ref.closest('.xs-f'); if (!after) return;
        const d = document.createElement('div'); d.className = 'xs-f';
        d.innerHTML = '<label>Libellés des actions principales<small>Les onglets et l’action principale de chaque outil affichent leur nom à côté de l’icône. Décoché : icônes seules. Pour toute la suite.</small></label><div class="xs-c"><label class="xs-sw"><input type="checkbox" data-xlabels' + (on() ? ' checked' : '') + '><span></span></label></div>';
        d.querySelector('input').onchange = e => { try { localStorage.setItem(K, e.target.checked ? '1' : '0'); } catch (x) { } fit(); };
        after.after(d);
    }
    let t = 0; const later = (ms) => { clearTimeout(t); t = setTimeout(fit, ms || 400); };
    addEventListener('resize', () => later(300));
    addEventListener('storage', e => { if (e.key === K) fit(); });
    const go = () => {
        // tôt et vite : le choix est fait avant que la page apparaisse (le rideau d'ouverture attend 200 ms sans changement)
        later(150); try { document.fonts.ready.then(() => later(120)); } catch (e) { }
        // dernier passage quand tout est en place (exemple ou projet chargé, polices, menu « Plus ») : le choix final est toujours le même
        const fin = () => { setTimeout(fit, 1500); setTimeout(fit, 4000); }; if (document.readyState === 'complete') fin(); else addEventListener('load', fin);
        new MutationObserver(ms => {
            if (document.getElementById('xs-panel')) row();
            // boutons ajoutés ou retirés dans la barre (changement d'onglet, mode…) : on refait le choix
            if (ms.some(m => m.type === 'childList' && m.target.closest && m.target.closest('#toolbar'))) later(performance.now() < 3000 ? 120 : 400);
        }).observe(document.body, { childList: true, subtree: true });
    };
    if (document.body) go(); else addEventListener('DOMContentLoaded', go);
    window.XLABELS = { fit };
})();

} catch (e) { setTimeout(function () { throw e; }); } }
/* suite-rowinsp.js */ if (["lumo", "sono", "transporto"].indexOf(XIII_APP) >= 0) { try {
// =====================================================================
//  SUITE XIII — saison 7, phase C « Tableaux lisibles » (LUMO, SONO, TRANSPORTO)
//  Les tableaux étaient une grille de champs encadrés : tout avait l'air d'un formulaire.
//  • Lecture : les cellules se lisent comme du texte ; le cadre du champ revient au survol de la ligne
//    et pendant la saisie (on peut toujours corriger directement dans le tableau).
//  • Édition : ▤ Propriétés (ou la touche I) ouvre un panneau à droite avec tous les champs de la ligne choisie,
//    nommés comme les colonnes. Cliquer une ligne la choisit. Chaque champ du panneau écrit dans le tableau
//    (mêmes calculs, même enregistrement, même annulation) : rien ne change dans les données.
// =====================================================================
(function () {
    if (window.XROWINSP) return;
    const APP = window.XIII_APP || '', K = 'xiii.rowinsp.' + APP, W = 340, $ = id => document.getElementById(id);
    const open = () => { try { return localStorage.getItem(K) === '1'; } catch (e) { return false; } };
    const css = document.createElement('style'); css.id = 'xri-css';
    const Q = '.sv table.pt td ';
    css.textContent =
        // lecture : champs sans cadre ni fond, indices (placeholder) masqués tant qu'on ne survole pas la ligne
        Q + 'input:not([type=checkbox]):not([type=radio]),' + Q + 'select{background:transparent!important;border-color:transparent!important;box-shadow:none!important;transition:border-color .12s,background .12s}' +
        Q + 'select{appearance:none;-webkit-appearance:none;background-image:none!important}' +
        Q + 'input::placeholder{color:transparent!important}' + Q + 'input:not(:focus){text-overflow:ellipsis}' +
        '.sv table.pt tr:hover td input:not([type=checkbox]),.sv table.pt tr:hover td select,.sv table.pt tr.xri-sel td input:not([type=checkbox]),.sv table.pt tr.xri-sel td select{border-color:var(--border,rgba(255,255,255,.14))!important}' +
        '.sv table.pt tr:hover td input::placeholder,.sv table.pt tr.xri-sel td input::placeholder{color:var(--text-dim,#777)!important}' +
        Q + 'input:not([type=checkbox]):focus,' + Q + 'select:focus{background:var(--bg-input,rgba(0,0,0,.35))!important;border-color:var(--accent,#f0b429)!important}' +
        '.sv table.pt tr:hover td select,.sv table.pt td select:focus{appearance:auto;-webkit-appearance:auto}' +
        '.sv table.pt tr.xri-sel>td{background:rgba(240,180,41,.07)}.sv table.pt tr.xri-sel>td:first-child{box-shadow:inset 2px 0 0 var(--accent,#f0b429)}' +
        // panneau Propriétés
        '#xri{position:fixed;right:0;width:' + W + 'px;z-index:60;display:none;flex-direction:column;background:var(--bg-panel,#232325);border-left:1px solid var(--border,rgba(255,255,255,.1));color:var(--text-main,#eee);font:12.5px/1.35 Inter,system-ui,sans-serif}' +
        'html.xri-on #xri{display:flex}html.xri-on #xt-tab{left:auto!important;right:' + W + 'px!important}html.xri-on .sv{margin-right:' + W + 'px!important}' +
        '#xri-h{display:flex;align-items:center;gap:8px;padding:10px 12px 9px 14px;border-bottom:1px solid var(--border,rgba(255,255,255,.08))}' +
        '#xri-h b{flex:1;min-width:0;font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#xri-h small{display:block;font-weight:600;font-size:10.5px;color:var(--text-dim,#999);letter-spacing:.06em}' +
        '#xri-x{width:26px;height:26px;border-radius:6px;border:1px solid transparent;background:none;color:inherit;cursor:pointer;font-size:15px}#xri-x:hover{border-color:var(--border,rgba(255,255,255,.18))}' +
        '#xri-b{flex:1;overflow:auto;padding:10px 14px 16px}' +
        '#xri-b .xri-f{display:grid;grid-template-columns:110px 1fr;align-items:center;gap:8px;margin:0 0 7px}' +
        '#xri-b .xri-f>span{color:var(--text-dim,#aaa);font-size:12px}' +
        '#xri-b input:not([type=checkbox]),#xri-b select{width:100%;box-sizing:border-box;min-height:30px;padding:4px 8px;border-radius:6px;border:1px solid var(--border,rgba(255,255,255,.14));background:var(--bg-input,rgba(0,0,0,.3));color:inherit;font:inherit}' +
        '#xri-b input:focus,#xri-b select:focus{outline:none;border-color:var(--accent,#f0b429)}' +
        '#xri-b input[type=checkbox]{width:18px;height:18px;accent-color:var(--accent,#f0b429);justify-self:start}' +
        '#xri-a{display:flex;gap:6px;margin-top:12px;padding-top:10px;border-top:1px solid var(--border,rgba(255,255,255,.08))}' +
        '#xri-a button{flex:1;min-height:30px;border-radius:6px;border:1px solid var(--border,rgba(255,255,255,.16));background:none;color:inherit;font:inherit;cursor:pointer}#xri-a button:hover{background:rgba(255,255,255,.05)}' +
        '#xri-e{color:var(--text-dim,#999);padding:18px 4px;line-height:1.5}' +
        '@media print{#xri{display:none!important}html.xri-on .sv{margin-right:0!important}}';
    document.head.appendChild(css);

    let sel = null; // identifiant de la ligne choisie : [attribut, valeur]
    const idOf = tr => { for (const a of ['data-f', 'data-r', 'data-p', 'data-id']) if (tr.hasAttribute(a)) return [a, tr.getAttribute(a)]; return null; };
    const rowEl = () => { if (!sel) return null; return document.querySelector('.sv table.pt tr[' + sel[0] + '="' + CSS.escape(sel[1]) + '"]'); };
    const ctrls = tr => [...tr.querySelectorAll('input,select,textarea')].filter(e => e.type !== 'hidden');
    function head(tr, td) {
        const t = tr.closest('table'), i = [...tr.children].indexOf(td), hr = t && ((t.tHead && t.tHead.rows[0]) || t.querySelector('tr:has(> th)')), th = hr && hr.children[i];
        return (th && th.textContent.trim()) || '';
    }
    function panel() {
        let p = $('xri'); if (p) return p;
        p = document.createElement('aside'); p.id = 'xri'; p.dataset.xnodock = '1'; p.dataset.xsb = '1'; p.setAttribute('aria-label', 'Propriétés de la ligne');
        p.innerHTML = '<div id="xri-h"><b><small>PROPRIÉTÉS</small><span id="xri-t">—</span></b><button id="xri-x" title="Fermer (I)" aria-label="Fermer">✕</button></div><div id="xri-b"></div>';
        document.body.appendChild(p);
        $('xri-x').onclick = () => toggle(false);
        place(); return p;
    }
    function place() {
        const p = $('xri'); if (!p) return;
        const tb = $('toolbar') || $('top-bar'), top = tb ? Math.round(tb.getBoundingClientRect().bottom) : 96;
        const bar = $('xstat'); p.style.top = top + 'px'; p.style.bottom = (bar ? bar.offsetHeight : 0) + 'px';
    }
    function fill() {
        const b = $('xri-b'); if (!b || !document.documentElement.classList.contains('xri-on')) return;
        const tr = rowEl();
        document.querySelectorAll('.sv table.pt tr.xri-sel').forEach(r => { if (r !== tr) r.classList.remove('xri-sel'); });
        if (!tr) { if (b.dataset.key === '-') return; b.dataset.key = '-'; $('xri-t').textContent = 'Aucune ligne choisie'; b.innerHTML = '<div id="xri-e">Cliquez une ligne du tableau : ses champs s’affichent ici, nommés comme les colonnes.</div>'; return; }
        tr.classList.add('xri-sel');
        const C = ctrls(tr);
        const ti = (C.find(c => c.type !== 'checkbox' && c.value) || {}).value || 'Ligne';
        if ($('xri-t').textContent !== ti) $('xri-t').textContent = ti;
        // même ligne, mêmes champs : on met seulement les valeurs à jour (sauf le champ en cours de saisie)
        const key = sel.join('=') + '#' + C.length, act = document.activeElement && b.contains(document.activeElement) ? document.activeElement.dataset.xri : null;
        if (b.dataset.key === key) {
            C.forEach((c, i) => { const pr = b.querySelector('[data-xri="' + i + '"]'); if (!pr || String(i) === act) return; if (c.type === 'checkbox') pr.checked = c.checked; else pr.value = c.value; });
            return;
        }
        b.innerHTML = ''; b.dataset.key = key;
        C.forEach((c, i) => {
            const td = c.closest('td'), lab = head(tr, td) || c.getAttribute('aria-label') || c.title || c.placeholder || c.dataset.k || 'Champ';
            const f = document.createElement('label'); f.className = 'xri-f';
            const s = document.createElement('span'); s.textContent = lab; f.appendChild(s);
            let pr;
            if (c.tagName === 'SELECT') { pr = document.createElement('select'); pr.innerHTML = c.innerHTML; pr.value = c.value; }
            else if (c.tagName === 'TEXTAREA') { pr = document.createElement('textarea'); pr.value = c.value; }
            else { pr = document.createElement('input'); pr.type = c.type || 'text'; ['min', 'max', 'step', 'placeholder'].forEach(a => { if (c.hasAttribute(a)) pr.setAttribute(a, c.getAttribute(a)); }); if (c.type === 'checkbox') pr.checked = c.checked; else pr.value = c.value; }
            if (c.getAttribute('list')) { pr.setAttribute('list', c.getAttribute('list')); }
            pr.dataset.xri = i;
            const push = ev => {
                const real = ctrls(rowEl() || tr)[i]; if (!real) return;
                if (real.type === 'checkbox') real.checked = pr.checked; else real.value = pr.value;
                real.dispatchEvent(new Event('input', { bubbles: true }));
                if (ev.type === 'change') real.dispatchEvent(new Event('change', { bubbles: true }));
            };
            pr.addEventListener(c.type === 'checkbox' || c.tagName === 'SELECT' ? 'change' : 'input', push);
            if (c.type !== 'checkbox' && c.tagName !== 'SELECT') pr.addEventListener('change', push);
            f.appendChild(pr); b.appendChild(f);
        });
        // actions de la ligne (dupliquer, supprimer…) : mêmes boutons que dans le tableau
        const A = [...tr.querySelectorAll('button')].filter(x => x.offsetParent);
        if (A.length) {
            const a = document.createElement('div'); a.id = 'xri-a';
            A.forEach(x => { let t = (x.title || x.getAttribute('aria-label') || x.textContent || '').trim(); const glyph = (x.textContent || '').trim(); if (x.hasAttribute('data-del') || (/^[✕×x✖]$/i.test(glyph) && (!x.title || /^fermer$/i.test(x.title)))) t = 'Supprimer'; /* la croix d'une ligne supprime : le titre « Fermer » posé automatiquement serait trompeur */ if (!t) return; const n = document.createElement('button'); n.textContent = t.split(/ : | [—·] | \(/)[0].slice(0, 28); n.title = t; n.onclick = () => { const r = rowEl(); const y = r && [...r.querySelectorAll('button')].filter(z => z.offsetParent)[A.indexOf(x)]; if (y) y.click(); setTimeout(fill, 120); }; a.appendChild(n); });
            b.appendChild(a);
        }
    }
    function toggle(v) {
        const on = v == null ? !document.documentElement.classList.contains('xri-on') : v;
        try { localStorage.setItem(K, on ? '1' : '0'); } catch (e) { }
        document.documentElement.classList.toggle('xri-on', on);
        const btn = $('xri-btn'); if (btn) btn.classList.toggle('btn-active', on);
        if (on) { panel(); place(); if (!rowEl()) { const f = document.querySelector('.sv table.pt tr[data-f],.sv table.pt tr[data-r],.sv table.pt tr[data-p]'); if (f) sel = idOf(f); } fill(); }
        else document.querySelectorAll('.sv table.pt tr.xri-sel').forEach(r => r.classList.remove('xri-sel'));
        dispatchEvent(new Event('resize'));
    }
    function button() {
        const tb = $('toolbar'); if (!tb || $('xri-btn')) return;
        const ref = $('xfocus-btn');
        const b = document.createElement('button'); b.id = 'xri-btn'; b.title = 'Propriétés (I) : afficher / masquer le panneau de la ligne choisie';
        b.innerHTML = '<span class="btn-icon">▤</span><span class="btn-label">Propriétés</span>';
        b.onclick = () => toggle();
        if (ref && ref.parentNode) ref.after(b); else tb.appendChild(b);
        b.classList.toggle('btn-active', document.documentElement.classList.contains('xri-on'));
    }
    function init() {
        button();
        // choisir une ligne : clic n'importe où dans la ligne, ou entrée dans un de ses champs
        const pick = e => { const tr = e.target.closest && e.target.closest('.sv table.pt tr'); if (!tr || !ctrls(tr).length) return; const id = idOf(tr); if (!id) return; sel = id; fill(); };
        document.addEventListener('click', pick, true);
        document.addEventListener('focusin', pick);
        // le tableau se redessine après chaque saisie : on suit la même ligne
        let t = 0; new MutationObserver(ms => { if (ms.every(m => m.target.closest && m.target.closest('#xri,#xstat'))) return; clearTimeout(t); t = setTimeout(() => { button(); fill(); }, 80); }).observe(document.body, { childList: true, subtree: true });
        document.addEventListener('input', e => { if (e.target.closest && e.target.closest('.sv table.pt')) { clearTimeout(t); t = setTimeout(fill, 60); } });
        addEventListener('keydown', e => {
            if (e.key !== 'i' && e.key !== 'I' || e.ctrlKey || e.metaKey || e.altKey) return;
            const a = document.activeElement; if (a && (/^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName) || a.isContentEditable)) return;
            e.preventDefault(); toggle();
        });
        addEventListener('resize', place);
        if (open() && innerWidth >= 900) toggle(true);
    }
    if (document.readyState === 'loading') addEventListener('DOMContentLoaded', () => setTimeout(init, 300)); else setTimeout(init, 300);
    window.XROWINSP = { toggle, fill };
})();

} catch (e) { setTimeout(function () { throw e; }); } }
/* suite-undodel.js */ { try {
// SUITE XIII — saison 7, grand audit final (règle « action destructive ») :
// la croix d'une ligne de tableau supprimait sans rien dire. Désormais un message confirme ce qui a été supprimé,
// en le nommant, avec « Annuler » (le même retour arrière que Ctrl+Z / bouton Annuler de l'outil), pendant 6 s.
(() => {
    if (window.XUNDODEL) return; window.XUNDODEL = 1;
    const st = document.createElement('style');
    st.textContent = '#xud{position:fixed;left:50%;bottom:46px;transform:translateX(-50%);z-index:2000;display:flex;align-items:center;gap:12px;padding:9px 10px 9px 16px;border-radius:9px;background:var(--bg-panel,#2a2a2c);border:1px solid var(--border,rgba(255,255,255,.14));color:var(--text-main,#eee);font:13px/1.3 Inter,system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.35);max-width:min(560px,calc(100vw - 32px))}' +
        '#xud span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#xud button{flex:none;min-height:28px;padding:0 12px;border-radius:6px;border:1px solid var(--accent,#f0b429);background:none;color:var(--accent,#f0b429);font:600 12.5px Inter,system-ui,sans-serif;cursor:pointer}' +
        '@media print{#xud{display:none!important}}';
    document.head.appendChild(st);
    const isDel = b => { const g = (b.textContent || '').trim(), t = b.title || b.getAttribute('aria-label') || ''; return b.hasAttribute('data-del') || /^(supprimer|retirer)/i.test(t) || (/^[✕×✖]$/.test(g) && (!t || /^fermer$/i.test(t))); };
    let tm = 0;
    function say(name) {
        let d = document.getElementById('xud'); if (d) d.remove();
        d = document.createElement('div'); d.id = 'xud'; d.setAttribute('role', 'status'); d.dataset.xnodock = '1';
        const s = document.createElement('span'); s.textContent = (name ? '« ' + name + ' » supprimé' : 'Ligne supprimée'); d.appendChild(s);
        const u = document.getElementById('xu-undo');
        if (u) { const b = document.createElement('button'); b.textContent = 'Annuler'; b.onclick = () => { u.click(); d.remove(); }; d.appendChild(b); }
        document.body.appendChild(d); clearTimeout(tm); tm = setTimeout(() => d.remove(), 6000);
    }
    document.addEventListener('click', e => {
        const b = e.target.closest && e.target.closest('button'); if (!b || !isDel(b)) return;
        const tr = b.closest('tr'); if (!tr || !tr.closest('table')) return;
        const tb = tr.closest('tbody') || tr.closest('table'), n0 = tb.querySelectorAll('tr').length;
        const f = [...tr.querySelectorAll('input:not([type=checkbox]),select')].find(i => i.value && i.value.length > 1);
        const name = (f ? f.value : (tr.cells[1] || tr.cells[0] || {}).textContent || '').trim().slice(0, 40);
        setTimeout(() => { if (!tr.isConnected || (tb.isConnected && tb.querySelectorAll('tr').length < n0)) say(name); }, 150);
    }, true);
})();

} catch (e) { setTimeout(function () { throw e; }); } }