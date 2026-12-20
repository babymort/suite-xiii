// SUITE XIII — module commun. Source : xiii-src/suite-unslop.js
// SUITE XIII — saison 7, phase E « Passe unslop » : plus de tiret long dans l'interface.
// « A — b… » devient « A : b… » (suite en minuscule : une explication) ou « A · B » (deux libellés côte à côte).
// Seuls les textes et bulles de l'interface changent à l'affichage : champs, zones éditables, tableaux de données
// et contenus du projet ne sont jamais touchés, rien n'est réécrit dans les données enregistrées.
(() => {
    if (window.XUNSLOP) return; window.XUNSLOP = 1;
    const SKIP = 'input,textarea,select,option,script,style,code,pre,svg,canvas,[contenteditable=""],[contenteditable=true],table.pt,.xgl-keep,[data-xunslop=off]';
    const fix = s => s.replace(/\s+—\s+(.)/g, (m, c) => (c === c.toLowerCase() && c !== c.toUpperCase() ? ' : ' : ' · ') + c).replace(/\s+—$/, '').replace(/^—\s+/, '');
    function run(root) {
        if (!root || root.nodeType !== 1 || root.closest && root.closest(SKIP)) return;
        const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n;
        while ((n = w.nextNode())) { const v = n.nodeValue; if (v.indexOf('—') < 0 || v.trim() === '—') continue; const p = n.parentElement; if (!p || p.closest(SKIP)) continue; const f = fix(v); if (f !== v) n.nodeValue = f; }
        root.querySelectorAll('[title*="—"],[aria-label*="—"],[placeholder*="—"]').forEach(e => { if (e.closest('table.pt,[contenteditable=true]')) return; ['title', 'aria-label', 'placeholder'].forEach(a => { const v = e.getAttribute(a); if (v && v.indexOf('—') > -1 && v.trim() !== '—') e.setAttribute(a, fix(v)); }); });
    }
    let q = new Set(), t = 0;
    const flush = () => { t = 0; const L = [...q]; q.clear(); L.forEach(e => { if (e.isConnected) run(e); }); };
    const go = () => {
        run(document.body);
        new MutationObserver(ms => { for (const m of ms) { const e = m.type === 'characterData' ? m.target.parentElement : m.target; if (e) q.add(e); } if (!t) t = setTimeout(flush, 120); })
            .observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['title', 'aria-label', 'placeholder'] });
    };
    if (document.body) go(); else addEventListener('DOMContentLoaded', go);
})();
