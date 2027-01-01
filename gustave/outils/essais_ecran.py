#!/usr/bin/env python3
# GUSTAVE — essais de la fenêtre rapide sur un vrai Windows : photo, texte d'une page entière, reconnaissance du texte d'une image, raccourci, fenêtre au premier plan.
# Puis les programmes officiels des grandes IA : s'installent-ils, et disent-ils qu'aucun compte n'est connecté ? (sans bloquer : ils dépendent d'autres que nous)
#   python gustave/outils/essais_ecran.py
# Application développée par Matthieu Lamotte.
import ctypes, os, subprocess, sys, tempfile, time
ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); P = os.path.join(ICI, "poste"); sys.dont_write_bytecode = True
sys.path[:0] = [P, os.path.join(P, "compat"), os.path.join(P, "compat", "windows")]; vraie = os.environ["USERPROFILE"]
import gustave_windows as W; W.brancher()
for s in (sys.stdout, sys.stderr): s.reconfigure(encoding="utf-8")
import ecran_windows as E
from xiii import gustave as G, page_locale as L, regard as V, renfort as RF
rates = []
def dire(ok, t, d=""): print(("OK        " if ok else "ÉCHEC     ") + t + ("" if ok else " %r" % (d,)), flush=True); ok or rates.append(t)
dire([E.nom(x) for x in ("Travaux et 3 autres pages - Personnel - Microsoft\u200b Edge", "Travaux - Google Chrome", "Travaux — Mozilla Firefox", "note.txt - Bloc-notes")] == ["Travaux", "Travaux", "Travaux", "note.txt - Bloc-notes"], "Nom de la fenêtre, sans celui du navigateur")
d = tempfile.mkdtemp(); f = os.path.join(d, "page.html"); open(f, "w", encoding="utf-8").write("<meta charset=utf-8><title>Travaux de janvier</title><body style='font:32px Arial;margin:40px'><h1>Fermeture du pont</h1><p>Le chantier commence lundi matin.</p><div style='height:4000px'></div><p>Tout en bas : reouverture le 19 janvier.</p>")
nav = next(x for x in L.navigateurs() if "msedge" in x.lower()); subprocess.Popen([nav, "--no-first-run", "--user-data-dir=" + d + "/profil", "--window-size=1000,700", "file:///" + f.replace("\\", "/")])
h = None; t = time.time()
def chercher(debut):
    R = []
    @ctypes.WINFUNCTYPE(ctypes.c_int, ctypes.c_void_p, ctypes.c_void_p)
    def voir(x, _l):
        if E.U.IsWindowVisible(x) and E._texte(E.U.GetWindowTextW, x).startswith(debut): R.append(x)
        return 1
    E.U.EnumWindows(voir, 0); return R[0] if R else None
while not (h := chercher("Travaux de janvier")) and time.time() - t < 40: time.sleep(.3)
dire(h, "Une page est ouverte dans Edge"); time.sleep(3); E.placer(h, None); time.sleep(1.5); t = time.time(); x = E.regarder(h); dire(x and x[0] == "Travaux de janvier" and x[1][:4] == b"\x89PNG" and len(x[1]) > 3000, "Photo et nom de la fenêtre (%.2f s)" % (time.time() - t), x and (x[0], len(x[1])))
t = time.time(); r = E.lire_tout(h, x[1]); dire("lundi matin" in (r.get("texte") or "") and "19 janvier" in r["texte"], "Texte de toute la page, même sous l'écran (%.1f s, %s)" % (time.time() - t, r.get("source")), r)
if r.get("source") != "page":
    s_ = "Add-Type -AssemblyName UIAutomationClient,UIAutomationTypes; $e=[Windows.Automation.AutomationElement]::FromHandle([IntPtr]%d); foreach($x in $e.FindAll('Subtree',[Windows.Automation.Condition]::TrueCondition)){ '{0} | {1} | {2} | hors={3} | {4}' -f $x.Current.ControlType.ProgrammaticName,$x.Current.ClassName,$x.Current.Name,$x.Current.IsOffscreen,(($x.GetSupportedPatterns()|%%{$_.ProgrammaticName}) -join ',') }" % h
    print(subprocess.run(["powershell", "-NoProfile", "-Command", s_], capture_output=True, text=True, errors="replace").stdout[:5000])
t = time.time(); r = E.lire_tout(None, x[1]); dire("lundi" in (r.get("texte") or "").lower(), "Texte reconnu dans la photo seule (%.1f s)" % (time.time() - t), r); print("           ", (r.get("texte") or "")[:120].replace("\n", " / "))

s = L.ouvrir(0); E.veiller(s.server_port); time.sleep(1); dire(E.raccourci()["libre"] and E.raccourci()["choisi"] == "ctrl+alt+g", "Le raccourci est pris", E.raccourci())
def touches(*T):
    for k in T: E.U.keybd_event(k, 0, 0, 0)
    for k in reversed(T): E.U.keybd_event(k, 0, 2, 0)
visible = lambda: (lambda w: bool(w and E.U.IsWindowVisible(w)))(E.trouver())
def attendre(f, n=30):
    t = time.time()
    while not f() and time.time() - t < n: time.sleep(.05)
    return time.time() - t if f() else None
E.U.SetForegroundWindow(h); time.sleep(.5); touches(0x11, 0x12, 0x47); a = attendre(visible); dire(a, "Ctrl + Alt + G ouvre la fenêtre rapide (%.1f s)" % (a or 0)); time.sleep(2.5); w = E.trouver()
dire(w and E.U.GetWindowLongW(ctypes.c_void_p(w), -20) & 8, "Elle reste au-dessus des autres"); dire(w and E.U.GetForegroundWindow() == w, "On peut écrire dedans tout de suite", E._texte(E.U.GetWindowTextW, E.U.GetForegroundWindow() or 0))
v = V.vue(); dire(v and v.titre == "Travaux de janvier" and v.image, "Elle sait ce qu'il y avait devant", v and v.titre); t = time.time(); r = {}
while "Regarder" not in r.get("texte", "") and time.time() - t < 20: r = E.lire_tout(None, E.regarder(w)[1]); time.sleep(.3)
open("rapide.png", "wb").write(E.regarder(w)[1]); dire("Regarder" in r.get("texte", ""), "Sa page est bien là (%.1f s de plus)" % (time.time() - t), r.get("texte", "")[:300]); print("           ", r.get("texte", "")[:160].replace("\n", " / "))
touches(0x11, 0x12, 0x47); dire(attendre(lambda: not visible(), 5) is not None, "Une deuxième fois : elle se cache"); time.sleep(.5); touches(0x11, 0x12, 0x47); a = attendre(visible, 5); dire(a is not None and a < 2, "Puis revient aussitôt (%.2f s)" % (a or 0), a)
V.fermer[0](); dire(attendre(lambda: not visible(), 5) is not None, "Échap la cache"); E.regler("f9"); touches(0x78); dire(attendre(visible, 5) is not None and E.choisi() == "f9", "Un autre raccourci au choix"); E.cacher(); E.fermer(); G.regler(raccourci="ctrl+alt+g")
from xiii import oreille as O
attendre(lambda: not E.trouver(), 8); O._noter(n=1, texte=None, etat="entend"); O.montrer[0](1); w = E.trouver(); a_ = E.T.RECT(); E._net(); w and E.U.GetWindowRect(w, ctypes.byref(a_)); m = E._moniteur(w).libre; dire(visible() and m.right - a_.right < 60 and a_.top < m.top + 60 and E.U.GetForegroundWindow() != w, "« Gustave » : une île en haut à droite, sans prendre le clavier", (a_.left, a_.top, a_.right, a_.bottom, m.right)); time.sleep(4); r_ = E.T.RECT(m.right - 620, m.top, m.right, m.top + 260); i_ = E.photo(r_) or b""; open("ile.png", "wb").write(i_); print("INFO      ce qui se lit dans l'île :", (E.lire_tout(None, i_).get("texte") or "")[:200].replace("\n", " / ") if i_ else "rien", flush=True); O.montrer[0](1); dire(visible(), "Dit une seconde fois, elle reste")
attendre(lambda: O._g["pause"] > time.time(), 15); O._noter(texte="", etat="ecoute"); attendre(lambda: O._g["geste"], 12); print("INFO      le navigateur laisse la page parler sans un clic :", O._g["geste"]); E.cacher(); E.fermer()

print("\nProgrammes officiels des grandes IA")
for k in RF.IA:
    t = time.time(); r = RF.installer(k); print("   %s : %s (%.0f s) %s" % (RF.IA[k][3], r or "installé", time.time() - t, RF.programme(k)), flush=True)
    if not r:
        print("     compte :", RF.compte(k), flush=True)
        c = RF.Connexion(k); attendre(lambda: c.etat != "ouvre", 25); print("     connexion :", c.etat, c.url[:60], c.dit, flush=True); c.annuler()
print("\n%s" % ("Tout est bon" if not rates else "%d ÉCHEC(S)" % len(rates))); sys.stdout.flush(); os._exit(bool(rates))
