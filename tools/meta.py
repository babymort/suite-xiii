#!/usr/bin/env python3
# Aperçu des liens partagés + indexation. Bloc régénéré à chaque passage entre META:START et META:END ; robots.txt et sitemap.xml.
import re, os, glob, html
R='/home/claude/suite-xiii/'; U='https://suite-xiii.netlify.app/'
core=open('/home/claude/xiii-src/core/core-01.js',encoding='utf-8').read()
D={m.group(1):(m.group(2),m.group(3).replace("\\'","'")) for m in re.finditer(r"^        (\w+): \{ n: '([^']+)', i: '((?:[^'\\]|\\.)*)'",core,re.M)}
D['index']=D['espace']=('SUITE XIII','Une trentaine d’outils pour préparer, organiser, tourner et livrer un projet audiovisuel, dans le navigateur, sans installation.')
D['decouvrir']=('Préparez le tournage une fois, tous vos documents suivent','Plan, synoptique, devis, feuille de service, conducteur : les outils de production audiovisuelle de SUITE XIII partagent la même fiche projet, dans le navigateur.')
D['notes']=('Notes de mise à jour de SUITE XIII','Les nouveautés de la suite, saison par saison.')
D['legal']=('Informations légales de SUITE XIII','Éditeur, hébergement et données personnelles.')
# pages reçues par lien : le nom du projet reste privé, l'aperçu dit seulement de quoi il s'agit
SH={'voir':('Document partagé','Un document de tournage vous est partagé avec SUITE XIII.'),'vitrine':('Projet partagé','Suivez l’avancement du projet avec SUITE XIII.'),'posto-client':('Montage à valider','Regardez le montage et laissez vos retours.'),'arrivee':('Arrivée sur le tournage','Signalez votre arrivée en un geste.'),'direct':('Suivi du direct','Le direct, vu depuis votre écran.'),'equipe':('Rejoindre l’équipe','L’application de l’équipe de tournage.'),'deleg':('Tâche confiée','Une partie du projet vous est confiée.'),'documents':('Documents à signer','Lisez et signez vos documents.'),'jour':('La journée de tournage','Horaires, lieux et contacts du jour.')}
PUB=['index','decouvrir','notes','legal']
import importlib.util as _u; _s=_u.spec_from_file_location('po','/home/claude/tools/pages_outils.py'); _m=_u.module_from_spec(_s); _s.loader.exec_module(_m)
for _p in _m.L: D[_p['slug']]=(_p['titre'],_p['desc']); PUB.append(_p['slug'])
esc=lambda s:html.escape(s,quote=True); n=0
for f in sorted(glob.glob(R+'*.html')):
    a=os.path.basename(f)[:-5]; s=open(f,encoding='utf-8').read(); o=s
    s=re.sub(r'\n?<!-- META:START -->.*?<!-- META:END -->','',s,flags=re.S)
    b=a[:-2] if a.endswith('-m') else a; t=SH.get(b) or D.get(b)
    if a=='404': continue
    L=[]
    if t:
        u=U if a in('index','espace') else U+a+'.html'
        L+=['<meta property="og:type" content="website">','<meta property="og:site_name" content="SUITE XIII">','<meta property="og:locale" content="fr_FR">','<meta property="og:title" content="'+esc(t[0])+'">','<meta property="og:description" content="'+esc(t[1])+'">','<meta property="og:url" content="'+u+'">','<meta property="og:image" content="'+U+'xiii-partage.jpg">','<meta property="og:image:width" content="1200">','<meta property="og:image:height" content="630">','<meta name="twitter:card" content="summary_large_image">']
        if not re.search(r'<meta name="description"',s): L.append('<meta name="description" content="'+esc(t[1])+'">')
    if a not in PUB: L.append('<meta name="robots" content="noindex">' if (a not in D or a=='espace') else '<meta name="robots" content="index,follow">')
    if L:
        s=re.sub(r'(<meta charset=[^>]*>)',lambda m:m.group(1)+'\n<!-- META:START -->'+''.join(L)+'<!-- META:END -->',s,count=1,flags=re.I)
    if s!=o: open(f,'w',encoding='utf-8').write(s); n+=1
pages=PUB+[k for k in D if k not in PUB+['espace','ludo'] and os.path.exists(R+k+'.html')]
open(R+'sitemap.xml','w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join('<url><loc>'+(U if p=='index' else U+p+'.html')+'</loc></url>\n' for p in pages)+'</urlset>\n')
open(R+'robots.txt','w').write('User-agent: *\nAllow: /\n\nSitemap: '+U+'sitemap.xml\n')
print(n,'pages ·',len(pages),'au plan du site')
