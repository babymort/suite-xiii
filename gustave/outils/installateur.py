#!/usr/bin/env python3
# GUSTAVE — écrit les installateurs Windows à partir de installer/modele.cmd : un pour le public (branche main), un pour les essais (branche beta).
#   python3 gustave/outils/installateur.py              --verifier : code de sortie 1 s'ils ne sont plus à jour
# Python vient du dépôt officiel NuGet de la fondation Python ; son empreinte est écrite ici, un fichier différent est refusé.
# Application développée par Matthieu Lamotte.
import os, sys
D = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "installer")
PYTHON, EMPREINTE, PYPDF = "3.13.9", "ea7541c98f77b6f344460b88db6e677573069979bcbf0ba18747cc2c125aba25", "7.4.2"
m = open(os.path.join(D, "modele.cmd"), encoding="utf-8").read(); ok = True
for nom, canal in (("Installer-GUSTAVE.cmd", "public"), ("Installer-GUSTAVE-beta.cmd", "beta")):
    t = m.replace("@CANAL@", canal).replace("@PYVERSION@", PYTHON).replace("@PYHASH@", EMPREINTE).replace("@PYPDF@", PYPDF).replace("\n", "\r\n").encode(); f = os.path.join(D, nom)
    if "--verifier" in sys.argv: ok = ok and os.path.exists(f) and open(f, "rb").read() == t
    else: open(f, "wb").write(t)
print("OK        installateurs à jour" if ok else "ÉCHEC     relancer outils/installateur.py"); sys.exit(not ok)
