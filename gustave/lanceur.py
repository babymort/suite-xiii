# GUSTAVE — lanceur : le seul fichier qu'une mise à jour ne remplace pas. Il démarre la bonne version et revient à la précédente si la nouvelle tombe.
# Volontairement court et sans dépendance : tout ce qui peut changer est dans la version.
# Application développée par Matthieu Lamotte.
import json, os, shutil, subprocess, sys, time
BASE = os.path.dirname(os.path.abspath(__file__)); ETAT = os.path.join(BASE, "etat.json"); RELANCER = 75
DELAI = float(os.environ.get("GUSTAVE_DELAI", 120))      # secondes laissées à une nouvelle version pour se déclarer en bonne santé

def etat():
    try:
        with open(ETAT, encoding="utf-8") as f: return json.load(f)
    except (OSError, ValueError): return {}

def ecrire(e):
    with open(ETAT + ".tmp", "w", encoding="utf-8") as f: json.dump(e, f, ensure_ascii=False, indent=1)
    os.replace(ETAT + ".tmp", ETAT)

def presentes():
    try: return sorted(int(x) for x in os.listdir(os.path.join(BASE, "versions")) if x.isdigit())
    except OSError: return []

def revenir(e, raison):
    """Retour à la version précédente ; celle qui est tombée ne sera plus jamais proposée."""
    n = e.get("numero"); avant = [x for x in presentes() if x != n]
    if not avant: return False
    p = e.get("precedente") if e.get("precedente") in avant else avant[-1]
    e.update(numero=p, version=e.get("precedente_version", "") if p == e.get("precedente") else "", a_confirmer=False, refusees=(e.get("refusees", []) + [n])[-20:], dernier_refus=raison); ecrire(e)
    shutil.rmtree(os.path.join(BASE, "versions", str(n)), ignore_errors=True); return True

def fenetre():
    """L'icône du bureau : la version installée ouvre sa fenêtre, et démarre GUSTAVE s'il ne tourne pas encore."""
    n = etat().get("numero"); n = n if n in presentes() else (presentes() or [0])[-1]
    return subprocess.call([sys.executable, "-X", "utf8", "-I", "-B", os.path.join(BASE, "versions", str(n), "demarrer.py"), "--fenetre"], env=dict(os.environ, GUSTAVE_DOSSIER=BASE, GUSTAVE_LANCEUR=os.path.abspath(__file__)))

def main():
    if "--fenetre" in sys.argv: sys.exit(fenetre())
    chutes = 0
    while True:
        e = etat()
        if e.get("numero") not in presentes():
            if not presentes(): sys.exit("GUSTAVE n'est pas installé dans " + BASE)
            e["numero"] = presentes()[-1]; e["version"] = ""; e["a_confirmer"] = len(presentes()) > 1; ecrire(e)
        f = os.path.join(BASE, "versions", str(e["numero"]), "demarrer.py"); t = time.time()
        p = subprocess.Popen([sys.executable, "-X", "utf8", "-I", "-B", f, "--service"], stdin=subprocess.PIPE, env=dict(os.environ, GUSTAVE_DOSSIER=BASE), creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0))
        try:                                                          # stdin : quand le lanceur disparaît, même tué, la version le sait et s'arrête
            if e.get("a_confirmer"):                                  # nouvelle version : elle doit se déclarer en bonne santé, sinon elle est figée
                while p.poll() is None and etat().get("a_confirmer") and time.time() - t < DELAI: time.sleep(0.5)
                if p.poll() is None and etat().get("a_confirmer"): p.kill()
            code = p.wait()
        except BaseException: p.kill(); raise                         # on ferme le lanceur : la version s'arrête avec lui
        if code == RELANCER: chutes = 0; continue
        if code == 0: return
        if etat().get("a_confirmer") and revenir(etat(), "S'est arrêtée au démarrage (code %d)" % code): chutes = 0; continue
        chutes = chutes + 1 if time.time() - t < 60 else 1
        if chutes > 5: sys.exit("GUSTAVE s'arrête sans cesse (code %d)" % code)
        time.sleep(min(30, 2 ** chutes))

if __name__ == "__main__":
    try: main()
    except KeyboardInterrupt: pass
