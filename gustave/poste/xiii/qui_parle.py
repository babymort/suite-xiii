# OS XIII — savoir qui parle (module) : un enregistrement ou un film devient « Personne 1 : … », avec l'heure de chaque prise de parole.
#   la() / poser(dire) / retirer()         deux modèles, 36 Mo en tout, empreintes vérifiées. Ils se servent du moteur de la parole (parole._biblis)
#   tours(pcm)                             [(début, fin, numéro)] dans l'ordre, 1 pour la première personne entendue
#   transcrire(ff, fichier, durée, dire)   [(seconde, numéro, texte)]
# Il reconnaît des voix différentes dans un enregistrement, jamais une identité : il ne sait pas qui est la personne, et ne garde aucune empreinte de voix.
# Mesuré le 2 janvier 2027 sur quatre vrais enregistrements (deux à quatre personnes) : le bon nombre de voix les quatre fois. Des voix proches se séparent mieux si la personne dit combien elles sont (combien).
# Lancé à part (« python -I qui_parle.py … ») : la mémoire est rendue à la fin. Application développée par Matthieu Lamotte.
import json, os, subprocess, sys

HZ = 16000; MAXI = 3 * 3600
if __name__ != "__main__":
    import re, shutil, tempfile, threading
    from . import gustave as G, parole as PA
    from .francais import plat
    _H = "https://huggingface.co/csukuangfj/"                         # les mêmes fichiers que sur GitHub, à une version figée : là-bas, l'auteur les republie sous le même nom, et leur empreinte change
    PIECES = ((_H + "sherpa-onnx-pyannote-segmentation-3-0/resolve/9403a6902bb58e3d5ae8c7e77c3422de279db2e0/model.onnx", 5992913, "220ad67ca923bef2fa91f2390c786097bf305bceb5e261d4af67b38e938e1079", "tours.onnx"),
              (_H + "speaker-embedding-models/resolve/a8055d6daef723a6a4ecf4de233708575bf4994f/wespeaker_en_voxceleb_CAM%2B%2B.onnx", 29281636, "7acd352a0372de23ce49379b02864833b7f3f501b4ea25248fc977389f08e5fc", "voix.onnx"))
    def _d(*x): return PA._d("qui-parle", *x)
    def la(): return os.path.exists(_d("pret")) and os.path.exists(PA._d("biblis", PA.PRET))
    def poser(avance=lambda f, t: None):
        shutil.rmtree(_d(), ignore_errors=True); os.makedirs(_d())
        with PA._pose: PA._biblis()
        for u, _t, sha, n in PIECES: G.telecharger(u, _d(n), "", .04, avance); G.verifier(_d(n), "sha256:" + sha)
        open(_d("pret"), "w").close()
    def retirer(): shutil.rmtree(_d(), ignore_errors=True)
    def _ranger(R):
        """Les voix numérotées dans l'ordre où on les entend. Une voix entendue moins de trois secondes dans un long enregistrement est une erreur : ses bouts vont au voisin."""
        R = sorted(([float(a), float(b), int(q)] for a, b, q in R if b - a >= .3), key=lambda x: x[0]); tot = {}
        for a, b, q in R: tot[q] = tot.get(q, 0) + b - a
        long = sum(tot.values()); vrais = {q for q, n in tot.items() if n >= min(3, .05 * long)} or set(tot); N = {}; T = []
        for a, b, q in R:
            if q not in vrais: q = T[-1][3] if T else next(x[2] for x in R if x[2] in vrais)
            N.setdefault(q, len(N) + 1)
            if T and T[-1][3] == q and a - T[-1][1] < 1.5 and b - T[-1][0] < 50: T[-1][1] = max(b, T[-1][1])
            else: T.append([a, b, N[q], q])
        return [(round(a, 2), round(b, 2), n) for a, b, n, _q in T]
    _ici = threading.local()
    _NB = {"deux": 2, "trois": 3, "quatre": 4, "cinq": 5, "six": 6}
    def combien(t):
        """« on est trois », « une interview à deux », « 4 personnes parlent » → le nombre de voix, ou 0. Deux voix proches se séparent bien mieux quand on sait combien il y en a."""
        m = re.search(r"\b(?:on est|nous sommes|on etait|nous etions|ils sont|elles sont|il y a|a|avec|entre|pour) (\d|deux|trois|quatre|cinq|six)(?: (?:personnes|voix|intervenants?|participants?|invites?|comediens?|acteurs?))?\b(?! (?:heures?|h\b|minutes?|ans?|jours?|pages?|phrases?|lignes?|points?))|\b(\d|deux|trois|quatre|cinq|six) (?:personnes|voix|intervenants?|participants?)\b", plat(t or ""))
        n = m and (m[1] or m[2]); n = int(n) if n and n.isdigit() else _NB.get(n, 0); return n if 2 <= n <= 9 else 0
    def attendre(n): _ici.n = n
    def attendu(): return getattr(_ici, "n", 0)
    def tours(pcm, dire=lambda t: None):
        """pcm : un fichier de sons bruts, 16 kHz, une voie, 16 bits."""
        if not la(): raise OSError("le module « Savoir qui parle » n'est pas installé")
        p = subprocess.Popen([sys.executable, "-I", "-X", "utf8", __file__, PA._d("biblis"), _d("tours.onnx"), _d("voix.onnx"), str(max(1, min(6, G.materiel()["coeurs"]))), pcm, str(attendu() or -1)], stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, stdin=subprocess.DEVNULL, text=True, encoding="utf-8"); R = None; e = ""
        for l in p.stdout:
            try: j = json.loads(l)
            except ValueError: continue
            if "part" in j: dire("Je distingue les voix, %d %%" % j["part"])
            R = j.get("tours", R); e = j.get("erreur", e)
        p.wait()
        if R is None: raise OSError(e or "les voix n'ont pas pu être distinguées")
        return _ranger(R)
    def entendre(s, dire=lambda t: None):
        """[(seconde, numéro, texte)] d'un fichier de sons bruts."""
        from . import ecoute
        T = tours(s, dire); R = []; pas = 45
        with open(s, "rb") as o:
            for k, (a, b, q) in enumerate(T):
                dire("Écoute %d %%" % (100 * k // len(T)))
                while a < b:
                    o.seek(int(max(0, a - .15) * HZ) * 2); t = ecoute.transcrire(o.read(int((min(b - a, pas) + .3) * HZ) * 2)).strip()
                    if t: R.append((a, q, t))
                    a += pas
        return R
    def transcrire(ff, f, duree=0, dire=lambda t: None):
        d = tempfile.mkdtemp(prefix="xiii-voix-"); s = os.path.join(d, "son.pcm")
        try:
            dire("J'ouvre le son"); subprocess.run([ff, "-v", "error", "-t", str(MAXI), "-i", f, "-vn", "-ac", "1", "-ar", str(HZ), "-f", "s16le", "-y", s], capture_output=True, timeout=1800, stdin=subprocess.DEVNULL)
            return entendre(s, dire) if os.path.exists(s) and os.path.getsize(s) > HZ else []
        finally: shutil.rmtree(d, ignore_errors=True)
    def en_texte(R): return "\n".join("[%d:%02d] Personne %d : %s" % (t // 60, t % 60, q, x) for t, q, x in R)
    def nommer(t, noms):
        """{1: "Claire"} remplace « Personne 1 » partout."""
        for n, x in noms.items(): t = re.sub(r"\bPersonne %d\b" % int(n), lambda _m: x, t)
        return t
else:
    bib, seg, voix, fils, f, nb = sys.argv[1:7]; dit = lambda **k: print(json.dumps(k), flush=True); sys.path.insert(0, bib); l = os.path.join(bib, "sherpa_onnx", "lib")
    if sys.platform == "win32" and os.path.isdir(l): os.add_dll_directory(l)
    try:
        import numpy as np, sherpa_onnx as S
        c = S.OfflineSpeakerDiarizationConfig(segmentation=S.OfflineSpeakerSegmentationModelConfig(pyannote=S.OfflineSpeakerSegmentationPyannoteModelConfig(model=seg), num_threads=int(fils)), embedding=S.SpeakerEmbeddingExtractorConfig(model=voix, num_threads=int(fils)),
                                              clustering=S.FastClusteringConfig(num_clusters=int(nb), threshold=.5), min_duration_on=.3, min_duration_off=.5)
        if not c.validate(): raise OSError("modèle illisible")
        D = S.OfflineSpeakerDiarization(c); x = np.fromfile(f, "<i2").astype("float32") / 32768; vu = [0]
        def avance(n, tot):
            p = 100 * n // max(1, tot)
            if p >= vu[0] + 5: vu[0] = p; dit(part=p)
            return 0
        dit(tours=[[y.start, y.end, y.speaker] for y in D.process(x, callback=avance).sort_by_start_time()])
    except Exception as e: dit(erreur=str(e)[:200])
