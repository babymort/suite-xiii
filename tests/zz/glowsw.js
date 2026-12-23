// thème Glow : bascule en direct depuis ⚙️, bandeau d'onglets, retour ; menu qui suit le défilement
const {chromium}=require('playwright');const X=require('./xenv');
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1440,height:900}});await X.route(c);await X.prep(c,'index',null);const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));
await p.goto('http://localhost:8765/espace.html');await p.waitForTimeout(3500);const f=p.frames().find(x=>/index\.html/.test(x.url()));
const st=()=>f.evaluate(()=>({cls:document.body.className,k:document.getElementById('xh-css').dataset.k,h:document.documentElement.scrollHeight}));
const sh=()=>p.evaluate(()=>document.documentElement.getAttribute('data-skin')+' '+!!document.getElementById('xglow-shell')+' '+document.documentElement.getAttribute('data-theme'));
console.log('départ',JSON.stringify(await st()),await sh());
await f.locator('#xh-nav button').filter({hasText:'Réglages'}).click();await p.waitForTimeout(1400);await f.locator('#xh-set').getByText('Affichage',{exact:true}).first().click();await p.waitForTimeout(900);
for(const m of ['glow','glowc','sobre','dark']){await f.locator('[data-xtm='+m+']').click({timeout:4000});await p.waitForTimeout(700);console.log(m,JSON.stringify(await st()),await sh());if(m==='glow')await p.screenshot({path:'/tmp/zz/big/panel-glow.png'})}
await p.screenshot({path:'/tmp/zz/big/panel-dark.png'});await p.keyboard.press('Escape');await f.evaluate(()=>{const x=document.getElementById('xs-panel');if(x&&x.offsetParent)document.getElementById('xs-gear').click()});
const H=(await st()).h;const seen=[];for(let y=0;y<H;y+=250){await f.evaluate(v=>scrollTo({top:v,behavior:'instant'}),y);await p.waitForTimeout(260);const o=await f.evaluate(()=>document.querySelector('#xh-nav .on').dataset.t);if(seen[seen.length-1]!==o)seen.push(o)}console.log('défilement',seen.join(' > '));
for(const t of await f.evaluate(()=>[...document.querySelectorAll('#xh-nav [data-t]')].map(x=>x.dataset.t))){await f.locator('#xh-nav [data-t='+t+']').click();await p.waitForTimeout(1300);console.log('clic',t,await f.evaluate(t=>{const e=document.querySelector('main section[data-xh="'+t+'"]');return document.querySelector('#xh-nav .on').dataset.t+' haut='+(e?Math.round(e.getBoundingClientRect().top):'-')+' y='+Math.round(scrollY)},t))}
console.log('erreurs',er.join('|')||0);await b.close()})();
