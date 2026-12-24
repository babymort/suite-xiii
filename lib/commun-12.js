// SUITE XIII — modules communs, lot 12. Sources : xiii-src/ (suite-fit.js, suite-more.js, suite-tip.js)
/* suite-fit.js */ if (["syno", "plano"].indexOf(XIII_APP) >= 0) { try {
// SUITE XIII — XPLACE : cadrage de SYNO et PLANO dans la place vraiment libre (saison 7, phase F).
// Les panneaux posés sur le plan (légende, mini-carte, étages, propriétés) occupent les coins : pour chacun on essaie de
// se décaler sur le côté, en hauteur, ou pas du tout si le contenu ne le touche pas, et on garde le cadrage le plus grand.
//   XPLACE.best(conteneur, largeur, hauteur du contenu, [panneaux], { pad, max }) → { z, x, y } : zoom et coin haut gauche, en pixels du conteneur
window.XPLACE = {
    best(box, bw, bh, els, o) {
        const c = box.getBoundingClientRect(), sb = document.getElementById('xstat'), W = box.clientWidth, H = sb && sb.offsetHeight ? Math.min(box.clientHeight, sb.getBoundingClientRect().top - c.top) : box.clientHeight, pad = (o && o.pad) || 28, gap = 16, max = (o && o.max) || 3;
        const R = els.filter(e => e && e.offsetWidth && getComputedStyle(e).visibility !== 'hidden').map(e => { const r = e.getBoundingClientRect(); return { l: r.left - c.left, t: r.top - c.top, r: r.right - c.left, b: r.bottom - c.top }; })
            .filter(r => r.r > 0 && r.b > 0 && r.l < W && r.t < H && r.r - r.l < W * .6);
        let win = null;
        for (let n = 0; n < Math.pow(3, R.length); n++) {
            const f = { l: pad, t: pad, r: W - pad, b: H - pad }; let k = n;
            for (const r of R) { const m = k % 3; k = (k - m) / 3;
                if (m === 1) { if ((r.l + r.r) / 2 < W / 2) f.l = Math.max(f.l, r.r + gap); else f.r = Math.min(f.r, r.l - gap); }
                if (m === 2) { if ((r.t + r.b) / 2 < H / 2) f.t = Math.max(f.t, r.b + gap); else f.b = Math.min(f.b, r.t - gap); } }
            const w = f.r - f.l, h = f.b - f.t; if (w < 80 || h < 80) continue;
            const z = Math.min(w / bw, h / bh, max), x = f.l + (w - bw * z) / 2, y = f.t + (h - bh * z) / 2;
            if (R.some(r => x < r.r + 6 && x + bw * z > r.l - 6 && y < r.b + 6 && y + bh * z > r.t - 6)) continue;
            const off = Math.abs(x + bw * z / 2 - W / 2) + Math.abs(y + bh * z / 2 - H / 2); // à zoom égal, le plus centré
            if (!win || z > win.z * 1.005 || (z > win.z * .995 && off < win.off)) win = { z, x, y, off };
        }
        if (!win) { const z = Math.min((W - 2 * pad) / bw, (H - 2 * pad) / bh, max); win = { z, x: (W - bw * z) / 2, y: (H - bh * z) / 2 }; }
        return win;
    }
};

} catch (e) { setTimeout(function () { throw e; }); } }
/* suite-more.js */ { try {
// =====================================================================
//  SUITE XIII — XMORE : le menu « Plus » de la barre des outils (saison 7, phase F)
//  Les barres montraient jusqu'à 21 commandes. Les plus rares passent dans « Plus », avec leur nom et leur rôle ;
//  Focus et l'historique des versions sont dans « Plus » partout, pour rester au même endroit d'un outil à l'autre.
//  Les boutons ne sont pas retirés de la page : seulement cachés de la barre. Ctrl K, les raccourcis et les visites les trouvent toujours.
//  Le choix se modifie dans « Barres à la carte » : Barre, Plus ou Masqué (clé xiii.ux.bar.more.<outil>).
// =====================================================================
(function () {
    if (window.XMORE) return;
    const APPX = typeof XIII_APP !== 'undefined' ? XIII_APP : '', $ = id => document.getElementById(id), KM = 'xiii.ux.bar.more.' + APPX;
    const C = ['#xfocus-btn', '#xu-ver', 'l:Présentation'];
    const DEF = {
        syno: ['l:Baies', 'l:Optimiser mémoire', '#xcp-btn', 'l:Recherche IA', 'l:Créer avec l’IA', 'l:Créer avec l\'IA'],
        plano: ['l:Mouvement', 'l:Fond de plan', '#plmv-btn', '#xph3d-btn'],
        conduco: ['#legend-btn', '#xcr-btn', '#crg-tbj', 'l:Horloges', 'l:Ressources'],
        deviso: ['l:Annuaire', 'l:Base tarifaire', 'l:Infos devis', 'l:Importer'],
        callsheeto: ['#cps-btn', 'l:Hôpital proche'],
        lumo: ['l:Depuis PLANO'], casto: ['l:Coller'], sono: ['l:Depuis SYNO'], backupo: ['l:Importer MHL'], posto: ['l:Coller des retours'],
        packingo: ['l:Importer liste', 'l:Article perso', 'l:Modèles', 'l:Tournage'],
        moodo: ['l:Lien', 'l:Référence', 'l:Sources'], matos: [], catalogue: [],
        dossier: ['l:Candidature', '#xw-btn', '#dp-btn'], storyboardo: ['l:Fond', '#xm3d-btn'],
        decoup: ['#legend-btn', '#expand-btn', 'l:Ressources'], repero: ['l:Importer', '#rt-btn'],
        transporto: ['l:→ CALL SHEETO', "l:Importer l'équipe"], soustitro: ['l:Décaler'], runo: ['l:Twitch'],
        graphico: ['l:Polices', 'l:Chrono', 'l:Défilant', 'l:Barre', 'l:Graphico+', '#gp-btn', 'l:Restyler', 'l:Score'],
        cadro: ['l:Importer', 'l:Moiré'], ressourco: ['l:Annuaire', 'l:Équipe du projet', 'l:Coller', 'l:Importer'],
        scripto: ['l:Dupliquer', '#xsp-btn']
    };
    const over = () => { try { const v = JSON.parse(localStorage.getItem(KM) || '{}'); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; } catch (e) { return {}; } };
    const labOf = b => { const l = ((b.querySelector('.btn-label') || {}).textContent || b.textContent || '').replace(/\s+/g, ' ').trim(); return (l && l.length > 1 && !/^\W+$/.test(l) ? l : (b.title || '').split(/ : | [—·] | \(/)[0]).trim().slice(0, 60); };
    const keyOf = b => b.id ? '#' + b.id : 'l:' + labOf(b);
    const isMore = k => { const o = over(); return k in o ? !!o[k] : !!DEF[APPX] && (C.indexOf(k) > -1 || DEF[APPX].indexOf(k) > -1); };
    const set = (k, v) => { const o = over(); o[k] = v ? 1 : 0; try { localStorage.setItem(KM, JSON.stringify(o)); } catch (e) { } apply(); };
    const reset = () => { try { localStorage.removeItem(KM); } catch (e) { } apply(); };
    const st = document.createElement('style'); st.id = 'xmore-css';
    st.textContent = '#toolbar button.xmore-in{display:none!important}#toolbar #xmore-btn{width:auto!important;padding:0 11px!important}#toolbar #xmore-btn .btn-label{display:inline!important;margin:0 0 0 6px!important;font-size:12.5px!important;max-width:none!important;opacity:1!important}#toolbar #xmore-btn .btn-icon{margin:0!important}#toolbar #xmore-btn.xon::after{content:"";width:6px;height:6px;border-radius:50%;background:var(--accent-text,#f0b429);margin-left:7px}' +
        '#xb-menu.xmore{width:320px;max-width:none;max-height:calc(100vh - 24px);overflow:auto}#xb-menu.xmore [data-i]{width:100%;box-shadow:none!important}#xb-menu.xmore [data-i] svg{width:17px;height:17px;margin:0}#xb-menu.xmore .on b::after{content:"actif";margin-left:8px;font-size:11px;font-weight:500;color:var(--accent-text,#f0b429)}#xb-menu.xmore hr{border:0;border-top:1px solid var(--border-color,#444);margin:6px 4px}#xb-menu.xmore [data-i]:focus-visible{outline:2px solid var(--accent-text,#f0b429);outline-offset:-2px}';
    (document.head || document.documentElement).appendChild(st);
    let P = null;
    const inMore = () => { const t = $('toolbar'); return t ? [...t.querySelectorAll('button.xmore-in')] : []; };
    // un bouton rangé peut aussi être caché par l'outil lui-même (mode, onglet) : il ne doit alors pas être proposé
    const usable = b => { if (b.dataset.xctxh || b.hidden) return false; b.classList.remove('xmore-in'); const v = getComputedStyle(b).display !== 'none'; b.classList.add('xmore-in'); return v; };
    const active = b => b.classList.contains('btn-active') || b.classList.contains('active') || b.getAttribute('aria-pressed') === 'true';
    function apply() {
        const t = $('toolbar'); if (!t) return; let ch = 0;
        t.querySelectorAll('button').forEach(b => {
            if (b.id === 'xmore-btn' || b.dataset.xzz || b.closest('#xtop-moved')) return; const m = isMore(keyOf(b)) && !b.dataset.n; // un bouton qui signale des alertes (pastille data-n, ex. Compatibilité) reste dans la barre
            if (m === b.classList.contains('xmore-in')) return;
            b.classList.toggle('xmore-in', m); ch = 1;
            if (m) { b.dataset.xmore = 1; b.getBoundingClientRect = () => P && P.isConnected ? P.getBoundingClientRect() : Element.prototype.getBoundingClientRect.call(b); } // les menus qu'il ouvre se placent sous « Plus »
            else { delete b.dataset.xmore; delete b.getBoundingClientRect; }
        });
        const L = inMore();
        if (L.length && !(P && P.isConnected)) {
            P = document.createElement('button'); P.id = 'xmore-btn'; P.type = 'button'; P.className = 'btn-dark'; P.dataset.xsec = 'plus'; P.title = 'Plus : les autres commandes de cet outil'; P.setAttribute('aria-haspopup', 'menu'); P.setAttribute('aria-expanded', 'false');
            P.innerHTML = '<span class="btn-icon"><svg class="xgl-ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.2" fill="currentColor"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/><circle cx="19" cy="12" r="1.2" fill="currentColor"/></svg></span><span class="btn-label">Plus</span>';
            P.onclick = open; const S = t.querySelectorAll(':scope>.xsec:not([data-sec=etat])'); if (S.length) S[S.length - 1].after(P); else t.appendChild(P);
        }
        if (P) { P.style.display = L.some(usable) ? '' : 'none'; P.classList.toggle('xon', L.some(active)); }
        if (ch && window.XSECT && t.querySelector('.xsec')) try { XSECT.arrange(); } catch (e) { } // un secteur vidé ne garde pas son trait
    }
    function open(e) {
        e.stopPropagation(); let m = $('xb-menu'); const was = m && m.classList.contains('xmore'); if (m) m.remove(); if (was) return P.setAttribute('aria-expanded', 'false');
        const E = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
        const L = inMore().filter(usable), com = b => C.indexOf(keyOf(b)) > -1, S = L.filter(b => !com(b)).concat(L.filter(com));
        m = document.createElement('div'); m.id = 'xb-menu'; m.className = 'xmore'; m.setAttribute('role', 'menu'); m.setAttribute('aria-label', 'Plus de commandes');
        const row = (b, i) => { const l = labOf(b), t = (b.title || '').replace(/\s+/g, ' ').trim(), ic = b.querySelector('.btn-icon') || b.querySelector('svg');
            let r = t.indexOf(' : ') > -1 ? t.slice(t.indexOf(' : ') + 3) : t; if (r.toLowerCase() === l.toLowerCase()) r = ''; r = r.replace(/\s*\([^)]*$/, ''); if (r.length > 100) r = r.slice(0, 100).replace(/\s+\S*$/, '') + '…'; r = r.charAt(0).toUpperCase() + r.slice(1);
            return (i && com(b) && !com(S[i - 1]) ? '<hr>' : '') + '<button type="button" role="menuitem" data-i="' + i + '"' + (active(b) ? ' class="on"' : '') + (b.disabled ? ' disabled' : '') + '><span>' + (ic ? ic.innerHTML || ic.outerHTML : '') + '</span><span><b>' + E(l) + '</b>' + (r ? '<small>' + E(r) + '</small>' : '') + '</span></button>'; };
        m.innerHTML = S.map(row).join('') + (window.XBARCFG ? '<hr><button type="button" role="menuitem" data-i="cfg"><span><svg class="xgl-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/></svg></span><span><b>Choisir les boutons de la barre</b></span></button>' : '');
        const r = P.getBoundingClientRect(); m.style.cssText = 'position:fixed;z-index:2147483001;top:' + (r.bottom + 6) + 'px;left:' + Math.max(8, Math.min(innerWidth - 336, r.left)) + 'px';
        document.body.appendChild(m); P.setAttribute('aria-expanded', 'true');
        const h = m.offsetHeight; if (r.bottom + 6 + h > innerHeight - 8) m.style.top = Math.max(8, innerHeight - h - 8) + 'px';
        const B = [...m.querySelectorAll('[data-i]')], close = f => { m.remove(); P.setAttribute('aria-expanded', 'false'); document.removeEventListener('pointerdown', out, true); if (f) P.focus(); };
        const out = ev => { if (!ev.target.closest('#xb-menu,#xmore-btn')) close(); };
        B.forEach(x => x.onclick = ev => { ev.stopPropagation(); const i = x.dataset.i; close(); if (i === 'cfg') return XBARCFG.open(); S[+i].click(); setTimeout(apply, 80); });
        m.onkeydown = ev => { const i = B.indexOf(document.activeElement), n = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: B.length - 1 }[ev.key]; if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); close(1); } else if (n != null) { ev.preventDefault(); ev.stopPropagation(); B[(n + B.length) % B.length].focus(); } else if (ev.key === 'Tab') close(); };
        document.addEventListener('pointerdown', out, true); if (e.detail === 0 && B[0]) B[0].focus(); // ouvert au clavier : le premier choix est sélectionné
    }
    function start() {
        apply(); const t = $('toolbar'); if (!t) return; let k = 0;
        new MutationObserver(ms => { if (ms.every(m => m.target.closest && m.target.closest('#xmore-btn'))) return; clearTimeout(k); k = setTimeout(apply, performance.now() < 4000 ? 40 : 200); }).observe(t, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-n'] });
    }
    if (document.readyState === 'loading') addEventListener('DOMContentLoaded', start); else start();
    addEventListener('storage', e => { if (e.key === KM) apply(); });
    window.XMORE = { apply, isMore, set, reset, has: () => !!DEF[APPX] };
})();

} catch (e) { setTimeout(function () { throw e; }); } }
/* suite-tip.js */ { try {
// =====================================================================
//  SUITE XIII — XTIP : info-bulles courtes (saison 7, phase E)
//  479 info-bulles dépassaient 8 mots. Au survol, un bouton montre l'essentiel ; le texte complet reste dans « Plus »,
//  Ctrl K, le clic droit et pour les lecteurs d'écran. L'attribut title est raccourci le temps du survol puis remis tel quel :
//  les modules qui le lisent ne voient jamais que le texte d'origine. Une info-bulle qui contient des chiffres (compteur, alerte, réglage) n'est pas touchée.
// =====================================================================
(function () {
    if (window.XTIP) return;
    const MAX = 8, words = s => s.split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w)).length;
    const fold = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
    function short(t, label) {
        t = t.replace(/\s+/g, ' ').trim(); if (words(t) <= MAX) return t;
        const k = (t.match(/\((?:[A-Z?]|F\d|(?:Ctrl|Maj|Alt|⌘)[^)]*)\)/) || [''])[0].replace(/ [·/] .*\)$/, ')'); // raccourci clavier : toujours gardé
        const body = t.replace(/^[^\p{L}\p{N}(]+/u, ''); if (/\d/.test(body.replace(k, '').replace(/\b(\d[dD]|MP\d|H\.\d+)\b/g, ''))) return t; // chiffres : information utile, on garde tout
        const P = body.replace(k, ' ').split(/ ?: | [—·] |\. | \(| ; /).map(x => x.replace(/[)\s]+$/, '').trim()).filter(Boolean); if (!P.length) return t;
        let s = P[0]; if (label && fold(s) === fold(label) && P[1]) s = P[1]; // le nom est déjà écrit sur le bouton : on montre ce qu'il fait
        // jamais de coupe à une virgule : une consigne de sécurité ou une énumération perdrait son sens
        if (words(s) > MAX + 4) return t;
        return cap(s.replace(/[\s,:]+$/, '')) + (k ? ' ' + k : '');
    }
    let cur = null, full = '', cut = '';
    const back = () => { if (cur) { if (cur.title === cut) cur.title = full; cur = null; } };
    const label = b => { const l = b.querySelector('.btn-label'), v = l ? (l.offsetWidth ? l.textContent : '') : b.textContent; return (v || '').trim(); };
    document.addEventListener('pointerover', e => {
        const b = e.target.closest && e.target.closest('button[title],a[title],[role=button][title]'); if (b === cur) return; back();
        if (!b || e.pointerType === 'touch') return; const s = short(b.title, label(b)); if (s === b.title) return;
        cur = b; full = b.title; cut = s; b.title = s;
    }, true);
    ['pointerdown', 'contextmenu', 'keydown', 'click'].forEach(n => document.addEventListener(n, back, true)); // avant toute action, le texte d'origine est revenu
    document.addEventListener('pointerout', e => { if (cur && !(e.relatedTarget && cur.contains(e.relatedTarget))) back(); }, true);
    addEventListener('blur', back);
    window.XTIP = { short };
})();

} catch (e) { setTimeout(function () { throw e; }); } }