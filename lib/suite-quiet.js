// SUITE XIII — module commun. Source : xiii-src/suite-quiet.js
// SUITE XIII — saison 7, phase C « Moins d'effets IA » :
// • titres (h1 à h3) sans pictogramme décoratif en tête : le texte suffit ;
// • plus de lueur orange autour des boutons actifs ou survolés : un fond teinté uni et un contour de 1 px ;
// • les lueurs restent réservées au logo ; les couleurs pleines au statut (pastilles, alertes).
(() => {
    if (window.XQUIET) return; window.XQUIET = 1;
    const st = document.createElement('style'); st.id = 'xquiet';
    st.textContent = [
        'h1>.xemo:first-child,h2>.xemo:first-child,h3>.xemo:first-child{display:none!important}',
        'body #top-bar .btn-active:not(#_q),body #toolbar .btn-active,body #top-bar button.active,body #toolbar button.active,body .btn-active{background:rgba(240,180,41,.16)!important;box-shadow:none!important}',
        'body #snap-toggle-btn,body #legend-btn,body #snap-btn,body #xtop-exp,body #xtop-exp:hover,body #top-bar button:hover,body #toolbar button:hover{box-shadow:none!important}',
        // bouton principal (Exporter…) : orange uni, sans dégradé ni halo
        'body .xgl-pri:not(#_q):not(#_q),body .xgl-pri:not(#_q):not(#_q):hover{background:#f0b429!important;box-shadow:none!important}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(st);
})();
