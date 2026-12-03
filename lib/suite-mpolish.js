// SUITE XIII — module commun. Source : xiii-src/suite-mpolish.js
// =====================================================================
//  SUITE XIII — XMPOLISH : finition de l'application téléphone (saison 7, audit ui-ux-pro-max)
//  • écran vide : titre à taille normale (22 px au lieu de 38), « 📱 Mobile » redevient un mot du texte ;
//  • le bouton rond « + » se cache tant que l'écran est vide (les vrais boutons sont déjà là, il les chevauchait) ;
//  • cibles tactiles : 44 px de haut minimum pour les boutons et champs ;
//  • titres d'outil longs : taille réduite plutôt que coupés (« STORYBOARDO … »).
// =====================================================================
(function () {
    if (window.XMPOLISH) return; window.XMPOLISH = 1;
    const css = '.m-empty>b{font-size:22px!important;line-height:1.25;margin:10px 0 6px!important}' +
        '.m-empty p b,.m-empty .m-hint b{display:inline!important;font-size:inherit!important;margin:0!important}' +
        'body:has(.m-empty) .m-fab,body:has(.m-empty) #gm-fab{display:none!important}' +
        '@media (pointer:coarse){button:not(.m-fab):not(#gm-fab),select,input:not([type=checkbox]):not([type=radio]):not([type=range]){min-height:44px}}' +
        '.m-title b{font-size:clamp(13px,4.2vw,16px)!important;letter-spacing:.03em!important}';
    const st = document.createElement('style'); st.id = 'xmpolish'; st.textContent = css; (document.head || document.documentElement).appendChild(st);
})();
