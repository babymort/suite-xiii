const {chromium}=require('playwright');const X=require('./xenv');
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1440,height:900}});await X.route(c);
for(const pg of ['lumo','matos','calendrier']){await X.prep(c,pg);const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto('http://localhost:8765/'+pg+'.html');await p.waitForTimeout(2500);
if(pg==='lumo'){await p.click('#xs-gear');await p.waitForTimeout(800)}
await p.screenshot({path:'/tmp/zz/big/sbf-'+pg+'.png'});console.log(pg,errs.join('|'));await p.close()}await b.close()})();
