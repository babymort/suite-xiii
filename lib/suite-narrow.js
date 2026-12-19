// SUITE XIII — module commun. Source : xiii-src/suite-narrow.js
// =====================================================================
//  SUITE XIII — XNARROW : barre du haut lisible sur petit écran (audit de décembre, lot 2)
//  Les outils sans version téléphone (MATOS, SYNO, CALENDRIER, CONTRÔLE, ENCODO, GRAPHICO, MELANGO, LUDO…)
//  s'ouvraient sur téléphone avec un titre coupé et un sous-titre écrit sur cinq lignes par-dessus les boutons.
//  Sous 700 px : le nom de l'outil reste sur une ligne, le sous-titre et le logo répété disparaissent,
//  les boutons restent sur une ligne et défilent du doigt au lieu de se chevaucher.
// =====================================================================
(function () {
    if (window.XNARROW || /-m\.html$/.test(location.pathname)) return; window.XNARROW = 1;
    const B = '#top-bar [class$="-brand"],#top-bar .brand,#top-bar .app-title';
    const css = '@media (max-width:700px){' +
        '#top-bar .ct-sub,#top-bar [class$="-brand"] small,#top-bar #xb-brand{display:none!important}' +
        B.split(',').map(s => s + '{flex:none!important;white-space:nowrap!important;max-width:none!important}').join('') +
        '#top-bar [class$="-brand"] input{max-width:120px!important}' +
        '#top-bar{overflow-x:auto!important;overflow-y:hidden!important;scrollbar-width:none;flex-wrap:nowrap!important;height:auto!important;min-height:48px;gap:8px}' +
        '#top-bar::-webkit-scrollbar,#toolbar::-webkit-scrollbar{display:none}' +
        '#top-bar>div,#top-bar>span{flex:none!important}#top-bar>div{flex-wrap:nowrap!important}' +
        '#toolbar{overflow-x:auto!important;flex-wrap:nowrap!important;scrollbar-width:none}#toolbar>*{flex:none}}';
    const st = document.createElement('style'); st.id = 'xnarrow'; st.textContent = css; (document.head || document.documentElement).appendChild(st);
})();
