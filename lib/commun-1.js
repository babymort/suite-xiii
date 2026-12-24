// SUITE XIII — modules communs, lot 1. Sources : xiii-src/ (suite-errl.js, suite-scen.js, suite-digest.js, suite-dver.js, suite-aichat.js, suite-trad.js, suite-mcp.js)
/* suite-errl.js */ { try {
// =====================================================================
//  SUITE XIII — XERRL : 🩺 journal des erreurs visible par l'utilisateur
//  Chaque outil note ses erreurs JavaScript dans ce navigateur (50 dernières, doublons regroupés).
//  Démarrer › 🔔 Notifs : « 🩺 n erreur(s) récente(s) » → détail, copie du rapport, envoi en un clic dans 🐞 Bug & Suggestion.
//  (Le journal anonyme envoyé au serveur — XERR — reste inchangé.)
// =====================================================================
var XERRL = window.XERRL || (() => {
    const K = 'xiii.errl', APP = XIII_APP, MAIL = 'mlamotte@3is.fr';
    const J = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null || (d != null && typeof d === 'object' && (typeof v !== 'object' || Array.isArray(v) !== Array.isArray(d))) ? d : v; } catch (e) { return d; } };
    const W = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
    const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const clean = s => String(s || '').replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '‹e-mail›').replace(/\b0\d([ .]?\d\d){4}\b/g, '‹tél›').slice(0, 300);
    let n = 0;
    function note(msg, src, line, col, kind) {
        if (n++ > 20) return; msg = clean(msg); if (!msg || /ResizeObserver loop|Script error\.?$/i.test(msg)) return;
        const file = String(src || '').split(/[?#]/)[0].split('/').pop(), L = J(K, []), k = APP + '|' + msg + '|' + file + ':' + (line || 0), o = L.find(x => x.k === k);
        if (o) { o.n = (o.n || 1) + 1; o.ts = Date.now(); } else L.push({ k, app: APP, msg, at: file ? file + ':' + (line || 0) + (col ? ':' + col : '') : '', kind: kind || 'erreur', ts: Date.now(), n: 1 });
        L.sort((a, b) => b.ts - a.ts); W(K, L.slice(0, 50)); try { dispatchEvent(new Event('xiii-errl')); } catch (e) { }
    }
    if (!/[?&](xrun|xmodel|xvit)=/.test(location.search)) {
        addEventListener('error', e => { if (e && e.message) note(e.message, e.filename, e.lineno, e.colno); }, true);
        addEventListener('unhandledrejection', e => { const r = e && e.reason; const m = r && (r.message || (typeof r === 'string' ? r : '')); if (m && !/abort|NetworkError|Failed to fetch|Load failed/i.test(m)) note(m, r && r.stack && (/\((.*?):\d+:\d+\)/.exec(r.stack) || [])[1], (r && r.stack && /:(\d+):\d+\)/.exec(r.stack) || [])[1], 0, 'promesse'); });
    }
    const list = () => J(K, []), recent = () => list().filter(x => Date.now() - x.ts < 7 * 864e5);
    const nm = a => (typeof XLINKS !== 'undefined' && XLINKS.T[a] ? XLINKS.T[a][1] : String(a || '').toUpperCase());
    function report(L) {
        L = L || recent(); let v = ''; try { v = (document.querySelector('meta[name=xiii-version]') || {}).content || ''; } catch (e) { }
        const ua = navigator.userAgent, br = /Edg\//.test(ua) ? 'Edge' : /Chrome\//.test(ua) ? 'Chrome' : /Firefox\//.test(ua) ? 'Firefox' : /Safari\//.test(ua) ? 'Safari' : 'Navigateur', os = /Windows/.test(ua) ? 'Windows' : /Mac OS/.test(ua) ? 'macOS' : /Android/.test(ua) ? 'Android' : /iPhone|iPad/.test(ua) ? 'iOS' : /Linux/.test(ua) ? 'Linux' : '';
        return ['Bonjour,', '', '[Décrivez ici ce que vous faisiez quand le problème est arrivé]', '', '— Journal des erreurs (' + L.length + ') —'].concat(L.slice(0, 15).map(x => '• ' + new Date(x.ts).toLocaleString('fr-FR') + ' · ' + nm(x.app) + ' · ' + x.msg + (x.at ? ' (' + x.at + ')' : '') + (x.n > 1 ? ' ×' + x.n : '')),
            ['', 'Site : ' + location.host + ' · ' + br + ' / ' + os + ' · écran ' + screen.width + '×' + screen.height + (v ? ' · version ' + v : '')]).join('\n');
    }
    const mailto = L => 'mailto:' + MAIL + '?subject=' + encodeURIComponent('Bug & Suggestion de la suite XIII') + '&body=' + encodeURIComponent(report(L).slice(0, 1800));
    function open() {
        css(); const old = document.getElementById('xerl'); if (old) old.remove(); const L = list();
        document.body.insertAdjacentHTML('beforeend', '<div id="xerl" role="dialog" aria-modal="true" aria-label="Journal des erreurs"><div class="xel-b"><div class="xel-h"><b>🩺 Journal des erreurs</b><button class="xel-x" aria-label="Fermer">✕</button></div><div class="xel-c">' +
            (L.length ? '<p class="xel-n">Erreurs rencontrées par les outils dans ce navigateur (50 dernières, aucune donnée de projet). Envoyez-les en un clic : cela aide beaucoup à corriger.</p><div class="xel-l">' + L.map(x => '<div class="xel-i' + (Date.now() - x.ts < 864e5 ? ' new' : '') + '"><div><b>' + esc(nm(x.app)) + '</b><small>' + esc(new Date(x.ts).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })) + (x.n > 1 ? ' · ×' + x.n : '') + (x.kind === 'promesse' ? ' · asynchrone' : '') + '</small></div><code>' + esc(x.msg) + (x.at ? '<i>' + esc(x.at) + '</i>' : '') + '</code></div>').join('') + '</div>' +
                '<div class="xel-a"><a class="p" href="bug.html?app=' + esc(APP) + '">🐞 Envoyer dans Bug &amp; Suggestion</a><button data-cp>📋 Copier le rapport</button><button data-clr>🧹 Vider</button></div>' : '<div class="xel-ok"><b>✅ Aucune erreur enregistrée</b><span>Si un outil se comporte mal, 🐞 Bug &amp; Suggestion reste là pour le signaler.</span></div>') + '</div></div></div>');
        const o = document.getElementById('xerl'), close = () => o.remove(); o.querySelector('.xel-x').onclick = close; o.addEventListener('click', e => { if (e.target === o) close(); }); o.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
        const cp = o.querySelector('[data-cp]'); if (cp) cp.onclick = async () => { try { await navigator.clipboard.writeText(report(L)); cp.textContent = '✅ Copié'; } catch (e) { cp.textContent = 'Copie impossible'; } };
        const cl = o.querySelector('[data-clr]'); if (cl) cl.onclick = () => { if (!confirm('Vider le journal des erreurs de ce navigateur ?')) return; W(K, []); close(); try { dispatchEvent(new Event('xiii-errl')); } catch (e) { } };
    }
    function css() {
        if (document.getElementById('xel-css')) return; const s = document.createElement('style'); s.id = 'xel-css';
        s.textContent = '#xerl{position:fixed;inset:0;z-index:9992;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:14px;font:14px system-ui,sans-serif}.xel-b{background:var(--bg-panel,#252321);color:var(--text,#eee);border:1px solid rgba(240,179,120,.5);border-radius:14px;width:min(680px,100%);max-height:88vh;display:flex;flex-direction:column}.xel-h{display:flex;align-items:center;padding:12px 14px;border-bottom:1px solid var(--border-soft,#3a3633)}.xel-h b{font-size:16px}.xel-x{margin-left:auto;background:none;border:0;color:inherit;font-size:17px;cursor:pointer}.xel-c{overflow:auto;padding:12px 14px;display:flex;flex-direction:column;gap:10px}' +
            '.xel-n{margin:0;font-size:12.5px;color:var(--text-dim,#aaa)}.xel-l{display:flex;flex-direction:column;gap:6px}.xel-i{display:flex;gap:10px;padding:7px 10px;border-radius:9px;background:rgba(255,255,255,.04);border-left:3px solid #777}.xel-i.new{border-left-color:#e57373}.xel-i>div{flex:none;width:120px}.xel-i b{display:block;font-size:12.5px}.xel-i small{font-size:11px;color:var(--text-dim,#aaa)}.xel-i code{flex:1;min-width:0;font:12px ui-monospace,monospace;overflow-wrap:anywhere}.xel-i code i{display:block;font-style:normal;color:var(--text-dim,#999);font-size:11px}' +
            '.xel-a{display:flex;gap:8px;flex-wrap:wrap}.xel-a a,.xel-a button{font:600 13px system-ui,sans-serif;padding:8px 13px;border-radius:9px;border:1px solid var(--border-color,#45454b);background:transparent;color:inherit;cursor:pointer;text-decoration:none}.xel-a .p{background:#F0B378;color:#1a1a1a;border-color:#F0B378}.xel-ok{display:flex;flex-direction:column;gap:4px;padding:16px;border-radius:12px;background:rgba(102,187,106,.1);border:1px solid rgba(102,187,106,.4)}.xel-ok span{font-size:12.5px;color:var(--text-dim,#bbb)}';
        document.head.appendChild(s);
    }
    // 🐞 Bug & Suggestion (accueil) : le message part avec le journal des erreurs récentes
    // 🐞 Bug & Suggestion : page dédiée bug.html (le journal des erreurs y est proposé en pièce jointe)
    return { open, list, recent, report, note };
})();
// ZZ « Zéro plantage » : copie refusée par le navigateur (permission, page en arrière-plan) → ancienne méthode, sinon message clair ; plus d'erreur
(() => { try { const c = navigator.clipboard; if (!c || !c.writeText || c.__xz) return; const o = c.writeText.bind(c);
    const legacy = t => { try { const a = document.createElement('textarea'); a.value = t; a.setAttribute('readonly', ''); a.style.cssText = 'position:fixed;opacity:0;left:-999px;top:0'; document.body.appendChild(a); a.select(); const ok = document.execCommand('copy'); a.remove(); return ok; } catch (e) { return false; } };
    c.writeText = t => o(t).catch(() => { if (legacy(String(t == null ? '' : t))) return; setTimeout(() => { const m = '📋 Le navigateur a refusé la copie : sélectionnez le texte puis Ctrl + C.'; try { window.XM && XM.toast ? XM.toast(m, 5000) : console.warn(m); } catch (e) { } }, 300); });
    c.__xz = 1; } catch (e) { } })();

} catch (e) { setTimeout(function () { throw e; }); } }
/* suite-scen.js */ { try {
// =====================================================================
//  SUITE XIII — XSCEN : 📄 lecture de scénario / note d'intention
//  Déposez un scénario (PDF, Final Draft .fdx, Fountain, .docx, .txt) ou collez le texte : séquences (INT/EXT,
//  décor, jour/nuit, personnages), rôles (répliques, séquences), décors, besoins techniques repérés.
//  Puis ✨ pré-remplissage : DECOUP (découpage), CASTO (rôles à caster), REPERO (décors à repérer),
//  MATOS (matériel du projet) et la fiche projet ; en option STORYBOARDO, SCRIPTO, CALL SHEETO, PLANNO.
//  Avec une IA connectée : lecture enrichie (résumés, descriptions des rôles, besoins) ; sinon analyse locale.
// =====================================================================
var XSCEN = window.XSCEN || (() => {
    const J = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null || (d != null && typeof d === 'object' && (typeof v !== 'object' || Array.isArray(v) !== Array.isArray(d))) ? d : v; } catch (e) { return d; } };
    const W = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
    const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const fold = x => String(x || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
    const cap = s => { s = String(s || '').toLowerCase().replace(/(^|[\s'’(-])([a-zà-ÿ])/g, (m, a, b) => a + b.toUpperCase()); return s.replace(/\b(De|Du|Des|La|Le|Les|Et|D|L)\b/g, m => m.toLowerCase()).replace(/^./, c => c.toUpperCase()); };
    const say = m => { try { (window.toast || (() => { }))(m); } catch (e) { } };
    const uid = () => Math.random().toString(36).slice(2, 10);
    // ================= 1. lecture du fichier =================
    async function pdfText(buf) {
        const lib = await import('./_selftest_pdf/pdf.min.mjs'); lib.GlobalWorkerOptions.workerSrc = './_selftest_pdf/pdf.worker.min.mjs';
        const doc = await lib.getDocument({ data: buf }).promise, out = [];
        for (let i = 1; i <= doc.numPages; i++) { const pg = await doc.getPage(i), tc = await pg.getTextContent(), rows = [];
            tc.items.forEach(it => { if (!it.str) return; const y = Math.round(it.transform[5]), x = it.transform[4]; let r = rows.find(r => Math.abs(r.y - y) < 3); if (!r) rows.push(r = { y, it: [] }); r.it.push({ x, s: it.str, w: it.width || 0 }); });
            rows.sort((a, b) => b.y - a.y).forEach(r => { r.it.sort((a, b) => a.x - b.x); let line = '', end = null; r.it.forEach(t => { if (end != null && t.x - end > 2 && !/\s$/.test(line)) line += ' '; line += t.s; end = t.x + t.w; }); out.push({ s: line, x: r.it[0].x }); });
            out.push({ s: '', x: 0, page: i }); }
        // les noms de personnages sont centrés : on garde l'indentation pour aider la lecture
        const xs = out.filter(l => l.s.trim()).map(l => Math.round(l.x)), base = xs.length ? xs.sort((a, b) => a - b)[Math.floor(xs.length * .1)] : 0;
        return out.map(l => (l.s.trim() && l.x - base > 120 ? ' '.repeat(Math.min(30, Math.round((l.x - base) / 8))) : '') + l.s).join('\n');
    }
    async function docxText(buf) {
        if (!window.JSZip) await new Promise((ok, ko) => { const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js'; s.onload = ok; s.onerror = () => ko(new Error('Lecture .docx indisponible hors ligne : enregistrez en PDF ou .txt')); document.head.appendChild(s); });
        const z = await JSZip.loadAsync(buf), x = await z.file('word/document.xml').async('string');
        return x.replace(/<w:tab\/>/g, '\t').replace(/<\/w:p>/g, '\n').replace(/<w:br\/>/g, '\n').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'");
    }
    function fdxText(x) { // Final Draft : on reconstruit un texte « Fountain »
        const d = new DOMParser().parseFromString(x, 'text/xml'), out = [];
        d.querySelectorAll('Content > Paragraph, Paragraph').forEach(p => { if (p.closest('Paragraph') !== p && p.parentElement && p.parentElement.closest('Paragraph')) return; const t = p.getAttribute('Type') || '', s = [...p.querySelectorAll('Text')].map(n => n.textContent).join('').trim(); if (!s) return;
            if (t === 'Scene Heading') out.push('', s.toUpperCase(), ''); else if (t === 'Character') out.push('', ' '.repeat(20) + s.toUpperCase()); else if (t === 'Parenthetical') out.push(s); else if (t === 'Dialogue') out.push(s); else if (t === 'Transition') out.push('', s.toUpperCase(), ''); else out.push('', s); });
        return out.join('\n');
    }
    async function readFile(f) {
        const n = (f.name || '').toLowerCase();
        if (/\.pdf$/.test(n) || f.type === 'application/pdf') return pdfText(await f.arrayBuffer());
        if (/\.docx$/.test(n)) return docxText(await f.arrayBuffer());
        if (/\.fdx$/.test(n)) return fdxText(await f.text());
        if (/\.(doc|pages|odt|rtf)$/.test(n)) throw new Error('Format ' + n.split('.').pop().toUpperCase() + ' non lu : enregistrez le document en PDF ou en .docx');
        return f.text();
    }
    // ================= 2. analyse locale =================
    const MOM = { jour: 'Jour', day: 'Jour', matin: 'Jour', morning: 'Jour', midi: 'Jour', 'apres-midi': 'Jour', aube: 'Aube', dawn: 'Aube', soir: 'Soir', evening: 'Soir', crepuscule: 'Soir', dusk: 'Soir', nuit: 'Nuit', night: 'Nuit' };
    const HEAD = /^\s*(?:(?:seq(?:uence)?|séq(?:uence)?|sc(?:ene|ène)?)\.?\s*(\d+[a-z]?)\s*[-–—:.]?\s*)?(\d+[a-z]?[.)]?\s+)?(int\.?\s*\/\s*ext|ext\.?\s*\/\s*int|i\/e|int(?:erieur|érieur)?|ext(?:erieur|érieur)?)[.\s:-]+(.+?)\s*$/i;
    const TRANS = /^(fondu|enchain|enchaîn|coupe|cut to|fade|smash|dissolve|retour a|retour à|fin\b|the end|noir\b|ouverture|suite\b|continu)/i;
    const NOTCUE = /^(int|ext|plan|insert|flash|retour|fin|titre|carton|générique|generique|scene|séquence|sequence|noir|off|v\.?o|o\.?s|musique|bruit|silence|pause|ellipse|fondu|cut|fade|the end|continued|suite|more|page)\b/i;
    function splitHead(rest) {
        let lieu = rest, mom = '', m = /^(.*?)\s*[-–—]+\s*([^-–—]+?)\s*(?:[-–—]+\s*[^-–—]*)?$/.exec(rest);
        if (m && MOM[fold(m[2]).replace(/\s+/g, '-').replace(/\d+$/, '').trim()] !== undefined) { lieu = m[1]; mom = MOM[fold(m[2]).replace(/\s+/g, '-').replace(/\d+$/, '').trim()]; }
        else { const w = fold(rest).split(/[\s.,/–—-]+/).reverse().find(x => MOM[x]); if (w) { mom = MOM[w]; lieu = rest.replace(new RegExp('[\\s.,/–—-]*' + w + '.*$', 'i'), ''); } }
        lieu = lieu.replace(/\s+\d+[a-z]?$/i, '').replace(/[.\s–—-]+$/, '').trim();
        return { lieu: cap(lieu), mom: mom || 'Jour' };
    }
    function parse(text) {
        const L = String(text || '').replace(/\r/g, '').split('\n'), seqs = [], roles = {}; let cur = null, title = '', firstSeen = false;
        const isCue = (l, next) => { const raw = l.replace(/ /g, ' '), t = raw.trim().replace(/\s*\((v\.?o\.?|o\.?s\.?|off|hors champ|h\.?c\.?|cont'?d|suite|cont\.|in|voix off|au tel(e|é)phone)\)\s*$/i, '').replace(/\s*\(.*\)\s*$/, '').trim();
            if (!t || t.length > 32 || t.length < 2 || t !== t.toUpperCase() || !/[A-ZÀ-Ý]/.test(t) || /[.!?:;]$/.test(t) || /^\d+$/.test(t) || NOTCUE.test(t) || TRANS.test(t) || HEAD.test(t)) return null;
            if (!next || !next.trim() || next.trim() === next.trim().toUpperCase() && /[A-Z]{3}/.test(next)) return null; return t; };
        for (let i = 0; i < L.length; i++) { const l = L[i].replace(/ /g, ' '), t = l.trim(); if (!t) continue;
            const h = HEAD.exec(t);
            if (h && t === t.toUpperCase() || h && /^(int|ext)[.\s]/i.test(t) && t.length < 90) { const num = (h[1] || (h[2] || '').replace(/[.)\s]/g, '') || String(seqs.length + 1)); const ie = /\//.test(h[3]) || /^i\/e/i.test(h[3]) ? 'INT/EXT' : /^int/i.test(h[3]) ? 'INT' : 'EXT'; const { lieu, mom } = splitHead(h[4]);
                cur = { n: num, ie, lieu, mom, desc: '', roles: [], lines: 0, words: 0, txt: [] }; seqs.push(cur); firstSeen = true; continue; }
            if (!firstSeen) { if (!title && t.length < 80 && t === t.toUpperCase() && /[A-Z]{3}/.test(t) && !/^(scenario|scénario|ecrit|écrit|version|v\d|draft|par |by |note d|synopsis|traitement|continuit|bible|dossier|pitch|intention)/i.test(t)) title = cap(t); continue; }
            const next = (L.slice(i + 1).find(x => x.trim()) || ''), cue = isCue(l, next);
            if (cue) { const nm = cap(cue); const r = roles[nm] = roles[nm] || { nom: nm, rep: 0, seqs: [] }; r.rep++; if (cur && r.seqs.indexOf(cur.n) < 0) r.seqs.push(cur.n); if (cur && cur.roles.indexOf(nm) < 0) cur.roles.push(nm); continue; }
            if (cur) { cur.lines++; cur.words += t.split(/\s+/).length; if (cur.txt.length < 8 && !/^\(/.test(t)) cur.txt.push(t); }
        }
        seqs.forEach(s => { const a = s.txt.find(x => x.length > 20 && x !== x.toUpperCase()) || s.txt[0] || ''; s.desc = a.length > 170 ? a.slice(0, 167).replace(/\s+\S*$/, '') + '…' : a; s.pages = Math.max(1 / 8, Math.round((s.lines * 1.7 / 55) * 8) / 8); // lignes non vides ≈ 60 % d'une page de scénario
            // personnages cités en majuscules dans l'action (première apparition) : ajoutés aux rôles de la séquence
            s.txt.join(' ').replace(/\b([A-ZÀ-Ý][A-ZÀ-Ý'-]{2,}(?: [A-ZÀ-Ý][A-ZÀ-Ý'-]{2,})?)\b/g, (m0, n) => { const nm = cap(n); if (roles[nm] && s.roles.indexOf(nm) < 0) { s.roles.push(nm); if (roles[nm].seqs.indexOf(s.n) < 0) roles[nm].seqs.push(s.n); } }); delete s.txt; });
        const R = Object.values(roles).filter(r => r.rep >= 1).sort((a, b) => b.rep - a.rep);
        const lieux = {}; seqs.forEach(s => { const k = fold(s.lieu.replace(/\s*[-–—·,].*$/, '')) || fold(s.lieu); const o = lieux[k] = lieux[k] || { nom: s.lieu.replace(/\s*[-–—·,].*$/, '') || s.lieu, ie: new Set(), mom: new Set(), seqs: [], pages: 0 }; o.ie.add(s.ie); o.mom.add(s.mom); o.seqs.push(s.n); o.pages += s.pages; });
        const LX = Object.values(lieux).map(o => ({ nom: o.nom, ie: [...o.ie].join('/'), mom: [...o.mom].join(', '), seqs: o.seqs, pages: o.pages })).sort((a, b) => b.seqs.length - a.seqs.length);
        return { title, seqs, roles: R, lieux: LX, kind: seqs.length >= 2 ? 'scenario' : 'note', words: String(text).split(/\s+/).length };
    }
    // ================= 3. besoins techniques repérés dans le texte =================
    const NEEDS = [
        [/\bnuit\b/, s => s.ie !== 'INT' && s.mom === 'Nuit', 'Groupe électrogène silencieux', 'LUMIERE', 'Séquences extérieur nuit'],
        [/\bnuit\b/, s => s.ie !== 'INT' && s.mom === 'Nuit', 'Projecteur HMI 4 kW (nuit américaine / ambiance lune)', 'LUMIERE', 'Séquences extérieur nuit'],
        [/pluie|averse|orage|trempe|mouill/, null, 'Machine à pluie + rampes', 'GRIP', 'Pluie à l’image'],
        [/voiture|conduit|volant|taxi|camion|moto\b|route|autoroute|parking/, null, 'Travelling voiture (ventouses / hostess tray)', 'GRIP', 'Scènes en véhicule'],
        [/drone|vue aerienne|vue aérienne|survol|plan aerien|plan aérien/, null, 'Drone (télépilote + autorisation)', 'IMAGE', 'Plans aériens'],
        [/court|poursuit|fuit|s.enfuit|cavale|course|sprint|bagarre|se bat|combat/, null, 'Steadicam / stabilisateur', 'IMAGE', 'Action en mouvement'],
        [/mer\b|plage|piscine|riviere|rivière|lac\b|nage|plonge|sous l.eau|baignoire|bain\b/, null, 'Caisson étanche / protection pluie caméra', 'IMAGE', 'Eau à l’image'],
        [/fumee|fumée|brouillard|brume|vapeur/, null, 'Machine à fumée / brouillard', 'GRIP', 'Fumée ou brume'],
        [/feu\b|incendie|flamme|brule|brûle|cheminee|cheminée|bougie/, null, 'Extincteurs + pompier de plateau', 'REGIE', 'Feu à l’image'],
        [/arme|pistolet|revolver|fusil|couteau|tir\b|coup de feu/, null, 'Armes factices (armurier agréé)', 'REGIE', 'Armes à l’image'],
        [/concert|boite de nuit|boîte de nuit|bar\b|foule|fete|fête|mariage|manifestation|stade/, null, 'Micros HF supplémentaires (2) + ambiance', 'SON', 'Scènes de foule / bruyantes'],
        [/telephone|téléphone|portable|ecran|écran|ordinateur|television|télévision/, null, 'Écrans de jeu (incrustation / contenus à préparer)', 'REGIE', 'Écrans à l’image'],
        [/toit|falaise|echafaudage|échafaudage|balcon|vertige|grue/, null, 'Harnais et ligne de vie (EPI hauteur)', 'REGIE', 'Hauteur'],
        [/enfant|bebe|bébé|petit garcon|petit garçon|petite fille/, null, 'Loge enfant + autorisations DDETS', 'REGIE', 'Mineurs au tournage'],
        [/chien|chat\b|cheval|animal|animaux/, null, 'Dresseur animalier', 'REGIE', 'Animaux à l’image'],
        [/neige|givre|gel\b/, null, 'Neige artificielle', 'GRIP', 'Neige'],
        [/musique|chante|chanson|danse|piano|guitare/, null, 'Playback / enceinte de retour plateau', 'SON', 'Musique jouée à l’image']
    ];
    function needs(P) {
        const out = [], seen = {};
        P.seqs.forEach(s => { const t = fold(s.lieu + ' ' + s.desc + ' ' + s.mom + ' ' + s.ie); NEEDS.forEach(([re, ok, name, grp, why]) => { if ((ok ? ok(s) : re.test(t))) { const o = seen[name] = seen[name] || { name, grp, why, seqs: [] }; if (o.seqs.indexOf(s.n) < 0) o.seqs.push(s.n); } }); });
        return Object.values(seen).map(o => Object.assign(o, { qty: 1, on: true }));
    }
    // ================= 4. lecture par l'IA (facultative) =================
    async function ai(text, P) {
        const t = String(text).slice(0, 90000);
        const prompt = 'Tu es directeur de production. Lis ce ' + (P.kind === 'note' ? 'document (note d’intention ou synopsis)' : 'scénario') + ' et réponds UNIQUEMENT en JSON :\n' +
            '{"titre":"","genre":"fiction|doc|clip|pub|…","synopsis":"3 phrases","sequences":[{"n":"1","ie":"INT|EXT|INT/EXT","lieu":"","moment":"Jour|Nuit|Aube|Soir","resume":"une phrase","roles":["Prénom"],"pages":1}],' +
            '"roles":[{"nom":"","description":"âge, caractère, apparence en une phrase","genre":"f|m","importance":"principal|secondaire|silhouette|figuration","enfant":false}],' +
            '"lieux":[{"nom":"","description":"ce qu’il faut trouver au repérage","contraintes":""}],"materiel":[{"nom":"","grp":"IMAGE|SON|LUMIERE|GRIP|REGIE|CONSOMMABLES","qty":1,"raison":""}]}\n' +
            'Garde la numérotation du scénario. Si c’est une note d’intention sans séquences, propose les décors, les rôles et le matériel qu’elle implique, et laisse "sequences" vide.\n\nTEXTE :\n' + t;
        const r = await XAI.ask(prompt, { maxTokens: 8000, json: true }); return XAI.json(r);
    }
    function mergeAI(P, A) {
        if (!A) return P; if (A.titre && (!P.title || P.kind === 'note' || /note d|synopsis|intention|traitement/i.test(P.title))) P.title = A.titre; P.synopsis = A.synopsis || ''; P.genre = A.genre || '';
        if (Array.isArray(A.sequences) && A.sequences.length && (!P.seqs.length || A.sequences.length >= P.seqs.length * .7)) {
            const old = P.seqs; P.seqs = A.sequences.map((s, i) => { const o = old.find(x => String(x.n) === String(s.n)) || old[i] || {}; return { n: String(s.n || i + 1), ie: /\//.test(s.ie || '') ? 'INT/EXT' : /^int/i.test(s.ie || o.ie || '') ? 'INT' : 'EXT', lieu: s.lieu || o.lieu || '', mom: s.moment || o.mom || 'Jour', desc: s.resume || o.desc || '', roles: (s.roles || o.roles || []).map(cap), pages: +s.pages || o.pages || 1 }; }); }
        const R = {}; P.roles.forEach(r => R[fold(r.nom)] = r);
        (A.roles || []).forEach(r => { const k = fold(r.nom); const o = R[k] || (R[k] = { nom: cap(r.nom), rep: 0, seqs: P.seqs.filter(s => s.roles.some(x => fold(x) === k)).map(s => s.n) }); Object.assign(o, { desc: r.description || '', g: r.genre === 'f' ? 'f' : r.genre === 'm' ? 'm' : '', imp: r.importance || '', enfant: !!r.enfant }); });
        P.roles = Object.values(R).sort((a, b) => (b.rep - a.rep) || (b.seqs.length - a.seqs.length));
        (A.lieux || []).forEach(l => { const k = fold(l.nom), o = P.lieux.find(x => fold(x.nom) === k || fold(x.nom).indexOf(k) === 0 || k.indexOf(fold(x.nom)) === 0); if (o) Object.assign(o, { desc: l.description || '', contr: l.contraintes || '' }); else P.lieux.push({ nom: l.nom, ie: '', mom: '', seqs: [], pages: 0, desc: l.description || '', contr: l.contraintes || '' }); });
        P.needs = (P.needs || []).concat((A.materiel || []).filter(m => m && m.nom && !(P.needs || []).some(x => fold(x.name) === fold(m.nom))).map(m => ({ name: m.nom, grp: /^(IMAGE|SON|LUMIERE|GRIP|REGIE|CONSOMMABLES)$/.test(m.grp) ? m.grp : 'REGIE', qty: Math.max(1, +m.qty || 1), why: m.raison || '', seqs: [], on: true, ia: 1 })));
        P.ai = 1; return P;
    }
    // ================= 5. profil de pré-remplissage (moteur des exemples XMODELS) =================
    const fiche = () => { const s = J('xiii.projets', {}) || {}; return (s.list || []).find(x => x && x.id === s.active) || null; };
    function buildProfile(P, opt) {
        const M = window.XMODELS, f = fiche() || {}; if (!M || !M.profiles) throw new Error('Moteur des modèles indisponible');
        const base = JSON.parse(JSON.stringify(M.profiles[M.profiles[f.ptype] ? f.ptype : 'fiction']));
        const S = P.seqs.length ? P.seqs : [{ n: '1', ie: 'INT', lieu: (P.lieux[0] || {}).nom || 'Décor principal', mom: 'Jour', desc: P.synopsis || 'Séquence à écrire', roles: P.roles.slice(0, 3).map(r => r.nom), pages: 1 }];
        // jours de tournage : décors regroupés, environ 4 pages par jour, nuits à part ; ou dates de la fiche
        const nbF = f.debut && f.fin ? Math.round((new Date(f.fin) - new Date(f.debut)) / 864e5) + 1 : 0, tot = S.reduce((a, s) => a + (s.pages || 1), 0);
        const nDays = Math.max(1, Math.min(30, nbF || Math.ceil(tot / 4) || 1));
        const order = S.slice().sort((a, b) => (a.mom === 'Nuit') - (b.mom === 'Nuit') || fold(a.lieu).localeCompare(fold(b.lieu)) || (parseFloat(a.n) - parseFloat(b.n)));
        const per = tot / nDays; let d = 0, acc = 0; const dayOf = {};
        order.forEach(s => { if (acc >= per && d < nDays - 1) { d++; acc = 0; } dayOf[s.n] = d; acc += s.pages || 1; });
        const dayLieu = Array.from({ length: nDays }, (_, i) => { const L = order.filter(s => dayOf[s.n] === i).map(s => s.lieu); return L.length ? [...new Set(L)].slice(0, 2).join(' & ') + (order.some(s => dayOf[s.n] === i && s.mom === 'Nuit') ? ' — nuit' : '') : 'Jour ' + (i + 1); });
        const tDay = (base.times || [['08:00', '09:00', '13:00', '19:00']])[0], tNight = ['16:00', '17:30', '22:00', '04:00'];
        // plans par défaut : plan d'ensemble, un plan par personnage (champ / contrechamp), un insert
        const plans = s => { const R = s.roles.slice(0, 4), P0 = [['PG', 'face', '', '24 mm', 'Plan d’ensemble — ' + (s.desc || s.lieu), 6, '']];
            if (R.length === 2) P0.push(['2S', 'profil', '', '35 mm', R[0] + ' et ' + R[1], 5, ''], ['GP', '3q', '', '50 mm', R[0] + ' (champ)', 4, ''], ['GP', '3q', '', '50 mm', R[1] + ' (contrechamp)', 4, '']);
            else R.forEach(r => P0.push(['PR', '3q', '', '50 mm', r, 4, '']));
            P0.push(['INS', 'face', '', '100 mm', 'Insert / détail', 2, '']); return P0; };
        base.title = P.title || f.title || base.title; base.short = (P.title || f.title || base.short).slice(0, 30); base.nDays = nDays; base.dayTitles = dayLieu;
        base.times = dayLieu.map((_, i) => order.some(s => dayOf[s.n] === i && s.mom === 'Nuit') ? tNight : tDay);
        base.seqs = S.map(s => [String(s.n), s.ie === 'INT/EXT' ? 'INT' : s.ie, s.lieu, s.mom === 'Nuit' ? 'Nuit' : 'Jour', s.desc || '', s.roles.slice(), plans(s), dayOf[s.n] || 0]);
        const roles = P.roles.filter(r => opt.roles[r.nom] !== false);
        base.cast = roles.map(r => { const kind = r.enfant || /enfant|petit|petite|bebe|bébé|fillette|garcon|garçon/i.test(r.nom + ' ' + (r.desc || '')) ? 'enfant' : /figurant|passant|client|foule|silhouette/i.test(r.nom + ' ' + (r.imp || '')) ? 'figurant' : 'comedien';
            return ['À caster — ' + r.nom, r.nom, kind, 'casting', kind === 'figurant' ? 110 : kind === 'enfant' ? 180 : 350, 'jour', r.g || (/a$|e$/i.test(r.nom.split(' ')[0]) ? 'f' : 'm')]; });
        base.spots = P.lieux.filter(l => opt.lieux[l.nom] !== false).map((l, i) => [l.nom, '', '', '', null, null, i ? 'decor' : 'decor', 'avoir', [l.ie && l.ie + (l.mom ? ' · ' + l.mom : ''), l.seqs.length ? 'Séq. ' + l.seqs.join(', ') : '', l.desc || '', l.contr ? '⚠️ ' + l.contr : ''].filter(Boolean).join(' — '), 0]);
        // pas d'adresses ni de personnes inventées : lieux et équipe à compléter (la fiche projet reste prioritaire)
        const blank = n => ({ name: n, address: '', lat: null, lon: null, access: '', contact: '', phone: '' });
        base.venue = blank((P.lieux[0] || {}).nom || 'Décor principal'); base.base = blank('Base régie (à définir)'); base.park = blank('Parking (à définir)'); base.cantine = blank('Cantine (à définir)'); base.loges = blank('Loges (à définir)'); base.hosp = blank('Urgences les plus proches (à définir)');
        base.client = f.client || ''; base.prod = f.production || ''; base.domain = '';
        base.crew = (f.team || []).filter(m => m && (m.name || m.nom)).map(m => [m.dept || 'autre', m.role || 'Équipe', m.name || [m.prenom, m.nom].filter(Boolean).join(' ')]);
        [['real', 'Réalisation'], ['real', '1er assistant réalisation'], ['real', 'Scripte'], ['prod', 'Direction de production'], ['regie', 'Régie générale'], ['image', 'Chef opérateur'], ['son', 'Chef opérateur son'], ['elec', 'Chef électricien'], ['machino', 'Chef machiniste'], ['deco', 'Décoration'], ['cost', 'Costumes'], ['hmc', 'Maquillage']].forEach(([d, r]) => { if (!base.crew.some(c => fold(c[1]).indexOf(fold(r).split(' ')[0].slice(0, 6)) === 0)) base.crew.push([d, r, 'À définir (' + r + ')']); });
        base.risks = [...new Set((base.risks || []).filter(r => ({ nuit: S.some(s => s.mom === 'Nuit'), eau: (P.needs || []).some(n => /etanche|étanche/i.test(n.name)), vehicule: (P.needs || []).some(n => /voiture/i.test(n.name)), hauteur: (P.needs || []).some(n => /harnais/i.test(n.name)) })[r] !== false))];
        return base;
    }
    // ================= 6. application =================
    function frame(tool) { return window.XMODELS && XMODELS.frame ? XMODELS.frame(tool, 'scen') : Promise.resolve({ ok: false, msg: 'moteur indisponible' }); }
    function toMatos(P) {
        const L = (P.needs || []).filter(n => n.on); if (!L.length) return 0; const st = J('xiii.projets', {}) || {}, id = st.active || '_';
        const m = J('matosXIII.parc', null) || { v: 1, units: [], resas: [] }; m.pm = m.pm || {}; const pm = m.pm[id] = m.pm[id] || { items: [] }; let n = 0;
        L.forEach(e => { const x = pm.items.find(i => fold(i.name) === fold(e.name)); if (x) return; pm.items.push({ id: uid(), name: e.name, qty: e.qty || 1, grp: e.grp || 'REGIE', on: true, src: '📄 Scénario' + (e.seqs && e.seqs.length ? ' · séq. ' + e.seqs.slice(0, 8).join(', ') : '') + (e.why ? ' · ' + e.why : '') }); n++; });
        W('matosXIII.parc', m); return n;
    }
    function toFiche(P) {
        const st = J('xiii.projets', {}) || {}; let f = (st.list || []).find(x => x && x.id === st.active); if (!f) return 0; let n = 0;
        if (!f.title && P.title) { f.title = P.title; n++; } if (!f.ptype) { f.ptype = 'fiction'; n++; }
        f.locs = f.locs || []; P.lieux.forEach(l => { if (!f.locs.some(x => fold(x.name) === fold(l.nom))) { f.locs.push({ name: l.nom, address: '', note: [l.ie, l.mom, l.seqs.length ? 'séq. ' + l.seqs.join(', ') : ''].filter(Boolean).join(' · ') }); n++; } });
        if (P.synopsis && !f.synopsis) { f.synopsis = P.synopsis; n++; }
        f.rev = (f.rev || 0) + 1; W('xiii.projets', st); return n;
    }
    // ================= 7. interface =================
    let CUR = null;
    function open() {
        css(); if (document.getElementById('xsc')) return;
        document.body.insertAdjacentHTML('beforeend', '<div id="xsc" role="dialog" aria-modal="true" aria-label="Lecture de scénario"><div class="xsc-b"><div class="xsc-h"><b>📄 Lire un scénario ou une note d’intention</b><button class="xsc-x" aria-label="Fermer">✕</button></div><div class="xsc-c"></div></div></div>');
        const o = document.getElementById('xsc'), close = () => o.remove(); o.querySelector('.xsc-x').onclick = close; o.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
        step1();
    }
    function step1() {
        const c = document.querySelector('#xsc .xsc-c'), ai = typeof XAI !== 'undefined' && XAI.configured && XAI.configured();
        c.innerHTML = '<label class="xsc-drop" tabindex="0"><input type="file" accept=".pdf,.fdx,.fountain,.txt,.docx,.md,text/plain,application/pdf" hidden><b>Déposez le scénario ici</b><span>ou cliquez pour choisir · PDF, Final Draft (.fdx), Fountain, Word (.docx), texte</span></label>' +
            '<details class="xsc-paste"><summary>…ou collez le texte</summary><textarea rows="8" placeholder="1. INT. APPARTEMENT DE LÉA – NUIT&#10;&#10;Léa rentre, trempée.&#10;&#10;                    MAX&#10;          Tu rentres tard."></textarea><button class="xsc-go">Analyser le texte</button></details>' +
            '<p class="xsc-n">' + (ai ? '🤖 L’IA connectée (' + esc(XAI.label ? XAI.label() : '') + ') complétera la lecture : résumés, description des rôles, contraintes des décors, matériel.' : '🔎 Analyse locale (en-têtes INT./EXT., noms des personnages, mots-clés). <button class="xsc-lk" data-ai>Connecter une IA</button> pour une lecture plus fine et les notes d’intention.') + ' Le texte reste dans votre navigateur' + (ai ? ', sauf l’envoi à l’IA choisie' : '') + '.</p>';
        const inp = c.querySelector('input[type=file]'), drop = c.querySelector('.xsc-drop');
        const go = async (getText, name) => { c.innerHTML = '<p class="xsc-w">⏳ Lecture' + (name ? ' de « ' + esc(name) + ' »' : '') + '…</p>'; let txt; try { txt = await getText(); } catch (e) { c.innerHTML = '<p class="xsc-w">⚠️ ' + esc(e.message || e) + '</p><button class="xsc-back">← Réessayer</button>'; c.querySelector('.xsc-back').onclick = step1; return; } analyse(txt, name); };
        inp.onchange = () => { const f = inp.files[0]; if (f) go(() => readFile(f), f.name); };
        drop.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); inp.click(); } });
        ['dragover', 'dragenter'].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.add('on'); })); drop.addEventListener('dragleave', () => drop.classList.remove('on'));
        drop.addEventListener('drop', e => { e.preventDefault(); drop.classList.remove('on'); const f = e.dataTransfer.files[0]; if (f) go(() => readFile(f), f.name); });
        c.querySelector('.xsc-go').onclick = () => { const t = c.querySelector('textarea').value; if (t.trim()) go(async () => t, ''); };
        const a = c.querySelector('[data-ai]'); if (a) a.onclick = () => XAI.openSettings && XAI.openSettings();
    }
    async function analyse(txt, name) {
        const c = document.querySelector('#xsc .xsc-c'); if (!c) return; let P = parse(txt); P.needs = needs(P); P.file = name || '';
        if (!P.title && name) P.title = cap(name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').replace(/\b(v\d+|version.*|final|def)\b/gi, '').trim());
        if (typeof XAI !== 'undefined' && XAI.configured && XAI.configured()) { c.innerHTML = '<p class="xsc-w">🤖 Lecture par l’IA (' + P.seqs.length + XN(P.seqs.length, ' séquence(s) repérée(s) localement)… cela peut prendre une minute.</p>');
            try { P = mergeAI(P, await ai(txt, P)); } catch (e) { P.aiErr = e.message || String(e); } }
        if (!P.seqs.length && !P.roles.length && !P.lieux.length) { c.innerHTML = '<p class="xsc-w">🤔 Je n’ai trouvé ni séquence (en-têtes « INT. / EXT. »), ni personnage.' + (P.aiErr ? ' (IA : ' + esc(P.aiErr) + ')' : '') + '</p><p class="xsc-n">Pour une note d’intention ou un synopsis, connectez une IA : elle en déduit décors, rôles et matériel.</p><button class="xsc-back">← Recommencer</button>'; c.querySelector('.xsc-back').onclick = step1; return; }
        CUR = P; review();
    }
    function review() {
        const P = CUR, c = document.querySelector('#xsc .xsc-c'), f = fiche() || {}, nuit = P.seqs.filter(s => s.mom === 'Nuit').length, ext = P.seqs.filter(s => s.ie !== 'INT').length, pages = P.seqs.reduce((a, s) => a + (s.pages || 0), 0);
        const has = k => { try { const v = localStorage.getItem(k); return v && v.length > 80; } catch (e) { return false; } }, K = (window.XMODELS && XMODELS.keys) || {};
        const T = [['decoup', '✂️ DECOUP', 'découpage : une ligne par séquence + plans de base', 1], ['casto', '🎭 CASTO', 'un rôle par personnage, à caster', 1], ['repero', '📍 REPERO', 'un décor à repérer par lieu', 1], ['matos', '📦 MATOS', 'matériel repéré → « Matériel du projet » (ajout)', 1], ['fiche', '🎬 Fiche projet', 'titre, décors' + (P.synopsis ? ', synopsis' : '') + ' (ajout)', 1],
            ['storyboardo', '🖼️ STORYBOARDO', 'une case par plan', 0], ['scripto', '📝 SCRIPTO', 'séquences et plans pour la scripte', 0], ['callsheeto', '📋 CALL SHEETO', 'journées de tournage d’après les décors', 0], ['planno', '📅 PLANNO', 'planning prépa / tournage', 0]];
        c.innerHTML = '<div class="xsc-k"><div><b>' + esc(P.title || 'Sans titre') + '</b><span>' + (P.file ? esc(P.file) + ' · ' : '') + (P.kind === 'note' ? 'note d’intention / synopsis' : 'scénario') + (P.ai ? ' · 🤖 lu par l’IA' : ' · 🔎 analyse locale') + '</span></div>' +
            '<div><b>' + P.seqs.length + '</b><span>séquences</span></div><div><b>' + P.roles.length + '</b><span>rôles</span></div><div><b>' + P.lieux.length + '</b><span>décors</span></div><div><b>' + (pages ? Math.round(pages) : '—') + '</b><span>pages env.</span></div><div><b>' + ext + ' / ' + nuit + '</b><span>ext. / nuits</span></div></div>' +
            (P.aiErr ? '<p class="xsc-n">⚠️ IA indisponible (' + esc(P.aiErr) + ') : analyse locale seulement.</p>' : '') + (P.synopsis ? '<p class="xsc-syn">' + esc(P.synopsis) + '</p>' : '') +
            '<nav class="xsc-t"><button data-t="seq" class="on">🎬 Séquences</button><button data-t="rol">🎭 Rôles</button><button data-t="lie">📍 Décors</button><button data-t="mat">📦 Matériel</button><button data-t="go">✨ Pré-remplir</button></nav><div class="xsc-p"></div>';
        const p = c.querySelector('.xsc-p');
        const tabs = {
            seq: () => P.seqs.length ? '<table class="xsc-tb"><thead><tr><th>N°</th><th></th><th>Décor</th><th>Moment</th><th>Personnages</th><th>Résumé</th><th>Pages</th></tr></thead><tbody>' + P.seqs.map(s => '<tr><td>' + esc(s.n) + '</td><td>' + esc(s.ie) + '</td><td>' + esc(s.lieu) + '</td><td>' + (s.mom === 'Nuit' ? '🌙 ' : '') + esc(s.mom) + '</td><td>' + esc(s.roles.join(', ')) + '</td><td class="d">' + esc(s.desc) + '</td><td>' + (s.pages ? (Math.round(s.pages * 8) + '/8') : '') + '</td></tr>').join('') + '</tbody></table>' : '<p class="xsc-n">Pas de séquence (note d’intention) : DECOUP recevra une séquence de départ à compléter.</p>',
            rol: () => '<p class="xsc-n">Décochez les rôles à ne pas envoyer à CASTO (personnages cités une seule fois, voix off…).</p><table class="xsc-tb"><thead><tr><th></th><th>Rôle</th><th>Répliques</th><th>Séquences</th><th>Description</th></tr></thead><tbody>' + P.roles.map(r => '<tr><td><input type="checkbox" data-r="' + esc(r.nom) + '"' + (P.optR && P.optR[r.nom] === false ? '' : ' checked') + '></td><td><b>' + esc(r.nom) + '</b>' + (r.enfant ? ' 👶' : '') + '</td><td>' + (r.rep || '') + '</td><td>' + esc((r.seqs || []).join(', ')) + '</td><td class="d">' + esc(r.desc || r.imp || '') + '</td></tr>').join('') + '</tbody></table>',
            lie: () => '<table class="xsc-tb"><thead><tr><th></th><th>Décor</th><th>Int / ext</th><th>Moments</th><th>Séquences</th><th>À trouver</th></tr></thead><tbody>' + P.lieux.map(l => '<tr><td><input type="checkbox" data-l="' + esc(l.nom) + '"' + (P.optL && P.optL[l.nom] === false ? '' : ' checked') + '></td><td><b>' + esc(l.nom) + '</b></td><td>' + esc(l.ie) + '</td><td>' + esc(l.mom) + '</td><td>' + esc(l.seqs.join(', ')) + '</td><td class="d">' + esc([l.desc, l.contr].filter(Boolean).join(' · ')) + '</td></tr>').join('') + '</tbody></table>',
            mat: () => (P.needs.length ? '<p class="xsc-n">Repéré dans le texte : décochez ce qui ne sert pas. Ajouté au « Matériel du projet » de MATOS (rien n’est retiré).</p><table class="xsc-tb"><thead><tr><th></th><th>Matériel</th><th>Famille</th><th>Pourquoi</th><th>Séquences</th></tr></thead><tbody>' + P.needs.map((n, i) => '<tr><td><input type="checkbox" data-m="' + i + '"' + (n.on ? ' checked' : '') + '></td><td><b>' + esc(n.name) + '</b>' + (n.ia ? ' 🤖' : '') + '</td><td>' + esc(n.grp) + '</td><td class="d">' + esc(n.why) + '</td><td>' + esc((n.seqs || []).join(', ')) + '</td></tr>').join('') + '</tbody></table>' : '<p class="xsc-n">Aucun besoin particulier repéré (nuit extérieure, pluie, véhicule, drone, eau, foule, armes, hauteur, enfants, animaux…).</p>'),
            go: () => '<p class="xsc-n">Choisissez les outils à pré-remplir. ⚠️ Les outils marqués « remplace » reçoivent un nouveau contenu : l’ancien est gardé (↶ « Restaurer » dans le menu Exemple de l’outil).</p><div class="xsc-go2">' + T.map(([k, n, d, on]) => { const full = k === 'matos' || k === 'fiche' ? false : has(K[k] || ''); return '<label><input type="checkbox" data-o="' + k + '"' + ((P.optO ? P.optO[k] : on) ? ' checked' : '') + '><span><b>' + n + '</b><small>' + d + (full ? ' · <em>remplace le contenu actuel</em>' : k === 'matos' || k === 'fiche' ? '' : ' · outil vide') + '</small></span></label>'; }).join('') + '</div>' +
                '<p class="xsc-n">Jours de tournage : ' + (f.debut && f.fin ? 'dates de la fiche (' + esc(f.debut) + ' → ' + esc(f.fin) + ')' : 'estimés à ~4 pages par jour, décors regroupés, nuits à part') + '.</p><div class="xsc-a"><button class="xsc-run">✨ Pré-remplir</button><span class="xsc-st"></span></div><ol class="xsc-log"></ol>'
        };
        const sync = () => { P.optR = P.optR || {}; p.querySelectorAll('[data-r]').forEach(x => P.optR[x.dataset.r] = x.checked); P.optL = P.optL || {}; p.querySelectorAll('[data-l]').forEach(x => P.optL[x.dataset.l] = x.checked); p.querySelectorAll('[data-m]').forEach(x => P.needs[+x.dataset.m].on = x.checked); if (p.querySelector('[data-o]')) { P.optO = {}; p.querySelectorAll('[data-o]').forEach(x => P.optO[x.dataset.o] = x.checked); } };
        const show = t => { sync(); c.querySelectorAll('.xsc-t button').forEach(b => b.classList.toggle('on', b.dataset.t === t)); p.innerHTML = tabs[t](); p.querySelectorAll('input').forEach(x => x.onchange = sync); const r = p.querySelector('.xsc-run'); if (r) r.onclick = () => run(r); };
        c.querySelectorAll('.xsc-t button').forEach(b => b.onclick = () => show(b.dataset.t)); show('seq');
    }
    async function run(btn) {
        const P = CUR, p = document.querySelector('#xsc .xsc-p'), O = {}; p.querySelectorAll('[data-o]').forEach(x => O[x.dataset.o] = x.checked); P.optO = O;
        const log = p.querySelector('.xsc-log'), st = p.querySelector('.xsc-st'), add = (t, ok) => { log.insertAdjacentHTML('beforeend', '<li class="' + (ok === false ? 'ko' : ok === true ? 'ok' : '') + '">' + t + '</li>'); return log.lastElementChild; };
        btn.disabled = true; p.querySelectorAll('[data-o]').forEach(x => x.disabled = true);
        let prof; try { prof = buildProfile(P, { roles: P.optR || {}, lieux: P.optL || {} }); W('xiii.scen.profile', prof); W('xiii.scen.last', { at: Date.now(), title: P.title, seqs: P.seqs.length, roles: P.roles.length, lieux: P.lieux.length }); } catch (e) { add('⚠️ ' + esc(e.message || e), false); btn.disabled = false; return; }
        if (O.fiche) { const n = toFiche(P); add('🎬 Fiche projet : ' + (n ? n + XN(n, ' élément(s) ajouté(s)') : 'déjà à jour'), true); }
        if (O.matos) { const n = toMatos(P); add('📦 MATOS : ' + n + XN(n, ' ligne(s) ajoutée(s) au matériel du projet'), true); }
        const tools = ['decoup', 'casto', 'repero', 'storyboardo', 'scripto', 'callsheeto', 'planno'].filter(k => O[k]); let ok = 0;
        for (const k of tools) { const li = add('⏳ ' + (window.XLINKS && XLINKS.T[k] ? XLINKS.T[k][0] + ' ' + XLINKS.T[k][1] : k.toUpperCase()) + '…'); st.textContent = 'Pré-remplissage ' + (tools.indexOf(k) + 1) + ' / ' + tools.length + '…';
            const r = await frame(k); li.className = r.ok ? 'ok' : 'ko'; li.textContent = (r.ok ? '✅ ' : '⚠️ ') + li.textContent.replace(/^⏳ /, '').replace(/…$/, '') + (r.ok ? ' pré-rempli' : ' : ' + (r.msg || 'erreur')); if (r.ok) ok++; }
        st.textContent = '✅ Terminé'; const a = p.querySelector('.xsc-a'); a.insertAdjacentHTML('beforeend', tools.map(k => '<a class="xsc-op" href="' + (k === 'planno' ? 'calendrier.html' : k + '.html') + '">↗ ' + (window.XLINKS && XLINKS.T[k] ? XLINKS.T[k][1] : k) + '</a>').join('') + (O.matos ? '<a class="xsc-op" href="matos.html?v=proj">↗ MATOS</a>' : ''));
        try { if (typeof XHIST !== 'undefined') { } } catch (e) { }
    }
    function css() {
        if (document.getElementById('xsc-css')) return; const s = document.createElement('style'); s.id = 'xsc-css';
        s.textContent = '#xsc{position:fixed;inset:0;z-index:9991;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:14px;font:14px system-ui,sans-serif}.xsc-b{background:var(--bg-panel,#252321);color:var(--text,#eee);border:1px solid rgba(240,179,120,.5);border-radius:14px;width:min(1000px,100%);max-height:92vh;display:flex;flex-direction:column;box-shadow:0 14px 50px rgba(0,0,0,.5)}.xsc-h{display:flex;align-items:center;gap:10px;padding:12px 14px;border-bottom:1px solid var(--border-soft,#3a3633)}.xsc-h b{font-size:16px}.xsc-x{margin-left:auto;background:none;border:0;color:inherit;font-size:17px;cursor:pointer;padding:4px 8px}.xsc-c{overflow:auto;padding:14px;display:flex;flex-direction:column;gap:12px}' +
            '.xsc-drop{display:flex;flex-direction:column;align-items:center;gap:6px;padding:34px 16px;border:2px dashed rgba(240,179,120,.5);border-radius:14px;cursor:pointer;text-align:center}.xsc-drop.on,.xsc-drop:hover,.xsc-drop:focus{background:rgba(240,179,120,.08);outline:none}.xsc-drop b{font-size:16px}.xsc-drop span{font-size:12.5px;color:var(--text-dim,#aaa)}.xsc-paste summary{cursor:pointer;font-size:13px;color:var(--text-dim,#bbb)}.xsc-paste textarea{width:100%;box-sizing:border-box;margin:8px 0;font:12.5px ui-monospace,monospace;color:inherit;background:var(--bg-input,#17171a);border:1px solid var(--border-color,#45454b);border-radius:8px;padding:8px}' +
            '.xsc-n{margin:0;font-size:12.5px;color:var(--text-dim,#aaa);line-height:1.45}.xsc-w{margin:0;font-size:14px}.xsc-lk{background:none;border:0;color:#F0B378;text-decoration:underline;cursor:pointer;font:inherit;padding:0}.xsc-go,.xsc-run,.xsc-back{align-self:flex-start;padding:9px 16px;border-radius:10px;border:0;background:#F0B378;color:#1a1a1a;font-weight:700;cursor:pointer}.xsc-run:disabled{opacity:.5}' +
            '.xsc-k{display:flex;flex-wrap:wrap;gap:8px}.xsc-k>div{padding:8px 12px;border-radius:10px;background:rgba(255,255,255,.05);display:flex;flex-direction:column;min-width:80px}.xsc-k>div:first-child{flex:1;min-width:200px}.xsc-k b{font-size:17px}.xsc-k span{font-size:11.5px;color:var(--text-dim,#aaa)}.xsc-syn{margin:0;padding:8px 12px;border-left:3px solid #F0B378;font-size:13px;line-height:1.5}' +
            '.xsc-t{display:flex;gap:6px;flex-wrap:wrap}.xsc-t button{padding:7px 12px;border-radius:9px;border:1px solid var(--border-color,#45454b);background:transparent;color:inherit;font:600 13px system-ui,sans-serif;cursor:pointer}.xsc-t button.on{background:rgba(240,179,120,.18);border-color:rgba(240,179,120,.7)}.xsc-t button[data-t=go]{margin-left:auto;background:#F0B378;color:#1a1a1a;border-color:#F0B378}' +
            '.xsc-p{display:flex;flex-direction:column;gap:10px}.xsc-tb{border-collapse:collapse;font-size:12.5px;width:100%}.xsc-tb th,.xsc-tb td{padding:5px 7px;border-bottom:1px solid var(--border-soft,#333);text-align:left;vertical-align:top}.xsc-tb th{position:sticky;top:0;background:var(--bg-panel,#252321);font-weight:600;color:var(--text-dim,#bbb)}.xsc-tb td.d{color:var(--text-dim,#bbb);max-width:380px}.xsc-tb input{width:auto;margin:0}' +
            '.xsc-go2{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:8px}.xsc-go2 label{display:flex;gap:9px;align-items:flex-start;padding:9px 10px;border:1px solid var(--border-color,#45454b);border-radius:10px;cursor:pointer}.xsc-go2 input{width:auto;margin:3px 0 0}.xsc-go2 small{display:block;font-size:11.5px;color:var(--text-dim,#aaa);margin-top:2px}.xsc-go2 em{color:#ffb74d;font-style:normal}' +
            '.xsc-a{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.xsc-st{font-size:12.5px;font-weight:600}.xsc-op{font-size:12.5px;padding:6px 10px;border-radius:8px;border:1px solid rgba(240,179,120,.6);color:inherit;text-decoration:none}.xsc-log{margin:0;padding:0 0 0 18px;font-size:13px;display:flex;flex-direction:column;gap:3px}.xsc-log li.ok{color:#81c784}.xsc-log li.ko{color:#e57373}';
        document.head.appendChild(s);
    }
    return { open, parse, needs, buildProfile, readFile, _cur: () => CUR };
})();

} catch (e) { setTimeout(function () { throw e; }); } }
/* suite-digest.js */ { try {
// =====================================================================
//  SUITE XIII — XDIGEST : 📰 résumé de fin de journée — ce qui a changé dans le projet
//  Chaque jour, au premier passage dans un outil, la suite note un « point de départ » (quelques compteurs par outil).
//  Le soir, le résumé compare : séquences, talents, caisses, tâches faites…, enregistrements de l'équipe (journal du Drive),
//  messages et mentions, propositions de dates, incohérences, et ce qui est prévu demain.
//  Partage : copier, envoyer dans le chat de l'équipe, e-mail ; ✨ rédaction par l'IA connectée.
// =====================================================================
var XDIGEST = window.XDIGEST || (() => {
    const APP = XIII_APP;
    const J = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null || (d != null && typeof d === 'object' && (typeof v !== 'object' || Array.isArray(v) !== Array.isArray(d))) ? d : v; } catch (e) { return d; } };
    const W = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
    const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const pad = n => String(n).padStart(2, '0'), iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()), T0 = () => iso(new Date());
    const addD = (s, n) => { const d = new Date(s + 'T12:00'); d.setDate(d.getDate() + n); return iso(d); };
    const frL = s => { const x = new Date(s + 'T12:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }); return x.charAt(0).toUpperCase() + x.slice(1); };
    const hm = ts => new Date(ts).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    const nm = a => (typeof XLINKS !== 'undefined' && XLINKS.T[a] ? XLINKS.T[a][1] : String(a || '').toUpperCase()), ic = a => (typeof XLINKS !== 'undefined' && XLINKS.T[a] ? XLINKS.T[a][0] : '🧰');
    const cfg = () => { const c = J('xiii.drive', null); return c && c.url ? c : null; };
    const me = () => { const c = cfg(); return (c && c.me && c.me.name) || (J('xiii.deleg.me', {}) || {}).name || 'Master'; };
    async function api(a, p) { const c = cfg(); if (!c) return { ok: false, err: 'off' }; try { const r = await fetch(c.url, { method: 'POST', body: JSON.stringify(Object.assign({ a }, c.tok ? { tok: c.tok } : { code: c.code, by: me() }, p || {})), redirect: 'follow' }); return await r.json(); } catch (e) { return { ok: false, err: 'net' }; } }
    // ---------- compteurs par outil : [clé, outil, libellé, fonction(données) → nombre] ----------
    const len = x => Array.isArray(x) ? x.length : 0, sum = (L, f) => (L || []).reduce((a, x) => a + (f(x) || 0), 0);
    const M = [
        ['decoupXIII.project', 'decoup', [['séquence(s)', P => sum(P.tabs, t => len((t.items || []).filter(i => i.type === 'header')))], ['plan(s)', P => sum(P.tabs, t => len((t.items || []).filter(i => i.type !== 'header')))]]],
        ['castoXIII.project', 'casto', [['talent(s)', P => len(P.talents)], ['confirmé(s)', P => len((P.talents || []).filter(t => t.status === 'confirme'))], ['contrat(s) signé(s)', P => len((P.talents || []).filter(t => t.contrat === 'signed'))]]],
        ['reperoXIII.project', 'repero', [['lieu(x)', P => len(P.spots)], ['retenu(s)', P => len((P.spots || []).filter(s => s.status === 'retenu'))], ['photo(s)', P => sum(P.spots, s => len(s.photos))]]],
        ['callsheetoXIII.project', 'callsheeto', [['journée(s)', P => len(P.days)], ['convocation(s)', P => sum(P.days, d => len(d.crew))]]],
        ['transportoXIII.project', 'transporto', [['personne(s)', P => len(P.people)], ['navette(s)', P => len(P.trips)], ['trajet(s)', P => len(P.travels)]]],
        ['packingoXIII.project', 'packingo', [['caisse(s)', P => len(P.cases)], ['équipement(s)', P => sum(P.cases, c => sum(c.items, i => +i.qty || 1))]]],
        ['plannoXIII.project', 'planno', [['tâche(s)', P => len(P.tasks)], ['faite(s)', P => len((P.tasks || []).filter(t => t.status === 'done'))]]],
        ['planoXIII.project', 'plano', [['élément(s) sur le plan', P => sum(P.tabs, t => len(t.items))], ['projecteur(s)', P => sum(P.tabs, t => len((t.items || []).filter(i => i.kind === 'light')))]]],
        ['synoptique_projects', 'syno', [['équipement(s)', P => sum(P, t => len(t.nodes))], ['câble(s)', P => sum(P, t => len(t.connections))]]],
        ['lumoXIII.project', 'lumo', [['projecteur(s)', P => sum(P.fx, x => +x.qty || 1)]]],
        ['sonoXIII.project', 'sono', [['voie(s)', P => len(P.ch)], ['HF fréquencé(s)', P => len((P.hf || []).filter(h => String(h.f || '').trim()))]]],
        ['conducoXIII.project', 'conduco', [['élément(s)', P => sum(P.tabs, t => len(t.items))]]],
        ['storyboardoXIII.project', 'storyboardo', [['case(s)', P => sum(P.boards || P.tabs || [], b => len(b.panels || b.items || b.frames))]]],
        ['scriptoXIII.project', 'scripto', [['prise(s)', P => sum(P.days || P.tabs || [], d => len(d.takes || d.items))]]],
        ['ressourcoXIII.project', 'ressourco', [['document(s)', P => len(P.docs)], ['ligne(s)', P => sum(P.docs, d => len(d.rows))]]],
        ['devisoXIII.project', 'deviso', [['version(s) du devis', P => len(P.versions)]]],
        ['moodoXIII.project', 'moodo', [['élément(s)', P => sum(P.boards || P.tabs || [], b => len(b.items))]]],
        ['postoXIII.project', 'posto', [['version(s)', P => len(P.versions)], ['étape(s)', P => len(P.steps)]]]
    ];
    function metrics() {
        const o = {};
        M.forEach(([k, app, L]) => { let raw = null; try { raw = localStorage.getItem(k); } catch (e) { } if (!raw) return; let P; try { P = JSON.parse(raw); } catch (e) { return; }
            const v = {}; L.forEach(([lab, f]) => { try { const n = f(P); if (typeof n === 'number' && !isNaN(n)) v[lab] = n; } catch (e) { } }); o[app] = { v, h: raw.length, u: +(P.updated || P.ts || 0) || 0 }; });
        try { const m = J('matosXIII.parc', null), s = J('xiii.projets', {}) || {}, pm = m && m.pm && m.pm[s.active || '_']; if (pm) o.matos = { v: { 'matériel du projet': len(pm.items) }, h: JSON.stringify(pm).length }; } catch (e) { }
        try { if (typeof XCHECK !== 'undefined' && XCHECK.stats) { const st = XCHECK.stats(); if (st && st.n) o.check = { v: { 'tâche(s) de checklist faite(s)': st.done || 0 }, h: st.done || 0 }; } } catch (e) { }
        return o;
    }
    // point de départ du jour (au premier passage dans la suite ce jour-là)
    function snap() { const S = J('xiii.digest.snap', {}) || {}, t = T0(); if (S.date === t) return; W('xiii.digest.snap', { date: t, at: Date.now(), m: metrics(), prev: S.date ? { date: S.date, at: S.at, m: S.m } : null }); }
    // ---------- construction du résumé ----------
    async function build() {
        const S = J('xiii.digest.snap', {}) || {}, t = T0(), base = S.date === t ? S : { date: t, at: 0, m: {} }, now = metrics(), R = { tools: [], team: {}, chat: [], ments: [], polls: [], watch: [], tomorrow: [], since: base.at };
        const apps = new Set(Object.keys(now).concat(Object.keys(base.m || {})));
        apps.forEach(a => { const A = (base.m || {})[a] || { v: {}, h: 0 }, B = now[a] || { v: {}, h: 0 }, ch = [];
            Object.keys(B.v).forEach(l => { const d = (B.v[l] || 0) - ((A.v || {})[l] || 0); if (d) ch.push((d > 0 ? '+' : '') + d + ' ' + l); });
            if (ch.length || (A.h && B.h !== A.h)) R.tools.push({ app: a, ch, mod: !ch.length, tot: Object.keys(B.v).map(l => B.v[l] + ' ' + l).join(' · ') }); });
        const midnight = new Date(t + 'T00:00').getTime();
        if (cfg()) {
            const [lg, chat, mt, dp] = await Promise.all([api('log'), api('chat_list', { since: midnight }), api('ment_list'), api('dispo_list')]);
            if (lg.ok) (lg.log || []).filter(x => x.ts >= midnight && !/^(projet_cfg|kiosk_cfg|dossier_pub|auto)$/.test(x.app)).forEach(x => { const k = x.app; (R.team[x.by || '—'] = R.team[x.by || '—'] || {})[k] = ((R.team[x.by || '—'] || {})[k] || 0) + 1;
                const T = R.tools.find(z => z.app === k) || (R.tools.push({ app: k, ch: [], mod: true, tot: '' }), R.tools[R.tools.length - 1]); T.sums = T.sums || []; const s = String(x.sum || '').trim(); if (s && T.sums.indexOf(s) < 0 && T.sums.length < 4) T.sums.push(s); T.by = [...new Set((T.by || []).concat(x.by || []))]; });
            else R.driveErr = lg.err;
            if (chat.ok) R.chat = (chat.msgs || []).filter(m => m.ts >= midnight);
            if (mt.ok) R.ments = (mt.ments || []).filter(m => m.ts >= midnight);
            if (dp.ok) R.polls = (dp.polls || []).filter(p => p.status !== 'closed' || (p.chosen && p.chosen >= t));
        }
        try { if (typeof XCOH !== 'undefined') { const I = XCOH.run().filter(x => x.lvl === 'err'); if (I.length) R.watch.push(...I.slice(0, 5).map(x => '⛔ ' + nm(x.app) + ' : ' + x.t)); } } catch (e) { }
        try { if (typeof XCHECK !== 'undefined' && XCHECK.items) { const L = (XCHECK.items().list || []).filter(x => !x.done && !x.na && x.due && x.due <= addD(t, 1)); L.slice(0, 5).forEach(x => R.watch.push((x.due < t ? '⏰ En retard : ' : '📌 Échéance ' + (x.due === t ? 'aujourd’hui' : 'demain') + ' : ') + x.t)); } } catch (e) { }
        try { if (typeof XCALEV !== 'undefined') { const tm = addD(t, 1); R.tomorrow = XCALEV.events().filter(e => e.d0 <= tm && e.d1 >= tm && e.src !== 'dispo').slice(0, 10).map(e => (e.time ? e.time + ' · ' : '') + e.title); } } catch (e) { }
        R.tools.sort((a, b) => (b.ch.length - a.ch.length) || (b.sums ? b.sums.length : 0) - (a.sums ? a.sums.length : 0)); return R;
    }
    function toText(R, f) {
        const L = ['📰 ' + (f.title || 'Projet') + ' — résumé du ' + frL(T0()).toLowerCase(), ''];
        if (R.tools.length) { L.push('CE QUI A CHANGÉ'); R.tools.forEach(x => L.push('• ' + nm(x.app) + ' : ' + (x.ch.length ? x.ch.join(', ') : 'modifié') + (x.sums ? ' (' + x.sums.join(' ; ') + ')' : '') + (x.by && x.by.length ? ' — ' + x.by.join(', ') : ''))); L.push(''); }
        else L.push('Aucun changement dans les outils aujourd’hui.', '');
        const tm = Object.keys(R.team); if (tm.length) { L.push('ÉQUIPE'); tm.forEach(n => L.push('• ' + n + ' : ' + Object.keys(R.team[n]).map(nm).join(', '))); L.push(''); }
        if (R.chat.length) L.push('💬 ' + R.chat.length + XN(R.chat.length, ' message(s) dans le chat'), '');
        if (R.polls.length) { L.push('DATES'); R.polls.forEach(p => L.push('• ' + p.title + ' : ' + (p.status === 'closed' ? 'retenu le ' + p.chosen : Object.keys(p.votes || {}).length + XN(Object.keys(p.votes || {}).length, ' réponse(s)')))); L.push(''); }
        if (R.watch.length) { L.push('À SURVEILLER'); R.watch.forEach(w => L.push('• ' + w)); L.push(''); }
        if (R.tomorrow.length) { L.push('DEMAIN'); R.tomorrow.forEach(w => L.push('• ' + w)); }
        return L.join('\n').trim();
    }
    // ---------- interface ----------
    async function open() {
        css(); const old = document.getElementById('xdig'); if (old) old.remove(); const f = (() => { const s = J('xiii.projets', {}) || {}; return (s.list || []).find(x => x && x.id === s.active) || {}; })();
        document.body.insertAdjacentHTML('beforeend', '<div id="xdig" role="dialog" aria-modal="true" aria-label="Résumé du jour"><div class="xdg-b"><div class="xdg-h"><b>📰 Résumé du jour</b><span>' + esc(frL(T0())) + '</span><button class="xdg-x" aria-label="Fermer">✕</button></div><div class="xdg-c"><p class="xdg-n">⏳ Je rassemble ce qui a bougé…</p></div></div></div>');
        const o = document.getElementById('xdig'), close = () => o.remove(); o.querySelector('.xdg-x').onclick = close; o.addEventListener('click', e => { if (e.target === o) close(); }); o.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
        const R = await build(); if (!document.getElementById('xdig')) return; const c = o.querySelector('.xdg-c'), txt = toText(R, f), M2 = !cfg() || !!cfg().code, ai = typeof XAI !== 'undefined' && XAI.configured && XAI.configured();
        const sec = (t, body) => body ? '<section><h4>' + t + '</h4>' + body + '</section>' : '';
        c.innerHTML = '<p class="xdg-n">' + (R.since ? 'Depuis ' + hm(R.since) + ' (premier passage dans la suite aujourd’hui)' : 'Point de départ pris maintenant : les compteurs se compareront à partir de ce moment') + (cfg() ? ' · journal du Drive de toute l’équipe' + (R.driveErr ? ' (⚠️ ' + esc(R.driveErr) + ')' : '') : ' · Drive non relié : seulement cet appareil') + '.</p>' +
            sec('🔧 Ce qui a changé', R.tools.length ? R.tools.map(x => '<div class="xdg-r"><a href="' + (x.app === 'check' ? '#' : x.app === 'planno' ? 'calendrier.html' : x.app === 'matos' ? 'matos.html?v=proj' : x.app + '.html') + '" data-a="' + x.app + '">' + (x.app === 'check' ? '✅ Checklist' : ic(x.app) + ' ' + esc(nm(x.app))) + '</a><div><b>' + esc(x.ch.length ? x.ch.join(', ') : 'modifié') + '</b>' + (x.sums ? '<small>' + esc(x.sums.join(' · ')) + '</small>' : '') + (x.by && x.by.length ? '<small>par ' + esc(x.by.join(', ')) + '</small>' : '') + (x.tot ? '<small class="t">' + esc(x.tot) + '</small>' : '') + '</div></div>').join('') : '<p class="xdg-n">Aucun changement dans les outils aujourd’hui.</p>') +
            sec('👥 Qui a travaillé', Object.keys(R.team).map(n => '<div class="xdg-l">👤 <b>' + esc(n) + '</b> · ' + Object.keys(R.team[n]).map(a => esc(nm(a)) + (R.team[n][a] > 1 ? ' ×' + R.team[n][a] : '')).join(', ') + '</div>').join('')) +
            sec('💬 Échanges', (R.chat.length ? '<div class="xdg-l">' + R.chat.length + XN(R.chat.length, ' message(s) dans le chat · ') + esc([...new Set(R.chat.map(m => m.nom))].join(', ')) + '</div>' : '') + (R.ments.length ? '<div class="xdg-l">📣 ' + R.ments.length + XN(R.ments.length, ' mention(s) pour vous</div>') : '')) +
            sec('🗳️ Dates', R.polls.map(p => '<div class="xdg-l">' + (p.status === 'closed' ? '📅 ' : '🗳️ ') + esc(p.title) + ' · ' + (p.status === 'closed' ? 'retenu : ' + esc(p.chosen) : Object.keys(p.votes || {}).length + XN(Object.keys(p.votes || {}).length, ' réponse(s)')) + '</div>').join('')) +
            sec('⚠️ À surveiller', R.watch.map(w => '<div class="xdg-l">' + esc(w) + '</div>').join('')) +
            sec('📅 Demain', R.tomorrow.map(w => '<div class="xdg-l">' + esc(w) + '</div>').join('')) +
            '<div class="xdg-ai" hidden></div><div class="xdg-a"><button data-cp>📋 Copier</button>' + (cfg() && typeof XMENT !== 'undefined' ? '<button data-chat>💬 Envoyer dans le chat</button>' : '') + '<button data-mail>✉️ E-mail</button>' + (ai ? '<button data-ai class="p">✨ Rédiger avec l’IA</button>' : '') + '</div>';
        let out = txt; const say = m => { try { (window.toast || (() => { }))(m); } catch (e) { } };
        c.querySelector('[data-cp]').onclick = async () => { try { await navigator.clipboard.writeText(out); say('📋 Résumé copié'); } catch (e) { say('Copie impossible'); } };
        const ch = c.querySelector('[data-chat]'); if (ch) ch.onclick = async () => { ch.disabled = true; const r = await XMENT.chatSend(out.slice(0, 1900), null); ch.disabled = false; say(r.ok ? '💬 Résumé envoyé dans le chat' : '⚠️ ' + r.err); };
        c.querySelector('[data-mail]').onclick = () => { location.href = 'mailto:?subject=' + encodeURIComponent('📰 ' + (f.title || 'Projet') + ' — résumé du ' + frL(T0()).toLowerCase()) + '&body=' + encodeURIComponent(out.slice(0, 1800)); };
        const ab = c.querySelector('[data-ai]'); if (ab) ab.onclick = async () => { ab.disabled = true; ab.textContent = '⏳ Rédaction…'; const box = c.querySelector('.xdg-ai');
            try { const r = await XAI.ask('Tu es directeur de production. Rédige en français le résumé de fin de journée du projet audiovisuel « ' + (f.title || '') + ' » pour l’équipe, à partir de ces faits (n’invente rien, 120 mots maximum, ton clair et chaleureux, termine par les points d’attention et ce qui est prévu demain) :\n\n' + txt, { maxTokens: 900 }); out = String(r || '').trim(); box.hidden = false; box.innerHTML = '<h4>✨ Version rédigée</h4><p>' + esc(out).replace(/\n/g, '<br>') + '</p>'; ab.textContent = '✨ Rédigé'; }
            catch (e) { ab.disabled = false; ab.textContent = '✨ Rédiger avec l’IA'; say('⚠️ IA : ' + (e.message || e)); } };
        c.querySelectorAll('a[data-a="check"]').forEach(a => a.onclick = e => { e.preventDefault(); close(); try { XCHECK.open(); } catch (x) { } });
        if (!M2 && ch) ch.title = 'Envoie le résumé dans le chat de toute l’équipe';
    }
    // le soir, une seule fois : proposer le résumé
    function evening() { if (APP !== 'index') return; const h = new Date().getHours(), t = T0(); if (h < 18 || J('xiii.digest.shown', '') === t) return; W('xiii.digest.shown', t);
        const S = J('xiii.digest.snap', {}) || {}, ch = (() => { const n = metrics(), b = (S.date === t && S.m) || {}; return Object.keys(n).some(a => !b[a] || b[a].h !== n[a].h); })(); if (!ch && !cfg()) return;
        css(); document.body.insertAdjacentHTML('beforeend', '<div id="xdg-t"><span>📰 Le résumé de la journée est prêt</span><button data-o>Voir</button><button data-x aria-label="Fermer">✕</button></div>'); const b = document.getElementById('xdg-t');
        b.querySelector('[data-o]').onclick = () => { b.remove(); open(); }; b.querySelector('[data-x]').onclick = () => b.remove(); setTimeout(() => b && b.remove(), 30000); }
    function css() {
        if (document.getElementById('xdg-css')) return; const s = document.createElement('style'); s.id = 'xdg-css';
        s.textContent = '#xdig{position:fixed;inset:0;z-index:9991;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:14px;font:14px system-ui,sans-serif}.xdg-b{background:var(--bg-panel,#252321);color:var(--text,#eee);border:1px solid rgba(240,179,120,.5);border-radius:14px;width:min(720px,100%);max-height:90vh;display:flex;flex-direction:column;box-shadow:0 14px 50px rgba(0,0,0,.5)}.xdg-h{display:flex;align-items:baseline;gap:10px;padding:12px 14px;border-bottom:1px solid var(--border-soft,#3a3633)}.xdg-h b{font-size:16px}.xdg-h span{font-size:12.5px;color:var(--text-dim,#aaa)}.xdg-x{margin-left:auto;background:none;border:0;color:inherit;font-size:17px;cursor:pointer;padding:4px 8px}.xdg-c{overflow:auto;padding:12px 14px 14px;display:flex;flex-direction:column;gap:12px}' +
            '.xdg-n{margin:0;font-size:12.5px;color:var(--text-dim,#aaa)}.xdg-c section h4,.xdg-ai h4{margin:0 0 6px;font-size:13.5px}.xdg-r{display:flex;gap:10px;align-items:flex-start;padding:7px 9px;border-radius:9px;background:rgba(255,255,255,.04);margin-bottom:5px}.xdg-r a{flex:none;width:130px;font-weight:600;font-size:13px;color:#F0B378;text-decoration:none}.xdg-r div{flex:1;min-width:0}.xdg-r b{font-size:13px;display:block}.xdg-r small{display:block;font-size:11.5px;color:var(--text-dim,#aaa);margin-top:2px;overflow-wrap:anywhere}.xdg-r small.t{opacity:.75}.xdg-l{font-size:13px;padding:3px 0}' +
            '.xdg-ai{padding:10px 12px;border-left:3px solid #F0B378;background:rgba(240,179,120,.06);border-radius:0 9px 9px 0}.xdg-ai p{margin:0;font-size:13.5px;line-height:1.5}.xdg-a{display:flex;gap:8px;flex-wrap:wrap}.xdg-a button{padding:8px 13px;border-radius:9px;border:1px solid var(--border-color,#45454b);background:transparent;color:inherit;font:600 13px system-ui,sans-serif;cursor:pointer}.xdg-a button.p{background:#F0B378;color:#1a1a1a;border-color:#F0B378}.xdg-a button:disabled{opacity:.55}' +
            '#xdg-t{position:fixed;right:18px;bottom:18px;z-index:9990;display:flex;gap:8px;align-items:center;padding:10px 12px 10px 14px;border-radius:12px;background:var(--bg-panel,#252321);color:var(--text,#eee);border:1px solid rgba(240,179,120,.6);box-shadow:0 10px 30px rgba(0,0,0,.45);font:13.5px system-ui,sans-serif}#xdg-t button{padding:6px 11px;border-radius:8px;border:0;background:#F0B378;color:#1a1a1a;font-weight:700;cursor:pointer}#xdg-t button[data-x]{background:none;color:inherit;font-weight:400;padding:4px 6px}';
        document.head.appendChild(s);
    }
    if (!/[?&](xrun|xmodel|xvit)=/.test(location.search)) setTimeout(() => { try { snap(); evening(); } catch (e) { } }, 4000);
    return { open, build, metrics, toText, snap };
})();

} catch (e) { setTimeout(function () { throw e; }); } }
/* suite-dver.js */ { try {
// =====================================================================
//  SUITE XIII — XDVER : 🕰️ versions datées du Drive (☁️ Drive du projet › Versions datées)
//  Le script Drive (v22) garde une copie de chaque outil avant modification (au plus toutes les 20 min,
//  40 récentes puis une par jour sur 60 jours) dans le dossier « SUITE XIII — versions » du Drive du Master.
//  Ici : liste des versions, point de restauration à la demande, restauration (l'état actuel est gardé dans 🕘 Historique).
// =====================================================================
var XDVER = window.XDVER || (() => {
    const J = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null || (d != null && typeof d === 'object' && (typeof v !== 'object' || Array.isArray(v) !== Array.isArray(d))) ? d : v; } catch (e) { return d; } };
    const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const cfg = () => { const c = J('xiii.drive', null); return c && c.url ? c : null; };
    const me = () => { try { return XDRIVE.me(); } catch (e) { return 'Master'; } };
    async function api(a, p) { const c = cfg(); if (!c) return { ok: false, err: 'off' }; try { const r = await fetch(c.url, { method: 'POST', body: JSON.stringify(Object.assign({ a }, c.tok ? { tok: c.tok } : { code: c.code, by: me() }, p || {})), redirect: 'follow' }); return await r.json(); } catch (e) { return { ok: false, err: 'net' }; } }
    const fmt = ts => new Date(ts).toLocaleString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
    const kb = n => n > 1e6 ? (n / 1e6).toFixed(1) + ' Mo' : Math.max(1, Math.round(n / 1e3)) + ' Ko';
    const ERR = { action: 'Mettez à jour le script Drive (version 22, page Drive) pour les versions datées.', droit: 'Réservé aux personnes qui peuvent modifier cet outil.', forbidden: 'Cet outil ne vous est pas ouvert.', off: 'Drive non relié.', net: 'Drive injoignable.' };
    function open(app) {
        css(); const old = document.getElementById('xdv'); if (old) old.remove(); const nm = typeof XLINKS !== 'undefined' && XLINKS.T[app] ? XLINKS.T[app][1] : app.toUpperCase();
        document.body.insertAdjacentHTML('beforeend', '<div id="xdv" role="dialog" aria-modal="true" aria-label="Versions datées"><div class="xdv-b"><div class="xdv-h"><b>🕰️ Versions datées · ' + esc(nm) + '</b><button class="xdv-x" aria-label="Fermer">✕</button></div><div class="xdv-c"><p class="xdv-n">⏳ Lecture du Drive…</p></div></div></div>');
        const o = document.getElementById('xdv'), close = () => o.remove(); o.querySelector('.xdv-x').onclick = close; o.addEventListener('click', e => { if (e.target === o) close(); }); o.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
        draw(app);
    }
    async function draw(app) {
        const c = document.querySelector('#xdv .xdv-c'); if (!c) return; const r = await api('ver_list', { app }); if (!document.getElementById('xdv')) return;
        if (!r.ok) { c.innerHTML = '<p class="xdv-n">⚠️ ' + esc(ERR[r.err] || r.err) + '</p>'; return; }
        const L = (r.list || []).map(x => { let d = {}; try { d = JSON.parse(x.desc || '{}'); } catch (e) { } return Object.assign({}, x, d, { ts: d.ts || x.ts }); });
        c.innerHTML = '<p class="xdv-n">Le Drive garde une copie de l’outil avant chaque série de modifications (au plus toutes les 20 min) : 40 versions récentes, puis une par jour pendant 60 jours, dans le dossier « SUITE XIII : versions » du Drive du Master. Restaurer remplace l’outil pour toute l’équipe ; l’état actuel reste récupérable dans 🕘 Historique.</p>' +
            '<div class="xdv-a"><input id="xdv-lab" placeholder="Nom du point (ex. Version envoyée au client)" maxlength="60"><button id="xdv-now">📌 Créer un point de restauration</button></div>' +
            (L.length ? '<div class="xdv-l">' + L.map(x => '<div class="xdv-i"><div><b>' + esc(fmt(x.ts)) + '</b>' + (x.label ? ' <span class="pt">📌 ' + esc(x.label) + '</span>' : x.point ? ' <span class="pt">📌 point</span>' : '') + '<small>n° ' + esc(x.rev) + ' · ' + esc(x.by || '—') + ' · ' + kb(x.size) + '</small></div><button data-r="' + esc(x.id) + '" data-t="' + esc(fmt(x.ts)) + '">↺ Restaurer</button></div>').join('') + '</div>' : '<p class="xdv-n">Pas encore de version : la première sera créée à la prochaine modification de l’outil (ou créez un point maintenant).</p>');
        c.querySelector('#xdv-now').onclick = async e => { const b = e.target; b.disabled = true; b.textContent = '⏳…'; const r2 = await api('ver_now', { app, label: c.querySelector('#xdv-lab').value.trim() }); b.disabled = false; b.textContent = '📌 Créer un point de restauration'; if (!r2.ok) { say('⚠️ ' + (ERR[r2.err] || r2.err)); return; } say('📌 Point de restauration créé'); draw(app); };
        c.querySelectorAll('[data-r]').forEach(b => b.onclick = async () => {
            if (!confirm('Restaurer ' + app.toUpperCase() + ' dans son état du ' + b.dataset.t + ' ?\n\nL’outil sera remplacé pour toute l’équipe. L’état actuel reste récupérable dans 🕘 Historique (et dans ces versions).')) return;
            b.disabled = true; b.textContent = '⏳…'; const g = await api('ver_get', { app, id: b.dataset.r }); if (!g.ok || !g.v || !g.v.data) { b.disabled = false; b.textContent = '↺ Restaurer'; say('⚠️ ' + (ERR[g.err] || g.err || 'version illisible')); return; }
            let data = g.v.data; try { if (typeof XFILES !== 'undefined' && JSON.stringify(data).indexOf('xiiif:') > -1) data = await XFILES.unpack(data); } catch (e) { }
            try { if (typeof XHIST !== 'undefined' && XHIST.add) await XHIST.add('Avant restauration de la version Drive du ' + b.dataset.t, 'drive', false); } catch (e) { }
            document.getElementById('xdv').remove();
            if (typeof XDELEG !== 'undefined' && XDELEG.put) XDELEG.put(data, { m: '🕰️ Version du Drive du ' + b.dataset.t + ' restaurée : elle part au Drive pour toute l’équipe' });
            else { Object.keys(data).forEach(k => { try { localStorage.setItem(k, data[k]); } catch (e) { } }); location.reload(); }
        });
    }
    const say = m => { try { (window.toast || window.showToast || (() => { }))(m); } catch (e) { } };
    function css() {
        if (document.getElementById('xdv-css')) return; const s = document.createElement('style'); s.id = 'xdv-css';
        s.textContent = '#xdv{position:fixed;inset:0;z-index:10220;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:14px;font:13.5px/1.45 system-ui,sans-serif}.xdv-b{background:var(--bg-menu,#232327);color:var(--text-main,#eee);border:1px solid #4fa3e0;border-radius:12px;width:min(600px,100%);max-height:88vh;display:flex;flex-direction:column;box-shadow:0 18px 50px rgba(0,0,0,.6)}.xdv-h{display:flex;align-items:center;padding:12px 16px;border-bottom:1px solid var(--border-color,#3a3a40)}.xdv-h b{font-size:15px}.xdv-x{margin-left:auto;background:none;border:0;color:inherit;font-size:17px;cursor:pointer}.xdv-c{overflow:auto;padding:12px 16px;display:flex;flex-direction:column;gap:10px}' +
            '.xdv-n{margin:0;font-size:12.5px;color:var(--text-dim,#aaa)}.xdv-a{display:flex;gap:6px;flex-wrap:wrap}.xdv-a input{flex:1;min-width:180px;font:inherit;color:inherit;background:var(--bg-input,#17171a);border:1px solid var(--border-color,#45454b);border-radius:7px;padding:6px 9px}.xdv-c button{font:inherit;font-size:12.5px;padding:6px 11px;border-radius:8px;border:1px solid var(--border-color,#45454b);background:var(--bg-panel-alt,#2c2c31);color:inherit;cursor:pointer}' +
            '.xdv-l{display:flex;flex-direction:column;gap:5px}.xdv-i{display:flex;align-items:center;gap:10px;padding:7px 10px;border-radius:9px;background:rgba(255,255,255,.04)}.xdv-i div{flex:1;min-width:0}.xdv-i small{display:block;font-size:11.5px;color:var(--text-dim,#aaa)}.xdv-i .pt{font-size:11.5px;padding:1px 7px;border-radius:9px;background:rgba(79,163,224,.2)}';
        document.head.appendChild(s);
    }
    return { open };
})();

} catch (e) { setTimeout(function () { throw e; }); } }
/* suite-aichat.js */ { try {
// =====================================================================
//  SUITE XIII — XAIC : ✨ assistant IA (avec l'IA de l'utilisateur, ⚙️ › Intelligence artificielle)
//  Bouton « ✨ IA » dans la barre du haut (à droite du ＋ de l'outil) — visible seulement quand une IA est connectée.
//  Volet à droite : conversation gardée par projet XIII, contexte (outil ouvert, projet, date), copier une réponse.
//  Rien ne part tant que l'utilisateur n'envoie pas de message ; l'équipe n'est jamais envoyée si l'option est cochée.
// =====================================================================
var XAIC = window.XAIC || (() => {
    if (/[?&](xrun|xmodel|xvit|embed)=/.test(location.search)) return {};
    const APP = XIII_APP, J = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null || (d != null && typeof d === 'object' && (typeof v !== 'object' || Array.isArray(v) !== Array.isArray(d))) ? d : v; } catch (e) { return d; } }, W = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
    const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const ok = () => typeof XAI !== 'undefined' && XAI.configured && XAI.configured();
    function proj() { const s = J('xiii.projets', null) || {}, id = s.active || '_', L = s.list || s.projets || s.items || []; const p = Array.isArray(L) ? L.find(x => x && (x.id === id)) : (L[id] || null); return { id, title: (p && (p.title || p.name || p.titre)) || '' }; }
    const KEY = () => 'xiii.aichat.' + proj().id, msgs = () => J(KEY(), []), save = L => W(KEY(), L.slice(-60));
    const nm = () => (typeof XLINKS !== 'undefined' && XLINKS.T && XLINKS.T[APP] ? XLINKS.T[APP][1] : APP.toUpperCase());
    const SYS = 'Tu es l’assistant de SUITE XIII, une suite d’outils web pour la production audiovisuelle (tournage, direct, captation, post-production). Tu réponds en français, de façon concise et concrète, comme un régisseur / directeur de production expérimenté : préparation, feuilles de service, plans de tournage, matériel, devis, conventions collectives de l’audiovisuel, sécurité sur les plateaux. Quand c’est utile, indique quel outil XIII sert à quoi (PLANO plan de tournage et plateau, CALL SHEETO feuilles de service, CONDUCO conducteurs, DEVISO devis, MATOS matériel, CASTO casting, REPERO repérages, STORYBOARDO storyboard, PLANNO tâches, DOSSIER dossier de production, SYNO synoptiques…). Repères métier (France, à vérifier sur les textes en vigueur avant toute décision) : conventions collectives de la production audiovisuelle (IDCC 2642), des entreprises techniques au service de la création et de l’événement (IDCC 2717), de la production cinématographique (IDCC 3097), des prestataires techniques ; intermittents (annexes 8 et 10), DPAE avant la prise de poste, repos quotidien de 11 h consécutives sauf dérogations prévues par la convention, majorations des heures supplémentaires, de nuit, du dimanche et des jours fériés ; mineurs : autorisation préfectorale et horaires encadrés ; sécurité : plan de prévention, travail en hauteur et nacelles, électricité (habilitations, groupes électrogènes, prises 16 A / 32 A / P17), effets spéciaux, armes factices, véhicules et travellings, cascades, drones (catégorie, scénario, déclaration), météo et chaleur ; autorisations de tournage (mairie, préfecture de police à Paris, domaine public), assurances, carnet ATA à l’étranger. En direct et en captation : conducteur, régie, intercom, synoptique, redondances, temps de mise en place et de démontage. En post-production : dérushage, montage, étalonnage, mixage, sous-titres, livrables (PAD, normes de diffusion, loudness). Si tu n’es pas sûr d’un chiffre réglementaire, dis-le et indique où le vérifier (texte de la convention, Légifrance, URSSAF, CNC). Quand le contexte détaillé du projet ou de l’outil est fourni, appuie-toi dessus, chiffres compris, et signale ce qui manque ou paraît incohérent. Tu aides aussi à écrire les documents d’auteur et de production : note d’intention (pourquoi ce film, le regard, l’enjeu, la forme), note de réalisation (dispositif, image, lumière, son, montage, rythme, références), synopsis, logline, traitement, bible, présentation de l’équipe, lettres aux partenaires, dossiers CNC / régions / chaînes. Pour un texte à rédiger : si des éléments essentiels manquent (sujet, personnages, ton, durée, format, destinataire), pose d’abord 3 à 5 questions courtes ; sinon rédige directement un texte prêt à coller, à la première personne pour l’auteur, dans un français soigné et sans clichés, puis propose une variante plus courte.';
    const noCtx = () => !!J('xiii.aichat.noctx', false), rich = () => !noCtx() && !!J('xiii.aichat.rich', false);
    function fiche() {
        const s = J('xiii.projets', null) || {}, L = s.list || []; const p = Array.isArray(L) ? L.find(x => x && x.id === s.active) : null; if (!p) return '';
        const fr = d => d ? String(d).split('-').reverse().join('/') : '', f = [['genre', 'Genre'], ['production', 'Société de production'], ['client', 'Client / diffuseur'], ['diffusion', 'Diffusion'], ['duree', 'Durée'], ['lieu', 'Lieu principal']].filter(k => p[k[0]]).map(k => k[1] + ' : ' + String(p[k[0]]).slice(0, 120));
        if (p.debut) f.push('Tournage : ' + fr(p.debut) + (p.fin && p.fin !== p.debut ? ' → ' + fr(p.fin) : ''));
        return f.length ? 'Fiche projet — ' + f.join(' · ') + '.' : '';
    }
    // résumé du contenu de l'outil ouvert : quantités, intitulés, horaires — jamais de noms de personnes, téléphones ni adresses
    const SUM = {
        matos: () => { const L = PM.cur().items.filter(i => i.on !== false); return 'Matériel du projet (' + L.length + ' lignes) : ' + L.slice(0, 40).map(i => (i.qty > 1 ? i.qty + ' × ' : '') + i.name + ' [' + i.grp + ']').join(' ; '); },
        deviso: () => { const v = V(); let t = ''; try { const T = totals(); t = ' · total HT retenu ' + Math.round(T.R.ht) + ' €'; } catch (e) { }
            return 'Devis « ' + (v.name || '') + ' »' + t + '. Matériel : ' + v.eq.filter(e => e.on !== false && e.name).slice(0, 30).map(e => (e.qty > 1 ? e.qty + ' × ' : '') + e.name + (e.days ? ' (' + e.days + ' j)' : '')).join(' ; ') + '. Équipe (postes) : ' + v.crew.filter(c => c.on !== false).slice(0, 30).map(c => (c.qty > 1 ? c.qty + ' × ' : '') + (c.role || c.poste) + (c.days ? ' (' + c.days + ' j)' : '')).join(' ; ') + '. Frais : ' + v.fees.filter(f => f.on !== false && f.name).slice(0, 20).map(f => f.name).join(' ; ') + '.'; },
        callsheeto: () => { const d = D(), T = d.times || {}; const roles = {}; (d.crew || []).forEach(c => { const r = c.role || c.dept; if (r) roles[r] = (roles[r] || 0) + 1; });
            return 'Journée « ' + (d.name || '') + ' » du ' + String(d.date || '').split('-').reverse().join('/') + ' · convocation ' + (T.general || '?') + ' · PAT ' + (T.pat || '?') + ' · repas ' + (T.lunch || '?') + ' · fin ' + (T.wrap || '?') + '. Lieux : ' + (d.locations || []).map(l => l.name || l.type).filter(Boolean).join(', ') + '. Déroulé : ' + (d.schedule || []).slice(0, 30).map(x => (x.time || '') + ' ' + (x.ev ? x.desc : 'Séq. ' + (x.seq || '?') + ' ' + (x.ie || '') + ' ' + (x.desc || ''))).join(' ; ') + '. Équipe (postes, sans noms) : ' + Object.keys(roles).map(r => (roles[r] > 1 ? roles[r] + ' × ' : '') + r).join(', ') + '.'; },
        planno: () => { let f = window.XPLANNO_TASKS; if (typeof f !== 'function') { const fr = [...document.querySelectorAll('iframe')].find(x => /planno\.html/.test(x.src)); try { f = fr && fr.contentWindow.XPLANNO_TASKS; } catch (e) { } } const A = typeof f === 'function' ? f() : []; const L = A.filter(t => !t.done).sort((a, b) => String(a.start).localeCompare(String(b.start))); return 'Planning : ' + A.length + ' tâches, à venir : ' + L.slice(0, 25).map(t => t.name + ' (' + String(t.start || '').split('-').reverse().join('/') + (t.phase ? ', ' + t.phase : '') + ')').join(' ; ') + '.'; },
        storyboardo: () => 'Storyboard : ' + P.panels.length + ' plans — ' + P.panels.slice(0, 30).map((p, i) => (i + 1) + '. ' + (p.title || 'sans titre') + (p.action ? ' : ' + String(p.action).slice(0, 80) : '')).join(' ; ') + '.',
        plano: () => { const it = tab().items, c = {}; it.forEach(i => { const k = i.kind === 'obj' || i.kind === 'light' ? (i.name || i.ref) : i.kind; c[k] = (c[k] || 0) + 1; }); return 'Plan « ' + tab().name + ' » : ' + Object.keys(c).slice(0, 40).map(k => (c[k] > 1 ? c[k] + ' × ' : '') + k).join(', ') + '.'; }
    };
    SUM.calendrier = SUM.planno;
    function toolSum() { const f = SUM[APP]; if (!f) return ''; try { return String(f() || '').slice(0, 3000); } catch (e) { return ''; } }
    function ctx() { if (noCtx()) return 'Contexte : non communiqué par l’utilisateur.'; const p = proj(), d = new Date(); return 'Contexte : outil ouvert ' + nm() + (p.title ? ' · projet « ' + p.title + ' »' : '') + ' · ' + d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) + '.' + (rich() ? ['', fiche(), toolSum()].filter((x, i) => i === 0 || x).join('\n') : ''); }
    let busy = null, att = null, lastField = null, live = '', liveT = 0;
    document.addEventListener('focusin', e => { const t = e.target; if (t && !t.closest('#xaic') && (t.tagName === 'TEXTAREA' || (t.tagName === 'INPUT' && /^(text|search|)$/.test(t.type || '')) || t.isContentEditable)) lastField = t; }, true);
    function css() {
        if (document.getElementById('xaic-css')) return; const s = document.createElement('style'); s.id = 'xaic-css';
        s.textContent = '#xaic-btn{font:700 12.5px system-ui,sans-serif;padding:6px 11px;border-radius:9px;border:1px solid rgba(240,179,120,.6);background:linear-gradient(135deg,rgba(240,179,120,.25),rgba(240,179,120,.08));color:inherit;cursor:pointer;margin-left:6px}#xaic-btn.fl{position:fixed;right:18px;bottom:84px;z-index:9990;background:#2a2622;color:#f0b378}' +
            '#xaic{position:fixed;top:0;right:0;bottom:0;width:min(440px,100vw);z-index:10200;background:var(--bg-panel,#232120);color:var(--text-main,#eee);border-left:1px solid rgba(240,179,120,.45);box-shadow:-12px 0 40px rgba(0,0,0,.5);display:flex;flex-direction:column;font:13.5px/1.5 system-ui,sans-serif}#xaic header{display:flex;align-items:center;gap:8px;padding:12px 14px;border-bottom:1px solid rgba(255,255,255,.08)}#xaic header b{font-size:15px}#xaic header small{opacity:.6;font-size:11.5px;display:block}#xaic header button{background:none;border:0;color:inherit;font-size:16px;cursor:pointer;opacity:.8}' +
            '#xaic .l{flex:1;overflow:auto;padding:12px 14px;display:flex;flex-direction:column;gap:10px}#xaic .m{padding:9px 12px;border-radius:12px;white-space:pre-wrap;overflow-wrap:anywhere;max-width:92%}#xaic .u{align-self:flex-end;background:rgba(240,179,120,.18)}#xaic .a{align-self:flex-start;background:rgba(255,255,255,.05)}#xaic .a .cp{display:block;margin-top:6px;font-size:11.5px;opacity:.7;background:none;border:0;color:inherit;cursor:pointer;padding:0}#xaic .e{color:#ef9a9a}#xaic .h{opacity:.7;font-size:12.5px}' +
            '#xaic form{display:flex;gap:6px;padding:10px 12px;border-top:1px solid rgba(255,255,255,.08)}#xaic textarea{flex:1;resize:none;font:inherit;color:inherit;background:var(--bg-input,#17171a);border:1px solid rgba(255,255,255,.15);border-radius:9px;padding:8px 10px;min-height:42px;max-height:160px}#xaic form button{font:700 13px system-ui;padding:0 14px;border-radius:9px;border:0;background:#F0B378;color:#1a1a1a;cursor:pointer}#xaic .sg{display:flex;flex-wrap:wrap;gap:6px}#xaic .sg button{font:12px system-ui;padding:5px 9px;border-radius:14px;border:1px solid rgba(255,255,255,.18);background:none;color:inherit;cursor:pointer}';
        document.head.appendChild(s);
    }
    function mount() {
        css(); const has = document.getElementById('xaic-btn');
        if (!ok()) { if (has) has.remove(); return; } if (has) return;
        const b = document.createElement('button'); b.id = 'xaic-btn'; b.textContent = '✨ IA'; b.title = 'Assistant IA (' + (XAI.label ? XAI.label() : '') + ')'; b.onclick = toggle;
        // à droite du premier bouton ＋ de la barre du haut, sinon bouton flottant
        const plus = [...document.querySelectorAll('.top-bar button, #xb-tool button, header button')].find(x => /^\s*[＋+➕]/.test(x.textContent) || /➕/.test(x.innerHTML.slice(0, 200)));
        if (plus) plus.insertAdjacentElement('afterend', b); else { b.classList.add('fl'); document.body.appendChild(b); place(); addEventListener('resize', place); setInterval(place, 1500); }
    }
    // bouton flottant : entre ⚙️ (en bas) et 🐞 Bug & Suggestion (au-dessus), sans recouvrement
    function place() {
        const b = document.getElementById('xaic-btn'); if (!b || !b.classList.contains('fl')) return;
        const g = document.getElementById('xs-gear'), bug = document.getElementById('xbug-btn'), H = innerHeight;
        const R0 = e => ({ top: e.offsetTop, right: e.offsetLeft + e.offsetWidth }); // sans l'agrandissement au survol de ⚙️ (le bouton 🐞 ne bouge plus)
        if (g) { const r = R0(g); b.style.right = Math.max(8, innerWidth - r.right) + 'px'; b.style.bottom = (H - r.top + 10) + 'px'; }
        if (bug) { bug.style.removeProperty('bottom'); const rb = b.getBoundingClientRect(), g2 = g && R0(g); bug.style.bottom = (H - rb.top + 10) + 'px'; if (g2) bug.style.right = Math.max(8, innerWidth - g2.right) + 'px'; }
    }
    function toggle() { const o = document.getElementById('xaic'); if (o) { o.remove(); return; } open(); }
    function open() {
        const ex = document.getElementById('xaic'); if (ex) { const t = ex.querySelector('textarea'); if (t) t.focus(); return; }   // jamais deux volets ouverts
        css(); const p = proj();
        document.body.insertAdjacentHTML('beforeend', '<aside id="xaic" role="dialog" aria-label="Assistant IA"><header><div style="flex:1"><b>✨ Assistant XIII</b><small>' + esc(XAI.label ? XAI.label() : '') + (p.title ? ' · ' + esc(p.title) : '') + '</small></div>' + (ACT[APP] ? '<button data-act title="' + esc(ACT[APP].lab) + ' : l’IA propose, vous cochez et validez">🛠️</button>' : '') + '<button data-mcp title="🔌 Utiliser SUITE XIII depuis Claude.ai ou ChatGPT, avec votre abonnement (connecteur)">🔌</button>' + '<button data-gate title="🔀 Envoyer vers un autre outil : écrivez ce que vous voulez transmettre, l’IA choisit la bonne passerelle (champ vide : toutes les passerelles)">🔀</button>' + '<button data-clr title="Effacer la conversation de ce projet">🧹</button><button data-x title="Fermer">✕</button></header><div class="l"></div><div class="at" style="padding:0 12px;font-size:12px;opacity:.8"></div><label style="display:flex;gap:6px;align-items:center;padding:4px 12px 0;font-size:11.5px;opacity:.75" title="Seuls partent : votre message, la pièce jointe éventuelle et, si coché, le nom de l’outil, le titre du projet et la date. Jamais l’équipe, les contacts ni les données des outils."><input type="checkbox" data-ctx' + (noCtx() ? '' : ' checked') + '> Joindre le contexte (outil, titre du projet, date) · 🔒 jamais l’équipe ni les données</label><label style="display:flex;gap:6px;align-items:center;padding:2px 12px 0;font-size:11.5px;opacity:.75" title="Ajoute la fiche projet (genre, production, dates, lieu, durée) et un résumé de l’outil ouvert (lignes de devis, matériel, déroulé, tâches, plans…) pour des réponses chiffrées. Jamais de noms de personnes, téléphones, e-mails ni adresses."><input type="checkbox" data-rich' + (rich() ? ' checked' : '') + (noCtx() ? ' disabled' : '') + '> + fiche projet et contenu de l’outil (sans noms ni coordonnées)</label><form><label title="Joindre une photo, un croquis, un PDF (texte) ou un fichier texte (TXT, CSV, MD, JSON)" style="display:flex;align-items:center;cursor:pointer;font-size:18px">📎<input type="file" accept="image/*,.pdf,.txt,.csv,.md,.json,.srt,.html" hidden></label><textarea placeholder="Votre question… (Entrée pour envoyer, Maj+Entrée pour aller à la ligne)"></textarea><button>Envoyer</button></form></aside>');
        const o = document.getElementById('xaic'), ta = o.querySelector('textarea');
        o.querySelector('[data-ctx]').onchange = e => { W('xiii.aichat.noctx', !e.target.checked); const r = o.querySelector('[data-rich]'); if (r) { r.disabled = !e.target.checked; if (!e.target.checked) r.checked = false; } };
        o.querySelector('[data-rich]').onchange = e => W('xiii.aichat.rich', !!e.target.checked);
        o.querySelector('[data-x]').onclick = () => o.remove(); const ab = o.querySelector('[data-act]'); if (ab) ab.onclick = act; const gb = o.querySelector('[data-gate]'); if (gb) gb.onclick = gateAI; const mb = o.querySelector('[data-mcp]'); if (mb) mb.onclick = () => { try { XMCPC.open(); } catch (e) { } };
        o.querySelector('[data-clr]').onclick = () => { if (confirm('Effacer la conversation de ce projet ?')) { save([]); draw(); } };
        o.querySelector('form').onsubmit = e => { e.preventDefault(); send(ta.value); ta.value = ''; };
        ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(ta.value); ta.value = ''; } if (e.key === 'Escape') o.remove(); });
        o.querySelector('input[type=file]').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { att = await readAtt(f); } catch (x) { att = null; alert(x.message || x); } showAtt(); };
        draw(); showAtt(); setTimeout(() => ta.focus(), 50);
    }
    const WRI = [['📝 Note d’intention', 'Aide-moi à rédiger la note d’intention de mon projet. Pose-moi d’abord les questions nécessaires.'], ['🎬 Note de réalisation', 'Aide-moi à rédiger la note de réalisation (dispositif, image, son, montage). Pose-moi d’abord les questions nécessaires.'], ['📖 Synopsis', 'Aide-moi à écrire le synopsis (court et long) de mon projet.'], ['💡 Logline / pitch', 'Propose 5 loglines et un pitch de 3 phrases pour mon projet.'], ['✉️ Lettre partenaire', 'Aide-moi à écrire une lettre de présentation du projet à un partenaire (diffuseur, région, marque).']];
    const SUG = ['Prépare la liste des étapes de préparation de ce tournage', 'Quels postes prévoir pour une captation 3 caméras ?', 'Rappelle-moi les temps de repos entre deux journées', 'Aide-moi à rédiger le mot d’accueil de la feuille de service'];
    function draw() {
        const o = document.getElementById('xaic'); if (!o) return; const L = msgs(), box = o.querySelector('.l');
        box.innerHTML = (L.length ? '' : '<p class="h">Posez une question sur votre production : l’assistant connaît le métier et les outils XIII. Rien ne part avant votre envoi, et directement vers votre IA (pas de serveur XIII au milieu) ; seul le contexte coché en bas (outil ouvert, titre du projet, date) accompagne la question : jamais l’équipe, les contacts ni les données des outils.</p>' + (ACT[APP] ? '<p class="h" style="margin:8px 0 4px">Agir dans ' + esc(nm()) + ' :</p><div class="sg"><button data-act2>' + esc(ACT[APP].lab.replace(/^🛠️ /, '')) + '</button></div>' : '') + '<p class="h" style="margin:8px 0 4px">✍️ Écrire avec l’IA :</p><div class="sg">' + WRI.map(w => '<button data-w="' + esc(w[1]) + '">' + esc(w[0]) + '</button>').join('') + '</div><p class="h" style="margin:8px 0 4px">💬 Questions :</p><div class="sg">' + SUG.map(s => '<button>' + esc(s) + '</button>').join('') + '</div>') +
            L.map((m, i) => '<div class="m ' + (m.r === 'u' ? 'u' : 'a') + (m.err ? ' e' : '') + '">' + esc(m.t) + (m.r === 'u' && m.att ? '\n📎 ' + esc(m.att) : '') + (m.r === 'a' && !m.err ? '<span style="display:flex;gap:12px"><button class="cp" data-cp="' + i + '">📋 Copier</button><button class="cp" data-in="' + i + '" title="Insérer dans le dernier champ de texte utilisé de l’outil">↘️ Dans le champ</button></span>' : '') + '</div>').join('') + (busy ? (live ? '<div class="m a" id="xaic-live">' + esc(live) + '<span class="h"> ▍</span><span style="display:flex"><button class="cp" data-stop>⏹ Arrêter</button></span></div>' : '<div class="m a h">⏳ L’IA réfléchit… <button class="cp" data-stop>⏹ Arrêter</button></div>') : '');
        box.querySelectorAll('.sg button').forEach(b => b.onclick = () => b.dataset.act2 != null ? act() : send(b.dataset.w || b.textContent));
        box.querySelectorAll('[data-cp]').forEach(b => b.onclick = async () => { try { await navigator.clipboard.writeText(L[+b.dataset.cp].t); b.textContent = '✅ Copié'; } catch (e) { } });
        box.querySelectorAll('[data-in]').forEach(b => b.onclick = () => { const f = lastField, v = L[+b.dataset.in].t; if (!f || !document.contains(f)) { b.textContent = 'Cliquez d’abord dans un champ de l’outil'; return; } if (f.isContentEditable) f.focus(), document.execCommand('insertText', false, v); else { const a = f.selectionStart != null ? f.selectionStart : f.value.length; f.value = f.value.slice(0, a) + v + f.value.slice(f.selectionEnd != null ? f.selectionEnd : a); f.dispatchEvent(new Event('input', { bubbles: true })); f.dispatchEvent(new Event('change', { bubbles: true })); } b.textContent = '✅ Inséré'; });
        box.querySelectorAll('[data-stop]').forEach(b => b.onclick = () => { try { busy && busy.abort(); } catch (e) { } });
        box.scrollTop = box.scrollHeight;
    }
    async function send(t) {
        t = String(t || '').trim(); if (!t || busy) return;
        const IN = !att && intent(t); if (IN) { const M = msgs(); M.push({ r: 'u', t, ts: Date.now() }); save(M); draw(); gate(IN, null, '🔀 Passerelle correspondante'); return; }
        const L = msgs(), A = att; att = null; showAtt(); L.push({ r: 'u', t, ts: Date.now(), att: A ? A.name : '' }); save(L); busy = new AbortController(); draw();
        const hist = L.slice(-12, -1).map(m => (m.r === 'u' ? 'Utilisateur : ' : 'Assistant : ') + m.t).join('\n\n');
        const prompt = SYS + '\n\n' + ctx() + (hist ? '\n\nConversation précédente :\n' + hist : '') + (A && A.text ? '\n\nFichier joint « ' + A.name + ' » :\n' + A.text : '') + (A && A.image ? '\n\n(Une image est jointe : « ' + A.name + ' ».)' : '') + '\n\nUtilisateur : ' + t + '\n\nAssistant :';
        // ✍️ la réponse s'écrit au fur et à mesure (si le service le permet), sinon elle arrive d'un bloc
        live = ''; const onDelta = txt => { live = txt; if (liveT) return; liveT = requestAnimationFrame(() => { liveT = 0; const el = document.getElementById('xaic-live'), box = document.querySelector('#xaic .l'); if (el) { el.firstChild.textContent = live; if (box) box.scrollTop = box.scrollHeight; } else draw(); }); };
        let r; try { r = { r: 'a', t: String(await XAI.ask(prompt, Object.assign({ signal: busy.signal, maxTokens: 2000, onDelta }, A && A.image ? { image: A.image } : {})) || '').trim() || '(réponse vide)' }; } catch (e) { r = e && e.name === 'AbortError' ? (live ? { r: 'a', t: live + ' […]' } : { r: 'a', err: 1, t: '⏹ Réponse arrêtée.' }) : { r: 'a', err: 1, t: '⚠️ ' + (e && e.message || e) }; }
        live = ''; busy = null; const L2 = msgs(); L2.push(Object.assign(r, { ts: Date.now() })); save(L2); draw();
    }
    async function readAtt(f) {
        if (/^image\//.test(f.type)) {
            if (XAI.canSee && !XAI.canSee()) throw new Error('L’IA connectée ne lit pas les images : choisissez-en une autre dans ⚙️ › Intelligence artificielle.');
            const url = await new Promise((ok, ko) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = ko; r.readAsDataURL(f); });
            const im = await new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = url; }), k = Math.min(1, 1568 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
            c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
            return { name: f.name, image: { mediaType: 'image/jpeg', base64: c.toDataURL('image/jpeg', 0.85).split(',')[1] } };
        }
        if (/pdf$/i.test(f.type) || /\.pdf$/i.test(f.name)) {
            if (f.size > 15e6) throw new Error('PDF trop lourd (15 Mo maximum).');
            if (!window.pdfjsLib) await new Promise((ok, ko) => { const sc = document.createElement('script'); sc.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js'; sc.onload = ok; sc.onerror = () => ko(new Error('Lecteur PDF injoignable (connexion ?)')); document.head.appendChild(sc); });
            pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
            const doc = await pdfjsLib.getDocument({ data: new Uint8Array(await f.arrayBuffer()) }).promise; let out = '';
            for (let i = 1; i <= Math.min(doc.numPages, 40) && out.length < 60000; i++) { const c = await (await doc.getPage(i)).getTextContent(); out += '\n— page ' + i + ' —\n' + c.items.map(x => x.str + (x.hasEOL ? '\n' : ' ')).join(''); }
            if (!out.replace(/— page \d+ —|\s/g, '')) throw new Error('Ce PDF ne contient pas de texte (scan) : joignez plutôt une photo de la page.');
            return { name: f.name + ' (' + doc.numPages + ' p.)', text: out.slice(0, 60000) };
        }
        if (f.size > 400000) throw new Error('Fichier trop lourd (400 Ko maximum pour un texte).');
        return { name: f.name, text: (await f.text()).slice(0, 60000) };
    }
    function showAtt() { const d = document.querySelector('#xaic .at'); if (!d) return; d.innerHTML = att ? '📎 ' + esc(att.name) + ' <a href="#" style="color:inherit">✕</a>' : ''; const a = d.querySelector('a'); if (a) a.onclick = e => { e.preventDefault(); att = null; showAtt(); }; }

    // ---------- 🛠️ actions dans l'outil : l'IA propose, l'utilisateur coche et valide ----------
    const ACT = {
        planno: { lab: '🛠️ Créer des tâches dans PLANNO', ask: 'Propose les tâches de planning correspondant à la demande (préparation, repérages, tournage, post-production, livraison).',
            schema: '{"items":[{"name":"…","phase":"prepa|casting|reperage|tournage|post|livraison","start":"AAAA-MM-JJ","end":"AAAA-MM-JJ"}]}',
            row: x => x.name + (x.start ? ' · ' + x.start.split('-').reverse().join('/') + (x.end && x.end !== x.start ? ' → ' + x.end.split('-').reverse().join('/') : '') : '') + (x.phase ? ' · ' + x.phase : ''),
            apply(L) { let f = window.XPLANNO_AI; if (typeof f !== 'function') { const fr = [...document.querySelectorAll('iframe')].find(x => /planno\.html/.test(x.src)); try { f = fr && fr.contentWindow.XPLANNO_AI; } catch (e) { } } if (typeof f !== 'function') throw new Error('Ouvrez la vue Production (planning PLANNO) puis recommencez'); return f(L) + XN(f(L), ' tâche(s) ajoutée(s) au planning'); } },
        storyboardo: { lab: '🛠️ Créer des plans dans STORYBOARDO', ask: 'Découpe la demande en plans de storyboard (valeur de plan, action, dialogue éventuel).',
            schema: '{"items":[{"titre":"…","valeur":"Plan large|Plan moyen|Plan rapproché|Gros plan|…","action":"…","dialogue":"…"}]}',
            row: x => (x.titre ? x.titre + ' — ' : '') + (x.valeur ? '[' + x.valeur + '] ' : '') + (x.action || ''),
            apply(L) { const cur = PN(); let at = idx(cur); L.forEach(x => { const n = blankPanel({ seq: cur.seq }); if (x.titre) n.title = String(x.titre).slice(0, 80); n.action = [x.valeur, x.action].filter(Boolean).join(' — '); if (x.dialogue) n.dialogue = x.dialogue; P.panels.splice(++at, 0, n); }); dirty(); renderAll(); return L.length + XN(L.length, ' plan(s) ajouté(s) après le plan affiché'); } }
    };
    // feuille de service : déroulé horaire du jour affiché
    ACT.callsheeto = { max: 20, lab: '🛠️ Remplir le déroulé de la feuille de service', ask: 'Propose le déroulé horaire de la journée de tournage affichée (séquences à tourner et événements : prêt à tourner, mise en place, repas, déplacement, fin de journée), cohérent avec la demande, les horaires et les lieux du projet.',
        schema: '{"items":[{"heure":"HH:MM","type":"seq|event","seq":"n° de séquence","ie":"INT|EXT|INT/EXT","desc":"…","roles":"rôles présents","pages":"1 3/8"}]}',
        row: x => (x.heure || '--:--') + ' · ' + (x.type === 'event' ? '⏸ ' : '') + (x.seq ? 'Séq. ' + x.seq + ' ' : '') + (x.ie ? x.ie + ' ' : '') + (x.desc || '') + (x.roles ? ' (' + x.roles + ')' : ''),
        apply(L) { const d = D(); const hm = v => { const m = /^(\d{1,2})\s*[:h]\s*(\d{2})$/.exec(String(v || '').trim()); return m ? String(+m[1]).padStart(2, '0') + ':' + m[2] : ''; };
            L.forEach(x => { const t = hm(x.heure); if (x.type === 'event') d.schedule.push({ id: uid(), ev: true, time: t, desc: String(x.desc || 'PAUSE').toUpperCase().slice(0, 60) });
                else d.schedule.push({ id: uid(), ev: false, time: t, seq: String(x.seq || '').slice(0, 20), ie: /int\s*\/\s*ext/i.test(x.ie) ? 'INT/EXT' : /ext/i.test(x.ie) ? 'EXT' : /int/i.test(x.ie) ? 'INT' : '', loc: (typeof wxLoc === 'function' && wxLoc(d) || {}).id || '', desc: String(x.desc || '').slice(0, 300), roles: String(x.roles || '').slice(0, 200), pages: String(x.pages || '').slice(0, 12) }); });
            if (typeof setView === 'function' && typeof view !== 'undefined' && view !== 'edit') setView('edit'); if (typeof sortSched === 'function') sortSched(); else { refreshSched(); touch(); }
            return L.length + XN(L.length, ' ligne(s) ajoutée(s) au déroulé du jour affiché, triées par heure'); } };
    // MATOS : liste du matériel du projet actif
    ACT.matos = { max: 30, lab: '🛠️ Ajouter du matériel au projet (MATOS)', ask: () => 'Propose la liste du matériel à emporter pour la demande (caméras, optiques, son, lumière, machinerie, régie, consommables), avec des quantités réalistes. Groupe parmi : ' + (typeof PM !== 'undefined' ? PM.GRP.join(', ') : 'IMAGE, SON, LUMIERE, CONSOMMABLES, REGIE, GRIP') + '.',
        schema: '{"items":[{"nom":"…","qte":1,"groupe":"IMAGE"}]}',
        row: x => (x.qte > 1 ? x.qte + ' × ' : '') + (x.nom || '') + (x.groupe ? ' · ' + x.groupe : ''),
        apply(L) { if (typeof PM === 'undefined') throw new Error('MATOS pas encore prêt'); L.forEach(x => { const g = String(x.groupe || '').toUpperCase(); PM.add(String(x.nom || '').slice(0, 120), Math.max(1, Math.min(99, Math.round(+x.qte || 1))), PM.GRP.includes(g) ? g : PM.guess('', x.nom || ''), 'IA'); });
            try { dirty(); } catch (e) { } try { render(); } catch (e) { } return L.length + XN(L.length, ' ligne(s) ajoutée(s) au matériel du projet (sous « Matériel du projet »)'); } };
    // DEVISO : lignes de matériel, d'équipe et de frais dans la version affichée
    ACT.deviso = { max: 30, lab: '🛠️ Ajouter des lignes au devis (DEVISO)', ask: () => 'Propose les lignes de devis correspondant à la demande : matériel (avec catégorie), postes d’équipe (avec nombre et jours) et frais (transport, repas, hébergement, assurance…). Laisse "prix" vide si tu ne le connais pas : DEVISO applique ses tarifs (conventions collectives pour l’équipe). Postes disponibles (id = intitulé) : '
            + (typeof POSTES0 !== 'undefined' ? POSTES0.map(p => p[0] + ' = ' + p[1]).join(' ; ') : '') + '. Catégories de matériel (id = nom) : ' + (typeof ECATS !== 'undefined' ? ECATS.map(c => c[0] + ' = ' + c[1]).join(' ; ') : '') + '.',
        schema: '{"items":[{"type":"materiel|equipe|frais","nom":"…","poste":"id du poste (équipe)","cat":"id de catégorie (matériel)","qte":1,"jours":1,"prix":null}]}',
        row: x => ({ materiel: '🎥 ', equipe: '👥 ', frais: '🧾 ' }[x.type] || '• ') + (x.qte > 1 ? x.qte + ' × ' : '') + (x.nom || x.poste || '') + (x.jours ? ' · ' + x.jours + ' j' : '') + (x.prix ? ' · ' + x.prix + ' € HT' : ''),
        apply(L) { const v = V(), n = { eq: 0, crew: 0, fees: 0 }, q = x => Math.max(1, Math.min(999, Math.round(+x.qte || 1))), dj = x => (+x.jours > 0 ? Math.min(365, +x.jours) : null), pr = x => (x.prix != null && x.prix !== '' && isFinite(+x.prix) && +x.prix >= 0 ? Math.round(+x.prix * 100) / 100 : null);
            L.forEach(x => {
                if (x.type === 'equipe') { const p = posteOf(String(x.poste || '')); const c = { id: uid(), on: true, name: '', role: String(x.nom || p.name || '').slice(0, 80), poste: p.id, dept: p.dept, mode: p.mode, qty: q(x) }; if (dj(x)) c.days = dj(x); if (pr(x) != null) c.rate = pr(x); v.crew.push(c); n.crew++; }
                else if (x.type === 'frais') { const f = { id: uid(), on: true, name: String(x.nom || '').slice(0, 120), qty: q(x), unit: 'forfait' }; if (pr(x) != null) f.price = pr(x); v.fees.push(f); n.fees++; }
                else { const cats = typeof ECATS !== 'undefined' ? ECATS.map(c => c[0]) : []; const e = newEq({ name: String(x.nom || '').slice(0, 120), qty: q(x), cat: cats.includes(x.cat) ? x.cat : 'div' }); if (dj(x)) e.days = dj(x); if (pr(x) != null) e.price = pr(x); v.eq.push(e); n.eq++; }
            });
            dirty(); renderContent(); renderStats(); renderTabs();
            return [n.eq && n.eq + ' matériel', n.crew && n.crew + XN(n.crew, ' poste(s) d’équipe'), n.fees && n.fees + ' frais'].filter(Boolean).join(', ') + XN([n.eq && n.eq + ' matériel', n.crew && n.crew + XN(n.crew, ' poste(s) d’équipe'), n.fees && n.fees + ' frais'].filter(Boolean).join(', '), ' ajouté(s) à la version « ') + (v.name || 'affichée') + ' » : à vérifier : prix vides = tarifs DEVISO'; } };
    ACT.calendrier = ACT.planno;
    // SYNO, PLANO, CONDUCO : la phrase part dans la fenêtre « Créer avec l'IA » de l'outil (proposition complète, à cocher avant ajout)
    [['syno', 'un synoptique'], ['plano', 'un plan'], ['conduco', 'un conducteur']].forEach(([a, n]) => { ACT[a] = { lab: 'Créer ' + n + ' à partir de votre phrase', run: t => { const o = document.getElementById('xaic'); if (o) o.remove(); XDECR.open(t, true); } }; });
    // ---------- 🔀 passerelles depuis le volet : ce que cet outil peut envoyer, et l'IA qui dit lesquelles servent ----------
    const PAPP = APP === 'calendrier' ? 'planno' : APP;
    function links() { try { return typeof XLINKS !== 'undefined' ? XLINKS.from(PAPP).filter((x, i, a) => a.findIndex(y => y[1] === x[1]) === i) : []; } catch (e) { return []; } }
    const tname = t => { const T = typeof XLINKS !== 'undefined' ? XLINKS.T : {}; return T[t] ? T[t][0] + ' ' + T[t][1] : t.toUpperCase(); };
    function gate(L, why, title) {
        const box = document.querySelector('#xaic .l'); if (!box) return; document.querySelectorAll('#xaic-gate').forEach(x => x.remove());
        if (!L.length) { box.insertAdjacentHTML('beforeend', '<div class="m a h" id="xaic-gate">Cet outil n’a pas de passerelle vers un autre outil.</div>'); return; }
        box.insertAdjacentHTML('beforeend', '<div class="m a" id="xaic-gate"><b>' + esc(title || '🔀 Envoyer vers un autre outil') + '</b>' + L.map(x => '<div style="display:flex;gap:8px;align-items:flex-start;margin-top:7px;white-space:normal"><button class="cp" data-go="' + esc(x[1]) + '" style="opacity:1;font-weight:700;flex:none">' + esc(tname(x[1])) + ' ↗</button><span>' + esc(x[2]) + (why && why[x[1]] ? '<br><i>💡 ' + esc(why[x[1]]) + '</i>' : '') + '</span></div>').join('')
            + '<div style="margin-top:8px;display:flex;gap:8px"><button class="cp" data-all>Toutes les passerelles…</button><button class="cp" data-no>Fermer</button></div></div>');
        const g = document.getElementById('xaic-gate'); box.scrollTop = box.scrollHeight;
        g.querySelector('[data-no]').onclick = () => g.remove();
        g.querySelector('[data-all]').onclick = () => { try { XGATE.open(); } catch (e) { } };
        g.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { const t = b.dataset.go; const L2 = msgs(); L2.push({ r: 'a', t: '🔀 Passerelle vers ' + tname(t) + ' lancée : suivez les indications de l’outil (l’outil d’arrivée propose l’intégration, rien n’est remplacé sans votre accord).', ts: Date.now() }); save(L2); draw();
            try { if (typeof XGATE !== 'undefined' && XGATE.go) XGATE.go(t); else location.href = t + '.html'; } catch (e) { location.href = t + '.html'; } });
    }
    async function gateAI() {
        const L = links(); if (!L.length || busy) { gate(L); return; } const ta = document.querySelector('#xaic textarea'), t = (ta && ta.value || '').trim(); if (ta) ta.value = '';
        if (!t) { gate(L); return; }
        const M = msgs(); M.push({ r: 'u', t: '🔀 ' + t, ts: Date.now() }); save(M); busy = new AbortController(); draw();
        const prompt = SYS + '\n\n' + ctx() + '\n\nPasserelles disponibles depuis cet outil (id = ce qui passe) :\n' + L.map(x => x[1] + ' = ' + x[2]).join('\n') + '\n\nL’utilisateur demande : ' + t + '\n\nChoisis les passerelles utiles (3 au plus, la plus utile d’abord) et dis en une phrase pourquoi. Réponds UNIQUEMENT par un JSON {"items":[{"id":"…","pourquoi":"…"}]} ({"items":[]} si aucune ne convient).';
        let R = null, err = ''; try { R = (XAI.json(await XAI.ask(prompt, { signal: busy.signal, maxTokens: 800, json: true })).items || []); } catch (e) { err = e && e.name === 'AbortError' ? 'Arrêté.' : (e && e.message || String(e)); }
        busy = null; draw();
        if (!R) { const M2 = msgs(); M2.push({ r: 'a', err: 1, t: '⚠️ ' + err, ts: Date.now() }); save(M2); draw(); gate(L); return; }
        const why = {}, pick = []; R.forEach(x => { const l = L.find(y => y[1] === x.id); if (l && !pick.includes(l)) { pick.push(l); why[l[1]] = String(x.pourquoi || '').slice(0, 200); } });
        gate(pick.length ? pick : L, why, pick.length ? '🔀 Passerelles conseillées par l’IA' : '🔀 Aucune passerelle ne correspond : toutes celles de l’outil');
    }
    // « envoie le matériel vers DEVISO » : proposé directement, sans appel à l'IA
    function intent(t) {
        const f = String(t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); if (!/\b(envoi|envoie|envoyer|transf[e]?re|transmet|transmettre|pousse|exporte|bascule|passe)\w*\b/.test(f)) return null;
        const L = links().filter(x => { const T = typeof XLINKS !== 'undefined' ? XLINKS.T[x[1]] : null; const nm = (T ? T[1] : x[1]).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); return f.includes(nm) || f.includes(x[1]); });
        return L.length ? L : null;
    }
    async function act() {
        const A = ACT[APP], ta = document.querySelector('#xaic textarea'); if (!A || busy) return;
        if (A.run && !(ta.value || '').trim()) { A.run(''); return; } const t = (ta.value || '').trim() || (msgs().filter(m => m.r === 'u').slice(-1)[0] || {}).t; if (!t) { ta.placeholder = 'Décrivez d’abord ce que l’IA doit créer…'; ta.focus(); return; } ta.value = ''; if (A.run) { A.run(t); return; }
        const L = msgs(); L.push({ r: 'u', t: A.lab + ' : ' + t, ts: Date.now() }); save(L); busy = new AbortController(); draw();
        const prompt = SYS + '\n\n' + ctx() + '\n\n' + (typeof A.ask === 'function' ? A.ask() : A.ask) + '\nDemande : ' + t + '\n\nRéponds UNIQUEMENT par un JSON de la forme ' + A.schema + ' (' + (A.max || 10) + ' éléments au plus, dates au format AAAA-MM-JJ à partir d’aujourd’hui si besoin).';
        let items = null, err = ''; try { const r = await XAI.ask(prompt, { signal: busy.signal, maxTokens: 5000, json: true }); items = (XAI.json(r).items || []).slice(0, A.max || 20); } catch (e) { err = e && e.message || String(e); }
        busy = null; draw(); const box = document.querySelector('#xaic .l'); if (!box) return;
        if (!items || !items.length) { const L2 = msgs(); L2.push({ r: 'a', err: 1, t: '⚠️ ' + (err || 'L’IA n’a rien proposé de lisible. Reformulez la demande.'), ts: Date.now() }); save(L2); draw(); return; }
        box.insertAdjacentHTML('beforeend', '<div class="m a" id="xaic-prop"><b>Proposition : cochez ce qu’il faut créer :</b>' + items.map((x, i) => '<label style="display:flex;gap:6px;margin-top:5px;white-space:normal"><input type="checkbox" data-k="' + i + '" checked><span>' + esc(A.row(x)) + '</span></label>').join('') + '<div style="display:flex;gap:8px;margin-top:8px"><button class="cp" data-ok style="opacity:1;font-weight:700">✅ Créer</button><button class="cp" data-no>Annuler</button></div></div>'); box.scrollTop = box.scrollHeight;
        const pr = document.getElementById('xaic-prop');
        pr.querySelector('[data-no]').onclick = () => pr.remove();
        pr.querySelector('[data-ok]').onclick = () => { const sel = items.filter((x, i) => pr.querySelector('[data-k="' + i + '"]').checked); let m; try { m = sel.length ? A.apply(sel) : 'Rien de créé'; } catch (e) { m = '⚠️ ' + e.message; } pr.remove(); const L3 = msgs(); L3.push({ r: 'a', t: '✅ ' + m + '.', ts: Date.now() }); save(L3); draw(); };
    }
    if (typeof XBOOT !== 'undefined') XBOOT.ready(mount, 1950); setTimeout(mount, 300); addEventListener('load', () => setTimeout(mount, 300)); addEventListener('storage', e => { if (e.key && /^xiii\.ai/.test(e.key)) mount(); }); setInterval(mount, 5000);
    return { open, toggle, mount };
})();

} catch (e) { setTimeout(function () { throw e; }); } }
/* suite-trad.js */ { try {
// =====================================================================
//  SUITE XIII — 🌐 Documents traduits pour l'étranger
//  Dans l'aperçu de n'importe quel PDF de la suite (feuille de service, liste matériel, colisage, devis,
//  autorisations, dossier…) : « 🌐 Traduire » → anglais, espagnol, allemand, italien, portugais, néerlandais.
//  Le PDF est régénéré avec ses propres textes traduits par l'IA de l'utilisateur : même mise en page,
//  noms, adresses, marques, chiffres et horaires inchangés. Traductions mémorisées (rien n'est retraduit deux fois).
// =====================================================================
var XTRAD = window.XTRAD || (() => {
    const LANGS = [['en', 'English', '🇬🇧'], ['es', 'Español', '🇪🇸'], ['de', 'Deutsch', '🇩🇪'], ['it', 'Italiano', '🇮🇹'], ['pt', 'Português', '🇵🇹'], ['nl', 'Nederlands', '🇳🇱']];
    const LN = { en: 'anglais (britannique, vocabulaire des tournages internationaux)', es: 'espagnol', de: 'allemand', it: 'italien', pt: 'portugais', nl: 'néerlandais' };
    const K = l => 'xiii.trad.' + l, J = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null || (d != null && typeof d === 'object' && (typeof v !== 'object' || Array.isArray(v) !== Array.isArray(d))) ? d : v; } catch (e) { return d; } };
    const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    let mode = '', lang = '', DICT = {}, COL = null, SPLIT = null, done = null, last = null, lastT = 0;
    // texte à traduire ? (pas les nombres, dates, heures, codes, e-mails, URL, téléphones…)
    const worth = s => { s = String(s || '').trim(); if (s.length < 2 || s.length > 1500) return false; if (!/\p{L}{2,}/u.test(s)) return false; if (/^[\w.+-]+@[\w.-]+$|^https?:\/\/|^www\./i.test(s)) return false; if (/^[\d\s+().\/:-]+$/.test(s)) return false; return true; };
    const tr = s => { if (typeof s !== 'string' || !lang) return s; const k = s.trim(); const t = DICT[k]; return t ? s.replace(k, t) : s; };
    const col = s => { if (typeof s === 'string' && worth(s) && !(SPLIT && SPLIT.has(s))) COL.add(s.trim()); };
    function wrapDoc(doc) {
        if (!doc || doc.__xtr) return; doc.__xtr = 1;
        const T = doc.text, S = doc.splitTextToSize, W = doc.getTextWidth, SV = doc.save, OUT = doc.output;
        if (typeof T === 'function') doc.text = function (t) { const a = Array.prototype.slice.call(arguments);
            if (mode === 'collect') { (Array.isArray(t) ? t : [t]).forEach(col); } else if (mode === 'apply') a[0] = Array.isArray(t) ? t.map(tr) : tr(t);
            return T.apply(this, a); };
        if (typeof S === 'function') doc.splitTextToSize = function (t) { const a = Array.prototype.slice.call(arguments);
            if (mode === 'collect') { col(t); const r = S.apply(this, a); (r || []).forEach(x => SPLIT.add(x)); return r; }
            if (mode === 'apply') a[0] = tr(t); return S.apply(this, a); };
        if (typeof W === 'function') doc.getTextWidth = function (t) { return W.call(this, mode === 'apply' ? tr(t) : t); };
        if (typeof SV === 'function') doc.save = function () { if (mode === 'collect') { const f = done; done = null; if (f) f(); return doc; } const r = SV.apply(this, arguments); if (mode === 'apply') end(); return r; };
        if (typeof OUT === 'function') doc.output = function (type) { if (mode === 'collect' && type !== 'bloburl') { const f = done; done = null; if (f) setTimeout(f, 0); } return OUT.apply(this, arguments); };
    }
    function patch() {
        const P = window.jspdf && window.jspdf.jsPDF; if (!P || !P.API || P.API.__xtrPatch) return !!(P && P.API && P.API.__xtrPatch);
        P.API.__xtrPatch = 1; if (Array.isArray(P.API.events)) P.API.events.push(['initialized', function () { wrapDoc(this); }]); return true;
    }
    let tries = 0; (function poll() { if (patch() || ++tries > 120) return; setTimeout(poll, 1000); })();
    // le dernier bouton cliqué = l'export à relancer
    document.addEventListener('click', e => { const t = e.target && e.target.closest && e.target.closest('button,a,[onclick],[data-a],.ctx-item,.xs-item,li'); if (!t || t.closest('#xpv-ov,#xtr-st,#xaic,#xs-ov')) return; if (mode) return; last = t; lastT = Date.now(); }, true);
    function status(h, stop) {
        let s = document.getElementById('xtr-st'); if (!h) { if (s) s.remove(); return; }
        if (!s) { s = document.createElement('div'); s.id = 'xtr-st'; s.style.cssText = 'position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:2147483400;background:#2b2723;color:#f2ede6;border:1px solid #f0b378;border-radius:10px;padding:10px 14px;font:13px system-ui,sans-serif;display:flex;gap:10px;align-items:center;box-shadow:0 6px 24px rgba(0,0,0,.45)'; document.body.appendChild(s); }
        s.innerHTML = h + (stop ? ' <button id="xtr-stop" style="cursor:pointer">⏹ Arrêter</button>' : ' <button id="xtr-ok" style="cursor:pointer">OK</button>');
        const b = s.querySelector('#xtr-stop'); if (b) b.onclick = stop; const o = s.querySelector('#xtr-ok'); if (o) o.onclick = () => status('');
    }
    function end() { mode = ''; lang = ''; window.__xcNoPv = 0; }
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    async function rerun() { const el = last; if (!el) throw new Error('Relancez l’export du PDF puis choisissez la langue dans l’aperçu.'); try { el.click(); } catch (e) { throw new Error('Export introuvable : relancez-le.'); } }
    async function translate(L, list, signal, onp) {
        const D = J(K(L), {}), todo = list.filter(s => !D[s]);
        for (let i = 0; i < todo.length; i += 120) {
            const part = todo.slice(i, i + 120); onp && onp(i, todo.length);
            const p = 'Traduis en ' + LN[L] + ' ces textes extraits d’un document de production audiovisuelle (feuille de service, liste de matériel, colisage, devis, autorisation de tournage, dossier). Garde EXACTEMENT : noms de personnes, de sociétés, de lieux, adresses, marques et modèles de matériel, numéros, horaires, dates, codes, sigles techniques (INT/EXT, HMI, SDI…). Utilise le vocabulaire professionnel des tournages (call time, wrap, unit base, grip, gaffer…). Garde la ponctuation, les majuscules et les symboles. Un texte = une traduction, même ordre.\n'
                + 'Réponds UNIQUEMENT par un JSON {"t":["…"]} de ' + part.length + ' éléments.\n\n' + JSON.stringify(part);
            const j = XAI.json(await XAI.ask(p, { signal, maxTokens: 8000, json: true })), R = Array.isArray(j.t) ? j.t : [];
            part.forEach((s, k) => { const v = R[k]; if (typeof v === 'string' && v.trim()) D[s] = v.trim(); });
            try { localStorage.setItem(K(L), JSON.stringify(D)); } catch (e) { }
        }
        return D;
    }
    async function run(L) {
        if (mode) return; if (typeof XAI === 'undefined' || !XAI.configured || !XAI.configured()) { status('🌐 Connectez d’abord votre IA (⚙️ › Intelligence artificielle) pour traduire.'); return; }
        if (!last || Date.now() - lastT > 10 * 60000) { status('🌐 Relancez l’export du PDF, puis choisissez la langue dans l’aperçu.'); return; }
        const pv = document.getElementById('xpv-ov'); if (pv) pv.remove();
        const ac = new AbortController(), stop = () => { ac.abort(); end(); status('⏹ Traduction arrêtée.'); };
        try {
            // 1. relecture du document : on relance l'export sans rien télécharger pour relever ses textes
            mode = 'collect'; COL = new Set(); SPLIT = new Set(); window.__xcNoPv = 1; status('🌐 Lecture des textes du document…', stop);
            const got = new Promise(r => { done = r; }); await rerun(); await Promise.race([got, sleep(20000)]); done = null;
            const list = [...COL]; mode = ''; if (!list.length) throw new Error('Aucun texte trouvé dans ce PDF (export non relancé ?).');
            // 2. traduction (mémorisée)
            const D = await translate(L, list, ac.signal, (i, n) => status('🌐 Traduction en ' + LANGS.find(x => x[0] === L)[1] + ' : ' + Math.min(n, i + 120) + ' / ' + n + ' textes…', stop));
            if (ac.signal.aborted) return;
            // 3. export traduit (même mise en page)
            DICT = D; lang = L; mode = 'apply'; window.__xcNoPv = 0; status('');
            await rerun(); setTimeout(() => { if (mode === 'apply') end(); }, 60000);   // l'aperçu traduit s'ouvre ; retour au français après l'enregistrement
            const miss = list.filter(s => !D[s]).length; if (miss) status('🌐 ' + (list.length - miss) + ' / ' + list.length + ' textes traduits (les autres restent en français).');
        } catch (e) { end(); if (!ac.signal.aborted) status('⚠️ ' + esc(e && e.message || e)); }
    }
    // bouton dans l'aperçu PDF commun
    const mo = new MutationObserver(() => { const h = document.querySelector('#xpv-ov .xpv-h'); if (!h || h.querySelector('#xtr-sel')) return;
        h.insertAdjacentHTML('beforeend', '<select id="xtr-sel" title="Traduire ce PDF pour un tournage à l’étranger (même mise en page ; noms, adresses, marques et chiffres inchangés)" style="margin-left:6px"><option value="">🌐 ' + (mode === 'apply' ? 'Traduit' : 'Traduire…') + '</option>' + LANGS.map(l => '<option value="' + l[0] + '">' + l[2] + ' ' + l[1] + '</option>').join('') + '</select>');
        h.querySelector('#xtr-sel').onchange = e => { const v = e.target.value; if (v) run(v); };
    }); const obs = () => { if (document.body) mo.observe(document.body, { childList: true }); else setTimeout(obs, 200); }; obs();
    return { run, LANGS, patch, clear: l => { try { localStorage.removeItem(K(l)); } catch (e) { } }, _state: () => ({ mode, lang, last: !!last }) };
})();

} catch (e) { setTimeout(function () { throw e; }); } }
/* suite-mcp.js */ { try {
// =====================================================================
//  SUITE XIII — 🔌 Connecteur SUITE XIII pour Claude et ChatGPT
//  Crée l'adresse personnelle du connecteur MCP (fonction Supabase « xiii-mcp ») à coller dans Claude.ai ou ChatGPT :
//  l'IA lit — et, si vous l'autorisez, modifie — le projet du Drive d'équipe avec VOTRE abonnement.
//  Le Master crée un lien dédié (lecture seule ou écriture, durée), révocable à tout moment ; rien n'est stocké chez SUITE XIII.
// =====================================================================
var XMCPC = window.XMCPC || (() => {
    const FN = 'https://abvvsoccbdftticlmpgi.supabase.co/functions/v1/xiii-mcp/k/', NOM = '🤖 Connecteur IA';
    const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const J = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null || (d != null && typeof d === 'object' && (typeof v !== 'object' || Array.isArray(v) !== Array.isArray(d))) ? d : v; } catch (e) { return d; } };
    const cfg = () => { const c = J('xiii.drive', null); return c && c.url ? c : null; };
    const b64 = s => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    const link = (u, t, n) => FN + b64(JSON.stringify({ u, t, n: n || 'Claude' }));
    async function api(a, p) { const c = cfg(); const r = await fetch(c.url, { method: 'POST', redirect: 'follow', body: JSON.stringify(Object.assign({ a }, c.tok ? { tok: c.tok } : { code: c.code, by: 'Master' }, p || {})) }); return r.json(); }
    function css() {
        if (document.getElementById('xmcpc-css')) return; const s = document.createElement('style'); s.id = 'xmcpc-css';
        s.textContent = '#xmcpc{position:fixed;inset:0;z-index:100000;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;font:13px system-ui,sans-serif}#xmcpc .b{background:var(--bg-panel,#2d2d2d);color:var(--text-main,#eee);border-radius:12px;width:min(720px,96vw);max-height:90vh;overflow:auto;padding:16px 18px}#xmcpc h3{margin:0 0 8px}#xmcpc .r{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:8px 0}#xmcpc code{word-break:break-all;display:block;background:rgba(0,0,0,.3);padding:8px;border-radius:6px;font-size:12px}#xmcpc .d{opacity:.75}#xmcpc .w{color:#ffb74d}#xmcpc ol{padding-left:20px}#xmcpc li{margin:3px 0}#xmcpc .go{background:rgb(var(--accent,240,179,120));color:#111;border:0;border-radius:6px;padding:7px 14px;font-weight:700;cursor:pointer}#xmcpc button{cursor:pointer}';
        document.head.appendChild(s);
    }
    const close = () => { const o = document.getElementById('xmcpc'); if (o) o.remove(); };
    const HOW = '<h3 style="margin-top:14px">Où coller l’adresse</h3><ol><li><b>Claude.ai</b> (offres qui acceptent les connecteurs personnalisés) : Paramètres › Connecteurs › <i>Ajouter un connecteur personnalisé</i> → nom « SUITE XIII », collez l’adresse, sans identifiants OAuth. Activez-le ensuite dans une conversation (menu des outils).</li>'
        + '<li><b>ChatGPT</b> (selon votre offre) : Paramètres › Applications et connecteurs › mode développeur › <i>Créer</i> → adresse du serveur MCP = l’adresse ci-dessus, authentification : aucune.</li>'
        + '<li>Demandez par exemple : « Lis la feuille de service de demain et vérifie les horaires », « Ajoute deux lignes de matériel au devis ».</li></ol>'
        + '<p class="d">🔒 L’adresse contient votre clé : ne la partagez pas. L’IA n’écrit que si le lien est en écriture, et vous montre chaque modification avant de la faire. Les modifications arrivent chez l’équipe par le Drive comme une modification normale (signée « 🤖 … connecteur XIII »). Photos et fichiers lourds ne sont pas transmis.</p>';
    async function open() {
        css(); close(); const c = cfg(), o = document.createElement('div'); o.id = 'xmcpc'; document.body.appendChild(o);
        o.addEventListener('mousedown', e => { if (e.target === o) close(); });
        const shell = h => { o.innerHTML = '<div class="b"><div class="r" style="margin-top:0"><h3 style="flex:1;margin:0">🔌 SUITE XIII dans Claude ou ChatGPT</h3><button data-x>✕</button></div>' + h + '</div>'; o.querySelector('[data-x]').onclick = close; };
        if (!c) { shell('<p>Le connecteur passe par le <b>☁️ Drive d’équipe</b> du projet : reliez d’abord le projet au Drive (bouton ☁️ en haut des outils), puis revenez ici.</p><p class="d">Avec votre abonnement Claude Pro / Max ou ChatGPT, l’IA lira alors vos feuilles de service, devis, plannings, matériel… sans clé API.</p>'); return; }
        if (c.tok) { // membre : son propre lien, avec ses droits
            shell('<p>Votre lien d’équipe donne au connecteur <b>les mêmes droits que vous</b> (outils et écriture décidés par le Master).</p><div class="r"><label>Nom affiché <input id="xm-n" value="Claude" style="width:140px"></label></div><code id="xm-u"></code><div class="r"><button class="go" id="xm-cp">📋 Copier l’adresse</button></div>' + HOW);
            const up = () => o.querySelector('#xm-u').textContent = link(c.url, c.tok, o.querySelector('#xm-n').value.trim() || 'Claude'); up(); o.querySelector('#xm-n').oninput = up;
            o.querySelector('#xm-cp').onclick = async () => { try { await navigator.clipboard.writeText(o.querySelector('#xm-u').textContent); o.querySelector('#xm-cp').textContent = '✅ Copiée'; } catch (e) { } };
            return;
        }
        // Master : lien dédié, droits et durée au choix, liste des connecteurs existants (révocables)
        shell('<p>Créez un <b>lien dédié au connecteur</b> : vous choisissez ce que l’IA peut faire, et vous pourrez le révoquer à tout moment.</p>'
            + '<div class="r"><label>Droits <select id="xm-d"><option value="read">👁 Lecture seule (conseillé pour commencer)</option><option value="edit">✏️ Lecture et écriture</option></select></label><label>Durée <select id="xm-e"><option value="30">30 jours</option><option value="90">90 jours</option><option value="0">sans limite</option></select></label><label>Nom <input id="xm-n" value="Claude" style="width:110px"></label><button class="go" id="xm-mk">🔌 Créer l’adresse</button></div><div id="xm-out"></div><h3 style="margin-top:14px">Connecteurs actifs</h3><div id="xm-list" class="d">Chargement…</div>' + HOW);
        const list = async () => { const L = o.querySelector('#xm-list'); try { const j = await api('team'); const T = (j.team || []).filter(m => String(m.nom).indexOf(NOM) === 0 && !m.off && (!m.exp || m.exp > Date.now()));
            L.innerHTML = T.length ? T.map(m => '<div class="r">' + esc(m.nom) + ' · ' + (m.droit === 'edit' ? '✏️ écriture' : '👁 lecture') + ' · ' + (m.exp ? 'jusqu’au ' + new Date(m.exp).toLocaleDateString('fr-FR') : 'sans limite') + ' <button data-rm="' + esc(m.tok) + '">⛔ Révoquer</button></div>').join('') : 'Aucun connecteur actif.';
            L.querySelectorAll('[data-rm]').forEach(b => b.onclick = async () => { if (!confirm('Révoquer ce connecteur ? L’adresse ne fonctionnera plus.')) return; await api('rminv', { tok: b.dataset.rm }); list(); }); } catch (e) { L.textContent = 'Liste indisponible (Drive injoignable).'; } };
        list();
        o.querySelector('#xm-mk').onclick = async () => {
            const b = o.querySelector('#xm-mk'), d = o.querySelector('#xm-d').value, days = +o.querySelector('#xm-e').value, n = o.querySelector('#xm-n').value.trim() || 'Claude'; b.disabled = true; b.textContent = '⏳…';
            try { const j = await api('mkinv', { nom: NOM + ' · ' + n, droit: d, exp: days ? Date.now() + days * 864e5 : 0 }); if (!j.ok || !j.tok) throw new Error(j.err || 'refus du Drive');
                const u = link(c.url, j.tok, n); o.querySelector('#xm-out').innerHTML = '<p>✅ Adresse créée (' + (d === 'edit' ? 'lecture et écriture' : 'lecture seule') + ') :</p><code>' + esc(u) + '</code><div class="r"><button class="go" id="xm-cp">📋 Copier l’adresse</button></div>';
                o.querySelector('#xm-cp').onclick = async () => { try { await navigator.clipboard.writeText(u); o.querySelector('#xm-cp').textContent = '✅ Copiée'; } catch (e) { } }; list(); }
            catch (e) { o.querySelector('#xm-out').innerHTML = '<p class="w">⚠️ ' + esc(e.message || e) + '</p>'; }
            b.disabled = false; b.textContent = '🔌 Créer l’adresse';
        };
    }
    return { open, link };
})();

} catch (e) { setTimeout(function () { throw e; }); } }