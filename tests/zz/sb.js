const {chromium}=require('playwright');const X=require('./xenv');
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1440,height:900}});await X.route(c);
for(const pg of process.argv.slice(2)){await X.prep(c,pg);const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto('http://localhost:8765/'+pg+'.html');await p.waitForTimeout(2800);
await p.screenshot({path:'/tmp/zz/big/sb-'+pg+'.png',clip:{x:0,y:700,width:1440,height:200}});console.log(pg,errs.join('|'),await p.evaluate(()=>[...document.querySelectorAll('[data-xsb]')].map(e=>(e.id||e.className+'').slice(0,20)+':'+e.dataset.xsb).join(' ')));await p.close()}await b.close()})();
