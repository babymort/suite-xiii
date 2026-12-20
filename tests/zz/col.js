const {chromium}=require('playwright');const X=require('./xenv');
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1440,height:900}});await X.route(c);
const T={legal:'a',compte:'a,button.link',echanges:'small,.empty2',notes:'a',repero:'.leaflet-control-attribution a','runo-chat':'div',vitrine:'.xle-f'};
for(const pg in T){await X.prep(c,pg);const p=await c.newPage();await p.goto('http://localhost:8765/'+pg+'.html');await p.waitForTimeout(1800);
console.log(pg,await p.evaluate(s=>{const out=new Set();for(const e of document.querySelectorAll(s)){if(!e.offsetParent)continue;const cs=getComputedStyle(e);if(/Ajoutez le nom|Saison|Mon compte|conditions|Reliez|Rien à|SUITE XIII|Leaflet|lien de/.test(e.textContent))out.add(cs.color+' op'+cs.opacity+' '+(e.className||e.tagName)+' fs'+cs.fontSize)}return [...out].slice(0,4).join(' ; ')},T[pg]));await p.close()}await b.close()})();
