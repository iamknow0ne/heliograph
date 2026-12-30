'use strict';
// Each era has a local economy. Orders, industry and the automata all debit
// the same warehouse. No wall clock, archipelago score or mission is a gate.
window.Expansion=(()=>{
 const industries=[
  ['Quais','Chantiers navals','Énergie','Coques','Navettes','Convois'],
  ['Gisements','Raffineries','Roche','Glace','Alliage','Modules'],
  ['Miroirs','Héliostats','Silice','Photons','Cellules','Satellites'],
  ['Habitats','Anneaux vivants','Eau','Semences','Récoltes','Habitats'],
  ['Archives','Bibliothèques','Quartz','Données','Mémoires','Archives'],
  ['Passages','Routes de transit','Champs','Balises','Portails','Corridors'],
  ['Étoiles','Pouponnières','Hydrogène','Poussière','Noyaux','Étoiles'],
  ['Galaxies','Assemblée des mondes','Signaux','Cartes','Accords','Réseaux']
 ]
 const works=[
  ['Centrales','Cales','Hangars','Amirauté'],['Foreuses','Sondes','Fours','Usines'],
  ['Carrières','Voiles','Graveurs','Chantiers'],['Condenseurs','Pépinières','Serres','Dômes'],
  ['Géodes','Antennes','Matrices','Coffres'],['Bobines','Relais','Anneaux','Aiguillages'],
  ['Siphons','Collecteurs','Creusets','Allumeurs'],['Phares','Télescopes','Ambassades','Fédérations']
 ]
 const specialties=[
  ['Flotte de fret','Affecte huit remorqueurs aux lignes. Ils accélèrent le transport de leur marchandise.'],
  ['Récupération','La fusion laisse des scories. Récupère la roche, tire de la glace ou affine le métal. Le recyclage consomme le stock de scories.'],
  ['Couronne solaire','Concentre les miroirs pour gagner en puissance. Au-dessus de 80 % de chaleur, les miroirs se replient. Refroidis les panneaux avant de relancer.'],
  ['Vie en orbite','Réserve une part des récoltes aux familles. Les habitants renforcent les ateliers. Une forte ration fait croître la population plus vite.'],
  ['Copie des savoirs','Les mémoires produites alimentent une bibliothèque. Duplique un atelier à mesure que le catalogue grandit.'],
  ['Ponts de transit','Détourne une partie de la capacité d’une ligne pour en amplifier une autre. Le pont déplace la puissance, pas les stocks.'],
  ['Allumage stellaire','Chaque noyau enrichit la nébuleuse. Allume une étoile pour multiplier la production. Une poussée de forte intensité épuise plus vite le combustible.'],
  ['Conseil des galaxies','Affecte les voix des délégations. Les accords renforcent les paires de lignes voisines. Un nouveau siège arrive à chaque chantier livré.']
 ]
 const laws=[
  ['Mécanique','+20 % aux deux premières lignes'],
  ['Assemblage','+18 % aux deux dernières lignes'],
  ['Sobriété','−14 % de matières consommées par transformation']
 ]
 const heritage=[
  ['Filiation','Les ateliers de l’ère suivante démarrent au niveau 2.'],
  ['Transit','Les commandes suivantes demandent 9 % de matières en moins pendant une ère.'],
  ['Accumulateur','Les décharges du phare ont une puissance doublée pendant une ère.']
 ]
 const rules=[
  [0,'Investir','Améliorer les ateliers en respectant le plafond de dépenses.'],
  [0,'Expédier','Approvisionner les chantiers et céder les stocks nécessaires aux ateliers.'],
  [0,'Réguler','Privilégier la ressource la plus en retard.'],
  [1,'Exploiter','Piloter la spécialité de l’ère en fonction des besoins.'],
  [2,'Décharger','Convertir la réserve des horloges en impulsions de production.'],
  [3,'Répartir','Privilégier la doctrine la moins utilisée à chaque chapitre.'],
  [4,'Avancer','Valider les chapitres terminés selon la doctrine. Arrêt aux changements d’ère.'],
  [5,'Transmettre','Franchir les ères selon l’héritage choisi. Requiert Avancer.'],
  [10,'Essaimer','Commencer aussi la galaxie suivante avec Transmettre.'],
  [1,'Laboratoire','Investir les crédits sur la recherche la moins avancée.']
 ]
 const on=s=>s.phase===17&&s.depth>0&&s.core.generations>=3
 const zeros=()=>[0,0,0,0]
 const sum=a=>a.reduce((x,y)=>x+y,0)
 const era=x=>Math.floor(x.n/5)%8,chapter=x=>x.n%5,galaxy=x=>Math.floor(x.n/40)
 const cap=x=>18*chapter(x)+6*(1+Math.min(2,x.rank))
 const resources=x=>industries[era(x)].slice(2)
 const labels=x=>works[era(x)]
 const order=x=>window.Annales[era(x)].chapters[chapter(x)]
 const seed=(x,i)=>{
  let n=Math.imul(x.seed+98131*(x.n+1)+i,0x45d9f3b)
  n=Math.imul(n^n>>>16,0x45d9f3b);return (n^n>>>16)>>>0
 }
 const unlock=(x,i)=>rules[i]&&rules[i][0]<=x.n
 const scale=n=>1.51**n
 const lot=x=>scale(cap(x))
 const valid=(i,n)=>Number.isInteger(i)&&i>=0&&i<n
 const discount=x=>x.inherit===1?.91:1
 function orders(x){
  x.rank=0;x.active=-1;x.mod=[0,0,0];x.rotation=seed(x,47)%3
  const shift=seed(x,10)%4
  // Each project has a different dominant cargo and material mix.
  x.orders=[0,1,2].map(j=>zeros().map((_,i)=>{
   const main=(shift+j)%4===i
   const base=[137,130,131,116][i]
   return Math.ceil(lot(x)*discount(x)*base*(main?1.38:.46+(seed(x,j*4+i)%30)/100))
  }))
  x.delivered=[zeros(),zeros(),zeros()]
  x.base=x.orders.map(a=>a.slice())
 }
 function local(x){
  x.lvl=zeros().map(()=>x.inherit===0?2:0)
  x.bin=zeros();x.spec={allocation:[2,2,2,2],mode:1,reserve:0,hot:false,from:0,to:3,charge:0}
  if(era(x)===7)x.spec.allocation=[1,1,1,1]
  x.laws=[0,0,0];x.focus=-1
 }
 function init(s){
  if(s.expansion)return
  const x=s.expansion={seed:s.core.key,n:0,inherit:-1,time:0,elapsed:0,revision:0,completed:0,
   research:[0,0,0],points:0,history:[],auto:rules.map(()=>false),counts:rules.map(()=>0),
   budget:1,policy:0,legacy:0,orderMode:0,clock:0,manual:0,
   designs:[],programs:[],presets:[null,null,null],pulse:0,shipped:0,stars:0}
  local(x);orders(x)
 }
 const need=(x,j,i)=>Math.max(0,x.orders[j][i]-x.delivered[j][i])
 const left=(x,i)=>need(x,0,i)+need(x,1,i)+need(x,2,i)
 const done=(x,j)=>x.orders[j].every((v,i)=>x.delivered[j][i]>=v-1e-6)
 const cleared=x=>x.rank
 const progress=(x,j)=>sum(x.delivered[j])/sum(x.orders[j])
 const price=(x,i)=>x.freeLevels&&x.lvl[i]%3===2?0:Math.ceil(6*scale(x.lvl[i])*(i<2?1:.8))
 const tier=x=>.06*Math.sqrt(x.research[0])
 const designs=[
  ['Contrepoids','La ligne prioritaire gagne 90 % au lieu de 55 %. Les autres perdent 9 %.'],
  ['Conversion','Les lignes de transformation +24 %, les sources −9 %.'],
  ['Turbines','Les sources +26 %, les lignes de transformation −9 %.'],
  ['Délestage','Traitement limité à 61 % des matières entrantes pour alimenter les commandes de base.'],
  ['Rémanence','Les impulsions durent 16 secondes de plus et consomment 55 s au lieu de 40.'],
  ['Uniformité','Quatre ateliers de même niveau produisent 18 % de plus.']
 ]
 const design=x=>x.designs
 const has=(x,i)=>design(x).includes(i)
 const impulseCost=x=>has(x,4)?55:40
 function multipliers(x){
  const a=x.spec,e=era(x),z=[1,1,1,1]
  switch(e){
   case 0:a.allocation.forEach((v,i)=>z[i]+=.12*v);break
   case 1:if(a.reserve>0)z[a.mode]+=.75;break
   case 2:z.fill(a.hot?.8:[.96,1.22,1.86][a.mode]);break
   case 3:z.fill(1+a.reserve*.0045);z[2]*=[1,.85,.66][a.mode];break
   case 4:z[a.mode]+=Math.min(1.8,Math.floor(a.reserve/24)*.22);break
   case 5:z[a.from]-=[0,.18,.38][a.mode];z[a.to]+=[0,.62,1.35][a.mode];break
   case 6:if(a.charge>0)z.fill(a.mode===2?2.45:1.55);break
   case 7:a.allocation.forEach((v,i)=>z[i]+=.09*(v+a.allocation[(i+3)%4]));break
  }
  return z
 }
 function rates(s){
  const x=s.expansion,c=s.core
  const base=(s.legacy?.industry||1)*(1+Math.min(.24,.032*Math.log2(1+c.far.epoch))+.025*Math.min(6,Math.log2(1+c.generations/3))+.008*Math.min(12,s.depth))
   *(1+tier(x))*(x.pulse>0?(x.inherit===2?2.2:1.6):1)
  const m=multipliers(x),discount=(Gene.has(s,13)?.76:1)*.9**x.laws[2]*Math.max(.76,1-.02*x.research[1])*(x.mod[2]?.91:1)
  if(has(x,1))for(let i=0;i<4;i++)m[i]*=i<2?.91:1.24
  if(has(x,2))for(let i=0;i<4;i++)m[i]*=i<2?1.26:.91
  if(has(x,5)&&x.lvl.every(n=>n===x.lvl[0]))for(let i=0;i<4;i++)m[i]*=1.18
  Gene.industry(s,m)
  const gross=x.lvl.map((n,i)=>scale(n)*base*m[i]*(x.mod[i<2?0:1]?1.12:1)*(i===x.focus?(has(x,0)?1.9:1.55):has(x,0)?.91:1)*(i<2?1+.2*x.laws[0]:1+.18*x.laws[1]))
  // Leave raw materials available for construction even if the corresponding
  // foundry has been overbuilt. Only the incoming flux is transformed.
  const fee=[.62,.45,.56,.27].map(v=>v*discount)
  const space=(i,v)=>v*(has(x,3)?.61:.79)
  gross[2]=Math.min(gross[2],space(0,gross[0])/fee[0],.74*space(1,gross[1])/fee[1])
  gross[3]=Math.min(gross[3],space(2,gross[2])/fee[2],Math.max(0,space(1,gross[1])-fee[1]*gross[2])/fee[3])
  const net=[gross[0]-fee[0]*gross[2],gross[1]-fee[1]*gross[2]-fee[3]*gross[3],gross[2]-fee[2]*gross[3],gross[3]]
  return {gross,net,fee}
 }
 function remaining(x,i){
  return x.active<0?left(x,i):need(x,x.active,i)
 }
 function deficits(s){
  const x=s.expansion,r=rates(s)
  return x.bin.map((v,i)=>{
   const short=Math.max(0,remaining(x,i)-v)
   return short/Math.max(r.net[i],r.gross[i]*.1,.01)
  })
 }
 function priority(s){
  const x=s.expansion,wait=deficits(s)
  if(wait.every(n=>n===0))return -1
  let k=wait.indexOf(Math.max(...wait))
  const r=rates(s),g=r.gross
  if(k===3&&g[3]<scale(x.lvl[3])*.9)k=g[2]<g[1]?2:1
  if(k===2&&g[2]<scale(x.lvl[2])*.9)k=g[0]<g[1]?0:1
  return k
 }
 function upgrade(x,i){
  const n=price(x,i)
  if(x.lvl[i]>=cap(x)||x.bin[i]<n)return false
  x.bin[i]-=n;x.lvl[i]++;return true
 }
 function deposit(x,j,i,amount){
  const n=Math.min(x.bin[i],need(x,j,i),amount)
  if(n<=0||done(x,j))return false
  x.bin[i]-=n;x.delivered[j][i]+=n;x.shipped+=n
  if(done(x,j)){
   x.completed++;x.points++;x.revision++;x.active=-1;x.rank++;x.mod[(j+x.rotation)%3]=1
   for(let q=0;q<3;q++)if(!done(x,q))x.orders[q]=x.base[q].map(n=>Math.ceil(n*scale(6*x.rank)))
   if(era(x)===7)x.spec.allocation[x.spec.mode]++
  }
  return true
 }
 function ship(x,j,reserve){
  if(done(x,j)||x.active>=0&&x.active!==j)return false
  let moved=false
  for(let i=0;i<4;i++){
   const keep=reserve&&x.lvl[i]<cap(x)?price(x,i)*[3,1.75,1][x.budget]:0
   if(deposit(x,j,i,x.bin[i]-keep))moved=true
  }
  if(moved&&x.active<0&&!done(x,j)){x.active=j;x.revision++}
  return moved
 }
 function advance(s,i){
  const x=s.expansion
  if(cleared(x)!==3)return false
  const last=chapter(x)===4
  x.history.unshift([x.n,Math.round(x.elapsed),i])
  x.history.length=Math.min(40,x.history.length)
  if(last){
   remember(s,window.Annales[era(x)].outro)
   x.inherit=i
  }else x.laws[i]++
  x.n++;x.elapsed=0;x.revision++
  if(last)local(x)
  orders(x)
  s.bonus+=last?10:2
  remember(s,'Réseau · '+order(x)[0]+'. '+order(x)[1])
  return true
 }
 function spend(x,i){
  const cost=1+Math.floor(x.research[i]/3)
  if(x.points<cost||x.research[i]>=12)return false
  x.points-=cost;x.research[i]++
  if(x.hotCopy){
   const k=x.lvl.indexOf(Math.min(...x.lvl))
   if(x.lvl[k]<cap(x))x.lvl[k]++
  }
  return true
 }
 function ignite(s){
  const c=s.core,x=s.expansion
  if(c.bank<impulseCost(x)||x.pulse>0)return false
  c.bank-=impulseCost(x);x.pulse=14+(Gene.has(s,6)?10:0)+x.research[2]*2+(has(x,4)?16:0);return true
 }
 function allocate(a,i){
  const donor=a.map((_,k)=>k).filter(k=>k!==i).sort((j,k)=>a[k]-a[j])[0]
  if(!a[donor])return false
  a[donor]--;a[i]++;return true
 }
 function specialty(x,dt,r){
  const a=x.spec,e=era(x)
  if(e===1)a.reserve=Math.min(100,Math.max(0,a.reserve+dt*(r.gross[2]/lot(x)*.85-.44)))
  if(e===2){
   a.reserve=Math.min(100,Math.max(0,a.reserve+dt*(a.hot?-1.8:[-1.6,-.04,1.35][a.mode])))
   if(a.reserve>=80)a.hot=true
   if(a.reserve<12)a.hot=false
  }
  if(e===3)a.reserve=Math.min(160,a.reserve+dt*r.gross[2]/lot(x)*[0,.21,.56][a.mode])
  if(e===4)a.reserve=Math.min(216,a.reserve+dt*r.gross[2]/lot(x)*.34)
  if(e===6){
   a.reserve=Math.min(100,a.reserve+dt*r.gross[2]/lot(x)*.46)
   if(a.charge<=0&&a.mode&&a.reserve>=40){a.reserve-=40;a.charge=a.mode===1?52:24}
   a.charge=Math.max(0,a.charge-dt)
  }
 }
 const conditions=['Ligne en retard','Niveau maximal','Stock pour 2 achats','Chantier livré','Réserve ≥ 80 s','Stock suffisant','Chaleur ≥ 65 %','Moins de 3 crédits','Toutes les lignes au maximum']
 const effects=['Donner la priorité','Améliorer la ligne','Livrer au chantier','Décharger le phare','Basculer le pont','Investir en recherche','Régler la spécialité','Ajuster le budget','Régler la doctrine']
 const programOpen=x=>Math.min(6,1+Math.floor(x.n/3))+(x.extraRules?2:0)
 function execute(s,p,k){
  const x=s.expansion,i=p.sensor,j=p.dest
  if(!p.enabled)return false
  const hit=[i===k,x.lvl[i]===cap(x),x.bin[i]>=2*price(x,i),done(x,i%3),s.core.bank>=80,x.bin[i]>=remaining(x,i)&&remaining(x,i)>0,era(x)===2&&x.spec.reserve>=65,x.points<3,x.lvl.every(n=>n===cap(x))][p.when]
  if(!hit)return false
  let ok=false
  switch(p.then){
   case 0:ok=x.focus!==j;x.focus=j;break
   case 1:ok=upgrade(x,j);break
   case 2:ok=ship(x,j%3,true);break
   case 3:ok=ignite(s);break
   case 4:if(era(x)===5&&x.spec.from!==j&&x.spec.to!==j){x.spec.to=j;ok=true}break
   case 5:ok=spend(x,j%3);break
   case 6:ok=x.spec.mode!==j;x.spec.mode=j;break
   case 7:ok=x.budget!==j;x.budget=j;break
   case 8:ok=x.policy!==j;x.policy=j;break
  }
  if(ok)p.runs++
  return ok
 }
 function act(s,str){
  if(s.pending||!on(s))return false
  const x=s.expansion,[op,num,other]=str.split('-'),i=Number(num),a=x.spec,k=Number(other)
  if(op==='relay'&&x.points>=5&&x.n>=15){
   x.points-=5;x.stars++;s.core.bank=Math.min(300,s.core.bank+120)
   x.bin=x.bin.map((v,k)=>v+20*rates(s).gross[k])
   return true
  }
  if(op==='design'&&valid(i,designs.length)&&x.n>=i*3+1){
   if(has(x,i))x.designs=x.designs.filter(k=>k!==i)
   else {if(x.designs.length>=2)x.designs.shift();x.designs.push(i)}
   return true
  }
  if(op==='batch'){
   let ok=false
   for(let j=0;j<4;j++)while(upgrade(x,j))ok=true
   return ok
  }
  if(op==='stop'){x.auto.fill(false);x.programs.forEach(p=>p.enabled=false);return true}
  if(op==='enable'){x.auto=rules.map((_,j)=>unlock(x,j)&&(j!==8||x.auto[8]));return true}
  if(op==='rule'&&valid(i,rules.length)&&unlock(x,i)){x.auto[i]=!x.auto[i];return true}
  if(op==='pulse')return ignite(s)
  if(op==='add'&&x.programs.length<programOpen(x)){x.programs.push({when:0,sensor:0,then:0,dest:0,runs:0,enabled:false});return true}
  if(op==='upward'&&valid(i,x.programs.length)&&i>0){
   const queue=x.programs
   ;[queue[i],queue[i-1]]=[queue[i-1],queue[i]];return true
  }
  if(op==='edit'&&valid(i,x.programs.length)&&valid(k,6)){
   const p=x.programs[i],keys=['when','sensor','then','dest']
   if(k===4){if(i>=programOpen(x))return false;p.enabled=!p.enabled}
   else if(k===5)x.programs.splice(i,1)
   else{
    const key=keys[k],size=[conditions.length,p.when===3?3:4,effects.length,[2,5,6,7,8].includes(p.then)?3:4][k]
    p[key]=(p[key]+1)%size
    if(p.when===3)p.sensor%=3
    if([2,5,6,7,8].includes(p.then))p.dest%=3
   }
   return true
  }
  if(op==='save'&&valid(i,3)){
   const {auto,programs,budget,policy,legacy,orderMode}=x
   x.presets[i]=JSON.parse(JSON.stringify({auto,programs,budget,policy,legacy,orderMode}));return true
  }
  if(op==='load'&&valid(i,3)&&x.presets[i]){Object.assign(x,JSON.parse(JSON.stringify(x.presets[i])));return true}
  if(!valid(i,4))return false
  if(op==='up')return upgrade(x,i)
  if(op==='focus'){x.focus=x.focus===i?-1:i;return true}
  if(op==='assign'&&[0,7].includes(era(x)))return allocate(a.allocation,i)
  if(op==='mode'&&i<([4,7].includes(era(x))?4:3)){a.mode=i;return true}
  if(op==='from'||op==='to'){if(a[op==='from'?'to':'from']===i)return false;a[op]=i;return true}
  if(i>=3)return false
  if(op==='invest')return spend(x,i)
  if(op==='send')return ship(x,i,false)
  if(op==='next')return advance(s,i)
  if(['budget','policy','legacy','orderMode'].includes(op)){x[op]=i;return true}
  return false
 }
 function manage(x,k){
  const a=x.spec,e=era(x),before=JSON.stringify(a)
  if(k<0)return false
  switch(e){
   case 0:case 7:
    if(a.allocation[k]<Math.ceil(sum(a.allocation)*.55))allocate(a.allocation,k)
    if(e===7)a.mode=k
    break
   case 1:a.mode=Math.min(2,k);break
   case 2:if(a.reserve>=68)a.mode=0;else if(a.reserve<=18)a.mode=2;break
   case 3:a.mode=a.reserve>=155?0:2;break
   case 4:a.mode=k;break
   case 5:a.to=k;a.from=(k+2)%4;a.mode=2;break
   case 6:a.mode=2;break
  }
  return JSON.stringify(a)!==before
 }
 function run(s){
  const x=s.expansion,can=i=>x.auto[i]&&unlock(x,i)
  if(s.core.paused||!x.auto.some(Boolean)&&!x.programs.some(p=>p.enabled))return
  const k=priority(s)
  if(can(9)){
   const i=x.research.indexOf(Math.min(...x.research))
   if(spend(x,i))x.counts[9]++
  }
  if(can(0)){
   const ids=[0,1,2,3].sort((a,b)=>x.lvl[a]-x.lvl[b]||Number(b===k)-Number(a===k))
   const ceiling=Gene.alternate(s,3)?Math.min(...x.lvl):Infinity
   for(const i of ids)if(x.lvl[i]<=ceiling&&x.bin[i]>=[3,1.75,1][x.budget]*price(x,i)&&upgrade(x,i))x.counts[0]++
  }
  if(can(2)&&x.focus!==k&&(Gene.uses(s,2)||x.clock%8===0)){x.focus=k;x.counts[2]++}
  if(can(3)&&x.clock%5===0&&manage(x,k))x.counts[3]++
  if(can(4)&&ignite(s))x.counts[4]++
  if(can(1)){
   const q=[0,1,2]
   if(x.orderMode===1)q.reverse()
   if(x.orderMode===2)q.sort((a,b)=>sum(x.orders[a])-sum(x.orders[b]))
   for(const j of q)if(ship(x,j,can(0)))x.counts[1]++
  }
  for(const p of x.programs.slice(0,programOpen(x)))execute(s,p,k)
  if(cleared(x)!==3||!can(6))return
  const last=chapter(x)===4
  if(last&&(!can(7)||(x.n%40===39&&!can(8))))return
  const choice=can(5)&&!last?x.laws.indexOf(Math.min(...x.laws)):x.policy
  if(advance(s,last?x.legacy:choice)){x.counts[6]++;if(last)x.counts[7]++;if(can(5)&&!last)x.counts[5]++;if(x.n%40===0)x.counts[8]++}
 }
 function tick(s){
  if(!on(s))return
  const x=s.expansion
  x.clock++;x.time++;x.elapsed++
  const r=rates(s)
  x.bin=x.bin.map((v,i)=>Math.min(1e24,Math.max(0,v+r.net[i])))
  specialty(x,1,r)
  x.pulse=Math.max(0,x.pulse-1)
  run(s)
 }
 return {designs,impulseCost,on,init,era,chapter,galaxy,cap,resources,labels,industries,order,laws,heritage,rules,unlock,need,done,cleared,progress,price,rates,deficits,priority,act,tick,specialties,multipliers,conditions,effects,programOpen}
})()
