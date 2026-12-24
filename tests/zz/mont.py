D='pv2'
import sys,subprocess,glob,os
from PIL import Image,ImageDraw
def mont(out,names,cols,w,maxp=3):
    T=[]
    for n in names:
        subprocess.run(['pdftoppm','-r','75','-l',str(maxp),'-png',D+'/'+n+'.pdf',D+'/_'+n]);
        for f in sorted(glob.glob(D+'/_'+n+'-*.png')):
            im=Image.open(f).convert('RGB');im=im.resize((w,int(im.height*w/im.width)));ImageDraw.Draw(im).text((4,2),n,fill='red');T.append(im)
    rows=[T[i:i+cols] for i in range(0,len(T),cols)];H=sum(max(i.height for i in r)+8 for r in rows);O=Image.new('RGB',(cols*(w+8),H),(90,90,90));y=0
    for r in rows:
        for k,i in enumerate(r):O.paste(i,(k*(w+8),y))
        y+=max(i.height for i in r)+8
    O.save(out);print(out,O.size,len(T))





if __name__=='__main__':
    D=sys.argv[1]
    N=[os.path.basename(f)[:-4] for f in sorted(glob.glob(D+'/*.pdf'))]
    h=(len(N)+1)//2
    mont(D+'/A.png',N[:h],5,390,1);mont(D+'/B.png',N[h:],5,390,1)
