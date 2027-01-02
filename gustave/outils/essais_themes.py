#!/usr/bin/env python3
# OS XIII — les thèmes de GUSTAVE (PT4) : chaque thème, clair, sombre et contrasté, dans les deux styles et avec chaque accent. Le contraste se mesure sur la vraie page.
#   python3 tests/themes.py [--vues=dossier]
# Application développée par Matthieu Lamotte.
import json, os, re, subprocess, sys, tempfile, threading
vues = next((a for a in sys.argv[1:] if a.startswith("--vues=")), "")[7:]; H = os.environ["HOME"] = os.environ["USERPROFILE"] = tempfile.mkdtemp(); R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ICI = [a for a in sys.argv[1:] if not a.startswith("--") and (os.path.isdir(os.path.join(a, "xiii")) or a.endswith(("compat", "windows")))]; sys.path[:0] = ICI or [os.path.join(R, "config/includes.chroot/usr/lib/xiii")]; sys.dont_write_bytecode = True
if sys.platform == "win32": import gustave_windows; gustave_windows.brancher(maison=H)
sys.stdout.reconfigure(encoding="utf-8"); rates = []
def dire(ok, t, d=""): print(("OK        " if ok else "ÉCHEC     ") + "Thèmes : " + t + ("" if ok else " %r" % (d,)), flush=True); ok or rates.append(t)
from xiii import apparence as AP, gustave as G, page_locale as L, vitesse as V
import importlib.util
if os.path.exists(os.path.join(R, "outils", "themes.py")) and not ICI:
    src = open(os.path.join(R, "outils", "themes.py"), encoding="utf-8").read(); T = json.loads(re.search(r"^T = (\{.*?\})\n", src, re.M | re.S).group(1).replace("(", "[").replace(")", "]")); dire({k: list(v[2:]) for k, v in AP.THEMES.items()} == T, "les couleurs montrées sont celles du thème", T)
G.regler(theme={"mode": "sombre", "accent": "cuivre", "style": "plat"}); dire(AP.theme() == {"mode": "sombre", "theme": "argile", "contraste": "normal", "accent": "cuivre", "taille": "normal", "style": "plat"}, "un réglage d'avant garde ses couleurs", AP.theme()); dire(AP.ordonner({"theme": {"theme": "rien", "contraste": "x"}})["theme"]["theme"] == "argile", "un thème inconnu ne casse rien")
try: from playwright.sync_api import sync_playwright
except ImportError: print("IGNORÉ    Playwright n'est pas là"); sys.exit(bool(rates))
G.ecrire_etat(actif="leger", ctx=8192, nom="Équilibré", etape="pret", places=1); G.pret = G.repond = lambda: True; V.conseil = lambda: False; s = L.Serveur(("127.0.0.1", 0), L.Porte); threading.Thread(target=s.serve_forever, daemon=True).start()
MESURE = """(P) => { const c = document.createElement("canvas").getContext("2d", { willReadFrequently: true }), r = document.documentElement, e = document.createElement("i"); document.body.append(e);
  const rvb = (v, f) => { e.style.color = ""; e.style.color = `var(--${v})`; c.globalCompositeOperation = "copy"; c.fillStyle = f || "#000"; c.fillRect(0, 0, 1, 1); c.globalCompositeOperation = "source-over"; c.fillStyle = getComputedStyle(e).color; c.fillRect(0, 0, 1, 1); return [...c.getImageData(0, 0, 1, 1).data].slice(0, 3); }, l = q => { const [a, b, d] = q.map(x => (x /= 255) <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return .2126 * a + .7152 * b + .0722 * d; }, k = (a, b) => { const [x, y] = [l(a), l(b)].sort((x, y) => y - x); return (x + .05) / (y + .05); };
  const R = {}; for (const [t, m, st, ct, a] of P) { Object.assign(r.dataset, { theme: t, mode: m, style: st, contraste: ct, accent: a }); const F = rvb("fond"), M = rvb("moi"), C = rvb("carte"), o = {}; for (const v of ["texte", "second", "accent", "rouge", "vert", "alerte"]) o[v] = Math.min(k(rvb(v), F), k(rvb(v), C), ["texte", "second"].includes(v) ? k(rvb(v), M) : 99); o.sur = k(rvb("sur"), rvb("accent")); o.contour = k(rvb("contour"), F) * 1.5; o.fond = F.join(); R[[t, m, st, ct, a].join(" ")] = o; } e.remove(); return R; }"""
with sync_playwright() as w:
    b = w.chromium.launch(); p = b.new_page(viewport={"width": 1280, "height": 1000}); E = []; p.on("pageerror", lambda e: E.append(str(e))); p.goto(L.adresse(s.server_port)); p.wait_for_selector("#texte"); p.wait_for_timeout(1500); p.keyboard.press("Escape")
    P = [(t, m, st, ct, a) for t in AP.THEMES for m in ("clair", "sombre") for st in AP.STYLES for ct in AP.CONTRASTES for a in AP.ACCENTS]; X = p.evaluate(MESURE, P); bas = {"%s, %s" % (k, v): round(n, 2) for k, o in X.items() for v, n in o.items() if v != "fond" and n < (6.9 if " fort " in k and v in ("texte", "second") else 4.5)}
    dire(not bas, "%d combinaisons : textes, accents et boutons se lisent partout (4,5 au moins, 7 en contraste renforcé)" % len(P), dict(list(bas.items())[:12])); dire(len({o["fond"] for k, o in X.items() if " relief normal theme" in k}) == 12, "chaque thème a sa matière claire et sa matière sombre")
    p.evaluate("ouvrirHub('theme')"); p.wait_for_selector(".ambiances button"); p.wait_for_timeout(500); dire(p.locator(".ambiances button").count() == 6, "les six thèmes se choisissent sur un échantillon")
    for t, m, ct in (("papier", "clair", "normal"), ("ardoise", "sombre", "normal"), ("sauge", "clair", "normal"), ("prune", "sombre", "normal"), ("studio", "sombre", "normal"), ("papier", "clair", "fort"), ("argile", "sombre", "fort")):
        p.locator(".ambiances button", has_text=AP.THEMES[t][0]).click(); p.wait_for_timeout(250); p.evaluate("d => plusApi('apparence', { theme: d }).then(r => { allure = r; poserTheme(r.theme); PAGES.theme($('hupage'), { nom: 'Thème' }); })", {"mode": m, "contraste": ct}) if p.evaluate("!!document.getElementById('hupage')") else p.evaluate("d => plusApi('apparence', { theme: d }).then(r => poserTheme(r.theme))", {"mode": m, "contraste": ct}); p.wait_for_timeout(350)
        vues and (os.makedirs(vues, exist_ok=True), p.screenshot(path="%s/%s-%s-%s.png" % (vues, t, m, ct)))
    dire(AP.theme()["theme"] == "argile" and AP.theme()["contraste"] == "fort" and not E, "le choix est gardé", (AP.theme(), E)); p.reload(); p.wait_for_timeout(1200); dire(p.evaluate("document.documentElement.dataset.contraste") == "fort", "et retrouvé à l'ouverture"); b.close()
print("%d raté(s)" % len(rates)); sys.stdout.flush(); os._exit(bool(rates))
