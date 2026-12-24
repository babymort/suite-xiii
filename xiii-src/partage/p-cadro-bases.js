// =====================================================================
//  CADRO XIII — bases de données : capteurs (cellules), montures, adaptateurs, formats, écrans
//  Dimensions de capteur = valeurs constructeur arrondies (zone active du mode indiqué) : à vérifier sur la fiche de votre caméra.
//  [nom, largeur mm, hauteur mm, photosites en largeur, photosites en hauteur, monture(s) native(s), filtre ('bayer'|'3ccd'|'mono'), catégorie]
// =====================================================================
const CD_SENS = [
    ['ARRI Alexa 35 · Open Gate 4.6K', 27.99, 19.22, 4608, 3164, 'LPL PL', 'bayer', 'Cinéma'],
    ['ARRI Alexa Mini LF · Open Gate', 36.70, 25.54, 4448, 3096, 'LPL PL', 'bayer', 'Cinéma'],
    ['ARRI Alexa Mini / SXT · Open Gate 3.4K', 28.25, 18.17, 3424, 2202, 'PL', 'bayer', 'Cinéma'],
    ['ARRI Alexa / Amira · 16:9 2.8K', 23.76, 13.37, 2880, 1620, 'PL', 'bayer', 'Cinéma'],
    ['ARRI Alexa 65 · Open Gate', 54.12, 25.58, 6560, 3100, '', 'bayer', 'Cinéma'],
    ['RED V-Raptor 8K VV', 40.96, 21.60, 8192, 4320, 'PL RF', 'bayer', 'Cinéma'],
    ['RED Komodo 6K S35', 27.03, 14.26, 6144, 3240, 'RF', 'bayer', 'Cinéma'],
    ['RED Gemini 5K S35', 30.72, 15.80, 5120, 2700, 'PL', 'bayer', 'Cinéma'],
    ['Sony Venice · 6K plein format 3:2', 36.20, 24.10, 6048, 4032, 'PL E', 'bayer', 'Cinéma'],
    ['Sony Venice 2 · 8.6K plein format', 36.20, 24.10, 8640, 5760, 'PL E', 'bayer', 'Cinéma'],
    ['Sony FX9 · 6K plein format', 35.70, 18.80, 6048, 3192, 'E', 'bayer', 'Cinéma'],
    ['Canon C70 / C300 Mk III · S35 4K', 26.20, 13.80, 4096, 2160, 'RF EF', 'bayer', 'Cinéma'],
    ['Canon C500 Mk II · plein format 5.9K', 38.10, 20.10, 5952, 3140, 'EF PL', 'bayer', 'Cinéma'],
    ['Blackmagic URSA Mini Pro 12K', 27.03, 14.25, 12288, 6480, 'EF PL', 'bayer', 'Cinéma'],
    ['Blackmagic URSA Cine 12K LF', 35.64, 23.32, 12288, 8040, 'PL EF', 'bayer', 'Cinéma'],
    ['Blackmagic Cinema Camera 6K plein format', 36.00, 24.00, 6048, 4032, 'L', 'bayer', 'Cinéma'],
    ['Blackmagic Pocket 6K / 6K Pro', 23.10, 12.99, 6144, 3456, 'EF', 'bayer', 'Cinéma'],
    ['Blackmagic Pocket 4K / G2', 18.96, 10.00, 4096, 2160, 'MFT', 'bayer', 'Cinéma'],
    ['Sony FX6 / FX3 / A7S III · 12 Mpx', 35.60, 23.80, 4240, 2832, 'E', 'bayer', 'Hybride'],
    ['Sony A7 IV', 35.90, 23.90, 7008, 4672, 'E', 'bayer', 'Hybride'],
    ['Sony A1', 35.90, 24.00, 8640, 5760, 'E', 'bayer', 'Hybride'],
    ['Sony α6400 / ZV-E10 (APS-C)', 23.50, 15.60, 6000, 4000, 'E', 'bayer', 'Hybride'],
    ['Canon EOS R5 / R5 C', 36.00, 24.00, 8192, 5464, 'RF', 'bayer', 'Hybride'],
    ['Canon EOS R6 Mark II', 35.90, 23.90, 6000, 4000, 'RF', 'bayer', 'Hybride'],
    ['Canon EOS R7 (APS-C)', 22.30, 14.80, 6960, 4640, 'RF', 'bayer', 'Hybride'],
    ['Panasonic S1H', 35.60, 23.80, 6024, 4020, 'L', 'bayer', 'Hybride'],
    ['Panasonic GH6 (Micro 4/3)', 17.30, 13.00, 5776, 4336, 'MFT', 'bayer', 'Hybride'],
    ['Panasonic GH5 II (Micro 4/3)', 17.30, 13.00, 5184, 3888, 'MFT', 'bayer', 'Hybride'],
    ['Nikon Z9', 35.90, 23.90, 8256, 5504, 'Z', 'bayer', 'Hybride'],
    ['Nikon Z6 III', 35.90, 23.90, 6048, 4032, 'Z', 'bayer', 'Hybride'],
    ['Fujifilm X-H2S (APS-C)', 23.50, 15.60, 6240, 4160, 'X', 'bayer', 'Hybride'],
    ['Fujifilm GFX100 II (moyen format)', 43.80, 32.90, 11648, 8736, 'GFX', 'bayer', 'Hybride'],
    ['Sigma fp (plein format)', 35.90, 23.90, 6000, 4000, 'L', 'bayer', 'Hybride'],
    ['Sony PXW-Z750 · 3 CMOS 2/3″ 4K', 9.59, 5.39, 3840, 2160, 'B4', '3ccd', 'Broadcast'],
    ['Caméra broadcast 2/3″ HD (3 capteurs)', 9.59, 5.39, 1920, 1080, 'B4', '3ccd', 'Broadcast'],
    ['Sony PXW-Z280 · 3 CMOS 1/2″', 6.40, 3.60, 1920, 1080, '', '3ccd', 'Broadcast'],
    ['Caméscope 1/3″ (3 capteurs)', 4.80, 2.70, 1920, 1080, '', '3ccd', 'Broadcast'],
    ['Caméscope 1″ (capteur unique)', 13.20, 7.43, 3840, 2160, '', 'bayer', 'Broadcast'],
    ['iPhone 15 Pro · caméra principale (≈ 1/1.28″)', 9.80, 7.35, 4032, 3024, '', 'bayer', 'Téléphone'],
    ['Smartphone · capteur 1/2.55″ (typique)', 5.60, 4.20, 4000, 3000, '', 'bayer', 'Téléphone'],
    ['Plein format 36 × 24 (6000 × 4000)', 36.00, 24.00, 6000, 4000, '', 'bayer', 'Formats'],
    ['Super 35 · 3 perf (24,89 × 18,66)', 24.89, 18.66, 4096, 3072, 'PL', 'bayer', 'Formats'],
    ['Super 35 · 16:9 (24,89 × 14)', 24.89, 14.00, 4096, 2304, 'PL', 'bayer', 'Formats'],
    ['Academy 35 mm (22,0 × 16,0)', 22.00, 16.00, 3520, 2560, 'PL', 'bayer', 'Formats'],
    ['Super 16 (12,52 × 7,41)', 12.52, 7.41, 2048, 1212, 'PL C', 'bayer', 'Formats'],
    ['16 mm (10,26 × 7,49)', 10.26, 7.49, 2048, 1495, 'C', 'bayer', 'Formats'],
    ['APS-C Canon (22,3 × 14,9)', 22.30, 14.90, 6000, 4000, 'EF', 'bayer', 'Formats'],
    ['APS-C Sony / Nikon / Fuji (23,5 × 15,6)', 23.50, 15.60, 6000, 4000, '', 'bayer', 'Formats'],
    ['Micro 4/3 (17,3 × 13,0)', 17.30, 13.00, 4608, 3456, 'MFT', 'bayer', 'Formats'],
    ['1 pouce (13,2 × 8,8)', 13.20, 8.80, 5472, 3648, '', 'bayer', 'Formats'],
    ['Moyen format 44 × 33', 43.80, 32.90, 8256, 6192, '', 'bayer', 'Formats'],
    ['65 mm 5 perf (52,48 × 23,01)', 52.48, 23.01, 6560, 2876, '', 'bayer', 'Formats'],
    ['IMAX 15/70 (70,41 × 52,63)', 70.41, 52.63, 8192, 6124, '', 'mono', 'Formats']
].map((r, i) => ({ id: 's' + i, name: r[0], w: r[1], h: r[2], rw: r[3], rh: r[4], mounts: r[5], cfa: r[6], cat: r[7] }));

// monture : [nom, tirage mécanique (distance de registre) mm]
const CD_MOUNTS = [
    ['PL', 52.00], ['LPL', 44.00], ['PV (Panavision)', 57.15], ['EF / EF-S', 44.00], ['RF', 20.00], ['E (Sony FE)', 18.00], ['L (Leica / Sigma / Panasonic)', 20.00],
    ['Z (Nikon)', 16.00], ['F (Nikon)', 46.50], ['MFT (Micro 4/3)', 19.25], ['X (Fujifilm)', 17.70], ['GFX (Fujifilm)', 26.70], ['EF-M (Canon)', 18.00],
    ['B4 (2/3″ broadcast)', 48.00], ['C (16 mm)', 17.526], ['CS', 12.50], ['M42', 45.46], ['K (Pentax)', 45.46], ['FD (Canon)', 42.00], ['Leica M', 27.80], ['A (Sony / Minolta)', 44.50], ['FZ (Sony)', 19.00]
].map(m => ({ id: m[0].split(' ')[0], name: m[0], ffd: m[1] }));

// adaptateurs optiques : facteur de focale k (focale équivalente = focale × k ; ouverture × k)
const CD_ADP = [
    ['none', 'Aucun (monture identique ou native)', 1],
    ['auto', 'Bague passive (calculée selon les deux montures)', 1],
    ['0.58', 'Réducteur de focale 0,58× (élargit, +1,5 diaphragme)', .58],
    ['0.64', 'Réducteur de focale 0,64× (ex. Speed Booster XL, +1,3)', .64],
    ['0.71', 'Réducteur de focale 0,71× (ex. Speed Booster Ultra, +1)', .71],
    ['0.75', 'Réducteur de focale 0,75×', .75],
    ['1.25', 'Extender 1,25×', 1.25],
    ['1.4', 'Doubleur 1,4× (−1 diaphragme)', 1.4],
    ['2', 'Doubleur 2× (−2 diaphragmes)', 2],
    ['custom', 'Personnalisé (facteur à saisir)', 1]
].map(a => ({ id: a[0], name: a[1], k: a[2] }));

// couverture des objectifs (diamètre du cercle image, mm)
const CD_COVER = [['S16', 'Super 16 (Ø 14,5)', 14.5], ['B4', '2/3″ B4 (Ø 11)', 11], ['MFT', 'Micro 4/3 (Ø 21,6)', 21.6], ['APSC', 'APS-C (Ø 28,4)', 28.4], ['S35', 'Super 35 (Ø 31,1)', 31.1], ['FF', 'Plein format (Ø 43,3)', 43.27], ['LF', 'Grand format / VistaVision (Ø 46,5)', 46.5], ['MF', 'Moyen format 44 × 33 (Ø 55)', 55], ['65', '65 mm (Ø 57,3)', 57.3]].map(c => ({ id: c[0], name: c[1], d: c[2] }));
const CD_ASPECT = [['1.7778', '16:9 (1,78)'], ['1.8963', '17:9 DCI (1,90)'], ['1.85', '1,85:1'], ['2', '2:1 Univisium'], ['2.39', '2,39:1 Scope'], ['2.35', '2,35:1'], ['1.3333', '4:3'], ['1.5', '3:2'], ['1', '1:1'], ['0.8', '4:5'], ['0.5625', '9:16 vertical'], ['2.76', '2,76:1 Ultra Panavision'], ['1.43', '1,43:1 IMAX']];
const CD_REC = [['1920', 'HD 1920'], ['2048', '2K DCI 2048'], ['3840', 'UHD 3840'], ['4096', '4K DCI 4096'], ['4608', '4,6K 4608'], ['5120', '5K 5120'], ['6144', '6K 6144'], ['7680', '8K UHD 7680'], ['8192', '8K DCI 8192'], ['12288', '12K 12288']];
const CD_SQ = [['1', 'Sphérique (1×)'], ['1.25', 'Anamorphique 1,25×'], ['1.33', 'Anamorphique 1,33×'], ['1.5', 'Anamorphique 1,5×'], ['1.8', 'Anamorphique 1,8×'], ['2', 'Anamorphique 2×']];
const CD_LED = [0.7, 0.9, 1.2, 1.5, 1.8, 1.9, 2.0, 2.5, 2.6, 2.9, 3.9, 4.8, 5.9];
// écrans : [nom, diagonale pouces, pixels L, pixels H]
const CD_SCR = [['TV 43″ 4K', 43, 3840, 2160], ['TV 55″ 4K', 55, 3840, 2160], ['TV 65″ 4K', 65, 3840, 2160], ['TV 75″ 4K', 75, 3840, 2160], ['TV 85″ 4K', 85, 3840, 2160], ['Moniteur 24″ Full HD', 24, 1920, 1080], ['Moniteur 27″ Full HD', 27, 1920, 1080], ['Moniteur 27″ QHD', 27, 2560, 1440], ['Moniteur 32″ 4K', 32, 3840, 2160], ['Portable 15,6″ Full HD', 15.6, 1920, 1080], ['Portable 13,3″ Retina', 13.3, 2560, 1600], ['Tablette 10,9″', 10.9, 2360, 1640], ['Smartphone 6,1″', 6.1, 2532, 1170], ['Vidéoprojecteur écran 100″ Full HD', 100, 1920, 1080]];
// tailles de plan (hauteur de cadre mesurée sur un personnage) : [hauteur max du cadre / taille du personnage, nom]
const CD_SHOTS = [[.12, 'Très gros plan (œil, détail)'], [.2, 'Gros plan serré'], [.32, 'Gros plan (visage)'], [.5, 'Plan rapproché poitrine'], [.62, 'Plan rapproché taille'], [.8, 'Plan américain'], [1.0, 'Plan italien (genoux)'], [1.25, 'Plan en pied (serré)'], [1.7, 'Plan en pied'], [3, 'Plan large'], [8, 'Plan d\'ensemble'], [1e9, 'Plan de grand ensemble']];
const CD_PRIMES = [8, 10, 12, 14, 16, 18, 21, 24, 25, 28, 32, 35, 40, 50, 65, 75, 85, 100, 135, 150, 180, 200, 250, 300, 400, 500, 600];

// séries d'objectifs (valeurs constructeur arrondies) : monture, couverture (id CD_COVER), ouverture max (T ou f), focales, mise au point minimale par focale [focale max, MAP m]
const CD_LENSES = [
    ['sig', 'ARRI Signature Prime', 'LPL', 'LF', 1.8, [12, 15, 18, 21, 25, 29, 35, 40, 47, 58, 75, 95, 125, 150, 200, 280], [[29, .35], [58, .45], [95, .75], [150, 1.2], [280, 1.9]]],
    ['up', 'ARRI Ultra Prime', 'PL', 'S35', 1.9, [8, 10, 12, 14, 16, 20, 24, 28, 32, 40, 50, 65, 85, 100, 135, 180], [[16, .3], [40, .4], [65, .6], [100, 1], [180, 1.5]]],
    ['mp', 'ARRI / Zeiss Master Prime', 'PL', 'S35', 1.3, [12, 14, 16, 18, 21, 25, 27, 32, 35, 40, 50, 65, 75, 100, 135, 150], [[21, .35], [40, .44], [75, .8], [150, 1.5]]],
    ['s4', 'Cooke S4/i', 'PL', 'S35', 2, [12, 14, 16, 18, 21, 25, 27, 32, 35, 40, 50, 65, 75, 100, 135, 150, 180, 300], [[21, .25], [40, .4], [75, .6], [135, 1], [300, 2]]],
    ['s7', 'Cooke S7/i (plein format)', 'PL', 'FF', 2, [16, 18, 21, 25, 27, 32, 40, 50, 65, 75, 100, 135, 180, 300], [[27, .35], [50, .5], [100, .9], [300, 2.1]]],
    ['sup', 'Zeiss Supreme Prime', 'PL', 'LF', 1.5, [15, 18, 21, 25, 29, 35, 50, 65, 85, 100, 135, 150, 200], [[29, .3], [50, .45], [100, .9], [200, 1.5]]],
    ['cp3', 'Zeiss CP.3', 'PL', 'FF', 2.1, [15, 18, 21, 25, 28, 35, 50, 85, 100, 135], [[28, .25], [50, .45], [135, 1]]],
    ['sigff', 'Sigma Cine FF High Speed', 'PL', 'FF', 1.5, [14, 20, 24, 28, 35, 40, 50, 65, 85, 105, 135], [[24, .25], [50, .4], [85, .85], [135, .875]]],
    ['cne', 'Canon CN-E Prime', 'EF', 'FF', 1.3, [14, 20, 24, 35, 50, 85, 135], [[24, .3], [50, .45], [135, .8]]],
    ['lux', 'Leitz Summilux-C', 'PL', 'S35', 1.4, [16, 18, 21, 25, 29, 35, 40, 50, 65, 75, 100, 135], [[29, .3], [50, .45], [100, .9], [135, 1]]],
    ['vesp', 'DZOFilm Vespid', 'PL', 'LF', 2.1, [16, 21, 25, 35, 40, 50, 75, 90, 100, 125], [[25, .25], [50, .45], [125, .8]]],
    ['xeen', 'Samyang Xeen CF', 'PL', 'FF', 1.5, [16, 24, 35, 50, 85], [[24, .25], [50, .45], [85, 1.1]]],
    ['nik', 'Panasonic Lumix S / Sony G Master (photo)', 'E', 'FF', 1.4, [14, 24, 35, 50, 85, 135], [[35, .25], [85, .8], [135, .7]]],
    ['z1', 'Zoom Angénieux Optimo 24-290', 'PL', 'S35', 2.8, [24, 35, 50, 85, 135, 200, 290], [[290, 1.22]]],
    ['z2', 'Zoom Fujinon Premista 28-100', 'PL', 'LF', 2.9, [28, 35, 50, 75, 100], [[100, .8]]],
    ['z3', 'Zoom Canon CN-E 18-80 (servo)', 'EF', 'S35', 4.4, [18, 24, 35, 50, 80], [[80, .5]]],
    ['z4', 'Zoom Sony FE 24-70 GM II', 'E', 'FF', 2.8, [24, 35, 50, 70], [[70, .21]]],
    ['z5', 'Zoom Sony FE PZ 28-135 G', 'E', 'FF', 4, [28, 35, 50, 70, 100, 135], [[135, .95]]],
    ['b4', 'Zoom broadcast 2/3″ B4 (22×, 7,6-168)', 'B4', 'B4', 1.9, [7.6, 10, 15, 25, 50, 100, 168], [[168, .8]]]
].map(l => ({ id: l[0], name: l[1], mount: l[2], cover: l[3], t: l[4], focals: l[5], mod: l[6] }));
const CD_LENS_MOD = (L, f) => { if (!L) return null; for (const [mx, m] of L.mod) if (f <= mx + .01) return m; return L.mod[L.mod.length - 1][1]; };
