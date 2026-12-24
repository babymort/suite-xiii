// =====================================================================
//  SUITE XIII — XNDI : accès au module NDI XIII (installé une fois sur l'ordinateur, partagé par tous les outils)
//  XNDI.probe()  → Promise<{ ok, app, version, runtime, bundled, tools… } | { ok:false }>   (http://127.0.0.1:8787/__xiii)
//  XNDI.sender({ app, name, w, h, fps, audio }) → { frame(canvas|ImageData), audio(Float32Array entrelacé 48 kHz stéréo), close(), st }
//  XNDI.ZIP : adresse du module à télécharger
// =====================================================================
const XNDI = (() => {
    const PORT = () => { try { return +(localStorage.getItem('xiii.ndi.port')) || 8787; } catch (e) { return 8787; } }, BASE = () => 'http://127.0.0.1:' + PORT();
    let last = null, lastT = 0;
    async function probe(force) {
        if (!force && last && Date.now() - lastT < 8000) return last;
        try { const c = new AbortController(), t = setTimeout(() => c.abort(), 1200); const r = await fetch(BASE() + '/__xiii', { signal: c.signal, cache: 'no-store' }); clearTimeout(t); const j = await r.json(); last = Object.assign({ ok: !!j.xiii && j.app === 'NDI XIII' }, j); if (!last.ok && j.relay) last.old = true; }
        catch (e) { last = { ok: false }; }
        lastT = Date.now(); return last;
    }
    function sender(o) {
        const S = { st: 'connexion…', conns: 0, fps: 0, onstate: null, open: false };
        let ws, cv = null, cx = null, closed = false, t0 = 0;
        const fire = () => { try { S.onstate && S.onstate(S); } catch (e) { } };
        const go = () => {
            if (closed) return; ws = new WebSocket('ws://127.0.0.1:' + PORT() + '/__ndi/send?app=' + encodeURIComponent(o.app || 'XIII')); ws.binaryType = 'arraybuffer';
            ws.onopen = () => { S.open = true; ws.send(JSON.stringify({ k: 'open', name: o.name, w: o.w, h: o.h, fps: String(o.fps || 25), audio: !!o.audio, rate: o.rate || 48000 })); };
            ws.onmessage = e => { if (typeof e.data !== 'string') return; try { const m = JSON.parse(e.data); if (m.k === 'st') { S.st = m.st; S.conns = m.conns || 0; S.fps = m.fps || 0; if (m.runtime === false) S.st = 'runtime NDI absent'; fire(); } } catch (x) { } };
            ws.onclose = () => { S.open = false; if (closed) return; S.st = 'module NDI XIII injoignable : nouvel essai…'; fire(); setTimeout(go, 3000); };
            ws.onerror = () => { };
        };
        go();
        // lecture GPU asynchrone (WebCodecs VideoFrame.copyTo) : bien plus rapide que getImageData, ne bloque pas le rendu
        let busy = false, vfOK = typeof VideoFrame !== 'undefined', oc = null, ox = null;
        S.frameGPU = async src => {
            if (busy || !S.open || S.st !== 'ok' || ws.bufferedAmount > o.w * o.h * 8) return false; busy = true;
            try {
                if (!oc) { oc = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(o.w, o.h) : Object.assign(document.createElement('canvas'), { width: o.w, height: o.h }); ox = oc.getContext('2d', { alpha: false }); }
                ox.drawImage(src, 0, 0, o.w, o.h); const vf = new VideoFrame(oc, { timestamp: Math.round(performance.now() * 1000) });
                try { const f = vf.format, n = vf.allocationSize(), b = new Uint8Array(1 + n); await vf.copyTo(b.subarray(1)); if (n !== o.w * o.h * 4 || !/^(RGBA|RGBX|BGRA|BGRX)$/.test(f)) throw new Error('format ' + f); b[0] = /^BGR/.test(f) ? 66 : 86; if (ws.readyState === 1) ws.send(b.buffer); }
                finally { vf.close(); }
                return true;
            } catch (e) { vfOK = false; return false; } finally { busy = false; }
        };
        S.gpu = () => vfOK;
        S.frame = src => { if (vfOK) { S.frameGPU(src); return true; }
            if (!S.open || S.st !== 'ok' || ws.bufferedAmount > o.w * o.h * 8) return false; let id;
            if (src instanceof ImageData) id = src; else { if (!cv) { cv = document.createElement('canvas'); cv.width = o.w; cv.height = o.h; cx = cv.getContext('2d', { willReadFrequently: true }); } cx.clearRect(0, 0, o.w, o.h); cx.drawImage(src, 0, 0, o.w, o.h); id = cx.getImageData(0, 0, o.w, o.h); }
            const b = new Uint8Array(1 + id.data.length); b[0] = 86; b.set(id.data, 1); ws.send(b.buffer); return true;
        };
        S.audio = f32 => { if (!S.open || S.st !== 'ok' || !o.audio) return; const b = new Uint8Array(1 + f32.byteLength); b[0] = 65; b.set(new Uint8Array(f32.buffer, f32.byteOffset, f32.byteLength), 1); ws.send(b.buffer); };
        S.close = () => { closed = true; try { ws.close(); } catch (e) { } };
        return S;
    }
    // 📡 diffusion RTMP / SRT : le module reçoit le flux MediaRecorder et le pousse avec ffmpeg
    function stream(o) {
        const S = { st: 'connexion au module…', kbps: 0, time: '', err: '', onstate: null, open: false }; let ws, closed = false;
        const fire = () => { try { S.onstate && S.onstate(S); } catch (e) { } };
        ws = new WebSocket('ws://127.0.0.1:' + PORT() + '/__stream?app=' + encodeURIComponent(o.app || 'XIII')); ws.binaryType = 'arraybuffer';
        ws.onopen = () => { S.open = true; ws.send(JSON.stringify({ k: 'open', url: o.url, key: o.key, vb: o.vb, fps: o.fps, mode: o.mode })); };
        ws.onmessage = e => { if (typeof e.data !== 'string') return; try { const m = JSON.parse(e.data); if (m.k === 'st') { Object.assign(S, { st: m.st, kbps: m.kbps || 0, time: m.time || '', err: m.err || '' }); fire(); } } catch (x) { } };
        ws.onclose = () => { S.open = false; if (!closed) { S.st = 'module NDI XIII injoignable'; fire(); } };
        S.push = blob => { if (S.open && ws.readyState === 1) blob.arrayBuffer().then(b => ws.send(b)); };
        S.close = () => { closed = true; try { ws.close(); } catch (e) { } };
        return S;
    }
    // 🕹️ caméras PTZ : commande envoyée au module, qui parle VISCA / HTTP à la caméra
    async function ptz(q) { try { const r = await fetch(BASE() + '/__ptz', { method: 'POST', body: JSON.stringify(q) }); return await r.json(); } catch (e) { return { ok: false, err: 'module NDI XIII injoignable' }; } }
    return { probe, sender, stream, ptz, ZIP: 'ndi-xiii.zip', base: BASE };
})();
