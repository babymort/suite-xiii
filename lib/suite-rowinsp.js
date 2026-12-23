// SUITE XIII — module commun. Source : xiii-src/suite-rowinsp.js
// =====================================================================
//  SUITE XIII — saison 7, phase C « Tableaux lisibles » (LUMO, SONO, TRANSPORTO)
//  Les tableaux étaient une grille de champs encadrés : tout avait l'air d'un formulaire.
//  • Lecture : les cellules se lisent comme du texte ; le cadre du champ revient au survol de la ligne
//    et pendant la saisie (on peut toujours corriger directement dans le tableau).
//  • Édition : ▤ Propriétés (ou la touche I) ouvre un panneau à droite avec tous les champs de la ligne choisie,
//    nommés comme les colonnes. Cliquer une ligne la choisit. Chaque champ du panneau écrit dans le tableau
//    (mêmes calculs, même enregistrement, même annulation) : rien ne change dans les données.
// =====================================================================
(function () {
    if (window.XROWINSP) return;
    const APP = window.XIII_APP || '', K = 'xiii.rowinsp.' + APP, W = 340, $ = id => document.getElementById(id);
    const open = () => { try { return localStorage.getItem(K) === '1'; } catch (e) { return false; } };
    const css = document.createElement('style'); css.id = 'xri-css';
    const Q = '.sv table.pt td ';
    css.textContent =
        // lecture : champs sans cadre ni fond, indices (placeholder) masqués tant qu'on ne survole pas la ligne
        Q + 'input:not([type=checkbox]):not([type=radio]),' + Q + 'select{background:transparent!important;border-color:transparent!important;box-shadow:none!important;transition:border-color .12s,background .12s}' +
        Q + 'select{appearance:none;-webkit-appearance:none;background-image:none!important}' +
        Q + 'input::placeholder{color:transparent!important}' + Q + 'input:not(:focus){text-overflow:ellipsis}' +
        '.sv table.pt tr:hover td input:not([type=checkbox]),.sv table.pt tr:hover td select,.sv table.pt tr.xri-sel td input:not([type=checkbox]),.sv table.pt tr.xri-sel td select{border-color:var(--border,rgba(255,255,255,.14))!important}' +
        '.sv table.pt tr:hover td input::placeholder,.sv table.pt tr.xri-sel td input::placeholder{color:var(--text-dim,#777)!important}' +
        Q + 'input:not([type=checkbox]):focus,' + Q + 'select:focus{background:var(--bg-input,rgba(0,0,0,.35))!important;border-color:var(--accent,#f0b429)!important}' +
        '.sv table.pt tr:hover td select,.sv table.pt td select:focus{appearance:auto;-webkit-appearance:auto}' +
        '.sv table.pt tr.xri-sel>td{background:rgba(240,180,41,.07)}.sv table.pt tr.xri-sel>td:first-child{box-shadow:inset 2px 0 0 var(--accent,#f0b429)}' +
        // panneau Propriétés
        '#xri{position:fixed;right:0;width:' + W + 'px;z-index:60;display:none;flex-direction:column;background:var(--bg-panel,#232325);border-left:1px solid var(--border,rgba(255,255,255,.1));color:var(--text-main,#eee);font:12.5px/1.35 Inter,system-ui,sans-serif}' +
        'html.xri-on #xri{display:flex}html.xri-on #xt-tab{left:auto!important;right:' + W + 'px!important}html.xri-on .sv{margin-right:' + W + 'px!important}' +
        '#xri-h{display:flex;align-items:center;gap:8px;padding:10px 12px 9px 14px;border-bottom:1px solid var(--border,rgba(255,255,255,.08))}' +
        '#xri-h b{flex:1;min-width:0;font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#xri-h small{display:block;font-weight:600;font-size:10.5px;color:var(--text-dim,#999);letter-spacing:.06em}' +
        '#xri-x{width:26px;height:26px;border-radius:6px;border:1px solid transparent;background:none;color:inherit;cursor:pointer;font-size:15px}#xri-x:hover{border-color:var(--border,rgba(255,255,255,.18))}' +
        '#xri-b{flex:1;overflow:auto;padding:10px 14px 16px}' +
        '#xri-b .xri-f{display:grid;grid-template-columns:110px 1fr;align-items:center;gap:8px;margin:0 0 7px}' +
        '#xri-b .xri-f>span{color:var(--text-dim,#aaa);font-size:12px}' +
        '#xri-b input:not([type=checkbox]),#xri-b select{width:100%;box-sizing:border-box;min-height:30px;padding:4px 8px;border-radius:6px;border:1px solid var(--border,rgba(255,255,255,.14));background:var(--bg-input,rgba(0,0,0,.3));color:inherit;font:inherit}' +
        '#xri-b input:focus,#xri-b select:focus{outline:none;border-color:var(--accent,#f0b429)}' +
        '#xri-b input[type=checkbox]{width:18px;height:18px;accent-color:var(--accent,#f0b429);justify-self:start}' +
        '#xri-a{display:flex;gap:6px;margin-top:12px;padding-top:10px;border-top:1px solid var(--border,rgba(255,255,255,.08))}' +
        '#xri-a button{flex:1;min-height:30px;border-radius:6px;border:1px solid var(--border,rgba(255,255,255,.16));background:none;color:inherit;font:inherit;cursor:pointer}#xri-a button:hover{background:rgba(255,255,255,.05)}' +
        '#xri-e{color:var(--text-dim,#999);padding:18px 4px;line-height:1.5}' +
        '@media print{#xri{display:none!important}html.xri-on .sv{margin-right:0!important}}';
    document.head.appendChild(css);

    let sel = null; // identifiant de la ligne choisie : [attribut, valeur]
    const idOf = tr => { for (const a of ['data-f', 'data-r', 'data-p', 'data-id']) if (tr.hasAttribute(a)) return [a, tr.getAttribute(a)]; return null; };
    const rowEl = () => { if (!sel) return null; return document.querySelector('.sv table.pt tr[' + sel[0] + '="' + CSS.escape(sel[1]) + '"]'); };
    const ctrls = tr => [...tr.querySelectorAll('input,select,textarea')].filter(e => e.type !== 'hidden');
    function head(tr, td) {
        const t = tr.closest('table'), i = [...tr.children].indexOf(td), hr = t && ((t.tHead && t.tHead.rows[0]) || t.querySelector('tr:has(> th)')), th = hr && hr.children[i];
        return (th && th.textContent.trim()) || '';
    }
    function panel() {
        let p = $('xri'); if (p) return p;
        p = document.createElement('aside'); p.id = 'xri'; p.dataset.xnodock = '1'; p.dataset.xsb = '1'; p.setAttribute('aria-label', 'Propriétés de la ligne');
        p.innerHTML = '<div id="xri-h"><b><small>PROPRIÉTÉS</small><span id="xri-t">—</span></b><button id="xri-x" title="Fermer (I)" aria-label="Fermer">✕</button></div><div id="xri-b"></div>';
        document.body.appendChild(p);
        $('xri-x').onclick = () => toggle(false);
        place(); return p;
    }
    function place() {
        const p = $('xri'); if (!p) return;
        const tb = $('toolbar') || $('top-bar'), top = tb ? Math.round(tb.getBoundingClientRect().bottom) : 96;
        const bar = $('xstat'); p.style.top = top + 'px'; p.style.bottom = (bar ? bar.offsetHeight : 0) + 'px';
    }
    function fill() {
        const b = $('xri-b'); if (!b || !document.documentElement.classList.contains('xri-on')) return;
        const tr = rowEl();
        document.querySelectorAll('.sv table.pt tr.xri-sel').forEach(r => { if (r !== tr) r.classList.remove('xri-sel'); });
        if (!tr) { if (b.dataset.key === '-') return; b.dataset.key = '-'; $('xri-t').textContent = 'Aucune ligne choisie'; b.innerHTML = '<div id="xri-e">Cliquez une ligne du tableau : ses champs s’affichent ici, nommés comme les colonnes.</div>'; return; }
        tr.classList.add('xri-sel');
        const C = ctrls(tr);
        const ti = (C.find(c => c.type !== 'checkbox' && c.value) || {}).value || 'Ligne';
        if ($('xri-t').textContent !== ti) $('xri-t').textContent = ti;
        // même ligne, mêmes champs : on met seulement les valeurs à jour (sauf le champ en cours de saisie)
        const key = sel.join('=') + '#' + C.length, act = document.activeElement && b.contains(document.activeElement) ? document.activeElement.dataset.xri : null;
        if (b.dataset.key === key) {
            C.forEach((c, i) => { const pr = b.querySelector('[data-xri="' + i + '"]'); if (!pr || String(i) === act) return; if (c.type === 'checkbox') pr.checked = c.checked; else pr.value = c.value; });
            return;
        }
        b.innerHTML = ''; b.dataset.key = key;
        C.forEach((c, i) => {
            const td = c.closest('td'), lab = head(tr, td) || c.getAttribute('aria-label') || c.title || c.placeholder || c.dataset.k || 'Champ';
            const f = document.createElement('label'); f.className = 'xri-f';
            const s = document.createElement('span'); s.textContent = lab; f.appendChild(s);
            let pr;
            if (c.tagName === 'SELECT') { pr = document.createElement('select'); pr.innerHTML = c.innerHTML; pr.value = c.value; }
            else if (c.tagName === 'TEXTAREA') { pr = document.createElement('textarea'); pr.value = c.value; }
            else { pr = document.createElement('input'); pr.type = c.type || 'text'; ['min', 'max', 'step', 'placeholder'].forEach(a => { if (c.hasAttribute(a)) pr.setAttribute(a, c.getAttribute(a)); }); if (c.type === 'checkbox') pr.checked = c.checked; else pr.value = c.value; }
            if (c.getAttribute('list')) { pr.setAttribute('list', c.getAttribute('list')); }
            pr.dataset.xri = i;
            const push = ev => {
                const real = ctrls(rowEl() || tr)[i]; if (!real) return;
                if (real.type === 'checkbox') real.checked = pr.checked; else real.value = pr.value;
                real.dispatchEvent(new Event('input', { bubbles: true }));
                if (ev.type === 'change') real.dispatchEvent(new Event('change', { bubbles: true }));
            };
            pr.addEventListener(c.type === 'checkbox' || c.tagName === 'SELECT' ? 'change' : 'input', push);
            if (c.type !== 'checkbox' && c.tagName !== 'SELECT') pr.addEventListener('change', push);
            f.appendChild(pr); b.appendChild(f);
        });
        // actions de la ligne (dupliquer, supprimer…) : mêmes boutons que dans le tableau
        const A = [...tr.querySelectorAll('button')].filter(x => x.offsetParent);
        if (A.length) {
            const a = document.createElement('div'); a.id = 'xri-a';
            A.forEach(x => { let t = (x.title || x.getAttribute('aria-label') || x.textContent || '').trim(); const glyph = (x.textContent || '').trim(); if (x.hasAttribute('data-del') || (/^[✕×x✖]$/i.test(glyph) && (!x.title || /^fermer$/i.test(x.title)))) t = 'Supprimer'; /* la croix d'une ligne supprime : le titre « Fermer » posé automatiquement serait trompeur */ if (!t) return; const n = document.createElement('button'); n.textContent = t.split(/ : | — | \(/)[0].slice(0, 28); n.title = t; n.onclick = () => { const r = rowEl(); const y = r && [...r.querySelectorAll('button')].filter(z => z.offsetParent)[A.indexOf(x)]; if (y) y.click(); setTimeout(fill, 120); }; a.appendChild(n); });
            b.appendChild(a);
        }
    }
    function toggle(v) {
        const on = v == null ? !document.documentElement.classList.contains('xri-on') : v;
        try { localStorage.setItem(K, on ? '1' : '0'); } catch (e) { }
        document.documentElement.classList.toggle('xri-on', on);
        const btn = $('xri-btn'); if (btn) btn.classList.toggle('btn-active', on);
        if (on) { panel(); place(); if (!rowEl()) { const f = document.querySelector('.sv table.pt tr[data-f],.sv table.pt tr[data-r],.sv table.pt tr[data-p]'); if (f) sel = idOf(f); } fill(); }
        else document.querySelectorAll('.sv table.pt tr.xri-sel').forEach(r => r.classList.remove('xri-sel'));
        dispatchEvent(new Event('resize'));
    }
    function button() {
        const tb = $('toolbar'); if (!tb || $('xri-btn')) return;
        const ref = $('xfocus-btn');
        const b = document.createElement('button'); b.id = 'xri-btn'; b.title = 'Propriétés (I) : afficher / masquer le panneau de la ligne choisie';
        b.innerHTML = '<span class="btn-icon">▤</span><span class="btn-label">Propriétés</span>';
        b.onclick = () => toggle();
        if (ref && ref.parentNode) ref.after(b); else tb.appendChild(b);
        b.classList.toggle('btn-active', document.documentElement.classList.contains('xri-on'));
    }
    function init() {
        button();
        // choisir une ligne : clic n'importe où dans la ligne, ou entrée dans un de ses champs
        const pick = e => { const tr = e.target.closest && e.target.closest('.sv table.pt tr'); if (!tr || !ctrls(tr).length) return; const id = idOf(tr); if (!id) return; sel = id; fill(); };
        document.addEventListener('click', pick, true);
        document.addEventListener('focusin', pick);
        // le tableau se redessine après chaque saisie : on suit la même ligne
        let t = 0; new MutationObserver(ms => { if (ms.every(m => m.target.closest && m.target.closest('#xri,#xstat'))) return; clearTimeout(t); t = setTimeout(() => { button(); fill(); }, 80); }).observe(document.body, { childList: true, subtree: true });
        document.addEventListener('input', e => { if (e.target.closest && e.target.closest('.sv table.pt')) { clearTimeout(t); t = setTimeout(fill, 60); } });
        addEventListener('keydown', e => {
            if (e.key !== 'i' && e.key !== 'I' || e.ctrlKey || e.metaKey || e.altKey) return;
            const a = document.activeElement; if (a && (/^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName) || a.isContentEditable)) return;
            e.preventDefault(); toggle();
        });
        addEventListener('resize', place);
        if (open() && innerWidth >= 900) toggle(true);
    }
    if (document.readyState === 'loading') addEventListener('DOMContentLoaded', () => setTimeout(init, 300)); else setTimeout(init, 300);
    window.XROWINSP = { toggle, fill };
})();
