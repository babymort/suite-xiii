# OS XIII — essayer un programme à part (PJ8) : dans un Windows ou un Linux jetable, sans toucher à ce PC.
#   panneau()                 ce que ce PC sait faire, et ce qui manque
#   ordonner({faire: "essayer" | "activer" | "preparer" | "effacer", sorte, chemin, reseau})
# Windows : le Bac à sable de Microsoft (Windows Pro, Entreprise ou Éducation), et un Ubuntu à lui dans WSL. Linux : bubblewrap, le même bac que Flatpak, déjà là.
# Le programme est copié, jamais l'original. Sans Internet, sauf si la personne le coche. Rien de ses dossiers n'est visible. GUSTAVE ne lance jamais un essai de lui-même : tout part d'un clic, devant ce PC.
# Application développée par Matthieu Lamotte.
import os, re, shutil, subprocess, sys, tempfile, threading, time
from xml.sax.saxutils import escape
from . import gustave as G
WIN, MAC = sys.platform == "win32", sys.platform == "darwin"; MAXI = 2 << 30; DISTRO = "GUSTAVE-essai"; FONCTION = "Containers-DisposableClientVM"
_fait = {"dit": "", "encours": False}; _un = threading.Lock()
class Pas(ValueError):
    """Une phrase à montrer."""

def _sys(n): return os.path.join(os.environ.get("SystemRoot", r"C:\Windows"), "System32", n)
def _edition():
    """« Core » est l'édition Famille : Microsoft n'y met pas le Bac à sable."""
    try:
        import winreg
        with winreg.OpenKey(winreg.HKEY_LOCAL_MACHINE, r"SOFTWARE\Microsoft\Windows NT\CurrentVersion") as k: return str(winreg.QueryValueEx(k, "EditionID")[0])
    except (ImportError, OSError): return ""
def _wsl(*a, entree=None, delai=30):
    p = subprocess.run([_sys("wsl.exe"), *a], input=entree, capture_output=True, timeout=delai, creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0), env=dict(os.environ, WSL_UTF8="1")); return p.returncode, (p.stdout + p.stderr).decode("utf-8", "replace").replace("\0", "")
def _distro():
    try: c, t = _wsl("--list", "--quiet"); return not c and DISTRO in t.split()
    except (OSError, subprocess.SubprocessError): return False

def sortes():
    """[{id, nom, pret, dit, geste}] : geste est ce qu'il reste à faire, d'un clic."""
    if WIN:
        ed = _edition(); la = os.path.isfile(_sys("WindowsSandbox.exe")); famille = ed.startswith("Core"); w = os.path.isfile(_sys("wsl.exe")); d = w and _distro()
        return [{"id": "windows", "nom": "Un Windows à part", "pret": la, "geste": "" if la or famille else "activer", "dit": "Le Bac à sable de Microsoft. Tout s'efface quand tu fermes sa fenêtre." if la else "Ton Windows est l'édition Famille : Microsoft réserve le Bac à sable à Windows Pro." if famille else "Le Bac à sable de Microsoft est dans ton Windows, mais éteint. L'allumer demande ton accord et un redémarrage."},
                {"id": "linux", "nom": "Un Linux à part", "pret": d, "geste": "effacer" if d else "preparer" if w else "", "dit": "Un Ubuntu rien que pour tes essais, qui ne voit pas tes disques. Ce que tu y fais reste jusqu'à ce que tu l'effaces." if d else "Un Ubuntu rien que pour tes essais. Environ 1 Go sur le disque." if w else "Il faut WSL, le Linux de Windows : installe-le depuis le Microsoft Store."}]
    if MAC: return []
    b = bool(shutil.which("bwrap")); return [{"id": "linux", "nom": "Un Linux à part", "pret": b, "geste": "", "dit": "Le programme tourne enfermé : il ne voit ni tes dossiers, ni les autres programmes. Tout s'efface quand tu fermes sa fenêtre." if b else "Il manque bubblewrap. Installe le paquet « bubblewrap » avec le gestionnaire de logiciels."}]
def resume(): return "Dans un Windows ou un Linux jetable." if WIN else "Pas sur Mac pour l'instant." if MAC else "Dans un Linux jetable."
def panneau(): return {"L": sortes(), "dit": _fait["dit"], "encours": _fait["encours"], "windows": WIN, "mac": MAC}

def _coin(): return os.path.join(G.DOSSIER, "essais")
def _menage():
    """Les copies des essais d'avant-hier."""
    for x in os.listdir(_coin()) if os.path.isdir(_coin()) else ():
        p = os.path.join(_coin(), x)
        if os.path.getmtime(p) < time.time() - 2 * 86400: shutil.rmtree(p, ignore_errors=True)
def copier(chemin):
    """(dossier de la copie, nom). L'original n'entre jamais dans le bac."""
    c = os.path.realpath(os.path.expanduser(str(chemin or "").strip().strip('"')))
    if not str(chemin or "").strip() or not os.path.exists(c): raise Pas("Je ne trouve pas ce fichier.")
    if os.path.dirname(c) == c or c == os.path.realpath(os.path.expanduser("~")): raise Pas("Choisis un fichier ou un dossier précis, pas tout le disque.")
    n, k = 0, 0
    for d, _ds, fs in os.walk(c) if os.path.isdir(c) else [(os.path.dirname(c), [], [os.path.basename(c)])]:
        for f in fs:
            try: n += os.lstat(os.path.join(d, f)).st_size; k += 1
            except OSError: pass
            if n > MAXI or k > 20000: raise Pas("C'est trop gros pour un essai : deux gigaoctets au plus.")
    _menage(); os.makedirs(_coin(), exist_ok=True); ou = tempfile.mkdtemp(prefix=time.strftime("%Y%m%d-%H%M%S-"), dir=_coin()); nom = os.path.basename(c); but = os.path.join(ou, "Essai"); os.makedirs(but)
    if os.path.isdir(c): shutil.copytree(c, os.path.join(but, nom), symlinks=True, ignore=shutil.ignore_patterns(".git", "node_modules", ".env", "*.pem", "*.key"))
    else: shutil.copy2(c, os.path.join(but, nom))
    return but, nom

def fiche_windows(dossier, reseau=False):
    """Le fichier .wsb : pas d'Internet, pas de presse-papiers, pas de micro ni de caméra, la copie en lecture seule."""
    oui = lambda b: "Enable" if b else "Disable"
    return ("<Configuration>\n <VGpu>Disable</VGpu>\n <Networking>%s</Networking>\n <ClipboardRedirection>Disable</ClipboardRedirection>\n <PrinterRedirection>Disable</PrinterRedirection>\n <AudioInput>Disable</AudioInput>\n <VideoInput>Disable</VideoInput>\n <ProtectedClient>Enable</ProtectedClient>\n"
            " <MappedFolders>\n  <MappedFolder>\n   <HostFolder>%s</HostFolder>\n   <SandboxFolder>C:\\Essai</SandboxFolder>\n   <ReadOnly>true</ReadOnly>\n  </MappedFolder>\n </MappedFolders>\n <LogonCommand>\n  <Command>explorer.exe C:\\Essai</Command>\n </LogonCommand>\n</Configuration>\n") % (oui(reseau), escape(dossier))
def commande_linux(dossier, reseau=False, env=None):
    """Le système en lecture seule, un dossier personnel vide, la copie et rien d'autre. L'écran seulement sous Wayland, où une fenêtre ne voit pas les autres."""
    env = os.environ if env is None else env; c = ["bwrap", "--unshare-all", "--die-with-parent", "--clearenv", "--ro-bind", "/usr", "/usr"]
    if reseau: c += ["--share-net", "--ro-bind-try", "/etc/resolv.conf", "/etc/resolv.conf", "--ro-bind-try", "/etc/ssl", "/etc/ssl", "--ro-bind-try", "/etc/ca-certificates", "/etc/ca-certificates"]
    for x in ("bin", "sbin", "lib", "lib32", "lib64"):
        if os.path.islink("/" + x): c += ["--symlink", os.readlink("/" + x), "/" + x]
        elif os.path.isdir("/" + x): c += ["--ro-bind", "/" + x, "/" + x]
    for x in ("/etc/fonts", "/etc/ld.so.cache", "/etc/ld.so.conf", "/etc/ld.so.conf.d", "/etc/alternatives"): c += ["--ro-bind-try", x, x]
    c += ["--proc", "/proc", "--dev", "/dev", "--tmpfs", "/tmp", "--tmpfs", "/run", "--tmpfs", "/home", "--bind", dossier, "/home/essai", "--chdir", "/home/essai", "--setenv", "HOME", "/home/essai", "--setenv", "PATH", "/usr/local/bin:/usr/bin:/bin", "--setenv", "TERM", "xterm-256color", "--setenv", "LANG", env.get("LANG", "C.UTF-8"), "--setenv", "PS1", "essai> "]
    r, w = env.get("XDG_RUNTIME_DIR", ""), env.get("WAYLAND_DISPLAY", "")
    if r and re.fullmatch(r"[\w.-]+", w) and os.path.exists(os.path.join(r, w)): c += ["--dir", "/run/essai", "--ro-bind", os.path.join(r, w), "/run/essai/" + w, "--setenv", "XDG_RUNTIME_DIR", "/run/essai", "--setenv", "WAYLAND_DISPLAY", w]
    return c + ["/bin/bash", "--norc"]
def _fenetre(c, titre):
    """Un terminal du bureau, avec cette commande dedans."""
    for t, a in (("xfce4-terminal", ["-T", titre, "-x"]), ("gnome-terminal", ["--title", titre, "--"]), ("kgx", ["--title", titre, "--"]), ("ptyxis", ["--title", titre, "--"]), ("konsole", ["-e"]), ("foot", []), ("alacritty", ["-e"]), ("kitty", []), ("xterm", ["-T", titre, "-e"]), ("x-terminal-emulator", ["-e"])):
        if shutil.which(t): subprocess.Popen([t, *a, *c], stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, start_new_session=True); return
    raise Pas("Je ne trouve pas de terminal sur ce bureau.")

def essayer(sorte, chemin, reseau=False):
    s = next((x for x in sortes() if x["id"] == sorte), None)
    if not s or not s["pret"]: raise Pas(s["dit"] if s else "Ce système à part n'existe pas ici.")
    d, nom = copier(chemin)
    if sorte == "windows":
        f = os.path.join(os.path.dirname(d), "essai.wsb")
        with open(f, "w", encoding="utf-8") as o: o.write(fiche_windows(d, reseau))
        os.startfile(f); return "Le Windows à part s'ouvre, compte une demi-minute. « %s » est dans C:\\Essai." % nom
    if WIN:
        import io, tarfile
        b = io.BytesIO(); t = tarfile.open(fileobj=b, mode="w"); t.add(os.path.join(d, nom), nom); t.close()
        c, r = _wsl("-d", DISTRO, "-u", "root", "--", "sh", "-c", "mkdir -p /essai && tar -xf - -C /essai && chmod -R u+rwX /essai", entree=b.getvalue(), delai=300)
        if c: raise Pas("La copie dans le Linux à part n'a pas marché : " + r.strip()[:160])
        dans = ["--", "bash"] if reseau else ["--", "unshare", "-n", "bash"]; subprocess.Popen([_sys("wsl.exe"), "-d", DISTRO, "-u", "root", "--cd", "/essai", *dans], creationflags=getattr(subprocess, "CREATE_NEW_CONSOLE", 0)); return "Le Linux à part est ouvert. « %s » est dans /essai." % nom
    _fenetre(commande_linux(d, reseau), "Essai à part"); return "La fenêtre de l'essai est ouverte. « %s » est dans ce dossier, tape ./ puis son nom." % nom

def _fond(f, dit):
    if not _un.acquire(blocking=False): raise Pas("C'est déjà en cours.")
    _fait.update(dit=dit, encours=True)
    def g():
        try: _fait["dit"] = f()
        except (Pas, OSError, subprocess.SubprocessError) as e: _fait["dit"] = str(e)[:240] or "Ça n'a pas marché."
        finally: _fait["encours"] = False; _un.release()
    threading.Thread(target=g, daemon=True).start()
def _activer():
    """Windows demande lui-même l'accord de l'administrateur : GUSTAVE n'a pas ce droit et ne le garde pas."""
    c = "$p = Start-Process dism.exe -Verb RunAs -Wait -PassThru -ArgumentList '/online','/enable-feature','/featurename:%s','/all','/norestart'; exit $p.ExitCode" % FONCTION
    r = subprocess.run(["powershell", "-NoProfile", "-NonInteractive", "-Command", c], capture_output=True, timeout=900, creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0)).returncode
    if r in (0, 3010): return "C'est fait. Redémarre ton PC, puis reviens ici."
    raise Pas("Windows n'a pas allumé le Bac à sable. Soit l'accord a été refusé, soit la virtualisation est éteinte dans le BIOS.")
CONF = "[automount]\nenabled=false\nmountFsTab=false\n[interop]\nenabled=false\nappendWindowsPath=false\n"
def _preparer():
    c, t = _wsl("--install", "Ubuntu", "--name", DISTRO, "--no-launch", delai=3600)
    if c: raise Pas("WSL n'a pas pu l'installer. Mets WSL à jour dans le Microsoft Store, puis réessaie. Il dit : " + re.sub(r"\s+", " ", t).strip()[:120])
    c, t = _wsl("-d", DISTRO, "-u", "root", "--", "sh", "-c", "cat > /etc/wsl.conf", entree=CONF.encode(), delai=300); _wsl("--terminate", DISTRO)
    if c: _wsl("--unregister", DISTRO); raise Pas("Le Linux à part n'a pas pu être fermé à tes disques, je l'ai retiré.")
    return "Le Linux à part est prêt."
def regarder(ou=""):
    """Les dossiers et les fichiers, par leur nom seulement, pour choisir ce qu'on essaie. Téléchargements d'abord : c'est là que tombent les programmes dont on doute."""
    M = os.path.realpath(os.path.expanduser("~")); d = str(ou or "") or next((x for n in ("Downloads", "Téléchargements") if os.path.isdir(x := os.path.join(M, n))), M)
    if d == "racines" and WIN: import string; return {"chemin": "", "parent": "", "dossiers": [c + ":/" for c in string.ascii_uppercase if os.path.isdir(c + ":/")], "fichiers": []}
    d = os.path.realpath(d)
    try: E = sorted((x for x in os.scandir(d) if not x.name.startswith(".")), key=lambda x: x.name.lower())
    except OSError: raise Pas("Ce dossier ne s'ouvre pas.")
    def est(x):
        try: return x.is_dir()
        except OSError: return False
    return {"chemin": d.replace(os.sep, "/"), "parent": os.path.dirname(d).replace(os.sep, "/") if os.path.dirname(d) != d else "racines" if WIN else "", "dossiers": [x.name for x in E if est(x)][:300], "fichiers": [x.name for x in E if not est(x)][:300]}
def ordonner(c):
    f, s = c.get("faire"), str(c.get("sorte") or "")
    if f == "essayer": _fait["dit"] = essayer(s, c.get("chemin"), c.get("reseau") is True); return panneau()
    if f == "regarder": return regarder(c.get("ou"))
    L = {x["id"]: x["geste"] for x in sortes()}
    if f == "activer" and L.get("windows") == "activer": _fond(_activer, "Windows te demande ton accord")
    elif f == "preparer" and L.get("linux") == "preparer": _fond(_preparer, "Je prépare le Linux à part, quelques minutes")
    elif f == "effacer" and WIN and L.get("linux") == "effacer":
        if _wsl("--unregister", DISTRO, delai=120)[0]: raise Pas("Il est encore ouvert. Ferme sa fenêtre, puis réessaie.")
        _fait["dit"] = "Le Linux à part est effacé."
    else: raise Pas("Demande inconnue")
    return panneau()
DEMANDE = re.compile(r"\b(?:essai\w*|essay\w*|test\w*|lance\w*|ouvr\w*)\b.{0,80}\b(?:(?:bac a sable|sandbox)|(?:un |le )?(?:windows|linux) (?:a part|jetable|isole)|(?:sans (?:rien )?(?:risque|toucher a mon pc)))\b")
def repondre(texte):
    """« essaie ce programme dans un Windows à part » : il montre la porte, la personne clique."""
    from .francais import plat
    if not DEMANDE.search(plat(texte)) or not sortes(): return None
    L = [x["nom"][3:].lower() for x in sortes() if x["pret"]]; return ("Je peux t'ouvrir un %s, mais c'est toi qui lances l'essai" % " ou un ".join(L) if L else "Ça se prépare d'abord, une fois") + " : Réglages, Projets, « Essayer à part ». Choisis le fichier, je le copie dedans sans ouvrir l'original."
