// SUITE XIII — module commun. Source : xiii-src/suite-paper.js
// =====================================================================
//  SUITE XIII — XPAPER : papier blanc pour tous les outils à l'impression.
//  Les outils qui dessinent eux-mêmes leur document (DEVISO, BACKUPO, MOODO, STORYBOARDO, RESSOURCO, DOSSIER…)
//  gardaient les couleurs du thème sombre : marges noires et tableaux illisibles.
//  Ici, seulement le papier et les couleurs du thème ; la mise en page reste celle de l'outil.
// =====================================================================
(function () {
    if (document.getElementById('xpaper-css')) return;
    const T = { 'bg-main': '#fff', 'bg-panel': '#fff', 'bg-panel-alt': '#f6f6f6', 'bg-header': '#eee', 'bg-menu': '#fff', 'bg-input': '#fff', 'bg-topbar': '#fff', 'text-main': '#111', 'text-muted': '#444', 'text-dim': '#555', 'border-color': '#ccc', 'border-soft': '#ddd', 'accent-text': '#b8651f', 'row-alt': '#fafafa', 'ok': '#2e7d32', 'xlamp': 'none', 'xh-lamp': 'none' };
    const vars = Object.keys(T).map(k => '--' + k + ':' + T[k] + '!important').join(';');
    const st = document.createElement('style'); st.id = 'xpaper-css';
    st.textContent = '@media print{@page{background:#fff}html:root,html:root body,html:root body[class]{color-scheme:light!important;background:#fff!important;' + vars + '}' +
        // les lignes de tableau peintes par le thème reviennent au papier ; pastilles et bandeaux de couleur ne sont pas touchés
        'html:root body .sh-table,html:root body .sh-table thead,html:root body .sh-table tbody,html:root body .sh-table tr,html:root body .sh-table tr:not(.ko):not(.band) td,html:root body .sh-table th{background-color:transparent!important;background-image:none!important}' +
        'html:root body .sh-table tfoot td,html:root body .sh-table tr.tot td,html:root body .sh-table tr.total td{background-color:#f1f1f1!important;font-weight:600}}';
    (document.head || document.documentElement).appendChild(st);
})();
