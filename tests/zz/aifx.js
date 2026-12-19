const {chromium}=require('playwright');const X=require('./xenv');
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1440,height:900}});await X.route(c);
const out={};
for(const pg of process.argv.slice(2)){await X.prep(c,pg);const p=await c.newPage();await p.goto('http://localhost:8765/'+pg+'.html');await p.waitForTimeout(2200);
out[pg]=await p.evaluate(()=>{const vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden'};
const H=[...document.querySelectorAll('h1,h2,h3,h4,[class*=title],[class*=-h],.xem-h')].filter(vis).filter(e=>e.querySelector('.xemo-i,.xemo-s')&&e.textContent.trim().length<80).map(e=>(e.tagName+'.'+(e.className+'').slice(0,20)+':'+e.textContent.trim().slice(0,40)));
const G=[],T=[];for(const e of document.querySelectorAll('body *')){if(!vis(e))continue;const s=getComputedStyle(e);
if(s.textShadow!=='none'&&e.textContent.trim())T.push((e.id||e.tagName+'.'+(e.className+'').slice(0,25))+' '+s.textShadow.slice(0,50));
if(s.boxShadow!=='none'){const m=s.boxShadow.match(/rgba?\(([^)]+)\)[^,]*?(\d+)px (\d+)px (\d+)px/);if(m){const [r,g,bb]=m[1].split(',').map(Number);const blur=+m[4];if(blur>=8&&Math.max(r,g,bb)-Math.min(r,g,bb)>60)G.push((e.id||e.tagName+'.'+(e.className+'').slice(0,25))+' '+s.boxShadow.slice(0,60))}}}
return {H:H.slice(0,12),T:[...new Set(T)].slice(0,10),G:[...new Set(G)].slice(0,10)}});await p.close()}
console.log(JSON.stringify(out,null,1));await b.close()})();
