# OS XIII — les automatisations de la maison (PT2) : la phrase, ce qu'elle devient dans Home Assistant, ce qui reste allumé, et la page.
#   python3 tests/maison_auto.py [CHEMINS DU CERVEAU] [--vues=DOSSIER]
#   python3 tests/maison_auto.py --reel http://127.0.0.1:8123 JETON     le vrai Home Assistant, avec sa maison de démonstration (.github/workflows/maison.yml)
# Application développée par Matthieu Lamotte.
import datetime as dt, json, os, shutil, sys, tempfile, time
VRAI = os.path.expanduser("~"); H = os.environ["HOME"] = os.environ["USERPROFILE"] = os.path.realpath(tempfile.mkdtemp()); [os.environ.pop(k, None) for k in ("XDG_RUNTIME_DIR", "XDG_CONFIG_HOME", "XDG_DATA_HOME", "XDG_DOCUMENTS_DIR", "GUSTAVE_MODELES")]; os.environ.setdefault("PLAYWRIGHT_BROWSERS_PATH", os.path.join(os.environ.get("LOCALAPPDATA", VRAI), "ms-playwright") if sys.platform == "win32" else os.path.join(VRAI, ".cache/ms-playwright"))
ICI = [a for a in sys.argv[1:] if not a.startswith("--") and "--reel" not in sys.argv] or [os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "config/includes.chroot/usr/lib/xiii")]; sys.path[:0] = ICI; sys.dont_write_bytecode = True
if sys.platform == "win32": import gustave_windows; gustave_windows.brancher(maison=H)
for s in (sys.stdout, sys.stderr): s.reconfigure(encoding="utf-8")
from xiii import config
P_ = os.path.join(ICI[0], "../../share/xiii")
if os.path.isdir(P_): config.partage = lambda n: os.path.join(P_, n)
from xiii import connexions as X, gustave as G, maison_auto as A, page_locale as L
import http.server, threading, types, urllib.parse
rates = []
def dire(ok, t, d=""): print(("OK        " if ok else "ÉCHEC     ") + "Maison : " + t + ("" if ok else "  → %r" % (d,)), flush=True); ok or rates.append(t)
def leve(f, *a, **k):
    try: f(*a, **k); return ""
    except ValueError as e: return str(e)
def fin(): print("\n%d raté(s)" % len(rates)); sys.stdout.flush(); os._exit(bool(rates))
if "--reel" in sys.argv:
    u, j = sys.argv[sys.argv.index("--reel") + 1:][:2]; print("relié :", X.relier_maison(u, j)); E = A.entites(); print(sorted(e["id"] for e in E if e["g"] in A.AGIT + ("person",))[:60]); pris = [e for e in E if e["g"] == "light" and e["etat"] == "on"]; l = pris[0]; autre = next(e for e in E if e["g"] == "light" and e["id"] != l["id"])
    for t in ("Tous les soirs à 22 h, éteins %s" % l["nom"], "Au coucher du soleil, allume %s à 40 %%" % autre["nom"], "Quand je pars, éteins tout sauf %s" % autre["nom"], "Quand il n'y a plus personne, éteins toutes les lumières"):
        try: x = A.comprendre(t, E); print(A.dite(x)); A.creer(x); ok = ""
        except ValueError as e: ok = str(e)
        dire(not ok, t, ok)
    time.sleep(3); R = A.liste(); dire(len(R) == 4 and all(x["on"] for x in R), "les quatre sont dans Home Assistant, en marche", R)
    A.ordonner({"faire": "lancer", "id": R[0]["id"]}); time.sleep(3); e = next(y for y in A.entites() if y["id"] == l["id"]); dire(e["etat"] == "off", "« Essayer » éteint vraiment %s" % l["nom"], e["etat"]); A.ordonner({"faire": "pause", "id": R[0]["id"]}); time.sleep(1); dire(not A.liste()[0]["on"], "en pause")
    for x in R: A.ordonner({"faire": "effacer", "id": x["id"]})
    time.sleep(2); dire(A.liste() == [], "effacées", A.liste()); fin()
o = lambda i, n, e="off", **a: {"entity_id": i, "state": e, "attributes": dict({"friendly_name": n}, **a)}
ETATS = [o("light.salon", "Salon", "on"), o("light.cuisine", "Cuisine"), o("light.entree", "Entrée"), o("switch.nas", "NAS", "on"), o("switch.congelateur", "Congélateur", "on"), o("switch.box", "Box Internet", "on"), o("switch.lampe_bureau", "Lampe du bureau", "on"), o("media_player.tele", "Télé du salon", "playing"), o("cover.salon", "Volet du salon", "open"), o("cover.chambre", "Volet de la chambre", "open"), o("climate.chambre", "Chauffage chambre", "heat"), o("lock.porte", "Serrure porte d'entrée", "locked"),
    o("person.matthieu", "Matthieu", "home"), o("zone.home", "Maison", "1"), o("sun.sun", "Soleil", "above_horizon"), o("binary_sensor.porte_entree", "Porte d'entrée", device_class="door"), o("binary_sensor.couloir", "Détecteur couloir", device_class="motion"), o("sensor.temp_chambre", "Température chambre", "18.5", device_class="temperature", unit_of_measurement="°C"), o("automation.a_lui", "Faite à la main", "on", id="123")]; POSE = {}; VU = []
class H_(http.server.BaseHTTPRequestHandler):
    def log_message(self, *_a): pass
    def rendre(self, d, c=200): b = json.dumps(d).encode(); self.send_response(c); self.send_header("Content-Length", str(len(b))); self.end_headers(); self.wfile.write(b)
    def do_GET(self): self.rendre(ETATS + [o("automation." + i, r["alias"], "off" if r.get("_off") else "on", id=i, last_triggered=None) for i, r in POSE.items()] if self.path == "/api/states" else {"location_name": "Beynes"})
    def do_POST(self):
        d = json.loads(self.rfile.read(int(self.headers["Content-Length"]))); VU.append((self.path, d)); i = self.path.rsplit("/", 1)[1]
        if "/config/automation/" in self.path: POSE[i] = d
        elif i == "turn_off": POSE[d["entity_id"][11:]]["_off"] = True
        self.rendre({"result": "ok"})
    def do_DELETE(self): POSE.pop(self.path.rsplit("/", 1)[1], None); self.rendre({"result": "ok"})
s_ = http.server.ThreadingHTTPServer(("127.0.0.1", 0), H_); threading.Thread(target=s_.serve_forever, daemon=True).start()
class Ec:
    def __init__(self, ok=True): self.A, self.ok = [], ok
    def autoriser(self, t): self.A.append(t); return self.ok
d = lambda ok=True: types.SimpleNamespace(ecran=Ec(ok), lot="essai")
dire("Home Assistant" in (A.repondre(d(), "Quand je pars, éteins toutes les lumières") or "") and A.repondre(d(), "Quand je pars, éteins la discussion avec Paul") is None, "pas relié : il dit ce qu'il faut, et seulement pour la maison"); X.relier_maison("http://127.0.0.1:%d" % s_.server_port, "j" * 60); E = A.entites()
x = A.comprendre("Quand je pars, éteins tout sauf le NAS", E); r = x["regle"]; c = {i for a in r["action"] for i in a["target"]["entity_id"]}
dire(r["trigger"] == [{"platform": "state", "entity_id": "person.matthieu", "from": "home"}] and c == {"light.salon", "light.cuisine", "light.entree", "switch.lampe_bureau", "media_player.tele"}, "« quand je pars, éteins tout sauf le NAS »", (r["trigger"], c)); dire(set(x["garde"]) == {"NAS", "Congélateur", "Box Internet"}, "le congélateur et la box restent allumés, et c'est dit", x["garde"])
def un(t): y = A.comprendre(t, E); return y and (y["regle"]["trigger"], y["regle"]["condition"], [(a.get("service"), a.get("target", {}).get("entity_id"), a.get("data")) if "service" in a else a for a in y["regle"]["action"]])
T = {"Tous les soirs à 22 h 30, ferme les volets": ([{"platform": "time", "at": "22:30:00"}], [], [("cover.close_cover", ["cover.salon", "cover.chambre"], None)]),
 "Éteins la télé à minuit en semaine": None,
 "Allume le salon au coucher du soleil": ([{"platform": "sun", "event": "sunset"}], [], [("light.turn_on", ["light.salon"], None)]),
 "Quand la porte d'entrée s'ouvre et qu'il fait nuit, allume l'entrée pendant 5 minutes": ([{"platform": "state", "entity_id": "binary_sensor.porte_entree", "to": "on"}], [{"condition": "state", "entity_id": "sun.sun", "state": "below_horizon"}], [("light.turn_on", ["light.entree"], None), {"delay": {"seconds": 300}}, ("homeassistant.turn_off", ["light.entree"], None)]),
 "Quand il fait moins de 18 degrés dans la chambre, mets le chauffage de la chambre à 20 degrés": ([{"platform": "numeric_state", "entity_id": "sensor.temp_chambre", "below": 18.0}], [], [("climate.set_temperature", ["climate.chambre"], {"temperature": 20})]),
 "Quand je rentre, ouvre le volet du salon et allume le salon à 40 %": ([{"platform": "state", "entity_id": "person.matthieu", "to": "home"}], [], [("cover.open_cover", ["cover.salon"], None), ("light.turn_on", ["light.salon"], {"brightness_pct": 40})]),
 "Le samedi à 9 h, ouvre les volets": ([{"platform": "time", "at": "09:00:00"}], [{"condition": "time", "weekday": ["sat"]}], [("cover.open_cover", ["cover.salon", "cover.chambre"], None)]),
 "Quand il y a du mouvement dans le couloir, allume la cuisine": ([{"platform": "state", "entity_id": "binary_sensor.couloir", "to": "on"}], [], [("light.turn_on", ["light.cuisine"], None)]),
 "Quand il n'y a plus personne, éteins toutes les lumières": ([{"platform": "numeric_state", "entity_id": "zone.home", "below": 1}], [], [("light.turn_off", ["light.salon", "light.cuisine", "light.entree"], None)])}
for t, v in T.items():
    if v: y = un(t); dire(y == v, "« %s »" % t, y)
dire("serrure" in leve(un, "Quand je pars, ferme la serrure de la porte") and "trouve pas" in leve(un, "Quand je pars, éteins le jacuzzi") and "trouve pas" in leve(un, "Quand je pars, éteins tout sauf le jacuzzi"), "ni serrure, ni appareil inventé, ni exception oubliée", leve(un, "Quand je pars, éteins tout sauf le jacuzzi"))
E2 = E + [{"id": "person.lea", "g": "person", "nom": "Léa", "a": {}, "etat": "home"}]; dire("prénom" in leve(A.comprendre, "Quand je pars, éteins le salon", E2) and A.comprendre("Quand je pars, éteins le salon", E2, lambda L_: L_[1])["regle"]["trigger"][0]["entity_id"] == "person.lea" and A.comprendre("Quand Léa rentre, allume le salon", E2)["regle"]["trigger"][0] == {"platform": "state", "entity_id": "person.lea", "to": "home"}, "à plusieurs, il demande qui")
N_ = ("quand est-ce que je pars en vacances ?", "quand je pars en tournage, mets quoi dans mon sac ?", "si je ferme la porte ça chauffe moins", "allume le salon", "quand je branche une carte, copie-la dans Rushes", "tous les matins à 8 h, ouvre mes mails", "quand je pars, mets un message à Paul"); dire(all(A.repondre(d(), t) is None for t in N_), "le reste n'est pas pour lui", [(t, A.repondre(d(), t)) for t in N_])
q = d(False); POSE.clear(); r = A.repondre(q, "Quand je pars, éteins tout sauf le NAS"); dire("je ne crée rien" in r and not POSE and "Reste allumé" in q.ecran.A[0] and "Télé du salon" in q.ecran.A[0], "sans un oui, rien n'est créé, et la carte montre tout", q.ecran.A); q = d(); r = A.repondre(q, "Quand je pars, éteins tout sauf le NAS"); dire("en place" in r and len(POSE) == 1 and A.liste()[0]["nom"] == "Quand je pars, éteins tout sauf le NAS", "un oui, et elle est dans Home Assistant", r); dire([x["id"] for x in A.liste()] == list(POSE), "celles faites à la main n'apparaissent pas")

try: from playwright.sync_api import sync_playwright
except ImportError: print("INFO      pas de navigateur ici : la page n'est pas essayée"); fin()
vues_ = next((a[7:] for a in sys.argv[1:] if a.startswith("--vues=")), ""); G.pret = G.repond = lambda: True; s = L.ouvrir(0)
with sync_playwright() as w:
    b = w.chromium.launch(channel=os.environ.get("GUSTAVE_NAVIGATEUR") or None, env={**os.environ, "HOME": VRAI, "USERPROFILE": VRAI}); X_ = []; g = b.new_context(viewport={"width": 1300, "height": 860}).new_page(); g.on("pageerror", lambda e: X_.append(str(e))); photo = lambda n: (g.wait_for_timeout(300), vues_ and g.screenshot(path=os.path.join(vues_, "maison-%s.png" % n)))
    g.goto(L.adresse(s.server_port)); g.wait_for_selector("#espace", state="attached"); g.wait_for_timeout(600); g.evaluate("ouvrirHub('cx-maison')"); g.wait_for_selector("#mauto >> text=Pas encore servie"); g.fill("#mauto input", "Quand la porte d'entrée s'ouvre et qu'il fait nuit, allume l'entrée pendant 5 minutes"); g.click("#mauto >> text='Voir'"); g.wait_for_selector(".mdit"); g.locator("#mauto").scroll_into_view_if_needed(); photo("voir"); dire("Entrée" in g.inner_text(".mdit") and len(POSE) == 1, "la page montre avant de créer"); g.click("#mauto >> text='Créer'"); g.wait_for_timeout(700); dire(len(POSE) == 2, "puis crée")
    g.locator("#mauto >> text='Pause'").first.click(); g.wait_for_selector("#mauto >> text='Reprendre'"); g.locator("#mauto >> text='Effacer'").first.click(); g.wait_for_selector("text=disparaît aussi"); g.locator("dialog[open] button >> text='Effacer'").last.click(); g.wait_for_timeout(700); dire(len(POSE) == 1, "pause et effacer"); photo("liste"); dire(not X_, "aucune erreur dans la page", X_)
fin()
