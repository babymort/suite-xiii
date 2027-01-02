# GUSTAVE — se met à jour tout seul depuis le dépôt de la Suite XIII (babymort/suite-xiii, dossier gustave/).
# Deux canaux : « public » (branche main, ce que Matthieu a publié) et « beta » (branche beta, ses machines d'essai).
# Une version n'est installée que si : sa liste de fichiers est signée, son numéro est plus grand, chaque fichier a la bonne empreinte,
# et elle réussit son contrôle avant de prendre la place de l'ancienne. Au moindre doute, rien ne change et l'ancienne continue.
# Souvenirs, conversations et réglages sont ailleurs : une mise à jour n'y touche jamais.
# Application développée par Matthieu Lamotte.
import base64, hashlib, json, os, re, shutil, subprocess, sys, time, urllib.error, urllib.request
import signature
DEPOT = "babymort/suite-xiii"; BRANCHES = {"public": "main", "beta": "beta"}
ICI = os.path.dirname(os.path.abspath(__file__))
MAX_LISTE, MAX_FICHIER, MAX_NOMBRE = 1 << 20, 8 << 20, 800
NOM = re.compile(r"(?!.*\.\.)[A-Za-z0-9_][A-Za-z0-9_.-]*(/[A-Za-z0-9_][A-Za-z0-9_.-]*){0,6}")
RESERVES = re.compile(r"(^|/)(con|prn|aux|nul|com\d|lpt\d)(\.|/|$)|\.(/|$)", re.I)          # noms que Windows ne sait pas écrire

DEMANDE = []                                          # ce que la page réclame à la boucle du service : « chercher », « installer », « relancer »
SUIVI = {"etape": "", "dit": "", "part": None}       # où en est ce passage, pour la page

class Refus(Exception):
    """La version proposée n'est pas sûre : on garde la nôtre, et on dit pourquoi."""
class Fausse(Refus):
    """La signature ne va pas avec la liste. Jamais installée ; il arrive qu'une version plus récente se pose juste avant la signature de celle d'avant : on cherche alors la dernière vraiment signée."""
class Attente(Exception):
    """Rien d'anormal : hors ligne, ou version pas encore signée. On réessaiera."""

def dossier():
    b = os.environ.get("GUSTAVE_DOSSIER")
    if b: return b
    if sys.platform == "win32": return os.path.join(os.environ.get("LOCALAPPDATA") or os.path.expanduser(r"~\AppData\Local"), "GUSTAVE")
    if sys.platform == "darwin": return os.path.expanduser("~/Library/Application Support/GUSTAVE")
    return os.path.expanduser("~/.local/share/gustave-poste")

def lire_json(f, defaut):
    try:
        with open(f, encoding="utf-8") as o: return json.load(o)
    except (OSError, ValueError): return defaut

def ecrire_json(f, d):
    os.makedirs(os.path.dirname(f), exist_ok=True)
    with open(f + ".tmp", "w", encoding="utf-8") as o: json.dump(d, o, ensure_ascii=False, indent=1); o.flush(); os.fsync(o.fileno())
    os.replace(f + ".tmp", f)

def etat(base=None): return lire_json(os.path.join(base or dossier(), "etat.json"), {})
def chemin_version(base, n): return os.path.join(base, "versions", str(int(n)))

# --- réseau : tout est lu à un numéro d'envoi précis, pour ne jamais mélanger deux versions
PAUSE = time.sleep
class GitHub:
    def __init__(self, canal): self.branche, self.sha = BRANCHES[canal], None
    def _lire(self, url, maxi):
        for essai in range(5):                        # GitHub freine parfois une lecture sur plusieurs centaines (429) : un seul refus annulait toute la mise à jour
            try:
                with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "GUSTAVE-maj"}), timeout=25) as r: b = r.read(maxi + 1)
                break
            except urllib.error.HTTPError as e:
                if e.code == 404: raise FileNotFoundError(url)
                if essai == 4 or e.code != 429 and e.code < 500: raise Attente("GitHub est très demandé, je réessaierai bientôt" if e.code == 429 else "GitHub répond %d" % e.code)
                a = str(e.headers.get("Retry-After") or ""); PAUSE(min(60, int(a)) if a.isdigit() else 2 * 2 ** essai)
            except OSError as e:
                if essai >= 1: raise Attente("Pas de connexion (%s)" % getattr(e, "reason", e))
                PAUSE(2)
        if len(b) > maxi: raise Refus("Fichier trop gros : " + url.rsplit("/", 1)[-1])
        return b
    def __call__(self, nom, maxi=MAX_FICHIER):
        if not self.sha:
            m = re.search(rb"([0-9a-f]{40}) refs/heads/%s\n" % self.branche.encode(), self._lire("https://github.com/%s.git/info/refs?service=git-upload-pack" % DEPOT, 4 << 20))
            if not m: raise Attente("Branche introuvable")
            self.sha = m.group(1).decode()
        return self._lire("https://raw.githubusercontent.com/%s/%s/gustave/%s" % (DEPOT, self.sha, nom), maxi)

    def signes(self):
        """Une version tout juste envoyée attend sa signature le temps de ses essais. Les envois d'avant, où la signature était là : de quoi installer la dernière version sûre tout de suite."""
        try: b = self._lire("https://github.com/%s/commits/%s/gustave/manifeste.json.sig.atom" % (DEPOT, self.branche), MAX_LISTE).decode("utf-8", "replace")
        except (OSError, Attente, Refus): return []
        return [x for x in dict.fromkeys(re.findall(r"Commit/([0-9a-f]{40})", b)) if x != self.sha][:8]

# --- contrôle de ce qui arrive
def liste_signee(lire, cle):
    """La liste des fichiers de la version proposée, une fois sa signature vérifiée."""
    if not cle: raise Attente("Clé de signature pas encore posée : aucune mise à jour ne sera acceptée")
    try: b = lire("manifeste.json", MAX_LISTE); s = lire("manifeste.json.sig", 1000)
    except FileNotFoundError: raise Attente("La nouvelle version n'est pas encore signée")
    try: s = base64.b64decode(s.strip(), validate=True)
    except ValueError: raise Fausse("Signature illisible")
    if not signature.valide(cle, b, s): raise Fausse("Signature fausse : cette version ne vient pas de Matthieu")
    m = json.loads(b); f = m.get("fichiers")
    if m.get("nom") != "GUSTAVE" or type(m.get("numero")) is not int or not isinstance(f, dict) or not 0 < len(f) <= MAX_NOMBRE: raise Refus("Liste de fichiers incorrecte")
    for n, (h, t) in f.items():
        if not NOM.fullmatch(n) or RESERVES.search(n) or not re.fullmatch(r"[0-9a-f]{64}", h) or type(t) is not int or not 0 <= t <= MAX_FICHIER: raise Refus("Nom de fichier refusé : %r" % n)
    if len({n.lower() for n in f}) != len(f): raise Refus("Deux fichiers portent le même nom")
    return m

def empreinte(b): return hashlib.sha256(b).hexdigest()

def controler(d, delai=90):
    """La nouvelle version se charge-t-elle sur CETTE machine ? Rend "" si oui, sinon la raison."""
    try: r = subprocess.run([sys.executable, "-I", "-B", os.path.join(d, "demarrer.py"), "--controle"], capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=delai, cwd=d,
                            creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0))
    except (OSError, subprocess.TimeoutExpired) as e: return str(e)
    return "" if r.returncode == 0 and "GUSTAVE OK" in r.stdout else (r.stderr or r.stdout or "arrêt sans message").strip()[-400:]

def chercher(base=None, lire=None, cle=None):
    """La version à installer (sa liste signée), ou None si la nôtre est à jour."""
    base = base or dossier(); e = etat(base)
    lire = lire or GitHub(e.get("canal", "public")); cle = cle or notre_cle()
    try: m = liste_signee(lire, cle)
    except (Attente, Fausse):
        m = None; tete = getattr(lire, "sha", None)
        for lire.sha in lire.signes() if tete and cle else ():
            try: m = liste_signee(lire, cle); break
            except (Attente, Fausse): continue
        if not m or m["numero"] <= e.get("numero", 0) or m["numero"] in e.get("refusees", []):
            if tete: lire.sha = tete
            raise
    return None if m["numero"] <= e.get("numero", 0) or m["numero"] in e.get("refusees", []) else m

def nouveautes(lire):
    """[{version, date, lignes}] : ce que chaque version apporte, la plus récente d'abord. Du texte à lire, rien d'autre ; absent ou illisible, on s'en passe."""
    try: L = json.loads(lire("version.json", MAX_LISTE))["nouveautes"]
    except (OSError, ValueError, KeyError, TypeError, Attente, Refus): return []
    t = lambda x, n: re.sub(r"\s+", " ", str(x)).strip()[:n]
    return [{"version": t(x.get("version", ""), 20), "date": t(x.get("date", ""), 10), "lignes": [t(l, 300) for l in (x.get("lignes") or [])[:12]]} for x in L[:20] if isinstance(x, dict)] if isinstance(L, list) else []

def installer(m, base=None, lire=None):
    """Prépare la version à côté de l'ancienne, la contrôle, puis la désigne pour le prochain démarrage."""
    base = base or dossier(); e = etat(base); lire = lire or GitHub(e.get("canal", "public")); n = m["numero"]
    neuf, dest, ancien = os.path.join(base, "versions", ".neuf"), chemin_version(base, n), chemin_version(base, e.get("numero", 0))
    recus = os.path.join(base, "versions", ".recus"); os.makedirs(recus, exist_ok=True)          # ce qui est déjà arrivé, rangé par empreinte : une mise à jour coupée reprend là où elle en était
    shutil.rmtree(neuf, ignore_errors=True); os.makedirs(neuf)
    try:
        for i, (nom, (h, t)) in enumerate(m["fichiers"].items()):
            SUIVI.update(etape="installe", dit="Téléchargement de la version %s" % m["version"], part=round(.9 * i / len(m["fichiers"]), 3)); b = None
            try:
                with open(os.path.join(ancien, *nom.split("/")), "rb") as o: b = o.read()        # inchangé depuis notre version : rien à télécharger
            except OSError: pass
            if b is None or empreinte(b) != h:
                try:
                    with open(os.path.join(recus, h), "rb") as o: b = o.read()
                except OSError: b = None
            if b is None or empreinte(b) != h:
                try: b = lire("poste/" + nom, t)
                except FileNotFoundError: raise Attente("Version incomplète sur GitHub")
                if len(b) != t or empreinte(b) != h: raise Refus("Fichier abîmé ou modifié : " + nom)
                with open(os.path.join(recus, h), "wb") as o: o.write(b)
            f = os.path.join(neuf, *nom.split("/")); os.makedirs(os.path.dirname(f), exist_ok=True)
            with open(f, "wb") as o: o.write(b)
        SUIVI.update(dit="Je vérifie qu'elle démarre sur ce PC", part=.92); rate = controler(neuf)
        if rate: refuser(base, n, rate); raise Refus("La version %s ne démarre pas ici : %s" % (m["version"], rate))
        shutil.rmtree(dest, ignore_errors=True); os.replace(neuf, dest); shutil.rmtree(recus, ignore_errors=True)
    except Refus: shutil.rmtree(recus, ignore_errors=True); raise
    finally: shutil.rmtree(neuf, ignore_errors=True)
    e = etat(base); e.update(numero=n, version=m["version"], precedente=e.get("numero", 0), precedente_version=e.get("version", ""), a_confirmer=True); ecrire_json(os.path.join(base, "etat.json"), e); return m["version"]

def refuser(base, n, raison):
    e = etat(base); e["refusees"] = (e.get("refusees", []) + [n])[-20:]; e["dernier_refus"] = raison[:400]; ecrire_json(os.path.join(base, "etat.json"), e)

def une_fois(base=None, lire=None, cle=None):
    """Cherche et pose. Ce nom est écrit dans les installateurs déjà téléchargés : ne pas le changer."""
    return passage(True, base, lire, cle)

def revenir(base=None):
    """Reprend la version d'avant, encore là en secours. Celle qu'on quitte n'est plus proposée ; la suivante le sera."""
    base = base or dossier(); e = etat(base); n, p = e.get("numero"), e.get("precedente")
    if not p or p == n or not os.path.exists(os.path.join(chemin_version(base, p), "demarrer.py")): raise Refus("La version précédente n'est plus là")
    e.update(numero=p, version=e.get("precedente_version", ""), precedente=0, precedente_version="", a_confirmer=False, proposee=None, refusees=(e.get("refusees", []) + [n])[-20:]); ecrire_json(os.path.join(base, "etat.json"), e); return e["version"]

def confirmer(base=None):
    """La version installée tourne depuis assez longtemps : elle devient celle de secours de la suivante. Les plus vieilles sont effacées."""
    base = base or dossier(); e = etat(base)
    if e.pop("a_confirmer", None): ecrire_json(os.path.join(base, "etat.json"), e)
    garde = {str(e.get("numero")), str(e.get("precedente"))}
    for x in os.listdir(os.path.join(base, "versions")):
        if x.isdigit() and x not in garde: shutil.rmtree(os.path.join(base, "versions", x), ignore_errors=True)

def notre_cle():
    try:
        with open(os.path.join(ICI, "cle-publique.txt"), encoding="utf-8") as o: return signature.lire_cle(o.read())
    except OSError: return None

def passage(poser=False, base=None, lire=None, cle=None):
    """Un passage complet. poser : installe ce qu'il trouve ; sinon il le note, et la personne décide.
    Rend ("installee", version), ("dispo", version), ("a_jour", ""), ("attente", raison) ou ("refus", raison), et l'écrit dans etat.json."""
    base = base or dossier(); m = None; SUIVI.update(etape="cherche", dit="Je regarde le dépôt", part=None); L = None
    try:
        lire = lire or GitHub(etat(base).get("canal", "public")); m = chercher(base, lire, cle); L = nouveautes(lire)
        r = ("installee", installer(m, base, lire)) if m and poser else ("dispo", m["version"]) if m else ("a_jour", "")
    except Attente as x: r = "attente", str(x)
    except Refus as x: r = "refus", str(x)
    except (OSError, ValueError, TypeError, KeyError) as x: r = "attente", "%s : %s" % (type(x).__name__, x)
    e = etat(base); e["derniere_recherche"] = {"quand": int(time.time()), "resultat": r[0], "detail": r[1]}
    if r[0] != "attente": e["proposee"] = {"numero": m["numero"], "version": m["version"]} if r[0] == "dispo" else None
    if L: e["nouveautes"] = L
    ecrire_json(os.path.join(base, "etat.json"), e); SUIVI.update(etape="relance" if r[0] == "installee" else "", dit="GUSTAVE redémarre" if r[0] == "installee" else "", part=1 if r[0] == "installee" else None); return r
