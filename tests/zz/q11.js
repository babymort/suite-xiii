const {chromium}=require('playwright');const X=require('./xenv');
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1440,height:900}});await X.route(c);
for(const pg of ['lumo','sono','transporto']){await X.prep(c,pg);const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto('http://localhost:8765/'+pg+'.html');await p.waitForTimeout(2000);
try{await p.click('.xem-trio [data-k=ex]',{timeout:3000});await p.waitForTimeout(800);const t=p.getByText(/Exemple type selon/);if(await t.count())await t.first().click();await p.waitForTimeout(500);const l=p.getByText(/Charger l.exemple/);if(await l.count())await l.first().click();}catch(e){}
await p.waitForTimeout(3000);await p.keyboard.press('Escape');await p.mouse.click(700,500);await p.keyboard.press('Escape');
await p.screenshot({path:'/tmp/zz/big/r1-'+pg+'.png'});
await p.click('#xri-btn');await p.waitForTimeout(300);
const rows=p.locator('.sv table.pt tr:has(input)');await rows.nth(2).locator('td').first().click({position:{x:3,y:3}});await p.waitForTimeout(300);
const fld=p.locator('#xri-b input:not([type=checkbox]):not([type=number]):not([type=date]):not([type=tel])').nth(1);const before=await fld.inputValue();await fld.fill(before+' X');await p.waitForTimeout(500);
const after=await p.evaluate(()=>{const r=document.querySelector('.sv table.pt tr.xri-sel');return r?[...r.querySelectorAll('input:not([type=checkbox])')].map(i=>i.value).join(' | '):'nosel'});
await p.waitForTimeout(1500);console.log('  saved:',await p.evaluate(()=>Object.keys(localStorage).some(k=>/ X/.test(localStorage.getItem(k)||''))));await p.screenshot({path:'/tmp/zz/big/r2-'+pg+'.png'});console.log(pg,errs.join('|'),'\n  edit:',before,'=>',after.slice(0,150));await p.close()}await b.close()})();
