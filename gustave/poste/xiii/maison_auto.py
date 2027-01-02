# OS XIII — les automatisations de la maison (PT2), dites en une phrase et posées dans Home Assistant. « Quand je pars, éteins tout sauf le NAS. »
#   comprendre(texte, E)    {nom, quand, fait, garde, regle} à partir des appareils de la maison, sans modèle. ValueError : ce qui manque. None : ce n'est pas une automatisation
#   repondre(d, texte)      montre ce qui se passera, appareil par appareil, et ne crée rien sans un oui
# Home Assistant les exécute ensuite seul : elles marchent PC éteint. Jamais une serrure ni une alarme. « Tout » n'éteint pas un congélateur, une box ou un serveur : ils sont laissés allumés, et la carte le dit.
# Application développée par Matthieu Lamotte.
import re, time
from . import connexions as X
from .francais import plat

COUPE = ("light", "switch", "media_player", "fan"); AGIT = COUPE + ("cover", "climate", "scene", "script", "vacuum")
VITAL = re.compile(r"frigo|refriger|congel|\bbox\b|routeur|router|modem|wi-?fi|\bnas\b|serveur|server|onduleur|pompe|chaudiere|ballon|cumulus|alarme|aquarium|home assistant|raspberry|switch reseau|respirat|medical")
VERBE = r"(?:allume[rsz]?|eteins|eteindre|eteignez|coupe[rz]?|ouvre[sz]?|ouvrir|ferme[rsz]?|baisse[rz]?|monte[rz]?|mets|mettre|regle[rz]?|lance[rz]?|active[rz]?|demarre[rz]?)"
JOURS = {"lundi": "mon", "mardi": "tue", "mercredi": "wed", "jeudi": "thu", "vendredi": "fri", "samedi": "sat", "dimanche": "sun"}; SEM = ["mon", "tue", "wed", "thu", "fri"]
QUAND = re.compile(r"^(?:(?:gustave|stp|s'il te plait)[ ,]+)*(?:fais en sorte que,? ?)?((?:quand|lorsque|lorsqu'|des que|si|au (?:coucher|lever) du soleil|a la tombee de la nuit|(?:tous les|toutes les|chaque) \w+|le (?:matin|soir|week-?end|%s)s?|en semaine|a \d{1,2} ?h)\b.*?)[,:]? *(?:\balors\b|\bje veux que tu\b|\btu\b)? *(?<!')(?<!se )(?<!je )\b(%s\b.+)$" % ("|".join(JOURS), VERBE))
ENVERS = re.compile(r"^(?:(?:gustave|stp|s'il te plait)[ ,]+)*(%s\b.+?),? ((?:quand|lorsque|des que|au (?:coucher|lever) du soleil|a la tombee de la nuit|(?:tous les|toutes les|chaque) \w+|(?:en semaine|le week-?end) )\b.*)$" % VERBE)
CREUX = {"le", "la", "les", "l", "un", "une", "des", "du", "de", "d", "dans", "sur", "tous", "toutes", "tout", "toute", "moi", "aussi", "en", "a", "au", "aux", "mes", "mon", "ma", "et", "est", "il", "elle", "qui", "se", "s", "y", "chez"}
GENRE = {"light": r"lumieres?|lampes?|eclairages?", "cover": r"volets?|stores?|rideaux?", "media_player": r"teles?|televisions?|enceintes?|musique", "switch": r"prises?", "climate": r"chauffages?|radiateurs?|clim\w*", "fan": r"ventilateurs?"}

def entites(): return [{"id": e["entity_id"], "g": e["entity_id"].split(".")[0], "nom": str((e.get("attributes") or {}).get("friendly_name") or e["entity_id"])[:60], "a": e.get("attributes") or {}, "etat": str(e.get("state"))} for e in X._maison("states") or [] if "." in str(e.get("entity_id", ""))]
def _mots(t): return [w.rstrip("s") for w in re.findall(r"[a-z0-9]+", t) if w not in CREUX]
def _dans(M, e): t = plat(e["nom"] + " " + X.GENRES.get(e["g"], "") + " " + e["id"]); return all(w in t for w in M)
def trouver(reste, E, genres=AGIT):
    """Les appareils que nomme ce bout de phrase. « les lumières du salon », « le salon et la cuisine », « tout sauf le NAS »."""
    r = plat(reste).strip(" .,!?"); m = re.match(r"tout(?:e la maison| le reste)?\b(?: (?:sauf|a part|excepte|hormis|mais pas) (.+))?$", r)
    if m:
        sauf = [e["id"] for b in re.split(r",| et | ni ", m.group(1) or "") if b.strip() for e in _un(b, E, COUPE)]; T = [e for e in E if e["g"] in COUPE and e["etat"] != "unavailable"]; g = [e for e in T if e["id"] in sauf or VITAL.search(plat(e["nom"] + " " + e["id"]))]
        for b in re.split(r",| et | ni ", m.group(1) or ""):
            if b.strip() and not _un(b, E, COUPE + ("sensor", "binary_sensor", "device_tracker", "update")) and not VITAL.search(plat(b)): raise ValueError("Je ne trouve pas « %s » dans Home Assistant." % b.strip())
        return [e for e in T if e not in g], g
    R = []
    for b in re.split(r",| et (?:aussi )?| puis ", r):
        if not b.strip(): continue
        T = _un(b, E, genres)
        if not T: raise ValueError("Je ne trouve pas « %s » dans Home Assistant." % b.strip())
        R += [e for e in T if e not in R]
    return R, []
def _un(b, E, genres):
    b = plat(b); g = next((k for k, r in GENRE.items() if re.search(r"\b(?:%s)\b" % r, b)), ""); M = _mots(re.sub(r"\b(?:%s)\b" % GENRE[g], " ", b)) if g else _mots(b); plusieurs = bool(g and re.search(r"\b(?:tous|toutes|les|des|mes)\b", b))
    if not M: return [e for e in E if e["g"] == g] if g else []
    T = [e for e in E if e["g"] in ((g,) if g and g in genres else genres) and _dans(M, e)] or [e for e in E if e["g"] in genres and _dans(_mots(b), e)]; exact = [e for e in T if plat(e["nom"]) == " ".join(re.findall(r"[a-z0-9]+", re.sub(r"^(?:la|le|les|l'|mon|ma) ?", "", b)))]
    if exact and not plusieurs: return exact
    if g or len(T) < 2: return T
    S = [e for e in T if e["g"] == "light"]; return S or T                 # « allume le salon » : ses lumières

def _heure(h, m=""): return "%02d:%02d:00" % (int(h) % 24, int(m or 0))
def quand(p, E, qui=None):
    """(déclencheurs, conditions, phrase). qui(noms) choisit la personne quand Home Assistant en connaît plusieurs."""
    p = re.sub(r"^(?:quand|lorsque|lorsqu'|des que|si) ?", "", p.strip(" ,")); C = []
    h = re.search(r"\ba (\d{1,2}) ?(?:h|heures?|:) ?(\d{2})?", p) or re.search(r"\b(?:il est|sont) (\d{1,2}) ?h ?(\d{2})?", p); midi = re.search(r"\ba (midi|minuit)\b", p)
    J = [JOURS[j] for j in JOURS if re.search(r"\b%ss?\b" % j, p)] or (SEM if re.search(r"en semaine|jours? de semaine", p) else ["sat", "sun"] if re.search(r"week-?ends?", p) else [])
    if J: C.append({"condition": "time", "weekday": J})
    dj = (" le " + ", ".join(k for k in JOURS if JOURS[k] in J) if J and J not in (SEM, ["sat", "sun"]) else " en semaine" if J == SEM else " le week-end" if J else "")
    n = re.search(r"(?:seulement |uniquement |et que |et )?(?:s'il fait nuit|la nuit|quand il fait nuit|qu'il fait nuit|il fait nuit)", p)
    if re.search(r"(?:coucher du soleil|tombee de la nuit|soleil se couche)", p) or n and not re.sub(n.re, "", p).strip(" ,"): return [{"platform": "sun", "event": "sunset"}], C, "Au coucher du soleil" + dj
    if re.search(r"lever du soleil|soleil se leve|il fait jour", p): return [{"platform": "sun", "event": "sunrise"}], C, "Au lever du soleil" + dj
    nuit = bool(n)
    if nuit: C.append({"condition": "state", "entity_id": "sun.sun", "state": "below_horizon"}); p = re.sub(n.re, "", p).strip(" ,")
    fin = dj + (", s'il fait nuit" if nuit else "")
    if (h or midi) and not re.search(r"je (?:pars|rentre|suis)", p): t = _heure(h.group(1), h.group(2)) if h else "12:00:00" if midi.group(1) == "midi" else "00:00:00"; return [{"platform": "time", "at": t}], C, ("Tous les jours" if not J else dj.strip().capitalize()) + " à " + t[:5].replace(":", " h ").replace(" h 00", " h") + (", s'il fait nuit" if nuit else "")
    if re.search(r"(?:plus personne|tout le monde (?:est parti|part|sort|s'en va)|il n'y a personne|(?:on|nous) (?:part|sort|partons|s'en va|quitt\w+)|maison (?:est )?vide)", p): return [{"platform": "numeric_state", "entity_id": "zone.home", "below": 1}], C, "Quand il n'y a plus personne" + fin
    a = re.search(r"\b(?:je|j')\s?(?:pars|sors|m'en vais|quitte|suis parti\w*)", p); b = re.search(r"\b(?:je|j')\s?(?:rentre|arrive|reviens|suis (?:la|rentre\w*|a la maison))", p); P = [e for e in E if e["g"] == "person"]
    if not (a or b):
        for e in P:
            if (m := re.search(r"\b%s (pars?t?|sort|s'en va|quitte|est partie?|rentre|arrive|revient)" % re.escape(plat(e["nom"])), p)): P = [e]; a = re.match(r"par|sor|s'en|qui|est p", m.group(1)); b = not a; break
    if a or b:
        if not P: raise ValueError("Home Assistant ne sait pas qui est à la maison. Installe son application sur ton téléphone, puis accepte la localisation : c'est elle qui prévient quand tu pars.")
        e = P[0] if len(P) == 1 else next((e for e in P if qui and e["nom"] == qui([y["nom"] for y in P])), None)
        if not e: raise ValueError("De qui s'agit-il ? Redis-le avec le prénom : « quand %s part… »" % P[0]["nom"])
        return [dict({"platform": "state", "entity_id": e["id"]}, **({"from": "home"} if a else {"to": "home"}))], C, "Quand %s %s" % (e["nom"], "quitte la maison" if a else "rentre") + fin
    m = re.search(r"(?:il fait|la temperature|le thermometre|l'humidite|la consommation|le co2)?(.*?)\b(moins de|en dessous de|sous|descend sous|plus de|au-dessus de|depasse|au dela de|passe au-dessus de)\s*(\d+(?:[.,]\d+)?)\s*(degres?|°|%|watts?|w|ppm)?(.*)$", p)
    if m:
        sous = m.group(2) in ("moins de", "en dessous de", "sous", "descend sous"); v = float(m.group(3).replace(",", ".")); u = m.group(4) or ""; cl = "humidity" if "humidite" in p else "power" if "consommation" in p or u.startswith("w") else "carbon_dioxide" if "co2" in p or u == "ppm" else "temperature"; M = _mots(re.sub(r"temperature|humidite|consommation|thermometre|il fait|co2|descend|passe", " ", m.group(1) + " " + m.group(5)))
        T = [e for e in E if e["g"] == "sensor" and (e["a"].get("device_class") == cl or cl == "temperature" and "°" in str(e["a"].get("unit_of_measurement"))) and _dans(M, e)]
        if len(T) != 1: raise ValueError("Je ne trouve pas ce capteur dans Home Assistant." if not T else "Plusieurs capteurs vont : %s. Redis-le avec le nom de la pièce." % ", ".join(e["nom"] for e in T[:5]))
        return [{"platform": "numeric_state", "entity_id": T[0]["id"], "below" if sous else "above": v}], C, "Quand %s passe %s %s %s" % (T[0]["nom"], "sous" if sous else "au-dessus de", ("%g" % v).replace(".", ","), T[0]["a"].get("unit_of_measurement") or "") + fin
    m = re.search(r"(?:il y a du|un|du|on detecte un)? ?mouvement(.*)", p); o = re.search(r"(.+?) (s'ouvre|est ouverte?|se ferme|est fermee?|s'allume|est allumee?|s'eteint|est eteinte?)\b", p); j = re.search(r"^j'(allume|eteins|ouvre|ferme) (.+)", re.sub(r"^je ferme", "j'ferme", p))
    if m or o or j:
        M = _mots(m.group(1) if m else o.group(1) if o else j.group(2)); v = "mouvement" if m else o.group(2) if o else j.group(1); on = not re.search(r"ferm|etei", v)
        if re.search(r"allum|etei", v): T = [e for e in E if e["g"] in COUPE and _dans(M, e)]; vers = {"media_player": ("on", "off")}
        else: T = [e for e in E if e["g"] == "binary_sensor" and _dans(M, e) and (not m or e["a"].get("device_class") in ("motion", "occupancy", "presence"))] or ([e for e in E if e["g"] == "cover" and _dans(M, e)] if not m else [])
        if len(T) != 1: raise ValueError("Je ne trouve pas ce détecteur dans Home Assistant." if not T else "Plusieurs vont : %s. Redis-le avec le nom exact." % ", ".join(e["nom"] for e in T[:5]))
        e = T[0]; etat = ({"cover": ("open", "closed")}.get(e["g"]) or ("on", "off"))[not on]; return [{"platform": "state", "entity_id": e["id"], "to": etat}], C, "Quand %s %s" % (e["nom"], "voit quelqu'un" if m else {"on": "s'ouvre" if e["g"] == "binary_sensor" else "s'allume", "off": "se ferme" if e["g"] == "binary_sensor" else "s'éteint", "open": "s'ouvre", "closed": "se ferme"}[etat]) + fin
    return None

def gestes(p, E):
    """(actions, phrases, laissés). Chaque action commence par un verbe ; « pendant dix minutes » remet comme avant."""
    A, D, G_ = [], [], []
    for b in re.split(r"(?:,|\bet\b|\bpuis\b|\bensuite\b)\s*(?=%s\b)" % VERBE, p):
        b = b.strip(" ,."); m = re.match(r"(%s)\b\s*(.*)$" % VERBE, b)
        if not m: continue
        v, r = m.groups(); dur = re.search(r"\bpendant (\d+) ?(minutes?|mn|min|h|heures?|secondes?|s)\b", r); r = r.replace(dur.group(0), "") if dur else r; n = re.search(r"\ba (\d{1,3}) ?(%|pour ?cent|degres?|°)?\s*$", r.strip()); r = r[:n.start()] if n else r
        geste = "regler" if n else "eteindre" if re.match(r"etei|coup", v) else "fermer" if v[0] in "fb" else "ouvrir" if re.match(r"ouv|mon", v) else "allumer"; T, g = trouver(r, E); G_ += g; S = {}
        if any(e["g"] in ("lock", "alarm_control_panel") for e in T) or re.search(r"\bserrure|\balarme|\bverrou", r): raise ValueError("Une serrure ou une alarme ne s'automatise pas par moi. Fais-le dans Home Assistant.")
        for e in T:
            d = e["g"]; x = {}
            if geste == "regler": k = int(n.group(1)); s, x = {"light": ("turn_on", {"brightness_pct": min(100, k)}), "climate": ("set_temperature", {"temperature": min(26, max(7, k))}), "media_player": ("volume_set", {"volume_level": min(100, k) / 100}), "cover": ("set_cover_position", {"position": min(100, k)})}.get(d, ("", {}))
            elif d == "cover": s = "close_cover" if geste in ("fermer", "eteindre") else "open_cover"
            elif d in ("scene", "script"): s = "turn_on"
            elif d == "vacuum": s = "return_to_base" if geste in ("eteindre", "fermer") else "start"
            else: s = {"eteindre": "turn_off", "fermer": "turn_off" if d != "cover" else ""}.get(geste, "turn_on")
            if not s: raise ValueError("%s ne se règle pas." % e["nom"])
            S.setdefault((d + "." + s, tuple(x.items())), []).append(e)
        for (s, x), L in S.items(): A.append(dict({"service": s, "target": {"entity_id": [e["id"] for e in L]}}, **({"data": dict(x)} if x else {})))
        D.append({"eteindre": "Éteint", "allumer": "Allume", "ouvrir": "Ouvre", "fermer": "Ferme", "regler": "Règle à %s%s" % (n.group(1) if n else "", "" if not n else " °C" if "deg" in (n.group(2) or "") or "°" in (n.group(2) or "") else " %")}[geste] + " : " + ", ".join(e["nom"] for e in T))
        if dur:
            q = int(dur.group(1)) * (3600 if dur.group(2)[0] == "h" else 1 if dur.group(2)[0] == "s" else 60); I = [e["id"] for e in T if e["g"] in COUPE]
            if geste != "allumer" or not I: raise ValueError("« pendant » ne sert qu'à allumer quelque chose pour un moment.")
            A += [{"delay": {"seconds": q}}, {"service": "homeassistant.turn_off", "target": {"entity_id": I}}]; D[-1] += ", puis éteint au bout de %s %s" % (dur.group(1), dur.group(2))
    return A, D, G_

def coupee(texte):
    p = plat(texte).strip(" .!?"); m = QUAND.match(p)
    if m: return m.group(1), m.group(2)
    m = ENVERS.match(p); return (m.group(2), m.group(1)) if m else None
DEHORS = re.compile(r"\bje (?:pars|sors|rentre|m'en vais|quitte)|on part|plus personne|tout le monde|soleil|tombee de la nuit|il fait nuit|mouvement|s'ouvre|se ferme|degres")
MAISON = re.compile(r"lumiere|lampe|volet|store|chauffage|radiateur|\btele\b|prise|\btout\b")
def comprendre(texte, E, qui=None):
    c = coupee(texte)
    if not c: return None
    q = quand(c[0], E, qui)
    if not q: return None
    A, D, g = gestes(c[1], E)
    if not A: return None
    nom = re.sub(r"\s+", " ", str(texte)).strip(" .!?")[:110]; return {"nom": nom[:1].upper() + nom[1:], "quand": q[2], "fait": D, "garde": [e["nom"] for e in g], "regle": {"alias": nom[:1].upper() + nom[1:], "description": "Créée par GUSTAVE : « %s »" % str(texte).strip()[:200], "mode": "restart", "trigger": q[0], "condition": q[1], "action": A}}
def dite(x): return "%s :\n%s%s" % (x["quand"], "\n".join("- " + y for y in x["fait"]), "\nReste allumé : %s." % ", ".join(x["garde"]) if x["garde"] else "")

def creer(x):
    i = "gustave_%d" % (time.time() * 1000)
    try: X._maison("config/automation/config/" + i, x["regle"])
    except ValueError as e: raise ValueError("Ce jeton ne permet pas de créer une automatisation : il doit venir d'un compte administrateur de Home Assistant." if "jeton" in str(e) else "Ta configuration de Home Assistant n'accepte pas les automatisations créées par une application (il manque « automation: !include automations.yaml »)." if "404" in str(e) else str(e)) from e
    return i
def liste():
    R = []
    for e in entites():
        if e["g"] == "automation" and str(e["a"].get("id", "")).startswith("gustave_"): R.append({"id": e["a"]["id"], "e": e["id"], "nom": e["nom"], "on": e["etat"] == "on", "vu": str(e["a"].get("last_triggered") or "")[:16]})
    return sorted(R, key=lambda x: x["id"])
def repondre(d, texte):
    c = coupee(texte) if len(texte) <= 260 and "?" not in texte else None
    if not c: return None
    if not X._ha():
        return "Je peux le faire, mais il me faut Home Assistant : c'est lui qui commande tes appareils et qui sait quand tu pars. Relie-le dans Réglages, Connexions extérieures, Maison." if DEHORS.search(c[0]) and MAISON.search(c[1]) else None
    try: E = entites(); x = comprendre(texte, E, (lambda L: d.ecran.choisir("Qui est-ce ?", L[:6])) if hasattr(d.ecran, "choisir") else None)
    except ValueError as e: return str(e) if MAISON.search(c[1]) or DEHORS.search(c[0]) and re.match(r"allum|etei|coup|ouvr|ferm|baiss", c[1]) else None
    if not x: return None
    if not d.ecran.autoriser("Créer cette automatisation dans Home Assistant ?\n" + dite(x)): return "D'accord, je ne crée rien."
    try: creer(x)
    except ValueError as e: return str(e)
    from . import registre as J
    J.executer(("maison_auto", "Crée une automatisation de la maison.", {"properties": {}, "required": []}, False, lambda **_a: "créée"), {"nom": x["nom"]}, "Automatisation de la maison : " + x["nom"], None, lambda _t: None, d.lot)
    return "C'est en place. " + dite(x) + "\n\nHome Assistant s'en occupe, même si ce PC est éteint. Pour l'essayer, la couper ou l'effacer : Réglages, Connexions extérieures, Maison."
def ordonner(c):
    f = c.get("faire"); L = liste() if f in ("lancer", "pause", "effacer") else []; x = next((y for y in L if y["id"] == c.get("id")), None)
    if f in ("voir", "creer"):
        try: r = comprendre(str(c.get("texte") or "")[:260], entites())
        except ValueError as e: return {"refus": str(e)}
        if not r: return {"refus": "Je n'ai pas compris. Essaie « Quand je pars, éteins tout sauf le NAS » ou « Tous les soirs à 22 h, ferme les volets »."}
        if f == "voir": return {"dit": dite(r)}
        creer(r)
    elif x and f == "lancer": X._maison("services/automation/trigger", {"entity_id": x["e"], "skip_condition": True})
    elif x and f == "pause": X._maison("services/automation/" + ("turn_off" if x["on"] else "turn_on"), {"entity_id": x["e"]})
    elif x and f == "effacer": X._maison("config/automation/config/" + x["id"], methode="DELETE")
    elif f: raise ValueError("Cette automatisation n'existe plus")
    return panneau()
def panneau(): return {"L": liste() if X._ha() else []}
