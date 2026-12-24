// IA simulée : intercepte api.anthropic.com et répond selon la demande (aucune vraie clé, aucun vrai appel)
const REP=require('./iarep.js');
exports.on=async(c,log)=>{await c.addInitScript(()=>{try{localStorage.setItem('xiii.ai',JSON.stringify({p:'anthropic',keys:{anthropic:'sk-test'},models:{},urls:{}}))}catch(e){}});
await c.route('https://api.anthropic.com/**',r=>{const q=JSON.parse(r.request().postData()||'{}'),m=(q.messages||[{}])[0].content||[],t=m.filter(x=>x.type==='text').map(x=>x.text).join('');const k=REP.find(x=>x[0].test(t));log&&log.push({model:q.model,max:q.max_tokens,img:m.filter(x=>x.type==='image').length,k:k&&String(k[0]),t});
const out=k?(typeof k[1]==='function'?k[1](t):k[1]):{error:'inconnu'};r.fulfill({status:200,headers:{'access-control-allow-origin':'*'},contentType:'application/json',body:JSON.stringify({content:[{type:'text',text:typeof out==='string'?out:JSON.stringify(out)}]})})})};
