// SUITE XIII — module commun. Source : xiii-src/suite-decrire.js
// =====================================================================
//  SUITE XIII — XDECR : décrire en une phrase, l'IA propose, l'utilisateur coche et ajoute
//  PLANO : un plan à l'échelle (salle, zones, éléments du catalogue, caméras et lumières orientées)
//  CONDUCO : un conducteur (parties, éléments minutés, intervenants, caméras, habillage)
//  Accueil : la même fenêtre sert à « Partir d'un brief » (suite-brief.js).
//  SYNO utilise sa propre fenêtre de vérification (openSketchModal('text')).
//  Rien n'est ajouté avant « Ajouter ». Tout ce que renvoie l'IA est borné et comparé au catalogue de l'outil.
// =====================================================================
var XDECR = window.XDECR || (() => {
    const APP = XIII_APP; if (!/^(plano|conduco|syno|index)$/.test(APP) || /[?&](xrun|xmodel|xvit|embed)=/.test(location.search)) return {};
    const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const num = (v, d) => { const n = parseFloat(String(v == null ? '' : v).replace(',', '.')); return isFinite(n) ? n : d; }, lim = (v, a, b) => Math.max(a, Math.min(b, v)), txt = (v, n) => String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, n || 80);
    const ready = () => typeof XAI !== 'undefined' && XAI.configured && XAI.configured();
    const proj = () => { try { const s = JSON.parse(localStorage.getItem('xiii.projets')) || {}, p = (s.list || []).find(x => x && x.id === s.active); return p && p.title ? 'Projet : « ' + p.title + ' ». ' : ''; } catch (e) { return ''; } };
    const plur = (n, a, b) => n + ' ' + (n > 1 ? b || a + 's' : a);
    // ================= PLANO =================
    const aim = (x, y, t) => Math.round(((Math.atan2(t[0] - x, -(t[1] - y)) * 180 / Math.PI) + 360) % 360);
    const PLANO = {
        title: 'Décrire un plan', lab: 'Que faut-il placer ? Lieu, dimensions, scène, caméras, lumières, public',
        ph: 'ex : salle de 20 × 15 m, scène de 8 × 4 m au fond, 3 caméras (une au centre, une de chaque côté), régie en fond de salle, 100 personnes assises',
        ex: ['Plateau TV de 12 × 10 m : un desk avec 1 présentateur et 2 invités, 4 caméras plateau, un mur LED derrière, régie sur le côté', 'Concert dans une salle de 20 × 25 m : scène de 10 × 6 m, batterie, 3 musiciens, 5 caméras dont une grue, façade et retours', 'Interview dans un salon de 5 × 4 m : 2 fauteuils, 2 caméras en champ-contrechamp, un key, un contre, une perche'],
        run: 'Proposer un plan', add: 'Ajouter au plan', what: 'plan', cur: 'Dans le plan affiché', neu: 'Dans un nouvel onglet',
        empty: () => !items().length,
        ask: t => 'Tu es chef décorateur et réalisateur multicaméra. ' + proj() + 'Dessine le PLAN VU DE DESSUS de cette demande, à l’échelle, en centimètres.\n\nDEMANDE : ' + t
            + '\n\nREPÈRE : origine en haut à gauche de la salle, x vers la droite, y vers le bas. La scène ou le décor est en haut (y petit), le public et les caméras de face en bas. Toutes les positions sont le CENTRE de l’élément.\n'
            + 'ÉLÉMENTS : "ref" UNIQUEMENT dans cette liste (identifiant = nom (largeur × profondeur en cm)) :\n' + LIB.filter(l => l.cat !== 'FOR' && l.cat !== 'MES').map(l => l.id + ' = ' + l.name + ' (' + Math.round(l.w) + '×' + Math.round(l.h) + ')').join(' ; ')
            + '\n\nRÈGLES : respecte les quantités et dimensions demandées ; laisse des passages d’au moins 90 cm ; aucun élément ne chevauche un autre sauf s’il est posé dessus ; pour chaque caméra, projecteur ou personne donne "vise" (le point [x,y] regardé). Pour une rangée d’éléments identiques, donne un seul élément avec "nombre" et le pas "dx","dy" entre deux. 80 éléments au plus. "remarques" : ce que tu as supposé, en français, 5 au plus.\n\n'
            + 'Réponds UNIQUEMENT en JSON : {"nom":"…","salle":{"nom":"…","largeur":cm,"profondeur":cm},"zones":[{"nom":"Régie","x":cm,"y":cm,"largeur":cm,"profondeur":cm}],"elements":[{"ref":"cam-studio","nom":"CAM 1 · Face","x":cm,"y":cm,"vise":[x,y],"nombre":1,"dx":0,"dy":0}],"remarques":["…"]}',
        read(j) {
            const s = j.salle || {}, W = lim(Math.round(num(s.largeur, 1000)), 150, 20000), D = lim(Math.round(num(s.profondeur, 800)), 150, 20000), out = lim(Math.max(W, D) * .5, 300, 2000);
            const px = v => Math.round(lim(num(v, W / 2), -out, W + out)), py = v => Math.round(lim(num(v, D / 2), -out, D + out)), S = { name: txt(j.nom, 40) || 'Plan proposé', W, D, notes: [], groups: [] };
            const G = {}, put = (g, r) => (G[g] = G[g] || []).push(r); let n = 0, bad = 0;
            put('Lieu', { on: true, t: txt(s.nom, 50) || 'Salle', d: (W / 100).toLocaleString('fr-FR') + ' × ' + (D / 100).toLocaleString('fr-FR') + ' m', k: 'room' });
            (j.zones || []).slice(0, 20).forEach(z => { if (!z) return; const w = lim(Math.round(num(z.largeur, 200)), 40, W * 2), h = lim(Math.round(num(z.profondeur, 200)), 40, D * 2); put('Zones', { on: true, t: txt(z.nom, 50) || 'Zone', d: (w / 100).toLocaleString('fr-FR') + ' × ' + (h / 100).toLocaleString('fr-FR') + ' m', k: 'zone', x: px(z.x), y: py(z.y), w, h }); });
            (j.elements || []).slice(0, 120).forEach(e => { const lib = e && libById(String(e.ref || '')); if (!lib) { bad++; return; } const q = lim(Math.round(num(e.nombre, 1)), 1, 60), v = Array.isArray(e.vise) && isFinite(num(e.vise[0], NaN)) && isFinite(num(e.vise[1], NaN)) ? [px(e.vise[0]), py(e.vise[1])] : null; if (n + q > 300) return; n += q;
                put(catInfo(lib.cat).name, { on: true, t: (q > 1 ? q + ' × ' : '') + (txt(e.nom, 50) || lib.name), d: txt(e.nom, 50) && txt(e.nom, 50) !== lib.name ? lib.name : '', k: 'el', ref: lib.id, nom: txt(e.nom, 50), x: px(e.x), y: py(e.y), v, q, dx: num(e.dx, lib.w + 10), dy: num(e.dy, 0) }); });
            S.groups = Object.keys(G).map(g => [g, G[g]]); S.notes = (j.remarques || []).map(x => txt(x, 220)).filter(Boolean).slice(0, 6);
            if (bad) S.notes.push(plur(bad, 'élément') + ' hors du catalogue de PLANO, non repris.'); S.n = n; return S;
        },
        items(S, ox, oy) {
            const out = []; let cam = items().filter(i => i.fov && i.cat === 'CAM').length;
            S.groups.forEach(([, L]) => L.filter(r => r.on).forEach(r => {
                if (r.k === 'room') out.push({ id: uid(), kind: 'wall', pts: [[0, 0], [S.W, 0], [S.W, S.D], [0, S.D]].map(p => [p[0] + ox, p[1] + oy]), closed: true, thick: 20, color: null, label: r.t, showLen: true, showArea: true, fill: true, fillColor: '#90a4ae', locked: false });
                else if (r.k === 'zone') out.push({ id: uid(), kind: 'zone', x: r.x + ox, y: r.y + oy, w: r.w, h: r.h, rot: 0, color: ['#4FC3F7', '#FFA726', '#66BB6A', '#BA68C8', '#FF7043'][out.length % 5], opacity: .12, label: r.t, locked: false });
                else for (let i = 0; i < r.q; i++) { const lib = libById(r.ref), x = Math.round(r.x + i * r.dx), y = Math.round(r.y + i * r.dy), it = itemFromLib(lib, x + ox, y + oy); if (r.v) it.rot = r.q > 1 ? aim(r.x + (r.q - 1) * r.dx / 2, r.y + (r.q - 1) * r.dy / 2, r.v) : aim(x, y, r.v);
                    if (it.fov) { cam++; it.label = r.nom ? r.nom + (r.q > 1 ? ' ' + (i + 1) : '') : 'CAM ' + cam; it.showLabel = true; if (r.v) it.fov.len = Math.round(lim(Math.hypot(r.v[0] - x, r.v[1] - y), 100, 6000)); } else if (r.nom && i === 0) { it.label = r.nom; it.showLabel = r.q === 1; }
                    out.push(it); }
            })); return out;
        },
        apply(S, dest) {
            let t = tab(), ox = 0, oy = 0; const free = !items().length;
            if (dest === 'new' && !free) { t = newTab(S.name); P.tabs.push(t); switchTab(P.tabs.length - 1); } else if (free) { t.name = S.name; try { renderTabs(); } catch (e) { } }
            else { const X = items().flatMap(i => i.pts ? i.pts.map(p => p[0]) : i.p1 ? [i.p1[0], i.p2[0]] : [(i.x || 0) + (i.w || 0) / 2]), Y = items().flatMap(i => i.pts ? i.pts.map(p => p[1]) : i.p1 ? [i.p1[1], i.p2[1]] : [(i.y || 0) - (i.h || 0) / 2]); ox = Math.ceil((Math.max(...X) + 200) / 50) * 50; oy = Math.floor(Math.min(...Y) / 50) * 50; }
            const L = this.items(S, ox, oy); items().push(...L); sel = new Set(); commit(); buildPanel(); fitView(); return plur(L.length, 'élément ajouté', 'éléments ajoutés') + (ox ? ', à droite de votre plan' : '') + '. Annuler : Ctrl+Z.';
        },
        view(S) {
            const L = []; S.groups.forEach(([g, R]) => R.filter(r => r.on).forEach(r => L.push([g, r]))); let x0 = 0, y0 = 0, x1 = S.W, y1 = S.D; const u = Math.max(S.W, S.D) / 100; let h = '';
            L.forEach(([g, r]) => { if (r.k === 'room') h += '<rect width="' + S.W + '" height="' + S.D + '" fill="rgba(144,164,174,.14)" stroke="#90a4ae" stroke-width="' + u + '"/>'; else if (r.k === 'zone') { h += '<rect x="' + (r.x - r.w / 2) + '" y="' + (r.y - r.h / 2) + '" width="' + r.w + '" height="' + r.h + '" fill="rgba(79,195,247,.10)" stroke="#4fc3f7" stroke-width="' + u * .5 + '" stroke-dasharray="' + u * 2 + '"/><text x="' + r.x + '" y="' + (r.y - r.h / 2 + u * 4) + '" font-size="' + u * 3 + '" text-anchor="middle" fill="currentColor" opacity=".75">' + esc(r.t) + '</text>'; x0 = Math.min(x0, r.x - r.w / 2); x1 = Math.max(x1, r.x + r.w / 2); y0 = Math.min(y0, r.y - r.h / 2); y1 = Math.max(y1, r.y + r.h / 2); }
                else { const lib = libById(r.ref), col = catInfo(lib.cat).color; for (let i = 0; i < r.q; i++) { const x = r.x + i * r.dx, y = r.y + i * r.dy, a = r.v ? aim(x, y, r.v) : 0; if (r.v && lib.cat === 'CAM') h += '<line x1="' + x + '" y1="' + y + '" x2="' + r.v[0] + '" y2="' + r.v[1] + '" stroke="' + col + '" stroke-width="' + u * .4 + '" opacity=".55"/>'; h += '<rect x="' + (-lib.w / 2) + '" y="' + (-lib.h / 2) + '" width="' + lib.w + '" height="' + lib.h + '" rx="' + u + '" fill="' + col + '" opacity=".85" transform="translate(' + x + ' ' + y + ') rotate(' + a + ')"/>'; x0 = Math.min(x0, x - lib.w / 2); x1 = Math.max(x1, x + lib.w / 2); y0 = Math.min(y0, y - lib.h / 2); y1 = Math.max(y1, y + lib.h / 2); } } });
            const p = u * 4; return '<svg role="img" aria-label="Aperçu du plan proposé" viewBox="' + [x0 - p, y0 - p, x1 - x0 + 2 * p, y1 - y0 + 2 * p].join(' ') + '">' + h + '</svg>';
        }
    };
    // ================= CONDUCO =================
    const dur = (v, d) => { if (typeof v === 'number') return v; const m = /^(?:(\d+):)?(\d+):(\d+)$/.exec(String(v || '').trim()); return m ? (+m[1] || 0) * 3600 + +m[2] * 60 + +m[3] : num(v, d); };
    const near = (L, v, d) => { const f = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(), x = f(v); return x && (L.find(k => f(k) === x) || L.find(k => f(k).startsWith(x) || x.startsWith(f(k)))) || d; };
    const mmss = s => { s = Math.round(s); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, p = n => String(n).padStart(2, '0'); return h ? h + ' h ' + p(m) + (s % 60 ? ' min ' + p(s % 60) : '') : m + ':' + p(s % 60); };
    const CONDUCO = {
        title: 'Décrire un conducteur', lab: 'Quelle émission ou quel direct ? Durée, heure, séquences, invités, caméras',
        ph: 'ex : talk-show de 52 min à 20 h 50, un animateur, 3 invités, 2 reportages, un groupe en direct, 4 caméras',
        ex: ['Talk-show de 52 min à 20:50 : générique, lancement, 3 interviews, 2 reportages, un titre en direct, fin. 4 caméras', 'Conférence de presse de 45 min à 10:00 : accueil, 2 discours, démonstration, questions, clôture. 3 caméras', 'Concert de 1 h 15 à 21:00 : 12 titres, une interview entre les deux parties, un rappel. 5 caméras'],
        run: 'Proposer un conducteur', add: 'Ajouter au conducteur', what: 'conducteur', cur: 'À la suite du conducteur affiché', neu: 'Dans un nouvel onglet',
        empty: () => !items().length,
        ask: t => 'Tu es réalisateur et scripte d’émissions en direct. ' + proj() + 'Construis le CONDUCTEUR de cette demande.\n\nDEMANDE : ' + t
            + '\n\nTYPES (id = nom) : ' + TYPES.map(x => x.id + ' = ' + x.name).join(' ; ') + '.\nVALEURS DE PLAN (code = nom) : ' + PLANS.map(x => x[0] + ' = ' + x[1]).join(' ; ') + '.\nMOUVEMENTS : ' + MOVES.join(' ; ') + '.\nHABILLAGE : ' + GFX_KINDS.join(' ; ') + '.\n'
            + 'CAMÉRAS DÉJÀ DÉCLARÉES : ' + (camsSorted().map(c => c.num + ' = ' + c.name).join(' ; ') || 'aucune') + '.\n'
            + 'RÈGLES : la somme des durées (en secondes) doit donner la durée demandée ; regroupe les éléments par parties ; n’invente pas de nom de personne : si un nom n’est pas donné, écris le rôle (« Invité 1 »). Donne 1 à 4 plans pour les éléments importants, pas pour tous. 60 éléments au plus. "remarques" : ce que tu as supposé, 5 au plus.\n\n'
            + 'Réponds UNIQUEMENT en JSON : {"nom":"…","debut":"HH:MM:SS","duree":secondes,"cameras":[{"num":1,"nom":"Face large"}],"parties":[{"titre":"Ouverture","elements":[{"type":"open","titre":"…","duree":secondes,"intervenants":["…"],"cameras":[1],"plans":[{"cam":1,"plan":"PM","mouvement":"Fixe","desc":"…"}],"habillage":[{"genre":"Synthé nom","texte":"…"}],"source":"VT1 : …","son":"","lumiere":"","notes":""}]}],"remarques":["…"]}',
        read(j) {
            const S = { name: txt(j.nom, 40) || 'Conducteur proposé', start: parseClock(j.debut) != null ? fmtClock(parseClock(j.debut)) : '', target: lim(Math.round(dur(j.duree, 0)), 0, 86400), cams: (j.cameras || []).slice(0, 24).map(c => ({ num: lim(Math.round(num(c && c.num, 0)), 0, 99), nom: txt(c && c.nom, 40) })).filter(c => c.num), notes: (j.remarques || []).map(x => txt(x, 220)).filter(Boolean).slice(0, 6), groups: [] }; let n = 0;
            const el = e => { const ty = TYPES.find(t => t.id === e.type) || TYPES[TYPES.length - 1], d = lim(Math.round(dur(e.duree, ty.dur)), 0, 6 * 3600);
                return { on: true, k: 'it', type: ty.id, titre: txt(e.titre, 120) || ty.name, dur: d, t: txt(e.titre, 120) || ty.name, d: ty.short + ' · ' + mmss(d), tal: (e.intervenants || []).map(x => txt(x, 60)).filter(Boolean).slice(0, 12), cams: (e.cameras || []).map(x => Math.round(num(x, 0))).filter(x => x > 0 && x < 100).slice(0, 24),
                    shots: (e.plans || []).slice(0, 12).filter(Boolean).map(s => ({ cam: Math.round(num(s.cam, 0)), plan: (PLANS.find(p => p[0] === String(s.plan || '').toUpperCase()) || ['PM'])[0], move: near(MOVES, s.mouvement, 'Fixe'), desc: txt(s.desc, 160) })), gfx: (e.habillage || []).slice(0, 8).filter(Boolean).map(g => ({ kind: near(GFX_KINDS, g.genre, 'Autre'), text: txt(g.texte, 160) })), src: txt(e.source, 60), son: txt(e.son, 160), lum: txt(e.lumiere, 160), notes: txt(e.notes, 400) }; };
            (j.parties || (j.elements ? [{ titre: '', elements: j.elements }] : [])).slice(0, 20).forEach((p, i) => { const L = ((p && p.elements) || []).filter(Boolean).slice(0, 60).map(el); if (n + L.length > 120 || !L.length) return; n += L.length; S.groups.push([txt(p.titre, 60) || 'Partie ' + (i + 1), L]); });
            S.n = n; return S;
        },
        sum: S => { const T = S.groups.reduce((a, g) => a + g[1].filter(r => r.on).reduce((x, r) => x + r.dur, 0), 0); return 'Durée des éléments cochés : <b>' + mmss(T) + '</b>' + (S.target ? ' pour ' + mmss(S.target) + ' demandés' + (Math.abs(T - S.target) > 30 ? ' (' + (T > S.target ? '+' : '−') + mmss(Math.abs(T - S.target)) + ')' : '') : '') + (S.start ? ' · début ' + S.start : ''); },
        apply(S, dest) {
            if (live.on) throw new Error('Quittez le direct avant d’ajouter des éléments.'); const free = !items().length, b = builder(), COL = ['#42A5F5', '#EC407A', '#66BB6A', '#FFA726', '#AB47BC', '#26C6DA'];
            if (dest === 'new' && !free) { const t = newTab(S.name); t.date = tab().date; P.tabs.push(t); switchTab(P.tabs.length - 1); } else if (free) { tab().name = S.name; renderTabs(); }
            if (free || dest === 'new') { if (S.start) tab().start = S.start; if (S.target) tab().target = S.target; loadTabFields(); }
            const cam = n => { const c = camsSorted().find(x => x.num === n); if (c) return c.id; const d = S.cams.find(x => x.num === n); return b.cam(n, d && d.nom || 'Caméra ' + n, 'Studio / pied', COL[n % 6]); }; let n = 0;
            const src = s => { if (!s) return ''; const m = /^([A-Z]{1,5}\s?\d{0,3})\s*[:·-]\s*(.+)$/.exec(s), code = m ? m[1].replace(/\s/g, '') : s.slice(0, 12), k = /^GFX/i.test(s) ? 'GFX' : /duplex|^DPX/i.test(s) ? 'Duplex' : /playback|audio|jingle/i.test(s) ? 'Audio' : /écran|slide/i.test(s) ? 'Écran' : 'VT'; return b.src(code, m ? m[2] : s, k); };
            S.groups.forEach(([g, L], gi) => { const R = L.filter(r => r.on); if (!R.length) return; items().push(newHeader(g, COL[gi % 6]));
                R.forEach(r => { n++; items().push(newItem(r.type, { title: r.titre, dur: r.dur, talents: r.tal.map(x => b.tal(x)), cams: [...new Set(r.cams)].map(cam), shots: r.shots.map(s => newShot({ cam: s.cam > 0 && s.cam < 100 ? cam(s.cam) : '', plan: s.plan, move: s.move, desc: s.desc })), gfx: r.gfx.map(x => G(x.kind, x.text)), source: src(r.src), audio: r.son, light: r.lum, notes: r.notes })); }); });
            commit(); refreshAll(); return plur(n, 'élément ajouté', 'éléments ajoutés') + '. Annuler : Ctrl+Z.';
        }
    };
    const T = APP === 'plano' ? PLANO : APP === 'conduco' ? CONDUCO : {};
    // ================= fenêtre =================
    let ov = null, busy = null, S = null, last = '';
    const $ = q => ov.querySelector(q);
    function css() {
        if (document.getElementById('xdc-css')) return; const s = document.createElement('style'); s.id = 'xdc-css';
        s.textContent = '#xdc{position:fixed;inset:0;z-index:100001;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:16px;font:14px/1.45 system-ui,sans-serif}#xdc .b{background:var(--bg-panel,#252321);color:var(--text-main,#eee);border:1px solid var(--border-color,#45454b);border-radius:14px;width:min(760px,100%);max-height:92vh;display:flex;flex-direction:column;box-shadow:0 18px 50px rgba(0,0,0,.45)}#xdc.w .b{width:min(1040px,100%)}#xdc header{display:flex;align-items:center;gap:12px;padding:14px 18px;border-bottom:1px solid var(--border-color,#45454b)}#xdc h3{margin:0;font-size:16px;font-weight:600;flex:1}#xdc .c{padding:16px 18px;overflow:auto;display:flex;flex-direction:column;gap:12px}#xdc footer{display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:12px 18px;border-top:1px solid var(--border-color,#45454b)}' +
            '#xdc button{font:500 13px system-ui,sans-serif;min-height:36px;padding:7px 14px;border-radius:8px;border:1px solid var(--border-color,#45454b);background:transparent;color:inherit;cursor:pointer}#xdc button:hover{border-color:#f0b378}#xdc button:focus-visible,#xdc textarea:focus-visible,#xdc input:focus-visible,#xdc select:focus-visible{outline:2px solid #f0b378;outline-offset:2px}#xdc button.go{background:#f0b378;border-color:#f0b378;color:#1b1206;font-weight:600}#xdc button:disabled{opacity:.5;cursor:default}#xdc .x{min-width:36px;padding:6px}#xdc .sp{flex:1}#xdc label.l{font-weight:600;font-size:13px}' +
            '#xdc textarea{width:100%;box-sizing:border-box;min-height:104px;resize:vertical;font:14px/1.45 system-ui,sans-serif;color:inherit;background:var(--bg-input,#17171a);border:1px solid var(--border-color,#45454b);border-radius:8px;padding:10px 12px}#xdc .ex{display:flex;flex-direction:column;gap:6px}#xdc .ex button{justify-content:flex-start!important;text-align:left!important;font-weight:400!important;color:var(--text-muted,#bbb);white-space:normal;line-height:1.4}#xdc p{margin:0}#xdc .d{color:var(--text-dim,#a5a5a5);font-size:12.5px}#xdc .err{padding:10px 12px;border-radius:8px;border:1px solid rgba(229,115,115,.6);background:rgba(229,115,115,.1);font-size:13px}#xdc .wait{display:flex;gap:10px;align-items:center;font-size:13px}#xdc .wait i{width:16px;height:16px;border-radius:50%;border:2px solid rgba(240,179,120,.3);border-top-color:#f0b378;animation:xdc 1s linear infinite}@keyframes xdc{to{transform:rotate(1turn)}}@media(prefers-reduced-motion:reduce){#xdc .wait i{animation-duration:4s}}' +
            '#xdc .rv{display:grid;grid-template-columns:minmax(0,1fr);gap:16px}#xdc.w .rv.two{grid-template-columns:minmax(0,1.15fr) minmax(0,1fr)}#xdc .pv{border:1px solid var(--border-color,#45454b);border-radius:10px;padding:8px;background:var(--bg-input,#17171a);align-self:start;position:sticky;top:0}#xdc .pv svg{width:100%;height:auto;max-height:52vh;display:block}#xdc .g h4{margin:0 0 4px;font-size:13px;font-weight:600;display:flex;gap:8px;align-items:baseline}#xdc .g h4 small{font-weight:400;color:var(--text-dim,#a5a5a5)}#xdc .g+.g{margin-top:12px}#xdc .r{display:flex;gap:10px;align-items:center;padding:6px 8px;border-radius:7px;cursor:pointer;font-size:13px}#xdc .r:hover{background:rgba(128,128,128,.12)}#xdc .r input{margin:0;width:16px;height:16px;flex:none;accent-color:#f0b378}#xdc .r small{margin-left:auto;padding-left:10px;color:var(--text-dim,#a5a5a5);text-align:right;font-variant-numeric:tabular-nums}#xdc .r:has(input:not(:checked)){opacity:.5}#xdc .nt{border-left:3px solid #f0b378;padding:4px 0 4px 12px;font-size:12.5px;color:var(--text-muted,#c4c4c4)}#xdc .nt li{margin:2px 0}#xdc .nt ul{margin:4px 0 0;padding-left:16px}#xdc select{min-height:36px;font:13px system-ui,sans-serif;color:inherit;background:var(--bg-input,#17171a);border:1px solid var(--border-color,#45454b);border-radius:8px;padding:6px 10px}@media(max-width:760px){#xdc{padding:0}#xdc .b{max-height:100dvh;height:100dvh;border-radius:0;border:0}#xdc.w .rv.two{grid-template-columns:minmax(0,1fr)}#xdc .pv{position:static}}@media print{#xdc{display:none}}';
        document.head.appendChild(s);
    }
    let back = null;
    function close() { if (busy) { try { busy.abort(); } catch (e) { } busy = null; } if (ov) ov.remove(); ov = null; try { back && back.focus(); } catch (e) { } }
    function shell(wide, title) {
        css(); if (!ov) { back = document.activeElement; ov = document.createElement('div'); ov.id = 'xdc'; document.body.appendChild(ov); ov.addEventListener('mousedown', e => { if (e.target === ov && !busy && !S) close(); }); ov.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') close(); if (e.key === 'Tab') { const F = [...ov.querySelectorAll('button,textarea,input,select')].filter(x => !x.disabled && x.offsetWidth); if (!F.length) return; if (e.shiftKey && document.activeElement === F[0]) { e.preventDefault(); F[F.length - 1].focus(); } else if (!e.shiftKey && document.activeElement === F[F.length - 1]) { e.preventDefault(); F[0].focus(); } } }); }
        ov.className = wide ? 'w' : ''; ov.innerHTML = '<div class="b" role="dialog" aria-modal="true" aria-labelledby="xdc-t"><header><h3 id="xdc-t">' + esc(title || T.title) + '</h3><button class="x" data-x aria-label="Fermer">✕</button></header><div class="c"></div><footer></footer></div>'; $('[data-x]').onclick = close;
    }
    function form(err) {
        S = null; shell(); const ai = ready();
        $('.c').innerHTML = '<label class="l" for="xdc-q">' + esc(T.lab) + '</label><textarea id="xdc-q" placeholder="' + esc(T.ph) + '"></textarea><div id="xdc-m" aria-live="polite">' + (err ? '<p class="err">' + esc(err) + '</p>' : '') + '</div><div class="ex"><p class="d">Exemples à adapter</p>' + T.ex.map(e => '<button type="button">' + esc(e) + '</button>').join('') + '</div><p class="d">' + (ai ? 'Votre texte part vers ' + esc(XAI.label()) + '. Rien n’est ajouté sans votre accord : vous cochez ce que vous gardez.' : 'Il faut une IA connectée, avec votre propre compte. La connexion se fait une fois pour toute la suite.') + '</p>';
        $('footer').innerHTML = '<span class="sp"></span><button data-c>Annuler</button>' + (ai ? '<button class="go" data-go>' + T.run + '</button>' : '<button class="go" data-ai>Connecter une IA</button>');
        const q = $('#xdc-q'); q.value = last; q.focus(); q.oninput = () => { last = q.value; }; $('[data-c]').onclick = close;
        ov.querySelectorAll('.ex button').forEach(b => b.onclick = () => { q.value = last = b.textContent; q.focus(); });
        const g = $('[data-go]'); if (g) g.onclick = go; const a = $('[data-ai]'); if (a) a.onclick = () => XAI.openSettings(() => { if (ov) form(); });
        q.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && g) { e.preventDefault(); go(); } });
    }
    async function go() {
        const q = $('#xdc-q'); last = q.value.trim(); if (last.length < 8) { $('#xdc-m').innerHTML = '<p class="err">Décrivez en quelques mots ce qu’il faut créer.</p>'; q.focus(); return; }
        const me = busy = new AbortController(), t0 = Date.now(), m = $('#xdc-m'); m.innerHTML = '<div class="wait"><i></i><span>Préparation du ' + T.what + '…</span></div>'; q.disabled = true; ov.querySelectorAll('.ex button').forEach(b => b.disabled = true); $('[data-go]').disabled = true; $('[data-c]').textContent = 'Arrêter'; $('[data-c]').onclick = () => { me.abort(); };
        const tm = setInterval(() => { const s = ov && $('.wait span'); if (s) s.textContent = 'Préparation du ' + T.what + '… ' + Math.round((Date.now() - t0) / 1000) + ' s'; }, 1000);
        let err = '', R = null; try { const r = await XAI.ask(T.ask(last), { signal: me.signal, maxTokens: 16000, json: true }); let j; try { j = XAI.json(r); } catch (e) { throw new Error('La réponse de l’IA est incomplète. Relancez, ou demandez un ' + T.what + ' plus court.'); } R = T.read(j || {}); if (!R.n) throw new Error('L’IA n’a rien proposé. Précisez la demande : dimensions, durée, quantités.'); }
        catch (e) { err = e && e.name === 'AbortError' ? '' : (e && e.message || String(e)); R = null; }
        clearInterval(tm); if (busy === me) busy = null; if (!ov) return; if (R) { S = R; review(); } else form(err);
    }
    function review() {
        shell(!!T.view); const free = T.empty();
        $('.c').innerHTML = '<p><b>' + esc(S.name) + '</b> <span class="d">Décochez ce que vous ne voulez pas. Tout reste modifiable ensuite.</span></p>' + (T.sum ? '<p class="d" id="xdc-s"></p>' : '') + (S.notes.length ? '<div class="nt"><b>À vérifier</b><ul>' + S.notes.map(n => '<li>' + esc(n) + '</li>').join('') + '</ul></div>' : '') +
            '<div class="rv' + (T.view ? ' two' : '') + '">' + (T.view ? '<div class="pv"></div>' : '') + '<div>' + S.groups.map(([g, L], a) => '<div class="g"><h4>' + esc(g) + ' <small>' + L.length + '</small></h4>' + L.map((r, b) => '<label class="r"><input type="checkbox" checked data-k="' + a + '.' + b + '"><span>' + esc(r.t) + '</span>' + (r.d ? '<small>' + esc(r.d) + '</small>' : '') + '</label>').join('') + '</div>').join('') + '</div></div>';
        $('footer').innerHTML = '<button data-b>Modifier la demande</button><span class="sp"></span>' + (free ? '' : '<select aria-label="Destination"><option value="new">' + T.neu + '</option><option value="cur">' + T.cur + '</option></select>') + '<button class="go" data-ok>' + T.add + '</button>';
        const up = () => { if (T.view) $('.pv').innerHTML = T.view(S); if (T.sum) $('#xdc-s').innerHTML = T.sum(S); $('[data-ok]').disabled = !S.groups.some(g => g[1].some(r => r.on)); }; up();
        ov.querySelectorAll('[data-k]').forEach(c => c.onchange = () => { const [a, b] = c.dataset.k.split('.'); S.groups[a][1][b].on = c.checked; up(); });
        $('[data-b]').onclick = () => form(); $('[data-ok]').onclick = () => { const s = $('select'); let m; try { m = T.apply(S, s ? s.value : 'new'); window.XIII_FIRST = null; } catch (e) { m = e.message; try { toast(m, 5000); } catch (x) { } return; } S = null; last = ''; close(); try { toast(m, 5000); } catch (x) { } };
        $('[data-ok]').focus();
    }
    // fenêtre nue pour un autre module : { ov, close, hold(contrôleur à arrêter si l'on ferme) }
    const win = (title, wide, lock) => { shell(wide, title); S = lock ? {} : null; return { ov, close: () => { S = null; close(); }, hold: c => { busy = c; } }; };
    function open(phrase, run) {
        if (APP === 'index') return;
        if (APP === 'syno') { openSketchModal('text', phrase || '', !!(phrase && run)); return; }
        if (phrase) last = String(phrase); form(); if (phrase && run && ready()) go();
    }
    // bouton de l'outil, dans la section « Créer » de la barre (SYNO a déjà le sien)
    function button() {
        if (!T.title || document.getElementById('xdc-btn')) return; const ref = document.getElementById('xph3d-btn') || [...document.querySelectorAll('#toolbar button')].find(b => APP === 'plano' ? /bg-upload/.test(b.getAttribute('onclick') || '') : /addHeaderAfterSel/.test(b.getAttribute('onclick') || '')); if (!ref) return;
        ref.insertAdjacentHTML('afterend', '<button id="xdc-btn" title="' + (APP === 'plano' ? 'Décrire le plan en une phrase : l’IA propose la salle, les caméras, les lumières et le mobilier, à cocher avant ajout' : 'Décrire l’émission en une phrase : l’IA propose un conducteur minuté, à cocher avant ajout') + '"><span class="btn-icon">✨</span><span class="btn-label">Créer avec l’IA</span></button>');
        document.getElementById('xdc-btn').onclick = () => open();
    }
    if (T.title) { if (typeof XBOOT !== 'undefined') XBOOT.ready(button, 1500); else addEventListener('load', button); setTimeout(button, 600); }
    return Object.assign(T.title || APP === 'syno' ? { open } : {}, { ready, win, _: T });
})();
