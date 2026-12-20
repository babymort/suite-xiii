// SUITE XIII — module commun. Source : xiii-src/suite-pident.js
// =====================================================================
//  SUITE XIII — XPIDENT : identité du projet (saison 6, phase P)
//  Fenêtre « 🪪 Identité du projet » (page Réglages, ⚙️ › Affichage, ou clic sur la bannière de l'accueil) :
//   · emoji et couleur du projet (registre des projets : pastille de l'espace de travail, onglets, couleur « Projet ») ;
//   · logo (celui de la fiche projet, repris dans les en-têtes et pieds des PDF par la charte graphique) ;
//   · bannière (image recadrée en 4:1, propre au projet) affichée en tête de l'accueil avec l'emoji, le nom et le logo ;
//   · « Appliquer aux exports » : la couleur du projet devient la couleur principale de la charte graphique.
//  Repris aussi : emoji devant le nom du projet dans l'espace de travail et dans la barre des outils.
// =====================================================================
(function () {
    if (window.XPIDENT) return;
    const APP = (location.pathname.split('/').pop() || 'index').replace(/\.html$/, '') || 'index';
    const KB = 'xiii.pid.banner'; // propre au projet (rangé par projet par XWS)
    const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const W = () => (typeof XWS !== 'undefined' && XWS.meta && XWS.meta()) || null;
    const MORE = [['Tournage', '🎬 🎥 📹 📷 📸 🎞️ 📽️ 🎦 🎙️ 🎤 🎧 📺 📡 💡 🔦 🎚️ 🎛️ 🖥️ 💻 🔌 🔋 🎨 🖌️ ✂️ 📝 📋 🗂️'], ['Spectacle', '🎭 🎪 🎟️ 🎫 🩰 🤹 🎻 🎸 🎹 🥁 🎺 🎷 🪕 🪗 🎼 🎵 🎶 💃 🕺 👑 🌟 ✨ 🎆 🎇 🎉 🏆'], ['Lieux', '🏟️ 🏛️ ⛪ 🕌 🏰 🏯 🗼 🗽 🌉 🏙️ 🌆 🏭 🏠 🏡 🏫 🏥 🏨 🎡 🎢 ⛺ 🏝️ 🏖️ 🏜️ 🏔️ 🌋 🗻'], ['Nature', '🌊 🌅 🌄 🌌 🌙 ☀️ ⛅ 🌧️ ❄️ 🔥 🌈 🌿 🌲 🌴 🌵 🌸 🌻 🍂 🍁 🦁 🐺 🦅 🐋 🦋 🐎 🐉'], ['Symboles', '⭐ 💫 💥 ❤️ 🧡 💛 💚 💙 💜 🖤 🤍 ⚡ 🎯 🚀 ✈️ 🚗 🏍️ ⛵ 🧭 🗝️ 💎 🔮 🪐 🌍 🏁 🚩']];
    const EMO = ['🎬', '📺', '🎥', '🎤', '🎭', '🎪', '🎸', '🎻', '🏟️', '⛪', '🏛️', '🌊', '🏔️', '🚀', '⭐', '🔥', '💡', '🎯', '🦁', '🌿'];
    const PAL = ['#f0b429', '#4fc3f7', '#81c784', '#e57373', '#ba68c8', '#ff8a3d', '#4db6ac', '#f06292', '#9575cd', '#d4e157'];
    // ---------- fiche projet (logo) ----------
    const fiches = () => { try { return JSON.parse(localStorage.getItem('xiii.projets') || 'null'); } catch (e) { return null; } };
    const fiche = () => { const s = fiches(); return s && s.list ? s.list.find(f => f && f.id === s.active) || null : null; };
    function setLogo(v) { const s = fiches(); if (!s || !s.list) return false; const f = s.list.find(x => x && x.id === s.active); if (!f) return false; f.logo = v; try { localStorage.setItem('xiii.projets', JSON.stringify(s)); } catch (e) { alert('Stockage plein : logo trop lourd ?'); return false; } return true; }
    const banner = () => { try { return localStorage.getItem(KB) || ''; } catch (e) { return ''; } };
    // bannière rangée dans la réserve d'images (stockage local plein) : lue une fois, puis gardée en mémoire
    let BNC = {}; const bnUrl = bn => { if (typeof XIMGS === 'undefined' || !XIMGS.is(bn)) return bn; if (BNC.ref === bn) return BNC.u; XIMGS.get(bn).then(u => { BNC = { ref: bn, u }; try { home(); } catch (e) { } }); return ''; };
    // image → dataURL réduite (logo carré max 400 px en PNG ; bannière 1600×400 recadrée en JPEG)
    function shrink(file, ban) { return new Promise(res => { const r = new FileReader(); r.onload = () => { const im = new Image(); im.onload = () => { const cv = document.createElement('canvas'), x = cv.getContext('2d');
        if (ban) { cv.width = 1600; cv.height = 400; const k = Math.max(1600 / im.width, 400 / im.height), w = im.width * k, h = im.height * k; x.drawImage(im, (1600 - w) / 2, (400 - h) / 2, w, h); res(cv.toDataURL('image/jpeg', .82)); }
        else { const k = Math.min(1, 400 / Math.max(im.width, im.height)); cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k); x.drawImage(im, 0, 0, cv.width, cv.height); res(cv.toDataURL('image/png')); } }; im.onerror = () => res(''); im.src = r.result; }; r.readAsDataURL(file); }); }
    const pick = ban => new Promise(res => { const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.onchange = async () => res(i.files[0] ? await shrink(i.files[0], ban) : ''); i.click(); });
    // ---------- reprise : accueil (bannière), outils (emoji devant le nom du projet), espace (pastille) ----------
    const css = document.createElement('style'); css.id = 'xpident-css';
    css.textContent = '#xpid-ban{position:relative;margin:0 0 18px;border-radius:18px;overflow:hidden;min-height:96px;display:flex;align-items:flex-end;gap:14px;padding:16px 20px;box-sizing:border-box;cursor:pointer;background:linear-gradient(120deg,var(--xpid-c,#f0b429),rgba(0,0,0,.6));background-size:cover;background-position:center;border:1px solid rgba(255,255,255,.08)}#xpid-ban::before{content:"";position:absolute;inset:0;background:linear-gradient(0deg,rgba(0,0,0,.65),rgba(0,0,0,.05) 70%)}#xpid-ban>*{position:relative}' +
        '#xpid-ban .e{font-size:38px;line-height:1}#xpid-ban b{font:600 24px/1.1 system-ui,sans-serif;color:#fff;text-shadow:0 2px 8px rgba(0,0,0,.5)}#xpid-ban small{display:block;font-size:12px;color:rgba(255,255,255,.75);margin-top:3px}#xpid-ban img{margin-left:auto;max-height:56px;max-width:160px;object-fit:contain;filter:drop-shadow(0 2px 6px rgba(0,0,0,.5))}#xpid-ban .ed{position:absolute;top:10px;right:12px;font-size:11.5px;color:#fff;opacity:0;transition:opacity .2s;background:rgba(0,0,0,.45);padding:4px 9px;border-radius:8px}#xpid-ban:hover .ed{opacity:1}' +
        '#xpid-ov{position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center}#xpid-box{width:min(560px,94vw);max-height:90vh;overflow-y:auto;background:var(--bg-panel,#1c1c20);color:var(--text-main,#eee);border:1px solid var(--border-color,#333);border-radius:16px;box-shadow:0 20px 60px rgba(0,0,0,.5);font:13.5px system-ui,sans-serif}' +
        '#xpid-box h3{margin:0;padding:16px 18px 6px;font:600 16px system-ui,sans-serif}#xpid-box .f{padding:10px 18px;border-top:1px solid var(--border-color,#2a2a2e)}#xpid-box .f>b{display:block;margin-bottom:7px}#xpid-box .row{display:flex;flex-wrap:wrap;gap:5px;align-items:center}#xpid-box .em{width:34px;height:34px;font-size:19px;border-radius:9px;border:1px solid var(--border-color,#444);background:transparent;cursor:pointer;padding:0}#xpid-box .em.on,#xpid-box .sw.on{outline:2px solid #f0b378;outline-offset:1px}' +
        '#xpid-box .sw{width:26px;height:26px;border-radius:50%;border:0;cursor:pointer}#xpid-box button.b{padding:6px 11px;border-radius:8px;border:1px solid var(--border-color,#444);background:transparent;color:inherit;cursor:pointer;font:500 12.5px system-ui,sans-serif}#xpid-box button.b:hover{background:rgba(255,255,255,.06)}#xpid-box .lg{max-height:46px;max-width:140px;object-fit:contain;background:rgba(255,255,255,.06);border-radius:6px;padding:3px}#xpid-box .bn{width:100%;aspect-ratio:4/1;border-radius:10px;background:center/cover;background-color:rgba(255,255,255,.05);margin-bottom:7px}#xpid-box .ft{display:flex;gap:8px;padding:12px 18px;border-top:1px solid var(--border-color,#333)}#xpid-box .ok{color:#81c784;font-size:12px}' +
        '.xpid-e{margin-right:.3em}main>.title-row.xpid-hero{position:relative;isolation:isolate;border-radius:20px;padding:18px 24px!important;margin-bottom:14px;overflow:hidden}main>.title-row.xpid-hero::before{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(90deg,rgba(10,10,12,.82),rgba(10,10,12,.35) 65%,rgba(10,10,12,.15)),var(--xpid-img) center/cover no-repeat;border-radius:inherit}main>.title-row.xpid-hero #ui-proj{text-shadow:0 2px 14px rgba(0,0,0,.6)}' +
        '#xpj-id #xpid-box{width:auto;max-height:none;overflow:visible;box-shadow:none;border:0;background:none;border-radius:0}#xpj-id .f{padding:10px 0!important;border-top:1px solid var(--border-color,#2a2a2e)}';
    (document.head || document.documentElement).appendChild(css);
    const KO = 'xiii.pid.banoff'; const banOff = () => { try { return localStorage.getItem(KO) === '1'; } catch (e) { return false; } };
    function home() {
        const tr = document.querySelector('main > .title-row'); if (!tr) return; const old = document.getElementById('xpid-ban'); if (old) old.remove();
        const w = W(), bn = bnUrl(banner()), on = !!(w && bn && !banOff()); const sig = on ? bn.length + '|' + bn.slice(-40) : '';
        emojiTag(document.getElementById('ui-proj'), w && w.emoji); // le nom est réécrit par l'accueil : l'emoji est remis à chaque passage
        if (tr.dataset.xpid === sig && tr.classList.contains('xpid-hero') === on) return; tr.dataset.xpid = sig; tr.classList.toggle('xpid-hero', on); tr.style.setProperty('--xpid-img', on ? 'url(' + bn + ')' : 'none');
    }
    function emojiTag(el, e) { if (!el) return; let s = el.querySelector(':scope > .xpid-e'); if (!e) { if (s) s.remove(); return; } if (!s) { s = document.createElement('span'); s.className = 'xpid-e'; el.prepend(s); } if (s.textContent !== e) s.textContent = e; }
    function tool_() { const w = W(); const n = document.getElementById('xpj-name'); if (n && n.style.display !== 'none') emojiTag(n, w && w.emoji); }
    function esp() { if (typeof S === 'undefined') return; const pj = document.getElementById('proj'); if (!pj) return; let r = null; try { r = JSON.parse(localStorage.getItem('xiii.ws')); } catch (e) { } const w = r && r.list && r.list.find(x => x.id === (S.ws || r.cur)); const sp = pj.querySelector('span'); if (!sp) return; emojiTag(pj, w && w.emoji); }
    function apply() { try { if (APP === 'espace') esp(); else { if (APP === 'index') home(); tool_(); } } catch (e) { } }
    // ---------- fenêtre ----------
    function render(box) {
        const w = W(); if (!w) { box.innerHTML = '<p style="opacity:.7">Aucun projet XIII en cours.</p>'; return; } const f = fiche(); const lg = f && typeof f.logo === 'string' && /^data:image\//.test(f.logo) ? f.logo : '', bn = bnUrl(banner());
        const o = box;
        o.innerHTML = '<div id="xpid-box" class="xpid-in xgl-keep">' +
            '<div class="f"><b>Emoji</b><div class="row">' + ['', ...EMO].map(e => '<button class="em' + ((w.emoji || '') === e ? ' on' : '') + '" data-e="' + e + '" title="' + (e ? e : 'Aucun') + '">' + (e || '∅') + '</button>').join('') + '<button class="b" data-more>＋ Autre…</button></div><div data-mp hidden style="margin-top:8px">' + MORE.map(g => '<div style="font-size:11px;text-transform:uppercase;letter-spacing:.06em;opacity:.55;margin:8px 0 4px">' + g[0] + '</div><div class="row">' + g[1].split(' ').map(e => '<button class="em' + ((w.emoji || '') === e ? ' on' : '') + '" data-e="' + e + '">' + e + '</button>').join('') + '</div>').join('') + '<div class="row" style="margin-top:8px"><input data-ec maxlength="8" placeholder="ou tapez / collez un emoji" style="width:200px;padding:6px 9px;border-radius:8px;border:1px solid var(--border-color,#444);background:transparent;color:inherit"></div></div></div>' +
            '<div class="f"><b>Couleur</b><div class="row">' + PAL.map(c => '<button class="sw' + ((w.color || '').toLowerCase() === c ? ' on' : '') + '" data-c="' + c + '" title="Couleur ' + c + '" aria-label="Couleur ' + c + '" style="background:' + c + '"></button>').join('') + '<input type="color" data-cc value="' + (/^#[0-9a-f]{6}$/i.test(w.color || '') ? w.color : '#f0b429') + '" style="width:36px;height:28px;border:0;background:none;cursor:pointer"><span style="flex:1"></span><button class="b" data-ch>🎨 Appliquer aux exports</button><span class="ok" data-chok></span></div></div>' +
            '<div class="f"><b>Logo</b><div class="row">' + (lg ? '<img class="lg" src="' + lg + '">' : '<span style="opacity:.6">Aucun logo</span>') + '<span style="flex:1"></span><button class="b" data-lg>📁 Choisir…</button>' + (lg ? '<button class="b" data-lgx>🗑</button>' : '') + '</div>' + (f ? '' : '<div style="opacity:.6;font-size:12px;margin-top:5px">Créez d\'abord la fiche projet (Projet XIII) pour y ranger le logo.</div>') + '</div>' +
            '<div class="f"><b>Bannière de l\'accueil (derrière le nom du projet)</b><label style="display:flex;gap:7px;align-items:center;margin-bottom:8px"><input type="checkbox" data-boff' + (banOff() ? '' : ' checked') + '> Afficher la bannière</label><div class="bn" style="background-image:' + (bn ? 'url(' + bn + ')' : 'linear-gradient(120deg,' + (w.color || '#f0b429') + ',rgba(0,0,0,.6))') + '"></div><div class="row"><span style="opacity:.6;font-size:12px">Image recadrée en 4:1 (1600 × 400).</span><span style="flex:1"></span><button class="b" data-bn>📁 Choisir…</button>' + (bn ? '<button class="b" data-bnx>🗑</button>' : '') + '</div></div>' +
            '</div>';
        const open = () => render(box);
        const set = x => { XWS.set(XWS.id, x); apply(); };
        o.onclick = async e => { const t = e.target;             const em = t.closest('[data-e]'); if (em) { set({ emoji: em.dataset.e || undefined }); return open(); }
            if (t.closest('[data-more]')) { const mp = o.querySelector('[data-mp]'); mp.hidden = !mp.hidden; return; }
            const sw = t.closest('[data-c]'); if (sw) { set({ color: sw.dataset.c }); return open(); }
            if (t.closest('[data-ch]')) { if (typeof XCHARTE !== 'undefined') { await XCHARTE.save(Object.assign(XCHARTE.raw(), { color: W().color })); o.querySelector('[data-chok]').textContent = '✓ couleur des PDF mise à jour'; } return; }
            if (t.closest('[data-lg]')) { const v = await pick(false); if (v && setLogo(v)) { apply(); open(); } return; }
            if (t.closest('[data-lgx]')) { if (setLogo('')) { apply(); open(); } return; }
            if (t.closest('[data-bn]')) { const v = await pick(true); if (v) { if (typeof XIMGS !== 'undefined') { if (!(await XIMGS.saveRaw(KB, v))) alert('Image impossible à enregistrer sur cet appareil.'); } else try { localStorage.setItem(KB, v); } catch (x) { alert('Stockage plein : image trop lourde ?'); } apply(); open(); } return; }
            if (t.closest('[data-bnx]')) { try { localStorage.removeItem(KB); } catch (x) { } apply(); open(); } };
        o.querySelector('[data-boff]').onchange = e => { try { if (e.target.checked) localStorage.removeItem(KO); else localStorage.setItem(KO, '1'); } catch (x) { } apply(); };
        o.querySelector('[data-cc]').onchange = e => { set({ color: e.target.value }); open(); };
        o.querySelector('[data-ec]').onchange = e => { const v = e.target.value.trim(); if (v) { set({ emoji: v }); open(); } };
    }
    // rubrique « 🪪 Identité » de la fiche projet (page de réglage du projet)
    function mount(ov) {
        const body = ov.querySelector('.xpj-body'), nav = ov.querySelector('.xpj-nav'); if (!body || body.querySelector('#xpj-id')) return;
        const sec = document.createElement('section'); sec.id = 'xpj-id'; sec.innerHTML = '<h3>🪪 Identité du projet — emoji, couleur, logo, bannière de l\'accueil</h3><div></div>'; const ref = body.querySelector('#xpj-p'); if (ref) ref.before(sec); else body.appendChild(sec); render(sec.lastElementChild);
        if (nav && !nav.querySelector('a[href="#xpj-id"]')) { const a = document.createElement('a'); a.href = '#xpj-id'; a.textContent = '🪪 Identité'; const r = nav.querySelector('a[href="#xpj-p"]'); if (r) r.before(a); else nav.appendChild(a); a.onclick = ev => { ev.preventDefault(); sec.scrollIntoView({ behavior: 'smooth', block: 'start' }); }; }
    }
    new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1 && n.id === 'xpj-ov') setTimeout(() => mount(n), 0); }))).observe(document.documentElement, { childList: true, subtree: true });
    function open() { if (typeof XPROJET === 'undefined' || !XPROJET.open) return; XPROJET.open(); let n = 0; const go = () => { const s = document.getElementById('xpj-id'); if (!s) { if (++n < 20) setTimeout(go, 100); return; } s.scrollIntoView({ block: 'start' }); }; setTimeout(go, 150); }
    function close() { }
    addEventListener('keydown', e => { if (e.key === 'Escape' && document.getElementById('xpid-ov')) { e.stopImmediatePropagation(); close(); } }, true);
    addEventListener('xiii-ws', apply); addEventListener('storage', e => { if (/xiii\.(ws|projets)|pid\.banner/.test(e.key || '')) apply(); });
    function row() { if (!document.getElementById('xs-panel') || document.getElementById('xpid-row')) return; const a = document.getElementById('xan-row') || document.getElementById('xtc-row') || document.getElementById('xbc-row'); if (!a) return;
        const d = document.createElement('div'); d.className = 'xs-f'; d.id = 'xpid-row'; d.innerHTML = '<label>Identité du projet<small>Emoji, couleur, logo, bannière.</small></label><div class="xs-c"><button type="button" class="xs-btn">🪪 Modifier…</button></div>';
        d.querySelector('button').onclick = () => { try { const x = document.querySelector('#xs-ov .xs-x,#xs-close'); if (x) x.click(); } catch (e) { } setTimeout(open, 120); }; a.after(d); }
    const start = () => { apply(); let t = 0; new MutationObserver(() => { if (document.getElementById('xs-panel')) row(); clearTimeout(t); t = setTimeout(apply, 120); }).observe(document.body, { childList: true, subtree: true }); };
    if (document.readyState === 'loading') addEventListener('DOMContentLoaded', start); else start();
    window.XPIDENT = { open, close, apply };
})();
