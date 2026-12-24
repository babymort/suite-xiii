# Dossiers personnels, nom de la personne et minuteries, sans GNOME. Même nom et même réponse que GLib pour chaque fonction.
import itertools, os, re, sys, threading
MAISON = os.path.expanduser("~")

class UserDirectory:
    DIRECTORY_DESKTOP, DIRECTORY_DOCUMENTS, DIRECTORY_DOWNLOAD, DIRECTORY_MUSIC, DIRECTORY_PICTURES, DIRECTORY_PUBLIC_SHARE, DIRECTORY_TEMPLATES, DIRECTORY_VIDEOS = \
        "DESKTOP", "DOCUMENTS", "DOWNLOAD", "MUSIC", "PICTURES", "PUBLICSHARE", "TEMPLATES", "VIDEOS"

ANGLAIS = {"DESKTOP": "Desktop", "DOCUMENTS": "Documents", "DOWNLOAD": "Downloads", "MUSIC": "Music", "PICTURES": "Pictures", "VIDEOS": "Movies" if sys.platform == "darwin" else "Videos"}
# noms de ces dossiers dans le registre de Windows : seul endroit juste quand OneDrive a déplacé Bureau ou Documents
WINDOWS = {"DESKTOP": "Desktop", "DOCUMENTS": "Personal", "DOWNLOAD": "{374DE290-123F-4565-9164-39C4925E467B}", "MUSIC": "My Music", "PICTURES": "My Pictures", "VIDEOS": "My Video"}

def get_user_special_dir(cle):
    if sys.platform == "win32" and cle in WINDOWS:
        import winreg
        try:
            with winreg.OpenKey(winreg.HKEY_CURRENT_USER, r"Software\Microsoft\Windows\CurrentVersion\Explorer\User Shell Folders") as k:
                return os.path.normpath(os.path.expandvars(winreg.QueryValueEx(k, WINDOWS[cle])[0]))
        except OSError: pass
    elif sys.platform != "darwin":
        try:
            with open(os.path.join(get_user_config_dir(), "user-dirs.dirs"), encoding="utf-8") as f: m = re.search(r'^XDG_%s_DIR="(.*)"' % cle, f.read(), re.M)
            if m: return m.group(1).replace("$HOME", MAISON)
        except OSError: pass
    p = os.path.join(MAISON, ANGLAIS[cle]) if cle in ANGLAIS else ""
    return p if os.path.isdir(p) else None

def get_user_config_dir(): return os.environ.get("XDG_CONFIG_HOME") or os.path.join(MAISON, ".config")
def get_user_data_dir(): return os.environ.get("XDG_DATA_HOME") or os.path.join(MAISON, ".local", "share")

def get_real_name():
    if sys.platform == "win32":
        import ctypes
        n = ctypes.c_ulong(256); b = ctypes.create_unicode_buffer(256)
        return b.value if ctypes.windll.secur32.GetUserNameExW(3, b, ctypes.byref(n)) else os.environ.get("USERNAME", "Unknown")
    import pwd
    return pwd.getpwuid(os.getuid()).pw_gecos.split(",")[0] or "Unknown"

# --- minuteries : une fonction qui rend True est rappelée, comme avec GLib
_n, _en_cours = itertools.count(1), {}
def timeout_add(ms, f, *a):
    i = next(_n)
    def jouer():
        if _en_cours.pop(i, None) and f(*a): armer()
    def armer():
        t = _en_cours[i] = threading.Timer(ms / 1000, jouer); t.daemon = True; t.start()
    armer(); return i
def timeout_add_seconds(s, f, *a): return timeout_add(s * 1000, f, *a)
def idle_add(f, *a): return timeout_add(0, f, *a)
def source_remove(i):
    t = _en_cours.pop(i, None)
    if t: t.cancel()
    return bool(t)
