// SUITE XIII — module commun. Source : xiii-src/suite-more.js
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
        syno: ['l:Baies', 'l:Optimiser mémoire', '#xcp-btn', 'l:Recherche IA', 'l:Photo IA'],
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
    const labOf = b => { const l = ((b.querySelector('.btn-label') || {}).textContent || b.textContent || '').replace(/\s+/g, ' ').trim(); return (l && l.length > 1 && !/^\W+$/.test(l) ? l : (b.title || '').split(/ : | — | \(/)[0]).trim().slice(0, 60); };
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
