'use strict';
// The five scales share a single economy. Earlier facilities keep running as
// the player moves to the next control room.
window.Phare=(()=>{
 const stages=['Lentille','Réseau urbain','Constellation','Arche','Synchronisation','Fabrique','Colonies autonomes']
 const free=s=>s.phase===17&&s.depth>0
 const stage=s=>free(s)?(s.core.generations>=3?6:5):s.phase>=13?4:s.phase>=9?3:s.phase>=6?2:s.phase>=3?1:0
 const block=['Port','Hôpital','Atelier'],jobs=['Mécaniciens','Soignants','Cartographes'],line=['Collecteurs','Imprimantes','Lanceurs']
 const provinces=['Rive','Cap d’Inès','Les Jardins']
 const fields=['Fonderies','Écoles','Observatoires']
 const price=(c,i)=>Math.ceil(12*1.52**c.far.levels[i])
 const networkRates=(c,s)=>{
  const a=c.far
  return a.workers.map((x,i)=>(s&&s.since>=8&&Gene.pair(s,8)?2:1)*(x+(a.special===i?2:0))*(1+a.levels[(i+2)%3]*.28)*(a.boost===i?1.7:1))
 }
 const targetCost=c=>c.far.sites.map((_,i)=>Math.ceil(35*(1+(c.far.epoch%8)*.16)*(1+(c.far.favored===i?.6:0))))
 function connect(c){
  const a=c.far,cost=targetCost(c)
  if(cost.some((x,i)=>a.sites[i]<x))return false
  a.sites=a.sites.map((x,i)=>x-cost[i])
  a.epoch++;a.favored=(c.key%3+Math.floor(a.epoch/3)+a.epoch)%3
  if(a.epoch%8===0){a.special=a.boost;a.workers[a.boost]++}
  c.revision++
  return true
 }
 const clocks=['Ville','Arche','Relais']
 const policies=[
  [1,'Capteur','Déclencher une impulsion par seconde sous 50 % de chaleur.'],
  [2,'Études','Lancer l’étude accessible la moins chère. Préserver les lectures du passage après la première.'],
  [3,'Machines','Acheter une série avec le budget choisi. La recherche Mandataire double la cadence.'],
  [4,'Distribution','Envoyer le courant aux quartiers à restaurer puis équilibrer les lignes.'],
  [4,'Urbanisme','Construire dans les cases vides du refuge et de sa jumelle. Aucun bâtiment remplacé.'],
  [5,'Livraisons','Honorer les commandes en évitant les surcoûts des maisons.'],
  [6,'Navigation','Ouvrir les sept routes de l’Atlas. Réserver les plaques du passage après deux routes.'],
  [7,'Escorte','Adapter la garde de la flotte aux tempêtes et répartir le reste entre éclaireurs et bâtisseurs.'],
  [8,'Balises','Allumer les relais accessibles puis améliorer les plus faibles.'],
  [10,'Équipages','Affecter les équipes disponibles au service le moins fourni.'],
  [9,'Secteurs','Piloter la flotte jusqu’au gardien requis, négocier et combattre.'],
  [12,'Régulateur','Diriger le flux vers les stocks en retard. Respecter les quarts programmés.'],
  [14,'Horloger','Régler les cadrans et valider les rendez-vous de ce chapitre.'],
  [15,'Failles','Recycler d’anciennes machines pour les seules failles requises.'],
  [18,'Chaîne','Acheter les machines de la fabrique selon la priorité choisie.'],
  [18,'Ensemencement','Lancer les générations complètes. Garder la doctrine choisie.'],
  [18,'Contrats','Payer les décalages de l’atelier dès que possible.'],
  [18,'Intendance','Acheter les turbines et les renforts avec les ondes entre deux missions.'],
  [19,'Relève','Envoyer les nouveaux phares vers le service disposant du moins d’équipes.'],
  [19,'Colonies','Relier les colonies dès que les trois services sont prêts.'],
  [19,'Plans','Améliorer automatiquement le poste de la fabrique qui a le moins de plans.']
 ]
 const unlocked=(s,k)=>((k===1||k===2)&&s.phase>=1&&Gene.has(s,16)||k===11&&s.phase>=4&&Gene.has(s,18))?true:policies[k][0]===19?stage(s)===6:policies[k][0]===18?free(s):s.phase>=policies[k][0]
 function init(s,legacy=false){
  if(s.core)return
  const key=s.voyage?.seed??s.seed
  s.core={key,power:[2,2,2],charge:[0,0,0],restored:[false,false,false],
   nodes:Array(7).fill(0),radio:12,wake:0,teams:[0,0,0],
   clocks:[2,4,0],target:3,sync:0,aligned:-1,bank:0,
   generations:0,units:[1,0,0],stock:[0,0,0],plans:[0,0,0],design:0,allocation:0,blueprints:0,
   far:{sites:[0,0,0],levels:[0,0,0],workers:[0,0,0],epoch:0,favored:key%3,boost:0,special:-1},
   flags:policies.map(()=>false),count:policies.map(()=>0),clock:0,budget:1,paused:false,revision:0,history:[],legacy:legacy?s.phase:-1}
  if(legacy)restore(s)
 }
 // Existing saves keep their current chapter, including any passage already paid for.
 function restore(s){
  const c=s.core,p=s.phase
  for(let i=0;i<Math.min(3,p-2);i++){c.charge[i]=load[i];c.restored[i]=true}
  if(p>=6)for(let i=0;i<7;i++)c.nodes[i]=s.routes[i]?1:0
  if(p>=9){c.wake=Math.min(18,3*(p-8));c.teams.fill(Math.floor(c.wake/3))}
  if(p>=13)c.sync=p-12
  c.legacy=p
 }
 const load=[36,95,165]
 const capacity=c=>6+2*sum(c.restored)
 const balance=c=>Array.from({length:3},(_,i)=>Math.floor(capacity(c)/3)+(i<capacity(c)%3?1:0))
 const links=c=>c.nodes.filter((x,i)=>x&&c.nodes[(i+1)%7]).length
 const live=c=>c.nodes.filter(Boolean).length
 const nodePrice=(c,i)=>Math.ceil(12*2.35**c.nodes[i])
 const radioRate=s=>(.52+routes(s)*.17+links(s.core)*.22)*(1+s.core.teams[2]*.12)
 const beds=s=>6+sectorCount(s)*3
 const awake=c=>Math.floor(c.wake)-sum(c.teams)
 const medicine=s=>(Gene.has(s,24)?.28:.14)*(1+.14*s.core.teams[1]+.045*s.core.power[1]+.04*sum(s.core.nodes))
 const maxSync=s=>Math.max(0,s.phase-12)
 function setDials(s){
  const c=s.core,k=(c.key%997+c.sync*31+s.phase*7)%997
  c.target=k%12
  c.clocks=[1,3,7].map((x,i)=>(c.target+1+(k*x+i*2)%11)%12)
  c.aligned=s.phase
 }
 function enter(s){
  if(s.phase>=13&&s.core.aligned!==s.phase)setDials(s)
 }
 const quota=s=>{
  const c=s.core,p=s.phase
  if(p<=c.legacy||p<3||s.depth)return []
  if(p<=5)return [[sum(c.restored),p-2,'quartiers',10]]
  if(p<=8)return [[live(c),[2,3,4][p-6],'balises',10]]
  if(p<=12)return [[sum(c.teams),3*(p-8),'équipes',10]]
  return [[c.sync,maxSync(s),'rendez-vous',10]]
 }
 function bonus(s){
  const c=s.core
  return (1+c.power[2]*.045)*(1+links(c)*.11)*(1+c.teams[0]*.05)*(1+c.sync*.15)*(1+Math.log2(1+c.generations))
 }
 function local(s,i){
  const c=s.core
  return (1+.045*c.power[[1,2,0][i]])*(1+.055*c.teams[[1,0,2][i]])*(1+.015*sum(c.nodes))*(1+c.sync*.06)
 }
 const waveBoost=s=>1+Math.sqrt(s.core.generations)*.16+s.core.plans[2]*.21+Math.log2(1+s.core.far.epoch)*.33
 const cost=(c,i)=>Math.ceil([10,14,9][i]*1.42**(c.units[i]-(i===0?1:0)))
 const limit=c=>Math.ceil(26*(1+c.generations%5*.25)*(1+.18*Math.sqrt(c.generations)))
 const amp=c=>1+.09*Math.min(50,c.generations)+.25*Math.log2(1+c.far.epoch)
 function production(s){
  const c=s.core,b=c.units.map((n,i)=>n*(1+.32*c.plans[i])*(i===c.allocation?1.6:1)*2**Math.floor(n/5))
  const input=(1+Math.min(3,Math.log10(1+s.a[0])/65)+Math.min(2,s.depth*.05)+Math.min(2,Math.sqrt(s.voyage.stars)*.08))*amp(c)
  return [b[0]*input,b[1]*.6*amp(c)*(Gene.has(s,11)?1.5:1),b[2]*.24*amp(c)*(Gene.has(s,13)?2:1)*(s.expansion?.pulse&&Gene.pair(s,6)?2:1)]
 }
 function purchase(s,i){
  const c=s.core,fee=cost(c,i),source=i===2?1:0
  if(c.units[i]>=50||c.stock[source]<fee)return false
  c.stock[source]-=fee;c.units[i]++;return true
 }
 function launch(s){
  const c=s.core,n=limit(c)
  if(c.stock[2]<n)return false
  c.generations++;c.blueprints++;c.stock[2]-=n;c.revision++
  // A generation begets a new manufacturing line. Only the free starter
  // collector, permanent plans and assembled beacons cross the boundary.
  c.units=[1,0,0];c.stock=[0,0,Math.min(c.stock[2],limit(c)*.25)]
  if(c.generations===1||c.generations%10===0)s.voyage.pearls+=1+Number(c.design===2)
  if(c.generations===3)c.far.workers=[1,1,1]
  else if(c.generations>3)c.far.workers[c.design]++
  if(Gene.pair(s,7)){c.blueprints++;Gene.improve(s)}
  if(c.generations>=3&&Gene.has(s,27))c.far.workers[(c.design+1)%3]++
  if(c.generations===3)remember(s,'Alma · Les colonies savent maintenant fabriquer leurs propres relais. Poursuis le programme de Rive dans Expansion.')
  if(c.design===0)c.stock[0]=10
  if(c.design===1)c.units[1]=1
  if(c.generations<=3||c.generations%25===0)remember(s,'Génération '+c.generations+' · '+n+' phares ont rejoint les colonies. Les plans restent à la fabrique.')
  return true
 }
 function team(s,i,add){
  const c=s.core
  if(add?awake(c)<1:!c.teams[i])return false
  c.teams[i]+=add?1:-1;return true
 }
 function build(s,i){
  const c=s.core,price=nodePrice(c,i)
  if(!s.routes[i]||c.nodes[i]>=6||price>c.radio)return false
  c.radio-=price;c.nodes[i]++;return true
 }
 function restoreBlock(s,i){
  const c=s.core
  if(c.restored[i]||c.charge[i]<load[i])return false
  c.restored[i]=true;c.power[i]+=2
  remember(s,block[i]+' · Ligne rétablie. Deux unités de courant supplémentaires sont disponibles.')
  return true
 }
 function tune(s,i,delta){
  const c=s.core
  if(c.sync>=maxSync(s))return false
  c.clocks[i]=(c.clocks[i]+delta+12)%12
  return true
 }
 function align(s){
  const c=s.core
  if(c.sync>=maxSync(s)||!c.clocks.every(x=>x===c.target))return false
  c.sync++;c.bank=Math.min(300,c.bank+40)
  remember(s,'Rendez-vous '+c.sync+' · Toutes les horloges concordent. Quarante secondes de production en réserve.')
  if(c.sync<maxSync(s))setDials(s)
  return true
 }
 function pulse(s,i){
  const c=s.core
  if(c.bank<20)return false
  c.bank-=20
  if(i===0)credit(s,flows(s).net*20)
  if(i===1)supply(s).forEach((x,j)=>deposit(s,j,x*20))
  if(i===2)window.Voyage.tick(s,20)
  return true
 }
 function act(s,str){
  if(s.pending||!s.phase)return false
  const [a,n]=str.split('-'),i=Number(n),c=s.core,p=s.phase
  const valid=max=>Number.isInteger(i)&&i>=0&&i<max
  if(a==='rule'&&valid(policies.length)&&unlocked(s,i)){
   c.flags[i]=!c.flags[i];if(i===2)s.auto=false;return true
  }
  if(a==='pause'){c.paused=!c.paused;return true}
  if(a==='all'||a==='none'){
   if(window.Expansion?.on(s))window.Expansion.act(s,a==='all'?'enable':'stop')
   c.flags=policies.map((_,k)=>a==='all'&&unlocked(s,k));s.auto=false;c.paused=false;return true
  }
  if(a==='budget'&&valid(3)){c.budget=i;return true}
  if(p<3)return false
  if(a==='balance'){c.power=balance(c);return true}
  if(a==='node'&&p>=6&&valid(7))return build(s,i)
  if(!valid(3))return false
  if(a==='power'&&c.power[i]<capacity(c)){
   let k=0
   for(let j=0;j<3;j++)if(k===i||j!==i&&c.power[j]>c.power[k])k=j
   c.power[k]--;c.power[i]++;return true
  }
  if(a==='restore')return restoreBlock(s,i)
  if(p<9)return false
  if(a==='give'||a==='take')return team(s,i,a==='give')
  if(p<13)return false
  if(a==='left'||a==='right')return tune(s,i,a==='left'?-1:1)
  if(a==='align')return align(s)
  if(a==='pulse')return pulse(s,i)
  if(!free(s))return false
  if(c.generations>=3){
   const f=c.far
   if(a==='transfer'){
    let j=[0,1,2].filter(k=>k!==i).sort((a,b)=>f.workers[b]-f.workers[a])[0]
    if(!f.workers[j])return false
    f.workers[j]--;f.workers[i]++;return true
   }
   if(a==='priority'){f.boost=i;return true}
   if(a==='expand'&&f.sites[i]>=price(c,i)){f.sites[i]-=price(c,i);f.levels[i]++;return true}
   if(a==='connect')return connect(c)
  }
  if(a==='buy')return purchase(s,i)
  if(a==='focus'){c.allocation=i;return true}
  if(a==='design'){c.design=i;return true}
  if(a==='plan'&&c.blueprints>0){c.blueprints--;c.plans[i]++;return true}
  if(a==='launch')return launch(s)
  return false
 }
 const budget=[.05,.16,.35]
 const layout=[[7,2],[11,3],[13,4],[17,2],[6,1],[8,3],[16,4],[18,1],[1,2],[2,5],[3,4],[5,3],[10,5],[15,2],[23,4],[22,5],[21,3],[19,4],[14,1],[9,2],[0,2],[4,3],[20,4],[24,3]]
 function arrange(s){
  for(const a of s.horizon.sites.slice(0,s.phase>=15?2:1)){
   if(a.filter(x=>x&&x!==6).length>=districts(s))continue
   const missing=[2,3,4].find(k=>allowedTile(s,k)&&!a.includes(k))
   if(Gene.alternate(s,3)&&allowedTile(s,3)&&(!missing||missing===3)){
    for(let i=0;i<a.length;i++){
     if(a[i]!==2&&a[i]!==3||missing===3&&a[i]!==2)continue
     const j=neighbors[i].find(k=>!a[k]&&k!==12)
     if(j!==undefined&&!neighbors[i].some(k=>a[k]===5-a[i])){a[j]=5-a[i];return true}
    }
   }
   const pos=layout.find(([i,k])=>!a[i]&&allowedTile(s,k))
   if(pos){a[pos[0]]=missing||pos[1];return true}
  }
 }
 function spend(s){
  const c=s.core,margin=needs(s)[0]
  // Grow fast below the target, but never spend an already completed passage.
  const ceiling=Math.min(s.a[0]*budget[c.budget],s.a[0]>=margin?s.a[0]-margin:Infinity)
  if(Gene.alternate(s,1)){
   let best=0,pick
   for(let i=s.phase;i>=0;i--){
    const owned=s.counts[i],batch=group(s)-owned%group(s)
    if(owned>=40&&i<s.phase)continue
    const [n,cost]=quantity(s,i,batch,ceiling)
    if(n!==batch)continue
    const gain=(owned+2*n)*machineRate(s,i)/cost
    if(gain>best){best=gain;pick=[i,n]}
   }
   if(pick)return !!buyUnit(s,pick[0],pick[1],ceiling)
  }
  for(let i=s.phase;i>=0;i--){
   if(s.counts[i]>=Math.max(24,group(s)*3)&&i<s.phase)continue
   if(s.counts[i]>=40&&s.phase<17)continue
   const before=s.a[0]
   if(buyUnit(s,i,group(s)-s.counts[i]%group(s),ceiling)){
    if(Gene.has(s,12))for(let j=0;j<i;j++){
     if(buyUnit(s,j,group(s)-s.counts[j]%group(s),ceiling-(before-s.a[0])))break
    }
    return true
   }
  }
  return false
 }
 function pilot(s,k,second){
  const c=s.core,h=s.horizon
  switch(k){
   case 0: return s.heat<50&&s.since>=.85&&fire(s)>0
   case 1:{
    const max=s.a[1]-(s.tech.length?needs(s)[1]:0)
    const i=labs.map((_,i)=>i).filter(i=>!tech(s,i)&&labs[i][1]<=s.phase&&Gene.labCost(s,i)<=max).sort((a,b)=>labs[a][2]-labs[b][2])[0]
    return i!=null&&research(s,i)
   }
   case 2:return (tech(s,4)||second%2===0)&&spend(s)
   case 3:{
    for(let i=0;i<3;i++)if(restoreBlock(s,i))return true
    const a=balance(c),next=c.restored.findIndex(x=>!x)
    if(next>=0)for(let i=0;i<3;i++)if(next!==i){a[next]+=a[i]-1;a[i]=1}
    if(a.some((x,i)=>x!==c.power[i])){c.power=a;return true}
    return false
   }
   case 4:return arrange(s)
   case 5:{
    if(h.deliveries>=projects[s.phase].length)return false
    const candidates=[0,1,2].filter(i=>s.phase>=3+i&&canPay(s,fees(s,i)))
    candidates.sort((a,b)=>sum(fees(s,a))-sum(fees(s,b))||h.support[a]-h.support[b])
    return candidates.length&&deliver(s,candidates[0])
   }
   case 6:{
    if(s.flight||routes(s)>=7||routes(s)>=2&&s.a[3]<needs(s)[3]+launchPrice(s))return false
    return dispatch(s,[0,1,2,5,6,3,4].find(i=>!s.routes[i]))
   }
   case 7:{
    const g=Math.ceil(([2,4,7][Math.floor(s.time/50)%3]-(s.routes[6]?2:0))/(tech(s,12)?2:1))
    const b=Math.ceil((10-g)/2.25),next=[10-g-b,b,g]
    if(next.some((n,i)=>s.fleet[i]!==n)){s.fleet=next;return true}
    return false
   }
   case 8:{
    const i=c.nodes.map((_,i)=>i).filter(i=>s.routes[i]&&c.nodes[i]<6).sort((a,b)=>c.nodes[a]-c.nodes[b])[0]
    return i!=null&&build(s,i)
   }
   case 9:return team(s,c.teams.indexOf(Math.min(...c.teams)),true)
   case 10:return sectorCount(s)<requiredSectors(s)&&window.Sectors.delegate(s)
   case 11:{
    if(Gene.alternate(s,2)||s.phase>=14&&h.calendar[h.quarter])return false
    const need=needs(s),w=[1,2,3].map(i=>Math.max(0,1-s.a[i]/need[i]))
    if(w[2]>.1)w[1]=Math.max(.5,w[1])
    const next=w.map((x,i)=>10+5*Math.floor(9*x/Math.max(1,sum(w)))+(i===1?5:0))
    if(next.some((n,i)=>s.split[i]!==n)){s.split=next;return true}
    return false
   }
   case 12:{
    if(c.sync>=maxSync(s))return false
    const i=c.clocks.findIndex(x=>x!==c.target)
    return i<0?align(s):tune(s,i,(c.target-c.clocks[i]+12)%12<=6?1:-1)
   }
   case 13:{
    if(h.echoes>=[1,2,3,5,7][s.phase-13])return false
    const i=s.counts.slice(0,6).findIndex(x=>x>=echoPrice(s))
    return i===-1?buyUnit(s,0,echoPrice(s)-s.counts[0],s.a[0]*.01):echo(s,i)
   }
   case 14:{
    // Reserve glass to start printers and printed parts for the first launcher.
    if(!c.units[1])return purchase(s,1)
    if(!c.units[2]&&purchase(s,2))return true
    if(c.stock[2]>=limit(c))return false
    const order=[c.allocation,0,1,2].filter(i=>c.units[i]<10)
    if(!order.length)return false
    order.sort((a,b)=>c.units[a]/(1+(a===c.allocation))-c.units[b]/(1+(b===c.allocation)))
    return purchase(s,order[0])
   }
   case 15:return launch(s)
   case 16:return s.depth<200&&ready(s)&&jump(s)
   case 18:{
    const i=c.far.workers.indexOf(Math.min(...c.far.workers))
    if(i===c.design)return false
    c.design=i;return true
   }
   case 19:return connect(c)
   case 20:return act(s,'plan-'+c.plans.indexOf(Math.min(...c.plans)))
   case 17:{
    const v=s.voyage
    if(!window.Voyage.ready(v))return false
    if(v.vow?.id===6&&v.treasury<500000)return false
    if(v.drive<7&&window.Voyage.act(s,'drive'))return true
    return v.vow?.id!==0&&v.gear<2&&window.Voyage.act(s,'gear')
   }
  }
 }
 function tick(s,dt){
  const c=s.core,p=s.phase
  if(!p)return
  if(p>=3){
   const ratio=sum(c.restored)===3?0:Math.min(2,.6+Math.log10(1+gross(s)/machines[p][2])*.34)
   for(let i=0;i<3;i++)if(!c.restored[i])c.charge[i]=Math.min(load[i],c.charge[i]+c.power[i]*ratio*dt)
   if(p>=6)c.radio=Math.min(1e8,c.radio+radioRate(s)*dt)
   if(p>=9)c.wake=Math.min(beds(s),c.wake+medicine(s)*dt)
   if(p>=13)c.bank=Math.min(300,c.bank+c.sync*.12*dt)
   if(free(s)){
    const r=production(s),a=c.stock
    a[0]=Math.min(1e24,a[0]+r[0]*dt)
    const parts=Math.min(a[0]/2,r[1]*dt,Math.max(r[0]*.4*dt,(a[0]-100)/2))
    a[0]-=parts*2;a[1]=Math.min(1e24,a[1]+parts)
    const beacons=Math.min(a[1]/2,r[2]*dt)
    a[1]-=beacons*2;a[2]=Math.min(1e24,a[2]+beacons)
    if(c.generations>=3){
     const f=c.far,rates=networkRates(c,s)
     for(let i=0;i<3;i++)f.sites[i]=Math.min(1e20,f.sites[i]+rates[i]*dt)
    }
   }
  }
  c.clock+=dt
  if(c.clock+1e-8<1)return
  c.clock=Math.max(0,c.clock-1)
  Gene.tick(s)
  window.Expansion?.tick(s)
  if(c.paused||s.pending)return
  for(let i=0;i<c.flags.length;i++){
   if(!c.flags[i]||!unlocked(s,i))continue
   const runs=Gene.uses(s,2)&&!Gene.alternate(s,2)||i===10&&Gene.has(s,20)?2:1
   for(let j=0;j<runs&&!s.pending;j++)if(pilot(s,i,Math.floor(s.time+.00001))){
    c.count[i]++
    if(![0,2,11].includes(i))c.revision++
    if(c.history[0]!==i){c.history.unshift(i);c.history.length=Math.min(4,c.history.length)}
   }
  }
 }
 return {provinces,fields,networkRates,targetCost,price,stages,stage,init,enter,restore,quota,act,tick,bonus,local,waveBoost,policies,unlocked,budget,capacity,block,load,links,live,nodePrice,radioRate,jobs,beds,awake,medicine,maxSync,clocks,line,production,cost,limit,free}
})()
