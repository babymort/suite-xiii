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
