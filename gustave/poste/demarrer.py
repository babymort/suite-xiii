# GUSTAVE sur un ordinateur (Windows, macOS, Linux) : point d'entrée d'une version. Lancé par lanceur.py, jamais à la main.
#   --controle    charge tout le cerveau, essaie une réponse sans modèle, écrit « GUSTAVE OK »
#   --service     reste ouvert, cherche les mises à jour, demande à être relancé quand l'une est prête (code de sortie 75)
# Le moteur (modèle de langage) et la conversation avec la Suite XIII s'ajoutent ici aux étapes suivantes.
# Application développée par Matthieu Lamotte.
import os, sys, time
ICI = os.path.dirname(os.path.abspath(__file__)); RELANCER = 75
SAIN = float(os.environ.get("GUSTAVE_SAIN", 20))        # secondes de marche avant de déclarer la version en bonne santé
sys.path[:0] = [ICI, os.path.join(ICI, "compat")] + ([os.path.join(ICI, "compat", "windows")] if sys.platform == "win32" else [])
sys.dont_write_bytecode = True                        # le dossier d'une version ne contient que des fichiers signés

def controle():
    import importlib, pkgutil, signature, miseajour, xiii                          # noqa: F401
    for m in pkgutil.iter_modules(xiii.__path__): importlib.import_module("xiii." + m.name)
    from xiii import cerveau, francais
    class Ecran:
        def __getattr__(self, _n): return lambda *_a: None
    d = cerveau.Dialogue(Ecran())
    assert len(d.outils) > 10 and d.messages[0]["role"] == "system" and francais.plat("Été") == "ete"
    print("GUSTAVE OK")

def service():
    import threading, miseajour as M
    def surveiller():
        while os.read(0, 64): pass
        os._exit(0)                                   # le lanceur n'est plus là : ne pas rester seul en arrière-plan
    threading.Thread(target=surveiller, daemon=True).start()
    debut = time.time(); sur = False; prochaine = debut + float(os.environ.get("GUSTAVE_ATTENTE", 60))
    while True:
        time.sleep(1)
        if not sur and time.time() - debut > SAIN: M.confirmer(); sur = True
        if sur and time.time() > prochaine:
            quoi, detail = M.une_fois(); e = M.etat(); e["derniere_recherche"] = {"quand": int(time.time()), "resultat": quoi, "detail": detail}
            M.ecrire_json(os.path.join(M.dossier(), "etat.json"), e)
            if quoi == "installee": sys.exit(RELANCER)
            prochaine = time.time() + (600 if e.get("canal") == "beta" else 6 * 3600)

if __name__ == "__main__":
    for s in (sys.stdout, sys.stderr):
        if s: s.reconfigure(encoding="utf-8")
    controle() if "--controle" in sys.argv else service()
