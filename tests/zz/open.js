// SYNO / PLANO : exemple chargé, page rechargée, capture à l'ouverture (dans un onglet)
const {chromium}=require('playwright');const X=require('./xenv');const pre=process.argv[2]||'o';
(async()=>{const b=await chromium.launch();for(const app of (process.argv[3]||'syno,plano').split(','))for(const th of ['dark','light']){const c=await b.newContext({viewport:{width:1440,height:900}});await X.route(c);await X.prep(c,app,th);const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));p.on('dialog',d=>d.accept());
await p.goto('http://localhost:8765/espace.html?open='+app+'.html');await p.waitForTimeout(3800);let f=p.frames().find(x=>x.url().includes('/'+app+'.html'));
await f.evaluate(()=>{const e=[...document.querySelectorAll('button')].find(x=>x.offsetParent&&/Partir d.un exemple/.test(x.textContent));e&&e.click()});await p.waitForTimeout(900);await f.evaluate(()=>{const e=[...document.querySelectorAll('*')].reverse().find(x=>x.offsetParent&&/^Exemple type selon/.test(x.textContent.trim()));e&&e.click()});await p.waitForTimeout(900);
await f.evaluate(()=>{const e=[...document.querySelectorAll('button')].find(x=>x.offsetParent&&/Charger l.exemple/.test(x.textContent));e&&e.click()});await p.waitForTimeout(3500);
await p.screenshot({path:'/tmp/zz/big/'+pre+'-'+app+'-'+th+'-charge.png'});
await p.waitForTimeout(1500);await p.reload();await p.waitForTimeout(5000);await p.screenshot({path:'/tmp/zz/big/'+pre+'-'+app+'-'+th+'-ouvre.png'});console.log(app,th,er.join('|')||'ok');await c.close()}await b.close()})();
