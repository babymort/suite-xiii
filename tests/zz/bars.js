// compte les boutons visibles des barres, outil par outil
const {chromium}=require('playwright');const X=require('./xenv');const fs=require('fs');
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:+(process.argv[3]||1440),height:900},serviceWorkers:'block'});await X.route(c);
const L=(process.argv[2]||'syno,plano,conduco,deviso,planno,callsheeto,lumo,casto,packingo,moodo,matos,dossier,storyboardo,decoup,repero,transporto,sono,backupo,posto,soustitro,ludo,runo,graphico,notes,calendrier,catalogue').split(',').filter(a=>fs.existsSync('/home/claude/suite-xiii/'+a+'.html'));
for(const a of L){await X.prep(c,a,'dark');const p=await c.newPage();await p.goto('http://localhost:8765/'+a+'.html');await p.waitForTimeout(3300);
const r=await p.evaluate(()=>{const f=id=>[...document.querySelectorAll(id+' button,'+id+' select,'+id+' input,'+id+' a')].filter(e=>e.offsetWidth&&getComputedStyle(e).visibility!=='hidden').map(e=>(e.id||'?')+':'+((e.textContent.trim()||e.title||e.placeholder||'').replace(/\s+/g,' ').slice(0,26)));return{t:f('#top-bar'),o:f('#toolbar'),h:(document.getElementById('toolbar')||{}).offsetHeight}});
console.log('## '+a+' haut '+r.t.length+' outils '+r.o.length+' h'+r.h+'\n   '+r.t.join(' | ')+'\n   > '+r.o.join(' | '));await p.close()}await b.close()})();
