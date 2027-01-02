# OS XIII — les carnets : lire ses sources, retrouver le bon passage, ne répondre qu'avec, et la page.
#   python3 tests/carnets.py [CHEMINS DU CERVEAU] [--vues=DOSSIER]
# Application développée par Matthieu Lamotte.
import json, os, sys, tempfile, time, types, zipfile
VRAI = os.path.expanduser("~"); H = os.environ["HOME"] = os.environ["USERPROFILE"] = os.path.realpath(tempfile.mkdtemp()); [os.environ.pop(k, None) for k in ("XDG_RUNTIME_DIR", "XDG_CONFIG_HOME", "XDG_DATA_HOME", "XDG_DOCUMENTS_DIR", "GUSTAVE_MODELES")]
ICI = [a for a in sys.argv[1:] if not a.startswith("--")] or [os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "config/includes.chroot/usr/lib/xiii")]; sys.path[:0] = ICI; sys.dont_write_bytecode = True
if sys.platform == "win32": import gustave_windows; gustave_windows.brancher(maison=H)
for s in (sys.stdout, sys.stderr): s.reconfigure(encoding="utf-8")
from xiii import config
P_ = os.path.join(ICI[0], "../../share/xiii")
if os.path.isdir(P_): config.partage = lambda n: os.path.join(P_, n)
from xiii import carnets as K, gustave as G, majordome as MJ, page_locale as L, recherche as R_
from xiii.francais import plat
rates = []
def dire(ok, t, d=""): print(("OK        " if ok else "ÉCHEC     ") + "Carnets : " + t + ("" if ok else "  → %r" % (d,)), flush=True); ok or rates.append(t)
def leve(f, *a, **k):
    try: f(*a, **k); return ""
    except ValueError as e: return str(e)
def fin(): print("\n%d raté(s)" % len(rates)); sys.stdout.flush(); os._exit(bool(rates))
vues_ = next((a[7:] for a in sys.argv[1:] if a.startswith("--vues=")), "")

BAIL = "# Contrat de location\n\nLe dépôt de garantie est de 850 €, rendu sous un mois après la remise des clés.\n\nLe préavis est de trois mois, réduit à un mois en zone tendue. Le loyer est payé le 5 de chaque mois."
LONG = "\n\n".join("Article %d. Le prestataire livre la pièce numéro %d au client sous %d jours ouvrés, sauf retard du transporteur." % (i, i * 7, i + 3) for i in range(1, 160))
f = os.path.join(H, "Notice four.txt"); open(f, "w", encoding="utf-8").write("Nettoyage : lancer la pyrolyse à 500 degrés pendant 2 h 15. La porte se verrouille.\n\nGarantie : deux ans à partir de la facture.")
c = K.neuf(); i = c["id"]; c = K.ajouter(i, BAIL); dire(c["titre"] == "Contrat de location" and c["S"][0]["genre"] == "texte", "un texte collé devient une source, et donne son nom au carnet", c)
K.ajouter(i, LONG); c = K.ajouter(i, f); dire(c["S"][2]["nom"] == "Notice four.txt" and os.path.exists(f), "un fichier est lu sur place, sans être déplacé", c["S"])
dire("déjà" in leve(K.ajouter, i, f) and "ni fichier" in leve(K.ajouter, i, "rien ici") and "plus là" in leve(K.lire, "00000000") and "plus là" in leve(K.lire, "../../x"), "ce qui ne peut pas entrer est refusé avec une raison")
un = lambda q: K.chercher(c, q, 1500); dire("850" in un("quel est le dépôt de garantie")[0]["passages"][0] and any("Article 42." in s["passages"][0] for s in un("que dit l'article 42")) and any("pyrolyse" in s["passages"][0] for s in un("à combien de degrés la pyrolyse")), "le bon passage, même au milieu d'un long document", un("que dit l'article 42"))
appels = []
def m(consigne, t, n):
    appels.append(consigne)
    if consigne is K.AUTRES: return "dépôt de garantie, garantie, remise des clés"
    k = next((x for x in t.split("\n\n") if "850" in x and x[0] == "["), "[1]"); return "Le dépôt est de 850 €, rendu sous un mois %s. Il faut aussi payer 999 € [1]." % k[:k.index("]") + 1].strip()
r, S = K.repondre(c, "combien de caution ?", m, 1500); dire(K.AUTRES in appels and "850" in r and "999" not in r and r.count("[1]") == 1 and "850" in S[0]["passages"][0], "« caution » trouve « dépôt de garantie », et un chiffre inventé est retiré", (r, S))
r, S = K.repondre(c, "quel est le club préféré de Zidane", lambda c_, t, n: "football, maillot" if c_ is K.AUTRES else "Ce n'est pas dans ce carnet.", 1500); dire(r.startswith("Ce n'est pas dans ce carnet") and not S, "ce qui n'y est pas : il le dit", r)
appels.clear(); r, S = K.repondre(c, "Résume ce carnet", lambda c_, t, n: appels.append(t) or "Un bail et des conditions de livraison.\n- Le dépôt est de 850 € [1]\n- La pyrolyse dure 2 h 15 [%d]" % t.count("\n["), 3000); dire("Notice four" in appels[0] and "Contrat de location" in appels[0] and "Article 1." in appels[0], "« résume » lit chaque source, pas seulement la première", appels[0][:300])
r, S = K.repondre(c, "le préavis ?", lambda c_, t, n: "- Le préavis est de trois mois pour M. Karim Benali [1-2].\n- Ce n'est pas dans ce carnet [1].", 1500); dire(r == "- Le préavis est de trois mois pour M. Karim Benali [1]." and len(S) == 1, "« ce n'est pas dans ce carnet » disparaît quand il vient de répondre ; « M. Benali » reste entier", r)
dire(K.repondre(dict(c, S=[]), "x", None)[0].startswith("Ce carnet est vide"), "un carnet vide le dit")
v = K._minutes(K._vtt("WEBVTT\n\n00:00:01.000 --> 00:00:03.000\nBonjour <c>à tous</c>\n\n00:00:03.000 --> 00:00:05.000\nBonjour à tous\non parle de lumière\n\n00:01:10.000 --> 00:01:12.000\nle contre-jour")); dire([x["l"] for x in v] == ["0:01", "1:10"] and v[0]["t"] == "Bonjour à tous on parle de lumière", "les sous-titres d'une vidéo, minute par minute, sans répétition", v)
vrai = R_.lire_page; R_.lire_page = lambda u, d=10: ("Une page", ["La FX3 pèse 715 grammes avec sa batterie.", "Elle filme en 4K."]); c2 = K.ajouter(K.neuf("Web")["id"], "https://exemple.fr/fx3"); R_.lire_page = vrai; dire(c2["S"][0]["genre"] == "web" and c2["S"][0]["ou"].startswith("https"), "une page web", c2["S"])
dire("Rien" in K.o_chercher("zzz qqq", "Web") or "extraits" not in K.o_chercher("poids de la FX3", "Web") and "715" in K.o_chercher("poids de la FX3", "Web"), "l'outil du grand modèle rend les passages", K.o_chercher("poids de la FX3", "Web"))
# --- dans la conversation
vus = []; Sx = types.SimpleNamespace(dernier={}, d=types.SimpleNamespace(messages=[], ecran=types.SimpleNamespace(etat=lambda t: None), montrer_visuel=lambda *a: vus.append(a)), dire=lambda t: t, note=lambda *a, **k: None, modele=lambda c_, M, **k: m(c_, M[0]["content"], 0))
g = lambda t: MJ.Majordome.g_carnet(Sx, t, plat(t)); r = g("Dans mon carnet contrat de location, quel est le dépôt de garantie ?"); dire(r and "850" in r and "[1] Contrat de location" in r, "« dans mon carnet… » répond avec la source", r)
r = g("ouvre mon carnet Web"); dire(vus and vus[-1][2] == "carnet" and "Web" in r, "« ouvre mon carnet… »", r); r = g("fais un carnet sur mon voyage au Japon"); dire(vus[-1][1] == "Voyage au Japon", "« fais un carnet sur… »", vus[-1])
dire([g(t) for t in ("c'est quoi un carnet de timbres", "note dans mon carnet d'adresses", "quelle heure est-il", "achète un carnet")] == [None] * 4, "le reste de la conversation n'est pas touché", [g(t) for t in ("c'est quoi un carnet de timbres", "note dans mon carnet d'adresses", "achète un carnet")])
K.retirer(i, c["S"][1]["id"]); dire(len(K.lire(i)["S"]) == 2 and len(os.listdir(K._d(i))) == 3, "une source retirée ne laisse rien")

try: from playwright.sync_api import sync_playwright
except ImportError: print("INFO      pas de navigateur ici : la page n'est pas essayée"); fin()
G.pret = G.repond = lambda: True; lent = []
def faux(e):
    def f(c_, t, n): e["texte"] = "Le dépôt est de"; time.sleep(3); return m(c_, t, n)
    return f
K._modele = faux; s = L.ouvrir(0)
with sync_playwright() as w:
    b = w.chromium.launch(channel=os.environ.get("GUSTAVE_NAVIGATEUR") or None, env={**os.environ, "HOME": VRAI, "USERPROFILE": VRAI}); X = []; x = b.new_context(viewport={"width": 1300, "height": 860}); p = x.new_page(); p.on("pageerror", lambda e: X.append(str(e))); p.on("console", lambda e: e.type == "error" and X.append(e.text))
    photo = lambda n: vues_ and (os.makedirs(vues_, exist_ok=True), p.screenshot(path=os.path.join(vues_, n + ".png")))
    p.goto(L.adresse(s.server_port)); p.wait_for_selector("#espace", state="attached"); p.wait_for_timeout(600); p.evaluate("ouvrirHub('carnets')"); p.wait_for_selector("#hupage >> text=Contrat de location"); photo("liste")
    p.click("#hupage >> text=Nouveau carnet"); p.wait_for_selector(".carnet.sans"); photo("vide"); dire(p.locator(".carnet .tbas button").is_disabled(), "vide : on ajoute d'abord, on demande ensuite")
    p.fill(".cajouts textarea", BAIL); p.click(".cajouts >> text=Ajouter"); p.wait_for_selector(".csource >> text=Contrat de location"); photo("pret")
    p.set_input_files(".carnet input[type=file]", f); p.wait_for_selector(".csource >> text=Notice four", timeout=15000); dire(p.locator(".csource").count() == 2, "un fichier choisi arrive dans les sources")
    p.fill(".carnet .tbas textarea", "Combien de caution ?"); p.keyboard.press("Enter"); p.wait_for_selector(".cattente .rep >> text=Le dépôt est de"); dire(p.locator(".carnet .tbas button").inner_text() == "Arrêter", "la réponse se voit s'écrire, et s'arrête"); p.wait_for_selector(".crenvoi", timeout=15000); dire(p.locator(".cqr blockquote:visible").count() == 0, "les passages restent repliés")
    p.click(".crenvoi"); dire(p.locator(".cqr blockquote:visible").count() == 1 and "850" in p.locator(".cqr blockquote").inner_text(), "le numéro ouvre le passage exact"); photo("reponse")
    dire(p.locator(".carnet button:visible").evaluate_all("B => B.filter(b => !b.classList.contains('crenvoi') && b.getBoundingClientRect().height < 40).map(b => b.textContent + b.ariaLabel)") == [], "des boutons assez grands", p.locator(".carnet button:visible").evaluate_all("B => B.filter(b => b.getBoundingClientRect().height < 40).map(b => b.className + b.textContent + b.ariaLabel)"))
    p.evaluate("document.documentElement.dataset.mode = 'sombre'"); p.set_viewport_size({"width": 390, "height": 800}); p.wait_for_timeout(300); photo("etroit"); dire(p.evaluate("document.querySelector('.carnet').scrollWidth <= innerWidth + 1"), "sur un écran étroit, rien ne déborde")
    p.click(".csource >> nth=1 >> button"); p.click("dialog >> text=Retirer >> nth=-1"); p.wait_for_selector('.csource >> nth=1', state='detached'); dire(True, "retirer une source demande d'abord"); p.click(".carnet [aria-label=Fermer]"); p.wait_for_selector(".carnet", state="detached"); dire(not X, "aucune erreur dans la page", X); b.close()
fin()
