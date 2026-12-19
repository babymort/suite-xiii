const {chromium}=require('playwright');const X=require('./xenv');
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1440,height:900}});await X.route(c);
await X.prep(c,'lumo');const p=await c.newPage();await p.goto('http://localhost:8765/lumo.html');await p.waitForTimeout(2200);
console.log(await p.evaluate(()=>{const h=[...document.querySelectorAll('h2')].find(e=>/Plan de feu/.test(e.textContent));const a=document.querySelector('.btn-active');return h.outerHTML.slice(0,400)+'\n'+(a&&a.outerHTML.slice(0,200))+'\n'+getComputedStyle(a).borderColor+' '+getComputedStyle(a).background.slice(0,80)}));await b.close()})();
