// SUITE XIII — modules communs, lot 5. Sources : xiii-src/ (suite-a11y2.js, suite-sobre.js, suite-fluent.js, suite-ident.js)
/* suite-a11y2.js */ { try {
// =====================================================================
//  SUITE XIII — XA11Y2 : confort pour tous, en complément de XA11Y (phase ZZ, saison 5)
//  Mesuré par robot sur les 34 outils, thèmes sombre et clair, avant correction :
//  103 (sombre) et 212 (clair) textes sous le contraste minimal, 73 champs et 7 boutons sans nom pour les lecteurs d'écran,
//  9 fenêtres qui ne se fermaient pas avec Échap, focus clavier laissé derrière les fenêtres ouvertes.
//  • contrastes : chaque texte trop pâle sur son fond est foncé (thème clair) ou éclairci (thème sombre) juste assez
//    pour atteindre le niveau AA (4,5:1, 3:1 pour les gros titres) — même teinte, recalculé à chaque changement de thème
//  • fenêtres : Échap ferme la plus haute (par son bouton ✕), le focus entre dans la fenêtre, Tab y reste, et revient
//    au bouton d'origine à la fermeture ; rôle « dialog » annoncé avec son titre
//  • noms : chaque champ reçoit le nom de sa colonne ou de son libellé voisin ; ✕ ＋ ★ 🏠… seuls deviennent « Fermer », « Ajouter »…
//  • contour de focus : visible même là où un outil l'avait retiré
// =====================================================================
(function () {
    if (window.XA11Y2) return; const APPX = XIII_APP;
    const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
    // ---------- couleurs ----------
    const rgb = s => { const m = /rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/.exec(s || ''); return m ? [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : +m[4]] : null; };
    const lum = c => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
    const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
    let BGC = new WeakMap(), gen = 0; const fresh = () => { BGC = new WeakMap(); };
    // fond réellement visible derrière le texte (calques semi-transparents composés), null si image.
    // Chaque élément n'est calculé qu'une fois par passe : le fond d'un enfant part de celui de son parent, déjà connu.
    function bgOf(e) {
        const on = e && e.closest && e.closest('.xs-seg>button.on'); if (on && on.parentElement.querySelector(':scope>.xgl-ind')) return [240, 180, 41]; // choix actif : la pastille ambre est un élément voisin, pas un fond
        if (!e) { const d = document.body.classList.contains('light-theme') ? [250, 248, 244] : [30, 30, 30], b = rgb(getComputedStyle(document.documentElement).backgroundColor); return b && b[3] > .5 ? b.slice(0, 3) : d; }
        if (BGC.has(e)) return BGC.get(e);
        const c = getComputedStyle(e), bi = c.backgroundImage, over = []; let solid = null, img = false;
        if (bi && bi !== 'none' && !(/^\d+(\.\d+)?px/.test(c.backgroundSize) && parseFloat(c.backgroundSize) < 40)) { /* une petite pastille dessinée en dégradé (repère d'accent) n'est pas le fond du texte */
            if (!/gradient/.test(bi)) img = true; else { const g = rgb((bi.match(/rgba?\([^)]+\)/) || [''])[0]); if (g && g[3] > 0) { if (g[3] >= .95) solid = g; else over.push(g); } } }
        if (!img && !solid) { const k = rgb(c.backgroundColor); if (k && k[3] > 0) { if (k[3] >= .95) solid = k; else over.push(k); } }
        let r = img ? null : solid ? solid.slice(0, 3) : bgOf(e.parentElement);
        if (r) while (over.length) { const l = over.pop(); r = r.map((v, n) => v * (1 - l[3]) + l[n] * l[3]); }
        BGC.set(e, r); return r;
    }
    const toHsl = ([r, g, b]) => { r /= 255; g /= 255; b /= 255; const M = Math.max(r, g, b), m = Math.min(r, g, b), l = (M + m) / 2; let h = 0, s = 0; if (M !== m) { const d = M - m; s = l > .5 ? d / (2 - M - m) : d / (M + m); h = M === r ? (g - b) / d + (g < b ? 6 : 0) : M === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6; } return [h, s, l]; };
    const toRgb = ([h, s, l]) => { if (!s) return [l, l, l].map(v => Math.round(v * 255)); const q = l < .5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q, f = t => { t < 0 && (t += 1); t > 1 && (t -= 1); return t < 1 / 6 ? p + (q - p) * 6 * t : t < .5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; }; return [f(h + 1 / 3), f(h), f(h - 1 / 3)].map(v => Math.round(v * 255)); };
    function fixColor(fg, bg, need) { // même teinte, luminosité déplacée à l'opposé du fond, jusqu'au seuil
        const hsl = toHsl(fg), dark = lum(bg) > .18; let lo = dark ? 0 : hsl[2], hi = dark ? hsl[2] : 1, best = null;
        const ok = l => ratio(toRgb([hsl[0], hsl[1], l]), bg) >= need;
        if (!ok(dark ? 0 : 1)) return dark ? [0, 0, 0] : [255, 255, 255];
        for (let i = 0; i < 14; i++) { const mid = (lo + hi) / 2; if (ok(mid)) { best = mid; if (dark) lo = mid; else hi = mid; } else { if (dark) hi = mid; else lo = mid; } }
        return toRgb([hsl[0], hsl[1], best == null ? (dark ? 0 : 1) : best]);
    }
    const SKIP = 'svg,canvas,video,[contenteditable],[aria-hidden=true],[id*=watermark],#xa-skip,.leaflet-container,.leaflet-pane,[disabled],:disabled,[aria-disabled=true],#xt-root,.xa2-no';
    const DONE = new WeakMap(); let busy = false;
    function contrast(root) {
        if (busy || document.documentElement.classList.contains('xa-none')) return; busy = true; fresh(); let n = 0, k = 0; const W = []; /* écritures groupées à la fin : le navigateur ne recalcule la page qu'une fois */
        try {
            const tw = document.createTreeWalker(root || document.body, NodeFilter.SHOW_TEXT); let t;
            while ((t = tw.nextNode()) && k < 5000) { k++; const s = t.textContent; if (s.length < 2 || !/[A-Za-zÀ-ÿ0-9]/.test(s)) continue; const el = t.parentElement; if (!el) continue;
                const d = DONE.get(el); if (d && d.g === gen) continue; DONE.set(el, { g: gen });
                if (!el.offsetParent && getComputedStyle(el).position !== 'fixed') continue; if (el.closest(SKIP)) continue;
                const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || +cs.opacity < .5) continue;
                const fg = rgb(cs.color); if (!fg || fg[3] < .3) continue; if (+cs.opacity < 1) fg[3] *= +cs.opacity; const bg = bgOf(el); if (!bg) continue;
                let f = fg.slice(0, 3); if (fg[3] < 1) f = f.map((v, i) => v * fg[3] + bg[i] * (1 - fg[3]));
                const fs = parseFloat(cs.fontSize), need = (fs >= 24 || (fs >= 18.6 && +cs.fontWeight >= 700)) ? 3.05 : 4.55;
                if (ratio(f, bg) >= need) continue;
                if (+cs.opacity < 1) { W.push(() => { el.dataset.xa2op = el.style.getPropertyValue('opacity') || '-'; el.style.setProperty('opacity', '1', 'important'); }); f = fg.slice(0, 3); const a0 = fg[3] / +cs.opacity; if (a0 < 1) f = f.map((v, i) => v * a0 + bg[i] * (1 - a0)); if (ratio(f, bg) >= need) { n++; continue; } }
                const c = fixColor(f, bg, need); W.push(() => { if (!el.dataset.xa2c) el.dataset.xa2c = el.style.getPropertyValue('color') || '-'; el.dataset.xa2bg = bg.slice(0, 3).map(Math.round).join(',');
                el.style.setProperty('color', 'rgb(' + c.join(',') + ')', 'important'); }); n++; }
            W.forEach(f => f());
        } catch (e) { } busy = false; return n;
    }
    function resetContrast() { gen++; $$('[data-xa2c]').forEach(e => { const o = e.dataset.xa2c; if (o === '-') e.style.removeProperty('color'); else e.style.setProperty('color', o); delete e.dataset.xa2c; }); $$('[data-xa2op]').forEach(e => { const o = e.dataset.xa2op; if (o === '-') e.style.removeProperty('opacity'); else e.style.setProperty('opacity', o); delete e.dataset.xa2op; }); }
    // ---------- noms pour les lecteurs d'écran ----------
    const GLYPH = { '✕': 'Fermer', '×': 'Fermer', '✖': 'Fermer', '＋': 'Ajouter', '+': 'Ajouter', '➕': 'Ajouter', '★': 'Favori', '☆': 'Favori', '🏠': 'Accueil', '🗑': 'Supprimer', '🗑️': 'Supprimer', '✎': 'Modifier', '✏️': 'Modifier', '⋯': 'Plus d’options', '…': 'Plus d’options', '▾': 'Ouvrir la liste', '◀': 'Précédent', '▶': 'Suivant', '↑': 'Monter', '↓': 'Descendre', '⟳': 'Actualiser', '🔍': 'Rechercher', '⚙️': 'Réglages', '❓': 'Aide', '📋': 'Copier', '⧉': 'Dupliquer' };
    const clean = s => String(s || '').replace(/\s+/g, ' ').replace(/[*:]+\s*$/, '').trim().slice(0, 60);
    function fieldName(e) {
        const td = e.closest('td,th'); if (td) { const tr = td.parentElement, tb = td.closest('table'); if (tb && tr) { const i = [...tr.children].indexOf(td), hr = tb.querySelector('thead tr') || tb.querySelector('tr'); const h = hr && hr !== tr && hr.children[i]; if (h && clean(h.textContent)) return clean(h.textContent); } }
        // grille de lignes (div) : en-tête de colonne au même x
        const row = e.closest('[id^=row-],.row,.line,.item'); if (row) { const r = e.getBoundingClientRect(), cx = r.left + r.width / 2; const head = row.parentElement && [...row.parentElement.children].find(x => x !== row && /head|hdr|thead|cols/i.test(x.className + ' ' + x.id)); if (head) { const c = [...head.querySelectorAll('*')].filter(x => !x.children.length && clean(x.textContent)).find(x => { const q = x.getBoundingClientRect(); return cx >= q.left - 4 && cx <= q.right + 4; }); if (c) return clean(c.textContent); } }
        for (let p = e.previousElementSibling, i = 0; p && i < 3; p = p.previousElementSibling, i++) { if (/^(INPUT|SELECT|TEXTAREA|BUTTON)$/.test(p.tagName)) break; const t = clean(p.textContent); if (t && t.length < 50) return t; }
        const par = e.parentElement; if (par) { const own = [...par.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join(' '); if (clean(own)) return clean(own); const lab = par.querySelector('label,.label,.lbl,b,strong,small,span'); if (lab && lab !== e && !lab.contains(e) && clean(lab.textContent) && clean(lab.textContent).length < 50) return clean(lab.textContent); }
        if (e.tagName === 'SELECT' && e.options[0]) return clean(e.options[e.selectedIndex >= 0 ? e.selectedIndex : 0].textContent);
        if (e.name) return clean(e.name.replace(/[-_]/g, ' ')); if (e.id) return clean(e.id.replace(/^[a-z]+-/, '').replace(/[-_]/g, ' '));
        return '';
    }
    function names(root) {
        $$('input:not([type=hidden]):not([type=button]):not([type=submit]):not([aria-label]):not([aria-labelledby]),select:not([aria-label]):not([aria-labelledby]),textarea:not([aria-label]):not([aria-labelledby])', root).forEach(e => {
            if (e.title || e.placeholder || e.closest('label') || (e.id && document.querySelector('label[for="' + CSS.escape(e.id) + '"]'))) return; const n = fieldName(e); if (n) e.setAttribute('aria-label', n); });
        $$('button:not([aria-label]),[role=button]:not([aria-label]),a[href]:not([aria-label])', root).forEach(b => {
            if (b.title) return; const t = (b.textContent || '').trim(); if (t.replace(/[\u{1F000}-\u{1FAFF}\u{2190}-\u{2BFF}\u{FE0F}\u{200D}✓✕＋−×·•…+]/gu, '').trim()) return;
            const g = GLYPH[t] || GLYPH[t.replace(/️/g, '')]; if (g) b.setAttribute('aria-label', g); });
    }
    // ---------- fenêtres : Échap, focus, Tab ----------
    const CLOSE = 'button[data-x],[data-close],.xs-x,.close,.modal-close,.m-x,.close-x,[id$="-x"],[id$="-close"],button[aria-label^="Fermer"],button[title^="Fermer"]';
    const REMOVABLE = /^(m-ov|xm-d-ov|xmd-ov|xgt-ov|xsh-ov|xps-ban|xzz-dv)$/;
    let base = null;
    const isLayer = e => { if (!e || e.nodeType !== 1 || /^(SCRIPT|STYLE|LINK)$/.test(e.tagName) || e.id === 'xt-root' || e.id === 'xa-skip') return false; const c = getComputedStyle(e); if (c.position !== 'fixed' || c.display === 'none' || c.visibility === 'hidden' || +c.opacity < .1) return false; const r = e.getBoundingClientRect(); return e.getAttribute('role') === 'dialog' || r.width * r.height > innerWidth * innerHeight * .25; };
    const isModal = e => { const r = e.getBoundingClientRect(); return r.width >= innerWidth * .9 && r.height >= innerHeight * .9; };
    const layers = () => [...document.body.children].filter(e => isLayer(e) && !(base && base.has(e))).sort((a, b) => (+getComputedStyle(a).zIndex || 0) - (+getComputedStyle(b).zIndex || 0));
    const FOC = 'input:not([type=hidden]):not([disabled]),select:not([disabled]),textarea:not([disabled]),button:not([disabled]),a[href],[tabindex]:not([tabindex="-1"])';
    const focusables = o => $$(FOC, o).filter(x => x.offsetParent || getComputedStyle(x).position === 'fixed');
    const PREV = new WeakMap();
    function opened(o) {
        if (o.dataset.xa2o || !isModal(o)) return; o.dataset.xa2o = 1; PREV.set(o, document.activeElement);
        const box = o.querySelector('[role=dialog],.m-sheet,.modal,.xs-box,.box,.panel') || o; if (!box.getAttribute('role')) box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
        const h = box.querySelector('h1,h2,h3,h4,.title,.hd'); if (h && !box.getAttribute('aria-label') && !box.getAttribute('aria-labelledby')) box.setAttribute('aria-label', clean(h.textContent));
        setTimeout(() => { if (!o.isConnected || o.contains(document.activeElement)) return; const f = focusables(o); const first = f.find(x => /^(INPUT|SELECT|TEXTAREA)$/.test(x.tagName) && !x.readOnly) || f.find(x => !x.matches(CLOSE)) || f[0]; if (first) try { first.focus({ preventScroll: true }); } catch (e) { } }, 60);
    }
    function closed(o) { const p = PREV.get(o); if (p && p.isConnected && !layers().length) try { p.focus({ preventScroll: true }); } catch (e) { } }
    function onKey(e) {
        const L = layers(); if (!L.length) return; const top = L[L.length - 1];
        if (e.key === 'Escape') { setTimeout(() => { if (!top.isConnected || !isLayer(top)) return; // personne ne l'a fermée
                const x = [...top.querySelectorAll(CLOSE)].filter(b => b.offsetParent || getComputedStyle(b).position === 'fixed').pop() || [...top.querySelectorAll('button')].find(b => /^\s*[✕×✖]\s*$/.test(b.textContent) || /^(annuler|fermer)$/i.test(b.textContent.trim()));
                if (x) x.click(); else if (REMOVABLE.test(top.id)) top.remove(); else { const r = top.getBoundingClientRect(); if (r.width >= innerWidth * .9) top.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })), top.dispatchEvent(new MouseEvent('click', { bubbles: true })); } }, 0); return; }
        if (e.key === 'Tab' && isModal(top)) { const f = focusables(top); if (!f.length) return; const a = document.activeElement, i = f.indexOf(a);
            if (i < 0) { e.preventDefault(); f[0].focus(); } else if (e.shiftKey && i === 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } }
    }
    // ---------- styles ----------
    function css() { if (document.getElementById('xa2-css')) return; const s = document.createElement('style'); s.id = 'xa2-css';
        s.textContent = 'html body :focus-visible:not(#xa2-a):not(#xa2-b){outline:2px solid #f0b378!important;outline-offset:2px!important}html body.light-theme :focus-visible:not(#xa2-a):not(#xa2-b){outline-color:#9a4f0e!important}' +
            '#tabs-container .tab *{opacity:1}iframe:focus{outline:2px solid #f0b378!important;outline-offset:2px}'; document.head.appendChild(s); }
    // ---------- démarrage ----------
    let T = 0;
    const pass = () => { if (document.body.classList.contains('exporting')) { clearTimeout(T); T = setTimeout(pass, 1200); return; } /* pendant un export : on ne touche pas aux couleurs du rendu */ names(); contrast(); $$('[id*=watermark]:not([aria-hidden])').forEach(e => e.setAttribute('aria-hidden', 'true')); };
    function start() {
        css(); base = new Set([...document.body.children].filter(isLayer)); pass();
        addEventListener('keydown', onKey, true);
        const seenL = new Set();
        new MutationObserver(ms => {
            for (const m of ms) { m.addedNodes.forEach(n => { if (n.parentElement === document.body) setTimeout(() => { if (isLayer(n) && !base.has(n)) { seenL.add(n); opened(n); } }, 30); }); m.removedNodes.forEach(n => { if (seenL.has(n)) { seenL.delete(n); closed(n); } }); }
            clearTimeout(T); T = setTimeout(pass, 900);
        }).observe(document.body, { childList: true, subtree: true, characterData: true });
        // un état qui change (onglet actif, bouton allumé…) : les textes concernés repartent de leur couleur d'origine et sont revérifiés
        // …mais seulement si le fond derrière le texte a vraiment changé : sinon la couleur corrigée était effacée puis remise
        // sans fin à chaque changement de classe d'un parent (nom d'onglet qui clignotait blanc / noir)
        const moved = e => { if (e.dataset.xa2c === undefined) return false; try { const b = bgOf(e); return !(b && e.dataset.xa2bg === b.map(Math.round).join(',')); } catch (x) { return true; } };
        const restore = e => { const o = e.dataset.xa2c; if (o === undefined) return; delete e.dataset.xa2bg; if (o === '-') e.style.removeProperty('color'); else e.style.setProperty('color', o); delete e.dataset.xa2c; };
        new MutationObserver(ms => { let any = false; fresh(); const R = new Set(), T0 = new Set(); for (const m of ms) { const t = m.target; if (t === document.body || !t.isConnected || T0.has(t)) continue; T0.add(t); any = true; if (t.dataset && t.dataset.xa2c !== undefined) R.add(t); t.querySelectorAll('[data-xa2c]').forEach(e => R.add(e)); } [...R].filter(moved).forEach(restore);
            if (any) { clearTimeout(T); T = setTimeout(() => { gen++; pass(); }, 500); } }).observe(document.body, { attributes: true, attributeFilter: ['class'], subtree: true });
        // overlays affichés/masqués par classe ou style (sans ajout au DOM)
        setInterval(() => { [...document.body.children].forEach(n => { if (base.has(n)) return; const L = isLayer(n); if (L && !seenL.has(n)) { seenL.add(n); delete n.dataset.xa2o; opened(n); } else if (!L && seenL.has(n)) { seenL.delete(n); closed(n); } }); }, 400);
        // thème ou contraste renforcé changés : tout est recalculé
        const sig = () => [document.body.classList.contains('light-theme'), document.documentElement.classList.contains('xa-contrast'), document.documentElement.classList.contains('xa-none'), document.documentElement.getAttribute('data-theme'), document.body.getAttribute('data-theme')].join('|'); let S0 = sig();
        const re = () => { const s = sig(); if (s === S0) return; S0 = s; resetContrast(); clearTimeout(T); T = setTimeout(pass, 150); };
        new MutationObserver(re).observe(document.body, { attributes: true, attributeFilter: ['class', 'data-theme'] });
        new MutationObserver(re).observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme'] });
    }
    const go = () => setTimeout(start, 400);
    try { if (typeof XBOOT !== 'undefined' && XBOOT.ready) XBOOT.ready(go, 2960); else throw 0; } catch (e) { if (document.readyState === 'loading') addEventListener('DOMContentLoaded', go); else go(); }
    window.XA11Y2 = { contrast, resetContrast, names, layers };
})();

} catch (e) { setTimeout(function () { throw e; }); } }
/* suite-sobre.js */ { try {
// =====================================================================
//  SUITE XIII — XSOBRE : thème « ◼️ Sobre » (saison 6, design)
//  Fond noir mat, lignes fines, aucune transparence, aucun flou, aucune lueur, aucun dégradé.
//  Les couleurs de la suite restent : orange XIII pour l'action et l'état actif, ambre pour les repères.
//  Choix : ⚙️ › Affichage › Thème › ◼️ Sobre (comme les autres thèmes, un seul réglage pour toute la suite).
// =====================================================================
(function () {
    if (document.getElementById('xsobre-css')) return;
    const B = 'html body.xsobre:not(#xs0):not(#xs1)'; // les :not(#…) donnent à ces règles la priorité sur celles des outils
    const CSS = `
${B}{color-scheme:dark;
 --s-bg:#0e0f12;--s-bg2:#121317;--s-bg3:#16171b;--s-bg4:#1c1d22;--s-line:#1f2126;--s-line2:#2a2c32;--s-txt:#ececee;--s-mut:#a3a6ad;--s-dim:#858991;--s-acc:#ff8a3d;--s-acc2:#f0b429;--s-accbg:rgba(255,138,61,.13);--s-line3:#3b3e45;--s-acct:#ffb27f;--s-acch:#ff9b57;
 --bg-main:var(--s-bg);--bg-panel:var(--s-bg2);--bg-panel-alt:var(--s-bg2);--bg-header:var(--s-bg);--bg-topbar:var(--s-bg);--bg-input:var(--s-bg3);--bg-menu:var(--s-bg2);
 --border-color:var(--s-line2);--border-soft:var(--s-line);--text-main:var(--s-txt);--text-muted:var(--s-mut);--text-dim:var(--s-dim);
 --lib-item-bg:var(--s-bg2);--lib-item-border:var(--s-line);--tab-bg:var(--s-bg2);--row-bg:transparent;--row-alt:transparent;--row-hover:var(--s-bg3);
 --accent:255,138,61;--accent-text:#ff9d5c;--x-acc:255,138,61;--x-acc-c:#ff8a3d;
 --btn-bg:var(--s-bg3);--btn-bg-hover:var(--s-bg4);--btn-border:var(--s-line2);--btn-border-hover:#3b3e45;--btn-bg-active:var(--s-accbg);--btn-border-active:var(--s-acc);
 --x-r-sm:6px;--x-r:8px;--x-r-lg:10px;--x-shadow:none;--x-font:system-ui,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;
 --xh-glass:var(--s-bg2);--xh-line:var(--s-line2);--xh-txt:var(--s-txt);--xh-dim:var(--s-dim);
 --wm:rgba(255,255,255,.08);--wm2:rgba(255,255,255,.05);
 background:var(--s-bg)!important;background-image:none!important;font-family:var(--x-font)}
/* rien de translucide, rien de flou, aucune lueur */
${B} *,${B} *::before,${B} *::after{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;text-shadow:none!important}
${B} #workspace,${B} #workspace-container,${B} #content,${B} #main-layout,${B} main,${B} #app{background-color:var(--s-bg)!important;background-image:none!important}
/* barres du haut : à plat, une ligne fine dessous */
${B} #top-bar,${B} #toolbar,${B} header{background:var(--s-bg)!important;background-image:none!important;border-bottom:1px solid var(--s-line)!important;box-shadow:none!important}
${B} #toolbar{background:var(--s-bg)!important}
/* boutons : carrés arrondis sombres, liseré fin ; l'état actif passe à l'orange */
${B} button,${B} .btn,${B} select,${B} [role=button]:not(.xs-item):not(.card){box-shadow:none!important;background-image:none!important;filter:none!important}
${B} #top-bar button,${B} #toolbar button,${B} .btn-group button,${B} .modal-box button,${B} [class$="-box"] button,${B} #xs-panel button:not(.xs-item),${B} .m-btn,${B} .xs-seg button{background:var(--s-bg3)!important;border:1px solid var(--s-line2)!important;color:var(--s-txt)!important;border-radius:8px!important}
${B} #top-bar button:hover,${B} #toolbar button:hover,${B} .btn-group button:hover,${B} .modal-box button:hover,${B} [class$="-box"] button:hover,${B} #xs-panel button:not(.xs-item):hover,${B} .m-btn:hover{background:var(--s-bg4)!important;border-color:var(--s-line3)!important}
${B} button.btn-active,${B} button.on,${B} button.active,${B} button[aria-pressed=true],${B} .xs-seg button.on,${B} .tab.active,${B} .tab.on{background:var(--s-accbg)!important;border-color:var(--s-acc)!important;color:var(--s-acct)!important}
${B} button.btn-active svg.xgl-ic,${B} button.on svg.xgl-ic{stroke:var(--s-acc)!important}
${B} .xgl-pri,${B} #top-bar button.xgl-pri,${B} #toolbar button.xgl-pri,${B} button.primary,${B} .m-btn.primary,${B} .xnw-b .ok{background:var(--s-acc)!important;border-color:var(--s-acc)!important;color:#140a03!important;border-radius:8px!important;font-weight:700}
${B} .xgl-pri:hover,${B} button.primary:hover{background:var(--s-acch)!important;filter:none!important}
${B} .xgl-ind{display:none!important}
${B} .xs-seg{background:var(--s-bg)!important;border:1px solid var(--s-line2)!important;border-radius:9px!important;padding:2px!important;box-shadow:none!important}
${B} .xs-seg button,${B} #xs-panel .xs-seg button{border:0!important;background:transparent!important;color:var(--s-mut)!important}${B} #xs-panel .xs-seg button:hover{color:var(--s-txt)!important;background:var(--s-bg3)!important}${B} .xs-seg button.on,${B} #xs-panel .xs-seg button.on{background:var(--s-accbg)!important;color:var(--s-acct)!important;box-shadow:inset 0 0 0 1px var(--s-acc)!important}
/* champs */
${B} input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color]),${B} select,${B} textarea{background:var(--s-bg2)!important;border:1px solid var(--s-line2)!important;color:var(--s-txt)!important;border-radius:6px!important;box-shadow:none!important}
${B} input:focus,${B} select:focus,${B} textarea:focus{border-color:var(--s-acc)!important}
/* tableaux et listes : en-têtes en petites capitales grises, lignes séparées d'un trait */
${B} th,${B} thead td,${B} .th,${B} [class*=thead] > *,${B} .col-head,${B} .hdr{font-size:11px!important;font-weight:600!important;color:var(--s-dim)!important;background:var(--s-bg)!important;border-color:var(--s-line)!important}
${B} td{border-color:var(--s-line)!important}${B} tr{background:transparent!important}${B} tbody tr:hover{background:var(--s-bg3)!important}
${B} table{border-color:var(--s-line)!important}
/* cartes, panneaux, fenêtres : à plat, bord fin, coins discrets */
${B} .card,${B} .panel,${B} aside,${B} #library-panel,${B} #props,${B} .modal-box,${B} [class$="-box"],${B} #xs-panel,${B} .xs-sec,${B} #xb-menu,${B} #xt-panel,${B} .xnw,${B} .m-sheet,${B} .xm-d,${B} #xst,${B} #xst-b,${B} .xd-c,${B} .lib-item{background:var(--s-bg2)!important;background-image:none!important;border:1px solid var(--s-line)!important;box-shadow:none!important}
${B} .card,${B} .modal-box,${B} [class$="-box"],${B} #xs-panel,${B} .xnw,${B} .m-sheet,${B} .xm-d,${B} .xd-c{border-radius:10px!important}
${B} #library-panel,${B} aside{background:var(--s-bg)!important;border-width:0 1px 0 0!important}
${B} .lib-item:hover,${B} .card:hover{border-color:var(--s-line2)!important;background:var(--s-bg3)!important;transform:none!important}
${B} .modal-overlay,${B} [id$="-ov"],${B} #m-ov{background:rgba(0,0,0,.66)!important}
/* onglets de projets dans la barre */
${B} #tabs-container .tab{background:transparent!important;border:1px solid transparent!important;border-radius:8px!important;box-shadow:none!important}
${B} #tabs-container .tab.active,${B} #tabs-container .tab.on{background:var(--s-bg3)!important;border-color:var(--s-line2)!important;box-shadow:inset 0 -2px 0 var(--s-acc)!important;color:var(--s-txt)!important}
/* titres : blancs et nets, le repère orange reste sur le grand titre */
${B} h1,${B} h2,${B} h3{letter-spacing:-.01em}
${B} [id*=watermark] *{color:rgba(255,255,255,.07)!important}
/* barres de défilement fines */
${B} *{scrollbar-width:thin;scrollbar-color:var(--s-line2) transparent}
${B} ::-webkit-scrollbar{width:8px;height:8px}${B} ::-webkit-scrollbar-thumb{background:var(--s-line2);border-radius:8px;border:0}${B} ::-webkit-scrollbar-track{background:transparent}
${B} ::selection{background:rgba(255,138,61,.35)}
/* bulles, toasts */
${B} #toast,${B} .toast,${B} .xtoast{background:var(--s-bg3)!important;border:1px solid var(--s-line2)!important;color:var(--s-txt)!important;box-shadow:none!important;border-radius:8px!important}
/* accueil : barre latérale et tableau de bord à plat */
${B} #xh-nav,${B} #xh-nav *{background-image:none!important;box-shadow:none!important}
${B} #xh-nav{background:var(--s-bg)!important;border-right:1px solid var(--s-line)!important;border-radius:0!important}
${B} #xh-nav a,${B} #xh-nav button{border-radius:8px!important;border:1px solid transparent!important;background:transparent!important}
${B} #xh-nav a:hover,${B} #xh-nav button:hover{background:var(--s-bg3)!important}
${B} #xh-nav .on,${B} #xh-nav .active,${B} #xh-nav [aria-current]{background:var(--s-bg3)!important;border-color:var(--s-line2)!important;box-shadow:inset 2px 0 0 var(--s-acc)!important}
${B}.xh,${B}.xh.xpbg{background:var(--s-bg)!important;background-image:none!important}
${B} img{filter:none!important}
${B} *:not(#xt-hole):not(.color-swatch):not(input):not(.xa2-keep){box-shadow:none!important}
${B} #xh-nav{border-radius:0!important;width:200px}${B} #xh-ind{display:none!important}
${B} #xh-nav button{border-radius:8px!important;color:var(--s-mut)!important;background:transparent!important}
${B} #xh-nav button .i{background:var(--s-bg3)!important;border-radius:7px!important}
${B} #xh-nav button:hover{background:var(--s-bg3)!important;color:var(--s-txt)!important}
${B} #xh-nav button.on{width:auto!important;border-radius:8px!important;background:var(--s-bg3)!important;color:var(--s-txt)!important;box-shadow:inset 2px 0 0 var(--s-acc)!important}
${B} #xh-nav button.on .i{background:var(--s-accbg)!important;color:var(--s-acc)!important}
${B} #xh-nav .cur-proj{border-radius:8px!important;border-color:var(--s-line2)!important;background:var(--s-bg2)!important}
${B} #xd-dash .xd-c{background:var(--s-bg2)!important;border:1px solid var(--s-line)!important;border-radius:10px!important}
${B} #xs-gear,${B} #xbug-btn,${B} #xaic-btn{background:var(--s-bg3)!important;border:1px solid var(--s-line2)!important;color:var(--s-txt)!important}
/* ◻️ Sobre clair : la même rigueur en clair : blanc cassé, traits gris, orange plus foncé pour rester lisible */
html body.xsobre.xsobrel:not(#xs0):not(#xs1){color-scheme:light;
 --s-bg:#f6f5f2;--s-bg2:#ffffff;--s-bg3:#f1efeb;--s-bg4:#e9e6e0;--s-line:#e4e1db;--s-line2:#d5d1c9;--s-line3:#b9b4aa;--s-txt:#1b1c1f;--s-mut:#555960;--s-dim:#6d7178;
 --s-acc:#c2570c;--s-acc2:#a96d00;--s-accbg:rgba(194,87,12,.10);--s-acct:#a8480a;--s-acch:#d66417;
 --accent:194,87,12;--accent-text:#a8480a;--x-acc:194,87,12;--x-acc-c:#c2570c;
 --wm:rgba(0,0,0,.06);--wm2:rgba(0,0,0,.04)}
html body.xsobre.xsobrel:not(#xs0):not(#xs1) .xgl-pri,html body.xsobre.xsobrel:not(#xs0):not(#xs1) button.primary,html body.xsobre.xsobrel:not(#xs0):not(#xs1) #top-bar button.xgl-pri,html body.xsobre.xsobrel:not(#xs0):not(#xs1) #toolbar button.xgl-pri{color:#fff!important}
html body.xsobre.xsobrel:not(#xs0):not(#xs1) ::-webkit-scrollbar-thumb{background:var(--s-line2)!important}
`;
    const s = document.createElement('style'); s.id = 'xsobre-css'; s.textContent = CSS; (document.head || document.documentElement).appendChild(s);
})();

} catch (e) { setTimeout(function () { throw e; }); } }
/* suite-fluent.js */ { try {
// =====================================================================
//  SUITE XIII — XFLUENT : thèmes « Windows 11 » (après saison 6, design)
//  Trois variantes sobres inspirées de Windows 11 (Fluent, matière Mica) :
//    • Win 11 clair  — Mica clair, accent bleu Windows
//    • Win 11 sombre — Mica sombre, accent bleu clair Windows
//    • Win 11 ambre  — Mica sombre, accent ambre XIII
//  Base : le thème Sobre (même couverture de toute la suite), puis les règles Fluent :
//  surfaces en couches (fond Mica › calque › carte), contours de 1 px plus marqués en bas,
//  coins 4 px (commandes) et 8 px (cartes, fenêtres), boutons de barre « discrets » sans cadre,
//  pastille d'accent 3 × 16 px pour l'élément sélectionné, anneau de focus Fluent à deux traits,
//  ombres réservées aux menus et fenêtres, police Segoe UI Variable.
// =====================================================================
(function () {
    if (document.getElementById('xfluent-css')) return;
    const F = 'html body.xsobre.xfl:not(#xs0):not(#xs1):not(#xs2)';      // plus fort que le thème Sobre
    const L = 'html body.xsobre.xfl.xfll:not(#xs0):not(#xs1):not(#xs2)';  // variante claire
    const A = 'html body.xsobre.xfl.xfla:not(#xs0):not(#xs1):not(#xs2)';  // variante ambre
    const CSS = `
/* ---------- jetons : sombre (Mica sombre) ---------- */
${F}{color-scheme:dark;
 --f-mica:#202020;--f-layer:#272727;--f-card:#2b2b2b;--f-card2:#323232;--f-solid:#1c1c1c;--f-flyout:#2c2c2c;
 --f-ctl:#2d2d2d;--f-ctl-h:#323232;--f-ctl-p:#272727;--f-subtle-h:rgba(255,255,255,.06);--f-subtle-p:rgba(255,255,255,.04);
 --f-stroke:rgba(255,255,255,.07);--f-stroke-b:rgba(255,255,255,.14);--f-card-stroke:rgba(0,0,0,.2);--f-div:rgba(255,255,255,.08);
 --f-txt:#ffffff;--f-txt2:#c5c5c5;--f-txt3:#a0a0a0;--f-dis:rgba(255,255,255,.36);
 --f-acc:#60cdff;--f-acc-h:#5ab7e6;--f-acc-p:#4fa3cc;--f-on-acc:#000000;--f-acc-txt:#99ebff;--f-acc-bg:rgba(96,205,255,.12);
 --f-focus:#ffffff;--f-focus-in:rgba(0,0,0,.7);
 --f-sh-fly:0 8px 16px rgba(0,0,0,.26);--f-sh-dlg:0 32px 64px rgba(0,0,0,.37),0 2px 21px rgba(0,0,0,.37);
 --f-font:"Segoe UI Variable Text","Segoe UI Variable","Segoe UI",system-ui,-apple-system,"Helvetica Neue",Arial,sans-serif;
 --f-font-d:"Segoe UI Variable Display","Segoe UI Variable","Segoe UI",system-ui,sans-serif;
 /* les jetons du thème Sobre pointent sur ceux de Fluent : toute la couverture du Sobre suit */
 --s-bg:var(--f-mica);--s-bg2:var(--f-card);--s-bg3:var(--f-ctl);--s-bg4:var(--f-ctl-h);--s-line:var(--f-div);--s-line2:var(--f-stroke-b);--s-line3:rgba(255,255,255,.2);
 --s-txt:var(--f-txt);--s-mut:var(--f-txt2);--s-dim:var(--f-txt3);--s-acc:var(--f-acc);--s-acc2:var(--f-acc);--s-accbg:var(--f-acc-bg);--s-acct:var(--f-acc-txt);--s-acch:var(--f-acc-h);
 --accent:96,205,255;--accent-text:var(--f-acc-txt);--x-acc:96,205,255;--x-acc-c:var(--f-acc);
 --x-r-sm:4px;--x-r:4px;--x-r-lg:8px;--x-font:var(--f-font);
 --bg-main:var(--f-mica);--bg-panel:var(--f-layer);--bg-panel-alt:var(--f-layer);--bg-header:var(--f-mica);--bg-topbar:var(--f-mica);--bg-input:var(--f-ctl);--bg-menu:var(--f-flyout);
 --wm:rgba(255,255,255,.06);--wm2:rgba(255,255,255,.04);
 font-family:var(--f-font);font-size:14px;-webkit-font-smoothing:antialiased;
 background:radial-gradient(1200px 700px at 0% 0%,rgba(110,90,160,.10),transparent 60%),radial-gradient(1000px 800px at 100% 100%,rgba(60,110,150,.10),transparent 60%),var(--f-mica)!important}
/* ---------- jetons : clair (Mica clair) ---------- */
${L}{color-scheme:light;
 --f-mica:#f3f3f3;--f-layer:#f9f9f9;--f-card:#fbfbfb;--f-card2:#ffffff;--f-solid:#ffffff;--f-flyout:#f9f9f9;
 --f-ctl:#fbfbfb;--f-ctl-h:#f6f6f6;--f-ctl-p:#f5f5f5;--f-subtle-h:rgba(0,0,0,.037);--f-subtle-p:rgba(0,0,0,.024);
 --f-stroke:rgba(0,0,0,.06);--f-stroke-b:rgba(0,0,0,.16);--f-card-stroke:rgba(0,0,0,.06);--f-div:rgba(0,0,0,.08);
 --f-txt:#1a1a1a;--f-txt2:#5d5d5d;--f-txt3:#6e6e6e;--f-dis:rgba(0,0,0,.36);
 --f-acc:#005fb8;--f-acc-h:#196ebf;--f-acc-p:#317dc6;--f-on-acc:#ffffff;--f-acc-txt:#003e92;--f-acc-bg:rgba(0,95,184,.09);
 --f-focus:#000000;--f-focus-in:#ffffff;
 --f-sh-fly:0 8px 16px rgba(0,0,0,.14);--f-sh-dlg:0 32px 64px rgba(0,0,0,.19),0 2px 21px rgba(0,0,0,.15);
 --s-line3:rgba(0,0,0,.24);--accent:0,95,184;--x-acc:0,95,184;
 --wm:rgba(0,0,0,.05);--wm2:rgba(0,0,0,.035);
 background:radial-gradient(1200px 700px at 0% 0%,rgba(120,150,220,.16),transparent 60%),radial-gradient(1000px 800px at 100% 100%,rgba(230,170,200,.14),transparent 60%),var(--f-mica)!important}
/* ---------- jetons : ambre (Mica sombre + accent XIII) ---------- */
${A}{--f-acc:#f0b378;--f-acc-h:#e3a668;--f-acc-p:#d4995c;--f-on-acc:#1a1208;--f-acc-txt:#ffd3a6;--f-acc-bg:rgba(240,179,120,.12);
 --accent:240,179,120;--x-acc:240,179,120;
 background:radial-gradient(1200px 700px at 0% 0%,rgba(160,105,60,.12),transparent 60%),radial-gradient(1000px 800px at 100% 100%,rgba(120,80,50,.10),transparent 60%),var(--f-mica)!important}

/* ---------- matière : la fenêtre est en Mica, le contenu sur un calque ---------- */
${F} #workspace,${F} #workspace-container,${F} #content,${F} #main-layout,${F} main,${F} #app{background-color:var(--f-layer)!important}
${F} #top-bar,${F} #toolbar,${F} header{background:transparent!important;border-bottom:1px solid var(--f-div)!important}
${F} #toolbar{padding-top:6px!important;padding-bottom:6px!important}
${F}.xh,${F}.xh.xpbg{background-color:var(--f-mica)!important}
${F} h1,${F} h2,${F} .xd-hd b,${F} .xs-h,${F} .xg-h{font-family:var(--f-font-d);font-weight:600;letter-spacing:0}
${F} h3,${F} h4{font-weight:600;letter-spacing:0}

/* ---------- barre de commandes : boutons discrets (sans cadre), comme l'Explorateur ---------- */
${F} #top-bar button,${F} #toolbar button,${F} .btn-group button{background:transparent!important;border:1px solid transparent!important;border-radius:4px!important;color:var(--f-txt)!important;transition:background-color 83ms linear}
${F} #top-bar button:hover,${F} #toolbar button:hover,${F} .btn-group button:hover{background:var(--f-subtle-h)!important;border-color:transparent!important}
${F} #top-bar button:active,${F} #toolbar button:active,${F} .btn-group button:active{background:var(--f-subtle-p)!important;color:var(--f-txt2)!important}
${F} #top-bar button.btn-active,${F} #toolbar button.btn-active,${F} #top-bar button.on,${F} #toolbar button.on,${F} #toolbar button.active,${F} #toolbar button[aria-pressed=true]{background:var(--f-acc-bg)!important;border-color:transparent!important;color:var(--f-txt)!important}
${F} #top-bar button svg.xgl-ic,${F} #toolbar button svg.xgl-ic{stroke:var(--f-txt)!important}
${F} #top-bar button.btn-active svg.xgl-ic,${F} #toolbar button.btn-active svg.xgl-ic,${F} #toolbar button.on svg.xgl-ic{stroke:var(--f-acc)!important}
/* séparateurs de groupes : trait vertical fin */
${F} .xb-dv,${F} .tb-sep,${F} .sep{background:var(--f-div)!important;width:1px!important}

/* ---------- boutons standards (fenêtres, réglages) : remplissage clair, bord plus marqué en bas ---------- */
${F} .modal-box button,${F} [class$="-box"] button,${F} #xs-panel button:not(.xs-item),${F} .m-btn,${F} .card button,${F} .xd-c button,${F} .xnw button{background:var(--f-ctl)!important;border:1px solid var(--f-stroke)!important;border-bottom-color:var(--f-stroke-b)!important;border-radius:4px!important;color:var(--f-txt)!important;font-weight:400!important;transition:background-color 83ms linear}
${F} .modal-box button:hover,${F} [class$="-box"] button:hover,${F} #xs-panel button:not(.xs-item):hover,${F} .m-btn:hover,${F} .card button:hover,${F} .xd-c button:hover,${F} .xnw button:hover{background:var(--f-ctl-h)!important}
${F} .modal-box button:active,${F} [class$="-box"] button:active,${F} #xs-panel button:not(.xs-item):active,${F} .m-btn:active{background:var(--f-ctl-p)!important;color:var(--f-txt2)!important;border-bottom-color:var(--f-stroke)!important}
/* bouton d'accent (action principale) */
${F} .xgl-pri,${F} #top-bar button.xgl-pri,${F} #toolbar button.xgl-pri,${F} button.primary,${F} .m-btn.primary,${F} .xnw-b .ok,${F} .modal-box button.primary,${F} [class$="-box"] button.primary{background:var(--f-acc)!important;color:var(--f-on-acc)!important;border:1px solid rgba(255,255,255,.08)!important;border-bottom-color:rgba(0,0,0,.4)!important;border-radius:4px!important;font-weight:600!important}
${F} .xgl-pri:hover,${F} button.primary:hover,${F} .m-btn.primary:hover,${F} #top-bar button.xgl-pri:hover,${F} #toolbar button.xgl-pri:hover{background:var(--f-acc-h)!important}
${F} .xgl-pri:active,${F} button.primary:active{background:var(--f-acc-p)!important}
${F} #top-bar button.xgl-pri svg.xgl-ic,${F} #toolbar button.xgl-pri svg.xgl-ic,${F} button.primary svg.xgl-ic{stroke:var(--f-on-acc)!important}
/* boutons « danger » : texte rouge Windows, jamais de fond rouge plein */
${F} button.danger,${F} button.del,${F} .btn-danger{color:#ff99a4!important}
${L} button.danger,${L} button.del,${L} .btn-danger{color:#c42b1c!important}

/* ---------- champs : fond de commande, trait d'accent de 2 px en bas quand on écrit ---------- */
${F} input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color]),${F} select,${F} textarea{background:var(--f-ctl)!important;color:var(--f-txt)!important;border:1px solid var(--f-stroke)!important;border-bottom-color:var(--f-stroke-b)!important;border-radius:4px!important;font-family:var(--f-font)}
${F} input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color]):hover,${F} select:hover,${F} textarea:hover{background:var(--f-ctl-h)!important}
${F} input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color]):focus,${F} textarea:focus,${F} select:focus{background:var(--f-solid)!important;border-color:var(--f-stroke)!important;border-bottom-color:var(--f-acc)!important;box-shadow:inset 0 -1px 0 var(--f-acc)!important;outline:none!important}
${F} input::placeholder,${F} textarea::placeholder{color:var(--f-txt3)!important;opacity:1}
${F} input[type=checkbox],${F} input[type=radio],${F} input[type=range],${F} progress{accent-color:var(--f-acc)}

/* ---------- cartes : à plat, 8 px, contour de carte, sans ombre (comme Paramètres) ---------- */
${F} .card,${F} .xd-c,${F} .lib-item,${F} .xs-sec,${F} #xd-dash .xd-c{background:var(--f-card)!important;border:1px solid var(--f-card-stroke)!important;border-radius:8px!important}
${F} .lib-item{border-radius:4px!important}
${F} .card:hover,${F} .xd-c:hover,${F} .lib-item:hover{background:var(--f-card2)!important;border-color:var(--f-card-stroke)!important}
${F} .panel,${F} aside,${F} #library-panel,${F} #props{background:var(--f-layer)!important;border-color:var(--f-div)!important}
${F} #library-panel,${F} aside{background:var(--f-mica)!important}

/* ---------- menus, fenêtres, réglages : surfaces flottantes 8 px avec ombre Fluent ---------- */
${F} #xb-menu,${F} .xm-d,${F} .ctx-menu,${F} .context-menu,${F} #xst,${F} #xst-b{background:var(--f-flyout)!important;border:1px solid var(--f-stroke)!important;border-radius:8px!important;box-shadow:var(--f-sh-fly)!important;padding:4px!important}
${F} #xb-menu [data-i],${F} #xb-menu button,${F} .xm-d button,${F} .ctx-menu > *{border-radius:4px!important;margin:1px 0!important}
${F} #xb-menu [data-i]:hover,${F} #xb-menu button:hover,${F} .xm-d button:hover,${F} .ctx-menu > *:hover{background:var(--f-subtle-h)!important}
${F} .modal-box,${F} [class$="-box"]:not(#legend-box):not(#ip-box),${F} #xs-panel,${F} .xnw,${F} .m-sheet,${F} #xt-panel{background:var(--f-flyout)!important;border:1px solid var(--f-stroke)!important;border-radius:8px!important;box-shadow:var(--f-sh-dlg)!important}
${F} .modal-overlay,${F} [id$="-ov"],${F} #m-ov{background:rgba(0,0,0,.3)!important}
${L} .modal-overlay,${L} [id$="-ov"],${L} #m-ov{background:rgba(0,0,0,.2)!important}
/* bulles et toasts : comme les notifications Windows */
${F} #toast,${F} .toast,${F} .xtoast{background:var(--f-flyout)!important;color:var(--f-txt)!important;border:1px solid var(--f-stroke)!important;border-radius:8px!important;box-shadow:var(--f-sh-fly)!important}
${F} [role=tooltip],${F} .tip,${F} #xtp{background:var(--f-flyout)!important;color:var(--f-txt)!important;border:1px solid var(--f-stroke)!important;border-radius:4px!important;box-shadow:var(--f-sh-fly)!important}

/* ---------- segments et onglets : pastille d'accent 16 × 3 px sous l'élément choisi ---------- */
${F} .xs-seg{background:var(--f-ctl)!important;border:1px solid var(--f-stroke)!important;border-radius:4px!important;padding:2px!important}
${F} .xs-seg button,${F} #xs-panel .xs-seg button{background:transparent!important;border:0!important;color:var(--f-txt2)!important;border-radius:4px!important}
${F} .xs-seg button:hover,${F} #xs-panel .xs-seg button:hover{background:var(--f-subtle-h)!important;color:var(--f-txt)!important}
${F} .xs-seg button.on,${F} #xs-panel .xs-seg button.on{background:var(--f-card2)!important;color:var(--f-txt)!important;box-shadow:0 0 0 1px var(--f-stroke)!important;background-image:linear-gradient(var(--f-acc),var(--f-acc))!important;background-repeat:no-repeat!important;background-size:16px 3px!important;background-position:center calc(100% - 1px)!important}
${F} #tabs-container .tab{background:transparent!important;border:1px solid transparent!important;border-radius:4px!important;color:var(--f-txt2)!important}
${F} #tabs-container .tab:hover{background:var(--f-subtle-h)!important;color:var(--f-txt)!important}
${F} #tabs-container .tab.active,${F} #tabs-container .tab.on{background-color:var(--f-card)!important;border-color:var(--f-stroke)!important;color:var(--f-txt)!important;box-shadow:none!important;background-image:linear-gradient(var(--f-acc),var(--f-acc))!important;background-repeat:no-repeat!important;background-size:16px 3px!important;background-position:center calc(100% - 1px)!important}
${F} .tab.active:not(#tabs-container .tab),${F} .tabs .on,${F} [role=tab][aria-selected=true]{color:var(--f-txt)!important;border-color:transparent!important;background-color:transparent!important;background-image:linear-gradient(var(--f-acc),var(--f-acc))!important;background-repeat:no-repeat!important;background-size:16px 3px!important;background-position:center 100%!important}

/* ---------- navigation de l'accueil : comme le volet des Paramètres de Windows 11 ---------- */
${F} #xh-nav{background:transparent!important;border-right:0!important}
${F} #xh-nav button,${F} #xh-nav a{background:transparent!important;border:0!important;border-radius:4px!important;color:var(--f-txt)!important}
${F} #xh-nav button:hover,${F} #xh-nav a:hover{background:var(--f-subtle-h)!important}
${F} #xh-nav button.on,${F} #xh-nav .on,${F} #xh-nav [aria-current]{background-color:var(--f-subtle-h)!important;box-shadow:none!important;color:var(--f-txt)!important;background-image:linear-gradient(var(--f-acc),var(--f-acc))!important;background-repeat:no-repeat!important;background-size:3px 16px!important;background-position:0 center!important}
${F} #xh-nav button.on *,${F} #xh-nav .on *{color:var(--f-txt)!important}
${F} #xh-nav button.on svg.xgl-ic,${F} #xh-nav .on svg.xgl-ic{stroke:var(--f-acc)!important}
${F} #xh-nav button .i{background:transparent!important}
${F} #xh-nav button.on .i{background:transparent!important;color:var(--f-acc)!important}
${F} #xh-nav .cur-proj{background:var(--f-card)!important;border:1px solid var(--f-card-stroke)!important;border-radius:8px!important}
${F} #xs-gear,${F} #xbug-btn,${F} #xaic-btn{background:var(--f-flyout)!important;border:1px solid var(--f-stroke)!important;color:var(--f-txt)!important;box-shadow:var(--f-sh-fly)!important}

/* ---------- tableaux : en-têtes en casse normale (Windows ne crie pas), lignes au survol ---------- */
${F} th,${F} thead td,${F} .th,${F} .col-head,${F} .hdr{text-transform:none!important;letter-spacing:0!important;font-size:12px!important;font-weight:600!important;color:var(--f-txt2)!important;background:transparent!important;border-color:var(--f-div)!important}
${F} td{border-color:var(--f-div)!important}
${F} tbody tr:hover{background:var(--f-subtle-h)!important}

/* ---------- SYNO : plan de travail clair et net (pas de voiles sombres), cartes d'équipement par défaut en blanc ---------- */
${F} #ui-watermark::before,${F} #fixed-legend::before,${F} #zoom-controls::before{display:none!important}
${F} #ui-title{color:var(--wm)!important;text-shadow:none!important;font-family:var(--f-font-d);letter-spacing:2px!important}
${F} #ui-subtitle{color:var(--wm2)!important;text-shadow:none!important}
${F} #fixed-legend,${F} #fixed-legend > div,${F} #fixed-legend .fixed-legend-item{color:var(--f-txt2)!important;text-shadow:none!important}
${F} #zoom-controls{background:var(--f-flyout)!important;border:1px solid var(--f-stroke)!important;border-radius:8px!important;box-shadow:var(--f-sh-fly)!important}
${F} #zoom-controls button{background:transparent!important;border:0!important;border-radius:4px!important;color:var(--f-txt)!important}
${F} #zoom-controls button:hover{background:var(--f-subtle-h)!important}
${F} .node{border-radius:8px!important}
${F} .node-header{border-radius:8px 8px 0 0!important}
${L} .node[style*="--bg: #2a2a2a"],${L} #legend-box,${L} #ip-box{--bg:#ffffff;--hdr:#f7f7f7;--text-main:#1a1a1a;--text-muted:#5d5d5d;--text-dim:#6e6e6e;color:#1a1a1a!important;background:#ffffff!important;box-shadow:0 0 0 1px rgba(0,0,0,.08),0 2px 4px rgba(0,0,0,.04)!important}
${L} .node[style*="--bg: #2a2a2a"] .node-header,${L} #legend-box .box-header,${L} #ip-box .box-header{background:#f7f7f7!important;color:#1a1a1a!important;border-bottom:1px solid rgba(0,0,0,.06)}
${L} .node[style*="--bg: #2a2a2a"] *:not(svg):not(svg *):not(.port):not(.port *){border-color:rgba(0,0,0,.08)!important}
${L} .node[style*="--bg: #2a2a2a"] [class*=info],${L} .node[style*="--bg: #2a2a2a"] [class*=body],${L} .node[style*="--bg: #2a2a2a"] [class*=ports]{background:transparent!important}
${L} .node[style*="--bg: #2a2a2a"] .node-details{background:transparent!important;color:#5d5d5d!important;border-top:1px solid rgba(0,0,0,.06)!important;border-bottom:1px solid rgba(0,0,0,.06)!important}
${L} .node[style*="--bg: #2a2a2a"] .node-ip{color:var(--f-acc)!important}
${L} .node[style*="--bg: #2a2a2a"] .node-comment{color:#6e6e6e!important}
${L} #legend-box,${L} #ip-box{border:0!important}
${L} #minimap-panel,${L} #minimap,${L} #mini-map,${L} .minimap{background:var(--f-flyout)!important;border:1px solid var(--f-stroke)!important;border-radius:8px!important;box-shadow:var(--f-sh-fly)!important}

/* ---------- liens, sélection, défilement, focus ---------- */
${F} a{color:var(--f-acc-txt)}
${L} a{color:var(--f-acc)}
${F} ::selection{background:var(--f-acc);color:var(--f-on-acc)}
${F} *{scrollbar-width:thin;scrollbar-color:var(--f-stroke-b) transparent}
${F} ::-webkit-scrollbar{width:6px;height:6px}${F} ::-webkit-scrollbar-thumb{background:var(--f-stroke-b);border-radius:6px}${F} ::-webkit-scrollbar-thumb:hover{background:var(--f-txt3)}
${F} :focus-visible{outline:2px solid var(--f-focus)!important;outline-offset:1px!important;box-shadow:inset 0 0 0 1px var(--f-focus-in)!important}
${F} [id*=watermark] *{color:var(--wm)!important}
@media (prefers-reduced-motion:reduce){${F} *{transition:none!important}}
`;
    const s = document.createElement('style'); s.id = 'xfluent-css'; s.textContent = CSS; (document.head || document.documentElement).appendChild(s);
})();

} catch (e) { setTimeout(function () { throw e; }); } }
/* suite-ident.js */ { try {
// =====================================================================
//  SUITE XIII — XIDENT : « Votre nom » rangé dans une pastille (saison 6, ergonomie)
//  Le champ du nom (auteur des documents : scripte, chargé·e de production…) prenait ~150 px dans la barre du haut,
//  se faisait recouvrir par les boutons quand la barre se resserrait, et faisait doublon avec le profil de l'équipe.
//  → une pastille compacte (initiales + prénom) ; un clic ouvre le champ, l'📇 annuaire et la 🎬 fiche projet.
//  Le champ d'origine est déplacé tel quel (mêmes événements, même enregistrement) : rien ne change pour les outils.
// =====================================================================
(function () {
    if (window.XIDENT) return;
    const ini = n => { const p = String(n || '').trim().split(/\s+/).filter(Boolean); return p.length ? (p[0][0] + (p.length > 1 ? p[p.length - 1][0] : '')).toUpperCase() : ''; };
    const short = n => { const p = String(n || '').trim().split(/\s+/).filter(Boolean); if (!p.length) return ''; const f = p[0][0].toUpperCase() + p[0].slice(1).toLowerCase(); return p.length > 1 ? f + ' ' + p[p.length - 1][0].toUpperCase() + '.' : f; };
    function css() { if (document.getElementById('xid-css')) return; const s = document.createElement('style'); s.id = 'xid-css';
        s.textContent = '#xid-chip{display:inline-flex!important;align-items:center;gap:7px;height:30px;max-width:150px;padding:0 10px 0 4px!important;border-radius:999px;cursor:pointer;font:600 12.5px system-ui,"Segoe UI",sans-serif;white-space:nowrap;flex:0 0 auto!important}' +
            '#xid-chip i{font-style:normal;flex:0 0 auto;width:22px;height:22px;border-radius:50%;display:grid;place-items:center;font-size:10.5px;font-weight:800;letter-spacing:.02em;background:rgba(240,179,120,.25);color:var(--text-main,#eee)}' +
            '#xid-chip span{overflow:hidden;text-overflow:ellipsis}#xid-chip.empty span{opacity:.7;font-weight:500}#xid-chip.empty i{background:rgba(127,127,127,.25)}' +
            '#xid-pop{position:fixed;z-index:100050;width:290px;padding:12px;border-radius:10px;background:var(--bg-panel,#2d2d2d);color:var(--text-main,#eee);border:1px solid var(--border-color,#444);box-shadow:0 12px 32px rgba(0,0,0,.4);font:13px system-ui,"Segoe UI",sans-serif}' +
            '#xid-pop label{display:block;font-size:11px;color:var(--text-dim,#999);margin:0 0 6px}#xid-pop .xid-f input{width:100%!important;box-sizing:border-box;min-width:0!important;height:32px;font-size:14px}' +
            '#xid-pop .xid-f{display:block!important}#xid-pop p{margin:8px 0 10px;font-size:11.5px;line-height:1.4;color:var(--text-dim,#999)}#xid-pop .xid-a{display:flex;gap:6px}#xid-pop .xid-a>*{flex:1;display:flex!important;align-items:center;justify-content:center;gap:6px;height:30px;border-radius:8px;border:1px solid var(--border-color,#555);background:var(--bg-panel-alt,#252525);cursor:pointer;font-size:12.5px;color:inherit}' +
            '#xid-pop .xid-a>*:hover{border-color:rgba(240,179,120,.7)}#xid-pop .xid-a .tb-label{margin:0!important;padding:0!important}' +
            'body.light-theme #xid-pop{box-shadow:0 12px 32px rgba(0,0,0,.16)}';
        document.head.appendChild(s); }
    let wrap, inp, chip, pop, extras = [], home;
    function label() { if (!chip) return; const v = (inp.value || '').trim(), ph = (inp.placeholder || 'Votre nom').replace(/\.{3}|…/g, '');
        chip.classList.toggle('empty', !v); { const I = chip.querySelector('i'), S = chip.querySelector(':scope>span'), a = v ? ini(v) : '👤', b = v ? short(v) : ph; if (I.dataset.v !== a) { I.dataset.v = a; I.textContent = a; } if (S.textContent !== b) S.textContent = b; }
        const role = extras.map(e => e.title || '').find(t => t && !/Fiche projet|Annuaire/.test(t));
        { const tt = (v ? v : 'Nom non renseigné') + (role ? ' — ' + role : '') + ' · clic : modifier, annuaire, fiche projet'; if (chip.title !== tt) chip.title = tt; } }
    function close() { if (!pop) return; home.after(inp); pop.remove(); pop = null; label(); }
    function open() {
        if (pop) { close(); return; }
        pop = document.createElement('div'); pop.id = 'xid-pop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'Votre nom');
        const role = extras.map(e => e.title || '').find(t => t && !/Fiche projet|Annuaire/.test(t));
        pop.innerHTML = '<label>' + (role ? 'Nom · ' + role.replace(/[<>&]/g, '') : 'Votre nom') + '</label><div class="xid-f"></div><p>Repris de votre profil d’équipe quand il est renseigné. Il signe vos documents (PDF, rapports) et vos avis.</p><div class="xid-a"></div>';
        pop.querySelector('.xid-f').appendChild(inp);
        extras.forEach(e => { const t = e.title || ''; if (!/Fiche projet|Annuaire/.test(t)) return; const b = document.createElement('button'); b.type = 'button'; b.innerHTML = (/Annuaire/.test(t) ? '📇 Annuaire' : '🎬 Fiche projet'); b.title = t; b.onclick = () => { close(); e.click(); }; pop.querySelector('.xid-a').appendChild(b); });
        if (!pop.querySelector('.xid-a').children.length) pop.querySelector('.xid-a').remove();
        document.body.appendChild(pop); const r = chip.getBoundingClientRect(); pop.style.top = Math.round(r.bottom + 6) + 'px'; pop.style.left = Math.round(Math.max(8, Math.min(innerWidth - 298, r.right - 290))) + 'px';
        setTimeout(() => { try { inp.focus(); inp.select(); } catch (e) { } }, 30);
        inp.addEventListener('keydown', onEnter);
    }
    function onEnter(e) { if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); inp.dispatchEvent(new Event('change', { bubbles: true })); inp.removeEventListener('keydown', onEnter); close(); try { chip.focus(); } catch (x) { } } }
    function mount() {
        inp = document.getElementById('author-name'); if (!inp || document.getElementById('xid-chip')) return !!inp;
        if (!inp.parentElement) return false; css();
        // champ encore sans enveloppe (selon l'ordre d'arrivée des modules) : on la crée autour de lui et de sa seule étiquette ;
        // avant, tous les voisins étaient masqués, donc aussi Enregistrer et Exporter (CADRO)
        wrap = inp.closest('.xn-auth'); if (!wrap) { wrap = document.createElement('span'); wrap.className = 'xn-auth'; const et = inp.previousElementSibling; inp.before(wrap); if (et && et.tagName === 'SPAN' && !et.id && !et.querySelector('button,select,input')) wrap.appendChild(et); wrap.appendChild(inp); }
        extras = [...wrap.children].filter(x => x !== inp && x.tagName === 'SPAN');
        chip = document.createElement('button'); chip.type = 'button'; chip.id = 'xid-chip'; chip.innerHTML = '<i></i><span></span>'; chip.onclick = e => { e.stopPropagation(); open(); };
        home = document.createElement('span'); home.id = 'xid-home'; home.hidden = true;
        inp.before(home); home.after(chip); extras.forEach(x => { x.dataset.xid = 1; x.style.setProperty('display', 'none', 'important'); }); inp.style.setProperty('display', 'none'); inp.dataset.xidHidden = 1;
        // le champ s'affiche dans la fenêtre, caché dans la barre
        const showFix = () => { inp.style.setProperty('display', pop ? 'block' : 'none'); };
        const _o = open; open = function () { _o(); showFix(); }; const _c = close; close = function () { _c(); showFix(); };
        document.addEventListener('mousedown', e => { if (pop && !pop.contains(e.target) && e.target !== chip && !chip.contains(e.target)) close(); }, true);
        inp.addEventListener('input', label); setInterval(label, 1500); label(); return true;
    }
    let n = 0; const go = () => { if (!mount() && ++n < 20) setTimeout(go, 500); };
    try { if (typeof XBOOT !== 'undefined' && XBOOT.ready) XBOOT.ready(() => setTimeout(go, 50), 2940); else throw 0; } catch (e) { addEventListener('load', () => setTimeout(go, 600)); }
    window.XIDENT = { open: () => open(), close: () => close() };
})();

} catch (e) { setTimeout(function () { throw e; }); } }