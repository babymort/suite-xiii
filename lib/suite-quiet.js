// SUITE XIII — module commun. Source : xiii-src/suite-quiet.js
// SUITE XIII — saison 7, phase C « Moins d'effets IA » :
// • titres (h1 à h3) sans pictogramme décoratif en tête : le texte suffit ;
// • plus de lueur orange autour des boutons actifs ou survolés : un fond teinté uni et un contour de 1 px ;
// • rien de tout cela dans le thème ✨ Glow, qui garde ses halos ;
// • les lueurs restent réservées au logo ; les couleurs pleines au statut (pastilles, alertes).
(() => {
    if (window.XQUIET) return; window.XQUIET = 1;
    const st = document.createElement('style'); st.id = 'xquiet';
    st.textContent = [
        'h1>.xemo:first-child,h2>.xemo:first-child,h3>.xemo:first-child{display:none!important}',
        'body:not(.xglow):not(.xglowc) #top-bar .btn-active:not(#_q),body:not(.xglow):not(.xglowc) #toolbar .btn-active,body:not(.xglow):not(.xglowc) #top-bar button.active,body:not(.xglow):not(.xglowc) #toolbar button.active,body:not(.xglow):not(.xglowc) .btn-active{background:rgba(240,180,41,.16)!important;box-shadow:none!important}',
        'body:not(.xglow):not(.xglowc) #snap-toggle-btn,body:not(.xglow):not(.xglowc) #legend-btn,body:not(.xglow):not(.xglowc) #snap-btn,body:not(.xglow):not(.xglowc) #xtop-exp,body:not(.xglow):not(.xglowc) #xtop-exp:hover,body:not(.xglow):not(.xglowc) #top-bar button:hover,body:not(.xglow):not(.xglowc) #toolbar button:hover{box-shadow:none!important}',
        // bouton principal (Exporter…) : orange uni, sans dégradé ni halo
        'body:not(.xglow):not(.xglowc) .xgl-pri:not(#_q):not(#_q),body:not(.xglow):not(.xglowc) .xgl-pri:not(#_q):not(#_q):hover{background:#f0b429!important;box-shadow:none!important}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(st);
})();
