// SUITE XIII — module commun. Source : xiii-src/suite-guides.js
// =====================================================================
//  SUITE XIII — XGUIDES : guides courts (saison 7, premier contact)
//  Les guides « 📖 Guide … » faisaient 250 à 400 mots d'un bloc. Ils s'ouvrent maintenant repliés :
//  la phrase d'introduction, puis les titres des parties ; un clic sur une partie la déplie,
//  « Tout afficher » déplie tout. Aucun texte n'est retiré.
// =====================================================================
(function () {
    if (window.XGUIDES) return; window.XGUIDES = 1;
    const css = '.xgd-h{cursor:pointer;user-select:none;display:flex;align-items:center;gap:6px;margin:6px 0!important}.xgd-h::before{content:"";width:6px;height:6px;border:solid currentColor;border-width:0 2px 2px 0;transform:rotate(-45deg);opacity:.6;transition:transform .15s}.xgd-h.xgd-on::before{transform:rotate(45deg)}.xgd-hide{display:none!important}.xgd-all{all:unset;cursor:pointer;font-size:12px;opacity:.75;text-decoration:underline;margin:6px 0 2px;display:inline-block}';
    const st = document.createElement('style'); st.textContent = css; (document.head || document.documentElement).appendChild(st);
    const isGuide = el => /^\W*Guide\b/i.test((el.textContent || '').trim()) && el.textContent.length < 80;
    function fold(box) {
        if (box.dataset.xgd) return; const heads = [...box.querySelectorAll('h4')]; if (heads.length < 2) return;
        box.dataset.xgd = 1; const parts = [];
        heads.forEach(h => { const body = []; let n = h.nextElementSibling; while (n && n.tagName !== 'H4' && !n.classList.contains('hint') && !n.querySelector('button')) { body.push(n); n = n.nextElementSibling; }
            if (!body.length) return; h.classList.add('xgd-h'); body.forEach(b => b.classList.add('xgd-hide')); parts.push([h, body]);
            h.onclick = () => { const on = h.classList.toggle('xgd-on'); body.forEach(b => b.classList.toggle('xgd-hide', !on)); }; });
        if (!parts.length) return;
        const all = document.createElement('button'); all.type = 'button'; all.className = 'xgd-all'; all.textContent = 'Tout afficher';
        all.onclick = () => { const open = all.textContent === 'Tout afficher'; parts.forEach(([h, body]) => { h.classList.toggle('xgd-on', open); body.forEach(b => b.classList.toggle('xgd-hide', !open)); }); all.textContent = open ? 'Replier' : 'Tout afficher'; };
        parts[0][0].parentNode.insertBefore(all, parts[0][0]);
    }
    function scan(root) {
        (root.querySelectorAll ? root.querySelectorAll('h2,h3,.modal-title,.m-title') : []).forEach(t => { if (!isGuide(t)) return; let box = t.parentElement; for (let i = 0; i < 4 && box && box.querySelectorAll('h4').length < 2; i++) box = box.parentElement; if (box) fold(box); });
    }
    const mo = new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1) { scan(n); if (n.parentElement) scan(n.parentElement); } })));
    const go = () => { scan(document.body); mo.observe(document.body, { childList: true, subtree: true }); };
    if (document.body) go(); else document.addEventListener('DOMContentLoaded', go);
})();
