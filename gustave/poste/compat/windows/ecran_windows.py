# GUSTAVE sous Windows : la fenêtre rapide. Un raccourci (Ctrl + Alt + G) la montre par-dessus tout, et GUSTAVE peut lire ce qu'on avait devant soi.
#   regarder()                  la photo et le nom de la fenêtre active, tout de suite, en mémoire
#   lire_fenetre(h, photo)      le texte de la page ou du document (accessibilité de Windows), sinon celui reconnu dans la photo (reconnaissance de Windows)
#   veiller(port)               écoute le raccourci, montre et cache la fenêtre
# Rien n'est lu sans une question sur l'écran ; la photo n'est écrite sur le disque que le temps d'être lue par Windows, puis effacée.
# Application développée par Matthieu Lamotte.
import base64, ctypes, json, os, re, struct, subprocess, sys, tempfile, threading, time, zlib
from ctypes import wintypes as T

U, D, K = ctypes.WinDLL("user32", use_last_error=True), ctypes.WinDLL("gdi32"), ctypes.WinDLL("kernel32")
P = ctypes.c_void_p
for f, r, a in ((U.GetForegroundWindow, P, []), (U.GetWindowTextW, ctypes.c_int, [P, T.LPWSTR, ctypes.c_int]), (U.GetClassNameW, ctypes.c_int, [P, T.LPWSTR, ctypes.c_int]), (U.GetWindowRect, T.BOOL, [P, P]), (U.IsWindowVisible, T.BOOL, [P]),
                (U.ShowWindow, T.BOOL, [P, ctypes.c_int]), (U.SetForegroundWindow, T.BOOL, [P]), (U.SetWindowPos, T.BOOL, [P, P] + [ctypes.c_int] * 4 + [T.UINT]), (U.PostMessageW, T.BOOL, [P, T.UINT, T.WPARAM, T.LPARAM]), (U.GetDC, P, [P]), (U.ReleaseDC, ctypes.c_int, [P, P]),
                (U.MonitorFromWindow, P, [P, T.DWORD]), (U.GetMonitorInfoW, T.BOOL, [P, P]), (U.SetThreadDpiAwarenessContext, P, [P]), (U.GetDpiForWindow, T.UINT, [P]), (U.RegisterHotKey, T.BOOL, [P, ctypes.c_int, T.UINT, T.UINT]), (U.UnregisterHotKey, T.BOOL, [P, ctypes.c_int]),
                (U.GetMessageW, ctypes.c_int, [P, P, T.UINT, T.UINT]), (U.PostThreadMessageW, T.BOOL, [T.DWORD, T.UINT, T.WPARAM, T.LPARAM]), (D.CreateCompatibleDC, P, [P]), (D.CreateCompatibleBitmap, P, [P, ctypes.c_int, ctypes.c_int]), (D.SelectObject, P, [P, P]),
                (D.BitBlt, T.BOOL, [P] + [ctypes.c_int] * 4 + [P, ctypes.c_int, ctypes.c_int, T.DWORD]), (D.GetDIBits, ctypes.c_int, [P, P, T.UINT, T.UINT, P, P, T.UINT]), (D.DeleteObject, T.BOOL, [P]), (D.DeleteDC, T.BOOL, [P]), (D.CreateRoundRectRgn, P, [ctypes.c_int] * 6), (U.SetWindowRgn, ctypes.c_int, [P, P, T.BOOL]), (U.GetWindowLongW, T.LONG, [P, ctypes.c_int]), (U.SetWindowLongW, T.LONG, [P, ctypes.c_int, T.LONG]), (U.SetLayeredWindowAttributes, T.BOOL, [P, T.DWORD, ctypes.c_ubyte, T.DWORD]), (U.EnumChildWindows, T.BOOL, [P, P, T.LPARAM])): f.restype, f.argtypes = r, a
TITRE = "GUSTAVE rapide"

def _net():
    """Coordonnées en vrais points d'écran, même quand Windows agrandit l'affichage. Pour ce fil seulement."""
    U.SetThreadDpiAwarenessContext(P(-4 & 0xffffffffffffffff))
def _texte(f, h): b = ctypes.create_unicode_buffer(512); f(h, b, 512); return b.value
class _Moniteur(ctypes.Structure): _fields_ = [("n", T.DWORD), ("tout", T.RECT), ("libre", T.RECT), ("f", T.DWORD)]
def _moniteur(h): m = _Moniteur(); m.n = ctypes.sizeof(m); U.GetMonitorInfoW(U.MonitorFromWindow(h, 1), ctypes.byref(m)); return m

def png(brut, l, h):
    """Une image PNG à partir des points de l'écran (bleu, vert, rouge, rien)."""
    c = bytearray(l * h * 3); c[0::3] = brut[2::4]; c[1::3] = brut[1::4]; c[2::3] = brut[0::4]; n = l * 3
    m = lambda t, d: struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d))
    return b"\x89PNG\r\n\x1a\n" + m(b"IHDR", struct.pack(">2I5B", l, h, 8, 2, 0, 0, 0)) + m(b"IDAT", zlib.compress(b"".join(b"\0" + c[i:i + n] for i in range(0, len(c), n)), 1)) + m(b"IEND", b"")

def photo(r):
    x, y, l, h = r.left, r.top, r.right - r.left, r.bottom - r.top
    if l < 1 or h < 1: return None
    e = U.GetDC(None); d = D.CreateCompatibleDC(e); b = D.CreateCompatibleBitmap(e, l, h); v = D.SelectObject(d, b)
    try:
        if not D.BitBlt(d, 0, 0, l, h, e, x, y, 0x40CC0020): return None
        i = ctypes.create_string_buffer(struct.pack("<IiiHHIIiiII", 40, l, -h, 1, 32, 0, 0, 0, 0, 0, 0), 64); t = ctypes.create_string_buffer(l * h * 4); D.SelectObject(d, v)
        return png(t.raw, l, h) if D.GetDIBits(d, b, 0, h, t, i, 0) else None
    finally: D.SelectObject(d, v); D.DeleteObject(b); D.DeleteDC(d); U.ReleaseDC(None, e)

def nom(t):
    """« Titre et 3 autres pages - Personnel - Microsoft Edge » : « Titre »."""
    t = t.replace("\u200b", ""); t = re.sub(r"\s+[-–—] (?:Microsoft Edge(?: \w+)?|Google Chrome|Mozilla Firefox(?: .*)?|Brave|Opera|Vivaldi)$", "", t); t = re.sub(r"\s+[-–—] (?:Personnel|Personal|Profil \d+|Profile \d+|Travail|Work|Invité|Guest|InPrivate|\[InPrivate\])$", "", t)
    return re.sub(r" (?:et|and) \d+ (?:autres? pages?|more pages?)$", "", t).strip()

def regarder(h=None):
    """(nom de la fenêtre, photo, fenêtre), ou None."""
    _net(); h = h or U.GetForegroundWindow(); m = _moniteur(h); c = _texte(U.GetClassNameW, h) if h else ""
    if not h or c in ("Progman", "WorkerW", "Shell_TrayWnd"): r = m.tout; t = "Bureau"; h = None
    else:
        r = T.RECT()
        if ctypes.windll.dwmapi.DwmGetWindowAttribute(P(h), 9, ctypes.byref(r), ctypes.sizeof(r)): U.GetWindowRect(h, ctypes.byref(r))
        g = m.tout; r = T.RECT(max(r.left, g.left), max(r.top, g.top), min(r.right, g.right), min(r.bottom, g.bottom)); t = nom(_texte(U.GetWindowTextW, h))
    i = photo(r); return (t, i, h) if i else None

_ACCES = r"""
$ErrorActionPreference='Stop'; Add-Type -AssemblyName UIAutomationClient,UIAutomationTypes
$A=[Windows.Automation.AutomationElement]; $T=[Windows.Automation.TextPattern]; $e=$A::FromHandle([IntPtr]FENETRE)
$q=New-Object Windows.Automation.PropertyCondition($A::IsTextPatternAvailableProperty,$true); $texte=''; $choisi=''
for($i=0;$i -lt 5 -and $texte.Length -lt 40;$i++){ if($i){Start-Sleep -Milliseconds 500}
 foreach($x in $e.FindAll('Subtree',$q)){ try{ if($x.Current.IsOffscreen -or $x.Current.IsPassword){continue}; $k=$x.Current.ControlType.ProgrammaticName; if($k -notmatch 'Document|Edit|Text$'){continue}
  $p=$x.GetCurrentPattern($T::Pattern); $t=$p.DocumentRange.GetText(60000); if($t.Length -gt $texte.Length -and ($k -match 'Document' -or $t.Length -gt 200)){$texte=$t}
  if(-not $choisi){ foreach($s in $p.GetSelection()){ $c=$s.GetText(6000); if($c.Trim().Length -gt 1){$choisi=$c} } } }catch{} }
 if($texte.Length -lt 40){ try{ $doc=New-Object Windows.Automation.PropertyCondition($A::ControlTypeProperty,[Windows.Automation.ControlType]::Document); $mot=New-Object Windows.Automation.PropertyCondition($A::ControlTypeProperty,[Windows.Automation.ControlType]::Text)
  foreach($x in $e.FindAll('Subtree',$doc)){ if($x.Current.IsOffscreen){continue}; $n=0; $L=foreach($y in $x.FindAll('Descendants',$mot)){ if($n++ -gt 3000){break}; $y.Current.Name }; $t=$L -join "`n"; if($t.Length -gt $texte.Length){$texte=$t} } }catch{$rate="$_"} } }
"""
_LIRE = r"""
if($texte.Length -lt 40){ try{
 Add-Type -AssemblyName System.Runtime.WindowsRuntime
 $null=[Windows.Storage.StorageFile,Windows.Storage,ContentType=WindowsRuntime],[Windows.Media.Ocr.OcrEngine,Windows.Foundation,ContentType=WindowsRuntime],[Windows.Graphics.Imaging.BitmapDecoder,Windows.Graphics,ContentType=WindowsRuntime],[Windows.Globalization.Language,Windows.Globalization,ContentType=WindowsRuntime]
 $m=([System.WindowsRuntimeSystemExtensions].GetMethods()|Where-Object{$_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1'})[0]
 function Attendre($o,$t){ $n=$m.MakeGenericMethod($t).Invoke($null,@($o)); $null=$n.Wait(20000); $n.Result }
 $f=Attendre ([Windows.Storage.StorageFile]::GetFileFromPathAsync('PHOTO')) ([Windows.Storage.StorageFile])
 $s=Attendre ($f.OpenAsync([Windows.Storage.FileAccessMode]::Read)) ([Windows.Storage.Streams.IRandomAccessStream])
 $d=Attendre ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($s)) ([Windows.Graphics.Imaging.BitmapDecoder])
 $b=Attendre ($d.GetSoftwareBitmapAsync()) ([Windows.Graphics.Imaging.SoftwareBitmap])
 $o=$null; try{$o=[Windows.Media.Ocr.OcrEngine]::TryCreateFromLanguage((New-Object Windows.Globalization.Language 'fr-FR'))}catch{}
 if(-not $o){$o=[Windows.Media.Ocr.OcrEngine]::TryCreateFromUserProfileLanguages()}
 if(-not $o){$o=[Windows.Media.Ocr.OcrEngine]::TryCreateFromLanguage((New-Object Windows.Globalization.Language 'en-US'))}
 $r=Attendre ($o.RecognizeAsync($b)) ([Windows.Media.Ocr.OcrResult]); $texte=($r.Lines|ForEach-Object{$_.Text}) -join "`n"; $source='image'; $s.Dispose()
 $lignes=@(foreach($l in $r.Lines){ $x0=1e9;$y0=1e9;$x1=0;$y1=0; foreach($w in $l.Words){ $z=$w.BoundingRect; $x0=[Math]::Min($x0,$z.X);$y0=[Math]::Min($y0,$z.Y);$x1=[Math]::Max($x1,$z.X+$z.Width);$y1=[Math]::Max($y1,$z.Y+$z.Height) }; @{t=$l.Text;r=@([int]$x0,[int]$y0,[int]$x1,[int]$y1)} })
}catch{$rate="$_"} }
$j=ConvertTo-Json -Compress -Depth 4 @{lignes=@($lignes);texte=$texte;choisi=$choisi;source=$source;rate=$rate}; [Console]::Out.Write([Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($j)))
"""
def lire_tout(h, image):
    """{texte, choisi, source, rate} : la page entière si la fenêtre sait la donner, sinon ce qui se lit dans la photo."""
    d = tempfile.mkdtemp(prefix="gustave-"); f = os.path.join(d, "vue.png")
    try:
        with open(f, "wb") as o: o.write(image)
        s = "$lignes=@();$texte='';$choisi='';$source='page';$rate='';" + ("try{%s}catch{$rate=\"$_\"}" % _ACCES.replace("FENETRE", str(int(h))) if h else "") + _LIRE.replace("PHOTO", f.replace("/", "\\").replace("'", "''"))
        r = subprocess.run(["powershell", "-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-EncodedCommand", base64.b64encode(s.encode("utf-16-le")).decode()], capture_output=True, timeout=60)
        return json.loads(base64.b64decode(r.stdout.strip() or b"e30="))
    except (OSError, ValueError, subprocess.TimeoutExpired) as e: return {"rate": str(e)}
    finally:
        try: os.remove(f); os.rmdir(d)
        except OSError: pass
def lire_fenetre(h, image): r = lire_tout(h, image); return r.get("texte") or "", r.get("choisi") or ""

# ------------------------------------------------------------------ écrire dans un autre programme (ecrire_partout.py), à la demande de la personne seulement
def programme(h):
    """Le nom du programme de cette fenêtre, sans « .exe ». « consolehost » pour une fenêtre de commande."""
    if re.match(r"ConsoleWindowClass|CASCADIA_HOSTING|mintty|VirtualConsole|PuTTY", _texte(U.GetClassNameW, h)): return "conhost"
    i = T.DWORD(); U.GetWindowThreadProcessId(P(h), ctypes.byref(i)); K.OpenProcess.restype = P; q = K.OpenProcess(0x1000, 0, i.value)
    if not q: return "consent"                                        # un programme d'administrateur : GUSTAVE n'y écrit pas
    try: b = ctypes.create_unicode_buffer(1024); n = T.DWORD(1024); return os.path.splitext(os.path.basename(b.value))[0] if K.QueryFullProcessImageNameW(P(q), 0, b, ctypes.byref(n)) else "consent"
    finally: K.CloseHandle(P(q))
def _presse(f):
    """Ouvre le presse-papiers, qu'un autre programme peut tenir un instant."""
    for _ in range(20):
        if U.OpenClipboard(None):
            try: return f()
            finally: U.CloseClipboard()
        time.sleep(.05)
    raise OSError("Le presse-papiers est occupé. Réessaie.")
def _lu():
    def f():
        U.GetClipboardData.restype = P; K.GlobalLock.restype = P; h = U.GetClipboardData(13)
        if not h: return None
        q = K.GlobalLock(P(h))
        try: return ctypes.wstring_at(q) if q else None
        finally: K.GlobalUnlock(P(h))
    return _presse(f)
def _copie(t):
    def f():
        U.EmptyClipboard(); K.GlobalAlloc.restype = P; K.GlobalLock.restype = P; U.SetClipboardData.argtypes = [T.UINT, P]; U.SetClipboardData.restype = P
        if t is None: return
        b = (t.replace("\r\n", "\n").replace("\n", "\r\n") + "\0").encode("utf-16-le"); m = K.GlobalAlloc(2, ctypes.c_size_t(len(b))); q = K.GlobalLock(P(m)); ctypes.memmove(P(q), b, len(b)); K.GlobalUnlock(P(m)); U.SetClipboardData(13, m)
        s = U.RegisterClipboardFormatW("ExcludeClipboardContentFromMonitorProcessing"); z = K.GlobalAlloc(0x42, ctypes.c_size_t(4)); U.SetClipboardData(s, z)          # ni l'historique de Windows, ni son nuage
    _presse(f)
def _ctrl(c):
    """Ctrl + une lettre, une fois les touches du raccourci relâchées."""
    from xiii import souris as S
    fin = time.time() + 3
    while time.time() < fin and any(U.GetAsyncKeyState(k) & 0x8000 for k in (0x10, 0x11, 0x12, 0x5b, 0x5c)): time.sleep(.03)
    t = lambda v, f=0: S._Entree(1, S._Un(k=S._Touche(v, 0, f, 0, 0))); S._envoyer([t(0x11), t(ord(c)), t(ord(c), 2), t(0x11, 2)])
def copier(h):
    """Ce qui est surligné dans cette fenêtre, pour les programmes qui ne le disent pas autrement."""
    from xiii import souris as S
    S._devant(h); avant = _lu(); _copie(None); n = U.GetClipboardSequenceNumber(); _ctrl("C"); fin = time.time() + 1.5
    while U.GetClipboardSequenceNumber() == n and time.time() < fin: time.sleep(.03)
    time.sleep(.05); t = _lu() or ""; _copie(avant); return t
class _Fil(ctypes.Structure): _fields_ = [("n", T.DWORD), ("f", T.DWORD)] + [(x, P) for x in ("actif", "choisi", "prise", "menu", "taille", "trait")] + [("r", T.RECT)]
def _champ_secret(h):
    """Vrai si le champ où l'on écrit est un mot de passe, None si Windows ne sait pas le dire."""
    g = _Fil(); g.n = ctypes.sizeof(g); U.SendMessageTimeoutW.argtypes = [P, T.UINT, T.WPARAM, T.LPARAM, T.UINT, T.UINT, P]
    if U.GetGUIThreadInfo(U.GetWindowThreadProcessId(P(h), None), ctypes.byref(g)) and g.choisi and re.search(r"edit", _texte(U.GetClassNameW, g.choisi), re.I):          # un champ classique le dit lui-même
        v = ctypes.c_size_t(); U.SendMessageTimeoutW(P(g.choisi), 0xD2, 0, 0, 2, 1500, ctypes.byref(v))
        if v.value or U.GetWindowLongW(P(g.choisi), -16) & 0x20 and not re.search(r"rich", _texte(U.GetClassNameW, g.choisi), re.I): return True
    try: r = subprocess.run(["powershell", "-NoProfile", "-NonInteractive", "-Command", "Add-Type -AssemblyName UIAutomationClient,UIAutomationTypes; $A=[Windows.Automation.AutomationElement]; $null=$A::RootElement.Current.Name; $A::FocusedElement.Current.IsPassword"], capture_output=True, text=True, errors="replace", timeout=15, creationflags=0x08000000).stdout
    except (OSError, subprocess.TimeoutExpired): return None
    return "True" in r if "True" in r or "False" in r else None
def coller(h, t):
    from xiii import souris as S
    if not U.IsWindow(P(h)): raise ValueError("Cette fenêtre est fermée. Le texte est toujours là : copie-le.")
    S._devant(h); m = _champ_secret(h)
    if m: raise ValueError("C'est un champ de mot de passe : je n'y écris pas.")
    if m is None: raise ValueError("Windows ne me dit pas quel champ est choisi. Copie le texte et colle-le toi-même.")
    if U.GetForegroundWindow() != int(h): raise ValueError("Une autre fenêtre est passée devant : je n'ai rien écrit.")
    avant = _lu(); _copie(t); _ctrl("V"); time.sleep(.7)
    if _lu() in (t, t.replace("\n", "\r\n")): _copie(avant)           # rendu, sauf si la personne a copié autre chose entre-temps
def revenir():
    """La fenêtre rapide, de nouveau devant, après avoir copié ce qui était surligné."""
    h = trouver()
    if h: _etat["ferme"] and _etat["ferme"].cancel(); placer(h, U.GetForegroundWindow())

# ------------------------------------------------------------------ la fenêtre
CHOIX = {"ctrl+alt+g": ("Ctrl + Alt + G", 3, 0x47), "alt+g": ("Alt + G", 1, 0x47), "ctrl+maj+espace": ("Ctrl + Maj + Espace", 6, 0x20), "win+maj+g": ("Windows + Maj + G", 12, 0x47), "f9": ("F9", 0, 0x78), "aucun": ("Aucun raccourci", 0, 0)}
_etat = {"fil": 0, "pris": True, "ferme": None}

def trouver():
    R = []
    @ctypes.WINFUNCTYPE(T.BOOL, P, T.LPARAM)
    def voir(h, _l):
        if _texte(U.GetClassNameW, h).startswith("Chrome_WidgetWin") and _texte(U.GetWindowTextW, h).startswith(TITRE): R.append(h)
        return True
    U.EnumWindows(voir, 0); return R[0] if R else None

def _enfant(h):
    R = []
    @ctypes.WINFUNCTYPE(T.BOOL, P, T.LPARAM)
    def voir(f, _l):
        if _texte(U.GetClassNameW, f) == "Chrome_RenderWidgetHostHWND": R.append(f)
        return True
    U.EnumChildWindows(P(h), voir, 0); return next((f for f in R if U.IsWindowVisible(f)), R[0] if R else None)
def _page(h):
    """La place de la page dans la fenêtre : sous la barre de titre qu'Edge dessine lui-même."""
    f = _enfant(h); a = T.RECT(); return a if f and U.GetWindowRect(f, ctypes.byref(a)) and a.right - a.left > 50 else None
def ile(h, pres):
    """Appelée par la voix : seulement le visage et la phrase, en haut à droite, un peu transparents. Rien d'autre de la fenêtre ne se voit. Elle ne prend pas le clavier."""
    m = _moniteur(pres or h).libre; e = max(1, U.GetDpiForWindow(h) / 96); l, t = int(460 * e), int(190 * e); x, y = m.right - l - int(8 * e), m.top + int(8 * e)
    U.ShowWindow(h, 4); U.SetWindowPos(h, P(-1 & 0xffffffffffffffff), x, y, l, t, 0x50); time.sleep(.05); a = _page(h); f = T.RECT(); U.GetWindowRect(h, ctypes.byref(f))
    haut = max(0, min(t - int(60 * e), a.top - f.top)) if a else int(34 * e); bord = max(0, a.left - f.left) if a else int(8 * e); bas = min(t, haut + int(124 * e)); c = bas - haut
    U.SetWindowPos(h, P(-1 & 0xffffffffffffffff), x, m.top + int(10 * e) - haut, l, t, 0x50)
    U.SetWindowRgn(P(h), P(D.CreateRoundRectRgn(bord, haut, l - bord, bas, c, c)), 1); U.SetWindowLongW(P(h), -20, U.GetWindowLongW(P(h), -20) | 0x80000); U.SetLayeredWindowAttributes(P(h), 0, 226, 2); _etat["ile"] = True
    if pres and pres != h and U.GetForegroundWindow() == h: U.keybd_event(0x12, 0, 0, 0); U.keybd_event(0x12, 0, 2, 0); U.SetForegroundWindow(pres)          # Edge vient de s'ouvrir et s'est mis devant : le clavier revient à ce qu'on faisait
def placer(h, pres, voix=False):
    """Au-dessus de tout, en haut au milieu de l'écran où l'on travaille."""
    if voix:
        try: return ile(h, pres)
        except (OSError, ctypes.ArgumentError) as x: print("île :", x, file=sys.stderr)
    if _etat.get("ile"): U.SetWindowRgn(P(h), None, 1); U.SetLayeredWindowAttributes(P(h), 0, 255, 2); _etat["ile"] = False
    m = _moniteur(pres or h).libre; e = max(1, U.GetDpiForWindow(h) / 96); l, t = min(int(600 * e), m.right - m.left), min(int(500 * e), m.bottom - m.top)
    U.ShowWindow(h, 9); U.SetWindowPos(h, P(-1 & 0xffffffffffffffff), m.left + (m.right - m.left - l) // 2, m.top + (m.bottom - m.top - t) // 5, l, t, 0x40)
    U.keybd_event(0x12, 0, 0, 0); U.keybd_event(0x12, 0, 2, 0); U.SetForegroundWindow(h)          # sans cette touche, Windows la ferait seulement clignoter dans la barre

def cacher():
    h = trouver()
    if h: U.ShowWindow(h, 0)
    t = threading.Timer(600, fermer); t.daemon = True; _etat["ferme"] and _etat["ferme"].cancel(); _etat["ferme"] = t; t.start()          # dix minutes sans servir : elle rend sa mémoire
def fermer():
    h = trouver()
    if h and not U.IsWindowVisible(h): U.PostMessageW(h, 0x10, 0, 0)

def basculer(port, appel=False):
    """Le raccourci montre ou cache la fenêtre. appel : « Gustave » vient d'être dit, elle se montre et reste."""
    from xiii import page_locale as L, regard as V
    _net(); h = trouver(); devant = U.GetForegroundWindow()
    if h and U.IsWindowVisible(h):
        if appel: placer(h, devant, _etat.get("ile")); return
        cacher()
        if devant == h: return
        time.sleep(.2)
    _etat["ferme"] and _etat["ferme"].cancel(); V.prendre()
    if not h:
        L.fenetre(port, "&rapide", "600,500"); fin = time.time() + 20
        while not (h := trouver()) and time.time() < fin: time.sleep(.05)
    if h:
        placer(h, devant, appel)
        if appel:                                                      # F24, qui n'existe sur aucun clavier : sans une touche, Edge refuserait à cette page de parler. Plusieurs fois, car elle met un moment à se charger
            for n in (.2, .4, .6, 1, 1.5):
                time.sleep(n)
                if _etat.get("ile"): U.PostMessageW(_enfant(h) or h, 0x100, 0x87, 0); U.PostMessageW(_enfant(h) or h, 0x101, 0x87, 0); continue          # posée dans la fenêtre de la page, sans lui donner le clavier
                if U.GetForegroundWindow() != h: break
                U.keybd_event(0x87, 0, 0, 0); U.keybd_event(0x87, 0, 2, 0)

def choisi():
    from xiii import gustave as G
    k = G.reglage().get("raccourci", "ctrl+alt+g"); return k if k in CHOIX else "ctrl+alt+g"
def regler(k):
    from xiii import gustave as G
    if k not in CHOIX: raise ValueError("Raccourci inconnu")
    G.regler(raccourci=k); U.PostThreadMessageW(_etat["fil"], 0x8001, 0, 0); time.sleep(.3)
def raccourci():
    """Pour la page : le raccourci en service, les autres possibles, et s'il est déjà pris par un autre programme."""
    return {"choisi": choisi(), "choix": {k: v[0] for k, v in CHOIX.items()}, "libre": _etat["pris"]}

def veiller(port):
    from xiii import oreille, page_locale as L, regard as V
    _un = threading.Lock()
    def appele(_n):
        with _un: basculer(port, True)
    oreille.montrer[0] = appele; V.fermer[0] = cacher; V.grand[0] = lambda cid: L.fenetre(port, "#" + cid if cid else ""); V.raccourci[0] = (raccourci, regler)
    def boucle():
        _etat["fil"] = K.GetCurrentThreadId(); m = T.MSG()
        def poser(): _n, mod, t = CHOIX[choisi()]; U.UnregisterHotKey(None, 1); _etat["pris"] = not t or bool(U.RegisterHotKey(None, 1, mod | 0x4000, t))
        poser()
        while U.GetMessageW(ctypes.byref(m), None, 0, 0) > 0:
            try:
                if m.message == 0x312: basculer(port)
                elif m.message == 0x8001: poser()
            except Exception as e: print("fenêtre rapide :", e, file=sys.stderr)
    threading.Thread(target=boucle, daemon=True).start()
