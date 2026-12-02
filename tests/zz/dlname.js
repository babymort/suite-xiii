const { chromium } = require('playwright'); const X=require('./xenv');
(async()=>{const b=await chromium.launch();for(const a of process.argv.slice(2)){const ctx=await b.newContext({acceptDownloads:true});await X.route(ctx);await X.prep(ctx,a,'');const p=await ctx.newPage();await p.goto('http://localhost:8765/'+a+'.html?desktop=1');await p.waitForTimeout(2500);
const dl=p.waitForEvent('download');await p.evaluate(()=>{const x=document.createElement('a');x.href=URL.createObjectURL(new Blob(['x']));x.download='Essai.csv';document.body.appendChild(x);x.click();});const d=await dl;
const hook=await p.evaluate(()=>HTMLAnchorElement.prototype.click.toString().slice(0,80)+' | '+(Object.getOwnPropertyDescriptor(HTMLAnchorElement.prototype,'download')||{}).set);
console.log(a,'→',d.suggestedFilename(),'|',hook);await ctx.close()}await b.close()})();
