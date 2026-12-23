const {chromium}=require('playwright');const X=require('./xenv');
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1440,height:900}});await X.route(c);await X.prep(c,'index','dark');const p=await c.newPage();await p.goto('http://localhost:8765/index.html');await p.waitForTimeout(3000);
console.log(p.url(),'frames',p.frames().map(f=>f.url()).join(' '));
for(const f of p.frames()){console.log('==',f.url(),await f.evaluate(()=>{const e=[...document.querySelectorAll('*')].find(x=>x.childElementCount===0&&/^Concevoir$/.test(x.textContent.trim())&&x.offsetParent);const ch=[];let y=e;while(y&&y!==document.body){ch.push(y.tagName+'#'+y.id+'.'+(typeof y.className==='string'?y.className:''));y=y.parentElement}
return ch.join(' < ')+'\nBODY enfants:\n'+[...document.body.children].filter(x=>x.offsetHeight).map(x=>x.tagName+'#'+x.id+'.'+x.className+' '+x.offsetHeight+' '+x.textContent.trim().slice(0,50).replace(/\s+/g,' ')).join('\n')}))}
await b.close()})();
