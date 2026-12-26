# GUSTAVE sous Windows : ce que le cerveau d'OS XIII demande à Linux, fait avec Windows. Le cerveau lui-même n'est pas modifié.
#   brancher()        avant de charger le cerveau : chemins écrits avec « / », textes en UTF-8, commandes de Linux traduites
#   outiller()        après : applis du menu Démarrer, état du PC, réglages, capture, corbeille
#   python gustave_windows.py GESTE …   les commandes traduites, chacune dans son programme (corbeille, ouvrir, notifier, capture…)
# Application développée par Matthieu Lamotte.
import base64, builtins, ctypes, functools, io, json, os, re, subprocess, sys, time, types
MOI = os.path.abspath(__file__); SANS_FENETRE = 0x08000000

# ------------------------------------------------------------------ chemins, textes, commandes
def _chemins():
    """Le cerveau compare des chemins écrits avec « / ». Windows les accepte partout : on les rend tous ainsi, sans toucher à ce qu'emploie Python lui-même."""
    import ntpath
    p = types.ModuleType("ntpath"); p.__dict__.update(ntpath.__dict__); d = lambda x: x.replace("\\", "/") if isinstance(x, str) and not x.startswith("\\\\?\\") else x
    for n in ("join", "normpath", "realpath", "abspath", "expanduser", "expandvars", "dirname", "relpath", "commonpath"):
        def f(*a, _o=getattr(ntpath, n), **k): return d(_o(*a, **k))
        setattr(p, n, f)
    p.sep, p.altsep = "/", "\\"; os.path = p; sys.modules["os.path"] = p; os.sep = "/"

def _textes():
    """Sans précision, un fichier texte est en UTF-8 et ses fins de ligne sont celles de Linux, comme sur OS XIII."""
    vrai = builtins.open
    @functools.wraps(vrai)
    def ouvrir(f, mode="r", buffering=-1, encoding=None, errors=None, newline=None, closefd=True, opener=None):
        if "b" not in mode:
            encoding = encoding or "utf-8"
            if newline is None and any(x in mode for x in "wax+"): newline = "\n" if "r" not in mode else None
        return vrai(f, mode, buffering, encoding, errors, newline, closefd, opener)
    builtins.open = ouvrir

def _remplacer():
    """Un fichier qu'un autre fil est en train de lire ne se remplace pas sous Windows : on insiste une seconde."""
    vrai = os.replace
    def replace(a, b, **k):
        for i in range(40):
            try: return vrai(a, b, **k)
            except PermissionError:
                if i == 39: raise
                time.sleep(.025)
    os.replace = replace

def traduire(c):
    """La commande de Windows qui fait la même chose, ou la même si elle existe aussi ici."""
    if isinstance(c, str) or not c: return c
    c = [str(x) for x in c]; n = os.path.basename(c[0]).lower().removesuffix(".exe"); moi = [sys.executable, "-I", "-B", MOI]; r = c[1:]
    if n == "gio" and r[:1] == ["trash"]: return moi + (["vider"] if "--empty" in r else ["corbeille"] + r[1:])
    if n == "xdg-open": return moi + ["ouvrir"] + r
    if n == "gtk-launch": return moi + ["ouvrir"] + r
    if n == "notify-send": return moi + ["notifier"] + r
    if n == "grim": return moi + ["capture"] + r
    if n == "pdftotext": return moi + ["pdf"] + r
    if n == "ps": return moi + ["programmes"]
    if n == "lpstat": return moi + ["imprimante"]
    if n == "lp": return moi + ["imprimer", r[-1]]
    if n == "pkill": return moi + ["tuer-moteur", re.sub(r"\D", "", r[-1])]
    if n in ("bash", "sh") and len(r) > 1 and r[0] in ("-lc", "-c"): return ["powershell", "-NoProfile", "-NonInteractive", "-Command", "[Console]::OutputEncoding=[Text.Encoding]::UTF8; " + r[1]]
    if n == "python3": return [sys.executable] + r
    if n == "systemctl" and r[:1] == ["poweroff"]: return ["shutdown", "/s", "/t", "5"]
    if n == "systemctl" and r[:1] == ["reboot"]: return ["shutdown", "/r", "/t", "5"]
    if n == "systemctl" and r[:1] == ["suspend"]: return ["rundll32", "powrprof.dll,SetSuspendState", "0,1,0"]
    if n == "xiii-verrou": return ["rundll32", "user32.dll,LockWorkStation"]
    if n == "xiii-suite": return moi + ["ouvrir", "https://suite-xiii.netlify.app/" + (r[0] if r else "")]
    return c

_travail = [None]
def _groupe():
    """Un « job » Windows : ce qu'on y met s'arrête avec GUSTAVE, même s'il est tué d'un coup."""
    if _travail[0] is None:
        k = ctypes.windll.kernel32; k.CreateJobObjectW.restype = ctypes.c_void_p; j = k.CreateJobObjectW(None, None)
        class B(ctypes.Structure): _fields_ = [("a", ctypes.c_int64), ("b", ctypes.c_int64), ("LimitFlags", ctypes.c_uint32), ("c", ctypes.c_size_t), ("d", ctypes.c_size_t), ("e", ctypes.c_uint32), ("f", ctypes.c_size_t), ("g", ctypes.c_uint32), ("h", ctypes.c_uint32)]
        class E(ctypes.Structure): _fields_ = [("base", B), ("io", ctypes.c_uint64 * 6), ("p", ctypes.c_size_t), ("q", ctypes.c_size_t), ("r", ctypes.c_size_t), ("s", ctypes.c_size_t)]
        i = E(); i.base.LimitFlags = 0x2000; k.SetInformationJobObject(ctypes.c_void_p(j), 9, ctypes.byref(i), ctypes.sizeof(i)); _travail[0] = j
    return _travail[0]

def _commandes():
    vrai = subprocess.Popen
    class Popen(vrai):
        def __init__(self, args, *a, preexec_fn=None, start_new_session=False, **k):
            k["creationflags"] = k.get("creationflags", 0) | SANS_FENETRE
            if (k.get("text") or k.get("universal_newlines")) and not k.get("encoding"): k["encoding"] = "utf-8"; k.setdefault("errors", "replace")
            if len(a) < 3 and k.get("stdin") is None: k["stdin"] = subprocess.DEVNULL          # hérité, le tuyau du lanceur, déjà lu par un autre fil, bloque le programme lancé
            super().__init__(traduire(args), *a, **k)
            if preexec_fn:                                            # « s'arrête avec nous » : le moteur ne doit pas rester seul
                ctypes.windll.kernel32.AssignProcessToJobObject(ctypes.c_void_p(_groupe()), ctypes.c_void_p(int(self._handle)))
    subprocess.Popen = Popen
    import signal
    if not hasattr(signal, "SIGKILL"): signal.SIGKILL = signal.SIGTERM
    os.getuid = lambda: 0
    os.killpg = lambda pid, _s: subprocess.run(["taskkill", "/F", "/T", "/PID", str(pid)], capture_output=True)
    os.getloadavg = lambda: (charge() / 100 * (os.cpu_count() or 1),) * 3

def brancher(maison=None):
    if maison: os.environ["USERPROFILE"] = maison
    _chemins(); _textes(); _remplacer(); _commandes()

# ------------------------------------------------------------------ la machine
class _Memoire(ctypes.Structure): _fields_ = [("n", ctypes.c_uint32), ("pct", ctypes.c_uint32)] + [(x, ctypes.c_uint64) for x in ("total", "libre", "pt", "pl", "vt", "vl", "x")]
def memoire():
    m = _Memoire(); m.n = ctypes.sizeof(m); ctypes.windll.kernel32.GlobalMemoryStatusEx(ctypes.byref(m)); return m.total, m.total - m.libre

def cartes():
    """[(nom, mémoire en Go)] : lu dans le registre, seul endroit qui donne plus de 4 Go."""
    import winreg
    R = []; base = r"SYSTEM\CurrentControlSet\Control\Class\{4d36e968-e325-11ce-bfc1-08002be10318}"
    for i in range(12):
        try:
            with winreg.OpenKey(winreg.HKEY_LOCAL_MACHINE, "%s\\%04d" % (base, i)) as k:
                nom = winreg.QueryValueEx(k, "DriverDesc")[0]
                try: v = winreg.QueryValueEx(k, "HardwareInformation.qwMemorySize")[0]; v = int.from_bytes(v, "little") if isinstance(v, bytes) else v
                except OSError: v = 0
                R.append((nom, round(v / 1073741824, 1)))
        except OSError: pass
    return R

@functools.lru_cache(1)
def coeurs():
    """Cœurs physiques : le calcul n'accélère pas au-delà."""
    k = ctypes.windll.kernel32; n = ctypes.c_uint32(0); k.GetLogicalProcessorInformationEx(0, None, ctypes.byref(n)); b = ctypes.create_string_buffer(n.value)
    if not n.value or not k.GetLogicalProcessorInformationEx(0, b, ctypes.byref(n)): return os.cpu_count() or 2
    i = c = 0
    while i < n.value: c += 1; i += int.from_bytes(b.raw[i + 4:i + 8], "little") or n.value
    return c or 2

@functools.lru_cache(1)
def coeurs_vifs():
    """Parmi eux, les cœurs rapides : sur un processeur à deux sortes de cœurs, les petits font attendre les grands."""
    k = ctypes.windll.kernel32; n = ctypes.c_uint32(0); k.GetLogicalProcessorInformationEx(0, None, ctypes.byref(n)); b = ctypes.create_string_buffer(n.value)
    if not n.value or not k.GetLogicalProcessorInformationEx(0, b, ctypes.byref(n)): return coeurs()
    i = 0; E = []
    while i < n.value: E.append(b.raw[i + 9]); i += int.from_bytes(b.raw[i + 4:i + 8], "little") or n.value          # la classe de chaque cœur : la plus haute est la plus rapide
    return E.count(max(E)) if E else coeurs()

@functools.lru_cache(1)
def materiel():
    G = max(cartes(), key=lambda x: x[1], default=("", 0)); m = {"ram": round(memoire()[0] / 1073741824, 1), "avx2": bool(ctypes.windll.kernel32.IsProcessorFeaturePresent(40)), "vram": 0.0, "gpu": G[0], "coeurs": coeurs()}
    if G[1] >= 2: m["vram"] = G[1]                                    # une puce intégrée annonce la mémoire du PC, ou rien
    return m

class _T(ctypes.Structure): _fields_ = [("bas", ctypes.c_uint32), ("haut", ctypes.c_uint32)]
def charge(duree=.4):
    """Occupation du processeur, en pour cent."""
    def lire(): a = [_T(), _T(), _T()]; ctypes.windll.kernel32.GetSystemTimes(*map(ctypes.byref, a)); return [(x.haut << 32) + x.bas for x in a]
    a = lire(); time.sleep(duree); b = lire(); repos = b[0] - a[0]; tout = b[1] - a[1] + b[2] - a[2]; return max(0, min(100, 100 * (tout - repos) / tout)) if tout else 0

def version():
    v = sys.getwindowsversion(); return "Windows %s (%d)" % ("11" if v.build >= 22000 else "10", v.build)

# ------------------------------------------------------------------ les outils du cerveau
def applis():
    """Les raccourcis du menu Démarrer, puis les outils de la Suite XIII."""
    from xiii.outils_gustave import SUITE
    L = {}
    for d in (os.environ.get("ProgramData", "") + "/Microsoft/Windows/Start Menu/Programs", os.environ.get("APPDATA", "") + "/Microsoft/Windows/Start Menu/Programs"):
        for c, _d, fs in os.walk(d):
            for f in fs:
                n, e = os.path.splitext(f)
                if e.lower() in (".lnk", ".url") and not re.search(r"d[ée]sinstall|uninstall|readme|lisez", n, re.I): L.setdefault(n.lower(), (os.path.join(c, f), n, os.path.basename(c)))
    for n, c in (("Explorateur de fichiers", "explorer.exe"), ("Calculatrice", "calc.exe"), ("Bloc-notes", "notepad.exe"), ("Paint", "mspaint.exe"), ("Paramètres", "ms-settings:"), ("Gestionnaire des tâches", "taskmgr.exe")): L.setdefault(n.lower(), (c, n, "Windows"))
    return list(L.values()) + [("suite:" + k, k.upper() + " XIII", v) for k, v in SUITE.items()]

def etat_du_pc(quoi="lenteur"):
    from xiii import systeme as S, francais as F
    if quoi == "batterie":
        class B(ctypes.Structure): _fields_ = [("secteur", ctypes.c_ubyte), ("etat", ctypes.c_ubyte), ("pct", ctypes.c_ubyte), ("x", ctypes.c_ubyte), ("reste", ctypes.c_uint32), ("plein", ctypes.c_uint32)]
        b = B(); ctypes.windll.kernel32.GetSystemPowerStatus(ctypes.byref(b))
        return "Ce PC n'a pas de batterie." if b.etat & 128 or b.pct > 100 else "Batterie à %d %%, %s." % (b.pct, "en charge" if b.secteur == 1 else "sur batterie" + (", %d h %02d" % (b.reste // 3600, b.reste % 3600 // 60) if b.reste < 1 << 31 else ""))
    import shutil
    D = [(x, shutil.disk_usage(x + ":/")) for x in "CDEFGHIJKLMNOPQRSTUVWXYZ" if os.path.isdir(x + ":/")]; T, U = memoire(); m = "Mémoire : %s utilisés sur %s (%d %%)." % (S.humain(U), S.humain(T), 100 * U / T)
    if quoi == "disque": return "\n".join("Disque %s: : il reste **%s** libres sur %s (%d %% utilisés)." % (x, S.humain(d.free), S.humain(d.total), 100 * d.used / max(1, d.total)) for x, d in D)
    if quoi == "memoire": return m
    if quoi == "wifi":
        o = subprocess.run(["netsh", "wlan", "show", "interfaces"], capture_output=True, text=True, encoding="oem", errors="replace").stdout; s = re.search(r"^\s*SSID\s*: (.+)$", o, re.M); q = re.search(r"(\d+)%", o)
        return "Tu es sur le Wi-Fi **%s**%s." % (s.group(1).strip(), ", signal %s %%" % q.group(1) if q else "") if s else "Ce PC n'est pas en Wi-Fi."
    if quoi == "systeme":
        import platform
        return "\n".join(["**%s**" % version(), "- Processeur : %s" % (os.environ.get("PROCESSOR_IDENTIFIER") or platform.processor()), "- Mémoire : %s" % S.humain(T), "- Carte graphique : %s" % (materiel()["gpu"] or "inconnue"), "- GUSTAVE : %s" % numero()])
    if quoi == "mises_a_jour": return "Les mises à jour de Windows se voient dans Paramètres › Windows Update. GUSTAVE, lui, se met à jour seul (version %s)." % numero()
    if quoi == "applications": return "%d applications dans le menu Démarrer." % sum(not i.startswith("suite:") for i, _n, _t in applis())
    c = charge(1); P = [(a, int(b)) for a, _s, b in (l.rpartition("\t") for l in subprocess.run(["ps"], capture_output=True, text=True).stdout.splitlines()) if b.isdigit()][:3]; d = D[0][1]
    cause = "Le processeur est très chargé" if c > 80 else "La mémoire est presque pleine" if U > .85 * T else "Le disque est presque plein" if d.free < .07 * d.total else "Rien d'anormal en ce moment"
    return "%s.\n- Processeur : %d %% occupé.\n- %s%s\n- Disque : %s libres." % (cause, c, m, " Les plus gourmands : %s." % F.liste(["%s (%s)" % (n, S.humain(r)) for n, r in P]) if P else "", S.humain(d.free))

def numero():
    try: return json.load(open(os.path.join(os.environ.get("GUSTAVE_DOSSIER", ""), "etat.json"))).get("version", "?")
    except (OSError, ValueError): return "?"

def reglage(nom, valeur):
    import winreg
    v = str(valeur).strip().lower(); u = ctypes.windll.user32
    if nom == "theme":
        clair = not re.search(r"nuit|sombre|dark", v)
        with winreg.CreateKey(winreg.HKEY_CURRENT_USER, r"Software\Microsoft\Windows\CurrentVersion\Themes\Personalize") as k:
            for n in ("AppsUseLightTheme", "SystemUsesLightTheme"): winreg.SetValueEx(k, n, 0, winreg.REG_DWORD, int(clair))
        u.SendNotifyMessageW(0xFFFF, 0x1A, 0, "ImmersiveColorSet"); return "Thème de Windows : " + ("clair" if clair else "sombre")
    if nom == "volume":
        n = max(0, min(100, int(float(v))))
        for touche, fois in ((0xAE, 50), (0xAF, round(n / 2))):          # les touches de volume : deux pour cent par appui
            for _ in range(fois): u.keybd_event(touche, 0, 0, 0); u.keybd_event(touche, 0, 2, 0)
        return "Volume : %d %%" % (2 * round(n / 2))
    if nom == "luminosite":
        n = max(0, min(100, int(float(v)))); r = subprocess.run(["bash", "-c", "(Get-CimInstance -Namespace root/WMI -ClassName WmiMonitorBrightnessMethods | Invoke-CimMethod -MethodName WmiSetBrightness -Arguments @{Timeout=1;Brightness=%d}).ReturnValue" % n], capture_output=True, text=True)
        return "Luminosité : %d %%" % n if r.returncode == 0 and not r.stderr.strip() else "Erreur : cet écran ne se règle pas depuis Windows, seulement avec ses boutons"
    return "Erreur : ne pas déranger se règle dans Paramètres › Système › Notifications" if nom == "ne_pas_deranger" else "Erreur : réglage inconnu"

def recuperer(chemins):
    """Sort de la corbeille de Windows ce qu'on vient d'y mettre : chaque fichier $R… a sa fiche $I… avec son chemin d'avant."""
    import glob, shutil
    n = 0; F = []
    for r in {c[:2].upper() for c in map(str, chemins) if c[1:2] == ":"}: F += glob.glob(r + "/$Recycle.Bin/*/$I*")
    F.sort(key=lambda f: -os.path.getmtime(f))
    for c in chemins:
        for f in F:
            try: b = open(f, "rb").read(); t = (b[28:] if b[:8] == b"\2\0\0\0\0\0\0\0" else b[24:]).decode("utf-16-le", "replace").split("\0")[0].replace("\\", "/")
            except OSError: continue
            r = os.path.join(os.path.dirname(f), "$R" + os.path.basename(f)[2:])
            if t.lower() == str(c).replace("\\", "/").lower() and os.path.exists(r) and not os.path.exists(c): os.makedirs(os.path.dirname(c), exist_ok=True); shutil.move(r, c); os.remove(f); n += 1; break
    return "%d récupéré" % n if n == len(chemins) else "Erreur : je n'ai retrouvé que %d fichiers sur %d dans la corbeille" % (n, len(chemins)) if n else "Erreur : je ne le retrouve pas dans la corbeille"

SECRETS = re.compile(r"/appdata/(?:roaming|local)/(?:microsoft/(?:credentials|protect|vault|edge)|google/chrome|mozilla|bravesoftware|bitwarden|1password|keepass\w*|gnupg|github cli|claude|thunderbird)(?:/|$)|/ntuser\.dat|/windows/system32/config(?:/|$)|/\$recycle\.bin(?:/|$)", re.I)
def outiller():
    """Remplace, dans le cerveau déjà chargé, les outils qui ne peuvent venir que du système."""
    from xiii import cerveau as C, ecoute, outils_gustave as O, registre as J
    vrai = O.SECRET
    class Secret:                                                    # les coins où Windows range mots de passe et sessions
        @staticmethod
        def search(t): t = str(t).replace("\\", "/"); return SECRETS.search(t) or vrai.search(t)
        pattern = vrai.pattern
    O.SECRET = C.SECRET = Secret; O.applis = C.applis = applis; ecoute.possible = lambda: False
    def regler(nom, valeur): return reglage(nom, valeur)
    def commande(commande):
        if [d for d in J.interdits() if os.path.isdir(d)]: return "Erreur : des dossiers me sont interdits et je ne peux pas les cacher à une commande sous Windows"
        from xiii.accords import courir
        r = courir(["bash", "-c", commande], 300, cwd=O.MAISON); return ("code %d\n" % r.returncode + (r.stdout + r.stderr)[-6000:]).strip()
    N = {"etat_du_pc": (None, etat_du_pc), "reglage_systeme": (None, regler), "executer_commande": ("Lance une commande PowerShell quand aucun autre outil ne convient.", commande), "melangeur_reseau": None}
    O.OUTILS[:] = [o if o[0] not in N else (o[0], N[o[0]][0] or o[1], o[2], o[3], N[o[0]][1]) for o in O.OUTILS if N.get(o[0], 1)]; O.PAR_NOM.clear(); O.PAR_NOM.update({o[0]: o for o in O.OUTILS})
    O.o_recuperer = recuperer                          # « annule » passe par là
    O.CACHES[:] = [o if o[0] != "recuperer" else (*o[:4], recuperer) for o in O.CACHES]

# ------------------------------------------------------------------ les gestes, chacun dans son programme
def _w(p): return os.path.abspath(p).replace("/", "\\")
def corbeille(L):
    class S(ctypes.Structure): _fields_ = [("h", ctypes.c_void_p), ("f", ctypes.c_uint), ("de", ctypes.c_wchar_p), ("vers", ctypes.c_wchar_p), ("opt", ctypes.c_ushort), ("annule", ctypes.c_int), ("n", ctypes.c_void_p), ("titre", ctypes.c_wchar_p)]
    if not all(os.path.lexists(x) for x in L): print("introuvable", file=sys.stderr); return 1
    if any(re.fullmatch(r"[A-Z]:\\?(?:Windows|Program Files(?: \(x86\))?|ProgramData|Users(?:\\[^\\]+)?)?|[A-Z]:\\Windows\\.*", os.path.realpath(_w(x)).replace("/", "\\"), re.I) for x in L): print("je ne supprime pas un dossier entier du système", file=sys.stderr); return 1
    b = ctypes.create_unicode_buffer("\0".join(map(_w, L)) + "\0\0"); s = S(None, 3, ctypes.cast(b, ctypes.c_wchar_p), None, 0x40 | 0x10 | 0x4 | 0x400 | 0x4000, 0, None, None)          # à la corbeille, sans question ; refuse plutôt que d'effacer pour de bon
    r = ctypes.windll.shell32.SHFileOperationW(ctypes.byref(s))
    if r or s.annule: print("Windows n'a pas pu mettre ce fichier à la corbeille (code %d)" % r, file=sys.stderr); return 1
    return 0
def ouvrir(x):
    try: os.startfile(x if "://" in x or x.startswith("ms-") or not os.path.exists(x) else _w(x)); return 0
    except OSError as e: print(e, file=sys.stderr); return 1
def notifier(a):
    import winreg
    T = []; i = 0
    while i < len(a):
        if a[i] in ("-a", "-i", "-u", "-t", "-A", "-h", "-r"): i += 2; continue
        if not a[i].startswith("--"): T.append(a[i])
        i += 1
    with winreg.CreateKey(winreg.HKEY_CURRENT_USER, r"Software\Classes\AppUserModelId\XIII.GUSTAVE") as k: winreg.SetValueEx(k, "DisplayName", 0, winreg.REG_SZ, "GUSTAVE")
    from xml.sax.saxutils import escape
    x = "<toast><visual><binding template='ToastGeneric'>%s</binding></visual></toast>" % "".join("<text>%s</text>" % escape(t[:300]) for t in T[:2])
    s = "[Windows.UI.Notifications.ToastNotificationManager,Windows.UI.Notifications,ContentType=WindowsRuntime]|Out-Null;[Windows.Data.Xml.Dom.XmlDocument,Windows.Data.Xml.Dom,ContentType=WindowsRuntime]|Out-Null;$x=New-Object Windows.Data.Xml.Dom.XmlDocument;" \
        "$x.LoadXml([Text.Encoding]::UTF8.GetString([Convert]::FromBase64String('%s')));[Windows.UI.Notifications.ToastNotificationManager]::CreateToastNotifier('XIII.GUSTAVE').Show([Windows.UI.Notifications.ToastNotification]::new($x))" % base64.b64encode(x.encode()).decode()
    return subprocess.run(["powershell", "-NoProfile", "-NonInteractive", "-EncodedCommand", base64.b64encode(s.encode("utf-16-le")).decode()], creationflags=SANS_FENETRE).returncode
def capture(f):
    s = "Add-Type -AssemblyName System.Windows.Forms,System.Drawing;$r=[Windows.Forms.SystemInformation]::VirtualScreen;$b=New-Object Drawing.Bitmap $r.Width,$r.Height;$g=[Drawing.Graphics]::FromImage($b);$g.CopyFromScreen($r.Left,$r.Top,0,0,$b.Size);$b.Save('%s')" % _w(f).replace("'", "''")
    r = subprocess.run(["powershell", "-NoProfile", "-NonInteractive", "-Command", s], capture_output=True, creationflags=SANS_FENETRE); ok = r.returncode == 0 and os.path.exists(f); ok or print("l'écran n'a pas pu être photographié", file=sys.stderr); return 0 if ok else 1
def pdf(a):
    n = 10 ** 6
    if "-l" in a: i = a.index("-l"); n = int(a[i + 1]); del a[i:i + 2]
    f = [x for x in a if not x.startswith("-") or x == "-"][0]
    try: sys.path.insert(0, os.path.join(os.environ.get("GUSTAVE_DOSSIER", ""), "bibliotheques")); from pypdf import PdfReader
    except ImportError: print("pypdf manque", file=sys.stderr); return 1
    r = PdfReader(io.BytesIO(sys.stdin.buffer.read()) if f == "-" else f); sys.stdout.buffer.write("\n\n".join((p.extract_text() or "") for p in r.pages[:n]).encode()); return 0
def programmes():
    """Nom et mémoire de chaque programme, les plus gros d'abord."""
    import csv
    o = subprocess.run(["tasklist", "/FO", "CSV", "/NH"], capture_output=True, text=True, encoding="oem", errors="replace", creationflags=SANS_FENETRE).stdout; T = {}
    for l in csv.reader(o.splitlines()):
        if len(l) > 4: n = l[0].removesuffix(".exe"); T[n] = T.get(n, 0) + int(re.sub(r"\D", "", l[4]) or 0) * 1024
    for n, m in sorted(T.items(), key=lambda x: -x[1])[:40]: print("%s\t%d" % (n, m))
    return 0
def tuer_moteur(port):
    """Le moteur resté d'une session précédente, s'il écoute encore ce port ; aucun autre programme."""
    for l in subprocess.run(["netstat", "-ano", "-p", "TCP"], capture_output=True, text=True, encoding="oem", errors="replace", creationflags=SANS_FENETRE).stdout.splitlines():
        m = re.match(r"\s*TCP\s+127\.0\.0\.1:%s\s+\S+\s+\S+\s+(\d+)" % port, l)
        if m: subprocess.run(["taskkill", "/F", "/FI", "PID eq " + m.group(1), "/FI", "IMAGENAME eq llama-server.exe"], capture_output=True, creationflags=SANS_FENETRE)
    return 0
def imprimante():
    import winreg
    try:
        with winreg.OpenKey(winreg.HKEY_CURRENT_USER, r"Software\Microsoft\Windows NT\CurrentVersion\Windows") as k: print("destination: " + winreg.QueryValueEx(k, "Device")[0].split(",")[0])
    except OSError: pass
    return 0
def imprimer(f):
    try: os.startfile(_w(f), "print"); return 0
    except OSError: print("aucun programme ne sait imprimer ce fichier", file=sys.stderr); return 1

if __name__ == "__main__":
    for s in (sys.stdout, sys.stderr):
        if s: s.reconfigure(encoding="utf-8")
    g, a = sys.argv[1], sys.argv[2:]
    sys.exit({"corbeille": lambda: corbeille(a), "vider": lambda: 0 if ctypes.windll.shell32.SHEmptyRecycleBinW(None, None, 7) in (0, -2147418113) else 1, "ouvrir": lambda: ouvrir(a[0]), "notifier": lambda: notifier(a), "capture": lambda: capture(a[0]), "pdf": lambda: pdf(a),
              "programmes": programmes, "tuer-moteur": lambda: tuer_moteur(a[0]), "imprimante": imprimante, "imprimer": lambda: imprimer(a[0])}[g]())
