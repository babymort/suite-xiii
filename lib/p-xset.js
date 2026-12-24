// =====================================================================
//  XSET : bouton ⚙️ Paramètres commun à tous les outils SUITE XIII (pages bureau)
//  • un seul emplacement pour tous : en bas à droite, AU-DESSUS du badge « Powered by Netlify »
//  • panneau latéral : Affichage (thème, thème commun à la suite) · Aide (guide, tutoriels…)
//    · Valeurs par défaut propres à l'outil · Options de l'outil · Réinitialisation
//  • valeurs enregistrées dans localStorage « xiii.settings.<app> » (navigateur courant)
//  Adaptateur par outil : XSET.init({ app, title, theme:{get,set}, help:[…], tools:[…], sections:[…], hide:[…], css, apply })
// =====================================================================
const XSET = (() => {
    const KEY = a => 'xiii.settings.' + a, SUITE = 'xiii.settings._suite';
    const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const rd = k => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } };
    const wr = (k, o) => { try { localStorage.setItem(k, JSON.stringify(o)); return true; } catch (e) { return false; } };
    let CFG = null, VALS = {}, FIELDS = {};
    const clone = v => v == null ? v : JSON.parse(JSON.stringify(v));
    // ---------- valeurs ----------
    function val(k) { if (Object.prototype.hasOwnProperty.call(VALS, k)) return clone(VALS[k]); const f = FIELDS[k]; return f ? clone(typeof f.def === 'function' ? f.def() : f.def) : undefined; }
    function isSet(k) { return Object.prototype.hasOwnProperty.call(VALS, k); }
    function set(k, v, quiet) {
        const f = FIELDS[k], d = f ? (typeof f.def === 'function' ? f.def() : f.def) : undefined;
        if (v === undefined || JSON.stringify(v) === JSON.stringify(d)) delete VALS[k]; else VALS[k] = clone(v);
        wr(KEY(CFG.app), VALS);
        if (!quiet) runApply([k]);
    }
    function runApply(keys) { if (CFG && CFG.apply) { try { CFG.apply(all(), keys || null); } catch (e) { console.warn('XSET.apply', e); } } }
    function all() { const o = {}; Object.keys(FIELDS).forEach(k => { o[k] = val(k); }); return o; }
    const suite = () => rd(SUITE);
    // ---------- styles ----------
    const CSS = `
.xn-common,.xn-auth{display:contents}
.xn-homeg{flex:0 0 auto;margin-right:10px}
#top-bar>.xn-homeg+*{margin-right:auto}
.xn-home .btn-icon{font-size:15px}
#xs-gear::after{content:'';position:absolute;inset:-8px;border-radius:50%}#xs-gear>*{pointer-events:none}#xs-gear{position:fixed;right:16px;bottom:72px;z-index:9050;width:44px;height:44px;border-radius:50%;padding:0;display:flex;align-items:center;justify-content:center;font-size:21px;line-height:1;cursor:pointer;
 background:var(--bg-menu,#2d2d2d);color:var(--text-main,#fff);border:1px solid rgba(var(--accent,240,179,120),.75);box-shadow:0 4px 14px rgba(0,0,0,.45);transition:transform .2s,background .2s}
#xs-gear:hover{transform:rotate(40deg);background:rgba(var(--accent,240,179,120),.28)}
body.presentation-mode #xs-gear,body.exporting #xs-gear,body.xs-hide-gear #xs-gear{display:none!important}
@media print{#xs-gear,#xs-ov{display:none!important}}
#xs-ov{position:fixed;inset:0;z-index:10080;background:rgba(0,0,0,.45);display:flex;justify-content:flex-end;align-items:flex-start}
#xs-panel{width:430px;max-width:100vw;height:calc(100% - 68px);border-bottom-left-radius:12px;border-bottom:1px solid var(--border-color,#444);background:var(--bg-menu,#2d2d2d);color:var(--text-main,#fff);border-left:1px solid var(--border-color,#444);box-shadow:-6px 0 24px rgba(0,0,0,.45);display:flex;flex-direction:column;font-size:13.5px;animation:xsin .18s ease-out;font-family:inherit}
@keyframes xsin{from{transform:translateX(40px);opacity:0}to{transform:none;opacity:1}}
#xs-panel .xs-h{display:flex;align-items:center;gap:10px;padding:14px 16px;border-bottom:1px solid var(--border-color,#444)}
#xs-panel .xs-h b{font-size:15.5px;flex:1}#xs-panel .xs-h small{display:block;font-weight:400;color:var(--text-dim,#888);font-size:11.5px;margin-top:2px}
#xs-panel .xs-x{cursor:pointer;font-size:18px;color:var(--text-muted,#aaa);padding:2px 6px;border:0;background:transparent}
#xs-panel .xs-b{flex:1;overflow-y:auto;padding:6px 16px 20px}
#xs-panel .xs-sec{border:1px solid var(--border-color,#444);border-radius:9px;margin:12px 0 0;background:var(--bg-panel,#262626);overflow:hidden}
#xs-panel .xs-sec>summary{list-style:none;cursor:pointer;padding:11px 12px;font-weight:700;display:flex;align-items:center;gap:8px;user-select:none}
#xs-panel .xs-sec>summary::-webkit-details-marker{display:none}
#xs-panel .xs-sec>summary::after{content:'▸';margin-left:auto;color:var(--text-dim,#888);transition:transform .15s}
#xs-panel .xs-sec[open]>summary::after{transform:rotate(90deg)}
#xs-panel .xs-sec>summary small{font-weight:400;color:var(--text-dim,#888);font-size:11.5px}
#xs-panel .xs-in{padding:2px 12px 12px;border-top:1px solid var(--border-soft,rgba(255,255,255,.06))}
#xs-panel .xs-desc{color:var(--text-dim,#888);font-size:12px;line-height:1.45;margin:8px 0 4px}
#xs-panel .xs-f{display:grid;grid-template-columns:1fr auto;align-items:center;gap:4px 12px;padding:8px 0;border-bottom:1px solid var(--border-soft,rgba(255,255,255,.06))}
#xs-panel .xs-f:last-child{border-bottom:0}
#xs-panel .xs-f.wide{grid-template-columns:1fr}
#xs-panel .xs-f>label{font-weight:600;font-size:13px}#xs-panel .xs-f>label small{display:block;font-weight:400;color:var(--text-dim,#888);font-size:11.5px;line-height:1.35;margin-top:1px}
#xs-panel .xs-f .xs-c{display:flex;align-items:center;gap:6px;justify-content:flex-end}
#xs-panel .xs-f.mod>label::before{content:'●';color:var(--accent-text,#f0b378);font-size:9px;margin-right:5px;vertical-align:2px}
#xs-panel input[type=text],#xs-panel input[type=number],#xs-panel input[type=time],#xs-panel input[type=email],#xs-panel input[type=tel],#xs-panel select,#xs-panel textarea{background:var(--bg-input,#3a3a3a);color:var(--text-main,#fff);border:1px solid var(--border-color,#555);border-radius:6px;padding:6px 8px;font-size:13px;font-family:inherit;box-sizing:border-box}
#xs-panel input[type=number]{width:86px;text-align:right}#xs-panel input[type=time]{width:96px}#xs-panel select{max-width:220px}
#xs-panel .xs-f.wide input[type=text],#xs-panel .xs-f.wide select,#xs-panel .xs-f.wide textarea{width:100%;max-width:none}
#xs-panel textarea{width:100%;min-height:56px;resize:vertical}
#xs-panel input[type=color]{width:34px;height:28px;padding:0;border:1px solid var(--border-color,#555);border-radius:6px;background:transparent;cursor:pointer}
#xs-panel .xs-unit{color:var(--text-dim,#888);font-size:12px}
#xs-panel .xs-seg{display:inline-flex;border:1px solid var(--border-color,#555);border-radius:7px;overflow:hidden}
#xs-panel .xs-seg button{border:0;border-right:1px solid var(--border-color,#555);background:transparent;color:var(--text-main,#fff);padding:6px 10px;font-size:12.5px;cursor:pointer;font-family:inherit}
#xs-panel .xs-seg button:last-child{border-right:0}#xs-panel .xs-seg button.on{background:rgba(var(--accent,240,179,120),.38);font-weight:700}
#xs-panel .xs-sw{position:relative;width:40px;height:22px;flex:0 0 auto}#xs-panel .xs-sw input{opacity:0;width:0;height:0;position:absolute}
#xs-panel .xs-sw span{position:absolute;inset:0;border-radius:22px;background:var(--bg-input,#555);border:1px solid var(--border-color,#555);cursor:pointer;transition:.15s}
#xs-panel .xs-sw span::after{content:'';position:absolute;left:2px;top:2px;width:16px;height:16px;border-radius:50%;background:#ddd;transition:.15s}
#xs-panel .xs-sw input:checked+span{background:rgba(var(--accent,240,179,120),.75)}#xs-panel .xs-sw input:checked+span::after{left:20px;background:#fff}
#xs-panel .xs-pal{display:flex;flex-wrap:wrap;gap:5px}#xs-panel .xs-pal input[type=color]{width:28px;height:24px}
#xs-panel .xs-btn{border:1px solid rgba(var(--accent,240,179,120),.45);background:rgba(var(--accent,240,179,120),.12);color:var(--text-main,#fff);border-radius:7px;padding:7px 11px;font-size:12.5px;cursor:pointer;font-family:inherit;font-weight:600}
#xs-panel .xs-btn:hover{background:rgba(var(--accent,240,179,120),.28)}#xs-panel .xs-btn.sm{padding:4px 8px;font-size:12px}
#xs-panel .xs-btn.danger{border-color:rgba(229,57,53,.6);background:rgba(229,57,53,.12)}
#xs-panel .xs-acts{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
#xs-panel .xs-item{display:flex;align-items:center;gap:10px;width:100%;text-align:left;border:0;border-bottom:1px solid var(--border-soft,rgba(255,255,255,.06));background:transparent;color:var(--text-main,#fff);padding:9px 2px;cursor:pointer;font-size:13.5px;font-family:inherit}
#xs-panel .xs-item:last-child{border-bottom:0}#xs-panel .xs-item:hover{color:var(--accent-text,#f0b378)}
#xs-panel .xs-item .i{width:24px;text-align:center;font-size:17px}#xs-panel .xs-item .g{flex:1}#xs-panel .xs-item small{display:block;color:var(--text-dim,#888);font-size:11.5px}
#xs-panel table.xs-t{width:100%;border-collapse:collapse;font-size:12.5px;margin-top:6px}
#xs-panel table.xs-t th{font-size:10.5px;color:var(--text-dim,#888);text-align:left;padding:3px 3px;font-weight:600}
#xs-panel table.xs-t td{padding:3px 3px;vertical-align:middle}#xs-panel table.xs-t input{width:100%;padding:4px 5px;font-size:12.5px}
#xs-panel table.xs-t input[type=number]{width:100%;text-align:right}#xs-panel table.xs-t .x{cursor:pointer;color:var(--text-dim,#888);padding:0 4px}
#xs-panel .xs-foot{border-top:1px solid var(--border-color,#444);padding:10px 16px;display:flex;align-items:center;gap:8px;font-size:11.5px;color:var(--text-dim,#888)}
#xs-panel .xs-foot .g{flex:1;font-style:italic}
.xs-credit{position:fixed!important;right:218px!important;left:auto!important;bottom:7px!important;top:auto!important;z-index:5;font-size:11px;font-style:italic;color:var(--text-dim,#888);pointer-events:none;opacity:.85}
.xs-hidden{display:none!important}
`;
    function style(extra) {
        let st = document.getElementById('xs-css'); if (!st) { st = document.createElement('style'); st.id = 'xs-css'; document.head.appendChild(st); }
        st.textContent = CSS + (extra || '');
    }
    // ---------- champs ----------
    function fieldHtml(f) {
        const v = val(f.k), mod = isSet(f.k), id = 'xsf-' + f.k, lab = '<label for="' + id + '">' + esc(f.label) + (f.hint ? '<small>' + f.hint + '</small>' : '') + '</label>';
        let c = '';
        switch (f.type) {
            case 'toggle': c = '<label class="xs-sw"><input type="checkbox" id="' + id + '" data-k="' + f.k + '"' + (v ? ' checked' : '') + '><span></span></label>'; break;
            case 'number': c = '<input type="number" id="' + id + '" data-k="' + f.k + '" value="' + esc(v) + '"' + (f.min != null ? ' min="' + f.min + '"' : '') + (f.max != null ? ' max="' + f.max + '"' : '') + ' step="' + (f.step || 'any') + '">' + (f.unit ? '<span class="xs-unit">' + esc(f.unit) + '</span>' : ''); break;
            case 'time': c = '<input type="time" id="' + id + '" data-k="' + f.k + '" value="' + esc(v) + '">'; break;
            case 'color': c = '<input type="color" id="' + id + '" data-k="' + f.k + '" value="' + esc(v) + '">'; break;
            case 'select': c = '<select id="' + id + '" data-k="' + f.k + '">' + (typeof f.options === 'function' ? f.options() : f.options).map(o => '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(v) ? ' selected' : '') + '>' + esc(o[1]) + '</option>').join('') + '</select>'; break;
            case 'seg': c = '<span class="xs-seg">' + f.options.map(o => '<button type="button" data-k="' + f.k + '" data-v="' + esc(o[0]) + '" class="' + (String(o[0]) === String(v) ? 'on' : '') + '">' + esc(o[1]) + '</button>').join('') + '</span>'; break;
            case 'palette': c = '<span class="xs-pal">' + (v || []).map((col, i) => '<input type="color" data-pk="' + f.k + '" data-i="' + i + '" value="' + esc(col) + '">').join('') + '</span>'; break;
            case 'textarea': c = '<textarea id="' + id + '" data-k="' + f.k + '" rows="' + (f.rows || 3) + '" placeholder="' + esc(f.placeholder || '') + '">' + esc(v) + '</textarea>'; break;
            case 'list': c = listHtml(f, v || []); break;
            case 'custom': c = '<div data-custom="' + f.k + '"></div>'; break;
            default: c = '<input type="' + (f.type || 'text') + '" id="' + id + '" data-k="' + f.k + '" value="' + esc(v) + '" placeholder="' + esc(f.placeholder || '') + '">';
        }
        const wide = f.wide || ['textarea', 'list', 'palette', 'custom'].includes(f.type) || (!f.type || f.type === 'text') && f.wide !== false;
        return '<div class="xs-f' + (wide ? ' wide' : '') + (mod ? ' mod' : '') + '" data-fk="' + f.k + '">' + lab + '<div class="xs-c"' + (wide ? ' style="justify-content:flex-start"' : '') + '>' + c + '</div>' + (f.type === 'palette' ? '<div class="xs-acts"><button type="button" class="xs-btn sm" data-reset="' + f.k + '">↺ Couleurs d\'origine</button></div>' : '') + '</div>';
    }
    function listHtml(f, rows) {
        const cols = f.columns;
        return '<table class="xs-t"><thead><tr>' + cols.map(c => '<th style="' + (c.w ? 'width:' + c.w : '') + '">' + esc(c.label) + '</th>').join('') + '<th></th></tr></thead><tbody>' +
            rows.map((r, i) => '<tr>' + cols.map(c => '<td>' + (c.type === 'color' ? '<input type="color" data-lk="' + f.k + '" data-i="' + i + '" data-c="' + c.k + '" value="' + esc(r[c.k] || '#888888') + '">' : c.type === 'select' ? '<select data-lk="' + f.k + '" data-i="' + i + '" data-c="' + c.k + '">' + c.options.map(o => '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(r[c.k]) ? ' selected' : '') + '>' + esc(o[1]) + '</option>').join('') + '</select>' : '<input type="' + (c.type || 'text') + '" data-lk="' + f.k + '" data-i="' + i + '" data-c="' + c.k + '" value="' + esc(r[c.k] == null ? '' : r[c.k]) + '"' + (c.type === 'number' ? ' step="any"' : '') + ' placeholder="' + esc(c.placeholder || '') + '">') + '</td>').join('') + '<td><span class="x" data-ldel="' + f.k + '" data-i="' + i + '" title="Supprimer">✕</span></td></tr>').join('') +
            '</tbody></table>' + (rows.length ? '' : '<div class="xs-desc">' + esc(f.empty || 'Aucun élément.') + '</div>') + '<div class="xs-acts"><button type="button" class="xs-btn sm" data-ladd="' + f.k + '">＋ ' + esc(f.addLabel || 'Ajouter') + '</button></div>';
    }
    function bind(box) {
        const q = s => Array.from(box.querySelectorAll(s));
        const conv = (f, raw) => f.type === 'number' ? (raw === '' ? (typeof f.def === 'function' ? f.def() : f.def) : +raw) : f.type === 'toggle' ? !!raw : raw;
        q('[data-k]').forEach(el => {
            const f = FIELDS[el.dataset.k]; if (!f) return;
            if (el.tagName === 'BUTTON') el.onclick = () => { set(f.k, el.dataset.v); refresh(f.k); };
            else el.onchange = () => { let v = el.type === 'checkbox' ? el.checked : el.value; if (f.type === 'number' && v !== '' && isFinite(+v)) { if (f.min != null) v = Math.max(f.min, +v); if (f.max != null) v = Math.min(f.max, +v); } set(f.k, conv(f, v)); refresh(f.k); };
        });
        q('[data-pk]').forEach(el => el.onchange = () => { const k = el.dataset.pk, a = val(k) || []; a[+el.dataset.i] = el.value; set(k, a); refresh(k); });
        q('[data-reset]').forEach(el => el.onclick = () => { set(el.dataset.reset, undefined); refresh(el.dataset.reset); });
        q('[data-lk]').forEach(el => el.onchange = () => { const f = FIELDS[el.dataset.lk], a = val(f.k) || [], c = f.columns.find(x => x.k === el.dataset.c); a[+el.dataset.i][c.k] = c.type === 'number' ? (el.value === '' ? '' : +el.value) : el.value; set(f.k, a); refresh(f.k, true); });
        q('[data-ldel]').forEach(el => el.onclick = () => { const f = FIELDS[el.dataset.ldel], a = val(f.k) || []; a.splice(+el.dataset.i, 1); set(f.k, a); refresh(f.k); });
        q('[data-ladd]').forEach(el => el.onclick = () => { const f = FIELDS[el.dataset.ladd], a = val(f.k) || []; a.push(Object.assign({}, typeof f.blank === 'function' ? f.blank(a) : f.blank || {})); set(f.k, a); refresh(f.k); const ins = box.querySelectorAll('[data-lk="' + f.k + '"][data-i="' + (a.length - 1) + '"]'); if (ins[0]) ins[0].focus(); });
        q('[data-custom]').forEach(el => { const f = FIELDS[el.dataset.custom]; if (f && f.render) f.render(el, { val: () => val(f.k), set: v => { set(f.k, v); }, refresh: () => refresh(f.k) }); });
    }
    function refresh(k, soft) {
        Object.values(FIELDS).forEach(f => { if (f.k !== k && f.type === 'select' && typeof f.options === 'function') { const r = document.querySelector('#xs-panel [data-fk="' + f.k + '"]'); if (r) { const t = document.createElement('div'); t.innerHTML = fieldHtml(f); const n = t.firstChild; r.replaceWith(n); bind(n); } } });
        const row = document.querySelector('#xs-panel [data-fk="' + k + '"]'); if (!row) return;
        if (soft) { row.classList.toggle('mod', isSet(k)); return; }
        const tmp = document.createElement('div'); tmp.innerHTML = fieldHtml(FIELDS[k]); const n = tmp.firstChild; row.replaceWith(n); bind(n);
    }
    // ---------- thème ----------
    function themeNow() { try { return CFG.theme && CFG.theme.get ? CFG.theme.get() : (document.body.classList.contains('light-theme') ? 'light' : 'dark'); } catch (e) { return 'dark'; } }
    function setTheme(t) {
        if (themeNow() !== t && CFG.theme && CFG.theme.set) CFG.theme.set(t);
        const s = suite(); if (s.globalTheme) { s.globalTheme = t; wr(SUITE, s); try { const h = JSON.parse(localStorage.getItem('hubXIII.prefs')) || {}; h.theme = t; localStorage.setItem('hubXIII.prefs', JSON.stringify(h)); } catch (e) { } }
    }
    // ---------- panneau ----------
    function open(sectionId) {
        close(); const c = CFG, s = suite(), th = themeNow();
        const ov = document.createElement('div'); ov.id = 'xs-ov';
        const secs = (c.sections || []).filter(x => !x.hidden || !x.hidden());
        const items = (arr) => arr.filter(Boolean).map((it, i) => '<button type="button" class="xs-item" data-run="' + i + '"><span class="i">' + it.icon + '</span><span class="g">' + esc(it.label) + (it.sub ? '<small>' + esc(it.sub) + '</small>' : '') + '</span><span>›</span></button>').join('');
        const help = (c.help || []).filter(Boolean).concat((window.XSET_HELP || []).filter(x => !(c.help || []).some(h => h && h.label === x.label))).concat(typeof XTOUR !== 'undefined' ? [{ icon: '🧭', label: 'Visite guidée', sub: 'Revoir le tutoriel interactif de l\'interface', run: () => setTimeout(() => XTOUR.start(true), 250) }] : []), tools = (c.tools || []).filter(Boolean);
        ov.innerHTML = '<div id="xs-panel" role="dialog" aria-label="Paramètres"><div class="xs-h"><span style="font-size:20px">⚙️</span><b>Paramètres<small>' + esc(c.title || '') + ' XIII' + (c.version ? ' · ' + esc(c.version) : '') + '</small></b><button type="button" class="xs-x" data-close aria-label="Fermer">✕</button></div><div class="xs-b">' +
            (typeof XAI !== 'undefined' ? '<details class="xs-sec" data-sec="ia"' + (XAI.configured() ? '' : ' open') + '><summary>🤖 Intelligence artificielle <small>' + esc(XAI.configured() ? '✅ ' + XAI.label() : 'non connectée') + '</small></summary><div class="xs-in"><button type="button" class="xs-item" data-xai><span class="i">🤖</span><span class="g">' + (XAI.configured() ? 'Changer d\'IA ou de modèle' : 'Connecter mon IA en un clic') + '<small>Claude, Gemini ou ChatGPT avec votre compte : ou votre propre clé API</small></span><span>›</span></button></div></details>' : '') +
            '<details class="xs-sec" data-sec="aff"><summary>🎨 Affichage</summary><div class="xs-in">' +
            '<div class="xs-f"><label>Thème</label><div class="xs-c"><span class="xs-seg"><button type="button" data-theme="dark" class="' + (th === 'dark' ? 'on' : '') + '">🌙 Sombre</button><button type="button" data-theme="light" class="' + (th === 'light' ? 'on' : '') + '">☀️ Clair</button></span></div></div>' +
            '<div class="xs-f"><label>Même thème pour toute la suite<small>Les autres outils XIII adoptent ce thème à leur ouverture.</small></label><div class="xs-c"><label class="xs-sw"><input type="checkbox" data-global' + (s.globalTheme ? ' checked' : '') + '><span></span></label></div></div>' +
            (typeof XDASH !== 'undefined' && XDASH.master() && /(^|\/)(index\.html)?$/.test(location.pathname) ? '<div class="xs-f"><label>Zone de widgets de l\'accueil<small>Compte à rebours, outils à remplir, messages… en haut de l\'accueil, pour toute l\'équipe (Master).</small></label><div class="xs-c"><label class="xs-sw"><input type="checkbox" data-xdz' + (XDASH.zone() ? ' checked' : '') + '><span></span></label></div></div>' : '') + (document.getElementById('xt-tab') || XRED.tray() ? '<div class="xs-f"><label>Afficher le panier 🧺<small>L\'onglet panier sur le bord de l\'écran, dans tous les outils.</small></label><div class="xs-c"><label class="xs-sw"><input type="checkbox" data-xtray' + (XRED.tray() ? '' : ' checked') + '><span></span></label></div></div>' : '') + '<div class="xs-f"><label>Réduire les animations des outils<small>Boutons en icônes seules, texte en bulle au survol, aucune transition. Pour toute la suite.</small></label><div class="xs-c"><label class="xs-sw"><input type="checkbox" data-xred' + (XRED.on() ? ' checked' : '') + '><span></span></label></div></div><div class="xs-f"><label>Réduire les animations du Dashboard<small>À l\'ouverture de l\'accueil : widgets affichés d\'un coup, sans cascade, compteurs ni graphiques animés.</small></label><div class="xs-c"><label class="xs-sw"><input type="checkbox" data-xreddash' + ((function () { try { return localStorage.getItem('xiii.anim.dash') === '1'; } catch (e) { return false; } })() ? ' checked' : '') + '><span></span></label></div></div>' + (c.display || []).map(fieldHtml).join('') + '</div></details>' +
            (MOBILE ? '<details class="xs-sec" data-sec="mob"><summary>📱 Version mobile</summary><div class="xs-in"><button type="button" class="xs-item" data-mobile><span class="i">📱</span><span class="g">Passer sur le téléphone<small>' + esc((MOBILE.title || '').replace(/^Version mobile\s*:\s*/i, '')) + '</small></span><span>›</span></button></div></details>' : '') + (help.length ? '<details class="xs-sec" data-sec="help"><summary>🎓 Aide</summary><div class="xs-in" data-list="help">' + (typeof XTOUR !== 'undefined' && XTOUR.search ? '<div style="padding:6px 4px 8px"><input id="xs-hq" type="search" placeholder="🔎 Chercher un tuto : devis, QR, signature, câble…" style="width:100%;box-sizing:border-box;padding:8px 10px;border-radius:8px;border:1px solid var(--border-color,#444);background:var(--bg-input,#333);color:var(--text-main,#fff);font:13px \'Segoe UI\',sans-serif"><div id="xs-hr"></div></div>' : '') + items(help) + '</div></details>' : '') +
            secs.map(x => '<details class="xs-sec" data-sec="' + x.id + '"' + (x.id === sectionId ? ' open' : '') + '><summary>' + (x.icon || '') + ' ' + esc(x.title) + (x.badge ? ' <small>' + esc(x.badge()) + '</small>' : '') + '</summary><div class="xs-in">' + (x.desc ? '<p class="xs-desc">' + x.desc + '</p>' : '') + (x.fields || []).map(fieldHtml).join('') + (x.actions ? '<div class="xs-acts">' + x.actions.map((a, i) => '<button type="button" class="xs-btn' + (a.danger ? ' danger' : '') + '" data-sact="' + x.id + ':' + i + '">' + esc(a.label) + '</button>').join('') + '</div>' : '') + '</div></details>').join('') +
            (tools.length ? '<details class="xs-sec" data-sec="tools"' + '' + '><summary>🧰 Options de l\'outil</summary><div class="xs-in" data-list="tools">' + items(tools) + '</div></details>' : '') +
            (typeof XSHARE !== 'undefined' && document.getElementById('xsh-btn') ? '<details class="xs-sec" data-sec="share"><summary>🔗 Partager en lecture seule</summary><div class="xs-in"><button type="button" class="xs-item" data-share><span class="i">🔗</span><span class="g">Envoyer ce document en lecture seule<small>Lien, QR code ou page autonome, sans compte</small></span><span>›</span></button></div></details>' : '') +
            (typeof XPROJET !== 'undefined' ? '<details class="xs-sec" data-sec="projet"><summary>🎬 Projet XIII</summary><div class="xs-in"><button type="button" class="xs-item" data-projet><span class="i">🎬</span><span class="g">Fiche complète du projet en cours<small>Nom, type, infos, technique, équipe, nom dans chaque outil, export / import</small></span><span>›</span></button>' + (typeof XIFTTT !== 'undefined' ? '<button type="button" class="xs-item" data-ifttt><span class="i">🔗</span><span class="g">Automatisations IFTTT<small>Fin d\'émission, rushes vérifiés, convocations envoyées → SMS, e-mail, Slack…</small></span><span>›</span></button>' : '') + '</div></details>' : '') +
            (typeof XCHARTE !== 'undefined' ? '<details class="xs-sec" data-sec="charte"><summary>🎨 Charte du projet</summary><div class="xs-in"><button type="button" class="xs-item" data-charte><span class="i">🎨</span><span class="g">Logo, couleur et pied de page sur tous les PDF<small>Commun à toute la suite' + (XCHARTE.get().on ? ' · activée' : '') + '</small></span><span>›</span></button></div></details>' : '') +
            (typeof XPWA !== 'undefined' ? '<details class="xs-sec" data-sec="pwa"><summary>📲 Installer la suite</summary><div class="xs-in"><button type="button" class="xs-item" data-pwa><span class="i">📲</span><span class="g">Installer la suite comme une application<small>En ligne seulement, ou en ligne + hors ligne</small></span><span>›</span></button></div></details>' : '') +
            (typeof XBUNDLE !== 'undefined' ? '<details class="xs-sec" data-sec="bundle"><summary>📦 Projet complet XIII</summary><div class="xs-in"><button type="button" class="xs-item" data-bundle><span class="i">📦</span><span class="g">Exporter / ouvrir un projet complet<small>Tous les outils de la suite dans un seul fichier .xiii</small></span><span>›</span></button></div></details>' : '') +
            '<details class="xs-sec" data-sec="reset"><summary>♻️ Réinitialiser</summary><div class="xs-in"><p class="xs-desc">Remet toutes les valeurs par défaut de ' + esc(c.title || 'cet outil') + ' telles qu\'à l\'origine. Vos projets ne sont pas modifiés.</p><div class="xs-acts"><button type="button" class="xs-btn danger" data-resetall>Réinitialiser les paramètres</button><button type="button" class="xs-btn" data-export>⬇️ Exporter</button><button type="button" class="xs-btn" data-import>📂 Importer</button></div></div></details>' +
            '</div><div class="xs-foot"><span class="g">Application développée par Matthieu Lamotte</span><span>Enregistré dans ce navigateur</span></div></div>';
        document.body.appendChild(ov);
        const P = ov.querySelector('#xs-panel');
        ov.addEventListener('mousedown', e => { if (e.target === ov) close(); });
        ov.querySelector('[data-close]').onclick = close;
        const xsh = ov.querySelector('[data-share]'); if (xsh) xsh.onclick = () => { close(); setTimeout(() => XSHARE.open(), 30); };
        const xai = ov.querySelector('[data-xai]'); if (xai) xai.onclick = () => { close(); setTimeout(() => XAI.openSettings(), 30); };
        const xpr = ov.querySelector('[data-projet]'); if (xpr) xpr.onclick = () => { close(); setTimeout(() => XPROJET.open(), 30); };
        const xif = ov.querySelector('[data-ifttt]'); if (xif) xif.onclick = () => { close(); setTimeout(() => XIFTTT.panel(), 30); };
        const xch = ov.querySelector('[data-charte]'); if (xch) xch.onclick = () => { close(); setTimeout(() => XCHARTE.panel(), 30); };
        const xpw = ov.querySelector('[data-pwa]'); if (xpw) xpw.onclick = () => { close(); setTimeout(() => XPWA.panel(), 30); };
        const xb = ov.querySelector('[data-bundle]'); if (xb) xb.onclick = () => { close(); setTimeout(() => XBUNDLE.panel(), 30); };
        const mb = ov.querySelector('[data-mobile]'); if (mb) mb.onclick = () => { close(); setTimeout(() => MOBILE.click(), 30); };
        ov.querySelectorAll('[data-theme]').forEach(b => b.onclick = () => { setTheme(b.dataset.theme); ov.querySelectorAll('[data-theme]').forEach(x => x.classList.toggle('on', x === b)); });
        ov.querySelector('[data-global]').onchange = e => { const s2 = suite(); if (e.target.checked) { s2.globalTheme = themeNow(); try { const h = JSON.parse(localStorage.getItem('hubXIII.prefs')) || {}; h.theme = s2.globalTheme; localStorage.setItem('hubXIII.prefs', JSON.stringify(h)); } catch (er) { } } else delete s2.globalTheme; wr(SUITE, s2); };
        const hq = ov.querySelector('#xs-hq'); if (hq) { const hr = ov.querySelector('#xs-hr'); hq.oninput = () => { const R = XTOUR.search(hq.value); hr.innerHTML = hq.value.trim().length < 2 ? '' : R.length ? R.map(t => '<button type="button" class="xs-item" data-tk="' + t[0] + '"><span class="i">🎓</span><span class="g">' + esc(t[1]) + '<small>Lancer le tuto' + (t[0] === XTOUR.app ? ' (ici)' : '') + '</small></span><span>›</span></button>').join('') : '<p style="margin:6px 4px;font-size:12px;opacity:.7">Aucun tuto pour « ' + esc(hq.value) + ' » : essayez un autre mot (outil, document, action).</p>'; hr.querySelectorAll('[data-tk]').forEach(b => b.onclick = () => { close(); setTimeout(() => XTOUR.go(b.dataset.tk), 200); }); }; }
        ov.querySelectorAll('[data-list]').forEach(box => { const arr = (box.dataset.list === 'help' ? help : tools); box.querySelectorAll('[data-run]').forEach(b => b.onclick = () => { const it = arr[+b.dataset.run]; if (!it.keep) close(); setTimeout(() => it.run(), 30); }); });
        ov.querySelectorAll('[data-sact]').forEach(b => b.onclick = () => { const [sid, i] = b.dataset.sact.split(':'), a = (c.sections.find(x => x.id === sid).actions || [])[+i]; if (a) a.run({ close, reopen: () => open(sid) }); });
        ov.querySelector('[data-resetall]').onclick = () => { if (!confirm('Réinitialiser tous les paramètres de ' + (c.title || 'cet outil') + ' ?')) return; VALS = {}; wr(KEY(c.app), VALS); runApply(null); open(); };
        ov.querySelector('[data-export]').onclick = () => { const b = new Blob([JSON.stringify({ format: 'xiii-settings', app: c.app, v: 1, values: VALS }, null, 1)], { type: 'application/json' }), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'Parametres_' + (c.title || c.app).replace(/\W+/g, '_') + '_XIII.json'; document.body.appendChild(a); a.click(); setTimeout(() => { a.remove(); URL.revokeObjectURL(a.href); }, 1000); };
        ov.querySelector('[data-import]').onclick = () => { const i = document.createElement('input'); i.type = 'file'; i.accept = '.json'; i.onchange = async () => { try { const d = JSON.parse(await i.files[0].text()); if (!d || d.format !== 'xiii-settings' || d.app !== c.app) throw new Error('Ce fichier ne contient pas de paramètres ' + (c.title || c.app)); VALS = d.values || {}; wr(KEY(c.app), VALS); runApply(null); open(); } catch (e) { alert('⚠️ ' + e.message); } }; i.click(); };
        bind(P);
        const tgt = sectionId && P.querySelector('[data-sec="' + sectionId + '"]'); if (tgt) setTimeout(() => tgt.scrollIntoView({ block: 'start' }), 30);
    }
    function close() { const o = document.getElementById('xs-ov'); if (o) o.remove(); }
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.getElementById('xs-ov')) { close(); e.stopPropagation(); } }, true);

    // ---------- barre du haut normalisée (commune à tous les outils) ----------
    //  gauche : 🏠 Accueil · … boutons propres à l'outil … · 👤 auteur ‖ 🗒️ Nouveau 💾 Enregistrer 📂 Ouvrir ⬇️ Exporter ‖ format + 🖨️ Rendu 📚 DOSSIER
    //  le bouton 📱 Mobile passe dans ce panneau (⚙️ en bas à droite)
    let MOBILE = null;
    function nav() {
        const bar = document.getElementById('top-bar'); if (!bar || bar.dataset.xn) return; bar.dataset.xn = '1';
        if (!document.querySelector('.xn-homeg')) { const h = document.createElement('button'); h.type = 'button'; h.className = 'xn-home'; h.title = 'Revenir à l\'accueil SUITE XIII (votre travail reste enregistré dans ce navigateur)'; h.innerHTML = '<span class="btn-icon">🏠</span><span class="btn-label">Accueil</span>'; h.onclick = () => { try { if (typeof saveProject === 'function') saveProject(false); } catch (er) { } location.href = 'index.html'; }; const hg = document.createElement('span'); hg.className = 'btn-group xn-homeg'; hg.appendChild(h); bar.insertBefore(hg, bar.firstChild); }
        const right = Array.from(bar.children).reverse().find(el => el.querySelector && el.querySelector('button,input,select') && !el.classList.contains('xn-homeg')); if (!right) return;
        const all = Array.from(bar.querySelectorAll('button,select'));
        const oc = b => (b.getAttribute('onclick') || ''), T = b => (b.title || '') + ' ' + (b.textContent || '');
        const pick = test => all.filter(b => !b.dataset.xnk && test(b)).map(b => { b.dataset.xnk = 1; return b; });
        // 📱 version mobile → panneau des paramètres
        const mob = Array.from(document.querySelectorAll('#top-bar button, #toolbar button')).filter(b => !b.dataset.xnk && /^Version mobile/i.test(b.title || '')).map(b => { b.dataset.xnk = 1; return b; });
        if (mob.length) { MOBILE = mob[0]; mob.forEach(b => { b.classList.add('xs-hidden'); const g = b.closest('#toolbar .btn-group'); if (g && !Array.from(g.children).some(k => !k.classList.contains('xs-hidden'))) { g.classList.add('xs-hidden'); const pv = g.previousElementSibling; if (pv && pv.classList.contains('divider')) pv.classList.add('xs-hidden'); } }); }
        const B = {
            nw: pick(b => /^newProject\(/.test(oc(b))),
            sv: pick(b => /^(saveProject|saveAllToBrowser)\(/.test(oc(b))),
            op: pick(b => /project-upload/.test(oc(b))),
            ex: pick(b => /^export(ProjectFile|ProjectToFile)\(/.test(oc(b))),
            fm: pick(b => b.id === 'export-format'),
            rd: pick(b => /^(exportVisual|startGenerate)\(/.test(oc(b)) || /setView\('report'\)/.test(oc(b)) && /Rendu/.test(T(b))),
            ds: pick(b => /^(openSendToDossier|openSendDossier|openSend)\(/.test(oc(b)))
        };
        const auth = document.getElementById('author-name');
        let aw = null;
        if (auth && right.contains(auth)) { aw = document.createElement('span'); aw.className = 'xn-auth'; const parts = [auth]; let pv = auth.previousElementSibling; while (pv && !pv.classList.contains('divider') && !pv.classList.contains('btn-group') && pv.tagName !== 'SELECT') { parts.unshift(pv); pv = pv.previousElementSibling; } auth.parentNode.insertBefore(aw, auth); parts.forEach(x => aw.appendChild(x)); }
        const grp = list => { const g = document.createElement('span'); g.className = 'btn-group xn-g'; list.forEach(x => g.appendChild(x)); return g; };
        const dv = () => { const d = document.createElement('div'); d.className = 'divider'; return d; };
        const files = B.nw.concat(B.sv, B.op, B.ex), rend = B.rd.concat(B.ds);
        const blk = document.createElement('span'); blk.className = 'xn-common';
        if (aw) blk.appendChild(aw);
        if (files.length) { blk.appendChild(dv()); blk.appendChild(grp(files)); }
        if (B.fm.length || rend.length) { blk.appendChild(dv()); B.fm.forEach(x => blk.appendChild(x)); if (rend.length) blk.appendChild(grp(rend)); }
        right.appendChild(blk);
        // nettoyage : groupes vides, séparateurs en double ou en bord
        right.querySelectorAll('.btn-group').forEach(g => { if (!Array.from(g.children).some(k => !k.classList.contains('xs-hidden'))) g.classList.add('xs-hidden'); });
        const tidy = box => { let prev = null; Array.from(box.children).forEach(k => { if (k.classList.contains('xn-common')) { tidy(k); } const vis = !k.classList.contains('xs-hidden') && !(k.tagName === 'SPAN' && !k.className && !k.textContent.trim() && !k.children.length); if (!vis) return; if (k.classList.contains('divider')) { if (!prev || prev.classList.contains('divider')) k.classList.add('xs-hidden'); else prev = k; } else prev = k; }); };
        tidy(right);
        const vis = Array.from(right.querySelectorAll(':scope > *:not(.xs-hidden), :scope > .xn-common > *:not(.xs-hidden)'));
        const firstC = blk.firstElementChild; if (firstC && firstC.classList.contains('divider') && blk.previousElementSibling == null) firstC.classList.add('xs-hidden');
        // séparateur entre la partie propre à l'outil et le bloc commun
        const before = Array.from(right.children).filter(k => k !== blk && !k.classList.contains('xs-hidden'));
        if (before.length && !before[before.length - 1].classList.contains('divider') && aw) blk.insertBefore(dv(), blk.firstChild);
        if (before.length && before[before.length - 1].classList.contains('divider') && !aw && blk.firstElementChild && blk.firstElementChild.classList.contains('divider')) blk.firstElementChild.classList.add('xs-hidden');
    }
    // ---------- initialisation ----------
    function init(cfg) {
        CFG = cfg; VALS = rd(KEY(cfg.app)); FIELDS = {};
        (cfg.display || []).concat(...(cfg.sections || []).map(s => s.fields || [])).forEach(f => { FIELDS[f.k] = f; });
        style(cfg.css);
        // anciens boutons Thème / Guide / Paramètres : regroupés ici
        (cfg.hide || []).forEach(sel => document.querySelectorAll(sel).forEach(el => el.classList.add('xs-hidden')));
        // groupes de boutons devenus vides dans les barres d'outils
        document.querySelectorAll('.btn-group').forEach(g => { const kids = Array.from(g.children); if (kids.length && kids.every(k => k.classList.contains('xs-hidden'))) { g.classList.add('xs-hidden'); const p = g.previousElementSibling; if (p && p.classList.contains('divider')) p.classList.add('xs-hidden'); } });
        // crédit : même emplacement partout (en bas à gauche, hors du badge Netlify)
        if (cfg.credit !== false) { const cr = cfg.creditEl ? document.querySelector(cfg.creditEl) : document.getElementById('dev-credit') || Array.from(document.querySelectorAll('body *')).find(e => e.children.length === 0 && /Application développée par Matthieu Lamotte/.test(e.textContent || '') && /fixed|absolute/.test(getComputedStyle(e).position)); if (cr) cr.classList.add('xs-credit'); }
        let g = document.getElementById('xs-gear'); if (!g) { g = document.createElement('button'); g.id = 'xs-gear'; g.type = 'button'; g.textContent = '⚙️'; document.body.appendChild(g); }
        g.title = 'Paramètres : thème, aide, valeurs par défaut de ' + (cfg.title || 'l\'outil'); g.setAttribute('aria-label', 'Paramètres'); g.onclick = () => open();
        // thème commun à la suite
        const s = suite(); if (s.globalTheme && themeNow() !== s.globalTheme && cfg.theme && cfg.theme.set) { try { cfg.theme.set(s.globalTheme); } catch (e) { } }
        runApply(null);
        if (cfg.app !== 'index' && cfg.nav !== false) { const go = () => { try { nav(); } catch (e) { console.warn('XIII nav', e); } }; XBOOT.ready(go, 50); }
    }
    return { init, open, close, val, set, isSet, all, esc, theme: themeNow, setTheme(t) { try { if (themeNow() !== t && CFG && CFG.theme && CFG.theme.set) CFG.theme.set(t); } catch (e) { } } };
})();

var XRED = (function () {
    var K = 'xiii.anim.reduce';
    function on() { try { return localStorage.getItem(K) !== '0'; } catch (e) { return true; } }
    var st = document.createElement('style');
    st.textContent = 'html.xnotray #xt-tab,html.xnotray #xt-panel,html.xnotray #xt-zone{display:none!important}html.xreduce .btn-label{display:none!important}html.xreduce button,html.xreduce .btn{transition:none!important}#xred-tip{position:fixed;z-index:2147483600;pointer-events:none;background:#111;color:#fff;font:12px "Segoe UI",sans-serif;padding:5px 9px;border-radius:6px;box-shadow:0 3px 10px #0007;white-space:nowrap;display:none}';
    (document.head || document.documentElement).appendChild(st);
    var KT = 'xiii.tray.hide';
    function tray() { try { return localStorage.getItem(KT) === '1'; } catch (e) { return false; } }
    function apply() { document.documentElement.classList.toggle('xreduce', on()); document.documentElement.classList.toggle('xnotray', tray()); }
    function set(v) { try { localStorage.setItem(K, v ? '1' : '0'); } catch (e) {} apply(); }
    apply();
    window.addEventListener('storage', function (e) { if (e.key === K || e.key === KT) apply(); });
    var tip;
    document.addEventListener('mouseover', function (e) {
        if (!on() && !(e.target.closest && e.target.closest('#top-bar,#toolbar'))) return; // dans les barres : bulle toujours, le bouton ne s'élargit plus au survol
        var b = e.target.closest && e.target.closest('button,.btn,a');
        var l = b && b.querySelector('.btn-label');
        if (!l || !l.textContent.trim()) { if (tip) tip.style.display = 'none'; return; }
        if (!tip) { tip = document.createElement('div'); tip.id = 'xred-tip'; document.body.appendChild(tip); }
        tip.textContent = l.textContent.trim();
        var r = b.getBoundingClientRect(); tip.style.display = 'block';
        var w = tip.offsetWidth, x = Math.max(4, Math.min(innerWidth - w - 4, r.left + r.width / 2 - w / 2)), y = r.bottom + 6;
        if (y + 30 > innerHeight) y = r.top - 32;
        tip.style.left = x + 'px'; tip.style.top = y + 'px';
    }, true);
    document.addEventListener('mousedown', function () { if (tip) tip.style.display = 'none'; }, true);
    document.addEventListener('change', function (e) { if (e.target.matches && e.target.matches('[data-xreddash]')) { try { localStorage.setItem('xiii.anim.dash', e.target.checked ? '1' : '0'); } catch (x) { } } if (e.target.matches && e.target.matches('[data-xred]')) set(e.target.checked); if (e.target.matches && e.target.matches('[data-xdz]') && typeof XDASH !== 'undefined') XDASH.setZone(e.target.checked); if (e.target.matches && e.target.matches('[data-xtray]')) { try { localStorage.setItem(KT, e.target.checked ? '0' : '1'); } catch (er) { } apply(); } }, true);
    return { on: on, set: set, tray: tray };
})();

// 📱 XIII Équipe : une fois dans l'application, on y reste (l'accueil ramène à l'application, pas au site)
(function () {
    if (window.__xinapp) return; window.__xinapp = 1;
    var page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    try { if (page === 'equipe.html' && (/Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (window.matchMedia && matchMedia('(display-mode: standalone)').matches))) sessionStorage.setItem('xiii.inapp', '1'); } catch (e) { }
    function inApp() { try { return sessionStorage.getItem('xiii.inapp') === '1'; } catch (e) { return false; } }
    if (!inApp()) return;
    if (page === 'index.html' || page === '') { location.replace('equipe.html'); return; }
    document.addEventListener('click', function (e) {
        var a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
        var u; try { u = new URL(a.getAttribute('href'), location.href); } catch (er) { return; }
        if (u.origin !== location.origin) return;
        var f = (u.pathname.split('/').pop() || 'index.html').toLowerCase();
        if (f === 'index.html' || f === '') { e.preventDefault(); e.stopPropagation(); location.href = 'equipe.html'; return; }
        if (a.target === '_blank') { a.removeAttribute('target'); }
    }, true);
})();
