# OS XIII — les papiers : dates et montants lus sans rien deviner, rappels, questions, et la page.
#   python3 tests/papiers.py [CHEMINS DU CERVEAU] [--vues=DOSSIER]
# Application développée par Matthieu Lamotte.
import datetime as dt, json, os, sys, tempfile, time
VRAI = os.path.expanduser("~"); H = os.environ["HOME"] = os.environ["USERPROFILE"] = os.path.realpath(tempfile.mkdtemp()); [os.environ.pop(k, None) for k in ("XDG_RUNTIME_DIR", "XDG_CONFIG_HOME", "XDG_DATA_HOME", "XDG_DOCUMENTS_DIR", "GUSTAVE_MODELES")]
ICI = [a for a in sys.argv[1:] if not a.startswith("--")] or [os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "config/includes.chroot/usr/lib/xiii")]; sys.path[:0] = ICI; sys.dont_write_bytecode = True
if sys.platform == "win32": import gustave_windows; gustave_windows.brancher(maison=H)
for s in (sys.stdout, sys.stderr): s.reconfigure(encoding="utf-8")
from xiii import config
P_ = os.path.join(ICI[0], "../../share/xiii")
if os.path.isdir(P_): config.partage = lambda n: os.path.join(P_, n)
from xiii import carnets as CT, papiers as P, gustave as G, page_locale as L
rates = []
def dire(ok, t, d=""): print(("OK        " if ok else "ÉCHEC     ") + "Papiers : " + t + ("" if ok else "  → %r" % (d,)), flush=True); ok or rates.append(t)
def leve(f, *a, **k):
    try: f(*a, **k); return ""
    except ValueError as e: return str(e)
def fin(): print("\n%d raté(s)" % len(rates)); sys.stdout.flush(); os._exit(bool(rates))
vues_ = next((a[7:] for a in sys.argv[1:] if a.startswith("--vues=")), "")

AUJ = dt.date.today(); ilya = lambda n: AUJ - dt.timedelta(n); fr = lambda d: d.strftime("%d/%m/%Y")
FACT = "DARTY Plaisir\nFacture n° 4581 du %s\nDésignation : Lave-linge Bosch WGG244\nQuantité 1\nTotal HT 415,83 €\nTotal TTC 499,00 €\nLivraison comprise" % fr(ilya(710))
a = P.analyser(FACT); dire(a["genre"] == "facture" and a["date"] == ilya(710).isoformat() and a["montant"] == 499 and a["legale"] and a["fin"] == P._plus(ilya(710), 24).isoformat(), "une facture d'achat : date, total, et la garantie légale de deux ans, dite comme telle", a)
a = P.analyser("Certificat de garantie\nAspirateur Dyson V15\nDate d'achat : 3 mars 2026\nGarantie constructeur de 5 ans pièces et main-d'œuvre"); dire((a["genre"], a["date"], a["fin"], a["legale"]) == ("garantie", "2026-03-03", "2031-03-03", False), "« garantie de 5 ans » part de la date d'achat", a)
a = P.analyser("Contrat d'assurance habitation MAIF\nEmis le 02/01/2026\nDate d'échéance : 1er avril 2027\nCotisation annuelle 214,50 €"); dire((a["genre"], a["fin"], a["montant"]) == ("assurance", "2027-04-01", 214.5), "une échéance écrite en lettres", a)
a = P.analyser("Facture d'électricité\nDate de facture 12/11/2026\nConsommation 320 kWh\nTotal TTC 1 084,20 €"); dire(a["fin"] == "" and a["montant"] == 1084.2, "pas de garantie inventée sur une facture d'électricité", a); a = P.analyser("Bonjour, voici la recette du gâteau. Le 31/02/2026 n'existe pas."); dire(a == {"genre": "autre", "date": "", "fin": "", "legale": False, "montant": 0}, "rien à lire : rien d'écrit", a); dire(P._plus(dt.date(2024, 2, 29), 12) == dt.date(2025, 2, 28) and P._plus(dt.date(2026, 10, 31), 4) == dt.date(2027, 2, 28) and P._plus(dt.date(2026, 11, 30), 1) == dt.date(2026, 12, 30), "les fins de mois")
f = os.path.join(H, "scan_0042.txt"); open(f, "w", encoding="utf-8").write(FACT); x = P.ajouter(f, lambda c, t, n: "Lave-linge Bosch"); dire(x["nom"] == "Lave-linge Bosch" and os.path.exists(f) and os.path.exists(x["chemin"]) and os.path.basename(os.path.dirname(x["chemin"])) == str(ilya(710).year), "rangé sous un nom clair, par année ; l'original reste", x); y = P.ajouter(f, lambda c, t, n: "Trottinette Xiaomi"); dire(y["nom"] == "scan 0042", "un nom inventé par le modèle est refusé", y["nom"]); P.ordonner({"faire": "retirer", "id": y["id"]}); dire(os.path.exists(y["chemin"]) and len(P.lire()) == 1, "oublier n'efface pas le document")
dire("lire ce papier" in leve(P.ajouter, (open(os.path.join(H, "v.txt"), "w").write("abc d") and os.path.join(H, "v.txt"))), "illisible : il dit quoi faire")
R = P.rappels(); dire([x["nom"] for x in R] == ["Lave-linge Bosch"] and not P.rappels(), "un seul rappel, trente jours avant", (R, P.lire())); P.ordonner({"faire": "changer", "id": x["id"], "fin": (AUJ + dt.timedelta(5)).isoformat()}); dire(len(P.rappels()) == 1, "la date change : il préviendra de nouveau"); dire("n'existe pas" in leve(P.ordonner, {"faire": "changer", "id": x["id"], "fin": "2026-02-31"}), "une date impossible est refusée")
r = P.repondre("Quand finit la garantie de mon lave-linge ?"); dire(r and "Lave-linge Bosch" in r and "dans 5 jours" in r and "499,00 €" in r, "« quand finit la garantie de mon lave-linge ? »", r); r = P.repondre("quelles garanties expirent bientôt"); dire(r and "Lave-linge" in r, "« quelles garanties expirent bientôt »", r)
N = ("c'est quoi une garantie décennale", "quand finit la garantie de mon vélo", "fais une facture pour Dupont", "quelle heure est-il"); dire([P.repondre(t) for t in N] == [None] * 4, "le reste de la conversation n'est pas touché", [P.repondre(t) for t in N])

try: from playwright.sync_api import sync_playwright
except ImportError: print("INFO      pas de navigateur ici : la page n'est pas essayée"); fin()
CT._modele = lambda e: lambda c, t, n: "Assurance habitation MAIF"; G.pret = G.repond = lambda: True; s = L.ouvrir(0); f2 = os.path.join(H, "contrat.txt"); open(f2, "w", encoding="utf-8").write("Contrat d'assurance habitation MAIF\nEmis le 02/01/2026\nDate d'échéance : 1er avril 2029\nCotisation annuelle 214,50 €")
with sync_playwright() as w:
    b = w.chromium.launch(channel=os.environ.get("GUSTAVE_NAVIGATEUR") or None, env={**os.environ, "HOME": VRAI, "USERPROFILE": VRAI}); X = []; x = b.new_context(viewport={"width": 1300, "height": 900}); g = x.new_page(); g.on("pageerror", lambda e: X.append(str(e))); g.on("console", lambda e: e.type == "error" and X.append(e.text))
    photo = lambda n: vues_ and (os.makedirs(vues_, exist_ok=True), g.screenshot(path=os.path.join(vues_, n + ".png")))
    g.goto(L.adresse(s.server_port)); g.wait_for_selector("#espace", state="attached"); g.wait_for_timeout(600); g.evaluate("ouvrirHub('papiers')"); g.wait_for_selector("#hupage >> text=Lave-linge Bosch"); g.set_input_files("#hupage input[type=file]", f2); g.wait_for_selector("#hupage >> text=Assurance habitation MAIF", timeout=20000); dire("1er avril 2029" in g.locator("#hupage").inner_text(), "un papier choisi se lit et se range"); g.click("#hupage summary >> nth=0"); photo("liste"); dire(g.locator("#hupage h4").first.inner_text() == "Lave-linge Bosch", "ce qui finit d'abord vient en tête")
    g.click("[aria-label='Poser une question sur Assurance habitation MAIF']"); g.wait_for_selector(".carnet .csource"); dire("MAIF" in g.locator(".carnet .ttitre").input_value(), "« L'interroger » ouvre un carnet avec ce papier"); g.click(".carnet [aria-label=Fermer]"); g.evaluate("ouvrirHub('papiers')"); g.wait_for_selector("#hupage >> text=Lave-linge Bosch")
    g.evaluate("document.documentElement.dataset.mode = 'sombre'"); g.set_viewport_size({"width": 390, "height": 800}); g.wait_for_timeout(300); photo("etroit"); dire(g.evaluate("document.getElementById('hupage').scrollWidth <= innerWidth + 1"), "sur un écran étroit, rien ne déborde"); dire(not X, "aucune erreur dans la page", X); b.close()
fin()
