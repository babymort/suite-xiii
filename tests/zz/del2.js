const {chromium}=require('playwright');const X=require('./xenv');
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1440,height:900}});await X.route(c);
for(const pg of ['lumo','sono','transporto']){await X.prep(c,pg);const p=await c.newPage();await p.goto('http://localhost:8765/'+pg+'.html');await p.waitForTimeout(2000);
try{await p.click('.xem-trio [data-k=ex]',{timeout:3000});await p.waitForTimeout(800);const t=p.getByText(/Exemple type selon/);if(await t.count())await t.first().click();await p.waitForTimeout(500);const l=p.getByText(/Charger l.exemple/);if(await l.count())await l.first().click();}catch(e){}
await p.waitForTimeout(2500);const n0=await p.locator('table.pt tr:has(input)').count();
await p.locator('table.pt tr:has(input) button').filter({hasText:/✕|×/}).first().click();await p.waitForTimeout(500);
const n1=await p.locator('table.pt tr:has(input)').count();const msg=await p.evaluate(()=>{const d=document.getElementById('xud');return d?d.textContent:'-'});
if(pg==='lumo')await p.screenshot({path:'/tmp/zz/big/ud.png',clip:{x:400,y:760,width:640,height:140}});
const u=p.locator('#xud button');if(await u.count())await u.click();await p.waitForTimeout(600);const n2=await p.locator('table.pt tr:has(input)').count();
console.log(pg,n0,'->',n1,'->',n2,'|',msg);await p.close()}await b.close()})();
