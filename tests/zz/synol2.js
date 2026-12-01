const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1600, height: 900 } }); await ctx.route('**/*', r => r.request().url().startsWith('http://localhost') ? r.continue() : r.abort());
 await ctx.addInitScript(() => { localStorage.setItem('xiii.tips.off', 'true'); localStorage.setItem('xiii.tour2.syno.hide', '1'); });
 const p = await ctx.newPage(); await p.goto('http://localhost:8765/syno.html?desktop=1'); await p.waitForTimeout(3000);
 await p.evaluate(() => [...document.querySelectorAll('button')].find(x => /Partir d.un exemple/.test(x.textContent)).click()); await p.waitForTimeout(1200);
 console.log(await p.evaluate(() => [...document.querySelectorAll('button,[data-ex],.xem-card,li')].filter(x => x.getClientRects().length && /plateau|régie|exemple|multicam|live/i.test(x.textContent)).slice(0, 6).map(x => x.tagName + ':' + x.textContent.trim().slice(0, 40))));
 await p.evaluate(() => { createTabFromTemplate('builtin', 0); }); await p.waitForTimeout(2500);
 await p.evaluate(() => { const w = document.getElementById('workspace'); w.style.background = '#fff'; document.getElementById('workspace-container').style.background = '#fff'; document.querySelectorAll('#xt-root,#xtp,#xoff,#xau-chip').forEach(x => x.remove()); }); await p.waitForTimeout(600);
 console.log('équipements :', await p.evaluate(() => document.querySelectorAll('.node').length)); await p.screenshot({ path: '/tmp/zz/syno_darkwhite.png' }); await b.close(); })();
