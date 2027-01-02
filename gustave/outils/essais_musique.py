#!/usr/bin/env python3
# OS XIII — la musique de GUSTAVE (musique.py), moteur imité : python3 tests/musique.py [dossiers à charger]      --reel : avec le vrai moteur et les vrais modèles (huit minutes environ sur un processeur)
# Application développée par Matthieu Lamotte.
import http.server, io, json, math, os, struct, sys, tempfile, threading, time, types, wave
def onde(s, f=440): b = io.BytesIO(); w = wave.open(b, "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(48000); w.writeframes(b"".join(struct.pack("<hh", *(2 * (int(9000 * math.sin(2 * math.pi * f * i / 48000)),))) for i in range(int(48000 * s)))); w.close(); return b.getvalue()
if "--faux-moteur" in sys.argv:
    class F(http.server.BaseHTTPRequestHandler):
        def log_message(self, *a): pass
        def rendre(self, b, g="application/json"): self.send_response(200); self.send_header("Content-Type", g); self.send_header("Content-Length", str(len(b))); self.end_headers(); self.wfile.write(b)
        def do_GET(self): self.rendre(b'{"result": "KoboldCpp", "version": "1.120"}') if self.path == "/api/extra/version" else self.send_error(404)
        def do_POST(self):
            c = json.loads(self.rfile.read(int(self.headers["Content-Length"]))); open(os.environ["TRACE"], "a").write(json.dumps(dict(c, chemin=self.path)) + "\n")
            if "SLOW" in c["caption"]: time.sleep(30)
            if self.path.endswith("prepare"): return self.rendre(json.dumps({"error": "plan"} if "NOPLAN" in c["caption"] else {"caption": c["caption"] + ", planned", "lyrics": "AUTRE CHOSE", "bpm": 92, "inference_steps": 50, "use_mp3": True, "audio_codes": "<1><2>", "duration": 999, "keyscale": ""}).encode())
            self.rendre(b"" if "BROKEN" in c["caption"] else onde(c["duration"] / 10), "audio/wav")
    http.server.ThreadingHTTPServer(("127.0.0.1", int(sys.argv[-1])), F).serve_forever()
REEL = "--reel" in sys.argv; P = [] if REEL else [a for a in sys.argv[1:] if a and not a.startswith("--")]; sys.stdout.reconfigure(encoding="utf-8")
H = tempfile.mkdtemp(prefix="musique-"); os.environ.update(HOME=H, USERPROFILE=H, TRACE=H + "/trace"); [os.environ.pop(k, None) for k in ("XDG_CONFIG_HOME", "XDG_DATA_HOME", "XDG_MUSIC_DIR", "GUSTAVE_MODELES")]
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); L = os.path.join(R, "config/includes.chroot/usr/lib/xiii"); sys.path[:0] = P or [L]; sys.dont_write_bytecode = True
if os.name == "nt": import gustave_windows; gustave_windows.brancher(H)
from xiii import distance as D, gustave as G, images as IM, majordome as MJ, moteurs as MT, musique as MU, registre as J
from xiii.francais import plat
rates = []
def dire(ok, t, d=""): print(("OK        " if ok else "ÉCHEC     ") + "Musique : " + t + ("" if ok else " %r" % (d,)), flush=True); ok or rates.append(t)
def leve(f, *a, **k):
    try: f(*a, **k); return ""
    except (ValueError, OSError) as e: return str(e)
def sonde(f): w = wave.open(f); n = w.getnframes(); b = w.readframes(n); return {"s": round(n / w.getframerate(), 1), "hz": w.getframerate(), "voies": w.getnchannels(), "b": b}
if REEL:
    import numpy as np
    def ecouter(f):
        x = sonde(f); a = np.frombuffer(x["b"], "<i2").astype(float).reshape(-1, x["voies"]).mean(1); T = np.array_split(a, 24); r = [round(float(np.sqrt((t ** 2).mean())) / 327.68, 1) for t in T]; s = np.abs(np.fft.rfft(a)) ** 2; q = np.fft.rfftfreq(len(a), 1 / x["hz"]); b = [round(float(s[(q >= lo) & (q < hi)].sum() / s.sum()), 3) for lo, hi in ((20, 150), (150, 600), (600, 2500), (2500, 8000), (8000, 20000))]
        p = np.exp(np.log(s[(q > 100) & (q < 8000)] + 1e-9).mean()) / s[(q > 100) & (q < 8000)].mean(); print("   ", x["s"], "s ; niveau par tranche :", r, "; graves à aigus :", b, "; platitude (1 = souffle) : %.4f" % p); return x["s"], max(r), p
    for k in sys.argv[sys.argv.index("--reel") + 1:] or ["ace-leger"]:
        for d, s, p in (("calm ambient piano, soft pads, slow, documentary underscore, instrumental", 12, ""), ("french pop song, acoustic guitar, soft female vocals, 100 bpm", 16, "[Couplet]\nLa pluie tombe sur le plateau\nOn attend encore un nouveau mot\n[Refrain]\nEt tourne, tourne la caméra")):
            t0 = time.time(); f = MU.creer(d, s, p, modele=k, dire=lambda t: print("   ", t, flush=True) if "%" not in t else None); print(k, "en %d s" % (time.time() - t0), f); S, m, pl = ecouter(f); dire(abs(S - s) < 2.5 and m > 1 and pl < .3, "%s : un vrai morceau de la bonne durée" % k, (S, m, pl)); print(open(IM.journal()).read()[-1500:])
    sys.exit(bool(rates))

# --- le choix du modèle
mat = {"ram": 31, "avx2": True, "vram": 12, "gpu": "x", "coeurs": 4}; G.materiel = lambda: mat; IM.SANS_IMAGES = False; x = []
for v, r in ((12, 31), (6, 31), (0, 15), (0, 7.7), (0, 3.8)): mat.update(vram=v, ram=r); x.append(MU.choisir())
mat.update(vram=12, ram=31); dire(x == ["ace-xl", "ace", "ace-leger", "ace-leger", ""], "le modèle qui va à ce PC, jusqu'au T420", x)
dire({x["id"] for x in MT.liste("composer")} == set(MU.MODELES) and MT.liste("composer")[0]["id"] == "ace-xl" and MT._mieux("composer") == "ace-xl", "il se choisit comme les autres métiers"); MT.choisir("composer", "ace"); dire(MU.choisir() == "ace" and MT.exportable()["composer"] == {"musique": "ace"}, "le modèle choisi est gardé, et s'emporte dans « Mon GUSTAVE »"); MT.choisir("composer", "auto")
dire([bool(MU.refus(t)) for t in ("une chanson avec la voix de Johnny", "imite la voix d'Adele", "une chanson avec une voix grave", "un jingle de dix secondes")] == [True, True, False, False], "imiter la voix de quelqu'un est refusé, décrire une voix ne l'est pas")
V = ["Fais-moi une musique d'ambiance de 30 secondes", "écris une chanson sur la pluie", "Gustave, compose un générique pour mon émission", "il me faut une musique calme"]; N = ["mets une musique", "lance de la musique", "donne-moi des idées de musique pour mon film", "trouve une musique libre de droits", "fais une playlist", "crée un dossier Musique", "fais le montage de la musique"]
dire([MU.voulue(plat(t)) for t in V + N] == [True] * 4 + [False] * 7, "« fais une musique » compose, « mets une musique » non", [(t, MU.voulue(plat(t))) for t in V + N]); dire([MU.duree_dite(plat(t)) for t in ("de 30 secondes", "de deux minutes", "1 min 30 s", "courte")] == [30, 120, 90, 0], "la durée dite")
dire(MU.nettoyer("**Couplet 1**\nIl pleut\n\n(Refrain)\nEncore\n```") == "[Verse]\nIl pleut\n\n[Chorus]\nEncore", "les paroles passent au format du modèle", MU.nettoyer("**Couplet 1**\nIl pleut\n\n(Refrain)\nEncore"))

# --- composer
MU.preparer = lambda k, dire=None: "moteur"; MU.commande = lambda exe, k: [sys.executable, os.path.abspath(__file__), "--faux-moteur", str(IM.PORT)]; IM.PORT = 8994; os.makedirs(IM.DOSSIER, exist_ok=True); dits = []; f = MU.creer("calm piano", 20, "[Couplet]\nIl pleut", dire=dits.append, titre="Pluie"); T = [json.loads(l) for l in open(os.environ["TRACE"])]; s = sonde(f)
dire(s["hz"] == 48000 and s["voies"] == 2 and "Pluie" in os.path.basename(f) and os.path.basename(os.path.dirname(f)) == "GUSTAVE", "un .wav en 48 kHz, rangé à son nom", (f, s["hz"]))
dire([t["chemin"][-8:] for t in T] == ["/prepare", "generate"] and T[1]["caption"] == "calm piano, planned" and T[1]["audio_codes"] == "<1><2>" and T[1]["bpm"] == 92 and T[1]["inference_steps"] == 8 and T[1]["use_mp3"] is False, "d'abord la composition, puis le morceau", T[1]); dire(T[1]["lyrics"] == "[Verse]\nIl pleut" and T[1]["duration"] == 20, "les paroles et la durée demandées ne sont pas changées en route", T[1]); dire(dits == ["Je prépare le moteur", "Je compose", "Je compose", "Je joue le morceau"] or "Je joue le morceau" in dits, "il dit où il en est", dits)
MU.creer("NOPLAN drums", 10); T = [json.loads(l) for l in open(os.environ["TRACE"])]; dire(T[-1]["lyrics"] == "[Instrumental]" and T[-1]["caption"] == "NOPLAN drums", "sans plan, la description suffit ; sans paroles, c'est un instrumental", T[-1])
dire("journal" in leve(MU.creer, "BROKEN", 10), "moteur en panne : une erreur claire"); a = threading.Event(); threading.Timer(2, a.set).start(); t0 = time.time(); dire(leve(MU.creer, "SLOW", 10, arret=a) == "arrêté" and time.time() - t0 < 12, "« Arrêter » l'arrête vraiment")

# --- dans la conversation
faits = []; rep = {"PAROLES": "[Couplet]\nIl pleut sur la ville\n[Refrain]\nEncore", "STYLE": "soft pop, piano."}
S = types.SimpleNamespace(d=types.SimpleNamespace(ecran=types.SimpleNamespace(etat=lambda t: None), arret=threading.Event()), dire=lambda t: t, suite=lambda r, t: t, note=lambda *a, **k: None, faire=lambda o, **k: faits.append((o, k)) or "Musique créée : /m/a.wav", _muet=lambda c, M: rep["PAROLES" if c is MU.PAROLES else "STYLE"])
r = MJ.Majordome.g_musique(S, "Écris une chanson sur la pluie", plat("Écris une chanson sur la pluie")); dire(faits[-1][0] == "creer_musique" and faits[-1][1]["paroles"].startswith("[Verse]") and faits[-1][1]["duree"] == 90 and "**Refrain**" in r, "« écris une chanson » : paroles neuves, puis le morceau", (faits, r))
MJ.Majordome.g_musique(S, "Fais une musique d'ambiance de 20 secondes", plat("Fais une musique d'ambiance de 20 secondes")); dire(faits[-1][1] == {"description": "soft pop, piano", "duree": 20}, "« musique d'ambiance » : un instrumental", faits[-1])
m = J.MONTRE.match("Musique créée : " + f); dire(m and D.genre_de(m.group(1)) == "son" and D._montrer([{"role": "tool", "content": "Musique créée : " + f}])[0]["t"] == "son", "elle s'écoute dans la conversation")
print("%d raté(s)" % len(rates)); sys.exit(bool(rates))
