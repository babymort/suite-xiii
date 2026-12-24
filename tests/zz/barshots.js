// bandes des barres empilées : node barshots.js <largeur> <thème> outils…
const {chromium}=require('playwright');const X=require('./xenv');const {execSync}=require('child_process');
(async()=>{const [,,W,th,...L]=process.argv;const b=await chromium.launch();const c=await b.newContext({viewport:{width:+W,height:800},serviceWorkers:'block'});await X.route(c);const F=[];
for(const a of L){await X.prep(c,a,th);const p=await c.newPage();await p.goto('http://localhost:8765/'+a+'.html');await p.waitForTimeout(3000);const o=await p.evaluate(()=>{const t=document.getElementById('toolbar');const v=[...t.querySelectorAll('button,select,input')].filter(e=>e.offsetWidth);const r=t.getBoundingClientRect();return{n:v.length,deb:t.scrollWidth-t.clientWidth,hors:v.filter(e=>e.getBoundingClientRect().right>innerWidth+1).map(e=>e.title.slice(0,20)),plus:t.querySelectorAll('.xmore-in').length}});console.log(W,a,JSON.stringify(o));const f='/tmp/zz/big/bar-'+a+'.png';await p.screenshot({path:f,clip:{x:0,y:0,width:+W,height:102}});F.push(f);await p.close()}
await b.close();require('fs').writeFileSync('/tmp/zz/big/bars.txt',F.join('\n'));execSync(`python3 -c "
from PIL import Image
F=open('/tmp/zz/big/bars.txt').read().split()
I=[Image.open(f).convert('RGB') for f in F]
O=Image.new('RGB',(I[0].width,104*len(I)))
for i,x in enumerate(I):O.paste(x,(0,104*i))
O.save('/tmp/zz/big/bars.png')"`)})();
