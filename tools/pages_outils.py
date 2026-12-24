#!/usr/bin/env python3
# Une page par outil (saison 8). Textes écrits page par page ; style repris de decouvrir.py, une seule feuille : presentation/outils.css.
import re, html, json, glob
from PIL import Image
R='/home/claude/suite-xiii/'; U='https://suite-xiii.netlify.app/'
css=re.search(r"CSS='''(.*?)'''",open('/home/claude/tools/decouvrir.py',encoding='utf-8').read(),re.S).group(1).replace('url(fonts/','url(../fonts/')
css+='''
/* pages par outil */
.fil{font-size:14px;color:var(--ink3);padding-top:24px}.fil a{display:inline-flex;align-items:center;min-height:44px;text-underline-offset:4px;text-decoration-color:var(--ink3)}
.tete{display:grid;grid-template-columns:7fr 5fr;gap:24px 64px;align-items:end;padding:24px 0 48px}.tete h1{max-width:13em;font-size:clamp(36px,3.8vw,54px)}.tete .act{margin-top:24px}
.vue{margin:0}.vue figcaption{font-size:14px;color:var(--ink3);margin-top:12px}.vue .haut{max-height:760px}.vue.papier{max-width:760px}
.corps{display:grid;grid-template-columns:5fr 7fr;gap:24px 64px;align-items:start}.corps h2{font-size:clamp(26px,2.6vw,34px)}.corps>div>p+p{margin-top:16px}.corps table+p,.corps ul+p,.corps ol+p,.corps p+ul{margin-top:20px}.corps p,.corps li,.corps dd{color:var(--ink2);max-width:40em}.corps b{color:var(--ink);font-weight:500}
section.corps{padding-top:96px}
.pas{list-style:none;margin:0;padding:0;counter-reset:p}.pas li{counter-increment:p;position:relative;padding:18px 0 18px 48px;border-top:1px solid var(--line)}.pas li::before{content:counter(p);position:absolute;left:0;top:18px;color:var(--amber);font-weight:500;font-variant-numeric:tabular-nums}
.liste li{padding:14px 0;border-top:1px solid var(--line)}
.corps table{font-size:15px;font-variant-numeric:tabular-nums}.corps td,.corps tbody th{padding:14px 16px 14px 0}.corps tbody th{width:auto}
.calc{background:var(--card);border-radius:12px;padding:20px 24px;margin:20px 0 0;color:var(--ink)!important;font-size:18px;font-variant-numeric:tabular-nums}
.suite{display:grid;grid-template-columns:repeat(3,1fr);gap:32px;margin-top:32px}.suite a{display:block;border-top:1px solid var(--line);padding-top:16px;text-decoration:none}.suite b{font-weight:500;font-size:18px}.suite span{display:block;color:var(--ink2);margin-top:6px;font-size:15px}.suite a:hover b{text-decoration:underline;text-decoration-color:var(--amber);text-underline-offset:4px}
.guides{display:block;padding:32px 0 0;font-size:14px}.guides h2{font:500 15px/1.4 Inter,"Segoe UI",sans-serif;letter-spacing:0}.guides ul{display:flex;flex-wrap:wrap;gap:0 24px;margin-top:4px}.guides a{display:inline-flex;align-items:center;min-height:44px;color:var(--ink2);text-decoration:none}.guides a:hover{color:var(--ink);text-decoration:underline;text-underline-offset:4px}.guides a[aria-current]{color:var(--amber)}
@media (max-width:1000px){.tete,.corps{grid-template-columns:1fr;gap:20px}.suite{grid-template-columns:1fr;gap:20px}}
@media (max-width:700px){section.corps{padding-top:64px}.tete{padding:8px 0 32px}.corps table{display:table}.corps tbody{display:table-row-group}.corps thead{display:table-header-group}.corps tr{display:table-row}.corps th,.corps td,.corps tbody th,.corps tbody td{display:table-cell;padding:12px 12px 12px 0;border-top:1px solid var(--line)}.corps thead th{border:0}}
'''
open(R+'presentation/outils.css','w',encoding='utf-8').write(css)
# captures : (source, cadre ordinateur, cadre téléphone) dans une image 2880×1800
C='/tmp/zz/cap/o-'
for n,bx,tb in [('storyboardo',(30,230,2850,1720),(30,360,1500,1500)),('decoup',(40,360,2860,1720),(40,620,1500,1720)),('lumo',(20,210,2860,1440),(20,210,1500,1260)),('sono',(20,210,2860,1730),(20,210,1160,1300)),('packingo',(40,230,2850,1500),(40,470,1000,1500)),('backupo',(40,230,2860,1180),(40,360,1240,1180))]:
    try: im=Image.open(C+n+'.png').convert('RGB')
    except FileNotFoundError: continue
    a=im.crop(bx); a.resize((1960,round(1960*a.height/a.width)),Image.LANCZOS).save(R+'presentation/'+n+'.webp',quality=82,method=6)
    a=im.crop(tb); a.resize((900,round(900*a.height/a.width)),Image.LANCZOS).save(R+'presentation/'+n+'-tel.webp',quality=80,method=6)
L=[]
def page(slug,app,nom,titre,desc,h1,lead,img,alt,cap,secs,rel,tel=None,ex='concert',pap=False): L.append(dict(slug=slug,app=app,nom=nom,titre=titre,desc=desc,h1=h1,lead=lead,img=img,alt=alt,cap=cap,secs=secs,rel=rel,tel=tel,ex=ex,pap=pap))
ps=lambda *a:''.join('<p>'+x+'</p>' for x in a)
pas=lambda *a:'<ol class="pas">'+''.join('<li>'+x+'</li>' for x in a)+'</ol>'
li=lambda *a:'<ul class="liste">'+''.join('<li>'+x+'</li>' for x in a)+'</ul>'
tab=lambda h,*r:'<table><thead><tr>'+''.join('<th scope="col">'+x+'</th>' for x in h)+'</tr></thead><tbody>'+''.join('<tr><th scope="row">'+x[0]+'</th>'+''.join('<td>'+y+'</td>' for y in x[1:])+'</tr>' for x in r)+'</tbody></table>'

page('synoptique-video','syno','Synoptique vidéo','Faire un synoptique vidéo de régie en ligne',
'Schéma de câblage de votre régie : équipements avec entrées et sorties, formats de signal, adresses IP, étiquettes de câbles et rapport PDF.',
'Dessinez le synoptique de votre régie','SYNO relie les caméras, le mélangeur, les enregistreurs et la diffusion, câble par câble. Le schéma sert ensuite à commander le matériel et à câbler sur place.',
'syno','Synoptique d’une captation : huit caméras, un mélangeur, des enregistreurs et la diffusion, reliés par des câbles colorés selon leur type','Le car régie des Nuits Électriques : orange pour la fibre, bleu pour le SDI, vert pour le réseau.',[
('À quoi sert un synoptique',ps('C’est le schéma qui montre par où passe chaque signal, de la caméra jusqu’à l’écran du téléspectateur. Le chef d’équipement y lit ce qu’il doit brancher, le loueur ce qu’il doit fournir, et l’ingénieur vision où chercher quand une image manque.','Un bon synoptique nomme les ports tels qu’ils sont écrits sur l’appareil. « SDI IN 4 » évite une question au talkie, « entrée vidéo » en provoque une.')),
('Du plan vide au schéma complet',pas('<b>Posez les équipements.</b> Environ 450 appareils sont déjà décrits avec leurs entrées et leurs sorties. Pour les autres, donnez un nom et un nombre de ports.','<b>Tirez les câbles</b> d’une sortie, à droite, vers une entrée, à gauche. Pour une grille de caméras, sélectionnez tous les ports de sortie et reliez-les d’un coup.','<b>Rangez par zones :</b> plateau, régie, diffusion. Les zones servent aussi au calcul de la puissance.','<b>Attribuez les adresses IP</b> automatiquement, par catégorie d’équipement.')),
('Ce que « Vérifier » contrôle pour vous',li('Une sortie reliée à un connecteur qui ne lui correspond pas.','Une liaison trop longue pour le type de câble choisi.','Un signal envoyé vers plusieurs appareils sans distributeur.','Deux équipements avec la même adresse IP.','Les ports restés sans câble.')+ps('Le bilan électrique complète le contrôle : puissance de chaque zone, intensité et nombre de circuits de 16 A.')),
('Les documents que vous en tirez',tab(('Document','Pour qui'),('Rapport PDF : schémas, matériel, adresses IP, diagnostic','la direction technique'),('Étiquettes, deux par câble, à découper','l’équipe de câblage'),('Liste du matériel et des câbles','le loueur'),('Fichier modifiable dans Draw.io','le bureau d’études')))],
[('patch-son','les micros et les liaisons HF du schéma remplissent la fiche son'),('liste-colisage','les appareils et leurs câbles arrivent répartis dans des caisses'),('devis-tournage','la même liste est chiffrée chez plusieurs loueurs')],tel='syno-tel')

page('plan-de-scene','plano','Plan de scène','Plan de scène et plan au sol à l’échelle, avec vue 3D',
'Placez caméras, projecteurs, décor et public sur un plan à l’échelle, vérifiez le cadre de chaque caméra en 3D et imprimez du 1:20 au 1:500.',
'Un plan de scène à l’échelle, vu aussi en 3D','PLANO place les caméras, la lumière, le décor et le public aux bonnes distances. Avant le montage, vous voyez déjà ce que chaque caméra aura dans le cadre.',
'plan','Plan de scène vu de dessus : pont de projecteurs, musiciens, avancée dans le public et champ des caméras','La scène des Nuits Électriques, avec l’avancée dans le public et le champ de chaque caméra.',[
('Partez du plan de la salle',ps('Demandez au lieu son plan technique, même en simple image. Importé en fond, il se cale sur une seule cote connue : une largeur de porte ou une ouverture de scène suffit. Vous dessinez ensuite les murs par-dessus.','Prenez cette cote sur place si vous le pouvez. Un plan photocopié plusieurs fois n’est plus tout à fait à l’échelle qu’il annonce.')),
('Que placer, et dans quel ordre',pas('<b>Le fixe :</b> murs, portes, poteaux, issues de secours. Tout le reste s’y adapte.','<b>La scène et le public,</b> avec les allées qui doivent rester libres.','<b>Les caméras,</b> avec leur focale. Le champ dessiné montre tout de suite un poteau ou un pied de micro gênant.','<b>La lumière et le son,</b> sur leurs ponts, avec les étages si le lieu en a.','<b>La régie.</b> PLANO estime alors les longueurs de câble jusqu’à chaque caméra.')),
('Vérifiez les cadres avant le montage',ps('La vue 3D se place derrière n’importe quelle caméra. La vue Multicam les affiche toutes en mosaïque, comme en régie, et vous recadrez chacune en panoramique, en inclinaison et au zoom.','C’est le moment de découvrir que la caméra 3 voit la caméra 5, et pas pendant la répétition.')),
('Imprimer à la bonne échelle',tab(('Usage','Échelle courante'),('Détail d’un décor','1:20'),('Plateau de télévision','1:50'),('Salle de concert','1:100'),('Site en extérieur','1:200 à 1:500'))+ps('Le PDF sort à l’échelle exacte, du A4 au A0, sur plusieurs feuilles si besoin. Un export DXF ouvre le plan dans AutoCAD.'))],
[('plan-de-feux','les projecteurs posés sur le plan y reçoivent leurs adresses DMX'),('storyboard','le cadre trouvé en 3D guide le dessin de chaque plan'),('devis-tournage','caméras, projecteurs et câbles estimés partent au chiffrage')],tel='scene-tel')

page('conducteur-emission','conduco','Conducteur','Conducteur d’émission : durées, horaires et mode direct',
'Écrivez le conducteur d’une émission ou d’un concert en direct. Horaires recalculés, écart avec la durée prévue et écran Direct pour l’antenne.',
'Le conducteur de votre émission, minuté du générique à la fin','CONDUCO additionne les durées, cale les tops horaires et montre l’écart avec le temps d’antenne. Pendant le direct, il devient l’écran de régie.',
'conduco','Conducteur minuté d’un concert télévisé : jingle, générique, plateau, musiques et interview avec leurs heures de début','L’ouverture du direct : chaque ligne connaît son heure de départ.',[
('Lire un conducteur d’un coup d’œil',tab(('Colonne','Ce qu’elle dit'),('Début','l’heure de départ, déduite de tout ce qui précède'),('Durée','le temps prévu pour l’élément'),('Back-time','l’heure à laquelle il faudrait partir pour finir à l’heure'),('Réel','le temps vraiment passé, noté pendant le direct'))+ps('Dans l’exemple, l’émission commence à 20:59:50 et dure 31 min 12 s pour 31 minutes prévues. Le back-time du premier élément est donc 20:59:38 : douze secondes plus tôt que son départ réel.')),
('Écrire le vôtre',pas('Fixez <b>l’heure de début et la durée cible.</b>','Ajoutez les éléments dans l’ordre : générique, plateau, magnétoscope, musique, coupure. Une estimation honnête vaut mieux qu’une durée vide.','Bloquez <b>les tops horaires</b> qui ne bougent pas, comme une prise d’antenne ou un duplex.','Gardez un ou deux sujets <b>en réserve.</b> Ils restent visibles sans compter dans le total.','Dépliez les musiques et écrivez <b>les plans :</b> caméra, valeur, mouvement et repère.')),
('Pendant le direct',ps('L’écran Direct affiche le compte à rebours de l’élément, le plan à l’antenne, le suivant et l’écart global. La barre d’espace passe à l’élément suivant, les flèches changent de plan.','Sur le téléphone de l’assistant, la même liste garde la séquence en cours sous le pouce, même sans réseau.')),
('Qui reçoit quoi',li('<b>Chaque cadreur :</b> une feuille avec ses seuls plans.','<b>Le présentateur :</b> ses textes dans le prompteur.','<b>La production :</b> le conducteur en PDF ou dans Excel.','<b>L’administration :</b> le relevé des musiques pour la SACEM.'))],
[('synoptique-video','le schéma de la régie qui enverra ces images'),('feuille-de-service','les horaires de l’équipe autour de l’heure d’antenne'),('patch-son','les micros des intervenants et des musiciens')],tel='conduco-tel')

page('feuille-de-service','callsheeto','Feuille de service','Feuille de service de tournage à remplir et à envoyer',
'Horaires, lieux, équipe, météo, soleil et hôpital le plus proche sur une feuille de service, envoyée par lien, QR code ou PDF à toute l’équipe.',
'La feuille de service, prête la veille au soir','CALL SHEETO réunit les horaires, les lieux, l’équipe, la météo et la sécurité de la journée. L’équipe reçoit un lien qui s’ouvre sur le téléphone, ou un PDF.',
'feuille','Première page de la feuille de service : convocation à 7 h, prêt à tourner à 8 h, soleil et adresses','La première page du jour de montage : l’essentiel se lit en haut.',[
('Ce que chacun y cherche',tab(('Rubrique','La question à laquelle elle répond'),('Convocation','À quelle heure dois-je être là, moi ?'),('PAT, prêt à tourner','Quand part le premier plan ?'),('Lieux et accès','Où se garer, et quelle porte prendre ?'),('Contacts','Qui appeler si je suis en retard ?'),('Repas et fin prévue','Quand est la coupure, et à quelle heure rentre-t-on ?'),('Sécurité','Où est l’hôpital, et quels sont les risques du jour ?'))),
('La remplir sans rien oublier',pas('<b>Les horaires d’abord :</b> convocation générale, prêt à tourner, repas, fin.','<b>Les lieux.</b> Tapez l’adresse ou cliquez sur la carte. Le premier décor donne la météo et la position du soleil.','<b>L’équipe,</b> prise dans l’annuaire. Une personne sans horaire à elle suit la convocation générale.','<b>Les risques :</b> cochez hauteur, eau ou pyrotechnie et les consignes s’impriment.','<b>Relisez en aperçu</b> avant l’envoi.')),
('Le soleil et la météo du bon endroit',ps('Lever, coucher, heure dorée et heure bleue sont calculés pour l’adresse du décor, à n’importe quelle date. La direction du soleil se trace sur la carte, ce qui dit si la façade sera à contre-jour à 16 heures.','La météo arrive heure par heure dans les quinze jours qui précèdent. Une alerte apparaît si la journée finit après la nuit.')),
('L’envoyer',li('Un lien ou un QR code, à jour si vous corrigez un horaire.','Un message à toute l’équipe, avec les adresses en copie cachée.','Un PDF avec la carte et le QR d’itinéraire, pour l’affichage au catering.')+ps('Envoyez-la assez tôt pour que tout le monde l’ait lue avant de dormir, et signalez clairement toute version qui remplace la première.'))],
[('conducteur-emission','le minutage de l’antenne, une fois l’équipe sur place'),('decoupage-technique','les plans à tourner dans la journée'),('devis-tournage','chaque personne y arrive avec son nombre de jours')],pap=True)

page('devis-tournage','deviso','Devis de tournage','Devis de tournage : matériel, équipe et frais chiffrés',
'Estimez le budget d’un tournage : tarifs de plusieurs loueurs, grilles de salaires, repas, nuits et trajets, avec une fourchette basse et haute.',
'Un devis de tournage avec sa fourchette, pas un chiffre au hasard','DEVISO compare les tarifs des loueurs, chiffre l’équipe d’après les grilles du secteur et ajoute les frais. Vous obtenez un montant retenu, un bas et un haut.',
'devis','Devis estimatif : 145 000 euros hors taxes, fourchette de 125 000 à 168 000, puis chaque caméra avec son prix','Le concert d’exemple : 145 k€ retenus, entre 125 et 168 k€.',[
('Trois postes font presque tout le budget',tab(('Poste','Dans l’exemple'),('Équipe, charges comprises','83,1 k€'),('Matériel loué','26,5 k€'),('Frais : repas, nuits, trajets','20,3 k€'))+ps('L’équipe pèse plus de la moitié du total. Négocier 10 % sur les caméras change donc moins le devis qu’une journée de préparation en moins.')),
('Comment les prix sont trouvés',ps('Chaque nom de matériel est comparé à une base de tarifs publics hors taxes, relevés en octobre 2026 chez les loueurs qui les publient. Un modèle reconnu reçoit plusieurs prix, un modèle imprécis une estimation, et une ligne inconnue est signalée au lieu d’être devinée.','Vous retenez le prix médian, le meilleur ou votre loueur habituel. Vos propres tarifs négociés s’ajoutent à la base et passent devant.')),
('Location : attention aux jours qui ne tournent pas',ps('Une caméra enlevée la veille et rendue le lendemain n’est pas facturée comme trois journées pleines. Les loueurs appliquent un tarif dégressif, et chacun a le sien.')+'<p class="calc">2 jours de tournage + 1 d’installation + 1 de retour = 4 jours de location, facturés 2,10 fois le prix d’un jour</p>'+ps('C’est le barème choisi dans l’exemple. Vous en changez en haut de la page et toutes les lignes suivent.')),
('Avant d’envoyer le devis',li('Les lignes « à chiffrer » ont toutes un prix.','Le nombre de jours compte la préparation et le rendu.','Les heures au-delà de la huitième sont prévues si la journée est longue.','L’assurance du matériel et les consommables figurent dans les frais.','La fourchette haute reste supportable pour le client.')+ps('Le résultat est une estimation. Les minimums conventionnels et les tarifs changent : faites confirmer les prix par vos loueurs et la paie par votre gestionnaire.'))],
[('synoptique-video','sa liste d’équipements se chiffre en un envoi'),('plan-de-feux','les projecteurs du plan arrivent avec leur quantité'),('liste-colisage','caisses, véhicules et dates de location')],tel='devis-tel')

page('storyboard','storyboardo','Storyboard','Logiciel de storyboard en ligne avec personnages articulés',
'Dessinez un storyboard sans savoir dessiner : personnages à articuler, flèches de caméra, transitions, animatique minutée et export PDF.',
'Un storyboard clair, même si vous ne dessinez pas','STORYBOARDO fournit les personnages, le mobilier et les flèches. Vous composez le cadre, vous donnez une durée à chaque plan, puis vous regardez l’animatique.',
'storyboardo','Éditeur de storyboard : un plan général avec deux personnages, deux caméras et une flèche de grue, puis la bande des plans','Seize plans et 1 min 47 s d’animatique pour les Nuits Électriques.',[
('Un plan se comprend en deux secondes',ps('Un storyboard ne cherche pas à être beau. Il doit dire qui est dans le cadre, où regarde chacun et ce que fait la caméra. Une silhouette bien placée suffit.','Écrivez à côté ce que l’image ne montre pas : la focale, le son, la réplique qui déclenche la coupe.')),
('Composer le premier plan, puis les autres',pas('<b>Posez un horizon</b> ou une photo de repérage. Sa hauteur donne déjà celle de la caméra.','<b>Ajoutez les personnages</b> et appliquez une pose : debout, assis, en course, au téléphone. Tirez les mains et la tête pour affiner.','<b>Tournez les regards.</b> Deux personnes qui se parlent regardent l’une vers la droite, l’autre vers la gauche, même filmées séparément.','<b>Dessinez le mouvement</b> avec une flèche : panoramique, travelling, grue.','<b>Passez au plan suivant.</b> Il reprend le décor et les personnages, ce qui garde le raccord.')),
('Le cadre 3D, quand la focale compte',ps('Des mannequins et une caméra virtuelle montrent ce que donne un 24 mm à deux mètres ou un 85 mm à six. Le cadre retenu se pose dans la case, au trait ou ombré.','Le capteur et l’optique de votre vraie caméra sont pris en compte pour tout le projet.')),
('Regarder avant de tourner',ps('L’animatique enchaîne les plans avec leurs durées et leurs transitions. Les longueurs sautent aux yeux : un plan de cinq secondes paraît court sur le papier et long à l’écran.')+li('<b>Planche en PDF paysage,</b> à accrocher au mur.','<b>PDF portrait,</b> un plan par ligne avec ses notes.','<b>Page web ou images,</b> à envoyer au client.'))],
[('decoupage-technique','chaque plan du découpage peut devenir une case'),('plan-de-scene','où se tiennent les caméras et les comédiens'),('feuille-de-service','la journée où ces plans seront tournés')],tel='storyboardo-tel')

page('decoupage-technique','decoup','Découpage technique','Découpage technique d’un film : modèle et méthode',
'Un plan par ligne avec sa valeur, son angle, son mouvement et sa durée. Le timecode et l’écart avec la durée du film se calculent seuls. Export PDF et Excel.',
'Le découpage technique, un plan par ligne','DECOUP TECHNICO minute votre film pendant que vous l’écrivez. Valeur, angle, mouvement et transition se posent par glisser-déposer, séquence après séquence.',
'decoup','Découpage technique en tableau : trois séquences, chaque plan avec sa valeur, son timecode, sa durée et ses personnages','Le concert d’exemple, découpé en dix-sept plans.',[
('Les valeurs de plan, en clair',tab(('Abréviation','Cadre','Souvent utilisé pour'),('PG','Plan général : le lieu entier','situer l’action'),('PM','Plan moyen : le personnage en pied','un déplacement'),('PA','Plan américain : à mi-cuisse','un dialogue debout'),('PR','Plan rapproché : poitrine ou taille','une réplique'),('GP','Gros plan : le visage','une réaction'),('INS','Insert : un objet, un détail','une information précise'))),
('Passer du scénario au découpage',pas('Relisez la séquence et soulignez <b>ce que le spectateur doit comprendre.</b> Chaque information appelle un plan, rarement deux.','Écrivez <b>la ligne :</b> numéro, valeur, action, personnages.','Choisissez l’angle et le mouvement seulement s’ils disent quelque chose. Laissez « fixe » sinon.','Donnez <b>une durée,</b> en jouant l’action à voix haute avec un chronomètre.','Notez le son : une ambiance ou une voix qui commence avant l’image.')),
('La durée du film se surveille en écrivant',ps('Fixez une durée cible, par exemple dix minutes. Le timecode de chaque plan et l’écart total se mettent à jour à chaque ligne, et la frise en couleur montre les séquences trop lourdes.','La lecture déroule le découpage en temps réel. Elle sert de répétition à la scripte comme au chef opérateur.')),
('Quand plusieurs caméras tournent ensemble',ps('Un plan se divise en sous-plans, un par caméra. Chaque opérateur reçoit alors sa propre feuille, sans les lignes des autres.','Sur le plateau, la même liste devient le script : vous notez les prises et les photos de raccord en face de chaque plan prévu.'))],
[('storyboard','valeur, angle, durée et dialogue y arrivent déjà remplis'),('conducteur-emission','la même logique pour le direct'),('feuille-de-service','les séquences réparties par journée')],tel='decoup-tel')

page('plan-de-feux','lumo','Plan de feux','Plan de feux et patch DMX : adresses, circuits, phases',
'Listez vos projecteurs, adressez-les en DMX univers par univers, répartissez la puissance sur trois phases et imprimez le patch pour le pupitreur.',
'Plan de feux, adresses DMX et puissance au même endroit','LUMO donne une adresse à chaque projecteur, répartit les circuits sur les phases et imprime la liste que l’équipe lumière emporte sur le pont.',
'lumo','Tableau des projecteurs : modèle, quantité, position, puissance, univers et adresse DMX, circuit et phase','Quatre-vingts projecteurs, 41,2 kW et quatre univers DMX.',[
('L’adressage DMX, par l’exemple',ps('Un univers DMX transporte 512 canaux. Chaque projecteur en occupe un certain nombre, selon son mode, et son adresse est celle de son premier canal.')+'<p class="calc">8 lyres de 14 canaux à partir de 301 occupent 301 à 412. Le projecteur suivant prend 413.</p>'+ps('LUMO fait ce calcul pour toute la liste et change d’univers quand le précédent est plein. Vérifiez seulement que le mode choisi sur l’appareil a bien le nombre de canaux annoncé.')),
('Compter la puissance avant d’appeler l’électricien',ps('En 230 volts, un circuit de 16 ampères fournit au plus 3 680 watts. Trois projecteurs de 1 500 watts n’y tiennent donc pas.','En triphasé, le total ne suffit pas : c’est la phase la plus chargée qui fait sauter la protection. Le bouton Équilibrer répartit les circuits, et la barre du haut affiche l’intensité de la phase la plus haute.')),
('Préparer un plan de feux',pas('<b>Reprenez les projecteurs</b> posés sur le plan de scène, ou ajoutez-les un par un depuis la liste.','<b>Notez l’usage :</b> face, contre, fond, public, effets. Le pupitreur retrouve ses groupes sans vous appeler.','<b>Ajoutez les gélatines</b> par leur référence, comme L205 pour un demi-CTO.','<b>Lancez l’adressage,</b> puis équilibrez les phases.','<b>Imprimez</b> le patch, ou exportez-le en tableau pour la console.')),
('Sur place, quatre contrôles',li('L’adresse affichée par l’appareil est celle de la feuille.','La ligne DMX se termine par un bouchon de 120 ohms.','Pas plus de 32 appareils sur une même ligne sans séparateur.','Les machines à fumée et les gradateurs ont leur propre circuit.'))],
[('plan-de-scene','les adresses et les gélatines y reviennent sur chaque projecteur'),('devis-tournage','la location de la liste lumière'),('liste-colisage','les flight cases et leur poids')],tel='lumo-tel')

page('patch-son','sono','Patch son','Patch son, plan HF et retours pour concert et plateau',
'Préparez la fiche son : entrées, micros, pieds, alimentation 48 V, fréquences HF et retours de scène, en PDF ou en tableau pour l’équipe.',
'La fiche son : entrées, liaisons HF et retours','SONO tient le patch, le plan des fréquences et les départs vers les retours dans trois vues liées. Le micro de la chanteuse n’est saisi qu’une fois.',
'sono','Patch son d’un concert : grosse caisse, caisse claire, toms, basse, claviers et voix avec leur micro, leur pied et leur boîtier de scène','Vingt-trois entrées, dix liaisons HF et six retours pour le concert d’exemple.',[
('L’ordre d’un patch n’est pas un hasard',ps('La batterie vient en premier, puis la basse, les guitares, les claviers et les voix. Cet ordre se retrouve d’une salle à l’autre, et l’ingénieur du son sait où poser les doigts sans lire.','Gardez les entrées stéréo côte à côte, gauche puis droite, et laissez quelques voies libres à la fin pour l’invité de dernière minute.')),
('Ce que contient chaque ligne',tab(('Colonne','Exemple'),('Source','Charleston'),('Micro ou boîte de direct','Neumann KM 184'),('Pied','Petit pied perche'),('Boîtier de scène','SB1-04'),('Alimentation 48 V','oui, c’est un micro statique'))+ps('L’alimentation fantôme concerne les micros statiques et les boîtes de direct actives. Un micro dynamique s’en passe, et un micro à ruban ancien peut en souffrir.')),
('Les fréquences HF, avant le jour J',ps('Chaque liaison a besoin d’une fréquence libre, assez éloignée des autres. Les canaux de la télévision numérique changent selon la ville : un plan qui marchait à Lyon ne marche pas forcément à Nantes.','SONO rappelle les bandes de 700 et 800 MHz, réservées à la téléphonie mobile et interdites aux micros. Il crée aussi les liaisons manquantes à partir du patch.')+li('Listez les micros, les ears et l’intercom ensemble : ils partagent les mêmes bandes.','Prévoyez une fréquence de secours par groupe.','Refaites un balayage sur place, public et équipes présents.')),
('Les retours, musicien par musicien',ps('Notez qui a un bain de pied et qui porte des ears, puis ce que chacun veut entendre en premier. Cette ligne, demandée la veille, fait gagner du temps aux balances.','La fiche complète sort en PDF pour la scène et en tableau pour la console.'))],
[('synoptique-video','les micros et les ears du schéma se reprennent ici'),('conducteur-emission','qui parle ou chante, et à quel moment'),('devis-tournage','le prix de location des micros et des liaisons')],tel='sono-tel')

page('liste-colisage','packingo','Liste de colisage','Liste de colisage du matériel de tournage, avec poids',
'Rangez le matériel dans des caisses, les caisses dans les véhicules, puis pointez au départ et au retour. Poids, charge utile et oublis sont signalés.',
'Chaque câble dans sa caisse, chaque caisse dans son camion','PACKINGO prépare le colisage, calcule la charge des véhicules et sert de liste de pointage au dépôt, à l’arrivée et au retour.',
'packingo','Colisage : trois caisses avec leurs dimensions, leur contenu, leur poids et leur véhicule','Huit caisses et 648 kg, dont une partie des poids reste à saisir.',[
('Ranger par usage, pas par taille',ps('Une caisse par poste se déballe une seule fois : les caméras, les optiques, les supports, la régie, le son. Quand tout ce qui sert à la caméra 1 est au même endroit, elle est prête sans traverser le plateau.','Numérotez les caisses et écrivez leur contenu sur deux faces. Celle qu’on cherche est toujours contre la cloison.')),
('La charge utile se lit sur la carte grise',ps('Un véhicule paraît vide et se trouve pourtant en surcharge. Le calcul tient en une ligne.')+'<p class="calc">Charge utile = poids maximal autorisé (F.2) moins poids à vide (G.1)</p>'+ps('Les personnes à bord comptent dedans. PACKINGO les ajoute, additionne les caisses et leur contenu, puis affiche en rouge le véhicule qui dépasse.')),
('Du matériel au camion chargé',pas('<b>Importez la liste</b> depuis le synoptique, un devis de loueur ou un tableau Excel.','<b>Vérifiez la répartition</b> proposée et déplacez les articles d’une caisse à l’autre.','<b>Consultez le pense-bête.</b> Il cite ce qui manque souvent : batteries, chargeurs, cartes, gaffer, sangles.','<b>Placez les caisses</b> dans les véhicules. La première chargée part au fond, donc sort en dernier.','<b>Créez les points de contrôle :</b> départ, arrivée, retour.')),
('Le retour compte plus que le départ',ps('C’est en fin de nuit que les choses se perdent. À chaque contrôle, un article est présent, manquant ou abîmé. Celui qui était là au départ et n’a pas été retrouvé reste signalé jusqu’à ce que quelqu’un tranche.','Avec les numéros de série, une douchette à code-barres pointe une caisse en quelques secondes. Ces numéros servent aussi à l’assurance en cas de vol.'))],
[('synoptique-video','équipements et câbles, avec leur longueur'),('sauvegarde-rushes','les disques et les cartes à ne pas oublier'),('devis-tournage','le contenu des caisses et les véhicules à louer')],tel='packingo-tel')

page('sauvegarde-rushes','backupo','Sauvegarde des rushes','Sauvegarde des rushes : calcul d’espace et copie vérifiée',
'Calculez l’espace disque de vos rushes, copiez chaque carte sur plusieurs disques avec contrôle et sachez laquelle peut être formatée.',
'Vos rushes copiés, relus et tracés','BACKUPO calcule les disques à prévoir, copie les cartes vers quatre destinations au plus et relit chaque fichier. Le journal dit quelle carte peut être formatée.',
'backupo','Tableau des caméras avec codec, résolution, débit et volume par jour, puis le total de stockage','Huit sources, 6,88 To par jour et près de 63 To avec trois copies.',[
('Combien de disques faut-il',ps('Le débit d’une caméra s’annonce en mégabits par seconde. Pour obtenir des gigaoctets par heure, multipliez-le par 0,45.')+'<p class="calc">250 Mb/s × 0,45 = 113 Go par heure, soit 394 Go pour 3 h 30 enregistrées</p>'+ps('Comptez les heures vraiment enregistrées, pas la durée de la journée. Multipliez par le nombre de copies, puis gardez une marge : un disque plein à ras bord ralentit et ne laisse aucune place à une prise de plus.')),
('La règle des trois copies',tab(('Copie','Où elle va'),('La première','sur la station, pour le montage'),('La deuxième','sur un disque qui part avec la production'),('La troisième','dans un autre lieu que les deux premières'))+ps('Trois copies dans le même camion n’en font qu’une en cas de vol. Séparez-les dès la fin de journée.')),
('Copier une carte sans doute possible',pas('<b>Protégez la carte</b> contre l’écriture dès sa sortie de la caméra.','<b>Choisissez la source et les disques.</b> La carte est lue une fois et écrite partout en même temps.','<b>Attendez la relecture.</b> Chaque copie est comparée à l’original par une empreinte numérique, le xxHash64.','<b>Ouvrez un fichier au hasard</b> et regardez-le. Une copie parfaite d’un plan raté reste un plan raté.','<b>Rendez la carte</b> seulement quand le journal l’affiche comme formatable.')+ps('La copie fonctionne dans Chrome et Edge, sur ordinateur. Rien ne part sur Internet.')),
('Ce que reçoit la postproduction',ps('Un fichier MHL accompagne chaque dossier. Les logiciels courants, comme Silverstack, Hedge ou DaVinci Resolve, savent le relire et confirmer que rien n’a changé pendant le transport.','Le rapport de journée liste les cartes, les volumes par caméra et les anomalies, à joindre au disque.'))],
[('synoptique-video','les caméras et les enregistreurs déclarés dans la régie'),('liste-colisage','les disques et les lecteurs dans la bonne caisse'),('decoupage-technique','ce que contiennent les cartes, plan par plan')],tel='backupo-tel',ex='exemple')

by={p['slug']:p for p in L}; esc=lambda s:html.escape(s,quote=True)
def guides(cur=None): return '<nav class="guides w" aria-label="Guides par outil"><h2>Guides par outil</h2><ul>'+''.join('<li><a href="'+p['slug']+'.html"'+(' aria-current="page"' if p['slug']==cur else '')+'>'+p['nom']+'</a></li>' for p in L)+'</ul></nav>'
lw,lh=Image.open(R+'xiii-logo-suite.png').size
def build(p):
    u=U+p['slug']+'.html'; w,h=Image.open(R+'presentation/'+p['img']+'.webp').size; go=p['app']+'.html#'+p['ex']
    src=''
    if p['tel']: tw,th=Image.open(R+'presentation/'+p['tel']+'.webp').size; src='<source media="(max-width:700px)" srcset="presentation/'+p['tel']+'.webp" width="%d" height="%d">'%(tw,th)
    ld={'@context':'https://schema.org','@graph':[{'@type':'BreadcrumbList','itemListElement':[{'@type':'ListItem','position':1,'name':'SUITE XIII','item':U+'decouvrir.html'},{'@type':'ListItem','position':2,'name':p['nom'],'item':u}]},{'@type':'WebPage','url':u,'name':p['titre'],'description':p['desc'],'inLanguage':'fr','primaryImageOfPage':U+'presentation/'+p['img']+'.webp'}]}
    act='<div class="act"><a class="b b1" href="'+go+'" data-in>Essayer avec un exemple</a><a class="b b2" href="'+p['app']+'.html" data-in>Commencer à vide</a></div>'
    return '''<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>'''+esc(p['titre'])+'''</title>
<meta name="theme-color" content="#161310">
<link rel="canonical" href="'''+u+'''">
<link rel="icon" href="xiii-icon-192.png">
<link rel="preload" as="font" type="font/woff" href="fonts/inter-display-500.woff" crossorigin>
<link rel="stylesheet" href="presentation/outils.css">
<script type="application/ld+json">'''+json.dumps(ld,ensure_ascii=False)+'''</script>
</head>
<body>
<a class="skip" href="#contenu">Aller au contenu</a>
<header class="w"><nav aria-label="Navigation"><a class="logo" href="decouvrir.html"><img src="xiii-logo-suite.png" alt="SUITE XIII, présentation" width="%d" height="%d"></a><a class="nl" href="decouvrir.html#etapes">Les étapes</a><a class="nl" href="decouvrir.html#outils">Les outils</a><a class="b b2" href="espace.html" data-in>Ouvrir la suite</a></nav></header>
<main id="contenu">'''%(lw,lh)+'''
<div class="w"><p class="fil"><a href="decouvrir.html">SUITE XIII</a> / '''+p['nom']+'''</p>
<div class="tete"><h1>'''+p['h1']+'''</h1><div><p class="lead">'''+p['lead']+'</p>'+act+'''</div></div>
<figure class="vue'''+(' papier' if p['pap'] else '')+'''"><div class="shot"><picture>'''+src+'<img src="presentation/'+p['img']+'.webp" alt="'+esc(p['alt'])+'" width="%d" height="%d" fetchpriority="high"></picture></div><figcaption>'%(w,h)+p['cap']+'''</figcaption></figure></div>
'''+'\n'.join('<section class="w corps"><h2>'+a+'</h2><div>'+b+'</div></section>' for a,b in p['secs'])+'''
<section class="w"><h2>Ce qui s’enchaîne ensuite</h2><div class="suite">'''+''.join('<a href="'+s+'.html"><b>'+by[s]['nom']+'</b><span>'+t[0].upper()+t[1:]+'.</span></a>' for s,t in p['rel'])+'''</div></section>
</main>
<div class="end"><div class="w"><h2>L’exemple est déjà rempli</h2><p class="lead">Ouvrez-le, modifiez-le, puis repartez de zéro avec votre projet. Il reste enregistré dans votre navigateur.</p>'''+act+'''</div></div>
'''+guides(p['slug'])+'''
<footer><div class="w"><span>SUITE XIII, développée par Matthieu Lamotte</span><a href="notes.html">Nouveautés</a><a href="bug.html">Signaler un problème</a><a href="legal.html">Informations légales</a></div></footer>
<script>document.querySelectorAll('[data-in]').forEach(function(a){a.addEventListener('click',function(){try{localStorage.setItem('xiii.vu','1');if(a.hash)localStorage.setItem('xiii.want.mob',Date.now())}catch(e){}})});</script>
</body>
</html>
'''
if __name__=='__main__':
    for p in L: open(R+p['slug']+'.html','w',encoding='utf-8').write(build(p))
    # la présentation renvoie vers ces pages
    f=R+'decouvrir.html'; s=open(f,encoding='utf-8').read(); s=re.sub(r'<nav class="guides w".*?</nav>\n?','',s,flags=re.S)
    g=re.search(r'\.guides\{.*?\n',css).group(0).strip()
    if '.guides{' not in s: s=s.replace('</style>',g+'\n</style>',1)
    s=s.replace('<footer>',guides()+'\n<footer>',1); open(f,'w',encoding='utf-8').write(s)
    W={p['slug']:re.findall(r'\w+',re.sub(r'<[^>]+>',' ',p['h1']+p['lead']+p['cap']+''.join(a+' '+b for a,b in p['secs']))) for p in L}
    from fontTools.ttLib import TTFont
    ch=set(TTFont(R+'fonts/inter-400.woff').getBestCmap())&set(TTFont(R+'fonts/inter-500.woff').getBestCmap())
    for p in L:
        t=re.sub(r'<[^>]+>','',build(p).split('<body>')[1].split('<script')[0]); mi={c for c in t if ord(c)>31 and ord(c) not in ch}
        mine=[' '.join(W[p['slug']][i:i+4]).lower() for i in range(len(W[p['slug']])-3)]; oth=set(' '.join(v[i:i+4]).lower() for k,v in W.items() if k!=p['slug'] for i in range(len(v)-3))
        print(p['slug'],len(W[p['slug']]),'mots · commun %.1f %%'%(100*sum(x in oth for x in mine)/len(mine)),'· titre',len(p['titre']),'· desc',len(p['desc']),'· glyphes manquants',mi or 0)
