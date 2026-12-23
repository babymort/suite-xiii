// SUITE XIII — module commun. Source : xiii-src/suite-statbar.js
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
