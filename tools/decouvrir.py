#!/usr/bin/env python3
# Page de présentation publique (decouvrir.html). Les outils et leurs descriptions viennent des cartes de l'accueil : une seule source.
import re, html
R='/home/claude/suite-xiii/'; s=open(R+'index.html',encoding='utf-8').read(); txt=lambda x:re.sub(r'\s+',' ',re.sub('<[^>]+>','',x)).strip()
PH=[]
for ph in re.split(r'(?=<div class="phase-head">)',s[s.index('<main'):s.index('</main>')])[1:]:
    n=re.search(r'phase-name">([^<]*)',ph); 
    if not n: continue
    L=[]
    for a in re.findall(r'<a class="card.*?</a>',ph,re.S):
        g=lambda c:txt((re.search(c+r'">(.*?)</div>',a,re.S) or [0,''])[1]); h=re.search('href="([^"]*)',a).group(1); k=h.split('.')[0]
        if k in('ludo','planno','catalogue','importo'): continue  # réunis avec CALENDRIER, MATOS et la fiche projet
        nm=txt((re.search(r'card-name">(.*?)</div>',a,re.S) or [0,k])[1]).replace(' XIII','')
        d=(re.search(r'card-desc">(.*?)<',a,re.S) or [0,''])[1]; L.append((h,nm,g('card-role'),re.sub(r'\s+',' ',html.unescape(d)).strip()))
    if L: PH.append((n.group(1).strip(),L))
N=sum(len(l) for _,l in PH)
idx=''.join('<div class="ph"><h3>'+n+'</h3><ul>'+''.join('<li><a href="'+h+'"><b>'+html.escape(r)+'</b><span>'+nm+'</span></a></li>' for h,nm,r,d in L)+'</ul></div>' for n,L in PH)
def pic(n,alt,w,h,tel=None,lazy=True,tw=0,th=0):
    return '<picture>'+('<source media="(max-width:700px)" srcset="presentation/'+tel+'.webp" width="'+str(tw)+'" height="'+str(th)+'">' if tel else '')+'<img src="presentation/'+n+'.webp" alt="'+alt+'" width="'+str(w)+'" height="'+str(h)+'"'+(' loading="lazy" decoding="async"' if lazy else '')+'></picture>'
from PIL import Image
sz=lambda n:Image.open(R+'presentation/'+n+'.webp').size
P=lambda n,alt,tel=None:pic(n,alt,*sz(n),tel,True,*(sz(tel) if tel else (0,0)))
CSS='''
@font-face{font-family:Inter;src:url(fonts/inter-400.woff) format("woff");font-weight:400;font-display:swap}
@font-face{font-family:Inter;src:url(fonts/inter-500.woff) format("woff");font-weight:500;font-display:swap}
@font-face{font-family:"Inter Display";src:url(fonts/inter-display-500.woff) format("woff");font-weight:500;font-display:swap}
@font-face{font-family:Astoria;src:url(fonts/astoria.woff) format("woff");font-display:swap}
:root{color-scheme:dark;--bg:#161310;--card:#1e1a16;--up:#2a2520;--ink:#f1ebe1;--ink2:#b9b0a3;--ink3:#938a7d;--line:rgba(241,235,225,.1);--amber:#f0b429;--ease:cubic-bezier(.2,.7,.2,1)}
*{box-sizing:border-box}html{scroll-behavior:smooth;scroll-padding-top:80px;-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--ink);font:400 16px/1.55 Inter,"Segoe UI",system-ui,sans-serif;-webkit-font-smoothing:antialiased}
img{display:block;max-width:100%;height:auto}a{color:inherit}h1,h2,h3,p,ul{margin:0;padding:0}ul{list-style:none}
h1,h2{font-family:"Inter Display",Inter,"Segoe UI",sans-serif;font-weight:500;text-wrap:balance}p{text-wrap:pretty}
:focus-visible{outline:2px solid var(--amber);outline-offset:3px;border-radius:6px}
.w{width:min(1200px,100% - 48px);margin-inline:auto}
.skip{position:absolute;left:-999px;top:8px;background:var(--ink);color:#161310;padding:12px 16px;border-radius:8px;z-index:9}.skip:focus{left:16px}
.b{display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:0 20px;border-radius:10px;font-weight:500;text-decoration:none;white-space:nowrap;transition:background-color .15s var(--ease)}
.b1{background:var(--amber);color:#1b1408}.b1:hover{background:#ffc845}.b2{background:var(--up);box-shadow:inset 0 0 0 1px var(--line)}.b2:hover{background:#362f28}
/* ouverture : le plan de scène du projet d'exemple occupe tout l'écran, le texte tient sur sa partie calme */
.top{position:relative;min-height:min(900px,100svh);display:flex;flex-direction:column;overflow:hidden;isolation:isolate}
.scene{position:absolute;top:92px;right:0;bottom:0;left:max(44%,calc(50% - 120px));z-index:-1}.scene img{width:100%;height:100%;object-fit:cover;object-position:60% 0}
.scene::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,var(--bg),rgba(22,19,16,0) 16%),linear-gradient(0deg,var(--bg),rgba(22,19,16,0) 24%)}
nav{display:flex;align-items:center;gap:32px;padding:20px 0}nav .logo{margin-right:auto;display:block}nav .logo img{height:52px;width:auto}
nav a:not(.logo):not(.b){color:var(--ink2);text-decoration:none;padding:12px 0;font-size:15px}nav a:not(.logo):not(.b):hover{color:var(--ink)}nav .b{min-height:44px;padding:0 16px;font-size:15px}
.hero{flex:1;display:flex;flex-direction:column;justify-content:center;padding:32px 0 96px}
h1{font-size:clamp(38px,3.8vw,56px);line-height:1.07;letter-spacing:-.025em;max-width:9.4em}
.hero p{margin-top:24px;font-size:19px;line-height:1.55;color:var(--ink2);max-width:25em}.act{display:flex;flex-wrap:wrap;gap:12px;margin-top:32px}
.cap{position:absolute;right:max(24px,calc(50% - 600px));bottom:24px;font-size:13px;color:var(--ink2)}
section{padding:112px 0 0}h2{font-size:clamp(30px,3.4vw,44px);line-height:1.12;letter-spacing:-.02em}
.lead{color:var(--ink2);font-size:18px;max-width:36em}
/* règle de temps : le détail de la suite, repris de l'accueil */
.rule{height:12px;margin:12px 0 40px;background:repeating-linear-gradient(90deg,rgba(241,235,225,.34) 0 1px,transparent 1px 60px) 0 0/100% 12px no-repeat,repeating-linear-gradient(90deg,rgba(241,235,225,.18) 0 1px,transparent 1px 12px) 0 0/100% 6px no-repeat;-webkit-mask:linear-gradient(90deg,#000 30%,transparent);mask:linear-gradient(90deg,#000 30%,transparent)}
.step{font-family:Astoria,cursive;font-size:44px;line-height:1.2;color:var(--amber);font-weight:400}
.hd{display:grid;grid-template-columns:7fr 5fr;gap:48px;align-items:end;margin-bottom:40px}
.shot{border-radius:14px;overflow:hidden;background:var(--card);box-shadow:0 0 0 1px var(--line)}.shot img{width:100%}
.more{display:inline-flex;align-items:center;min-height:44px;margin-top:12px;font-weight:500;text-underline-offset:4px;text-decoration-color:var(--ink3)}.more:hover{text-decoration-color:var(--amber)}
/* une saisie, plusieurs documents */
.once{display:grid;grid-template-columns:5fr 7fr;gap:64px;align-items:start}.once .lead{margin-top:20px}
table{width:100%;border-collapse:collapse;font-size:16px}th,td{text-align:left;padding:18px 0;border-top:1px solid var(--line);vertical-align:top}thead th{border:0;padding:0 0 12px;font-weight:400;font-size:14px;color:var(--ink3)}tbody th{font-weight:500;width:38%;padding-right:24px}td{color:var(--ink2)}tbody tr:last-child>*{border-bottom:1px solid var(--line)}
.orga{display:grid;grid-template-columns:5fr 7fr;gap:48px;align-items:start}.orga .paper{border-radius:6px;overflow:hidden}.orga .r{display:flex;flex-direction:column;gap:24px}.orga h2+p{margin-top:0}
.live{display:grid;grid-template-columns:minmax(0,1fr) 252px;gap:24px;align-items:stretch}.live .shot img{height:100%;object-fit:cover;object-position:0 0}.live>.shot{display:flex}.live picture{display:block;width:100%}.live .tel img{object-position:50% 0}
.pages{display:grid;grid-template-columns:repeat(4,1fr);gap:20px}.pages img{border-radius:4px;width:100%}
.idx{display:grid;grid-template-columns:repeat(4,1fr);gap:40px 32px;margin-top:48px}.idx h3{font:400 32px/1.2 Astoria,cursive;color:var(--amber);margin-bottom:12px}.idx li{border-top:1px solid var(--line)}.idx li a{display:block;padding:12px 0;text-decoration:none;min-height:44px}.idx b{display:block;font-weight:500;font-size:15px;line-height:1.35}.idx span{font-size:13px;color:var(--ink3)}.idx a:hover b{text-decoration:underline;text-decoration-color:var(--amber);text-underline-offset:4px}
.data{display:grid;grid-template-columns:5fr 7fr;gap:64px}.data dl{margin:0}.data dt{font-weight:500;font-size:18px;padding-top:20px;border-top:1px solid var(--line)}.data dd{margin:8px 0 24px;color:var(--ink2);max-width:36em}
.end{margin-top:128px;border-top:1px solid var(--line);padding:96px 0}.end p{margin-top:16px}
footer{border-top:1px solid var(--line);padding:32px 0 48px;color:var(--ink3);font-size:14px}footer .w{display:flex;flex-wrap:wrap;gap:8px 28px;align-items:center}footer span{margin-right:auto}footer a{display:inline-flex;align-items:center;min-height:44px;text-decoration:none}footer a:hover{color:var(--ink)}
@media (max-width:1000px){.hd,.once,.orga,.data{grid-template-columns:1fr;gap:24px}.orga{gap:40px}.orga .paper{max-width:560px}.idx{grid-template-columns:1fr 1fr}.live{grid-template-columns:1fr 200px}.top{min-height:0;display:block}.hero{padding:40px 0;display:block}h1{max-width:12em}.scene{position:relative;inset:auto;z-index:0}.scene img{height:auto}.scene::after{background:linear-gradient(0deg,var(--bg),rgba(22,19,16,0) 22%)}.cap{position:static;width:min(1200px,100% - 48px);margin:12px auto 0}}
@media (max-width:700px){.w{width:calc(100% - 40px)}nav{padding:12px 0;gap:16px}nav a.nl{display:none}nav .logo img{height:44px}
.hero{padding:24px 0 32px}.hero p{font-size:17px;margin-top:16px}.act{margin-top:24px}.act .b{flex:1 1 100%}
.cap{width:calc(100% - 40px)}
section{padding-top:80px}.lead{font-size:17px}.step{font-size:38px}.rule{margin-bottom:28px}.hd{margin-bottom:24px}
.live{grid-template-columns:1fr}.live .tel{max-width:260px}.pages{grid-template-columns:1fr 1fr;gap:12px}.idx{gap:36px 20px}.end{margin-top:80px;padding:64px 0}
table,tbody,tr,th,td{display:block}thead{display:none}tbody th{width:auto;padding:16px 0 4px}tbody td{border:0;padding:0 0 16px}tbody tr:last-child th{border-bottom:0}}
@media (max-width:380px){.idx{grid-template-columns:1fr}}
@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}.b{transition:none}}
'''
PAGE='''<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>SUITE XIII : préparer un tournage, de l'idée à la livraison</title>
<meta name="theme-color" content="#161310">
<link rel="canonical" href="https://suite-xiii.netlify.app/decouvrir.html">
<link rel="icon" href="xiii-icon-192.png">
<link rel="preload" as="font" type="font/woff" href="fonts/inter-display-500.woff" crossorigin>
<style>'''+CSS+'''</style>
</head>
<body>
<a class="skip" href="#contenu">Aller au contenu</a>
<header class="top">
<div class="w"><nav aria-label="Navigation"><a class="logo" href="decouvrir.html"><img src="xiii-logo-suite.png" alt="SUITE XIII" width="'''+'%d" height="%d'%Image.open(R+'xiii-logo-suite.png').size+'''"></a><a class="nl" href="#etapes">Les étapes</a><a class="nl" href="#outils">Les outils</a><a class="nl" href="#donnees">Vos données</a><a class="b b2" href="espace.html" data-in>Ouvrir la suite</a></nav></div>
<div class="w hero"><h1>Préparez le tournage une fois, tous vos documents suivent</h1><p>Plan, synoptique, devis, feuille de service, conducteur : vos outils de production audiovisuelle partagent la même fiche projet, dans le navigateur.</p><div class="act"><a class="b b1" href="plano.html#concert" data-in>Essayer avec un exemple</a><a class="b b2" href="espace.html" data-in>Ouvrir la suite</a></div></div>
<div class="scene"><picture><source media="(max-width:1000px)" srcset="presentation/scene-tel.webp" width="900" height="772"><img src="presentation/scene.webp" srcset="presentation/scene-1100.webp 1100w, presentation/scene.webp 1960w" sizes="58vw" alt="Plan de scène dans PLANO : projecteurs, musiciens et caméras placés à l'échelle" width="1960" height="1800" fetchpriority="high"></picture></div>
<p class="cap w-cap">Plan de scène des Nuits Électriques, un concert d'exemple</p>
</header>
<main id="contenu">
<section class="w once"><div><h2>Ce que vous saisissez une fois se retrouve partout</h2><p class="lead">Les outils se passent les informations entre eux. Un lieu, un nom ou une caméra ne se retape pas d'un document à l'autre.</p></div>
<table><thead><tr><th scope="col">Vous entrez</th><th scope="col">Vous le retrouvez dans</th></tr></thead><tbody>
<tr><th scope="row">Les lieux de tournage</th><td>chaque journée de la feuille de service, les lieux à repérer</td></tr>
<tr><th scope="row">Le matériel caméra</th><td>le cadre, le storyboard, le plan, la sauvegarde des rushes</td></tr>
<tr><th scope="row">L'équipe</th><td>la feuille de service et l'annuaire du projet</td></tr>
<tr><th scope="row">Les équipements du synoptique</th><td>le devis, les caisses à charger, la fiche son</td></tr>
<tr><th scope="row">Le découpage technique</th><td>le storyboard et le script de tournage</td></tr>
</tbody></table></section>
<div id="etapes">
<section class="w"><p class="step">Concevoir</p><div class="rule"></div><div class="hd"><h2>Le schéma de la régie, câble par câble</h2><div><p class="lead">Une base d'environ 450 équipements connaît déjà leurs entrées et leurs sorties. Vous tirez les câbles, SYNO note les formats et signale les oublis.</p><a class="more" href="syno.html#concert" data-in>Ouvrir ce synoptique</a></div></div><div class="shot">@@syno@@</div></section>
<section class="w"><p class="step">Organiser</p><div class="rule"></div><div class="orga"><div class="paper">@@feuille@@</div><div class="r"><h2>La feuille de service part par lien ou en PDF</h2><p class="lead">Horaires, contacts, accès, soleil et météo tiennent sur le même document. L'équipe l'ouvre sur son téléphone.</p><div><p class="lead">Le devis, lui, compare les tarifs des loueurs et les grilles de salaires, puis donne une fourchette.</p><a class="more" href="deviso.html#concert" data-in>Voir le devis</a></div><div class="shot">@@devis@@</div></div></div></section>
<section class="w"><p class="step">Tourner</p><div class="rule"></div><div class="hd"><h2>Le conducteur suit le direct à la seconde près</h2><div><p class="lead">Durées, horaires et écart se recalculent à chaque changement. Sur le téléphone, la séquence en cours et le compte à rebours restent sous le pouce, même hors ligne.</p><a class="more" href="conduco.html#concert" data-in>Ouvrir ce conducteur</a></div></div><div class="live"><div class="shot">@@conduco@@</div><div class="shot tel">@@telephone@@</div></div></section>
<section class="w"><p class="step">Livrer</p><div class="rule"></div><div class="hd"><h2>Un dossier de production prêt à envoyer</h2><div><p class="lead">DOSSIER rassemble les documents des autres outils, ajoute la page de garde et le sommaire, puis sort un PDF ou un PowerPoint.</p><a class="more" href="dossier.html" data-in>Monter un dossier</a></div></div><div class="pages">@@d1@@@@d2@@@@d3@@@@d4@@</div></section>
</div>
<section class="w" id="outils"><div class="hd"><h2>'''+str(N)+''' outils, un par besoin</h2><p class="lead">Chacun marche seul et retrouve les autres au besoin. Vos fichiers Excel, StudioBinder et Movie Magic s'importent.</p></div><div class="idx" style="margin-top:0">'''+idx+'''</div></section>
<section class="w data" id="donnees"><h2>Vos projets restent chez vous</h2><dl><dt>Dans votre navigateur</dt><dd>Rien à installer. Le projet est enregistré sur votre appareil et tient dans un seul fichier, à garder ou à envoyer.</dd><dt>À plusieurs, par votre Google Drive</dt><dd>Reliez le Drive de la production : toute l'équipe travaille sur la même version, avec les droits que vous donnez.</dd><dt>Sans réseau sur le plateau</dt><dd>La suite s'installe comme une application et continue de fonctionner hors ligne. La météo et les cartes reviennent avec la connexion.</dd></dl></section>
</main>
<div class="end"><div class="w"><h2>Ouvrez l'exemple et changez ce que vous voulez</h2><p class="lead">C'est un concert filmé complet : rien à remplir avant d'essayer.</p><div class="act"><a class="b b1" href="plano.html#concert" data-in>Essayer avec un exemple</a><a class="b b2" href="espace.html" data-in>Ouvrir la suite</a></div></div></div>
<footer><div class="w"><span>SUITE XIII, développée par Matthieu Lamotte</span><a href="notes.html">Nouveautés</a><a href="bug.html">Signaler un problème</a><a href="legal.html">Informations légales</a></div></footer>
<script>document.querySelectorAll('[data-in]').forEach(function(a){a.addEventListener('click',function(){try{localStorage.setItem('xiii.vu','1');if(a.hash==='#concert')localStorage.setItem('xiii.want.mob',Date.now())}catch(e){}})});</script>
</body>
</html>
'''
for k,v in {'syno':P('syno','Synoptique de la régie : caméras, mélangeur, enregistreurs et diffusion reliés par leurs câbles','syno-tel'),'feuille':P('feuille','Feuille de service du 4 février 2027 : horaires, soleil et lieux'),'devis':P('devis','Devis estimatif : total, fourchette, puis chaque caméra avec son prix','devis-tel'),'conduco':P('conduco','Conducteur minuté : décompte, générique, musiques et interview','conduco-tel'),'telephone':P('telephone','Le même conducteur sur téléphone, avec le compte à rebours de la séquence'),'d1':P('dossier-1','Page de garde du dossier'),'d2':P('dossier-2','Sommaire du dossier'),'d3':P('dossier-3','Présentation du concept'),'d4':P('dossier-4','Liste de l’équipe')}.items(): PAGE=PAGE.replace('@@'+k+'@@',v)
assert '@@' not in PAGE; open(R+'decouvrir.html','w',encoding='utf-8').write(PAGE); print(N,'outils',len(PAGE)//1024,'Ko')
