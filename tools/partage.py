#!/usr/bin/env python3
# Saison 8, « pages plus légères » : sort des pages tout module identique dans au moins 3 pages (au nom de l'outil près) vers xiii-src/partage/p-<nom>.js.
# L'ordre d'exécution ne change pas : le script de la page est coupé à l'endroit du module, remplacé par <script src="lib/p-….js">.
# Relançable : ne reprend que ce qui est encore écrit en ligne. python3 partage.py [--ecrire]
import re,glob,os,sys,hashlib,collections,subprocess,json
R='/home/claude/suite-xiii/';D='/home/claude/xiii-src/partage/';S='<!-- SUITE XIII:SETTINGS:START -->';E='<!-- SUITE XIII:SETTINGS:END -->'
P={os.path.basename(f)[:-5]:open(f,encoding='utf8').read() for f in sorted(glob.glob(R+'*.html')) if not f.endswith('notes.html')}
CUT=re.compile(r'(?m)^// =+\n//\s+\S[^\n]*(?:XIII|XQR|XM )|^if \(typeof SYNODB === "undefined"\) \{\n|^const XQR *=|^(?=[^\n]*\n)//\s+(?=[A-ZÔÉ ]+ XIII — ⚙️)')
neutre=lambda t,a:re.sub(r"((?:\.(?:init|initTool|boot)\(|KEYS\[|\bAPPN? *= *)\s*)(['\"])"+re.escape(a)+r"\2",r"\1XIII_APP",t) # nom de l'outil : seulement dans les appels d'initialisation
h=lambda t:hashlib.md5(t.encode()).hexdigest()
def coupe(b):
    c=sorted(set([0,len(b)]+[m.start() for m in CUT.finditer(b)])); L=[b[x:y] for x,y in zip(c,c[1:])]; O=[]
    for t in L:
        # base SYNODB et sa condition : un seul morceau ; en-tête XCAT et ses images : un seul morceau
        if O and (O[-1].startswith('if (typeof SYNODB') and O[-1].count('\n')<3 or O[-1].rstrip().endswith('/*XIMG:START*/') or len(O[-1])<900 and O[-1].rstrip().endswith('=') ): O[-1]+=t
        else: O.append(t)
    R2=[]
    for t in O:
        m=re.search(r'(?m)^// =+\n//\s+[A-ZÔÉ ]+XIII — ⚙️',t) if len(t)>3000 else None
        if m and m.start()>3000: R2+=[t[:m.start()],t[m.start():]]
        else: R2.append(t)
    return R2
RX=re.compile(r'(<script>)(.*?)(</script>)',re.S)
def ok(js):
    r=subprocess.run(['node','-e',"const a=require('/opt/npm-tools/node_modules/acorn');let s='';process.stdin.on('data',d=>s+=d).on('end',()=>{try{a.parse(s,{ecmaVersion:'latest'});console.log(1)}catch(e){console.log(0,e.message)}})"],input=js,capture_output=True,text=True); return r.stdout.startswith('1')
C=collections.OrderedDict(); T={}
for a,s in P.items():
    i=s.find(S); j=s.find(E)
    for m in RX.finditer(s):
        if re.match(r"\s*['\"]use strict",m[2]) or len(m[2])<1500: continue
        dans=i>=0 and i<m.start()<j
        L=coupe(m[2]); T[(a,m.start())]=(m,L,dans)
        for t in L:
            if len(t)<2500: continue
            n=neutre(t,a) if dans else t
            d=C.setdefault(h(n.rstrip()),dict(t=n.rstrip()+'\n',p=set())); d['p'].add(a)
def nom(t):
    m=re.search(r'\b(X[A-Z0-9]{1,8})\s*(?::|=)',t[:1500]) or re.search(r'\b(X[A-Z0-9]{2,8})\b(?!II)',t[:900]); x=m[1].lower() if m and m[1] not in('XIII','XII') else ''
    if t.startswith('if (typeof SYNODB'): x='synodb'
    if 'ANNUAIRE COMMUN' in t[:300]: x='annuaire'
    if 'FICHE PROJET COMMUNE' in t[:300]: x='fiche'
    if 'échanges entre outils' in t[:300]: x='echanges'
    if 'XCAT :' in t[:300]: x='xcat'
    for a,b in (('base de donn','synodb-base'),('moteur de calc','cadro-calcul'),('visuels dynam','cadro-visuels'),('bases de donn','cadro-bases'),('→ MATOS','matos-envoi'),('← MATOS','matos-reprise'),('→ DEVISO','deviso-envoi'),('→ RESSOURCO','ressourco-envoi')):
        if a in t[:300] and not t.startswith('if (typeof SYNODB'): x=b
    if x: return x
    m=re.search(r'//\s+(.{3,60})',t.split('\n',2)[1] if t.startswith('// =') else t); return re.sub(r'[^a-z0-9]+','-',(m[1] if m else 'module').lower().encode('ascii','ignore').decode()).strip('-')[:24] or 'module'
NOM={}; pris=set(f[2:-3] for f in os.listdir(D))
for k,d in C.items():
    if len(d['p'])<3: continue
    if not ok(d['t']): print('non isolable',len(d['p']),len(d['t']),nom(d['t'])); continue
    x=nom(d['t']); y=x; i=2
    while y in pris: y=x+str(i); i+=1
    pris.add(y); NOM[k]=y
g=0
for k,y in sorted(NOM.items(),key=lambda x:-len(C[x[0]]['p'])*len(C[x[0]]['t'])): d=C[k]; g+=len(d['p'])*len(d['t']); print('%-14s %3d pages %7d'%(y,len(d['p']),len(d['t'])),'' if len(d['p'])>6 else sorted(d['p']))
print(len(NOM),'modules ·',g//1024,'Ko sortis des pages')
if '--ecrire' in sys.argv:
    for k,y in NOM.items(): open(D+'p-'+y+'.js','w',encoding='utf8').write(C[k]['t'])
    for a,s in P.items():
        ed=[]
        for (b,_),(m,L,dans) in T.items():
            if b!=a: continue
            o='';cur='';hit=0
            for t in L:
                n=(neutre(t,a) if dans else t).rstrip()
                if len(t)>=2500 and h(n) in NOM:
                    hit=1
                    if cur.strip(): o+='<script>'+cur+'</script>'
                    cur=''; o+='<script src="lib/p-'+NOM[h(n)]+'.js?v=0"></script>'
                else: cur+=t
            if cur.strip(): o+='<script>'+cur+'</script>'
            if hit:
                for r in re.findall(r'<script>(.*?)</script>',o,re.S):
                    if not ok(r): sys.exit('reste illisible dans '+a+' : '+r[:120])
                ed.append((m.start(),m.end(),o))
        for x,y,o in sorted(ed,reverse=True): s=s[:x]+o+s[y:]
        if ed: open(R+a+'.html','w',encoding='utf8').write(s)
