'use strict';
// Narrative layer. Entries are indexed by the existing chapter, choice and
// expedition IDs. Save files only hold the decisions, never these HTML strings.
window.Recit=(()=>{
 const story=[
 // Chapter, transition, scene, live transmission, fallback hint
 ['Le point','Rétablir la liaison',
  'Une suite de lueurs traverse la vitre. Trois éclats, une pause, deux éclats. Le motif se répète.',
  'Trois éclats, une pause, deux éclats. Quelqu’un insiste.',
  'Maintiens Capter pour recueillir de la lumière. Une voile en captera toute seule.'],
 ['Le fil','Localiser l’appel',
  '« Ici Alma, opératrice de la tour sud. Héliographe, tu me reçois ? » Tu reconnais enfin ton nom. Tu es l’intelligence du phare en orbite au-dessus de la ville de Rive. Une panne a coupé le réseau. Alma t’appelle avec sa lampe de poche.',
  'Alma a réveillé ton phare. Sa lampe reste ton seul repère au sol.',
  'Achète des relais dans Machines pour retrouver la tour sud.'],
 ['La distance','Décoder le message',
  '« On n’a plus de courant à Rive. Et depuis la panne, plus un mot du convoi de ma sœur. » Le signal d’Alma porte un second message, trop faible pour que tu le comprennes. Ta lentille peut séparer les deux voix.',
  'Alma a perdu le contact avec le convoi. Une voix se mêle à la sienne.',
  'Garde une part du flux à l’écoute. Les lectures permettent de financer les études.'],
 ['La ville de nuit','Rallumer le quai',
  'Le message vient du vaisseau de tête, l’Aube. « Ici Inès, navigatrice. On a perdu le phare. » L’enregistrement s’arrête là. Pour dater l’appel, Alma doit lire les registres du port. Tu peux enfin alimenter les trois quartiers de Rive.',
  'Inès, la sœur d’Alma, navigue à bord de l’Aube. Son appel est enregistré au port.',
  'Alimente la ville. Elle paie en crédits la lumière qu’elle reçoit.'],
 ['La ceinture','Réparer l’anneau',
  'Les registres indiquent une destination, la ceinture de miroirs qui concentrait le soleil sur ta lentille. Une section entière manque. Depuis le quai, Alma voit les débris passer au-dessus de la ville. Il faut refabriquer les plaques du miroir.',
  'La ceinture est brisée. Sans ses miroirs, ton faisceau ne peut atteindre l’Aube.',
  'Dans Flux, alimente la ville et la forge. La forge dépense des crédits pour fabriquer des plaques.'],
 ['La chambre ardente','Orienter les miroirs',
  'Alma entend le premier moteur de l’anneau repartir. Puis la forge réclame toute la puissance du port. « Je peux faire tourner les ateliers à plein régime ou laisser les quais éclairés pour les familles qui attendent. À toi de décider. »',
  'Les miroirs tournent à nouveau. Il reste à chercher la trajectoire du convoi.',
  'Les archives du refuge transforment tes lectures en indices pour le chantier.'],
 ['Les autres soleils','Croiser les relevés',
  'Sept reflets apparaissent. Ce sont les phares voisins, chacun autour d’un autre soleil. Deux angles de vue suffiraient pour retrouver le cap de l’Aube. Tes balises peuvent transporter les relevés jusqu’à Rive.',
  'Deux phares voisins peuvent retrouver le cap de l’Aube.',
  'Dans Atlas, lance deux expéditions vers des destinations différentes. Chaque départ coûte des plaques.'],
 ['La mer de phares','Suivre la réponse',
  'Les relevés se croisent près d’un disque noir. Le convoi a coupé ses moteurs pour éviter d’y tomber. « J’ai laissé les feux de position », dit Inès dans un message haché. Les équipages des mondes voisins se proposent de relayer sa voix.',
  'L’Aube dérive près d’un trou noir. Ses feux de position brillent encore.',
  'Dans Atlas, équilibre exploration et construction. La garde protège le réseau des tempêtes.'],
 ['La première seconde','Guider les secours',
  'Chaque phare a gardé en mémoire la première seconde de la panne. En alignant les enregistrements, tu retrouves les coordonnées exactes du convoi. Alma te tend le code de sa lampe. Trois éclats, une pause, deux éclats.',
  'Tu as les coordonnées du convoi. Inès doit reconnaître le signal des secours.',
  'Termine les préparatifs du chantier pour envoyer un signal au convoi.'],
 ['Les naufragés','Embarquer les survivants',
  '« Alma ? Je reconnaîtrais ta lampe entre mille. » Inès ouvre le sas de l’Aube. Autour d’elle, des cabines de sommeil dérivent entre les épaves. Les sentinelles de secours ne reconnaissent plus les codes du port. Il faut dégager un passage pour les remorqueurs.',
  'Inès est en vie. Les remorqueurs cherchent les cabines des autres passagers.',
  'Réveille les passagers et forme les équipages. Dans Secteurs, franchis les défenses du convoi.'],
 ['Les jardins de verre','Ouvrir les serres',
  'Le premier enfant réveillé s’appelle Noé. Dans sa poche, Inès trouve une poignée de graines de haricot. Les cuves du bord ne nourriront pas tout le monde jusqu’au retour. Les Jardiniers proposent de convertir les verrières en serres.',
  'Les passagers se réveillent. Les Jardiniers sèment sous les verrières de l’Aube.',
  'Profite de la saison des semis. Les serres produisent deux fois plus, les forges tournent à 70 %.'],
 ['La marée noire','Contourner le disque',
  'Inès déploie les voiles pour contourner le trou noir. À chaque tour, le disque de poussière coupe le soleil. Les ateliers devront se relayer pendant les éclipses. Une sonde oubliée sur place émet encore.',
  'Le disque fait de l’ombre aux ateliers. La sonde a enregistré la panne.',
  'Dans Chantier, repère la ressource favorisée par la marée pour choisir les livraisons.'],
 ['Le parlement','Ratifier le pacte',
  'Une voix de plus réclame des vivres, puis dix, puis cent. Les appels viennent de colonies privées de phare depuis la panne. Les Jardiniers, les Chantiers et les Veilleurs siègent ensemble pour décider qui aider en premier. Alma te donne une voix au conseil.',
  'Les colonies isolées demandent de l’aide. Le conseil de Rive attend ton vote.',
  'Dans Chantier, élis une maison. Elle produira davantage au détriment d’une autre.'],
 ['Les failles','Recoller les messages',
  'Alma compte deux fois chaque appel. Inès retrouve même son propre message de détresse, daté du lendemain. Près du trou noir, les horloges ont pris du retard. Les balises ont transmis plusieurs copies des mêmes appels. Tes vieilles machines peuvent servir à comparer les enregistrements.',
  'Les horloges divergent. Un même appel figure plusieurs fois dans les registres.',
  'Dans Chantier, démonte des machines pour réparer les failles de synchronisation.'],
 ['L’horloge','Synchroniser les aiguilles',
  'La sonde montre ce qui a causé la panne. Les ordres des phares arrivaient dans le désordre. Chaque relais croyait le précédent hors service et basculait sur sa réserve, jusqu’à épuisement. Inès propose de donner la même heure aux convois et de planifier les quarts.',
  'Les horloges ont provoqué la panne. Les équipages proposent un horaire commun.',
  'Dans Flux, règle les curseurs puis enregistre des consignes pour au moins deux quarts.'],
 ['Les jumeaux','Raccorder les soleils',
  'À l’heure convenue, deux soleils envoient le même signal. La colonie de l’autre côté du disque a survécu. Ses habitants offrent un second port. Si Rive venait à perdre le contact, cette cité jumelle pourrait guider les convois.',
  'Un second port peut prendre le relais de Rive. Les deux cités partageront leurs stocks.',
  'Dans Refuge, construis huit bâtiments dans la cité jumelle ou copie le plan du refuge.'],
 ['Les constellations perdues','Tracer la route du retour',
  'La carte de Rive s’arrête au bord du disque. Noé a dessiné sur son carnet les étoiles qu’il voyait par le hublot avant chaque escale. Inès reconnaît la Lyre et le Cygne. En suivant ses dessins à rebours, elle retrouve le chemin du port.',
  'Les dessins de Noé montrent le chemin du retour. Il reste à baliser le dernier passage.',
  'Ouvre le dernier secteur et termine les relevés du chantier.'],
 ['La dernière fenêtre','Ouvrir la fenêtre',
  'L’Aube accoste à Rive. Alma pose sa lampe contre la vitre du sas. De l’autre côté, Inès répond avec la sienne. Trois éclats, une pause, deux éclats. Noé est le dernier passager à quitter le bord. Il demande qui guidera les autres colonies si ton phare s’éteint de nouveau.',
  'Le convoi est rentré. Les autres colonies dépendent encore de ta lumière.',
  'Achève le chantier et prépare des phares autonomes pour les colonies isolées.']
 ]
 story.forEach((entry,i)=>chapters[i].splice(0,3,...entry.slice(0,3)))
 // These lines are tied to the cumulative quantity, not the current chapter.
 // A player can hold a chapter indefinitely, so keep the lines spoiler-free.
 const flashes=[
  'Un éclat. La vitre a retenu un grain de lumière.',
  'Trois éclats. Puis une pause.',
  'Encore deux. Le signal recommence.',
  'Une voile tendue devant la vitre recueille la lumière toute seule.',
  'Le même motif revient. Avec plus de lumière, tu pourras répondre.',
  'La lampe clignote depuis le sol.',
  'Le deuxième signal arrive avec un léger retard.',
  'Une ligne de fenêtres s’allume près de l’eau.',
  'Un reflet traverse la lentille.',
  'Un moteur s’éveille, puis un autre.',
  'La lumière franchit l’orbite de Rive.',
  'Une rangée de points apparaît sur la carte.',
  'Trois éclats, une pause, deux éclats. Le message a fait le voyage.'
 ]
 messages.forEach((row,i)=>{row[1]=flashes[i]})
 const decisions=[
  ['Éteindre les rues pour la nuit','Dans le noir, les guetteurs de Rive distinguent les feux de l’Aube. Alma leur confie sa longue-vue.'],
  ['Garder les fenêtres allumées','Rive tout entière devient un repère. « On vous voit depuis la passerelle », répond Inès.'],
  ['Renvoyer le code de la lampe','Une impulsion traverse les relais. Un instant plus tard, l’Aube répond avec le code des deux sœurs.'],
  ['Fonder de nouveaux ports','À chaque escale, des familles choisissent de rester pour ouvrir un port. Noé emporte les premières graines récoltées à bord.'],
  ['Former des gardiens de phare','Alma confie sa lampe à la première relève. Dès ce soir, quelqu’un veillera dans chaque tour.'],
  ['Partager les plans du phare','Inès diffuse tes plans. La première réponse est un dessin de Noé. Il a ajouté un hublot assez bas pour les enfants.']
 ]
 decisions.forEach((d,i)=>endings[i].splice(0,2,...d))
 endings[2][2]='La première réussite de chaque expérience du cycle rapporte un éclat supplémentaire.'
 // Both options have the same material effects as before. Resolve the meaning
 // of duplicated distress calls, and let Noé go home in either ending.
 offers[4][0]='Les copies des appels'
 offers[4][1]='Effacer les doublons'
 offers[4][3]='Conserver les archives'
 offers[8][0]='Qui dessinera les prochains phares ?'
 offers[8][1]='Inviter Noé à l’atelier'
 offers[8][3]='Enregistrer tes propres plans'
 const crossing='Inès attend un repère pour les remorqueurs. Comment signaler la présence de Rive au convoi ? Les archives garderont cet enseignement pour les prochains cycles.'
 const ending='Les deux sœurs sont réunies. Depuis la tour sud, Alma compte les colonies encore isolées. Quelle aide vas-tu leur envoyer ? Ce choix restera dans les archives des prochains cycles.'
 // Early expeditions can run alongside the rescue. Only mention the homecoming
 // once we know the player has passed the final window (more than six stops).
 const logbook={
  0:['Les archipels','Les pilotes appellent « archipels » les groupes de colonies qui partagent un même signal. Choisis une route. À chaque escale, rends service aux habitants et installe une station.'],
  1:['La première station','Alma vient de capter les ondes de ta station. Même en ton absence, elles alimentent les machines du bord. Utilise-les pour préparer la prochaine mission.'],
  2:['Les astres masqués','Certains gardiens exigent un duel avant d’ouvrir leur port. Choisis les cartes de ton équipage et surveille le prochain coup adverse.'],
  3:['Le pavillon','Trois maisons se partagent les routes. En confiant un sauvetage à l’une d’elles, tu gagnes sa confiance. Chaque décision modifie les prochaines destinations.'],
  5:['Sous la croûte','Des colonies manquent de cristaux pour alimenter leur station. Sonde le sous-sol, puis creuse en suivant les indices.'],
  7:['La jointure','« On vous entend à Rive. Maintenant, essayez de vous parler entre vous. » Après la huitième escale, relie les stations de cette mer pour les rendre autonomes.'],
  8:['La deuxième mer','Première nuit sans appel de détresse. Le réseau local tient. Chaque mer a sa propre marée, une règle qui modifie tes gains. Accepte un pacte pour améliorer le grand phare.'],
  12:['Les trois maisons','Les Jardiniers, les Pilotes et les Veilleurs ouvrent leurs équipages aux alliés. Quatre voix dans une maison te donnent un soutien sur ses routes. Tu gardes la moitié des voix après chaque jointure.'],
  16:['Le pari de verre','Dans les ports, on parie sur tes exploits. Mise deux nacres sur ton prochain score. Si tu réussis, tu en empoches quatre ou huit.'],
  24:['Les capitaines','Inès t’envoie ses meilleurs élèves. Recrute jusqu’à deux capitaines et choisis qui commandera la mission. Le capitaine actif progresse dans sa spécialité.'],
  32:['Les automates','Noé a trouvé un robot d’entretien dans un ancien hangar. Les mêmes machines attendent dans les ruines des colonies. Programme leur trajet de balise en balise.'],
  40:['La banque de nuit','Des armateurs te proposent neuf nacres aujourd’hui contre douze plus tard. Ils se rembourseront sur tes prochaines escales.'],
  48:['La relève des stations','Les maisons acceptent de se transmettre les postes. Change la famille d’une station pour la rapprocher de ses voisines.'],
  56:['La traversée double','Pour la première fois, deux colonies demandent un seul équipage. Enchaîne deux missions. Le nombre d’étoiles de la première fixe ton soutien pour la seconde.'],
  64:['Les ambassades','Après des années de silence, les archives des colonies se contredisent. Interroge les témoins pour reconstituer les faits.'],
  72:['La résonance','Deux objets rangés côte à côte se mettent à vibrer. Accorde-les pour obtenir le soutien d’une maison jusqu’à la fin de la mer.'],
  80:['Les passeurs','Les passeurs connaissent les raccourcis entre les ports. Pour quatre nacres, choisis directement la discipline de ta prochaine escale.'],
  88:['Les voiles','Inès fait démonter une partie des capteurs pour en tirer des voiles. Sacrifie une étoile de station pour renforcer ta prochaine mission de même famille.'],
  96:['L’athanor','Les alchimistes recyclent les débris des anciens phares. Fusionne les matériaux pour entretenir la réaction.'],
  104:['La transmission','Inès ouvre une école de navigation. Ton capitaine actif peut transmettre deux points d’expérience à son collègue.'],
  112:['Les plans de montage','Noé sait désormais dessiner une station pièce par pièce. Emporte une copie en cale et déploie-la sur une autre station, même dans la mer suivante.'],
  120:['Les délégués','Le conseil de Rive autorise les délégations. Transfère trois voix d’une maison à la suivante.'],
  128:['Les prévisions','Les relevés des premières mers permettent de choisir la prochaine marée. À la jointure, décide des conditions de la traversée.'],
  144:['Le relais à trois','Les trois maisons ont enfin adopté le même code. À la jointure, chaque suite de trois stations de familles distinctes vaut deux points de plus.'],
  159:['Une lumière au loin','Alma éteint sa lampe. Les vingt mers continuent de communiquer sans elle. Puis, au-delà de la dernière colonie, trois éclats, une pause, deux éclats. Après la jointure, choisis la règle du prochain ciel.']
 }
 for(const entry of window.Voyage?.chaptersAt||[]){
  if(logbook[entry[0]])entry.splice(1,2,...logbook[entry[0]])
 }
 const openSea=s=>s.phase===17&&s.depth>0
 const summary=s=>{
  if(openSea(s))return 'L’Aube est à quai. Les colonies prennent à leur tour la relève du phare.'
  if(!s.phase&&s.total<3)return 'Une lumière clignote derrière la vitre.'
  return story[s.phase][3]
 }
 function goal(s){
  const p=s.phase,h=s.horizon
  if(!p&&ready(s))return 'Rétablis la liaison pour identifier le signal.'
  if(!p&&s.counts[0])return 'Les voiles travaillent seules. Accumule assez de grains pour rétablir la liaison.'
  if(openSea(s)&&s.core?.generations>=3)return 'Ouvre Expansion pour poursuivre la campagne. Chaque liaison des Colonies accélère la production.'
  if(openSea(s))return 'Fabrique trois générations de phares pour ouvrir les ports orbitaux.'
  if(p===8&&s.depth)return 'Poursuis vers les naufragés pour rejoindre le convoi.'
  const quota=s.core&&window.Phare?.quota(s)[0]
  if(quota&&quota[0]<quota[1]){
   if(p<=5)return 'Répartis la puissance entre les quartiers puis rétablis le courant dès qu’une ligne est chargée.'
   if(p<=8)return routes(s)<quota[1]?'Ouvre une route supplémentaire dans Atlas pour installer une balise.':'Allume une balise sur une route de l’Atlas qui en est encore dépourvue.'
   if(p<=12)return 'Affecte les passagers réveillés aux équipes de l’arche. Les soignants accélèrent les réveils.'
   return 'Aligne les trois aiguilles sur le repère lumineux et valide le rendez-vous.'
  }
  if(p>=3&&!h.sites[0].includes(2)&&!h.deliveries)return 'Dans Refuge, pose une serre près du cœur pour nourrir les habitants.'
  if(p>=13&&h.echoes<[1,2,3,5,7][p-13])return story[13][4]
  if(p===14&&h.calendar.filter(Boolean).length<2)return story[14][4]
  if(p===15&&h.sites[1].filter(k=>k&&k!==6).length<8)return story[15][4]
  if(p===12&&h.law<0)return story[12][4]
  if(p===6&&routes(s)<2)return story[6][4]
  if(p===2&&!s.tech.length)return story[2][4]
  if(p>=9&&(s.mapRun?.cleared||0)<requiredSectors(s))return 'Dans Secteurs, franchis les défenses et bats le gardien pour ouvrir le passage.'
  if(p>=3&&h.deliveries<projects[p].length)return 'Dans Chantier, choisis une maison pour la livraison « '+projects[p][h.deliveries]+' ».'
  if(p>0&&ready(s))return 'Tout est prêt. Tu peux choisir « '+chapters[p][1]+' ».'
  if(p>=2){
   const f=needs(s).findIndex((n,i)=>s.a[i]<n)
   if(f>=0)return [
    'Renforce tes machines pour capter les grains qui manquent.',
    'Dans Flux, augmente l’écoute pour obtenir des lectures.',
    'Dans Flux, vends plus de lumière à la ville pour gagner des crédits.',
    'Dans Flux, alimente la ville et la forge pour fabriquer des plaques.',
    p===6?'Lance une expédition dans Atlas pour relier davantage de mondes.':'Dans Atlas, renforce l’exploration et la construction sans négliger la garde.'
   ][f]
  }
  return story[p][4]
 }
 const lexicon=[
  [0,'Grains','La lumière que tu captes se mesure en grains. Dépense-les pour agrandir ton installation ou garde-les pour la prochaine étape.'],
  [1,'Héliographe','Tu es l’intelligence qui dirige le phare orbital de Rive. Alma, à la tour sud, a rétabli ta liaison avec le sol.'],
  [1,'Cycles et éclats','Le phare conserve des fragments de mémoire. À la renaissance, il reconstruit une nouvelle tentative à partir de ces archives. Les éclats financent des améliorations permanentes.'],
  [2,'L’Aube','Le vaisseau de tête du convoi. Inès, la sœur d’Alma, est sa navigatrice.'],
  [2,'Flux et lectures','Le flux est la lumière que produisent tes machines. L’écoute en convertit une part en données, les lectures. Elles financent les études.'],
  [2,'Archipels','Ces groupes de colonies communiquent par des stations. Les premières missions sont facultatives. La portée du phare augmente au fil des chapitres.'],
  [3,'Refuge et chantier','Les habitants de Rive préparent les secours. Construis dans Refuge pour produire des ressources. Dans Chantier, les maisons les utilisent pour réaliser les travaux.'],
  [4,'Crédits et plaques','La ville paie en crédits la lumière que tu lui fournis. La forge dépense ces crédits pour produire des plaques. Les forges du refuge en font des alliages.'],
  [5,'Indices','Les archives du refuge analysent les lectures pour produire des indices. Les Veilleurs les utilisent au chantier.'],
  [6,'Mondes','Le nombre de mondes mesure la portée du réseau. Les routes de l’Atlas l’étendent. Tu conserves ces connexions en passant au chapitre suivant.'],
  [9,'Secteurs','Les sentinelles du convoi défendent les huit secteurs du trajet. Vaincre leur gardien libère le passage et réduit le coût des livraisons.'],
  [13,'Failles','Près du trou noir, les balises ont transmis des copies décalées des mêmes appels. Démonter d’anciennes machines fournit des pièces pour recaler le réseau.'],
  [14,'Quarts','Les trois périodes de service se succèdent. Dans Flux, programme une répartition de la production et un tarif pour chaque quart.']
 ]
 function consequence(s,i){
  const h=s.horizon
  if(i===1&&s.pulseMode&&!h.shortcut)return s.pulseMode==='call'?'Tu as répondu à Alma. Les impulsions sont doublées.':'Tu as gardé le silence pour écouter. Les machines gagnent 50 %.'
  if(i===5&&!h.shortcut&&!(s.phase===5&&s.pending==='city'))return s.rankForge?'Tu as donné la priorité à la forge. Elle produit deux fois plus de plaques.':'Tu as maintenu la lumière sur les quais. La ville t’a donné cinq éclats.'
  if(i===8&&h.crossing!=null)return endings[h.crossing][0]+' · '+endings[h.crossing][2]
  if(i>=9){
   const pick=h.chosen[i-9]
   if(pick===0||pick===1)return offers[i-9][1+2*pick]+' · '+offers[i-9][2+2*pick]
  }
  return ''
 }
 function journal(s){
  const p=s.phase
  const scene=i=>{
   const note=consequence(s,i)
   return '<p>'+story[i][2]+'</p>'+(note?'<p><b>'+note+'</b></p>':'')
  }
  const sea=openSea(s)
  const title=sea?'Les archipels':chapters[p][0]
  const current=sea?'<p>'+summary(s)+'</p>'+(s.ending>=3?'<p><b>'+endings[s.ending][0]+'</b> · '+endings[s.ending][1]+'</p>':''):scene(p)
  let html='<div class="recit"><h2>'+title+'</h2>'+current+'<p class="amber">'+goal(s)+'</p>'
  if(p>0){
   html+='<details><summary>Depuis le réveil du phare</summary>'
   if(s.horizon.shortcut)html+='<p>Tu as repris en cours de route. Les archives résument les étapes précédentes.</p>'
   for(let i=0;i<p+Number(sea);i++)html+='<h3>'+(i+1)+' · '+chapters[i][0]+'</h3>'+scene(i)
   html+='</details>'
  }
  html+='<details><summary>Repères et ressources</summary>'
  for(const [level,k,d] of lexicon)if(level<=p)html+='<p><b>'+k+'</b> · '+d+'</p>'
  if(sea)html+='<p><b>Fabrique</b> · Deux verres donnent une pièce. Deux pièces donnent un phare. Chaque lancement équipe une autre région et te laisse un plan. À la troisième génération, les colonies peuvent fabriquer et entretenir leur réseau.</p><p><b>Décalage</b> · Chaque contrat accompli à l’atelier repousse la portée du réseau, donne quatre machines Horizon et deux éclats. Les escales continuent en parallèle.</p><p><b>Jointure</b> · Huit escales forment une mer. Relie leurs stations pour passer à la mer suivante. Vingt mers forment un ciel.</p>'
  return html+'</details></div>'
 }
 return {summary,goal,journal,crossing,ending}
})()
