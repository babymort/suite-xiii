// SUITE XIII — module commun. Source : xiii-src/suite-xlsx.js
// =====================================================================
//  SUITE XIII — XXLSX : vrais classeurs Excel mis en page (après saison 6)
//  Les exports « Excel » de la suite sortaient en CSV ou en .xlsx sans aucune mise en forme
//  (la version libre de SheetJS n'écrit pas les styles). Ce module s'appuie sur ExcelJS (MIT)
//  et applique une seule charte à tous les outils :
//    • bandeau de titre (outil, projet, sous-titre, date) et trait ambre XIII ;
//    • ligne d'en-tête en gras sur fond gris, figée, avec filtres ;
//    • lignes de parties (sections) teintées, lignes alternées très légères, traits fins ;
//    • formats réels : heures (hh:mm:ss), durées ([m]:ss ou [h]:mm:ss), montants (€), nombres, dates ;
//    • texte long renvoyé à la ligne, largeurs de colonnes réglées ;
//    • impression prête : paysage, tenue sur la largeur d'une page, en-tête répété, pied « page n / N ».
//  XXLSX.save(nomFichier, { title, project, subtitle, sheets: [{ name, columns, rows, totals }] })
//    columns : [{ header, width, type: 'text'|'num'|'int'|'money'|'time'|'dur'|'hdur'|'date'|'pct', wrap, align }]
//    rows    : tableaux de valeurs, ou { section: 'PARTIE 1', color: '#f0b378', info: '…' } pour une ligne de partie,
//              ou { cells: [...], color: '#…' } pour colorer le repère de la ligne (1re colonne)
// =====================================================================
(function () {
    if (window.XXLSX) return;
    const URL_LIB = 'https://cdn.jsdelivr.net/npm/exceljs@4.4.0/dist/exceljs.min.js';
    let loading = null;
    const load = () => window.ExcelJS ? Promise.resolve(window.ExcelJS) : (loading = loading || new Promise((ok, ko) => {
        const s = document.createElement('script'); s.src = URL_LIB; s.onload = () => window.ExcelJS ? ok(window.ExcelJS) : ko(new Error('ExcelJS absent'));
        s.onerror = () => { loading = null; ko(new Error('Bibliothèque Excel injoignable (hors connexion ?)')); }; document.head.appendChild(s);
    }));
    const AMBRE = 'FFF0B378', ENCRE = 'FF1F1F1F', GRIS = 'FF5D5D5D', TRAIT = 'FFD9D9D9', ENTETE = 'FFF2F2F2', ALT = 'FFFAFAFA';
    const argb = c => { if (!c) return null; c = String(c).trim(); if (/^#([0-9a-f]{3})$/i.test(c)) c = '#' + c.slice(1).split('').map(x => x + x).join(''); const m = /^#([0-9a-f]{6})$/i.exec(c); return m ? 'FF' + m[1].toUpperCase() : null; };
    const tint = (c, k) => { const a = argb(c); if (!a) return null; const n = [1, 3, 5].map(i => parseInt(a.slice(2).substr(i - 1, 2), 16)); return 'FF' + n.map(v => Math.round(v + (255 - v) * k).toString(16).padStart(2, '0')).join('').toUpperCase(); };
    // « 20:59:50 », « 3:42 », « 1:02:03 », nombre de secondes → fraction de jour Excel
    function toDay(v, kind) {
        if (v == null || v === '') return null; if (typeof v === 'number') return kind === 'sec' ? v / 86400 : v;
        const s = String(v).trim().replace(/^[+−-]/, m => m === '+' ? '' : '-'); const neg = s.startsWith('-'); const p = s.replace(/^-/, '').split(':').map(Number);
        if (p.some(isNaN) || !p.length || p.length > 3) return null;
        let sec = p.length === 3 ? p[0] * 3600 + p[1] * 60 + p[2] : p.length === 2 ? (kind === 'time' ? p[0] * 3600 + p[1] * 60 : p[0] * 60 + p[1]) : p[0];
        return (neg ? -sec : sec) / 86400;
    }
    const FMT = { int: '0', num: '#,##0.##', money: '#,##0.00 "€"', time: 'hh:mm:ss', dur: '[m]:ss', hdur: '[h]:mm:ss', date: 'dd/mm/yyyy', pct: '0 %' };
    function cellValue(v, t) {
        if (v == null) return null; if (typeof v === 'string' && v.trim() === '') return null;
        if (t === 'time' || t === 'dur' || t === 'hdur') { const d = toDay(v, t === 'time' ? 'time' : 'dur'); return d == null ? String(v) : d; }
        if (t === 'money' || t === 'num' || t === 'int' || t === 'pct') { if (typeof v === 'number') return v; const n = parseFloat(String(v).replace(/\s/g, '').replace(',', '.').replace(/[^\d.\-]/g, '')); return isNaN(n) ? String(v) : n; }
        if (t === 'date') { if (v instanceof Date) return v; const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(v)); return m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])) : String(v); }
        if (typeof v === 'string' && /^=/.test(v)) return { formula: v.slice(1) };
        return v;
    }
    async function build(o) {
        const X = await load(); const wb = new X.Workbook(); wb.creator = 'SUITE XIII'; wb.created = new Date();
        for (const sh of o.sheets) {
            const cols = sh.columns, n = cols.length;
            const ws = wb.addWorksheet((sh.name || 'Feuille').replace(/[\\/?*[\]:]/g, ' ').slice(0, 31), {
                views: [{ state: 'frozen', ySplit: 5, showGridLines: false }],
                pageSetup: { orientation: sh.portrait ? 'portrait' : 'landscape', paperSize: 9, fitToPage: true, fitToWidth: 1, fitToHeight: 0, margins: { left: .4, right: .4, top: .5, bottom: .6, header: .25, footer: .3 }, printTitlesRow: '5:5' },
                headerFooter: { oddFooter: '&L&8' + (o.title || 'SUITE XIII').replace(/&/g, '&&') + (o.project ? ' — ' + String(o.project).replace(/&/g, '&&') : '') + '&R&8Page &P / &N' }
            });
            ws.columns = cols.map(c => ({ width: c.width || Math.min(45, Math.max(8, String(c.header).length + 3)) }));
            const font = { name: 'Aptos', size: 10, color: { argb: ENCRE } };
            // bandeau de titre
            ws.mergeCells(1, 1, 1, n); const t = ws.getCell(1, 1); t.value = (o.title || '') + (o.project ? '  ·  ' + o.project : ''); t.font = { ...font, size: 16, bold: true }; ws.getRow(1).height = 26; t.alignment = { vertical: 'middle' };
            ws.mergeCells(2, 1, 2, n); const st = ws.getCell(2, 1); st.value = [sh.subtitle || o.subtitle, 'Édité le ' + new Date().toLocaleDateString('fr-FR')].filter(Boolean).join('  ·  '); st.font = { ...font, color: { argb: GRIS } };
            ws.getRow(3).height = 4; for (let c = 1; c <= n; c++) ws.getCell(3, c).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: AMBRE } };
            ws.getRow(4).height = 6;
            // en-tête
            const h = ws.getRow(5); cols.forEach((c, i) => { const x = h.getCell(i + 1); x.value = c.header; x.font = { ...font, bold: true }; x.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: ENTETE } }; x.border = { bottom: { style: 'medium', color: { argb: 'FF9E9E9E' } } }; x.alignment = { vertical: 'middle', horizontal: /money|num|int|dur|hdur|time|pct/.test(c.type) ? 'right' : 'left', wrapText: true }; }); h.height = 22;
            let r = 6, alt = false;
            for (const row of sh.rows) {
                const R = ws.getRow(r);
                if (row && row.section != null) { // ligne de partie
                    ws.mergeCells(r, 1, r, Math.max(1, n - 1)); const c0 = R.getCell(1); c0.value = String(row.section); c0.font = { ...font, bold: true, size: 11 };
                    const bg = tint(row.color || '#f0b378', .82) || 'FFFFF3E6'; for (let c = 1; c <= n; c++) { R.getCell(c).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bg } }; R.getCell(c).border = { top: { style: 'thin', color: { argb: TRAIT } }, bottom: { style: 'thin', color: { argb: TRAIT } } }; }
                    c0.border = { ...c0.border, left: { style: 'thick', color: { argb: argb(row.color) || AMBRE } } };
                    if (row.info) { const ci = R.getCell(n); ci.value = row.info; ci.font = { ...font, color: { argb: GRIS }, size: 9 }; ci.alignment = { horizontal: 'right' }; }
                    R.height = 20; r++; alt = false; continue;
                }
                const vals = Array.isArray(row) ? row : (row && row.cells) || [];
                cols.forEach((c, i) => { const x = R.getCell(i + 1); const v = cellValue(vals[i], c.type); x.value = v; x.font = font;
                    if (FMT[c.type] && typeof v === 'number') x.numFmt = FMT[c.type]; if (c.type === 'date' && v instanceof Date) x.numFmt = FMT.date;
                    x.alignment = { vertical: 'top', wrapText: c.wrap !== false && (c.wrap || (c.width || 0) >= 24), horizontal: c.align || (/money|num|int|dur|hdur|time|pct/.test(c.type) ? 'right' : 'left') };
                    x.border = { bottom: { style: 'hair', color: { argb: TRAIT } } };
                    if (alt) x.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: ALT } }; });
                if (row && row.color && argb(row.color)) R.getCell(1).border = { left: { style: 'thick', color: { argb: argb(row.color) } }, bottom: { style: 'hair', color: { argb: TRAIT } } };
                if (row && row.bold) cols.forEach((c, i) => R.getCell(i + 1).font = { ...font, bold: true });
                r++; alt = !alt;
            }
            if (sh.totals) { r++; const R = ws.getRow(r); sh.totals.forEach((v, i) => { if (v == null || v === '') return; const c = cols[i] || {}; const x = R.getCell(i + 1); const vv = cellValue(v, c.type); x.value = vv; x.font = { ...font, bold: true }; if (FMT[c.type] && typeof vv === 'number') x.numFmt = FMT[c.type]; x.alignment = { horizontal: /money|num|int|dur|hdur|time|pct/.test(c.type) ? 'right' : 'left' }; x.border = { top: { style: 'medium', color: { argb: ENCRE } } }; }); }
            if (sh.notes) { r += 2; ws.mergeCells(r, 1, r, n); const x = ws.getCell(r, 1); x.value = sh.notes; x.font = { ...font, color: { argb: GRIS }, size: 9 }; x.alignment = { wrapText: true, vertical: 'top' }; ws.getRow(r).height = Math.min(120, 14 * Math.ceil(String(sh.notes).length / 140)); }
            ws.autoFilter = { from: { row: 5, column: 1 }, to: { row: 5, column: n } };
        }
        return new Blob([await wb.xlsx.writeBuffer()], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    }
    async function save(name, o) {
        const toastF = m => { try { (window.XM && XM.toast ? XM.toast : (typeof toast === 'function' ? toast : console.log))(m); } catch (e) { } };
        try { const blob = await build(o); const fn = /\.xlsx$/i.test(name) ? name : name + '.xlsx';
            if (typeof saveFile === 'function') return saveFile(fn, blob);
            const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = fn; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
        } catch (e) { toastF(/injoignable/.test(e.message) ? '📡 Excel indisponible hors connexion la première fois : ⚙️ › Tout préparer pour le tournage, ou exportez en CSV.' : '⚠️ Export Excel impossible : ' + e.message); throw e; }
    }
    window.XXLSX = { save, build, load, toDay };
})();
