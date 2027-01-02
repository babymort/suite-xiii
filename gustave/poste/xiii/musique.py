# OS XIII — musique créée sur ce PC (PT7) : une description, avec ou sans paroles, devient un fichier .wav prêt pour le montage. Même moteur que les images et les vidéos (KoboldCpp), avec ACE-Step 1.5 (licence MIT).
#   creer(description, duree, paroles)     rend le chemin, dans Musique › GUSTAVE       choisir()   le modèle qui va à ce PC
#   ecrire_paroles(modele, sujet)          des paroles neuves, jamais celles d'une chanson qui existe
# La voix chantée est celle du modèle, à personne : imiter la voix de quelqu'un est refusé. Application développée par Matthieu Lamotte.
import datetime, json, os, re, shutil, subprocess, time, urllib.request
from . import gustave as G, images as IM
from .francais import plat

_D = "koboldcpp/music"
_EMB = ("--musicembeddings", _D, "Ace-Qwen3-Embedding-0.6B-Q8_0.gguf", 784144960, "972f23255e46adfe744a0eb9a0039f3c63988f65753b0968d776e8b27168c321")
_VAE = ("--musicvae", _D, "ace-vae-BF16.gguf", 337420928, "0599862ac5d15cd308e1d2e368373aea6c02e25ebd1737ad4a4562a0901b0ef8")
_DIT = ("--musicdiffusion", _D, "acestep-v15-sftturbo50-Q8_0.gguf", 2549527936, "3fab14cf0d8efa249edf49b6fd0392bac54f1a80514567a5ae4164853339ecb3")
MODELES = {
    "ace-leger": {"nom": "ACE-Step 1.5 léger", "dit": "Musiques courtes, sur presque tous les PC. Lent sans carte graphique : compte plusieurs minutes.", "licence": "mit", "vram": 0, "ram": 7,
                  "fichiers": [("--musicllm", _D, "acestep-5Hz-lm-0.6B-BF16.gguf", 1331108128, "8bc3e1de50fc91751ab893965c78c17589323bf4d2a9c1be2750ada7c7fabfaa"), _EMB, _DIT, _VAE]},
    "ace": {"nom": "ACE-Step 1.5", "dit": "Suit mieux la demande et les paroles. Pour une carte de 6 Go.", "licence": "mit", "vram": 5.5, "ram": 11,
            "fichiers": [("--musicllm", _D, "acestep-5Hz-lm-1.7B-Q8_0.gguf", 1975837568, "726f99a82f050b32ebc5c5e36acaa9d7acd06bfe5e579a62b00e0d0d6d0b7ec6"), _EMB, _DIT, _VAE]},
    "ace-xl": {"nom": "ACE-Step 1.5 XL", "dit": "Le plus soigné, voix comprise. Pour une carte de 8 Go et 16 Go de mémoire.", "licence": "mit", "vram": 7.5, "ram": 15,
               "fichiers": [("--musicllm", _D, "acestep-5Hz-lm-4B-Q8_0.gguf", 4457323648, "972f91147a167f0c041f1b158d67985a82c0f6a852e68cdf70e46030cf08b1bc"), _EMB,
                            ("--musicdiffusion", _D, "acestep-v15-xl-sftturbo50-Q8_0.gguf", 5305828768, "ec6bef50f2aec3176aafa4836401394913f567ceb7a4d53a459948a8b5294e51"), _VAE]}}
ORDRE = ("ace-xl", "ace", "ace-leger"); MINI, MAXI = 10, 240
class Pas(ValueError):
    """Impossible ici, avec la raison à montrer."""
def nom(k): return MODELES[k]["nom"]
def go(k): return round(sum(f[3] for f in MODELES[k]["fichiers"]) / 1e9, 1)
def chemins(k): return [(f, IM.ici(f[2])) for f in MODELES[k]["fichiers"]]
def present(k): return all(os.path.exists(p) for _f, p in chemins(k))
def poids(k): return round(sum(os.path.getsize(p) for _f, p in chemins(k) if os.path.exists(p)) / 1e9, 1)
def avis(k):
    m = G.materiel(); x = MODELES[k]
    if IM.SANS_IMAGES: return "Trop vieux processeur pour ce moteur"
    if m["vram"] < x["vram"]: return "Trop lourd pour ce PC : il faut une carte graphique de %d Go" % round(x["vram"] + .5)
    if m["ram"] < x["ram"]: return "Trop lourd pour ce PC : il faut %d Go de mémoire" % round(x["ram"] + 1)
    return "" if m["vram"] >= 4 else "Lent sur ce PC"
def choisir():
    from . import moteurs as MT
    k = G.reglage().get("musiques", "auto"); S = MT.sans(); bon = lambda k: k not in S and not avis(k).startswith("Trop")
    return k if k in MODELES and bon(k) else next((k for k in ORDRE if bon(k)), "")
def effacer(k):
    garde = {p for j in MODELES if j != k and present(j) for _f, p in chemins(j)}; [os.remove(p) for _f, p in chemins(k) if p not in garde and os.path.exists(p)]

def _moteur(dire):
    """La musique demande KoboldCpp 1.109 : un moteur plus ancien, pris pour les images, est remplacé."""
    exe = IM.preparer_moteur(dire); marque = "%s-%d" % (os.path.getsize(exe), os.path.getmtime(exe))
    if G.lire_etat().get("moteur_musique") == marque: return exe
    try: v = re.search(r"(\d+)\.(\d+)", subprocess.run([exe, "--version"], capture_output=True, text=True, timeout=180).stdout or "")
    except (OSError, subprocess.SubprocessError): v = None
    if v and (int(v[1]), int(v[2])) < (1, 109): os.replace(exe, exe + ".vieux"); exe = IM.preparer_moteur(dire); marque = "%s-%d" % (os.path.getsize(exe), os.path.getmtime(exe))
    G.ecrire_etat(moteur_musique=marque); return exe
def preparer(k, dire=lambda t: None):
    exe = _moteur(dire); manque = [(f, p) for f, p in chemins(k) if not os.path.exists(p)]; total = sum(f[3] for f, _p in manque); fait = 0
    if total and shutil.disk_usage(os.path.dirname(exe)).free < total * 1.05 + 2e9: raise OSError("place insuffisante : ce modèle demande %.0f Go sur le disque" % (total / 1e9 + 2))
    for (_o, depot, f, n, sha), p in manque:
        def suivre(a, _t, avant=fait): dire("Je télécharge le modèle de musique %s, une seule fois : %d %% de %.0f Go" % (nom(k), 100 * (avant + a) / total, total / 1e9))
        G.telecharger("https://huggingface.co/%s/resolve/main/%s" % (depot, f), p + ".verif", "", 0, suivre); dire("Je contrôle le modèle de musique"); G.verifier(p + ".verif", "sha256:" + sha); os.replace(p + ".verif", p); fait += n
    return exe
def commande(exe, k):
    m = G.materiel(); gpu = G.vulkan() and m["vram"] >= 4; c = [exe, "--host", "127.0.0.1", "--port", str(IM.PORT), "--quiet", "--skiplauncher", "--threads", str(m["coeurs"]), "--musiclowvram"]
    for f, p in chemins(k): c += [f[0], p]
    return c + (["--usevulkan"] if gpu else ["--usecpu"]) + ([] if m["avx2"] else ["--noavx2"])          # un modèle à la fois sur la carte : le chat garde sa place

def rangement():
    from gi.repository import GLib
    return os.path.join(GLib.get_user_special_dir(GLib.UserDirectory.DIRECTORY_MUSIC) or os.path.expanduser("~"), "GUSTAVE")

VOIX = re.compile(r"\b(?:avec|dans|imite\w*|clone\w*|copie\w*|comme) (?:la |l'|une )?voix (?:de|d')\b|\bchante\w* (?:par|comme) (?!une?\b|moi\b|des?\b)")
def refus(t): return "je ne fais pas chanter une vraie personne. Décris plutôt la voix : grave, douce, éraillée, un chœur…" if VOIX.search(plat(t)) else IM.refus(t).replace("images", "musiques").replace("Je", "je", 1)
def nettoyer(paroles):
    """Les paroles au format du modèle : [Verse], [Chorus]… puis les vers. « » : instrumental."""
    N = {"couplet": "Verse", "refrain": "Chorus", "pont": "Bridge", "intro": "Intro", "introduction": "Intro", "outro": "Outro", "fin": "Outro", "pre-refrain": "Pre-Chorus", "verse": "Verse", "chorus": "Chorus", "bridge": "Bridge", "pre-chorus": "Pre-Chorus"}; R = []
    for l in re.sub(r"```\w*", "", str(paroles or "")).replace("\r", "").split("\n"):
        l = re.sub(r"^[#>*\s_-]+|[*_\s]+$", "", l); m = re.fullmatch(r"[\[(]?\s*([a-z-]+)(?:\s*\d+)?\s*[\])]?\s*:?", plat(l))
        if m and m[1] in N: R.append("\n[%s]" % N[m[1]])
        elif l: R.append(l)
    return "\n".join(R).strip()[:3000]
PAROLES = "Tu écris les paroles d'une chanson, en français sauf demande contraire. Paroles entièrement neuves : jamais celles d'une chanson qui existe, même en partie. Vers courts, qui riment et se chantent. Mets [Couplet] ou [Refrain] seul sur sa ligne avant chaque partie. Deux couplets, un refrain. Rien d'autre que les paroles."
STYLE = "Décris en anglais, en une ligne de mots-clés séparés par des virgules, la musique demandée : genre, instruments, ambiance, tempo, et le type de voix s'il y en a une. Aucun nom d'artiste ni de chanson. Rien d'autre que cette ligne."
def ecrire_paroles(modele, sujet): return nettoyer(modele(PAROLES, [{"role": "user", "content": sujet}]))
def style(modele, demande): return re.sub(r"\s+", " ", modele(STYLE, [{"role": "user", "content": demande}]).strip(" \"«»`.\n").split("\n")[0])[:300] or demande

def _poster(chemin, corps, delai):
    q = urllib.request.Request("http://127.0.0.1:%d/api/extra/music/%s" % (IM.PORT, chemin), json.dumps(corps).encode(), {"Content-Type": "application/json"})
    with urllib.request.urlopen(q, timeout=delai) as r: return r.read()
def creer(description, duree=30, paroles="", langue="fr", dire=lambda t: None, dossier=None, modele=None, titre="", arret=None, etapes=8):
    """Fait la musique et rend son chemin (.wav, 48 kHz, stéréo)."""
    t = refus(description + " " + titre)
    if t: raise Pas(t)
    k = modele or choisir()
    if not k: raise Pas("ce PC n'a pas assez de mémoire pour faire de la musique : il en faut 8 Go")
    exe = preparer(k, dire); duree = int(min(MAXI, max(MINI, float(duree or 30)))); paroles = nettoyer(paroles)
    if arret is not None and arret.is_set(): raise IM.Arrete("arrêté")
    from . import moteurs
    try: moteurs._demander("")                                       # le spécialiste du chat rend sa place sur la carte
    except OSError: pass
    base = {"musicfamily": "ace_step", "caption": description, "lyrics": paroles or "[Instrumental]", "duration": duree, "vocal_language": langue if paroles else "unknown", "stereo": True, "use_mp3": False, "seed": -1}
    def jouer():
        dire("Je compose"); plan = {}
        try: plan = json.loads(_poster("prepare", dict(base, gen_codes=True, rewrite_caption=True), 1800) or b"{}")
        except (ValueError, OSError) as e: print("musique, composition :", e)          # sans plan, le modèle part de la description seule
        if isinstance(plan, list): plan = plan[0] if plan and isinstance(plan[0], dict) else {}
        plan = {a: b for a, b in plan.items() if b not in (None, "") and a not in ("error", "lyrics", "duration")} if isinstance(plan, dict) and not plan.get("error") else {}
        dire("Je joue le morceau"); return {"son": _poster("generate", {**base, **plan, "inference_steps": etapes, "stereo": True, "use_mp3": False}, 2 * 3600)}
    t0 = time.time(); r = IM.tourner(commande(exe, k), None, dire=dire, verbe="Je compose", delai=2 * 3600, arret=arret, faire=jouer, pret="/api/extra/version")
    son = r.get("son") or b""
    if son[:4] != b"RIFF" or len(son) < 50000: raise OSError("le moteur n'a pas rendu de musique (journal : %s)" % IM.journal())
    d = dossier or rangement(); os.makedirs(d, exist_ok=True); f = os.path.join(d, "%s %s.wav" % (datetime.datetime.now().strftime("%Y-%m-%d %H.%M.%S"), re.sub(r"[^\w]+", " ", titre or description).strip()[:40] or "musique"))
    with open(f, "wb") as o: o.write(son)
    G.ecrire_etat(musique_s=round(time.time() - t0)); return f

def o_creer(description, duree=30, paroles=""):
    from . import outils_gustave as O, registre as J
    try: f = creer(description, duree, paroles, dire=O.DIRE[0], arret=O.ARRET[0])
    except (ValueError, OSError) as e: return "Erreur : %s." % str(e).rstrip(".")
    J.trace("cree", [f]); return "Musique créée : " + f

# --- la demande, avec le petit modèle
FAIRE = re.compile(r"^(?:(?:gustave|stp|s'il te plait|peux[- ]tu|tu peux|est-ce que tu peux|je (?:veux|voudrais)|j'aimerais|il me faut)[ ,]+)*(?:(?:fais|faire|cree|creer|compose|composer|genere|generer|produis|invente|ecris)(?:[- ]moi)?\s+)?(?:une?|de la|du|des) (?:petite? |belle |nouvelle |courte? )*(musiques?|chansons?|morceaux?|bande[- ]son|jingle|instru(?:mentale?)?|generique|melodie|fond sonore)\b(?! de fond d'ecran)")
def duree_dite(p):
    m = re.search(r"\b(\d{1,3})\s*(?:s|sec|secondes?)\b", p); n = re.search(r"\b(\d{1,2}|une|deux|trois|quatre)\s*(?:min|minutes?)\b", p); M = {"une": 1, "deux": 2, "trois": 3, "quatre": 4}
    return (int(m[1]) if m else 0) + (60 * (M.get(n[1]) or int(n[1]) if n else 0)) or 0
def voulue(p):
    """La phrase demande-t-elle de fabriquer une musique ? (pas des idées, pas une recherche)"""
    m = FAIRE.match(p); return bool(m) and bool(re.match(r".*\b(?:fai[st]|faire|cree\w*|compos\w*|gener\w*|produis|invente|ecris|veux|voudrais|aimerais|faut)\b", p[:m.end()])) and not re.search(r"\b(?:playlist|liste|idees?|conseil\w*|paroles seulement|juste les paroles|recherche|trouve|lance|joue|mets|spotify|deezer|youtube|libre de droits|paroles de)\b", p)
