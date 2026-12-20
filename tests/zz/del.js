const {chromium}=require('playwright');const X=require('./xenv');
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1440,height:900}});await X.route(c);
for(const pg of ['lumo','sono','transporto','casto','conduco']){await X.prep(c,pg);const p=await c.newPage();let dlg='';p.on('dialog',d=>{dlg=d.type()+':'+d.message().slice(0,60);d.dismiss()});await p.goto('http://localhost:8765/'+pg+'.html');await p.waitForTimeout(2000);
try{await p.click('.xem-trio [data-k=ex]',{timeout:3000});await p.waitForTimeout(800);const t=p.getByText(/Exemple type selon/);if(await t.count())await t.first().click();await p.waitForTimeout(500);const l=p.getByText(/Charger l.exemple/);if(await l.count())await l.first().click();}catch(e){}
await p.waitForTimeout(2500);const n0=await p.locator('table.pt tr:has(input)').count();
const del=p.locator('table.pt tr:has(input) button').filter({hasText:/✕|×/}).first();if(await del.count())await del.click();await p.waitForTimeout(700);
const n1=await p.locator('table.pt tr:has(input)').count();const toast=await p.evaluate(()=>[...document.querySelectorAll('[role=status],.toast,#toast,.xtoast,[class*=toast],#xal-ov')].filter(e=>e.offsetParent).map(e=>e.textContent.trim().slice(0,70)).join(' | '));
console.log(pg,'rows',n0,'->',n1,'dialog:',dlg||'-','toast:',toast||'-');await p.close()}await b.close()})();
