const {chromium}=require('playwright');const X=require('./xenv');
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1440,height:900}});await X.route(c);await X.prep(c,'index',null);const p=await c.newPage();await p.goto('http://localhost:8765/espace.html');await p.waitForTimeout(3500);const f=p.frames().find(x=>/index\.html/.test(x.url()));
await f.locator('#xh-nav button').filter({hasText:'Réglages'}).click();await p.waitForTimeout(1500);
console.log(await f.evaluate(()=>[...document.querySelectorAll('#xh-set *')].filter(e=>e.children.length<4&&/Affichage/.test(e.textContent)).map(e=>e.tagName+'.'+e.className+' '+e.textContent.slice(0,60)+' vis='+!!e.offsetParent).join('\n')));
await f.locator('#xh-set').getByText('Affichage',{exact:true}).first().click();await p.waitForTimeout(1200);await p.screenshot({path:'/tmp/zz/big/aff.png'});
console.log(await f.evaluate(()=>{let e=document.querySelector('[data-xtm=glow]');const o=[];while(e&&e!==document.body){const c=getComputedStyle(e);o.push(e.tagName+'#'+e.id+'.'+e.className+' '+c.display+' '+c.visibility+' '+c.opacity);e=e.parentElement}return o.join('\n')}));await b.close()})();
