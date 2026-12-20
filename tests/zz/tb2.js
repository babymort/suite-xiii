const {chromium}=require('playwright');const X=require('./xenv');const fs=require('fs');
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1440,height:900}});await X.route(c);
const pages=process.argv.slice(2);const out={};
for(const pg of pages){await X.prep(c,pg);const p=await c.newPage();await p.goto('http://localhost:8765/'+pg+'.html');await p.waitForTimeout(1800);
out[pg]=await p.evaluate(()=>{const tb=document.getElementById('toolbar');if(!tb)return [];return [...tb.querySelectorAll('button')].filter(b=>b.offsetParent).map(b=>[(b.querySelector('.btn-label')||{}).textContent||'',(b.title||'').slice(0,40),b.dataset.view||'',b.id||''])});await p.close()}
fs.writeFileSync('/tmp/zz/tb2.json',JSON.stringify(out));for(const k in out)console.log(k.padEnd(12),out[k].map(x=>x[0]+(x[2]?'*':'')).join(' · '));await b.close()})();
