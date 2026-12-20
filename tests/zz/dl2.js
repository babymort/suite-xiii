const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const c=await b.newContext({acceptDownloads:true});const p=await c.newPage();await p.goto('http://localhost:8765/404.html');
for(const n of ['CONDUCO XIII - Émission.json','CONDUCO XIII - Emission.json','Émission.json']){const d=p.waitForEvent('download');await p.evaluate(n=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['{}'],{type:'application/octet-stream'}));a.download=n;document.body.appendChild(a);HTMLElement.prototype.click.call(a)},n);console.log(n,'=>',(await d).suggestedFilename())}
await b.close()})();
