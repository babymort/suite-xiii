import sys,os
from PIL import Image, ImageDraw
d,suf,out=sys.argv[1],sys.argv[2],sys.argv[3]; apps=open('/tmp/zz/apps.txt').read().split()
fs=[a for a in apps if os.path.exists(f'{d}/{a}_{suf}.png')]
W,H=720,450
for k in range(0,len(fs),4):
    c=Image.new('RGB',(W*2,H*2),'white'); dr=ImageDraw.Draw(c)
    for i,a in enumerate(fs[k:k+4]):
        im=Image.open(f'{d}/{a}_{suf}.png').convert('RGB').resize((W,H)); x,y=(i%2)*W,(i//2)*H; c.paste(im,(x,y)); dr.rectangle([x,y,x+160,y+22],fill='black'); dr.text((x+6,y+5),a.upper(),fill='yellow')
    c.save(f'{out}_{k//4}.png')
print(len(fs))
