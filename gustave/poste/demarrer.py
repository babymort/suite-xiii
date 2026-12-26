# GUSTAVE sur un ordinateur (Windows, macOS, Linux) : point d'entrée d'une version. Lancé par lanceur.py, jamais à la main.
#   --controle    charge tout le cerveau, essaie une réponse sans modèle, écrit « GUSTAVE OK »
#   --service     reste ouvert : moteur, conversation, tâches ; cherche les mises à jour, demande à être relancé quand l'une est prête (code de sortie 75)
#   --fenetre     ouvre la fenêtre de conversation, et démarre le service s'il ne tourne pas
#   --modeles D   range les modèles dans le dossier D, ceux qui sont déjà là compris (choix fait dans l'installateur)
# Application développée par Matthieu Lamotte.
import os, sys, time
ICI = os.path.dirname(os.path.abspath(__file__)); RELANCER = 75
SAIN = float(os.environ.get("GUSTAVE_SAIN", 20))        # secondes de marche avant de déclarer la version en bonne santé
sys.path[:0] = [ICI, os.path.join(ICI, "compat")] + ([os.path.join(ICI, "compat", "windows")] if sys.platform == "win32" else [])
sys.dont_write_bytecode = True                        # le dossier d'une version ne contient que des fichiers signés
if sys.platform == "win32":
    import gustave_windows; gustave_windows.brancher()
import miseajour as M
sys.path.append(os.path.join(M.dossier(), "bibliotheques"))      # Word, Excel, PowerPoint, PDF : posées par l'installateur

def cerveau():
    """Le cerveau, avec les outils de ce système."""
    from xiii import cerveau as C
    if sys.platform == "win32": gustave_windows.outiller()
    return C

def controle():
    import importlib, pkgutil, signature, xiii                                     # noqa: F401
    for m in pkgutil.iter_modules(xiii.__path__):
        try: importlib.import_module("xiii." + m.name)
        except ModuleNotFoundError as e:
            if e.name.split(".")[0] not in ("cairo", "PIL"): raise        # cairo : les factures d'OS XIII, sans objet ici ; PIL : posée au premier usage par atelier_image.py
    from xiii import competences, distance, francais
    class Ecran:
        def __getattr__(self, _n): return lambda *_a: None
    d = cerveau().Dialogue(Ecran())
    assert len(d.outils) > 10 and d.messages[0]["role"] == "system" and francais.plat("Été") == "ete"
    assert len(competences._innees()) > 100 and os.path.exists(os.path.join(distance.PAGES, "index.html"))
    print("GUSTAVE OK")

def ranger(d):
    from xiii import emplacements
    emplacements.poser(d); print("MODELES OK")

def verrou():
    """Une seule fois GUSTAVE par compte. Le fichier verrouillé, ou None s'il tourne déjà."""
    import fcntl
    os.makedirs(M.dossier(), exist_ok=True); f = open(os.path.join(M.dossier(), "service.verrou"), "a")
    try: fcntl.flock(f, fcntl.LOCK_EX | fcntl.LOCK_NB); return f
    except OSError: f.close(); return None

def icone():
    """Windows : les raccourcis montrent base/gustave.ico. Une nouvelle version peut apporter un nouveau dessin."""
    import ctypes, shutil
    a, b = os.path.join(ICI, "partage", "gustave-web", "gustave.ico"), os.path.join(M.dossier(), "gustave.ico")
    try:
        if not os.path.exists(b) or open(a, "rb").read() == open(b, "rb").read(): return
        shutil.copyfile(a, b); ctypes.windll.shell32.SHChangeNotify(0x08000000, 0, None, None)          # l'Explorateur relit ses icônes
    except OSError as e: print("icône :", e, file=sys.stderr)

def service():
    import threading
    def surveiller():
        while os.read(0, 64): pass
        os._exit(0)                                   # le lanceur n'est plus là : ne pas rester seul en arrière-plan
    threading.Thread(target=surveiller, daemon=True).start()
    seul = verrou()
    if not seul: M.confirmer(); return                # déjà en marche : celui-ci s'efface
    cerveau(); from xiii import competences, gustave, page_locale, version
    porte = page_locale.ouvrir()
    if not porte: sys.exit("La page de GUSTAVE ne peut pas s'ouvrir sur ce PC")
    competences.dossier()
    if sys.platform == "win32": icone(); import ecran_windows; ecran_windows.veiller(porte.server_port)          # Ctrl + Alt + G
    if not os.environ.get("GUSTAVE_SANS_MOTEUR"): threading.Thread(target=gustave.servir, daemon=True).start()          # essais : tout, sauf le modèle de plusieurs Go
    debut = time.time(); sur = False; prochaine = debut + float(os.environ.get("GUSTAVE_ATTENTE", 60))
    while True:
        time.sleep(1)
        if not sur and time.time() - debut > SAIN: M.confirmer(); sur = True
        ordre = M.DEMANDE.pop(0) if M.DEMANDE else ""
        if ordre == "relancer": time.sleep(1); sys.exit(RELANCER)          # une seconde : la page a le temps de recevoir sa réponse
        if ordre or sur and time.time() > prochaine:
            if ordre == "installer": version.attendre()                    # une réponse en cours se finit d'abord
            quoi, detail = M.passage(ordre == "installer" or not ordre and version.seule() and version.libre())
            if quoi == "installee": time.sleep(1.5); sys.exit(RELANCER)
            if not ordre: version.annoncer(quoi, detail)
            prochaine = time.time() + (120 if quoi == "dispo" and version.seule() else 1200 if M.etat().get("canal") == "beta" else 6 * 3600)

def fenetre():
    import subprocess
    from xiii import page_locale as P
    if not P.port_ouvert():
        l = os.environ.get("GUSTAVE_LANCEUR") or os.path.join(M.dossier(), "lanceur.py")
        subprocess.Popen([sys.executable, "-X", "utf8", "-I", "-B", l], stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, start_new_session=True)
        fin = time.time() + 60
        while not P.port_ouvert() and time.time() < fin: time.sleep(.5)
    p = P.port_ouvert()
    if not p: sys.exit("GUSTAVE n'a pas démarré")
    P.fenetre(p)

if __name__ == "__main__":
    for s in (sys.stdout, sys.stderr):
        if s: s.reconfigure(encoding="utf-8")
    controle() if "--controle" in sys.argv else ranger(sys.argv[sys.argv.index("--modeles") + 1]) if "--modeles" in sys.argv else fenetre() if "--fenetre" in sys.argv else service()
