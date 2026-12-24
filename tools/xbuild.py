#!/usr/bin/env python3
# Construit la beta directement dans le dépôt.
# Saison 6, phase C : le code commun n'est plus recopié dans chaque page, il est servi une fois depuis lib/ :
#   • xiii-src/core/core-NN.js  → lib/core-NN.js   (grands modules communs, sortis du bloc SETTINGS par tools/core.py)
#   • xiii-src/<module>.js       → lib/<module>.js  (modules « extra » de extra.json ; '__APP__' devient la variable XIII_APP)
# Chaque page appelle ces fichiers avec ?v=<empreinte> : une nouvelle version est chargée dès qu'un fichier change.
# Puis : version du service worker (VER) et liste des fichiers mis en cache pour le hors ligne (PAGES).
import os, re, sys, hashlib, glob, json, shutil
R = '/home/claude/suite-xiii/'; SRC = '/home/claude/xiii-src/'; LIB = R + 'lib/'
os.makedirs(LIB, exist_ok=True)
EXTRA = json.load(open(SRC + 'extra.json'))
md5 = lambda b: hashlib.md5(b).hexdigest()[:10]
V = {}
# 1. code commun (core)
for p in sorted(glob.glob(SRC + 'core/core-*.*')):
    n = os.path.basename(p); b = open(p, 'rb').read(); open(LIB + n, 'wb').write(b); V[n] = md5(b)
# 1 bis. modules partagés sortis des pages par tools/partage.py (appelés à leur place dans la page : lib/p-<nom>.js)
for p in sorted(glob.glob(SRC + 'partage/p-*.js')):
    n = os.path.basename(p); b = open(p, 'rb').read(); open(LIB + n, 'wb').write(b); V[n] = md5(b)
# 2. modules extra
for name in sorted(set(x[0] for x in EXTRA)):
    code = open(SRC + name, encoding='utf-8').read().replace("'__APP__'", 'XIII_APP')
    if '__APP__' in code: sys.exit('__APP__ hors guillemets dans ' + name)
    b = ('// SUITE XIII — module commun. Source : xiii-src/' + name + '\n' + code).encode('utf-8'); open(LIB + name, 'wb').write(b); V[name] = md5(b)
# 2 bis. lots communs (saison 8) : les modules « * » qui se suivent sont servis en un seul fichier, dans le même ordre.
#   Un petit module réservé à quelques outils reste à sa place dans le lot, derrière une condition ; un gros (accueil, CADRO…) coupe le lot et reste à part.
#   Chaque module est isolé : s'il échoue, l'erreur part au journal et les suivants démarrent quand même.
PETIT = 14 * 1024; LOTS = []; SEQ = []
PG = {f[:-5] for f in os.listdir(R) if f.endswith('.html') and not f.endswith('-m.html') and 'SUITE XIII:SETTINGS:END' in open(R + f, encoding='utf-8').read()}
for name, who in EXTRA:
    if who == '@m' or (isinstance(who, list) and not (set(who) & PG)): continue
    grand = isinstance(who, list) and (len(open(LIB + name, 'rb').read()) > PETIT or 'index' in who or name.startswith('cadro-') or name.startswith('sb-'))
    if grand: SEQ.append((name, who)); LOTS and LOTS[-1] and LOTS.append([]); continue
    if not LOTS or not LOTS[-1]: LOTS = [l for l in LOTS if l] + [[]]; SEQ.append((len(LOTS), '*'))
    LOTS[-1].append((name, who))
LOTS = [l for l in LOTS if l]
for i, lot in enumerate(LOTS, 1):
    out = ['// SUITE XIII — modules communs, lot ' + str(i) + '. Sources : xiii-src/ (' + ', '.join(n for n, w in lot) + ')']
    for n, w in lot:
        c = open(LIB + n, encoding='utf-8').read().split('\n', 1)[1]
        out.append('/* ' + n + ' */ ' + ('if (' + json.dumps(w) + '.indexOf(XIII_APP) >= 0) ' if w != '*' else '') + '{ try {\n' + c + '\n} catch (e) { setTimeout(function () { throw e; }); } }')
    b = '\n'.join(out).encode('utf-8'); f = 'commun-%d.js' % i; open(LIB + f, 'wb').write(b); V[f] = md5(b)
SEQ = [(('commun-%d.js' % n) if isinstance(n, int) else n, w) for n, w in SEQ]
# modules encore appelés seuls : pages sans bloc SETTINGS, pages téléphone, gros modules
SEULS = {n for n, w in SEQ} | {n for n, w in EXTRA if w == '@m' or (isinstance(w, list) and set(w) - PG)}
for n in list(V):
    if not n.startswith(('core-', 'p-')) and n not in SEULS: del V[n]
# fichiers de lib/ qui ne sont plus produits : supprimés
for p in glob.glob(LIB + '*'):
    if os.path.basename(p) not in V: os.remove(p)
pages = sorted(f for f in os.listdir(R) if f.endswith('.html') and 'SUITE XIII:SETTINGS:END' in open(R + f, encoding='utf-8').read())
for f in pages:
    app = f[:-5]; s = open(R + f, encoding='utf-8').read()
    tags = []
    for name, who in SEQ:
        if who == '*' and app.endswith('-m'): continue
        if who == '*' or app in who: tags.append('<script src="lib/' + name + '?v=' + V[name] + '"></script>')
    s = re.sub(r'\n?<!-- SUITE XIII:EXTRA:START -->.*?<!-- SUITE XIII:EXTRA:END -->', '', s, flags=re.S)
    if tags:
        blk = '\n<!-- SUITE XIII:EXTRA:START -->\n<script>var XIII_APP = window.XIII_APP || ' + json.dumps(app) + ';</script>\n' + '\n'.join(tags) + '\n<!-- SUITE XIII:EXTRA:END -->'
        s = s.replace('<!-- SUITE XIII:SETTINGS:END -->', '<!-- SUITE XIII:SETTINGS:END -->' + blk, 1)
    # empreintes des fichiers communs appelés dans la page
    s = re.sub(r'lib/(core-\d+\.(?:js|css))\?v=(?:@@[^@]+@@|[0-9a-f]+)', lambda m: 'lib/' + m.group(1) + '?v=' + V[m.group(1)], s)
    open(R + f, 'w', encoding='utf-8').write(s)
# 2 ter. pages sans bloc SETTINGS mais nommées dans extra.json (ex. l'espace de travail) : modules injectés avant </body>
for app in sorted(set(a for n, who in EXTRA if isinstance(who, list) for a in who)):
    f = app + '.html'
    if f in pages or not os.path.exists(R + f): continue
    s2 = open(R + f, encoding='utf-8').read()
    s2 = re.sub(r'\n?<!-- SUITE XIII:XEXTRA:START -->.*?<!-- SUITE XIII:XEXTRA:END -->', '', s2, flags=re.S)
    tags = ['<script src="lib/' + n + '?v=' + V[n] + '"></script>' for n, who in EXTRA if isinstance(who, list) and app in who]
    if tags and '</body>' in s2: i2 = s2.rfind('</body>'); s2 = s2[:i2] + '<!-- SUITE XIII:XEXTRA:START --><script>var XIII_APP = window.XIII_APP || ' + json.dumps(app) + ';</script>' + ''.join(tags) + '<!-- SUITE XIII:XEXTRA:END -->' + s2[i2:]  # la vraie fin de page (pas un '</body>' écrit dans du code)
    open(R + f, 'w', encoding='utf-8').write(s2)
# 2 bis. pages sans bloc SETTINGS (téléphone -m, app équipe) : modules « @m » de extra.json, chargés dans <head>
MP = sorted(f for f in os.listdir(R) if f.endswith('.html') and (f.endswith('-m.html') or f in ('equipe.html', 'team.html')))
for f in MP:
    s = open(R + f, encoding='utf-8').read()
    s = re.sub(r'\n?<!-- SUITE XIII:MEXTRA:START -->.*?<!-- SUITE XIII:MEXTRA:END -->', '', s, flags=re.S)
    tags = ['<script src="lib/' + name + '?v=' + V[name] + '"></script>' for name, who in EXTRA if who == '@m']
    if tags and '</head>' in s: s = s.replace('</head>', '<!-- SUITE XIII:MEXTRA:START -->' + ''.join(tags) + '<!-- SUITE XIII:MEXTRA:END -->\n</head>', 1)
    open(R + f, 'w', encoding='utf-8').write(s)
# empreintes des modules partagés, dans toutes les pages
for f in sorted(f for f in os.listdir(R) if f.endswith('.html')):
    s = open(R + f, encoding='utf-8').read(); o = s
    s = re.sub(r'lib/(p-[\w-]+\.js)\?v=[0-9a-f]+', lambda m: 'lib/' + m.group(1) + '?v=' + V[m.group(1)], s)
    if s != o: open(R + f, 'w', encoding='utf-8').write(s)
# 2 quater. saison 6 (ZZ « Zéro erreur dans le journal ») :
#  • data/meta.json liste les fichiers de données livrés : les outils ne demandent que ceux-là (plus de 404 sur les flux absents)
#  • écran de chargement : le logo animé logos/<outil>.gif n'est cherché que s'il existe
try:
    mp = R + 'data/meta.json'; M = json.load(open(mp, encoding='utf-8')) if os.path.exists(mp) else {}
    have = sorted(os.path.basename(f)[:-5] for f in glob.glob(R + 'data/*.json') if os.path.basename(f) not in ('meta.json', 'openpeeps.json'))
    keep = [f for f in M.get('feeds', []) if (f.get('name') if isinstance(f, dict) else f) in have]
    names = set(f.get('name') if isinstance(f, dict) else f for f in keep)
    M['feeds'] = keep + [n for n in have if n not in names]
    open(mp, 'w', encoding='utf-8').write(json.dumps(M, ensure_ascii=False))
except Exception as e: print('meta.json :', e)
GIFS = json.dumps(sorted(os.path.basename(f)[:-4] for f in glob.glob(R + 'logos/*.gif')))
for f in glob.glob(R + '*.html'):
    s = open(f, encoding='utf-8').read(); s0 = s
    s = re.sub(r'var (?:XGF=\[[^\]]*\],)?h=document\.documentElement,A="', 'var XGF=' + GIFS + ',h=document.documentElement,A="', s)
    s = s.replace('if(!c||Date.now()-c.t>36e5){var i=new Image()', 'if(XGF.indexOf(A)>-1&&(!c||Date.now()-c.t>36e5)){var i=new Image()')
    s = s.replace('if(c&&c.ok)g();if(XGF', 'if(c&&c.ok&&XGF.indexOf(A)>-1)g();if(XGF')
    if s != s0: open(f, 'w', encoding='utf-8').write(s)
# 2b. ZZ « Application et versions téléphone » : pages sans code commun (espace, versions -m, accueil) installables comme appli et gardées hors ligne
PWA = '<!-- XIII:PWA --><link rel="manifest" href="manifest.webmanifest"><meta name="theme-color" content="#1d1b19"><link rel="apple-touch-icon" href="xiii-apple-touch.png"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><script>if(\'serviceWorker\' in navigator&&location.protocol!==\'file:\')addEventListener(\'load\',function(){navigator.serviceWorker.register(\'sw.js\').catch(function(){})});</script><!-- /XIII:PWA -->'
for f in glob.glob(R + '*.html'):
    s = open(f, encoding='utf-8').read(); s0 = s
    s = re.sub(r'<!-- XIII:PWA -->.*?<!-- /XIII:PWA -->', '', s, flags=re.S)
    if 'lib/core-02.js' not in s and 'rel="manifest"' not in s and os.path.basename(f) != '404.html':
        s = re.sub(r'(<meta charset="?UTF-8"?[^>]*>)', lambda m: m.group(1) + PWA, s, count=1, flags=re.I)
    if s != s0: open(f, 'w', encoding='utf-8').write(s)
# 3. service worker : version et fichiers à garder hors ligne
h = hashlib.md5()
for f in sorted(glob.glob(R + '*.html')) + sorted(glob.glob(LIB + '*')) + sorted(glob.glob(R + 'logos/*')) + sorted(glob.glob(R + 'fonts/*')) + sorted(glob.glob(R + 'data/*')): h.update(open(f, 'rb').read())  # images et données comprises : le hors-ligne se met à jour quand un logo change
sw = open(R + 'sw.js', encoding='utf-8').read(); sw = re.sub(r"const VER = '[0-9a-f]+'", "const VER = '" + h.hexdigest()[:10] + "'", sw, 1)
m = re.search(r'PAGES = (\[[^\]]*\])', sw); L = [x for x in json.loads(m.group(1)) if not x.startswith('lib/')] + ['lib/' + n + '?v=' + V[n] for n in sorted(V)]
# saison 6 (ZZ « Tout fonctionne sans réseau ») : logos, polices et données locales gardés hors ligne
L = [x for x in L if not re.match(r'^(logos|fonts|data)/', x)] + sorted(os.path.relpath(f, R) for d in ('logos', 'fonts', 'data') for f in glob.glob(R + d + '/*') if re.search(r'\.(png|jpe?g|webp|svg|woff2?|ttf|json)$', f))
sw = sw[:m.start(1)] + json.dumps(L, ensure_ascii=False) + sw[m.end(1):]
# bibliothèques externes réellement appelées par les pages → liste « Tout préparer pour le hors-ligne » (CDN)
mc = re.search(r'CDN = (\[[^\]]*\])', sw)
if mc:
    found = set()
    for f in glob.glob(R + '*.html') + glob.glob(LIB + '*.js'):
        t = open(f, encoding='utf-8', errors='ignore').read()
        found.update(re.findall(r'https://(?:cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|unpkg\.com)/[^\s\'"`)<>]+?\.(?:js|mjs|css)(?=[\'"`?])', t))
    old = [u for u in json.loads(mc.group(1)) if re.search(r'\.(js|mjs|css)$', u)]
    sw = sw[:mc.start(1)] + json.dumps(sorted(found | set(old)), ensure_ascii=False) + sw[mc.end(1):]
open(R + 'sw.js', 'w', encoding='utf-8').write(sw)
print('ok', len(pages), 'pages ·', len(V), 'fichiers communs (' + str(round(sum(os.path.getsize(LIB + n) for n in V) / 1e3)) + ' Ko) · sw', h.hexdigest()[:10])
# 5. politique de sécurité (_headers) remise à jour d'après les bibliothèques réellement appelées ; garde l'état « observation » ou « active »
import subprocess
subprocess.run([sys.executable, '/home/claude/tools/csp.py'] + (['--active'] if re.search(r'^\s+Content-Security-Policy: ', open(R + '_headers', encoding='utf-8').read(), re.M) else []), check=True, stdout=subprocess.DEVNULL)
