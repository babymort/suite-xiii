// compare les couleurs corrigées avant / après le changement de calcul
const {chromium}=require('playwright');const X=require('./xenv');const fs=require('fs');
(async()=>{const b=await chromium.launch();const o={};for(const th of ['dark','light'])for(const pg of ['index','lumo','syno','conduco','plano','matos','deviso','calendrier','legal','compte']){const c=await b.newContext({viewport:{width:1440,height:900}});await X.route(c);await X.prep(c,pg,th);const p=await c.newPage();await p.goto('http://localhost:8765/'+pg+'.html');await p.waitForTimeout(3500);
o[th+pg]=await p.evaluate(()=>[...document.querySelectorAll('[data-xa2c]')].map(e=>(e.id||e.tagName+'.'+(e.className+'').slice(0,20))+'|'+e.textContent.trim().slice(0,20)+'|'+e.style.color).sort());await c.close()}
fs.writeFileSync(process.argv[2],JSON.stringify(o));console.log(Object.entries(o).map(([k,v])=>k+':'+v.length).join(' '));await b.close()})();
