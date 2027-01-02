# OS XIII — courses et repas : une liste rangée par rayon, la même sur le PC et le téléphone, et des menus pour la semaine dont les ingrédients s'y ajoutent.
#   comprendre(texte)            « 2 kg de pommes de terre, du lait et 6 œufs » → [(nom, quantité)]
#   ajouter(L) · cocher(id) · retirer(id)
#   Les dîners viennent d'abord de recettes.py, écrites à la main. menus(modele, …) n'invente que pour une envie qui n'y est pas, avec un modèle assez fort
#   repondre(self, texte)        dans la conversation. None si la phrase parle d'autre chose
# Un menu est une idée de repas, pas un conseil de santé. Fichier : ~/.local/share/xiii/gustave/courses.json. Application développée par Matthieu Lamotte.
import json, os, re, secrets, threading, time
from . import config, gustave as G
from .francais import liste as enumerer, plat

_v = threading.RLock(); _e = {"etat": "", "dit": "", "erreur": ""}
RAYONS = [("Fruits et légumes", r"pommes?\b(?! de terre surg)|poires?|bananes?|oranges?|citrons?|clementines?|raisins?|fraises?|framboises?|kiwis?|avocats?|tomates?|salades?|laitues?|carottes?|courgettes?|aubergines?|poivrons?|oignons?|echalotes?|ail\b|poireaux?|navets?|epinards?|brocolis?|choux?\b|chou-fleurs?|champignons?|concombres?|radis|betteraves?|patates?|pommes de terre|potirons?|courges?|potimarrons?|haricots verts|fenouils?|celeri|persil|basilic|coriandre|menthe|ciboulette|thym|gingembre|endives?|legumes?|fruits?|mangues?|ananas|melons?|pasteques?|peches?|abricots?|prunes?"),
          ("Viande et poisson", r"poulets?|dindes?|boeuf|steaks?|veau|porc|agneau|jambons?|lardons?|saucisses?|merguez|viande|escalopes?|cotes? |roti|canard|poissons?|saumon|cabillaud|thon frais|crevettes?|moules|truites?|colin|chorizo|saucisson"),
          ("Frais", r"lait\b(?! de coco)|oeufs?|beurre|creme\b|yaourts?|fromages?|mozzarella|parmesan|emmental|gruyere|chevre|feta|ricotta|comte|camembert|mascarpone|tofu|pate (?:brisee|feuilletee|a pizza|sablee)|raviolis? frais|gnocchis?"),
          ("Boulangerie", r"pains?\b|baguettes?|brioches?|croissants?|pain de mie|tortillas?|galettes?|wraps?|buns?"), ("Surgelés", r"surgele\w*|glaces?\b|frites|petits pois surg"),
          ("Boissons", r"eau\b|eaux\b|jus\b|bieres?|vins?\b|sodas?|coca|cafe|thes?\b|tisanes?|sirops?|limonade"),
          ("Hygiène et maison", r"papier (?:toilette|absorbant|cuisson|alu\w*)|essuie-tout|savons?|shampo\w*|gel douche|dentifrice|brosses?|lessive|liquide vaisselle|eponges?|sacs? poubelle|javel|nettoyant|mouchoirs?|couches?|coton|rasoirs?|piles?|ampoules?|croquettes|litiere"),
          ("Épicerie", r"pates?\b|spaghettis?|riz|semoule|quinoa|boulgour|lentilles?|pois chiches?|haricots|farine|sucre|sel\b|poivre|huile|vinaigre|moutarde|mayonnaise|ketchup|sauce|concentre|conserves?|thon|sardines?|mais\b|olives?|epices?|curry|cumin|paprika|cereales|biscuits?|chocolat|confiture|miel|levure|bouillons?|lait de coco|noix|amandes?|chips|compote|capres|petits pois|nouilles?|tagliatelles?|vermicelles?|miso|chapelure|tomates concassees|laurier|maizena|vanille|cacao")]
_R = [(n, re.compile(r"\b(?:%s)" % m)) for n, m in RAYONS]; ORDRE = [n for n, _m in RAYONS[:4]] + ["Épicerie", "Surgelés", "Boissons", "Hygiène et maison", "Autre"]
def rayon(nom):
    p = plat(nom).replace("œ", "oe"); V = [(m.end() - m.start(), n) for n, r in _R for m in [r.search(p)] if m]
    return "Surgelés" if "surgel" in p else max(V)[1] if V else "Autre"          # le mot le plus long : « lait de coco » avant « lait »

def _f(): return os.path.join(G.DOSSIER, "courses.json")
def lire():
    try: d = json.load(open(_f(), encoding="utf-8")); assert isinstance(d, dict)
    except (OSError, ValueError, AssertionError): d = {}
    return {"L": d.get("L") or [], "M": d.get("M") or [], "regl": {"pers": 2, "sans": "", "envie": "", "minutes": 40, **(d.get("regl") or {})}}
def _garder(d): os.makedirs(G.DOSSIER, exist_ok=True); config.ecrire_json(_f(), d, 0o600, ensure_ascii=False); return d

UNITE = r"kg|kilos?|g|grammes?|l|litres?|cl|ml|paquets?|boites?|bouteilles?|sachets?|briques?|pots?|tranches?|gousses?|bottes?|bouquets?|barquettes?|tablettes?|rouleaux?|packs?|douzaines?|demi-douzaines?|cuilleres? a (?:soupe|cafe)|c\. ?a ?(?:soupe|cafe|s\b|c\b)\.?|branches?|feuilles?|filets?|c\. a s\.|c\. a c\.|pincees?|verres?"
NOMBRES = {"un": "1", "une": "1", "deux": "2", "trois": "3", "quatre": "4", "cinq": "5", "six": "6", "sept": "7", "huit": "8", "neuf": "9", "dix": "10", "douze": "12"}
def un(t):
    """(nom, quantité) d'un article dit ou écrit."""
    t = re.sub(r"\s+", " ", re.sub(r"^[-*•\s]+", "", t)).strip(" .,;!"); p = plat(t)
    m = re.match(r"(?:(\d+(?:[.,/]\d+)?|(?:%s)\b) ?)?(?:(%s)\b ?(?:de |d'|d’)?)?" % ("|".join(NOMBRES), UNITE), p); q = ""
    if m and m[0].strip() and (m[2] or m[1]) and len(p) > m.end() and not (not m[2] and m[1] in ("un", "une")):
        q = (NOMBRES.get(m[1], m[1] or "") + " " + (t[m.start(2):m.end(2)] if m[2] else "")).strip(); t = t[m.end():] if len(p) == len(t) else t
    n = re.sub(r"(?i)^(?:(?:de l|d|l)['’]\s*|(?:un peu de|de la|du|des|de|une|un|les|le|la|quelques)\s+)(?=\S{2})", "", t).strip(); return (n[:1].upper() + n[1:])[:60], q[:24]
def comprendre(t):
    t = re.sub(r"(?i)\s+(?:et|puis|ainsi que|plus)\s+(?=(?:du|de la|de l|des|d['’]|un |une |le |la |les |l['’]|\d|quelques|%s)|\w+$)" % "|".join(NOMBRES), ", ", t); R = []
    for x in re.split(r"[,;\n]+", t):
        n, q = un(x)
        if len(n) > 1 and re.search(r"[a-zA-ZÀ-ÿ]", n): R.append((n, q))
    return R[:60]
def _cle(n): return re.sub(r"(?<=\w{3})[sx]\b", "", plat(n))
def ajouter(L):
    """Rend les noms ajoutés. Déjà sur la liste : la quantité change, il n'y a pas de doublon."""
    with _v:
        d = lire(); R = []
        for n, q in L:
            a = next((x for x in d["L"] if _cle(x["n"]) == _cle(n)), None)
            if a: a.update(ok=False, q=a["q"] + " + " + q if q and a["q"] and q != a["q"] and not a["ok"] else q or a["q"])
            else: d["L"].append({"id": secrets.token_hex(3), "n": n, "q": q, "r": rayon(n), "ok": False})
            R.append(n)
        d["L"] = d["L"][-300:]; _garder(d); return R
def retirer(noms):
    with _v: d = lire(); C = {_cle(n) for n in noms}; R = [x["n"] for x in d["L"] if _cle(x["n"]) in C or x["id"] in noms]; d["L"] = [x for x in d["L"] if x["n"] not in R]; _garder(d); return R
def triee(d=None): d = d or lire(); return sorted(d["L"], key=lambda x: (x["ok"], ORDRE.index(x["r"]) if x["r"] in ORDRE else 9, plat(x["n"])))
def en_texte():
    L = [x for x in triee() if not x["ok"]]; R = []
    for r in ORDRE:
        X = [x for x in L if x["r"] == r]
        if X: R.append("**%s**\n%s" % (r, "\n".join("- %s%s" % (x["n"], ", " + x["q"] if x["q"] else "") for x in X)))
    return "\n\n".join(R)

# ---------------------------------------------------------------- les menus
_T = {"type": "string"}; PLATS = {"type": "object", "properties": {"plats": {"type": "array", "maxItems": 9, "items": _T}}, "required": ["plats"]}
FORME = {"type": "object", "properties": {"minutes": {"type": "integer"}, "ingredients": {"type": "array", "maxItems": 10, "items": _T}, "etapes": {"type": "array", "maxItems": 5, "items": _T}}, "required": ["minutes", "ingredients", "etapes"]}
LISTER = """Tu proposes des dîners simples et variés, avec des produits qu'on trouve partout en France. Réponds en JSON : plats, la liste de leurs noms, en clair, par exemple « Gratin de courgettes au riz ». Alterne viande, poisson, œufs et plats sans viande. Jamais un plat qui contient ce que les personnes ne mangent pas."""
RECETTE = """Tu écris une recette de tous les jours, en français. Réponds en JSON : minutes (préparation et cuisson), ingredients (pour le nombre de personnes demandé, chacun avec sa quantité, par exemple « 300 g de riz » ; sans le sel, le poivre ni l'huile), etapes (trois à cinq phrases courtes). Jamais un ingrédient que les personnes ne mangent pas."""
def menus(modele, n, r, eviter=(), dire=lambda t: None, garder=lambda R: None):
    """modele(consigne, texte, forme, max) → texte JSON. Les noms d'abord, puis une recette à la fois : un petit modèle tient mieux, et chaque repas s'affiche dès qu'il est prêt."""
    from . import alpha
    sans = [x.strip() for x in re.split(r"[,;]| et ", r["sans"]) if x.strip()]; qui = "%d personne%s, %d minutes au plus." % (r["pers"], "s" * (r["pers"] > 1), r["minutes"]) + (" On ne mange pas : %s." % ", ".join(sans) if sans else "")
    from . import recettes as RC
    ecarte = RC.interdit(r["sans"]); non = lambda t: ecarte(set(), t)
    R = []; vus = [_cle(x) for x in eviter]
    for _ in range(3):
        if len(R) >= n: break
        dire("Je choisis les plats"); j = alpha._lire_json(modele(LISTER, "%d dîners pour %s%s%s" % (n - len(R) + 2, qui, " Envie : %s." % r["envie"] if r["envie"] else "", " Autre chose que : %s." % ", ".join([x["nom"] for x in R] + list(eviter)) if R or eviter else ""), PLATS, 260)) or {}
        for nom in j.get("plats") or []:
            nom = re.sub(r"\s+", " ", str(nom)).strip(" .")[:90]
            if len(R) >= n: break
            if len(nom) < 4 or _cle(nom) in vus or non(nom): continue          # il a mis ce qu'on ne mange pas : ce plat est écarté
            vus.append(_cle(nom)); dire("J'écris le repas %d sur %d" % (len(R) + 1, n) if n > 1 else "J'écris la recette"); x = alpha._lire_json(modele(RECETTE, "%s, pour %s" % (nom, qui), FORME, 700)) or {}; I = [str(i).strip()[:80] for i in x.get("ingredients") or [] if str(i).strip()][:12]
            if len(I) < 2 or non(" ".join(I)): continue
            try: m = int(x.get("minutes") or r["minutes"])
            except (TypeError, ValueError): m = r["minutes"]
            R.append({"id": secrets.token_hex(3), "nom": nom[:1].upper() + nom[1:], "minutes": max(5, min(240, m)), "ingredients": I, "etapes": [re.sub(r"^\d+[.)] *", "", str(e))[:300] for e in x.get("etapes") or []][:6]}); garder(list(R))
    if not R: raise ValueError("Je n'ai pas trouvé de repas qui convienne. Réessaie, ou allège ce que tu ne manges pas.")
    return R
def _modele():
    from . import alpha, passage
    d = passage._dialogue(None); o = alpha.chef(d); o = o if o and o["par"] in ("ici", "moteur") else None
    return lambda c, t, forme, n: alpha.dire(d, o, c, t, schema=forme, maxi=n, temperature=.7)
def _fort():
    """Un modèle d'au moins 4 milliards, ou un compte : en dessous, il invente des recettes qui ne tiennent pas (« figues pourries », mesuré le 2 janvier 2027)."""
    from . import alpha
    try: return alpha.force(alpha._base()[0]) >= alpha.force("leger")
    except Exception: return False
def _proposer(n, id_=""):
    with _v:
        if _e["etat"] == "encours": raise ValueError("Je cherche déjà.")
        _e.update(etat="encours", dit="Je cherche un autre plat" if id_ else "Je compose tes menus", erreur="")
    def f():
        try:
            d = lire()
            def garder(R):
                with _v: d = lire(); d["M"] = [R[0] if x["id"] == id_ else x for x in d["M"]] if id_ else R; _garder(d)
            from . import recettes as RC
            E = [x["nom"] for x in d["M"]]; r = d["regl"]; connue = not r["envie"] or any(re.search(r"\b(?:%s)" % m, RC._p(r["envie"])) for m in RC.ENVIE.values()); R = RC.choisir(n, r, E) if connue or not _fort() else []
            if len(R) < n and not _fort() and not R: raise ValueError("Mes recettes ne suffisent pas avec ces réglages. Laisse plus de temps, ou allège ce que tu ne manges pas.")
            if R and (len(R) >= n or not _fort()): garder(R); _e.update(etat="", dit=""); return
            menus(_modele(), n, r, E, lambda t: _e.update(dit=t), garder)
            _e.update(etat="", dit="")
        except (ValueError, OSError, RuntimeError) as x: _e.update(etat="rate", dit="", erreur=str(x)[:200])
        except Exception as x: print("courses :", repr(x)); _e.update(etat="rate", dit="", erreur="Ça n'a pas marché. Réessaie.")
    threading.Thread(target=f, daemon=True).start()

# ---------------------------------------------------------------- dans la conversation
LISTE = r"(?:(?:ma|la|notre|sa) )?(?:liste (?:de |des )?courses|liste (?:du |de )?supermarche)"
def repondre(texte):
    t = texte.strip(" ?!."); p = plat(t)
    if len(p) != len(t) or "courses" not in p and "supermarche" not in p: return None
    m = re.match(r"(?:(?:gustave|stp|s'il te plait|peux[- ]tu|tu peux)[ ,]+)*(?:ajoute|ajouter|rajoute|rajouter|mets|mettre|met|note|noter|inscris|ecris)(?:[- ]moi)?\s+(.+?)\s+(?:a|sur|dans) %s$" % LISTE, p)
    if m:
        N = ajouter(comprendre(t[m.start(1):m.end(1)])); return "C'est sur ta liste : %s." % enumerer([n.lower() if n[1:2].islower() else n for n in N]) if N else None
    m = re.match(r"(?:raye|rayer|barre|enleve|enlever|retire|retirer|supprime|supprimer|efface)\s+(.+?)\s+(?:de|sur|a) %s$" % LISTE, p)
    if m: N = retirer([n for n, _q in comprendre(t[m.start(1):m.end(1)])]); return "Retiré de ta liste : %s." % enumerer([n.lower() for n in N]) if N else "Ce n'est pas sur ta liste."
    if re.match(r"(?:montre|affiche|ouvre|lis|donne|dis|c'est quoi|quelle est|qu'est-ce qu'il y a (?:sur|dans)|il (?:me |nous )?(?:manque|reste) quoi sur|j'ai quoi sur|y a quoi sur)(?:[- ]moi)? %s$" % LISTE, p) or re.fullmatch(LISTE, p):
        x = en_texte(); return x or "Ta liste de courses est vide. Dis par exemple « ajoute du lait et des œufs à ma liste de courses »."
    return None
def resume(): n = sum(not x["ok"] for x in lire()["L"]); return "%d article%s à acheter." % (n, "s" * (n > 1)) if n else "La liste, et des menus."
def panneau(): d = lire(); return {"L": triee(d), "M": d["M"], "regl": d["regl"], "rayons": ORDRE, "travail": dict(_e)}
def ordonner(c):
    f, i = c.get("faire"), str(c.get("id") or "")
    if f == "ajouter":
        if not ajouter(comprendre(str(c.get("texte") or "")[:3000])): raise ValueError("Écris ce qu'il faut acheter, par exemple : lait, 6 œufs, 1 kg de riz")
    elif f == "cocher":
        with _v: d = lire(); [x.update(ok=not x["ok"]) for x in d["L"] if x["id"] == i]; _garder(d)
    elif f == "oter": retirer([i])
    elif f == "finies":
        with _v: d = lire(); d["L"] = [x for x in d["L"] if not x["ok"]]; _garder(d)
    elif f == "regler":
        with _v:
            d = lire(); r = d["regl"]
            if "pers" in c: r["pers"] = max(1, min(12, int(c["pers"])))
            if "minutes" in c: r["minutes"] = max(10, min(180, int(c["minutes"])))
            for k in ("sans", "envie"):
                if k in c: r[k] = re.sub(r"\s+", " ", str(c[k])).strip()[:200]
            _garder(d)
    elif f == "menus": _proposer(max(1, min(7, int(c.get("n") or 5))))
    elif f == "autre": _proposer(1, i)
    elif f == "prendre":
        M = [x for x in lire()["M"] if not i or x["id"] == i]; L = []
        for x in M: L += [un(g) for g in x["ingredients"]]
        if not L: raise ValueError("Propose d'abord des repas")
        ajouter(L)
    elif f != "voir": raise ValueError("Demande inconnue")
    return panneau()
