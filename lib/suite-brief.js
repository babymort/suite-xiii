// SUITE XIII — module commun. Source : xiii-src/suite-brief.js
// =====================================================================
//  ACCUEIL — XBRIEF : un brief crée le projet
//  L'utilisateur colle (ou dépose) le brief du client. Son IA en tire une proposition : fiche, planning, équipe, matériel, frais, journées.
//  Il corrige, décoche, puis « Créer le projet » : fiche projet, PLANNO, MATOS, DEVISO et CALL SHEETO sont remplis par leurs propres règles.
//  Aucun nom, aucune adresse et aucun prix n'est inventé : ce qui manque reste vide et est signalé.
// =====================================================================
var XBRIEF = window.XBRIEF || (() => {
    if (XIII_APP !== 'index' || !window.XDECR || !XDECR.win) return {};
    const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const J = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }, W = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
    const txt = (v, n) => String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, n || 80), num = (v, d) => { const n = parseFloat(String(v == null ? '' : v).replace(',', '.')); return isFinite(n) ? n : d; }, lim = (v, a, b) => Math.max(a, Math.min(b, Math.round(v)));
    const fold = x => String(x || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim(), pad = n => String(n).padStart(2, '0'), iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()), add = (s, n) => { const d = new Date(s + 'T12:00'); d.setDate(d.getDate() + n); return iso(d); };
    const isD = s => /^\d{4}-\d{2}-\d{2}$/.test(s || '') && !isNaN(new Date(s + 'T12:00')), hm = (v, d) => { const m = /^(\d{1,2})\s*[:h]\s*(\d{2})?/.exec(String(v || '').trim()); return m && +m[1] < 24 ? pad(+m[1]) + ':' + (m[2] || '00') : d; }, frD = s => isD(s) ? new Date(s + 'T12:00').toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' }) : '';
    const plur = (n, a, b) => n + ' ' + (n > 1 ? b || a + 's' : a);
    const GRP = ['IMAGE', 'SON', 'LUMIERE', 'GRIP', 'REGIE', 'CONSOMMABLES'], PH = { prepa: 'Préparation', casting: 'Casting', reperage: 'Repérage', post: 'Post-production', livraison: 'Livraison' };
    const TYPES = () => XPROJET.TYPES.filter(t => t[0] !== 'libre'), fiche = () => { const s = J('xiii.projets', {}) || {}; return (s.list || []).find(x => x && x.id === s.active) || null; };
    const has = k => { try { return window.XMODELS && XMODELS.has(k); } catch (e) { return 0; } };
    // ================= demande =================
    const ask = t => 'Tu es directeur de production audiovisuelle en France. Lis ce brief et prépare le projet. Date du jour : ' + iso(new Date()) + '.\n\nBRIEF :\n' + t.slice(0, 60000)
        + '\n\nRÈGLES :\n1. N’INVENTE ni nom de personne, ni adresse, ni prix, ni client : laisse "" ou null si le brief ne le dit pas.\n2. Propose en revanche une équipe (des postes), un matériel, un planning et un déroulé réalistes pour ce type de tournage, avec des quantités justifiées par le brief. Reste sobre : pas de matériel superflu.\n'
        + '3. "type" parmi : ' + TYPES().map(x => x[0] + ' = ' + x[1].replace(/^\S+\s/, '')).join(' ; ') + '.\n4. "debut" : premier jour de tournage si le brief le donne (AAAA-MM-JJ), sinon "". "jours" : une entrée par jour de tournage, avec un déroulé complet (convocation, installation, prêt à tourner, repas, fin, démontage).\n'
        + '5. Prévois assez de temps d’installation, un repas d’au moins 45 minutes et au plus tard 6 heures après la prise de poste, et 11 heures de repos entre deux jours.\n6. "planning" : tâches avant et après le tournage. "jour" = nombre de jours par rapport au premier jour de tournage si négatif, par rapport au dernier si positif. "phase" parmi prepa, casting, reperage, post, livraison.\n'
        + '7. "groupe" du matériel parmi ' + GRP.join(', ') + '. "frais" : transport, repas, hébergement, location de salle, droits, assurance… ; "prix" unitaire HT en euros seulement s’il est écrit dans le brief.\n8. "manque" : les questions à poser au client, 6 au plus, par ordre d’importance.\n\n'
        + 'Réponds UNIQUEMENT en JSON : {"titre":"","type":"","resume":"2 phrases","client":"","production":"","lieu":"","adresse":"","debut":"","duree":"format ou durée du film","jours":[{"titre":"","convocation":"08:00","pat":"09:30","repas":"13:00","fin":"18:00","deroule":[{"heure":"08:00","quoi":""}]}],'
        + '"planning":[{"phase":"prepa","nom":"","jour":-10,"duree":2,"jalon":false}],"equipe":[{"poste":"","nombre":1,"jours":1}],"materiel":[{"nom":"","qte":1,"jours":1,"groupe":"IMAGE"}],"frais":[{"nom":"","qte":1,"unite":"forfait","prix":null}],"risques":[],"manque":[""]}';
    function read(j) {
        const S = { titre: txt(j.titre, 80), type: TYPES().some(t => t[0] === j.type) ? j.type : 'corporate', resume: txt(j.resume, 500), client: txt(j.client), production: txt(j.production), lieu: txt(j.lieu, 100), adresse: txt(j.adresse, 160), debut: isD(j.debut) ? j.debut : '', duree: txt(j.duree, 60), manque: (j.manque || []).map(x => txt(x, 200)).filter(Boolean).slice(0, 6) };
        S.jours = (j.jours || []).filter(Boolean).slice(0, 30).map((d, i) => ({ on: true, titre: txt(d.titre, 80) || 'Jour ' + (i + 1), t: [hm(d.convocation, '08:00'), hm(d.pat, '09:00'), hm(d.repas, ''), hm(d.fin, '18:00')], l: (d.deroule || []).filter(x => x && x.quoi).slice(0, 40).map(x => ({ h: hm(x.heure, ''), q: txt(x.quoi, 160) })) }));
        if (!S.jours.length) S.jours = [{ on: true, titre: 'Tournage', t: ['08:00', '09:00', '13:00', '18:00'], l: [] }];
        S.planning = (j.planning || []).filter(x => x && x.nom).slice(0, 40).map(x => ({ on: true, ph: PH[x.phase] ? x.phase : num(x.jour, -1) < 0 ? 'prepa' : 'post', n: txt(x.nom, 100), j: lim(num(x.jour, -7), -365, 365) || (/post|livraison/.test(x.phase) ? 1 : -1), d: lim(num(x.duree, 1), 1, 120), ms: !!x.jalon }));
        S.equipe = (j.equipe || []).filter(x => x && x.poste).slice(0, 60).map(x => ({ on: true, n: txt(x.poste, 60), q: lim(num(x.nombre, 1), 1, 50), d: Math.max(0, Math.min(60, num(x.jours, 0))) }));
        S.materiel = (j.materiel || []).filter(x => x && x.nom).slice(0, 100).map(x => { const g = fold(x.groupe).toUpperCase(); return { on: true, n: txt(x.nom, 100), q: lim(num(x.qte, 1), 1, 999), d: Math.max(0, Math.min(60, num(x.jours, 0))), g: GRP.includes(g) ? g : 'REGIE' }; });
        S.frais = (j.frais || []).filter(x => x && x.nom).slice(0, 40).map(x => ({ on: true, n: txt(x.nom, 100), q: lim(num(x.qte, 1), 1, 9999), u: txt(x.unite, 20) || 'forfait', p: x.prix != null && x.prix !== '' && num(x.prix, -1) >= 0 ? num(x.prix, 0) : null }));
        return S;
    }
    // ================= fenêtre =================
    let last = '', D = null;
    const $ = q => document.querySelector('#xdc ' + q);
    function form(err) {
        const w = XDECR.win('Partir d’un brief'), ai = XDECR.ready();
        $('.c').innerHTML = '<label class="l" for="xbr-q">Collez le brief du client, un mail ou vos notes</label><textarea id="xbr-q" style="min-height:190px" placeholder="ex : Captation de la convention annuelle de Helvia, 400 personnes, au Palais des congrès de Lyon le 12 mars. Plénière le matin, 3 intervenants et une table ronde. Diffusion en direct pour les équipes à distance, best-of de 3 minutes une semaine après."></textarea><div id="xdc-m" aria-live="polite">' + (err ? '<p class="err">' + esc(err) + '</p>' : '') + '</div>'
            + '<p><button type="button" data-f>Ouvrir un fichier…</button> <span class="d">PDF, Word ou texte</span><input type="file" hidden accept=".pdf,.docx,.txt,.md,text/plain,application/pdf"></p>'
            + '<p class="d">' + (ai ? 'Le brief part vers ' + esc(XAI.label()) + '. Retirez avant l’envoi ce qui doit rester confidentiel. Rien n’est créé sans votre accord.' : 'Il faut une IA connectée, avec votre propre compte. La connexion se fait une fois pour toute la suite.') + '</p>';
        $('footer').innerHTML = '<span class="sp"></span><button data-c>Annuler</button>' + (ai ? '<button class="go" data-go>Préparer le projet</button>' : '<button class="go" data-ai>Connecter une IA</button>');
        const q = $('#xbr-q'), fi = $('input[type=file]'); q.value = last; q.focus(); q.oninput = () => { last = q.value; }; $('[data-c]').onclick = w.close; $('[data-f]').onclick = () => fi.click();
        fi.onchange = async () => { const f = fi.files[0]; fi.value = ''; if (!f) return; const m = $('#xdc-m'); m.innerHTML = '<div class="wait"><i></i><span>Lecture de « ' + esc(f.name) + ' »…</span></div>'; try { const t = String(await XSCEN.readFile(f)).trim(); if (!t) throw new Error('Ce fichier ne contient pas de texte. Si c’est un scan, collez le texte à la main.'); q.value = last = t; m.innerHTML = ''; } catch (e) { m.innerHTML = '<p class="err">' + esc(e.message || e) + '</p>'; } };
        const g = $('[data-go]'); if (g) g.onclick = () => go(w); const a = $('[data-ai]'); if (a) a.onclick = () => XAI.openSettings(() => { if ($('#xbr-q')) form(); });
    }
    async function go(w) {
        const q = $('#xbr-q'), m = $('#xdc-m'); last = q.value.trim(); if (last.length < 30) { m.innerHTML = '<p class="err">Le brief est trop court pour préparer un projet : dites au moins quoi, où et quand.</p>'; q.focus(); return; }
        const me = new AbortController(), t0 = Date.now(); w.hold(me); m.innerHTML = '<div class="wait"><i></i><span>Lecture du brief…</span></div>'; q.disabled = $('[data-go]').disabled = $('[data-f]').disabled = true; $('[data-c]').textContent = 'Arrêter'; $('[data-c]').onclick = () => me.abort();
        const tm = setInterval(() => { const s = $('.wait span'); if (s) s.textContent = 'Préparation du projet… ' + Math.round((Date.now() - t0) / 1000) + ' s'; }, 1000);
        let err = '', R = null; try { const r = await XAI.ask(ask(last), { signal: me.signal, maxTokens: 16000, json: true }); let j; try { j = XAI.json(r); } catch (e) { throw new Error('La réponse de l’IA est incomplète. Relancez.'); } R = read(j || {}); if (!R.titre && !R.equipe.length && !R.materiel.length) throw new Error('L’IA n’a pas trouvé de projet dans ce texte.'); }
        catch (e) { err = e && e.name === 'AbortError' ? '' : (e && e.message || String(e)); }
        clearInterval(tm); w.hold(null); if (!$('.c')) return; if (R) { D = R; review(); } else form(err);
    }
    const SECS = () => { const n = D.jours.filter(d => d.on).length; return [
        ['planno', 'Planning', 'PLANNO', D.planning.map(x => ({ r: x, t: x.n, d: PH[x.ph] + ' · ' + (x.j < 0 ? 'J' + String(x.j).replace('-', '−') : 'J+' + x.j) + (x.ms ? ' · jalon' : x.d > 1 ? ' · ' + x.d + ' j' : '') })), 'Les jours de tournage s’ajoutent tout seuls.'],
        ['callsheeto', 'Feuilles de service', 'CALL SHEETO', D.jours.map((x, i) => ({ r: x, t: 'J' + (i + 1) + ' · ' + x.titre, d: x.t[0] + ' à ' + x.t[3] + ' · ' + plur(x.l.length, 'ligne') })), 'Équipe reprise par postes, noms à compléter.'],
        ['equipe', 'Équipe', 'DEVISO et CALL SHEETO', D.equipe.map(x => ({ r: x, t: (x.q > 1 ? x.q + ' × ' : '') + x.n, d: plur(x.d || n, 'jour') })), ''],
        ['matos', 'Matériel', 'MATOS et DEVISO', D.materiel.map(x => ({ r: x, t: (x.q > 1 ? x.q + ' × ' : '') + x.n, d: x.g.charAt(0) + x.g.slice(1).toLowerCase().replace('lumiere', 'umière').replace(/^umière/, 'Lumière') })), ''],
        ['deviso', 'Frais', 'DEVISO', D.frais.map(x => ({ r: x, t: (x.q > 1 ? x.q + ' × ' : '') + x.n, d: x.p != null ? x.p.toLocaleString('fr-FR') + ' € HT' : 'prix à saisir' })), 'Équipe et matériel prennent les tarifs de DEVISO, à vérifier.']]; };
    function review() {
        const w = XDECR.win('Votre projet, à valider', true, true), f = fiche(), busyP = !!(f && String(f.title || '').trim()), S = SECS();
        const fld = (k, l, v, ty) => '<label class="fl"><span>' + l + '</span><input data-v="' + k + '" type="' + (ty || 'text') + '" value="' + esc(v) + '"></label>';
        $('.c').innerHTML = '<style>#xdc .fg{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px 14px}#xdc .fl{display:flex;flex-direction:column;gap:4px;font-size:12.5px;color:var(--text-muted,#bbb)}#xdc .fl input,#xdc .fl select{min-height:36px;width:100%;box-sizing:border-box;font:14px system-ui,sans-serif;color:var(--text-main,#eee);background:var(--bg-input,#17171a);border:1px solid var(--border-color,#45454b);border-radius:8px;padding:6px 10px}#xdc .bs{display:grid;grid-template-columns:repeat(auto-fit,minmax(370px,1fr));gap:14px;align-items:start}#xdc details{border:1px solid var(--border-color,#45454b);border-radius:10px;padding:0 12px}#xdc details[open]{padding-bottom:8px}#xdc summary{display:flex;align-items:center;gap:8px;min-height:44px;cursor:pointer;font-weight:600;font-size:13.5px;list-style:none}#xdc summary::-webkit-details-marker{display:none}#xdc summary small{font-weight:400;color:var(--text-dim,#a5a5a5);margin-left:auto}#xdc summary::before{content:"";width:7px;height:7px;border-right:1.5px solid;border-bottom:1.5px solid;transform:rotate(-45deg);transition:transform .15s}#xdc details[open] summary::before{transform:rotate(45deg)}#xdc .tl{display:flex;flex-wrap:wrap;gap:8px 18px}#xdc .tl label{display:flex;gap:9px;align-items:center;min-height:32px;cursor:pointer}#xdc .tl em{font-style:normal;color:#ffb74d;font-size:12px}</style>'
            + (D.resume ? '<p>' + esc(D.resume) + '</p>' : '') + (D.manque.length ? '<div class="nt"><b>À demander au client</b><ul>' + D.manque.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul></div>' : '')
            + '<div class="fg">' + fld('titre', 'Nom du projet', D.titre) + '<label class="fl"><span>Type</span><select data-v="type">' + TYPES().map(t => '<option value="' + t[0] + '"' + (t[0] === D.type ? ' selected' : '') + '>' + esc(t[1].replace(/^\S+\s/, '')) + '</option>').join('') + '</select></label>' + fld('debut', 'Premier jour de tournage' + (D.debut ? '' : ' (absent du brief)'), D.debut, 'date') + fld('client', 'Client ou diffuseur', D.client) + fld('lieu', 'Lieu', D.lieu) + fld('adresse', 'Adresse', D.adresse) + '</div>'
            + '<div class="bs">' + S.map(([k, n, to, L, h], a) => '<details' + (a < 2 ? ' open' : '') + '><summary>' + n + ' <small>' + plur(L.length, 'ligne') + ' · ' + to + '</small></summary>' + (h ? '<p class="d" style="margin-bottom:6px">' + h + '</p>' : '') + (L.map((x, b) => '<label class="r"><input type="checkbox" checked data-k="' + a + '.' + b + '"><span>' + esc(x.t) + '</span><small>' + esc(x.d) + '</small></label>').join('') || '<p class="d">Rien dans le brief.</p>') + '</details>').join('') + '</div>'
            + '<div><p class="l" style="font-weight:600;margin-bottom:4px">Remplir</p><div class="tl">' + [['planno', 'PLANNO'], ['callsheeto', 'CALL SHEETO'], ['matos', 'MATOS'], ['deviso', 'DEVISO']].map(([k, n]) => '<label><input type="checkbox" data-t="' + k + '" checked> ' + n + '<em data-h="' + k + '"></em></label>').join('') + '</div></div><div id="xdc-m" aria-live="polite"></div>';
        $('footer').innerHTML = '<button data-b>Modifier le brief</button><span class="sp"></span>' + (busyP ? '<select aria-label="Destination"><option value="new">Dans un nouveau projet</option><option value="cur">Dans « ' + esc(f.title) + ' »</option></select>' : '') + '<button class="go" data-ok>Créer le projet</button>';
        document.querySelectorAll('#xdc [data-k]').forEach(c => c.onchange = () => { const [a, b] = c.dataset.k.split('.'); S[a][3][b].r.on = c.checked; });
        const sel = $('footer select'), dest = () => sel ? sel.value : 'cur', upd = () => { ['planno', 'callsheeto', 'deviso'].forEach(k => { const full = dest() === 'cur' && has(k), c = $('[data-t="' + k + '"]'); $('[data-h="' + k + '"]').textContent = full ? 'contient déjà des données, remplacées si coché' : ''; c.checked = !full; }); $('[data-ok]').textContent = dest() === 'cur' && busyP ? 'Compléter le projet' : 'Créer le projet'; }; if (sel) sel.onchange = upd; upd();
        $('[data-b]').onclick = () => form();
        $('[data-ok]').onclick = () => {
            document.querySelectorAll('#xdc [data-v]').forEach(i => { D[i.dataset.v] = i.value.trim(); }); const m = $('#xdc-m'), bad = (t, k) => { m.innerHTML = '<p class="err">' + t + '</p>'; $('[data-v="' + k + '"]').focus(); };
            if (!D.titre) return bad('Donnez un nom au projet.', 'titre'); if (!isD(D.debut)) return bad('Indiquez le premier jour de tournage : le planning et les feuilles de service en dépendent.', 'debut');
            if (!D.jours.some(d => d.on)) D.jours[0].on = true; D.tools = [...document.querySelectorAll('#xdc [data-t]:checked')].map(c => c.dataset.t);
            if (busyP && dest() === 'new') { // nouveau projet XIII : la proposition validée y est reprise après le changement de projet
                const n = XWS.create({ name: D.titre }); XWS.set(n.id, { fresh: 0 }); /* pas de guide de création par-dessus */ try { sessionStorage.setItem('xiii.brief.run', JSON.stringify({ ws: n.id, at: Date.now(), D })); } catch (e) { } w.close(); XWS.go(n.id); return; }
            run();
        };
        $('[data-v=titre]').focus();
    }
    // ================= création =================
    function profile() {
        const Js = D.jours.filter(d => d.on), n = Js.length, posts = D.equipe.filter(x => x.on), blank = nm => ({ name: nm, address: '', lat: null, lon: null, access: '', contact: '', phone: '' });
        const dept = r => { const f = fold(r); return /realis|scripte/.test(f) ? 'real' : /cadr|camera|image|vision|drone|dit/.test(f) ? 'image' : /son|mix|perch|audio/.test(f) ? 'son' : /electr|lumiere|eclair/.test(f) ? 'elec' : /machin/.test(f) ? 'machino' : /maquill|coiff/.test(f) ? 'hmc' : /regisseu|regie/.test(f) ? 'regie' : /mont|etalon|truqu/.test(f) ? 'post' : /product|direct/.test(f) ? 'prod' : 'autre'; };
        const crew = posts.flatMap(x => Array.from({ length: Math.min(x.q, 12) }, (_, i) => [dept(x.n), x.n + (x.q > 1 ? ' ' + (i + 1) : ''), '']));
        return { brief: 1, key: 'scen', ptype: D.type, icon: '', label: 'brief', title: D.titre, short: D.titre.slice(0, 30), client: D.client, prod: D.production, domain: '', nDays: n, dayTitles: Js.map(d => d.titre), times: Js.map(d => d.t),
            venue: Object.assign(blank(D.lieu || 'Lieu à définir'), { address: D.adresse }), base: null, park: null, cantine: null, loges: null, hosp: null, risks: [], crew: crew.length ? crew : [['prod', 'Direction de production', '']], cast: [], seqs: [], spots: [], cams: [], hotel: null,
            sched: Js.flatMap((d, i) => (d.l.length ? d.l : [{ h: d.t[0], q: 'Convocation' }, { h: d.t[1], q: 'Prêt à tourner' }].concat(d.t[2] ? [{ h: d.t[2], q: 'REPAS' }] : [], [{ h: d.t[3], q: 'Fin de journée' }])).map(x => [i, x.h || d.t[0], 1, '', 'decor', x.q, ''])),
            planno: D.planning.filter(x => x.on).map(x => [x.ph, x.n, x.j, x.d, x.ms ? 1 : 0, '']), eq: D.materiel.filter(x => x.on).map(x => [x.n, x.q, x.d || n]), posts: posts.map(x => [x.n, x.q, x.d || n]), fees: D.frais.filter(x => x.on).map(x => [x.n, x.q, x.u, x.p]) };
    }
    function toFiche(p) {
        const v = { title: D.titre, ptype: D.type, debut: D.debut, fin: add(D.debut, p.nDays - 1), lieu: D.lieu, adresse: D.adresse, client: D.client, production: D.production, duree: D.duree, synopsis: D.resume }; let f = fiche(); const T = XPROJET.TYPES.find(t => t[0] === D.type);
        if (!f) f = XPROJET.create(Object.assign({}, v, { team: [], tech: { cams: [] } })); if (!f) throw new Error('La fiche projet n’a pas pu être créée (mémoire du navigateur pleine ?).');
        const S = J('xiii.projets', {}), g = S.list.find(x => x.id === f.id); Object.keys(v).forEach(k => { if (v[k] && !String(g[k] || '').trim()) g[k] = v[k]; }); if (T && !g.genre) { g.genre = T[2]; g.dtype = T[3]; } g.updated = g.rev = Date.now(); if (!W('xiii.projets', S)) throw new Error('Mémoire du navigateur pleine.'); return g;
    }
    function toMatos(id) {
        const m = J('matosXIII.parc', null) || { v: 1, units: [], resas: [] }; m.pm = m.pm || {}; const pm = m.pm[id] = m.pm[id] || { items: [] }; let n = 0;
        D.materiel.filter(x => x.on).forEach(e => { if (pm.items.some(i => fold(i.name) === fold(e.n))) return; pm.items.push({ id: Math.random().toString(36).slice(2, 10), name: e.n, qty: e.q, grp: e.g, on: true, src: 'Brief' }); n++; }); W('matosXIII.parc', m); return n;
    }
    const URL = { planno: 'calendrier.html', callsheeto: 'callsheeto.html', deviso: 'deviso.html', matos: 'matos.html?v=proj' }, NOM = { planno: 'Planning (PLANNO)', callsheeto: 'Feuilles de service (CALL SHEETO)', deviso: 'Devis (DEVISO)', matos: 'Matériel (MATOS)' };
    async function run() {
        const w = XDECR.win('Création du projet', false, true), c = $('.c'), T = D.tools || []; $('[data-x]').disabled = true;
        c.innerHTML = '<ul style="list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px" aria-live="polite"></ul>'; const ul = $('ul'), li = t => { ul.insertAdjacentHTML('beforeend', '<li class="wait"><i></i><span>' + t + '</span></li>'); const e = ul.lastElementChild; return (ok, m) => { e.innerHTML = '<b aria-hidden="true" style="width:16px;text-align:center;color:' + (ok ? '#81c784' : '#ffb74d') + '">' + (ok ? '✓' : '!') + '</b><span>' + t + (m ? ' <span class="d">' + esc(m) + '</span>' : '') + '</span>'; }; };
        let f, ok = 0; const a = li('Fiche projet'); try { const p = profile(); f = toFiche(p); W('xiii.scen.profile', p); a(true, D.titre + ' · ' + frD(D.debut)); } catch (e) { a(false, e.message); $('[data-x]').disabled = false; $('footer').innerHTML = '<span class="sp"></span><button data-c>Fermer</button>'; $('[data-c]').onclick = w.close; return; }
        if (T.includes('matos')) { const b = li(NOM.matos), n = toMatos(f.id); b(true, plur(n, 'ligne ajoutée', 'lignes ajoutées')); ok++; }
        for (const k of ['planno', 'callsheeto', 'deviso'].filter(k => T.includes(k))) { const b = li(NOM[k]), r = await XMODELS.frame(k, 'scen'); b(r.ok, r.ok ? '' : r.msg || 'non rempli'); if (r.ok) ok++; }
        try { localStorage.removeItem('xiii.scen.profile'); if (!J('xiii.guide.' + f.id, null)) W('xiii.guide.' + f.id, { order: ['planno', 'deviso', 'callsheeto', 'matos'].filter(k => k !== 'matos' && T.includes(k)).concat(['packingo', 'dossier']), done: {}, at: Date.now(), type: D.type }); } catch (e) { }
        c.insertAdjacentHTML('beforeend', '<p>' + (ok === T.length ? 'Le projet est prêt.' : 'Le projet est créé, un outil n’a pas répondu : ouvrez-le pour le remplir à la main.') + ' <span class="d">Relisez les horaires, les quantités et les tarifs : ce sont des propositions.</span></p>' + (T.length ? '<div style="display:flex;gap:8px;flex-wrap:wrap">' + T.map(k => '<button data-u="' + URL[k] + '">' + NOM[k].replace(/ \(.*/, '') + '</button>').join('') + '</div>' : ''));
        const end = () => { w.close(); location.reload(); }; $('[data-x]').disabled = false; $('[data-x]').onclick = end; $('footer').innerHTML = '<span class="sp"></span><button class="go" data-c>Voir l’accueil du projet</button>'; $('[data-c]').onclick = end; $('[data-c]').focus();
        document.querySelectorAll('#xdc [data-u]').forEach(b => b.onclick = () => { location.href = b.dataset.u; }); last = ''; D = null;
    }
    // reprise après le passage dans un nouveau projet
    function resume() { let R = null; try { R = JSON.parse(sessionStorage.getItem('xiii.brief.run') || 'null'); if (R && (typeof XWS === 'undefined' || R.ws === XWS.id)) sessionStorage.removeItem('xiii.brief.run'); else R = null; } catch (e) { } if (R && Date.now() - R.at < 120000) { D = R.D; run(); } }
    const go0 = () => setTimeout(resume, 900); if (document.readyState === 'complete') go0(); else addEventListener('load', go0);
    return { open: () => form(), _run: d => { D = d; run(); }, read };
})();
