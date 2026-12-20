const {chromium}=require('playwright');const X=require('./xenv');
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1440,height:900}});await X.route(c);let tot=0;const ex=[];
for(const pg of process.argv.slice(2)){await X.prep(c,pg);const p=await c.newPage();await p.goto('http://localhost:8765/'+pg+'.html');await p.waitForTimeout(2000);
const r=await p.evaluate(()=>{const T=[],A=[];const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){if(/—/.test(n.nodeValue)&&n.parentElement&&n.parentElement.offsetParent&&!n.parentElement.closest('script,style'))T.push(n.nodeValue.trim().slice(0,70))}document.querySelectorAll('[title]').forEach(e=>{if(/—/.test(e.title))A.push(e.title.slice(0,70))});return {T,A}});
tot+=r.T.length+r.A.length;console.log(pg.padEnd(12),'texte',r.T.length,'bulles',r.A.length);ex.push(...r.T.slice(0,2),...r.A.slice(0,2));await p.close()}
console.log('total',tot);console.log(ex.slice(0,25).join('\n'));await b.close()})();
