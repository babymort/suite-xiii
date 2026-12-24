// Tirets longs : corrigés dans les sources (une fois) au lieu d'être réécrits à l'écran à chaque affichage.
// node tirets.js [--ecrire] fichiers… ; ne touche jamais : comparaisons, recherches, expressions régulières, noms enregistrés dans les projets, <option>, commentaires.
const fs=require('fs');const acorn=require(process.env.ACORN||'/opt/npm-tools/node_modules/acorn');
const W=process.argv.includes('--ecrire'),F=process.argv.slice(2).filter(x=>x[0]!=='-');
const fix=s=>s.replace(/(\s)—(\s)(.)/g,(m,a,b,c)=>(/[a-zà-ÿœ]/.test(c)?a+':':a+'·')+b+c).replace(/ — $/,' · ').replace(/ —(<)/g,' ·$1');
const has=s=>/\s—(\s|<)/.test(s);
const TEST=/^(split|indexOf|lastIndexOf|includes|replace|replaceAll|startsWith|endsWith|match|test|search|has|get|getItem|setItem|querySelector|querySelectorAll|RegExp)$/;
const KEY=/^(n|name|nom|id|k|key|v|val|value|cat|model|modele|type|t|def|default)$/;
const UIK=/^(label|sub|desc|hint|help|tip|placeholder|msg|info|empty|note|foot|intro|legend|confirm|ok|warn|text|html|title|d|h|s|i|lib|ws)$/, UIC=/toast|confirm|alert|modal|notif|sheet|ask|msg|error|setHint|show|tip|status|flash|say|warn|text$/i, UIP=/^(title|textContent|innerHTML|innerText|placeholder|ariaLabel|outerHTML)$/;
const SCEN=/\b(INT|EXT)\b|S[ée]q(uence|\.)?\s*\d|SÉQ/; // intitulés de séquence : format de scénario, relu par les outils
const PROT=new Set();const stat={};const samp={};const note=(k,s)=>{stat[k]=(stat[k]||0)+1;(samp[k]=samp[k]||[]).length<+(process.env.N||6)&&samp[k].push(s.slice(0,110).replace(/\s+/g,' '))};
const val=n=>n.type==='Literal'?n.value:n.value.cooked;let pass=1,file='';
function js(code,off,ed){let ast;try{ast=acorn.parse(code,{ecmaVersion:'latest',sourceType:'script',allowReturnOutsideFunction:true,allowAwaitOutsideFunction:true})}catch(e){try{ast=acorn.parse(code,{ecmaVersion:'latest',sourceType:'module'})}catch(e2){console.log('illisible',e.message);return}}
 (function walk(n,par,ctx){if(!n||typeof n.type!=='string')return;
  if(n.type==='Literal'&&typeof n.value==='string'||n.type==='TemplateElement'){const raw=code.slice(n.start,n.end);if(has(raw+(n.type==='Literal'?'':''))||/ — ['"`]$/.test(raw)||/^['"`] — /.test(raw)){let why=null;
    if(ctx.test)why='comparaison';else if(/<option/.test(raw)||ctx.opt)why='option';else if(par.type==='Property'&&par.key===n)why='clé';
    else if(par.type==='Property'&&par.value===n&&KEY.test(par.key.name||par.key.value||''))why=process.env.FORCE?null:'nom:'+(par.key.name||par.key.value);
    else if(par.type==='ArrayExpression'&&par.elements.length>2&&par.elements.every(e=>e&&e.type==='Literal'&&typeof e.value==='string')&&!process.env.FORCE)why='liste';
    if(!why&&SCEN.test(raw))why='séquence';if(!why&&PROT.has(val(n)))why='valeur enregistrée';
    if(!why&&!process.env.FORCE&&!(/<[a-z\/]/i.test(raw)||ctx.ui||(raw.length>30&&/ [a-zà-ÿ]+ /.test(raw))))why='à voir';
    if((why==='liste'||why==='option'||why==='comparaison')&&String(val(n)).length>5)PROT.add(val(n));
    if(pass===1)return;if(why)note(why,process.env.CTX&&why==='à voir'?file+': '+code.slice(Math.max(0,n.start-60),n.end+50):raw);else{const q=n.type==='Literal'?raw[0]:'';const body=q?raw.slice(1,-1):raw;let o=fix(body);if(o!==body){note('corrigé',raw);ed.push([off+n.start,off+n.end,q+o+q])}else note('reste',raw)}}return}
  if(n.type==='Literal'){if(n.regex&&/—/.test(n.regex.pattern))note('regex',code.slice(n.start-30,n.end+20));return}
  const c2={...ctx};
  if(n.type==='TemplateLiteral'||n.type==='BinaryExpression'&&n.operator==='+'){if(!ctx.cat){c2.cat=1;if(/['"`>][^'"`]*<\/?[a-z]+|^[`'"]<[a-z]/i.test(code.slice(n.start,n.end))&&/<\/?(b|span|div|p|td|tr|th|small|li|h\d|label|button|i|code|a|strong)\b/i.test(code.slice(n.start,n.end)))c2.ui=1}}
  if(n.type==='Property'&&n.value&&UIK.test(n.key.name||n.key.value||''))c2.ui=1;else if(n.type==='Property')c2.ui=0;
  if(n.type==='AssignmentExpression'&&n.left.property&&UIP.test(n.left.property.name||''))c2.ui=1;
  if(n.type==='CallExpression'&&UIC.test((n.callee.property||n.callee).name||'')){c2.ui=1;ctx={...ctx,ui:1}}
  if(n.type==='CallExpression'&&(n.callee.property||{}).name==='setAttribute'&&/title|aria|placeholder/.test((n.arguments[0]||{}).value||'')){ctx={...ctx,ui:1}}
  if(n.type==='BinaryExpression'&&/^[!=]==?$/.test(n.operator))c2.test=1;if(n.type==='SwitchCase'){walk(n.test,n,{test:1});n.consequent.forEach(x=>walk(x,n,ctx));return}
  if(n.type==='CallExpression'){const nm=n.callee.property?n.callee.property.name:n.callee.name;walk(n.callee,n,ctx);n.arguments.forEach((a,i)=>walk(a,n,TEST.test(nm)?{...ctx,test:1}:ctx));return}
  if(n.type==='FunctionExpression'||n.type==='ArrowFunctionExpression'||n.type==='BlockStatement'){c2.test=0;c2.ui=0;c2.cat=0}
  for(const k in n){const v=n[k];if(k==='type'||k==='start'||k==='end')continue;if(Array.isArray(v))v.forEach(x=>x&&x.type&&walk(x,n,c2));else if(v&&typeof v.type==='string')walk(v,n,c2)}
 })(ast,{type:''},{})}
for(pass=1;pass<3;pass++)for(const f of F){file=f.split('/').pop();let s=fs.readFileSync(f,'utf8');const ed=[];if(/\.js$/.test(f))js(s,0,ed);else{
  const re=/<!--[\s\S]*?-->|<(script|style)\b[^>]*>([\s\S]*?)<\/\1>|<option\b[^>]*>[^<]*|<textarea\b[\s\S]*?<\/textarea>|<[^>]+>|[^<]+/g;let m;while((m=re.exec(s))){const x=m[0];
   if(m[1]){if(m[1]==='script'&&!/type="(application\/(ld\+)?json|text\/(?!java))/.test(x.slice(0,120))&&/—/.test(m[2])){const o=m.index+x.indexOf('>')+1;js(m[2],o,ed)}continue}
   if(/^<!--/.test(x)||/^<option|^<textarea/.test(x))continue;
   if(x[0]==='<'){const y=x.replace(/\b(title|aria-label|placeholder|alt|content)="([^"]*)"/g,(a,k,v)=>k+'="'+fix(v)+'"');if(y!==x&&pass===2){note('html attr',x);ed.push([m.index,m.index+x.length,y])}}
   else if(has(x)||/ —$/.test(x)){const y=fix(x+'\u0001').replace(/ —\u0001/,' ·\u0001').replace('\u0001','');if(y!==x&&pass===2&&!SCEN.test(x)){note('html texte',x);ed.push([m.index,m.index+x.length,y])}}}}
 if(W&&pass===2&&ed.length){ed.sort((a,b)=>b[0]-a[0]).forEach(([a,b,t])=>s=s.slice(0,a)+t+s.slice(b));fs.writeFileSync(f,s)}}
console.log(stat);if(!process.env.Q)for(const k in samp){console.log('## '+k);samp[k].forEach(x=>console.log('  ',x))}
