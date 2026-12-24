// =====================================================================
//  CADRO XIII — moteur de calcul (aucun accès au DOM : partagé avec la version mobile)
//  Optique : lentille mince, objectif rectiligne. Toutes les formules sont restituées pas à pas (fonctions « explain »).
// =====================================================================
const CD = (() => {
    const nfm = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 20 });
    const nf = (x, d) => { if (x == null || !isFinite(x)) return '—'; d = d == null ? 2 : d; const a = Math.abs(x); if (a !== 0 && a < Math.pow(10, -d)) d = Math.min(6, d + 2); return Number(x).toLocaleString('fr-FR', { maximumFractionDigits: d, minimumFractionDigits: 0 }); };
    const rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI, clamp = (x, a, b) => Math.min(b, Math.max(a, x));
    const FFD = 43.267; // diagonale du plein format 36 × 24
    const mountOf = id => CD_MOUNTS.find(m => m.id === id) || null;
    const sensOf = id => CD_SENS.find(s => s.id === id) || null;
    const kOf = S => S.adp === 'custom' ? (+S.k > 0 ? +S.k : 1) : (S.adp === 'auto' || S.adp === 'none') ? 1 : ((CD_ADP.find(a => a.id === S.adp) || { k: 1 }).k);
    function defaults() {
        const s = CD_SENS.find(x => /FX6/.test(x.name)) || CD_SENS[0];
        return { sid: s.id, name: s.name, sw: s.w, sh: s.h, srw: s.rw, srh: s.rh, cfa: s.cfa, aspect: 1.7778, recW: 3840, mode: 'full',
            lmount: 'PL', cmount: 'E', cover: 'S35', adp: 'auto', k: 1, f: 35, N: 2.8, sq: 1,
            s: 3, solve: 'field', subjH: 1.75, frac: 0.9, wantW: 2, camH: 1.5, coc: 1500,
            roll: 0, scrType: 'led', pitch: 2.6, diag: 55, rx: 3840, ry: 2160, ang: 0, sscr: 4, sfocus: 4, pat: 'grid', pfill: .8, hz: 3840, fps: 25, shut: 180, lens: '' };
    }
    // ----- zone utile du capteur selon le mode d'enregistrement
    function used(S) {
        const p = S.sw / S.srw, sq = +S.sq || 1, A = S.aspect / sq; let w, h, up = false;
        if (S.mode === 'window') { w = S.recW * p; if (w > S.sw) { w = S.sw; up = true; } h = w / A; if (h > S.sh) { h = S.sh; w = h * A; } }
        else { w = S.sw; h = w / A; if (h > S.sh) { h = S.sh; w = h * A; } }
        const diag = Math.hypot(w, h), nw = w / p;
        return { p, A, w, h, diag, cf: FFD / diag, nw, nh: h / p, pOut: w / S.recW, recH: Math.round(S.recW / S.aspect), down: nw / S.recW, up, sq };
    }
    // ----- angles de champ
    function fov(S) {
        const u = used(S), k = kOf(S), fe = S.f * k, fh = fe / u.sq, fv = fe;
        const th = u.w / (2 * fh), tv = u.h / (2 * fv);
        return { u, k, fe, fh, fv, h: deg(2 * Math.atan(th)), v: deg(2 * Math.atan(tv)), d: deg(2 * Math.atan(Math.hypot(th, tv))), eq: fe * u.cf, eqN: S.N * k * u.cf, stops: -2 * Math.log2(k), Ne: S.N * k };
    }
    // ----- taille de champ à une distance (m) : lentille mince, distance mesurée de l'objectif au sujet
    function field(S, s) { const F = fov(S), sm = s * 1000; return { F, W: F.u.w * (sm - F.fh) / F.fh / 1000, H: F.u.h * (sm - F.fv) / F.fv / 1000, m: F.fv / (sm - F.fv) }; }
    function needFocal(S, s, Hsub, frac) {
        const u = used(S), k = kOf(S), Vf = Hsub / frac * 1000, sm = s * 1000, fv = u.h * sm / (Vf + u.h);
        return { Vf: Vf / 1000, fv, f: fv / k, u, k };
    }
    function distFor(S, Wm) { const F = fov(S); return { F, s: F.fh * (Wm * 1000 / F.u.w + 1) / 1000 }; }
    function shotName(Hf, Hsub) { const r = Hf / Hsub; for (const [t, n] of CD_SHOTS) if (r <= t) return n; return CD_SHOTS[CD_SHOTS.length - 1][1]; }
    const nearestPrime = f => CD_PRIMES.reduce((a, b) => Math.abs(b - f) < Math.abs(a - f) ? b : a);
    // ----- profondeur de champ
    function dof(S, s) {
        const F = fov(S), f = F.fv, N = F.Ne, c = F.u.diag / (S.coc || 1500), sm = s * 1000, H = f * f / (N * c) + f;
        const near = sm * (H - f) / (H + sm - 2 * f), far = sm < H ? sm * (H - f) / (H - sm) : Infinity;
        return { F, c, H: H / 1000, near: near / 1000, far: far / 1000, tot: (far - near) / 1000, front: (sm - near) / 1000, back: (far - sm) / 1000 };
    }
    // ----- monture, adaptateur, couverture
    function mount(S) {
        const L = mountOf(S.lmount), C = mountOf(S.cmount), k = kOf(S), cov = CD_COVER.find(c => c.id === S.cover) || CD_COVER[4], u = used(S);
        const o = { L, C, k, cov, u, thick: L && C ? L.ffd - C.ffd : 0, same: L && C && L.id === C.id };
        o.eff = cov.d * k; o.coverOk = o.eff >= u.diag * 0.99; o.coverRatio = o.eff / u.diag;
        if (o.same || S.adp === 'none') { o.kind = 'native'; o.ok = true; o.msg = o.same ? 'Même monture : aucun adaptateur nécessaire.' : 'Aucun adaptateur choisi : vérifiez que les montures sont bien compatibles.'; }
        else if (S.adp === 'auto') {
            if (o.thick > 0.05) { o.kind = 'ring'; o.ok = true; o.msg = 'Bague passive possible : épaisseur calculée ' + nf(o.thick, 2) + ' mm (' + L.name + ' → ' + C.name + '). Aucune optique : le cadre ne change pas.'; }
            else if (o.thick < -0.05) { o.kind = 'impossible'; o.ok = false; o.msg = 'Impossible avec une bague passive : le tirage de l\'objectif (' + nf(L.ffd, 2) + ' mm) est plus court que celui de la caméra (' + nf(C.ffd, 2) + ' mm). Il faudrait une optique de correction (réducteur / adaptateur à verre) ou une autre monture.'; }
            else { o.kind = 'ring'; o.ok = true; o.msg = 'Tirages identiques : adaptation sans épaisseur.'; }
        } else { o.kind = 'optical'; o.ok = true; o.msg = 'Adaptateur optique ' + nf(o.k, 2) + '× : il intègre le changement de monture ; vérifiez qu\'il existe pour ' + (L ? L.name : '?') + ' → ' + (C ? C.name : '?') + '.'; }
        return o;
    }
    // ----- moiré
    function pitchScreen(S) { return S.scrType === 'led' ? +S.pitch : (S.diag * 25.4 / Math.hypot(S.rx, S.ry)); }
    function moire(S) {
        const u = used(S), k = kOf(S), f = S.f * k, N = S.N * k, sm = S.sscr * 1000, sf = (S.sfocus || S.sscr) * 1000, pitch = pitchScreen(S), co = Math.cos(rad(S.ang || 0)), m = f / (sm - f);
        const pImg = pitch * co * m, ps = u.p, r = pImg / ps, rOut = pImg / u.pOut, bayer = S.cfa === 'bayer';
        const uf = 1 / r; let ua = 0, beat = Infinity; if (uf > 0.5) { ua = Math.abs(uf - Math.round(uf)); beat = ua > 1e-6 ? 1 / ua : Infinity; }
        const b = f * f / (N * (sf - f)) * Math.abs(sm - sf) / sm, rb = b / pImg;
        const lvl = r < 1 ? 4 : r < 2 ? 3 : r < 2.5 ? 2 : r < 4 ? 1 : 0, names = ['Très faible', 'Faible', 'Modéré', 'Fort', 'Très fort'];
        const chroma = bayer && r < 4;
        const dmin = rt => f * (1 + pitch * co / (rt * ps)) / 1000;
        return { u, k, f, N, pitch, co, m, pImg, ps, r, rOut, bayer, uf, ua, beat, b, rb, lvl, name: names[lvl], chroma, dmin, pMax: rt => rt * ps * (sm - f) / f / co,
            Wf: u.w * (sm - f) / f / 1000, npx: u.w * (sm - f) / f / pitch, blurOk: rb >= 2 ? 'invisible' : rb >= 1 ? 'très atténué' : rb >= .5 ? 'atténué' : 'négligeable', sm, sf };
    }
    // ----- explications pas à pas : [{t, f, v, r, n}]
    function explainCadre(S, s) {
        const F = fov(S), u = F.u, sm = s * 1000, W = field(S, s), st = [];
        st.push({ t: 'Zone utile du capteur', f: S.mode === 'window' ? 'largeur = pixels enregistrés × pas des photosites' : 'largeur = largeur du capteur, hauteur = largeur ÷ (format ÷ anamorphose)', v: 'pas des photosites p = ' + nf(S.sw, 2) + ' mm ÷ ' + S.srw + ' = ' + nf(u.p * 1000, 2) + ' µm · format utile = ' + nf(S.aspect, 3) + ' ÷ ' + nf(u.sq, 2) + ' = ' + nf(u.A, 3), r: nf(u.w, 2) + ' × ' + nf(u.h, 2) + ' mm (diagonale ' + nf(u.diag, 2) + ' mm)', n: u.up ? 'Le mode demandé dépasse la largeur du capteur : zone limitée au capteur entier.' : '' });
        st.push({ t: 'Facteur de recadrage (crop) par rapport au plein format', f: 'cf = 43,27 mm ÷ diagonale utile', v: '43,27 ÷ ' + nf(u.diag, 2), r: nf(u.cf, 2) + '×', n: 'La diagonale du plein format 36 × 24 mm vaut 43,27 mm.' });
        st.push({ t: 'Focale effective (adaptateur compris)', f: 'f_eff = f × k', v: nf(S.f, 1) + ' mm × ' + nf(F.k, 2) + (u.sq !== 1 ? ' · focale horizontale = f_eff ÷ anamorphose = ' + nf(F.fh, 1) + ' mm' : ''), r: nf(F.fe, 1) + ' mm', n: F.k !== 1 ? 'Le facteur k multiplie aussi l\'ouverture : f/' + nf(S.N, 1) + ' devient f/' + nf(F.Ne, 2) + ' (' + (F.stops >= 0 ? '+' : '') + nf(F.stops, 2) + ' diaph.).' : '' });
        st.push({ t: 'Angle de champ horizontal', f: 'HFOV = 2 · arctan( largeur ÷ (2 · f_h) )', v: '2 · arctan( ' + nf(u.w, 2) + ' ÷ (2 × ' + nf(F.fh, 1) + ') )', r: nf(F.h, 1) + '°' });
        st.push({ t: 'Angle de champ vertical et diagonal', f: 'VFOV = 2 · arctan( hauteur ÷ (2 · f_v) ) ; DFOV avec la diagonale', v: '2 · arctan( ' + nf(u.h, 2) + ' ÷ (2 × ' + nf(F.fv, 1) + ') )', r: 'V ' + nf(F.v, 1) + '° · D ' + nf(F.d, 1) + '°' });
        st.push({ t: 'Focale équivalente plein format', f: 'f_éq = f_eff × cf', v: nf(F.fe, 1) + ' × ' + nf(u.cf, 2), r: nf(F.eq, 1) + ' mm', n: 'Même cadre qu\'un objectif de ' + nf(F.eq, 0) + ' mm sur un capteur 36 × 24 mm. Ouverture équivalente (profondeur de champ) : f/' + nf(F.eqN, 1) + '.' });
        st.push({ t: 'Taille du champ à ' + nf(s, 2) + ' m', f: 'largeur du champ = largeur du capteur × (d − f) ÷ f   (lentille mince)', v: nf(u.w, 2) + ' mm × (' + nf(sm, 0) + ' − ' + nf(F.fh, 1) + ') ÷ ' + nf(F.fh, 1), r: nf(W.W, 2) + ' m de large × ' + nf(W.H, 2) + ' m de haut', n: 'Au-delà de 1 m la correction « − f » est négligeable (champ ≈ d × largeur ÷ f).' });
        return st;
    }
    function explainFocal(S, s, Hsub, frac) {
        const nfc = needFocal(S, s, Hsub, frac), u = nfc.u;
        return [{ t: 'Hauteur de cadre nécessaire', f: 'hauteur du cadre = hauteur du sujet ÷ part de l\'image occupée', v: nf(Hsub, 2) + ' m ÷ ' + nf(frac, 2), r: nf(nfc.Vf, 2) + ' m' },
            { t: 'Focale effective verticale', f: 'f_eff = h_capteur × d ÷ (hauteur du cadre + h_capteur)   (lentille mince)', v: nf(u.h, 2) + ' × ' + nf(s * 1000, 0) + ' ÷ (' + nf(nfc.Vf * 1000, 0) + ' + ' + nf(u.h, 2) + ')', r: nf(nfc.fv, 1) + ' mm' },
            { t: 'Focale de l\'objectif à monter', f: 'f = f_eff ÷ k', v: nf(nfc.fv, 1) + ' ÷ ' + nf(nfc.k, 2), r: nf(nfc.f, 1) + ' mm', n: 'Focale standard la plus proche : ' + nearestPrime(nfc.f) + ' mm.' }];
    }
    function explainDist(S, Wm) {
        const d = distFor(S, Wm), F = d.F;
        return [{ t: 'Distance pour obtenir ce champ', f: 'd = f_h × (largeur du champ ÷ largeur du capteur + 1)', v: nf(F.fh, 1) + ' mm × (' + nf(Wm * 1000, 0) + ' ÷ ' + nf(F.u.w, 2) + ' + 1)', r: nf(d.s, 2) + ' m' }];
    }
    function explainDof(S, s) {
        const D = dof(S, s), F = D.F, f = F.fv, N = F.Ne, sm = s * 1000;
        return [{ t: 'Cercle de confusion', f: 'c = diagonale utile ÷ ' + (S.coc || 1500), v: nf(F.u.diag, 2) + ' ÷ ' + (S.coc || 1500), r: nf(D.c * 1000, 1) + ' µm', n: 'Convention : 1500 (standard), 1730 (Zeiss), 3000 (exigeant, 4K+).' },
            { t: 'Distance hyperfocale', f: 'H = f² ÷ (N × c) + f', v: nf(f, 1) + '² ÷ (' + nf(N, 2) + ' × ' + nf(D.c, 4) + ') + ' + nf(f, 1), r: nf(D.H, 2) + ' m', n: 'Mise au point à H : net de H ÷ 2 à l\'infini.' },
            { t: 'Limite proche', f: 'd_proche = d × (H − f) ÷ (H + d − 2f)', v: nf(sm, 0) + ' × (' + nf(D.H * 1000, 0) + ' − ' + nf(f, 1) + ') ÷ (' + nf(D.H * 1000, 0) + ' + ' + nf(sm, 0) + ' − ' + nf(2 * f, 1) + ')', r: nf(D.near, 2) + ' m' },
            { t: 'Limite lointaine', f: 'd_loin = d × (H − f) ÷ (H − d)   (infini si d ≥ H)', v: isFinite(D.far) ? nf(sm, 0) + ' × (' + nf(D.H * 1000, 0) + ' − ' + nf(f, 1) + ') ÷ (' + nf(D.H * 1000, 0) + ' − ' + nf(sm, 0) + ')' : 'd ≥ H : tout l\'arrière-plan est net', r: isFinite(D.far) ? nf(D.far, 2) + ' m' : '∞', n: 'Profondeur de champ totale : ' + (isFinite(D.far) ? nf(D.tot, 2) + ' m (' + nf(D.front, 2) + ' m devant, ' + nf(D.back, 2) + ' m derrière).' : 'infinie vers l\'arrière.') }];
    }
    function explainMount(S) {
        const M = mount(S), st = [];
        st.push({ t: 'Tirage mécanique des montures', f: 'tirage = distance entre la bague de monture et le capteur', v: (M.L ? M.L.name + ' = ' + nf(M.L.ffd, 2) + ' mm' : '?') + ' · ' + (M.C ? M.C.name + ' = ' + nf(M.C.ffd, 2) + ' mm' : '?'), r: M.same ? 'identiques' : 'différence ' + nf(M.thick, 2) + ' mm' });
        st.push({ t: 'Adaptation', f: 'épaisseur de bague = tirage objectif − tirage caméra   (doit être > 0)', v: (M.L ? nf(M.L.ffd, 2) : '?') + ' − ' + (M.C ? nf(M.C.ffd, 2) : '?'), r: M.kind === 'ring' ? nf(Math.max(0, M.thick), 2) + ' mm' : M.kind === 'impossible' ? 'impossible' : M.kind === 'optical' ? 'optique ' + nf(M.k, 2) + '×' : '—', n: M.msg });
        st.push({ t: 'Couverture de l\'image', f: 'cercle image sur le capteur = cercle de l\'objectif × k  ≥  diagonale utile', v: nf(M.cov.d, 1) + ' × ' + nf(M.k, 2) + ' = ' + nf(M.eff, 1) + ' mm  ·  diagonale utile ' + nf(M.u.diag, 2) + ' mm', r: M.coverOk ? 'couvre (marge ' + nf((M.coverRatio - 1) * 100, 0) + ' %)' : 'VIGNETTAGE : manque ' + nf((1 - M.coverRatio) * 100, 0) + ' %', n: M.coverOk ? '' : 'Les coins seront noirs : prenez un objectif plus grand format, un réducteur, ou un mode d\'enregistrement plus petit (recadré).' });
        return st;
    }
    function explainMoire(S) {
        const M = moire(S), st = [], u = M.u;
        st.push({ t: 'Pas du motif de l\'écran', f: S.scrType === 'led' ? 'pas = pas du mur LED (distance centre à centre des pixels)' : 'pas = diagonale (mm) ÷ diagonale en pixels', v: S.scrType === 'led' ? nf(S.pitch, 2) + ' mm' : nf(S.diag, 1) + ' × 25,4 ÷ √(' + S.rx + '² + ' + S.ry + '²)', r: nf(M.pitch, 3) + ' mm', n: S.ang ? 'Écran vu sous ' + nf(S.ang, 0) + '° : pas apparent × cos = ' + nf(M.pitch * M.co, 3) + ' mm.' : '' });
        st.push({ t: 'Grandissement à ' + nf(S.sscr, 2) + ' m', f: 'm = f_eff ÷ (d − f_eff)', v: nf(M.f, 1) + ' ÷ (' + nf(M.sm, 0) + ' − ' + nf(M.f, 1) + ')', r: nf(M.m, 5) });
        st.push({ t: 'Pas des pixels de l\'écran sur le capteur', f: 'p_image = pas × cos(angle) × m', v: nf(M.pitch, 3) + ' × ' + nf(M.co, 3) + ' × ' + nf(M.m, 5), r: nf(M.pImg * 1000, 2) + ' µm' });
        st.push({ t: 'Pas des photosites', f: 'p_capteur = largeur du capteur ÷ photosites en largeur', v: nf(S.sw, 2) + ' mm ÷ ' + S.srw, r: nf(M.ps * 1000, 2) + ' µm' });
        st.push({ t: 'Photosites par pixel d\'écran', f: 'r = p_image ÷ p_capteur   (échantillonnage : il faut r ≥ 2 selon Nyquist)', v: nf(M.pImg * 1000, 2) + ' ÷ ' + nf(M.ps * 1000, 2), r: 'r = ' + nf(M.r, 2), n: 'Nyquist : un motif n\'est restitué sans repliement que s\'il couvre au moins 2 photosites par période. Avec un capteur à filtre de Bayer, rouge et bleu ne sont échantillonnés qu\'un photosite sur deux : pour éviter le moiré de couleur il faut r ≥ 4.' });
        st.push({ t: 'Niveau de risque', f: 'r ≥ 4 : très faible · 2,5–4 : faible · 2–2,5 : modéré · 1–2 : fort · < 1 : très fort', v: 'r = ' + nf(M.r, 2), r: M.name + (M.chroma ? ' · moiré de couleur possible' : ''), n: M.beat !== Infinity ? 'Repliement : la fréquence « parasite » vaut |1/r − ' + Math.round(M.uf) + '| = ' + nf(M.ua, 3) + ' cycle/photosite, soit des bandes de moiré d\'environ ' + nf(M.beat, 1) + ' photosites (' + nf(M.beat / u.nw * 100, 1) + ' % de la largeur de l\'image).' : '' });
        st.push({ t: 'Distances maximales de sécurité', f: 'd_max(r) = f_eff × (1 + pas × cos ÷ (r × p_capteur))   (r diminue quand on s\'éloigne)', v: 'pour r = 2 · 3 · 4', r: nf(M.dmin(2), 2) + ' m · ' + nf(M.dmin(3), 2) + ' m · ' + nf(M.dmin(4), 2) + ' m', n: 'Tant que l\'écran est plus près que ces distances (même focale), il est échantillonné avec r ≥ 2 / 3 / 4 ; plus loin, ses pixels deviennent trop petits pour le capteur. À la distance actuelle, un écran de pas ≥ ' + nf(M.pMax(3), 2) + ' mm donne r ≥ 3.' });
        st.push({ t: 'Flou volontaire de l\'écran', f: 'disque de flou b = f² ÷ (N × (d_net − f)) × |d_écran − d_net| ÷ d_écran', v: nf(M.f, 1) + '² ÷ (' + nf(M.N, 2) + ' × (' + nf(M.sf, 0) + ' − ' + nf(M.f, 1) + ')) × |' + nf(M.sm, 0) + ' − ' + nf(M.sf, 0) + '| ÷ ' + nf(M.sm, 0), r: nf(M.b * 1000, 1) + ' µm (' + nf(M.rb, 2) + ' × le pas image)', n: 'Un écran flou supprime le moiré : atténué si b ≥ ½ pas image, très atténué ≥ 1, invisible ≥ 2. Ici : ' + M.blurOk + '.' });
        return st;
    }
    // ----- lecture d'un texte (fiche technique, saisie, presse-papiers)
    const normTxt = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    function matchSensor(text, extra) {
        const T = normTxt(text + ' ' + (extra || '')), toks = new Set(T.split(' ').filter(t => t.length > 1)); let best = null, bs = 0;
        CD_SENS.forEach(s => { const n = normTxt(s.name).split(' ').filter(t => t.length > 1); let sc = 0; n.forEach(t => { if (toks.has(t)) sc += /\d/.test(t) ? 2 : 1; }); sc = sc / Math.max(3, n.length) * 10; if (sc > bs) { bs = sc; best = s; } });
        return bs >= 3.5 ? { sensor: best, score: bs } : null;
    }
    function parseText(txt) {
        const o = {}, t = String(txt || '').replace(/,/g, '.'); let m;
        if ((m = /(\d{1,2}(?:\.\d+)?)\s*(?:x|×|\*|by)\s*(\d{1,2}(?:\.\d+)?)\s*mm/i.exec(t))) { o.w = +m[1]; o.h = +m[2]; if (o.w < o.h) { const a = o.w; o.w = o.h; o.h = a; } }
        if ((m = /(\d{3,5})\s*(?:x|×|\*|by)\s*(\d{3,5})(?!\s*mm)/i.exec(t))) { o.rw = +m[1]; o.rh = +m[2]; if (o.rw < o.rh) { const a = o.rw; o.rw = o.rh; o.rh = a; } }
        if ((m = /(\d{1,2}(?:\.\d+)?)\s*(?:µm|μm|um|micron)/i.exec(t))) o.pitch = +m[1];
        if ((m = /(\d{1,3}(?:\.\d+)?)\s*(?:mpx|mp|megapix|megapixels?|mégapixels?)/i.exec(t))) o.mp = +m[1];
        if (/plein\s*format|full[\s-]*frame|\bff\b/i.test(t) && !o.w) { o.w = 36; o.h = 24; o.guess = 'plein format'; }
        else if (/super\s*35|\bs35\b/i.test(t) && !o.w) { o.w = 24.89; o.h = 18.66; o.guess = 'Super 35'; }
        else if (/aps-?c/i.test(t) && !o.w) { o.w = 23.5; o.h = 15.6; o.guess = 'APS-C'; }
        else if (/micro\s*4\/3|\bmft\b|m4\/3/i.test(t) && !o.w) { o.w = 17.3; o.h = 13; o.guess = 'Micro 4/3'; }
        if (o.w && !o.h && o.rw && o.rh) o.h = o.w * o.rh / o.rw;
        if (o.pitch && o.w && !o.rw) o.rw = Math.round(o.w * 1000 / o.pitch);
        if (o.pitch && o.rw && !o.w) { o.w = o.rw * o.pitch / 1000; if (o.rh) o.h = o.rh * o.pitch / 1000; }
        let mt = matchSensor(t);
        if (mt && o.w && !o.mp && Math.abs(mt.sensor.w / o.w - 1) > 0.06) mt = null;
        if (!mt && o.w) { let bd = 0.04, bs = null; CD_SENS.forEach(s => { const d = Math.abs(s.w / o.w - 1) + Math.abs(s.h / o.h - 1) + (o.rw ? Math.abs(s.rw / o.rw - 1) : 0); if (d < bd) { bd = d; bs = s; } }); if (bs) mt = { sensor: bs, score: 5 }; }
        if (mt) o.match = mt; return o;
    }
    // ----- lecture EXIF d'un JPEG (aucune bibliothèque)
    function readExif(buf) {
        const v = new DataView(buf); if (v.byteLength < 12 || v.getUint16(0) !== 0xFFD8) return null; let p = 2, ex = null;
        while (p + 4 < v.byteLength) { const mk = v.getUint16(p); if (mk === 0xFFDA || mk < 0xFF00) break; const len = v.getUint16(p + 2); if (mk === 0xFFE1 && v.getUint32(p + 4) === 0x45786966) { ex = p + 10; break; } p += 2 + len; }
        if (ex == null) return null; const le = v.getUint16(ex) === 0x4949, g16 = o => v.getUint16(o, le), g32 = o => v.getUint32(o, le), out = {};
        const SZ = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 7: 1, 9: 4, 10: 8 };
        const val = (e, tp, n) => {
            const sz = (SZ[tp] || 1) * n, o = sz > 4 ? ex + g32(e + 8) : e + 8; if (o + sz > v.byteLength) return null;
            if (tp === 2) { let s = ''; for (let i = 0; i < n - 1; i++) s += String.fromCharCode(v.getUint8(o + i)); return s.trim(); }
            if (tp === 3) return g16(o); if (tp === 4) return g32(o); if (tp === 1 || tp === 7) return v.getUint8(o);
            if (tp === 5) { const d = g32(o + 4); return d ? g32(o) / d : null; } if (tp === 10) { const d = v.getInt32(o + 4, le); return d ? v.getInt32(o, le) / d : null; } return null;
        };
        const ifd = (off, tags) => { try { const n = g16(ex + off); for (let i = 0; i < n; i++) { const e = ex + off + 2 + i * 12, tg = g16(e), tp = g16(e + 2), c = g32(e + 4); if (tags[tg]) { const x = val(e, tp, c); if (x != null) out[tags[tg]] = x; if (tg === 0x8769) out._exif = g32(e + 8); } } } catch (e) { } };
        const T0 = { 0x010F: 'make', 0x0110: 'model', 0x0112: 'orient', 0x8769: 'x' }; ifd(g32(ex + 4), T0);
        if (out._exif != null) ifd(out._exif, { 0x829A: 'exposure', 0x829D: 'fnum', 0x8827: 'iso', 0x9003: 'date', 0x920A: 'focal', 0xA002: 'pw', 0xA003: 'ph', 0xA20E: 'fpx', 0xA20F: 'fpy', 0xA210: 'fpu', 0xA405: 'focal35', 0xA434: 'lens' });
        delete out._exif; delete out.x; return out;
    }
    function sensorFromExif(e) {
        if (!e) return null; const o = { src: [] }, ar = e.pw && e.ph ? Math.max(e.pw, e.ph) / Math.min(e.pw, e.ph) : 4 / 3;
        const unit = { 2: 25.4, 3: 10, 4: 1, 5: .001 }[e.fpu] || 25.4;
        if (e.fpx && e.pw) { o.w = Math.max(e.pw, e.ph || 0) * unit / e.fpx; o.h = o.w / ar; o.rw = Math.max(e.pw, e.ph || 0); o.rh = Math.min(e.pw, e.ph || e.pw); o.src.push('résolution du plan focal'); }
        else if (e.focal && e.focal35) { const cf = e.focal35 / e.focal, diag = FFD / cf; o.h = diag / Math.hypot(1, ar); o.w = o.h * ar; if (e.pw) { o.rw = Math.max(e.pw, e.ph || 0); o.rh = Math.min(e.pw, e.ph || e.pw); } o.src.push('focale réelle et équivalent 35 mm (recadrage ' + nf(cf, 2) + '×)'); }
        const mt = matchSensor((e.make || '') + ' ' + (e.model || '')); if (mt) o.match = mt; return o.w || o.match ? o : null;
    }
    return { nf, rad, deg, clamp, mountOf, sensOf, kOf, defaults, used, fov, field, needFocal, distFor, shotName, nearestPrime, dof, mount, pitchScreen, moire, explainCadre, explainFocal, explainDist, explainDof, explainMount, explainMoire, matchSensor, parseText, readExif, sensorFromExif, FFD };
})();
