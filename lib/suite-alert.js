// SUITE XIII — module commun. Source : xiii-src/suite-alert.js
// =====================================================================
//  SUITE XIII — XALERT : fenêtre de message aux couleurs XIII (audit de décembre, lot 4)
//  Les outils appelaient environ 400 fois alert() : fenêtre grise du navigateur « localhost indique… »,
//  hors charte, bloquante, très laide sur téléphone. alert() ouvre maintenant une fenêtre de la suite :
//  même texte, bouton OK, Entrée ou Échap pour fermer, plusieurs messages à la suite sont mis en file.
//  alert() ne bloque plus le code qui suit (il ne bloquait que l'affichage, aucun outil n'en dépend).
//  confirm() et prompt() restent ceux du navigateur : ils doivent rendre une réponse sur-le-champ.
// =====================================================================
(function () {
    if (window.XALERT) return;
    const native = window.alert.bind(window); const Q = []; let open = false;
    const css = '#xal-ov{position:fixed;inset:0;z-index:2147483100;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(0,0,0,.45)}' +
        '#xal{max-width:460px;width:100%;background:var(--bg-panel,#262626);color:var(--text-main,#ececec);border:1px solid rgba(255,255,255,.08);border-top:3px solid #f0b378;border-radius:10px;padding:20px 20px 16px;box-shadow:0 18px 48px rgba(0,0,0,.45);font:15px/1.5 "Segoe UI Variable","Segoe UI",system-ui,-apple-system,Roboto,sans-serif}' +
        '#xal p{margin:0 0 16px;white-space:pre-wrap;overflow-wrap:anywhere;max-height:60vh;overflow:auto}#xal div{text-align:right}' +
        '#xal button{min-width:88px;min-height:40px;padding:0 18px;border:0;border-radius:8px;background:#f0b378;color:#1b1406;font:600 14px inherit;font-family:inherit;cursor:pointer}#xal button:focus-visible{outline:2px solid #fff;outline-offset:2px}' +
        'body.xsobre.xfll #xal,html[data-theme=light] #xal{background:#fff;color:#1f1f1f;border-color:#ddd}';
    function next() {
        if (open || !Q.length) return;
        if (!document.body) { document.addEventListener('DOMContentLoaded', next, { once: true }); return; }
        if (!document.getElementById('xal-css')) { const st = document.createElement('style'); st.id = 'xal-css'; st.textContent = css; document.head.appendChild(st); }
        open = true; const msg = Q.shift(); const prev = document.activeElement;
        const ov = document.createElement('div'); ov.id = 'xal-ov';
        ov.innerHTML = '<div id="xal" role="alertdialog" aria-modal="true"><p></p><div><button type="button">OK</button></div></div>';
        ov.querySelector('p').textContent = msg; document.body.appendChild(ov);
        const btn = ov.querySelector('button');
        const close = () => { document.removeEventListener('keydown', key, true); ov.remove(); open = false; try { prev && prev.focus && prev.focus(); } catch (e) { } next(); };
        const key = e => { if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); } };
        btn.onclick = close; document.addEventListener('keydown', key, true); setTimeout(() => btn.focus(), 0);
    }
    window.alert = function (m) { try { Q.push(m == null ? '' : String(m)); next(); } catch (e) { native(m); } };
    window.XALERT = { native };
})();
