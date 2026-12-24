// Accords à la source : n + ' caisse(s) prête(s)' → n + XN(n, ' caisse(s) prête(s)'). Usage : node plur.js [--write] fichiers…
const acorn=require('/opt/npm-tools/node_modules/acorn'),fs=require('fs');const W=process.argv.includes('--write');const RE=/[a-zà-ÿœ]\((s|x|es)\)/;let done=0;const left=[];
const DEF="<script id=\"xn-def\">/* SUITE XIII : accord au nombre. XN(3,' caisse(s)') → ' caisses' ; un nombre inconnu laisse le pluriel */window.XN=function(n,s){var v=Array.isArray(n)?n.length:parseFloat(String(n).replace(/\\s/g,'').replace(',','.'));return String(s).replace(/([a-zà-ÿœ])\\((s|x|es)\\)/g,function(m,a,b){return a+(v<2&&v>-2?'':b)})};</script>";
function edit(code,file){let ast;try{ast=acorn.parse(code,{ecmaVersion:'latest',allowReturnOutsideFunction:true,allowAwaitOutsideFunction:true})}catch(e){return null}const E=[];
const src=n=>code.slice(n.start,n.end);const pure=n=>{let ok=true;(function w(x){if(!x||typeof x!=='object')return;if(Array.isArray(x))return x.forEach(w);if(/^(Assignment|Update|Await|Yield|New)Expression$/.test(x.type))ok=false;for(const k in x)if(k!=='type'&&typeof x[k]==='object')w(x[k])})(n);return ok&&n.end-n.start<160};
const isStr=n=>n.type==='Literal'&&typeof n.value==='string';const flat=(n,o)=>{if(n.type==='BinaryExpression'&&n.operator==='+'&&code[n.start]!=='('){flat(n.left,o);flat(n.right,o)}else if(n.type==='BinaryExpression'&&n.operator==='+'){flat(n.left,o);flat(n.right,o)}else o.push(n);return o};
const num=n=>!isStr(n)&&n.type!=='TemplateLiteral'&&pure(n)&&!(n.type==='ConditionalExpression'&&(isStr(n.consequent)||isStr(n.alternate)))&&!(n.type==='CallExpression'&&/^(esc|E|escapeHtml|h|t)$/.test(n.callee.name||''));
const seen=new Set();const miss=n=>left.push(file+': '+src(n).slice(0,110));
const lit=(n,prev)=>{seen.add(n.start);if(!RE.test(n.value)||/=>|function|[A-Z]\w*\(s\)|[{};]|=\w+\(/.test(n.value.replace(/<[^>]*>/g,'').replace(/&\w+;/g,'')))return;const lead=n.value.split(RE)[0];if(/\d\s*[^\d]*$/.test(lead)&&!prev)return miss(n);if(!prev||/[.;:!?(]\s/.test(lead.replace(/<[^>]*>/g,'')))return miss(n);E.push([n.start,n.end,'XN('+src(prev)+', '+src(n)+')'])};
(function w(n,par){if(!n||typeof n!=='object')return;if(Array.isArray(n))return n.forEach(x=>w(x,par));if(!n.type)return;
if(n.type==='BinaryExpression'&&n.operator==='+'&&!(par&&par.type==='BinaryExpression'&&par.operator==='+')){const L=flat(n,[]);L.forEach((x,i)=>{if(!isStr(x))return;let p=null;for(let k=i-1;k>=0;k--){if(num(L[k])){p=L[k];break}if(isStr(L[k])&&!/^(<[^>]*>|\s)*$/.test(L[k].value))break}lit(x,p)})}
if(n.type==='TemplateLiteral')n.quasis.forEach((q,i)=>{const v=q.value.raw;if(!RE.test(v))return;const p=i?n.expressions[i-1]:null;if(!p||!num(p)||/`|\\/.test(v)||/[.;:!?(]\s/.test(v.split(RE)[0].replace(/<[^>]*>/g,'')))return miss(q);E.push([q.start,q.end,'${XN('+src(p)+', `'+v+'`)}'])});
if(isStr(n)&&!seen.has(n.start)&&!(par&&par.type==='BinaryExpression'&&par.operator==='+'&&!0)&&!(par&&par.type==='CallExpression'&&par.callee.name==='XN')){seen.add(n.start);if(RE.test(n.value))miss(n)}
for(const k in n)if(k!=='type'&&typeof n[k]==='object')w(n[k],n)})(ast,null);
// remplacements imbriqués : on garde les plus intérieurs d'abord, le reste au passage suivant
E.sort((a,b)=>a[0]-b[0]);let o='',at=0,c=0;for(const [s,e,t] of E){if(s<at)continue;o+=code.slice(at,s)+t;at=e;c++}done+=c;return c?o+code.slice(at):null}
for(const f of process.argv.slice(2).filter(x=>x!=='--write')){let s=fs.readFileSync(f,'utf8'),o=s;const nm=f.split('/').pop();
if(f.endsWith('.js')){const r=edit(s,nm);if(r)s=r}else{s=s.replace(/(<script(?![^>]*\bsrc=)(?![^>]*json)[^>]*>)([\s\S]*?)(<\/script>)/g,(m,a,c,z)=>{if(a.includes('xn-def'))return m;const r=edit(c,nm);return r?a+r+z:m});if(!s.includes('id="xn-def"'))s=s.replace(/<meta charset=[^>]*>/i,m=>m+'\n'+DEF)}
if(W&&s!==o)fs.writeFileSync(f,s)}
console.log('corrigés',done,'· restants',left.length);console.log(left.slice(0,+process.env.N||40).join('\n'));
