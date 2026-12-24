// =====================================================================
//  FICHE PROJET COMMUNE SUITE XIII — nom, dates, lieu, équipe clé… saisis une fois, repris par tous les outils
//  Stockée dans le navigateur (clé partagée « xiii.projets » = { active, list }, même site = mêmes fiches).
//  Chaque outil garde un lien vers sa fiche ({ id, applied }) : quand la fiche change, les champs repris
//  sont mis à jour automatiquement, sauf ceux qui ont été modifiés à la main dans l'outil.
// =====================================================================
const XProj = (() => {
    const KEY = 'xiii.projets';
    const E = s => XIII.esc(s);
    const fold = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
    const GENRES = [['', '—'], ['tv', 'Émission TV'], ['live', 'Captation live / concert'], ['fiction', 'Fiction'], ['doc', 'Documentaire'], ['corporate', 'Institutionnel / corporate'], ['event', 'Événementiel'], ['pub', 'Publicité / clip'], ['autre', 'Autre']];
    // [clé, libellé, type, exemple, classes]
    const FIELDS = [
        ['title', 'Nom du projet', 'text', 'Émission, film, captation, événement…', 'w3'],
        ['genre', 'Type', 'genre', '', ''],
        ['production', 'Société de production', 'text', '', 'w2'],
        ['client', 'Client / diffuseur', 'text', '', 'w2'],
        ['realisation', 'Réalisation', 'text', 'Prénom Nom', 'w2 book'],
        ['producteur', 'Direction de production', 'text', 'Prénom Nom', 'w2 book'],
        ['debut', 'Début du tournage', 'date', '', ''],
        ['fin', 'Fin du tournage', 'date', '', ''],
        ['diffusion', 'Diffusion / événement', 'date', '', ''],
        ['duree', 'Format / durée', 'text', '52 min · 2 h de direct…', ''],
        ['lieu', 'Lieu principal', 'text', 'Ex. Zénith de Lyon', 'w2'],
        ['adresse', 'Adresse', 'text', 'N°, rue, code postal, ville', 'w2'],
        ['contact', 'Contact production', 'text', 'Nom · téléphone · e-mail', 'w4 book'],
        ['acces', 'Accès & infos pratiques', 'area', 'Parking, quai de déchargement, codes d\'accès, horaires de livraison…', 'w4']
    ];
    const LABEL = Object.fromEntries(FIELDS.map(f => [f[0], f[1]]));
    const newId = () => 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    const blank = () => ({ id: newId(), title: '', genre: '', production: '', client: '', realisation: '', producteur: '', debut: '', fin: '', diffusion: '', duree: '', lieu: '', adresse: '', contact: '', acces: '', logo: '', created: Date.now(), updated: Date.now() });

    // ---------- Stockage ----------
    function state() { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && Array.isArray(s.list)) return s; } catch (e) { } return { active: '', list: [] }; }
    function write(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { throw new Error('Stockage du navigateur plein ou bloqué (logo trop lourd ?)'); } fire(); }
    const list = () => state().list.filter(Boolean);
    const get = id => id ? list().find(f => f.id === id) || null : null;
    const active = () => { const s = state(); return s.list.find(f => f && f.id === s.active) || null; };
    function upsert(f, activate) {
        const s = state(); f = Object.assign(blank(), f, { updated: Date.now() });
        const i = s.list.findIndex(x => x && x.id === f.id); if (i >= 0) s.list[i] = f; else s.list.push(f);
        if (activate !== false) s.active = f.id;
        write(s); return f;
    }
    function setActive(id) { const s = state(); if (s.active === id) return; s.active = id; write(s); }
    function remove(id) { const s = state(); s.list = s.list.filter(f => f && f.id !== id); if (s.active === id) s.active = s.list.length ? s.list[s.list.length - 1].id : ''; write(s); }
    // Fusion d'une fiche reçue (fichier, autre outil) : même id, ou même nom + même début
    function merge(inc) {
        if (!inc) return null;
        const s = state();
        const ex = s.list.find(x => x && x.id === inc.id) || s.list.find(x => x && inc.title && fold(x.title) === fold(inc.title) && (x.debut || '') === (inc.debut || ''));
        if (!ex) { const f = Object.assign(blank(), inc); s.list.push(f); s.active = f.id; write(s); return f; }
        const newer = (+inc.updated || 0) > (+ex.updated || 0);
        let ch = false;
        Object.keys(blank()).forEach(k => { if (k === 'id' || k === 'created' || k === 'updated') return; const v = inc[k] == null ? '' : inc[k]; if (v !== '' && (newer ? ex[k] !== v : !ex[k])) { ex[k] = v; ch = true; } });
        if (ch) ex.updated = Math.max(+inc.updated || 0, Date.now());
        s.active = ex.id; write(s); return ex;
    }

    // ---------- Écouteurs ----------
    const subs = [];
    const fire = () => subs.forEach(f => { try { f(); } catch (e) { } });
    window.addEventListener('storage', e => { if (e.key === KEY) fire(); });
    const onChange = f => subs.push(f);

    // ---------- Dates ----------
    const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
    const pd = s => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? { y: +m[1], m: +m[2] - 1, d: +m[3] } : null; };
    const dn = x => x.d + (x.d === 1 ? 'er' : '');
    const one = x => dn(x) + ' ' + MOIS[x.m] + ' ' + x.y;
    function fmtDate(iso) { const a = pd(iso); return a ? one(a) : ''; }
    function fmtDates(f) {
        if (!f) return '';
        const a = pd(f.debut), b = pd(f.fin);
        if (!a && !b) return '';
        if (!a || !b || f.debut === f.fin || f.fin < f.debut) return one(a || b);
        if (a.y === b.y && a.m === b.m) return 'du ' + dn(a) + ' au ' + one(b);
        if (a.y === b.y) return 'du ' + dn(a) + ' ' + MOIS[a.m] + ' au ' + one(b);
        return 'du ' + one(a) + ' au ' + one(b);
    }
    function days(f) {
        const a = pd(f && f.debut); if (!a) return [];
        const end = f.fin && f.fin >= f.debut ? f.fin : f.debut, out = [], d = new Date(Date.UTC(a.y, a.m, a.d));
        while (out.length < 90) { const iso = d.toISOString().slice(0, 10); out.push(iso); if (iso >= end) break; d.setUTCDate(d.getUTCDate() + 1); }
        return out;
    }
    const hash = s => { let h = 5381; s = String(s || ''); for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return s ? 'h' + (h >>> 0).toString(36) + s.length.toString(36) : ''; };
    const line = f => f ? [f.title, f.lieu, fmtDates(f)].filter(Boolean).join(' · ') : '';

    // ---------- Petit message ----------
    let tT = null;
    function toast(msg, ms) {
        let t = document.getElementById('xiii-ptoast');
        if (!t) { t = document.createElement('div'); t.id = 'xiii-ptoast'; t.style.cssText = 'position:fixed;left:50%;bottom:26px;transform:translateX(-50%);z-index:10060;background:var(--bg-menu,#2d2d2d);color:var(--text-main,#fff);border:1px solid rgba(var(--accent,240,179,120),.85);border-radius:6px;padding:9px 16px;font-size:13px;box-shadow:0 4px 14px rgba(0,0,0,.45);max-width:80vw;transition:opacity .25s;pointer-events:none;'; document.body.appendChild(t); }
        t.textContent = msg; t.style.opacity = '1'; clearTimeout(tT); tT = setTimeout(() => { t.style.opacity = '0'; }, ms || 3200);
    }

    // ---------- Lien avec l'outil courant ----------
    // B = { app, from, what, fields: [{ k, label, get, set(v, prev, fiche, mode), from?(fiche), soft?(cur) }], getLink, setLink, after(changed, mode), pull?() }
    let B = null;
    const norm = v => v == null ? '' : String(v);
    const current = () => { if (!B) return null; const l = B.getLink(); return l ? get(l.id) : null; };
    let busy = false;
    async function sync(f, mode, keys) {
        if (!B || !f) return [];
        const link = B.getLink(); if (!link || link.id !== f.id) return [];
        const ap = Object.assign({}, link.applied || {}), changed = [];
        busy = true;
        const FK = Object.keys(blank()), want = fd => { if (!keys) return true; if (keys.includes(fd.k)) return true; if (fd.k === 'dates') return keys.includes('debut') || keys.includes('fin'); if (fd.k === 'name') return keys.includes('title'); return !!fd.from && !FK.includes(fd.k); };
        for (const fd of B.fields) {
            if (!want(fd)) continue;
            let nv, cur;
            try { nv = norm(fd.from ? fd.from(f) : f[fd.k]); cur = norm(fd.get()); } catch (e) { continue; }
            const prev = ap[fd.k];
            const go = mode === 'force' ? (nv !== '' && nv !== cur) : (nv !== cur && (cur === '' || (prev !== undefined && cur === prev) || !!(fd.soft && fd.soft(cur))));
            if (go) {
                let r; try { r = await fd.set(nv, prev, f, mode); } catch (e) { r = false; }
                if (r === false) continue;
                ap[fd.k] = nv; changed.push(fd.label);
            } else if (cur === nv) ap[fd.k] = nv;
        }
        B.setLink({ id: f.id, title: f.title, applied: ap, at: Date.now() });
        busy = false;
        try { B.after(changed, mode); } catch (e) { }
        badge();
        return changed;
    }
    async function link(f, mode) {
        if (!B || !f) return [];
        const l = B.getLink();
        if (!l || l.id !== f.id) B.setLink({ id: f.id, title: f.title, applied: {}, at: Date.now() });
        setActive(f.id);
        return sync(f, mode || 'force');
    }
    function unlink() { if (!B) return; B.setLink(null); try { B.after([], 'unlink'); } catch (e) { } badge(); }
    // Fiche arrivée avec un document / une liste d'un autre outil : enregistrée, et reliée si l'outil n'a pas encore de fiche
    async function adopt(inc, mode) {
        if (!inc || !inc.id) return null;
        const f = merge(inc); if (!f || !B) return f;
        const l = B.getLink();
        if (l && l.id !== f.id) return f;
        const ch = await link(f, mode || 'auto');
        toast('🎬 Relié à la fiche projet « ' + (f.title || 'sans nom') + ' »' + (ch.length ? ' : repris : ' + ch.join(', ') : ''), 4200);
        return f;
    }
    onChange(async () => {
        if (!B || busy) return;
        const l = B.getLink(); if (!l) { badge(); return; }
        const f = get(l.id); if (!f) { badge(); return; }
        if (typeof XPROJET !== 'undefined') { badge(); return; } // la mise à jour est proposée par XPROJET
        const ch = await sync(f, 'auto');
        if (ch.length && !document.getElementById('xiii-proj')) toast('🎬 Fiche projet mise à jour : repris : ' + ch.join(', '));
        if (liveStatus) liveStatus();
    });

    // ---------- Bouton 🎬 dans la barre ----------
    let trig = null, dot = null;
    function badge() {
        if (!trig) return;
        const f = current(), l = B && B.getLink();
        { const dd = f ? 'block' : 'none'; if (dot.style.display !== dd) dot.style.display = dd; }
        const _tt = f ? '🎬 Fiche projet XIII : « ' + (f.title || 'sans nom') + ' »' + (fmtDates(f) ? ' · ' + fmtDates(f) : '') + '\nReprise dans cet outil. Cliquez pour la voir ou la modifier.'
            : (l ? '🎬 Fiche projet « ' + (l.title || '') + ' » introuvable dans ce navigateur : importez-la (.xiii.json)' : '🎬 Fiche projet XIII : nom, dates, lieu, équipe clé… communs à tous les outils'); if (trig.title !== _tt) trig.title = _tt;
    }
    function mount(where) {
        let el;
        if (where === 'label') {
            const inp = document.getElementById('project-name'); el = inp && inp.previousElementSibling;
            if (!el || el.tagName !== 'SPAN') return;
            el.textContent = '🎬 Projet';
        } else {
            const inp = document.getElementById('author-name'); if (!inp) return;
            const lab = inp.previousElementSibling && inp.previousElementSibling.tagName === 'SPAN' ? inp.previousElementSibling : inp;
            el = document.createElement('span'); el.className = lab.className || 'tb-label'; el.style.cssText = 'font-size:13px;color:var(--text-muted,#aaa);'; el.textContent = '🎬';
            lab.parentNode.insertBefore(el, lab);
        }
        el.style.cursor = 'pointer'; el.style.position = 'relative'; el.style.userSelect = 'none';
        dot = document.createElement('i'); dot.style.cssText = 'position:absolute;right:-3px;top:-2px;width:7px;height:7px;border-radius:50%;background:rgb(var(--accent,240,179,120));box-shadow:0 0 5px rgba(var(--accent,240,179,120),.9);display:none;';
        el.appendChild(dot);
        el.addEventListener('click', () => open());
        el.addEventListener('mouseenter', () => { el.style.filter = 'drop-shadow(0 0 4px rgba(240,179,120,.9))'; });
        el.addEventListener('mouseleave', () => { el.style.filter = ''; });
        trig = el; badge();
    }
    function bind(cfg) {
        B = cfg;
        mount(cfg.place);
        setInterval(badge, 2000);
        const f = current(); if (f && typeof XPROJET === 'undefined') setTimeout(() => sync(f, 'auto'), 0); // sinon : XPROJET demande avant d'importer
    }

    // ---------- Fichier Suite XIII ----------
    function payload(f) {
        const names = [f.realisation, f.producteur, String(f.contact || '').split('·')[0]].map(s => String(s || '').trim()).filter(Boolean);
        let contacts = [];
        try { if (window.XBook) { const all = XBook.load(); contacts = names.map(n => XBook.match(all, { name: n })).filter(Boolean).filter((c, i, a) => a.indexOf(c) === i); } } catch (e) { }
        return { format: 'xiii-link', version: 1, kind: 'project', id: XIII.id(), from: B ? B.from : '', app: B ? B.app : 'Suite XIII', ts: Date.now(), created: new Date().toISOString(), project: { name: f.title }, fiche: Object.assign({}, f), contacts };
    }
    function exportFile(f) { XIII.dl(new Blob([JSON.stringify(payload(f))], { type: 'application/json' }), 'Projet_' + XIII.safe(f.title || 'XIII') + '.xiii.json'); }
    // Reçoit un objet Suite XIII « project » (ou toute charge utile portant une fiche) ; renvoie la fiche enregistrée
    function receive(o) {
        if (!o) return null;
        const inc = o.kind === 'project' ? o.fiche : o.fiche;
        if (o.contacts && o.contacts.length && window.XBook) { try { XBook.mergeMany(o.contacts.map(XBook.complete), false); } catch (e) { } }
        return inc ? merge(inc) : null;
    }
    // Fichiers .xiii.json ouverts avec le bouton « Ouvrir » de l'outil : fiche projet et contacts pris en charge ici, le reste suit son cours
    function intercept(selector) {
        let pass = false;
        document.addEventListener('change', e => {
            const inp = e.target;
            if (pass || !inp || !inp.matches || !inp.matches(selector) || !inp.files || !inp.files[0] || !/\.xiii\.json$/i.test(inp.files[0].name)) return;
            e.stopImmediatePropagation();
            const file = inp.files[0];
            file.text().then(t => {
                let o = null; try { o = JSON.parse(t); } catch (err) { }
                if (o && o.format === 'xiii-link' && o.kind === 'project') { inp.value = ''; const f = receive(o); if (f) { toast('🎬 Fiche projet « ' + (f.title || 'sans nom') + ' » importée'); open(f.id); } return; }
                if (o && o.format === 'xiii-link' && o.kind === 'contacts' && window.XBook) { inp.value = ''; const r = XBook.mergeMany((o.contacts || []).map(XBook.complete), false); toast('📇 ' + r.added + XN(r.added, ' contact(s) ajouté(s), ') + r.updated + XN(r.updated, ' complété(s) dans l\'annuaire XIII'), 4000); return; }
                pass = true; try { inp.dispatchEvent(new Event('change', { bubbles: true })); } finally { pass = false; }
            });
        }, true);
    }

    // ---------- Logo ----------
    function readLogo(file) {
        return new Promise((res, rej) => {
            const fr = new FileReader();
            fr.onload = () => { const img = new Image(); img.onload = () => { const s = Math.min(1, 400 / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(img.width * s)); c.height = Math.max(1, Math.round(img.height * s)); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); res(/jpe?g/i.test(file.type) ? c.toDataURL('image/jpeg', 0.9) : c.toDataURL('image/png')); }; img.onerror = () => rej(new Error('Image illisible')); img.src = fr.result; };
            fr.onerror = rej; fr.readAsDataURL(file);
        });
    }
    // Logo en JPEG sur fond blanc (pour les PDF qui n'acceptent pas la transparence)
    function logoJpeg(dataUrl, max) {
        return new Promise(res => {
            if (!dataUrl) { res(''); return; }
            const img = new Image(); img.onload = () => { const s = Math.min(1, (max || 320) / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(img.width * s)); c.height = Math.max(1, Math.round(img.height * s)); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', 0.88)); };
            img.onerror = () => res(''); img.src = dataUrl;
        });
    }

    // ---------- Fenêtre « Fiche projet XIII » ----------
    let liveStatus = null;
    const btnA = 'border-color:rgba(var(--accent,240,179,120),.85);background:rgba(var(--accent,240,179,120),.28);';
    function open(showId) {
        const old = document.getElementById('xiii-proj'); if (old) old.remove();
        const o = document.createElement('div'); o.id = 'xiii-proj';
        o.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.65);z-index:10045;display:flex;align-items:center;justify-content:center;';
        const what = B ? (B.what || B.app) : '';
        o.innerHTML = '<div style="background:var(--bg-menu,#2d2d2d);color:var(--text-main,#fff);width:820px;max-width:95vw;max-height:92vh;display:flex;flex-direction:column;border-radius:8px;border:1px solid var(--border-color,#444);box-shadow:0 4px 15px rgba(0,0,0,.5);font-size:13px;">' +
            '<div style="padding:14px 18px 10px;border-bottom:1px solid var(--border-color,#444);"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px;"><b style="font-size:15px;">🎬 Fiche projet XIII</b><span id="xp-x" style="cursor:pointer;font-weight:bold;color:var(--text-muted,#aaa);padding:0 4px;">✕</span></div>' +
            '<div style="font-size:11.5px;color:var(--text-dim,#888);margin-top:4px;">Les infos du projet communes à tous les outils XIII : saisies une fois, reprises partout (feuilles de service, colisage, rapports, dossier…).</div>' +
            '<div style="display:flex;gap:6px;margin-top:10px;flex-wrap:wrap;align-items:center;"><select id="xp-sel" style="flex:1;min-width:200px;"></select>' +
            '<button id="xp-new" title="Nouvelle fiche projet">＋ Nouvelle</button><button id="xp-imp" title="Importer une fiche projet (.xiii.json)">📥 Importer</button><button id="xp-exp" title="Fichier Suite XIII à transmettre : la fiche (et les contacts de l\'équipe clé) s\'importe dans n\'importe quel outil XIII">⬇️ Exporter</button><button id="xp-del" title="Supprimer cette fiche">🗑</button></div></div>' +
            '<div id="xp-body" style="flex:1;overflow-y:auto;padding:12px 18px;"></div>' +
            '<div id="xp-foot" style="padding:10px 18px;border-top:1px solid var(--border-color,#444);"></div>' +
            '<input type="file" id="xp-file" accept=".json" style="display:none"><input type="file" id="xp-logo-f" accept="image/*" style="display:none"></div>';
        document.body.appendChild(o);
        const $ = id => document.getElementById(id);
        let cur = (showId && get(showId)) || current() || active() || list()[list().length - 1] || null;
        const close = () => { o.remove(); liveStatus = null; };
        o.addEventListener('mousedown', e => { if (e.target === o) close(); });
        $('xp-x').onclick = close;
        const used = () => B ? new Set(B.fields.map(fd => fd.src || fd.k)) : new Set();
        const fillSel = () => {
            const L = list();
            $('xp-sel').innerHTML = L.length ? L.slice().sort((a, b) => (b.updated || 0) - (a.updated || 0)).map(f => '<option value="' + E(f.id) + '"' + (cur && f.id === cur.id ? ' selected' : '') + '>' + E((f.title || 'Projet sans nom') + (fmtDates(f) ? ' · ' + fmtDates(f) : '')) + '</option>').join('') : '<option value="">Aucune fiche projet</option>';
            $('xp-sel').disabled = !L.length; $('xp-exp').disabled = !cur; $('xp-del').disabled = !cur;
        };
        const status = () => {
            const foot = $('xp-foot'); if (!foot) return;
            if (!B) { foot.innerHTML = ''; return; }
            const l = B.getLink(), linked = cur && l && l.id === cur.id, other = l && (!cur || l.id !== cur.id) ? (get(l.id) || { title: l.title }) : null;
            const u = [...new Set(B.fields.map(fd => fd.label))];
            let msg;
            if (!cur) msg = '<span style="color:var(--text-dim,#888);">Créez la fiche de votre projet : elle sera proposée dans tous les outils XIII.</span>';
            else if (linked) msg = '✅ <b>' + E(what) + ' est relié à cette fiche.</b> Ses modifications sont reprises automatiquement, sauf les champs changés à la main dans l\'outil.';
            else if (other) msg = '🔗 ' + E(what) + ' est relié à « <b>' + E(other.title || 'une autre fiche') + '</b> ».';
            else msg = '○ ' + E(what) + ' n\'est relié à aucune fiche projet.';
            foot.innerHTML = '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;"><div style="flex:1;min-width:260px;line-height:1.45;">' + msg +
                (u.length ? '<div style="font-size:11px;color:var(--text-dim,#888);margin-top:3px;">Repris dans ' + E(B.app) + ' : ' + E(u.join(', ')) + '</div>' : '') + '</div>' +
                (linked ? '<button id="xp-unlink" title="Ne plus suivre cette fiche (les valeurs déjà reprises restent)">Détacher</button><button id="xp-apply" style="' + btnA + '" title="Réécrit tous les champs repris avec les valeurs de la fiche">↻ Tout réappliquer</button>'
                    : (cur ? '<button id="xp-apply" style="' + btnA + 'padding:8px 14px;" title="Relie ' + E(what) + ' à cette fiche et reprend ses informations">🔗 Relier et appliquer à ' + E(B.app) + '</button>' : '')) + '</div>';
            const ap = $('xp-apply'); if (ap) ap.onclick = async () => { const ch = await link(cur, 'force'); status(); toast(ch.length ? '🎬 Repris dans ' + B.app + ' : ' + ch.join(', ') : '🎬 ' + B.app + ' est relié à « ' + (cur.title || 'sans nom') + ' » (déjà à jour)', 4200); };
            const ul = $('xp-unlink'); if (ul) ul.onclick = () => { unlink(); status(); toast('Fiche détachée de ' + B.app); };
        };
        let saveT = null;
        const draw = () => {
            fillSel();
            const box = $('xp-body');
            if (!cur) {
                box.innerHTML = '<div style="text-align:center;color:var(--text-dim,#888);padding:34px 10px;line-height:1.7;">Aucune fiche projet dans ce navigateur.<br>' +
                    '<button id="xp-first" style="margin-top:12px;padding:9px 16px;' + btnA + '">＋ Créer la fiche' + (B && B.pull ? ' de ce projet' : '') + '</button>' +
                    '<div style="font-size:11.5px;margin-top:10px;">ou 📥 Importer une fiche reçue (.xiii.json)</div></div>';
                $('xp-first').onclick = () => create(true);
                status(); return;
            }
            const u = used();
            const lab = (k, l) => '<span style="font-size:11px;color:var(--text-muted,#aaa);display:flex;align-items:center;gap:5px;">' + E(l) + (u.has(k) ? '<i title="Repris dans ' + E(B ? B.app : '') + '" style="width:6px;height:6px;border-radius:50%;background:rgb(var(--accent,240,179,120));display:inline-block;"></i>' : '') + '</span>';
            box.innerHTML = '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px 12px;">' + FIELDS.map(([k, l, t, ph, cls]) => {
                const span = /w4/.test(cls) ? 'grid-column:1/-1;' : /w3/.test(cls) ? 'grid-column:span 3;' : /w2/.test(cls) ? 'grid-column:span 2;' : '';
                let inp;
                if (t === 'genre') inp = '<select id="xp-' + k + '" data-k="' + k + '">' + GENRES.map(g => '<option value="' + g[0] + '"' + (cur[k] === g[0] ? ' selected' : '') + '>' + E(g[1]) + '</option>').join('') + '</select>';
                else if (t === 'area') inp = '<textarea id="xp-' + k + '" data-k="' + k + '" rows="2" placeholder="' + E(ph) + '" style="width:100%;box-sizing:border-box;resize:vertical;">' + E(cur[k] || '') + '</textarea>';
                else inp = '<input type="' + t + '" id="xp-' + k + '" data-k="' + k + '" value="' + E(cur[k] || '') + '" placeholder="' + E(ph) + '" style="width:100%;box-sizing:border-box;">';
                return '<label style="display:flex;flex-direction:column;gap:3px;min-width:0;' + span + '">' + lab(k, l) + inp + '</label>';
            }).join('') +
                '<div style="grid-column:1/-1;display:flex;gap:12px;align-items:center;">' + lab('logo', 'Logo') +
                '<div id="xp-logo" title="Choisir un logo (PNG transparent idéalement)" style="width:120px;height:52px;border:1px dashed var(--border-color,#555);border-radius:6px;display:flex;align-items:center;justify-content:center;cursor:pointer;background:#fff center/contain no-repeat;color:#888;font-size:11.5px;' + (cur.logo ? 'background-image:url(\'' + cur.logo + '\');' : 'background-color:transparent;') + '">' + (cur.logo ? '' : 'Choisir…') + '</div>' +
                (cur.logo ? '<a href="#" id="xp-logo-rm" style="font-size:11.5px;color:var(--text-muted,#aaa);">Retirer</a>' : '') +
                '<span style="font-size:11px;color:var(--text-dim,#888);margin-left:auto;text-align:right;">Enregistrement automatique · ' + E(fmtDates(cur) || 'dates à préciser') + '</span></div></div>';
            box.querySelectorAll('[data-k]').forEach(inp => {
                const ev = inp.tagName === 'SELECT' || inp.type === 'date' ? 'change' : 'input';
                inp.addEventListener(ev, () => {
                    cur[inp.dataset.k] = inp.value;
                    clearTimeout(saveT); saveT = setTimeout(() => { try { cur = upsert(cur); fillSel(); status(); } catch (e) { toast('⚠️ ' + e.message, 5000); } }, 350);
                });
            });
            $('xp-logo').onclick = () => $('xp-logo-f').click();
            const rm = $('xp-logo-rm'); if (rm) rm.onclick = e => { e.preventDefault(); cur.logo = ''; cur = upsert(cur); draw(); };
            status();
        };
        const create = fromTool => {
            const f = blank();
            if (fromTool && B && B.pull) { try { const p = B.pull() || {}; Object.keys(p).forEach(k => { if (p[k] != null && p[k] !== '') f[k] = String(p[k]); }); } catch (e) { } }
            cur = upsert(f); draw();
            setTimeout(() => { const t = $('xp-title'); if (t) { t.focus(); t.select(); } }, 30);
        };
        $('xp-sel').onchange = e => { const f = get(e.target.value); if (f) { cur = f; setActive(f.id); draw(); } };
        $('xp-new').onclick = () => { const l = B && B.getLink(); create(!l || !get(l.id)); };
        $('xp-del').onclick = () => {
            if (!cur) return;
            if (!confirm('Supprimer la fiche « ' + (cur.title || 'sans nom') + ' » ?\nLes outils déjà renseignés gardent leurs informations.')) return;
            const l = B && B.getLink(); if (l && l.id === cur.id) unlink();
            remove(cur.id); cur = active(); draw();
        };
        $('xp-exp').onclick = () => { if (cur) exportFile(cur); };
        $('xp-imp').onclick = () => $('xp-file').click();
        $('xp-file').onchange = async e => {
            const f = e.target.files[0]; e.target.value = ''; if (!f) return;
            try {
                const o = JSON.parse(await f.text());
                if (o && o.format === 'xiii-link' && o.kind === 'contacts' && window.XBook) { const r = XBook.mergeMany((o.contacts || []).map(XBook.complete), false); alert('📇 Ce fichier est un annuaire : ' + r.added + XN(r.added, ' contact(s) ajouté(s) à l\'annuaire XIII.')); return; }
                const g = o && o.format === 'xiii-link' ? receive(o) : null;
                if (!g) throw new Error('ce fichier ne contient pas de fiche projet XIII');
                cur = g; draw(); toast('🎬 Fiche « ' + (g.title || 'sans nom') + ' » importée');
            } catch (err) { alert('⚠️ Import impossible : ' + (err.message || err)); }
        };
        $('xp-logo-f').onchange = async e => {
            const f = e.target.files[0]; e.target.value = ''; if (!f || !cur) return;
            try { cur.logo = await readLogo(f); cur = upsert(cur); draw(); } catch (err) { alert('⚠️ ' + (err.message || err)); }
        };
        liveStatus = () => {
            if (!document.getElementById('xiii-proj')) { liveStatus = null; return; }
            if (cur) { const g = get(cur.id); if (!g) { cur = active(); draw(); return; } if (g.updated !== cur.updated && !o.contains(document.activeElement)) { cur = g; draw(); return; } }
            fillSel(); status();
        };
        draw();
        if (!cur) setTimeout(() => { const b = document.getElementById('xp-first'); if (b) b.focus(); }, 30);
        return o;
    }
    // Autocomplétion des personnes de la fiche depuis l'annuaire commun
    if (window.XBook) XBook.autocomplete('#xp-realisation, #xp-producteur, #xp-contact', (inp, c) => {
        if (inp.id !== 'xp-contact') return;
        const v = [c.name, c.phone, c.email].filter(Boolean).join(' · ');
        if (inp.value !== v) { inp.value = v; inp.dispatchEvent(new Event('input', { bubbles: true })); }
    });
    onChange(() => { if (liveStatus) liveStatus(); });
    return { syncKeys: (f, keys) => sync(f, 'force', keys), KEY, FIELDS, GENRES, LABEL, list, get, active, current, upsert, merge, remove, setActive, onChange, bind, sync, link, unlink, adopt, open, receive, intercept, payload, exportFile, fmtDate, fmtDates, days, hash, line, logoJpeg, toast, blank };
})();
// Les envois Suite XIII (documents, listes) emportent la fiche projet de l'outil
(function () {
    const _put = XIII.put, _tf = XIII.toFileBlob;
    XIII.put = p => { const f = XProj.current(); if (f && p && !p.fiche) p.fiche = f; return _put(p); };
    XIII.toFileBlob = p => { const f = XProj.current(); if (f && p && !p.fiche && p.kind !== 'contacts') p = Object.assign({}, p, { fiche: f }); return _tf(p); };
})();
