// SUITE XIII — module commun. Source : xiii-src/suite-base.js
// =====================================================================
//  SUITE XIII — XBASE : la feuille de base commune (saison 8, « corriger à la source »)
//  Réunit ce que cinq modules ajoutaient après coup : textes lisibles (LEGIBLE), petit écran (NARROW), titres et étiquettes (CALM),
//  boutons sans halo (QUIET), papier blanc à l'impression (PAPER), et les tuiles de chiffres à zéro masquées (ZERO).
//  Les capitales espacées et les tirets longs sont corrigés dans les sources (tools/capitales.py, tools/tirets.js) : plus rien n'est réécrit à l'écran.
// =====================================================================
(function () {
    if (window.XBASE) return; window.XBASE = 1;
    const add = (id, css) => { const s = document.createElement('style'); s.id = id; s.textContent = css; (document.head || document.documentElement).appendChild(s); };
    const APPB = typeof XIII_APP !== 'undefined' ? XIII_APP : '';
    if (APPB !== 'echanges') {
        // ---------- textes lisibles sur chaque fond, contour au clavier, zones tactiles ----------
        const css = '.xem-trio small,#xem-first p,#xem-syno p,.xem-h{color:color-mix(in srgb,var(--text-main,#eee) 74%,transparent)!important}' +
        '#xid-chip.empty span{opacity:1!important;font-style:italic;color:color-mix(in srgb,currentColor 82%,transparent)}' +
        '.xd-l{color:color-mix(in srgb,var(--accent-text,#f0b378) 72%,var(--text-main,#fff))!important}' +
        'body.xregie .xd-c,body.xregie #xh-pinhint,body.xregie #xh-nav,body.xregie section.phase,body.xregie #xd-dash>.xd-hd{background:#0b0000!important;background-image:none!important}' +
        'body.xregie .xd-c *,body.xregie #xh-pinhint,body.xregie #xh-pinhint *,body.xregie #xh-nav .xh-foot,body.xregie .phase-hint{color:#ff6a60!important}' +
        'html body.xregie,html body.xh.xregie{background:#000!important;background-image:none!important}' +
        '#xh-find,#xh-find span,#xh-find kbd,#xd-dash>.xd-hd b{color:color-mix(in srgb,var(--text-main,#eee) 76%,transparent)!important}' +
        'body.xterm #xh-nav,body.xterm #xh-nav .xh-foot{background:#000!important;background-image:none!important}body.xterm #xh-nav .xh-foot{color:#33ff66!important}';
        const touch = 'input[type=date]:focus,input[type=time]:focus,input:focus-visible,select:focus-visible,textarea:focus-visible,button:focus-visible,a:focus-visible,[role=button]:focus-visible{outline:2px solid var(--accent,#f0b378)!important;outline-offset:1px}@media (pointer:coarse){#xlib-tab{min-width:32px!important}#xoff button,#xau-chip button{min-height:34px!important;padding-top:6px!important;padding-bottom:6px!important}}';
        add('xbase-lisible', css + touch);
        // ---------- barre du haut sur petit écran ----------
        const B = '#top-bar [class$="-brand"],#top-bar .brand,#top-bar .app-title';
    const etroit = '@media (max-width:700px){' +
        '#top-bar .ct-sub,#top-bar [class$="-brand"] small,#top-bar #xb-brand{display:none!important}' +
        B.split(',').map(s => s + '{flex:none!important;white-space:nowrap!important;max-width:none!important}').join('') +
        '#top-bar [class$="-brand"] input{max-width:120px!important}' +
        '#top-bar{overflow-x:auto!important;overflow-y:hidden!important;scrollbar-width:none;flex-wrap:nowrap!important;height:auto!important;min-height:48px;gap:8px}' +
        '#top-bar::-webkit-scrollbar,#toolbar::-webkit-scrollbar{display:none}' +
        '#top-bar>div,#top-bar>span{flex:none!important}#top-bar>div{flex-wrap:nowrap!important}' +
        '#toolbar{overflow-x:auto!important;flex-wrap:nowrap!important;scrollbar-width:none}#toolbar>*{flex:none}}';
        add('xbase-etroit', etroit);
        // ---------- titres, filigrane et étiquettes : tailles et graisses ----------
        add('xbase-titres', '.fld>span{font-size:12px!important}' +
        // filigrane : le grand titre gris de 40 px devient une ligne de titre lisible (phase C)
        'html body #ui-watermark #ui-title{font-size:20px!important;font-weight:650!important;letter-spacing:.06em!important;text-shadow:none!important;color:var(--text-dim,#9aa0a6)!important;opacity:1;line-height:1.2!important;margin-bottom:2px!important}html body #ui-watermark #ui-subtitle{color:var(--text-dim,#9aa0a6)!important;text-shadow:none!important;font-size:13px!important;letter-spacing:0!important}html body #ui-watermark::before{display:none!important}' +
        // Sobre et Win 11 effaçaient le titre comme un filigrane : dans les outils à en-tête, c'est le nom du projet, il se lit
        'html body:not(#xs0):not(#xs1):not(#xs2):not(#xs3) #ws-head #ui-title,html body:not(#xs0):not(#xs1):not(#xs2):not(#xs3) #ws-head #ui-title *,html body:not(#xs0):not(#xs1):not(#xs2):not(#xs3) #ws-head #ui-subtitle{color:var(--text-dim,#9aa0a6)!important;-webkit-text-fill-color:currentColor!important}' +
        // titres de partie et étiquettes de chiffres : casse normale, 12-13 px, plus de capitales espacées (phase C)
        '.xem-h,.sub-h,#lib-cat-title,.lib-cat,.lib-sec,.ml-h,.cat-h,.sb-h,.src-h,.cv-type,span.tag,span.ttl,#ws-stats span,#ws-stats small,#ws-stats b,.kp small,.kp span{letter-spacing:.01em!important}' +
        '.xem-h,.sub-h,#lib-cat-title,.lib-cat,.lib-sec,.ml-h,.cat-h,.sb-h,.src-h{font-size:13px!important;font-weight:600!important}');
        // ---------- papier blanc à l'impression ----------
        const T = { 'bg-main': '#fff', 'bg-panel': '#fff', 'bg-panel-alt': '#f6f6f6', 'bg-header': '#eee', 'bg-menu': '#fff', 'bg-input': '#fff', 'bg-topbar': '#fff', 'text-main': '#111', 'text-muted': '#444', 'text-dim': '#555', 'border-color': '#ccc', 'border-soft': '#ddd', 'accent-text': '#b8651f', 'row-alt': '#fafafa', 'ok': '#2e7d32', 'xlamp': 'none', 'xh-lamp': 'none' };
    const vars = Object.keys(T).map(k => '--' + k + ':' + T[k] + '!important').join(';');
        add('xbase-papier', '@media print{@page{background:#fff}html:root,html:root body,html:root body[class]{color-scheme:light!important;background:#fff!important;' + vars + '}' +
        // les lignes de tableau peintes par le thème reviennent au papier ; pastilles et bandeaux de couleur ne sont pas touchés
        'html:root body .sh-table,html:root body .sh-table thead,html:root body .sh-table tbody,html:root body .sh-table tr,html:root body .sh-table tr:not(.ko):not(.band) td,html:root body .sh-table th{background-color:transparent!important;background-image:none!important}' +
        'html:root body .sh-table tfoot td,html:root body .sh-table tr.tot td,html:root body .sh-table tr.total td{background-color:#f1f1f1!important;font-weight:600}}');
        // ---------- moins d'effets : ni halo ni dégradé hors du thème Glow ----------
        add('xbase-calme', [
        'h1>.xemo:first-child,h2>.xemo:first-child,h3>.xemo:first-child{display:none!important}',
        'body:not(.xglow):not(.xglowc) #top-bar .btn-active:not(#_q),body:not(.xglow):not(.xglowc) #toolbar .btn-active,body:not(.xglow):not(.xglowc) #top-bar button.active,body:not(.xglow):not(.xglowc) #toolbar button.active,body:not(.xglow):not(.xglowc) .btn-active{background:rgba(240,180,41,.16)!important;box-shadow:none!important}',
        'body:not(.xglow):not(.xglowc) #snap-toggle-btn,body:not(.xglow):not(.xglowc) #legend-btn,body:not(.xglow):not(.xglowc) #snap-btn,body:not(.xglow):not(.xglowc) #xtop-exp,body:not(.xglow):not(.xglowc) #xtop-exp:hover,body:not(.xglow):not(.xglowc) #top-bar button:hover,body:not(.xglow):not(.xglowc) #toolbar button:hover{box-shadow:none!important}',
        // bouton principal (Exporter…) : orange uni, sans dégradé ni halo
        'body:not(.xglow):not(.xglowc) .xgl-pri:not(#_q):not(#_q),body:not(.xglow):not(.xglowc) .xgl-pri:not(#_q):not(#_q):hover{background:#f0b429!important;box-shadow:none!important}'
    ].join(''));
    }
    // ---------- tuiles de chiffres toutes à zéro : masquées tant qu'il n'y a rien à compter ----------
    if (APPB === 'espace') return;
    add('xbase-zero', '.xzero{display:none!important}');
    function check() {
        document.querySelectorAll('#ws-stats,.kp').forEach(box => {
            // valeurs = feuilles du DOM dont le texte commence par un chiffre (« 0 o », « 0/0 », « 0,0 kg ») ; les libellés (« total 3 copies », « J1 ») sont ignorés
            const vals = [...box.querySelectorAll('*')].filter(e => e.children.length === 0 && /^\s*[-–]?\d/.test(e.textContent)).map(e => e.textContent.trim().match(/^[-–]?[\d.,/: ]+/)[0]);
            if (!vals.length) return;
            box.classList.toggle('xzero', vals.every(v => !/[1-9]/.test(v)));
        });
    }
    let t; const run = () => { clearTimeout(t); t = setTimeout(check, 150); };
    const go = () => { check(); new MutationObserver(run).observe(document.body, { childList: true, subtree: true, characterData: true }); };
    if (document.body) go(); else document.addEventListener('DOMContentLoaded', go);
})();
