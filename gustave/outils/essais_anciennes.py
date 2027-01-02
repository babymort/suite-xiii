# OS XIII — reprendre ses conversations Claude et ChatGPT par l'export officiel (PT6) : les deux formats, les doublons, ce qui a continué ici, et la page.
#   python3 tests/anciennes.py [CHEMINS DU CERVEAU] [--vues=DOSSIER]
# Application développée par Matthieu Lamotte.
import datetime as dt, json, os, shutil, sys, tempfile, time
VRAI = os.path.expanduser("~"); H = os.environ["HOME"] = os.environ["USERPROFILE"] = os.path.realpath(tempfile.mkdtemp()); [os.environ.pop(k, None) for k in ("XDG_RUNTIME_DIR", "XDG_CONFIG_HOME", "XDG_DATA_HOME", "XDG_DOCUMENTS_DIR", "GUSTAVE_MODELES")]; os.environ.setdefault("PLAYWRIGHT_BROWSERS_PATH", os.path.join(os.environ.get("LOCALAPPDATA", VRAI), "ms-playwright") if sys.platform == "win32" else os.path.join(VRAI, ".cache/ms-playwright"))
ICI = [a for a in sys.argv[1:] if not a.startswith("--")] or [os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "config/includes.chroot/usr/lib/xiii")]; sys.path[:0] = ICI; sys.dont_write_bytecode = True
if sys.platform == "win32": import gustave_windows; gustave_windows.brancher(maison=H)
for s in (sys.stdout, sys.stderr): s.reconfigure(encoding="utf-8")
from xiii import config
P_ = os.path.join(ICI[0], "../../share/xiii")
if os.path.isdir(P_): config.partage = lambda n: os.path.join(P_, n)
from xiii import anciennes as A, cerveau as C, distance as D, fils, gustave as G, page_locale as L
import zipfile
rates = []
def dire(ok, t, d=""): print(("OK        " if ok else "ÉCHEC     ") + "Anciennes conversations : " + t + ("" if ok else "  → %r" % (d,)), flush=True); ok or rates.append(t)
def fin(): print("\n%d raté(s)" % len(rates)); sys.stdout.flush(); os._exit(bool(rates))
T_ = os.path.join(H, "Telech"); os.makedirs(T_); A.dossier = lambda: T_
def cl(i, nom, *M, q="2026-03-05T11:45:00Z"): return {"uuid": i, "name": nom, "created_at": q, "updated_at": q, "chat_messages": [{"sender": s, **({"text": t} if k % 2 else {"text": "", "content": [{"type": "thinking", "thinking": "PENSEE"}, {"type": "text", "text": t}]}), "files": [{"file_name": "plan.pdf"}] if t == "Voilà le plan" else []} for k, (s, t) in enumerate(M)]}
def zip_(n, **F):
    with zipfile.ZipFile(os.path.join(T_, n), "w") as z: [z.writestr(k.replace("__", "/").replace("_json", ".json"), json.dumps(v, ensure_ascii=False)) for k, v in F.items()]
c1 = cl("u-1", "Découpage du court métrage", ("human", "Voilà le plan"), ("assistant", "Je propose **six séquences**."), ("human", "Et la lumière ?"), ("assistant", "Contre-jour au lever.")); c2 = cl("u-2", "", ("human", "Recette de crêpes"), ("assistant", "250 g de farine.")); vide = cl("u-3", "Vide")
zip_("data-2026.zip", export__conversations_json=[c1, c2, vide], export__user_json={"email": "x"}); n = lambda i, p, r, t, **k: {"id": i, "parent": p, "message": {"author": {"role": r}, "content": {"content_type": k.pop("type", "text"), "parts": [t]}, "metadata": k}}
gpt = {"conversation_id": "g-1", "title": "Idées de titres", "update_time": 1767312000.5, "current_node": "d", "mapping": {"r": {"id": "r", "parent": None, "message": None}, "a": n("a", "r", "user", "Un titre pour mon film ?"), "x": n("x", "a", "assistant", "MAUVAISE BRANCHE"), "b": n("b", "a", "assistant", "code caché", type="code"), "c": n("c", "b", "assistant", "« Treize minutes »"), "d": n("d", "c", "user", "J'adore")}}
zip_("chatgpt.zip", **{"conversations-000_json": [gpt]}); zip_("vacances.zip", photo_json={}); open(os.path.join(T_, "casse.zip"), "wb").write(b"PK nope")
P = A.archives(); dire({(x["ia"], x["n"]) for x in P} == {("Claude", 2), ("ChatGPT", 1)}, "les deux exports sont trouvés seuls, les autres fichiers ignorés", P)
r = A.reprendre("data-2026.zip"); dire(r == {"neuves": 2, "suivies": 0, "gardees": 0}, "reprises", r); r = A.reprendre("chatgpt.zip"); t = fils.chercher("contre-jour lever"); dire(len(t) == 1 and t[0]["titre"] == "Découpage du court métrage" and time.gmtime(t[0]["date"])[:3] == (2026, 3, 5), "on les retrouve par ce qui s'y est dit, à leur vraie date", t)
i = t[0]["id"]; f = D.fil(i); f.relire(); M = [e["texte"] for e in D._montrer(f.d.messages[1:])]; dire(len(M) == 4 and "plan.pdf" in M[0] and "PENSEE" not in json.dumps(f.d.messages) and f.d.messages[2]["renfort"] == "claude", "elles se lisent comme les autres", M); dire(f.d.messages[0]["content"].startswith("Tu es GUSTAVE"), "et se continuent ici, avec les consignes de GUSTAVE", f.d.messages[0]["content"][:80])
g = json.load(open(os.path.join(C.HISTO, fils.chercher("treize minutes")[0]["id"] + ".json"), encoding="utf-8")); dire([m["content"] for m in g["messages"][1:]] == ["Un titre pour mon film ?", "« Treize minutes »", "J'adore"], "ChatGPT : la branche affichée, sans le reste", g["messages"])
f.d.messages += [{"role": "user", "content": "Et le son ?"}, {"role": "assistant", "content": "Un micro-cravate."}]; f.garder(); c2["chat_messages"] += [{"sender": "human", "text": "Sans gluten ?"}, {"sender": "assistant", "text": "Farine de riz."}]; c1["chat_messages"].append({"sender": "human", "text": "ECRASE"}); zip_("data-2027.zip", conversations_json=[c1, c2]); r = A.reprendre("data-2027.zip")
dire(r == {"neuves": 0, "suivies": 1, "gardees": 1} and len(fils.chercher("farine de riz")) == 1 and not fils.chercher("ecrase") and len(fils.chercher("micro-cravate")) == 1, "un export plus récent complète, sans écraser ce qui a continué ici", r); dire(A.reprendre("data-2027.zip")["suivies"] == 0, "deux fois le même : rien en double")
try: A.reprendre("../../etc/passwd"); dire(False, "hors du dossier")
except ValueError: dire(True, "rien hors de Téléchargements")

try: from playwright.sync_api import sync_playwright
except ImportError: print("INFO      pas de navigateur ici : la page n'est pas essayée"); fin()
vues_ = next((a[7:] for a in sys.argv[1:] if a.startswith("--vues=")), ""); G.pret = G.repond = lambda: True; c2["uuid"] = "u-9"; zip_("data-neuf.zip", conversations_json=[c2]); s = L.ouvrir(0)
with sync_playwright() as w:
    b = w.chromium.launch(channel=os.environ.get("GUSTAVE_NAVIGATEUR") or None, env={**os.environ, "HOME": VRAI, "USERPROFILE": VRAI}); X = []; p = b.new_context(viewport={"width": 1300, "height": 860}).new_page(); p.on("pageerror", lambda e: X.append(str(e)))
    p.goto(L.adresse(s.server_port)); p.wait_for_selector("#espace", state="attached"); p.wait_for_timeout(600); p.evaluate("ouvrirHub('importer')"); p.click("[aria-label='Reprendre data-neuf.zip']"); p.wait_for_selector("text=1 conversation reprise"); p.locator(".anciennes").scroll_into_view_if_needed(); p.wait_for_timeout(300); vues_ and p.screenshot(path=os.path.join(vues_, "anciennes.png")); dire(not X, "la page : un bouton, et c'est repris", X)
fin()
