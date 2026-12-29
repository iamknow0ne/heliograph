'use strict'
window.Genes=(()=>{
 const paths=[
  ['Rayonnement','#ffcf78','Couronne','Chaque impulsion charge la couronne. À pleine charge, les machines et les ateliers doublent leur débit pendant 15 s. Le capteur automatique entretient le cycle.'],
  ['Forges','#ff9a76','Réemploi','Un achat en série rend 20 % des grains. Dans Expansion, les surplus inutiles au chantier actif alimentent la ligne la plus en retard.'],
  ['Calcul','#9ecaff','Anticipation','Les automates du phare travaillent deux fois par seconde. Dans Expansion, le régulateur réévalue ses priorités chaque seconde et les ateliers les moins avancés gagnent 30 %.'],
  ['Biosphère','#88e6ad','Symbiose','Une serre et une forge voisines alimentent tout le refuge. Dans Expansion, quatre lignes de niveaux proches font croître une colonie qui amplifie la production de 60 % au maximum.']
 ].map(([name,color,major,description])=>({name,color,major,description}))
 const modes=[
  ['Éruption','Batterie','À 35 captures, la couronne restitue 30 s de grains et recharge les horloges de 15 s au lieu de doubler le débit.'],
  ['Recyclage','Séries complètes','Machines vise le meilleur gain de débit par grain parmi les séries complètes abordables. Les excédents industriels sont conservés.'],
  ['Parallèle','Arbitrage','Le phare reprend sa cadence normale. Toutes les 4 s, le laboratoire choisit le tarif et dirige le flux vers la ressource la plus éloignée de son objectif. Les quarts programmés restent prioritaires.'],
  ['Croissance','Équilibre','Urbanisme rapproche les serres des forges. Dans Expansion, les achats automatiques attendent que les quatre lignes soient au même niveau avant de lancer une nouvelle série.']
 ]
 const families=[
  [['Prisme','Chaque impulsion rapporte 35 % de grains en plus.'],['Pénombre','Sous 30 % de chaleur, les machines gagnent 25 %.'],['Focalisation','Dès 45 % de chaleur, les impulsions doublent.'],['Photosphère','Le capteur automatique charge aussi les horloges à partir du réveil de l’arche.'],['Éruption','Une surchauffe déclenche 12 s de production triple.'],['Aube permanente','Sans impulsion pendant 8 s, les machines doublent et les deux sources industrielles gagnent 35 %.'],['Étoile variable','Chaque impulsion industrielle dure 10 s de plus. À chaque 10ᵉ capture, le phare produit 2 s de grains.']],
  [['Gabarit','Les machines coûtent 12 % de moins.'],['Série courte','Les séries de machines doublent leur rendement deux achats plus tôt.'],['Scories','Les forges donnent 30 % de plaques en plus.'],['Standardisation','Les chantiers du refuge coûtent 15 % de moins.'],['Démontage','Les failles rendent deux fois plus de matériaux. La fabrique imprime 50 % plus vite.'],['Production continue','Le mandataire achète aussi les anciennes séries. Une amélioration sur trois des ateliers est gratuite.'],['Grand œuvre','Les lanceurs doublent leur débit. Les deux dernières lignes industrielles consomment 24 % de matières en moins.']],
  [['Décodeur','Chaque lecture vaut 35 % de plus.'],['Méthode','Les études coûtent 20 % de lectures en moins.'],['Parallélisme','Les études et l’achat automatique de machines sont disponibles dès le premier signal.'],['Radars','Le trajet des expéditions de l’Atlas dure deux fois moins longtemps.'],['Récursion','Deux règles industrielles supplémentaires et régulation du flux dès la ceinture.'],['Prévision','Chaque étude financée produit 12 s de grains. Les ateliers prioritaires gagnent 25 %.'],['Copie chaude','L’automate des Secteurs peut agir deux fois par tour. Les recherches industrielles rapportent aussi un niveau gratuit à la ligne la plus faible.']],
  [['Germination','Les serres produisent 40 % de réserves en plus.'],['Troc','À prix populaire, les ventes rapportent 60 % de plus.'],['Mycélium','Deux bâtiments producteurs identiques voisins gagnent 50 %.'],['Relève','Les passagers se réveillent deux fois plus vite et les équipes renforcent la puissance du refuge.'],['Adaptation','Les routes réduisent les pertes de mondes et accélèrent les ateliers de 2 % chacune.'],['Diversité','Les trois bâtiments productifs réunis multiplient le refuge par 1,5. Les quatre ateliers au même niveau gagnent 30 %.'],['Migration','Les nouveaux phares envoient une seconde équipe aux colonies. Les lignes sans priorité gagnent 20 %.']]
 ].map(a=>a.map(([name,desc])=>({name,desc})))
 const origins=[
  ['Le versant clair','Les impulsions gagnent 40 % si la chaleur reste sous 50 %.'],
  ['Baie des débris','Les cinq premières machines de chaque famille coûtent 25 % de moins.'],
  ['Le relais oublié','Les lectures doublent si la part d’écoute atteint 40 %.'],
  ['Serres de Rive','Les serres nourrissent aussi les archives. Chaque serre augmente leur débit de 12 %.'],
  ['Port franc','Au tarif rare, chaque vente rapporte le double.'],
  ['Anneau habité','Une route de l’Atlas sur deux double sa cargaison à l’arrivée.'],
  ['Voie polaire','Le refroidissement naturel est 50 % plus rapide.'],
  ['Phares jumeaux','À partir du deuxième secteur, chaque livraison offre une ration.']
 ].map(([name,desc])=>({name,desc}))
 const climates=[
  ['Soleil pulsé','En pointe de marché, les machines et la première ligne industrielle gagnent 45 %.'],
  ['Mousson','Pendant la veille, le refuge et la deuxième ligne gagnent 60 %.'],
  ['Pluie de fer','Pendant la fête, les plaques et la troisième ligne gagnent 55 %.'],
  ['Nuit bleue','Après 8 s sans impulsion, lectures et dernière ligne gagnent 45 %.'],
  ['Vents croisés','Chaque changement de marché favorise une autre ligne industrielle de 60 %. Les navettes coûtent 25 % de moins.'],
  ['Équinoxe','Quand les trois parts du flux sont égales et positives, le refuge et les quatre ateliers gagnent 25 %.']
 ].map(([name,desc])=>({name,desc}))
 const pairs=[
  [1,8,'Forge froide','Lorsque le phare reste sous 30 % de chaleur, les plaques doublent.'],
  [2,16,'Détonateur','Le capteur automatique déclenche une seconde impulsion gratuite toutes les 4 s, à 60 % de chaleur.'],
  [3,22,'Quart solaire','Les ventes populaires alimentent les horloges de 0,5 s par seconde.'],
  [9,15,'Fonderie savante','Les études recyclent leurs lectures en plaques à partir de la ceinture.'],
  [10,23,'Ateliers vivants','Après une livraison, chaque maison restitue 25 % des ressources engagées.'],
  [17,24,'Équipage augmenté','Une équipe affectée à chaque service ajoute 45 % de débit aux machines du phare.'],
  [6,12,'Usine de lumière','Les impulsions industrielles accélèrent aussi les lanceurs et doublent la capacité des sources.'],
  [13,20,'Sondes autonomes','Chaque génération rapporte un plan supplémentaire et renforce un atelier faible.'],
  [5,26,'Canopée','Sans impulsion depuis 8 s, les serres alimentent les trois services des colonies à débit double.'],
  [18,25,'Réseau distribué','Le régulateur industriel peut accélérer deux lignes en même temps.']
 ].map(([a,b,name,desc])=>({a,b,name,desc}))
 function mix(x){x=Math.imul(x^x>>>16,0x7feb352d);x=Math.imul(x^x>>>15,0x846ca68b);return (x^x>>>16)>>>0}
 function init(s){
  if(s.genes){s.genes.mode??=0;return sync(s)}
  const seed=mix(s.core.key^0x5da4c81)
  s.genes={seed,origin:seed%8,climate:mix(seed+1)%6,path:-1,picks:[],respec:1,given:0,
   resonant:paths.map((_,f)=>f*7+1+mix(seed+7+f)%6),charge:0,bloom:0,surge:0,reused:0,protocol:true,mode:0}
  sync(s)
 }
 function sync(s){
  const x=s.expansion
  if(x){
   x.freeLevels=has(s,12);x.extraRules=has(s,18);x.hotCopy=has(s,20)
   x.programs.slice(window.Expansion.programOpen(x)).forEach(p=>p.enabled=false)
  }
  s.core.flags.forEach((v,i)=>{if(v&&!window.Phare.unlocked(s,i))s.core.flags[i]=false})
 }
 const has=(s,id)=>s.genes.picks.includes(id)
 const pair=(s,i)=>has(s,pairs[i].a)&&has(s,pairs[i].b)
 const path=(s,i)=>s.genes.path===i
 const uses=(s,i)=>path(s,i)&&s.genes.protocol&&!s.core.paused
 const alternate=(s,i)=>uses(s,i)&&s.genes.mode===1
 const origin=(s,i)=>s.genes.origin===i
 const climate=(s,i)=>s.genes.climate===i
 const cost=id=>id%7>=5?2:1
 const earned=s=>s.phase?2+Math.floor(s.phase/2)+Math.min(8,Math.floor((s.expansion?.n||0)/5)):0
 const points=s=>earned(s)-sum(s.genes.picks.map(cost))
 const next=s=>earned(s)>=18?'Toutes les découvertes de ce cycle sont disponibles.':s.phase<16?'Prochain point au chapitre '+(3+2*Math.floor(s.phase/2))+'.':'Un point à chaque changement d’ère de la première galaxie.'
 const valid=id=>Number.isInteger(id)&&id>=0&&id<28
 function why(s,id){
  if(!valid(id))return 'Inconnu'
  if(has(s,id))return 'Acquis'
  const k=id%7
  if(k>=5&&has(s,k===5?id+1:id-1))return 'Branche opposée choisie'
  const parent=id-[0,1,2,2,2,2,2][k]
  if(k&&!has(s,parent))return 'Requiert '+families[Math.floor(id/7)][parent%7].name
  if(points(s)<cost(id))return 'Points insuffisants'
  return cost(id)+(cost(id)===1?' point':' points')
 }
 const can=(s,id)=>valid(id)&&/^[12] point/.test(why(s,id))
 const special=(s,f)=>s.phase>=3&&s.genes.path===-1&&Number.isInteger(f)&&f>=0&&f<4&&s.genes.picks.filter(id=>Math.floor(id/7)===f).length>=3
 const bonus=(s,id)=>s.genes.resonant.includes(id)?['Ce cycle · impulsions +20 %','Ce cycle · plaques +25 %','Ce cycle · lectures +25 %','Ce cycle · refuge +20 %'][Math.floor(id/7)]:''
 const resonance=(s,i)=>has(s,s.genes.resonant[i])
 const nextFree=s=>s.genes.given<Math.min(8,Math.floor((s.expansion?.n||0)/5))
 function act(s,str){
  if(s.pending||!s.phase)return false
  const [a,k]=str.split('-'),id=Number(k),g=s.genes
  if(a==='buy'&&can(s,id)){
   g.picks.push(id)
   remember(s,'Recherche · '+families[Math.floor(id/7)][id%7].name)
   for(let i=0;i<pairs.length;i++)if((pairs[i].a===id||pairs[i].b===id)&&pair(s,i))remember(s,'Synergie · '+pairs[i].name)
  }else if(a==='major'&&special(s,id)){
   g.path=id;g.protocol=true
   remember(s,paths[id].major+' · '+paths[id].description)
  }else if(a==='mode'&&g.path>=0&&(id===0||id===1))g.mode=id
  else if(a==='protocol'&&g.path>=0)g.protocol=!g.protocol
  else if(a==='confirm'&&g.respec&&g.picks.length){
   g.respec--;g.mode=0;g.picks=[];g.path=-1;g.charge=0;g.surge=0;g.bloom=0
   remember(s,'Le laboratoire a restitué tous tes points.')
  }else return false
  sync(s)
  return true
 }
 const even=s=>s.split[0]>0&&s.split.every(v=>v===s.split[0])
 const price=(s,i,n)=> (origin(s,1)&&n<5?.75:1)*(has(s,7)?.88:1)
 const labCost=(s,i)=>Math.ceil(labs[i][2]*(has(s,15)?.8:1))
 const raw=s=>(has(s,1)&&s.heat<30?1.25:1)*(has(s,5)&&s.since>=8?2:1)*(s.genes.surge>0?2:1)*(climate(s,0)&&mkt(s)===1?1.45:1)*(pair(s,5)&&s.core.teams.every(Boolean)?1.45:1)
 const impulseFactor=s=>(origin(s,0)&&s.heat<50?1.4:1)*(has(s,0)?1.35:1)*(has(s,2)&&s.heat>=45?2:1)*(resonance(s,0)?1.2:1)
 const read=s=>(has(s,14)?1.35:1)*(resonance(s,2)?1.25:1)*(origin(s,2)&&s.split[0]>=40?2:1)*(climate(s,3)&&s.since>=8?1.45:1)
 const trade=s=>(has(s,22)&&s.price===0?1.6:1)*(origin(s,4)&&s.price===2?2:1)
 const forge=s=>(has(s,9)?1.3:1)*(resonance(s,1)?1.25:1)*(climate(s,2)&&mkt(s)===2?1.55:1)*(pair(s,0)&&s.heat<30?2:1)
 function local(s,i){
  const a=s.horizon.sites[0]
  return (has(s,21)&&i===0?1.4:1)*(origin(s,3)&&i===2?1+.12*a.filter(k=>k===2).length:1)*
   (resonance(s,3)?1.2:1)*(climate(s,1)&&!mkt(s)?1.6:1)*(climate(s,5)&&even(s)?1.25:1)*
   (has(s,26)&&a.includes(2)&&a.includes(3)&&a.includes(4)?1.5:1)*
   (path(s,3)&&a.some((k,j)=>k===2&&neighbors[j].some(n=>a[n]===3))?1.6:1)
 }
 function capture(s){
  const g=s.genes
  if(path(s,0)&&!g.surge)g.charge=Math.min(35,g.charge+1)
  if(has(s,4)&&s.heat>=100)s.glow=Math.max(s.glow,12)
  if(has(s,6)&&s.taps%10===0)credit(s,flows(s).net*2)
 }
 function research(s,i){
  if(has(s,19))credit(s,flows(s).net*12)
  if(pair(s,3)&&s.phase>=4)s.a[3]+=labCost(s,i)*.1
 }
 function industry(s,m){
  const x=s.expansion,g=s.genes
  if(g.surge>0)for(let i=0;i<4;i++)m[i]*=2
  if(climate(s,0)&&mkt(s)===1)m[0]*=1.45
  if(climate(s,1)&&!mkt(s))m[1]*=1.6
  if(climate(s,2)&&mkt(s)===2)m[2]*=1.55
  if(climate(s,3)&&s.since>=8)m[3]*=1.45
  if(climate(s,4))m[Math.floor((s.time+s.market)/40)%4]*=1.6
  if((has(s,5)&&s.since>=8)||(pair(s,6)&&x.pulse))for(let i=0;i<2;i++)m[i]*=x.pulse&&pair(s,6)?2:1.35
  const lo=Math.min(...x.lvl),hi=Math.max(...x.lvl)
  for(let i=0;i<4;i++){
   if(uses(s,2)&&x.lvl[i]===lo)m[i]*=1.3
   if(path(s,3))m[i]*=1+g.bloom*.006
   if(has(s,25))m[i]*=1+.02*routes(s)
   if(has(s,26)&&lo===hi)m[i]*=1.3
   if(has(s,27)&&x.focus!==i)m[i]*=1.2
   if(has(s,19)&&x.focus===i)m[i]*=1.25
   if(pair(s,9)&&x.auto[2]&&i===(x.focus+1)%4&&x.focus>=0&&!s.core.paused)m[i]*=1.25
   if(climate(s,5)&&even(s))m[i]*=1.25
  }
 }
 function improve(s){
  const x=s.expansion
  if(!x||!window.Expansion.on(s))return
  const i=x.lvl.indexOf(Math.min(...x.lvl))
  if(x.lvl[i]<window.Expansion.cap(x))x.lvl[i]++
 }
 // Compare completion times at a common share. Never overwrite a shift.
 function arbitrate(s){
  if(s.phase<3||s.phase>=14&&s.horizon.calendar[mkt(s)])return
  const splits=s.phase>=4?[15,20,15]:[15,20,0],target=needs(s)
  s.split=splits
  let best=-1
  for(let i=0;i<3;i++){
   s.price=i
   const income=flows(s).income
   if(income>best){best=income;s.genes.tariff=i}
  }
  s.price=s.genes.tariff
  const f=flows(s)
  const eta=[f.reads,Math.max(.001,f.income-f.burn),f.plates].map((rate,i)=>
   splits[i]?Math.max(0,target[i+1]-s.a[i+1])/Math.max(.001,rate):0)
  const k=eta.indexOf(Math.max(...eta))
  if(eta[k]>0){
   if(k===2&&f.income<f.burn*2)splits[1]+=10
   splits[k]+=70-sum(splits)
  }
 }
 function tick(s){
  const g=s.genes,c=s.core,x=s.expansion
  if(nextFree(s)){g.given++;g.respec++}
  if(g.surge>0)g.surge--
  if(uses(s,0)&&g.charge>=35&&!g.surge){
   g.charge=0
   if(alternate(s,0)){credit(s,flows(s).net*30);c.bank=Math.min(300,c.bank+15)}
   else g.surge=15
  }
  if(alternate(s,2)&&Math.floor(s.time+.00001)%4===0)arbitrate(s)
  if(c.paused)return
  if(s.phase>=9&&has(s,3)&&c.flags[0])c.bank=Math.min(300,c.bank+.35)
  if(s.phase>=3&&pair(s,2)&&s.price===0&&s.split[1]>0)c.bank=Math.min(300,c.bank+.5)
  if(pair(s,1)&&c.flags[0]&&Math.floor(s.time+.00001)%4===0){
   const before=s.heat;s.heat=60;credit(s,impulse(s));s.heat=before
  }
  if(!x||!window.Expansion.on(s))return
  if(uses(s,3)){
   const even=Math.max(...x.lvl)-Math.min(...x.lvl)<=1
   g.bloom=clamp(g.bloom+(even?1:-2),0,100)
  }
  if(uses(s,1)&&!g.mode&&x.active>=0){
   const order=x.orders[x.active],paid=x.delivered[x.active]
   const dest=window.Expansion.priority(s)
   if(dest>=0)for(let i=0;i<4;i++){
    if(i===dest||paid[i]<order[i]||x.bin[i]<=0)continue
    const n=Math.min(x.bin[i]*.05,Math.max(0,order[dest]-paid[dest]-x.bin[dest]))
    x.bin[i]-=n;x.bin[dest]+=.45*n;g.reused+=.45*n
   }
  }
 }
 return {init,modes,alternate,paths,families,origins,climates,pairs,bonus,cost,why,can,points,earned,next,special,has,pair,path,uses,origin,climate,act,raw,price,impulseFactor,forge,read,trade,local,capture,labCost,research,tick,industry,improve}
})();
const Gene=window.Genes;
