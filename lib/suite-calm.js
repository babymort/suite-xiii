// SUITE XIII — module commun. Source : xiii-src/suite-calm.js
// =====================================================================
//  SUITE XIII — XCALM : libellés de champs en casse normale (audit de décembre, lot 5)
//  CADRO, CALL SHEETO et DOSSIER écrivaient leurs libellés de champs (« CAMÉRA / CAPTEUR », « FOCALE »,
//  et même l'unité « MM ») en capitales de 10-11 px : difficile à lire et typique des interfaces générées.
//  Les libellés passent en casse normale, à 12 px ; seuls les titres de partie gardent leurs capitales.
//  Le grand titre-filigrane gris (40 px, à peine lisible) devient une ligne de titre de 20 px.
// =====================================================================
(function () {
    if (window.XCALM) return; window.XCALM = 1;
    const st = document.createElement('style'); st.id = 'xcalm';
    st.textContent = '.fld>span,.fld>span .u,.fld .u{text-transform:none!important;letter-spacing:0!important}.fld>span{font-size:12px!important}' +
        // filigrane : le grand titre gris de 40 px devient une ligne de titre lisible (phase C)
        'html body #ui-watermark #ui-title{font-size:20px!important;font-weight:650!important;letter-spacing:.06em!important;text-shadow:none!important;color:var(--text-dim,#9aa0a6)!important;opacity:1;line-height:1.2!important;margin-bottom:2px!important}html body #ui-watermark #ui-subtitle{color:var(--text-dim,#9aa0a6)!important;text-shadow:none!important;font-size:13px!important;letter-spacing:0!important;text-transform:none!important}html body #ui-watermark::before{display:none!important}' +
        // Sobre et Win 11 effaçaient le titre comme un filigrane : dans les outils à en-tête, c'est le nom du projet, il se lit
        'html body:not(#xs0):not(#xs1):not(#xs2):not(#xs3) #ws-head #ui-title,html body:not(#xs0):not(#xs1):not(#xs2):not(#xs3) #ws-head #ui-title *,html body:not(#xs0):not(#xs1):not(#xs2):not(#xs3) #ws-head #ui-subtitle{color:var(--text-dim,#9aa0a6)!important;-webkit-text-fill-color:currentColor!important}' +
        // titres de partie et étiquettes de chiffres : casse normale, 12-13 px, plus de capitales espacées (phase C)
        '.xem-h,.sub-h,#lib-cat-title,.lib-cat,.lib-sec,.ml-h,.cat-h,.sb-h,.src-h,.cv-type,span.tag,span.ttl,#ws-stats span,#ws-stats small,#ws-stats b,.kp small,.kp span{text-transform:none!important;letter-spacing:.01em!important}' +
        '.xem-h,.sub-h,#lib-cat-title,.lib-cat,.lib-sec,.ml-h,.cat-h,.sb-h,.src-h{font-size:13px!important;font-weight:600!important}';
    (document.head || document.documentElement).appendChild(st);
    // les autres petites capitales (étiquettes de tuiles sans classe commune) : repérées au rendu et remises en casse normale
    const seen = new WeakSet(); // chaque élément n'est examiné qu'une fois (léger, même sur un grand synoptique)
    const calm = () => { document.querySelectorAll('body *').forEach(e => { if (seen.has(e)) return; if (!e.offsetWidth) return; seen.add(e); if (e.dataset.xcalm || e.closest('#top-bar,.logo,svg')) return; const c = getComputedStyle(e); if (c.textTransform !== 'uppercase' || parseFloat(c.fontSize) >= 14) return; if (![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim().length > 2)) return; e.dataset.xcalm = 1; e.style.setProperty('text-transform', 'none', 'important'); e.style.setProperty('letter-spacing', '.01em', 'important'); }); };
    let tc; const run = () => { clearTimeout(tc); tc = setTimeout(calm, 600); };
    const go = () => { calm(); new MutationObserver(run).observe(document.body, { childList: true, subtree: true }); };
    if (document.body) setTimeout(go, 800); else document.addEventListener('DOMContentLoaded', () => setTimeout(go, 800));
})();
