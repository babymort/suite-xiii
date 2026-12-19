// SUITE XIII — module commun. Source : xiii-src/suite-linkerr.js
// =====================================================================
//  SUITE XIII — XLINKERR : une seule page « lien incomplet » (audit de décembre, lot 3)
//  Les pages ouvertes par lien ou QR code (VITRINE, ARRIVÉE, ANNONCES, VOIR, POSTO client, PROJET,
//  PROMPTEUR, DIRECT…) affichaient chacune leur propre message d'erreur, dans neuf présentations
//  différentes. Elles appellent maintenant XLINKERR(titre, explication) : même écran partout,
//  sobre, lisible au téléphone, qui dit quoi faire.
//  La page peut appeler avant le chargement du module : l'appel est mis en attente dans window.__xle.
// =====================================================================
(function () {
    if (window.XLINKERR && window.XLINKERR.real) return;
    const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
    const css = '#xle{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:24px;background:#151515;color:#ececec;font:16px/1.5 "Segoe UI Variable","Segoe UI",system-ui,-apple-system,Roboto,sans-serif}' +
        '#xle .xle-b{max-width:440px;width:100%;text-align:left;border-top:3px solid #f0b378;background:#1f1f1f;border-radius:10px;padding:26px 24px 22px}' +
        '#xle svg{width:34px;height:34px;color:#f0b378;margin-bottom:10px}#xle h1{margin:0 0 8px;font:650 21px/1.25 "Segoe UI Variable","Segoe UI",system-ui,-apple-system,Roboto,sans-serif;letter-spacing:0;text-transform:none;color:#fff}#xle p{font-family:inherit}' +
        '#xle p{margin:0 0 6px;color:#b9b9b9;font-size:15px}#xle .xle-f{margin-top:18px;font-size:12px;color:#7d7d7d;letter-spacing:.04em}' +
        'body.xle-on>*:not(#xle){visibility:hidden!important}';
    function show(title, text) {
        if (!document.body) { document.addEventListener('DOMContentLoaded', () => show(title, text)); return; }
        if (!document.getElementById('xle-css')) { const st = document.createElement('style'); st.id = 'xle-css'; st.textContent = css; document.head.appendChild(st); }
        let el = document.getElementById('xle'); if (!el) { el = document.createElement('div'); el.id = 'xle'; el.setAttribute('role', 'alert'); document.body.appendChild(el); }
        const parts = [].concat(text || 'Demandez à la production de vous renvoyer le lien ou le QR code.');
        el.innerHTML = '<div class="xle-b"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 15l-2 2a3.5 3.5 0 0 1-5-5l3-3a3.5 3.5 0 0 1 5 0"/><path d="M15 9l2-2a3.5 3.5 0 0 1 5 5l-3 3a3.5 3.5 0 0 1-5 0"/><path d="M4 4l16 16"/></svg>' +
            '<h1>' + esc(title || 'Lien incomplet') + '</h1>' + parts.map(p => '<p>' + esc(p) + '</p>').join('') + '<div class="xle-f">SUITE XIII</div></div>';
        document.body.classList.add('xle-on');
    }
    const q = window.__xle; window.XLINKERR = show; window.XLINKERR.real = 1;
    if (q) show(q[0], q[1]);
})();
