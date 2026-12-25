#!/usr/bin/env python3
# GUSTAVE — construit l'installateur .exe sous Windows, avec le compilateur C# livré dans Windows (.NET Framework 4).
#   python executable.py              refait seulement ce qui a changé depuis la dernière fois (empreinte des sources dans installer/executables.json)
#   python executable.py --verifier   code de sortie 1 si un .exe ne correspond plus à ses sources
# Application développée par Matthieu Lamotte.
import hashlib, json, os, subprocess, sys, tempfile
ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D = os.path.join(ICI, "installer"); WEB = os.path.join(ICI, "poste", "partage", "gustave-web"); LISTE = os.path.join(D, "executables.json")
CSC = os.path.join(os.environ.get("WINDIR", r"C:\Windows"), r"Microsoft.NET\Framework64\v4.0.30319\csc.exe")
lire = lambda f: open(f, "rb").read()
def empreinte(cmd):
    h = hashlib.sha256()
    for f in (cmd, os.path.join(D, "Installeur.cs"), os.path.join(D, "Installeur.manifest"), os.path.join(WEB, "gustave.ico"), os.path.join(WEB, "icone.png")): h.update(lire(f).replace(b"\r\n", b"\n") if not f.endswith(("ico", "png")) else lire(f))
    return h.hexdigest()
try: L = json.loads(lire(LISTE))
except (OSError, ValueError): L = {}
ok = True
for cmd, exe in (("Installer-GUSTAVE.cmd", "Installer-GUSTAVE.exe"), ("Installer-GUSTAVE-beta.cmd", "Installer-GUSTAVE-beta.exe")):
    c, x = os.path.join(D, cmd), os.path.join(D, exe); e = empreinte(c); bon = os.path.exists(x) and L.get(exe, {}).get("sources") == e and L[exe]["exe"] == hashlib.sha256(lire(x)).hexdigest()
    if "--verifier" in sys.argv: ok = ok and bon; continue
    if bon: print("À jour    ", exe); continue
    with tempfile.TemporaryDirectory() as t:
        with open(os.path.join(t, "installer.ps1"), "wb") as f: f.write(lire(c).split(b"#---PS---", 1)[1])
        r = subprocess.run([CSC, "/nologo", "/target:winexe", "/platform:anycpu", "/optimize+", "/codepage:65001", "/out:" + x, "/win32icon:" + os.path.join(WEB, "gustave.ico"), "/win32manifest:" + os.path.join(D, "Installeur.manifest"),
                            "/resource:%s,installer.ps1" % os.path.join(t, "installer.ps1"), "/resource:%s,icone.png" % os.path.join(WEB, "icone.png"),
                            "/r:System.dll", "/r:System.Drawing.dll", "/r:System.Windows.Forms.dll", os.path.join(D, "Installeur.cs")], capture_output=True)
    if r.returncode: sys.exit("ÉCHEC     " + r.stdout.decode("cp850", "replace"))
    L[exe] = {"sources": e, "exe": hashlib.sha256(lire(x)).hexdigest()}; print("Construit ", exe, os.path.getsize(x), "octets")
if "--verifier" not in sys.argv:
    with open(LISTE, "w", encoding="utf-8", newline="\n") as f: json.dump(L, f, indent=1); f.write("\n")
print("OK" if ok else "ÉCHEC     relancer outils/executable.py sous Windows"); sys.exit(not ok)
