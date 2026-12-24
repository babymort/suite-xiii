const {chromium}=require('playwright');const X=require('./xenv');const fs=require('fs');
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1440,height:900},serviceWorkers:'block'});await X.route(c);const all={};
for(const a of process.argv[2].split(',')){await X.prep(c,a,'dark');const p=await c.newPage();await p.goto('http://localhost:8765/'+a+'.html');await p.waitForTimeout(2300);
all[a]=await p.evaluate(()=>({t:[...document.querySelectorAll('[title]')].filter(e=>!e.closest('#xb-hold')).map(e=>e.title),x:document.body.innerText,all:[...document.querySelectorAll('button,label,h1,h2,h3,h4,th,option,small,p')].map(e=>e.textContent.replace(/\s+/g,' ').trim()).filter(t=>t.length<300)}));await p.close()}
fs.writeFileSync('/tmp/tips.json',JSON.stringify(all));await b.close()})();
