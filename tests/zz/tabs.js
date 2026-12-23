// chaque outil ouvert COMME UN UTILISATEUR : dans un onglet de la suite (espace.html)
const {chromium}=require('playwright');const X=require('./xenv');
(async()=>{const b=await chromium.launch();let bad=0;
for(const pg of process.argv.slice(2)){const c=await b.newContext({viewport:{width:1440,height:900}});await X.route(c);await X.prep(c,pg);const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(e.message.slice(0,80)));await p.goto('http://localhost:8765/index.html');await p.waitForTimeout(1500);
let f=p.frames().find(x=>new URL(x.url()||'http://a/').pathname==='/'+pg+'.html');if(!f){const h=p.frames().find(x=>/index\.html/.test(x.url()));if(h)await h.evaluate(u=>{location.href=u},pg+'.html').catch(()=>{});await p.waitForTimeout(3000);f=p.frames().find(x=>new URL(x.url()||'http://a/').pathname==='/'+pg+'.html')}
await p.waitForTimeout(2200);if(!f){console.log(pg,'NON OUVERT',p.frames().map(x=>x.url()).join(' '));bad++;await c.close();continue}
const r=await f.evaluate(()=>{const s=document.getElementById('xstat'),g=document.getElementById('xs-gear'),v=e=>!!e&&e.getBoundingClientRect().height>0;return {barre:v(s),regl:!!(s&&s.contains(g)),panier:!!(s&&s.querySelector('#xt-tab')),zoom:!!(s&&s.querySelector('#zoom-controls')),cache:document.documentElement.classList.contains('xb0'),over:document.documentElement.scrollWidth-innerWidth}});
const ok=r.barre&&r.regl&&!r.cache&&!er.length&&r.over<=0;if(!ok)bad++;console.log(ok?'ok':'KO',pg,JSON.stringify(r),er.join('|'));if(['conduco','syno'].includes(pg))await p.screenshot({path:'/tmp/zz/big/tab-'+pg+'.png'});await c.close()}
console.log(bad+' problème(s)');await b.close()})();
