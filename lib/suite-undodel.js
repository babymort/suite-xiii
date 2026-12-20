// SUITE XIII — module commun. Source : xiii-src/suite-undodel.js
// SUITE XIII — saison 7, grand audit final (règle « action destructive ») :
// la croix d'une ligne de tableau supprimait sans rien dire. Désormais un message confirme ce qui a été supprimé,
// en le nommant, avec « Annuler » (le même retour arrière que Ctrl+Z / bouton Annuler de l'outil), pendant 6 s.
(() => {
    if (window.XUNDODEL) return; window.XUNDODEL = 1;
    const st = document.createElement('style');
    st.textContent = '#xud{position:fixed;left:50%;bottom:46px;transform:translateX(-50%);z-index:2000;display:flex;align-items:center;gap:12px;padding:9px 10px 9px 16px;border-radius:9px;background:var(--bg-panel,#2a2a2c);border:1px solid var(--border,rgba(255,255,255,.14));color:var(--text-main,#eee);font:13px/1.3 Inter,system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.35);max-width:min(560px,calc(100vw - 32px))}' +
        '#xud span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#xud button{flex:none;min-height:28px;padding:0 12px;border-radius:6px;border:1px solid var(--accent,#f0b429);background:none;color:var(--accent,#f0b429);font:600 12.5px Inter,system-ui,sans-serif;cursor:pointer}' +
        '@media print{#xud{display:none!important}}';
    document.head.appendChild(st);
    const isDel = b => { const g = (b.textContent || '').trim(), t = b.title || b.getAttribute('aria-label') || ''; return b.hasAttribute('data-del') || /^(supprimer|retirer)/i.test(t) || (/^[✕×✖]$/.test(g) && (!t || /^fermer$/i.test(t))); };
    let tm = 0;
    function say(name) {
        let d = document.getElementById('xud'); if (d) d.remove();
        d = document.createElement('div'); d.id = 'xud'; d.setAttribute('role', 'status'); d.dataset.xnodock = '1';
        const s = document.createElement('span'); s.textContent = (name ? '« ' + name + ' » supprimé' : 'Ligne supprimée'); d.appendChild(s);
        const u = document.getElementById('xu-undo');
        if (u) { const b = document.createElement('button'); b.textContent = 'Annuler'; b.onclick = () => { u.click(); d.remove(); }; d.appendChild(b); }
        document.body.appendChild(d); clearTimeout(tm); tm = setTimeout(() => d.remove(), 6000);
    }
    document.addEventListener('click', e => {
        const b = e.target.closest && e.target.closest('button'); if (!b || !isDel(b)) return;
        const tr = b.closest('tr'); if (!tr || !tr.closest('table')) return;
        const tb = tr.closest('tbody') || tr.closest('table'), n0 = tb.querySelectorAll('tr').length;
        const f = [...tr.querySelectorAll('input:not([type=checkbox]),select')].find(i => i.value && i.value.length > 1);
        const name = (f ? f.value : (tr.cells[1] || tr.cells[0] || {}).textContent || '').trim().slice(0, 40);
        setTimeout(() => { if (!tr.isConnected || (tb.isConnected && tb.querySelectorAll('tr').length < n0)) say(name); }, 150);
    }, true);
})();
