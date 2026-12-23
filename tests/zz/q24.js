const {chromium}=require('playwright');const X=require('./xenv');
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1440,height:900}});await X.route(c);
for(const pg of ['syno','plano','lumo','conduco']){await X.prep(c,pg);const p=await c.newPage();await p.goto('http://localhost:8765/'+pg+'.html');await p.waitForTimeout(2500);
console.log(pg,await p.evaluate(()=>[...document.querySelectorAll('#toolbar button')].filter(e=>e.offsetParent).filter(e=>{const l=e.querySelector('.btn-label');return !l||l.getBoundingClientRect().width<3}).map(e=>(e.title||'?').slice(0,34)).join(' ; ')));await p.close()}await b.close()})();
