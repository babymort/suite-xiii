// SUITE XIII — module commun. Source : xiii-src/suite-print.js
// =====================================================================
//  SUITE XIII — XPRINT : un vrai document à l'impression (saison 7, phase D, modèle PDF commun)
//  « Imprimer / PDF » sortait une capture de l'interface : marges noires, champs gris foncé, boutons,
//  barres d'outils et pastilles. Ce module donne à tous les outils le même gabarit papier :
//  • papier blanc, texte noir, aucune couleur de fond d'interface (économie d'encre, lisible photocopié) ;
//  • barres d'outils, boutons, fenêtres flottantes et aides masqués ; champs imprimés comme du texte ;
//  • en-tête « OUTIL XIII · projet · date » avec filet ambre ; le pied de page et le logo restent ceux de
//    l'habillage d'impression réglé par l'utilisateur (⚙️ › Impression) ;
//  • tableaux à filets fins, en-tête répété sur chaque page, lignes jamais coupées en deux.
// =====================================================================
(function () {
    if (window.XPRINT || /-m\.html$/.test(location.pathname)) return; window.XPRINT = 1;
    const css = `@media print{
@page{background:#fff}
html:root,html:root body,html body.xsobre,html body.light-theme{background:#fff!important;color:#111!important}
html body *:not(svg):not(svg *):not(img):not(canvas):not(video){background-color:transparent!important;background-image:none!important;box-shadow:none!important;text-shadow:none!important;color:#111!important;border-color:#cfcfcf!important}
body *{animation:none!important;transition:none!important}
button,[role=button]:not(td):not(th),#top-bar,#toolbar,.toolbar,nav,header.app,.xtb,#xt-root,#xtp,#xau-chip,#xoff,#xcsv-bar,#xal-ov,#xle,.xtoast,#toast,.toast,[class*=fab],#xem-first,.xgd-all,.no-print,[data-noprint],[class*=toast],[id*=toast],[class*=snack],[role=status],[role=alert]{display:none!important}
input,select,textarea{border:0!important;background:transparent!important;color:#111!important;-webkit-appearance:none;appearance:none;padding:0!important;font:inherit!important;resize:none!important;box-shadow:none!important}
input::placeholder,textarea::placeholder{color:transparent!important}
input[type=checkbox],input[type=radio]{-webkit-appearance:auto;appearance:auto}
table{border-collapse:collapse!important;width:100%!important}
th,td{border:1px solid #cfcfcf!important;padding:3px 5px!important;vertical-align:top}
th{background:#f1f1f1!important;font-weight:600!important}
thead{display:table-header-group}tr,img,svg,figure,.card,.node{break-inside:avoid;page-break-inside:avoid}
h1,h2,h3,h4{break-after:avoid;page-break-after:avoid}
a{text-decoration:none!important}
#xprint-head{display:block!important;margin:0 0 10px;padding:0 0 6px;border-bottom:2px solid #f0b378!important;font:13px/1.3 "Segoe UI",system-ui,sans-serif}
#xprint-head b{font-size:16px;letter-spacing:.02em}#xprint-head span{color:#555!important}
}
#xprint-head{display:none}`;
    const st = document.createElement('style'); st.id = 'xprint-css'; st.textContent = css; (document.head || document.documentElement).appendChild(st);
    const app = () => (((document.title || '').split(/[-–—·|]/)[0] || 'SUITE XIII').trim().toUpperCase().replace(/\s+XIII$/, '') + ' XIII');
    const project = () => { try { return (typeof P !== 'undefined' && P && (P.name || P.title)) || (document.getElementById('project-name') || {}).value || ((window.xiiiProj && xiiiProj.title) || ''); } catch (e) { return ''; } };
    function before() {
        if (document.getElementById('xprint-head')) return;
        const h = document.createElement('div'); h.id = 'xprint-head'; const pj = project(), d = new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
        h.innerHTML = '<b></b>' + (pj ? ' · <span class="p"></span>' : '') + ' · <span class="d"></span>';
        h.querySelector('b').textContent = app(); if (pj) h.querySelector('.p').textContent = pj; h.querySelector('.d').textContent = d;
        document.body.insertBefore(h, document.body.firstChild);
    }
    function after() { const h = document.getElementById('xprint-head'); if (h) h.remove(); }
    addEventListener('beforeprint', before); addEventListener('afterprint', after);
    window.XPRINT = { before, after };
})();
