const {chromium}=require('playwright');const X=require('./xenv');
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1440,height:900}});await X.route(c);const pg=process.argv[2];await X.prep(c,pg);const p=await c.newPage();const s=await c.newCDPSession(p);await s.send('Profiler.enable');await s.send('Profiler.setSamplingInterval',{interval:500});await s.send('Profiler.start');
await p.goto('http://localhost:8765/'+pg+'.html');await p.waitForTimeout(1800);const {profile}=await s.send('Profiler.stop');
const N=new Map(profile.nodes.map(n=>[n.id,n]));const self={};profile.samples.forEach((id,i)=>{self[id]=(self[id]||0)+profile.timeDeltas[i]});const par={};profile.nodes.forEach(n=>(n.children||[]).forEach(k=>par[k]=n.id));
const tot={};for(const id in self){const seen=new Set();for(let k=+id;k;k=par[k]){const n=N.get(k),f=n.callFrame,key=f.functionName+' '+f.url.split('/').pop().slice(0,30)+':'+f.lineNumber;if(seen.has(key))continue;seen.add(key);tot[key]=(tot[key]||0)+self[id]}}
console.log(Object.entries(tot).sort((a,b)=>b[1]-a[1]).slice(0,28).map(x=>Math.round(x[1]/1000)+' ms '+x[0]).join('\n'));await b.close()})();
