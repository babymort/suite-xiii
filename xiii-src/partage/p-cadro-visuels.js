// =====================================================================
//  CADRO XIII — visuels dynamiques (SVG et canvas), partagés avec la version mobile
// =====================================================================
const CDV = (() => {
    const nf = CD.nf, E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const TXT = 'fill="var(--text-muted)" font-size="11"', ACC = 'var(--accent-text)';
    const nice = x => { const p = Math.pow(10, Math.floor(Math.log10(x))), n = x / p; return (n < 1.5 ? 1 : n < 3.5 ? 2 : n < 7.5 ? 5 : 10) * p; };
    // vue de dessus : cône de champ, plan du sujet, profondeur de champ
    function top(o) {
        const Wv = 600, Hv = 270, cx = 44, cy = Hv / 2, s = o.s, W = o.W, far = isFinite(o.far) ? o.far : Infinity;
        let xmax = Math.max(s * 1.3, isFinite(far) ? Math.min(far * 1.08, s * 3) : s * 1.6); const k = Math.min((Wv - cx - 30) / xmax, (Hv / 2 - 26) / Math.max(.01, W / 2 * 1.0));
        xmax = (Wv - cx - 30) / k; const X = d => cx + d * k, hw = Math.tan(CD.rad(o.hfov / 2)), step = nice(xmax / 6);
        let g = '<svg viewBox="0 0 ' + Wv + ' ' + Hv + '" class="cdv" role="img" aria-label="Vue de dessus du champ">';
        for (let d = 0; d <= xmax; d += step) g += '<line x1="' + X(d) + '" y1="10" x2="' + X(d) + '" y2="' + (Hv - 22) + '" stroke="var(--border-color)" stroke-dasharray="2 4"/><text x="' + X(d) + '" y="' + (Hv - 8) + '" text-anchor="middle" ' + TXT + '>' + nf(d, d < 10 ? 1 : 0) + ' m</text>';
        const cone = (d) => [X(d), cy - hw * d * k, X(d), cy + hw * d * k];
        const e = cone(xmax); const clip = 'cdclip' + Math.round(Math.random() * 1e6);
        g += '<defs><clipPath id="' + clip + '"><rect x="0" y="0" width="' + Wv + '" height="' + (Hv - 24) + '"/></clipPath></defs><g clip-path="url(#' + clip + ')">';
        g += '<polygon points="' + cx + ',' + cy + ' ' + e[0] + ',' + e[1] + ' ' + e[2] + ',' + e[3] + '" fill="rgba(var(--accent),.10)"/>';
        if (o.near != null) { const n0 = Math.max(0, o.near), f1 = isFinite(far) ? Math.min(far, xmax) : xmax; g += '<rect x="' + X(n0) + '" y="6" width="' + Math.max(1, X(f1) - X(n0)) + '" height="' + (Hv - 34) + '" fill="rgba(102,187,106,.20)" stroke="rgba(102,187,106,.6)"/>'; }
        g += '<line x1="' + cx + '" y1="' + cy + '" x2="' + e[0] + '" y2="' + e[1] + '" stroke="' + ACC + '" stroke-width="1.5"/><line x1="' + cx + '" y1="' + cy + '" x2="' + e[2] + '" y2="' + e[3] + '" stroke="' + ACC + '" stroke-width="1.5"/>';
        g += '<line x1="' + cx + '" y1="' + cy + '" x2="' + X(xmax) + '" y2="' + cy + '" stroke="var(--text-dim)" stroke-dasharray="5 4"/>';
        const sp = cone(s); g += '<line x1="' + sp[0] + '" y1="' + sp[1] + '" x2="' + sp[2] + '" y2="' + sp[3] + '" stroke="var(--text-main)" stroke-width="2"/>';
        if (o.subjW) g += '<rect x="' + (X(s) - 5) + '" y="' + (cy - o.subjW / 2 * k) + '" width="10" height="' + Math.max(3, o.subjW * k) + '" rx="3" fill="#ef5350"/>';
        g += '</g>';
        g += '<g transform="translate(' + cx + ',' + cy + ')"><rect x="-34" y="-14" width="26" height="28" rx="3" fill="var(--bg-input)" stroke="' + ACC + '"/><path d="M-8 -9 L8 -16 L8 16 L-8 9 Z" fill="var(--bg-input)" stroke="' + ACC + '"/></g>';
        const ty = Math.max(14, sp[1] - 8);
        g += '<text x="' + (X(s) + 6) + '" y="' + ty + '" fill="var(--text-main)" font-size="12" font-weight="700">champ ' + nf(W, 2) + ' m</text>';
        g += '<text x="' + ((cx + X(s)) / 2) + '" y="' + (cy - 7) + '" text-anchor="middle" fill="' + ACC + '" font-size="12" font-weight="700">' + nf(s, 2) + ' m</text>';
        g += '<text x="' + (cx + 40) + '" y="' + (cy + 4) + '" ' + TXT + '>' + nf(o.hfov, 1) + '°</text>';
        if (o.near != null) g += '<text x="' + (X(Math.max(0, o.near)) + 4) + '" y="' + (Hv - 34) + '" fill="#66bb6a" font-size="11">PdC ' + nf(o.near, 2) + ' → ' + (isFinite(far) ? nf(far, 2) + ' m' : '∞') + '</text>';
        return g + '</svg>';
    }
    // vue caméra : cadre au format livré, personnage à l'échelle
    function frame(o) {
        const a = o.aspect, Wv = 440, Hv = Math.max(110, Math.min(360, Wv / a)), Wp = Wv, hp = Hv - 8, ppm = hp / o.Hf, cy = Hv / 2, ground = cy + o.camH * ppm, sw = o.Hsub * ppm;
        let g = '<svg viewBox="0 0 ' + (Wv + 8) + ' ' + (Hv + 8) + '" class="cdv" role="img" aria-label="Cadre vu par la caméra"><defs><clipPath id="cdfr"><rect x="4" y="4" width="' + Wp + '" height="' + hp + '"/></clipPath></defs>';
        g += '<rect x="4" y="4" width="' + Wp + '" height="' + hp + '" fill="var(--bg-panel-alt)" stroke="' + ACC + '" stroke-width="2"/><g clip-path="url(#cdfr)">';
        g += '<line x1="4" y1="' + cy + '" x2="' + (Wp + 4) + '" y2="' + cy + '" stroke="var(--text-dim)" stroke-dasharray="6 5"/><rect x="4" y="' + ground + '" width="' + Wp + '" height="' + Math.max(0, hp - ground + 4) + '" fill="rgba(var(--accent),.08)"/><line x1="4" y1="' + ground + '" x2="' + (Wp + 4) + '" y2="' + ground + '" stroke="var(--text-muted)"/>';
        const px = 4 + Wp / 2, top = ground - sw, head = Math.max(1.5, sw * .065), bodyTop = top + head * 2.1;
        g += '<g fill="#ef5350" opacity=".85"><circle cx="' + px + '" cy="' + (top + head) + '" r="' + head + '"/><rect x="' + (px - sw * .12) + '" y="' + bodyTop + '" width="' + (sw * .24) + '" height="' + (sw * .36) + '" rx="' + (sw * .06) + '"/><rect x="' + (px - sw * .09) + '" y="' + (bodyTop + sw * .34) + '" width="' + (sw * .07) + '" height="' + (ground - bodyTop - sw * .34) + '"/><rect x="' + (px + sw * .02) + '" y="' + (bodyTop + sw * .34) + '" width="' + (sw * .07) + '" height="' + (ground - bodyTop - sw * .34) + '"/></g>';
        g += '<rect x="' + (4 + Wp * .05) + '" y="' + (4 + hp * .05) + '" width="' + (Wp * .9) + '" height="' + (hp * .9) + '" fill="none" stroke="var(--text-dim)" stroke-dasharray="3 4"/><rect x="' + (4 + Wp * .1) + '" y="' + (4 + hp * .1) + '" width="' + (Wp * .8) + '" height="' + (hp * .8) + '" fill="none" stroke="var(--text-dim)" stroke-dasharray="3 4" opacity=".6"/>';
        for (let i = 1; i < 3; i++) g += '<line x1="' + (4 + Wp * i / 3) + '" y1="4" x2="' + (4 + Wp * i / 3) + '" y2="' + (hp + 4) + '" stroke="var(--border-color)"/><line x1="4" y1="' + (4 + hp * i / 3) + '" x2="' + (Wp + 4) + '" y2="' + (4 + hp * i / 3) + '" stroke="var(--border-color)"/>';
        g += '</g><text x="10" y="' + (Hv - 4) + '" ' + TXT + '>' + nf(o.Wf, 2) + ' m × ' + nf(o.Hf, 2) + ' m · personnage ' + nf(o.Hsub, 2) + ' m · axe à ' + nf(o.camH, 2) + ' m</text></svg>';
        return g;
    }
    // pile des montures : tirage objectif / bague / tirage caméra
    function mount(M) {
        const Wv = 600, Hv = 150, L = M.L ? M.L.ffd : 0, C = M.C ? M.C.ffd : 0, sc = 430 / Math.max(L, C, 30), sx = 540, y = 70;
        const xl = sx - L * sc, xc = sx - C * sc, near = Math.abs(xl - xc) < 110, lx = near ? xl - 6 : xl, la = near ? 'end' : 'middle', cx = near ? xc + 6 : xc, ca = near ? 'start' : 'middle', col = M.ok ? '#66bb6a' : '#ef5350';
        let g = '<svg viewBox="0 0 ' + Wv + ' ' + Hv + '" class="cdv" role="img" aria-label="Tirages mécaniques">';
        g += '<rect x="' + (sx - 3) + '" y="' + (y - 28) + '" width="6" height="56" fill="' + ACC + '"/><text x="' + sx + '" y="' + (y + 46) + '" text-anchor="middle" ' + TXT + '>capteur</text>';
        g += '<line x1="' + xc + '" y1="' + (y - 38) + '" x2="' + xc + '" y2="' + (y + 38) + '" stroke="var(--text-main)" stroke-width="3"/><text x="' + cx + '" y="' + (y - 44) + '" text-anchor="' + ca + '" fill="var(--text-main)" font-size="11" font-weight="700">boîtier ' + E(M.C ? M.C.id : '?') + '</text>';
        g += '<line x1="' + xc + '" y1="' + (y + 12) + '" x2="' + sx + '" y2="' + (y + 12) + '" stroke="var(--text-main)"/><text x="' + ((xc + sx) / 2) + '" y="' + (y + 26) + '" text-anchor="middle" fill="var(--text-main)" font-size="11">' + nf(C, 2) + ' mm</text>';
        g += '<line x1="' + xl + '" y1="' + (y - 38) + '" x2="' + xl + '" y2="' + (y + 38) + '" stroke="' + ACC + '" stroke-width="3" stroke-dasharray="5 3"/><text x="' + lx + '" y="' + (y - 44) + '" text-anchor="' + la + '" fill="' + ACC + '" font-size="11" font-weight="700">objectif ' + E(M.L ? M.L.id : '?') + '</text>';
        g += '<line x1="' + xl + '" y1="' + (y - 14) + '" x2="' + sx + '" y2="' + (y - 14) + '" stroke="' + ACC + '"/><text x="' + ((xl + sx) / 2 - 40) + '" y="' + (y - 18) + '" text-anchor="middle" fill="' + ACC + '" font-size="11">' + nf(L, 2) + ' mm</text>';
        if (M.kind === 'ring') g += '<rect x="' + Math.min(xl, xc) + '" y="' + (y - 8) + '" width="' + Math.abs(xc - xl) + '" height="20" fill="rgba(102,187,106,.35)" stroke="' + col + '"/><text x="' + ((xl + xc) / 2) + '" y="' + (y + 5) + '" text-anchor="middle" fill="var(--text-main)" font-size="11" font-weight="700">bague ' + nf(Math.max(0, M.thick), 1) + ' mm</text>';
        else if (M.kind === 'impossible') g += '<rect x="' + Math.min(xl, xc) + '" y="' + (y - 8) + '" width="' + Math.abs(xc - xl) + '" height="20" fill="rgba(239,83,80,.35)" stroke="' + col + '"/><text x="' + ((xl + xc) / 2) + '" y="' + (y + 5) + '" text-anchor="middle" fill="#ef5350" font-size="11" font-weight="700">✕ ' + nf(M.thick, 1) + ' mm</text>';
        else if (M.kind === 'optical') g += '<rect x="' + (xc - 60) + '" y="' + (y - 20) + '" width="60" height="44" rx="6" fill="rgba(var(--accent),.2)" stroke="' + ACC + '"/><text x="' + (xc - 30) + '" y="' + (y + 4) + '" text-anchor="middle" fill="var(--text-main)" font-size="12" font-weight="700">' + nf(M.k, 2) + '×</text>';
        return g + '</svg>';
    }
    // moiré : photosites par pixel d'écran selon la distance
    function chart(M, S) {
        const Wv = 600, Hv = 240, x0 = 46, x1 = 584, y0 = 14, y1 = 206, dmin = 0.5, dmax = Math.max(30, S.sscr * 1.5), ymin = .4, ymax = 40;
        const X = d => x0 + (Math.log(d) - Math.log(dmin)) / (Math.log(dmax) - Math.log(dmin)) * (x1 - x0), Y = r => y1 - (Math.log(clampR(r)) - Math.log(ymin)) / (Math.log(ymax) - Math.log(ymin)) * (y1 - y0);
        function clampR(r) { return Math.min(ymax, Math.max(ymin, r)); }
        let g = '<svg viewBox="0 0 ' + Wv + ' ' + Hv + '" class="cdv" role="img" aria-label="Risque de moiré selon la distance">';
        const bands = [[ymin, 1, 'rgba(239,83,80,.30)', 'très fort'], [1, 2, 'rgba(239,83,80,.18)', 'fort'], [2, 2.5, 'rgba(255,167,38,.22)', 'modéré'], [2.5, 4, 'rgba(255,235,59,.14)', 'faible'], [4, ymax, 'rgba(102,187,106,.16)', 'très faible']];
        bands.forEach(b => { g += '<rect x="' + x0 + '" y="' + Y(b[1]) + '" width="' + (x1 - x0) + '" height="' + (Y(b[0]) - Y(b[1])) + '" fill="' + b[2] + '"/><text x="' + (x1 - 4) + '" y="' + (Y(b[1]) + 12) + '" text-anchor="end" ' + TXT + '>' + b[3] + '</text>'; });
        [1, 2, 4, 10, 20].forEach(r => { g += '<line x1="' + x0 + '" y1="' + Y(r) + '" x2="' + x1 + '" y2="' + Y(r) + '" stroke="var(--border-color)"/><text x="' + (x0 - 4) + '" y="' + (Y(r) + 4) + '" text-anchor="end" ' + TXT + '>' + r + '</text>'; });
        [1, 2, 5, 10, 20, 30, 50].filter(d => d >= dmin && d <= dmax).forEach(d => { g += '<line x1="' + X(d) + '" y1="' + y0 + '" x2="' + X(d) + '" y2="' + y1 + '" stroke="var(--border-color)" stroke-dasharray="2 4"/><text x="' + X(d) + '" y="' + (y1 + 14) + '" text-anchor="middle" ' + TXT + '>' + d + ' m</text>'; });
        let pts = ''; for (let i = 0; i <= 80; i++) { const d = dmin * Math.pow(dmax / dmin, i / 80), m = M.f / (d * 1000 - M.f), r = M.pitch * M.co * m / M.ps; pts += X(d) + ',' + Y(r) + ' '; }
        g += '<polyline points="' + pts + '" fill="none" stroke="' + ACC + '" stroke-width="2.5"/>';
        g += '<line x1="' + X(S.sscr) + '" y1="' + y0 + '" x2="' + X(S.sscr) + '" y2="' + y1 + '" stroke="var(--text-main)" stroke-dasharray="4 3"/><circle cx="' + X(S.sscr) + '" cy="' + Y(M.r) + '" r="6" fill="var(--text-main)" stroke="' + ACC + '" stroke-width="2"/><text x="' + Math.min(X(S.sscr) + 8, x1 - 70) + '" y="' + (Y(M.r) - 10) + '" fill="var(--text-main)" font-size="12" font-weight="700">r = ' + nf(M.r, 2) + '</text>';
        g += '<text x="' + x0 + '" y="' + (Hv - 4) + '" ' + TXT + '>distance caméra → écran · r = photosites par pixel d\'écran (échelles logarithmiques)</text>';
        return g + '</svg>';
    }
    // simulation : ce que voit le capteur (fenêtre 200 × 120 photosites, 100 %)
    function sim(cv, M, S) {
        const nx = 200, ny = 120; cv.width = nx; cv.height = ny; const ctx = cv.getContext('2d'), img = ctx.createImageData(nx, ny), d = img.data;
        const px = M.r, py = M.r / Math.max(.05, M.co), roll = CD.rad(S.roll || 0), cr = Math.cos(roll), sr = Math.sin(roll), fill = Math.min(.98, Math.max(.1, S.pfill || .8)), bay = M.bayer, stripes = S.pat === 'stripes';
        const lit = (x, y) => { const X = x - nx / 2, Y = y - ny / 2, u = (X * cr + Y * sr) / px, v = (-X * sr + Y * cr) / py, fu = u - Math.floor(u), fv = v - Math.floor(v); return fu < fill && (stripes || fv < fill) ? 1 : 0; };
        const box = (x, y) => { let s = 0; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) s += lit(x + (i + .5) / 3, y + (j + .5) / 3); return s / 9; };
        for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
            let R, G, B;
            if (bay) { const bx = x & ~1, by = y & ~1; R = box(bx, by); B = box(bx + 1, by + 1); G = (box(bx + 1, by) + box(bx, by + 1)) / 2; } else { R = G = B = box(x, y); }
            const o = (y * nx + x) * 4; d[o] = R * 255; d[o + 1] = G * 255; d[o + 2] = B * 255; d[o + 3] = 255;
        }
        ctx.putImageData(img, 0, 0);
    }
    // courbe EXIF / lecture : résumé de capteur en HTML
    return { top, frame, mount, chart, sim, E };
})();
