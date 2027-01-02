# OS XIII — les modules : ce qui est là, ce qui s'ajoute, ce qui est posé ; savoir qui parle et détourer, avec des moteurs factices. Avec --vrai : tout se télécharge et s'essaie pour de bon.
#   python3 tests/modules.py [CHEMINS DU CERVEAU] [--vues=DOSSIER] [--vrai]
# Application développée par Matthieu Lamotte.
import json, math, os, shutil, struct, subprocess, sys, tempfile, time, types
VRAI = os.path.expanduser("~"); H = os.environ["HOME"] = os.environ["USERPROFILE"] = os.path.realpath(tempfile.mkdtemp()); [os.environ.pop(k, None) for k in ("XDG_RUNTIME_DIR", "XDG_CONFIG_HOME", "XDG_DATA_HOME", "XDG_DOCUMENTS_DIR", "GUSTAVE_MODELES")]
ICI = [a for a in sys.argv[1:] if not a.startswith("--")] or [os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "config/includes.chroot/usr/lib/xiii")]; sys.path[:0] = ICI; sys.dont_write_bytecode = True
if sys.platform == "win32": import gustave_windows; gustave_windows.brancher(maison=H)
for s in (sys.stdout, sys.stderr): s.reconfigure(encoding="utf-8")
from xiii import config
P_ = os.path.join(ICI[0], "../../share/xiii")
if os.path.isdir(P_): config.partage = lambda n: os.path.join(P_, n)
from xiii import detourer as DT, ecoute as EC, gustave as G, majordome as MJ, modules as M, page_locale as L, parole as PA, pieces as P, qui_parle as QP, reunion as RE, video_web as VW
from xiii.francais import plat
rates = []; vrai = "--vrai" in sys.argv
def dire(ok, t, d=""): print(("OK        " if ok else "ÉCHEC     ") + "Modules : " + t + ("" if ok else "  → %r" % (d,)), flush=True); ok or rates.append(t)
def leve(f, *a, **k):
    try: f(*a, **k); return ""
    except (ValueError, OSError) as e: return str(e)
def fin(): print("\n%d raté(s)" % len(rates)); sys.stdout.flush(); os._exit(bool(rates))
vues_ = next((a[7:] for a in sys.argv[1:] if a.startswith("--vues=")), "")

if vrai:
    from PIL import Image, ImageDraw
    t = time.time(); M.installer("qui-parle", True); dire(QP.la() and not M._T["rate"], "« Savoir qui parle » s'installe (%d s)" % (time.time() - t), M._T)
    PA.installer("supertonic", True); import io, wave; T_ = ["Bonjour, et merci d'être venu aujourd'hui. Comment as-tu commencé à faire des films ?", "J'ai commencé avec la caméra de mon père, dans le jardin. Je filmais mes frères, et je montais le soir.", "Et quel a été ton premier vrai tournage, avec une équipe ?", "C'était un court métrage, il y a dix ans. Il pleuvait tous les jours, et nous avons tourné quand même.", "Qu'est-ce que tu dirais à quelqu'un qui débute maintenant ?", "Tourne beaucoup, et finis tes projets. Un film terminé vaut mieux que dix films rêvés."]
    def scene(V):
        """Ces voix se répondent. Rend le fichier, et [(début, voix)]."""
        f = os.path.join(H, "-".join(V) + ".wav"); S = b""; hz = 0; vrais = []
        for i, x in enumerate(T_):
            w = wave.open(io.BytesIO(PA.dire(x, V[i % len(V)]))); hz = w.getframerate(); vrais.append((len(S) / 2 / hz, V[i % len(V)])); S += w.readframes(w.getnframes()) + b"\0\0" * int(hz * .5)
        with wave.open(f, "wb") as o: o.setnchannels(1); o.setsampwidth(2); o.setframerate(hz); o.writeframes(S)
        return f, vrais, len(S) / 2 / hz
    ff = P._ff()
    import urllib.request; B_ = "https://huggingface.co/csukuangfj/speaker-embedding-models/resolve/a8055d6daef723a6a4ecf4de233708575bf4994f/"; R = []
    for n in ("0-four-speakers-zh.wav", "1-two-speakers-en.wav", "2-two-speakers-en.wav", "3-two-speakers-en.wav"): f = os.path.join(H, n); urllib.request.urlretrieve(B_ + n, f); subprocess.run([ff, "-v", "error", "-y", "-i", f, "-ac", "1", "-ar", "16000", "-f", "s16le", f + ".pcm"], check=True); R.append(len({q for _a, _b, q in QP.tours(f + ".pcm")}))
    dire(R == [4, 2, 2, 2], "de vrais enregistrements : le bon nombre de voix, sans rien lui dire", R)
    for V in (("st-f1", "st-h2"), ("st-f2", "st-h4")):
        f, vrais, d = scene(V); QP.attendre(2); t = time.time(); R = QP.transcrire(ff, f); QP.attendre(0); noms = {}; q = lambda a: min(vrais, key=lambda y: abs(y[0] - a))[1]; print("INFO      %.0f s de son en %.0f s\n%s" % (d, time.time() - t, QP.en_texte(R))); dire(all(noms.setdefault(k, q(a)) == q(a) for a, k, _x in R) and len(set(noms.values())) == 2 and len(R) >= 5, "« une interview à deux », en français : chacun à ses phrases", [(round(a), k) for a, k, _x in R])
    if G.materiel()["ram"] >= DT.RAM:
        t = time.time(); M.installer("detourer", True); dire(DT.la() and not M._T["rate"], "« Détourer » s'installe (%d s)" % (time.time() - t), M._T); i = Image.new("RGB", (900, 700), "#7fa5c9"); g = ImageDraw.Draw(i); [g.line((0, y, 900, y - 200), fill="#8fb2d2", width=3) for y in range(0, 900, 24)]; g.ellipse((300, 120, 600, 420), fill="#b5402f"); g.rectangle((380, 400, 520, 640), fill="#4a2f22"); g.ellipse((350, 180, 430, 260), fill="#d9705f"); f = os.path.join(H, "pomme.png"); i.save(f)
        t = time.time(); p = DT.detourer(f); a = Image.open(p).split()[-1]; dire(a.getpixel((450, 270)) > 200 and a.getpixel((40, 40)) < 40 and a.getpixel((860, 660)) < 40, "le sujet reste, le fond part (%d s)" % (time.time() - t), [a.getpixel(x) for x in ((450, 270), (40, 40), (860, 660))]); M.retirer("detourer"); dire(not os.path.exists(DT._d()), "et s'enlève entièrement")
    r = next(x for x in M.panneau()["L"] if x["id"] == "qui-parle"); dire(r["la"] and sum(y["o"] for y in r["fichiers"]) > 30e6, "la page montre les fichiers et leur poids", r["fichiers"]); fin()

# --- la liste
p = M.panneau(); par = {x["id"]: x for x in p["L"]}; dire({"qui-parle", "detourer", "images", "musique", "videos-web", "ecoute", "voix"} <= set(par) and not any(x["la"] for i, x in par.items() if i in ("qui-parle", "detourer")), "sept modules, rien d'installé au départ", list(par))
dire(all(x["depots"] and x["mo"] > 0 and all(d["ou"].startswith("https://") and d["licence"] and d["role"] for d in x["depots"]) for x in p["L"]), "chaque module dit d'où il vient, sous quelle licence, et ce qu'il pèse"); dire(not any(k[0] == "_" for x in p["L"] for k in x) and json.dumps(p), "la page ne reçoit que des données")
dire("depuis sa page" in leve(M.installer, "inconnu") and "depuis sa page" in leve(M.installer, "voix") and "depuis sa page" in leve(M.retirer, "detourer"), "un module inconnu, ou qui se choisit ailleurs, est refusé")
poses = []
def faux_poser(d):
    def f(avance=None): poses.append(d); os.makedirs(d); open(os.path.join(d, "modele.onnx"), "wb").write(b"x" * 3_000_000); open(os.path.join(d, "pret"), "w").close()
    return f
os.makedirs(PA._d("biblis")); open(PA._d("biblis", PA.PRET), "w").close(); DT.poser = faux_poser(DT._d()); M.installer("detourer", True); x = next(x for x in M.panneau()["L"] if x["id"] == "detourer"); dire(x["la"] and x["fichiers"][0]["o"] == 3_000_000 and x["fichiers"][0]["chemin"].startswith(DT._d()), "installé : chaque fichier, son poids et son dossier", x)
QP.poser = lambda avance=None: (_ for _ in ()).throw(OSError("Pas de connexion à Internet")); EC.pret = lambda g="": True; M.installer("qui-parle", True); x = next(x for x in M.panneau()["L"] if x["id"] == "qui-parle"); dire("Internet" in x["rate"] and not x["la"], "un échec se lit sur le module", x["rate"])
M.retirer("detourer"); dire(not os.path.exists(DT._d()), "enlevé : il ne reste rien")

# --- savoir qui parle
T = QP._ranger([(0, 10, 7), (10.4, 11, 7), (12, 30, 3), (30.2, 30.9, 9), (31, 44, 7), (0.1, 0.2, 5)]); dire([q for _a, _b, q in T] == [1, 2, 1] and T[0][1] == 11, "les voix sont numérotées dans l'ordre, les miettes recollées", T)
s = os.path.join(H, "x.pcm"); open(s, "wb").write(b"\1\0" * 16000 * 20); QP.tours = lambda f, dire=None: [(0, 8, 1), (8.2, 19, 2)]; EC.transcrire = lambda b: "bonjour à tous, %d secondes" % round(len(b) / 32000); R = QP.entendre(s); dire(R == [(0, 1, "bonjour à tous, 8 secondes"), (8.2, 2, "bonjour à tous, 11 secondes")], "chaque prise de parole est écoutée à part", R); dire(QP.en_texte(R).startswith("[0:00] Personne 1 : bonjour") and "Claire : bonjour" in QP.nommer(QP.en_texte(R), {1: "Claire"}), "et s'écrit « Personne 1 : … »")
QP.la = lambda: True; RE._garder("a" * 12, {"titre": "Point", "t": time.time(), "L": [[0, "bonjour à tous vous deux"], [8, "salut, on commence"]]}); RE.garder_son("a" * 12, 2, b"\1\0" * 16000); r = RE.lire("a" * 12); dire(os.path.getsize(RE._son("a" * 12)) == 96000, "réunion : chaque morceau de son à sa place"); RE._voix("a" * 12, r, lambda t: None); dire("Personne 2 : " in r["L"][1][1] and not os.path.exists(RE._son("a" * 12)), "puis le son est effacé, et le compte rendu sait qui parle", r["L"])

dire([QP.combien(x) for x in ("retranscris cette interview à deux", "on est trois autour de la table", "4 personnes parlent", "résume en deux phrases", "un rendez-vous à 3 heures", "c'est quoi")] == [2, 3, 4, 0, 0, 0], "« on est trois » fixe le nombre de voix", [QP.combien(x) for x in ("retranscris cette interview à deux", "on est trois autour de la table", "4 personnes parlent", "résume en deux phrases", "un rendez-vous à 3 heures", "c'est quoi")])
# --- détourer
V = ["détoure cette photo", "enlève le fond de la photo", "mets un fond blanc", "retire l'arrière-plan", "je veux le logo sans fond"]; N = ["enlève la deuxième ligne", "le fond du problème", "rends le fond plus sombre"]; dire(all(DT.VEUT.search(plat(x)) for x in V) and not any(DT.VEUT.search(plat(x)) for x in N), "il comprend « enlève le fond », et rien d'autre", [x for x in V if not DT.VEUT.search(plat(x))] + [x for x in N if DT.VEUT.search(plat(x))]); dire(DT.fond("mets un fond vert") == "vert" and DT.fond("détoure-la") == "", "la couleur demandée")
try: from PIL import Image
except ImportError: Image = None
if Image:
    f = os.path.join(H, "photo.jpg"); Image.new("RGB", (400, 300), "#aa3322").save(f); dire("n'est pas installé" in leve(DT.detourer, f), "sans le module, il dit où l'ajouter"); DT.la = lambda: True; c = DT.COTE; DT.masque = lambda o: (b"\xff" * (c // 2) + b"\0" * (c // 2)) * c
    a = DT.detourer(f); i = Image.open(a); dire(i.mode == "RGBA" and i.size == (400, 300) and i.getpixel((20, 20))[3] == 255 and i.getpixel((380, 20))[3] == 0 and os.path.exists(f), "une copie transparente, à la taille d'origine", (i.mode, i.size)); i = Image.open(DT.detourer(f, "vert")); dire(i.getpixel((380, 20)) == (0, 177, 64) and "photo, détourée 2.png" in DT.detourer(f), "ou sur une couleur, sans jamais écraser", i.getpixel((380, 20))); DT.masque = lambda o: b"\0" * c * c; dire("sujet" in leve(DT.detourer, f), "aucun sujet : il le dit")

try: from playwright.sync_api import sync_playwright
except ImportError: print("INFO      pas de navigateur ici : la page n'est pas essayée"); fin()
QP.la = lambda: os.path.exists(QP._d("pret")); DT.la = lambda: os.path.exists(DT._d("pret")); M._T["rate"].clear(); G.pret = G.repond = lambda: True
def lent(avance=None): M._T["dit"] = "Je télécharge, 40 %"; time.sleep(2.5); faux_poser(DT._d())()
DT.poser = lent; faux_poser(VW._d())(); open(VW._d("yt-dlp"), "wb").write(b"x" * 2_900_000); s = L.ouvrir(0)
with sync_playwright() as w:
    b = w.chromium.launch(channel=os.environ.get("GUSTAVE_NAVIGATEUR") or None, env={**os.environ, "HOME": VRAI, "USERPROFILE": VRAI}); X = []; x = b.new_context(viewport={"width": 1300, "height": 900}); g = x.new_page(); g.on("pageerror", lambda e: X.append(str(e))); g.on("console", lambda e: e.type == "error" and X.append(e.text))
    photo = lambda n: vues_ and (os.makedirs(vues_, exist_ok=True), g.screenshot(path=os.path.join(vues_, n + ".png")))
    g.goto(L.adresse(s.server_port)); g.wait_for_selector("#espace", state="attached"); g.wait_for_timeout(600); g.evaluate("ouvrirHub('modules')"); g.wait_for_selector("[data-m=detourer]"); photo("liste")
    g.click("[data-m=detourer] summary"); dire("BiRefNet" in g.locator("[data-m=detourer] .mdepots").inner_text() and "MIT" in g.locator("[data-m=detourer] .mdepots").inner_text(), "avant d'ajouter, on voit les dépôts et leurs licences"); g.click("[aria-label='Ajouter Détourer une image']"); g.wait_for_selector("text=Je télécharge, 40 %"); dire(g.locator("[aria-label='Ajouter Savoir qui parle']").is_disabled(), "un seul à la fois, et l'avancement se lit")
    g.wait_for_selector("[data-m=detourer] .cx-oui", timeout=15000); dire("modele.onnx" in g.locator("[data-m=detourer] .mfichiers").inner_text(), "installé : les fichiers et leur poids, sans recharger la page"); g.locator("[data-m=detourer]").scroll_into_view_if_needed(); photo("installe")
    g.click("[aria-label='Enlever Détourer une image']"); g.click("dialog >> text=Enlever >> nth=-1"); g.wait_for_selector("[aria-label='Ajouter Détourer une image']"); dire(not os.path.exists(DT._d()), "enlever demande d'abord, puis libère la place")
    g.evaluate("document.documentElement.dataset.mode = 'sombre'"); g.set_viewport_size({"width": 390, "height": 800}); g.wait_for_timeout(300); photo("etroit"); dire(g.evaluate("document.getElementById('hupage').scrollWidth <= innerWidth + 1"), "sur un écran étroit, rien ne déborde"); dire(not X, "aucune erreur dans la page", X); b.close()
fin()
