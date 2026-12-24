const {chromium}=require('playwright');const X=require('./xenv');(async()=>{const b=await chromium.launch();
for(const pg of ['syno','dossier','matos']){const c=await b.newContext({serviceWorkers:'block'});await X.route(c);const p=await c.newPage();p.on('pageerror',e=>console.log(pg,'ERR',e.message));
await p.addInitScript(()=>localStorage.setItem('xiii.ai',JSON.stringify({p:'deepseek',keys:{deepseek:'x'},models:{deepseek:'deepseek-chat',anthropic:'claude-opus-5-5',groq:'x'},urls:{}})));
await p.goto('http://localhost:8765/'+pg+'.html');await p.waitForTimeout(2500);
console.log(pg,await p.evaluate(()=>[XAI.label(),XAI.canSee(),JSON.stringify(XAI.config().models)]));await c.close()}
await b.close()})()
