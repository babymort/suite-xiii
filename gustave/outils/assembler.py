#!/usr/bin/env python3
# GUSTAVE — assemble le dossier gustave/ de la Suite XIII à partir d'OS XIII (babymort/xiii-os), sa seule source.
#   python3 gustave/outils/assembler.py --source DOSSIER_XIII_OS        code de sortie 0, « inchange » ou « version X » sur la dernière ligne
# Prend le cerveau de GUSTAVE et tout ce qu'il appelle, sauf ce qui dessine une fenêtre (GTK). Un nouveau module ajouté dans OS XIII suit tout seul.
# Ne jamais corriger gustave/poste/xiii/ à la main : la correction serait écrasée. Elle se fait dans OS XIII.
# Application développée par Matthieu Lamotte.
import ast, datetime, hashlib, json, os, re, shutil, subprocess, sys
ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); POSTE = os.path.join(ICI, "poste")
RACINES = ["anciennes", "maison_auto", "avec_chatgpt", "carte_sd", "deroule_dit", "bilan_mois", "coffre_gustave", "plus_tard", "espaces_travail", "reunion", "passage", "ecrire_partout", "importer", "appels", "magasin", "video_web", "souris", "strata_ici", "mains", "moteur_ici", "livraison", "mesures", "orthographe", "pieces", "parcourir", "nommer", "lecons", "lecture", "connexions", "navigateur", "pilotage", "boutique", "apercu", "terminal", "secrets_projet", "fusion", "cerveau", "gustave", "majordome", "codeur", "programmes", "images", "page_locale", "competences"]
PARTAGE = ["gustave-web", "competences", "modeles", "methode"]   # données lues par le cerveau : la page de la fenêtre, les compétences livrées, la méthode
ESSAIS = {"carnets.py": "essais_carnets.py", "modules.py": "essais_modules.py", "courses.py": "essais_courses.py", "papiers.py": "essais_papiers.py", "avec_chatgpt.py": "essais_chatgpt.py", "faux_codex.py": "faux_codex.py", "maison_auto.py": "essais_maison_auto.py", "anciennes.py": "essais_anciennes.py", "tableaux.py": "essais_tableaux.py", "partager.py": "essais_partager.py", "musique.py": "essais_musique.py", "themes.py": "essais_themes.py", "compte.py": "essais_compte.py", "bac.py": "essais_bac.py", "ecart.py": "essais_ecart.py", "premiers_pas.py": "essais_premiers_pas.py", "pouce.py": "essais_pouce.py", "choix_ia.py": "essais_choix_ia.py", "suivi.py": "essais_suivi.py", "automatiser.py": "essais_automatiser.py", "travailler.py": "essais_travailler.py", "agent_code.py": "essais_agent_code.py", "a_ma_facon.py": "essais_a_ma_facon.py", "vitesse.py": "essais_vitesse.py", "vitesse.json": "essais_vitesse.json", "rangement.py": "essais_rangement.py", "connecteurs.py": "essais_connecteurs.py", "cartes.py": "essais_cartes.py", "petites_idees.py": "essais_petites_idees.py", "video_web.py": "essais_video_web.py", "magasin.py": "essais_magasin.py", "parle.py": "essais_parle.py", "voix_perso.py": "essais_voix_perso.py", "strata_ici.py": "essais_strata_ici.py", "mains.py": "essais_mains.py", "moteur_ici.py": "essais_moteur_ici.py", "systemes.py": "essais_systemes.py", "connexions.py": "essais_connexions.py", "pilotage.py": "essais_pilotage.py", "lecons.py": "essais_lecons.py", "echange.py": "essais_echange.py", "parcourir.py": "essais_parcourir.py", "copies.py": "essais_copies.py", "deroules.py": "essais_deroules.py", "terminal.py": "essais_terminal.py", "changements.py": "essais_changements.py", "compteurs.py": "essais_compteurs.py", "apercu.py": "essais_apercu.py", "reprise.py": "essais_reprise.py", "tunnel.py": "essais_telephone.py", "mise_en_page.py": "essais_mise_en_page.py", "projets_ia.py": "essais_projets.py", "lire_pdf.py": "essais_pdf.py", "version.py": "essais_version.py", "voisinage.py": "essais_voisinage.py", "alpha.py": "essais_alpha.py", "chantier.py": "essais_chantier.py", "pont.py": "essais_pont.py", "page_locale.py": "essais_page.py", "reglages.py": "essais_reglages.py", "avec_claude.py": "essais_claude.py", "faux_claude.py": "faux_claude.py", "faux_anthropic.py": "faux_anthropic.py", "puissance.py": "essais_puissance.py", "apprendre.py": "essais_apprendre.py", "aiguillage.py": "essais_aiguillage.py", "equipe.py": "essais_equipe.py", "confort.py": "essais_confort.py", "oral.py": "essais_oral.py", "monde.py": "essais_monde.py", "causette.py": "essais_causette.py", "emplacements.py": "essais_dossiers.py", "commun.py": "essais_commun.py", "faux_google.js": "faux_google.js", "competences.py": "essais_competences.py", "regard.py": "essais_regard.py", "emprunt.py": "essais_emprunt.py", "trouver_competences.py": "essais_trouver.py", "moteurs.py": "essais_moteurs.py", "arriere.py": "essais_arriere.py", "partout.py": "essais_partout.py", "atelier_image.py": "essais_atelier.py", "videos.py": "essais_videos.py", "veille_ia.py": "essais_veille.py"}
ECARTES = {"maj"}                                     # la mise à jour d'OS XIII ne concerne pas les autres systèmes
FENETRE = {"Gtk", "Gdk", "Adw", "Pango", "WebKit", "GdkPixbuf", "Gtk4LayerShell", "Vte", "Gst"}

def lire(f):
    with open(f, encoding="utf-8") as o: return o.read()

def appels(source, m):
    """(modules appelés dès l'ouverture, modules appelés plus tard, dessine une fenêtre)"""
    a = ast.parse(lire(os.path.join(source, m + ".py"))); tot, tard, fen = set(), set(), False
    haut = {id(x) for x in ast.walk(ast.Module([n for n in a.body if not isinstance(n, (ast.FunctionDef, ast.ClassDef))], []))}
    for n in ast.walk(a):
        if not isinstance(n, ast.ImportFrom): continue
        if n.module == "gi.repository" and id(n) in haut and FENETRE & {x.name for x in n.names}: fen = True
        if n.level == 1: (tot if id(n) in haut else tard).update([n.module.split(".")[0]] if n.module else [x.name for x in n.names])
    ex = lambda s: {x for x in s if os.path.exists(os.path.join(source, x + ".py"))} - ECARTES
    return ex(tot), ex(tard), fen

def modules(source):
    info = {}
    def voir(m):
        if m not in info: info[m] = appels(source, m); [voir(x) for x in info[m][0] | info[m][1]]
    [voir(m) for m in RACINES]
    def graphique(m, vus=()): return info[m][2] or any(graphique(x, (*vus, m)) for x in info[m][0] if x not in vus)
    for m in RACINES:
        if graphique(m): sys.exit("ÉCHEC : « %s » ouvre maintenant une fenêtre dès son chargement ; le cerveau de GUSTAVE doit rester sans interface." % m)
    garde = set()
    def prendre(m):
        if m in garde or graphique(m): return
        garde.add(m); [prendre(x) for x in info[m][0] | info[m][1]]
    [prendre(m) for m in RACINES]; return sorted(garde)

def fichiers():
    """Ce que reçoit un ordinateur : {chemin: (empreinte, taille)}. Fins de ligne normalisées, pour la même empreinte partout."""
    r = {}
    for d, ds, fs in os.walk(POSTE):
        ds[:] = sorted(x for x in ds if x != "__pycache__")
        for f in sorted(fs):
            p = os.path.join(d, f); b = open(p, "rb").read(); r[os.path.relpath(p, POSTE).replace(os.sep, "/")] = [hashlib.sha256(b).hexdigest(), len(b)]
    return r

def git(source, *a):
    return subprocess.run(["git", "-C", source, *a], capture_output=True, text=True).stdout.strip()

def nouveautes(depot, avant):
    """Les messages d'envoi qui parlent de GUSTAVE depuis la dernière version, écrits comme des nouveautés."""
    L = git(depot, "log", "-60", "--format=%s", *([avant + "..HEAD"] if avant and git(depot, "cat-file", "-t", avant) == "commit" else []), "--", "config/includes.chroot/usr/lib/xiii/xiii").splitlines()
    L = [x.split(" : ", 1)[1] if x.lower().startswith("gustave : ") else x for x in L if "gustave" in x.lower() and not x.lower().startswith(("feuille de route", "merge", "revert"))]
    L = [y.strip() for x in L for y in x.split(" ; ")]                                                                   # une nouveauté par ligne : la page « Version et mise à jour » les montre
    L = [re.sub(r"\s*\((GU|GD|Z)\d+\)", "", x) for x in L if not re.search(r"(?<!page )module|version figée|épreuve|\blot\b|\bessais?\b", x, re.I)]       # le vocabulaire d'atelier n'intéresse pas la personne
    return list(dict.fromkeys(x[:1].upper() + x[1:] for x in L))[:8] or ["Améliorations du cerveau de GUSTAVE"]

def telephone(depot):
    """La source de l'application Android et sa page (la même que sur le PC, plus le tunnel). apk.py en fait un APK quand quelque chose a changé."""
    import importlib.util
    o, d = os.path.join(depot, "telephone"), os.path.join(ICI, "telephone"); s = importlib.util.spec_from_file_location("page_tel", os.path.join(o, "page.py")); P = importlib.util.module_from_spec(s); s.loader.exec_module(P); P.ecrire(os.path.join(d, "page"))
    shutil.rmtree(os.path.join(d, "app"), ignore_errors=True); shutil.copytree(o, os.path.join(d, "app"), ignore=shutil.ignore_patterns("page.py", "__pycache__"))

def main():
    depot = sys.argv[sys.argv.index("--source") + 1]; source = os.path.join(depot, "config/includes.chroot/usr/lib/xiii/xiii")
    L = modules(source); page = re.search(r"/api/plus/\(([\w|]+)\)", lire(os.path.join(source, "page_locale.py"))).group(1).split("|"); oublies = [x for x in page if x not in L]
    if oublies: sys.exit("ÉCHEC : la page de GUSTAVE appelle %s, absent de l'application. À ajouter à RACINES." % ", ".join(oublies))
    dest = os.path.join(POSTE, "xiii"); shutil.rmtree(dest, ignore_errors=True); os.makedirs(dest)
    open(os.path.join(dest, "__init__.py"), "w").close()
    for m in L:
        with open(os.path.join(dest, m + ".py"), "w", encoding="utf-8", newline="\n") as o: o.write(lire(os.path.join(source, m + ".py")))
    for x in PARTAGE:
        d = os.path.join(POSTE, "partage", x); shutil.rmtree(d, ignore_errors=True); shutil.copytree(os.path.join(depot, "config/includes.chroot/usr/share/xiii", x), d)
    for a, b in ESSAIS.items(): shutil.copyfile(os.path.join(depot, "tests", a), os.path.join(ICI, "outils", b))      # essais d'OS XIII joués aussi sous Windows
    telephone(depot)
    fm, fv = os.path.join(ICI, "manifeste.json"), os.path.join(ICI, "version.json"); f = fichiers()
    ancien = json.loads(lire(fm)) if os.path.exists(fm) else {"numero": 0, "fichiers": {}}; v = json.loads(lire(fv)) if os.path.exists(fv) else {"nouveautes": []}
    print("%d modules : %s" % (len(L), ", ".join(L)))
    if ancien["fichiers"] == f: return print("inchange")
    n = ancien["numero"] + 1; ver = "0.%d" % n; jour = datetime.date.today().isoformat(); tete = git(depot, "rev-parse", "HEAD")
    v = {"version": ver, "date": jour, "source": {"depot": "babymort/xiii-os", "commit": tete}, "nouveautes": ([{"version": ver, "date": jour, "lignes": nouveautes(depot, (v.get("source") or {}).get("commit"))}] + v["nouveautes"])[:20]}
    for p, d in ((fv, v), (fm, {"nom": "GUSTAVE", "version": ver, "numero": n, "date": jour, "fichiers": f})):
        with open(p, "w", encoding="utf-8", newline="\n") as o: json.dump(d, o, ensure_ascii=False, indent=1); o.write("\n")
    if os.path.exists(fm + ".sig"): os.remove(fm + ".sig")              # une signature ne vaut que pour la liste qu'elle accompagne
    print("version " + ver)

if __name__ == "__main__": main()
