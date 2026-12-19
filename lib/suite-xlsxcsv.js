// SUITE XIII — module commun. Source : xiii-src/suite-xlsxcsv.js
// =====================================================================
//  SUITE XIII — XCSV2X : les exports « tableur » sortent en vrai Excel mis en page (saison 7, phase D)
//  Une vingtaine d'outils proposaient « Excel » mais téléchargeaient un CSV : séparateurs, accents ou dates
//  mal lus selon le logiciel, aucune mise en forme. Ce module intercepte le téléchargement d'un .csv,
//  le relit et produit à la place un classeur .xlsx avec la charte XXLSX (titre, en-tête figée, filtres,
//  dates et heures reconnues, une feuille par tableau quand le CSV en contient plusieurs).
//  Le CSV brut reste à portée : un bandeau propose « Télécharger le CSV » pendant 10 secondes.
//  Exclus : les outils qui ont déjà leur propre Excel (CONDUCO, DEVISO) et les CSV destinés à un autre
//  logiciel (DPAE, paie, import). Hors connexion la première fois : le CSV part tel quel.
// =====================================================================
(function () {
    if (window.XCSV2X) return; window.XCSV2X = 1;
    const PAGE = (/([a-z-]+)\.html$/i.exec(location.pathname) || [])[1] || '';
    if (/^(conduco|deviso)$/.test(PAGE)) return;
    const RAW = /dpae|paie|import|edl|\.srt|resolve|premiere|avid/i;
    const blobs = new Map(); const oCreate = URL.createObjectURL.bind(URL), oRevoke = URL.revokeObjectURL.bind(URL);
    URL.createObjectURL = function (o) { const u = oCreate(o); try { if (o instanceof Blob && o.size < 20e6) blobs.set(u, o); } catch (e) { } return u; };
    URL.revokeObjectURL = function (u) { setTimeout(() => blobs.delete(u), 15000); return oRevoke(u); };
    const oClick = HTMLAnchorElement.prototype.click;
    // ---- lecture du CSV (guillemets, ; , ou tabulation)
    function parse(txt) {
        txt = txt.replace(/^\uFEFF/, ''); const first = txt.split(/\r?\n/, 1)[0] || '';
        const sep = [';', '\t', ','].sort((a, b) => first.split(b).length - first.split(a).length)[0];
        const rows = []; let row = [], cell = '', q = false;
        for (let i = 0; i < txt.length; i++) { const c = txt[i];
            if (q) { if (c === '"') { if (txt[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; continue; }
            if (c === '"') q = true; else if (c === sep) { row.push(cell); cell = ''; } else if (c === '\n' || c === '\r') { if (c === '\r' && txt[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; } else cell += c; }
        if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
        return rows.map(r => { while (r.length && r[r.length - 1] === '') r.pop(); return r; });
    }
    // ---- découpe en tableaux : ligne vide = séparation ; une ligne d'une seule case suivie d'un en-tête = titre de feuille
    function blocks(rows) {
        const out = []; let cur = [];
        rows.forEach(r => { if (!r.length) { if (cur.length) out.push(cur); cur = []; } else cur.push(r); }); if (cur.length) out.push(cur);
        const res = [];
        out.forEach((b, i) => { let name = ''; if (b.length > 1 && b[0].length === 1 && b[1].length > 1) name = b.shift()[0];
            // bloc sans titre qui commence par des chiffres (totaux, sous-totaux) : il reste sous le tableau précédent
            if (!name && res.length && b[0].some(isNum)) { const prev = res[res.length - 1]; prev.body.push([], ...b); return; }
            if (!name && i > 0 && b[0][0] && b[0][0].length > 2) name = b[0][0];
            res.push({ name: (name || 'Tableau ' + (res.length + 1)).replace(/[\\/?*[\]:]/g, ' ').slice(0, 31), head: b[0], body: b.slice(1) }); });
        if (res.length === 1 && /^Tableau/.test(res[0].name)) res[0].name = 'Tableau';
        return res;
    }
    const isNum = v => /^-?\d+(?:[.,]\d+)?$/.test(v) && !/^-?0\d/.test(v);
    function colType(h, vals) {
        vals = vals.filter(v => v !== '' && v != null); if (!vals.length) return 'text';
        if (vals.every(v => /^\d{4}-\d{2}-\d{2}$/.test(v))) return 'date';
        if (vals.every(v => /^\d{1,2}:\d{2}(:\d{2})?$/.test(v))) return /dur|temps|longueur/i.test(h) ? (vals.some(v => v.split(':').length === 3) ? 'hdur' : 'dur') : 'time';
        if (vals.every(isNum)) return /€|prix|montant|cachet|co[uû]t|total €|valeur/i.test(h) ? 'money' : (vals.every(v => /^-?\d+$/.test(v)) ? 'int' : 'num');
        return 'text';
    }
    function toBook(txt, fname) {
        const app = ((document.title.split(/[-–—·|]/)[0] || '').trim() || (typeof XIII_APP !== 'undefined' && XIII_APP) || 'SUITE XIII').toUpperCase().replace(/\s+XIII$/, '') + ' XIII';
        let project = ''; try { project = (typeof P !== 'undefined' && P && (P.name || P.title)) || (document.getElementById('project-name') || {}).value || ''; } catch (e) { }
        const sheets = blocks(parse(txt)).filter(b => b.head && b.head.length).map(b => {
            const n = Math.max(b.head.length, ...b.body.map(r => r.length));
            const columns = Array.from({ length: n }, (x, i) => { const h = b.head[i] || ''; const vals = b.body.map(r => r[i]); const w = Math.min(45, Math.max(8, h.length + 2, ...vals.map(v => String(v || '').length + 1)));
                return { header: h, width: w, type: colType(h, vals) }; });
            return { name: b.name, columns, rows: b.body.map(r => columns.map((c, i) => r[i] == null ? '' : r[i])) };
        });
        if (!sheets.length) throw new Error('vide');
        // sous-titre : le nom du fichier sans le projet, sans le nom de l'outil ni la date (« patch lumière », « inventaire »)
        const norm = x => String(x || '').replace(/[_\s]+/g, ' ').trim().toLowerCase();
        let sub = norm(fname.replace(/\.csv$/i, '')); const pj = norm(project), ap = norm(app).replace(/ xiii$/, '');
        if (pj && sub.startsWith(pj)) sub = sub.slice(pj.length).trim();
        sub = sub.replace(new RegExp('^' + ap.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '( xiii)?\\b'), '').replace(/\d{4}-\d{2}-\d{2}$/, '').trim();
        if (pj && sub === pj) sub = '';
        sub = sub ? sub[0].toUpperCase() + sub.slice(1) : '';
        if (sheets.length > 1 && /^Tableau 1$/.test(sheets[0].name) && sub) sheets[0].name = sub.slice(0, 31);
        return { title: app, project, subtitle: sub, sheets };
    }
    function bar(fname, blob) {
        const id = 'xcsv-bar'; let b = document.getElementById(id); if (b) b.remove();
        b = document.createElement('div'); b.id = id; b.setAttribute('role', 'status');
        b.style.cssText = 'position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:2147482000;display:flex;gap:12px;align-items:center;padding:10px 12px 10px 16px;border-radius:10px;background:var(--bg-panel,#262626);color:var(--text-main,#ececec);border:1px solid rgba(255,255,255,.1);box-shadow:0 10px 30px rgba(0,0,0,.4);font:14px/1.4 "Segoe UI Variable","Segoe UI",system-ui,sans-serif;max-width:calc(100vw - 32px)';
        b.innerHTML = '<span>Classeur Excel créé.</span><button type="button" style="min-height:34px;padding:0 12px;border-radius:8px;border:1px solid #f0b378;background:transparent;color:#f0b378;font:600 13px inherit;font-family:inherit;cursor:pointer">Télécharger le CSV</button><button type="button" aria-label="Fermer" title="Fermer" style="min-width:34px;min-height:34px;border:0;background:transparent;color:inherit;font-size:18px;cursor:pointer">×</button>';
        const [csv, x] = b.querySelectorAll('button');
        csv.onclick = () => { raw(fname, blob); b.remove(); }; x.onclick = () => b.remove();
        document.body.appendChild(b); setTimeout(() => b.remove(), 10000);
    }
    function raw(fname, blob) { const a = document.createElement('a'); a.href = oCreate(blob); a.download = fname; document.body.appendChild(a); oClick.call(a); setTimeout(() => { oRevoke(a.href); a.remove(); }, 4000); }
    HTMLAnchorElement.prototype.click = function () {
        const fname = this.download || '', blob = blobs.get(this.href);
        if (!/\.csv$/i.test(fname) || RAW.test(fname) || !blob || !window.XXLSX || window.__xcsvRaw) return oClick.call(this);
        (async () => {
            try { const book = toBook(await blob.text(), fname); await XXLSX.save(fname.replace(/\.csv$/i, '.xlsx'), book); bar(fname, blob); }
            catch (e) { console.warn('XCSV2X', e); raw(fname, blob); }
        })();
    };
    window.XCSV2X = { parse, blocks, toBook };
})();
