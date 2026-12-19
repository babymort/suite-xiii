// SUITE XIII — module commun. Source : xiii-src/suite-calm.js
// =====================================================================
//  SUITE XIII — XCALM : libellés de champs en casse normale (audit de décembre, lot 5)
//  CADRO, CALL SHEETO et DOSSIER écrivaient leurs libellés de champs (« CAMÉRA / CAPTEUR », « FOCALE »,
//  et même l'unité « MM ») en capitales de 10-11 px : difficile à lire et typique des interfaces générées.
//  Les libellés passent en casse normale, à 12 px ; seuls les titres de partie gardent leurs capitales.
// =====================================================================
(function () {
    if (window.XCALM) return; window.XCALM = 1;
    const st = document.createElement('style'); st.id = 'xcalm';
    st.textContent = '.fld>span,.fld>span .u,.fld .u{text-transform:none!important;letter-spacing:0!important}.fld>span{font-size:12px!important}';
    (document.head || document.documentElement).appendChild(st);
})();
