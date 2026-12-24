// Aller-retour strict : exemple → modification → rechargement → export « Fichier du projet » → session vide → ouverture → comparaison des DONNÉES enregistrées
const {chromium}=require('playwright');const X=require('./xenv');const fs=require('fs');
const SKIPK=/^(xiii\.(cmds|tips|tour|hist|recent|ux|theme|autosave|xl|sw|focus|ctx|offline|notif|seen|undo|ver|hs)|hubXIII|XIII_|__)/i, VOL=/^(updated|savedAt|at|ts|lastSaved|version|modified|exportedAt|saved|date_export)$/i;
const flat=(o,p='',r={})=>{if(o&&typeof o==='object'){for(const k in o)if(!VOL.test(k))flat(o[k],p+'/'+k,r)}else if(o!==''&&o!=null&&o!==false)r[p]=o;return r};
const leaves=s=>{let o;try{o=JSON.parse(s)}catch(e){return []}const f=flat(o);return Object.values(f).map(String)};
(async()=>{const b=await chromium.launch();fs.mkdirSync('/tmp/zz/jr',{recursive:true});
for(const a of process.argv.slice(2)){const row={a};const errs=[];try{
 const mk=async()=>{const c=await b.newContext({viewport:{width:1440,height:900},acceptDownloads:true,serviceWorkers:'block'});await X.route(c);await X.prep(c,a);const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,90)));p.on('dialog',d=>d.accept().catch(()=>{}));await p.goto('http://localhost:8765/'+a+'.html');await p.waitForTimeout(3500);return[c,p]};
 const store=p=>p.evaluate(()=>Object.fromEntries(Object.entries(localStorage)));
 let [c,p]=await mk();const s0=await store(p);
 await p.evaluate(()=>{const e=[...document.querySelectorAll('button')].find(x=>x.offsetParent&&/Partir d.un exemple/.test(x.textContent));if(e)e.click();else{const h=(window.XSET_HELP||[]).find(x=>x.k==='xmd');h&&h.run()}});await p.waitForTimeout(1600);
 await p.evaluate(()=>{const e=[...document.querySelectorAll('button')].find(x=>x.offsetParent&&/^\W*(Charger l.exemple|Voir un exemple)/.test(x.textContent.trim()));e&&e.click()});await p.waitForTimeout(3500);
 const s1=await store(p);const main=Object.keys(s1).filter(k=>!SKIPK.test(k)&&s1[k]!==s0[k]&&s1[k].length>200&&/^[{[]/.test(s1[k])).sort((x,y)=>s1[y].length-s1[x].length);row.cle=main[0];
 if(!main.length){row.note='sans exemple : contenu tapé';main.push(...Object.keys(s1).filter(k=>!SKIPK.test(k)&&/^[{[]/.test(s1[k])).sort((x,y)=>s1[y].length-s1[x].length));}
 let K=main[0];row.valeurs=K?leaves(s1[K]).length:0;
 // modification au clavier dans le premier champ texte du contenu
 const mark='ZZ'+a+'Été';const ok=await p.evaluate(m=>{const i=[...document.querySelectorAll('#content input,main input,#workspace-container input,#project-name,input')].find(x=>x.offsetParent&&(x.type==='text'||!x.getAttribute('type'))&&!x.closest('#xb-menu,#xf-ov')&&!/recherch|filtr/i.test(x.placeholder+x.id+x.title));if(!i)return 0;i.focus();i.select();return i.id||i.className||i.placeholder||'champ'},mark);row.champ=ok;
 if(ok){await p.keyboard.type(mark);await p.keyboard.press('Tab')}await p.waitForTimeout(1800);const s2=await store(p);if(row.note){const k=Object.keys(s2).filter(k=>!SKIPK.test(k)&&s2[k].includes(mark)&&/^[{[]/.test(s2[k])).sort((x,y)=>s2[y].length-s2[x].length)[0];if(k)K=k;row.cle=K;}if(!K){row.res='aucune donnée enregistrée';console.log(JSON.stringify(row));await c.close();continue}row.saisie=ok?Object.values(s2).some(v=>v.includes(mark)):'pas de champ';
 await p.reload();await p.waitForTimeout(3500);const s3=await store(p);const L2=leaves(s2[K]),L3=leaves(s3[K]);const cnt=L=>{const m={};L.forEach(x=>m[x]=(m[x]||0)+1);return m};const lost=(A,B)=>{const m=cnt(B);return A.filter(x=>m[x]?(m[x]--,false):true)};const l1=lost(L2,L3);row.recharge=l1.length?'perdu '+l1.length+' '+l1.slice(0,3).join('|').slice(0,90):'ok';
 // export
 await p.evaluate(()=>{const b=document.getElementById('xtop-exp');b&&b.click()});await p.waitForTimeout(400);const it=p.locator('#xb-menu button').filter({hasText:/Fichier du projet/});
 if(!await it.count()){row.res='pas de fichier du projet';console.log(JSON.stringify(row));await c.close();continue}
 const dp=p.waitForEvent('download',{timeout:9000});await it.first().click();const d=await dp;const f='/tmp/zz/jr/'+a+'.json';await d.saveAs(f);row.fichier=d.suggestedFilename();await c.close();
 [c,p]=await mk();const inp=await p.$$('input[type=file]');let used=null;for(const i of inputs(inp)){const acc=(await i.getAttribute('accept'))||'';if(/json/.test(acc)&&!/image|video|audio|xlsx|pdf/.test(acc)){used=i;break}}
 if(!used){row.res='pas de champ d’ouverture';console.log(JSON.stringify(row));await c.close();continue}
 await used.setInputFiles(f);await p.waitForTimeout(2500);for(let n=0;n<2;n++){const cl=await p.evaluate(()=>{const e=[...document.querySelectorAll('[role=dialog] button,#xal-ov button,.modal button,.modal-box button')].find(x=>x.offsetParent&&/^(\W*)(Remplacer|Ouvrir|Importer|Charger|Confirmer|OK|Oui)/.test(x.textContent.trim()));e&&e.click();return !!e});await p.waitForTimeout(1200);if(!cl)break}
 await p.waitForTimeout(1200);const s4=await store(p);const l2=lost(L3,leaves(s4[K]||'{}'));row.reouvert=l2.length?'perdu '+l2.length+'/'+L3.length+' '+l2.slice(0,4).join('|').slice(0,120):'ok';row.res=(l1.length||l2.length)?'À VOIR':'OK';row.errs=errs;await c.close();
 }catch(e){row.res='ERREUR '+e.message.slice(0,120)}console.log(JSON.stringify(row))}await b.close()})();
function inputs(x){return x}
