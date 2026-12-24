// =====================================================================
//  ANNUAIRE COMMUN SUITE XIII — les contacts saisis une fois, disponibles dans tous les outils
//  Stocké dans le navigateur (clé partagée « xiii.annuaire », même site = même annuaire).
//  Contact : { id, name, role, dept, cat, phone, email, address, company, notes, updated }
// =====================================================================
const XBook = (() => {
    const KEY = 'xiii.annuaire';
    const DEPTS = [
        ['prod', 'Production', '#EF5350'], ['real', 'Réalisation', '#AB47BC'], ['image', 'Image', '#42A5F5'], ['elec', 'Électro', '#FFCA28'], ['machino', 'Machinerie', '#8D6E63'],
        ['son', 'Son', '#26A69A'], ['deco', 'Décoration', '#66BB6A'], ['cost', 'Costumes', '#EC407A'], ['hmc', 'Maquillage / Coiffure', '#F48FB1'], ['regie', 'Régie', '#FFA726'],
        ['cast', 'Comédiens / Talents', '#7E57C2'], ['fig', 'Figuration', '#9E9E9E'], ['secu', 'Sécurité / Secours', '#E53935'], ['transport', 'Transport', '#78909C'],
        ['cantine', 'Cantine / Catering', '#C0CA33'], ['post', 'DIT / Post-prod', '#26C6DA'], ['autre', 'Autre', '#BDBDBD']
    ];
    const dept = k => DEPTS.find(d => d[0] === k) || DEPTS[DEPTS.length - 1];
    const fold = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
    const key = s => fold(s).replace(/[^a-z0-9]+/g, ' ').trim();
    const uid = () => 'c' + Math.random().toString(36).slice(2, 10);
    // Département (CALL SHEETO) ↔ catégorie (DOSSIER)
    function deptFromRole(role) {
        const r = fold(role);
        const rules = [['real', /(realisat|scripte|assistant real|1er assistant|2nd assistant)/], ['image', /(cadr|chef op|operat.*prise de vue|image|camera|steadi|focus|pointeur|drone)/], ['son', /(son|perch|mix|audio|micro)/],
            ['elec', /(electr|eclairag|lumiere|chef elec|gaffer)/], ['machino', /(machin|grip|grutier)/], ['deco', /(deco|accessoir|decor)/], ['cost', /(costum|habill)/], ['hmc', /(maquill|coiff)/],
            ['regie', /(regisseu|regie)/], ['post', /(dit|data|monteu|montage|etalon|post)/], ['prod', /(product|charge de prod|administrat|direct.*prod)/], ['secu', /(secur|secour|pompier|infirm)/],
            ['transport', /(chauffeur|transport|conducteur)/], ['cantine', /(cantin|catering|traiteur)/], ['cast', /(comedien|acteur|actrice|musicien|chanteu|animat|presentat|invite|artiste|talent)/], ['fig', /figur/]];
        for (const [k, re] of rules) if (re.test(r)) return k;
        return '';
    }
    function catFromDept(d, role) {
        if (d === 'prod') return 'production';
        if (d === 'cast') return /(animat|presentat)/.test(fold(role)) ? 'animateur' : /invite/.test(fold(role)) ? 'invite' : 'artiste';
        if (d === 'fig') return 'artiste';
        if (d === 'autre' || !d) return /(auteur|scenaris|compositeur|graphiste)/.test(fold(role)) ? 'auteur' : 'autre';
        return 'technicien';
    }
    function deptFromCat(cat, role) {
        const byRole = deptFromRole(role);
        if (cat === 'production') return 'prod';
        if (cat === 'artiste' || cat === 'animateur' || cat === 'invite') return 'cast';
        if (cat === 'technicien') return byRole && byRole !== 'cast' ? byRole : 'autre';
        return byRole || 'autre';
    }
    function complete(c) {
        c.id = c.id || uid();
        ['name', 'role', 'phone', 'email', 'address', 'company', 'notes'].forEach(k => { c[k] = c[k] == null ? '' : String(c[k]).trim(); });
        if (!c.dept) c.dept = c.cat ? deptFromCat(c.cat, c.role) : (deptFromRole(c.role) || 'autre');
        if (!c.cat) c.cat = catFromDept(c.dept, c.role);
        return c;
    }
    function load() { try { const a = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(a) ? a.filter(Boolean) : []; } catch (e) { return []; } }
    function save(list) { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) { throw new Error('Stockage du navigateur plein ou bloqué'); } fire(); }
    function match(list, c) {
        const em = fold(c.email), nm = key(c.name);
        return (em && list.find(x => fold(x.email) === em)) || (nm && list.find(x => key(x.name) === nm)) || null;
    }
    // Ajoute ou complète : les champs vides sont remplis ; avec overwrite, les valeurs fournies remplacent
    function upsertIn(list, c, overwrite) {
        c = Object.assign({}, c); if (!String(c.name || '').trim()) return null;
        const ex = match(list, c);
        if (ex) {
            let changed = false;
            ['name', 'role', 'dept', 'cat', 'phone', 'email', 'address', 'company', 'notes'].forEach(k => { const v = c[k] == null ? '' : String(c[k]).trim(); if (v && (overwrite ? ex[k] !== v : !ex[k])) { ex[k] = v; changed = true; } });
            if (changed) ex.updated = Date.now();
            return { c: ex, added: false, changed };
        }
        const n = complete(Object.assign(c, { id: uid(), updated: Date.now() })); list.push(n);
        return { c: n, added: true, changed: true };
    }
    function mergeMany(arr, overwrite) {
        const list = load(); let added = 0, updated = 0;
        arr.forEach(c => { const r = upsertIn(list, c, overwrite); if (r) { if (r.added) added++; else if (r.changed) updated++; } });
        if (added || updated) save(list);
        return { added, updated };
    }
    function remove(id) { save(load().filter(c => c.id !== id)); }
    // --- Écouteurs (changements depuis un autre onglet ou ce même onglet) ---
    const subs = [];
    const fire = () => subs.forEach(f => { try { f(); } catch (e) { } });
    window.addEventListener('storage', e => { if (e.key === KEY) fire(); });
    const onChange = f => subs.push(f);
    // --- Formats ---
    const csvQ = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
    const toCsv = list => '﻿' + [['Nom', 'Fonction', 'Département', 'Catégorie', 'Téléphone', 'E-mail', 'Adresse postale', 'Société', 'Notes']].concat(list.map(c => [c.name, c.role, dept(c.dept)[1], c.cat, c.phone, c.email, c.address, c.company, c.notes])).map(r => r.map(csvQ).join(';')).join('\r\n');
    const toVcf = list => list.map(c => ['BEGIN:VCARD', 'VERSION:3.0', 'FN:' + (c.name || ''), 'N:' + (c.name || '').split(' ').reverse().join(';'), c.role ? 'TITLE:' + c.role : '', 'ORG:' + (c.company || '') + ';' + dept(c.dept)[1],
        c.phone ? 'TEL;TYPE=CELL:' + c.phone : '', c.email ? 'EMAIL:' + c.email : '', c.address ? 'ADR;TYPE=HOME:;;' + c.address.replace(/[;\n]/g, ' ') + ';;;;' : '', c.notes ? 'NOTE:' + c.notes.replace(/\n/g, ' ') : '', 'END:VCARD'].filter(Boolean).join('\r\n')).join('\r\n');
    function parseCsv(text) {
        text = String(text).replace(/^﻿/, '');
        const lines = (() => { const o = []; let cur = '', q = false; for (const ln of text.split(/\r?\n/)) { cur = cur ? cur + ' ' + ln : ln; q = ((cur.match(/"/g) || []).length % 2) === 1; if (!q) { o.push(cur); cur = ''; } } if (cur) o.push(cur); return o.filter(x => x.trim()); })(); if (!lines.length) return []; // champs entre guillemets sur plusieurs lignes (adresses Google / Outlook)
        const sep = (lines[0].match(/;/g) || []).length >= (lines[0].match(/,/g) || []).length ? ';' : (lines[0].includes('\t') ? '\t' : ',');
        const split = l => { const out = []; let cur = '', q = false; for (let i = 0; i < l.length; i++) { const ch = l[i]; if (ch === '"') { if (q && l[i + 1] === '"') { cur += '"'; i++; } else q = !q; } else if (ch === sep && !q) { out.push(cur); cur = ''; } else cur += ch; } out.push(cur); return out.map(s => s.trim()); };
        let rows = lines.map(split); const hdr = rows[0].map(fold);
        const find = re => { const L = hdr.map((h, i) => [h, i]).filter(x => re.test(x[0]) && !/(label|type|prefix|suffix|phonetic|yomi)/.test(x[0])); const v = L.find(x => /(value|valeur|^e-mail address$|^email address$|mobile)/.test(x[0])); return v ? v[1] : L.length ? L[0][1] : -1; }; // Google Contacts : « Phone 1 - Value », Outlook : « Mobile Phone »
        let idx = { name: 0, role: 1, dept: -1, cat: -1, phone: 2, email: 3, address: -1, company: -1, first: -1, last: -1 };
        if (hdr.some(h => /(^nom|name|prenom)/.test(h))) {
            idx = { name: find(/^(nom complet|nom|name|contact|prenom nom)$/), first: find(/^prenom$|first/), last: find(/^nom de famille$|^nom$|last/), role: find(/(fonction|poste|role|metier|titre|job title|organization title|organization 1 - title|^title$)/), dept: find(/(depart|service|equipe)/), cat: find(/(categorie|category)/),
                phone: find(/(tel|phone|mobile|portable)/), email: find(/mail|courriel/), address: find(/^(?!.*(mail|courriel)).*(adresse|address)/), company: find(/(societe|entreprise|^company$|organization name|organization 1 - name|^org)/) };
            rows = rows.slice(1);
        }
        return rows.map(r => {
            const g = k => idx[k] >= 0 ? (r[idx[k]] || '') : '';
            let name = g('name'); if (idx.first >= 0 && idx.last >= 0 && idx.first !== idx.last) name = (g('first') + ' ' + g('last')).trim();
            const dtxt = fold(g('dept')); const dk = (DEPTS.find(d => dtxt && (d[0] === dtxt || fold(d[1]).startsWith(dtxt.slice(0, 4)))) || [''])[0];
            return { name, role: g('role'), dept: dk, cat: fold(g('cat')), phone: g('phone'), email: g('email'), address: g('address'), company: g('company') };
        }).filter(c => c.name);
    }
    function parseVcf(text) {
        const out = []; let c = null;
        String(text).replace(/\r\n[ \t]/g, '').split(/\r?\n/).forEach(l => {
            if (/^BEGIN:VCARD/i.test(l)) c = {}; else if (/^END:VCARD/i.test(l)) { if (c && c.name) out.push(c); c = null; }
            else if (c) { const i = l.indexOf(':'); if (i < 0) return; const k = l.slice(0, i).split(';')[0].toUpperCase().replace(/^ITEM\d+\./, ''), v = l.slice(i + 1).trim().replace(/\\,/g, ',').replace(/\\n/gi, ' ');
                if (k === 'FN') c.name = v; else if (k === 'N' && !c.name) c.name = v.split(';').slice(0, 2).reverse().join(' ').trim(); else if (k === 'TEL' && !c.phone) c.phone = v; else if (k === 'EMAIL' && !c.email) c.email = v; else if (k === 'TITLE') c.role = v;
                else if (k === 'ADR' && !c.address) c.address = v.split(';').filter(Boolean).join(' '); else if (k === 'ORG') c.company = v.split(';')[0]; else if (k === 'NOTE') c.notes = v; }
        });
        return out;
    }
    const payload = (list, app, from) => ({ format: 'xiii-link', version: 1, kind: 'contacts', id: XIII.id(), from: from || '', app: app || 'Suite XIII', ts: Date.now(), created: new Date().toISOString(), contacts: list.map(c => Object.assign({}, c)) });
    async function importFile(f) {
        const t = await f.text();
        if (/\.json$/i.test(f.name)) { const o = JSON.parse(t); if (o && o.format === 'xiii-link' && o.kind === 'contacts') return o.contacts || []; throw new Error('Fichier Suite XIII sans contacts'); }
        if (/\.vcf$/i.test(f.name) || /BEGIN:VCARD/i.test(t)) return parseVcf(t);
        return parseCsv(t);
    }
    // --- Autocomplétion des champs « nom » ---
    function datalist() {
        let dl = document.getElementById('xiii-book-names');
        if (!dl) { dl = document.createElement('datalist'); dl.id = 'xiii-book-names'; document.body.appendChild(dl); }
        dl.innerHTML = load().filter(c => c.name).sort((a, b) => a.name.localeCompare(b.name, 'fr')).map(c => '<option value="' + XIII.esc(c.name) + '">' + XIII.esc([c.role, c.company].filter(Boolean).join(' · ')) + '</option>').join('');
        return dl;
    }
    // selector : champs concernés ; onPick(input, contact) appelé quand la saisie correspond à un contact
    function autocomplete(selector, onPick) {
        document.addEventListener('focusin', e => { const t = e.target; if (t && t.matches && t.matches(selector)) { datalist(); t.setAttribute('list', 'xiii-book-names'); t.setAttribute('autocomplete', 'off'); } });
        if (onPick) document.addEventListener('change', e => { const t = e.target; if (!t || !t.matches || !t.matches(selector)) return; const c = match(load(), { name: t.value }); if (c) onPick(t, c); }, true);
    }
    // --- Fenêtre « Annuaire Suite XIII » ---
    // cfg = { app, from, actions: [{ label, title, run(contacts) }] }
    let cfgCur = null, liveDraw = null;
    onChange(() => { if (liveDraw && document.getElementById('xiii-book') && !document.getElementById('xe-ok')) liveDraw(); });
    function open(cfg) {
        cfgCur = cfg || cfgCur || {};
        const E = XIII.esc;
        const old = document.getElementById('xiii-book'); if (old) old.remove();
        const o = document.createElement('div'); o.id = 'xiii-book';
        o.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.65);z-index:10040;display:flex;align-items:center;justify-content:center;';
        const acts = (cfgCur.actions || []);
        o.innerHTML = '<div style="background:var(--bg-menu,#2d2d2d);color:var(--text-main,#fff);width:860px;max-width:95vw;height:82vh;display:flex;flex-direction:column;border-radius:8px;border:1px solid var(--border-color,#444);box-shadow:0 4px 15px rgba(0,0,0,.5);font-size:13px;">' +
            '<div style="padding:14px 18px 10px;border-bottom:1px solid var(--border-color,#444);"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px;"><b style="font-size:15px;">📇 Annuaire Suite XIII <span id="xb-n" style="font-weight:normal;color:var(--text-dim,#888);font-size:12px;"></span></b><span id="xb-x" style="cursor:pointer;font-weight:bold;color:var(--text-muted,#aaa);padding:0 4px;">✕</span></div>' +
            '<div style="font-size:11.5px;color:var(--text-dim,#888);margin-top:4px;">Les mêmes contacts dans tous les outils XIII : saisis une fois, proposés partout (équipe, convocations, intervenants, responsable…).</div>' +
            '<div style="display:flex;gap:6px;margin-top:10px;flex-wrap:wrap;"><input type="search" id="xb-q" placeholder="Rechercher (nom, poste, téléphone…)" style="flex:1;min-width:180px;"><select id="xb-d"><option value="">Tous les départements</option>' + DEPTS.map(d => '<option value="' + d[0] + '">' + E(d[1]) + '</option>').join('') + '</select>' +
            '<button id="xb-add">＋ Contact</button><button id="xb-imp" title="Contacts Google ou Outlook (export CSV ou vCard), CSV / Excel, vCard (.vcf) ou fichier Suite XIII (.xiii.json)">📥 Importer</button><button id="xb-cexp">⬇️ Exporter</button></div></div>' +
            '<div id="xb-list" style="flex:1;overflow-y:auto;padding:8px 18px;"></div>' +
            '<div style="padding:10px 18px;border-top:1px solid var(--border-color,#444);display:flex;gap:8px;align-items:center;flex-wrap:wrap;"><label style="display:flex;gap:6px;align-items:center;font-size:12px;cursor:pointer;"><input type="checkbox" id="xb-all"> Tout sélectionner</label><span id="xb-sel" style="font-size:12px;color:var(--text-dim,#888);margin-right:auto;"></span>' +
            acts.map((a, i) => '<button data-act="' + i + '" title="' + E(a.title || '') + '" style="border-color:rgba(var(--accent,240,179,120),.85);background:rgba(var(--accent,240,179,120),.28);">' + E(a.label) + '</button>').join('') + '</div>' +
            '<input type="file" id="xb-cfile" accept=".csv,.txt,.vcf,.json" style="display:none"></div>';
        document.body.appendChild(o);
        const sel = new Set(cfgCur.select || []); cfgCur.select = null;
        const close = () => { o.remove(); liveDraw = null; };
        o.addEventListener('mousedown', e => { if (e.target === o) close(); });
        document.getElementById('xb-x').onclick = close;
        const draw = () => {
            const list = load(), q = fold(document.getElementById('xb-q').value), dk = document.getElementById('xb-d').value;
            const vis = list.filter(c => (!dk || c.dept === dk) && (!q || fold([c.name, c.role, c.phone, c.email, c.company, dept(c.dept)[1]].join(' ')).includes(q)))
                .sort((a, b) => DEPTS.findIndex(x => x[0] === a.dept) - DEPTS.findIndex(x => x[0] === b.dept) || (a.name || '').localeCompare(b.name || '', 'fr'));
            document.getElementById('xb-n').textContent = '(' + list.length + ' contact' + (list.length > 1 ? 's' : '') + ')';
            [...sel].forEach(id => { if (!list.some(c => c.id === id)) sel.delete(id); });
            document.getElementById('xb-sel').textContent = acts.length ? (sel.size ? sel.size + XN(sel.size, ' sélectionné(s)') : 'Cochez des contacts puis choisissez une action') : '';
            document.getElementById('xb-all').checked = vis.length > 0 && vis.every(c => sel.has(c.id));
            const box = document.getElementById('xb-list');
            if (!vis.length) { box.innerHTML = '<div style="text-align:center;color:var(--text-dim,#888);padding:40px 10px;line-height:1.6;">' + (list.length ? 'Aucun résultat.' : 'L\'annuaire est vide.<br>Ajoutez un contact, importez un CSV / vCard, ou envoyez une équipe depuis CALL SHEETO ou DOSSIER XIII.') + '</div>'; return; }
            box.innerHTML = vis.map(c => '<div data-id="' + c.id + '" style="display:flex;gap:10px;align-items:center;padding:7px 8px;border-bottom:1px solid var(--border-soft,#333);">' +
                (acts.length ? '<input type="checkbox" class="xb-ck"' + (sel.has(c.id) ? ' checked' : '') + '>' : '') +
                '<span style="width:9px;height:9px;border-radius:50%;background:' + dept(c.dept)[2] + ';flex-shrink:0;" title="' + E(dept(c.dept)[1]) + '"></span>' +
                '<div style="flex:1;min-width:0;"><b>' + E(c.name) + '</b> <span style="color:var(--text-dim,#888);font-size:12px;">' + E([c.role || dept(c.dept)[1], c.company].filter(Boolean).join(' · ')) + '</span>' +
                '<div style="font-size:11.5px;color:var(--text-muted,#aaa);">' + E([c.phone, c.email, c.address].filter(Boolean).join('   ·   ') || '—') + '</div></div>' +
                '<span class="xb-ed" title="Modifier" style="cursor:pointer;opacity:.7;padding:2px 5px;">✎</span><span class="xb-del" title="Supprimer" style="cursor:pointer;opacity:.7;padding:2px 5px;">🗑</span></div>').join('');
            box.querySelectorAll('[data-id]').forEach(row => {
                const id = row.dataset.id;
                const ck = row.querySelector('.xb-ck'); if (ck) ck.onchange = () => { if (ck.checked) sel.add(id); else sel.delete(id); draw(); };
                row.querySelector('.xb-ed').onclick = () => edit(id);
                row.querySelector('.xb-del').onclick = () => { const c = load().find(x => x.id === id); if (c && confirm('Supprimer ' + c.name + ' de l\'annuaire commun ?')) remove(id); };
            });
        };
        const edit = id => {
            const c = load().find(x => x.id === id) || { name: '', role: '', dept: document.getElementById('xb-d').value || 'prod', phone: '', email: '', address: '', company: '', notes: '' };
            const f = (k, l, t, w) => '<label style="display:flex;flex-direction:column;gap:3px;' + (w ? 'grid-column:1/-1;' : '') + '"><span style="font-size:11px;color:var(--text-muted,#aaa);">' + l + '</span><input type="' + (t || 'text') + '" id="xe-' + k + '" value="' + E(c[k] || '') + '" style="width:100%;box-sizing:border-box;"></label>';
            const box = document.getElementById('xb-list');
            box.innerHTML = '<div style="max-width:620px;margin:10px auto;"><b style="font-size:14px;">' + (id ? 'Modifier le contact' : 'Nouveau contact') + '</b><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px 12px;margin-top:12px;">' +
                f('name', 'Prénom Nom') + '<label style="display:flex;flex-direction:column;gap:3px;"><span style="font-size:11px;color:var(--text-muted,#aaa);">Département</span><select id="xe-dept">' + DEPTS.map(d => '<option value="' + d[0] + '"' + (d[0] === c.dept ? ' selected' : '') + '>' + E(d[1]) + '</option>').join('') + '</select></label>' +
                f('role', 'Fonction / poste') + f('company', 'Société') + f('phone', 'Téléphone', 'tel') + f('email', 'E-mail', 'email') + f('address', 'Adresse postale', 'text', 1) + f('notes', 'Notes', 'text', 1) +
                '</div><div style="display:flex;gap:8px;justify-content:flex-end;margin-top:14px;"><button id="xe-cancel">Annuler</button><button id="xe-ok" style="border-color:rgba(var(--accent,240,179,120),.85);background:rgba(var(--accent,240,179,120),.28);">💾 Enregistrer</button></div></div>';
            setTimeout(() => { const n = document.getElementById('xe-name'); if (n) n.focus(); }, 30);
            document.getElementById('xe-cancel').onclick = draw;
            document.getElementById('xe-ok').onclick = () => {
                const v = k => document.getElementById('xe-' + k).value.trim();
                const n = { name: v('name'), dept: v('dept'), role: v('role'), company: v('company'), phone: v('phone'), email: v('email'), address: v('address'), notes: v('notes') };
                if (!n.name) { alert('Le nom est obligatoire'); return; }
                const list = load(), ex = list.find(x => x.id === id);
                if (ex) { Object.assign(ex, n, { cat: catFromDept(n.dept, n.role), updated: Date.now() }); save(list); }
                else { const r = upsertIn(list, complete(n), true); save(list); if (r) sel.add(r.c.id); }
                draw();
            };
        };
        document.getElementById('xb-q').oninput = draw;
        document.getElementById('xb-d').onchange = draw;
        document.getElementById('xb-add').onclick = () => edit(null);
        document.getElementById('xb-all').onchange = e => { const q = fold(document.getElementById('xb-q').value), dk = document.getElementById('xb-d').value; load().filter(c => (!dk || c.dept === dk) && (!q || fold([c.name, c.role, c.phone, c.email, c.company].join(' ')).includes(q))).forEach(c => { if (e.target.checked) sel.add(c.id); else sel.delete(c.id); }); draw(); };
        document.getElementById('xb-imp').onclick = () => document.getElementById('xb-cfile').click(); // ZZ « Zéro plantage » : l'identifiant xb-file était déjà pris par la barre du haut (l'import ne s'ouvrait plus)
        document.getElementById('xb-cfile').onchange = async e => {
            const f = e.target.files[0]; e.target.value = ''; if (!f) return;
            try { const arr = await importFile(f); const r = mergeMany(arr.map(complete), false); const list = load(); arr.forEach(c => { const m = match(list, c); if (m) sel.add(m.id); }); draw(); alert('📥 ' + r.added + XN(r.added, ' contact(s) ajouté(s), ') + r.updated + XN(r.updated, ' complété(s). Les contacts importés sont sélectionnés.')); }
            catch (err) { alert('⚠️ Import impossible : ' + (err.message || err)); }
        };
        document.getElementById('xb-cexp').onclick = () => { // ZZ : xb-exp était aussi le bouton Exporter de l'outil
            const list = load(), pick = sel.size ? list.filter(c => sel.has(c.id)) : list;
            if (!pick.length) { alert('L\'annuaire est vide'); return; }
            const m = document.createElement('div');
            m.style.cssText = 'position:absolute;z-index:3;background:var(--bg-menu,#2d2d2d);border:1px solid var(--border-color,#444);border-radius:6px;padding:6px;display:flex;flex-direction:column;gap:4px;box-shadow:0 4px 12px rgba(0,0,0,.4);';
            const r = document.getElementById('xb-cexp').getBoundingClientRect(); m.style.position = 'fixed'; m.style.top = (r.bottom + 4) + 'px'; m.style.left = Math.max(8, r.right - 250) + 'px'; m.style.width = '250px';
            const base = 'Annuaire_XIII' + (sel.size ? '_selection' : '');
            [['📦 Fichier Suite XIII (.xiii.json)', () => XIII.dl(new Blob([JSON.stringify(payload(pick, cfgCur.app, cfgCur.from))], { type: 'application/json' }), base + '.xiii.json')],
             ['📊 Tableur CSV (Excel)', () => XIII.dl(new Blob([toCsv(pick)], { type: 'text/csv' }), base + '.csv')],
             ['📱 Contacts vCard (.vcf)', () => XIII.dl(new Blob([toVcf(pick)], { type: 'text/vcard' }), base + '.vcf')]].forEach(([l, fn]) => {
                const b = document.createElement('button'); b.textContent = l + (sel.size ? ' · ' + pick.length : ''); b.style.textAlign = 'left'; b.onclick = () => { fn(); m.remove(); }; m.appendChild(b);
            });
            document.body.appendChild(m);
            setTimeout(() => document.addEventListener('mousedown', function h(ev) { if (!m.contains(ev.target)) { m.remove(); document.removeEventListener('mousedown', h); } }), 0);
        };
        o.querySelectorAll('[data-act]').forEach(b => b.onclick = () => {
            const a = acts[+b.dataset.act], list = load().filter(c => sel.has(c.id));
            if (!list.length) { alert('Cochez d\'abord un ou plusieurs contacts'); return; }
            const keep = a.run(list); if (keep !== true) close();
        });
        liveDraw = draw;
        draw();
        return o;
    }
    // Rend le petit 👤 à côté du champ « nom » cliquable → annuaire
    function trigger(cfg) {
        const inp = document.getElementById('author-name'); if (!inp) return;
        let lab = inp.previousElementSibling;
        if (lab && lab.tagName === 'SPAN' && /👤/.test(lab.textContent)) {
            lab.style.cursor = 'pointer'; lab.title = '📇 Annuaire Suite XIII : les contacts communs à tous les outils';
            lab.addEventListener('click', () => open(cfg));
            lab.addEventListener('mouseenter', () => { lab.style.filter = 'drop-shadow(0 0 4px rgba(240,179,120,.9))'; });
            lab.addEventListener('mouseleave', () => { lab.style.filter = ''; });
        }
    }
    return { KEY, DEPTS, dept, load, save, match, upsertIn, mergeMany, remove, onChange, complete, catFromDept, deptFromCat, deptFromRole, toCsv, toVcf, parseCsv, parseVcf, payload, importFile, autocomplete, open, trigger, fold, key };
})();
