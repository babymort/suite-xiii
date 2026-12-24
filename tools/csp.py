#!/usr/bin/env python3
# Politique de sécurité du contenu (CSP), écrite d'après le code : une bibliothèque externe n'est autorisée que si une page l'appelle, à sa version exacte.
# python3 csp.py            → observation (Content-Security-Policy-Report-Only) dans _headers
# python3 csp.py --active   → blocage réel (à n'employer qu'après une période d'observation sans alerte)
import re,glob,sys
R='/home/claude/suite-xiii/'
F=[f for f in glob.glob(R+'*.html')+glob.glob(R+'lib/*.js')]
S=set(); CSS=set()
for f in F:
    s=open(f,encoding='utf8').read()
    for u in re.findall(r"https://(?:cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|unpkg\.com)/[^\s'\"`)<\\]+\.(?:m?js|css)\b",s):
        m=re.match(r'(https://cdnjs\.cloudflare\.com/ajax/libs/[^/]+/[^/]+/|https://(?:cdn\.jsdelivr\.net/npm|unpkg\.com)/(?:@[^/]+/)?[^/]+@[\w.\-]+/)',u)
        if not m: print('adresse sans version, non autorisée :',u,f.split('/')[-1]); continue
        (CSS if u.endswith('.css') else S).add(m[1])
# adresses construites par morceaux dans le code (version lue dans la page)
rd=lambda a:open(R+a+'.html',encoding='utf8').read()
v=lambda a,n:re.search(n+r"\s*=\s*'([^']+)'",rd(a)); ff=v('encodo','FF_VER')
if ff: S|={'https://cdn.jsdelivr.net/npm/@ffmpeg/ffmpeg@'+ff[1]+'/','https://unpkg.com/@ffmpeg/ffmpeg@'+ff[1]+'/'}
S.add('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@'+v('melango','MK_V')[1]+'/')
S.add(re.search(r"https://cdnjs\.cloudflare\.com/ajax/libs/pdf\.js/4\.10\.38/",rd('melango'))[0])
S.add(re.search(r"https://cdn\.jsdelivr\.net/npm/@huggingface/transformers@[\d.]+",rd('soustitro'))[0]+'/')
# Tesseract charge lui-même son moteur (même version, autre dossier)
for x in [re.search(r'tesseract\.js[@/]([\d.]+)',u) for u in list(S)]:
    if x: S|={'https://cdn.jsdelivr.net/npm/tesseract.js@v'+x[1]+'/','https://cdn.jsdelivr.net/npm/tesseract.js-core@v'+('5.0.0' if x[1]=='5.0.5' else x[1])+'/'}
P={
 'default-src':"'self'",
 'script-src':"'self' 'unsafe-inline' 'wasm-unsafe-eval' blob: "+' '.join(sorted(S)),   # pages à scripts en ligne : 'unsafe-inline' reste nécessaire
 'worker-src':"'self' blob:",
 'style-src':"'self' 'unsafe-inline' https://fonts.googleapis.com "+' '.join(sorted(CSS)),
 'font-src':"'self' data: blob: https://fonts.gstatic.com",
 'img-src':"'self' data: blob: https:",      # photos de repérage, cartes, images collées : toute image en https
 'media-src':"'self' data: blob: https:",
 # IA, webhooks, Drive et serveurs choisis par l'utilisateur : https/wss ; relais et modules locaux (GRAPHICO, NDI, Ollama)
 'connect-src':"'self' data: blob: https: wss: http://localhost:* http://127.0.0.1:* ws://localhost:* ws://127.0.0.1:*",
 'frame-src':"'self' data: blob: https:",    # vidéos YouTube, Vimeo, Drive, Spotify, page web d'une source RUNO
 'object-src':"'self' blob:",
 'base-uri':"'self'", 'form-action':"'self'", 'frame-ancestors':"'self'"}
pol='; '.join(k+' '+x.strip() for k,x in P.items()); N='Content-Security-Policy' if '--active' in sys.argv else 'Content-Security-Policy-Report-Only'
h=open(R+'_headers',encoding='utf8').read(); h=re.sub(r'\n# CSP:DEBUT.*?# CSP:FIN\n','\n',h,flags=re.S)
B=''.join(p+'\n  '+N+': '+pol+'\n' for p in ('/','/*.html','/encodo','/compte','/app'))
open(R+'_headers','w',encoding='utf8').write(h.rstrip('\n')+'\n# CSP:DEBUT (écrit par tools/csp.py)\n'+B+'# CSP:FIN\n'); print(N,len(pol),'caractères ·',len(S),'bibliothèques')
