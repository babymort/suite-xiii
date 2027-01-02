# OS XIII — montrer une conversation ou une page à quelqu'un, en lecture seule (GL20). Deux façons :
#   fichier(genre, id)        un seul fichier .html, à envoyer comme on veut. Il s'ouvre partout, sans réseau ni compte
#   lien(genre, id, jours)    une adresse sur la liaison privée (Tailscale), qui finit toute seule et se retire d'un geste. Rien n'est visible sur Internet
# C'est une photo : ce qui s'écrit après n'y est pas. Les outils, les fichiers du PC, la mémoire et les consignes n'y figurent jamais.
# Application développée par Matthieu Lamotte.
import hashlib, html as H, json, os, re, secrets, time
from . import config, gustave as G, visuels as VI

ADRESSE = re.compile(r"/p/([\w-]{32})"); DUREES = (1, 7, 30)
REGLES = "default-src 'none'; style-src 'unsafe-inline'; img-src data:; form-action 'none'; base-uri 'none'; frame-ancestors 'none'; sandbox"
ALLURE = "<style>main{max-width:760px}.q{margin:36px 0 14px auto;max-width:85%;width:fit-content;background:var(--carte);border:1px solid var(--bord);border-radius:18px;padding:12px 18px;white-space:pre-wrap}.r h1{display:none}.r main{padding:0;margin:0}.pied{margin-top:48px;color:var(--second);font-size:14px}</style>"

def _conversation(i):
    from . import cerveau as C, distance as D
    if not D.CID.fullmatch(str(i)): raise ValueError("Conversation incorrecte")
    try: d = json.load(open(os.path.join(C.HISTO, str(i) + ".json"), encoding="utf-8"))
    except (OSError, ValueError): raise ValueError("Cette conversation n'est plus là") from None
    titre = str(d.get("titre") or "Conversation")[:80]; R = []; images = 0
    for e in D._montrer(d["messages"][1:]):
        if e["t"] == "moi": R.append('<div class="q">%s</div>' % H.escape(re.sub(r"(?m)^Fichier joint : .+$", "", e["texte"] or "").strip()))
        elif e["t"] == "reponse" and not e.get("enroute"): R.append('<div class="r">%s</div>' % re.sub(r"<style>.*?</style>", "", VI.corps("", e["texte"]), flags=re.S))
    for m in d["messages"][1:]:                                       # les images faites pour la réponse, pas celles du PC
        for p in (m.get("images") or []) if m["role"] == "assistant" else []:
            if images < 12 and str(p).lower().endswith((".png", ".jpg", ".jpeg", ".webp")) and os.path.isfile(p): images += 1; R.append('<img alt="Image de GUSTAVE" src="%s">' % VI.image_en_ligne(p))
    if not R: raise ValueError("Cette conversation est vide")
    return titre, VI._complete(titre, VI.STYLE + ALLURE + "<main><h1>%s</h1>%s<p class=\"pied\">Conversation avec GUSTAVE, partagée en lecture seule le %s. Une IA peut se tromper.</p></main>" % (H.escape(titre), "".join(R), time.strftime("%d/%m/%Y"))).encode()
def _page(i):
    x = VI.trouver(i); r = VI.servir(i)
    if not x or not r: raise ValueError("Cette page n'est plus là")
    return x["titre"], r[0]
def contenu(genre, i):
    if genre not in ("conversation", "page"): raise ValueError("Partage inconnu")
    return (_conversation if genre == "conversation" else _page)(i)

def dossier():
    from gi.repository import GLib
    return os.path.join(GLib.get_user_special_dir(GLib.UserDirectory.DIRECTORY_DOCUMENTS) or os.path.expanduser("~"), "GUSTAVE", "Partages")
def fichier(genre, i):
    t, b = contenu(genre, i); d = dossier(); os.makedirs(d, exist_ok=True); n = re.sub(r'[\\/:*?"<>|\x00-\x1f]+', " ", t).strip(" .") or "Partage"; f = os.path.join(d, n + ".html"); k = 2
    while os.path.exists(f) and open(f, "rb").read() != b: f = os.path.join(d, "%s (%d).html" % (n, k)); k += 1
    with open(f, "wb") as o: o.write(b)
    return f

# --- les liens
def _f(): return os.path.join(G.DOSSIER, "partages.json")
def _la(h): return os.path.join(G.DOSSIER, "partages", h + ".html")
def _lire():
    try: L = json.load(open(_f(), encoding="utf-8")); L = L if isinstance(L, list) else []
    except (OSError, ValueError): L = []
    bon = [x for x in L if x["fin"] > time.time() and os.path.exists(_la(x["h"]))]
    if len(bon) != len(L): _ecrire(bon); [os.path.exists(_la(x["h"])) and os.remove(_la(x["h"])) for x in L if x not in bon]
    return bon
def _ecrire(L): os.makedirs(os.path.join(G.DOSSIER, "partages"), exist_ok=True); config.ecrire_json(_f(), L, 0o600, ensure_ascii=False)
def base():
    """L'adresse de la liaison privée, ou « » si elle n'est pas activée sur ce PC."""
    from . import liaison
    e, a = liaison.etape(); return a if e == "pret" else ""
def lien(genre, i, jours=7):
    a = base()
    if not a: raise ValueError("La liaison privée n'est pas activée sur ce PC. Envoie plutôt le fichier.")
    t, b = contenu(genre, i); c = secrets.token_urlsafe(24); h = hashlib.sha256(c.encode()).hexdigest()[:40]; L = _lire(); os.makedirs(os.path.join(G.DOSSIER, "partages"), exist_ok=True)
    with open(os.open(_la(h), os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600), "wb") as o: o.write(b)
    _ecrire(L + [{"h": h, "genre": genre, "id": str(i), "titre": t, "t": time.time(), "fin": time.time() + (jours if jours in DUREES else 7) * 86400, "vu": 0}]); return a + "/p/" + c
def servir(c):
    """(octets, règles) pour ce lien, ou None : fini, retiré ou inventé, la réponse est la même."""
    h = hashlib.sha256(c.encode()).hexdigest()[:40]; L = _lire(); x = next((x for x in L if secrets.compare_digest(x["h"], h)), None)
    if not x: return None
    x["vu"] += 1; _ecrire(L); return open(_la(h), "rb").read(), REGLES if x["genre"] == "conversation" else VI.REGLES
def retirer(h): L = _lire(); _ecrire([x for x in L if x["h"] != h]); [os.remove(_la(x["h"])) for x in L if x["h"] == h]

def resume(): n = len(_lire()); return "%d lien%s en cours." % (n, "s" * (n > 1)) if n else "Montrer une conversation ou une page, en lecture seule."
def panneau(): return {"liaison": bool(base()), "durees": list(DUREES), "L": sorted(_lire(), key=lambda x: -x["t"]), "dossier": dossier()}
def ordonner(c):
    from . import accords as A
    f = c.get("faire"); plus = {}
    if f == "fichier": plus["fichier"] = os.path.basename(fichier(c.get("genre"), c.get("id")))
    elif f == "lien": plus["lien"] = lien(c.get("genre"), c.get("id"), c.get("jours")); A.noter("Ce PC", "Partage", "un lien en lecture seule")
    elif f == "retirer": retirer(str(c.get("h")))
    elif f == "dossier":
        from . import systeme as S
        os.makedirs(dossier(), exist_ok=True); S.detacher(["xdg-open", dossier()])
    else: raise ValueError("Demande inconnue")
    return dict(panneau(), **plus)
