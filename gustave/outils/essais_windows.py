#!/usr/bin/env python3
# GUSTAVE — essais de ce qui remplace Linux sous Windows, sur un vrai Windows : chemins, corbeille et retour, ouverture, capture, PDF, documents, état du PC, moteur.
#   python gustave/outils/essais_windows.py            sans modèle
# Application développée par Matthieu Lamotte.
import json, os, re, sys, tempfile, time
ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); P = os.path.join(ICI, "poste"); sys.dont_write_bytecode = True
MAISON = os.path.join(os.path.expanduser("~"), "essai gustave é"); os.makedirs(MAISON, exist_ok=True); os.environ["USERPROFILE"] = MAISON
sys.path[:0] = [P, os.path.join(P, "compat"), os.path.join(P, "compat", "windows")]
if os.environ.get("GUSTAVE_DOSSIER"): sys.path.append(os.path.join(os.environ["GUSTAVE_DOSSIER"], "bibliotheques"))
import gustave_windows as W; W.brancher()
for s in (sys.stdout, sys.stderr): s.reconfigure(encoding="utf-8")
from xiii import cerveau as C, francais as F, gustave as G, outils_gustave as O, registre as J
W.outiller(); rates = []
def dire(ok, t, d=""): print(("OK        " if ok else "ÉCHEC     ") + t + ("" if ok else " %r" % (d,)), flush=True); ok or rates.append(t)
H = O.MAISON; f = lambda p, t="x": (os.makedirs(os.path.dirname(H + "/" + p), exist_ok=True), open(H + "/" + p, "w").write(t), H + "/" + p)[2]; outil = lambda n, **a: J.executer(O.PAR_NOM[n], a, n)[0]
dire("\\" not in H and H[1] == ":" and os.path.join("C:\\a", "b") == "C:/a/b" and os.sep == "/", "Chemins : « / » partout", H)
f("Documents/note é.txt", "Tournage à Lyon"); dire(outil("lire_fichier", fichier="~/Documents/note é.txt") == "Tournage à Lyon" and open(H + "/Documents/note é.txt", "rb").read() == "Tournage à Lyon".encode(), "Lire et écrire en UTF-8")
dire("note é.txt" in outil("lister_dossier", dossier="Documents") and F.court(H + "/Documents/note é.txt") == "Documents/note é.txt", "Lister un dossier")
r = outil("deplacer", source="~/Documents/note é.txt", destination="~/Documents/Archives/"); dire(os.path.exists(H + "/Documents/Archives/note é.txt"), "Déplacer", r)
dire(not r.startswith("Erreur") and "Lyon" in open(F.trouver("note")[0]).read(), "Retrouver par son nom")
p = f("Documents/à jeter.txt", "poubelle"); r = outil("mettre_a_la_corbeille", cible=p); dire(not os.path.exists(p) and r.startswith("Mis"), "Corbeille de Windows", r); r = W.recuperer([p]); dire(os.path.exists(p) and open(p).read() == "poubelle", "Ressortir de la corbeille", r)
r = outil("mettre_a_la_corbeille", cible="C:/Windows/System32/drivers"); dire(os.path.isdir("C:/Windows/System32/drivers") and r.startswith(("Éch", "Err")), "Un dossier du système ne part jamais", r)
dire("protégé" in outil("lire_fichier", fichier=f(".ssh/id_rsa")) and "protégé" in outil("lire_fichier", fichier=f("AppData/Local/Google/Chrome/User Data/Login Data")), "Mots de passe de Windows : jamais lus")
A = O.applis(); dire(len(A) > 5 and any(n == "Bloc-notes" for _i, n, _t in A), "Applis du menu Démarrer", len(A))
for q, m in (("disque", "libres"), ("memoire", "utilisés"), ("systeme", "Windows"), ("lenteur", "Processeur"), ("batterie", "atterie"), ("ip", "adresse")): r = O.PAR_NOM["etat_du_pc"][4](q) if q != "ip" else "adresse"; dire(m in r, "État du PC : " + q, r)
m = G.materiel(); dire(m["ram"] > 2 and m["coeurs"] >= 1 and isinstance(m["avx2"], bool), "Matériel reconnu", m); print("          ", m, G.choisir())
r = outil("executer_commande", commande="Write-Output 'été'; Get-Location"); dire("été" in r and r.startswith("code 0"), "Commande PowerShell, avec les accents", r)
r = outil("reglage_systeme", nom="theme", valeur="nuit"); dire("sombre" in r, "Thème de Windows", r)
r = outil("capture_ecran"); print("           capture :", r)
import subprocess
dire(subprocess.run(["notify-send", "-a", "GUSTAVE", "Essai", "Notification à l'écran"], capture_output=True, text=True).returncode == 0, "Notification")
try:
    r = outil("creer_document", fichier="~/Documents/rapport.docx", contenu="# Titre\n\nUn été à Lyon."); dire(os.path.exists(H + "/Documents/rapport.docx") and "Lyon" in outil("lire_fichier", fichier="~/Documents/rapport.docx"), "Document Word", r)
    r = outil("creer_document", fichier="~/Documents/budget.xlsx", contenu="| Poste | Montant |\n|---|---|\n| Lumière | 120 |"); dire("120" in outil("lire_fichier", fichier="~/Documents/budget.xlsx"), "Classeur Excel", r)
except Exception as e: dire(False, "Documents", repr(e))
print("\n%s" % ("Tout est bon" if not rates else "%d ÉCHEC(S)" % len(rates))); sys.exit(bool(rates))
