import sys,glob,os;from PIL import Image,ImageChops
a,b=sys.argv[1:3];bad=0;tot=0;out=[]
for f in sorted(glob.glob('/tmp/zz/reg/'+a+'/*.png')):
    n=os.path.basename(f);g='/tmp/zz/reg/'+b+'/'+n
    if not os.path.exists(g): out.append((9e9,n,'absent'));continue
    A=Image.open(f).convert('RGB');B=Image.open(g).convert('RGB');tot+=1
    if A.size!=B.size: out.append((9e9,n,'taille'));continue
    d=ImageChops.difference(A,B).convert('L').point(lambda v:255 if v>24 else 0);c=d.histogram()[255]
    t=open(f[:-3]+'txt').read()!=open(g[:-3]+'txt').read()
    if c or t: out.append((c,n,str(d.getbbox())+(' TEXTE' if t else '')))
for o in sorted(out,reverse=True)[:60]: print(*o)
print(tot,'captures,',len(out),'différentes')
