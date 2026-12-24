#!/usr/bin/env python3
# Retire les petites capitales espacées dans les sources (règles CSS et styles en ligne) des outils sur ordinateur. Garde la barre du haut et les logos.
import re,glob,sys
R='/home/claude/suite-xiii/';S='/home/claude/xiii-src/'
P=[f for f in glob.glob(R+'*.html') if not f.endswith('-m.html') and 'SUITE XIII:SETTINGS:END' in open(f,encoding='utf8').read()]
P+=[f for f in glob.glob(S+'*.js')+glob.glob(S+'core/*.js') if 'sobre-m' not in f and 'mpolish' not in f]
U=re.compile(r'text-transform:\s*uppercase\s*(!important)?\s*;?\s*');K=re.compile(r'#top-bar|logo|brand|topbar',re.I)
n=g=0
def corps(m):
    global n,g
    sel,b=m.group(1),m.group(2)
    if not U.search(b): return m.group(0)
    if K.search(sel[-160:]): g+=1; return m.group(0)
    n+=1; b=U.sub('',b); b=re.sub(r'letter-spacing:\s*\.?\d[\d.]*(px|em)\s*(!important)?\s*;?\s*','',b)
    return sel+'{'+b+'}'
for f in P:
    s=o=open(f,encoding='utf8').read()
    s=re.sub(r'([^{}]*)\{([^{}]*)\}',lambda m:corps(m) if 'uppercase' in m.group(2) and len(m.group(2))<900 and not re.search(r'=>|function|return|\$\(',m.group(2)) else m.group(0),s)
    def ligne(m):
        global n
        t=m.group(0)
        if not U.search(t): return t
        n+=1; return re.sub(r'letter-spacing:\s*\.?\d[\d.]*(px|em)\s*;?\s*','',U.sub('',t))
    s=re.sub(r'style=(\\?["\'])[^"\'<>]*?\1',ligne,s)
    if s!=o and '--ecrire' in sys.argv: open(f,'w',encoding='utf8').write(s)
    r=len(U.findall(s)); 
    if r: print(f.split('/')[-1],'reste',r,[s[max(0,x.start()-70):x.start()+10].replace('\n',' ') for x in list(U.finditer(s))[:2]])
print(n,'retirées',g,'gardées')
