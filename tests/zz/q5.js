const {chromium}=require('playwright');const X=require('./xenv');
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1440,height:900}});await X.route(c);
for(const pg of ['conduco','syno','sono']){await X.prep(c,pg);const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto('http://localhost:8765/'+pg+'.html');await p.waitForTimeout(2000);
try{await p.click('.xem-trio [data-k=ex]',{timeout:3000});await p.waitForTimeout(600);const t=p.getByText(/Exemple type selon/);if(await t.count())await t.first().click();await p.waitForTimeout(400);const l=p.getByText('Charger l\'exemple');if(await l.count())await l.first().click();}catch(e){}
await p.waitForTimeout(5000);
await p.screenshot({path:'/tmp/zz/big/sbx-'+pg+'.png'});console.log(pg,errs.join('|'),await p.evaluate(()=>document.getElementById('xstat-l')&&document.getElementById('xstat-l').textContent));await p.close()}await b.close()})();
