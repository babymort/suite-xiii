// =====================================================================
//  SUITE XIII — XUNDO : historique (annuler / rétablir) et versions nommées
//  Pour les outils sans historique propre. Injecté avec les paramètres (inject_settings.py).
//  Principe : après chaque action de l'utilisateur, l'état du projet est comparé au précédent ;
//  s'il a changé, l'ancien état est empilé. Ctrl+Z / Ctrl+Maj+Z (ou Ctrl+Y), boutons ↶ ↷ et 🕘.
// =====================================================================
const XUNDO = (() => {
    const AD = {
        cadro: { get: () => ({ S, PLANS, MY, NAME, AUTH }), set: v => { S = v.S; PLANS = v.PLANS; MY = v.MY; NAME = v.NAME; AUTH = v.AUTH; }, after: () => { try { const a = document.getElementById('project-name'), b = document.getElementById('author-name'); if (a) a.value = NAME; if (b) b.value = AUTH; } catch (e) { } saveState(false); renderAll(); } },
        _P: { get: () => P, set: v => { P = v; }, after: () => { try { [['project-name', 'name'], ['author-name', 'author']].forEach(([id, k]) => { const el = document.getElementById(id); if (el && P && typeof P[k] === 'string') el.value = P[k]; }); } catch (e) { } renderAll(); saveProject(false); } }
    };
    const MAX = 80, LIMIT = 4e6;
    let A = null, app = '', last = '', undo = [], redo = [], uAt = [], rAt = [], lastAt = Date.now(), busy = false, t = null, big = false;
    const snap = () => { try { return JSON.stringify(A.get(), (k, v) => k === 'updated' || k === 'savedAt' || k === 'lastSave' || k === 'fdrPlans' || k === 'fdrPlansAt' ? undefined : v); } catch (e) { return ''; } }; // les dates d'enregistrement ne comptent pas comme une modification
    function check() {
        if (busy || !A) return; const s = snap(); if (!s || s === last) return;
        if (s.length > LIMIT) { big = true; last = s; undo = []; redo = []; ui(); return; }
        big = false; if (last && last !== 'null') { undo.push(last); uAt.push({ at: lastAt, d: s.length - last.length }); if (undo.length > MAX) { undo.shift(); uAt.shift(); } } redo = []; rAt = []; last = s; lastAt = Date.now(); ui();
    }
    const later = () => { clearTimeout(t); t = setTimeout(check, 350); };
    function apply(s) { busy = true; try { A.set(JSON.parse(s)); last = s; A.after(); } catch (e) { console.warn('XUNDO', e); } busy = false; ui(); }
    function doUndo() { check(); if (!undo.length) { msg(big ? 'Historique désactivé : projet trop volumineux' : 'Rien à annuler'); return; } redo.push(last); rAt.push({ at: lastAt }); apply(undo.pop()); lastAt = (uAt.pop() || {}).at || Date.now(); msg('↶ Annulé'); }
    function doRedo() { if (!redo.length) { msg('Rien à rétablir'); return; } undo.push(last); uAt.push({ at: lastAt }); apply(redo.pop()); lastAt = (rAt.pop() || {}).at || Date.now(); msg('↷ Rétabli'); }
    function msg(m) { try { if (typeof toast === 'function') toast(m); } catch (e) { } }
    function ui() { const u = document.getElementById('xu-undo'), r = document.getElementById('xu-redo'); if (u) { u.disabled = !undo.length; u.title = 'Annuler (Ctrl+Z)' + (undo.length ? ' · ' + undo.length + XN(undo.length, ' étape(s)') : ''); } if (r) { r.disabled = !redo.length; r.title = 'Rétablir (Ctrl+Maj+Z)' + (redo.length ? ' · ' + redo.length + XN(redo.length, ' étape(s)') : ''); } }
    // ---------- versions nommées (dans ce navigateur) ----------
    const VK = () => 'xiii.versions.' + app;
    const vList = () => { try { return JSON.parse(localStorage.getItem(VK()) || '[]'); } catch (e) { return []; } };
    const vSave = l => { try { localStorage.setItem(VK(), JSON.stringify(l)); return true; } catch (e) { msg('⚠️ Stockage plein : supprimez d\'anciennes versions'); return false; } };
    const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    function versions() {
        check(); const old = document.getElementById('xu-ov'); if (old) old.remove();
        const o = document.createElement('div'); o.id = 'xu-ov'; o.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.65);z-index:10060;display:flex;align-items:center;justify-content:center';
        const draw = () => {
            const l = vList();
            o.innerHTML = '<div style="background:var(--bg-menu,#2d2d2d);color:var(--text-main,#fff);width:520px;max-width:94vw;max-height:84vh;overflow:auto;border-radius:8px;border:1px solid var(--border-color,#444);padding:18px;font-size:13px">' +
                '<div style="display:flex;justify-content:space-between;margin-bottom:10px"><b style="font-size:15px">🕘 Historique et versions</b><span id="xu-x" style="cursor:pointer;font-size:18px">✕</span></div>' +
                '<p style="margin:0 0 10px;color:var(--text-dim,#999)">' + (big ? 'Projet trop volumineux pour l\'historique automatique ; les versions nommées restent possibles.' : undo.length + XN(undo.length, ' étape(s) à annuler · ') + redo.length + ' à rétablir (Ctrl+Z / Ctrl+Maj+Z). L\'historique est remis à zéro au rechargement de la page.') + '</p>' + (undo.length || redo.length ? '<div style="margin:0 0 12px;max-height:220px;overflow:auto;border:1px solid var(--border-color,#444);border-radius:8px;padding:4px"><div style="font-size:11px;color:var(--text-dim,#999);padding:4px 6px">Étapes : cliquer pour revenir à cet état</div>' + rAt.map((m, i) => ({ m, k: -(rAt.length - i) })).concat([{ m: { at: lastAt }, k: 0 }]).concat(uAt.map((m, i) => ({ m, k: uAt.length - i })).reverse()).map(x => '<div data-st="' + x.k + '" style="display:flex;gap:8px;align-items:center;padding:5px 8px;border-radius:6px;cursor:' + (x.k ? 'pointer' : 'default') + ';' + (x.k === 0 ? 'background:rgba(240,179,120,.18);font-weight:700' : x.k < 0 ? 'opacity:.55' : '') + '"><span style="width:18px;text-align:center">' + (x.k === 0 ? '●' : x.k < 0 ? '↷' : '↶') + '</span><span style="flex:1">' + (x.k === 0 ? 'État actuel' : x.k < 0 ? 'Rétablir ' + (-x.k) + ' étape' + (x.k < -1 ? 's' : '') : 'Annuler ' + x.k + ' étape' + (x.k > 1 ? 's' : '')) + (x.m.d ? ' <small style="color:var(--text-dim,#999)">(' + (x.m.d > 0 ? '+' : '') + x.m.d + ' car.)</small>' : '') + '</span><small style="color:var(--text-dim,#999)">' + new Date(x.m.at || Date.now()).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) + '</small></div>').join('') + '</div>' : '') +
                '<div style="display:flex;gap:6px;margin-bottom:12px"><input id="xu-n" type="text" placeholder="Nom de la version (ex. « V2 après repérage »)" style="flex:1"><button id="xu-s">📌 Enregistrer cette version</button></div>' +
                (l.length ? l.slice().reverse().map(v => '<div style="display:flex;gap:8px;align-items:center;padding:7px 9px;border:1px solid var(--border-color,#444);border-radius:6px;margin-bottom:6px"><div style="flex:1;min-width:0"><b>' + esc(v.n) + '</b><br><small style="color:var(--text-dim,#999)">' + new Date(v.ts).toLocaleString('fr-FR') + ' · ' + Math.max(1, Math.round(v.d.length / 1024)) + ' Ko</small></div><button data-r="' + v.id + '">↩ Revenir</button><button data-d="' + v.id + '" title="Supprimer">🗑</button></div>').join('') : '<p style="color:var(--text-dim,#999)">Aucune version enregistrée pour cet outil.</p>') + '</div>';
            o.querySelector('#xu-x').onclick = () => o.remove();
            o.querySelectorAll('[data-st]').forEach(r => r.onclick = () => { let k = +r.dataset.st; if (!k) return; while (k > 0 && undo.length) { doUndo(); k--; } while (k < 0 && redo.length) { doRedo(); k++; } draw(); });
            o.querySelector('#xu-s').onclick = () => { const s = snap(); if (!s) return; const n = o.querySelector('#xu-n').value.trim() || 'Version du ' + new Date().toLocaleString('fr-FR'); const L = vList(); L.push({ id: Math.random().toString(36).slice(2, 9), n, ts: Date.now(), d: s }); while (L.length > 30) L.shift(); if (vSave(L)) { msg('📌 Version « ' + n + ' » enregistrée'); draw(); } };
            o.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { const v = vList().find(x => x.id === b.dataset.r); if (!v) return; check(); if (last && last !== v.d) { undo.push(last); redo = []; } apply(v.d); o.remove(); msg('↩ Version « ' + v.n + ' » restaurée (Ctrl+Z pour revenir)'); });
            o.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { vSave(vList().filter(x => x.id !== b.dataset.d)); draw(); });
        };
        draw(); o.addEventListener('mousedown', e => { if (e.target === o) o.remove(); }); document.body.appendChild(o);
    }
    function init(name) {
        app = name; A = AD[name] || AD._P; try { A.get(); } catch (e) { A = null; return; }
        last = snap(); setTimeout(() => { if (!undo.length) last = snap(); }, 900); // boutons placés tôt (avant l'affichage) : état de départ relu une fois l'outil chargé
        ['pointerup', 'change', 'keyup', 'drop', 'input'].forEach(ev => document.addEventListener(ev, later, true));
        document.addEventListener('keydown', e => {
            if (!(e.ctrlKey || e.metaKey) || e.altKey) return; const k = e.key.toLowerCase(), tg = e.target, typing = tg && (tg.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName));
            if (typing) return; // annulation native du texte dans les champs
            if (k === 'z' && !e.shiftKey) { e.preventDefault(); e.stopImmediatePropagation(); doUndo(); } else if ((k === 'z' && e.shiftKey) || k === 'y') { e.preventDefault(); e.stopImmediatePropagation(); doRedo(); }
        }, true);
        const tb = document.getElementById('toolbar');
        if (tb && !document.getElementById('xu-undo')) {
            const g = document.createElement('span'); g.className = 'btn-group'; g.id = 'xu-group';
            g.innerHTML = '<button id="xu-undo" disabled><span class="btn-icon">↶</span></button><button id="xu-redo" disabled><span class="btn-icon">↷</span></button><button id="xu-ver" title="Historique et versions nommées"><span class="btn-icon">🕘</span></button>';
            const dv = document.createElement('div'); dv.className = 'divider';
            const anchor = tb.querySelector('.divider'); if (anchor) { anchor.after(g); g.after(dv.cloneNode()); } else tb.appendChild(g);
            g.querySelector('#xu-undo').onclick = doUndo; g.querySelector('#xu-redo').onclick = doRedo; g.querySelector('#xu-ver').onclick = versions; ui();
        }
        setInterval(() => { if (!big) check(); }, 4000); // changements faits sans interaction directe (imports, réseau)
    }
    return { init, undo: doUndo, redo: doRedo, versions, get size() { return undo.length; } };
})();

(function(){ const go = () => (typeof XBOOT !== 'undefined' ? XBOOT.ready(() => XUNDO.init(XIII_APP), 600) : setTimeout(() => XUNDO.init(XIII_APP), 600)); if (document.readyState === 'complete') go(); else window.addEventListener('load', go); })();
