// =====================================================================
//  SUITE XIII — échanges entre outils (module commun, identique dans chaque outil)
//  • Format « Suite XIII » : objet JSON { format:'xiii-link', version, kind, from, app, project, … }
//    enregistrable en fichier .xiii.json (les fichiers joints y sont encodés en base64).
//  • Boîte d'échange : base IndexedDB « xiiiLink » partagée par tous les outils du même site.
//  • Canal « xiii-suite » (BroadcastChannel) : un outil déjà ouvert dans un autre onglet reçoit l'envoi.
// =====================================================================
const XIII = (() => {
    let dbp = null;
    const open = () => dbp || (dbp = new Promise((res, rej) => {
        let r; try { r = indexedDB.open('xiiiLink', 1); } catch (e) { rej(e); return; }
        r.onupgradeneeded = () => { if (!r.result.objectStoreNames.contains('outbox')) r.result.createObjectStore('outbox'); };
        r.onsuccess = () => res(r.result); r.onerror = () => { dbp = null; rej(r.error || new Error('IndexedDB')); }; r.onblocked = () => { dbp = null; rej(new Error('IndexedDB bloquée')); };
    }));
    const tx = async (mode, fn) => {
        const d = await open();
        return new Promise((res, rej) => { const t = d.transaction('outbox', mode); let out; const r = fn(t.objectStore('outbox')); if (r) r.onsuccess = () => { out = r.result; }; t.oncomplete = () => res(out); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error); });
    };
    const put = p => tx('readwrite', st => st.put(p, p.id));
    const get = id => tx('readonly', st => st.get(id));
    const del = id => tx('readwrite', st => st.delete(id));
    const all = () => tx('readonly', st => st.getAll()).then(l => (l || []).filter(Boolean));
    const chan = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('xiii-suite') : null;
    // Propose l'envoi aux onglets ouverts ; vrai si l'outil destinataire a répondu
    const offer = (to, id, ms) => new Promise(res => {
        if (!chan) { res(false); return; }
        let done = false;
        const h = e => { const m = e.data || {}; if (m.type === 'ack' && m.id === id) { done = true; chan.removeEventListener('message', h); res(true); } };
        chan.addEventListener('message', h);
        chan.postMessage({ type: 'offer', to, id });
        setTimeout(() => { if (!done) { chan.removeEventListener('message', h); res(false); } }, ms || 700);
    });
    const b64 = blob => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1] || ''); r.onerror = rej; r.readAsDataURL(blob); });
    async function toFileBlob(p) {
        const o = Object.assign({}, p); delete o.to;
        if (o.file && o.file.blob) o.file = { name: o.file.name, type: o.file.type, data: await b64(o.file.blob) };
        return new Blob([JSON.stringify(o)], { type: 'application/json' });
    }
    function fromObject(o) {
        if (!o || o.format !== 'xiii-link') return null;
        if (o.file && o.file.data && !o.file.blob) {
            const bin = atob(o.file.data); const u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
            o.file = { name: o.file.name, type: o.file.type, blob: new Blob([u8], { type: o.file.type || '' }) };
        }
        return o;
    }
    const id = () => 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    const safe = s => String(s || 'document').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w\- ]+/g, ' ').trim().replace(/\s+/g, '_').slice(0, 80) || 'document';
    const dl = (blob, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000); };
    const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    return { put, get, del, all, chan, offer, toFileBlob, fromObject, id, safe, dl, esc };
})();

// ---------- Envoi d'un document vers DOSSIER XIII (fenêtre commune) ----------
// cfg = { app, from, project, choices: [{ id, label, sub, title, keywords, key, make: async () => ({ blob, name, type }) | ({ html }) }] }
function xiiiSendToDossier(cfg) {
    const E = XIII.esc;
    const old = document.getElementById('xiii-send'); if (old) old.remove();
    const o = document.createElement('div'); o.id = 'xiii-send';
    o.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.65);z-index:10050;display:flex;align-items:center;justify-content:center;';
    o.innerHTML = '<div style="background:var(--bg-menu,#2d2d2d);color:var(--text-main,#fff);width:560px;max-width:94vw;max-height:88vh;overflow-y:auto;border-radius:8px;border:1px solid var(--border-color,#444);padding:20px;box-shadow:0 4px 15px rgba(0,0,0,.5);font-size:13px;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;border-bottom:1px solid var(--border-color,#444);padding-bottom:8px;"><b style="font-size:15px;">📚 Envoyer à DOSSIER XIII</b><span id="xs-x" style="cursor:pointer;font-weight:bold;color:var(--text-muted,#aaa);padding:0 4px;">✕</span></div>' +
        '<div style="display:flex;flex-direction:column;gap:6px;margin-bottom:14px;">' + cfg.choices.map((c, i) =>
            '<label style="display:flex;gap:9px;align-items:flex-start;cursor:pointer;padding:8px 10px;border:1px solid var(--border-color,#444);border-radius:6px;background:var(--bg-panel-alt,#252525);"><input type="radio" name="xs-c" value="' + i + '"' + (i === 0 ? ' checked' : '') + ' style="margin-top:2px;"><span><b>' + E(c.label) + '</b>' + (c.sub ? '<br><span style="color:var(--text-dim,#888);font-size:11.5px;">' + E(c.sub) + '</span>' : '') + '</span></label>').join('') + '</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;"><button id="xs-send" style="flex:2;padding:10px;font-size:13.5px;border-color:rgba(var(--accent,240,179,120),.85);background:rgba(var(--accent,240,179,120),.28);">📚 Envoyer à DOSSIER XIII</button>' +
        '<button id="xs-file" style="flex:1;padding:10px;" title="Fichier .xiii.json à déposer dans DOSSIER XIII (à transmettre, archiver, ou si les outils ne sont pas ouverts sur le même site)">⬇️ Fichier Suite XIII</button></div>' +
        '<div id="xs-st" style="display:none;margin-top:12px;padding:10px 12px;border-radius:6px;border:1px solid var(--border-color,#444);background:var(--bg-panel-alt,#252525);line-height:1.5;"></div>' +
        '<p style="font-size:11px;color:var(--text-dim,#888);margin:12px 0 0;line-height:1.45;">Le document arrive dans DOSSIER XIII, qui propose la rubrique adaptée. S\'il a déjà été envoyé, la nouvelle version remplace l\'ancienne : renvoyez-le à chaque modification pour garder le dossier à jour.</p></div>';
    document.body.appendChild(o);
    const close = () => o.remove();
    o.addEventListener('mousedown', e => { if (e.target === o) close(); });
    document.getElementById('xs-x').onclick = close;
    const st = (html) => { const s = document.getElementById('xs-st'); if (!s) return; s.style.display = 'block'; s.innerHTML = html; };
    const busy = b => { ['xs-send', 'xs-file'].forEach(id => { const el = document.getElementById(id); if (el) el.disabled = b; }); };
    const choice = () => cfg.choices[+((o.querySelector('input[name=xs-c]:checked') || {}).value || 0)];
    async function build() {
        const c = choice();
        const r = await c.make();
        if (!r || (!r.blob && !r.html)) throw new Error('Aucun document produit');
        return {
            format: 'xiii-link', version: 1, kind: 'document', id: XIII.id(), from: cfg.from, app: cfg.app, ts: Date.now(), created: new Date().toISOString(),
            project: { name: cfg.project || '' }, title: c.title, target: { title: c.title, keywords: c.keywords || [] }, key: c.key || '',
            file: r.blob ? { name: r.name || (XIII.safe(c.title) + '.pdf'), type: r.type || r.blob.type || 'application/pdf', blob: r.blob } : null,
            html: r.html || null
        };
    }
    document.getElementById('xs-send').onclick = async () => {
        const t0 = Date.now(); busy(true); st('⏳ Préparation du document…');
        try {
            const p = await build(); p.to = 'dossier';
            await XIII.put(p);
            const ack = await XIII.offer('dossier', p.id);
            if (ack) { st('✅ <b>Reçu par DOSSIER XIII</b>, déjà ouvert dans un autre onglet : choisissez-y la rubrique.'); busy(false); return; }
            const url = 'dossier.html#xlink=' + p.id;
            const w = Date.now() - t0 < 4000 ? window.open(url, '_blank') : null;
            if (w) st('✅ <b>Envoyé.</b> DOSSIER XIII s\'est ouvert dans un nouvel onglet pour le ranger.');
            else st('✅ <b>Document prêt.</b> <button id="xs-open" style="margin-left:8px;">📚 Ouvrir DOSSIER XIII</button><br><span style="font-size:11.5px;color:var(--text-dim,#888);">Il vous attend aussi dans « 📥 À classer » de DOSSIER XIII.</span>');
            const b = document.getElementById('xs-open'); if (b) b.onclick = () => { window.open(url, '_blank'); close(); };
        } catch (e) {
            st('⚠️ ' + E(e && e.message ? e.message : 'Envoi impossible') + (e && /IndexedDB|quota/i.test(String(e.message || e.name)) ? '<br>Utilisez « Fichier Suite XIII » puis déposez-le dans DOSSIER XIII.' : ''));
        }
        busy(false);
    };
    document.getElementById('xs-file').onclick = async () => {
        busy(true); st('⏳ Préparation du fichier…');
        try {
            const p = await build();
            XIII.dl(await XIII.toFileBlob(p), XIII.safe(p.title) + '.xiii.json');
            st('⬇️ <b>Fichier Suite XIII téléchargé.</b> Déposez-le n\'importe où dans DOSSIER XIII : il sera rangé dans la bonne rubrique.');
        } catch (e) { st('⚠️ ' + E(e && e.message ? e.message : 'Export impossible')); }
        busy(false);
    };
}
// Récupère le fichier qu'un export existant de l'outil enregistre (au lieu de le télécharger)
function xiiiCapture(run, ms) {
    return new Promise((res, rej) => {
        const orig = window.saveFile; let done = false, t = null;
        const fin = (fn, v) => { if (done) return; done = true; window.saveFile = orig; clearTimeout(t); fn(v); };
        t = setTimeout(() => fin(rej, new Error('Le rendu n\'a pas abouti')), ms || 120000);
        window.saveFile = async (name, data, type) => {
            const blob = data instanceof Blob ? data : new Blob([data], { type: type || 'application/octet-stream' });
            fin(res, { name, blob, type: blob.type || type || '' }); return true;
        };
        Promise.resolve().then(run).then(() => setTimeout(() => fin(rej, new Error('Aucun document produit (contenu vide ?)')), 600)).catch(e => fin(rej, e));
    });
}
// Rapport imprimable de la suite (bandeau, chiffres clés, sections, tableaux) → HTML simple pour DOSSIER XIII
function xiiiReportToHtml(html) {
    const E = XIII.esc, T = el => (el ? el.textContent : '').replace(/\s+/g, ' ').trim();
    // texte d'un titre composé de plusieurs morceaux (spans) : séparés par « · »
    const TT = el => !el ? '' : el.children.length ? [...el.childNodes].map(n => n.nodeType === 3 ? n.nodeValue : TT(n)).map(x => String(x).replace(/\s+/g, ' ').trim()).filter(Boolean).join(' · ') : T(el);
    const root = document.createElement('div'); root.innerHTML = html;
    root.querySelectorAll('.no-print, .rep-switch, .sh-sign, .sign, script, style, button, select, input, svg').forEach(e => e.remove());
    const out = [];
    const hero = root.querySelector('.sh-hero');
    if (hero) {
        const prod = hero.querySelector('.sh-prod'), brand = hero.querySelector('.sh-brand'), day = hero.querySelector('.sh-day');
        if (brand) out.push('<p><b>' + E(T(brand)) + '</b></p>');
        const band = hero.querySelector('.sh-band');
        if (band) { const extra = [...band.querySelectorAll(':scope > div > div')].filter(d => d !== brand && d !== prod).map(T).filter(Boolean); if (extra.length) out.push('<p>' + E(extra.join(' · ')) + '</p>'); }
        if (day && T(day)) out.push('<p>' + E([T(day.querySelector('b')), T(day.querySelector('span'))].filter(Boolean).join(' · ')) + '</p>');
        const keys = [...hero.querySelectorAll('.sh-key')];
        if (keys.length) out.push('<table><tr>' + keys.map(k => '<th>' + E(T(k.querySelector('span'))) + '</th>').join('') + '</tr><tr>' + keys.map(k => '<td>' + E(T(k.querySelector('b'))) + '</td>').join('') + '</tr></table>');
        const sub = [...hero.querySelectorAll('.sh-sub > span')].map(T).filter(Boolean);
        if (sub.length) out.push('<p>' + E(sub.join('   ·   ')) + '</p>');
    }
    const table = tbl => {
        const head = [...tbl.querySelectorAll('thead tr th')].map(T);
        const parts = []; let rows = [];
        const flush = () => { if (rows.length) parts.push('<table>' + (head.length ? '<tr>' + head.map(h => '<th>' + E(h) + '</th>').join('') + '</tr>' : '') + rows.join('') + '</table>'); rows = []; };
        tbl.querySelectorAll('tbody tr, :scope > tr').forEach(tr => {
            if (tr.classList.contains('case-h')) { flush(); parts.push('<p><b>' + E(TT(tr.children[0] || tr)) + '</b></p>'); return; }
            const cells = [...tr.children].map(T);
            if (cells.length === 1 && head.length > 1) { rows.push('<tr><td>' + E(cells[0]) + '</td>' + '<td></td>'.repeat(head.length - 1) + '</tr>'); return; }
            rows.push('<tr>' + cells.map(c => '<td>' + E(c) + '</td>').join('') + '</tr>');
        });
        flush();
        return parts.join('');
    };
    root.querySelectorAll('.sh-sec').forEach(sec => {
        const h = sec.querySelector('h3'); if (h) out.push('<h3>' + E(TT(h)) + '</h3>');
        const body = sec.querySelector('.sh-body') || sec;
        body.childNodes.forEach(n => {
            if (n.nodeType === 3) { const t = n.nodeValue.replace(/\s+/g, ' ').trim(); if (t) out.push('<p>' + E(t) + '</p>'); return; }
            if (n.nodeType !== 1 || n === h) return;
            if (n.tagName === 'TABLE') out.push(table(n));
            else if (n.tagName === 'UL' || n.tagName === 'OL') out.push('<ul>' + [...n.querySelectorAll('li')].map(li => '<li>' + E(T(li)) + '</li>').join('') + '</ul>');
            else { const tb = n.querySelector('table'); if (tb) out.push(table(tb)); else if (T(n)) out.push('<p>' + E(T(n)) + '</p>'); }
        });
    });
    const foot = root.querySelector('.sh-foot'); if (foot && T(foot)) out.push('<p><i>' + E(T(foot)) + '</i></p>');
    return out.join('\n');
}
