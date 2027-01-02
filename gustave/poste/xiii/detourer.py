# OS XIII — détourer une image (module) : le sujet reste, le fond part. Une copie .png, l'original ne bouge pas.
#   la() / poser(avance) / retirer()     BiRefNet allégé (MIT) et onnxruntime (MIT, Microsoft), empreintes vérifiées : environ 250 Mo
#   detourer(f, fond, dire)              fond : "" pour transparent, ou une couleur (« blanc », « #1e1e1e »)
# Tout se calcule sur ce PC, dans un programme à part : la mémoire est rendue à la fin. Application développée par Matthieu Lamotte.
import json, os, subprocess, sys

COTE = 1024
if __name__ != "__main__":
    import re, shutil, zipfile
    from . import gustave as G, parole as PA
    from .francais import plat
    _H = "https://huggingface.co/onnx-community/BiRefNet_lite-ONNX/resolve/de15b22ba131738a16dff04aab8bdf8dc32e3ac1/onnx/"
    MODELE = (_H + "model.onnx", 224005088, "5600024376f572a557870a5eb0afb1e5961636bef4e1e22132025467d0f03333"); ONNX = ("onnxruntime", "1.32.0"); RAM = 7
    COULEURS = {"blanc": "#ffffff", "noir": "#000000", "gris": "#808080", "rouge": "#d0524a", "vert": "#00b140", "bleu": "#0047bb", "jaune": "#f2c230", "rose": "#e88fb4", "orange": "#e8833a", "violet": "#7a5bb5", "beige": "#e6dcc8", "marron": "#7a5236"}
    VEUT = re.compile(r"\bdetour(?:e|er|es|ez|age|ee?)\b|\b(?:enleve|enlever|retire|retirer|supprime|supprimer|vire|virer|efface|effacer|ote|oter)(?:[- ]moi)? (?:moi )?(?:le |l'|son |tout le )?(?:fond|arriere[- ]plan)\b|\b(?:sans (?:le |son )?fond|fond transparent|(?:mets|met|mettre|remplace|remplacer|change|changer) .*\bfond (?:en )?(?:%s|uni)\b)" % "|".join(COULEURS))
    def _d(*x): return os.path.join(G.DOSSIER, "detourer", *x)
    def la(): return os.path.exists(_d("pret")) and os.path.exists(PA._d("biblis", PA.PRET))
    def fond(p):
        m = re.search(r"\bfond (?:en |uni )?(%s)\b" % "|".join(COULEURS), plat(p)) or re.search(r"(#[0-9a-f]{6})\b", plat(p)); return m[1] if m else ""
    def poser(avance=lambda f, t: None):
        shutil.rmtree(_d(), ignore_errors=True); os.makedirs(_d("onnx"))
        with PA._pose: PA._biblis()                                    # numpy, déjà partagé avec la voix et l'écoute
        u, sha, _t, n = PA._roue(*ONNX); f = _d(n); G.telecharger(u, f, "", .05, avance); G.verifier(f, "sha256:" + sha)
        with zipfile.ZipFile(f) as z: z.extractall(_d("onnx"))
        os.remove(f); m = _d("modele.onnx"); G.telecharger(MODELE[0], m, "", .23, avance); G.verifier(m, "sha256:" + MODELE[2]); open(_d("pret"), "w").close()
    def retirer(): shutil.rmtree(_d(), ignore_errors=True)
    def masque(octets):
        """octets : 1024 × 1024 points, RVB. Rend 1024 × 1024 octets, 255 pour le sujet."""
        r = subprocess.run([sys.executable, "-I", "-X", "utf8", __file__, PA._d("biblis"), _d("onnx"), _d("modele.onnx"), str(max(1, min(8, G.materiel()["coeurs"])))], input=octets, capture_output=True, timeout=900, **({"creationflags": 0x08000000} if G.WINDOWS else {}))
        if len(r.stdout) != COTE * COTE: raise OSError("le détourage n'a pas abouti (%s)" % (r.stderr.decode("utf-8", "replace").strip().split("\n")[-1][:140] or "mémoire insuffisante ?"))
        return r.stdout
    def detourer(f, couleur="", dire=lambda t: None):
        if not la(): raise ValueError("Le module « Détourer une image » n'est pas installé. Ajoute-le dans Réglages, Mémoire et savoir, Modules")
        if couleur and couleur not in COULEURS and not re.fullmatch(r"#[0-9a-fA-F]{6}", couleur): raise ValueError("Couleur inconnue : %s" % couleur)
        from . import atelier_image as AI
        AI._pillow(dire); from PIL import Image, ImageOps
        dire("Je détoure"); i = ImageOps.exif_transpose(Image.open(f)).convert("RGB"); m = Image.frombytes("L", (COTE, COTE), masque(i.resize((COTE, COTE), Image.LANCZOS).tobytes())).resize(i.size, Image.LANCZOS)
        part = sum(k * n for k, n in enumerate(m.histogram())) / 255 / (i.size[0] * i.size[1])
        if part < .002: raise ValueError("Je ne distingue pas de sujet sur cette image")
        r = i.convert("RGBA"); r.putalpha(m)
        if couleur: b = Image.new("RGBA", i.size, COULEURS.get(couleur, couleur)); b.alpha_composite(r); r = b.convert("RGB")
        b = os.path.splitext(f)[0] + (", fond %s" % couleur.replace("#", "") if couleur else ", détourée"); p = b + ".png"; k = 2
        while os.path.exists(p): p = "%s %d.png" % (b, k); k += 1
        r.save(p); return p
else:
    bib, onnx, modele, fils = sys.argv[1:5]; sys.path[:0] = [onnx, bib]
    import numpy as np, onnxruntime as O
    o = O.SessionOptions(); o.intra_op_num_threads = int(fils); o.log_severity_level = 3; s = O.InferenceSession(modele, o, providers=["CPUExecutionProvider"]); e = s.get_inputs()[0]
    x = np.frombuffer(sys.stdin.buffer.read(COTE * COTE * 3), np.uint8).reshape(COTE, COTE, 3).astype("float32") / 255; x = ((x - [.485, .456, .406]) / [.229, .224, .225]).transpose(2, 0, 1)[None].astype("float16" if "16" in e.type else "float32")
    y = np.asarray(s.run(None, {e.name: x})[-1], "float32").reshape(COTE, COTE); y = 1 / (1 + np.exp(-y)) if y.min() < -.01 or y.max() > 1.01 else y
    sys.stdout.buffer.write((np.clip(y, 0, 1) * 255 + .5).astype(np.uint8).tobytes()); sys.stdout.flush()
