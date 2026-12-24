// =====================================================================
//  SUITE XIII — XPUB : 🌐 lien public toujours à jour (lecture seule) pour n'importe quel outil
//  Le Master publie l'outil sur le ☁️ Drive du projet ; chaque modification est republiée automatiquement.
//  Toute personne ayant le lien (sans compte ni invitation) ouvre l'outil en lecture seule, mis à jour toutes les
//  minutes : planning PLANNO, casting CASTO, navettes TRANSPORTO, conducteur RUNO / CONDUCO, parc MATOS…
//  Côté visiteur, ses propres données de l'outil sont mises de côté pendant la consultation puis restaurées.
// =====================================================================
const XPUB = (() => {
    const J = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null || (d != null && typeof d === 'object' && (typeof v !== 'object' || Array.isArray(v) !== Array.isArray(d))) ? d : v; } catch (e) { return d; } };
    const say = m => { try { toast(m); } catch (e) { } };
    const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const K = 'xiii.pub', BAK = 'xiii.pub.bak', SS = 'xiii.pub.on';
    let APP = '', KEYS = [], BLOCK = false; const ST0 = Storage.prototype.setItem, RM0 = Storage.prototype.removeItem;
    const wset = (k, v) => ST0.call(localStorage, k, v), wrm = k => RM0.call(localStorage, k);
    function guard() { if (guard.on) return; guard.on = 1; Storage.prototype.setItem = function (key, v) { if (BLOCK && this === localStorage && KEYS.indexOf(key) > -1) return; return ST0.apply(this, arguments); }; Storage.prototype.removeItem = function (key) { if (BLOCK && this === localStorage && KEYS.indexOf(key) > -1) return; return RM0.apply(this, arguments); }; }
    const drv = () => { const c = J('xiii.drive', null); return c && c.url ? c : null; };
    const admin = () => { const c = drv(); return c && c.code && !c.tok; };
    async function call(a, p, url) { const c = drv(), u = url || (c && c.url); const r = await fetch(u, { method: 'POST', body: JSON.stringify(Object.assign({ a }, url ? {} : { code: c.code, by: (c.me && c.me.name) || 'Master' }, p || {})) }); return r.json(); }
    const rnd = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), b => 'abcdefghijkmnpqrstuvwxyz23456789'[b % 32]).join('');
    const grab = () => { const o = {}; KEYS.forEach(k => { const v = localStorage.getItem(k); if (v != null) o[k] = v; }); return o; };
    const sig = o => { let h = 0; const s = JSON.stringify(o); for (let i = 0; i < s.length; i += 7) h = (h * 31 + s.charCodeAt(i)) | 0; return s.length + ':' + h; };
    const me = () => (J(K, {})[APP] || null);
    const setMe = v => { const a = J(K, {}); if (v) a[APP] = v; else delete a[APP]; try { localStorage.setItem(K, JSON.stringify(a)); } catch (e) { } };
    const link = m => location.href.split('#')[0].split('?')[0] + '#pub=' + encodeURIComponent(drv().url) + '&k=' + m.k;
    // ---------- Master : publier ----------
    let busy = false;
    async function publish(force) {
        const m = me(); if (!m || !m.on || !admin() || busy) return null; const data = grab(), sg = sig(data); if (!force && sg === m.sig) return { same: true };
        busy = true;
        try {
            const g = await call('get', { app: 'pub_live', since: -1 }); if (!g.ok) return g; let live = {}; try { live = JSON.parse((g.data || {}).live || '{}'); } catch (e) { }
            const F = live[m.k] || { rev: 0 }, rev = (F.rev || 0) + 1, label = (document.title || APP).split(' - ')[0];
            live[m.k] = { app: APP, rev, ts: Date.now(), label, data };
            const r = await call('put', { app: 'pub_live', base: g.rev || 0, data: { live: JSON.stringify(live) }, sum: '🌐 ' + label + ' publié (v' + rev + ')' });
            if (r.ok) setMe(Object.assign(m, { sig: sg, rev, ts: Date.now() })); return r;
        } catch (e) { return { ok: false, err: 'net' }; } finally { busy = false; }
    }
    async function unpublish(m) { try { const g = await call('get', { app: 'pub_live', since: -1 }); const live = JSON.parse((g.data || {}).live || '{}'); if (live[m.k]) { live[m.k] = { off: true, app: APP }; await call('put', { app: 'pub_live', base: g.rev || 0, data: { live: JSON.stringify(live) }, sum: '🌐 lien public retiré' }); } } catch (e) { } }
    async function panel() {
        let o = document.getElementById('xpb-ov'); if (o) o.remove(); o = document.createElement('div'); o.id = 'xpb-ov'; document.body.appendChild(o);
        const m = me(), x = '<span class="xpb-x">✕</span>';
        if (!drv()) o.innerHTML = '<div class="xpb-box"><h3>🌐 Lien public' + x + '</h3><p>Le lien public passe par le <b>☁️ Drive du projet</b> : reliez d\'abord votre Google Drive.</p><a class="xpb-ok" href="drive.html" target="_blank">☁️ Relier le Drive</a></div>';
        else if (!admin()) o.innerHTML = '<div class="xpb-box"><h3>🌐 Lien public' + x + '</h3><p>Seul le Master publie un lien public.</p></div>';
        else o.innerHTML = '<div class="xpb-box"><h3>🌐 Lien public toujours à jour' + x + '</h3><p class="xpb-h">Toute personne qui a le lien voit cet outil <b>en lecture seule</b>, sans compte ni invitation, et sa page se met à jour toute seule (toutes les minutes) quand vous modifiez quelque chose ici. Idéal pour le planning, les navettes, le casting ou le conducteur.</p>' +
            '<label class="xpb-sw"><input type="checkbox" id="xpb-on"' + (m && m.on ? ' checked' : '') + '> Publier cet outil en lecture</label>' +
            (m && m.on ? '<p class="xpb-s">' + (m.rev ? '🟢 Version ' + m.rev + ' publiée · ' + new Date(m.ts).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '⏳ Publication…') + '</p><div class="xpb-l"><input readonly value="' + esc(link(m)) + '"><button id="xpb-cp">📋 Copier</button><button id="xpb-ml">✉️ E-mail</button></div><p class="xpb-h">Republication automatique quelques secondes après chaque modification. Décochez pour retirer le lien (il affichera « plus publié »).</p>' : '') + '</div>';
        o.querySelector('.xpb-x').onclick = () => o.remove(); o.addEventListener('mousedown', e => { if (e.target === o) o.remove(); });
        const on = o.querySelector('#xpb-on'); if (on) on.onchange = async () => { if (on.checked) { setMe({ on: true, k: (m && m.k) || rnd() }); const r = await publish(true); if (r && r.ok === false) say('🌐 Publication impossible : ' + (r.err === 'action' || r.err === 'app' ? 'script Google à mettre à jour (v8)' : r.err)); } else if (m) { await unpublish(m); setMe(Object.assign(m, { on: false })); } chip(); panel(); };
        const cp = o.querySelector('#xpb-cp'); if (cp) cp.onclick = () => { try { navigator.clipboard.writeText(link(me())); say('📋 Lien copié'); } catch (e) { } };
        const ml = o.querySelector('#xpb-ml'); if (ml) ml.onclick = () => { location.href = 'mailto:?subject=' + encodeURIComponent((document.title || '').split(' - ')[0] + ' : lien toujours à jour') + '&body=' + encodeURIComponent('Bonjour,\n\nVoici le lien, toujours à jour (lecture seule) :\n' + link(me()) + '\n'); };
    }
    function chip() { ['xpb-btn', 'xsh-btn'].forEach(id => { const b = document.getElementById(id); if (b) b.classList.toggle('xpb-live', !!(me() && me().on)); }); }
    function shareMenu(e, btn) {
        e.stopPropagation(); let m = document.getElementById('xb-menu'); if (m) { m.remove(); return; }
        const r = btn.getBoundingClientRect(), on = !!(me() && me().on); m = document.createElement('div'); m.id = 'xb-menu';
        m.style.cssText = 'position:fixed;z-index:2147483001;top:' + (r.bottom + 6) + 'px;left:' + Math.max(8, Math.min(innerWidth - 310, r.left - 120)) + 'px';
        m.innerHTML = '<b>🔗 Partager</b><p>Envoyer dans la suite, ou partager en lecture seule, sans compte.</p>' + (document.getElementById('xgt-btn') ? '<button data-a="gate"><span>📤</span><span><b>Envoyer vers un outil ou DOSSIER</b><small>Vers Suite XIII : planning, devis, feuille de service, dossier de production…</small></span></button>' : '') +
            '<button data-a="snap"><span>📸</span><span><b>Lien instantané</b><small>L\'état actuel, figé : lien, QR code ou page autonome. Rien n\'est mis en ligne.</small></span></button>' +
            '<button data-a="one"><span>🎯</span><span><b>Une seule vue</b><small>Cet onglet, cette journée ou ce plan, sans le reste de l\'outil : lien, ou autorisation précise d\'un membre.</small></span></button>' + '<button data-a="pub"><span>🌐</span><span><b>Lien public toujours à jour' + (on ? ' · <span style="color:#81c784">● publié</span>' : '') + '</b><small>Se met à jour à chaque modification, via le ☁️ Drive du projet.</small></span></button>' +
            (window.XJOIN && XJOIN.can() ? '<p style="margin-top:8px">Équipe, avec le ☁️ Drive :</p><button data-a="join"><span>📲</span><span><b>Connecter par QR code</b><small>Une personne, un secteur ou votre téléphone : relié au projet en un geste.</small></span></button>' : '');
        document.body.appendChild(m);
        { const gt = m.querySelector('[data-a=gate]'); if (gt) gt.onclick = () => { m.remove(); const g = document.getElementById('xgt-btn'); if (g) g.click(); }; }
        m.querySelector('[data-a=snap]').onclick = () => { m.remove(); if (typeof XSHARE !== 'undefined') XSHARE.open(); };
        m.querySelector('[data-a=pub]').onclick = () => { m.remove(); panel(); };
        m.querySelector('[data-a=one]').onclick = () => { m.remove(); if (window.XSCOPE) XSCOPE.panel(); };
        const jn = m.querySelector('[data-a=join]'); if (jn) jn.onclick = () => { m.remove(); XJOIN.open(); };
        setTimeout(() => document.addEventListener('click', function off(ev) { if (!ev.target.closest('#xb-menu')) { m.remove(); document.removeEventListener('click', off); } }), 0);
    }
    // ---------- Visiteur : lecture ----------
    function restore() { const b = J(BAK, null); if (!b) return false; Object.keys(b).forEach(k => { try { if (b[k] == null) wrm(k); else wset(k, b[k]); } catch (e) { } }); try { wrm(BAK); sessionStorage.removeItem(SS); } catch (e) { } return true; }
    function loadPub(url, k, G) { guard(); if (!J(BAK, null)) { const b = {}; KEYS.forEach(x => b[x] = localStorage.getItem(x)); wset(BAK, JSON.stringify(b)); } KEYS.forEach(x => { if (G.data && G.data[x] != null) wset(x, G.data[x]); else wrm(x); }); BLOCK = true; sessionStorage.setItem(SS, JSON.stringify({ k, rev: G.rev, ts: G.ts, label: G.label })); location.reload(); }
    async function viewer(url, k) {
        let S = null; try { S = JSON.parse(sessionStorage.getItem(SS) || 'null'); } catch (e) { }
        if (!S || S.k !== k) { let G; try { G = await call('pub_get', { k }, url); } catch (e) { say('⚠️ Lien public injoignable (réseau)'); return; } if (!G.ok) { say(G.err === 'nosheet' ? 'Ce lien n\'est plus publié' : 'Lien indisponible'); return; } if (G.app && G.app !== APP) { location.replace(G.app + '.html' + location.hash); return; } loadPub(url, k, G); return; }
        // mode lecture : on n'enregistre rien, bandeau, mise à jour automatique
        guard(); BLOCK = true;
        document.body.classList.add('xpb-view');
        const bar = document.createElement('div'); bar.id = 'xpb-bar'; bar.innerHTML = '<span class="xpb-dot"></span><b>🌐 ' + esc(S.label || 'Version publiée') + '</b> · lecture seule · v' + S.rev + ' du ' + new Date(S.ts).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) + ' · se met à jour toute seule'; document.body.prepend(bar);
        addEventListener('pagehide', () => restore());
        const tick = async () => { try { const G = await call('pub_get', { k, since: S.rev }, url); if (G.ok && !G.same) { loadPub(url, k, G); } else if (!G.ok && G.err === 'nosheet') bar.innerHTML = '⚠️ Ce lien n\'est plus publié par la production.'; } catch (e) { } };
        setInterval(tick, 60000); addEventListener('focus', tick);
    }
    function init(app, keys) {
        APP = app; KEYS = keys || [];
        const st = document.createElement('style'); st.textContent = '#xpb-ov{position:fixed;inset:0;z-index:10230;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:14px;font:13.5px/1.45 "Segoe UI",system-ui,sans-serif}.xpb-box{width:min(600px,100%);background:var(--bg-menu,#232327);color:var(--text-main,#eee);border:1px solid rgba(240,179,120,.6);border-radius:14px;padding:16px 18px}.xpb-box h3{margin:0 0 6px;display:flex;justify-content:space-between}.xpb-x{cursor:pointer}.xpb-h{color:var(--text-dim,#aaa);font-size:12.5px}.xpb-sw{display:block;font-weight:600;margin:8px 0}.xpb-l{display:flex;gap:6px}.xpb-l input{flex:1;font:inherit;font-size:12px;color:inherit;background:var(--bg-input,#1b1b1f);border:1px solid var(--border-color,#45454b);border-radius:7px;padding:5px 8px}.xpb-box button,.xpb-ok{font:inherit;font-size:12.5px;color:inherit;background:var(--bg-panel-alt,#2c2c31);border:1px solid var(--border-color,#45454b);border-radius:7px;padding:4px 10px;cursor:pointer;text-decoration:none}' +
            '#xpb-btn.xpb-live,#xsh-btn.xpb-live{box-shadow:inset 0 -2px 0 #66bb6a}#xpb-bar{position:sticky;top:0;z-index:9000;display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:7px 14px;background:#1b2b1e;color:#e8f5e9;font:13px "Segoe UI",system-ui,sans-serif;border-bottom:1px solid #2e7d32}.xpb-dot{width:9px;height:9px;border-radius:50%;background:#66bb6a;animation:xpbp 2s infinite}@keyframes xpbp{50%{opacity:.4}}body.xpb-view #xs-gear,body.xpb-view #xau-chip,body.xpb-view #xtp,body.xpb-view #xt-tab,body.xpb-view #xpb-btn,body.xpb-view #xdr-ban{display:none!important}';
        document.head.appendChild(st);
        addEventListener('hashchange', () => { if (/[#&]pub=/.test(location.hash)) location.reload(); });
        const h = new URLSearchParams(location.hash.slice(1));
        if (h.get('pub') && h.get('k')) { viewer(h.get('pub'), h.get('k')); return; }
        if (J(BAK, null)) { guard(); BLOCK = true; restore(); location.reload(); return; }
        const go = () => {
            // 🔗 Partager et 🌐 Lien public : un seul bouton, qui propose les deux façons de partager
            const sh = document.getElementById('xsh-btn');
            if (sh && !sh.dataset.xpb) { sh.dataset.xpb = '1'; sh.title = 'Partager : envoyer vers un outil ou DOSSIER, lien instantané (QR, page autonome) ou lien public toujours à jour'; sh.onclick = e => shareMenu(e, sh); chip(); }
            else if (!sh && !document.getElementById('xpb-btn')) { const host = document.getElementById('xb-file') || document.getElementById('xb-tool'); if (host) { const b2 = document.createElement('button'); b2.id = 'xpb-btn'; b2.title = '🌐 Lien public toujours à jour (lecture seule, sans compte) : via le Drive du projet'; b2.innerHTML = '<span class="btn-icon">🔗</span><span class="btn-label">Partager</span>'; b2.onclick = panel; host.appendChild(b2); chip(); } }
            setInterval(() => { const m = me(); if (m && m.on) publish(false); }, 10000);
        };
        const tryGo = n => { if (!document.getElementById('xsh-btn') && !document.getElementById('xb-file') && !document.getElementById('xb-tool') && n < 30) { setTimeout(() => tryGo(n + 1), 300); return; } go(); }; // la barre commune peut arriver un peu plus tard
        XBOOT.ready(() => tryGo(0), 3000);
    }
    async function ensure() { // 🎯 lien public d'une seule vue : publie l'outil si besoin et rend son lien
        if (!drv()) return { err: 'Reliez d\'abord le ☁️ Drive du projet.' }; if (!admin()) return { err: 'Seul le Master publie un lien public.' };
        let m = me(); if (!m || !m.on) { m = { on: true, k: (m && m.k) || rnd() }; setMe(m); const r = await publish(true); if (r && r.ok === false) return { err: 'Publication impossible : ' + r.err }; } return { url: link(me()) }; }
    return { init, publish, panel, ensure };
})();

XPUB.init(XIII_APP, (typeof XDELEG !== 'undefined' && XDELEG.KEYS[XIII_APP]) || []);
