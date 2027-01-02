# OS XIII — essayer un programme à part (PJ8) : la fiche du Bac à sable, le bac Linux pour de vrai s'il est là, et la page.
#   python3 tests/bac.py [CHEMINS DU CERVEAU] [--vues=DOSSIER]
# Application développée par Matthieu Lamotte.
import datetime as dt, json, os, shutil, sys, tempfile, time
VRAI = os.path.expanduser("~"); H = os.environ["HOME"] = os.environ["USERPROFILE"] = os.path.realpath(tempfile.mkdtemp()); [os.environ.pop(k, None) for k in ("XDG_RUNTIME_DIR", "XDG_CONFIG_HOME", "XDG_DATA_HOME", "XDG_DOCUMENTS_DIR", "GUSTAVE_MODELES")]; os.environ.setdefault("PLAYWRIGHT_BROWSERS_PATH", os.path.join(os.environ.get("LOCALAPPDATA", VRAI), "ms-playwright") if sys.platform == "win32" else os.path.join(VRAI, ".cache/ms-playwright"))
ICI = [a for a in sys.argv[1:] if not a.startswith("--")] or [os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "config/includes.chroot/usr/lib/xiii")]; sys.path[:0] = ICI; sys.dont_write_bytecode = True
if sys.platform == "win32": import gustave_windows; gustave_windows.brancher(maison=H)
for s in (sys.stdout, sys.stderr): s.reconfigure(encoding="utf-8")
from xiii import config
P_ = os.path.join(ICI[0], "../../share/xiii")
if os.path.isdir(P_): config.partage = lambda n: os.path.join(P_, n)
from xiii import bac as B, gustave as G, page_locale as L
import subprocess, xml.dom.minidom
rates = []
def dire(ok, quoi, plus=""): print("%-10sEssayer à part : %s%s" % ("OK" if ok else "ÉCHEC", quoi, "" if ok else "  → %r" % (plus,)), flush=True); ok or rates.append(quoi)
def leve(f, *a):
    try: f(*a); return ""
    except ValueError as e: return str(e)
def fin(): print("\n%s" % ("Tout est bon." if not rates else "%d échec(s)" % len(rates))); sys.stdout.flush(); os._exit(bool(rates))
def att(f, s=20):
    t = time.time()
    while time.time() - t < s:
        if f(): return True
        time.sleep(.05)
    return False

ou = os.path.join(os.path.expanduser("~"), "Téléchargements"); os.makedirs(os.path.join(ou, "jeu")); P_ = os.path.join(ou, "essai.sh"); open(P_, "w").write("#!/bin/sh\necho bonjour; ls -A /home; cat %s 2>&1; echo mot > /usr/trace 2>&1 || echo bloque; echo ecrit > note.txt\n" % os.path.join(os.path.expanduser("~"), "secret.txt")); os.chmod(P_, 0o755)
open(os.path.join(os.path.expanduser("~"), "secret.txt"), "w").write("CONFIDENTIEL"); open(os.path.join(ou, "jeu", ".env"), "w").write("CLE"); open(os.path.join(ou, "jeu", "a.txt"), "w").write("a")
x = xml.dom.minidom.parseString(B.fiche_windows(r"C:\Moi & toi\Essai")); v = lambda n: x.getElementsByTagName(n)[0].firstChild.data
dire(v("Networking") == "Disable" and v("ReadOnly") == "true" and v("ClipboardRedirection") == "Disable" and v("HostFolder") == r"C:\Moi & toi\Essai" and "<Networking>Enable" in B.fiche_windows("x", True), "le Bac à sable : sans Internet, sans presse-papiers, la copie en lecture seule")
d, n = B.copier(P_); dire(n == "essai.sh" and os.path.isfile(os.path.join(d, n)) and os.path.realpath(d) != os.path.realpath(ou), "c'est une copie qui part, pas l'original"); d2, _n = B.copier(os.path.join(ou, "jeu")); dire(os.listdir(os.path.join(d2, "jeu")) == ["a.txt"], "un fichier de clés n'est pas copié")
dire("précis" in leve(B.copier, os.path.expanduser("~")) and "trouve pas" in leve(B.copier, "/rien/du/tout") and "trouve pas" in leve(B.copier, ""), "ni tout le dossier personnel, ni un fichier absent"); B.MAXI = 10; dire("trop gros" in leve(B.copier, P_), "trop lourd : il le dit"); B.MAXI = 2 << 30
if sys.platform.startswith("linux") and __import__("shutil").which("bwrap"):
    c = B.commande_linux(d, env={}); r = subprocess.run(c[:-2] + ["/bin/sh", "-c", "./essai.sh; cat /proc/net/dev | grep -vc lo:; env | grep -c HOME"], capture_output=True, text=True)
    if "ermission" in r.stderr or "namespace" in r.stderr: print("INFO      ce serveur interdit les espaces séparés : %s" % r.stderr.strip()[:120])
    else: dire("bonjour" in r.stdout and "CONFIDENTIEL" not in r.stdout + r.stderr and "bloque" in r.stdout and not os.path.exists("/usr/trace") and os.path.isfile(os.path.join(d, "note.txt")), "dans le bac Linux : il tourne, ne voit pas mes fichiers et n'écrit que chez lui", (r.stdout, r.stderr))
w, e_, s_, wi = B.WIN, B._edition, B._sys, B._wsl; B.WIN = True; B._edition = lambda: "Core"; B._sys = lambda n: "/rien/" + n
S = {x["id"]: x for x in B.sortes()}; dire(not S["windows"]["pret"] and not S["windows"]["geste"] and "Famille" in S["windows"]["dit"], "Windows Famille : il dit que Microsoft ne le permet pas, sans proposer un bouton qui échoue")
B._edition = lambda: "Professional"; dire({x["id"]: x for x in B.sortes()}["windows"]["geste"] == "activer", "Windows Pro : il propose de l'allumer")
faux = os.path.join(os.path.expanduser("~"), "sys"); os.makedirs(faux); [open(os.path.join(faux, y), "w").close() for y in ("wsl.exe", "WindowsSandbox.exe")]; B._sys = lambda n: os.path.join(faux, n); J = []; B._wsl = lambda *a, entree=None, delai=30: (J.append((a, entree)), (0, "Ubuntu\n" + B.DISTRO * bool([j for j in J if "--install" in j[0]])))[1]
dire({x["id"]: x["geste"] for x in B.sortes()} == {"windows": "", "linux": "preparer"}, "le Linux à part se prépare"); dire(B._preparer().startswith("Le Linux") and any(b"enabled=false" in (j[1] or b"") for j in J) and ("--terminate", B.DISTRO) in [j[0] for j in J], "il est fermé aux disques de Windows avant de servir", J)
ouvre = []; os.startfile = lambda f: ouvre.append(f); r = B.ordonner({"faire": "essayer", "sorte": "windows", "chemin": P_}); dire(ouvre and ouvre[0].endswith("essai.wsb") and "C:\\Essai" in r["dit"], "le Bac à sable s'ouvre avec la copie dedans", r); dire(leve(B.ordonner, {"faire": "activer"}) and leve(B.ordonner, {"faire": "x"}), "une demande qui n'a pas lieu d'être est refusée")
B.WIN, B._edition, B._sys, B._wsl = w, e_, s_, wi
v = B.regarder(ou); dire(v["fichiers"] == ["essai.sh"] and v["dossiers"] == ["jeu"] and B.regarder()["chemin"].endswith("Téléchargements") and "ne s'ouvre pas" in leve(B.regarder, "/rien/la"), "choisir : les noms seulement, Téléchargements d'abord", v)
B.sortes = lambda: [{"id": "windows", "nom": "Un Windows à part", "pret": True, "geste": "", "dit": "Le Bac à sable de Microsoft. Tout s'efface quand tu fermes sa fenêtre."}, {"id": "linux", "nom": "Un Linux à part", "pret": False, "geste": "preparer", "dit": "Un Ubuntu rien que pour tes essais. Environ 1 Go sur le disque."}]
dire("Essayer à part" in (B.repondre("je veux tester ce programme dans un windows à part") or "") and "Essayer à part" in (B.repondre("lance ce exe dans un bac à sable") or "") and not any(B.repondre(q) for q in ("teste mon code", "lance windows update", "ouvre linux mint", "essaie une autre idée")), "en le disant : il montre la porte, il ne lance rien")
vues_ = next((a[7:] for a in sys.argv[1:] if a.startswith("--vues=")), "")
try: from playwright.sync_api import sync_playwright
except ImportError: print("INFO      pas de navigateur ici : la page n'est pas essayée"); fin()
G.pret = G.repond = lambda: True; E_ = []; B.essayer = lambda s, c, r=False: (E_.append((s, c, r)), "Le Windows à part s'ouvre, compte une demi-minute.")[1]; s = L.ouvrir(0)
with sync_playwright() as w:
    b = w.chromium.launch(channel=os.environ.get("GUSTAVE_NAVIGATEUR") or None, env={**os.environ, "HOME": VRAI, "USERPROFILE": VRAI}); X = []; g = b.new_context(viewport={"width": 1300, "height": 860}).new_page(); g.on("pageerror", lambda e: X.append(str(e))); photo = lambda n: (g.wait_for_timeout(300), vues_ and g.screenshot(path=os.path.join(vues_, "bac-%s.png" % n)))
    g.goto(L.adresse(s.server_port)); g.wait_for_selector("#espace", state="attached"); g.wait_for_timeout(600); g.evaluate("ouvrirHub('bac')"); g.wait_for_selector("#hupage >> text=Un Windows à part"); dire(g.is_disabled("#hupage >> text=Ouvrir l'essai"), "rien ne se lance tant que rien n'est choisi"); g.click("#hupage >> text='Choisir'"); g.wait_for_selector(".choixdossier >> text=essai.sh"); photo("choix"); g.click(".choixdossier >> text=essai.sh"); g.wait_for_selector("#hupage >> text=Changer"); photo("page"); g.click("#hupage >> text=Ouvrir l'essai"); g.wait_for_selector("#hupage >> text=compte une demi-minute"); dire(E_ and E_[0][0] == "windows" and E_[0][1].endswith("essai.sh") and E_[0][2] is False, "l'essai part sans Internet", E_); dire(not X, "aucune erreur dans la page", X); b.close()
fin()
