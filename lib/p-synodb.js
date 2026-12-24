if (typeof SYNODB === "undefined") {
// =====================================================================
//  SYNO XIII — base de données locale d'équipements (IN / OUT nommés comme sur les appareils)
//  Les noms de ports commencent par le type de connecteur (SDI, HDMI, XLR, RJ45, BNC, USB…)
//  pour que SYNO affiche automatiquement la pastille de connecteur.
//  Base indicative, établie d'après les fiches constructeur : vérifiez la configuration exacte de votre appareil.
// =====================================================================
var SYNODB = (() => {
    const R = (f, a, b) => { const o = []; for (let i = a; i <= b; i++) o.push(f.replace('#', i)); return o; };
    const C = (...a) => [].concat(...a);
    const CATS = [
        { id: 'mix', name: 'Mélangeurs vidéo', icon: '🎛️', color: '#E57373' },
        { id: 'cam', name: 'Caméras', icon: '🎥', color: '#4FC3F7' },
        { id: 'ptz', name: 'Caméras PTZ & robotisées', icon: '🤖', color: '#29B6F6' },
        { id: 'ccu', name: 'Voies caméra & CCU', icon: '🔌', color: '#4DB6AC' },
        { id: 'conv', name: 'Convertisseurs & distribution', icon: '🔁', color: '#FFB74D' },
        { id: 'rtr', name: 'Grilles & matrices', icon: '🔀', color: '#BA68C8' },
        { id: 'rec', name: 'Enregistreurs & lecteurs', icon: '⏺️', color: '#F06292' },
        { id: 'cap', name: 'Cartes & boîtiers d\'acquisition', icon: '💻', color: '#9575CD' },
        { id: 'mon', name: 'Moniteurs & multiviewers', icon: '🖥️', color: '#90A4AE' },
        { id: 'disp', name: 'Projection & écrans LED', icon: '📽️', color: '#A1887F' },
        { id: 'str', name: 'Streaming & encodeurs', icon: '📡', color: '#7986CB' },
        { id: 'hf', name: 'Liaisons HF vidéo', icon: '📶', color: '#FB8C00' },
        { id: 'ext', name: 'Déports & extendeurs', icon: '🧵', color: '#FFD54F' },
        { id: 'aud', name: 'Consoles audio', icon: '🎚️', color: '#81C784' },
        { id: 'aio', name: 'Interfaces & stageboxes audio', icon: '🎧', color: '#AED581' },
        { id: 'mic', name: 'Micros & récepteurs HF', icon: '🎤', color: '#9CCC65' },
        { id: 'icm', name: 'Intercom', icon: '🗣️', color: '#26A69A' },
        { id: 'net', name: 'Réseau & IP', icon: '🌐', color: '#42A5F5' },
        { id: 'pc', name: 'Ordinateurs, graphismes & playout', icon: '🖥', color: '#5C6BC0' },
        { id: 'sync', name: 'Synchro, timecode & mesure', icon: '⏱️', color: '#B0BEC5' },
        { id: 'dmx', name: 'Lumière & DMX', icon: '💡', color: '#FFCA28' },
        { id: 'pwr', name: 'Énergie', icon: '🔋', color: '#EF5350' }
    ];
    const L = [];
    const E = (c, b, m, i, o, n) => L.push({ c, b, m, i: i || [], o: o || [], n: n || '' });
    const ETH = 'RJ45 Ethernet', PWR = 'Alim secteur', USBC = 'USB-C';

    // ================= MÉLANGEURS VIDÉO =================
    // --- Blackmagic ATEM Mini
    E('mix', 'Blackmagic', 'ATEM Mini', C(R('HDMI IN #', 1, 4), ['Jack MIC IN 1', 'Jack MIC IN 2']), ['HDMI OUT', 'USB-C Webcam OUT'], '4 entrées HDMI');
    E('mix', 'Blackmagic', 'ATEM Mini Pro', C(R('HDMI IN #', 1, 4), ['Jack MIC IN 1', 'Jack MIC IN 2']), ['HDMI OUT', 'USB-C Webcam / Disque', ETH + ' (streaming)'], 'Streaming et enregistrement USB');
    E('mix', 'Blackmagic', 'ATEM Mini Pro ISO', C(R('HDMI IN #', 1, 4), ['Jack MIC IN 1', 'Jack MIC IN 2']), ['HDMI OUT', 'USB-C Webcam / Disque', ETH + ' (streaming)'], 'Enregistrement ISO des 4 entrées');
    E('mix', 'Blackmagic', 'ATEM Mini Extreme', C(R('HDMI IN #', 1, 8), ['Jack MIC IN 1', 'Jack MIC IN 2']), ['HDMI OUT 1 (AUX)', 'HDMI OUT 2 (AUX)', 'HDMI OUT 3 (AUX)', 'USB-C Webcam', 'USB-C Disque', ETH + ' (streaming)', 'Jack Casque 1', 'Jack Casque 2']);
    E('mix', 'Blackmagic', 'ATEM Mini Extreme ISO', C(R('HDMI IN #', 1, 8), ['Jack MIC IN 1', 'Jack MIC IN 2']), ['HDMI OUT 1 (AUX)', 'HDMI OUT 2 (AUX)', 'HDMI OUT 3 (AUX)', 'USB-C Webcam', 'USB-C Disque', ETH + ' (streaming)', 'Jack Casque 1', 'Jack Casque 2'], 'Enregistrement ISO des 8 entrées');
    // --- ATEM SDI
    E('mix', 'Blackmagic', 'ATEM SDI', C(R('SDI IN #', 1, 4), ['Jack MIC IN 1', 'Jack MIC IN 2']), ['SDI OUT 1 (PGM)', 'SDI OUT 2 (AUX)', 'USB-C Webcam', ETH]);
    E('mix', 'Blackmagic', 'ATEM SDI Pro ISO', C(R('SDI IN #', 1, 4), ['Jack MIC IN 1', 'Jack MIC IN 2']), ['SDI OUT 1 (PGM)', 'SDI OUT 2 (AUX)', 'SDI OUT 3 (AUX)', 'USB-C Webcam / Disque', ETH + ' (streaming)']);
    E('mix', 'Blackmagic', 'ATEM SDI Extreme ISO', C(R('SDI IN #', 1, 4), ['Jack MIC IN 1', 'Jack MIC IN 2']), ['SDI AUX 1', 'SDI AUX 2', 'SDI AUX 3', 'HDMI MULTIVIEW OUT', 'USB-C Webcam', 'USB-C Disque', ETH + ' (streaming)']);
    // --- ATEM Television Studio
    E('mix', 'Blackmagic', 'ATEM Television Studio HD8', C(R('SDI IN #', 1, 8), ['XLR IN 1', 'XLR IN 2', 'BNC REF IN', ETH]), ['SDI PGM OUT', 'SDI AUX 1', 'SDI AUX 2', 'HDMI MULTIVIEW OUT', 'XLR TALKBACK', ETH + ' (streaming)']);
    E('mix', 'Blackmagic', 'ATEM Television Studio HD8 ISO', C(R('SDI IN #', 1, 8), ['XLR IN 1', 'XLR IN 2', 'BNC REF IN', ETH]), ['SDI PGM OUT', 'SDI AUX 1', 'SDI AUX 2', 'HDMI MULTIVIEW OUT', 'USB-C Disque 1', 'USB-C Disque 2', ETH + ' (streaming)'], 'Enregistrement ISO');
    E('mix', 'Blackmagic', 'ATEM Television Studio 4K8', C(R('SDI IN #', 1, 8), ['XLR IN 1', 'XLR IN 2', 'BNC REF IN', ETH]), ['SDI PGM OUT', 'SDI AUX 1', 'SDI AUX 2', 'HDMI MULTIVIEW OUT', ETH + ' (streaming)'], '12G-SDI');
    E('mix', 'Blackmagic', 'ATEM Television Studio Pro HD', C(R('SDI IN #', 1, 4), R('HDMI IN #', 5, 8), ['XLR IN 1', 'XLR IN 2', 'BNC REF IN', ETH]), ['SDI PGM OUT', 'SDI AUX', 'HDMI MULTIVIEW OUT', 'XLR TALKBACK']);
    E('mix', 'Blackmagic', 'ATEM Television Studio HD', C(R('SDI IN #', 1, 4), R('HDMI IN #', 5, 8), ['XLR IN 1', 'XLR IN 2', 'BNC REF IN', ETH]), ['SDI PGM OUT', 'SDI AUX', 'HDMI PGM OUT', 'SDI MULTIVIEW OUT', 'HDMI MULTIVIEW OUT']);
    // --- ATEM Production / Constellation
    E('mix', 'Blackmagic', 'ATEM Production Studio 4K', C(R('SDI IN #', 1, 8), ['HDMI IN 1', 'XLR IN 1', 'XLR IN 2', 'BNC REF IN', ETH]), ['SDI PGM OUT', 'SDI PVW OUT', 'SDI AUX', 'SDI MULTIVIEW OUT', 'HDMI PGM OUT', 'SDI DOWN CONVERT OUT', 'XLR OUT L', 'XLR OUT R']);
    E('mix', 'Blackmagic', 'ATEM 1 M/E Production Studio 4K', C(R('SDI IN #', 1, 10), ['HDMI IN 1', 'XLR IN 1', 'XLR IN 2', 'BNC REF IN', ETH]), C(['SDI PGM OUT', 'SDI PVW OUT'], R('SDI AUX #', 1, 3), ['SDI MULTIVIEW OUT', 'HDMI PGM OUT', 'XLR OUT L', 'XLR OUT R']));
    E('mix', 'Blackmagic', 'ATEM 2 M/E Production Studio 4K', C(R('SDI IN #', 1, 20), ['XLR IN 1', 'XLR IN 2', 'BNC REF IN', ETH]), C(['SDI PGM OUT', 'SDI PVW OUT'], R('SDI AUX #', 1, 6), ['SDI MULTIVIEW OUT 1', 'SDI MULTIVIEW OUT 2', 'HDMI PGM OUT', 'XLR OUT L', 'XLR OUT R']));
    E('mix', 'Blackmagic', 'ATEM 1 M/E Constellation HD', C(R('SDI IN #', 1, 10), ['BNC REF IN', ETH]), C(R('SDI AUX #', 1, 6), ['SDI MULTIVIEW OUT', 'Jack Casque']), '10 entrées / 6 AUX');
    E('mix', 'Blackmagic', 'ATEM 2 M/E Constellation HD', C(R('SDI IN #', 1, 20), ['XLR IN 1', 'XLR IN 2', 'BNC REF IN', ETH]), C(R('SDI AUX #', 1, 12), ['SDI MULTIVIEW OUT 1', 'SDI MULTIVIEW OUT 2']), '20 entrées / 12 AUX');
    E('mix', 'Blackmagic', 'ATEM 4 M/E Constellation HD', C(R('SDI IN #', 1, 40), ['XLR IN 1', 'XLR IN 2', 'BNC REF IN', ETH]), C(R('SDI AUX #', 1, 24), R('SDI MULTIVIEW OUT #', 1, 4)), '40 entrées / 24 AUX');
    E('mix', 'Blackmagic', 'ATEM 1 M/E Constellation 4K', C(R('SDI IN #', 1, 10), ['BNC REF IN', ETH]), C(R('SDI AUX #', 1, 6), ['SDI MULTIVIEW OUT']), '12G-SDI');
    E('mix', 'Blackmagic', 'ATEM 2 M/E Constellation 4K', C(R('SDI IN #', 1, 20), ['BNC REF IN', ETH]), C(R('SDI AUX #', 1, 12), ['SDI MULTIVIEW OUT 1', 'SDI MULTIVIEW OUT 2']), '12G-SDI');
    E('mix', 'Blackmagic', 'ATEM 4 M/E Constellation 4K', C(R('SDI IN #', 1, 40), ['BNC REF IN', ETH]), C(R('SDI AUX #', 1, 24), R('SDI MULTIVIEW OUT #', 1, 4)), '12G-SDI');
    E('mix', 'Blackmagic', 'ATEM Constellation 8K', C(R('SDI IN #', 1, 40), ['BNC REF IN', ETH]), C(R('SDI AUX #', 1, 24), R('SDI MULTIVIEW OUT #', 1, 4)), '40 entrées 12G-SDI en HD/4K (10 en 8K)');
    E('mix', 'Blackmagic', 'ATEM 1 M/E Advanced Panel', [ETH + ' (switcher)', PWR], [ETH + ' (chaînage)'], 'Pupitre de commande');
    E('mix', 'Blackmagic', 'ATEM Camera Control Panel', [ETH, PWR], [ETH + ' (chaînage)'], 'Pupitre de contrôle caméras (4 CCU)');
    // --- Roland
    E('mix', 'Roland', 'V-1HD', C(R('HDMI IN #', 1, 4), ['Jack AUDIO IN L/R', 'XLR/Jack MIC IN']), ['HDMI PGM OUT', 'HDMI PVW OUT', 'Jack AUDIO OUT L/R', 'Jack Casque', 'USB Contrôle']);
    E('mix', 'Roland', 'V-1HD+', C(R('HDMI IN #', 1, 4), ['Jack AUDIO IN L/R', 'XLR/Jack MIC IN']), ['HDMI PGM OUT', 'HDMI PVW OUT', 'Jack AUDIO OUT L/R', 'Jack Casque', 'USB Streaming']);
    E('mix', 'Roland', 'V-02HD MK II', ['HDMI IN 1', 'HDMI IN 2', 'Jack AUDIO IN', 'Jack MIC IN'], ['HDMI PGM OUT', 'HDMI PVW OUT', 'USB-C Streaming', 'Jack Casque']);
    E('mix', 'Roland', 'V-8HD', C(R('HDMI IN #', 1, 8), ['XLR/Jack AUDIO IN 1', 'XLR/Jack AUDIO IN 2', 'RCA AUDIO IN L/R']), ['HDMI OUT 1 (PGM)', 'HDMI OUT 2', 'HDMI OUT 3 (Multiview)', 'XLR AUDIO OUT L', 'XLR AUDIO OUT R', 'RCA AUDIO OUT L/R', 'USB Contrôle']);
    E('mix', 'Roland', 'V-60HD', C(R('SDI IN #', 1, 4), ['HDMI IN 5', 'HDMI IN 6', 'XLR/Jack AUDIO IN 1', 'XLR/Jack AUDIO IN 2', 'BNC REF IN', ETH]), ['SDI OUT 1 (PGM)', 'SDI OUT 2 (AUX)', 'HDMI OUT 1 (PGM)', 'HDMI OUT 2 (Multiview)', 'XLR AUDIO OUT L', 'XLR AUDIO OUT R', 'BNC TALLY/GPIO']);
    E('mix', 'Roland', 'V-160HD', C(R('SDI IN #', 1, 8), R('HDMI IN #', 1, 8), ['XLR/Jack AUDIO IN 1', 'XLR/Jack AUDIO IN 2', 'BNC REF IN', ETH]), C(R('SDI OUT #', 1, 3), R('HDMI OUT #', 1, 3), ['XLR AUDIO OUT L', 'XLR AUDIO OUT R', 'USB-C Streaming', 'Jack Casque']));
    E('mix', 'Roland', 'VR-6HD', C(R('HDMI IN #', 1, 6), R('XLR/Jack MIC IN #', 1, 4), ['RCA AUDIO IN L/R', ETH]), ['HDMI OUT 1 (PGM)', 'HDMI OUT 2', 'HDMI OUT 3 (Multiview)', 'XLR AUDIO OUT L', 'XLR AUDIO OUT R', 'USB Streaming / Webcam']);
    E('mix', 'Roland', 'VR-120HD', C(R('SDI IN #', 1, 4), R('HDMI IN #', 1, 6), R('XLR/Jack MIC IN #', 1, 4), ['BNC REF IN', ETH]), C(['SDI OUT 1', 'SDI OUT 2'], R('HDMI OUT #', 1, 3), ['XLR AUDIO OUT L', 'XLR AUDIO OUT R', 'USB Streaming']));
    E('mix', 'Roland', 'V-80HD', C(R('SDI IN #', 1, 8), R('HDMI IN #', 1, 4), ['BNC REF IN', ETH]), C(R('SDI OUT #', 1, 2), R('HDMI OUT #', 1, 2)));
    // --- Panasonic / Sony / Ross / NewTek / FOR-A
    E('mix', 'Panasonic', 'AV-HLC100', C(['SDI IN 1', 'SDI IN 2', 'HDMI IN 3', 'HDMI IN 4', 'HDMI IN 5', 'XLR AUDIO IN 1', 'XLR AUDIO IN 2'], [ETH + ' (PTZ / streaming)']), ['SDI PGM OUT', 'HDMI PGM OUT', 'HDMI MULTIVIEW OUT', 'XLR AUDIO OUT L', 'XLR AUDIO OUT R', 'USB Webcam'], 'Live production center');
    E('mix', 'Panasonic', 'AV-HS410', C(R('SDI IN #', 1, 8), ['HDMI IN 9', 'DVI IN 10', 'BNC REF IN', ETH]), C(R('SDI OUT #', 1, 4), ['HDMI OUT', 'DVI OUT', 'SDI MULTIVIEW OUT']));
    E('mix', 'Panasonic', 'AV-UHS500', C(R('SDI IN #', 1, 4), ['HDMI IN 1', 'HDMI IN 2', 'BNC REF IN', ETH]), C(R('SDI OUT #', 1, 3), ['HDMI OUT 1', 'HDMI OUT 2 (Multiview)']), '12G-SDI');
    E('mix', 'Sony', 'MCX-500', C(['SDI IN 1', 'SDI IN 2', 'SDI IN 3', 'SDI IN 4', 'HDMI IN 5', 'HDMI IN 6', 'XLR AUDIO IN 1', 'XLR AUDIO IN 2'], [ETH]), ['SDI PGM OUT', 'HDMI PGM OUT', 'SDI MULTIVIEW OUT', 'HDMI MULTIVIEW OUT', 'XLR AUDIO OUT L', 'XLR AUDIO OUT R', ETH + ' (streaming)']);
    E('mix', 'Ross Video', 'Carbonite Ultra', C(R('SDI IN #', 1, 18), ['HDMI IN 1', 'HDMI IN 2', 'BNC REF IN', ETH]), C(R('SDI OUT #', 1, 18), ['HDMI OUT 1', 'HDMI OUT 2', 'SDI MULTIVIEW OUT 1', 'SDI MULTIVIEW OUT 2']));
    E('mix', 'NewTek / Vizrt', 'TriCaster Mini 4K', C(R('HDMI IN #', 1, 4), ['Jack AUDIO IN', ETH + ' (NDI)']), ['HDMI OUT 1', 'HDMI OUT 2', 'Jack Casque', ETH + ' (NDI / streaming)']);
    E('mix', 'NewTek / Vizrt', 'TriCaster TC1', C(R('SDI IN #', 1, 16), ['XLR AUDIO IN 1', 'XLR AUDIO IN 2', 'BNC REF IN', ETH + ' (NDI)']), C(R('SDI MIX OUT #', 1, 4), ['HDMI MULTIVIEW OUT 1', 'HDMI MULTIVIEW OUT 2', 'XLR AUDIO OUT L', 'XLR AUDIO OUT R', ETH + ' (NDI / streaming)']));
    E('mix', 'NewTek / Vizrt', 'TriCaster 2 Elite', C(R('SDI IN #', 1, 16), ['BNC REF IN', ETH + ' (NDI)']), C(R('SDI MIX OUT #', 1, 8), ['DisplayPort MULTIVIEW 1', 'DisplayPort MULTIVIEW 2', ETH + ' (NDI)']), '44 entrées NDI');
    E('mix', 'FOR-A', 'HVS-100', C(R('SDI IN #', 1, 8), ['HDMI IN 9', 'BNC REF IN', ETH]), C(R('SDI OUT #', 1, 4), ['HDMI OUT', 'SDI MULTIVIEW OUT']));
    E('mix', 'vMix', 'PC vMix (4 entrées DeckLink)', C(R('SDI IN #', 1, 4), ['HDMI IN (capture)', ETH + ' (NDI / SRT)', 'USB Audio']), ['SDI OUT 1 (PGM)', 'SDI OUT 2 (AUX)', 'HDMI OUT (Multiview)', 'DisplayPort OUT (Interface)', ETH + ' (Streaming / NDI)']);
    E('mix', 'OBS', 'PC OBS Studio', ['HDMI IN (capture)', 'USB IN (webcam / capture)', ETH + ' (NDI / SRT)', 'USB Audio IN'], ['HDMI OUT (Multiview / Projecteur)', ETH + ' (Streaming)']);

    // ================= CAMÉRAS =================
    E('cam', 'Sony', 'PXW-FX9', ['XLR AUDIO IN 1', 'XLR AUDIO IN 2', 'BNC GENLOCK IN', 'BNC TC IN', 'Alim DC IN'], ['SDI OUT 1', 'SDI OUT 2', 'HDMI OUT', 'BNC TC OUT', ETH, 'USB']);
    E('cam', 'Sony', 'FX6 (ILME-FX6V)', ['XLR AUDIO IN 1', 'XLR AUDIO IN 2', 'BNC TC IN', 'Alim DC IN'], ['SDI OUT (12G)', 'HDMI OUT', 'BNC TC OUT', 'USB-C']);
    E('cam', 'Sony', 'FX3 / FX30', ['XLR AUDIO IN 1 (poignée)', 'XLR AUDIO IN 2 (poignée)', 'Jack MIC IN', 'USB-C Alim'], ['HDMI OUT', 'Jack Casque']);
    E('cam', 'Sony', 'PXW-FS7 II', ['XLR AUDIO IN 1', 'XLR AUDIO IN 2', 'BNC GENLOCK IN', 'BNC TC IN', 'Alim DC IN'], ['SDI OUT 1', 'SDI OUT 2', 'HDMI OUT', 'BNC TC OUT']);
    E('cam', 'Sony', 'PXW-Z190', ['XLR AUDIO IN 1', 'XLR AUDIO IN 2', 'BNC TC IN'], ['SDI OUT', 'HDMI OUT', 'BNC TC OUT', 'USB', 'Jack Casque']);
    E('cam', 'Sony', 'PXW-Z280', ['XLR AUDIO IN 1', 'XLR AUDIO IN 2', 'BNC TC IN', 'BNC GENLOCK IN'], ['SDI OUT (12G)', 'HDMI OUT', 'BNC TC OUT', ETH, 'Jack Casque']);
    E('cam', 'Sony', 'PXW-Z750', ['XLR AUDIO IN 1', 'XLR AUDIO IN 2', 'BNC GENLOCK IN', 'BNC TC IN', 'SDI RETURN IN', 'Alim DC IN'], ['SDI OUT 1 (12G)', 'SDI OUT 2', 'HDMI OUT', 'BNC TC OUT', ETH]);
    E('cam', 'Sony', 'VENICE 2', ['XLR AUDIO IN 1', 'XLR AUDIO IN 2', 'BNC GENLOCK IN', 'BNC TC IN', 'Alim DC IN'], ['SDI OUT 1 (12G)', 'SDI OUT 2', 'SDI OUT 3', 'SDI OUT 4', 'BNC TC OUT', ETH]);
    E('cam', 'Sony', 'BURANO', ['XLR AUDIO IN 1', 'XLR AUDIO IN 2', 'BNC TC IN', 'Alim DC IN'], ['SDI OUT (12G)', 'HDMI OUT', 'BNC TC OUT', ETH]);
    E('cam', 'Canon', 'EOS C70', ['XLR AUDIO IN 1 (mini)', 'XLR AUDIO IN 2 (mini)', 'Jack MIC IN', 'BNC TC IN/OUT'], ['HDMI OUT', 'Jack Casque', 'USB-C']);
    E('cam', 'Canon', 'EOS C80', ['XLR AUDIO IN 1 (mini)', 'XLR AUDIO IN 2 (mini)', 'BNC TC IN/OUT'], ['SDI OUT (12G)', 'HDMI OUT', ETH, 'USB-C']);
    E('cam', 'Canon', 'EOS C300 Mark III', ['XLR AUDIO IN 1', 'XLR AUDIO IN 2', 'BNC GENLOCK / TC IN', 'Alim DC IN'], ['SDI OUT (12G)', 'SDI MON OUT', 'HDMI OUT', 'BNC TC OUT', ETH]);
    E('cam', 'Canon', 'EOS C400', ['XLR AUDIO IN 1', 'XLR AUDIO IN 2', 'BNC GENLOCK IN', 'BNC TC IN', 'SDI RETURN IN'], ['SDI OUT (12G)', 'SDI MON OUT', 'HDMI OUT', 'BNC TC OUT', ETH]);
    E('cam', 'Canon', 'XF605', ['XLR AUDIO IN 1', 'XLR AUDIO IN 2', 'BNC TC IN/OUT'], ['SDI OUT (12G)', 'HDMI OUT', ETH, 'USB-C', 'Jack Casque']);
    E('cam', 'Panasonic', 'AG-CX350', ['XLR AUDIO IN 1', 'XLR AUDIO IN 2', 'BNC TC IN/OUT'], ['SDI OUT (3G)', 'HDMI OUT', ETH + ' (NDI|HX / streaming)', 'USB', 'Jack Casque']);
    E('cam', 'Panasonic', 'AG-CX370 / HC-X2', ['XLR AUDIO IN 1', 'XLR AUDIO IN 2'], ['SDI OUT (12G)', 'HDMI OUT', ETH, 'USB-C']);
    E('cam', 'Panasonic', 'AU-EVA1', ['XLR AUDIO IN 1', 'XLR AUDIO IN 2', 'BNC TC IN'], ['SDI OUT', 'HDMI OUT', 'BNC TC OUT']);
    E('cam', 'Panasonic', 'Lumix GH7 / S5 II', ['Jack MIC IN', 'USB-C Alim'], ['HDMI OUT', 'Jack Casque']);
    E('cam', 'Blackmagic', 'URSA Broadcast G2', ['XLR AUDIO IN 1', 'XLR AUDIO IN 2', 'BNC REF IN', 'BNC TC IN', 'SDI PROGRAM RETURN IN', 'Alim DC IN'], ['SDI OUT (12G)', 'SDI MON OUT', 'Jack Casque', 'USB-C']);
    E('cam', 'Blackmagic', 'URSA Cine 12K LF', ['XLR AUDIO IN 1', 'XLR AUDIO IN 2', 'BNC REF IN', 'BNC TC IN', 'Alim DC IN'], ['SDI OUT 1 (12G)', 'SDI OUT 2', ETH + ' 10G', 'USB-C']);
    E('cam', 'Blackmagic', 'Studio Camera 4K Plus', ['XLR AUDIO IN (mini)', 'Jack MIC IN', 'Alim DC IN'], ['HDMI OUT', 'USB-C', 'Jack Casque Talkback']);
    E('cam', 'Blackmagic', 'Studio Camera 4K Pro', ['XLR AUDIO IN 1', 'XLR AUDIO IN 2', 'SDI RETURN IN (PGM)', ETH + ' 10G (IP)', 'Alim DC IN'], ['SDI OUT (12G)', 'HDMI OUT', 'XLR Talkback (casque)', 'USB-C']);
    E('cam', 'Blackmagic', 'Studio Camera 6K Pro', ['XLR AUDIO IN 1', 'XLR AUDIO IN 2', 'SDI RETURN IN (PGM)', ETH + ' 10G (IP)', 'Alim DC IN'], ['SDI OUT (12G)', 'HDMI OUT', 'XLR Talkback (casque)', 'USB-C']);
    E('cam', 'Blackmagic', 'Pocket Cinema Camera 4K / 6K', ['XLR AUDIO IN (mini)', 'Jack MIC IN', 'Alim DC IN'], ['HDMI OUT', 'USB-C', 'Jack Casque']);
    E('cam', 'Blackmagic', 'Pocket Cinema Camera 6K Pro', ['XLR AUDIO IN 1 (mini)', 'XLR AUDIO IN 2 (mini)', 'Alim DC IN'], ['HDMI OUT', 'USB-C', 'Jack Casque']);
    E('cam', 'Blackmagic', 'PYXIS 6K', ['XLR AUDIO IN (mini)', 'Jack MIC IN', 'BNC TC IN', 'Alim DC IN'], ['SDI OUT (12G)', 'HDMI OUT', ETH, 'USB-C']);
    E('cam', 'ARRI', 'ALEXA Mini LF', ['XLR AUDIO IN (5 broches)', 'LEMO TC IN', 'Alim DC IN'], ['SDI OUT 1', 'SDI OUT 2', 'LEMO TC OUT', ETH]);
    E('cam', 'ARRI', 'ALEXA 35', ['XLR AUDIO IN (5 broches)', 'LEMO TC IN', 'BNC SYNC IN', 'Alim DC IN'], ['SDI OUT 1 (12G)', 'SDI OUT 2', 'LEMO TC OUT', ETH]);
    E('cam', 'RED', 'KOMODO 6K', ['Jack MIC IN', 'TC IN (jack)', 'Alim DC IN'], ['SDI OUT (12G)', 'USB-C']);
    E('cam', 'RED', 'V-RAPTOR', ['XLR AUDIO IN 1 (module)', 'XLR AUDIO IN 2 (module)', 'BNC TC IN', 'BNC GENLOCK IN'], ['SDI OUT 1 (12G)', 'SDI OUT 2', ETH]);
    E('cam', 'DJI', 'Ronin 4D', ['XLR AUDIO IN 1', 'XLR AUDIO IN 2', 'Jack TC IN'], ['SDI OUT (12G)', 'HDMI OUT', 'HF OUT (transmission vidéo)']);
    // saison 7 · phase V : articles pour les pictos jusqu'ici sans usage (caméra box, drone, optique, serveur, Fresnel, tube, lyre, PAR)
    E('cam', 'Panasonic', 'AW-UB300 (caméra box 4K)', ['BNC GENLOCK IN', 'RJ45 IN (contrôle)', 'Alim DC IN'], ['SDI OUT (12G)', 'HDMI OUT', ETH]);
    E('cam', 'DJI', 'Inspire 3 (drone)', [], ['HF OUT (transmission vidéo)']);
    E('cam', 'Fujinon', 'UA107x8.4 (optique, téléobjectif box)', ['Hirose IN (contrôle)'], []);
    E('dmx', 'ARRI', 'Fresnel T2 (2 kW)', ['Alim 230 V IN'], []);
    E('dmx', 'Astera', 'Titan Tube (tube LED)', ['DMX IN (sans fil)'], []);
    E('dmx', 'Robe', 'LEDBeam 150 (lyre)', ['DMX IN', 'Alim PowerCON IN'], ['DMX OUT', 'Alim PowerCON OUT']);
    E('dmx', 'Générique', 'PAR LED RGBW', ['DMX IN', 'Alim PowerCON IN'], ['DMX OUT', 'Alim PowerCON OUT']);
    E('cam', 'GoPro', 'HERO (Media Mod)', ['Jack MIC IN', 'USB-C Alim'], ['HDMI OUT (micro)', 'USB-C Webcam']);
    E('cam', 'Générique', 'Caméra HDMI', ['Jack MIC IN', 'Alim DC IN'], ['HDMI OUT']);
    E('cam', 'Générique', 'Caméra SDI', ['XLR AUDIO IN 1', 'XLR AUDIO IN 2', 'BNC GENLOCK IN'], ['SDI OUT 1', 'SDI OUT 2', 'HDMI OUT']);
    E('cam', 'Générique', 'Webcam USB', [], ['USB OUT (vidéo)']);

    // ================= PTZ =================
    E('ptz', 'Sony', 'FR7 (ILME-FR7)', ['XLR AUDIO IN 1 (mini)', 'XLR AUDIO IN 2 (mini)', 'BNC GENLOCK IN', 'BNC TC IN', 'RJ45 PoE++ / Contrôle'], ['SDI OUT (12G)', 'HDMI OUT', ETH + ' (streaming)', 'BNC TC OUT']);
    E('ptz', 'Sony', 'SRG-X400', ['Jack AUDIO IN', 'RJ45 PoE+ / Contrôle', 'RS-422 Contrôle'], ['SDI OUT (3G)', 'HDMI OUT', ETH + ' (IP / NDI|HX)']);
    E('ptz', 'Sony', 'BRC-X400', ['Jack AUDIO IN', 'RJ45 PoE+ / Contrôle', 'BNC GENLOCK IN'], ['SDI OUT (3G)', 'HDMI OUT', ETH + ' (IP)']);
    E('ptz', 'Sony', 'BRC-AM7', ['XLR AUDIO IN (mini)', 'RJ45 PoE++ / Contrôle', 'BNC GENLOCK IN'], ['SDI OUT (12G)', 'HDMI OUT', ETH + ' (streaming / NDI)']);
    E('ptz', 'Panasonic', 'AW-UE150', ['XLR AUDIO IN (mini)', 'BNC GENLOCK IN', 'RJ45 PoE+ / Contrôle', 'Alim DC IN'], ['SDI OUT 1 (12G)', 'SDI OUT 2 (3G)', 'HDMI OUT', 'Fibre Optique OUT (12G)', ETH + ' (IP / NDI)']);
    E('ptz', 'Panasonic', 'AW-UE160', ['XLR AUDIO IN (mini)', 'BNC GENLOCK IN', 'RJ45 PoE++ / Contrôle', 'Alim DC IN'], ['SDI OUT 1 (12G)', 'SDI OUT 2 (3G)', 'HDMI OUT', 'Fibre Optique OUT (SFP+)', ETH + ' (IP / NDI / SRT / ST 2110)']);
    E('ptz', 'Panasonic', 'AW-UE100', ['Jack AUDIO IN', 'BNC GENLOCK IN', 'RJ45 PoE+ / Contrôle'], ['SDI OUT (12G)', 'HDMI OUT', ETH + ' (IP / NDI)']);
    E('ptz', 'Panasonic', 'AW-UE80', ['Jack AUDIO IN', 'BNC GENLOCK IN', 'RJ45 PoE+ / Contrôle'], ['SDI OUT (12G)', 'HDMI OUT', ETH + ' (IP / NDI|HX)']);
    E('ptz', 'Panasonic', 'AW-UE40 / UE50', ['Jack AUDIO IN', 'RJ45 PoE+ / Contrôle'], ['SDI OUT (3G, UE50)', 'HDMI OUT', ETH + ' (IP)']);
    E('ptz', 'Panasonic', 'AW-HE40', ['Jack AUDIO IN', 'RJ45 PoE+ / Contrôle'], ['SDI OUT (3G)', 'HDMI OUT', ETH + ' (IP)']);
    E('ptz', 'Canon', 'CR-N500', ['XLR AUDIO IN (mini)', 'BNC GENLOCK IN', 'RJ45 PoE+ / Contrôle'], ['SDI OUT (12G)', 'HDMI OUT', ETH + ' (IP / NDI|HX)']);
    E('ptz', 'Canon', 'CR-N700', ['XLR AUDIO IN 1 (mini)', 'XLR AUDIO IN 2 (mini)', 'BNC GENLOCK IN', 'RJ45 PoE++ / Contrôle'], ['SDI OUT (12G)', 'HDMI OUT', ETH + ' (IP / NDI|HX / SRT)']);
    E('ptz', 'BirdDog', 'P400', ['Jack AUDIO IN', 'RJ45 PoE++ / Contrôle'], ['SDI OUT (12G)', 'HDMI OUT', ETH + ' (NDI)']);
    E('ptz', 'BirdDog', 'P200 A4/A5', ['Jack AUDIO IN', 'RJ45 PoE+ / Contrôle'], ['SDI OUT (3G)', 'HDMI OUT', ETH + ' (NDI)']);
    E('ptz', 'BirdDog', 'X1', ['Jack AUDIO IN', 'RJ45 PoE / Contrôle'], ['HDMI OUT', ETH + ' (NDI)', 'USB Webcam']);
    E('ptz', 'PTZOptics', 'Move 4K', ['Jack AUDIO IN', 'RJ45 PoE+ / Contrôle', 'RS-232 / RS-485 Contrôle'], ['SDI OUT (12G)', 'HDMI OUT', 'USB OUT (webcam)', ETH + ' (NDI|HX / SRT)']);
    E('ptz', 'PTZOptics', 'Move SE 20X', ['Jack AUDIO IN', 'RJ45 PoE / Contrôle'], ['SDI OUT (3G)', 'HDMI OUT', 'USB OUT (webcam)', ETH + ' (NDI|HX)']);
    E('ptz', 'AVer', 'TR615 (caméra de suivi)', ['Jack AUDIO IN', 'RJ45 PoE+ / Contrôle'], ['SDI OUT', 'HDMI OUT', 'USB OUT', ETH + ' (NDI|HX)']);
    E('ptz', 'Obsbot', 'Tail Air', ['USB-C Alim'], ['HDMI OUT (micro)', 'USB-C Webcam', 'Wifi NDI|HX']);
    E('ptz', 'Sony / Panasonic', 'Pupitre PTZ (RM-IP500 / AW-RP150)', [ETH, 'Alim DC IN'], ['RJ45 Contrôle PTZ (IP)', 'RS-422 Contrôle série', 'BNC TALLY/GPIO']);
    E('ptz', 'Skaarhoj', 'Pupitre PTZ Pro', [ETH, 'Alim DC IN'], ['RJ45 Contrôle (IP)']);
    E('ptz', 'Agile Robotics', 'Tête robotisée / Dolly', ['SDI IN (caméra)', ETH + ' (contrôle)', PWR], ['SDI OUT (caméra)']);

    // ================= VOIES CAMÉRA / CCU =================
    E('ccu', 'Sony', 'HXC-FZ90 (caméra studio)', ['Fibre Optique IN (CCU)', 'XLR AUDIO IN 1', 'XLR AUDIO IN 2', 'XLR INTERCOM (casque)'], ['Fibre Optique OUT (CCU)', 'SDI OUT (test)', 'SDI PROMPTER OUT']);
    E('ccu', 'Sony', 'HXCU-FZ90 (CCU)', ['Fibre Optique IN (caméra)', 'BNC REF IN', 'SDI RETURN IN 1', 'SDI RETURN IN 2', 'SDI PROMPTER IN', 'XLR INTERCOM IN', ETH + ' (RCP)'], ['Fibre Optique OUT (caméra)', 'SDI OUT 1 (12G)', 'SDI OUT 2', 'SDI OUT 3', 'SDI MON OUT', 'XLR AUDIO OUT 1', 'XLR AUDIO OUT 2', 'XLR INTERCOM OUT']);
    E('ccu', 'Sony', 'HDC-3200 (caméra studio)', ['Fibre Optique IN (CCU)', 'XLR AUDIO IN 1', 'XLR AUDIO IN 2', 'XLR INTERCOM (casque)'], ['Fibre Optique OUT (CCU)', 'SDI OUT (test)', 'SDI PROMPTER OUT']);
    E('ccu', 'Sony', 'HDCU-3170 (CCU)', ['Fibre Optique IN (caméra)', 'BNC REF IN', 'SDI RETURN IN 1', 'SDI RETURN IN 2', 'SDI RETURN IN 3', 'SDI RETURN IN 4', 'SDI PROMPTER IN', 'XLR INTERCOM IN', ETH + ' (RCP / IP)'], ['Fibre Optique OUT (caméra)', 'SDI OUT 1 (12G)', 'SDI OUT 2', 'SDI OUT 3', 'SDI OUT 4', 'SDI MON OUT', 'XLR AUDIO OUT 1', 'XLR AUDIO OUT 2', 'XLR INTERCOM OUT']);
    E('ccu', 'Sony', 'RCP-3500 (panneau de contrôle)', [ETH + ' (CCU)', 'Alim DC IN'], ['BNC TALLY OUT']);
    E('ccu', 'Panasonic', 'AK-UC4000 (caméra studio)', ['Fibre Optique IN (CCU)', 'XLR AUDIO IN 1', 'XLR AUDIO IN 2', 'XLR INTERCOM (casque)'], ['Fibre Optique OUT (CCU)', 'SDI OUT (test)', 'SDI PROMPTER OUT']);
    E('ccu', 'Panasonic', 'AK-UCU600 (CCU)', ['Fibre Optique IN (caméra)', 'BNC REF IN', 'SDI RETURN IN 1', 'SDI RETURN IN 2', 'SDI PROMPTER IN', 'XLR INTERCOM IN', ETH], ['Fibre Optique OUT (caméra)', 'SDI OUT 1 (12G)', 'SDI OUT 2', 'SDI OUT 3', 'SDI MON OUT', 'XLR AUDIO OUT 1', 'XLR AUDIO OUT 2']);
    E('ccu', 'Grass Valley', 'LDX 100 + XCU', ['Fibre Optique IN (caméra)', 'BNC REF IN', 'SDI RETURN IN 1', 'SDI RETURN IN 2', ETH], ['Fibre Optique OUT (caméra)', 'SDI OUT 1', 'SDI OUT 2', 'SDI OUT 3', 'SDI OUT 4', 'XLR AUDIO OUT 1', 'XLR AUDIO OUT 2']);
    E('ccu', 'Blackmagic', 'Studio Fiber Converter (côté caméra)', ['SDI IN (caméra)', 'XLR AUDIO IN 1', 'XLR AUDIO IN 2', 'Fibre Optique IN (SMPTE)'], ['SDI RETURN OUT 1', 'SDI RETURN OUT 2', 'XLR TALKBACK (casque)', 'Fibre Optique OUT (SMPTE)']);
    E('ccu', 'Blackmagic', 'ATEM Studio Converter', ['Fibre Optique IN (SMPTE)', 'SDI RETURN IN 1', 'SDI RETURN IN 2', 'XLR TALKBACK IN', 'BNC REF IN'], ['Fibre Optique OUT (SMPTE)', 'SDI OUT (caméra)', 'XLR TALKBACK OUT']);
    E('ccu', 'Blackmagic', 'ATEM Talkback Converter 4K', C(R('SDI IN #', 1, 8), ['Fibre Optique IN (SFP)', 'XLR TALKBACK IN', 'BNC REF IN']), C(R('SDI OUT #', 1, 8), ['Fibre Optique OUT (SFP)', 'XLR TALKBACK OUT']), '8 voies : SDI ⇄ fibre + talkback');
    E('ccu', 'Blackmagic', 'ATEM Camera Control Panel (RCP)', [ETH, 'Alim DC IN'], [ETH + ' (chaînage)']);

    // ================= CONVERTISSEURS & DISTRIBUTION =================
    E('conv', 'Blackmagic', 'Micro Converter SDI to HDMI 3G', ['SDI IN', 'USB Alim'], ['SDI LOOP OUT', 'HDMI OUT']);
    E('conv', 'Blackmagic', 'Micro Converter SDI to HDMI 12G', ['SDI IN', 'USB-C Alim'], ['SDI LOOP OUT', 'HDMI OUT']);
    E('conv', 'Blackmagic', 'Micro Converter HDMI to SDI 3G', ['HDMI IN', 'USB Alim'], ['SDI OUT 1', 'SDI OUT 2']);
    E('conv', 'Blackmagic', 'Micro Converter HDMI to SDI 12G', ['HDMI IN', 'USB-C Alim'], ['SDI OUT 1', 'SDI OUT 2']);
    E('conv', 'Blackmagic', 'Micro Converter BiDirectional SDI/HDMI 3G', ['SDI IN', 'HDMI IN', 'USB Alim'], ['SDI OUT', 'HDMI OUT']);
    E('conv', 'Blackmagic', 'Micro Converter BiDirectional SDI/HDMI 12G', ['SDI IN', 'HDMI IN', 'USB-C Alim'], ['SDI OUT', 'HDMI OUT']);
    E('conv', 'Blackmagic', 'Mini Converter SDI to HDMI 6G', ['SDI IN', 'Alim DC IN'], ['SDI LOOP OUT', 'HDMI OUT', 'Jack AUDIO OUT L/R']);
    E('conv', 'Blackmagic', 'Mini Converter HDMI to SDI 6G', ['HDMI IN', 'XLR AUDIO IN L', 'XLR AUDIO IN R', 'Alim DC IN'], ['SDI OUT 1', 'SDI OUT 2']);
    E('conv', 'Blackmagic', 'Mini Converter UpDownCross HD', ['SDI IN', 'Alim DC IN'], ['SDI OUT 1', 'SDI OUT 2', 'HDMI OUT']);
    E('conv', 'Blackmagic', 'Mini Converter Optical Fiber 12G', ['SDI IN', 'Fibre Optique IN', 'Alim DC IN'], ['SDI OUT 1', 'SDI OUT 2', 'Fibre Optique OUT']);
    E('conv', 'Blackmagic', 'Mini Converter SDI Distribution 4K', ['SDI IN', 'Alim DC IN'], R('SDI OUT #', 1, 8));
    E('conv', 'Blackmagic', 'Mini Converter SDI to Audio 4K', ['SDI IN', 'Alim DC IN'], C(['SDI LOOP OUT'], R('XLR AUDIO OUT #', 1, 4), R('AES OUT #', 1, 2)), 'Désembeddeur');
    E('conv', 'Blackmagic', 'Mini Converter Audio to SDI 4K', C(['SDI IN'], R('XLR AUDIO IN #', 1, 4), R('AES IN #', 1, 2), ['Alim DC IN']), ['SDI OUT'], 'Embeddeur');
    E('conv', 'Blackmagic', 'Teranex Mini SDI to HDMI 12G', ['SDI IN', 'Alim secteur'], ['SDI LOOP OUT', 'HDMI OUT', 'Jack AUDIO OUT L/R']);
    E('conv', 'Blackmagic', 'Teranex Mini HDMI to SDI 12G', ['HDMI IN', 'XLR AUDIO IN L', 'XLR AUDIO IN R', 'Alim secteur'], ['SDI OUT 1', 'SDI OUT 2']);
    E('conv', 'Blackmagic', 'Teranex Mini SDI to Audio 12G', ['SDI IN', 'Alim secteur'], C(['SDI LOOP OUT'], R('XLR AUDIO OUT #', 1, 4), ['AES OUT']));
    E('conv', 'Blackmagic', 'Teranex Mini Audio to SDI 12G', C(['SDI IN'], R('XLR AUDIO IN #', 1, 4), ['AES IN', 'Alim secteur']), ['SDI OUT']);
    E('conv', 'Blackmagic', 'Teranex Mini 12G-SDI to Quad SDI', ['SDI IN (12G)'], R('SDI OUT #', 1, 4));
    E('conv', 'Blackmagic', 'Teranex AV', ['SDI IN (12G)', 'HDMI IN', 'XLR AUDIO IN 1', 'XLR AUDIO IN 2', 'BNC REF IN', ETH], ['SDI OUT 1', 'SDI OUT 2', 'HDMI OUT', 'XLR AUDIO OUT 1', 'XLR AUDIO OUT 2'], 'Convertisseur de standard');
    E('conv', 'Blackmagic', '2110 IP Converter 3x3G', C(R('SDI IN #', 1, 3), ['RJ45 2110 IN (10G)', 'BNC REF IN']), C(R('SDI OUT #', 1, 3), ['RJ45 2110 OUT (10G)']), 'SMPTE ST 2110');
    E('conv', 'AJA', 'HA5-12G (HDMI → SDI)', ['HDMI IN', 'Alim DC IN'], ['SDI OUT 1 (12G)', 'SDI OUT 2']);
    E('conv', 'AJA', 'Hi5-12G (SDI → HDMI)', ['SDI IN (12G)', 'Alim DC IN'], ['SDI LOOP OUT', 'HDMI OUT', 'Jack AUDIO OUT']);
    E('conv', 'AJA', 'FiDO-TR (fibre)', ['SDI IN', 'Fibre Optique IN (LC)', 'Alim DC IN'], ['SDI OUT', 'Fibre Optique OUT (LC)']);
    E('conv', 'AJA', 'ROI-HDMI (scan converter)', ['HDMI IN', 'Alim DC IN'], ['SDI OUT 1', 'SDI OUT 2', 'HDMI LOOP OUT']);
    E('conv', 'AJA', 'FS-HDR', C(R('SDI IN #', 1, 4), ['HDMI IN', 'Fibre Optique IN', 'BNC REF IN', ETH]), C(R('SDI OUT #', 1, 4), ['HDMI OUT', 'Fibre Optique OUT']), 'Frame sync / conversion HDR');
    E('conv', 'Decimator', 'MD-HX (cross converter)', ['SDI IN', 'HDMI IN', 'USB Contrôle', 'Alim DC IN'], ['SDI OUT 1', 'SDI OUT 2', 'HDMI OUT']);
    E('conv', 'Decimator', 'MD-CROSS V2', ['SDI IN', 'HDMI IN', 'Alim DC IN'], ['SDI OUT 1', 'SDI OUT 2', 'HDMI OUT']);
    E('conv', 'Decimator', 'MD-DUCC (up/down/cross)', ['SDI IN', 'Alim DC IN'], ['SDI OUT 1', 'SDI OUT 2', 'HDMI OUT']);
    E('conv', 'Kramer', 'VM-4H2 (distributeur HDMI 1:4)', ['HDMI IN', 'Alim DC IN'], R('HDMI OUT #', 1, 4));
    E('conv', 'Kramer', 'VM-8H2 (distributeur HDMI 1:8)', ['HDMI IN', 'Alim DC IN'], R('HDMI OUT #', 1, 8));
    E('conv', 'Kramer', 'VS-41H2 (sélecteur HDMI 4:1)', C(R('HDMI IN #', 1, 4), ['Alim DC IN']), ['HDMI OUT']);
    E('conv', 'Générique', 'Distributeur SDI 1:4', ['SDI IN', 'Alim DC IN'], R('SDI OUT #', 1, 4));
    E('conv', 'Générique', 'Distributeur SDI 1:8', ['SDI IN', 'Alim DC IN'], R('SDI OUT #', 1, 8));
    E('conv', 'Générique', 'Splitter HDMI 1:2', ['HDMI IN', 'USB Alim'], ['HDMI OUT 1', 'HDMI OUT 2']);
    E('conv', 'Générique', 'Splitter HDMI 1:4', ['HDMI IN', 'Alim DC IN'], R('HDMI OUT #', 1, 4));
    E('conv', 'Générique', 'Switch HDMI 4:1', C(R('HDMI IN #', 1, 4), ['Alim DC IN']), ['HDMI OUT']);
    E('conv', 'Générique', 'Convertisseur HDMI → SDI', ['HDMI IN', 'Alim DC IN'], ['SDI OUT', 'HDMI LOOP OUT']);
    E('conv', 'Générique', 'Convertisseur SDI → HDMI', ['SDI IN', 'Alim DC IN'], ['SDI LOOP OUT', 'HDMI OUT']);
    E('conv', 'Générique', 'Extracteur audio HDMI', ['HDMI IN', 'Alim DC IN'], ['HDMI OUT', 'Jack AUDIO OUT L/R', 'Toslink SPDIF OUT']);
    E('conv', 'Générique', 'Adaptateur USB-C → HDMI', ['USB-C IN'], ['HDMI OUT']);
    E('conv', 'Générique', 'Adaptateur DisplayPort → HDMI', ['DisplayPort IN'], ['HDMI OUT']);
    E('conv', 'Générique', 'Scaler VGA / HDMI', ['VGA IN', 'HDMI IN', 'Alim DC IN'], ['HDMI OUT']);

    // ================= GRILLES & MATRICES =================
    E('rtr', 'Blackmagic', 'Videohub 12G 20x20', C(R('SDI IN #', 1, 20), ['BNC REF IN', ETH]), R('SDI OUT #', 1, 20));
    E('rtr', 'Blackmagic', 'Smart Videohub 12G 40x40', C(R('SDI IN #', 1, 40), ['BNC REF IN', ETH]), R('SDI OUT #', 1, 40));
    E('rtr', 'Blackmagic', 'Videohub 10x10 12G', C(R('SDI IN #', 1, 10), ['BNC REF IN', ETH]), R('SDI OUT #', 1, 10));
    E('rtr', 'Blackmagic', 'Smart Videohub CleanSwitch 12x12 6G', C(R('SDI IN #', 1, 12), ['BNC REF IN', ETH]), R('SDI OUT #', 1, 12));
    E('rtr', 'Blackmagic', 'Videohub Master Control Pro', [ETH, PWR], [ETH + ' (Videohub)']);
    E('rtr', 'AJA', 'KUMO 1616-12G', C(R('SDI IN #', 1, 16), ['BNC REF IN', ETH]), R('SDI OUT #', 1, 16));
    E('rtr', 'AJA', 'KUMO 3232-12G', C(R('SDI IN #', 1, 32), ['BNC REF IN', ETH]), R('SDI OUT #', 1, 32));
    E('rtr', 'AJA', 'KUMO 6464-12G', C(R('SDI IN #', 1, 64), ['BNC REF IN', ETH]), R('SDI OUT #', 1, 64));
    E('rtr', 'Ross Video', 'NK-3G16', C(R('SDI IN #', 1, 16), ['BNC REF IN', ETH]), R('SDI OUT #', 1, 16));
    E('rtr', 'Kramer', 'VS-44H2 (matrice HDMI 4x4)', C(R('HDMI IN #', 1, 4), [ETH]), R('HDMI OUT #', 1, 4));
    E('rtr', 'Kramer', 'VS-88H2 (matrice HDMI 8x8)', C(R('HDMI IN #', 1, 8), [ETH]), R('HDMI OUT #', 1, 8));
    E('rtr', 'Extron', 'DXP 88 HD 4K (matrice HDMI)', C(R('HDMI IN #', 1, 8), [ETH]), R('HDMI OUT #', 1, 8));
    E('rtr', 'Générique', 'Matrice HDMI 4x4', C(R('HDMI IN #', 1, 4), [ETH]), R('HDMI OUT #', 1, 4));

    // ================= ENREGISTREURS & LECTEURS =================
    E('rec', 'Blackmagic', 'HyperDeck Studio HD Mini', ['SDI IN', 'BNC REF IN', 'BNC TC IN', ETH], ['SDI OUT 1', 'SDI OUT 2', 'HDMI OUT', 'BNC TC OUT']);
    E('rec', 'Blackmagic', 'HyperDeck Studio HD Plus', ['SDI IN', 'HDMI IN', 'BNC REF IN', 'BNC TC IN', ETH], ['SDI OUT', 'HDMI OUT', 'BNC TC OUT']);
    E('rec', 'Blackmagic', 'HyperDeck Studio HD Pro', ['SDI IN', 'HDMI IN', 'XLR AUDIO IN 1', 'XLR AUDIO IN 2', 'BNC REF IN', 'BNC TC IN', ETH], ['SDI OUT 1', 'SDI OUT 2', 'HDMI OUT', 'XLR AUDIO OUT 1', 'XLR AUDIO OUT 2', 'BNC TC OUT']);
    E('rec', 'Blackmagic', 'HyperDeck Studio 4K Pro', ['SDI IN (12G)', 'HDMI IN', 'XLR AUDIO IN 1', 'XLR AUDIO IN 2', 'BNC REF IN', 'BNC TC IN', ETH], ['SDI OUT 1 (12G)', 'SDI OUT 2', 'HDMI OUT', 'XLR AUDIO OUT 1', 'XLR AUDIO OUT 2', 'BNC TC OUT']);
    E('rec', 'Blackmagic', 'HyperDeck Extreme 8K HDR', C(R('SDI IN #', 1, 4), ['HDMI IN', 'XLR AUDIO IN 1', 'XLR AUDIO IN 2', 'BNC REF IN', 'BNC TC IN', ETH + ' 10G']), C(R('SDI OUT #', 1, 4), ['HDMI OUT', 'XLR AUDIO OUT 1', 'XLR AUDIO OUT 2', 'BNC TC OUT']));
    E('rec', 'Blackmagic', 'HyperDeck Shuttle HD', ['SDI IN', 'HDMI IN', 'USB-C Disque'], ['SDI OUT', 'HDMI OUT']);
    E('rec', 'Blackmagic', 'Video Assist 7" 12G HDR', ['SDI IN (12G)', 'HDMI IN', 'XLR AUDIO IN 1 (mini)', 'XLR AUDIO IN 2 (mini)'], ['SDI OUT (loop)', 'HDMI OUT', 'Jack Casque', 'USB-C']);
    E('rec', 'Blackmagic', 'Video Assist 5" 12G HDR', ['SDI IN (12G)', 'HDMI IN', 'Jack MIC IN'], ['SDI OUT (loop)', 'HDMI OUT', 'Jack Casque', 'USB-C']);
    E('rec', 'Atomos', 'Ninja V / V+', ['HDMI IN', 'Jack AUDIO IN'], ['HDMI OUT', 'Jack Casque']);
    E('rec', 'Atomos', 'Ninja Ultra', ['HDMI IN', 'Jack AUDIO IN', 'USB-C'], ['HDMI OUT', 'Jack Casque']);
    E('rec', 'Atomos', 'Shogun Ultra', ['SDI IN (12G)', 'HDMI IN', 'XLR AUDIO IN 1 (mini)', 'XLR AUDIO IN 2 (mini)', 'Jack TC IN'], ['SDI OUT', 'HDMI OUT', 'Jack Casque']);
    E('rec', 'Atomos', 'Shogun Connect', ['SDI IN (12G)', 'HDMI IN', 'XLR AUDIO IN 1 (mini)', 'XLR AUDIO IN 2 (mini)', ETH, 'Wifi'], ['SDI OUT', 'HDMI OUT', 'Jack Casque']);
    E('rec', 'Atomos', 'Shogun Studio 2', ['SDI IN 1 (12G)', 'SDI IN 2', 'HDMI IN 1', 'HDMI IN 2', 'XLR AUDIO IN 1', 'XLR AUDIO IN 2', 'BNC REF IN', 'BNC TC IN', ETH], ['SDI OUT 1', 'SDI OUT 2', 'HDMI OUT 1', 'HDMI OUT 2']);
    E('rec', 'AJA', 'Ki Pro Ultra 12G', C(R('SDI IN #', 1, 4), ['HDMI IN', 'XLR AUDIO IN 1', 'XLR AUDIO IN 2', 'Fibre Optique IN', 'BNC REF IN', 'BNC LTC IN', ETH]), C(R('SDI OUT #', 1, 4), ['HDMI OUT', 'Fibre Optique OUT', 'BNC LTC OUT']));
    E('rec', 'AJA', 'Ki Pro GO2', C(R('SDI IN #', 1, 4), R('HDMI IN #', 1, 4), ['XLR AUDIO IN 1', 'XLR AUDIO IN 2', 'BNC REF IN', 'BNC LTC IN', ETH]), ['SDI OUT', 'HDMI OUT', 'USB 1', 'USB 2', 'USB 3', 'USB 4', 'USB 5'], 'Enregistreur multicanal 4 voies');
    E('rec', 'Sound Devices', 'PIX-E7', ['SDI IN', 'HDMI IN', 'XLR AUDIO IN 1 (mini)', 'XLR AUDIO IN 2 (mini)', 'BNC TC IN'], ['SDI OUT', 'HDMI OUT']);
    E('rec', 'Générique', 'Enregistreur USB / disque externe', ['USB-C IN'], []);
    E('rec', 'Blackmagic', 'HyperDeck Studio 4K Pro (lecteur / playout)', ['BNC REF IN', ETH], ['SDI OUT 1 (12G)', 'SDI OUT 2', 'HDMI OUT', 'XLR AUDIO OUT 1', 'XLR AUDIO OUT 2']);

    // ================= ACQUISITION =================
    E('cap', 'Blackmagic', 'DeckLink Mini Recorder 4K', ['SDI IN (6G)', 'HDMI IN'], ['PCIe (ordinateur)']);
    E('cap', 'Blackmagic', 'DeckLink Mini Monitor 4K', ['PCIe (ordinateur)'], ['SDI OUT (6G)', 'HDMI OUT']);
    E('cap', 'Blackmagic', 'DeckLink Duo 2', R('SDI # IN', 1, 4), R('SDI # OUT', 1, 4), 'Ports SDI réversibles (IN ou OUT)');
    E('cap', 'Blackmagic', 'DeckLink Quad 2', R('SDI # IN', 1, 8), R('SDI # OUT', 1, 8), '8 ports SDI réversibles');
    E('cap', 'Blackmagic', 'DeckLink Quad HDMI Recorder', R('HDMI IN #', 1, 4), ['PCIe (ordinateur)']);
    E('cap', 'Blackmagic', 'DeckLink 8K Pro', C(R('SDI # IN', 1, 4), ['BNC REF IN']), R('SDI # OUT', 1, 4), '12G-SDI réversibles');
    E('cap', 'Blackmagic', 'DeckLink 4K Extreme 12G', ['SDI IN (12G)', 'HDMI IN', 'BNC REF IN', 'XLR AUDIO IN (breakout)'], ['SDI OUT (12G)', 'SDI OUT B', 'HDMI OUT', 'XLR AUDIO OUT (breakout)']);
    E('cap', 'Blackmagic', 'UltraStudio Recorder 3G', ['SDI IN', 'HDMI IN'], ['Thunderbolt OUT (ordinateur)']);
    E('cap', 'Blackmagic', 'UltraStudio Monitor 3G', ['Thunderbolt IN (ordinateur)'], ['SDI OUT', 'HDMI OUT']);
    E('cap', 'Blackmagic', 'UltraStudio 4K Mini', ['SDI IN (12G)', 'HDMI IN', 'XLR AUDIO IN 1', 'XLR AUDIO IN 2', 'BNC REF IN'], ['SDI OUT (12G)', 'HDMI OUT', 'Thunderbolt (ordinateur)', ETH]);
    E('cap', 'Magewell', 'USB Capture HDMI Gen 2', ['HDMI IN'], ['USB OUT (ordinateur)']);
    E('cap', 'Magewell', 'USB Capture SDI 4K Plus', ['SDI IN (6G)'], ['SDI LOOP OUT', 'USB OUT (ordinateur)']);
    E('cap', 'Magewell', 'Pro Capture Quad HDMI', R('HDMI IN #', 1, 4), ['PCIe (ordinateur)']);
    E('cap', 'Magewell', 'Pro Capture Quad SDI', R('SDI IN #', 1, 4), ['PCIe (ordinateur)']);
    E('cap', 'Elgato', 'Cam Link 4K', ['HDMI IN'], ['USB OUT (ordinateur)']);
    E('cap', 'Elgato', 'HD60 X', ['HDMI IN'], ['HDMI PASSTHROUGH OUT', 'USB-C OUT (ordinateur)']);
    E('cap', 'Elgato', '4K Pro (PCIe)', ['HDMI IN'], ['HDMI PASSTHROUGH OUT', 'PCIe (ordinateur)']);
    E('cap', 'AJA', 'Kona 5', C(R('SDI # IN', 1, 4), ['HDMI IN', 'BNC REF IN']), C(R('SDI # OUT', 1, 4), ['HDMI OUT']));
    E('cap', 'Générique', 'Clé de capture HDMI → USB', ['HDMI IN'], ['USB OUT (ordinateur)']);

    // ================= MONITEURS & MULTIVIEWERS =================
    E('mon', 'Blackmagic', 'SmartView 4K', ['SDI IN 1 (12G)', 'SDI IN 2', 'Fibre Optique IN', ETH, PWR], ['SDI LOOP OUT 1', 'SDI LOOP OUT 2']);
    E('mon', 'Blackmagic', 'SmartView Duo', ['SDI IN A', 'SDI IN B', ETH, PWR], ['SDI LOOP OUT A', 'SDI LOOP OUT B']);
    E('mon', 'Blackmagic', 'SmartScope Duo 4K', ['SDI IN A', 'SDI IN B', ETH, PWR], ['SDI LOOP OUT A', 'SDI LOOP OUT B'], 'Moniteurs + oscilloscope');
    E('mon', 'Blackmagic', 'MultiView 4 HD', C(R('SDI IN #', 1, 4), ['Alim DC IN']), ['SDI MULTIVIEW OUT', 'HDMI MULTIVIEW OUT']);
    E('mon', 'Blackmagic', 'MultiView 16', C(R('SDI IN #', 1, 16), [ETH, PWR]), ['SDI MULTIVIEW OUT', 'HDMI MULTIVIEW OUT', 'SDI LOOP OUT']);
    E('mon', 'Decimator', 'DMON-QUAD', C(R('SDI IN #', 1, 4), ['Alim DC IN']), C(R('SDI LOOP OUT #', 1, 4), ['SDI MULTIVIEW OUT', 'HDMI MULTIVIEW OUT']));
    E('mon', 'Decimator', 'DMON-16S', C(R('SDI IN #', 1, 16), [ETH, 'Alim DC IN']), ['SDI MULTIVIEW OUT 1', 'SDI MULTIVIEW OUT 2', 'HDMI MULTIVIEW OUT']);
    E('mon', 'Atomos', 'Shinobi 5"', ['HDMI IN'], ['HDMI OUT', 'Jack Casque']);
    E('mon', 'Atomos', 'Shinobi 7" (SDI/HDMI)', ['SDI IN (12G)', 'HDMI IN'], ['SDI OUT', 'HDMI OUT', 'Jack Casque']);
    E('mon', 'SmallHD', 'Indie 7', ['SDI IN', 'HDMI IN'], ['SDI OUT', 'HDMI OUT']);
    E('mon', 'SmallHD', 'Cine 7', ['SDI IN 1', 'SDI IN 2', 'HDMI IN'], ['SDI OUT 1', 'SDI OUT 2', 'HDMI OUT']);
    E('mon', 'SmallHD', '1303 HDR', ['SDI IN 1', 'SDI IN 2', 'HDMI IN'], ['SDI OUT 1', 'SDI OUT 2', 'HDMI OUT']);
    E('mon', 'TVLogic', 'LVM-171S', ['SDI IN 1', 'SDI IN 2', 'HDMI IN', 'BNC REF IN'], ['SDI OUT 1', 'SDI OUT 2']);
    E('mon', 'TVLogic', 'LUM-242H (4K)', C(R('SDI IN #', 1, 4), ['HDMI IN', ETH]), R('SDI OUT #', 1, 4));
    E('mon', 'Sony', 'PVM-X2400', C(R('SDI IN #', 1, 4), ['HDMI IN', ETH]), R('SDI OUT #', 1, 2), 'Moniteur de référence 4K');
    E('mon', 'Sony', 'LMD-A240', ['SDI IN 1', 'SDI IN 2', 'HDMI IN', 'BNC REF IN'], ['SDI OUT 1', 'SDI OUT 2']);
    E('mon', 'Générique', 'Moniteur SDI 17"', ['SDI IN 1', 'SDI IN 2', 'HDMI IN'], ['SDI LOOP OUT 1', 'SDI LOOP OUT 2']);
    E('mon', 'Générique', 'Moniteur de champ 7" HDMI', ['HDMI IN'], ['HDMI OUT']);
    E('mon', 'Générique', 'Écran / TV HDMI', ['HDMI IN 1', 'HDMI IN 2', 'HDMI IN 3', PWR], ['Toslink SPDIF OUT', 'Jack Casque']);
    E('mon', 'Générique', 'Écran ordinateur', ['HDMI IN', 'DisplayPort IN', 'USB-C IN', PWR], []);
    E('mon', 'Générique', 'Retour plateau (TV 4K)', ['HDMI IN 1', 'HDMI IN 2', 'RJ45 Ethernet', PWR], []);
    E('mon', 'Générique', 'Prompteur (téléprompteur)', ['HDMI IN', 'SDI IN', 'Alim DC IN'], ['HDMI LOOP OUT']);

    // ================= PROJECTION & LED =================
    E('disp', 'Générique', 'Vidéoprojecteur', ['HDMI IN 1', 'HDMI IN 2', 'RJ45 HDBaseT IN', 'VGA IN', ETH + ' (contrôle)', PWR], []);
    E('disp', 'Panasonic', 'PT-RZ120 (laser)', ['HDMI IN', 'DVI IN', 'SDI IN', 'RJ45 DIGITAL LINK (HDBaseT)', ETH + ' (contrôle)', PWR], []);
    E('disp', 'Barco', 'UDX-4K32', ['HDMI IN', 'DisplayPort IN 1', 'DisplayPort IN 2', 'SDI IN 1 (12G)', 'SDI IN 2', 'RJ45 HDBaseT IN', ETH, PWR], ['SDI LOOP OUT']);
    E('disp', 'Epson', 'EB-PU2010 (laser)', ['HDMI IN', 'SDI IN', 'RJ45 HDBaseT IN', ETH, PWR], []);
    E('disp', 'NovaStar', 'VX1000 (processeur LED)', ['HDMI IN 1', 'HDMI IN 2', 'DVI IN 1', 'DVI IN 2', 'SDI IN', 'USB (fichiers)', ETH + ' (contrôle)', PWR], C(R('RJ45 LED OUT #', 1, 10), ['HDMI MONITOR OUT']));
    E('disp', 'NovaStar', 'VX600 (processeur LED)', ['HDMI IN 1', 'HDMI IN 2', 'DVI IN', 'SDI IN', ETH, PWR], C(R('RJ45 LED OUT #', 1, 6), ['HDMI MONITOR OUT']));
    E('disp', 'NovaStar', 'MCTRL4K', ['HDMI 2.0 IN', 'DisplayPort IN', 'DVI IN', ETH, PWR], C(R('RJ45 LED OUT #', 1, 16), ['Fibre Optique OUT 1', 'Fibre Optique OUT 2']));
    E('disp', 'Brompton', 'Tessera SX40', ['HDMI 2.0 IN', 'SDI IN (12G)', 'BNC GENLOCK IN', ETH, PWR], C(R('RJ45 LED OUT #', 1, 4), ['Fibre Optique OUT 1', 'Fibre Optique OUT 2']));
    E('disp', 'Brompton', 'Tessera XD 10G (data distribution)', ['Fibre Optique IN', PWR], R('RJ45 LED OUT #', 1, 10));
    E('disp', 'Générique', 'Mur LED (cabinet)', ['RJ45 DATA IN', 'Alim secteur IN'], ['RJ45 DATA OUT (chaînage)', 'Alim secteur OUT']);
    E('disp', 'Barco', 'E2 / S3 (présentation)', C(R('HDMI IN #', 1, 4), R('SDI IN #', 1, 4), [ETH]), C(R('HDMI OUT #', 1, 4), ['SDI OUT 1', 'SDI OUT 2', 'HDMI MULTIVIEW OUT']));
    E('disp', 'Analog Way', 'Aquilon RS1', C(R('HDMI IN #', 1, 8), R('SDI IN #', 1, 4), [ETH]), C(R('HDMI OUT #', 1, 4), ['HDMI MULTIVIEW OUT']));

    // ================= STREAMING & ENCODEURS =================
    E('str', 'Blackmagic', 'Web Presenter HD', ['SDI IN (12G)', 'XLR AUDIO IN 1', 'XLR AUDIO IN 2', 'Alim DC IN'], ['SDI LOOP OUT', 'USB-C Webcam', ETH + ' (streaming)']);
    E('str', 'Blackmagic', 'Web Presenter 4K', ['SDI IN (12G)', 'XLR AUDIO IN 1', 'XLR AUDIO IN 2', 'Alim DC IN'], ['SDI LOOP OUT', 'USB-C Webcam / modem', ETH + ' (streaming)']);
    E('str', 'Blackmagic', 'Streaming Encoder HD', ['HDMI IN', 'SDI IN', 'Alim DC IN'], [ETH + ' (streaming / SRT)', 'USB-C']);
    E('str', 'Blackmagic', 'Streaming Decoder 4K', [ETH + ' (SRT / RTMP IN)', 'Alim DC IN'], ['SDI OUT (12G)', 'HDMI OUT']);
    E('str', 'Teradek', 'Vidiu X', ['HDMI IN', 'Jack AUDIO IN', 'USB modem 4G/5G', 'Wifi'], [ETH + ' (streaming)', 'HDMI OUT (loop)']);
    E('str', 'Teradek', 'Prism Flex', ['SDI IN (12G)', 'HDMI IN', 'Jack AUDIO IN', 'USB modem 4G/5G'], ['SDI OUT', 'HDMI OUT', ETH + ' (streaming / SRT)']);
    E('str', 'LiveU', 'Solo Pro', ['HDMI IN', 'SDI IN', 'USB modem 1', 'USB modem 2', 'Wifi'], [ETH + ' (agrégation)']);
    E('str', 'LiveU', 'LU800', C(R('SDI IN #', 1, 4), ['HDMI IN', 'XLR AUDIO IN', 'Jack IFB / retour']), [ETH + ' (agrégation 4G/5G)', 'SDI RETURN OUT']);
    E('str', 'LiveU', 'LU300S', ['SDI IN', 'HDMI IN', 'Jack AUDIO IN'], [ETH + ' (agrégation 4G/5G)', 'Jack IFB OUT']);
    E('str', 'Aviwest', 'PRO460', ['SDI IN 1', 'SDI IN 2', 'SDI IN 3', 'SDI IN 4', 'HDMI IN', 'XLR AUDIO IN'], [ETH + ' (agrégation 4G/5G)', 'SDI RETURN OUT', 'Jack IFB']);
    E('str', 'Kiloview', 'N40 (convertisseur NDI)', ['SDI IN (12G)', 'HDMI IN', ETH + ' (NDI IN)', 'RJ45 PoE'], ['SDI OUT', 'HDMI OUT', ETH + ' (NDI OUT)']);
    E('str', 'Kiloview', 'E3 (encodeur)', ['SDI IN', 'HDMI IN', 'Jack AUDIO IN'], ['SDI LOOP OUT', 'HDMI LOOP OUT', ETH + ' (NDI|HX / SRT / RTMP)']);
    E('str', 'Magewell', 'Ultra Encode HDMI / SDI', ['HDMI IN', 'SDI IN', 'Jack AUDIO IN'], ['HDMI LOOP OUT', ETH + ' (NDI|HX / SRT / RTMP)', 'USB Disque']);
    E('str', 'Magewell', 'Pro Convert NDI to HDMI', [ETH + ' (NDI IN)', 'RJ45 PoE'], ['HDMI OUT', 'Jack AUDIO OUT']);
    E('str', 'BirdDog', 'Flex 4K IN', ['SDI IN (12G)', 'HDMI IN', 'RJ45 PoE'], [ETH + ' (NDI)']);
    E('str', 'BirdDog', 'Flex 4K OUT', [ETH + ' (NDI)', 'RJ45 PoE'], ['SDI OUT (12G)', 'HDMI OUT']);
    E('str', 'Epiphan', 'Pearl Mini', ['HDMI IN 1', 'HDMI IN 2', 'SDI IN', 'XLR AUDIO IN 1 (combo)', 'XLR AUDIO IN 2 (combo)', 'USB IN (webcam)'], ['HDMI OUT', ETH + ' (streaming)', 'USB Disque', 'Jack Casque']);
    E('str', 'Epiphan', 'Pearl Nexus', ['HDMI IN 1', 'HDMI IN 2', 'SDI IN', 'XLR AUDIO IN 1', 'XLR AUDIO IN 2'], ['HDMI OUT', ETH + ' (streaming)']);
    E('str', 'Haivision', 'Makito X4 (encodeur)', C(R('SDI IN #', 1, 4), ['BNC REF IN']), [ETH + ' (SRT) 1', ETH + ' (SRT) 2']);
    E('str', 'Générique', 'Box 4G/5G (routeur)', ['USB / SIM'], [ETH, 'Wifi']);
    E('str', 'Générique', 'Ordinateur de streaming', ['HDMI IN (capture)', 'USB IN (capture)', 'USB Audio IN'], [ETH + ' (streaming)', 'HDMI OUT']);

    // ================= LIAISONS HF VIDÉO =================
    E('hf', 'Teradek', 'Bolt 6 XT 750 — Émetteur', ['SDI IN (12G)', 'HDMI IN', 'Alim DC IN'], ['SDI LOOP OUT', 'HDMI LOOP OUT', 'HF OUT (sans fil)']);
    E('hf', 'Teradek', 'Bolt 6 XT 750 — Récepteur', ['HF IN (sans fil)', 'Alim DC IN'], ['SDI OUT 1', 'SDI OUT 2', 'HDMI OUT']);
    E('hf', 'Teradek', 'Bolt 4K LT — Émetteur', ['SDI IN (12G)', 'HDMI IN', 'Alim DC IN'], ['HF OUT (sans fil)']);
    E('hf', 'Teradek', 'Bolt 4K LT — Récepteur', ['HF IN (sans fil)', 'Alim DC IN'], ['SDI OUT', 'HDMI OUT']);
    E('hf', 'Hollyland', 'Mars 4K — Émetteur', ['SDI IN', 'HDMI IN', 'Alim DC IN'], ['SDI LOOP OUT', 'HDMI LOOP OUT', 'HF OUT (sans fil)']);
    E('hf', 'Hollyland', 'Mars 4K — Récepteur', ['HF IN (sans fil)', 'Alim DC IN'], ['SDI OUT', 'HDMI OUT', 'USB-C (streaming)']);
    E('hf', 'Hollyland', 'Pyro S — Émetteur', ['HDMI IN', 'SDI IN', 'Alim DC IN'], ['HF OUT (sans fil)']);
    E('hf', 'Hollyland', 'Pyro S — Récepteur', ['HF IN (sans fil)', 'Alim DC IN'], ['HDMI OUT', 'SDI OUT', 'USB-C Webcam']);
    E('hf', 'Vaxis', 'Storm 3000 — Émetteur', ['SDI IN', 'HDMI IN', 'Alim DC IN'], ['SDI LOOP OUT', 'HDMI LOOP OUT', 'HF OUT (sans fil)']);
    E('hf', 'Vaxis', 'Storm 3000 — Récepteur', ['HF IN (sans fil)', 'Alim DC IN'], ['SDI OUT 1', 'SDI OUT 2', 'HDMI OUT']);
    E('hf', 'Accsoon', 'CineView HE — Émetteur', ['HDMI IN', 'Alim DC IN'], ['HDMI LOOP OUT', 'HF OUT (sans fil)']);
    E('hf', 'Accsoon', 'CineView HE — Récepteur', ['HF IN (sans fil)', 'Alim DC IN'], ['HDMI OUT']);
    E('hf', 'DJI', 'SDR Transmission — Émetteur', ['HDMI IN', 'SDI IN', 'Alim DC IN'], ['HF OUT (sans fil)']);
    E('hf', 'DJI', 'SDR Transmission — Récepteur', ['HF IN (sans fil)', 'Alim DC IN'], ['HDMI OUT', 'SDI OUT', 'USB-C']);
    E('hf', 'Vislink', 'HCAM (HF broadcast)', ['SDI IN', 'XLR AUDIO IN 1', 'XLR AUDIO IN 2', 'Alim DC IN'], ['HF OUT (COFDM)']);
    E('hf', 'Vislink', 'Récepteur COFDM (Quantum)', ['HF IN (COFDM)', 'BNC REF IN', ETH], ['SDI OUT 1', 'SDI OUT 2', 'XLR AUDIO OUT 1', 'XLR AUDIO OUT 2']);
    E('hf', 'Générique', 'Émetteur HF vidéo', ['SDI IN', 'HDMI IN', 'Alim DC IN'], ['HF OUT (sans fil)']);
    E('hf', 'Générique', 'Récepteur HF vidéo', ['HF IN (sans fil)', 'Alim DC IN'], ['SDI OUT', 'HDMI OUT']);

    // ================= DÉPORTS & EXTENDEURS =================
    E('ext', 'Générique', 'Extendeur HDBaseT — Émetteur', ['HDMI IN', 'Alim DC IN'], ['HDMI LOOP OUT', 'RJ45 HDBaseT OUT']);
    E('ext', 'Générique', 'Extendeur HDBaseT — Récepteur', ['RJ45 HDBaseT IN'], ['HDMI OUT']);
    E('ext', 'Générique', 'Extendeur HDMI sur IP · Émetteur', ['HDMI IN', 'Alim DC IN'], ['HDMI LOOP OUT', 'RJ45 Réseau OUT']);
    E('ext', 'Générique', 'Extendeur HDMI sur IP · Récepteur', ['RJ45 Réseau IN', 'Alim DC IN'], ['HDMI OUT']);
    E('ext', 'Générique', 'Déport SDI fibre — Émetteur', ['SDI IN', 'Alim DC IN'], ['SDI LOOP OUT', 'Fibre Optique OUT']);
    E('ext', 'Générique', 'Déport SDI fibre — Récepteur', ['Fibre Optique IN', 'Alim DC IN'], ['SDI OUT 1', 'SDI OUT 2']);
    E('ext', 'Générique', 'Déport HDMI fibre (câble AOC)', ['HDMI IN'], ['HDMI OUT']);
    E('ext', 'Générique', 'Multiplexeur fibre 4 voies SDI (CWDM)', C(R('SDI IN #', 1, 4), ['Alim DC IN']), ['Fibre Optique OUT']);
    E('ext', 'Générique', 'Démultiplexeur fibre 4 voies SDI (CWDM)', ['Fibre Optique IN', 'Alim DC IN'], R('SDI OUT #', 1, 4));
    E('ext', 'Kramer', 'TP-580T / TP-580R (HDBaseT)', ['HDMI IN', 'RJ45 HDBaseT IN'], ['RJ45 HDBaseT OUT', 'HDMI OUT']);
    E('ext', 'Générique', 'Touret / boîtier de scène multipaires', C(R('XLR IN #', 1, 16), ['RJ45 Ethernet IN']), C(R('XLR OUT #', 1, 16), ['RJ45 Ethernet OUT']), 'Multipaire analogique');
    E('ext', 'Générique', 'Patch BNC (panneau)', R('BNC IN #', 1, 16), R('BNC OUT #', 1, 16));
    E('ext', 'Générique', 'Patch RJ45 (panneau)', R('RJ45 IN #', 1, 24), R('RJ45 OUT #', 1, 24));

    // ================= CONSOLES AUDIO =================
    E('aud', 'Yamaha', 'TF1', C(R('XLR IN #', 1, 16), ['RCA ST IN 1 L/R', 'RCA ST IN 2 L/R', 'RJ45 Dante / TF-RACK', 'USB (enregistrement)']), C(R('XLR OUT #', 1, 8), ['XLR STEREO OUT L', 'XLR STEREO OUT R', 'Jack Casque']));
    E('aud', 'Yamaha', 'TF5', C(R('XLR IN #', 1, 32), ['RCA ST IN 1 L/R', 'RCA ST IN 2 L/R', 'RJ45 Dante / TF-RACK', 'USB (enregistrement)']), C(R('XLR OUT #', 1, 16), ['XLR STEREO OUT L', 'XLR STEREO OUT R', 'Jack Casque']));
    E('aud', 'Yamaha', 'QL1', C(R('XLR IN #', 1, 32), ['RJ45 Dante PRIMARY', 'RJ45 Dante SECONDARY', 'AES IN', ETH]), C(R('XLR OUT #', 1, 16), ['AES OUT', 'Jack Casque']));
    E('aud', 'Yamaha', 'QL5', C(R('XLR IN #', 1, 32), ['RJ45 Dante PRIMARY', 'RJ45 Dante SECONDARY', 'AES IN', ETH]), C(R('XLR OUT #', 1, 16), ['AES OUT', 'Jack Casque']));
    E('aud', 'Yamaha', 'CL5', C(R('XLR IN #', 1, 8), ['RJ45 Dante PRIMARY', 'RJ45 Dante SECONDARY', 'AES IN', ETH]), C(R('XLR OUT #', 1, 8), ['AES OUT', 'Jack Casque']), 'Entrées via stageboxes Rio (Dante)');
    E('aud', 'Yamaha', 'DM3', C(R('XLR IN #', 1, 16), ['RJ45 Dante (DM3)', 'USB-C (DAW)', ETH]), C(R('XLR OUT #', 1, 8), ['Jack Casque']));
    E('aud', 'Yamaha', 'DM7', C(R('XLR IN #', 1, 32), ['RJ45 Dante PRIMARY', 'RJ45 Dante SECONDARY', 'USB (DAW)', ETH]), C(R('XLR OUT #', 1, 16), ['Jack Casque']));
    E('aud', 'Yamaha', 'MG10XU (analogique)', C(['XLR IN 1', 'XLR IN 2', 'XLR IN 3', 'XLR IN 4'], ['Jack ST IN 5/6', 'Jack ST IN 7/8', 'Jack ST IN 9/10']), ['Jack STEREO OUT L', 'Jack STEREO OUT R', 'Jack AUX OUT', 'USB (ordinateur)', 'Jack Casque']);
    E('aud', 'Allen & Heath', 'SQ-5', C(R('XLR IN #', 1, 16), ['Jack ST IN L', 'Jack ST IN R', 'RJ45 SLink (stagebox)', ETH]), C(R('XLR OUT #', 1, 12), ['RJ45 I/O Port (Dante)', 'USB-B (DAW)', 'Jack Casque']));
    E('aud', 'Allen & Heath', 'SQ-6', C(R('XLR IN #', 1, 24), ['Jack ST IN L', 'Jack ST IN R', 'RJ45 SLink (stagebox)', ETH]), C(R('XLR OUT #', 1, 14), ['RJ45 I/O Port (Dante)', 'USB-B (DAW)', 'Jack Casque']));
    E('aud', 'Allen & Heath', 'SQ-7', C(R('XLR IN #', 1, 32), ['Jack ST IN L', 'Jack ST IN R', 'RJ45 SLink (stagebox)', ETH]), C(R('XLR OUT #', 1, 16), ['RJ45 I/O Port (Dante)', 'USB-B (DAW)', 'Jack Casque']));
    E('aud', 'Allen & Heath', 'Qu-16', C(R('XLR IN #', 1, 16), ['Jack ST IN 1 L/R', 'Jack ST IN 2 L/R', 'RJ45 dSNAKE', ETH]), C(R('XLR OUT #', 1, 12), ['XLR MAIN OUT L', 'XLR MAIN OUT R', 'USB (enregistrement)', 'Jack Casque']));
    E('aud', 'Allen & Heath', 'CQ-18T', C(R('XLR IN #', 1, 16), ['Jack ST IN L', 'Jack ST IN R', 'USB-C (DAW)', 'Wifi']), C(R('XLR OUT #', 1, 6), ['XLR MAIN OUT L', 'XLR MAIN OUT R', 'Jack Casque']));
    E('aud', 'Allen & Heath', 'dLive C1500 + CDM32', C(R('XLR IN #', 1, 32), ['RJ45 gigaACE', 'RJ45 DX Link', ETH]), C(R('XLR OUT #', 1, 16), ['RJ45 Dante (option)']));
    E('aud', 'Behringer', 'X32', C(R('XLR IN #', 1, 32), [...R('Jack AUX IN #', 1, 6), 'RJ45 AES50 A', 'RJ45 AES50 B', 'USB (Card X-USB)', ETH]), C(R('XLR OUT #', 1, 16), [...R('Jack AUX OUT #', 1, 6), 'AES OUT', 'RJ45 Ultranet', 'Jack Casque']));
    E('aud', 'Behringer', 'X32 Compact', C(R('XLR IN #', 1, 16), [...R('Jack AUX IN #', 1, 6), 'RJ45 AES50 A', 'RJ45 AES50 B', 'USB (Card X-USB)', ETH]), C(R('XLR OUT #', 1, 8), [...R('Jack AUX OUT #', 1, 6), 'AES OUT', 'RJ45 Ultranet', 'Jack Casque']));
    E('aud', 'Behringer', 'X32 Rack', C(R('XLR IN #', 1, 16), [...R('Jack AUX IN #', 1, 6), 'RJ45 AES50 A', 'RJ45 AES50 B', 'USB (Card X-USB)', ETH]), C(R('XLR OUT #', 1, 8), [...R('Jack AUX OUT #', 1, 6), 'RJ45 Ultranet', 'Jack Casque']));
    E('aud', 'Behringer', 'XR18 (X Air)', C(R('XLR IN #', 1, 16), ['Jack AUX IN L/R', 'USB (ordinateur)', ETH, 'Wifi']), C(R('XLR OUT #', 1, 6), ['XLR MAIN OUT L', 'XLR MAIN OUT R', 'Jack Casque']));
    E('aud', 'Behringer', 'Wing', C(R('XLR IN #', 1, 8), ['RJ45 AES50 A', 'RJ45 AES50 B', 'RJ45 AES50 C', 'RJ45 StageConnect', 'USB (DAW)', ETH]), C(R('XLR OUT #', 1, 8), ['AES OUT', 'Jack Casque']));
    E('aud', 'Midas', 'M32', C(R('XLR IN #', 1, 32), [...R('Jack AUX IN #', 1, 6), 'RJ45 AES50 A', 'RJ45 AES50 B', 'USB (Card)', ETH]), C(R('XLR OUT #', 1, 16), [...R('Jack AUX OUT #', 1, 6), 'AES OUT', 'RJ45 Ultranet', 'Jack Casque']));
    E('aud', 'Midas', 'M32R Live', C(R('XLR IN #', 1, 16), [...R('Jack AUX IN #', 1, 6), 'RJ45 AES50 A', 'RJ45 AES50 B', 'USB (Card)', ETH]), C(R('XLR OUT #', 1, 8), [...R('Jack AUX OUT #', 1, 6), 'RJ45 Ultranet', 'Jack Casque']));
    E('aud', 'Soundcraft', 'Ui24R', C(R('XLR IN #', 1, 20), ['RCA LINE IN L/R', 'USB (enregistrement)', ETH, 'Wifi']), C(R('XLR OUT #', 1, 8), ['XLR MAIN OUT L', 'XLR MAIN OUT R', 'Jack Casque']));
    E('aud', 'Soundcraft', 'Signature 12 MTK', C(R('XLR IN #', 1, 8), ['Jack ST IN 9/10', 'Jack ST IN 11/12']), ['XLR MAIN OUT L', 'XLR MAIN OUT R', 'Jack AUX OUT 1', 'Jack AUX OUT 2', 'USB (multipiste)', 'Jack Casque']);
    E('aud', 'DiGiCo', 'S21', C(R('XLR IN #', 1, 24), ['RJ45 Dante (option)', ETH]), C(R('XLR OUT #', 1, 12), ['AES OUT 1', 'AES OUT 2']));
    E('aud', 'Zoom', 'LiveTrak L-12', C(R('XLR/Jack IN #', 1, 8), ['Jack ST IN 9/10', 'Jack ST IN 11/12']), ['Jack MASTER OUT L', 'Jack MASTER OUT R', ...R('Jack Casque #', 1, 5), 'USB (ordinateur)']);
    E('aud', 'Mackie', 'ProFX12v3', C(R('XLR IN #', 1, 8), ['Jack ST IN 9/10', 'Jack ST IN 11/12']), ['XLR MAIN OUT L', 'XLR MAIN OUT R', 'Jack AUX OUT 1', 'Jack AUX OUT 2', 'USB (ordinateur)', 'Jack Casque']);
    E('aud', 'Rode', 'RØDECaster Pro II', ['XLR/Jack IN 1 (combo)', 'XLR/Jack IN 2 (combo)', 'XLR/Jack IN 3 (combo)', 'XLR/Jack IN 4 (combo)', 'USB-C 1 (ordinateur)', 'USB-C 2 (téléphone)', 'Bluetooth'], ['Jack OUT L', 'Jack OUT R', 'Jack Casque 1', 'Jack Casque 2', 'Jack Casque 3', 'Jack Casque 4', 'USB-C (ordinateur)']);
    E('aud', 'Rode', 'RØDECaster Duo', ['XLR/Jack IN 1 (combo)', 'XLR/Jack IN 2 (combo)', 'USB-C 1 (ordinateur)', 'USB-C 2', 'Bluetooth'], ['Jack OUT L', 'Jack OUT R', 'Jack Casque 1', 'Jack Casque 2']);

    // ================= INTERFACES & STAGEBOXES AUDIO =================
    E('aio', 'Focusrite', 'Scarlett Solo', ['XLR MIC IN 1', 'Jack INST IN 2'], ['Jack OUT L', 'Jack OUT R', 'Jack Casque', 'USB-C (ordinateur)']);
    E('aio', 'Focusrite', 'Scarlett 2i2', ['XLR/Jack IN 1 (combo)', 'XLR/Jack IN 2 (combo)'], ['Jack OUT 1 (L)', 'Jack OUT 2 (R)', 'Jack Casque', 'USB-C (ordinateur)']);
    E('aio', 'Focusrite', 'Scarlett 4i4', ['XLR/Jack IN 1 (combo)', 'XLR/Jack IN 2 (combo)', 'Jack LINE IN 3', 'Jack LINE IN 4', 'MIDI IN'], ['Jack OUT 1', 'Jack OUT 2', 'Jack OUT 3', 'Jack OUT 4', 'Jack Casque', 'MIDI OUT', 'USB-C (ordinateur)']);
    E('aio', 'Focusrite', 'Scarlett 18i20', C(R('XLR/Jack IN #', 1, 8), ['Toslink ADAT IN', 'RCA SPDIF IN', 'MIDI IN']), C(R('Jack OUT #', 1, 10), ['Jack Casque 1', 'Jack Casque 2', 'Toslink ADAT OUT', 'RCA SPDIF OUT', 'MIDI OUT', 'USB-C (ordinateur)']));
    E('aio', 'Focusrite', 'RedNet MP8R (Dante)', R('XLR IN #', 1, 8), ['RJ45 Dante PRIMARY', 'RJ45 Dante SECONDARY']);
    E('aio', 'RME', 'Babyface Pro FS', ['XLR MIC IN 1', 'XLR MIC IN 2', 'Jack INST IN 3', 'Jack INST IN 4', 'Toslink ADAT/SPDIF IN'], ['XLR OUT 1', 'XLR OUT 2', 'Jack Casque 1', 'Jack Casque 2', 'Toslink ADAT/SPDIF OUT', 'USB (ordinateur)']);
    E('aio', 'RME', 'Fireface UFX III', C(R('XLR/Jack IN #', 1, 4), R('Jack LINE IN #', 5, 12), ['AES IN', 'Toslink ADAT IN 1', 'Toslink ADAT IN 2', 'Optique MADI IN', 'MIDI IN', 'BNC WORDCLOCK IN']), C(R('Jack OUT #', 1, 8), ['XLR MAIN OUT L', 'XLR MAIN OUT R', 'Jack Casque 1', 'Jack Casque 2', 'AES OUT', 'Toslink ADAT OUT 1', 'Toslink ADAT OUT 2', 'Optique MADI OUT', 'MIDI OUT', 'BNC WORDCLOCK OUT', 'USB (ordinateur)']));
    E('aio', 'MOTU', 'M4', ['XLR/Jack IN 1 (combo)', 'XLR/Jack IN 2 (combo)', 'Jack LINE IN 3/4', 'MIDI IN'], [...R('Jack OUT #', 1, 4), 'RCA OUT 3/4', 'Jack Casque', 'MIDI OUT', 'USB-C (ordinateur)']);
    E('aio', 'Universal Audio', 'Apollo Twin X', ['XLR/Jack IN 1 (combo)', 'XLR/Jack IN 2 (combo)', 'Jack HI-Z IN', 'Toslink ADAT IN'], ['Jack MONITOR OUT L/R', 'Jack LINE OUT 3/4', 'Jack Casque', 'Thunderbolt (ordinateur)']);
    E('aio', 'Behringer', 'UMC204HD', ['XLR/Jack IN 1 (combo)', 'XLR/Jack IN 2 (combo)', 'MIDI IN'], ['Jack OUT 1/2', 'Jack OUT 3/4', 'Jack Casque', 'MIDI OUT', 'USB (ordinateur)']);
    E('aio', 'Behringer', 'S16 (stagebox AES50)', R('XLR IN #', 1, 16), C(R('XLR OUT #', 1, 8), ['RJ45 AES50 A', 'RJ45 AES50 B']));
    E('aio', 'Behringer', 'SD8 (stagebox AES50)', R('XLR IN #', 1, 8), C(R('XLR OUT #', 1, 8), ['RJ45 AES50 A', 'RJ45 AES50 B']));
    E('aio', 'Midas', 'DL16 (stagebox AES50)', R('XLR IN #', 1, 16), C(R('XLR OUT #', 1, 8), ['RJ45 AES50 A', 'RJ45 AES50 B', 'RJ45 Ultranet']));
    E('aio', 'Midas', 'DL32 (stagebox AES50)', R('XLR IN #', 1, 32), C(R('XLR OUT #', 1, 16), ['RJ45 AES50 A', 'RJ45 AES50 B', 'RJ45 Ultranet', 'Optique ADAT OUT']));
    E('aio', 'Yamaha', 'Rio1608-D2 (Dante)', R('XLR IN #', 1, 16), C(R('XLR OUT #', 1, 8), ['RJ45 Dante PRIMARY', 'RJ45 Dante SECONDARY']));
    E('aio', 'Yamaha', 'Rio3224-D2 (Dante)', R('XLR IN #', 1, 32), C(R('XLR OUT #', 1, 16), ['AES OUT', 'RJ45 Dante PRIMARY', 'RJ45 Dante SECONDARY']));
    E('aio', 'Yamaha', 'Tio1608-D (Dante)', R('XLR IN #', 1, 16), C(R('XLR OUT #', 1, 8), ['RJ45 Dante PRIMARY', 'RJ45 Dante SECONDARY']));
    E('aio', 'Allen & Heath', 'AR2412 (stagebox)', R('XLR IN #', 1, 24), C(R('XLR OUT #', 1, 12), ['RJ45 dSNAKE']));
    E('aio', 'Allen & Heath', 'DX168 (stagebox)', R('XLR IN #', 1, 16), C(R('XLR OUT #', 1, 8), ['RJ45 DX Link']));
    E('aio', 'Audinate', 'Dante AVIO XLR IN (2 ch)', ['XLR IN 1', 'XLR IN 2'], ['RJ45 Dante (PoE)']);
    E('aio', 'Audinate', 'Dante AVIO XLR OUT (2 ch)', ['RJ45 Dante (PoE)'], ['XLR OUT 1', 'XLR OUT 2']);
    E('aio', 'Audinate', 'Dante AVIO USB', ['USB (ordinateur)'], ['RJ45 Dante']);
    E('aio', 'Radial', 'J48 (DI active)', ['Jack INST IN'], ['XLR OUT', 'Jack THRU OUT']);
    E('aio', 'Radial', 'ProAV2 (DI stéréo)', ['Jack IN L', 'Jack IN R', 'RCA IN L/R', 'Mini-jack IN'], ['XLR OUT L', 'XLR OUT R']);
    E('aio', 'Générique', 'DI box (boîte de direct)', ['Jack IN'], ['XLR OUT', 'Jack THRU OUT']);
    E('aio', 'Générique', 'Enceinte active', ['XLR/Jack IN 1 (combo)', 'Jack IN 2', PWR], ['XLR THRU OUT']);
    E('aio', 'Générique', 'Ampli casques 4 voies', ['Jack IN L', 'Jack IN R', 'Alim DC IN'], R('Jack Casque #', 1, 4));
    E('aio', 'Générique', 'Enregistreur audio (Zoom F6 / Sound Devices MixPre)', C(R('XLR IN #', 1, 6), ['BNC TC IN']), ['Jack OUT L/R', 'Jack Casque', 'USB-C (ordinateur)', 'BNC TC OUT']);
    E('aio', 'Sound Devices', '888', C(R('XLR IN #', 1, 8), ['BNC TC IN', 'RJ45 Dante']), C(R('XLR OUT #', 1, 4), ['BNC TC OUT', 'Jack Casque', 'USB-C']));

    // ================= MICROS & RÉCEPTEURS HF =================
    E('mic', 'Shure', 'SM58', [], ['XLR OUT']);
    E('mic', 'Shure', 'SM7B', [], ['XLR OUT']);
    E('mic', 'Shure', 'Beta 91A / 52A (batterie)', [], ['XLR OUT']);
    E('mic', 'Sennheiser', 'MKH 416 (canon)', ['XLR Phantom 48V'], ['XLR OUT']);
    E('mic', 'Sennheiser', 'MKE 600 (canon)', ['XLR Phantom 48V'], ['XLR OUT']);
    E('mic', 'Rode', 'NTG3 / NTG5 (canon)', ['XLR Phantom 48V'], ['XLR OUT']);
    E('mic', 'Neumann', 'U87 Ai', ['XLR Phantom 48V'], ['XLR OUT']);
    E('mic', 'DPA', '4060 / 4061 (cravate)', [], ['XLR OUT (adaptateur MicroDot)']);
    E('mic', 'Shure', 'ULXD4 (récepteur HF)', ['BNC ANTENNE A', 'BNC ANTENNE B', PWR], ['XLR AUDIO OUT', 'Jack AUDIO OUT', ETH]);
    E('mic', 'Shure', 'ULXD4Q (récepteur HF 4 voies)', ['BNC ANTENNE A', 'BNC ANTENNE B', PWR], C(R('XLR AUDIO OUT #', 1, 4), ['RJ45 Dante PRIMARY', 'RJ45 Dante SECONDARY', ETH]));
    E('mic', 'Shure', 'QLXD4 (récepteur HF)', ['BNC ANTENNE A', 'BNC ANTENNE B', PWR], ['XLR AUDIO OUT', 'Jack AUDIO OUT', ETH]);
    E('mic', 'Shure', 'SLXD4 (récepteur HF)', ['BNC ANTENNE A', 'BNC ANTENNE B', PWR], ['XLR AUDIO OUT', 'Jack AUDIO OUT']);
    E('mic', 'Shure', 'Axient AD4Q (récepteur HF 4 voies)', ['BNC ANTENNE A', 'BNC ANTENNE B', PWR], C(R('XLR AUDIO OUT #', 1, 4), ['AES OUT', 'RJ45 Dante PRIMARY', 'RJ45 Dante SECONDARY', ETH]));
    E('mic', 'Shure', 'ULXD1 / QLXD1 (émetteur ceinture)', ['Mini XLR MIC IN (TA4F)'], ['HF OUT (UHF)']);
    E('mic', 'Shure', 'ULXD2 / SM58 (émetteur main)', [], ['HF OUT (UHF)']);
    E('mic', 'Sennheiser', 'EW-DX EM 2 (récepteur HF)', ['BNC ANTENNE A', 'BNC ANTENNE B', PWR], ['XLR AUDIO OUT 1', 'XLR AUDIO OUT 2', 'Jack AUDIO OUT 1', 'Jack AUDIO OUT 2', 'RJ45 Dante (option)', ETH]);
    E('mic', 'Sennheiser', 'EW-D EM (récepteur HF)', ['BNC ANTENNE', PWR], ['XLR AUDIO OUT', 'Jack AUDIO OUT']);
    E('mic', 'Sennheiser', 'EW 100 G4 (récepteur HF)', ['BNC ANTENNE A', 'BNC ANTENNE B', PWR], ['XLR AUDIO OUT', 'Jack AUDIO OUT']);
    E('mic', 'Sennheiser', 'EK 6042 (récepteur caméra 2 voies)', ['BNC ANTENNE'], ['XLR AUDIO OUT 1', 'XLR AUDIO OUT 2']);
    E('mic', 'Sennheiser', 'SK 100 / EW-D SK (émetteur ceinture)', ['Jack MIC IN (3,5 mm)'], ['HF OUT (UHF)']);
    E('mic', 'Wisycom', 'MCR42S (récepteur caméra)', ['BNC ANTENNE'], ['XLR AUDIO OUT 1', 'XLR AUDIO OUT 2']);
    E('mic', 'Lectrosonics', 'SRc (récepteur caméra 2 voies)', ['BNC ANTENNE A', 'BNC ANTENNE B'], ['XLR AUDIO OUT 1 (TA3)', 'XLR AUDIO OUT 2 (TA3)']);
    E('mic', 'Rode', 'Wireless PRO / GO II (récepteur)', ['HF IN (2,4 GHz)', 'USB-C Alim'], ['Jack AUDIO OUT (3,5 mm)', 'USB-C (ordinateur)']);
    E('mic', 'DJI', 'Mic 2 (récepteur)', ['HF IN (2,4 GHz)'], ['Jack AUDIO OUT (3,5 mm)', 'USB-C (ordinateur)']);
    E('mic', 'Shure', 'UA844+SWB (distributeur d\'antennes)', ['BNC ANTENNE A IN', 'BNC ANTENNE B IN', PWR], C(R('BNC ANTENNE A OUT #', 1, 4), R('BNC ANTENNE B OUT #', 1, 4)));
    E('mic', 'Shure', 'PSM 300 (émetteur in-ear)', ['XLR/Jack IN L', 'XLR/Jack IN R', PWR], ['HF OUT (UHF)', 'Jack LOOP OUT']);
    E('mic', 'Sennheiser', 'EW IEM G4 SR (émetteur in-ear)', ['XLR/Jack IN L', 'XLR/Jack IN R', PWR], ['HF OUT (UHF)', 'Jack LOOP OUT']);

    // ================= INTERCOM =================
    E('icm', 'Clear-Com', 'FreeSpeak II Base II', C(['XLR Partyline 1', 'XLR Partyline 2', 'XLR 4 fils 1', 'XLR 4 fils 2', 'RJ45 Antenne / Splitter 1', 'RJ45 Antenne / Splitter 2', ETH]), ['XLR Casque (poste local)', 'XLR PGM IN/OUT', 'BNC GPIO']);
    E('icm', 'Clear-Com', 'FreeSpeak II Transceiver (antenne)', ['RJ45 Base / Splitter'], ['HF OUT (1,9 GHz)']);
    E('icm', 'Clear-Com', 'HelixNet HMS-4X (station)', [ETH, 'XLR 4 fils IN', 'XLR Partyline IN', PWR], ['XLR Powerline OUT 1', 'XLR Powerline OUT 2', 'XLR Powerline OUT 3', 'XLR Powerline OUT 4', 'XLR Casque']);
    E('icm', 'Clear-Com', 'HelixNet HBP-2X (boîtier ceinture)', ['XLR Powerline IN'], ['XLR Powerline OUT (chaînage)', 'XLR Casque']);
    E('icm', 'Clear-Com', 'Encore MS-702 (station partyline)', ['XLR PGM IN', PWR], ['XLR Partyline OUT 1', 'XLR Partyline OUT 2', 'XLR Casque']);
    E('icm', 'Clear-Com', 'RS-702 (boîtier ceinture)', ['XLR Partyline IN'], ['XLR Partyline OUT (chaînage)', 'XLR Casque']);
    E('icm', 'Riedel', 'Bolero Antenne', ['RJ45 AES67 / PoE'], ['HF OUT (1,9 GHz)']);
    E('icm', 'Riedel', 'Artist 1024 (matrice)', C(R('RJ45 Port #', 1, 8), ['Fibre Optique IN', ETH]), ['Fibre Optique OUT']);
    E('icm', 'Green-GO', 'MCX (station)', ['RJ45 Green-GO / PoE', 'XLR AUDIO IN'], ['XLR Casque', 'XLR AUDIO OUT']);
    E('icm', 'Green-GO', 'Interface 4 fils (WAA)', ['RJ45 Green-GO / PoE', 'XLR 4 fils IN'], ['XLR 4 fils OUT']);
    E('icm', 'Hollyland', 'Solidcom C1 Pro (base)', ['RJ45 Cascade IN', 'Jack 4 fils IN', 'USB-C Alim'], ['HF OUT (1,9 GHz)', 'RJ45 Cascade OUT', 'Jack 4 fils OUT']);
    E('icm', 'Hollyland', 'Solidcom M1 (hub)', ['RJ45 Antenne 1', 'RJ45 Antenne 2', 'Jack 4 fils IN', 'Alim DC IN'], ['Jack 4 fils OUT', 'HF OUT (1,9 GHz)']);
    E('icm', 'Eartec', 'UltraLITE / EVADE (base)', [], ['HF OUT (sans fil)']);
    E('icm', 'Blackmagic', 'ATEM Talkback (casque via SDI / Ethernet)', [ETH + ' (talkback ATEM)'], ['XLR Casque 5 broches']);
    E('icm', 'Générique', 'Casque intercom (4 broches)', ['XLR 4 broches IN'], []);

    // ================= RÉSEAU & IP =================
    E('net', 'Netgear', 'M4250-10G2F (AV Line)', C(R('RJ45 PoE+ #', 1, 8), ['SFP 1', 'SFP 2']), [], 'Switch AV (NDI / Dante)');
    E('net', 'Netgear', 'M4250-26G4F (AV Line)', C(R('RJ45 PoE+ #', 1, 24), ['SFP 1', 'SFP 2', 'SFP 3', 'SFP 4']), [], 'Switch AV (NDI / Dante)');
    E('net', 'Netgear', 'GS308 (switch 8 ports)', R('RJ45 #', 1, 8), []);
    E('net', 'Cisco', 'Catalyst 1000-24P', C(R('RJ45 PoE+ #', 1, 24), ['SFP 1', 'SFP 2', 'SFP 3', 'SFP 4']), []);
    E('net', 'Ubiquiti', 'UniFi USW-Pro-24-PoE', C(R('RJ45 PoE+ #', 1, 24), ['SFP+ 1', 'SFP+ 2']), []);
    E('net', 'Luminex', 'GigaCore 16Xt', C(R('RJ45 #', 1, 12), ['RJ45 etherCON 1', 'RJ45 etherCON 2', 'SFP 1', 'SFP 2']), [], 'Switch tournée (Dante / DMX / vidéo)');
    E('net', 'Générique', 'Switch 8 ports', R('RJ45 #', 1, 8), []);
    E('net', 'Générique', 'Switch PoE 16 ports', C(R('RJ45 PoE #', 1, 16), ['SFP 1', 'SFP 2']), []);
    E('net', 'Générique', 'Switch 24 ports', C(R('RJ45 #', 1, 24), ['SFP 1', 'SFP 2']), []);
    E('net', 'Générique', 'Routeur', ['RJ45 WAN (internet)'], C(R('RJ45 LAN #', 1, 4), ['Wifi']));
    E('net', 'Générique', 'Routeur 4G/5G', ['USB / SIM'], ['RJ45 LAN 1', 'RJ45 LAN 2', 'Wifi']);
    E('net', 'Peplink', 'BR1 / Balance (agrégation)', ['RJ45 WAN 1', 'RJ45 WAN 2', 'SIM 4G/5G 1', 'SIM 4G/5G 2'], ['RJ45 LAN 1', 'RJ45 LAN 2', 'Wifi']);
    E('net', 'Starlink', 'Kit Starlink', ['Antenne Starlink (câble)'], ['RJ45 Ethernet (adaptateur)', 'Wifi']);
    E('net', 'Générique', 'Point d\'accès Wifi', ['RJ45 PoE IN'], ['Wifi']);
    E('net', 'Générique', 'Convertisseur fibre / RJ45 (media converter)', ['RJ45 IN', 'Alim DC IN'], ['Fibre Optique OUT (SFP)']);
    E('net', 'Générique', 'Injecteur PoE', ['RJ45 DATA IN', PWR], ['RJ45 PoE OUT']);
    E('net', 'Générique', 'NAS (stockage réseau)', [ETH + ' 1', ETH + ' 2 (10G)', PWR], ['USB']);

    // ================= ORDINATEURS, GRAPHISMES & PLAYOUT =================
    E('pc', 'Générique', 'PC graphisme / habillage', ['USB (clavier / souris)', ETH], ['HDMI OUT 1', 'HDMI OUT 2', 'DisplayPort OUT', 'SDI OUT FILL (DeckLink)', 'SDI OUT KEY (DeckLink)']);
    E('pc', 'Générique', 'PC régie (vMix / OBS / playout)', ['SDI IN 1 (DeckLink)', 'SDI IN 2 (DeckLink)', 'HDMI IN (capture)', ETH, 'USB'], ['SDI OUT 1 (DeckLink)', 'SDI OUT 2 (DeckLink)', 'HDMI OUT', 'DisplayPort OUT']);
    E('pc', 'Apple', 'MacBook Pro', ['USB-C / Thunderbolt 1', 'USB-C / Thunderbolt 2', 'Jack AUDIO'], ['HDMI OUT', 'USB-C / Thunderbolt 3', 'Jack Casque']);
    E('pc', 'Apple', 'Mac Studio', ['Thunderbolt 1', 'Thunderbolt 2', 'USB', ETH + ' 10G'], ['HDMI OUT', 'Thunderbolt 3', 'Thunderbolt 4', 'Jack Casque']);
    E('pc', 'Apple', 'Mac mini', ['Thunderbolt 1', 'Thunderbolt 2', 'USB', ETH], ['HDMI OUT', 'Thunderbolt 3', 'Jack Casque']);
    E('pc', 'Générique', 'Ordinateur portable', ['USB-C', 'USB', 'Wifi'], ['HDMI OUT', 'Jack Casque']);
    E('pc', 'Générique', 'Tablette / iPad', ['USB-C', 'Wifi'], ['USB-C OUT (HDMI via adaptateur)']);
    E('pc', 'Générique', 'Smartphone', ['Wifi', '4G/5G'], ['USB-C OUT']);
    E('pc', 'Générique', 'Lecteur multimédia / boîtier média', ['USB (fichiers)', ETH], ['HDMI OUT', 'Jack AUDIO OUT']);
    E('pc', 'CasparCG', 'Serveur CasparCG (DeckLink)', [ETH + ' (contrôle AMCP)', 'BNC REF IN'], ['SDI FILL OUT 1', 'SDI KEY OUT 1', 'SDI FILL OUT 2', 'SDI KEY OUT 2', ETH + ' (NDI)']);
    E('pc', 'Vizrt / NewTek', '3Play 3P2 (ralenti)', C(R('SDI IN #', 1, 8), ['BNC REF IN', ETH]), C(R('SDI OUT #', 1, 4), ['HDMI MULTIVIEW OUT', ETH + ' (NDI)']));
    E('pc', 'EVS', 'XT-VIA (serveur ralenti)', C(R('SDI IN #', 1, 8), ['BNC REF IN', ETH]), C(R('SDI OUT #', 1, 4), ['SDI MULTIVIEW OUT']));
    E('pc', 'Simply Live', 'ViBox (ralenti / production)', C(R('SDI IN #', 1, 8), ['BNC REF IN', ETH]), C(R('SDI OUT #', 1, 4), ['HDMI MULTIVIEW OUT']));
    E('pc', 'Blackmagic', 'Ultimatte 12 4K (keyer)', ['SDI IN FOREGROUND', 'SDI IN BACKGROUND', 'SDI IN GARBAGE MATTE', 'SDI IN HOLDOUT MATTE', 'BNC REF IN', ETH], ['SDI PGM OUT', 'SDI MATTE OUT', 'SDI PVW OUT', 'Fibre Optique OUT']);
    E('pc', 'Générique', 'Générateur de sous-titres / CG', [ETH], ['SDI FILL OUT', 'SDI KEY OUT']);
    E('pc', 'Générique', 'Serveur média (Resolume / Millumin)', ['SDI IN (capture)', 'HDMI IN (capture)', ETH, 'USB'], ['HDMI OUT 1', 'HDMI OUT 2', 'DisplayPort OUT 1', 'DisplayPort OUT 2', ETH + ' (NDI)']);
    E('pc', 'Disguise', 'vx 2', ['SDI IN 1 (capture)', 'SDI IN 2 (capture)', 'BNC GENLOCK IN', ETH], R('DisplayPort OUT #', 1, 4));

    // ================= SYNCHRO, TIMECODE & MESURE =================
    E('sync', 'Blackmagic', 'Mini Converter Sync Generator', ['Alim DC IN'], R('BNC REF OUT #', 1, 6));
    E('sync', 'Tektronix', 'SPG8000A (générateur de synchro)', ['BNC GPS / REF IN', ETH, PWR], C(R('BNC BLACK BURST OUT #', 1, 3), R('BNC TRI-LEVEL OUT #', 1, 3), ['BNC LTC OUT', 'SDI TEST OUT 1', 'SDI TEST OUT 2', 'BNC WORDCLOCK OUT']));
    E('sync', 'AJA', 'GEN10 (générateur de synchro)', ['Alim DC IN'], C(R('BNC BLACK BURST OUT #', 1, 3), R('BNC TRI-LEVEL OUT #', 1, 3)));
    E('sync', 'Evertz', '5601MSC (horloge maîtresse)', ['BNC GPS IN', ETH, PWR], C(R('BNC REF OUT #', 1, 6), ['BNC LTC OUT 1', 'BNC LTC OUT 2', 'RJ45 PTP (2110)']));
    E('sync', 'Tentacle', 'Sync E (timecode)', ['Bluetooth'], ['Jack TC OUT (3,5 mm)']);
    E('sync', 'Ambient', 'ACN Lockit (timecode)', ['LEMO TC IN', 'BNC SYNC IN'], ['LEMO TC OUT', 'BNC SYNC OUT']);
    E('sync', 'Deity', 'TC-1 (timecode)', ['Jack TC IN'], ['Jack TC OUT']);
    E('sync', 'Leader', 'LV5300 (oscilloscope)', C(R('SDI IN #', 1, 4), ['BNC REF IN', ETH]), ['SDI OUT (loop)', 'HDMI OUT']);
    E('sync', 'Tektronix', 'PRISM (oscilloscope IP/SDI)', C(R('SDI IN #', 1, 4), ['RJ45 2110 IN', 'BNC REF IN']), ['SDI OUT', 'DisplayPort OUT']);
    E('sync', 'Phabrix', 'Qx 12G (analyseur / générateur)', ['SDI IN 1', 'SDI IN 2', 'BNC REF IN', ETH], ['SDI OUT 1', 'SDI OUT 2', 'HDMI OUT']);
    E('sync', 'Générique', 'Mire / générateur de test', [], ['SDI OUT', 'HDMI OUT']);

    // ================= LUMIÈRE & DMX =================
    E('dmx', 'MA Lighting', 'grandMA3 compact', [ETH + ' (MA-Net / Art-Net / sACN)', 'BNC TC / MIDI IN'], ['DMX OUT 1', 'DMX OUT 2', 'DMX OUT 3', 'DMX OUT 4']);
    E('dmx', 'MA Lighting', 'grandMA3 onPC command wing', ['USB (ordinateur)', ETH], ['DMX OUT 1', 'DMX OUT 2']);
    E('dmx', 'ChamSys', 'MagicQ MQ80', [ETH + ' (Art-Net / sACN)', 'MIDI IN', 'BNC TC IN'], ['DMX OUT 1', 'DMX OUT 2', 'DMX OUT 3', 'DMX OUT 4']);
    E('dmx', 'ETC', 'Ion Xe', [ETH + ' (sACN / Net3)', 'MIDI IN'], ['DMX OUT 1', 'DMX OUT 2']);
    E('dmx', 'Obsidian', 'NX1', [ETH + ' (Art-Net / sACN)'], ['DMX OUT 1', 'DMX OUT 2', 'DMX OUT 3', 'DMX OUT 4']);
    E('dmx', 'Enttec', 'ODE Mk3 (nœud Art-Net)', ['RJ45 Art-Net / sACN (PoE)'], ['DMX OUT 1', 'DMX OUT 2']);
    E('dmx', 'Enttec', 'DMX USB Pro', ['USB (ordinateur)'], ['DMX OUT']);
    E('dmx', 'Générique', 'Splitter DMX 1:4', ['DMX IN', PWR], C(R('DMX OUT #', 1, 4), ['DMX THRU']));
    E('dmx', 'Générique', 'Projecteur LED (DMX)', ['DMX IN', 'Alim secteur IN'], ['DMX OUT (chaînage)', 'Alim secteur OUT']);
    E('dmx', 'Aputure', 'LS 600d Pro', ['DMX IN', ETH + ' (sACN / Art-Net)', 'Alim secteur IN'], ['DMX OUT (chaînage)']);
    E('dmx', 'Astera', 'ART7 (box sans fil)', [ETH, 'Alim DC IN'], ['DMX OUT', 'Wifi / CRMX OUT']);
    E('dmx', 'LumenRadio', 'CRMX émetteur', ['DMX IN', 'Alim DC IN'], ['HF OUT (CRMX)']);
    E('dmx', 'LumenRadio', 'CRMX récepteur', ['HF IN (CRMX)', 'Alim DC IN'], ['DMX OUT']);

    // ================= ÉNERGIE =================
    E('pwr', 'Générique', 'Onduleur (UPS)', ['Alim secteur IN'], R('Alim secteur OUT #', 1, 6));
    E('pwr', 'Générique', 'Multiprise / distribution secteur', ['Alim secteur IN'], R('Alim secteur OUT #', 1, 6));
    E('pwr', 'Générique', 'Armoire électrique P17', ['Alim P17 32A tri IN'], C(['Alim P17 32A OUT', 'Alim P17 16A OUT 1', 'Alim P17 16A OUT 2'], R('Alim secteur 16A OUT #', 1, 6)));
    E('pwr', 'Générique', 'Groupe électrogène', [], ['Alim P17 63A OUT', 'Alim P17 32A OUT', 'Alim secteur OUT']);
    E('pwr', 'Générique', 'Batterie V-Mount / chargeur', ['Alim secteur IN'], ['Alim DC OUT (D-Tap)', 'USB-C OUT']);

    // identifiants stables
    L.forEach((e, i) => { e.id = 'db' + i; e.name = (e.b === 'Générique' ? '' : e.b + ' ') + e.m; });
    return { CATS, LIST: L, VERSION: '2026.10' };
})();

}
