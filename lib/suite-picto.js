// SUITE XIII — module commun. Source : xiii-src/suite-picto.js
// =====================================================================
//  SUITE XIII — XPICTO : miniatures d'équipements lisibles (saison 7, phase V)
//  Audit des 67 pictos dessinés (SYNO, PLANO, MATOS, CATALOGUE, SONO, LUMO, PACKINGO, DEVISO, CADRO) :
//  à la taille réelle de la liste (54 × 38 px), les petits objets (PTZ, action cam, micro cravate, carte
//  mémoire, timecode…) n'occupaient qu'un quart du cadre, et les appareils gris foncé disparaissaient sur
//  le fond gris foncé. Deux corrections, sans redessiner :
//  • chaque picto est recadré sur l'objet lui-même (le dessin remplit la vignette) ;
//  • la vignette passe sur un fond gris clair neutre, comme une photo de catalogue, avec un fin contour
//    qui détache les objets clairs (micro studio, parabole, ordinateur).
// =====================================================================
(function () {
    if (window.XPICTO) return; window.XPICTO = 1;
    const st = document.createElement('style'); st.textContent = '.ximg-t{background:linear-gradient(#dcdee2,#c4c7cd)!important;filter:drop-shadow(0 0 .6px rgba(0,0,0,.55))}';
    (document.head || document.documentElement).appendChild(st);
    const done = new Map(), MARK = encodeURIComponent('viewBox="0 0 200 140"');
    let host = null;
    function crop(src) {
        if (done.has(src)) return done.get(src);
        let out = src;
        try {
            const txt = decodeURIComponent(src.slice(src.indexOf(',') + 1));
            if (!host) { host = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); host.setAttribute('style', 'position:absolute;left:-9999px;top:0;width:200px;height:140px;visibility:hidden'); document.body.appendChild(host); }
            host.innerHTML = txt.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
            const b = host.getBBox();
            if (b.width > 4 && b.height > 4 && (b.width < 185 || b.height < 125)) {
                const p = Math.max(b.width, b.height) * 0.06, x = Math.max(0, b.x - p), y = Math.max(0, b.y - p), w = Math.min(200 - x, b.width + 2 * p), h = Math.min(140 - y, b.height + 2 * p);
                out = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(txt.replace('viewBox="0 0 200 140" width="200" height="140"', 'viewBox="' + [x, y, w, h].map(v => v.toFixed(1)).join(' ') + '" width="' + w.toFixed(0) + '" height="' + h.toFixed(0) + '"'));
            }
            host.innerHTML = '';
        } catch (e) { }
        done.set(src, out); return out;
    }
    function fix(img) { const s = img.getAttribute('src') || ''; if (s.startsWith('data:image/svg+xml') && s.includes(MARK)) { const c = crop(s); if (c !== s) img.setAttribute('src', c); } }
    const scan = root => { if (root.tagName === 'IMG') fix(root); else if (root.querySelectorAll) root.querySelectorAll('img[src^="data:image/svg+xml"]').forEach(fix); };
    const go = () => { scan(document.body); new MutationObserver(ms => ms.forEach(m => { if (m.type === 'attributes') fix(m.target); else m.addedNodes.forEach(n => n.nodeType === 1 && scan(n)); })).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] }); };
    if (document.body) go(); else document.addEventListener('DOMContentLoaded', go);
})();
