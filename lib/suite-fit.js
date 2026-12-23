// SUITE XIII — module commun. Source : xiii-src/suite-fit.js
// SUITE XIII — XPLACE : cadrage de SYNO et PLANO dans la place vraiment libre (saison 7, phase F).
// Les panneaux posés sur le plan (légende, mini-carte, étages, propriétés) occupent les coins : pour chacun on essaie de
// se décaler sur le côté, en hauteur, ou pas du tout si le contenu ne le touche pas, et on garde le cadrage le plus grand.
//   XPLACE.best(conteneur, largeur, hauteur du contenu, [panneaux], { pad, max }) → { z, x, y } : zoom et coin haut gauche, en pixels du conteneur
window.XPLACE = {
    best(box, bw, bh, els, o) {
        const c = box.getBoundingClientRect(), sb = document.getElementById('xstat'), W = box.clientWidth, H = sb && sb.offsetHeight ? Math.min(box.clientHeight, sb.getBoundingClientRect().top - c.top) : box.clientHeight, pad = (o && o.pad) || 28, gap = 16, max = (o && o.max) || 3;
        const R = els.filter(e => e && e.offsetWidth && getComputedStyle(e).visibility !== 'hidden').map(e => { const r = e.getBoundingClientRect(); return { l: r.left - c.left, t: r.top - c.top, r: r.right - c.left, b: r.bottom - c.top }; })
            .filter(r => r.r > 0 && r.b > 0 && r.l < W && r.t < H && r.r - r.l < W * .6);
        let win = null;
        for (let n = 0; n < Math.pow(3, R.length); n++) {
            const f = { l: pad, t: pad, r: W - pad, b: H - pad }; let k = n;
            for (const r of R) { const m = k % 3; k = (k - m) / 3;
                if (m === 1) { if ((r.l + r.r) / 2 < W / 2) f.l = Math.max(f.l, r.r + gap); else f.r = Math.min(f.r, r.l - gap); }
                if (m === 2) { if ((r.t + r.b) / 2 < H / 2) f.t = Math.max(f.t, r.b + gap); else f.b = Math.min(f.b, r.t - gap); } }
            const w = f.r - f.l, h = f.b - f.t; if (w < 80 || h < 80) continue;
            const z = Math.min(w / bw, h / bh, max), x = f.l + (w - bw * z) / 2, y = f.t + (h - bh * z) / 2;
            if (R.some(r => x < r.r + 6 && x + bw * z > r.l - 6 && y < r.b + 6 && y + bh * z > r.t - 6)) continue;
            const off = Math.abs(x + bw * z / 2 - W / 2) + Math.abs(y + bh * z / 2 - H / 2); // à zoom égal, le plus centré
            if (!win || z > win.z * 1.005 || (z > win.z * .995 && off < win.off)) win = { z, x, y, off };
        }
        if (!win) { const z = Math.min((W - 2 * pad) / bw, (H - 2 * pad) / bh, max); win = { z, x: (W - bw * z) / 2, y: (H - bh * z) / 2 }; }
        return win;
    }
};
