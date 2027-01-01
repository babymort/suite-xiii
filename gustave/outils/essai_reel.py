#!/usr/bin/env python3
# GUSTAVE — l'essai réel sous Windows : installé par l'installateur, démarré par son lanceur, avec son vrai modèle. On lui parle par sa page, comme la personne.
#   python gustave/outils/essai_reel.py [capture.png]
# Application développée par Matthieu Lamotte.
import glob, http.client, json, os, re, subprocess, sys, time, urllib.parse
for s in (sys.stdout, sys.stderr): s.reconfigure(encoding="utf-8")
B = os.path.join(os.environ["LOCALAPPDATA"], "GUSTAVE"); PY = os.path.join(B, "python", "tools", "python.exe"); D = os.path.join(os.path.expanduser("~"), ".local", "share", "xiii", "gustave"); rates = []
def dire(ok, t, d=""): print(("OK        " if ok else "ÉCHEC     ") + t + ("" if ok else " %r" % (d,)), flush=True); ok or rates.append(t)
os.makedirs(os.path.join(os.path.expanduser("~"), ".config", "xiii"), exist_ok=True); json.dump({"palier": os.environ.get("PALIER", "mini"), "web": "non"}, open(os.path.join(os.path.expanduser("~"), ".config", "xiii", "gustave.json"), "w"))
t0 = time.time(); p = subprocess.Popen([PY, "-X", "utf8", "-I", "-B", os.path.join(B, "lanceur.py")], env=dict(os.environ, GUSTAVE_ATTENTE="99999"))
lire = lambda f: json.load(open(f, encoding="utf-8")) if os.path.exists(f) else {}
port = 0
while time.time() - t0 < 90 and not port: time.sleep(1); port = lire(os.path.join(D, "page-locale.json")).get("port", 0)
dire(port, "Le service démarre et sert sa page (%d s)" % (time.time() - t0))
# le laissez-passer vient d'un programme de ce compte, comme l'icône du bureau
v = sorted(glob.glob(os.path.join(B, "versions", "*")), key=lambda x: int(os.path.basename(x)))[-1]
a = subprocess.run([PY, "-X", "utf8", "-I", "-B", "-c", "import sys; sys.path[:0] = [r'%s', r'%s/compat', r'%s/compat/windows']; import gustave_windows as W; W.brancher(); from xiii import page_locale as P; print(P.adresse(%d)); print(P.navigateurs())" % (v, v, v, port)], capture_output=True, text=True).stdout.splitlines(); print("          ", a[1:])
bis = [""]; hote = "127.0.0.1:%d" % port
def dem(m, u, d=None):
    c = http.client.HTTPConnection("127.0.0.1", port, timeout=60); c.request(m, u, None if d is None else json.dumps(d).encode(), {"Host": hote, "Cookie": bis[0], "Origin": "http://" + hote, "Content-Type": "application/json"}); r = c.getresponse(); b = r.read(); return r.status, (json.loads(b) if b[:1] in b"{[" and b else b), r.headers
r = dem("GET", a[0].split(hote)[1]); bis[0] = r[2]["Set-Cookie"].split(";")[0]; dire(r[0] == 303, "La fenêtre s'ouvre"); vu = ""
while time.time() - t0 < 1500:
    e = dem("GET", "/api/etat")[1]
    if e["message"] != vu: vu = e["message"]; print("          ", round(time.time() - t0), "s", vu, flush=True)
    if e["pret"] and lire(os.path.join(D, "etat.json")).get("etape") == "pret" and lire(os.path.join(D, "etat.json")).get("chauffe"): break
    time.sleep(3)
dire(e["pret"], "Moteur et modèle téléchargés, le modèle répond (%d s)" % (time.time() - t0), vu)
W = os.path.join(os.path.expanduser("~"), "Documents", "Film à Lyon"); os.makedirs(W, exist_ok=True); open(os.path.join(W, "notes.txt"), "w", encoding="utf-8").write("Tournage le 12 mars, deux caméras.\n"); open(os.path.join(W, "vieux.txt"), "w").write("x")
def parler(t, i=None, **k):
    t1 = time.time(); r = dem("POST", "/api/demander", dict({"id": i, "texte": t}, **k)); assert r[0] == 200, r; i = r[1]["id"]
    while time.time() - t1 < 300:
        c = dem("GET", "/api/conversation?id=" + i)[1]
        if not c["occupe"]: break
        for x in dem("GET", "/api/etat")[1]["accords"]: print("           ?", x["texte"].split("\n")[0], ": oui"); dem("POST", "/api/accord", {"n": x["n"], "ok": True})
        time.sleep(.3)
    print("   MOI      %s\n   GUSTAVE  %s\n            (%.1f s)" % (t, [m for m in c["messages"] if m["t"] == "reponse"][-1]["texte"].replace("\n", "\n            "), time.time() - t1), flush=True); return i, [m for m in c["messages"] if m["t"] == "reponse"][-1]["texte"]
i, x = parler("liste les fichiers", dossier=W); dire("notes" in x and "vieux" in x, "Il voit le dossier choisi", x)
_i, x = parler("quand a lieu le tournage, d'après notes.txt ?", i); dire("12" in x, "Il lit un fichier de l'ordinateur", x)
_i, x = parler("mets vieux.txt à la corbeille", i); dire(not os.path.exists(os.path.join(W, "vieux.txt")), "Il range, après accord", x)
_i, x = parler("annule", i); dire(os.path.exists(os.path.join(W, "vieux.txt")), "Il revient en arrière", x)
t1 = time.time(); i, x = parler("Pourquoi la mer est salée ?"); s = time.time() - t1; print("INFO      VITESSE VÉCUE : %.1f s pour une question, %.2f s par mot" % (s, s / max(1, len(x.split()))), flush=True); dire(re.search("sel|salé|minéra|roche", x), "Il discute", x)
K = os.path.join(os.path.expanduser("~"), "Documents", "GUSTAVE", "Compétences"); open(os.path.join(K, "legendes.md"), "w", encoding="utf-8").write("---\nname: legendes\ndescription: mes légendes de photos\ndeclencheurs: légende\n---\nChaque légende finit toujours par le mot « Clap ».\n")
for _ in range(3):                                                   # deux milliards de paramètres : il lui arrive d'oublier la consigne une fois
    _i, x = parler("propose une légende pour ma photo de tournage au coucher du soleil")
    if "clap" in x.lower(): break
dire("clap" in x.lower(), "Il suit une compétence déposée dans le dossier", x)
if len(sys.argv) > 1:
    try:
        from playwright.sync_api import sync_playwright
        with sync_playwright() as w:
            b = w.chromium.launch(channel="msedge"); g = b.new_page(viewport={"width": 1100, "height": 780}); n, _s, val = bis[0].partition("="); g.context.add_cookies([{"name": n, "value": val, "url": "http://" + hote}]); g.goto("http://%s/#%s" % (hote, i)); g.wait_for_timeout(2500); g.screenshot(path=sys.argv[1]); b.close()
    except Exception as e: print("           pas de capture :", repr(e)[:200])
m = [l for l in subprocess.run(["tasklist", "/FI", "IMAGENAME eq llama-server.exe"], capture_output=True, text=True, errors="replace").stdout.splitlines() if "llama-server" in l]; p.kill(); p.wait(); t1 = time.time(); r = m
while r and time.time() - t1 < 30: time.sleep(1); r = [l for l in subprocess.run(["tasklist", "/FI", "IMAGENAME eq llama-server.exe"], capture_output=True, text=True, errors="replace").stdout.splitlines() if "llama-server" in l]
dire(len(m) == 1 and not r, "Lanceur tué : le moteur s'arrête aussi", (m, r))
print("\n%s" % ("Tout est bon" if not rates else "%d ÉCHEC(S)" % len(rates))); sys.exit(bool(rates))
