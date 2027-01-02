# OS XIII — les modules de GUSTAVE : ce qui est là d'office, ce qui s'ajoute en un clic, et la liste exacte de ce qui est posé sur le disque.
#   panneau()                  {base, L: [un module], travail}. Pour chacun : ses dépôts, leurs licences, son poids, et ses fichiers s'il est installé
#   installer(id) · retirer(id)
# Un module n'est jamais installé sans demande. Chaque fichier vient de son auteur, et son empreinte est vérifiée par celui qui le pose. Application développée par Matthieu Lamotte.
import os, shutil, threading
from . import gustave as G

_GH = "https://github.com/"; _HF = "https://huggingface.co/"
SHERPA = ("sherpa-onnx", _GH + "k2-fsa/sherpa-onnx", "Apache-2.0", "le moteur de la parole"); NUMPY = ("NumPy", _GH + "numpy/numpy", "BSD-3-Clause", "calcul"); KOBOLD = ("KoboldCpp", _GH + "LostRuins/koboldcpp", "AGPL-3.0", "le moteur, lancé à part")
# ce qui marche dès l'installation : (nom, ce que ça fait, rubrique à ouvrir)
BASE = [("Conversation et documents", "Word, Excel, PowerPoint, PDF, photos lues, recherche sur Internet.", ""), ("Carnets", "Il ne répond qu'avec tes documents, et montre la page.", "carnets"), ("Tableaux blancs", "Schémas et plans de feux.", "tableaux"), ("Mémoire", "Ce qu'il retient de toi, à relire et corriger.", "memoire"),
        ("Courses et repas", "Une liste partagée avec ton téléphone, et des menus de la semaine.", "courses"), ("Papiers et garanties", "Factures et contrats rangés, avec un rappel avant la fin.", "papiers"), ("Agenda, mails et messages", "Une fois tes comptes reliés.", "connecteurs"), ("Maison", "Lumières, scènes et automatisations avec Home Assistant ou Philips Hue.", "cx-maison"), ("Projets", "Feuille de route, équipe d'IA, GitHub.", "projets")]

def _tailles(P):
    """[{nom, chemin, o}] : chaque fichier ou dossier posé, le plus lourd d'abord."""
    from .emplacements import _taille
    return sorted((x for x in ({"nom": os.path.basename(p), "chemin": p, "o": _taille(p) if os.path.isdir(p) else os.path.getsize(p)} for p in dict.fromkeys(P) if p and os.path.exists(p)) if x["o"] > 50_000), key=lambda x: -x["o"])          # « pret », les licences : trop petits pour être montrés
def _dans(d): return [os.path.join(d, f) for f in sorted(os.listdir(d))] if os.path.isdir(d) else []
def _oter(P):
    from .emplacements import _effacer
    for p in P:
        if os.path.exists(p) and not _effacer(p): raise OSError("%s sert encore. Ferme ce qui l'utilise, puis réessaie." % os.path.basename(p))

def _liste():
    """[{id, nom, dit, dire, depots, mo, la, fichiers, poser, oter, page, avis}] ; poser et oter restent ici."""
    from . import detourer as DT, ecoute as EC, images as IM, musique as MU, parole as PA, qui_parle as QP, video_web as VW, videos as V
    m = G.materiel(); R = []
    def un(id, nom, dit, depots, mo, la, fichiers, poser=None, oter=None, dire="", page="", avis=""): R.append({"id": id, "nom": nom, "dit": dit, "dire": dire, "depots": [dict(zip(("nom", "ou", "licence", "role"), d)) for d in depots], "mo": mo, "la": la, "fichiers": _tailles(fichiers) if la else [], "page": page, "avis": avis, "_poser": poser, "_oter": oter})
    peu = "Ce PC a %d Go de mémoire : il en faut 8." % round(m["ram"])
    un("qui-parle", "Savoir qui parle", "Une interview ou une réunion enregistrée revient avec « Personne 1 », « Personne 2 » et l'heure de chaque prise de parole.", [SHERPA, ("pyannote segmentation 3.0", _HF + "pyannote/segmentation-3.0", "MIT", "repère les changements de voix"), ("WeSpeaker CAM++", _GH + "wenet-e2e/wespeaker", "Apache-2.0", "distingue les voix")], 36, QP.la(), _dans(QP._d()), lambda d: (EC.pret() or EC.installer("legere"), QP.poser()), lambda: _oter([QP._d()]), "Joins un enregistrement : « retranscris cette interview à deux »")
    un("detourer", "Détourer une image", "Le sujet reste, le fond part. Une copie en .png, transparente ou sur la couleur de ton choix.", [("BiRefNet lite", _HF + "onnx-community/BiRefNet_lite-ONNX", "MIT", "trouve le sujet"), ("ONNX Runtime", _GH + "microsoft/onnxruntime", "MIT", "le fait tourner"), NUMPY], 250, DT.la(), _dans(DT._d()), lambda d: DT.poser(), lambda: _oter([DT._d()]), "Joins une photo : « enlève le fond »", avis=peu if m["ram"] < DT.RAM else "")
    k = IM.choisir() if not IM.SANS_IMAGES else "rapide"; P = [p for j in IM.MODELES for p in [IM.ici(IM.MODELES[j][1])] + [f for _o, _u, f in IM.fichiers(j)]]
    un("images", "Créer des images", "Il dessine sur ce PC : illustrations, affiches, décors. Modèle conseillé ici : %s." % IM.nom(k), [KOBOLD, ("Modèle " + IM.nom(k), _HF + "koboldcpp/imgmodel", IM.LICENCES[k], "dessine")], round(IM.go(k) * 1000 + 120), any(IM.present(j) for j in IM.MODELES), [IM.MOTEUR] + P, lambda d: IM.preparer(k, d), lambda: _oter(P + ([] if any(MU.present(j) for j in MU.MODELES) or any(V.present(j) for j in V.MODELES) else [IM.MOTEUR])), "« Dessine une ruelle sous la pluie »", "parcourir", "Ce moteur n'existe pas pour ce processeur." if IM.SANS_IMAGES else "")
    z = MU.choisir() or "ace-leger"; un("musique", "Composer de la musique", "Une musique ou une chanson en 48 kHz, pour un montage.", [KOBOLD, ("ACE-Step 1.5", _GH + "ace-step/ACE-Step-1.5", "MIT", "compose")], round(MU.go(z) * 1000), any(MU.present(j) for j in MU.MODELES), [p for j in MU.MODELES for _f, p in MU.chemins(j)], lambda d: MU.preparer(z, d), lambda: [MU.effacer(j) for j in MU.MODELES], "« Fais une musique d'ambiance de 30 secondes »", avis="" if MU.choisir() and not IM.SANS_IMAGES else "Trop lourd pour ce PC.")
    un("videos-web", "Récupérer une vidéo du web", "Colle un lien : il demande la définition et le débit, puis rend le fichier.", [("yt-dlp", _GH + "yt-dlp/yt-dlp", "Unlicense", "lit les sites"), ("FFmpeg", _GH + "eugeneware/ffmpeg-static", "GPL-3.0", "assemble l'image et le son"), ("Deno", _GH + "denoland/deno", "MIT", "demandé par YouTube")], 190, os.path.exists(VW._d("yt-dlp")), _dans(VW._d()), lambda d: VW.preparer(d), lambda: _oter([VW._d()]), "Colle un lien YouTube, Instagram ou TikTok")
    e = [g for g in EC.MODELES if EC.possible(g)]; un("ecoute", "Comprendre la voix", "Le micro, la dictée, les réunions et le son des fichiers deviennent du texte, sur ce PC.", [SHERPA] + [("Kroko, français", _HF + "Banafo/Kroko-ASR", "CC-BY-SA-4.0", "prêt en une minute")] + ([("Parakeet TDT 0.6B v3", _HF + "nvidia/parakeet-tdt-0.6b-v3", "CC-BY-4.0", "plus précis")] if "fine" in e else []), round(sum(EC.MODELES[g][2] for g in e) * 1000), EC.pret(), [EC.dossier(g) for g in EC.MODELES], lambda d: [EC.installer(g) for g in e if not EC.pret(g)], lambda: (EC.arreter(), _oter([EC.dossier(g) for g in EC.MODELES])), "", "micro")
    voix = [k for k in PA.PACKS if PA.present(k)]; un("voix", "Parler à voix haute", "Seize voix françaises, à écouter avant de choisir.", [SHERPA] + [(PA.PACKS[k][0], _HF + "Duf-1/pocket-tts-sherpa-onnx" if k == "pocket" else _GH + "k2-fsa/sherpa-onnx/releases/tag/tts-models", PA.PACKS[k][4], PA.PACKS[k][3]) for k in voix or ["supertonic"]], 100, bool(voix), [PA._d(k) for k in PA.PACKS], None, None, "", "voix")
    return R
def _commun():
    """Ce qui sert à plusieurs : le moteur des textes, les modèles, et les bibliothèques."""
    from . import emplacements as EM, parole as PA
    L = []; s = G.serveur_llama()
    if s: L.append({"nom": "Moteur des textes", "depots": [{"nom": "llama.cpp", "ou": _GH + "ggml-org/llama.cpp", "licence": "MIT", "role": "fait tourner les modèles"}], "fichiers": _tailles([os.path.dirname(s)]), "page": "moteurici"})
    M = [x for D in EM.contenu().values() for x in D if x["quoi"] == "modeles"]
    if M: L.append({"nom": "Modèles de texte", "depots": [], "fichiers": [{"nom": x["nom"], "chemin": x["fichiers"][0], "o": x["octets"]} for x in M], "page": "parcourir"})
    if os.path.exists(PA._d("biblis")): L.append({"nom": "Moteur de la parole", "depots": [dict(zip(("nom", "ou", "licence", "role"), SHERPA)), dict(zip(("nom", "ou", "licence", "role"), NUMPY))], "fichiers": _tailles([PA._d("biblis")]), "page": ""})
    d = os.path.join(os.environ.get("GUSTAVE_DOSSIER") or "", "bibliotheques")
    if os.environ.get("GUSTAVE_DOSSIER") and os.path.isdir(d): L.append({"nom": "Bibliothèques Python", "depots": [{"nom": "PyPI", "ou": "https://pypi.org", "licence": "celle de chacune", "role": "Pillow, ffmpeg, lecture des PDF"}], "fichiers": _tailles([p for p in _dans(d) if not p.endswith((".dist-info", "__pycache__", "bin", "Scripts"))])[:12], "page": ""})
    return L

# ---------------------------------------------------------------- poser
_T = {"id": "", "dit": "", "rate": {}}; _un = threading.Lock()
def installer(i, attendre=False):
    from . import avis
    x = next((x for x in _liste() if x["id"] == i), None)
    if not x or not x["_poser"]: raise ValueError("Ce module s'ajoute depuis sa page")
    if x["la"]: return
    if x["avis"].startswith(("Ce moteur", "Trop")): raise ValueError(x["avis"])
    if shutil.disk_usage(G.DOSSIER if os.path.isdir(G.DOSSIER) else os.path.expanduser("~")).free < x["mo"] * 2.2e6 + 5e8: raise ValueError("Il faut %.1f Go libres pour « %s »" % (x["mo"] * 2.2 / 1000 + .5, x["nom"]))
    if not _un.acquire(blocking=False): raise ValueError("Un module s'installe déjà.")
    _T.update(id=i, dit="Je commence"); _T["rate"].pop(i, None)
    def faire():
        try: x["_poser"](lambda t: _T.update(dit=t)); avis.dire("Module ajouté", x["nom"] + ".", "bien", "modules", "module-" + i)
        except Exception as e: _T["rate"][i] = "Ça n'a pas marché : %s" % (G._simple(e) if isinstance(e, OSError) else str(e))[:200]; print("modules :", i, repr(e)); avis.dire("Le module ne s'est pas installé", x["nom"] + ".", "erreur", "modules", "module-" + i)
        finally: _T.update(id="", dit=""); _un.release()
    t = threading.Thread(target=faire, daemon=True); t.start(); attendre and t.join()
def retirer(i):
    x = next((x for x in _liste() if x["id"] == i), None)
    if not x or not x["_oter"] or not x["la"]: raise ValueError("Ce module s'enlève depuis sa page")
    if _T["id"]: raise ValueError("Attends la fin de l'installation.")
    try: x["_oter"]()
    except OSError as e: raise ValueError(str(e)) from e
def resume(): n = sum(os.path.exists(p) for p in _prets()); return "%d ajouté%s." % (n, "s" * (n > 1)) if n else "Voix, images, musique, détourage."
def _prets():
    """Sans rien mesurer : cette ligne se dessine à chaque ouverture des réglages."""
    from . import detourer as DT, images as IM, qui_parle as QP, video_web as VW
    return [DT._d("pret"), QP._d("pret"), IM.MOTEUR, VW._d("yt-dlp")]
def panneau():
    L = [{k: v for k, v in x.items() if k[0] != "_"} | {"auto": bool(x["_poser"]), "ote": bool(x["_oter"]), "rate": _T["rate"].get(x["id"], "")} for x in _liste()]
    return {"base": [dict(zip(("nom", "dit", "page"), b)) for b in BASE], "L": L, "commun": _commun(), "travail": {"id": _T["id"], "dit": _T["dit"]}}
def ordonner(c):
    f, i = c.get("faire"), str(c.get("id") or "")
    if f == "suivre": return {"travail": {"id": _T["id"], "dit": _T["dit"]}}
    if f == "installer": installer(i)
    elif f == "retirer": retirer(i)
    else: raise ValueError("Demande inconnue")
    return panneau()
