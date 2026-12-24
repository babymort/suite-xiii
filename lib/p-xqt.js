// =====================================================================
//  SUITE XIII — XQT : 📲 transfert de fichiers PC ↔ téléphone par QR codes animés, SANS RÉSEAU
//  Principe repris de « airgapped-qr-code-transfer » (M. Ramachandran, licence MIT) : fichier compressé (gzip),
//  découpé en morceaux, affichés en suite de QR codes lus par la caméra. Version XIII plus fiable :
//  la suite tourne EN BOUCLE (on peut prendre le train en marche, les morceaux manqués repassent), chaque QR
//  porte l'identifiant du transfert et son numéro, une empreinte CRC32 vérifie le fichier reçu.
//  Envoi : XQT.send(file | {name, type, blob}) · Réception : XQT.scan() · Fichiers reçus : XQT.inbox()
// =====================================================================
var XQT = window.XQT || (() => {
    const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const QR = () => window.XQRS || (typeof XQR !== 'undefined' ? XQR : null);
    const toast = (m, ms) => { try { (window.XM && XM.toast ? XM.toast : window.toast)(m, ms || 3500); } catch (e) { } };
    const kb = n => n < 1024 ? n + ' o' : n < 1048576 ? Math.round(n / 1024) + ' Ko' : (n / 1048576).toFixed(1).replace('.', ',') + ' Mo';
    // ---------- outils binaires ----------
    const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return u => { let c = 0xFFFFFFFF; for (let i = 0; i < u.length; i++) c = t[(c ^ u[i]) & 255] ^ (c >>> 8); return ((c ^ 0xFFFFFFFF) >>> 0).toString(16); }; })();
    const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); };
    const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
    async function gz(u, inflate) { if (typeof CompressionStream === 'undefined') return null; const s = new Blob([u]).stream().pipeThrough(inflate ? new DecompressionStream('gzip') : new CompressionStream('gzip')); return new Uint8Array(await new Response(s).arrayBuffer()); }
    const css = `#xqt{position:fixed;inset:0;z-index:10500;background:#0d0d0f;color:#f2ede6;font:15px/1.4 -apple-system,"Segoe UI",Roboto,sans-serif;display:flex;flex-direction:column}#xqt *{box-sizing:border-box}
#xqt .h{display:flex;gap:8px;align-items:center;padding:max(10px,env(safe-area-inset-top)) 12px 10px;border-bottom:1px solid #2a2a30}#xqt .h b{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#xqt button{font:inherit;color:inherit;background:#26262b;border:1px solid #3a3a42;border-radius:12px;padding:9px 14px;cursor:pointer;min-height:44px}#xqt button.pr{background:#f0b378;color:#1d1b19;border-color:#f0b378;font-weight:700}
#xqt .m{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:12px;overflow:auto;position:relative}#xqt canvas.q{background:#fff;padding:14px;border-radius:12px;image-rendering:pixelated;max-width:min(92vw,78vh);max-height:min(92vw,78vh)}
#xqt .s{color:#a39b91;font-size:13px;text-align:center}#xqt .row{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;align-items:center}#xqt select,#xqt input[type=range]{font:inherit;color:inherit;background:#1d1d22;border:1px solid #3a3a42;border-radius:10px;padding:6px 8px}
#xqt video{width:100%;max-width:560px;max-height:58vh;object-fit:cover;border-radius:14px;background:#000}#xqt .vf{position:relative;width:100%;max-width:560px}#xqt .vf i{position:absolute;inset:12%;border:3px solid #ff8a1e;border-radius:14px}
#xqt .grid{display:flex;flex-wrap:wrap;gap:2px;max-width:560px;justify-content:center}#xqt .grid span{width:9px;height:9px;border-radius:2px;background:#3a3a42}#xqt .grid span.ok{background:#66bb6a}
#xqt .bar{height:10px;width:100%;max-width:560px;background:#26262b;border-radius:99px;overflow:hidden}#xqt .bar i{display:block;height:100%;background:#66bb6a;transition:width .2s}
#xqt .f{display:flex;gap:10px;align-items:center;width:100%;max-width:560px;padding:10px;border:1px solid #2a2a30;border-radius:12px;margin-bottom:6px}#xqt .f span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis}`;
    function shell(title) {
        if (!document.getElementById('xqt-css')) { const s = document.createElement('style'); s.id = 'xqt-css'; s.textContent = css; document.head.appendChild(s); }
        close(); const o = document.createElement('div'); o.id = 'xqt'; o.innerHTML = '<div class="h"><button data-x>✕</button><b>' + esc(title) + '</b></div><div class="m"></div>'; document.body.appendChild(o);
        o.querySelector('[data-x]').onclick = close; return o.querySelector('.m');
    }
    let stopFn = null;
    function close() { if (stopFn) { try { stopFn(); } catch (e) { } stopFn = null; } const o = document.getElementById('xqt'); if (o) o.remove(); }
    // =================================================================
    //  ENVOI
    // =================================================================
    const SIZES = [['Rapide (gros QR)', 1100], ['Normal', 700], ['Robuste (petits QR)', 380]];
    async function send(src) {
        if (!QR()) { toast('⚠️ Générateur de QR indisponible'); return; }
        if (!src) { const i = document.createElement('input'); i.type = 'file'; i.onchange = () => i.files[0] && send(i.files[0]); i.click(); return; }
        const blob = src.blob || src, name = src.name || 'fichier', type = src.type || blob.type || 'application/octet-stream';
        const raw = new Uint8Array(await blob.arrayBuffer()); let z = 0, data = raw; try { const c = await gz(raw); if (c && c.length < raw.length * 0.95) { data = c; z = 1; } } catch (e) { }
        const meta = { n: name, t: type, s: raw.length, c: CRC(raw), z }; let sid = '';
        let size = 700, fps = 8, chunks = [], timer = 0, k = 0, turns = 0;
        const m = shell('📲 Envoi : ' + name);
        const cut = () => { chunks = []; for (let i = 0; i < data.length; i += size) chunks.push(b64(data.subarray(i, i + size))); };
        const frame = i => i < 0 ? 'XQT1:' + sid + ':M:' + chunks.length + ':' + b64(new TextEncoder().encode(JSON.stringify(meta))) : 'XQT1:' + sid + ':' + i + ':' + chunks.length + ':' + chunks[i];
        m.innerHTML = '<canvas class="q"></canvas><div class="s" id="xq-s"></div><div class="row"><label>Vitesse <input type="range" id="xq-f" min="2" max="15" value="' + fps + '"></label><select id="xq-z">' + SIZES.map(s => '<option value="' + s[1] + '"' + (s[1] === size ? ' selected' : '') + '>' + s[0] + '</option>').join('') + '</select></div><div class="s">Sur le téléphone : SUITE XIII › Accueil › 📷 Scanner, visez cet écran. La suite tourne en boucle jusqu\'à ce que tout soit reçu ; aucun réseau n\'est utilisé.</div>';
        const cv = m.querySelector('canvas'), g = cv.getContext('2d');
        const draw = txt => { const q = QR().make(txt, 'L'); if (!q) return; const sc = Math.max(2, Math.floor(Math.min(innerWidth * 0.9, innerHeight * 0.72) / q.size)); cv.width = cv.height = q.size * sc; g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.fillStyle = '#000'; for (let y = 0; y < q.size; y++) for (let x = 0; x < q.size; x++) if (q.get(x, y)) g.fillRect(x * sc, y * sc, sc, sc); };
        const loop = () => { const n = chunks.length, i = k % (n + Math.ceil(n / 8)); const mi = Math.floor(i / 9), isMeta = i % 9 === 0; const idx = isMeta ? -1 : Math.min(n - 1, i - mi - 1); draw(frame(idx)); if (!isMeta && idx === n - 1) turns++; k++;
            const st = document.getElementById('xq-s'); if (st) st.textContent = kb(raw.length) + (z ? ' (compressé ' + kb(data.length) + ')' : '') + ' · ' + n + ' QR · tour ' + (turns + 1) + ' · ' + (isMeta ? 'en-tête' : (idx + 1) + ' / ' + n); };
        const run = () => { clearInterval(timer); sid = Math.random().toString(36).slice(2, 8); cut(); k = 0; turns = 0; timer = setInterval(loop, 1000 / fps); loop(); };
        m.querySelector('#xq-f').oninput = e => { fps = +e.target.value; clearInterval(timer); timer = setInterval(loop, 1000 / fps); };
        m.querySelector('#xq-z').onchange = e => { size = +e.target.value; run(); };
        stopFn = () => clearInterval(timer); run();
    }
    const sendText = (name, text, type) => send({ name, type: type || 'application/json', blob: new Blob([text], { type: type || 'application/json' }) });
    // =================================================================
    //  RÉCEPTION
    // =================================================================
    let jsqrP = null;
    const loadJsQR = () => jsqrP || (jsqrP = new Promise((ok, ko) => { if (window.jsQR) return ok(window.jsQR); const U = ['https://cdnjs.cloudflare.com/ajax/libs/jsQR/1.4.0/jsQR.min.js', 'https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js']; let i = 0; const nx = () => { if (i >= U.length) { jsqrP = null; return ko(new Error('Lecteur de QR indisponible : ouvrez une fois cette page en ligne, ou utilisez Chrome (Android)')); } const s = document.createElement('script'); s.src = U[i++]; s.onload = () => ok(window.jsQR); s.onerror = nx; document.head.appendChild(s); }; nx(); }));
    async function detector() {
        if ('BarcodeDetector' in window) { try { const f = await BarcodeDetector.getSupportedFormats(); if (f.includes('qr_code')) { const d = new BarcodeDetector({ formats: ['qr_code'] }); return async v => (await d.detect(v)).map(x => x.rawValue); } } catch (e) { } }
        const J = await loadJsQR(), c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true });
        return async v => { const k = Math.min(1, 900 / Math.max(v.videoWidth, v.videoHeight)); c.width = Math.round(v.videoWidth * k); c.height = Math.round(v.videoHeight * k); g.drawImage(v, 0, 0, c.width, c.height); const r = J(g.getImageData(0, 0, c.width, c.height).data, c.width, c.height, { inversionAttempts: 'dontInvert' }); return r ? [r.data] : []; };
    }
    async function scan(onText) {
        const m = shell('📷 Scanner');
        m.innerHTML = '<div class="vf"><video playsinline muted></video><i></i></div><div class="bar"><i style="width:0"></i></div><div class="s" id="xq-st">Visez le QR code (ou la suite de QR animés) affiché sur l\'ordinateur.</div><div class="grid"></div>';
        const v = m.querySelector('video'); let stream = null, alive = true, S = null;
        stopFn = () => { alive = false; if (stream) stream.getTracks().forEach(t => t.stop()); };
        try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 } }, audio: false }); v.srcObject = stream; await v.play(); }
        catch (e) { m.querySelector('#xq-st').textContent = '⚠️ Caméra inaccessible : autorisez la caméra pour ce site.'; return; }
        let det; try { det = await detector(); } catch (e) { m.querySelector('#xq-st').textContent = '⚠️ ' + e.message; return; }
        const st = m.querySelector('#xq-st'), bar = m.querySelector('.bar i'), grid = m.querySelector('.grid');
        const paint = () => { const got = S.parts.filter(Boolean).length; bar.style.width = Math.round(got / S.n * 100) + '%'; st.textContent = (S.meta ? S.meta.n + ' · ' : '') + got + ' / ' + S.n + ' morceaux' + (got < S.n ? ' : gardez le téléphone pointé, les manquants repassent' : ''); if (S.n <= 600) { if (grid.children.length !== S.n) grid.innerHTML = '<span></span>'.repeat(S.n); S.parts.forEach((p, i) => { if (p) grid.children[i].className = 'ok'; }); } };
        const tick = async () => {
            if (!alive) return;
            if (v.readyState >= 2) { let L = []; try { L = await det(v); } catch (e) { }
                for (const t of L) {
                    const mm = /^XQT1:(\w+):(M|\d+):(\d+):(.*)$/s.exec(t);
                    if (!mm) { if (!S) { stopFn(); close(); if (onText) onText(t); else plain(t); return; } continue; }
                    const [, sid, i, n] = mm, body = mm[4];
                    if (!S || S.sid !== sid || S.n !== +n) { S = { sid, n: +n, parts: new Array(+n).fill(null), meta: null }; try { navigator.vibrate && navigator.vibrate(30); } catch (e) { } }
                    if (i === 'M') { if (!S.meta) { try { S.meta = JSON.parse(new TextDecoder().decode(unb64(body))); } catch (e) { } } } else if (!S.parts[+i]) S.parts[+i] = body;
                    paint();
                    if (S.meta && S.parts.every(Boolean)) { stopFn(); await finish(S, m); return; }
                } }
            setTimeout(tick, 70);
        };
        tick();
    }
    async function finish(S, m) {
        try {
            const bin = S.parts.map(unb64), tot = bin.reduce((a, u) => a + u.length, 0), all = new Uint8Array(tot); let o = 0; bin.forEach(u => { all.set(u, o); o += u.length; });
            const raw = S.meta.z ? await gz(all, true) : all; if (!raw) throw new Error('Décompression impossible sur ce navigateur');
            if (CRC(raw) !== S.meta.c) throw new Error('Fichier altéré (empreinte différente) : relancez le scan');
            try { navigator.vibrate && navigator.vibrate([60, 40, 60]); } catch (e) { }
            const rec = { id: 'f' + Date.now(), name: S.meta.n, type: S.meta.t, size: raw.length, at: Date.now(), blob: new Blob([raw], { type: S.meta.t }) };
            await save(rec); result(rec, m);
        } catch (e) { m.innerHTML = '<div class="s">⚠️ ' + esc(e.message) + '</div><button class="pr" id="xq-r">↻ Recommencer</button>'; m.querySelector('#xq-r').onclick = () => scan(); }
    }
    function plain(t) { const m = shell('📷 QR code lu'); const url = /^https?:\/\//i.test(t);
        m.innerHTML = '<div class="s" style="word-break:break-all;max-width:560px;color:#f2ede6">' + esc(t.slice(0, 600)) + '</div><div class="row">' + (url ? '<button class="pr" id="xq-o">↗ Ouvrir le lien</button>' : '') + '<button id="xq-c">📋 Copier</button><button id="xq-a">📷 Scanner encore</button></div>';
        if (url) m.querySelector('#xq-o').onclick = () => { location.href = t; }; m.querySelector('#xq-c').onclick = () => { try { navigator.clipboard.writeText(t); toast('📋 Copié'); } catch (e) { } }; m.querySelector('#xq-a').onclick = () => scan(); }
    // fichier SUITE XIII (projet) → outil à ouvrir
    async function xiiiApp(rec) { if (!/json/i.test(rec.type) && !/\.json$/i.test(rec.name)) return null; try { const j = JSON.parse(await rec.blob.text()); if (j && j.format === 'xiii-mobile' && j.app) return j.app; if (j && j.app && typeof j.app === 'string' && /^[a-z]+$/.test(j.app)) return j.app; } catch (e) { } return null; }
    async function result(rec, m) {
        const app = await xiiiApp(rec), phone = /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
        m.innerHTML = '<div style="font-size:46px">✅</div><div><b>' + esc(rec.name) + '</b></div><div class="s">' + kb(rec.size) + ' reçus sans réseau · rangé dans « 📁 Fichiers reçus »</div><div class="row">' + (app ? '<button class="pr" id="xq-app">📲 Ouvrir dans ' + esc(app.toUpperCase()) + '</button>' : '<button class="pr" id="xq-o">👁 Ouvrir</button>') + '<button id="xq-d">💾 Enregistrer</button><button id="xq-a">📷 Autre transfert</button></div>';
        const u = URL.createObjectURL(rec.blob);
        if (app) m.querySelector('#xq-app').onclick = async () => { try { localStorage.setItem('xiii.qrx.pending', await rec.blob.text()); } catch (e) { toast('⚠️ Fichier trop gros pour l\'ouverture directe : enregistrez-le puis importez-le'); return; } location.href = app + (phone ? '-m' : '') + '.html#qrx'; };
        else m.querySelector('#xq-o').onclick = () => { const w = window.open(u, '_blank'); if (!w) location.href = u; };
        m.querySelector('#xq-d').onclick = () => { const a = document.createElement('a'); a.href = u; a.download = rec.name; document.body.appendChild(a); a.click(); a.remove(); };
        m.querySelector('#xq-a').onclick = () => scan();
    }
    // ---------- fichiers reçus (IndexedDB : consultables hors ligne) ----------
    let dbp = null;
    const idb = () => dbp || (dbp = new Promise((ok, ko) => { const r = indexedDB.open('xiii-qrx', 1); r.onupgradeneeded = () => r.result.createObjectStore('f', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error); }));
    const store = async (mode, fn) => { const d = await idb(); return new Promise((ok, ko) => { const t = d.transaction('f', mode), r = fn(t.objectStore('f')); t.oncomplete = () => ok(r && r.result); t.onerror = () => ko(t.error); }); };
    const save = rec => store('readwrite', s => s.put(rec)).then(async () => { const L = await list(); for (const x of L.slice(30)) await del(x.id); });
    const list = () => store('readonly', s => s.getAll()).then(L => (L || []).sort((a, b) => b.at - a.at)).catch(() => []);
    const del = id => store('readwrite', s => s.delete(id));
    async function inbox() {
        const m = shell('📁 Fichiers reçus'), L = await list();
        m.style.justifyContent = 'flex-start';
        m.innerHTML = (L.length ? L.map(r => '<div class="f" data-id="' + r.id + '"><span><b>' + esc(r.name) + '</b><br><small class="s">' + kb(r.size) + ' · ' + new Date(r.at).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) + '</small></span><button data-o>Ouvrir</button><button data-d>🗑</button></div>').join('') : '<div class="s">Aucun fichier reçu. Sur l\'ordinateur : « 📲 Transfert QR » ; ici : « 📷 Scanner ».</div>') + '<button class="pr" id="xq-sc">📷 Scanner</button>';
        m.querySelectorAll('.f').forEach(d => { const r = L.find(x => x.id === d.dataset.id); d.querySelector('[data-o]').onclick = () => result(r, m); d.querySelector('[data-d]').onclick = async () => { await del(r.id); inbox(); }; });
        m.querySelector('#xq-sc').onclick = () => scan();
    }
    function menu() { const m = shell('📲 Transfert QR (sans réseau)'); m.innerHTML = '<div class="s" style="max-width:520px">Passez un fichier (PDF d\'un plan au sol, synoptique, dossier, projet SUITE XIII…) de l\'ordinateur au téléphone, ou l\'inverse, avec une suite de QR codes animés : aucun réseau, aucun câble.</div><button class="pr" id="xq-s">📤 Envoyer un fichier…</button><button id="xq-r">📷 Recevoir (scanner)</button><button id="xq-i">📁 Fichiers reçus</button>'; m.querySelector('#xq-s').onclick = () => send(); m.querySelector('#xq-r').onclick = () => scan(); m.querySelector('#xq-i').onclick = () => inbox(); }
    // bouton sur la page d'accueil (ordinateur)
    (function mount() { if (!/(^|\/)(index\.html)?$/.test(location.pathname)) return; const go = () => { const ref = document.getElementById('xp-btn'), bar = document.querySelector('#top-bar .bar-right'); if (!bar || document.getElementById('xqt-btn')) return !!document.getElementById('xqt-btn'); const b = document.createElement('button'); b.id = 'xqt-btn'; b.title = 'Transfert QR : envoyer un PDF, un plan au sol ou un synoptique au téléphone sans réseau (suite de QR codes animés)'; b.innerHTML = '<span>📲</span><span>Transfert QR</span>'; b.onclick = menu; if (ref) ref.after(b); else bar.prepend(b); return true; }; let n = 0; const t = setInterval(() => { if (go() || ++n > 40) clearInterval(t); }, 250); })();
    const api = { send, sendText, scan, inbox, close, list, CRC, menu };
    window.XQT = api; return api;
})();
