# OS XIII — le tableau blanc (GL25) : d'un texte à un tableau, le ranger, le demander à GUSTAVE, et la page à la souris et au clavier.
#   python3 tests/tableaux.py [CHEMINS DU CERVEAU] [--vues=DOSSIER]
# Application développée par Matthieu Lamotte.
import datetime as dt, json, os, shutil, sys, tempfile, time
VRAI = os.path.expanduser("~"); H = os.environ["HOME"] = os.environ["USERPROFILE"] = os.path.realpath(tempfile.mkdtemp()); [os.environ.pop(k, None) for k in ("XDG_RUNTIME_DIR", "XDG_CONFIG_HOME", "XDG_DATA_HOME", "XDG_DOCUMENTS_DIR", "GUSTAVE_MODELES")]; os.environ.setdefault("PLAYWRIGHT_BROWSERS_PATH", os.path.join(os.environ.get("LOCALAPPDATA", VRAI), "ms-playwright") if sys.platform == "win32" else os.path.join(VRAI, ".cache/ms-playwright"))
ICI = [a for a in sys.argv[1:] if not a.startswith("--")] or [os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "config/includes.chroot/usr/lib/xiii")]; sys.path[:0] = ICI; sys.dont_write_bytecode = True
if sys.platform == "win32": import gustave_windows; gustave_windows.brancher(maison=H)
for s in (sys.stdout, sys.stderr): s.reconfigure(encoding="utf-8")
from xiii import config
P_ = os.path.join(ICI[0], "../../share/xiii")
if os.path.isdir(P_): config.partage = lambda n: os.path.join(P_, n)
from xiii import cerveau as C, gustave as G, majordome as MJ, page_locale as L, tableaux as T
from xiii.francais import plat
import types
rates = []

def dire(ok, t, d=""): print(("OK        " if ok else "ÉCHEC     ") + "Tableau blanc : " + t + ("" if ok else "  → %r" % (d,)), flush=True); ok or rates.append(t)
def leve(f, *a, **k):
    try: f(*a, **k); return ""
    except ValueError as e: return str(e)
def fin(): print("\n%d raté(s)" % len(rates)); sys.stdout.flush(); os._exit(bool(rates))
vues_ = next((a[7:] for a in sys.argv[1:] if a.startswith("--vues=")), "")

par = lambda N: {n["t"]: n for n in N}
t, N, F = T.depuis_texte("titre: Interview\n- personne: Invité @ centre\n- camera: Cam A @ droite devant\n- projecteur: Key @ gauche devant\n- projecteur: Contre @ droite fond\nCam A -> Invité : serré"); p = par(N)
dire(t == "Interview" and p["Key"]["x"] < p["Invité"]["x"] < p["Cam A"]["x"] and p["Contre"]["y"] < p["Invité"]["y"] < p["Key"]["y"] and F[0]["t"] == "serré" and p["Key"]["r"] in range(270, 360), "un plan de feux : chacun à sa place, et les lumières regardent l'invité", N)
t, N, F = T.depuis_texte("# Avant\n- Repérage\n- Casting\n# Pendant\n- Tournage\nRepérage -> Tournage"); z = [n for n in N if n["g"] == "zone"]; dire([x["t"] for x in z] == ["Avant", "Pendant"] and len(N) == 5 and z[0]["x"] + z[0]["l"] < z[1]["x"] and len(F) == 1, "des groupes : une zone pour chacun", N)
t, N, F = T.depuis_texte("A -> B -> C\nA -> D\nC -> A"); p = par(N); dire(p["A"]["x"] < p["B"]["x"] < p["C"]["x"] and p["D"]["x"] == p["B"]["x"], "des flèches qui tournent en rond partent du premier", N)
colle = lambda N: [(a["t"], b["t"]) for i, a in enumerate(N) for b in N[:i] if "zone" not in (a["g"], b["g"]) and T._touche(a, b, 0)]
for q in ("\n".join("- Idée %d" % i for i in range(23)), "\n".join("- camera: Cam %d @ gauche" % i for i in range(6)), "\n".join("A -> N%d" % i for i in range(12)) + "\n- seul\n- seule"): _t, N, _F = T.depuis_texte(q); dire(len(N) > 5 and not colle(N), "rien ne se chevauche (%d éléments)" % len(N), colle(N))
d = T.neuf("Essai", *T.depuis_texte("- boite: Repérage\n- boite: Tournage\nRepérage -> Tournage")[1:]); d["N"][0]["x"] = 777; d = T.garder(d); n = T.depuis_texte(T.en_texte(d).replace("Tournage\n", "Tournage\n- note: Prévoir la pluie\n", 1), d); p = par(n[1]); dire(p["Repérage"]["x"] == 777 and p["Repérage"]["i"] == d["N"][0]["i"] and "Prévoir la pluie" in p, "changer un tableau : ce qui reste ne bouge pas", n)
dire(leve(T.garder, dict(d), 1) and not leve(T.garder, dict(d), d["rev"]), "deux mains sur le même tableau : la plus ancienne ne gagne pas"); dire("plus là" in leve(T.lire, "../../x") and "plus là" in leve(T.lire, "00000000"), "un identifiant inventé n'ouvre aucun fichier")
S_ = T.propre([{"i": "a", "g": "boite", "x": float("nan"), "y": 9e9, "t": "<img src=x onerror=alert(1)>" * 90, "c": "url(x)"}, {"i": "a", "g": "boite"}, {"i": "b", "g": "script"}, 4], [{"a": "a", "b": "zz"}, {"a": "a", "b": "a"}]); dire(len(S_[0]) == 1 and S_[0][0]["c"] == "" and S_[0][0]["y"] <= 20000 and len(S_[0][0]["t"]) <= 600 and not S_[1], "ce qui vient de dehors est nettoyé", S_)
r = T.o_creer("Plan [A]", "Repérage -> Tournage -> Montage"); m = T.CREE.match(r); dire(bool(m) and len(T.lire(m[2])["N"]) == 3 and "illisible" in T.o_creer("x", ""), "l'outil du grand modèle", r)
V = ["fais un tableau blanc pour le tournage de samedi", "dessine-moi un plan de feux pour une interview", "mets ça sur un tableau blanc"]; N_ = ["quel tableau blanc acheter", "c'est quoi un plan de feux", "fais un tableau des dépenses"]; dire([T.voulu(plat(x)) for x in V + N_] == [True] * 3 + [False] * 3, "la phrase qui le demande, et celles qui n'en parlent que de loin", [(x, T.voulu(plat(x))) for x in V + N_])
# --- dans la conversation, avec un petit modèle
vus = []; q_ = []; rep = ["titre: Tournage\n- boite: Repérage\n- camera: Cam A\nRepérage -> Cam A"]
S = types.SimpleNamespace(dernier={}, d=types.SimpleNamespace(messages=[{"role": "system", "content": ""}, {"role": "assistant", "content": "D'abord le repérage."}, {"role": "user", "content": "x"}], ecran=types.SimpleNamespace(etat=lambda t: None), montrer_visuel=lambda *a: vus.append(a)), dire=lambda t: t, modele=lambda c, M, **k: q_.append((c, M)) or rep[0]); S.note = lambda g, **k: S.dernier.update(k, geste=g)
g_ = lambda t: MJ.Majordome.g_tableau(S, t, plat(t)); r = g_("Fais un plan de feux pour une interview"); dire("Tournage" in r and vus[-1][2] == "tableau" and "@" in q_[-1][0] and "ouverts à côté" in r, "« fais un plan de feux » le remplit et l'ouvre", r)
i = S.dernier["tableau"]; rep[0] += "\n- note: Pluie"; r = g_("ajoute une note pluie au tableau"); dire("changé" in r and vus[-1][0] == i and "Repérage" in q_[-1][1][0]["content"] and len(T.lire(i)["N"]) == 3, "« ajoute… au tableau » change le même", r)
g_("mets ça sur un tableau blanc"); dire("D'abord le repérage" in q_[-1][1][0]["content"], "« mets ça » reprend la réponse d'avant", q_[-1][1]); dire(g_("ajoute du lait à ma liste") is None and g_("quelle heure est-il") is None, "le reste de la conversation n'est pas pour lui")
rep[0] = "Je ne sais pas."; dire("précisément" in g_("fais un tableau blanc sur rien"), "réponse inutilisable : il le dit")

try: from playwright.sync_api import sync_playwright
except ImportError: print("INFO      pas de navigateur ici : la page n'est pas essayée"); fin()
G.pret = G.repond = lambda: True; T._seul = lambda c, M: "titre: Rien\n" + T.en_texte(T.lire(i2)) + "\n- camera: Cam B"; s = L.ouvrir(0)
i2 = T.neuf("Interview à deux caméras", *T.depuis_texte("- personne: Invitée @ centre\n- personne: Journaliste @ centre devant\n- camera: Cam A, serré @ gauche devant\n- camera: Cam B, large @ droite devant\n- projecteur: Key, softbox @ gauche\n- projecteur: Contre @ droite fond\n- note: Prévoir une rallonge de 10 m @ gauche fond\nCam A, serré -> Invitée : valeur serrée")[1:])["id"]
i3 = T.neuf("Tournage de samedi", *T.depuis_texte("# Avant\n- Repérage\n- Casting\n- note: Louer la focale de 85 mm\n# Pendant\n- Installation lumière\n- Interview\n# Après\n- Dérushage\n- Montage\nRepérage -> Installation lumière\nInterview -> Dérushage : cartes copiées deux fois\nDérushage -> Montage")[1:])["id"]
with sync_playwright() as w:
    b = w.chromium.launch(channel=os.environ.get("GUSTAVE_NAVIGATEUR") or None, env={**os.environ, "HOME": VRAI, "USERPROFILE": VRAI}); X = []; x = b.new_context(viewport={"width": 1300, "height": 860}, accept_downloads=True); g = x.new_page(); g.on("pageerror", lambda e: X.append(str(e))); g.on("console", lambda m: m.type == "error" and X.append(m.text)); photo = lambda n: (g.wait_for_timeout(300), vues_ and g.screenshot(path=os.path.join(vues_, "tableau-%s.png" % n)))
    g.goto(L.adresse(s.server_port)); g.wait_for_selector("#espace", state="attached"); g.wait_for_timeout(600); g.evaluate("ouvrirHub('tableaux')"); g.wait_for_selector("#hupage >> text=Tournage de samedi"); photo("liste")
    g.click("[aria-label='Ouvrir Tournage de samedi']"); g.wait_for_selector(".tableau .tn"); photo("groupes"); dire(g.locator(".tf").count() == 3 and g.locator(".tn-zone").count() == 3, "il s'ouvre en grand, zones et flèches comprises")
    z = g.locator(".tn-zone").first; c = g.locator(".tn", has_text="Casting").last; a, zb = c.bounding_box(), z.bounding_box(); g.mouse.move(zb["x"] + 60, zb["y"] + zb["height"] - 12); g.mouse.down(); g.mouse.move(zb["x"] + 60, zb["y"] + zb["height"] + 48, steps=5); g.mouse.up(); dire(abs(c.bounding_box()["y"] - a["y"] - 60) < 8, "déplacer une zone emporte ce qu'elle contient", (a, c.bounding_box())); g.keyboard.press("Control+z"); dire(abs(c.bounding_box()["y"] - a["y"]) < 2, "Ctrl Z l'annule")
    m = g.locator(".tn", has_text="Montage").last; m.click(); k = g.locator(".tn.choisi .tlier").bounding_box(); q = c.bounding_box(); g.mouse.move(k["x"] + 11, k["y"] + 11); g.mouse.down(); g.mouse.move(q["x"] + 40, q["y"] + 20, steps=6); g.mouse.up(); dire(g.locator(".tf").count() == 4, "tirer le rond bleu pose une flèche")
    g.locator(".toutils >> text=Note").click(); g.keyboard.type("Penser aux droits à l'image"); g.keyboard.press("Enter"); g.keyboard.press("ArrowRight"); g.wait_for_timeout(1100); D_ = T.lire(i3); dire(any(n["t"] == "Penser aux droits à l'image" for n in D_["N"]) and len(D_["F"]) == 4, "une note s'écrit, se déplace au clavier, et tout se garde seul", D_["N"][-1]); photo("note")
    avant = len(D_["N"]); g.keyboard.press("Delete"); g.wait_for_timeout(900); dire(len(T.lire(i3)["N"]) == avant - 1, "Suppr l'enlève"); g.click(".tableau >> text=Ranger"); g.wait_for_timeout(600); dire(not colle(T.lire(i3)["N"]), "« Ranger » remet de l'ordre"); photo("range")
    g.click(".tableau [aria-label=Fermer]"); g.wait_for_selector(".tableau", state="detached"); g.evaluate("i => ouvrirTableau(i)", i2); g.wait_for_selector(".tn-projecteur"); photo("feux")
    g.locator(".tn-projecteur").first.click(); r0 = T.lire(i2)["N"]; g.click(".tchoisi >> text=Tourner"); g.click(".tchoisi [aria-label=Ambre]"); g.wait_for_timeout(900); n = [y for y in T.lire(i2)["N"] if y["c"] == "ambre"]; dire(len(n) == 1 and n[0]["r"] != next(y for y in r0 if y["i"] == n[0]["i"])["r"], "un projecteur tourne et prend sa couleur", n); photo("choisi")
    for nom, ext in (("Image PNG", ".png"), ("Dessin SVG, à agrandir sans perte", ".svg")):
        g.click(".tableau >> text=Exporter")
        with g.expect_download() as e: g.click("text='%s'" % nom)
        f = os.path.join(H, "t" + ext); e.value.save_as(f); o = open(f, "rb").read(); vues_ and open(os.path.join(vues_, "tableau-export" + ext), "wb").write(o); dire(e.value.suggested_filename == "Interview à deux caméras" + ext and (o[:4] == b"\x89PNG" and len(o) > 9000 or b"Journaliste" in o and b"var(" not in o), "exporter en %s" % ext, (e.value.suggested_filename, len(o)))
    g.fill("[aria-label='Demande à GUSTAVE']", "ajoute une caméra"); g.click(".tbas button"); g.wait_for_selector(".tn >> text='Cam B'"); dire(g.locator(".tn-camera").count() == 3 and g.input_value("[aria-label='Demande à GUSTAVE']") == "", "la demande du bas change le tableau"); g.set_viewport_size({"width": 390, "height": 800}); g.click(".tableau >> text=Tout voir"); photo("telephone"); dire(g.evaluate("document.querySelector('.tableau').scrollWidth <= innerWidth"), "il tient sur un téléphone")
    petits = g.evaluate("[...document.querySelectorAll('.tableau button')].filter(b => b.offsetParent && (b.offsetHeight < 44 || b.offsetWidth < 44)).map(b => b.textContent || b.ariaLabel)"); dire(not petits, "chaque bouton se touche au doigt", petits); dire(not X, "aucune erreur dans la page", X)
fin()
