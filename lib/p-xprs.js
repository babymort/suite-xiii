// =====================================================================
//  SUITE XIII — XPRS : 👥 présence en direct — qui est dans quel outil
//  Deux sources fusionnées : le Drive (battement toutes les 20 s, fiable) et XLIVE (signal instantané à
//  l'ouverture, au retour sur l'onglet, à la frappe, au départ). Affichage :
//   · accueil : avatars sur les cartes des outils ;  · Démarrer : « 🟢 En ligne maintenant » ;
//   · espace de travail (onglets) : avatars sur chaque onglet (l'outil envoie la liste à la fenêtre parente).
// =====================================================================
var XPRS = window.XPRS || (() => {
    let APP = '';
    const J = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null || (d != null && typeof d === 'object' && (typeof v !== 'object' || Array.isArray(v) !== Array.isArray(d))) ? d : v; } catch (e) { return d; } };
    const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const fold = x => String(x || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
    const cfg = () => { const c = J('xiii.drive', null); return c && c.url ? c : null; };
    const me = () => { try { if (typeof XDRIVE !== 'undefined' && XDRIVE.me) return XDRIVE.me(); } catch (e) { } const c = cfg(); return (c && c.me && c.me.name) || (J('xiii.deleg.me', {}) || {}).name || 'Moi'; };
    const TTL = 45000, LIVE = {}; // LIVE[app][id] = { by, ts, e, w }
    const col = n => { let h = 0; for (let i = 0; i < n.length; i++) h = (h * 31 + n.charCodeAt(i)) | 0; return 'hsl(' + (Math.abs(h) % 360) + ',60%,55%)'; }; // même couleur que la pastille de l'outil
    const ini = n => (String(n).trim().split(/\s+/).map(w => w[0] || '').join('').slice(0, 2) || '?').toUpperCase();
    const name = a => (typeof XLINKS !== 'undefined' && XLINKS.T[a] ? XLINKS.T[a][1] : String(a || '').toUpperCase());
    // ---------- état fusionné : { app: [ { by, e (modifie), w, ts } ] } — sans moi ----------
    function state() {
        const out = {}, now = Date.now(), mine = fold(me()), add = (a, x) => { if (!a || a === 'index' || !x || !x.by || now - (x.ts || 0) > TTL || fold(x.by) === mine) return; const L = out[a] = out[a] || [], o = L.find(y => fold(y.by) === fold(x.by)); const ed = x.e && now - x.e < TTL;
            if (o) { o.ts = Math.max(o.ts, x.ts); o.e = o.e || ed; o.w = o.w || x.w || ''; } else L.push({ by: String(x.by), ts: x.ts, e: !!ed, w: x.w || '' }); };
        let P = {}; try { P = (typeof XDRIVE !== 'undefined' && XDRIVE._pres && XDRIVE._pres()) || {}; } catch (e) { }
        Object.keys(P).forEach(a => Object.values(P[a] || {}).forEach(x => add(a, x)));
        Object.keys(LIVE).forEach(a => Object.values(LIVE[a]).forEach(x => add(a, x)));
        Object.keys(out).forEach(a => out[a].sort((x, y) => (y.e - x.e) || x.by.localeCompare(y.by)));
        return out;
    }
    // par personne : { by: [apps] }
    function people(S) { S = S || state(); const P = {}; Object.keys(S).forEach(a => S[a].forEach(x => { const o = P[x.by] = P[x.by] || { by: x.by, apps: [], e: false }; o.apps.push({ app: a, e: x.e, w: x.w }); o.e = o.e || x.e; })); return Object.values(P).sort((a, b) => a.by.localeCompare(b.by)); }
    function stack(L, max) { max = max || 3; return L.slice(0, max).map(x => '<i class="xprs-a' + (x.e ? ' ed' : '') + '" style="background:' + col(x.by) + '" title="' + esc(x.by + (x.w ? ' · ' + x.w : '') + (x.e ? ' · ✏️ modifie' : ' · 👁️ consulte')) + '">' + esc(ini(x.by)) + '</i>').join('') + (L.length > max ? '<i class="xprs-a more" title="' + esc(L.slice(max).map(x => x.by).join(', ')) + '">+' + (L.length - max) + '</i>' : ''); }
    // ---------- signal instantané ----------
    let lastSig = 0, lastIn = 0, sigEd = false;
    function send(bye) {
        if (!cfg() || typeof XLIVE === 'undefined' || !XLIVE.sig || APP === 'index') return; const now = Date.now(), ed = now - lastIn < 15000;
        if (!bye && now - lastSig < 12000 && ed === sigEd) return; lastSig = now; sigEd = ed;
        if (!XLIVE.sig({ k: bye ? 'bye' : 'here', app: APP, by: me(), e: ed ? now : 0, w: '' })) lastSig = 0; // pas encore relié : on réessaie au prochain passage
    }
    function onSig(p) {
        if (!p || !p.app || !p.from) return; const A = LIVE[p.app] = LIVE[p.app] || {};
        if (p.k === 'bye') delete A[p.from]; else A[p.from] = { by: p.by, ts: Date.now(), e: p.e ? Date.now() : 0, w: p.w || '' };
        if (p.k === 'hello') { lastSig = 0; send(); } // un nouvel arrivant demande qui est là
        paint();
    }
    // ---------- rendu ----------
    let raf = 0; function paint() { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; const S = state(); cards(S); start(S); parent(S); try { dispatchEvent(new CustomEvent('xiii-presence', { detail: S })); } catch (e) { } }); }
    function cards(S) {
        if (APP !== 'index') return; const appOf = a => ((a.getAttribute('href') || '').split(/[?#]/)[0].split('/').pop() || '').replace(/\.html$/, '');
        document.querySelectorAll('main a.card[href]').forEach(a => { const k = appOf(a), L = S[k] || []; let b = a.querySelector('.xprs-c');
            if (!L.length) { if (b) b.remove(); return; } if (!b) { b = document.createElement('span'); b.className = 'xprs-c'; if (getComputedStyle(a).position === 'static') a.style.position = 'relative'; a.appendChild(b); }
            const h = stack(L, 3); if (b.innerHTML !== h) b.innerHTML = h; b.title = L.map(x => x.by + (x.e ? ' (modifie)' : '')).join(', ') + ' : dans ' + name(k); });
    }
    function start(S) {
        const n = people(S).length, b = document.getElementById('xst-online'); if (b) b.textContent = n ? n + ' en ligne' : '';
        const box = document.getElementById('xprs-list'); if (box) box.innerHTML = listHtml(S);
    }
    function listHtml(S) {
        const P = people(S); if (!cfg()) return '<p class="xprs-e">Reliez le Drive d\'équipe pour voir qui travaille sur le projet.</p>';
        if (!P.length) return '<p class="xprs-e">Personne d\'autre dans les outils en ce moment.</p>';
        return P.map(p => '<div class="xprs-r"><i class="xprs-a' + (p.e ? ' ed' : '') + '" style="background:' + col(p.by) + '">' + esc(ini(p.by)) + '</i><div><b>' + esc(p.by) + '</b><span>' + p.apps.map(x => '<a href="' + esc(x.app) + '.html">' + (x.e ? '✏️ ' : '') + esc(name(x.app)) + (x.w ? ' <small>› ' + esc(x.w) + '</small>' : '') + '</a>').join('') + '</span></div></div>').join('');
    }
    // espace de travail : la fenêtre parente (onglets) reçoit l'état
    function parent(S) { try { if (window.parent && window.parent !== window) window.parent.postMessage({ xpres: S, ws: (typeof XWS !== 'undefined' && XWS.id) || 'main', at: Date.now() }, location.origin); } catch (e) { } }
    function css() {
        const s = document.createElement('style'); s.textContent = '.xprs-a{display:inline-grid;place-items:center;width:22px;height:22px;border-radius:50%;color:#fff;font:700 9.5px/1 system-ui,sans-serif;font-style:normal;border:2px solid var(--bg-panel,#252321);margin-left:-6px;text-shadow:0 1px 1px rgba(0,0,0,.4);box-sizing:border-box}.xprs-a:first-child{margin-left:0}.xprs-a.ed{box-shadow:0 0 0 2px #ff9800}.xprs-a.more{background:#555}' +
            '.xprs-c{position:absolute;left:10px;bottom:10px;z-index:4;display:flex;align-items:center;pointer-events:auto;animation:xprsIn .25s ease-out}@keyframes xprsIn{from{opacity:0;transform:scale(.7)}}' +
            '.xprs-r{display:flex;gap:9px;align-items:flex-start;padding:6px 2px}.xprs-r .xprs-a{width:28px;height:28px;font-size:11px;margin:0;flex:none}.xprs-r div{display:flex;flex-direction:column;gap:2px;min-width:0}.xprs-r b{font-size:13px}.xprs-r span{display:flex;flex-wrap:wrap;gap:4px}.xprs-r a{font-size:11.5px;padding:2px 7px;border-radius:8px;background:rgba(255,255,255,.07);color:inherit;text-decoration:none}.xprs-r a:hover{background:rgba(240,179,120,.2)}.xprs-r small{color:var(--text-dim,#aaa)}.xprs-e{font-size:12.5px;color:var(--text-dim,#999);margin:4px 0}';
        document.head.appendChild(s);
    }
    function init(app) {
        if (/[?&](xrun|xmodel|xvit)=/.test(location.search)) return; // cadres cachés (assistant, modèles, vitrine) : pas de présence
        APP = app; css();
        if (typeof XLIVE !== 'undefined' && XLIVE.onSig) XLIVE.onSig(onSig);
        addEventListener('xiii-pres', paint);
        if (app !== 'index') {
            ['keydown', 'input', 'pointerdown'].forEach(t => addEventListener(t, () => { lastIn = Date.now(); if (!sigEd) send(); }, { passive: true, capture: true }));
            document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { lastSig = 0; send(); } else send(true); });
            addEventListener('pagehide', () => send(true));
            setTimeout(() => { send(); if (typeof XLIVE !== 'undefined' && XLIVE.sig) XLIVE.sig({ k: 'hello', app: APP, by: me() }); }, 1500);
            setInterval(() => { if (document.visibilityState === 'visible') send(); }, 15000);
        } else setTimeout(() => { if (typeof XLIVE !== 'undefined' && XLIVE.sig && cfg()) XLIVE.sig({ k: 'hello', app: 'index', by: me() }); }, 2000);
        setInterval(paint, 10000); setTimeout(paint, 2500);
    }
    return { init, state, people, listHtml, stack, paint };
})();

XPRS.init(XIII_APP);
