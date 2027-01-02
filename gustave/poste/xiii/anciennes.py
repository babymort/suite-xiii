# OS XIII — retrouver dans GUSTAVE les conversations tenues chez Claude et ChatGPT (PT6), à partir de l'export officiel de chaque compte.
#   archives()     les exports posés dans Téléchargements : (fichier, IA, combien de conversations, de quand à quand)
#   reprendre(f)   chacune devient une conversation de GUSTAVE, à sa vraie date. Un export plus récent complète, sans doublon et sans écraser ce qui a continué ici
# Lire claude.ai à la place de la personne par un robot est interdit par ses conditions et peut coûter le compte : GUSTAVE ne le fait pas. L'export, lui, est prévu pour ça.
# Rien ne sort du PC. Ni les fichiers joints, ni la réflexion, ni les outils ne sont repris : le texte échangé seulement. Application développée par Matthieu Lamotte.
import datetime, glob, hashlib, json, os, re, zipfile
from . import config, francais as F

MAXI = 1 << 30; NOMS = {"claude": "Claude", "chatgpt": "ChatGPT"}
def dossier(): return next((d for d in (F.connu("Téléchargements") if hasattr(F, "connu") else "", os.path.expanduser("~/Téléchargements"), os.path.expanduser("~/Downloads")) if d and os.path.isdir(d)), os.path.expanduser("~"))
def _morceaux(f):
    """Les conversations brutes de ce fichier, liste par liste. L'archive n'est jamais dépliée sur le disque."""
    if f.lower().endswith(".zip"):
        with zipfile.ZipFile(f) as z:
            for i in z.infolist():
                if re.fullmatch(r"(?:[^/\\]+/)?conversations(?:-\d+)?\.json", i.filename) and i.file_size <= MAXI:
                    with z.open(i) as o: yield json.load(o)
    elif os.path.getsize(f) <= MAXI: yield json.load(open(f, encoding="utf-8"))
def _date(v):
    try: return float(v) if isinstance(v, (int, float)) else datetime.datetime.fromisoformat(str(v).replace("Z", "+00:00")).timestamp()
    except (TypeError, ValueError, OverflowError): return 0.0
def _claude(c):
    M = []
    for m in c.get("chat_messages") or []:
        t = str(m.get("text") or "").strip() or "\n\n".join(str(b.get("text")) for b in m.get("content") or [] if isinstance(b, dict) and b.get("type") == "text" and b.get("text")); J = [str(a.get("file_name")) for a in (m.get("attachments") or []) + (m.get("files") or []) if isinstance(a, dict) and a.get("file_name")]
        M.append(("user" if m.get("sender") == "human" else "assistant", t.strip() + ("\n\nFichier joint à l'époque : " + ", ".join(J) if J else "")))
    return c.get("uuid"), c.get("name"), _date(c.get("updated_at") or c.get("created_at")), M
def _chatgpt(c):
    """Son historique est un arbre : on garde la branche affichée, du dernier message en remontant."""
    A = c.get("mapping") or {}; n = A.get(c.get("current_node")); M = []; vus = set()
    while n and id(n) not in vus:
        vus.add(id(n)); m = n.get("message") or {}; r = (m.get("author") or {}).get("role"); k = m.get("content") or {}
        if r in ("user", "assistant") and k.get("content_type") in ("text", "multimodal_text") and not (m.get("metadata") or {}).get("is_visually_hidden_from_conversation") and m.get("recipient", "all") == "all":
            t = "\n".join(p for p in k.get("parts") or [] if isinstance(p, str)).strip(); M.append((r, t))
        n = A.get(n.get("parent"))
    return c.get("conversation_id") or c.get("id"), c.get("title"), _date(c.get("update_time") or c.get("create_time")), M[::-1]
def lire(f):
    """[(ia, id, titre, date, messages)]"""
    R = []
    try:
        for L in _morceaux(f):
            for c in L if isinstance(L, list) else []:
                if not isinstance(c, dict): continue
                k = "claude" if "chat_messages" in c else "chatgpt" if "mapping" in c else ""
                if not k: continue
                i, t, q, M = (_claude if k == "claude" else _chatgpt)(c); M = [m for m in M if m[1]]
                if i and M: R.append((k, str(i), re.sub(r"\s+", " ", str(t or "")).strip()[:80] or M[0][1][:60].split("\n")[0], q, M))
    except (OSError, ValueError, KeyError, AttributeError, zipfile.BadZipFile, RuntimeError) as e: raise ValueError("Ce fichier ne se lit pas : ce n'est pas un export complet de Claude ou de ChatGPT.") from e
    return R
_vu = {}
def archives():
    R = []
    for f in sorted(glob.glob(os.path.join(glob.escape(dossier()), "*.zip")) + glob.glob(os.path.join(glob.escape(dossier()), "conversations*.json")), key=os.path.getmtime, reverse=True)[:60]:
        k = (f, os.path.getmtime(f), os.path.getsize(f))
        if k not in _vu:
            try: C = lire(f)
            except ValueError: C = []
            D = [c[3] for c in C if c[3]]; _vu[k] = {"fichier": os.path.basename(f), "ia": NOMS[C[0][0]], "n": len(C), "de": min(D, default=0), "a": max(D, default=0)} if C else None
        if _vu[k]: R.append(_vu[k])
    return R
def reprendre(nom):
    from .cerveau import HISTO
    f = os.path.join(dossier(), os.path.basename(str(nom)))
    if not os.path.isfile(f): raise ValueError("Ce fichier n'est plus dans Téléchargements")
    os.makedirs(HISTO, exist_ok=True); neuves = suivies = gardees = 0
    for k, i, t, q, M in lire(f):
        p = os.path.join(HISTO, "%s-%s.json" % (k, hashlib.sha256(i.encode()).hexdigest()[:24])); n = len(M)
        if os.path.exists(p):
            try: d = json.load(open(p, encoding="utf-8")); avant = d.get("repris") or {}
            except (OSError, ValueError): d, avant = {}, {}
            if len(d.get("messages") or []) - 1 > avant.get("n", 0): gardees += 1; continue          # elle a continué ici : on n'y touche pas
            if avant.get("n") == n: continue
            suivies += 1
        else: neuves += 1
        config.ecrire_json(p, {"titre": t, "messages": [{"role": "system", "content": ""}] + [dict({"role": r, "content": x}, **({"renfort": k} if r == "assistant" else {})) for r, x in M], "repris": {"ia": k, "n": n}}, 0o600, ensure_ascii=False)
        if q: os.utime(p, (q, q))
    return {"neuves": neuves, "suivies": suivies, "gardees": gardees}
def panneau(): return {"L": archives(), "dossier": os.path.basename(dossier())}
def ordonner(c):
    if c.get("faire") != "reprendre": raise ValueError("Demande inconnue")
    return dict(panneau(), fait=reprendre(c.get("fichier")))
