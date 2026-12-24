// =====================================================================
//  ← MATOS XIII : reprendre « 🎬 Matériel du projet » de MATOS dans l'outil ouvert
//  PLANO (fenêtre « à placer »), PACKINGO (relecture de la liste), SYNO / LUMO / SONO (ajout via le catalogue), DEVISO.
// =====================================================================
(function () {
    const APP = (location.pathname.split('/').pop() || '').replace(/\.html$/, '');
    const J = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
    const say = m => { try { toast(m, 5000); } catch (e) { try { XProj.toast(m, 5000); } catch (x) { } } };
    const KEEP = { lumo: ['LUMIERE'], sono: ['SON'], syno: ['IMAGE', 'SON', 'REGIE'] };
    const FAM = { IMAGE: 'cam', SON: 'son', LUMIERE: 'lum', REGIE: 'vid', GRIP: 'mach', CONSOMMABLES: 'div' };
    function pkg() {
        const s = J('xiii.projets', null), act = s && s.active, pm = (J('matosXIII.parc', {}) || {}).pm || {}, L = ((pm[act || '_'] || pm._ || {}).items || []).filter(i => i.on);
        const p = s && (s.list || []).find(x => x && x.id === act);
        return { format: 'xiii-link', version: 1, kind: 'equipment', from: 'matos', app: 'MATOS XIII', to: APP, ts: Date.now(), project: { name: p ? p.title : '' }, items: L.map(i => ({ name: i.name, qty: i.qty, grp: i.grp, fam: FAM[i.grp], category: i.grp })), cables: [] };
    }
    function take(d) {
        let L = (d.items || []).filter(i => !KEEP[APP] || !i.grp || KEEP[APP].includes(i.grp));
        if (!L.length) { say('Rien à reprendre de MATOS pour cet outil' + (KEEP[APP] ? ' (catégories ' + KEEP[APP].join(', ').toLowerCase() + ')' : '') + ' : cochez des lignes dans 🎬 Matériel du projet'); return; }
        d = Object.assign({}, d, { id: d.id || Math.random().toString(36).slice(2), to: APP, items: L });
        const putBox = () => { try { let b = J('xiii.link.outbox', []) || []; b = b.filter(x => x && x.id !== d.id); b.push(d); localStorage.setItem('xiii.link.outbox', JSON.stringify(b.slice(-10))); } catch (e) { } };
        if (APP === 'plano' && typeof xsPlaceReview === 'function') { const ex = []; L.forEach(i => { for (let k = 0; k < Math.min(+i.qty || 1, 40); k++) ex.push(Object.assign({}, i, { qty: 1 })); }); putBox(); xsPlaceReview(Object.assign({}, d, { items: ex })); return; }
        if (APP === 'packingo' && typeof xReview === 'function') { putBox(); xReview(d); return; }
        if (APP === 'deviso') { putBox(); location.href = 'deviso.html#xlink=' + d.id; location.reload(); return; }
        const A = typeof XCAT !== 'undefined' && XCAT.ADD && XCAT.ADD[APP]; if (!A) { say('Import MATOS indisponible dans cet outil'); return; }
        let n = 0; L.forEach(i => { const C = XCAT.all ? XCAT.all() : [], it = C.find(c => XCAT.name(c).toLowerCase() === String(i.name).toLowerCase()) || { brand: '', model: i.name, cat: i.fam || 'div' };
            for (let k = 0; k < Math.min(+i.qty || 1, APP === 'syno' ? 12 : 60); k++) { try { A.run(it); n++; } catch (e) { } } });
        say('📦 ' + n + XN(n, ' élément(s) repris de MATOS'));
    }
    window.xiiiFromMatos = () => { const d = pkg(); if (!d.items.length) { say('MATOS : aucune ligne cochée dans 🎬 Matériel du projet du projet actif'); return; } take(d); };
    const m = /[#&]xmatos=([\w-]+)/.exec(location.hash || '');
    if (m) { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { } const d = (J('xiii.link.outbox', []) || []).find(x => x && x.id === m[1]); setTimeout(() => d ? take(d) : say('⚠️ Liste MATOS introuvable'), 1800); }
})();
