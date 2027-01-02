# OS XIII — le tableau blanc (GL25) : des boîtes, des notes, des flèches, et de quoi faire un plan de feux (projecteurs, caméras, personnes). On déplace tout à la main ; GUSTAVE le remplit, le change et le range.
#   depuis_texte(t, avant)   un texte simple devient un tableau. C'est ce qu'écrivent les modèles, même petits. Ce qui existait garde sa place
#   en_texte(d)              l'inverse : ce que GUSTAVE lit avant de le changer        ranger(N, F)   des places claires, sans rien qui se chevauche
# Fichiers : ~/.local/share/xiii/gustave/tableaux/<id>.json. Application développée par Matthieu Lamotte.
import glob, json, os, re, secrets, time
from . import config, gustave as G
from .francais import plat

GENRES = {"boite": (190, 76), "note": (170, 130), "rond": (130, 130), "texte": (200, 44), "projecteur": (96, 96), "camera": (96, 96), "personne": (96, 96), "zone": (420, 300)}
COULEURS = ("", "ambre", "bleu", "vert", "rose", "rouge"); ID = re.compile(r"[0-9a-f]{8}"); MAXN, MAXF = 300, 500
CREE = re.compile(r"Tableau créé : (.+) \[([0-9a-f]{8})\]$")
MOTS = {"boite": "boite", "bloc": "boite", "etape": "boite", "carte": "boite", "case": "boite", "note": "note", "post-it": "note", "idee": "note", "rond": "rond", "cercle": "rond", "texte": "texte", "projecteur": "projecteur", "lumiere": "projecteur", "spot": "projecteur", "light": "projecteur", "camera": "camera", "cam": "camera", "personne": "personne", "acteur": "personne", "invite": "personne", "presentateur": "personne", "comedien": "personne"}

def _d(): return os.path.join(G.DOSSIER, "tableaux")
def _f(i):
    if not ID.fullmatch(str(i or "")): raise ValueError("Tableau inconnu")
    return os.path.join(_d(), "%s.json" % i)
def lire(i):
    try: return json.load(open(_f(i), encoding="utf-8"))
    except (OSError, ValueError) as e: raise ValueError("Ce tableau n'est plus là") from e
def liste():
    R = []
    for f in glob.glob(os.path.join(_d(), "*.json")):
        try: d = json.load(open(f, encoding="utf-8")); R.append({"id": d["id"], "titre": d["titre"], "t": d["t"], "n": len(d["N"])})
        except (OSError, ValueError, KeyError): continue
    return sorted(R, key=lambda x: -x["t"])
def _nb(v, a, z, d=0): return round(min(z, max(a, float(v))), 1) if isinstance(v, (int, float)) and v == v else d
def propre(N, F):
    """Ce qui vient de la page ou d'un modèle : seulement des genres, des tailles et des liens qui tiennent debout."""
    R = []; V = set()
    for n in N if isinstance(N, list) else []:
        if not isinstance(n, dict) or n.get("g") not in GENRES or not re.fullmatch(r"[\w-]{1,16}", str(n.get("i") or "")) or n["i"] in V: continue
        l, h = GENRES[n["g"]]; V.add(n["i"]); R.append({"i": n["i"], "g": n["g"], "x": _nb(n.get("x"), -20000, 20000), "y": _nb(n.get("y"), -20000, 20000), "l": _nb(n.get("l"), 40, 4000, l), "h": _nb(n.get("h"), 30, 4000, h), "t": str(n.get("t") or "")[:600], "c": n.get("c") if n.get("c") in COULEURS else "", "r": int(_nb(n.get("r"), 0, 359))})
    K = [{"i": str(f.get("i") or secrets.token_hex(3))[:16], "a": f["a"], "b": f["b"], "t": str(f.get("t") or "")[:120]} for f in (F if isinstance(F, list) else []) if isinstance(f, dict) and f.get("a") in V and f.get("b") in V and f["a"] != f["b"]]
    return R[:MAXN], K[:MAXF]
def garder(d, rev=None):
    if rev is not None and os.path.exists(_f(d["id"])) and lire(d["id"])["rev"] != rev: raise ValueError("GUSTAVE vient de changer ce tableau")
    d["N"], d["F"] = propre(d["N"], d["F"]); d.update(titre=re.sub(r"\s+", " ", str(d.get("titre") or "")).strip()[:80] or "Tableau", t=time.time(), rev=int(d.get("rev") or 0) + 1); os.makedirs(_d(), exist_ok=True); config.ecrire_json(_f(d["id"]), d, 0o600, ensure_ascii=False); return d
def neuf(titre="", N=(), F=()): return garder({"id": secrets.token_hex(4), "titre": titre, "N": list(N), "F": list(F)})

# --- d'un texte à un tableau
def _nom(t): return re.sub(r"[^a-z0-9]+", " ", plat(t)).strip()
_LIEU = re.compile(r"\s*@\s*([\w ,'’éèà-]+)$")
def _case(t):
    """« @ gauche devant » : où le mettre, sur un plan vu du dessus. (colonne de 0 à 4, rangée de 0 à 4), ou None."""
    p = plat(t); x = 0 if re.search(r"tout a gauche|extreme gauche", p) else 4 if re.search(r"tout a droite|extreme droite", p) else 1 if "gauche" in p else 3 if "droite" in p else 2
    y = 0 if re.search(r"\b(?:fond|derriere|arriere|contre)\b", p) else 1 if re.search(r"\bhaut\b", p) else 4 if re.search(r"\b(?:devant|avant|face)\b", p) else 3 if re.search(r"\bbas\b", p) else 2
    return (x, y) if re.search(r"gauche|droite|centre|milieu|fond|derriere|arriere|contre|haut|bas|devant|avant|face", p) else None
def depuis_texte(t, avant=None):
    """(titre, N, F). Une ligne par élément : « # Groupe », « - projecteur: Key @ gauche devant », « Caméra A -> Invité : plan serré »."""
    titre = ""; N = []; F = []; P = {}; groupe = ""; G_ = []; vieux = {}
    for n in (avant or {}).get("N", []): vieux.setdefault(_nom(n["t"]), n)
    def noeud(nom, g="", ou=None):
        k = _nom(nom)
        if not k: return None
        if k not in P:
            v = vieux.get(k) or {}; g = g or v.get("g") or "boite"; l, h = GENRES[g]; nom = nom.strip()[:600]; h = max(h, 34 + 22 * -(-len(nom) // (20 if g == "note" else 22))) if g in ("boite", "note") else h
            n = P[k] = dict({"i": secrets.token_hex(3), "g": g, "l": l, "h": h, "c": "", "r": 0}, **{a: v[a] for a in ("i", "g", "x", "y", "l", "h", "c", "r") if a in v}, t=v.get("t") or nom); n["_z"] = groupe; n["_o"] = ou; n["_v"] = bool(v); N.append(n)
        return P[k]
    for l in re.sub(r"```\w*", "", str(t or "")).replace("\r", "").split("\n")[:400]:
        l = re.sub(r"\*\*|__|`", "", l).strip()
        if not l or re.fullmatch(r"[-=|: ]+", l): continue
        m = re.match(r"(?i)titre\s*:\s*(.+)", l)
        if m: titre = titre or m[1].strip(" \"«»"); continue
        m = re.match(r"#+\s*(.+)", l)
        if m:
            g = re.sub(r"(?i)^(?:groupe|zone)\s*:?\s*", "", m[1]).strip(" :")
            if not titre and not N and not G_ and l.startswith("# ") and re.search(r"(?m)^##", str(t)): titre = g; continue
            groupe = g; G_.append(g) if g and g not in G_ else None; continue
        l = re.sub(r"^(?:[-*•]|\d+[.)])\s+", "", l); m = re.match(r"(.+?)\s*(?:-+>|→|=+>)\s*(.+)", l)
        if m:
            b, _p, d = m[2].partition(" : ") if " : " in m[2] else m[2].partition(": "); L = [m[1], *re.split(r"\s*(?:-+>|→|=+>)\s*", b)]; g0 = groupe; X = []
            for y in L:
                q = re.match(r"([\w-]+)\s*:\s*(.+)", y); X.append(noeud(_LIEU.sub("", q[2] if q and plat(q[1]) in MOTS else y), MOTS.get(plat(q[1]), "") if q else ""))
            F += [{"i": secrets.token_hex(3), "a": a["i"], "b": z["i"], "t": d.strip()[:120] if k == len(X) - 2 else ""} for k, (a, z) in enumerate(zip(X, X[1:])) if a and z and a is not z and not any(f["a"] == a["i"] and f["b"] == z["i"] for f in F)]; groupe = g0; continue
        o = _LIEU.search(l); c = _case(o[1]) if o else None; l = _LIEU.sub("", l) if c else l; m = re.match(r"([\w-]+)(?:\s*\d*)\s*:\s*(.+)", l); g = MOTS.get(plat(m[1]), "") if m else ""
        noeud(m[2] if g else l, g, c)
    Z = [n for n in (avant or {}).get("N", []) if n["g"] == "zone"]; neufs = [n for n in N if not n["_v"]]; z = {}
    for n in N: z.setdefault(n["_z"], []).append(n)
    if avant and len(neufs) < len(N):                                 # il y avait déjà un tableau : rien de ce qui reste ne bouge
        bas = max([n["y"] + n["h"] for n in avant["N"]] or [0]) + 50; x = min([n["x"] for n in avant["N"]] or [0]); par = {f["b"]: f["a"] for f in F}
        for n in neufs:
            a = next((m_ for m_ in N if m_["i"] == par.get(n["i"]) and "x" in m_), None); n["x"], n["y"] = (a["x"] + a["l"] + 90, a["y"]) if a else (x, bas)
            while any(m_ is not n and "x" in m_ and _touche(n, m_) for m_ in N): n["y"] += 40
            if not a: x += n["l"] + 40
        N = Z + N
    elif sum(bool(n["_o"]) for n in N) * 2 >= len(N) and N: _plan(N)
    else: N = ranger(N, F, [(g, z.get(g, [])) for g in G_ if z.get(g)] if len(G_) > 1 else None)
    for n in N: [n.pop(k, None) for k in ("_z", "_o", "_v")]
    return titre, *propre(N, F)
def _touche(a, b, m=14): return a["x"] < b["x"] + b["l"] + m and b["x"] < a["x"] + a["l"] + m and a["y"] < b["y"] + b["h"] + m and b["y"] < a["y"] + a["h"] + m
def _plan(N):
    """Un plan vu du dessus : chacun à l'endroit dit, et décalé s'il y a déjà quelqu'un. Un projecteur ou une caméra regarde vers le centre."""
    import math
    for k, n in enumerate(N):
        cx, cy = n["_o"] or (2, 2); n["x"], n["y"] = cx * 230 + 95 - n["l"] / 2, cy * 150 + 60 - n["h"] / 2
        while any(_touche(n, m) for m in N[:k]): n["x"] += 40 if cx >= 2 else -40
        dx, dy = 2 * 230 + 95 - n["x"] - n["l"] / 2, 2 * 150 + 60 - n["y"] - n["h"] / 2
        if n["g"] in ("projecteur", "camera") and (dx or dy): n["r"] = round(math.degrees(math.atan2(dy, dx)) / 15) * 15 % 360
def ranger(N, F, groupes=None):
    """Avec des flèches : de gauche à droite, dans leur sens. Avec des groupes : une zone pour chacun. Sinon, une grille."""
    N = [n for n in N if n["g"] != "zone"] if groupes else list(N); zones = []
    if groupes:
        x = 0
        for nom, L in groupes:
            large = max(n["l"] for n in L); cols = -(-len(L) // 6); y = 64; X = 28; h = 0
            for k, n in enumerate(L):
                if k and k % 6 == 0: X += large + 30; y = 64
                n["x"], n["y"] = x + X + (large - n["l"]) / 2, y; y += n["h"] + 24; h = max(h, y)
            l = 56 + cols * large + (cols - 1) * 30; zones.append({"i": secrets.token_hex(3), "g": "zone", "x": x, "y": 0, "l": l, "h": h + 8, "t": nom, "c": "", "r": 0}); x += l + (190 if any(f["t"] for f in F) else 70)
        m = max(z["h"] for z in zones); [z.update(h=m) for z in zones]; reste = [n for n in N if not any(n in L for _g, L in groupes)]; X = 0
        for n in reste: n["x"], n["y"] = X, m + 60; X += n["l"] + 40
        return zones + N
    mobiles = [n for n in N if n["g"] != "zone"]; ids = {n["i"] for n in mobiles}; E = [(f["a"], f["b"]) for f in F if f["a"] in ids and f["b"] in ids]; lies = {i for e in E for i in e}; rang = {i: 0 for i in lies}
    for _ in range(len(lies) + 1):
        bouge = False
        for a, b in E:
            if rang[b] < rang[a] + 1: rang[b] = rang[a] + 1; bouge = True
        if not bouge: break
    else:                                                            # les flèches tournent en rond : on part du premier élément écrit, et on suit
        rang = {}
        for n in mobiles:
            if n["i"] not in lies or n["i"] in rang: continue
            rang[n["i"]] = 0; file = [n["i"]]
            while file:
                a = file.pop(0)
                for c, b in E:
                    if c == a and b not in rang: rang[b] = rang[a] + 1; file.append(b)
    C = {}; [C.setdefault(rang[n["i"]], []).append(n) for n in mobiles if n["i"] in lies]; x = 0; haut = max([sum(n["h"] + 34 for n in L) for L in C.values()] or [0]); place = {}
    for r in sorted(C):
        L = C[r]; venus = {n["i"]: [place[a] for a, b in E if b == n["i"] and a in place] for n in L}; L.sort(key=lambda n: sum(venus[n["i"]]) / max(1, len(venus[n["i"]])))          # en face de ce qui y mène : moins de flèches croisées
        large = max(n["l"] for n in L); y = (haut - sum(n["h"] + 34 for n in L) + 34) / 2
        for n in L: n["x"], n["y"] = x + (large - n["l"]) / 2, y; place[n["i"]] = y + n["h"] / 2; y += n["h"] + 34
        x += large + (210 if any(f["t"] for f in F) else 110)
    seuls = [n for n in mobiles if n["i"] not in lies]; cols = max(1, min(5, round(len(seuls) ** .5 + .49))) if not C else max(1, int(max(x, 660) // 220)); y = haut + 60 if C else 0
    for k in range(0, len(seuls), cols):
        X = 0
        for n in seuls[k:k + cols]: n["x"], n["y"] = X, y; X += max(n["l"], 190) + 30
        y += max(n["h"] for n in seuls[k:k + cols]) + 30
    return N
def en_texte(d):
    par = {n["i"]: n for n in d["N"]}; R = ["titre: " + d["titre"]]; Z = [n for n in d["N"] if n["g"] == "zone"]; dans = lambda n, z: z["x"] <= n["x"] + n["l"] / 2 <= z["x"] + z["l"] and z["y"] <= n["y"] + n["h"] / 2 <= z["y"] + z["h"]; faits = set()
    un = lambda n: "- %s: %s" % (n["g"], re.sub(r"\s+", " ", n["t"]) or "sans nom")
    for z in Z: R.append("# " + (z["t"] or "Zone")); L = [n for n in d["N"] if n["g"] != "zone" and n["i"] not in faits and dans(n, z)]; faits |= {n["i"] for n in L}; R += map(un, L)
    L = [n for n in d["N"] if n["g"] != "zone" and n["i"] not in faits]; R += (["# Le reste"] if Z and L else []) + list(map(un, L))
    return "\n".join(R + ["%s -> %s%s" % (par[f["a"]]["t"], par[f["b"]]["t"], " : " + f["t"] if f["t"] else "") for f in d["F"]])

# --- GUSTAVE le remplit
FORME = """Tu remplis un tableau blanc. Réponds seulement avec ce format, une chose par ligne :
titre: Interview à deux caméras
# Nom d'un groupe (facultatif)
- boite: une étape ou un élément
- note: une remarque courte
- projecteur: Key, softbox
- camera: Caméra A, plan large
- personne: Invité
Caméra A, plan large -> Invité : plan serré
Une flèche reprend exactement les noms écrits plus haut. Textes courts, douze mots au plus. Entre cinq et vingt éléments. Aucune phrase autour."""
LIEUX = "\nC'est un plan vu du dessus : ajoute à la fin de chaque élément sa place, avec « @ » puis gauche, centre ou droite, et fond, milieu ou devant. Exemple : « - projecteur: Key, softbox @ gauche devant »."
PLAN = re.compile(r"plan (?:de )?(?:feux?|lumiere|plateau|scene|implantation)|implantation|placement|disposition|eclairage")
def remplir(modele, demande, d=None):
    """(titre, N, F). modele(consigne, messages) → texte."""
    q = demande if not d or not d["N"] else "Voici le tableau :\n%s\n\nCe qu'il faut changer : %s\n\nRéécris le tableau entier avec ce changement. Garde à l'identique le texte de ce qui ne change pas." % (en_texte(d), demande)
    t, N, F = depuis_texte(modele(FORME + (LIEUX if PLAN.search(plat(demande + " " + (d or {}).get("titre", ""))) and not (d and d["N"]) else ""), [{"role": "user", "content": q}]), d if d and d["N"] else None)
    if len(N) < 2: raise ValueError("Je n'ai pas réussi à en faire un tableau. Dis-moi plus précisément ce qu'il doit montrer.")
    return t, N, F
def _seul(consigne, M):
    """Le modèle choisi, pour une demande faite depuis le tableau lui-même."""
    from . import cerveau as C, majordome as MJ
    class E:
        def __getattr__(self, n): return lambda *a, **k: None
    return MJ.Majordome(C.Dialogue(E())).modele(consigne, M, flux=False, temperature=.3, max_tokens=900)
def o_creer(titre, contenu, remplace=""):
    """contenu : le format de FORME."""
    try: d = lire(remplace) if remplace else None
    except ValueError as e: return "Erreur : %s" % e
    t, N, F = depuis_texte(contenu, d)
    if not N: return "Erreur : contenu illisible. Une chose par ligne, par exemple « - boite: Repérage » ou « Repérage -> Tournage »"
    d = garder(dict(d, titre=titre or d["titre"], N=N, F=F)) if d else neuf(titre or t, N, F); return "Tableau créé : %s [%s]" % (re.sub(r"[\[\]]", " ", d["titre"]), d["id"])
VOULU = re.compile(r"\b(?:tableau blanc|whiteboard|plan (?:de|des) feux|plan d'implantation)\b")
def voulu(p): return bool(VOULU.search(p)) and bool(re.search(r"\b(?:fais|fait|faire|cree\w*|dessine\w*|prepare\w*|mets|met|montre|remplis|genere\w*|je (?:veux|voudrais)|il me faut|organise\w*)\b", p)) and not re.search(r"\b(?:c'est quoi|qu'est-ce|comment|achete\w*|quel(?:le)? (?:marque|taille))\b", p)

def resume(): n = len(liste()); return "%d tableau%s." % (n, "x" * (n > 1)) if n else "Boîtes, flèches et plan de feux."
def panneau(): return {"L": liste()}
def ordonner(c):
    f, i = c.get("faire"), str(c.get("id") or "")
    if f == "neuf": return neuf(c.get("titre") or "")
    if f == "lire": return lire(i)
    if f == "garder": return garder(dict(lire(i), titre=c.get("titre"), N=c.get("N"), F=c.get("F")), c.get("rev"))
    if f == "ranger": d = lire(i); N, F = propre(c.get("N"), c.get("F")); return garder(dict(d, N=ranger(N, F, _groupes(N)), F=F))
    if f == "demander":
        d = lire(i); N, F = propre(c.get("N"), c.get("F")); d = dict(d, N=N, F=F); t, N, F = remplir(_seul, str(c.get("texte") or "")[:4000], d); return garder(dict(d, titre=t if not d["N"] and t else d["titre"], N=N, F=F))
    if f == "effacer":
        try: os.remove(_f(i))
        except FileNotFoundError: pass
        return panneau()
    raise ValueError("Demande inconnue")
def _groupes(N):
    """Les zones dessinées à la main restent des groupes quand on range."""
    Z = [n for n in N if n["g"] == "zone"]; pris = set(); R = []
    for z in Z:
        L = [n for n in N if n["g"] != "zone" and n["i"] not in pris and z["x"] <= n["x"] + n["l"] / 2 <= z["x"] + z["l"] and z["y"] <= n["y"] + n["h"] / 2 <= z["y"] + z["h"]]; pris |= {n["i"] for n in L}
        if L: R.append((z["t"], L))
    return R or None
