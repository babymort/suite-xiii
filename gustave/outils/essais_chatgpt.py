# OS XIII — ChatGPT avec les outils de GUSTAVE (ID9) : il lit, agit derrière les mêmes cartes, n'a rien d'autre du PC, et GUSTAVE reprend quand il est coupé.
#   python3 tests/avec_chatgpt.py            avec un faux « codex » qui passe par le vrai relais d'outils
#   python3 tests/avec_chatgpt.py --vrai P   avec le programme officiel P, devant un faux serveur d'OpenAI : aucun compte, rien ne sort
# Application développée par Matthieu Lamotte.
import http.server, json, os, sys, tempfile, threading
H = os.environ["HOME"] = os.environ["USERPROFILE"] = os.path.realpath(tempfile.mkdtemp()); [os.environ.pop(k, None) for k in ("XDG_CONFIG_HOME", "XDG_DATA_HOME", "OPENAI_API_KEY")]; ICI = os.path.dirname(os.path.abspath(__file__))
VRAI = os.path.abspath(sys.argv[sys.argv.index("--vrai") + 1]) if "--vrai" in sys.argv else ""; P_ = [x for x in sys.argv[1:] if os.path.isdir(x)] or [os.path.join(os.path.dirname(ICI), "config/includes.chroot/usr/lib/xiii")]
sys.path[:0] = [*map(os.path.abspath, P_), ICI]; sys.dont_write_bytecode = True
for s in (sys.stdout, sys.stderr): s.reconfigure(encoding="utf-8")
if sys.platform == "win32": import gustave_windows; gustave_windows.brancher(maison=H); H = os.path.expanduser("~")
from xiii import cerveau as C, equipe as EQ, francais as F, gustave as G, registre as J, renfort as RF
rates = []
def dire(ok, t, d=""): print(("OK        " if ok else "ÉCHEC     ") + "ChatGPT : " + t + ("" if ok else "  → %r" % (d,)), flush=True); ok or rates.append(t)
F.connu = lambda n, _c=F.connu: os.path.join(H, n)
SCENE = os.environ["CODEX_SCENE"] = os.path.join(H, "scene.json"); W_ = sys.platform == "win32"; L_ = os.path.join(H, "codex.cmd" if W_ else "codex"); open(L_, "w").write(("@\"%s\" \"%s\" %%*\r\n" if W_ else "#!/bin/sh\nexec %s %s \"$@\"\n") % (sys.executable, os.path.join(ICI, "faux_codex.py"))); os.chmod(L_, 0o755)
RF.programme = lambda k: (VRAI or L_) if k == "chatgpt" else None; G.notifier = lambda *a: None; G.pret = lambda: True; G.regler(renfort_ia=["chatgpt"], effort="moyen", web="non"); G.ecrire_etat(actif="mini", etape="pret", nom="Rapide")
os.makedirs(H + "/Documents", exist_ok=True); open(H + "/Documents/notes.txt", "w", encoding="utf-8").write("Le tournage commence le 12 janvier à Lyon.")
class E:
    voix = False
    def __init__(self, ok=True): self.R, self.O, self.A, self.ok = [], [], [], ok
    def reponse(self, t): self.R.append(t)
    def outil(self, t): self.O.append(t)
    def autoriser(self, t): self.A.append(t); return self.ok
    def plan(self, L): pass
    def choisir(self, q, L): return L[0]
    def flux(self, t): pass
    etat = flux
    def resultat(self, *a): pass
def conv(ok=True): e = E(ok); d = C.Dialogue(e); d.equipe = [{"id": "chatgpt", "on": True, "passe": "auto"}, {"id": "gustave", "on": True, "passe": "auto"}]; return e, d
CREE = ["creer_dossier", {"dossier": "~/Documents/Tournage"}]; LIT = ["lire_fichier", {"fichier": "~/Documents/notes.txt"}]
if VRAI:
    RECU = []
    class S(http.server.BaseHTTPRequestHandler):
        def log_message(self, *_a): pass
        def do_GET(self): self.send_response(404); self.end_headers()
        def do_POST(self):
            RECU.append(json.loads(self.rfile.read(int(self.headers["Content-Length"])))); n = len(RECU); ev = lambda t, **k: ("event: %s\ndata: %s\n\n" % (t, json.dumps(dict(k, type=t)))).encode()
            js = lambda o: {"type": "custom_tool_call", "id": "f%d" % n, "call_id": "c%d" % n, "name": "exec", "namespace": "functions", "input": '// @exec: {"yield_time_ms": 600000}\nconst r = await tools.mcp__gustave__%s(%s); text(r.content[0].text);' % (o[0], json.dumps(o[1]))}
            it = js(LIT) if n == 1 else js(CREE) if n == 2 else {"type": "message", "id": "m", "role": "assistant", "content": [{"type": "output_text", "text": "Le 12 janvier. Le dossier est prêt."}]}
            b = ev("response.created", response={"id": "r"}) + ev("response.output_item.done", item=it) + ev("response.completed", response={"id": "r", "usage": {"input_tokens": 1, "output_tokens": 1, "total_tokens": 2, "input_tokens_details": None, "output_tokens_details": None}})
            self.send_response(200); self.send_header("Content-Type", "text/event-stream"); self.send_header("Content-Length", str(len(b))); self.end_headers(); self.wfile.write(b)
    s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), S); threading.Thread(target=s.serve_forever, daemon=True).start(); os.environ["CLE_ESSAI"] = "x"; os.environ.update(NO_PROXY="127.0.0.1", no_proxy="127.0.0.1")
    vraie = RF._commande
    def _c(*a, **k): c, f = vraie(*a, **k); return c[:-1] + ["-c", 'model_provider="faux"', "-c", 'model_providers.faux={name="faux",base_url="http://127.0.0.1:%d/v1",env_key="CLE_ESSAI",wire_api="responses"}' % s.server_port, "-"], f
    RF._commande = _c; e, d = conv(); d.demander("Quand commence mon tournage ? Fais-moi un dossier."); T = json.dumps(RECU, ensure_ascii=False)
    dire(e.R == ["Le 12 janvier. Le dossier est prêt."] and os.path.isdir(H + "/Documents/Tournage") and e.A == ["Créer le dossier Documents/Tournage"], "le vrai programme lit, crée le dossier derrière sa carte, et répond", (e.R, e.A, e.O)); dire("12 janvier à Lyon" in json.dumps(RECU[1], ensure_ascii=False), "le résultat de l'outil lui revient"); dire("mcp__gustave__NOM" in T and "creer_document" in T, "il connaît le nom des outils")
    print("\n%d raté(s)" % len(rates)); sys.exit(bool(rates))
def jouer(d, q, *S): json.dump(list(S), open(SCENE, "w", encoding="utf-8")); d.demander(q); return json.load(open(SCENE + ".vu", encoding="utf-8"))

e, d = conv(); v = jouer(d, "Quand commence mon tournage ? Fais-moi un dossier.", LIT, CREE, "Le 12 janvier. Le dossier est prêt."); dire(e.R == ["Le 12 janvier. Le dossier est prêt."] and os.path.isdir(H + "/Documents/Tournage") and "12 janvier" in json.dumps(v["outils"], ensure_ascii=False), "il lit, agit et répond", (e.R, e.O, v["outils"]))
dire(e.A == ["Créer le dossier Documents/Tournage"] and any("Tournage" in x["phrase"] for x in J.lire(n=5)), "ses changements passent par la même carte et le même journal", e.A); dire("creer_document" in v["noms"] and "grande_ia" not in v["noms"] and v["decouvre"] == -32601, "il reçoit les outils de GUSTAVE", v["noms"][:6])
dire(v["reglages"]["default_tools_approval_mode"] == "approve" and v["reglages"]["env_vars"] == ["GUSTAVE_RELAIS"] and "shell_tool" in v["args"] and 'approval_policy="never"' in v["args"] and "read-only" in v["args"] and "--ignore-user-config" in v["args"], "et rien d'autre : ni commande, ni réglage de ce PC", v["args"]); dire(not any(":" in x and len(x) > 36 and x.split(":")[0].isdigit() for x in v["args"]) and "GUSTAVE_RELAIS\":" not in json.dumps(v["args"]), "le mot de passe du moment n'est pas dans les arguments")
v = jouer(d, "Et à quel endroit ?", "À Lyon."); dire(e.R[-1] == "À Lyon." and "Quand commence mon tournage" in v["q"] and d.messages[-1].get("renfort") == "chatgpt", "au message suivant, il a toute la conversation", v["q"][-400:])
e, d = conv(False); v = jouer(d, "Crée le dossier Refus", ["creer_dossier", {"dossier": "~/Documents/Refus"}], "D'accord."); dire(not os.path.exists(H + "/Documents/Refus") and "refusé" in json.dumps(v["outils"], ensure_ascii=False), "un refus est un refus", v["outils"])
pris = []; C.Dialogue.appeler = lambda self, L, *a, **k: pris.append(L) or {"role": "assistant", "content": "GUSTAVE prend la suite."}
e, d = conv(); jouer(d, "Range mon tournage et fais un compte rendu détaillé de la semaine", ["creer_dossier", {"dossier": "~/Documents/Suite"}], "LIMITE"); dire("ChatGPT" in d.relais and "Suite" in d.relais and d.relais_de == "chatgpt" and "Claude" not in d.relais and bool(RF.repos("chatgpt")), "coupé par sa limite : GUSTAVE sait ce qui est déjà fait", (d.relais, e.R)); RF._noter("chatgpt", 0)
e, d = conv(); json.dump([["commande", {}], "non"], open(SCENE, "w")); d.demander("Supprime tout ce qu'il y a dans mes documents et raconte-moi une longue histoire"); dire("non" not in e.R and os.path.exists(H + "/Documents/notes.txt"), "s'il tente une vraie commande, l'échange est coupé", (e.R, e.O)); RF._noter("chatgpt", 0)
b = {"geste": False, "fichiers": True, "projet": False, "dessin": False, "x": 1}; d.ecran.voix = False; dire(EQ.capable("chatgpt", b, d) and not EQ.capable("chatgpt", dict(b, projet=True), d) and not EQ.capable("gemini", b, d), "il peut s'occuper de tes fichiers ; un projet de code reste à Claude et ALPHA, Gemini n'agit pas")
print("\n%d raté(s)" % len(rates)); sys.exit(bool(rates))
