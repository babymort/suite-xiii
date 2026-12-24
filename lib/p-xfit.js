// =====================================================================
//  SUITE XIII — XFIT : la barre des outils tient sur une ligne
//  Plutôt que de passer sur deux lignes, les boutons se resserrent par paliers (espaces, puis libellés,
//  puis tailles) jusqu'à tout faire rentrer ; en dernier recours la barre défile horizontalement.
// =====================================================================
const XFIT = (() => {
    const L = 5, rows = () => ['top-bar', 'toolbar'].map(id => document.getElementById(id)).filter(Boolean);
    const over = r => r.scrollWidth > r.clientWidth + 1 || [...r.children].some(c => { if (c.scrollWidth <= c.clientWidth + 1) return false; const o = getComputedStyle(c).overflowX; return o !== 'auto' && o !== 'scroll'; }); // un groupe qui déborde sans défiler fait chevaucher ses boutons
    let busy = false;
    function fit() {
        if (busy) return; busy = true;
        rows().forEach(r => {
            // rien n'a changé (largeur, nombre de boutons visibles, texte) : on ne retouche pas la barre (évitait 6 remesures par seconde)
            const sig = r.clientWidth + '|' + [...r.querySelectorAll('button,select,input')].filter(x => x.offsetWidth).length + '|' + (r.textContent || '').length;
            if (r.__xfs === sig && r.classList.contains('xfit')) return; r.__xfs = sig;
            r.classList.add('xfit'); const lv0 = [1, 2, 3, 4, 5].filter(i => r.classList.contains('xfit' + i)).length; for (let i = 1; i <= L; i++) r.classList.remove('xfit' + i);
            let lv = 0; for (let i = 1; i <= L && over(r); i++) { r.classList.add('xfit' + i); lv = i; }
        });
        busy = false;
    }
    let t = null; const later = () => { clearTimeout(t); t = setTimeout(fit, 150); };
    function init() {
        const s = document.createElement('style');
        s.textContent = '.xfit,.xfit>div,.xfit>span,.xfit .btn-group,.xfit .xb-g{flex-wrap:nowrap!important;min-width:0}.xfit>*{flex-shrink:1}' +
            '.xfit1{gap:4px!important}.xfit1 .btn-group,.xfit1>div{gap:3px!important}.xfit1 button{padding-left:7px!important;padding-right:7px!important}.xfit1 .divider{margin:0 3px!important}' +
            '.xfit2 .btn-label{display:none!important}.xfit2 .btn-icon{margin:0!important}' +
            '.xfit3 button{padding:3px 5px!important;font-size:12px!important;min-width:0!important}.xfit3 select,.xfit3 input[type=text],.xfit3 input:not([type]){max-width:120px!important;min-width:60px!important}.xfit3 #xb-brand .xb-x{display:none}' +
            '.xfit4 .divider,.xfit4 .xb-dv{display:none!important}.xfit4 button{padding:2px 4px!important;font-size:11px!important}.xfit4 select,.xfit4 input[type=text],.xfit4 input:not([type]){max-width:80px!important}.xfit4 .brand,.xfit4 .app-title{font-size:12px!important;letter-spacing:.05em!important}' +
            '.xfit5{overflow-x:auto!important;scrollbar-width:thin}';
        document.head.appendChild(s);
        addEventListener('resize', later);
        const go = () => { fit(); rows().forEach(r => new MutationObserver(m => { if (!busy && m.some(x => x.type === 'childList' || x.attributeName === 'style')) later(); }).observe(r, { childList: true, subtree: true, attributes: true, attributeFilter: ['style'] })); setInterval(fit, 4000); };
        XBOOT.ready(go, 2500);
    }
    return { init, fit };
})();

XFIT.init();
