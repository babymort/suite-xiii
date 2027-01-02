/* GUSTAVE Web, les carnets (carnets.py) : on y dépose des documents, des liens, des vidéos ou du texte ; il ne répond qu'avec ça, et chaque réponse ouvre le passage d'où elle vient.
   Un texte n'est jamais interprété comme du HTML. Application développée par Matthieu Lamotte. */
"use strict";
const CGENRES = { pdf: "PDF", web: "Page web", video: "Vidéo", son: "Son", texte: "Texte collé", fichier: "Document" };
const CQUESTIONS = ["Résume ce carnet", "Quelles sont les dates et les échéances ?", "Quels montants sont cités ?"];
async function ouvrirCarnet(id) {
  let c; try { c = id ? await plusApi("carnets", { faire: "lire", id }) : await plusApi("carnets", { faire: "neuf" }); } catch (x) { return etat(x.message); }
  let minuteur = 0, vivant = true, ouverte = -1;
  const faire = async d => { const r = await plusApi("carnets", { id: c.id, ...d }); c = r; dessiner(); return r; }, dit = H("span", { role: "status", className: "second" }), dire_ = (t, mal) => { dit.textContent = t || ""; dit.className = mal ? "erreur" : "second"; };
  const tenter = f => async (...a) => { dire_(""); try { await f(...a); } catch (x) { dire_(x.message, true); } };
  const titre_ = H("input", { className: "ttitre", value: c.titre, maxLength: 80, ariaLabel: "Nom du carnet", onchange: tenter(() => faire({ faire: "nommer", titre: titre_.value })) });
  const sources = H("div", { className: "csources" }), fil = H("div", { className: "cfil", tabIndex: -1 }), champ = H("textarea", { rows: 1, maxLength: 2000, placeholder: "Ta question", ariaLabel: "Question", oninput: () => { champ.style.height = "auto"; champ.style.height = Math.min(160, champ.scrollHeight) + "px"; } }), envoi = H("button", { className: "fort", type: "submit", textContent: "Demander" });
  const choix = H("input", { type: "file", multiple: true, hidden: true }), colle = H("textarea", { rows: 2, placeholder: "Colle un lien (page, PDF, YouTube…) ou un texte", ariaLabel: "Lien ou texte à ajouter" });
  const occupee = () => c.encours?.etat === "encours";
  const televerser = tenter(async F => { const L = []; for (const f of F) { dire_(`J'envoie ${f.name}`); const r = await fetch(voie("/api/fichier?nom=" + encodeURIComponent(f.name)), { method: "POST", body: f, headers: { "Content-Type": "application/octet-stream" } }), d = await r.json(); if (!r.ok) throw Error(d.erreur); L.push(d.chemin); } dire_(""); if (L.length) await faire({ faire: "ajouter", L }); });
  choix.onchange = () => { const F = [...choix.files]; choix.value = ""; televerser(F); };
  const poserQuestion = tenter(async q => { await faire({ faire: "demander", q }); champ.value = ""; champ.style.height = "auto"; fil.scrollTop = fil.scrollHeight; });
  /* une réponse : son texte, avec des numéros qui ouvrent le passage */
  const reponse = (x, n) => {
    const passages = H("div", { className: "cpassages" }), ouvrir = (k, depuis) => { const b = passages.querySelector(`[data-n="${k}"]`); if (!b) return; const p = b.nextElementSibling; p.hidden = depuis ? false : !p.hidden; b.setAttribute("aria-expanded", String(!p.hidden)); if (depuis) { b.scrollIntoView({ block: "nearest" }); b.focus({ preventScroll: true }); } };
    const bouton_ = s => { const b = H("button", { type: "button", className: "cpassage", onclick: () => ouvrir(s.n) }, H("b", { textContent: s.n }), H("span", { textContent: s.titre + (s.lieu ? `, ${s.lieu}` : "") })); b.dataset.n = s.n; b.setAttribute("aria-expanded", "false"); return b; };
    for (const s of x.S) passages.append(bouton_(s), H("blockquote", { hidden: true }, H("p", { textContent: s.passages[0].replace(/^#{1,6}\s+/gm, "") }), /^https?:/.test(s.url) ? H("a", { href: s.url, target: "_blank", rel: "noopener noreferrer", className: "lien", textContent: "Ouvrir la source" }) : ""));
    const corps = mise(x.r.replace(/((?:\s?\[\d+\])+)\s?([.!?…])/g, "$2$1")); citer(corps, k => ouvrir(k, true));
    return H("section", { className: "cqr", ariaLabel: "Question " + (n + 1) }, H("h3", { textContent: x.q }), corps, x.S.length ? passages : "");
  };
  const citer = (ou, f) => { const T = document.createTreeWalker(ou, NodeFilter.SHOW_TEXT), L = []; while (T.nextNode()) if (/\[\d+\]/.test(T.currentNode.data)) L.push(T.currentNode); for (const t of L) t.replaceWith(...t.data.split(/(\s?\[\d+\])/).map(m => { const k = m.match(/^\s?\[(\d+)\]$/); return k ? H("button", { type: "button", className: "crenvoi", textContent: k[1], ariaLabel: `Voir le passage ${k[1]}`, onclick: () => f(k[1]) }) : m; })); };
  const dessiner = () => {
    const e = c.encours || {}, pris = occupee(); clearTimeout(minuteur); fen.classList.toggle("sans", !c.S.length); if (document.activeElement !== titre_) titre_.value = c.titre;
    envoi.textContent = pris && e.quoi === "question" ? "Arrêter" : "Demander"; envoi.disabled = pris ? e.quoi !== "question" : !c.S.length; champ.disabled = !c.S.length; ajouts.disabled = pris;
    sources.replaceChildren(...c.S.map(s => H("div", { className: "csource" }, H("div", {}, H("b", { textContent: s.nom, title: s.ou || s.nom }), H("small", { textContent: `${CGENRES[s.genre] || "Document"}, ${mot(Math.max(1, Math.round(s.signes / 1800)), "page", "pages")} environ` })), H("button", { className: "rond", ariaLabel: "Retirer " + s.nom, disabled: pris, onclick: tenter(async () => { if (await sur(`Retirer « ${s.nom} » du carnet ?`, { detail: "Le fichier d'origine reste où il est.", oui: "Retirer", danger: true })) await faire({ faire: "retirer", s: s.id }); }) }, ic("fermer")))));
    if (e.quoi === "ajout") dire_(pris ? e.dit || "J'ajoute…" : e.etat === "rate" ? e.erreur : "", e.etat === "rate");
    const bas = fil.scrollHeight - fil.scrollTop - fil.clientHeight < 80, enCours = pris && e.quoi === "question";
    if (ouverte !== c.Q.length) { fil.replaceChildren(...c.Q.map(reponse)); ouverte = c.Q.length; fil.querySelector(".cattente")?.remove(); fil.lastElementChild?.scrollIntoView({ block: "start" }); }
    fil.querySelector(".cattente")?.remove(); fil.querySelector(".cvide")?.remove();
    if (enCours) { const t = mise(e.texte || ""); fil.append(H("section", { className: "cqr cattente" }, H("h3", { textContent: e.q }), H("p", { className: "second", role: "status", textContent: e.dit || "Je cherche…" }), t)); if (bas || !e.texte) fil.scrollTop = fil.scrollHeight; }
    else if (e.quoi === "question" && e.etat === "rate") dire_(e.erreur, true);
    if (!c.Q.length && !enCours) fil.append(H("div", { className: "cvide" }, H("h3", { textContent: c.S.length ? "Pose ta première question" : "Ajoute de quoi lire" }), H("p", { className: "second", textContent: c.S.length ? "Il répond seulement avec ces sources. Le numéro après chaque fait ouvre le passage." : "Contrats, notices, cours, scénarios, articles, vidéos. Tout est lu sur ce PC et rien n'en sort." }), ...c.S.length ? [H("div", { className: "cidees" }, ...CQUESTIONS.map(q => H("button", { type: "button", textContent: q, disabled: pris, onclick: () => poserQuestion(q) })))] : []));
    if (pris && vivant) minuteur = setTimeout(async () => { try { const r = await plusApi("carnets", { faire: "lire", id: c.id }); if (vivant) { c = r; dessiner(); } } catch { if (vivant) minuteur = setTimeout(dessiner, 2500); } }, 700);
  };
  const ajouts = H("fieldset", { className: "cajouts" }, H("button", { type: "button", textContent: "Choisir des fichiers", onclick: () => choix.click() }), choix, colle, H("button", { type: "button", textContent: "Ajouter", onclick: tenter(async () => { const t = colle.value.trim(); if (!t) return; await faire({ faire: "ajouter", L: /^(https?:\/\/\S+\s*)+$/.test(t) ? t.split(/\s+/) : [t] }); colle.value = ""; }) }));
  const fen = H("dialog", { className: "tableau carnet", ariaLabel: "Carnet" }, H("header", { className: "thaut" }, titre_, dit, H("button", { className: "rond", ariaLabel: "Fermer", onclick: () => fen.close() }, ic("fermer"))),
    H("div", { className: "ccorps" }, H("aside", { ariaLabel: "Sources" }, H("h3", { textContent: "Sources" }), sources, ajouts), H("main", {}, fil, H("form", { className: "tbas", onsubmit: e => { e.preventDefault(); if (occupee()) return tenter(() => faire({ faire: "arreter" }))(); const q = champ.value.trim(); if (q) poserQuestion(q); } }, champ, envoi))));
  champ.addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); envoi.click(); } });
  fen.addEventListener("dragover", e => { e.preventDefault(); e.stopPropagation(); }); fen.addEventListener("drop", e => { e.preventDefault(); e.stopPropagation(); if (e.dataTransfer.files.length) televerser([...e.dataTransfer.files]); });
  fen.onclose = () => { vivant = false; clearTimeout(minuteur); fen.remove(); }; document.body.append(fen); fen.showModal(); dessiner(); (c.S.length ? champ : colle).focus({ preventScroll: true });
}
PAGES.carnets = async function (ou, x, r) {
  r ||= await plusApi("carnets"); ou.replaceChildren(tete(x.nom, "Dépose un contrat, une notice, un cours ou une vidéo. Il répond seulement avec ça, et montre la page d'où vient chaque fait."), H("button", { className: "fort", textContent: "Nouveau carnet", onclick: () => { $("hub").close(); ouvrirCarnet(""); } }),
    ...r.L.map(y => lignePlus(y.titre, `${ditQuand(y.t)}, ${mot(y.n, "source", "sources")}.`, H("button", { textContent: "Ouvrir", ariaLabel: "Ouvrir " + y.titre, onclick: () => { $("hub").close(); ouvrirCarnet(y.id); } }), H("button", { textContent: "Effacer", ariaLabel: "Effacer " + y.titre, onclick: tenterPlus(async () => { if (await sur(`Effacer « ${y.titre} » ?`, { detail: "Les questions et les réponses partent avec. Tes fichiers d'origine restent où ils sont.", oui: "Effacer", danger: true })) { PAGES.carnets(ou, x, await plusApi("carnets", { faire: "effacer", id: y.id })); sousMenu(); } }) }))));
};
