// Captures de chaque page de l'accueil. usage: node home.js prefixe theme [largeur]
const {chromium}=require('playwright');const X=require('./xenv');
(async()=>{const [pre,th='dark',W='1440']=process.argv.slice(2);const b=await chromium.launch();const c=await b.newContext({viewport:{width:+W,height:900}});await X.route(c);await X.prep(c,'index',th);
const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));await p.goto('http://localhost:8765/index.html');await p.waitForTimeout(3000);
const f=p.frames().find(x=>/index\.html/.test(x.url()))||p.mainFrame();
console.log(await f.evaluate(()=>[...document.querySelectorAll('#xh-nav *')].filter(e=>e.offsetParent&&(e.onclick||/^(A|BUTTON)$/.test(e.tagName))).map(e=>e.tagName+'#'+e.id+'.'+e.className+' «'+e.textContent.trim()+'»').join('\n')));
for(const n of ['Accueil','Dashboard','Concevoir','Organiser','Tourner','Livrer','Réglages','Projet XIII']){const l=f.locator('#xh-nav a,#xh-nav button').filter({hasText:n}).first();if(!await l.count()){console.log('absent',n);continue}await l.click({timeout:2000}).catch(e=>console.log(n,'clic',e.message.slice(0,60)));await p.waitForTimeout(1300);await p.screenshot({path:'/tmp/zz/big/'+pre+'-'+n.normalize('NFD').replace(/[^a-zA-Z]/g,'')+'.png'});console.log(n,'scroll',await f.evaluate(()=>Math.round(scrollY)+'/'+document.documentElement.scrollHeight));await p.keyboard.press('Escape');await p.waitForTimeout(300)}
console.log('err',er.join('|'));await b.close()})();
