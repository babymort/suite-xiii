// SUITE XIII — module commun. Source : xiii-src/suite-tip.js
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
        const P = body.replace(k, ' ').split(/ ?: | — |\. | \(| ; /).map(x => x.replace(/[)\s]+$/, '').trim()).filter(Boolean); if (!P.length) return t;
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
