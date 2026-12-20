const {chromium}=require('playwright');const X=require('./xenv');
(async()=>{const b=await chromium.launch();const c=await b.newContext({acceptDownloads:true});await X.route(c);await X.prep(c,'conduco');const p=await c.newPage();await p.goto('http://localhost:8765/conduco.html');await p.waitForTimeout(2000);
for(const n of ['simple.json','CONDUCO XIII - Émission.json']){const d=p.waitForEvent('download');await p.evaluate(n=>saveFile(n,'{}'),n);console.log(n,'=>',(await d).suggestedFilename())}
console.log(await p.evaluate(()=>typeof dlCap+' '+String(HTMLAnchorElement.prototype.click).slice(0,80)));await b.close()})();
