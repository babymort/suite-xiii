const {chromium,firefox}=require('playwright'),fs=require('fs'),cp=require('child_process'),path=require('path'),S='https://suite-xiii.netlify.app',R='/home/claude/suite-xiii';
let ko=0;const dire=(ok,t,x)=>{console.log((ok?'OK     ':'ECHEC  ')+t+(ok||x==null?'':' '+JSON.stringify(x)));if(!ok)ko++};
const T={html:'text/html',js:'text/javascript',css:'text/css',json:'application/json',svg:'image/svg+xml',woff2:'font/woff2',png:'image/png'};
(async()=>{
 const go=()=>new Promise(r=>{const p=cp.spawn('python3',['-B','/tmp/zz/pont_essai.py'],{stdio:['ignore','pipe','inherit']});p.stdout.once('data',()=>r(p))});
 const b=await chromium.launch(),mk=async(perm,o)=>{const c=await b.newContext(Object.assign({viewport:{width:1280,height:900},serviceWorkers:'block'},o));if(perm)await c.grantPermissions(perm,{origin:S}).catch(e=>console.log('perm',e.message.split('\n')[0]));
  await c.route(u=>!/^http:\/\/127/.test(u.href),r=>{const u=new URL(r.request().url());if(u.origin!==S)return r.abort();const f=path.join(R,u.pathname==='/'?'index.html':u.pathname);if(!fs.existsSync(f)||fs.statSync(f).isDirectory())return r.fulfill({status:404,body:''});r.fulfill({body:fs.readFileSync(f),contentType:T[f.split('.').pop()]||'application/octet-stream'})});
  const p=await c.newPage();p.err=[];p.on('console',m=>{if(/8014|loopback|CORS|address space/i.test(m.text()))console.log('  nav:',m.text().slice(0,260))});p.on('pageerror',e=>p.err.push(e.message));await p.goto(S+'/conduco.html');await p.waitForFunction(()=>window.XAI||typeof XAI!=='undefined');return p};
 const txt=p=>p.locator('#xai-gus').innerText(),att=(p,t)=>p.waitForFunction(t=>document.getElementById('xai-gus')?.innerText.includes(t),t,{timeout:9000}).then(()=>true,()=>false);
 // 1. sans permission : aucune demande avant un clic
 let p=await mk();const st=await p.evaluate(async()=>{const o={};for(const n of['loopback-network','local-network-access'])try{o[n]=(await navigator.permissions.query({name:n})).state}catch(e){o[n]='inconnu'}return o});console.log('permissions',st);
 let req=0;p.on('request',r=>{if(/:8014/.test(r.url()))req++});await p.evaluate(()=>XAI.openSettings());dire(await att(p,'Chercher GUSTAVE')&&req===0,'aucune recherche sans un clic',[await txt(p),req]);await p.waitForTimeout(2500);await p.screenshot({path:'/tmp/g1.png'});
 // 2. permission donnée, GUSTAVE absent
 p=await mk(['local-network-access']);console.log('apres accord',await p.evaluate(async()=>[(await navigator.permissions.query({name:'loopback-network'})).state,(await navigator.permissions.query({name:'local-network-access'})).state]));await p.evaluate(()=>XAI.openSettings());dire(await att(p,'Il ne répond pas ici'),'absent : dit quoi faire',await txt(p));
 // 3. présent
 let g=await go();await p.click('[data-g=cherche]');dire(await att(p,'Afficher le code'),'trouvé tout seul',await txt(p));await p.click('[data-g=code]');dire(await att(p,'Recopiez le code'),'code demandé',await txt(p));
 const code=fs.readFileSync('/tmp/zz/pont.code','utf8');await p.fill('#xai-code',code==='000000'?'111111':'000000');await p.click('#xai-gus .ok');dire(await att(p,'Encore 4 essais'),'mauvais code : dit clairement',await txt(p));await p.waitForTimeout(2500);await p.screenshot({path:'/tmp/g2.png'});
 await p.fill('#xai-code',code.slice(0,3)+' '+code.slice(3));await p.click('#xai-gus .ok');dire(await att(p,'Modèle : Équilibré'),'associé',await txt(p));await p.waitForTimeout(300);await p.screenshot({path:'/tmp/g3.png'});
 await p.click('[data-test]');await p.waitForFunction(()=>/réussie|❌/.test(document.getElementById('xai-st').innerText));const s=await p.innerText('#xai-st');dire(/réussie avec GUSTAVE/.test(s)&&/OK depuis/.test(s),'bouton Tester',s);
 const r=await p.evaluate(async()=>{let d=0;const t=await XAI.ask('x',{onDelta:()=>d++});const j=XAI.json(await XAI.ask('y',{json:true}));let im='';try{await XAI.ask('z',{image:{mediaType:'image/png',base64:'AA'}})}catch(e){im=e.message}return{t,d,j,im,l:XAI.label(),c:XAI.configured(),v:XAI.canSee()}});dire(/GUSTAVE/.test(r.t)&&r.d>1&&r.j.t[0]==='ok'&&/^GUSTAVE ne lit pas/.test(r.im)&&r.l==='GUSTAVE'&&r.c&&!r.v,'au fil de l’eau, structurée, images refusées',r);
 await p.reload();await p.waitForFunction(()=>typeof XAI!=='undefined');await p.evaluate(()=>XAI.openSettings());dire(await att(p,'GUSTAVE répond dans la Suite'),'gardé après rechargement',await txt(p));
 await p.click('[data-g=off]');dire(await att(p,'Afficher le code')&&!(await p.evaluate(()=>XAI.configured())),'dissocié des deux côtés',await txt(p));
 g.kill();await p.evaluate(()=>{const c=XAI.config();c.p='gustave';c.keys.gustave='x';localStorage.setItem('xiii.ai',JSON.stringify(c))});dire(/doit tourner sur cet ordinateur/.test(await p.evaluate(()=>XAI.ask('x').catch(e=>e.message))),'GUSTAVE éteint : message clair');
 dire(!p.err.length,'aucune erreur de page',p.err);
 // autre service non cassé : simple rendu
 p=await mk();await p.evaluate(()=>{XAI.openSettings()});await p.evaluate(()=>{document.getElementById('xai-adv').open=true});for(const v of['gustave','anthropic','ollama']){await p.selectOption('#xai-p',v);await p.evaluate(()=>{document.getElementById('xai-adv').open=true});const k=await p.locator('#xai-k').count(),m=await p.locator('#xai-m').count(),a=await p.locator('.acts').count();dire(a===1&&(v==='gustave'?!k&&!m:m===1),'réglage '+v,[k,m,a])}
 p=await mk(null,{viewport:{width:390,height:800},userAgent:'Mozilla/5.0 (Linux; Android 15) Mobile'});await p.evaluate(()=>XAI.openSettings());dire(await p.locator('#xai-gus').isHidden(),'caché sur téléphone');
 await b.close();
 console.log(ko?ko+' ECHEC':'tout est bon');process.exit(ko?1:0)})()
