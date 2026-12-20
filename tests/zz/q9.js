const {chromium}=require('playwright');const X=require('./xenv');
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1440,height:900}});await X.route(c);
await X.prep(c,'lumo');const p=await c.newPage();await p.goto('http://localhost:8765/lumo.html');await p.waitForTimeout(3000);
const n=()=>p.evaluate(()=>[...document.querySelectorAll('#toolbar .btn-label')].filter(l=>l.getBoundingClientRect().width>4).length);
console.log('avant',await n());await p.click('#xs-gear');await p.waitForTimeout(600);
const has=await p.evaluate(()=>{const s=[...document.querySelectorAll('#xs-panel summary,#xs-panel .xs-h,#xs-panel button')].find(e=>/Affichage/.test(e.textContent));if(s)s.click();return !!document.querySelector('[data-xlabels]')});
await p.waitForTimeout(400);console.log('ligne',has);await p.evaluate(()=>{const i=document.querySelector('[data-xlabels]');i.checked=false;i.dispatchEvent(new Event('change'))});await p.waitForTimeout(300);console.log('après',await n());await b.close()})();
