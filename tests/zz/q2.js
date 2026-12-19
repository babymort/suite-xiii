const {chromium}=require('playwright');const X=require('./xenv');
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1440,height:900}});await X.route(c);
for(const pg of ['lumo','packingo']){await X.prep(c,pg);const p=await c.newPage();await p.goto('http://localhost:8765/'+pg+'.html');await p.waitForTimeout(2200);
console.log(pg,await p.evaluate(()=>[...document.querySelectorAll('h1,h2,h3')].filter(h=>h.offsetParent).map(h=>{const x=h.querySelector(':scope>.xemo');return h.innerHTML.slice(0,160)+' icon:'+(x?getComputedStyle(x).display:'-')})));
await p.screenshot({path:'/tmp/zz/big/quiet-'+pg+'.png',clip:{x:0,y:0,width:1440,height:500}});await p.close()}await b.close()})();
