# GUSTAVE sous Windows — écrire dans un autre programme (GL11), pour de vrai : une fenêtre avec un texte surligné et un champ de mot de passe.
#   python essais_ecrire.py poste poste/compat poste/compat/windows        Application développée par Matthieu Lamotte.
import os, subprocess, sys, tempfile, time
H = os.environ["HOME"] = os.environ["USERPROFILE"] = tempfile.mkdtemp(); sys.path[:0] = [os.path.abspath(x) for x in sys.argv[1:]]; sys.dont_write_bytecode = True
if sys.platform != "win32": print("OK        essai réservé à Windows"); sys.exit()
import gustave_windows; gustave_windows.brancher(maison=H)
for x in (sys.stdout, sys.stderr): x.reconfigure(encoding="utf-8")
import ecran_windows as E
from xiii import ecrire_partout as EP, regard as V
rates = []
def dire(ok, t, d=""): print(("OK        " if ok else "ÉCHEC     ") + "Écrire partout : " + t + ("" if ok else "  → %r" % (d,)), flush=True); ok or rates.append(t)
f = os.path.join(H, "fenetre.ps1"); sortie = os.path.join(H, "texte.txt")
open(f, "w", encoding="utf-8-sig").write("""
Add-Type -AssemblyName System.Windows.Forms
$w=New-Object Windows.Forms.Form; $w.Text='Courriel de '+$args[1]; $w.Width=600; $w.Height=300; $t=New-Object Windows.Forms.TextBox; $t.Multiline=($args[1] -ne 'passe'); $t.Dock='Fill'; if($args[1] -eq 'passe'){$t.PasswordChar='*'}
$t.Text='Avant. je vous envoi le devi. Après.'; $w.Controls.Add($t); $w.TopMost=$false
$w.Add_Shown({ $w.Activate(); $t.Focus(); $t.Select(7,22) }); $t.Add_TextChanged({ [IO.File]::WriteAllText($args0,$t.Text) }.GetNewClosure())
$m=New-Object Windows.Forms.Timer; $m.Interval=100; $s=$args[0]; $m.Add_Tick({ [IO.File]::WriteAllText($s,$t.Text) }); $m.Start(); [Windows.Forms.Application]::Run($w)
""".replace(" $t.Add_TextChanged({ [IO.File]::WriteAllText($args0,$t.Text) }.GetNewClosure())", ""))
P = []
def ouvrir(nom):
    P.append(subprocess.Popen(["powershell", "-NoProfile", "-ExecutionPolicy", "Bypass", "-WindowStyle", "Hidden", "-File", f, sortie + nom, nom])); fin = time.time() + 30
    while time.time() < fin:
        R = []
        @E.ctypes.WINFUNCTYPE(E.ctypes.c_int, E.ctypes.c_void_p, E.ctypes.c_void_p)
        def voir(x, _l):
            if E.U.IsWindowVisible(x) and E._texte(E.U.GetWindowTextW, x) == "Courriel de " + nom: R.append(x)
            return 1
        E.U.EnumWindows(voir, 0)
        if R: time.sleep(1); return R[0]
        time.sleep(.2)
    raise SystemExit("ÉCHEC     la fenêtre d'essai ne s'est pas ouverte")
lu = lambda nom="Lea": open(sortie + nom, encoding="utf-8").read()
E.cacher = lambda: None; V.fermer[0] = lambda: None; E.revenir = lambda: None
try:
    h = ouvrir("Lea"); n = E.programme(h); dire(n.lower() == "powershell" and EP.refuse(n, "Courriel"), "le programme de la fenêtre est reconnu, un terminal est refusé", n)
    E.programme = lambda x: "courriel"; E._copie("gardé par la personne"); c = E.copier(h); dire(c == "je vous envoi le devi.", "le texte surligné est copié", c); dire(E._lu() == "gardé par la personne", "le presse-papiers est rendu", E._lu())
    v = V.Vue("Courriel de Lea", b"x", h); V._vue[0] = v; EP.poser("je vous envoie le devis.\nÀ bientôt, Zoé €."); time.sleep(.6); dire(lu().replace("\r\n", "\n") == "Avant. je vous envoie le devis.\nÀ bientôt, Zoé €. Après.", "seul le passage surligné est remplacé, accents et lignes compris", lu()); dire(E._lu() == "gardé par la personne", "le presse-papiers est rendu après avoir écrit", E._lu())
    h = ouvrir("passe"); V._vue[0] = V.Vue("Courriel de passe", b"x", h); r = ""
    try: EP.poser("secret")
    except ValueError as x: r = str(x)
    time.sleep(.4); dire("mot de passe" in r and "secret" not in lu("passe"), "jamais dans un champ de mot de passe", (r, lu("passe")))
finally: [p.kill() for p in P]
print("\n%s" % ("Tout est bon." if not rates else "%d échec(s)" % len(rates))); sys.stdout.flush(); os._exit(bool(rates))
