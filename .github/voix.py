import glob, json, os, sys, tarfile, time, urllib.request, wave
import numpy as np, sherpa_onnx as S
GH = "https://github.com/k2-fsa/sherpa-onnx/releases/download/"; os.makedirs("sons", exist_ok=True)
def prendre(u, d):
    f = d + ".tar.bz2"; t = time.time(); urllib.request.urlretrieve(u, f); print("pris", u.split("/")[-1], os.path.getsize(f), round(time.time() - t), "s", flush=True)
    with tarfile.open(f) as z: z.extractall(d, filter="data")
un = lambda d, *m: next((f for x in m for f in sorted(glob.glob(d + "/**/" + x, recursive=True))), "")
def ecrire(n, a, hz):
    a = np.asarray(a, dtype=np.float32)
    with wave.open("sons/%s.wav" % n, "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(hz); w.writeframes((np.clip(a, -1, 1) * 32767).astype("<i2").tobytes())
for depot in ("Duf-1/pocket-tts-sherpa-onnx", "zephxs/pocket-tts-onnx-fr-6l"):
    try:
        for x in json.load(urllib.request.urlopen("https://huggingface.co/api/models/%s/tree/main?recursive=true" % depot)): print(depot, x["path"], x.get("size"), (x.get("lfs") or {}).get("oid"))
        print("revision", json.load(urllib.request.urlopen("https://huggingface.co/api/models/" + depot))["sha"])
    except Exception as e: print(depot, e)
prendre(GH + "tts-models/vits-piper-fr_FR-siwis-medium.tar.bz2", "siwis"); prendre(GH + "tts-models/vits-piper-fr_FR-upmc-medium.tar.bz2", "upmc"); prendre(GH + "asr-models/sherpa-onnx-whisper-small.tar.bz2", "whisper")
urllib.request.urlretrieve(GH + "speaker-recongition-models/3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx", "qui.onnx")
def piper(d): return S.OfflineTts(S.OfflineTtsConfig(model=S.OfflineTtsModelConfig(num_threads=2, vits=S.OfflineTtsVitsModelConfig(model=un(d, "*.onnx"), lexicon="", tokens=un(d, "tokens.txt"), data_dir=un(d, "espeak-ng-data")))))
REF = "Bonjour, je lis ce texte avec ma voix de tous les jours. Hier, nous avons tourné trois scènes au bord du lac, et la lumière était parfaite jusqu'au soir."
R = {"siwis": piper("siwis").generate(REF, sid=0), "pierre": piper("upmc").generate(REF, sid=1)}
for k, a in R.items(): ecrire("ref-" + k, a.samples, a.sample_rate)
O = S.OfflineRecognizer.from_whisper(encoder=un("whisper", "small-encoder.int8.onnx"), decoder=un("whisper", "small-decoder.int8.onnx"), tokens=un("whisper", "small-tokens.txt"), language="fr", num_threads=4)
def ecouter(a, hz): s = O.create_stream(); s.accept_waveform(hz, np.asarray(a, dtype=np.float32)); O.decode_stream(s); return s.result.text.strip()
Q = S.SpeakerEmbeddingExtractor(S.SpeakerEmbeddingExtractorConfig(model="qui.onnx"))
def qui(a, hz): s = Q.create_stream(); s.accept_waveform(hz, np.asarray(a, dtype=np.float32)); s.input_finished(); v = np.array(Q.compute(s)); return v / np.linalg.norm(v)
V = {k: qui(a.samples, a.sample_rate) for k, a in R.items()}; print("siwis contre pierre : %.2f" % (V["siwis"] @ V["pierre"]))
T = ["Bonjour, je suis Gustave. Ta journée est prête, et il me reste une question sur l'interview de mardi.", "Le premier plan se tourne à huit heures trente, devant la mairie.", "D'accord.", "Pense à prendre deux batteries de plus, il fera froid, et les optiques longues pour la foule sur le quai."]
for nom, u in (("duf", "https://huggingface.co/Duf-1/pocket-tts-sherpa-onnx/resolve/main/pocket-french-int8.tar.bz2"), ("zeph", "https://huggingface.co/zephxs/pocket-tts-onnx-fr-6l/resolve/main/pocket-fr-6l-int8.tar.bz2")):
    try:
        prendre(u, nom); print([(f, os.path.getsize(f)) for f in glob.glob(nom + "/**/*.*", recursive=True) if os.path.isfile(f)]); print(open(un(nom, "pocket.json", "bundle.json")).read()[:1500])
        t = time.time(); M = S.OfflineTts(S.OfflineTtsConfig(model=S.OfflineTtsModelConfig(num_threads=4, pocket=S.OfflineTtsPocketModelConfig(lm_flow=un(nom, "lm_flow*.onnx"), lm_main=un(nom, "lm_main*.onnx"), encoder=un(nom, "encoder*.onnx"), decoder=un(nom, "decoder*.onnx"), text_conditioner=un(nom, "text_conditioner*.onnx"), vocab_json=un(nom, "vocab.json"), token_scores_json=un(nom, "token_scores.json"))))); print(nom, "chargé", round(time.time() - t, 1))
        for v, a in R.items():
            for pas in (1, 2, 5):
                for i, x in enumerate(T):
                    g = S.GenerationConfig(); g.reference_audio = a.samples; g.reference_sample_rate = a.sample_rate; g.num_steps = pas; t = time.time(); r = M.generate(x, g); d = time.time() - t; s = len(r.samples) / r.sample_rate; ecrire("%s-%s-%d-%d" % (nom, v, pas, i), r.samples, r.sample_rate); z = qui(r.samples, r.sample_rate); print("%s %s pas%d %.1fs son %.1fs x%.2f  ressemble %.2f autre %.2f | %s" % (nom, v, pas, d, s, s / d, z @ V[v], z @ V["pierre" if v == "siwis" else "siwis"], ecouter(r.samples, r.sample_rate)), flush=True)
    except Exception as e: print(nom, "ÉCHEC", repr(e), flush=True)
