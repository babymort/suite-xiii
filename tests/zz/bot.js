const {chromium}=require('playwright');const X=require('./xenv');const fs=require('fs');
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1440,height:900}});await X.route(c);const out={};
const pages=fs.readdirSync('/home/claude/suite-xiii').filter(f=>f.endsWith('.html')&&!/-m\.html$/.test(f)).map(f=>f.slice(0,-5));
for(const pg of pages){try{await X.prep(c,pg);const p=await c.newPage();await p.goto('http://localhost:8765/'+pg+'.html',{timeout:15000});await p.waitForTimeout(1500);
out[pg]=await p.evaluate(()=>['zoom-controls','xs-gear','dev-credit','clock','scale-bar','plv-bar','xau-chip','xoff','zoom-level','xt-bar','status-bar','statusbar'].filter(i=>{const e=document.getElementById(i);if(!e)return false;const r=e.getBoundingClientRect();return r.width>0&&getComputedStyle(e).visibility!=='hidden'}).map(i=>{const e=document.getElementById(i),r=e.getBoundingClientRect();return i+'('+getComputedStyle(e).position[0]+Math.round(r.top)+','+Math.round(r.left)+')'}).join(' '));await p.close()}catch(e){out[pg]='ERR'}}
for(const k in out)console.log(k.padEnd(16),out[k]);await b.close()})();
