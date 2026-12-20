const {chromium}=require('playwright');const X=require('./xenv');
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1440,height:900}});await X.route(c);
await X.prep(c,'conduco');const p=await c.newPage();await p.goto('http://localhost:8765/conduco.html');await p.waitForTimeout(2000);
try{await p.click('.xem-trio [data-k=ex]',{timeout:3000});await p.waitForTimeout(600);const l=p.getByText('Charger l\'exemple');if(await l.count())await l.first().click();}catch(e){}
await p.waitForTimeout(4000);
console.log(await p.evaluate(()=>{const out=[];for(const [x,y] of [[1200,860],[500,860]]){let e=document.elementsFromPoint(x,y).find(n=>!n.closest('#xstat'));const ch=[];let d=0;while(e&&e!==document.body){const s=getComputedStyle(e);ch.push((e.id||e.tagName+'.'+(e.className+'').split(' ')[0])+'['+s.position[0]+','+s.overflowY[0]+',b'+s.bottom+','+Math.round(e.getBoundingClientRect().bottom)+(e.dataset.xsb?',X':'')+']');e=e.parentElement}out.push(ch.join(' < '))}return out.join('\n')}));await b.close()})();
