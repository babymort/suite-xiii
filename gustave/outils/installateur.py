#!/usr/bin/env python3
# GUSTAVE — écrit les installateurs à partir de installer/modele.cmd (Windows) et installer/modele.sh (Mac, Linux) : un pour le public (branche main), un pour les essais (branche beta).
#   python3 gustave/outils/installateur.py              --verifier : code de sortie 1 s'ils ne sont plus à jour
# Windows : Python vient du dépôt officiel NuGet de la fondation Python. Mac et Linux : de python-build-standalone (Astral). Les empreintes sont écrites ici, un fichier différent est refusé.
# Application développée par Matthieu Lamotte.
import os, re, sys
D = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "installer")
PYTHON, EMPREINTE, PYPDF = "3.13.9", "ea7541c98f77b6f344460b88db6e677573069979bcbf0ba18747cc2c125aba25", "7.4.2"
PYDATE, MAC_ARM, MAC_X64 = "20251120", "29d38bd5fbe267b37cecac990015c662796edcf51c2f5e321d59ec06a1850816", "9da51afb00480a8ccd4909bd302c80d9c104d633c5e865cf37dd5e587185e125"
LINUX_X64, LINUX_ARM = "1bc9a94ab2425fb6ae58e45f69cab61647759b57895649701390822d976fa923", "fdc5d80488b64fcef3b99f297618f68e5374c13d89e888a66abeff4967afd308"
m = open(os.path.join(D, "modele.cmd"), encoding="utf-8").read(); s = open(os.path.join(D, "modele.sh"), encoding="utf-8").read(); ok = True
bib = " ".join(x.replace("@PYPDF@", PYPDF) for x in re.findall(r"'([\w-]+==[\w.@]+)'", m))          # les mêmes bibliothèques partout : la liste est dans modele.cmd
def rendre(f, b):
    global ok
    if "--verifier" in sys.argv: ok = ok and os.path.exists(f) and open(f, "rb").read() == b
    else: open(f, "wb").write(b)
for nom, canal, branche in (("Installer-GUSTAVE.sh", "public", "main"), ("Installer-GUSTAVE-beta.sh", "beta", "beta")):
    t = s
    for k, v in dict(CANAL=canal, BRANCHE=branche, NOM=nom, PYVERSION=PYTHON, PYDATE=PYDATE, MAC_ARM=MAC_ARM, MAC_X64=MAC_X64, LINUX_X64=LINUX_X64, LINUX_ARM=LINUX_ARM, BIBLIOTHEQUES=bib).items(): t = t.replace("@%s@" % k, v)
    rendre(os.path.join(D, nom), t.encode())
for nom, canal in (("Installer-GUSTAVE.cmd", "public"), ("Installer-GUSTAVE-beta.cmd", "beta")):
    t = m.replace("@CANAL@", canal).replace("@PYVERSION@", PYTHON).replace("@PYHASH@", EMPREINTE).replace("@PYPDF@", PYPDF).replace("\n", "\r\n").encode(); rendre(os.path.join(D, nom), t)
print("OK        installateurs à jour" if ok else "ÉCHEC     relancer outils/installateur.py"); sys.exit(not ok)
