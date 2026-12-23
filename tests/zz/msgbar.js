// barre du bas : suppression annulable prioritaire, retour du message suivant ; légende pleine à l'export
const {chromium}=require('playwright');const X=require('./xenv');
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1440,height:900},serviceWorkers:'block'});await X.route(c);
await X.prep(c,'lumo','dark');const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));await p.goto('http://localhost:8765/lumo.html');await p.waitForTimeout(3800);
await p.evaluate(()=>{const e=[...document.querySelectorAll('button')].find(x=>x.offsetParent&&/Partir d.un exemple/.test(x.textContent));e.click()});await p.waitForTimeout(2500);
const vis=()=>p.evaluate(()=>[...document.querySelectorAll('#xstat-m>*')].filter(e=>e.offsetWidth).map(e=>e.id+' « '+e.textContent.replace(/\s+/g,' ').trim().slice(0,60)+' »').join(' + ')||'rien');
const rows=()=>p.evaluate(()=>document.querySelectorAll('table tbody tr').length);console.log('avant',await rows(),await vis());
await p.evaluate(()=>{const b=[...document.querySelectorAll('table tbody tr button')].find(x=>/^[✕×✖]$/.test(x.textContent.trim())||/supprimer/i.test(x.title));b&&b.click()});await p.waitForTimeout(700);console.log('après suppression',await rows(),await vis());await p.screenshot({path:'big/msgbar.png'});
await p.evaluate(()=>{const b=document.querySelector('#xud button');b&&b.click()});await p.waitForTimeout(600);console.log('après Annuler',await rows(),await vis(),'erreurs',er.length);
const q=await c.newPage();await q.goto('http://localhost:8765/syno.html');await q.waitForTimeout(3000);console.log('export légende opacité',await q.evaluate(()=>{const l=document.getElementById('legend-box');l.style.display='block';l.classList.add('xghost');const a=getComputedStyle(l).opacity;document.body.classList.add('exporting');return a+' > '+getComputedStyle(l).opacity}));await b.close()})();
