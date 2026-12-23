// Démarrage : quand settle commence, quand la page apparaît, quels changements retardent, et ce qui bouge APRÈS l'apparition (saut visible)
const {chromium}=require('playwright');const X=require('./xenv');const V=process.env.V;
(async()=>{const b=await chromium.launch();
for(const pg of process.argv.slice(2)){const c=await b.newContext({viewport:{width:1440,height:900}});await X.route(c);await X.prep(c,pg);
for(let k=0;k<2;k++){const p=await c.newPage();
await p.addInitScript(()=>{window.__T=[];window.__cls=0;try{new PerformanceObserver(l=>{for(const e of l.getEntries())if(window.__rv&&e.startTime>window.__rv-20)window.__cls+=e.value}).observe({type:'layout-shift',buffered:true})}catch(e){}
addEventListener('DOMContentLoaded',()=>{window.__dcl=performance.now();
const snap=()=>[...document.querySelectorAll('#top-bar button,#toolbar button,#toolbar input,#xstat *,#top-bar img')].map(e=>{const r=e.getBoundingClientRect();return Math.round(r.left)+','+Math.round(r.top)+','+Math.round(r.width)}).join('|');
new MutationObserver(ms=>{const t=Math.round(performance.now());for(const m of ms){if(m.type==='attributes'&&m.oldValue===m.target.getAttribute(m.attributeName))continue;const e=m.target;window.__T.push([t,m.type[0]+':'+(e.id||e.tagName+'.'+(e.className+'').split(' ')[0])+(m.attributeName?'@'+m.attributeName:'')])}}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class','style','hidden'],attributeOldValue:true});
new MutationObserver(()=>{if(!document.documentElement.classList.contains('xb0')&&!window.__rv){window.__rv=performance.now();window.__s0=snap();setTimeout(()=>{window.__s1=snap()},1800)}}).observe(document.documentElement,{attributes:true})})});
await p.goto('http://localhost:8765/'+pg+'.html');await p.waitForTimeout(3800);
const r=await p.evaluate(()=>{const a=(window.__s0||'').split('|'),z=(window.__s1||'').split('|');return {dcl:Math.round(window.__dcl),rv:Math.round(window.__rv||-1),moved:a.length!==z.length?'n'+a.length+'>'+z.length:a.filter((x,i)=>x!==z[i]).length,cls:+window.__cls.toFixed(3),T:window.__T}});
console.log(pg,k?'chaud':'froid','dcl',r.dcl,'apparition',r.rv,'boutons déplacés après',r.moved,'cls',r.cls);
if(V&&k){const g={};for(const [t,n] of r.T)if(t<r.rv+100){const q=Math.floor(t/50)*50;(g[q]=g[q]||{})[n]=(g[q][n]||0)+1}for(const q in g)console.log('  ',q,Object.entries(g[q]).sort((a,b)=>b[1]-a[1]).slice(0,7).map(x=>x.join('×')).join('  '))}
await p.close()}await c.close()}await b.close()})();
