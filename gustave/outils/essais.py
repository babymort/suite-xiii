#!/usr/bin/env python3
# GUSTAVE — essais de la mise à jour, sans réseau : vraie signature, vrais fichiers, vrai lanceur. Même essai sur Windows, macOS et Linux.
#   python3 gustave/outils/essais.py        (« OK … » ou « ÉCHEC … » par ligne ; code de sortie 1 s'il y a un échec)
import base64, hashlib, json, os, re, shutil, subprocess, sys, tempfile, time
ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); POSTE = os.path.join(ICI, "poste"); sys.path[:0] = [POSTE, os.path.join(ICI, "outils")]; sys.dont_write_bytecode = True
import signature as S, miseajour as M, assembler as A
for s in (sys.stdout, sys.stderr): s.reconfigure(encoding="utf-8")
rates = []
def dire(ok, t): print(("OK        " if ok else "ÉCHEC     ") + t, flush=True); ok or rates.append(t)

# --- signer, pour les essais seulement (RFC 8032)
def _octets(p): z = pow(p[2], -1, S.P); x, y = p[0] * z % S.P, p[1] * z % S.P; return (y | (x & 1) << 255).to_bytes(32, "little")
def _secret(g): h = hashlib.sha512(g).digest(); return (int.from_bytes(h[:32], "little") & ((1 << 254) - 8)) | (1 << 254), h[32:]
def publique(g): return _octets(S._fois(_secret(g)[0], S._g))
def signer(g, m):
    a, pre = _secret(g); r = int.from_bytes(hashlib.sha512(pre + m).digest(), "little") % S.L; R = _octets(S._fois(r, S._g))
    return R + ((r + int.from_bytes(hashlib.sha512(R + publique(g) + m).digest(), "little") * a) % S.L).to_bytes(32, "little")

# --- signature : exemples officiels de la norme, puis falsifications
OFFICIELS = [("d75a980182b10ab7d54bfed3c964073a0ee172f3daa62325af021a68f707511a", "", "e5564300c360ac729086e2cc806e828a84877f1eb8e5d974d873e065224901555fb8821590a33bacc61e39701cf9b46bd25bf5f0595bbe24655141438e7a100b"),
             ("3d4017c3e843895a92b70aa74d1b7ebc9c982ccf2ec4968cc0cd55f12af4660c", "72", "92a009a9f0d4cab8720e820b5f642540a2b27b5416503f8fb3762223ebdb69da085ac1e43e15996e458f3613d0f11d8c387b2eaeb4302aeeb00d291612bb0c00"),
             ("fc51cd8e6218a1a38da47ed00230f0580816ed13ba3303ac5deb911548908025", "af82", "6291d657deec24024827e69c3abe01a30ce548a284743a445e3680d7db5ac3ac18ff9b538d16f290ae67f760984dc6594a7c15e9716ed28dc027beceea1ec40a")]
B = bytes.fromhex; dire(all(S.valide(B(k), B(m), B(s)) for k, m, s in OFFICIELS), "Signature : les exemples officiels de la norme passent")
k, m, s = map(B, OFFICIELS[2])
dire(not any([S.valide(k, m + b"x", s), S.valide(k, m, s[:-1] + b"\x0b"), S.valide(k, m, b"\0" * 64), S.valide(B(OFFICIELS[0][0]), m, s), S.valide(k, m, s[:32] + (int.from_bytes(s[32:], "little") + S.L).to_bytes(32, "little")),
              S.valide((1).to_bytes(32, "little"), m, (1).to_bytes(32, "little") + b"\0" * 32), S.valide(k, m, s[:63])]), "Signature : texte, signature ou clé modifiés, clé sans valeur, tout est refusé")
G1 = b"cle-d-essai-numero-un-----------"; CLE = publique(G1); G2 = b"autre-cle-qui-n-est-pas-la-notre"
if shutil.which("openssl"):
    d = tempfile.mkdtemp(); f = lambda n: os.path.join(d, n)
    if not subprocess.run(["openssl", "genpkey", "-algorithm", "ed25519", "-out", f("k")], capture_output=True).returncode:
        open(f("m"), "wb").write(b"liste"); subprocess.run(["openssl", "pkeyutl", "-sign", "-rawin", "-inkey", f("k"), "-in", f("m"), "-out", f("s")], capture_output=True)
        pub = subprocess.run(["openssl", "pkey", "-in", f("k"), "-pubout"], capture_output=True, text=True).stdout
        if os.path.exists(f("s")): dire(S.valide(S.lire_cle(pub), b"liste", open(f("s"), "rb").read()), "Signature : celle faite par OpenSSL (l'outil de GitHub) est reconnue")

# --- un faux dépôt, dont on fabrique les versions
class Depot:
    def __init__(self): self.f, self.lus = {}, []
    def version(self, n, cle=G1, change=None, sans=(), **plus):
        F = {os.path.relpath(os.path.join(d, x), POSTE).replace(os.sep, "/"): open(os.path.join(d, x), "rb").read() for d, _s, L in os.walk(POSTE) if "__pycache__" not in d for x in L}
        F.update(change or {}); [F.pop(x) for x in sans]
        m = json.dumps(dict({"nom": "GUSTAVE", "version": "0.%d" % n, "numero": n, "fichiers": {k: [hashlib.sha256(v).hexdigest(), len(v)] for k, v in F.items()}}, **plus)).encode()
        self.f = {"poste/" + k: v for k, v in F.items()}; self.f["manifeste.json"] = m; self.f["manifeste.json.sig"] = base64.b64encode(signer(cle, m)); return self
    def __call__(self, nom, maxi=1 << 30):
        self.lus.append(nom)
        if nom not in self.f: raise FileNotFoundError(nom)
        return self.f[nom]
D = Depot(); base = tempfile.mkdtemp(prefix="gustave é ")                    # espace et accent dans le chemin, comme chez les gens
def essai(): 
    try: m = M.chercher(base, D, CLE); return ("installee", M.installer(m, base, D)) if m else ("a_jour", "")
    except M.Attente as x: return "attente", str(x)
    except M.Refus as x: return "refus", str(x)
E = lambda: M.etat(base)

r = D.version(1) and essai(); dire(r == ("installee", "0.1") and E()["a_confirmer"], "Première version : installée après contrôle %s" % (r if r[0] != "installee" else "")); M.confirmer(base)
D.lus.clear(); dire(essai() == ("a_jour", "") and len(D.lus) == 2, "Déjà à jour : deux petites lectures, rien d'autre")
D.version(2, change={"xiii/francais.py": open(POSTE + "/xiii/francais.py", "rb").read() + b"\n# mieux\n"}); D.lus.clear(); r = essai()
dire(r == ("installee", "0.2") and [x for x in D.lus if x.startswith("poste/")] == ["poste/xiii/francais.py"], "Amélioration : seul le fichier changé est téléchargé"); M.confirmer(base)
dire(E()["precedente"] == 1 and os.path.isdir(M.chemin_version(base, 1)), "L'ancienne version est gardée en secours")
D.version(1); dire(essai() == ("a_jour", ""), "Ancienne version signée reproposée : ignorée, jamais de retour en arrière forcé")
def refus(t, quoi="refus"): r = essai(); dire(r[0] == quoi and E()["numero"] == 2 and not os.path.exists(os.path.join(base, "versions", ".neuf")), t + " : " + ("on attend" if quoi == "attente" else "refusé") + ", rien ne change" + ("" if r[0] == quoi else " %r" % (r,)))
D.version(3, cle=G2); refus("Version signée par quelqu'un d'autre")
D.version(3); D.f["manifeste.json"] = D.f["manifeste.json"].replace(b'"0.3"', b'"0.4"'); refus("Liste de fichiers retouchée après signature")
D.version(3, change={"xiii/francais.py": b"x = 1\n"}); D.f["poste/xiii/francais.py"] = b"x = 2\n"; refus("Fichier remplacé en route")
D.version(3); del D.f["manifeste.json.sig"]; refus("Version pas encore signée", "attente")
# une nouvelle version en plein essais n'empêche pas d'installer la dernière signée
class Passe(Depot):
    sha = "neuf"
    def signes(self): return ["casse", "bon"]
    def __call__(self, nom, maxi=1 << 30):
        if nom == "manifeste.json.sig" and self.sha != "bon": raise FileNotFoundError(nom)
        return Depot.__call__(self, nom, maxi)
P = Passe(); P.version(2); vide = tempfile.mkdtemp(prefix="gustave vide "); m = M.chercher(vide, P, CLE); dire(m and m["numero"] == 2 and P.sha == "bon", "Installation pendant les essais d'une nouvelle version : la dernière version signée est prise")
P.sha = "neuf"
try: M.chercher(base, P, CLE); ok = False
except M.Attente: ok = P.sha == "neuf"
dire(ok, "Déjà à cette version : on attend la suivante, sans rien réinstaller")
class Croise(Passe):                                                   # la signature de la version d'avant posée à côté d'une liste plus récente, comme le 1er janvier 2027
    def __call__(self, nom, maxi=1 << 30):
        b = Depot.__call__(self, nom, maxi); return b.replace(b'"0.2"', b'"0.3"') if nom == "manifeste.json" and self.sha != "bon" else b
P = Croise(); P.version(2); vide = tempfile.mkdtemp(prefix="gustave vide "); m = M.chercher(vide, P, CLE); dire(m and m["numero"] == 2 and P.sha == "bon", "Signature en retard d'une version : la dernière version vraiment signée est prise")
P.sha = "neuf"
try: M.chercher(base, P, CLE); ok = False
except M.Refus: ok = True
dire(ok, "et celle qui ne correspond pas n'est jamais installée")
D.version(3, change={"xiii/neuf.py": b"#"}); del D.f["poste/xiii/neuf.py"]; refus("Fichier manquant sur GitHub", "attente")
for n in ("../dehors.py", "/etc/x", "C:/x.py", "a\\b.py", "xiii/../../x", "xiii/con.py", ".cache/x", "xiii/x.", "Demarrer.py"): D.version(3, change={n: b"x"}); refus("Nom de fichier piégé « %s »" % n)
try: M.liste_signee(D, None); ok = False
except M.Attente: ok = True
dire(ok, "Sans clé publique posée, aucune mise à jour n'est acceptée")
# GitHub refuse une lecture sur plusieurs centaines (429, vu le 02/01/2027) : on patiente, puis on reprend où on en était
import io, urllib.error
reseau, pauses, M.PAUSE, coups = M.urllib.request.urlopen, [], lambda s: pauses.append(s), [0]
def freine(n, **h):
    def f(*a, **k):
        coups[0] += 1
        if coups[0] <= n: raise urllib.error.HTTPError("u", 429, "Too Many Requests", h, None)
        return io.BytesIO(b"bon")
    coups[0] = 0; pauses.clear(); M.urllib.request.urlopen = f
freine(3); ok = M.GitHub("beta")._lire("https://x", 99) == b"bon" and pauses == [2, 4, 8]; freine(1, **{"Retry-After": "7"}); ok = ok and M.GitHub("beta")._lire("https://x", 99) == b"bon" and pauses == [7]; freine(99)
try: M.GitHub("beta")._lire("https://x", 99); ok = False
except M.Attente as x: ok = ok and "très demandé" in str(x) and len(pauses) == 4
dire(ok, "GitHub freine : il patiente et réessaie, puis le dit sans rien casser"); M.urllib.request.urlopen, M.PAUSE = reseau, time.sleep
D.version(3, change={"xiii/un_neuf.py": b"# 1", "xiii/zz_neuf.py": b"# 2"}); z = D.f.pop("poste/xiii/zz_neuf.py"); ok = essai()[0] == "attente"; D.f["poste/xiii/zz_neuf.py"] = z; D.lus.clear(); m = M.chercher(base, D, CLE)
garde_ = os.path.isdir(os.path.join(base, "versions", ".recus")); vrai_ = M.controler; M.controler = lambda d, delai=90: "essai"
try: M.installer(m, base, D)
except M.Refus: pass
M.controler = vrai_; e_ = E(); e_["refusees"] = []; M.ecrire_json(os.path.join(base, "etat.json"), e_)
dire(ok and garde_ and "poste/xiii/un_neuf.py" not in D.lus and "poste/xiii/zz_neuf.py" in D.lus and not os.path.exists(os.path.join(base, "versions", ".recus")), "Mise à jour coupée : elle reprend sans retélécharger ce qui était arrivé")
D.version(3, change={"xiii/cerveau.py": b"import module_qui_n_existe_pas\n"}); refus("Version qui ne se charge pas sur cette machine"); D.lus.clear()
dire(essai() == ("a_jour", ""), "Cette version n'est plus proposée ensuite")

# --- le vrai lanceur, avec de vraies pannes après installation
shutil.copy(os.path.join(ICI, "lanceur.py"), base); L = os.path.join(base, "lanceur.py")
def lancer(fin, delai=60, **env):
    p = subprocess.Popen([sys.executable, "-I", "-B", L], env=dict(os.environ, GUSTAVE_ATTENTE="9999", GUSTAVE_SANS_MOTEUR="1", **env), stderr=subprocess.DEVNULL); t = time.time()
    while time.time() - t < delai and p.poll() is None and not fin(): time.sleep(0.2)
    vivant = p.poll() is None and fin(); p.kill(); p.wait(); time.sleep(1.5); return vivant
TEMOIN = os.path.join(base, "temoin")
DEM = open(POSTE + "/demarrer.py", "rb").read()
D.version(4); r = essai(); dire(r[0] == "installee" and lancer(lambda: not E().get("a_confirmer"), GUSTAVE_SAIN="1") and E()["numero"] == 4, "Lanceur : la nouvelle version tourne, se déclare en bonne santé, est gardée")
D.version(5, change={"demarrer.py": DEM.replace(b"def service():", b"def service():\n    raise SystemExit(3)\ndef _x():")}); r = essai()
dire(r[0] == "installee" and lancer(lambda: E()["numero"] == 4) and 5 in E()["refusees"] and E()["version"] == "0.4", "Lanceur : la nouvelle version tombe au démarrage, retour à la précédente")
D.version(6, change={"demarrer.py": DEM.replace(b"def service():", b"def service():\n    time.sleep(999)\ndef _x():")}); r = essai()
dire(r[0] == "installee" and lancer(lambda: E()["numero"] == 4, GUSTAVE_DELAI="3") and 6 in E()["refusees"], "Lanceur : la nouvelle version se fige, retour à la précédente")
D.version(7, change={"demarrer.py": DEM.replace(b"        time.sleep(1)\n", b"        time.sleep(0.2); open(os.path.join(M.dossier(), 'temoin'), 'a').write('.')\n")}); r = essai(); lancer(lambda: os.path.exists(TEMOIN) and not E().get("a_confirmer"), GUSTAVE_SAIN="1")
n = os.path.getsize(TEMOIN); time.sleep(1.5); dire(n > 0 and os.path.getsize(TEMOIN) == n, "Lanceur tué d'un coup : la version s'arrête avec lui, rien ne reste en arrière-plan")
os.remove(os.path.join(base, "etat.json")); dire(lancer(lambda: E().get("numero") == 7, GUSTAVE_SAIN="1"), "Lanceur : fichier d'état perdu, il repart sur la dernière version saine")

# --- chercher sans poser, puis poser, puis revenir : ce que commande la page « Version et mise à jour »
n0 = E()["numero"]; D.version(n0 + 1); D.f["version.json"] = json.dumps({"nouveautes": [{"version": "0.%d" % (n0 + 1), "date": "2026-12-26", "lignes": ["Du  neuf\n<b>"]}, "x"]}).encode(); r = M.passage(False, base, D, CLE)
dire(r == ("dispo", "0.%d" % (n0 + 1)) and E()["numero"] == n0 and E()["proposee"]["numero"] == n0 + 1 and E()["nouveautes"] == [{"version": "0.%d" % (n0 + 1), "date": "2026-12-26", "lignes": ["Du neuf <b>"]}] and M.SUIVI["etape"] == "", "Chercher : la version est annoncée avec ses nouveautés, rien n'est installé %r" % (r,))
r = M.passage(True, base, D, CLE); dire(r[0] == "installee" and E()["numero"] == n0 + 1 and not E()["proposee"] and E()["derniere_recherche"]["resultat"] == "installee" and M.SUIVI["etape"] == "relance", "Installer : elle prend la place %r" % (r,)); M.confirmer(base)
v = M.revenir(base); r = M.passage(False, base, D, CLE); dire(E()["numero"] == n0 and r == ("a_jour", "") and v == E()["version"], "Revenir : la précédente reprend la main, l'autre n'est plus proposée %r" % (r,)); D.version(n0 + 2); dire(M.passage(False, base, D, CLE)[0] == "dispo", "La suivante, si")
try: M.revenir(base); ok = False
except M.Refus: ok = True
dire(ok, "Sans version de secours, revenir est refusé")
D.f.pop("version.json", None); D.version(n0 + 2, cle=G2); r = M.passage(False, base, D, CLE); dire(r[0] == "refus" and not E()["proposee"], "Une version mal signée n'est jamais proposée %r" % (r,))

I = "".join(open(os.path.join(ICI, d, f), encoding="utf-8", errors="replace").read() for d in ("installer", "outils") if os.path.isdir(os.path.join(ICI, d)) for f in os.listdir(os.path.join(ICI, d)) if f.endswith((".cmd", ".ps1", ".sh", ".command", ".txt"))); F = {x for l in I.split("\n") if "miseajour as M" in l for x in re.findall(r"\bM\.(\w+)\(", l)}
dire(F and all(hasattr(M, x) for x in F), "Installateurs : tout ce qu'ils appellent dans miseajour.py existe toujours %r" % sorted(F))
D.version(n0 + 2); r = M.une_fois(base, D, CLE); dire(r[0] == "installee" and E()["numero"] == n0 + 2, "Installateurs : une_fois() pose la version %r" % (r,)); M.confirmer(base)

# --- ce que le dépôt contient vraiment
mf = json.load(open(os.path.join(ICI, "manifeste.json"), encoding="utf-8")); v = json.load(open(os.path.join(ICI, "version.json"), encoding="utf-8"))
dire(mf["fichiers"] == A.fichiers() and v["version"] == mf["version"], "Dépôt : la liste des fichiers correspond aux fichiers (sinon, relancer assembler.py)")
k = M.notre_cle(); dire(bool(k and S._point(k)), "Dépôt : la clé publique posée se lit et c'est une vraie clé")
dire(all(M.NOM.fullmatch(n) and not M.RESERVES.search(n) for n in mf["fichiers"]), "Dépôt : tous les noms de fichiers passent partout")
sig = os.path.join(ICI, "manifeste.json.sig")
if os.path.exists(sig): dire(S.valide(M.notre_cle() or b"", open(os.path.join(ICI, "manifeste.json"), "rb").read(), base64.b64decode(open(sig).read())), "Dépôt : la signature en place est bonne")
shutil.rmtree(base, ignore_errors=True)
print("\n%s" % ("Tout est bon" if not rates else "%d ÉCHEC(S)" % len(rates))); sys.exit(bool(rates))
