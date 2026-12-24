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
    const safe = s => String(s || 'document').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w\- ]+/g, ' ').trim().replace(/\s+/g, '_').slice(0, 80) || 'document';
    const dl = (blob, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000); };
    const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    return { put, get, del, all, chan, offer, toFileBlob, fromObject, id, safe, dl, esc };
})();
