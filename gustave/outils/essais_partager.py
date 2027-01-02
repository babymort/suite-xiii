# OS XIII — partager une conversation ou une page en lecture seule (GL20) : le fichier, le lien, sa fin, et ce qui n'y figure jamais.
#   python3 tests/partager.py [CHEMINS DU CERVEAU] [--vues=DOSSIER]
# Application développée par Matthieu Lamotte.
import datetime as dt, json, os, shutil, sys, tempfile, time
VRAI = os.path.expanduser("~"); H = os.environ["HOME"] = os.environ["USERPROFILE"] = os.path.realpath(tempfile.mkdtemp()); [os.environ.pop(k, None) for k in ("XDG_RUNTIME_DIR", "XDG_CONFIG_HOME", "XDG_DATA_HOME", "XDG_DOCUMENTS_DIR", "GUSTAVE_MODELES")]; os.environ.setdefault("PLAYWRIGHT_BROWSERS_PATH", os.path.join(os.environ.get("LOCALAPPDATA", VRAI), "ms-playwright") if sys.platform == "win32" else os.path.join(VRAI, ".cache/ms-playwright"))
ICI = [a for a in sys.argv[1:] if not a.startswith("--")] or [os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "config/includes.chroot/usr/lib/xiii")]; sys.path[:0] = ICI; sys.dont_write_bytecode = True
if sys.platform == "win32": import gustave_windows; gustave_windows.brancher(maison=H)
for s in (sys.stdout, sys.stderr): s.reconfigure(encoding="utf-8")
from xiii import config
P_ = os.path.join(ICI[0], "../../share/xiii")
if os.path.isdir(P_): config.partage = lambda n: os.path.join(P_, n)
from xiii import cerveau as C, distance as D, gustave as G, liaison, page_locale as L, partager as P, visuels as VI
import threading, urllib.request, urllib.error
rates = []

def dire(ok, t, d=""): print(("OK        " if ok else "ÉCHEC     ") + "Partager : " + t + ("" if ok else "  → %r" % (d,)), flush=True); ok or rates.append(t)
def leve(f, *a, **k):
    try: f(*a, **k); return ""
    except ValueError as e: return str(e)
def fin(): print("\n%d raté(s)" % len(rates)); sys.stdout.flush(); os._exit(bool(rates))
vues_ = next((a[7:] for a in sys.argv[1:] if a.startswith("--vues=")), "")

os.makedirs(C.HISTO, exist_ok=True); cid = "2027-01-02-101112-abcd"
if not D.CID.fullmatch(cid): cid = time.strftime("%Y%m%d-%H%M%S")
dire(bool(D.CID.fullmatch(cid)), "identifiant d'essai valable", cid)
json.dump({"titre": "Préparer l'interview", "messages": [{"role": "system", "content": "CONSIGNE SECRETE"}, {"role": "user", "content": "Aide-moi <script>alert(1)</script> à préparer samedi"}, {"role": "assistant", "content": "", "tool_calls": [{"id": "1", "function": {"name": "lire_fichier", "arguments": "{\"chemin\": \"/home/moi/contrat.txt\"}"}}]}, {"role": "tool", "tool_call_id": "1", "content": "CONTRAT SECRET"}, {"role": "assistant", "content": "Trois choses :\n\n- **la lumière**\n- le son\n- les cartes"}]}, open(os.path.join(C.HISTO, cid + ".json"), "w", encoding="utf-8"), ensure_ascii=False)
t, o = P.contenu("conversation", cid); h = o.decode(); dire(t == "Préparer l'interview" and "<strong>la lumière</strong>" in h and "&lt;script&gt;" in h and "<script" not in h, "la conversation, mise en page, sans rien qui s'exécute", h[-900:]); dire(not any(x in h for x in ("SECRET", "contrat.txt", "lire_fichier")), "ni les consignes, ni les fichiers lus, ni les outils")
dire("inconnu" in leve(P.contenu, "fichier", "/etc/passwd") and leve(P.contenu, "conversation", "../../etc") and leve(P.contenu, "page", "zz"), "rien d'autre ne se partage")
f = P.fichier("conversation", cid); f2 = P.fichier("conversation", cid); dire(f == f2 and f.endswith("Préparer l'interview.html") and "http" not in "".join(x for x in open(f, encoding="utf-8").read().split('"') if x.startswith("http")), "le fichier : une seule page, sans réseau, sans doublon", f)
etape = liaison.etape; liaison.etape = lambda: ("eteint", ""); dire("Envoie plutôt le fichier" in leve(P.lien, "conversation", cid) and not P.panneau()["liaison"], "sans liaison privée, le fichier est proposé")
liaison.etape = lambda: ("pret", "https://pc.ts.net"); u = P.lien("conversation", cid, 1); c = u.rsplit("/", 1)[1]; brut = open(P._f(), encoding="utf-8").read(); dire(u.startswith("https://pc.ts.net/p/") and c not in brut and len(c) == 32, "le lien ne se retrouve pas dans le fichier des partages")
s = D.Serveur(("127.0.0.1", 0), D.Porte) if hasattr(D, "Serveur") else L.ouvrir(0); threading.Thread(target=s.serve_forever, daemon=True).start()
def va(ch, **k):
    try: r = urllib.request.urlopen(urllib.request.Request("http://127.0.0.1:%d%s" % (s.server_port, ch), **k)); return r.status, r.read().decode(), r.headers
    except urllib.error.HTTPError as e: return e.code, e.read().decode(), e.headers
a, x, e = va("/p/" + c); dire(a == 200 and "la lumière" in x and "sandbox" in e["Content-Security-Policy"] and "default-src 'none'" in e["Content-Security-Policy"] and e["Cache-Control"] == "no-store" and not e["Set-Cookie"], "le lien s'ouvre sans compte, et ne donne aucun autre accès", (a, dict(e)))
dire(va("/p/" + "a" * 32)[0] == 404 and va("/p/../api/conversations")[0] in (401, 403, 404) and va("/p/" + c, method="POST", data=b"{}")[0] >= 400, "un lien inventé ne dit rien"); dire(P.panneau()["L"][0]["vu"] == 1, "il compte les ouvertures")
json.dump({"titre": "Changé", "messages": [{"role": "system", "content": ""}, {"role": "user", "content": "APRES"}]}, open(os.path.join(C.HISTO, cid + ".json"), "w")); dire("APRES" not in va("/p/" + c)[1], "ce qui s'écrit après n'y est pas")
P._ecrire([dict(y, fin=time.time() - 1) for y in P._lire()]); dire(va("/p/" + c)[0] == 404 and not os.listdir(os.path.join(G.DOSSIER, "partages")), "fini, il s'efface"); u = P.lien("conversation", cid); P.retirer(P._lire()[0]["h"]); dire(va("/p/" + u.rsplit("/", 1)[1])[0] == 404, "retiré, il ne répond plus")

try: from playwright.sync_api import sync_playwright
except ImportError: print("INFO      pas de navigateur ici : la page n'est pas essayée"); fin()
G.pret = G.repond = lambda: True; u = P.lien("conversation", cid); s = L.ouvrir(0)
with sync_playwright() as w:
    b = w.chromium.launch(channel=os.environ.get("GUSTAVE_NAVIGATEUR") or None, env={**os.environ, "HOME": VRAI, "USERPROFILE": VRAI}); X = []; g = b.new_context(viewport={"width": 1300, "height": 860}).new_page(); g.on("pageerror", lambda e: X.append(str(e))); photo = lambda n: (g.wait_for_timeout(300), vues_ and g.screenshot(path=os.path.join(vues_, "partage-%s.png" % n)))
    g.goto(L.adresse(s.server_port)); g.wait_for_selector("#espace", state="attached"); g.wait_for_timeout(600); g.evaluate("i => partagerCeci('conversation', i, 'Préparer l’interview')", cid); g.click("text=Créer le fichier"); g.wait_for_selector(".partage >> text=est dans Documents"); g.click("text='Créer le lien'"); g.wait_for_selector(".partage code"); photo("fenetre"); dire("/p/" in g.inner_text(".partage code"), "la fenêtre donne le fichier et le lien"); g.click(".partage [aria-label=Fermer]")
    g.evaluate("ouvrirHub('partages')"); g.wait_for_selector("#hupage >> text=Pas encore ouvert"); photo("liste"); n = g.locator("#hupage >> text='Retirer'").count(); g.locator("#hupage >> text='Retirer'").first.click(); g.wait_for_selector("text=ne pourra plus l'ouvrir"); g.locator("dialog[open] button >> text='Retirer'").last.click(); g.wait_for_timeout(600); dire(g.locator("#hupage >> text='Retirer'").count() == n - 1, "un lien se retire d'un geste")
    g.goto("file://" + f); g.wait_for_timeout(300); photo("fichier"); dire(g.is_visible("text=partagée en lecture seule"), "le fichier s'ouvre seul"); dire(not X, "aucune erreur dans la page", X)
fin()
