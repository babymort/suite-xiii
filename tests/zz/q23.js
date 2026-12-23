const {chromium}=require('playwright');const X=require('./xenv');
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1440,height:900}});await X.route(c);
for(const pg of ['matos','syno','plano']){await X.prep(c,pg);const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));await p.goto('http://localhost:8765/'+pg+'.html');await p.waitForTimeout(3000);
const l=p.getByText(/Partir de zéro|Vide|Commencer/).first();
await p.evaluate(()=>document.getElementById('xt-tab').click());await p.waitForTimeout(500);
console.log(pg,er.join('|'),await p.evaluate(()=>{const a=document.getElementById('xt-panel'),r=a&&a.getBoundingClientRect();const u=document.getElementById('xt-tab').getBoundingClientRect();return 'panneau '+(a?getComputedStyle(a).display+' '+Math.round(r.top)+'→'+Math.round(r.bottom):'-')+' bouton '+Math.round(u.top)+' texte '+(a?a.innerText.slice(0,80).replace(/\n/g,' '):'')}));await p.screenshot({path:'/tmp/zz/big/tray-'+pg+'.png'});await p.close()}await b.close()})();
