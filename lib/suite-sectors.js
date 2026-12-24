// SUITE XIII — module commun. Source : xiii-src/suite-sectors.js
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
    const labOf = b => { const l = ((b.querySelector('.btn-label') || {}).textContent || b.textContent || '').replace(/\s+/g, ' ').trim(); return (l && l.length > 1 && !/^\W+$/.test(l) ? l : (b.title || '').split(/ : | — | \(/)[0]).trim().slice(0, 60); };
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
