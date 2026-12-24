// SUITE XIII — modules communs, lot 6. Sources : xiii-src/ (suite-topbar.js, suite-sectors.js, suite-focus.js, suite-keys.js, suite-ctx.js, suite-empty.js, suite-dock.js, suite-insp.js, suite-libtab.js, suite-type.js)
/* suite-topbar.js */ { try {
// =====================================================================
//  SUITE XIII — XTOP : la barre du haut identique dans tous les outils (saison 6, phase B)
//  🏠 · logo · onglets du document ＋ │ 🔎 │ 🗒️ Nouveau ▾ · 📂 Ouvrir · 💾 Enregistrer · ⬇️ Exporter ▾ │ 📤 Vers Suite XIII · 🔗 Partager │ 👥 Équipe · ☁️ Drive · pastille du nom
//  Les boutons propres à l'outil quittent la barre du haut pour la seconde barre (ils seront rangés par secteurs en phase B2).
//  Les boutons d'origine sont gardés (cachés) : les menus ▾ les déclenchent, rien ne change dans le fonctionnement des outils.
// =====================================================================
(function () {
    if (window.XTOP) return;
    const $ = id => document.getElementById(id), vis = e => e && (e.offsetParent || getComputedStyle(e).position === 'fixed') && getComputedStyle(e).display !== 'none';
    const ico = b => ((b.querySelector('.btn-icon') || b).textContent || '').trim(), tip = b => (b.title || b.getAttribute('aria-label') || b.textContent || '').trim();
    const hide = b => { if (!b) return; b.dataset.xtop = 'h'; b.style.setProperty('display', 'none', 'important'); };
    const mk = (id, icon, label, title, onclick) => { let b = $(id); if (!b) { b = document.createElement('button'); b.type = 'button'; b.id = id; b.innerHTML = '<span class="btn-icon">' + icon + '</span><span class="btn-label">' + label + '</span>'; b.title = title; b.onclick = onclick; } return b; };
    const dv = k => { let d = document.querySelector('[data-xtopdv="' + k + '"]'); if (!d) { d = document.createElement('div'); d.className = 'divider xb-dv'; d.dataset.xtopdv = k; } return d; };
    // déplacer un élément SEULEMENT s'il n'est pas déjà à sa place : retirer puis remettre un bouton annule le clic en cours
    // (appui → bouton retiré → relâché ailleurs) et relançait la mise en ordre en boucle (le clic gauche ne marchait plus)
    const into = (p, x) => { if (x && x.parentElement !== p) p.appendChild(x); };
    const order = (p, L) => { let prev = null; L.forEach(x => { if (prev) { if (prev.nextElementSibling !== x) prev.after(x); } else into(p, x); prev = x; }); };
    const menu = (e, at, title, sub, items) => { if (window.XZZB_MENU) window.XZZB_MENU(e, at, title, sub, items); else if (items[0]) items[0][2](); };
    (() => { const st = document.createElement('style'); st.id = 'xtop-css'; st.textContent = '#top-bar #xb-brand{margin-right:10px!important}#top-bar #tabs-container{justify-content:flex-start!important;flex:0 1 auto!important}#top-bar>#xb-file,#top-bar #xb-file{margin-left:auto}#top-bar #xb-file{gap:8px!important}#top-bar #xb-file>button{margin-left:0!important;margin-right:0!important}#top-bar #xb-file>.xb-dv{margin:0 4px!important}#xb-menu [data-i]{justify-content:flex-start!important;text-align:left!important}#xb-menu [data-i]>span:last-child{flex:1;min-width:0}'; document.head.appendChild(st); })();
    let busy = false, done = false, EXPI = () => [], NEWI = () => [];
    // dernier choix fait dans un menu ▾ (proposé en tête du clic droit : « refaire »)
    const last = (k, v) => { try { localStorage.setItem('xiii.ctx.last.' + XIII_APP + '.' + k, v); } catch (e) { } };
    // outils dont la barre du haut est construite autrement (CALENDRIER, PLANNO, CONTRÔLE, ENCODO, LUDO…) :
    // on crée les mêmes zones (xb-tool à vider vers la seconde barre, xb-file à droite) pour leur appliquer la même mise en ordre
    function prepare() {
        const tb = $('top-bar'); if (!tb || $('xb-file')) return;
        const STD = el => el.closest('#xb-home,.xn-homeg>#xb-home,#xb-brand,#tabs-container,[class$="-brand"],#xid-chip,.xn-auth');
        const w = document.createElement('div'); w.id = 'xtop-wrap'; w.style.cssText = 'display:flex;align-items:center;gap:6px';
        const file = document.createElement('span'); file.id = 'xb-file'; file.className = 'btn-group';
        const tool = document.createElement('span'); tool.id = 'xb-tool'; tool.dataset.xtopfb = 1; tool.style.display = 'none';
        w.append(tool, file); tb.appendChild(w);
        const fileLike = b => b.id === 'xf-btn' || b.id === 'xgt-btn' || b.id === 'xsh-btn' || b.id === 'xmd-btn' || b.id === 'xb-solo' || (/🖨️|⬇️|💾|📂/.test(ico(b)) && /(imprim|pdf|export|télécharg|enregistr|ouvrir)/i.test(tip(b)));
        [...tb.querySelectorAll('button')].filter(b => !STD(b) && !b.closest('#xtop-wrap') && fileLike(b)).forEach(b => file.appendChild(b));
        // le reste (boutons, champs, pastilles propres à l'outil) part vers la seconde barre
        const rest = []; [...tb.children].forEach(c => { if (c === w || STD(c) || c.matches('.xn-homeg')) { if (c.matches('.xn-homeg')) [...c.children].forEach(x => { if (x.id !== 'xb-home') rest.push(x); }); return; } if (!c.querySelector('#xb-home,#xb-brand,#tabs-container')) rest.push(c); else [...c.children].forEach(x => { if (!STD(x) && !x.querySelector('#tabs-container')) rest.push(x); }); });
        rest.forEach(x => { if (x.offsetParent || x.matches('button')) tool.appendChild(x); });
    }
    function organize() {
        prepare();
        { const t0 = $('xb-tool'); if (t0 && t0.dataset.xtopfb) document.querySelectorAll('#top-bar .xn-homeg > button:not(#xb-home)').forEach(b => t0.appendChild(b)); }
        const tb = $('top-bar'), file = $('xb-file'), bar = $('xb-bar'), tool = $('xb-tool'); if (!tb || !file || busy) return false; busy = true;
        try {
            const FB = [...file.querySelectorAll(':scope > button, :scope > select')];
            const search = $('xf-btn'), gate = $('xgt-btn');
            const save = FB.find(b => b.tagName === 'BUTTON' && /💾/.test(ico(b)) && b.dataset.xtop !== 'h'), open = FB.find(b => /📂/.test(ico(b))) || [...tb.querySelectorAll('.xn-common button')].find(b => /📂/.test(ico(b)) && /^ouvrir/i.test(tip(b))); // parfois rangé à part par XSET (ordre d'arrivée)
            const sel = $('export-format');
            const exp = FB.filter(b => b !== search && b !== gate && b !== save && b !== open && b.tagName === 'BUTTON' && !/^(xtop-|xsh-btn|xpb-btn|xb-solo|xid-chip|xmd-btn|xzz-ex|xzz-new)/.test(b.id) && !b.closest('.xn-auth') && (b.dataset.xtop === 'h' || vis(b)));
            // ⬇️ Exporter ▾ : formats de rendu + autres exports + fichier du projet
            const json = exp.find(b => /⬇️/.test(ico(b)) && /(\.json|en fichier|fichier du projet)/i.test(tip(b))), render = exp.find(b => /🖨️|🖼️/.test(ico(b)) && /rendu/i.test(tip(b))) || (sel && exp.find(b => /🖼️/.test(ico(b))));
            const others = exp.filter(b => b !== json && b !== render);
            let X = null;
            if (exp.length || sel) {
                EXPI = () => {
                    const it = [];
                    if (sel && render) [...sel.options].forEach(o => { const img = /^(png\w?|jpe?g|webp)$/i.test(o.value); it.push([img ? '🖼️' : '📄', o.textContent.trim() + (!img || /—/.test(o.textContent) ? '' : (/jpe?g/i.test(o.value) ? ' — fichier plus léger' : ' — qualité maximale')), () => { sel.value = o.value; sel.dispatchEvent(new Event('change', { bubbles: true })); render.click(); }]); });
                    // le sous-menu 🖨️ « Exporter, imprimer » est déplié : tous les exports au même niveau
                    others.forEach(b => { const h = b.id === 'xb-exp' && $('xb-hold'); if (h) [...h.querySelectorAll('button')].forEach(x => it.push([ico(x).slice(0, 3) || '📄', tip(x), () => x.click()])); else it.push([ico(b).slice(0, 3) || '📄', tip(b), () => b.click()]); });
                    if (XIII_APP === 'dossier' && typeof startGenerate === 'function') it.push(['📄', 'Dossier complet : PDF, PowerPoint ou Canva', () => startGenerate()]); // le rendu principal manquait au menu
                    if (json) it.push(['📦', 'Fichier du projet : ' + tip(json).replace(/^Exporter\s*/i, ''), () => json.click()]);
                    // saison 7 : même ordre dans tous les outils (imprimer/PDF, tableur, image, autres, fichier du projet en dernier) ;
                    // les tableaux « CSV » sortent désormais en Excel mis en page (le CSV brut reste proposé après l'export)
                    const rank = t => /^Fichier du projet/i.test(t) ? 5 : /pdf|imprim|document|rapport|book|étiquette|dossier/i.test(t) ? 1 : /excel|csv|tableau|classeur|liste|as-run|découpage|patch|adress|tableur/i.test(t) ? 2 : /png|jpe?g|image|visio|svg/i.test(t) ? 3 : 4;
                    const raw = /^(conduco|deviso)$/.test(XIII_APP);
                    it.forEach(x => { if (!raw) x[1] = x[1].replace(/\(CSV, Excel/g, '(Excel').replace(/\(CSV\)/g, '(Excel)').replace(/CSV, Excel, /g, 'Excel, ').replace(/\(CSV,/g, '(Excel,').replace(/CSV\/Excel/g, 'Excel').replace(/^Tableau CSV\b/, 'Tableau'); });
                    it.sort((a, b) => rank(a[1]) - rank(b[1]));
                    return it.map(x => [x[0], x[1], () => { last('exp', x[1]); x[2](); }]);
                };
                X = mk('xtop-exp', '⬇️', 'Exporter ▾', 'Exporter : PDF, images, tableaux, impression, fichier du projet (Ctrl E · clic droit : export rapide)', null);
                X.onclick = e => menu(e, X, '⬇️ Exporter', 'Choisissez ce que vous voulez obtenir.', EXPI());
                exp.forEach(hide); if (sel) hide(sel);
            }
            // 🗒️ Nouveau ▾ : document vierge, exemples types
            const zn = $('xzz-new'), zx = $('xzz-ex') || $('xmd-btn');
            const vierges = [...document.querySelectorAll('[data-xzz="nv"]')].filter(b => b.id !== 'xmd-btn').concat(tool ? [...tool.querySelectorAll(':scope > button, #xtop-moved > button')].filter(b => !b.dataset.xzz && !/^(xzz-new|xtop-new|xzz-ex|xmd-btn)$/.test(b.id) && (/📐/.test(ico(b)) && /exemple/i.test(tip(b)) || /🗒️/.test(ico(b)) && /vierge|nouveau/i.test(tip(b)))) : []).concat([...document.querySelectorAll('#xtop-moved > button[data-xtopnv]')]);
            vierges.forEach(b => { b.dataset.xtopnv = 1; });
            let N = null;
            if (zn || zx || vierges.length) {
                NEWI = () => { const it = vierges.map(b => [ico(b).slice(0, 3) || '🗒️', tip(b), () => b.click()]);
                    if (zx) it.push(['🧩', 'Exemples types : un projet complet à adapter, selon le type de projet', () => zx.click()]);
                    if (!it.length && zn) it.push(['🗒️', 'Nouveau document', () => zn.click()]);
                    return it.map(x => [x[0], x[1], () => { last('new', x[1]); x[2](); }]); };
                N = mk('xtop-new', '🗒️', 'Nouveau ▾', 'Nouveau : document vierge ou exemple type', null);
                N.onclick = e => { const it = NEWI(); if (it.length === 1 && !vierges.length && zn) { zn.click(); return; } menu(e, N, '🗒️ Nouveau', 'Partir d’une page blanche ou d’un exemple à adapter.', it); };
                [zn, zx].concat(vierges).forEach(hide);
            }
            // ordre de la partie « fichier » : 🔎 │ 🗒️ 📂 💾 ⬇️ │ 📤 🔗
            const share = $('xsh-btn') || $('xpb-btn');
            // saison 6 (ZZ) : 📤 Vers Suite XIII rejoint le menu 🔗 Partager (« Envoyer vers un outil ou DOSSIER ») — un seul bouton pour envoyer
            const g1 = gate && share && share.id === 'xsh-btn' ? (hide(gate), null) : gate;
            const seq = [search, dv('a'), N, open, save, X, dv('b'), g1, share].filter(Boolean);
            order(file, seq);
            // restent dans xb-file : boutons propres à l'outil ajoutés après coup → seconde barre
            // 👥 Équipe · ☁️ Drive · pastille du nom (dans certains outils, ce groupe était né dans la seconde barre : il remonte)
            if (bar && !tb.contains(bar)) { file.after(bar); bar.style.marginLeft = '0'; } else if (bar && file.nextElementSibling !== bar && bar.parentElement === file.parentElement) file.after(bar);
            { const host = bar || file, team = $('xb-solo'), chip = $('xid-chip'), auth = chip ? chip.closest('.xn-auth') || chip : null;
                const drive = [...tb.querySelectorAll('button')].find(b => /☁️|☁/.test(ico(b)) && b !== team && !b.closest('#tabs-container'));
                const L = [team, drive, auth].filter(Boolean);
                if (bar) { const d = dv('c'); if (bar.previousElementSibling !== d) bar.before(d); order(host, L); } else if (L.length) order(host, [dv('c')].concat(L)); }
            // boutons propres à l'outil : vers la seconde barre (le ＋ collé aux onglets reste)
            const tbar = $('toolbar');
            if (tool && tbar) {
                let g = $('xtop-moved'); if (!g) { g = document.createElement('span'); g.id = 'xtop-moved'; g.className = 'btn-group'; g.title = 'Boutons de l’outil'; tbar.insertBefore(g, tbar.firstChild); const d = document.createElement('div'); d.className = 'divider'; d.id = 'xtop-moved-dv'; g.after(d); }
                const tabs = $('tabs-container');
                [...tool.querySelectorAll(tool.dataset.xtopfb ? ':scope > *' : ':scope > button')].forEach((b, i) => {
                    if (b.dataset.xtop === 'h' || b === N || (!tool.dataset.xtopfb && !vis(b) && !b.dataset.xtopm)) return;
                    if (tabs && i === 0 && /➕|＋/.test(ico(b))) { if (b.previousElementSibling !== tabs) { b.dataset.xtopTab = 1; tabs.after(b); } return; }
                    b.dataset.xtopm = 1; into(g, b); });
                if (N && N.parentElement !== file) { const r = [open, save, X].find(x => x && x.parentElement === file); file.insertBefore(N, r || null); }
                const empty = !g.querySelector('button'); g.style.display = empty ? 'none' : ''; const d = $('xtop-moved-dv'); if (d) d.style.display = empty ? 'none' : '';
            }
            { const w = file.parentElement === tb ? file : file.closest('#top-bar > *'); if (w) { w.style.marginLeft = 'auto'; [...tb.children].forEach(c => { if (c !== w) c.style.flexGrow = '0'; }); } } // à gauche : 🏠 logo onglets ; à droite : le reste
            done = true; setTimeout(dvClean, 0);
        } catch (e) { try { console.warn('XTOP', e); } catch (x) { } }
        busy = false; return true;
    }
    // un seul trait entre deux groupes visibles : ni en tête, ni en fin, ni deux de suite (boutons absents selon l'outil, groupe 👥 posé plus tard…)
    function dvClean() {
        const tb = $('top-bar'); if (!tb) return;
        // on calcule d'abord quels traits masquer (en ignorant notre propre masquage), puis on n'écrit que les différences
        const L = [...tb.querySelectorAll('button,select,input,.divider,#tabs-container')].filter(e => e.id === 'tabs-container' || !e.closest('#tabs-container'));
        const H = new Set();
        let prev = 'start', last = null;
        L.forEach(e => { if (e.classList.contains('divider') ? (e.dataset.xdvh ? !(e.parentElement && getComputedStyle(e.parentElement).display !== 'none' && e.parentElement.getClientRects().length + (getComputedStyle(e.parentElement).display === 'contents' ? 1 : 0) > 0) : !(e.offsetWidth > 0)) : !(e.offsetWidth > 0)) return;
            if (e.classList.contains('divider')) { if (prev !== 'el') H.add(e); else { prev = 'dv'; last = e; } } else if (!e.closest('.divider')) prev = 'el'; });
        if (prev === 'dv' && last) H.add(last);
        tb.querySelectorAll('.divider').forEach(d => { const want = H.has(d), has = !!d.dataset.xdvh; if (want === has) return; if (want) { d.dataset.xdvh = 1; d.style.setProperty('display', 'none', 'important'); } else { d.style.removeProperty('display'); delete d.dataset.xdvh; } });
    }
    setInterval(() => { if (!busy) dvClean(); }, 2000);
    let T = 0; const again = () => { clearTimeout(T); T = setTimeout(() => { organize(); try { dispatchEvent(new Event('resize')); } catch (e) { } }, 120); };
    function start() { if (!organize()) { setTimeout(start, 400); return; } again(); const tb = $('top-bar'); if (tb) new MutationObserver(ms => { if (!busy && ms.some(m => [...m.addedNodes].some(n => n.nodeType === 1 && n.tagName === 'BUTTON' && !n.dataset.xtop && !n.dataset.xtopSeen && !/^xtop-/.test(n.id) && !n.closest('#tabs-container')))) again(); tb.querySelectorAll('button:not([data-xtop-seen])').forEach(b => { b.dataset.xtopSeen = 1; }); }).observe(tb, { childList: true, subtree: true }); }
    try { if (typeof XBOOT !== 'undefined' && XBOOT.ready) XBOOT.ready(() => setTimeout(start, 80), 2990); else throw 0; } catch (e) { addEventListener('load', () => setTimeout(start, 700)); }
    window.XTOP = { organize, exportItems: () => EXPI(), newItems: () => NEWI() };
})();

} catch (e) { setTimeout(function () { throw e; }); } }
/* suite-sectors.js */ { try {
// =====================================================================
//  SUITE XIII — XSECT : la seconde barre rangée par secteurs, dans le même ordre partout (saison 6, phase B2)
//  ① Créer · ② Afficher · ③ Modifier · ④ Outils métier · ⑤ Assistants │ à droite : l'état (compteurs, « Enregistré à… »)
//  Les éléments sont déplacés tels quels (mêmes boutons, mêmes événements) ; les groupes nommés par l'outil
//  (vues #view-group, annuler #xu-group…) restent entiers. Un secteur vide n'apparaît pas.
//  Activé outil par outil, après validation (liste ON ci-dessous) ; RULES permet de corriger un classement.
// =====================================================================
(function () {
    if (window.XSECT) return;
    const APPX = XIII_APP;
    const ON = ['*']; // validé le 08/11 pour tous les outils (MOODO, STORYBOARDO, SCRIPTO, DECOUP, CADRO vus un par un)
    const RULES = { // corrections par outil : début de l'info-bulle (ou #id) → secteur
        moodo: [['Présentation plein écran', 'aff']],
        plano: [['Sélection', 'cre']],
        decoup: [['Déplier / replier', 'aff'], ['Lecture du découpage', 'aff']],
        storyboardo: [['Personnages et poses', 'cre'], ['Mobilier et décor', 'cre'], ['Flèche de mouvement', 'cre'], ['Bulle de dialogue', 'cre'], ['Fond du plan', 'cre']]
    };
    const SECT0 = [['cre', 'Créer'], ['aff', 'Afficher'], ['mod', 'Modifier'], ['met', 'Outils métier'], ['ass', 'Assistants']];
    // barres à la carte (phase P) : ordre des secteurs choisi par l'utilisateur (le même dans tous les outils) et ★ Favoris en tête
    const JS = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null || (d != null && typeof d === 'object' && (typeof v !== 'object' || Array.isArray(v) !== Array.isArray(d))) ? d : v; } catch (e) { return d; } };
    const KO = 'xiii.ux.bar.order', KF = 'xiii.ux.bar.fav.' + APPX;
    const labOf = b => { const l = ((b.querySelector('.btn-label') || {}).textContent || b.textContent || '').replace(/\s+/g, ' ').trim(); return (l && l.length > 1 && !/^\W+$/.test(l) ? l : (b.title || '').split(/ : | [—·] | \(/)[0]).trim().slice(0, 60); };
    const keyOf = b => b.id ? '#' + b.id : 'l:' + labOf(b);
    const SECT = [];
    function order() { const o = JS(KO, []); SECT.length = 0; SECT.push(['fav', '★ Favoris']); SECT0.slice().sort((a, b) => { const i = o.indexOf(a[0]), j = o.indexOf(b[0]); return (i < 0 ? 99 + SECT0.indexOf(a) : i) - (j < 0 ? 99 + SECT0.indexOf(b) : j); }).forEach(x => SECT.push(x)); SECT.push(['plus', 'Plus']); /* menu « Plus » (suite-more) : toujours en dernier */ }
    order();
    const $ = id => document.getElementById(id);
    const tip = e => ((e.title || e.getAttribute('aria-label') || '') + ' ' + (((e.querySelector && e.querySelector('.btn-label')) || {}).textContent || (e.tagName === 'BUTTON' ? e.textContent : '') || '')).trim();
    const ico = e => (((e.querySelector && e.querySelector('.btn-icon')) || e).textContent || '').trim();
    const TOOLS = 'SYNO|PLANO|DECOUP|CALL SHEETO|CONDUCO|PLANNO|SCRIPTO|DEVISO|CASTO|MATOS|REPERO|LUMO|SONO|STORYBOARDO|CADRO|MOODO|PACKINGO|POSTO|DOSSIER';
    function classify(e) {
        const r = (RULES[APPX] || []).find(([m]) => m[0] === '#' ? e.id === m.slice(1) : (e.title || '').indexOf(m) === 0); if (r) return r[1];
        const t = (e.title || '').trim(), s = tip(e), ic = ico(e);
        if (e.matches('#save-state,.xs-saved,[id$=stats],.ws-stats') || (e.tagName === 'INPUT' && (e.id === 'project-name' || /projet|titre du film/i.test(s + (e.placeholder || ''))))) return 'etat';
        if (/^(Annuler|Rétablir|Historique)/.test(t) || /^[↶↷🕘]/u.test(ic)) return 'mod';
        if (/bibliothèque/i.test(t) && /^(Afficher|Masquer)/.test(t)) return 'aff';
        if (new RegExp('\\bIA\\b|L’IA|l\'IA|🤖|✨|Préremplir|Vérifi|Contrôl|diagnostic|cohérence|depuis (' + TOOLS + ')|Reprendre|Récupérer|Ouvrir .{0,40}dans (' + TOOLS + ')', 'i').test(s) || /^[🤖✨🩺]/u.test(ic)) return 'ass';
        if (e.dataset && e.dataset.view || /\(\d\)$/.test(t) || /^(Vue|Zoom|Afficher|Masquer|Aperçu|Plein écran|Présentation|Filtr|Mode |Précédent|Suivant|Calque|Grille|Légende)/.test(t) || /^[◀▶]$/.test(ic) || /aujourd/i.test(s) || (e.tagName === 'SELECT' && /statut|filtr|tous|vue|zoom/i.test(s + (e.options[e.selectedIndex] || {}).text))) return 'aff';
        if (/^(Ajouter|Nouveau|Nouvelle|Créer|Insérer|Enregistrer le|Importer|Placer|Dessiner)/.test(t) || /^[➕＋]/u.test(ic) || /Catalogue matériel commun/.test(t)) return 'cre';
        if (/^(Dupliquer|Supprimer|Effacer|Vider|Aligner|Trier|Renommer|Modifier|Édition|Sélection|Sélectionner|Gomme|Crayon|Pinceau|Verrouill|Grouper|Déplacer|Rotation)/i.test(t) || /aimant|magnét|sélection/i.test(t)) return 'mod';
        if (e.tagName === 'INPUT' && /recherch|filtr/i.test(s + (e.placeholder || ''))) return 'aff';
        return 'met';
    }
    let busy = false, force = false;
    function arrange() {
        const tb = $('toolbar'); if (!tb || busy || (ON[0] !== '*' && ON.indexOf(APPX) < 0)) return; busy = true;
        try {
            let box = {}; SECT.concat([['etat', 'État']]).forEach(([k, n]) => { let s = tb.querySelector(':scope > .xsec[data-sec="' + k + '"]'); if (!s) { s = document.createElement('span'); s.className = 'btn-group xsec'; s.dataset.sec = k; s.title = n; s.setAttribute('role', 'group'); s.setAttribute('aria-label', n); } box[k] = s; });
            // unités à ranger : groupes nommés entiers, boutons / listes / champs un par un ailleurs
            const units = [];
            { const chip = tb.querySelector('.xn-auth') || tb.querySelector('#xid-chip'); const host = $('xb-bar') || $('xb-file'); if (chip && host && chip.parentElement !== host) host.appendChild(chip); } // le nom appartient à la barre du haut
            const walk = el => [...el.children].forEach(c => {
                if (c.id === 'xb-bar') { const f = $('xb-file'); if (f) f.after(c); return; } // groupe équipe : barre du haut
                if (c.id === 'xtop-moved') { walk(c); return; } if (c.id === 'xtop-moved-dv' || c.id === 'xzz-dv') return;
                if (c.tagName === 'LABEL' && c.querySelector('input,select')) { units.push(c); return; } // libellé qui contient ses champs : gardé entier
                if (c.matches('#xpres,#live-badge')) { c.dataset.xsec = 'etat'; units.push(c); return; } // présence de l'équipe, direct : état
                if (c.classList.contains('xsec') && force) { walk(c); return; } // rangement forcé (favoris changés) : on reprend aussi les boutons déjà rangés
                if (c.classList.contains('xsec') || c.classList.contains('divider') || c.classList.contains('xsec-dv')) return;
                if (c.id && c.querySelector('button,select,input') && !/^(xtop-moved)$/.test(c.id) && c.tagName !== 'BUTTON') { units.push(c); return; } // groupe nommé (vues, annuler…)
                if (/^(BUTTON|SELECT|INPUT)$/.test(c.tagName) || c.matches('#save-state,.xs-saved,[id$=stats],.ws-stats')) { units.push(c); return; }
                if (c.matches('.tb-label') && c.nextElementSibling && /^(INPUT|SELECT)$/.test(c.nextElementSibling.tagName)) { c.dataset.xsecWith = 1; return; } // libellé : suit son champ
                if (c.children.length && c.querySelector('button,select,input')) walk(c); else if (c.id || c.textContent.trim()) units.push(c); // élément d'affichage (titre du mois, pastille…) : suit le bouton qui le précède
            });
            walk(tb);
            let prev = 'met';
            units.forEach(u => {
                const ctl = /^(BUTTON|SELECT|INPUT)$/.test(u.tagName) || u.querySelector('button,select,input');
                if (!ctl && !u.matches('#save-state,.xs-saved,[id$=stats],.ws-stats,#xpres,#live-badge')) { u.dataset.xsec = u.dataset.xsec || prev; box[u.dataset.xsec].appendChild(u); return; }
                const isGrp = !/^(BUTTON|SELECT|INPUT)$/.test(u.tagName) && u.querySelector('button,select,input');
                const FAV = JS(KF, []), fv = /^(BUTTON|SELECT)$/.test(u.tagName) && FAV.indexOf(keyOf(u)) > -1;
                if (u.dataset.xsec === 'fav' && !fv) delete u.dataset.xsec; // retiré des favoris : reclassé
                const k = fv ? (u.dataset.xsec = 'fav') : u.dataset.xsec || (u.dataset.xsec = u.matches('#save-state,#xpres,#live-badge') ? 'etat' : classify(isGrp ? (u.querySelector('button[title]') || u.querySelector('button,select,input')) : u));
                const lab = u.previousElementSibling && u.previousElementSibling.dataset && u.previousElementSibling.dataset.xsecWith ? u.previousElementSibling : null;
                if (lab) box[k].appendChild(lab); box[k].appendChild(u); if (k !== 'etat') prev = k;
            });
            // reconstruction : secteurs dans l'ordre, traits entre eux, état à droite
            [...tb.children].forEach(c => { if (!c.classList.contains('xsec') && !c.id && (c.classList.contains('divider') || !c.querySelector('button,select,input') && !c.textContent.trim())) c.remove(); });
            [...tb.querySelectorAll('.xsec-dv')].forEach(d => d.remove());
            let first = true;
            SECT.forEach(([k]) => { const s = box[k]; if (!s.children.length) { s.remove(); return; } s.style.display = ''; let d = null; if (!first) { d = document.createElement('div'); d.className = 'divider xsec-dv'; tb.appendChild(d); } tb.appendChild(s);
                const shown = [...s.querySelectorAll('button,select,input')].some(x => x.offsetWidth > 2) || [...s.children].some(c => c.offsetWidth > 2 && !c.querySelector('button,select,input'));
                if (!shown) { s.style.display = 'none'; if (d) d.remove(); return; } first = false; });
            if (box.etat.children.length) { box.etat.style.marginLeft = 'auto'; tb.appendChild(box.etat); } else box.etat.remove();
            [...tb.children].forEach(c => { if (!c.classList.contains('xsec') && !c.classList.contains('xsec-dv') && !c.id && !c.querySelector('button,select,input') && !c.textContent.trim()) c.remove(); });
        } catch (e) { try { console.warn('XSECT', e); } catch (x) { } }
        busy = false; try { dispatchEvent(new Event('resize')); } catch (e) { }
    }
    function css() { const s = document.createElement('style'); s.id = 'xsect-css'; s.textContent = '#toolbar>.xsec-dv{display:block!important;flex:0 0 auto}#toolbar>#xzz-dv,#toolbar>.divider:not(.xsec-dv){display:none!important}@media (max-width:1150px){#toolbar .tb-hint{display:none!important}}#toolbar>.xsec[data-sec=etat]{flex:0 1 auto;min-width:0;overflow:hidden}#toolbar>.xsec[data-sec=etat] input{min-width:60px!important;max-width:220px;flex:0 1 auto}@media (max-width:1280px){#toolbar>.xsec[data-sec=etat] input[type=text],#toolbar>.xsec[data-sec=etat] input:not([type]){width:clamp(70px,11vw,170px)!important}}#toolbar>#xtop-moved-dv,#toolbar>#xtop-moved:empty{display:none!important}#toolbar>.xsec{display:inline-flex;align-items:center;gap:6px;flex:0 0 auto}#toolbar>.xsec>.btn-group,#toolbar>.xsec>span[id]{display:inline-flex;gap:inherit;margin:0;padding:0;border:0;background:none;width:auto!important;min-width:0!important;flex:0 0 auto!important}'; document.head.appendChild(s); }
    let T = 0; const again = () => { clearTimeout(T); T = setTimeout(arrange, 150); };
    // la pastille du nom (XIDENT) peut se monter après le rangement : elle remonte dans la barre du haut
    function chipUp() { const tb = $('toolbar'); if (!tb) return; const xb = tb.querySelector('#xb-bar'), f = $('xb-file'); if (xb && f && f.nextElementSibling !== xb) f.after(xb); ['xdr-btn', 'xdr-chip'].forEach(id => { const e = tb.querySelector('#' + id), h = $('xb-bar') || $('xb-file'); if (!e || !h) return; const ch = h.querySelector('#xid-chip'), at = ch ? (ch.closest('.xn-auth') || ch) : null; if (at && at.parentElement === h) { if (e.nextElementSibling !== at) { h.insertBefore(e, at); again(); } } else if (e.parentElement !== h) { h.appendChild(e); again(); } }); /* ☁️ Drive : toujours dans la barre du haut */ const c = tb.querySelector('#xid-chip'); if (!c) return; const w = c.closest('.xn-auth') || c, host = $('xb-bar') || $('xb-file'); if (host && !host.contains(w)) host.appendChild(w); }
    function start() { let n = 0; const iv = setInterval(() => { chipUp(); if (++n > 20) clearInterval(iv); }, 500); if ((ON[0] !== '*' && ON.indexOf(APPX) < 0)) return; css(); arrange(); const tb = $('toolbar'); if (tb) new MutationObserver(ms => { if (!busy && ms.some(m => [...m.addedNodes].some(n => n.nodeType === 1 && !n.classList.contains('xsec') && !n.classList.contains('xsec-dv') && (n.parentElement === tb || (n.parentElement && n.parentElement.id === 'xtop-moved') || (n.matches && n.matches('button,select,input') && !n.closest('.xsec')))))) again(); }).observe(tb, { childList: true, subtree: true }); }
    try { if (typeof XBOOT !== 'undefined' && XBOOT.ready) XBOOT.ready(() => setTimeout(start, 140), 2995); else throw 0; } catch (e) { addEventListener('load', () => setTimeout(start, 900)); }
    addEventListener('storage', e => { if (e.key === KO || e.key === KF) { order(); force = true; try { arrange(); } finally { force = false; } } });
    window.XSECT = { arrange, classify, ON, SECT0, keyOf, labOf, refresh: () => { order(); force = true; try { arrange(); } finally { force = false; } } };
})();

} catch (e) { setTimeout(function () { throw e; }); } }
/* suite-focus.js */ { try {
// =====================================================================
//  SUITE XIII — XFOCUS : mode focus (saison 6, phase B)
//  Une touche (F) masque la barre du haut, la seconde barre et les panneaux annexes de l'outil :
//  il ne reste que la zone de travail (écriture dans SCRIPTO, plan dans PLANO, conducteur à l'antenne…).
//  F ou Échap pour revenir. Bouton ⛶ dans le secteur ② Afficher, commande « Mode focus » dans Ctrl K.
//  Rien n'est retiré de la page : les éléments sont seulement cachés par une classe sur <body>.
// =====================================================================
(function () {
    if (window.XFOCUS) return;
    const APPX = XIII_APP, $ = id => document.getElementById(id);
    // panneaux annexes masqués en plus des deux barres (la zone de travail reste)
    const PANELS = {
        conduco: '#props-panel', encodo: '#side', repero: '#side-col'
    };
    const KEY = 'xiii.focus.' + APPX;
    function css() {
        if ($('xfocus-css')) return; const s = document.createElement('style'); s.id = 'xfocus-css';
        const extra = PANELS[APPX] ? ',body.xfocus ' + PANELS[APPX].split(',').join(',body.xfocus ') : '';
        s.textContent = 'body.xfocus #top-bar,body.xfocus #toolbar,body.xfocus #xs-gear,body.xfocus #xt-tab,body.xfocus #xoff,body.xfocus #dev-credit' + extra + '{display:none!important}' +
            '#xfocus-out{position:fixed;top:8px;left:50%;transform:translateX(-50%);box-shadow:0 6px 18px rgba(0,0,0,.35);z-index:100040;display:none;align-items:center;gap:8px;height:30px;padding:0 12px;border-radius:999px;border:1px solid var(--border-color,#555);background:var(--bg-panel,#2d2d2d);color:var(--text-main,#eee);font:600 12.5px system-ui,"Segoe UI",sans-serif;cursor:pointer;opacity:0;pointer-events:none;transition:opacity .2s}' +
            '#xfocus-out.show,#xfocus-out:focus-visible{opacity:1;pointer-events:auto}#xfocus-out kbd{font:600 11px ui-monospace,monospace;padding:1px 5px;border-radius:4px;border:1px solid var(--border-color,#666)}body.xfocus #xfocus-out{display:inline-flex}' +
            '@media print{#xfocus-out{display:none!important}}';
        document.head.appendChild(s);
    }
    function relayout() { try { window.dispatchEvent(new Event('resize')); } catch (e) { } }
    function set(on) {
        css(); document.body.classList.toggle('xfocus', !!on);
        const b = $('xfocus-btn'); if (b) b.setAttribute('aria-pressed', on ? 'true' : 'false');
        try { sessionStorage.setItem(KEY, on ? '1' : ''); } catch (e) { }
        relayout(); setTimeout(relayout, 60);
        const o = $('xfocus-out'); if (o) { o.title = 'Quitter le mode focus (F ou Échap)'; clearTimeout(hideT); o.classList.toggle('show', !!on); if (on) hideT = setTimeout(() => { hideT = 0; o.classList.remove('show'); }, 3000); }
    }
    let hideT = 0;
    // le bouton « Quitter » se montre 3 s à l'entrée, puis quand la souris approche du bord haut (il ne cache rien le reste du temps)
    document.addEventListener('mousemove', e => { if (!on()) return; const o = $('xfocus-out'); if (!o) return; if (e.clientY < 48) { clearTimeout(hideT); o.classList.add('show'); } else if (!hideT || e.clientY > 90) { if (!o.matches(':hover')) o.classList.remove('show'); } }, { passive: true });
    document.addEventListener('touchstart', e => { if (!on() || !e.touches[0] || e.touches[0].clientY > 60) return; const o = $('xfocus-out'); if (o) { o.classList.add('show'); clearTimeout(hideT); hideT = setTimeout(() => { hideT = 0; o.classList.remove('show'); }, 4000); } }, { passive: true });
    const on = () => document.body.classList.contains('xfocus');
    const typing = t => t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
    const modal = () => [...document.querySelectorAll('[role=dialog],.modal,.modal-overlay,#xf-ov,#xtour-ov,.xtour')].some(e => e.offsetWidth > 0 && getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden');
    function mount() {
        const tb = $('toolbar'); if (!tb || $('xfocus-btn')) return;
        css();
        const b = document.createElement('button'); b.type = 'button'; b.id = 'xfocus-btn'; b.dataset.xsec = 'aff';
        b.title = 'Mode focus (F) : masque les barres pour ne garder que la zone de travail'; b.setAttribute('aria-pressed', 'false');
        b.innerHTML = '<span class="btn-icon">⛶</span><span class="btn-label">Focus</span>'; b.onclick = () => set(!on());
        const aff = tb.querySelector(':scope > .xsec[data-sec="aff"]'); (aff || tb).appendChild(b);
        const o = document.createElement('button'); o.type = 'button'; o.id = 'xfocus-out'; o.innerHTML = '⛶ Quitter le focus <kbd>F</kbd>'; o.onclick = () => set(false); document.body.appendChild(o);
        try { if (sessionStorage.getItem(KEY) === '1') set(true); } catch (e) { }
    }
    document.addEventListener('keydown', e => {
        if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || typing(e.target)) return;
        if ((e.key === 'f' || e.key === 'F') && !e.repeat && $('xfocus-btn') && !modal()) { e.preventDefault(); set(!on()); }
        else if (e.key === 'Escape' && on() && !modal()) set(false);
    });
    let n = 0; const go = () => { if ($('toolbar')) mount(); else if (++n < 10) setTimeout(go, 500); };
    try { if (typeof XBOOT !== 'undefined' && XBOOT.ready) XBOOT.ready(() => setTimeout(go, 400), 2997); else throw 0; } catch (e) { addEventListener('load', () => setTimeout(go, 1200)); }
    window.XFOCUS = { set, toggle: () => set(!on()), on };
})();

} catch (e) { setTimeout(function () { throw e; }); } }
/* suite-keys.js */ { try {
// =====================================================================
//  SUITE XIII — XKEYS : raccourcis harmonisés (saison 6, phase B)
//  Même touche = même action dans tous les outils. Communs à toute la suite :
//    Ctrl K rechercher · ? fiche des raccourcis · Ctrl S enregistrer · Ctrl Z / Ctrl Y annuler / rétablir
//    Ctrl O ouvrir (📂) · Ctrl E exporter (⬇️ Exporter ▾) · F mode focus · N nouvel élément · Ctrl D dupliquer
//    Suppr supprimer la sélection · 1…9 changer de vue · Échap fermer / désélectionner
//  Ce module ajoute Ctrl O et Ctrl E (boutons de la barre du haut) ; les autres sont gérés par chaque outil
//  ou par les modules communs (XFOCUS, XUX…). Un outil qui gère déjà la combinaison garde la main.
// =====================================================================
(function () {
    if (window.XKEYS) return;
    const $ = id => document.getElementById(id), vis = e => e && e.offsetWidth > 0 && getComputedStyle(e).display !== 'none';
    const ico = b => ((b.querySelector('.btn-icon') || b).textContent || '').trim();
    const typingOK = t => !(t && t.isContentEditable); // Ctrl O / Ctrl E restent actifs dans un champ (pas de conflit d'écriture), sauf texte riche
    const openBtn = () => { const f = $('xb-file'); return f ? [...f.querySelectorAll('button')].find(b => /📂/.test(ico(b)) && b.dataset.xtop !== 'h') : null; };
    const expBtn = () => $('xtop-exp') || $('xb-exp');
    // la liste commune, affichée en tête de la fiche « ? » et de la fiche imprimée
    const LIST = [['Ctrl K', 'Rechercher, ou lancer une action de n\'importe quel outil'], ['?', 'Cette fiche'], ['Ctrl S', 'Enregistrer'], ['Ctrl O', 'Ouvrir un fichier du projet (📂)'], ['Ctrl E', 'Exporter : PDF, images, tableaux… (⬇️ Exporter ▾)'], ['Ctrl Z / Ctrl Y', 'Annuler / rétablir'], ['N', 'Nouvel élément (plan, ligne, talent, lieu…), dans les outils qui en ont un'], ['Ctrl D', 'Dupliquer la sélection'], ['Suppr', 'Supprimer la sélection'], ['1 … 9', 'Changer de vue'], ['F', 'Mode focus : seulement la zone de travail'], ['I', 'Propriétés : afficher / masquer le panneau de droite (outils qui en ont un)'], ['Ctrl Maj P', 'Présentation client (masque les boutons d\'édition)'], ['Échap', 'Fermer une fenêtre, désélectionner, quitter le focus']];
    // N : les outils qui n'avaient pas de touche « nouvel élément » utilisent le bouton ➕ de leur secteur ① Créer
    const OWN_N = /^(casto|conduco|decoup|deviso|lumo|moodo|packingo|posto|repero|ressourco|scripto|sono|soustitro|transporto)$/;
    const addBtn = () => { const s = document.querySelector('#toolbar > .xsec[data-sec="cre"]'); return s ? [...s.querySelectorAll('button')].find(b => vis(b) && !b.disabled && /^[➕＋]/.test(ico(b))) : null; };
    const modal = () => [...document.querySelectorAll('[role=dialog],.modal,.modal-overlay,#xf-ov,#xt-pop')].some(e => e.offsetWidth > 0 && getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden');
    document.addEventListener('keydown', e => {
        if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.repeat || (e.key !== 'n' && e.key !== 'N') || OWN_N.test(XIII_APP)) return;
        const t = e.target; if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) || modal()) return;
        const b = addBtn(); if (!b) return; e.preventDefault(); b.click();
    });
    document.addEventListener('keydown', e => {
        if (e.defaultPrevented || !(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey || !typingOK(e.target)) return;
        const k = (e.key || '').toLowerCase(); let b = null;
        if (k === 'o') b = openBtn(); else if (k === 'e') b = expBtn();
        if (!b || !vis(b) || b.disabled) return;
        e.preventDefault(); b.click();
    });
    window.XKEYS = { LIST };
})();

} catch (e) { setTimeout(function () { throw e; }); } }
/* suite-ctx.js */ { try {
// =====================================================================
//  SUITE XIII — XCTX : clic droit sur les barres (saison 6, phase B)
//  Clic droit sur un bouton de la barre du haut ou de la barre d'outils = raccourcis rapides, au même endroit partout :
//    ⬇️ Exporter ▾ → tous les formats d'un coup, « ⚡ refaire » le dernier export en tête
//    📤 Vers Suite XIII → chaque destination directement (sans passer par la grande fenêtre)
//    🗒️ Nouveau ▾ → document vierge / exemples · 💾 → enregistrer, fichier du projet, versions · 🏠 → accueil ici ou dans un nouvel onglet
//    tout bouton → lancer, lui associer une touche du clavier, le masquer de la barre (barre simplifiée)
//  Clic droit dans une zone vide des barres → réafficher les boutons masqués, mode focus, recherche, raccourcis, paramètres.
//  Maj + clic droit garde le menu habituel du navigateur. Les menus des zones de travail (propres à chaque outil) ne changent pas.
// =====================================================================
(function () {
    if (window.XCTX) return;
    const APPX = XIII_APP, $ = id => document.getElementById(id);
    const J = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null || (d != null && typeof d === 'object' && (typeof v !== 'object' || Array.isArray(v) !== Array.isArray(d))) ? d : v; } catch (e) { return d; } };
    const W = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
    const ico = b => ((b.querySelector('.btn-icon') || b).textContent || '').trim().slice(0, 3);
    // même libellé que la liste des commandes (Ctrl K) et les raccourcis personnels (XUX)
    const labOf = b => { const l = ((b.querySelector('.btn-label') || {}).textContent || b.textContent || '').replace(/\s+/g, ' ').trim(); return (l && l.length > 1 && !/^\W+$/.test(l) ? l : (b.title || '').split(/ : | [—·] | \(/)[0]).trim().slice(0, 60); };
    const clean = s => String(s || '').replace(/\s*▾\s*$/, '');
    const KH = 'xiii.ctx.hide.' + APPX, KL = k => 'xiii.ctx.last.' + APPX + '.' + k;
    const lastOf = k => { try { return localStorage.getItem(KL(k)) || ''; } catch (e) { return ''; } };
    const setLast = (k, v) => { try { localStorage.setItem(KL(k), v); } catch (e) { } };
    const say = m => { try { if (typeof toastX === 'function') return toastX(m); if (typeof toast === 'function') return toast(m); } catch (e) { } };
    // ---------- menu à l'endroit du clic (même présentation que les menus ▾ de la barre) ----------
    function show(e, title, sub, items) {
        document.querySelectorAll('#xb-menu').forEach(m => m.remove());
        if (!items.length || !window.XZZB_MENU) return;
        const x = e.clientX, y = e.clientY, at = { getBoundingClientRect: () => ({ bottom: y - 6, left: x + 60, top: y, right: x }) };
        XZZB_MENU(e, at, title, sub, items);
        const m = $('xb-menu'); if (!m) return; m.dataset.xctx = 1;
        const r = m.getBoundingClientRect(); if (r.bottom > innerHeight - 8) m.style.top = Math.max(8, innerHeight - r.height - 8) + 'px';
        if (r.right > innerWidth - 8) m.style.left = Math.max(8, innerWidth - r.width - 8) + 'px';
    }
    // « ⚡ refaire » le dernier choix d'une liste
    const again = (k, list, verb) => { const l = lastOf(k), hit = l && list.find(x => x[1] === l || x[3] === l); return hit ? [['⚡', verb + ' : ' + clean(hit[1]).split(/ : | [—·] /)[0], hit[2]]] : []; };
    // ---------- touches du clavier ----------
    const RESERVED = /^(Ctrl\+[KSOEZYDP]|Ctrl\+Maj\+P|[FIN?1-9]|Escape|Delete|Backspace|Enter|Tab|Espace)$/;
    function bindKey(b) {
        const lab = labOf(b); if (!lab) return;
        let box = $('xctx-key'); if (box) box.remove(); box = document.createElement('div'); box.id = 'xctx-key';
        box.innerHTML = '<b>⌨️ Raccourci pour « ' + lab.replace(/[<>&]/g, '') + ' »</b><span>Tapez la combinaison voulue (ex. Alt + E, Ctrl + Maj + L)… Échap pour annuler.</span>';
        document.body.appendChild(box);
        const k = ev => {
            ev.preventDefault(); ev.stopPropagation();
            if (ev.key === 'Escape') { done(); return; }
            const key = ev.key.length === 1 ? ev.key.toUpperCase() : ev.key; if (/^(Control|Shift|Alt|Meta)$/.test(key)) return;
            const c = [ev.ctrlKey || ev.metaKey ? 'Ctrl' : '', ev.altKey ? 'Alt' : '', ev.shiftKey ? 'Maj' : '', key === ' ' ? 'Espace' : key].filter(Boolean).join('+');
            if (RESERVED.test(c)) { box.querySelector('span').textContent = '« ' + c + ' » est déjà un raccourci de toute la suite. Essayez avec Alt ou Ctrl + Maj… (Échap pour annuler)'; return; }
            const K = J('xiii.ux.keys.' + APPX, {}); K[c] = lab; W('xiii.ux.keys.' + APPX, K); done(); say('⌨️ ' + c + ' → « ' + lab + ' » (liste dans la fiche ?)');
        };
        const done = () => { document.removeEventListener('keydown', k, true); box.remove(); };
        document.addEventListener('keydown', k, true);
    }
    // ---------- boutons masqués (barre d'outils simplifiée) ----------
    const keyOf = b => b.id ? '#' + b.id : 'l:' + labOf(b);
    function applyHidden() {
        const H = J(KH, []), tb = $('toolbar'); if (!tb) return; let ch = false;
        tb.querySelectorAll('button[data-xctxh]').forEach(b => { if (H.indexOf(keyOf(b)) < 0) { b.style.removeProperty('display'); delete b.dataset.xctxh; ch = true; } });
        if (H.length) tb.querySelectorAll('button').forEach(b => { if (!b.dataset.xctxh && H.indexOf(keyOf(b)) > -1) { b.dataset.xctxh = 1; b.style.setProperty('display', 'none', 'important'); ch = true; } });
        if (ch) try { if (window.XSECT) XSECT.arrange(); } catch (e) { }
    }
    function hide(b) { const H = J(KH, []), k = keyOf(b); if (H.indexOf(k) < 0) H.push(k); W(KH, H); applyHidden(); say('🙈 « ' + labOf(b) + ' » masqué : clic droit sur la barre pour le réafficher'); }
    function unhide(k) { W(KH, J(KH, []).filter(x => k !== '*' && x !== k)); applyHidden(); }
    function hiddenLabel(k) { const tb = $('toolbar'), b = tb && [...tb.querySelectorAll('button[data-xctxh]')].find(x => keyOf(x) === k); return b ? [ico(b), labOf(b)] : ['•', k.replace(/^l:|^#/, '')]; }
    // ---------- menus ----------
    function forButton(e, b) {
        const lab = labOf(b), id = b.id, it = [], inTool = !!b.closest('#toolbar'), i0 = ico(b) || '•';
        if (id === 'xtop-exp' && window.XTOP && XTOP.exportItems) { const L = XTOP.exportItems(); it.push(...again('exp', L, 'Refaire'), ...L); }
        else if (id === 'xtop-new' && window.XTOP && XTOP.newItems) { const L = XTOP.newItems(); it.push(...L); }
        else if (id === 'xgt-btn' && typeof XLINKS !== 'undefined' && typeof XGATE !== 'undefined') { // XLINKS, XGATE : constantes du code commun (pas sur window)
            const T = XLINKS.T, L = XLINKS.from(APPX).filter(x => T[x[1]]).map(x => [T[x[1]][0], 'Vers ' + T[x[1]][1] + ' : ' + x[2], () => { setLast('gate', x[1]); XGATE.go(x[1]); }, x[1]]);
            const l = lastOf('gate'), h = L.find(x => x[3] === l); if (h) it.push(['⚡', 'Renvoyer vers ' + T[l][1] + ' : comme la dernière fois', h[2]]);
            it.push(...L.map(x => x.slice(0, 3)), ['📤', 'Toutes les destinations : la fenêtre Vers Suite XIII', () => b.click()]);
        }
        else if (/💾/.test(i0) && b.closest('#xb-file')) {
            it.push(['💾', 'Enregistrer : dans ce navigateur (Ctrl S)', () => b.click()]);
            const f = window.XTOP && XTOP.exportItems ? XTOP.exportItems().find(x => /^Fichier du projet/.test(x[1])) : null; if (f) it.push(['📦', 'Enregistrer en fichier : à garder ou transmettre', f[2]]);
            const v = $('xhs-btn'); if (v) it.push(['🗂️', 'Versions : revenir à un état précédent', () => v.click()]);
        }
        else if (id === 'xb-home') it.push(['🏠', 'Accueil', () => b.click()], ['↗', 'Accueil dans un nouvel onglet', () => window.open('index.html', '_blank')]);
        else if (id === 'xfocus-btn') it.push(['⛶', 'Mode focus (F)', () => b.click()]);
        else it.push(['▶', clean(lab) || 'Lancer', () => b.click()]);
        it.push(['⌨️', 'Associer une touche du clavier : lancer ce bouton sans la souris', () => bindKey(b)]);
        if (inTool) it.push(['🙈', 'Masquer ce bouton : barre simplifiée (clic droit sur la barre pour le réafficher)', () => hide(b)]);
        show(e, (i0 + ' ' + clean(lab)).trim(), (b.title || 'Raccourcis de ce bouton').replace(/[<>&]/g, '').slice(0, 160), it);
    }
    function forBar(e) {
        const it = [], H = J(KH, []);
        if (H.length) { H.forEach(k => { const [i, l] = hiddenLabel(k); it.push(['👁', 'Réafficher « ' + l + ' »', () => unhide(k)]); }); if (H.length > 1) it.push(['👁', 'Réafficher tous les boutons masqués', () => unhide('*')]); }
        if (window.XFOCUS && $('xfocus-btn')) it.push(['⛶', 'Mode focus (F) : seulement la zone de travail', () => XFOCUS.toggle()]);
        const s = $('xf-btn'); if (s) it.push(['🔎', 'Rechercher (Ctrl K)', () => s.click()]);
        it.push(['⌨️', 'Fiche des raccourcis (?)', () => document.dispatchEvent(new KeyboardEvent('keydown', { key: '?', bubbles: true }))]);
        if (window.XBARCFG) it.unshift(['🧰', 'Personnaliser les barres… (ordre, favoris, boutons masqués)', () => XBARCFG.open()]);
        const g = $('xs-gear'); if (g) it.push(['⚙️', 'Paramètres de l\'outil', () => g.click()]);
        show(e, '🧰 Barres', H.length ? H.length + XN(H.length, ' bouton(s) masqué(s) dans cet outil.') : 'Astuce : clic droit sur un bouton pour ses raccourcis.', it);
    }
    document.addEventListener('contextmenu', e => {
        if (e.shiftKey || e.defaultPrevented) return;
        const t = e.target; if (!t.closest || !t.closest('#top-bar,#toolbar') || t.closest('#tabs-container,input,select,textarea,[contenteditable]')) return;
        const b = t.closest('button'); e.preventDefault(); e.stopPropagation();
        if (b && !b.disabled) forButton(e, b); else forBar(e);
    }, true);
    // ---------- clic droit dans la zone de travail (outils qui n'ont pas leur propre menu) ----------
    // ordre commun : actions de l'élément (Modifier, Dupliquer, Copier, Supprimer, puis les siennes) │ Nouveau, Annuler, Rétablir │ Exporter, Envoyer │ Focus, Rechercher
    const OWNCTX = /^(conduco|decoup|plano|syno|storyboardo|sono|ludo)$/; // ces outils gardent leur menu (déjà riche) ; le reste de la page suit le menu commun
    const RANK = [[/modifier|éditer|renommer|ouvrir|détails?|fiche/i, 0], [/dupliquer|copie/i, 1], [/copier/i, 2], [/supprimer|retirer|effacer|✕|🗑/i, 9]];
    const rank = b => { const t = labOf(b) + ' ' + (b.title || '') + ' ' + ico(b); for (const [r, n] of RANK) if (r.test(t)) return n; return 5; };
    const ITEM = '[data-id],[data-uid],[data-key],[data-idx],[data-i],tr,li,.card,.row,[class*=card],[class*=item]';
    function elemActions(t) {
        const out = []; let el = t.closest(ITEM);
        for (let k = 0; el && k < 3; k++) { const B = [...el.querySelectorAll('button,[role=button]')].filter(b => b.offsetWidth > 0 && !b.disabled && !b.closest('#top-bar,#toolbar') && labOf(b)); if (B.length) { B.sort((a, b) => rank(a) - rank(b)).slice(0, 8).forEach(b => out.push([ico(b) || '•', (labOf(b) + (b.title && b.title !== labOf(b) ? ' : ' + b.title : '')).slice(0, 120), () => b.click()])); break; } el = el.parentElement && el.parentElement.closest(ITEM); }
        return out;
    }
    const tbBtn = rx => { const tb = $('toolbar'); return tb ? [...tb.querySelectorAll('button')].find(b => b.offsetWidth > 0 && !b.disabled && rx.test(ico(b) + ' ' + (b.title || ''))) : null; };
    function forWork(e, t) {
        const it = [], sel = String(getSelection ? getSelection() : '').trim();
        if (sel) it.push(['📋', 'Copier la sélection : ' + sel.slice(0, 40), () => { try { navigator.clipboard.writeText(sel); say('📋 Copié'); } catch (x) { document.execCommand('copy'); } }]);
        it.push(...elemActions(t));
        const add = tbBtn(/^[➕＋]/); if (add) it.push(['➕', 'Nouvel élément (N) : ' + (add.title || labOf(add)), () => add.click()]);
        const un = tbBtn(/^↶|Annuler/), re = tbBtn(/^↷|Rétablir/); if (un) it.push(['↶', 'Annuler (Ctrl Z)', () => un.click()]); if (re) it.push(['↷', 'Rétablir (Ctrl Y)', () => re.click()]);
        if (window.XTOP && XTOP.exportItems && XTOP.exportItems().length) it.push(['⬇️', 'Exporter… (Ctrl E)', () => setTimeout(() => forButton(e, $('xtop-exp') || document.body), 0)]);
        const g = $('xgt-btn'); if (g && g.offsetWidth) it.push(['📤', 'Envoyer vers un autre outil…', () => setTimeout(() => forButton(e, g), 0)]);
        if (window.XFOCUS && $('xfocus-btn')) it.push(['⛶', (XFOCUS.on() ? 'Quitter le mode focus' : 'Mode focus') + ' (F)', () => XFOCUS.toggle()]);
        const s = $('xf-btn'); if (s) it.push(['🔎', 'Rechercher (Ctrl K)', () => s.click()]);
        if (it.length) show(e, '🧰 ' + (document.title || '').split(/ [—·:-] /)[0].slice(0, 30), 'Maj + clic droit : menu du navigateur.', it);
    }
    document.addEventListener('contextmenu', e => {
        if (e.shiftKey || e.defaultPrevented || OWNCTX.test(APPX)) return;
        const t = e.target; if (!t.closest || !$('toolbar') || t.closest('#top-bar,#toolbar,input,select,textarea,[contenteditable],a[href],img,video,canvas,[role=dialog],.modal,.modal-overlay,#xb-menu,#xt-pop,#xt-block,#xt-bar,#xs-ov,#xs-gear')) return;
        e.preventDefault(); forWork(e, t);
    }); // phase de propagation : un outil qui a son propre menu (preventDefault) garde la main
    // ---------- styles de la fenêtre « tapez la combinaison » ----------
    const st = document.createElement('style'); st.id = 'xctx-css';
    st.textContent = '#xctx-key{position:fixed;left:50%;top:84px;transform:translateX(-50%);z-index:2147483002;display:flex;flex-direction:column;gap:6px;max-width:420px;padding:14px 16px;border-radius:12px;background:var(--bg-panel,#2d2d2d);color:var(--text-main,#eee);border:1px solid rgb(240,179,120);box-shadow:0 12px 32px rgba(0,0,0,.45);font:13px system-ui,"Segoe UI",sans-serif}#xctx-key span{color:var(--text-dim,#aaa);font-size:12.5px}';
    (document.head || document.documentElement).appendChild(st);
    let n = 0; const iv = setInterval(() => { applyHidden(); if (++n > 10) clearInterval(iv); }, 1500);
    window.XCTX = { applyHidden, unhide, hide };
})();

} catch (e) { setTimeout(function () { throw e; }); } }
/* suite-empty.js */ { try {
// =====================================================================
//  SUITE XIII — XEMPTY : écrans vides utiles (saison 6, phase B)
//  Quand un outil est vide, son écran d'accueil propose toujours les mêmes trois choix, dans le même ordre :
//    📐 Partir d'un exemple · 📥 Importer · ➕ Commencer de zéro
//  Chaque choix lance le bouton que l'outil avait déjà (dans l'écran d'accueil, sinon dans les barres) ;
//  un choix que l'outil ne sait pas faire n'est pas affiché. Les boutons d'origine repris par les trois choix sont masqués,
//  les autres restent. L'écran disparaît comme avant, dès que l'outil a du contenu (c'est l'outil qui le gère).
// =====================================================================
(function () {
    if (window.XEMPTY) return;
    const APPX = XIII_APP, $ = id => document.getElementById(id);
    // écran d'accueil de chaque outil (SYNO n'en avait pas : il est créé quand le schéma est vide)
    const CARD = { soustitro: '.empty', casto: '.empty', deviso: '.welcome', graphico: '.gx-empty', lumo: '.empty', matos: '.ct-empty', moodo: '.welcome', packingo: '.welcome', posto: '.empty', repero: '.side-empty', scripto: '.welcome', sono: '.empty', transporto: '.empty', syno: '#xem-syno' };
    const FIRST = () => typeof window.XIII_FIRST === 'function'; // outils qui chargeaient un exemple d'office (CONDUCO, DECOUP, PLANO) : vierges + choix à la première ouverture
    // BACKUPO a son propre écran vide : il suit seulement le lien #exemple (l'outil demande avant de remplacer un projet)
    if (APPX === 'backupo') { let w = location.hash === '#exemple'; try { const t = +localStorage.getItem('xiii.want.ex.backupo') || 0; localStorage.removeItem('xiii.want.ex.backupo'); if (Date.now() - t < 20000) w = true; } catch (e) { } if (w) { const g = () => setTimeout(() => { history.replaceState(null, '', location.pathname + location.search); loadExample(); }, 900); if (document.readyState === 'complete') g(); else addEventListener('load', g); } }
    if (!CARD[APPX] && !/^(conduco|decoup|plano)$/.test(APPX)) return;
    const vis = b => b && b.offsetWidth > 0 && !b.disabled && getComputedStyle(b).display !== 'none';
    const txt = b => ((b.title || '') + ' ' + (b.textContent || '')).replace(/\s+/g, ' ').trim();
    const lab = b => b.label || (((b.querySelector && b.querySelector('.btn-label')) || b).textContent || '').replace(/\s+/g, ' ').trim() || (b.title || '').split(/ : | [—·] | \(/)[0];
    const RX = {
        ex: /exemple|modèle|\bkit\b|plateau tv|type\b/i,
        imp: /import|depuis|coller|📥|📋|charger une liste|cvs|csv/i,
        zero: /^[➕＋]|première|premier|créer|vide|nouvel|nouveau|ajouter|\+ ligne/i
    };
    const NOT = /sources? d.inspiration|guide|comment ça marche|aide|tout voir|tout analyser|actualiser/i;
    function pick(card, k, used) {
        const inCard = [...card.querySelectorAll('button')].filter(b => vis(b) && !b.closest('.xem-trio') && used.indexOf(b) < 0 && !NOT.test(txt(b)) && RX[k].test(txt(b)));
        // l'import avant le « zéro » (« ➕ Importer… » est un import) et l'exemple avant l'import (« 📥 Charger l'exemple » est un exemple)
        const sc = b => k === 'ex' ? (/exemple/i.test(txt(b)) ? 0 : 1) /* un vrai exemple passe avant une liste de modèles (PACKINGO) */ : k === 'zero' ? (/^\s*[➕＋]/.test(b.textContent) ? 0 : 1) + (/import|depuis|exemple/i.test(txt(b)) ? 2 : 0) : 0;
        if (inCard.length) return inCard.sort((a, b) => sc(a) - sc(b))[0];
        const tb = $('toolbar'), top = $('xb-file');
        if (k === 'ex') { const h = (window.XSET_HELP || []).find(x => x.k === 'xmd'); if (h) return { click: h.run, label: 'Exemples types' }; /* le choix d'exemple lui-même, pas le menu de la barre */ const n = window.XTOP && XTOP.newItems ? XTOP.newItems().find(x => /exemple/i.test(x[1])) : null; if (n) return { click: n[2], label: n[1].split(/ : | [—·] /)[0] };
            const z = $('xmd-btn') || $('xzz-ex'); if (z) return { click: () => z.click(), label: 'Exemples types' };
            return (tb && [...tb.querySelectorAll('button')].find(b => vis(b) && /exemple/i.test(txt(b)))) || null; }
        if (k === 'imp') { const t1 = tb && [...tb.querySelectorAll('button')].find(b => vis(b) && /📥/.test(b.textContent) && /import|depuis/i.test(txt(b))); if (t1) return t1; const o = top && [...top.querySelectorAll('button')].find(b => vis(b) && /📂/.test(b.textContent)); return o ? { click: () => o.click(), label: 'Ouvrir un fichier du projet' } : null; }
        const cre = tb && tb.querySelector(':scope > .xsec[data-sec="cre"]'); return (cre && [...cre.querySelectorAll('button')].find(b => vis(b) && /^[➕＋]/.test((b.textContent || '').trim()))) || null;
    }
    const sub = b => { let l = lab(b).replace(/^[^\wÀ-ÿ]+/, ''); if (l.length < 12 && b.title) l = b.title.split(/ : | [—·] | \(/)[0]; return l; };
    const TILE = { ex: ['📐', 'Partir d’un exemple', 'Un projet type complet, à adapter'], imp: ['📥', 'Importer', 'Une liste, un fichier ou un autre outil'], zero: ['➕', 'Commencer de zéro', 'Une page vierge'] };
    // « Décrire » (SYNO, PLANO, CONDUCO) : une phrase, l'IA propose, l'utilisateur coche avant l'ajout
    const IA = () => window.XDECR && XDECR.open ? '<button type="button" data-k="ia"><span class="i">✨</span><b>Décrire</b><small>L’IA propose, vous validez</small></button>' : '';
    function decorate(card) {
        if (card.querySelector(':scope > .xem-trio') || !card.offsetWidth) return;
        const used = [], act = {};
        ['ex', 'imp', 'zero'].forEach(k => { const b = pick(card, k, used); if (b) { act[k] = b; used.push(b); } });
        const keys = Object.keys(act); if (keys.length < 2) return;
        const t = document.createElement('div'); t.className = 'xem-trio'; t.setAttribute('role', 'group'); t.setAttribute('aria-label', 'Pour commencer');
        t.innerHTML = '<div class="xem-h">Pour commencer</div>' + ['ex', 'imp', 'zero'].filter(k => act[k]).map(k => '<button type="button" data-k="' + k + '" title="' + lab(act[k]).replace(/"/g, '') + '"><span class="i">' + TILE[k][0] + '</span><b>' + TILE[k][1] + '</b><small>' + (sub(act[k]) || TILE[k][2]).replace(/[<>&]/g, '') + '</small></button>').join('') + (APPX === 'syno' ? IA() : '');
        t.querySelectorAll('button').forEach(x => x.onclick = () => { if (x.dataset.k === 'ia') { XDECR.open(); return; } if (x.dataset.k === 'ex') { window.__xmQuick = 1; setTimeout(() => { window.__xmQuick = 0; }, 1500); } act[x.dataset.k].click(); });
        // place : après le titre et le texte d'introduction de l'écran, avant les boutons d'origine
        const firstBtn = [...card.querySelectorAll('button')].find(b => !b.closest('.xem-trio') && card.contains(b)); let at = firstBtn; while (at && at.parentElement !== card) at = at.parentElement;
        if (at) card.insertBefore(t, at); else card.appendChild(t);
        tourLink(t);
        // boutons d'origine repris dans l'écran : masqués (ceux des barres restent)
        used.forEach(b => { if (b.nodeType === 1 && card.contains(b)) { b.dataset.xem = 1; b.style.setProperty('display', 'none', 'important'); } });
        [...card.querySelectorAll('div,p,span')].forEach(r => { if (r !== t && !t.contains(r) && r.querySelector('button[data-xem]') && ![...r.querySelectorAll('button')].some(vis) && !r.textContent.replace(/\s/g, '').length) r.style.display = 'none'; });
    }
    // SYNO : pas d'écran d'accueil, on en pose un quand le schéma est vide
    function synoCard() {
        const ws = $('workspace-container'); if (!ws) return; const empty = !document.querySelector('.node:not(#ip-box)'); let c = $('xem-syno');
        if (!empty) { if (c) c.remove(); return; }
        if (!c) { c = document.createElement('div'); c.id = 'xem-syno'; c.innerHTML = '<h3>🔀 Synoptique vide</h3><p>Placez vos équipements et reliez-les par des câbles : le synoptique, la liste du matériel et le patch se font en même temps.</p>'; ws.appendChild(c); }
    }
    const save = () => { try { if (typeof autosave === 'function') autosave(); else if (typeof commit === 'function') commit(); else if (typeof saveProject === 'function') saveProject(false); } catch (e) { } };
    // « Faire la visite de l'outil » : proposée sous les choix, jamais imposée
    function tourLink(box) {
        if (!box || typeof XTOUR === 'undefined') return; const b = document.createElement('button'); b.type = 'button'; b.className = 'xem-tour'; b.textContent = 'Faire la visite de l’outil';
        b.onclick = () => XTOUR.start(true); box.appendChild(b);
    }
    function firstCard() {
        let c = $('xem-first');
        // arrivée par une passerelle, un lien ou un import : l'outil a déjà du contenu, pas de choix à proposer
        if (FIRST()) { let cur = ''; try { cur = JSON.stringify(P.tabs); } catch (e) { } if (firstCard.base == null) firstCard.base = cur; if (/xfrom=|xlink=|#x?import/.test(location.hash) || cur !== firstCard.base) window.XIII_FIRST = null; }
        if (!FIRST()) { if (c) c.remove(); return; }
        const tour = $('xt-pop'), busy = tour && tour.offsetWidth > 0; // la visite guidée d'abord : jamais deux fenêtres l'une sur l'autre
        if (c) { c.style.display = busy ? 'none' : ''; return; } if (busy) return;
        const name = (document.title || '').split(/ [—·:-] /)[0].replace(/\s*XIII.*$/i, '').trim() || APPX.toUpperCase();
        const top = $('xb-file'), open = top && [...top.querySelectorAll('button')].find(b => vis(b) && /📂/.test(b.textContent));
        c = document.createElement('div'); c.id = 'xem-first'; c.className = 'xem-card'; c.setAttribute('role', 'dialog'); c.setAttribute('aria-label', 'Pour commencer');
        c.innerHTML = '<h3>' + name.replace(/[<>&]/g, '') + ' : nouveau projet</h3><p>Choisissez comment commencer.</p><div class="xem-trio"><div class="xem-h">Pour commencer</div>' +
            '<button type="button" data-k="ex"><span class="i">📐</span><b>Partir d’un exemple</b><small>Un projet type complet, à adapter</small></button>' +
            IA() + (open ? '<button type="button" data-k="imp"><span class="i">📥</span><b>Importer</b><small>Un fichier du projet</small></button>' : '') +
            '<button type="button" data-k="zero"><span class="i">➕</span><b>Commencer de zéro</b><small>Une page vierge</small></button></div>';
        const done = () => { window.XIII_FIRST = null; c.remove(); };
        c.querySelector('[data-k=ex]').onclick = () => { const f = window.XIII_FIRST; done(); try { f(); } catch (e) { } };
        if (open) c.querySelector('[data-k=imp]').onclick = () => { done(); save(); open.click(); };
        c.querySelector('[data-k=zero]').onclick = () => { done(); save(); };
        const ia = c.querySelector('[data-k=ia]'); if (ia) ia.onclick = () => XDECR.open(); // la carte reste derrière : annuler ramène au choix
        tourLink(c.querySelector('.xem-trio'));
        document.body.appendChild(c); setTimeout(() => { const b = c.querySelector('[data-k=ex]'); try { b.focus({ preventScroll: true }); } catch (e) { } }, 50);
    }
    function css() {
        if ($('xem-css')) return; const s = document.createElement('style'); s.id = 'xem-css';
        s.textContent = '.xem-trio .xem-tour{grid-column:1/-1!important;justify-self:center!important;flex:1 0 100%!important;width:auto!important;max-width:none!important;display:block!important;background:none!important;border:0!important;box-shadow:none!important;color:var(--text-dim,#999)!important;font:inherit;font-size:13px;text-decoration:underline;text-underline-offset:3px;padding:8px 12px!important;min-height:0!important;cursor:pointer}.xem-trio .xem-tour:hover{color:var(--text-main,#fff)!important}.xem-trio{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;width:100%;max-width:640px;margin:14px auto 12px;text-align:center}.xem-trio:has([data-k=ia]):has([data-k=imp]){grid-template-columns:repeat(2,minmax(0,1fr));max-width:460px}.xem-h{grid-column:1/-1;font-size:11px;color:var(--text-dim,#999);margin-bottom:-2px}' +
            '.xem-trio button{all:unset;box-sizing:border-box;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:4px;padding:14px 10px 12px;border-radius:12px;border:1px solid var(--border-color,#444);background:var(--bg-panel-alt,rgba(255,255,255,.03));color:var(--text-main,#eee);transition:border-color .15s,background .15s}' +
            '.xem-trio button:hover,.xem-trio button:focus-visible{border-color:rgb(240,179,120);background:rgba(240,179,120,.10)}.xem-trio .i{font-size:24px;line-height:1}.xem-trio b{font-size:13.5px}.xem-trio small{font-size:11.5px;color:var(--text-dim,#999);line-height:1.3;max-width:180px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
            'body:has(#xem-first) .empty-state,body:has(#xem-syno) .empty-state{visibility:hidden!important}#xem-first,#xem-syno{position:fixed;left:50%;top:52%;transform:translate(-50%,-50%);z-index:5;width:min(600px,90%);padding:20px 22px;border-radius:14px;background:var(--bg-panel,#2d2d2d);border:1px solid var(--border-color,#444);box-shadow:0 12px 34px rgba(0,0,0,.35);text-align:center;color:var(--text-main,#eee)}#xem-first h3,#xem-syno h3{margin:0 0 6px;font-size:16px}#xem-first p,#xem-syno p{margin:0;font-size:13px;color:var(--text-dim,#aaa);line-height:1.45}' +
            'body.xfocus #xem-syno{display:none}#xem-first{z-index:60}@media print{.xem-trio,#xem-syno,#xem-first{display:none!important}}';
        document.head.appendChild(s);
    }
    function tick() { try { css(); if (APPX === 'syno') synoCard(); firstCard(); if (CARD[APPX]) document.querySelectorAll(CARD[APPX]).forEach(decorate); } catch (e) { } }
    // lien « Voir un exemple » de l'accueil (#exemple) : lance le choix d'exemple dès que l'écran vide est prêt
    let want = location.hash === '#exemple'; try { const t = +localStorage.getItem('xiii.want.ex.' + APPX) || 0; if (Date.now() - t < 20000) want = true; } catch (e) { } // les onglets de la suite retirent le # de l'adresse
    const demo = () => { if (!want) return; const b = document.querySelector('.xem-trio [data-k=ex]'); if (vis(b)) { want = false; try { localStorage.removeItem('xiii.want.ex.' + APPX); } catch (e) { } history.replaceState(null, '', location.pathname + location.search); b.click(); } };
    const go = () => { tick(); demo(); setInterval(() => { tick(); demo(); }, 900); };
    try { if (typeof XBOOT !== 'undefined' && XBOOT.ready) XBOOT.ready(() => setTimeout(go, 600), 2998); else throw 0; } catch (e) { addEventListener('load', () => setTimeout(go, 1400)); }
    window.XEMPTY = { tick };
})();

} catch (e) { setTimeout(function () { throw e; }); } }
/* suite-dock.js */ { try {
// =====================================================================
//  SUITE XIII — XDOCK : moins de fenêtres (saison 6, phase B)
//  Les fenêtres de réglages et de saisie qui couvraient l'écran s'ouvrent maintenant en panneau sur le côté droit :
//  le travail reste visible et cliquable à gauche. Un bouton ◧ / ▣ sur chaque fenêtre la remet au centre (ou sur le côté),
//  et ce choix est retenu pour cette fenêtre dans cet outil.
//  Restent au centre : les confirmations et petites questions, les grandes fenêtres (aperçus, tableaux, exemples),
//  la recherche, la visite guidée, et tout sur téléphone ou fenêtre étroite.
// =====================================================================
(function () {
    if (window.XDOCK) return;
    const APPX = XIII_APP, $ = id => document.getElementById(id), K = 'xiii.dock.' + APPX;
    const J = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null || (d != null && typeof d === 'object' && (typeof v !== 'object' || Array.isArray(v) !== Array.isArray(d))) ? d : v; } catch (e) { return d; } };
    const SKIP = '#xg-ov,#xf-ov,#xnw-ov,#xux-ov,#xs-ov,#xb-menu,#xem-first,#xctx-key,#wsdlg,#xid-pop,#xfocus-out,#xdock-btn,#xoff,#xau-ban,#xs-gear,#xt-tab,#xt-pop,#xt-bar,#xt-block,#xt-hole,#xb-master,#xem-syno,#xpres,#export-loader,.xtoast,#toast,.toast,#xal-ov,#xle,#xcsv-bar,[data-xnodock]'; // [data-xnodock] : une fenêtre qui doit rester au centre (choix rapide)
    const big = r => r.width >= innerWidth * 0.9 && r.height >= innerHeight * 0.85;
    let T = 0;
    function boxOf(ov) {
        // la boîte de la fenêtre : le plus grand enfant visible, nettement plus petit que l'écran
        let best = null, area = 0;
        const look = (el, d) => { for (const c of el.children) { const r = c.getBoundingClientRect(); if (r.width < 160 || r.height < 80) continue; if (r.width < innerWidth * 0.86) { if (r.width * r.height > area) { area = r.width * r.height; best = c; } } else if (d < 2) look(c, d + 1); } };
        look(ov, 0); return best;
    }
    const titleOf = b => { const h = b.querySelector('h1,h2,h3,h4,.modal-title,header,b,strong'); return ((h && h.textContent) || b.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 48); };
    function scan() {
        T = 0; if (innerWidth < 900) return;
        const cand = [];
        for (const el of document.body.children) {
            if (el.matches(SKIP) || el.tagName === 'SCRIPT' || el.tagName === 'STYLE') continue; const cs = getComputedStyle(el);
            if (cs.display === 'none' || cs.visibility === 'hidden' || cs.position !== 'fixed') continue; const r = el.getBoundingClientRect(); if (!big(r)) continue; cand.push(el);
        }
        document.querySelectorAll('[data-xdock]').forEach(ov => { if (cand.indexOf(ov) < 0) undock(ov, true); });
        cand.forEach(ov => {
            // la fenêtre a pu redessiner sa boîte (assistant en étapes…) : on retrouve la nouvelle, sinon le voile « traversable » laissait passer les clics
            let b = ov.querySelector('[data-xdockbox]'); if (!b && ov.dataset.xdock === '1') { b = boxOf(ov); if (b) { b.classList.add('xdock-box'); } else { undock(ov, true); return; } } if (!b) b = boxOf(ov); if (!b) return;
            const r0 = b.dataset.xw ? { width: +b.dataset.xw, height: +b.dataset.xh } : b.getBoundingClientRect();
            if (r0.width > 640 || r0.height < 200 || b.querySelectorAll('input,select,textarea,button').length < 3) return; // petite question, ou grande fenêtre : au centre
            const key = titleOf(b), pref = J(K, {})[key];
            ov.dataset.xdockKey = key; b.dataset.xdockbox = 1; if (!b.dataset.xw) { b.dataset.xw = Math.round(r0.width); b.dataset.xh = Math.round(r0.height); }
            if (pref === 0) { if (ov.dataset.xdock === '1') undock(ov); ov.dataset.xdock = '0'; } else if (ov.dataset.xdock !== '1') dock(ov, b);
            btn(ov, b);
        });
        if (!document.querySelector('[data-xdock]')) { const x = $('xdock-btn'); if (x) x.remove(); }
        document.documentElement.classList.toggle('xdock-on', !!document.querySelector('[data-xdock="1"]'));
    }
    function topY() { const tb = $('toolbar') || $('top-bar'); if (!tb || !tb.offsetHeight) return 0; return Math.max(0, Math.round(tb.getBoundingClientRect().bottom)); }
    function dock(ov, b) { ov.dataset.xdock = '1'; ov.classList.add('xdock'); b.classList.add('xdock-box'); document.documentElement.style.setProperty('--xdock-top', topY() + 'px'); }
    function undock(ov, gone) { const b = ov.querySelector('[data-xdockbox]'); ov.classList.remove('xdock'); if (b) b.classList.remove('xdock-box'); if (gone) { delete ov.dataset.xdock; } else ov.dataset.xdock = '0'; }
    function btn(ov, b) {
        let x = $('xdock-btn'); if (!x) { x = document.createElement('button'); x.type = 'button'; x.id = 'xdock-btn'; document.body.appendChild(x); }
        const on = ov.dataset.xdock === '1', r = b.getBoundingClientRect();
        const lb = on ? '▣ Au centre' : '◧ Sur le côté'; if (x.textContent !== lb) x.textContent = lb; x.title = on ? 'Afficher cette fenêtre au centre de l’écran' : 'Ouvrir cette fenêtre en panneau à droite : le travail reste visible';
        x.style.top = Math.max(4, Math.round(r.top + 8)) + 'px'; x.style.left = Math.round(on ? r.left - 112 : r.right + 8) + 'px';
        if (!on && r.right + 120 > innerWidth) { x.style.left = Math.round(r.right - 118) + 'px'; x.style.top = Math.max(4, Math.round(r.top - 34)) + 'px'; }
        x.onclick = e => { e.stopPropagation(); const P = J(K, {}); if (on) { undock(ov); P[ov.dataset.xdockKey] = 0; } else { dock(ov, b); P[ov.dataset.xdockKey] = 1; } try { localStorage.setItem(K, JSON.stringify(P)); } catch (er) { } setTimeout(scan, 30); };
    }
    const st = document.createElement('style'); st.id = 'xdock-css';
    st.textContent = '.xdock{background:transparent!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;pointer-events:none!important}' +
        '.xdock .xdock-box{pointer-events:auto!important;position:fixed!important;top:var(--xdock-top,0px)!important;right:0!important;bottom:0!important;left:auto!important;width:min(360px,40vw)!important;max-width:none!important;max-height:none!important;height:auto!important;margin:0!important;transform:none!important;border-radius:0!important;overflow:auto!important;box-shadow:-14px 0 34px rgba(0,0,0,.35)!important;border:0!important;border-left:1px solid var(--border-color,#444)!important;animation:xdockIn .16s ease-out}' +
        '@keyframes xdockIn{from{transform:translateX(24px)!important;opacity:.4}to{opacity:1}}' +
        '#xdock-btn{position:fixed;z-index:2147483000;height:26px;padding:0 10px;border-radius:999px;border:1px solid var(--border-color,#555);background:var(--bg-panel,#2d2d2d);color:var(--text-main,#eee);font:600 11.5px system-ui,"Segoe UI",sans-serif;cursor:pointer;opacity:.8;box-shadow:0 4px 14px rgba(0,0,0,.3)}#xdock-btn:hover{opacity:1;border-color:rgb(240,179,120)}' +
        'html.xdock-on #xt-tab{display:none!important}html.xdock-on #xs-gear{right:calc(min(360px,40vw) + 18px)!important}@media print{#xdock-btn{display:none!important}}';
    (document.head || document.documentElement).appendChild(st);
    const later = () => { if (!T) T = setTimeout(scan, 120); };
    const go = () => { new MutationObserver(later).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'class', 'hidden', 'open'] }); addEventListener('resize', later); scan(); };
    if (document.body) go(); else addEventListener('DOMContentLoaded', go);
    window.XDOCK = { scan };
})();

} catch (e) { setTimeout(function () { throw e; }); } }
/* suite-insp.js */ if (["conduco", "decoup", "plano", "storyboardo", "repero", "encodo"].indexOf(XIII_APP) >= 0) { try {
// =====================================================================
//  SUITE XIII — XINSP : l'inspecteur à droite (saison 6, phase B)
//  Les propriétés de l'élément sélectionné s'affichent partout au même endroit et avec la même présentation :
//  une colonne à droite, sous les barres, 360 px, titrée « Propriétés ». La zone de travail se resserre au lieu d'être recouverte.
//  ▤ Propriétés (secteur ② Afficher) ou la touche I l'affiche / le masque, choix retenu par outil.
//  Les fenêtres de saisie des autres outils s'ouvrent déjà dans ce même panneau à droite (XDOCK), à la même largeur.
// =====================================================================
(function () {
    if (window.XINSP) return;
    const APPX = XIII_APP, $ = id => document.getElementById(id);
    // dock : panneau flottant devenu colonne fixe ; col : colonne déjà dans la mise en page, seulement harmonisée
    const CONF = {
        conduco: { sel: '#props-panel', mode: 'dock', label: 'Propriétés de l’élément' },
        decoup: { sel: '#props-panel', mode: 'dock', label: 'Propriétés du plan' },
        plano: { sel: '#props-panel', mode: 'dock', label: 'Propriétés' },
        storyboardo: { sel: '#props', mode: 'col', label: 'Propriétés du plan' },
        repero: { sel: '#side-col', mode: 'col', label: 'Propriétés du lieu' },
        encodo: { sel: '#side', mode: 'col', label: 'Réglages de conversion' }
    };
    const C = CONF[APPX]; if (!C) return;
    const K = 'xiii.insp.' + APPX, W = 360;
    const hidden = () => { try { return localStorage.getItem(K) === '0'; } catch (e) { return false; } };
    function css() {
        if ($('xinsp-css')) return; const s = document.createElement('style'); s.id = 'xinsp-css'; const S = C.sel;
        s.textContent =
            // le panier (languette du bord droit) se range à gauche de la colonne au lieu de la recouvrir
            'html.xinsp-open:not(.xinsp-hide) #xt-tab{left:auto!important;right:' + W + 'px!important}' +
            // présentation commune (les deux modes)
            S + '.xinsp{background:var(--bg-panel,#262626)!important;color:var(--text-main,#eee);border:0!important;border-left:1px solid var(--border-color,#444)!important;border-radius:0!important;box-shadow:none!important;font-size:12.5px}' +
            S + '.xinsp::before{content:attr(data-xinsp);display:block;position:sticky;top:0;z-index:2;margin:0 0 6px;padding:9px 14px 8px;font:700 10.5px system-ui,"Segoe UI",sans-serif;color:var(--text-dim,#999);background:inherit;border-bottom:1px solid var(--border-color,#444)}' +
            S + '.xinsp label,' + S + '.xinsp .lbl{letter-spacing:.02em}' +
            S + '.xinsp input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color]),' + S + '.xinsp select{min-height:28px;box-sizing:border-box}' +
            // dock : colonne fixe à droite, la zone de travail se resserre
            (C.mode === 'dock' ? 'html.xinsp-open:not(.xinsp-hide) ' + S + '.xinsp{position:fixed!important;top:var(--xinsp-top,99px)!important;right:0!important;bottom:0!important;left:auto!important;width:' + W + 'px!important;max-height:none!important;height:auto!important;overflow-y:auto!important;z-index:95}' +
                'html.xinsp-open:not(.xinsp-hide) #workspace-container{margin-right:' + W + 'px!important}' + 'html.xinsp-open:not(.xinsp-hide) #xs-gear{right:' + (W + 18) + 'px!important}html.xinsp-open:not(.xinsp-hide) #xt-tab{display:none!important}' : '') +
            // col : la largeur reste celle de la mise en page de l'outil (forcée, elle débordait de l'écran dans STORYBOARDO)

            // la mise en page d'origine réservait déjà la place du panneau flottant (body.panel-open) : on l'annule, la colonne la réserve elle-même
            (C.mode === 'dock' ? 'html.xinsp-open:not(.xinsp-hide) body.panel-open #view-area{margin-right:0!important}html.xinsp-open:not(.xinsp-hide) body.panel-open #zoom-controls{right:0!important}html.xinsp-open:not(.xinsp-hide) body.panel-open #settings-btn{right:36px!important}html.xinsp-open:not(.xinsp-hide) body.panel-open #layers-btn{right:' + (APPX === 'plano' ? 212 : 10) + 'px!important}' : '') +
            'html.xinsp-hide ' + S + '.xinsp{display:none!important}' +
            'body.xfocus ' + S + '{display:none!important}html:has(body.xfocus) #workspace-container{margin-right:0!important}' +
            '@media (max-width:1100px){#xinsp-btn{display:none!important}}' + '@media (max-width:899px){' + S + '.xinsp{position:revert!important;width:auto!important;flex:revert!important;max-width:none!important}html.xinsp-open #workspace-container{margin-right:0!important}}';
        document.head.appendChild(s);
    }
    let lastOpen = null;
    function tick() {
        const p = document.querySelector(C.sel); if (!p) return;
        if (!p.classList.contains('xinsp')) { p.classList.add('xinsp'); p.dataset.xinsp = C.label; }
        const tb = $('toolbar'); if (tb) document.documentElement.style.setProperty('--xinsp-top', Math.round(tb.getBoundingClientRect().bottom) + 'px');
        document.documentElement.classList.toggle('xinsp-hide', hidden());
        // dock : la colonne n'existe que si l'outil affiche le panneau (un élément sélectionné)
        const o = C.mode === 'dock' ? (getComputedStyle(p).display !== 'none' && p.childElementCount > 0) : true;
        if (o !== lastOpen) { lastOpen = o; document.documentElement.classList.toggle('xinsp-open', !!o); try { dispatchEvent(new Event('resize')); } catch (e) { } }
        const b = $('xinsp-btn'); if (b) { const v = hidden() ? 'false' : 'true'; if (b.getAttribute('aria-pressed') !== v) b.setAttribute('aria-pressed', v); }
    }
    function set(on) { try { localStorage.setItem(K, on ? '1' : '0'); } catch (e) { } tick(); try { dispatchEvent(new Event('resize')); } catch (e) { } }
    // ZZ « Raccourcis sans conflit » : un outil qui annonce sa propre touche I garde la main
    const ownI = () => [...document.querySelectorAll('[title$="(I)"]')].some(b => b.id !== 'xinsp-btn');
    function mount() {
        const tb = $('toolbar'); if (!tb || $('xinsp-btn')) return;
        const b = document.createElement('button'); b.type = 'button'; b.id = 'xinsp-btn'; b.dataset.xsec = 'aff';
        b.title = ownI() ? 'Propriétés : afficher / masquer le panneau de droite' : 'Propriétés (I) : afficher / masquer le panneau de droite'; b.innerHTML = '<span class="btn-icon">▤</span><span class="btn-label">Propriétés</span>';
        b.onclick = () => set(hidden()); const aff = tb.querySelector(':scope > .xsec[data-sec="aff"]'); (aff || tb).appendChild(b);
    }
    document.addEventListener('keydown', e => {
        if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || (e.key !== 'i' && e.key !== 'I')) return;
        if (ownI()) return; // l'outil a déjà sa touche I (MOODO : images, SOUSTITRO : point d'entrée) : elle passe avant
        const t = e.target; if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
        if ([...document.querySelectorAll('[role=dialog],.modal-overlay')].some(x => x.offsetWidth > 0)) return;
        e.preventDefault(); set(hidden());
    });
    const go = () => { css(); mount(); tick(); setInterval(() => { mount(); tick(); }, 400); };
    try { if (typeof XBOOT !== 'undefined' && XBOOT.ready) XBOOT.ready(() => setTimeout(go, 500), 2999); else throw 0; } catch (e) { addEventListener('load', () => setTimeout(go, 1300)); }
    window.XINSP = { set, tick };
})();

} catch (e) { setTimeout(function () { throw e; }); } }
/* suite-libtab.js */ { try {
// =====================================================================
//  SUITE XIII — XLIBTAB : languette de la bibliothèque (saison 6, retour du 08/11)
//  Le bouton « Afficher / masquer la bibliothèque » quitte la barre d'outils : c'est une languette accrochée au bord du volet.
//  Volet replié : collée au bord gauche de l'écran (comme la languette 🧺 à droite). Volet déplié : collée au bord droit du volet,
//  elle suit le volet pendant qu'il s'ouvre ou se ferme. Le bouton d'origine reste caché dans la page (Ctrl K le trouve toujours).
// =====================================================================
(function () {
    if (window.XLIBTAB) return;
    const $ = id => document.getElementById(id);
    let tab, panel, src, ro;
    function place() {
        if (!tab || !panel || !src) return;
        const r = panel.getBoundingClientRect(), open = r.width > 4 && getComputedStyle(panel).display !== 'none';
        const x = open ? Math.round(r.right) : 0; if (tab.style.left !== x + 'px') tab.style.left = x + 'px'; if (document.documentElement.style.getPropertyValue('--xlib-r') !== x + 'px') document.documentElement.style.setProperty('--xlib-r', x + 'px');
        const top = Math.max(r.top, ($('toolbar') || {}).getBoundingClientRect ? $('toolbar').getBoundingClientRect().bottom : 0), bot = r.height > 40 ? r.bottom : innerHeight;
        { const tp = Math.round(top + (bot - top) * 0.46 - 26) + 'px'; if (tab.style.top !== tp) tab.style.top = tp; }
        const t = (src.title || '').replace(/^(Masquer|Afficher)\s*/i, '') || 'la bibliothèque';
        if (tab.classList.contains('open') !== open || !tab.querySelector('svg')) { tab.classList.toggle('open', open); tab.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + (open ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7') + '"/></svg>'; }
        { const tt = (open ? 'Masquer ' : 'Afficher ') + t, ae = open ? 'true' : 'false'; if (tab.title !== tt) tab.title = tt; if (tab.getAttribute('aria-expanded') !== ae) tab.setAttribute('aria-expanded', ae); }
    }
    function mount() {
        src = $('lib-toggle-btn'); panel = $('library-panel'); if (!src || !panel) return false;
        if (!$('xlib-css')) { const s = document.createElement('style'); s.id = 'xlib-css';
            s.textContent = '#lib-toggle-btn[data-xlib]{display:none!important}' +
                '#xlib-tab{position:fixed;z-index:90;width:22px;height:52px;padding:0;display:flex;align-items:center;justify-content:center;border-radius:0 10px 10px 0;border:1px solid rgba(240,179,120,.6);border-left:0;background:var(--bg-menu,#232327);color:var(--text-main,#eee);cursor:pointer;box-shadow:4px 4px 16px rgba(0,0,0,.35);transition:background .15s}' +
                '#xlib-tab svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}#xlib-tab:hover{background:rgba(240,179,120,.22)}#xlib-tab:focus-visible{outline:2px solid rgb(240,179,120);outline-offset:2px}' +
                /* bandeau de sauvegarde (en bas à gauche) : ne recouvre pas le volet ouvert */'#xau-chip{left:calc(var(--xlib-r,0px) + 16px)!important;max-width:min(560px,calc(100vw - var(--xlib-r,0px) - 32px))!important;transition:left .2s ease}' +
                /* pendant l'ouverture (largeur 0 → 281 px) le contenu garde sa taille finale : il est dévoilé, pas écrasé */'#library-panel{overflow:hidden!important;contain:paint}#library-panel>*{min-width:280px;box-sizing:border-box}' +
                'body.xfocus #xlib-tab{display:none}@media print{#xlib-tab{display:none!important}}';
            document.head.appendChild(s); }
        if (!src.dataset.xlib) { src.dataset.xlib = 1; try { if (window.XSECT) XSECT.arrange(); } catch (e) { } }
        if (!tab) { tab = document.createElement('button'); tab.type = 'button'; tab.id = 'xlib-tab'; tab.innerHTML = '<i>‹</i>'; tab.onclick = () => { src.click(); [60, 140, 260].forEach(t => setTimeout(place, t)); }; document.body.appendChild(tab);
            try { ro = new ResizeObserver(place); ro.observe(panel); } catch (e) { }
            addEventListener('resize', place); panel.addEventListener('transitionend', place); setInterval(place, 1000); }
        place(); return true;
    }
    let n = 0; const go = () => { if (!mount() && ++n < 12) setTimeout(go, 500); };
    try { if (typeof XBOOT !== 'undefined' && XBOOT.ready) XBOOT.ready(() => setTimeout(go, 300), 2996); else throw 0; } catch (e) { addEventListener('load', () => setTimeout(go, 900)); }
    window.XLIBTAB = { place };
})();

} catch (e) { setTimeout(function () { throw e; }); } }
/* suite-type.js */ { try {
// =====================================================================
//  SUITE XIII — XTYPE : une seule échelle typographique (saison 6, phase A)
//  Quatre tailles pour toute l'interface (barres, menus, fenêtres, panneaux, volets) : 11 · 12,5 · 14 · 18 px,
//  deux graisses (normale 400, appuyée 600). Les chiffres (horaires, timecodes, montants, durées) sont à chasse fixe
//  et alignés, comme sur la photo de référence. Le contenu des outils (textes saisis, aperçus, PDF) n'est pas touché.
// =====================================================================
(function () {
    if (document.getElementById('xtype-css')) return;
    const UI = '#top-bar,#toolbar,#xb-menu,[role=dialog],.modal-box,#xs-panel,.xinsp,#library-panel,.xem-trio,.xem-card,#pmenu,#xdock-btn';
    const q = (sel) => UI.split(',').map(u => 'html body ' + u + ' ' + sel).join(',');
    const self = (sel) => UI.split(',').map(u => 'html body ' + u + sel).join(',');
    let css = ':root{--xt-1:11px;--xt-2:12.5px;--xt-3:14px;--xt-4:18px;--xt-mono:ui-monospace,"SF Mono","Cascadia Mono",Consolas,monospace}' +
        // chiffres alignés partout (n'a d'effet que sur les chiffres)
        'html body{font-variant-numeric:tabular-nums}' +
        'input[type=time],input[type=number],input[type=date],.tc,.time,.timecode,.dur,.duration,.price,.amount,.num,[class*="-time"],[class*="time-"],td.r,.mono{font-variant-numeric:tabular-nums;font-feature-settings:"tnum" 1}' +
        // échelle : texte courant de l'interface
        self('') + '{font-size:var(--xt-2)}' +
        q('button') + ',' + q('select') + ',' + q('input:not([type=checkbox]):not([type=radio])') + ',' + q('label') + ',' + q('li') + ',' + q('td') + ',' + q('th') + '{font-size:var(--xt-2)!important}' +
        q('span') + ',' + q('b') + ',' + q('strong') + ',' + q('em') + ',' + q('a') + '{font-size:var(--xt-2)!important}' +
        q('i') + ',' + q('.k') + ',' + q('kbd') + '{font-size:var(--xt-1)!important}' +
        q('[class$="-brand"] *') + ',' + q('[class$="-brand"]') + '{font-size:var(--xt-3)!important}' +
        q('p') + '{font-size:var(--xt-2)!important;line-height:1.45}' +
        q('small') + ',' + q('.hint') + ',' + q('.sub') + ',' + q('.muted') + ',' + q('h5') + ',' + q('h6') + ',' + q('.lbl') + '{font-size:var(--xt-1)!important}' +
        q('h4') + ',' + q('summary') + ',' + q('b') + '{font-weight:600}' + q('h4') + ',' + q('summary') + '{font-size:var(--xt-3)!important}' +
        q('h2') + ',' + q('h3') + '{font-size:var(--xt-4)!important;font-weight:600!important;letter-spacing:0}' +
        q('textarea') + '{font-size:var(--xt-3)!important}' +
        // les grands compteurs des outils (horloges, totaux) gardent leur taille mais en chiffres à chasse fixe
        'html body .xem-trio .i{font-size:24px!important}#xid-chip i{font-size:var(--xt-1)!important}.stat b,.stat strong,.kpi b,[class*="clock"],[id*="clock"],#ws-stats b{font-family:var(--xt-mono)!important;font-variant-numeric:tabular-nums;letter-spacing:0}';
    // barres : le libellé ne s'ouvre plus au survol (le bouton grandissait, la barre bougeait, le survol se perdait : ouverture / fermeture en boucle) — bulle à la place
    css += ['#top-bar', '#toolbar'].map(b => 'html:not(.xreduce) ' + b + ' button:hover .btn-label:not(.keep):not(.show),html:not(.xreduce) ' + b + ' button:focus-visible .btn-label:not(.keep):not(.show)').join(',') + '{max-width:0!important;opacity:0!important;margin-left:0!important}';
    css += 'html body:has(#xs-ov) #xt-tab,html body:has(#xs-ov) #xlib-tab{display:none!important}'; // ⚙️ ouvert : la languette 🧺 ne recouvre plus les interrupteurs
    const s = document.createElement('style'); s.id = 'xtype-css'; s.textContent = css; (document.head || document.documentElement).appendChild(s);
})();

} catch (e) { setTimeout(function () { throw e; }); } }