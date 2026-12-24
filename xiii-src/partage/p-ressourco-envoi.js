// =====================================================================
//  → RESSOURCO XIII : fenêtre d'envoi commune (PACKINGO, CALL SHEETO, CONDUCO)
//  cfg = { title, rows: [[libellé, valeur]], note, file, make: () => payload | null, empty }
// =====================================================================
function xiiiToRessourco(cfg) {
    const old = document.getElementById('xr-send'); if (old) old.remove();
    const E = XIII.esc, o = document.createElement('div'); o.id = 'xr-send';
    o.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.65);z-index:10050;display:flex;align-items:center;justify-content:center;';
    const btnA = 'border-color:rgba(var(--accent,240,179,120),.85);background:rgba(var(--accent,240,179,120),.28);';
    const say = (m, ms) => { try { if (typeof toast === 'function') { toast(m, ms); return; } } catch (e) { } XProj.toast(m, ms); };
    const draw = () => {
        o.innerHTML = '<div style="background:var(--bg-menu,#2d2d2d);color:var(--text-main,#fff);width:560px;max-width:94vw;max-height:88vh;overflow-y:auto;border-radius:8px;border:1px solid var(--border-color,#444);padding:20px;box-shadow:0 4px 15px rgba(0,0,0,.5);font-size:13px;">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;border-bottom:1px solid var(--border-color,#444);padding-bottom:8px;"><b style="font-size:15px;">📝 ' + E(cfg.title) + '</b><span id="xr-x" style="cursor:pointer;font-weight:bold;color:var(--text-muted,#aaa);padding:0 4px;">✕</span></div>' +
            (cfg.options ? '<div style="display:flex;flex-direction:column;gap:6px;margin-bottom:12px;">' + cfg.options() + '</div>' : '') +
            '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px 14px;padding:10px 12px;border:1px solid var(--border-color,#444);border-radius:6px;background:var(--bg-panel-alt,#252525);margin-bottom:14px;">' +
            cfg.rows().map(([k, v]) => '<div><div style="font-size:10.5px;color:var(--text-dim,#888);">' + E(k) + '</div><div>' + E(String(v)) + '</div></div>').join('') + '</div>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap;"><button id="xr-go" style="flex:2;padding:10px;font-size:13.5px;' + btnA + '">📝 Envoyer vers RESSOURCO XIII</button><button id="xr-file" style="flex:1;padding:10px;" title="Fichier Suite XIII à importer dans RESSOURCO XIII (📥 Importer), à transmettre ou archiver">⬇️ Fichier Suite XIII</button></div>' +
            '<p style="font-size:11px;color:var(--text-dim,#888);margin:12px 0 0;line-height:1.45;">' + cfg.note + '</p></div>';
        o.querySelector('#xr-x').onclick = () => o.remove();
        o.querySelectorAll('[data-xd]').forEach(el => el.onchange = () => { cfg.onOpt && cfg.onOpt(el); draw(); });
        o.querySelector('#xr-file').onclick = () => { const d = cfg.make(); if (!d) { o.remove(); say(cfg.empty); return; } d.id = XIII.id(); XIII.dl(new Blob([JSON.stringify(d)], { type: 'application/json' }), cfg.file(d) + '.xiii.json'); o.remove(); say('⬇️ Fichier Suite XIII téléchargé : importez-le dans RESSOURCO XIII (📥 Importer)'); };
        o.querySelector('#xr-go').onclick = () => {
            const d = cfg.make(); if (!d) { o.remove(); say(cfg.empty); return; }
            d.id = XIII.id(); d.to = 'ressourco';
            try {
                let box = []; try { box = JSON.parse(localStorage.getItem('xiii.link.outbox')) || []; } catch (e) { box = []; }
                const week = 7 * 24 * 3600 * 1000;
                box = box.filter(x => x && Date.now() - (x.ts || 0) < week && !(x.to === d.to && x.from === d.from && x.kind === d.kind)).slice(-8);
                box.push(d); localStorage.setItem('xiii.link.outbox', JSON.stringify(box));
            } catch (e) { o.remove(); say('⚠️ Envoi direct impossible : utilisez « ⬇️ Fichier Suite XIII »'); return; }
            const w = window.open('ressourco.html#xlink=' + d.id, '_blank'); o.remove();
            if (!w) say('Prêt : ouvrez RESSOURCO XIII, l\'envoi vous sera proposé (📥 Importer)', 6000);
        };
    };
    o.addEventListener('mousedown', e => { if (e.target === o) o.remove(); });
    document.body.appendChild(o); draw();
}
