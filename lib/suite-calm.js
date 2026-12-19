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
        'html body #ui-watermark #ui-title{font-size:20px!important;font-weight:650!important;letter-spacing:.06em!important;text-shadow:none!important;color:var(--text-dim,#9aa0a6)!important;opacity:1;line-height:1.2!important;margin-bottom:2px!important}html body #ui-watermark #ui-subtitle{font-size:13px!important;letter-spacing:0!important;text-transform:none!important}html body #ui-watermark::before{display:none!important}';
    (document.head || document.documentElement).appendChild(st);
})();
