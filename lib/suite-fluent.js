// SUITE XIII — module commun. Source : xiii-src/suite-fluent.js
// =====================================================================
//  SUITE XIII — XFLUENT : thèmes « Windows 11 » (après saison 6, design)
//  Trois variantes sobres inspirées de Windows 11 (Fluent, matière Mica) :
//    • Win 11 clair  — Mica clair, accent bleu Windows
//    • Win 11 sombre — Mica sombre, accent bleu clair Windows
//    • Win 11 ambre  — Mica sombre, accent ambre XIII
//  Base : le thème Sobre (même couverture de toute la suite), puis les règles Fluent :
//  surfaces en couches (fond Mica › calque › carte), contours de 1 px plus marqués en bas,
//  coins 4 px (commandes) et 8 px (cartes, fenêtres), boutons de barre « discrets » sans cadre,
//  pastille d'accent 3 × 16 px pour l'élément sélectionné, anneau de focus Fluent à deux traits,
//  ombres réservées aux menus et fenêtres, police Segoe UI Variable.
// =====================================================================
(function () {
    if (document.getElementById('xfluent-css')) return;
    const F = 'html body.xsobre.xfl:not(#xs0):not(#xs1):not(#xs2)';      // plus fort que le thème Sobre
    const L = 'html body.xsobre.xfl.xfll:not(#xs0):not(#xs1):not(#xs2)';  // variante claire
    const A = 'html body.xsobre.xfl.xfla:not(#xs0):not(#xs1):not(#xs2)';  // variante ambre
    const CSS = `
/* ---------- jetons : sombre (Mica sombre) ---------- */
${F}{color-scheme:dark;
 --f-mica:#202020;--f-layer:#272727;--f-card:#2b2b2b;--f-card2:#323232;--f-solid:#1c1c1c;--f-flyout:#2c2c2c;
 --f-ctl:#2d2d2d;--f-ctl-h:#323232;--f-ctl-p:#272727;--f-subtle-h:rgba(255,255,255,.06);--f-subtle-p:rgba(255,255,255,.04);
 --f-stroke:rgba(255,255,255,.07);--f-stroke-b:rgba(255,255,255,.14);--f-card-stroke:rgba(0,0,0,.2);--f-div:rgba(255,255,255,.08);
 --f-txt:#ffffff;--f-txt2:#c5c5c5;--f-txt3:#a0a0a0;--f-dis:rgba(255,255,255,.36);
 --f-acc:#60cdff;--f-acc-h:#5ab7e6;--f-acc-p:#4fa3cc;--f-on-acc:#000000;--f-acc-txt:#99ebff;--f-acc-bg:rgba(96,205,255,.12);
 --f-focus:#ffffff;--f-focus-in:rgba(0,0,0,.7);
 --f-sh-fly:0 8px 16px rgba(0,0,0,.26);--f-sh-dlg:0 32px 64px rgba(0,0,0,.37),0 2px 21px rgba(0,0,0,.37);
 --f-font:"Segoe UI Variable Text","Segoe UI Variable","Segoe UI",system-ui,-apple-system,"Helvetica Neue",Arial,sans-serif;
 --f-font-d:"Segoe UI Variable Display","Segoe UI Variable","Segoe UI",system-ui,sans-serif;
 /* les jetons du thème Sobre pointent sur ceux de Fluent : toute la couverture du Sobre suit */
 --s-bg:var(--f-mica);--s-bg2:var(--f-card);--s-bg3:var(--f-ctl);--s-bg4:var(--f-ctl-h);--s-line:var(--f-div);--s-line2:var(--f-stroke-b);--s-line3:rgba(255,255,255,.2);
 --s-txt:var(--f-txt);--s-mut:var(--f-txt2);--s-dim:var(--f-txt3);--s-acc:var(--f-acc);--s-acc2:var(--f-acc);--s-accbg:var(--f-acc-bg);--s-acct:var(--f-acc-txt);--s-acch:var(--f-acc-h);
 --accent:96,205,255;--accent-text:var(--f-acc-txt);--x-acc:96,205,255;--x-acc-c:var(--f-acc);
 --x-r-sm:4px;--x-r:4px;--x-r-lg:8px;--x-font:var(--f-font);
 --bg-main:var(--f-mica);--bg-panel:var(--f-layer);--bg-panel-alt:var(--f-layer);--bg-header:var(--f-mica);--bg-topbar:var(--f-mica);--bg-input:var(--f-ctl);--bg-menu:var(--f-flyout);
 --wm:rgba(255,255,255,.06);--wm2:rgba(255,255,255,.04);
 font-family:var(--f-font);font-size:14px;-webkit-font-smoothing:antialiased;
 background:radial-gradient(1200px 700px at 0% 0%,rgba(110,90,160,.10),transparent 60%),radial-gradient(1000px 800px at 100% 100%,rgba(60,110,150,.10),transparent 60%),var(--f-mica)!important}
/* ---------- jetons : clair (Mica clair) ---------- */
${L}{color-scheme:light;
 --f-mica:#f3f3f3;--f-layer:#f9f9f9;--f-card:#fbfbfb;--f-card2:#ffffff;--f-solid:#ffffff;--f-flyout:#f9f9f9;
 --f-ctl:#fbfbfb;--f-ctl-h:#f6f6f6;--f-ctl-p:#f5f5f5;--f-subtle-h:rgba(0,0,0,.037);--f-subtle-p:rgba(0,0,0,.024);
 --f-stroke:rgba(0,0,0,.06);--f-stroke-b:rgba(0,0,0,.16);--f-card-stroke:rgba(0,0,0,.06);--f-div:rgba(0,0,0,.08);
 --f-txt:#1a1a1a;--f-txt2:#5d5d5d;--f-txt3:#6e6e6e;--f-dis:rgba(0,0,0,.36);
 --f-acc:#005fb8;--f-acc-h:#196ebf;--f-acc-p:#317dc6;--f-on-acc:#ffffff;--f-acc-txt:#003e92;--f-acc-bg:rgba(0,95,184,.09);
 --f-focus:#000000;--f-focus-in:#ffffff;
 --f-sh-fly:0 8px 16px rgba(0,0,0,.14);--f-sh-dlg:0 32px 64px rgba(0,0,0,.19),0 2px 21px rgba(0,0,0,.15);
 --s-line3:rgba(0,0,0,.24);--accent:0,95,184;--x-acc:0,95,184;
 --wm:rgba(0,0,0,.05);--wm2:rgba(0,0,0,.035);
 background:radial-gradient(1200px 700px at 0% 0%,rgba(120,150,220,.16),transparent 60%),radial-gradient(1000px 800px at 100% 100%,rgba(230,170,200,.14),transparent 60%),var(--f-mica)!important}
/* ---------- jetons : ambre (Mica sombre + accent XIII) ---------- */
${A}{--f-acc:#f0b378;--f-acc-h:#e3a668;--f-acc-p:#d4995c;--f-on-acc:#1a1208;--f-acc-txt:#ffd3a6;--f-acc-bg:rgba(240,179,120,.12);
 --accent:240,179,120;--x-acc:240,179,120;
 background:radial-gradient(1200px 700px at 0% 0%,rgba(160,105,60,.12),transparent 60%),radial-gradient(1000px 800px at 100% 100%,rgba(120,80,50,.10),transparent 60%),var(--f-mica)!important}

/* ---------- matière : la fenêtre est en Mica, le contenu sur un calque ---------- */
${F} #workspace,${F} #workspace-container,${F} #content,${F} #main-layout,${F} main,${F} #app{background-color:var(--f-layer)!important}
${F} #top-bar,${F} #toolbar,${F} header{background:transparent!important;border-bottom:1px solid var(--f-div)!important}
${F} #toolbar{padding-top:6px!important;padding-bottom:6px!important}
${F}.xh,${F}.xh.xpbg{background-color:var(--f-mica)!important}
${F} h1,${F} h2,${F} .xd-hd b,${F} .xs-h,${F} .xg-h{font-family:var(--f-font-d);font-weight:600;letter-spacing:0}
${F} h3,${F} h4{font-weight:600;letter-spacing:0}

/* ---------- barre de commandes : boutons discrets (sans cadre), comme l'Explorateur ---------- */
${F} #top-bar button,${F} #toolbar button,${F} .btn-group button{background:transparent!important;border:1px solid transparent!important;border-radius:4px!important;color:var(--f-txt)!important;transition:background-color 83ms linear}
${F} #top-bar button:hover,${F} #toolbar button:hover,${F} .btn-group button:hover{background:var(--f-subtle-h)!important;border-color:transparent!important}
${F} #top-bar button:active,${F} #toolbar button:active,${F} .btn-group button:active{background:var(--f-subtle-p)!important;color:var(--f-txt2)!important}
${F} #top-bar button.btn-active,${F} #toolbar button.btn-active,${F} #top-bar button.on,${F} #toolbar button.on,${F} #toolbar button.active,${F} #toolbar button[aria-pressed=true]{background:var(--f-acc-bg)!important;border-color:transparent!important;color:var(--f-txt)!important}
${F} #top-bar button svg.xgl-ic,${F} #toolbar button svg.xgl-ic{stroke:var(--f-txt)!important}
${F} #top-bar button.btn-active svg.xgl-ic,${F} #toolbar button.btn-active svg.xgl-ic,${F} #toolbar button.on svg.xgl-ic{stroke:var(--f-acc)!important}
/* séparateurs de groupes : trait vertical fin */
${F} .xb-dv,${F} .tb-sep,${F} .sep{background:var(--f-div)!important;width:1px!important}

/* ---------- boutons standards (fenêtres, réglages) : remplissage clair, bord plus marqué en bas ---------- */
${F} .modal-box button,${F} [class$="-box"] button,${F} #xs-panel button:not(.xs-item),${F} .m-btn,${F} .card button,${F} .xd-c button,${F} .xnw button{background:var(--f-ctl)!important;border:1px solid var(--f-stroke)!important;border-bottom-color:var(--f-stroke-b)!important;border-radius:4px!important;color:var(--f-txt)!important;font-weight:400!important;transition:background-color 83ms linear}
${F} .modal-box button:hover,${F} [class$="-box"] button:hover,${F} #xs-panel button:not(.xs-item):hover,${F} .m-btn:hover,${F} .card button:hover,${F} .xd-c button:hover,${F} .xnw button:hover{background:var(--f-ctl-h)!important}
${F} .modal-box button:active,${F} [class$="-box"] button:active,${F} #xs-panel button:not(.xs-item):active,${F} .m-btn:active{background:var(--f-ctl-p)!important;color:var(--f-txt2)!important;border-bottom-color:var(--f-stroke)!important}
/* bouton d'accent (action principale) */
${F} .xgl-pri,${F} #top-bar button.xgl-pri,${F} #toolbar button.xgl-pri,${F} button.primary,${F} .m-btn.primary,${F} .xnw-b .ok,${F} .modal-box button.primary,${F} [class$="-box"] button.primary{background:var(--f-acc)!important;color:var(--f-on-acc)!important;border:1px solid rgba(255,255,255,.08)!important;border-bottom-color:rgba(0,0,0,.4)!important;border-radius:4px!important;font-weight:600!important}
${F} .xgl-pri:hover,${F} button.primary:hover,${F} .m-btn.primary:hover,${F} #top-bar button.xgl-pri:hover,${F} #toolbar button.xgl-pri:hover{background:var(--f-acc-h)!important}
${F} .xgl-pri:active,${F} button.primary:active{background:var(--f-acc-p)!important}
${F} #top-bar button.xgl-pri svg.xgl-ic,${F} #toolbar button.xgl-pri svg.xgl-ic,${F} button.primary svg.xgl-ic{stroke:var(--f-on-acc)!important}
/* boutons « danger » : texte rouge Windows, jamais de fond rouge plein */
${F} button.danger,${F} button.del,${F} .btn-danger{color:#ff99a4!important}
${L} button.danger,${L} button.del,${L} .btn-danger{color:#c42b1c!important}

/* ---------- champs : fond de commande, trait d'accent de 2 px en bas quand on écrit ---------- */
${F} input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color]),${F} select,${F} textarea{background:var(--f-ctl)!important;color:var(--f-txt)!important;border:1px solid var(--f-stroke)!important;border-bottom-color:var(--f-stroke-b)!important;border-radius:4px!important;font-family:var(--f-font)}
${F} input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color]):hover,${F} select:hover,${F} textarea:hover{background:var(--f-ctl-h)!important}
${F} input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color]):focus,${F} textarea:focus,${F} select:focus{background:var(--f-solid)!important;border-color:var(--f-stroke)!important;border-bottom-color:var(--f-acc)!important;box-shadow:inset 0 -1px 0 var(--f-acc)!important;outline:none!important}
${F} input::placeholder,${F} textarea::placeholder{color:var(--f-txt3)!important;opacity:1}
${F} input[type=checkbox],${F} input[type=radio],${F} input[type=range],${F} progress{accent-color:var(--f-acc)}

/* ---------- cartes : à plat, 8 px, contour de carte, sans ombre (comme Paramètres) ---------- */
${F} .card,${F} .xd-c,${F} .lib-item,${F} .xs-sec,${F} #xd-dash .xd-c{background:var(--f-card)!important;border:1px solid var(--f-card-stroke)!important;border-radius:8px!important}
${F} .lib-item{border-radius:4px!important}
${F} .card:hover,${F} .xd-c:hover,${F} .lib-item:hover{background:var(--f-card2)!important;border-color:var(--f-card-stroke)!important}
${F} .panel,${F} aside,${F} #library-panel,${F} #props{background:var(--f-layer)!important;border-color:var(--f-div)!important}
${F} #library-panel,${F} aside{background:var(--f-mica)!important}

/* ---------- menus, fenêtres, réglages : surfaces flottantes 8 px avec ombre Fluent ---------- */
${F} #xb-menu,${F} .xm-d,${F} .ctx-menu,${F} .context-menu,${F} #xst,${F} #xst-b{background:var(--f-flyout)!important;border:1px solid var(--f-stroke)!important;border-radius:8px!important;box-shadow:var(--f-sh-fly)!important;padding:4px!important}
${F} #xb-menu [data-i],${F} #xb-menu button,${F} .xm-d button,${F} .ctx-menu > *{border-radius:4px!important;margin:1px 0!important}
${F} #xb-menu [data-i]:hover,${F} #xb-menu button:hover,${F} .xm-d button:hover,${F} .ctx-menu > *:hover{background:var(--f-subtle-h)!important}
${F} .modal-box,${F} [class$="-box"]:not(#legend-box):not(#ip-box),${F} #xs-panel,${F} .xnw,${F} .m-sheet,${F} #xt-panel{background:var(--f-flyout)!important;border:1px solid var(--f-stroke)!important;border-radius:8px!important;box-shadow:var(--f-sh-dlg)!important}
${F} .modal-overlay,${F} [id$="-ov"],${F} #m-ov{background:rgba(0,0,0,.3)!important}
${L} .modal-overlay,${L} [id$="-ov"],${L} #m-ov{background:rgba(0,0,0,.2)!important}
/* bulles et toasts : comme les notifications Windows */
${F} #toast,${F} .toast,${F} .xtoast{background:var(--f-flyout)!important;color:var(--f-txt)!important;border:1px solid var(--f-stroke)!important;border-radius:8px!important;box-shadow:var(--f-sh-fly)!important}
${F} [role=tooltip],${F} .tip,${F} #xtp{background:var(--f-flyout)!important;color:var(--f-txt)!important;border:1px solid var(--f-stroke)!important;border-radius:4px!important;box-shadow:var(--f-sh-fly)!important}

/* ---------- segments et onglets : pastille d'accent 16 × 3 px sous l'élément choisi ---------- */
${F} .xs-seg{background:var(--f-ctl)!important;border:1px solid var(--f-stroke)!important;border-radius:4px!important;padding:2px!important}
${F} .xs-seg button,${F} #xs-panel .xs-seg button{background:transparent!important;border:0!important;color:var(--f-txt2)!important;border-radius:4px!important}
${F} .xs-seg button:hover,${F} #xs-panel .xs-seg button:hover{background:var(--f-subtle-h)!important;color:var(--f-txt)!important}
${F} .xs-seg button.on,${F} #xs-panel .xs-seg button.on{background:var(--f-card2)!important;color:var(--f-txt)!important;box-shadow:0 0 0 1px var(--f-stroke)!important;background-image:linear-gradient(var(--f-acc),var(--f-acc))!important;background-repeat:no-repeat!important;background-size:16px 3px!important;background-position:center calc(100% - 1px)!important}
${F} #tabs-container .tab{background:transparent!important;border:1px solid transparent!important;border-radius:4px!important;color:var(--f-txt2)!important}
${F} #tabs-container .tab:hover{background:var(--f-subtle-h)!important;color:var(--f-txt)!important}
${F} #tabs-container .tab.active,${F} #tabs-container .tab.on{background-color:var(--f-card)!important;border-color:var(--f-stroke)!important;color:var(--f-txt)!important;box-shadow:none!important;background-image:linear-gradient(var(--f-acc),var(--f-acc))!important;background-repeat:no-repeat!important;background-size:16px 3px!important;background-position:center calc(100% - 1px)!important}
${F} .tab.active:not(#tabs-container .tab),${F} .tabs .on,${F} [role=tab][aria-selected=true]{color:var(--f-txt)!important;border-color:transparent!important;background-color:transparent!important;background-image:linear-gradient(var(--f-acc),var(--f-acc))!important;background-repeat:no-repeat!important;background-size:16px 3px!important;background-position:center 100%!important}

/* ---------- navigation de l'accueil : comme le volet des Paramètres de Windows 11 ---------- */
${F} #xh-nav{background:transparent!important;border-right:0!important}
${F} #xh-nav button,${F} #xh-nav a{background:transparent!important;border:0!important;border-radius:4px!important;color:var(--f-txt)!important}
${F} #xh-nav button:hover,${F} #xh-nav a:hover{background:var(--f-subtle-h)!important}
${F} #xh-nav button.on,${F} #xh-nav .on,${F} #xh-nav [aria-current]{background-color:var(--f-subtle-h)!important;box-shadow:none!important;color:var(--f-txt)!important;background-image:linear-gradient(var(--f-acc),var(--f-acc))!important;background-repeat:no-repeat!important;background-size:3px 16px!important;background-position:0 center!important}
${F} #xh-nav button.on *,${F} #xh-nav .on *{color:var(--f-txt)!important}
${F} #xh-nav button.on svg.xgl-ic,${F} #xh-nav .on svg.xgl-ic{stroke:var(--f-acc)!important}
${F} #xh-nav button .i{background:transparent!important}
${F} #xh-nav button.on .i{background:transparent!important;color:var(--f-acc)!important}
${F} #xh-nav .cur-proj{background:var(--f-card)!important;border:1px solid var(--f-card-stroke)!important;border-radius:8px!important}
${F} #xs-gear,${F} #xbug-btn,${F} #xaic-btn{background:var(--f-flyout)!important;border:1px solid var(--f-stroke)!important;color:var(--f-txt)!important;box-shadow:var(--f-sh-fly)!important}

/* ---------- tableaux : en-têtes en casse normale (Windows ne crie pas), lignes au survol ---------- */
${F} th,${F} thead td,${F} .th,${F} .col-head,${F} .hdr{text-transform:none!important;letter-spacing:0!important;font-size:12px!important;font-weight:600!important;color:var(--f-txt2)!important;background:transparent!important;border-color:var(--f-div)!important}
${F} td{border-color:var(--f-div)!important}
${F} tbody tr:hover{background:var(--f-subtle-h)!important}

/* ---------- SYNO : plan de travail clair et net (pas de voiles sombres), cartes d'équipement par défaut en blanc ---------- */
${F} #ui-watermark::before,${F} #fixed-legend::before,${F} #zoom-controls::before{display:none!important}
${F} #ui-title{color:var(--wm)!important;text-shadow:none!important;font-family:var(--f-font-d);letter-spacing:2px!important}
${F} #ui-subtitle{color:var(--wm2)!important;text-shadow:none!important}
${F} #fixed-legend,${F} #fixed-legend > div,${F} #fixed-legend .fixed-legend-item{color:var(--f-txt2)!important;text-shadow:none!important}
${F} #zoom-controls{background:var(--f-flyout)!important;border:1px solid var(--f-stroke)!important;border-radius:8px!important;box-shadow:var(--f-sh-fly)!important}
${F} #zoom-controls button{background:transparent!important;border:0!important;border-radius:4px!important;color:var(--f-txt)!important}
${F} #zoom-controls button:hover{background:var(--f-subtle-h)!important}
${F} .node{border-radius:8px!important}
${F} .node-header{border-radius:8px 8px 0 0!important}
${L} .node[style*="--bg: #2a2a2a"],${L} #legend-box,${L} #ip-box{--bg:#ffffff;--hdr:#f7f7f7;--text-main:#1a1a1a;--text-muted:#5d5d5d;--text-dim:#6e6e6e;color:#1a1a1a!important;background:#ffffff!important;box-shadow:0 0 0 1px rgba(0,0,0,.08),0 2px 4px rgba(0,0,0,.04)!important}
${L} .node[style*="--bg: #2a2a2a"] .node-header,${L} #legend-box .box-header,${L} #ip-box .box-header{background:#f7f7f7!important;color:#1a1a1a!important;border-bottom:1px solid rgba(0,0,0,.06)}
${L} .node[style*="--bg: #2a2a2a"] *:not(svg):not(svg *):not(.port):not(.port *){border-color:rgba(0,0,0,.08)!important}
${L} .node[style*="--bg: #2a2a2a"] [class*=info],${L} .node[style*="--bg: #2a2a2a"] [class*=body],${L} .node[style*="--bg: #2a2a2a"] [class*=ports]{background:transparent!important}
${L} .node[style*="--bg: #2a2a2a"] .node-details{background:transparent!important;color:#5d5d5d!important;border-top:1px solid rgba(0,0,0,.06)!important;border-bottom:1px solid rgba(0,0,0,.06)!important}
${L} .node[style*="--bg: #2a2a2a"] .node-ip{color:var(--f-acc)!important}
${L} .node[style*="--bg: #2a2a2a"] .node-comment{color:#6e6e6e!important}
${L} #legend-box,${L} #ip-box{border:0!important}
${L} #minimap-panel,${L} #minimap,${L} #mini-map,${L} .minimap{background:var(--f-flyout)!important;border:1px solid var(--f-stroke)!important;border-radius:8px!important;box-shadow:var(--f-sh-fly)!important}

/* ---------- liens, sélection, défilement, focus ---------- */
${F} a{color:var(--f-acc-txt)}
${L} a{color:var(--f-acc)}
${F} ::selection{background:var(--f-acc);color:var(--f-on-acc)}
${F} *{scrollbar-width:thin;scrollbar-color:var(--f-stroke-b) transparent}
${F} ::-webkit-scrollbar{width:6px;height:6px}${F} ::-webkit-scrollbar-thumb{background:var(--f-stroke-b);border-radius:6px}${F} ::-webkit-scrollbar-thumb:hover{background:var(--f-txt3)}
${F} :focus-visible{outline:2px solid var(--f-focus)!important;outline-offset:1px!important;box-shadow:inset 0 0 0 1px var(--f-focus-in)!important}
${F} [id*=watermark] *{color:var(--wm)!important}
@media (prefers-reduced-motion:reduce){${F} *{transition:none!important}}
`;
    const s = document.createElement('style'); s.id = 'xfluent-css'; s.textContent = CSS; (document.head || document.documentElement).appendChild(s);
})();
