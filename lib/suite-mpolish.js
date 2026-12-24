// SUITE XIII — module commun. Source : xiii-src/suite-mpolish.js
// =====================================================================
//  SUITE XIII — XMPOLISH : finition de l'application téléphone (saison 7, audit ui-ux-pro-max)
//  • écran vide : titre à taille normale (22 px au lieu de 38), « 📱 Mobile » redevient un mot du texte ;
//  • le bouton rond « + » se cache tant que l'écran est vide (les vrais boutons sont déjà là, il les chevauchait) ;
//  • cibles tactiles : 44 px de haut minimum pour les boutons et champs ;
//  • petits textes à 12-13 px minimum, libellés de champs en casse normale (seuls les titres de partie restent en capitales) ;
//  • une seule formule courte pour « passer le projet du bureau au téléphone » ;
//  • titres d'outil longs : taille réduite plutôt que coupés (« STORYBOARDO … »).
// =====================================================================
(function () {
    if (window.XMPOLISH) return; window.XMPOLISH = 1;
    const css = '.m-empty>b{font-size:22px!important;line-height:1.25;margin:10px 0 6px!important}' +
        '.m-empty p b,.m-empty .m-hint b{display:inline!important;font-size:inherit!important;margin:0!important}' +
        'body:has(.m-empty) .m-fab,body:has(.m-empty) #gm-fab{display:none!important}' +
        '@media (pointer:coarse){button:not(.m-fab):not(#gm-fab),select,input:not([type=checkbox]):not([type=radio]):not([type=range]){min-height:44px}}' +
        '.m-top .m-title small,.m-credit,.m-field>span,.b-lbl,.b-key small,.d-big button small,.d-sug,.tile i{font-size:13px!important}' +
        '.m-sec{font-size:12px!important;letter-spacing:.06em!important}' +
        '.m-field>span,.b-lbl,.tile small,.b-key span,.b-sum span,.tbl th,.b-tab th{text-transform:none!important;letter-spacing:0!important}' +
        '.tile small,.b-key span,.b-sum span,.tbl th,.b-tab th,.d-pill-mine{font-size:12px!important}' +
        '.m-title b{font-size:clamp(13px,4.2vw,16px)!important;letter-spacing:.03em!important}';
    const st = document.createElement('style'); st.id = 'xmpolish'; st.textContent = css; (document.head || document.documentElement).appendChild(st);
    // Une seule formule pour expliquer le passage bureau → téléphone (l'audit en trouvait trois, longues, selon l'outil)
    const one = () => { const t = ((document.querySelector('.m-title b') || {}).textContent || '').replace(/\s*XIII\s*$/, '').trim() || 'l\'outil';
        return 'Sur l\'ordinateur, dans ' + t + ', touchez <b>📱 Mobile</b> puis scannez le QR code. Vous pouvez aussi ouvrir ici le lien ou le fichier reçu.'; };
    const RX = /Envoyer vers le mobile|touchez[^.]{0,40}Mobile/;
    function unify() {
        document.querySelectorAll('p,.m-hint,ol,small').forEach(e => { if (e.dataset.xone || e.closest('.m-empty') || !RX.test(e.textContent) || e.textContent.length > 400 || e.querySelector('button,input')) return;
            const html = one(); if (e.tagName === 'OL') { const p = document.createElement('p'); p.className = 'm-hint'; p.dataset.xone = 1; p.innerHTML = html; e.replaceWith(p); } else { e.dataset.xone = 1; e.innerHTML = html; } });
    }
    const go = () => { unify(); new MutationObserver(() => { clearTimeout(go.t); go.t = setTimeout(unify, 120); }).observe(document.body, { childList: true, subtree: true }); };
    if (document.body) go(); else document.addEventListener('DOMContentLoaded', go);
})();

// STORYBOARDO et DECOUP sur téléphone relisent un envoi de l'ordinateur : sans envoi, le concert d'exemple permet de voir l'outil
(function () {
    const A = (location.pathname.match(/(storyboardo|decoup)-m(\.html)?$/) || [])[1]; if (!A) return;
    const add = () => {
        const f = document.querySelector('.m-card.accent #i-f'); if (!f || document.getElementById('i-ex')) return;
        const b = document.createElement('button'); b.type = 'button'; b.id = 'i-ex'; b.className = 'm-btn'; b.style.cssText = 'width:100%;margin-top:10px'; b.textContent = 'Essayer avec un exemple';
        b.onclick = async () => { b.disabled = true; try { const r = await fetch('presentation/exemple-' + A + '.json'); if (!r.ok) throw new Error(r.status); await window.onEnv(await r.json()); } catch (e) { b.disabled = false; if (window.XM && XM.toast) XM.toast('L\'exemple n\'a pas pu être chargé : vérifiez la connexion', 4000); else b.textContent = 'Connexion nécessaire, réessayer'; } };
        f.closest('.m-actions').after(b);
    };
    const go = () => { add(); new MutationObserver(add).observe(document.body, { childList: true, subtree: true }); };
    if (document.readyState !== 'loading') go(); else document.addEventListener('DOMContentLoaded', go);
})();

// arrivée depuis la page de présentation : l'exemple s'ouvre sans appui de plus (l'outil déjà rempli n'est pas touché, son écran vide n'est pas affiché)
(function () {
    let t = 0; try { t = +localStorage.getItem('xiii.want.mob') || 0; localStorage.removeItem('xiii.want.mob'); } catch (e) { }
    if (!t || Date.now() - t > 30000) return;
    let n = 0; const go = () => { const b = [...document.querySelectorAll('button')].find(x => x.offsetParent && /^\W*Essayer avec un exemple/.test(x.textContent)); if (b) b.click(); else if (++n < 20) setTimeout(go, 300); };
    if (document.readyState === 'complete') setTimeout(go, 300); else addEventListener('load', () => setTimeout(go, 300));
})();
