// SUITE XIII — module commun. Source : xiii-src/suite-zero.js
// =====================================================================
//  SUITE XIII — XZERO : pas de tuiles de chiffres à zéro sur un écran vide (audit de décembre, lot 5)
//  BACKUPO affichait six tuiles « 0 o », ÉCHANGES six « 0 », PACKINGO et GRAPHICO pareil, avant toute saisie :
//  du bruit qui fait croire à une erreur. Une rangée de chiffres (#ws-stats, .kp) se cache tant que
//  toutes ses valeurs valent zéro, et revient dès qu'un chiffre bouge.
// =====================================================================
(function () {
    if (window.XZERO) return; window.XZERO = 1;
    const st = document.createElement('style'); st.textContent = '.xzero{display:none!important}'; (document.head || document.documentElement).appendChild(st);
    function check() {
        document.querySelectorAll('#ws-stats,.kp').forEach(box => {
            // valeurs = feuilles du DOM dont le texte commence par un chiffre (« 0 o », « 0/0 », « 0,0 kg ») ; les libellés (« total 3 copies », « J1 ») sont ignorés
            const vals = [...box.querySelectorAll('*')].filter(e => e.children.length === 0 && /^\s*[-–]?\d/.test(e.textContent)).map(e => e.textContent.trim().match(/^[-–]?[\d.,/: ]+/)[0]);
            if (!vals.length) return;
            box.classList.toggle('xzero', vals.every(v => !/[1-9]/.test(v)));
        });
    }
    let t; const run = () => { clearTimeout(t); t = setTimeout(check, 150); };
    const go = () => { check(); new MutationObserver(run).observe(document.body, { childList: true, subtree: true, characterData: true }); };
    if (document.body) go(); else document.addEventListener('DOMContentLoaded', go);
})();
