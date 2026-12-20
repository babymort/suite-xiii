const {chromium}=require('playwright');const X=require('./xenv');
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1440,height:900}});await X.route(c);
for(const pg of process.argv.slice(2)){await X.prep(c,pg);const p=await c.newPage();await p.goto('http://localhost:8765/'+pg+'.html');await p.waitForTimeout(2000);
await p.evaluate(()=>{const b=[...document.querySelectorAll('#top-bar button')].find(x=>/^Exporter/.test(x.title||''));b&&b.click()});await p.waitForTimeout(400);
const r=await p.evaluate(()=>({menu:[...document.querySelectorAll('#xb-menu button')].map(b=>b.textContent.trim().slice(0,40)),files:[...document.querySelectorAll('input[type=file]')].map(i=>(i.id||'-')+':'+(i.getAttribute('accept')||'*')),openBtn:[...document.querySelectorAll('#top-bar button')].map(b=>b.title).filter(t=>/^Ouvrir|Importer/.test(t)).map(t=>t.slice(0,60))}));
console.log('==',pg,JSON.stringify(r));await p.close()}await b.close()})();
