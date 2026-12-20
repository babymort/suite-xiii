// Vitesse : chaque page, cache vide puis cache chaud (service worker / navigateur). Temps DOMContentLoaded, load, prêt (xb0 retiré), octets, tâches longues.
const {chromium}=require('playwright');const X=require('./xenv');const fs=require('fs');
(async()=>{const b=await chromium.launch();const pages=fs.readdirSync('/home/claude/suite-xiii').filter(f=>f.endsWith('.html')).map(f=>f.slice(0,-5));const R=[];
for(const pg of pages){const c=await b.newContext({viewport:{width:1440,height:900}});await X.route(c);await X.prep(c,pg);const row={pg};
for(const run of ['froid','chaud']){const p=await c.newPage();let bytes=0;p.on('response',async r=>{try{const h=r.headers()['content-length'];if(h)bytes+=+h}catch(e){}});const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,80)));
await p.addInitScript(()=>{window.__lt=0;try{new PerformanceObserver(l=>{for(const e of l.getEntries())window.__lt+=e.duration}).observe({type:'longtask',buffered:true})}catch(e){}});
const t0=Date.now();try{await p.goto('http://localhost:8765/'+pg+'.html',{waitUntil:'load',timeout:20000})}catch(e){row[run]='TIMEOUT';await p.close();continue}
const ready=await p.waitForFunction(()=>!document.documentElement.classList.contains('xb0'),null,{timeout:8000}).then(()=>Date.now()-t0).catch(()=>-1);
await p.waitForTimeout(800);
const m=await p.evaluate(()=>{const n=performance.getEntriesByType('navigation')[0]||{};return {dcl:Math.round(n.domContentLoadedEventEnd||0),load:Math.round(n.loadEventEnd||0),lt:Math.round(window.__lt),nodes:document.getElementsByTagName('*').length,heap:performance.memory?Math.round(performance.memory.usedJSHeapSize/1048576):0}});
row[run]={...m,ready,kb:Math.round(bytes/1024),errs:errs.length};await p.close()}
R.push(row);await c.close()}
fs.writeFileSync('/tmp/zz/big/perf.json',JSON.stringify(R,null,1));
R.sort((a,b)=>((b.froid||{}).ready||0)-((a.froid||{}).ready||0));for(const r of R)console.log(r.pg.padEnd(14),JSON.stringify(r.froid),' | chaud',JSON.stringify(r.chaud&&{ready:r.chaud.ready,load:r.chaud.load}));await b.close()})();
