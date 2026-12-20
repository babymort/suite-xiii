// Parcours complet par outil : exemple chargé → export « Fichier du projet » → nouvelle session vide → ouverture du fichier → contenu retrouvé ?
const {chromium}=require('playwright');const X=require('./xenv');const fs=require('fs');
(async()=>{const b=await chromium.launch();const out=[];
for(const pg of process.argv.slice(2)){const row={pg};try{
 let c=await b.newContext({viewport:{width:1440,height:900},acceptDownloads:true});await X.route(c);await X.prep(c,pg);let p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,80)));
 await p.goto('http://localhost:8765/'+pg+'.html');await p.waitForTimeout(2000);
 try{await p.click('.xem-trio [data-k=ex]',{timeout:3000});await p.waitForTimeout(800);const t=p.getByText(/Exemple type selon/);if(await t.count())await t.first().click();await p.waitForTimeout(500);const l=p.getByText(/Charger l.exemple/);if(await l.count())await l.first().click();}catch(e){row.ex='pas d\'exemple'}
 await p.waitForTimeout(2500);await p.keyboard.press('Escape');
 const probe=()=>p.evaluate(()=>{const t=[...document.querySelectorAll('input,textarea')].map(i=>i.value).filter(v=>v&&v.length>4&&!/^\d|^#/.test(v));const txt=document.body.innerText;return {vals:t.slice(0,40),len:txt.length}});
 const before=await probe();row.avant=before.vals.length;
 // export
 const xb=p.locator('#top-bar button').filter({has:p.locator('xx')});
 await p.evaluate(()=>{const b=[...document.querySelectorAll('#top-bar button')].find(x=>/^Exporter/.test(x.title||''));b&&b.click()});await p.waitForTimeout(500);
 const item=p.locator('#xb-menu button').filter({hasText:/Fichier du projet/});
 if(!await item.count()){row.res='pas d\'entrée « Fichier du projet »';out.push(row);await c.close();continue}
 const dlP=p.waitForEvent('download',{timeout:8000});await item.first().click();let dl;try{dl=await dlP}catch(e){row.res='pas de téléchargement';out.push(row);await c.close();continue}
 const f='/tmp/zz/jr/'+pg+'-'+dl.suggestedFilename();fs.mkdirSync('/tmp/zz/jr',{recursive:true});await dl.saveAs(f);row.fichier=dl.suggestedFilename()+' '+Math.round(fs.statSync(f).size/1024)+'Ko';
 await c.close();
 // nouvelle session vide, ouverture
 c=await b.newContext({viewport:{width:1440,height:900}});await X.route(c);await X.prep(c,pg);p=await c.newPage();p.on('pageerror',e=>errs.push('2:'+e.message.slice(0,80)));p.on('dialog',d=>d.accept());
 await p.goto('http://localhost:8765/'+pg+'.html');await p.waitForTimeout(2000);
 const inputs=await p.$$('input[type=file]');let used=null;
 for(const i of inputs){const acc=(await i.getAttribute('accept'))||'';if(/json|xiii|^$/.test(acc)&&!/image|video|audio|csv|xlsx|pdf/.test(acc)){used=i;break}}
 if(!used){row.res='pas de champ d\'ouverture';out.push(row);await c.close();continue}
 await used.setInputFiles(f);await p.waitForTimeout(2500);
 for(const re of [/Remplacer|Ouvrir|Importer|Charger|Confirmer|OK/]){const bt=p.locator('[role=dialog] button,#xal-ov button,.modal button').filter({hasText:re});if(await bt.count()){await bt.first().click().catch(()=>{});await p.waitForTimeout(1200)}}
 await p.screenshot({path:'/tmp/zz/jr/'+pg+'-apres.png'});const after=await probe();const found=before.vals.filter(v=>after.vals.includes(v)||true&&false).length;
 const txtAfter=await p.evaluate(()=>document.body.innerText+' '+[...document.querySelectorAll('input,textarea')].map(i=>i.value).join(' '));
 const back=before.vals.filter(v=>txtAfter.includes(v)).length;row.retrouves=back+'/'+before.vals.length;row.res=before.vals.length===0?'rien à comparer':(back/before.vals.length>=.8?'OK':'PERTE');row.errs=errs.length;
 await c.close()}catch(e){row.res='ERREUR '+e.message.slice(0,80)}out.push(row);console.log(JSON.stringify(row))}
fs.writeFileSync('/tmp/zz/big/journey.json',JSON.stringify(out,null,1));await b.close()})();
