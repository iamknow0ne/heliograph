'use strict';
// Geography is a pure function of the lighthouse key. Only visited systems,
// moving hulls and contracts are written to the save.
window.Galaxy=(()=>{
 const N=window.Navy,A=window.Armada,D=window.Front,cache=new WeakMap()
 const stems='Ald Avel Brum Cael Cor Dél Eol Esm Fal Gal Hel Is Jor Kér Lyr Myr Nér Op Orph Pél Quill Rh Sol Thal Ul Vél Wyn Zén Ancr Bris Cygn Dors Ecl Flor Gr Hesp Ir Jas Lys Mont Niv Ond Per Ros Sél Tell Vent Ys'.split(' ')
 const tails=['ane','éa','is','orne','ion','elle','ide','os']
 const name=i=>stems[i>>3]+tails[i%8]
 const goods=['verre','eau','fibres','or','cristaux','spores']
 const statuses={war:'Guerre',neutral:'Paix',trade:'Commerce',ally:'Alliance'}
 const known=(s,id)=>s.navy.galaxy.known.includes(id)
 const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
 function map(s){
  if(cache.has(s))return cache.get(s)
  let seed=s.core.key>>>0
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  const positions=window.Spiral.regions(seed),worlds=[]
  const regions=positions.map((pos,id)=>{
   const angle=rand()*6.28,tilt=.64+rand()*.19
   const faction=id===0?0:id<=4?2+id:1+Math.floor(rand()*6)
   const systems=Array.from({length:8},(_,j)=>{
    const i=id*8+j,a=angle+j*Math.PI*2/7,r=j?1.06+rand()*.23:0
    const p=!id?N.position(s,j):[r*Math.cos(a),-tilt*r*Math.sin(a),Math.sqrt(1-tilt**2)*r*Math.sin(a)]
    const stage=Math.min(7,Math.floor(rand()*4+dist(positions[0],pos)*3))
    worlds.push({id:i,name:N.name(i),pos:p,stage,seed:1+Math.floor(rand()*2147483646),
     faction:j===0||j===4?faction:0,good:Math.floor(rand()*goods.length),rich:1+Math.floor(rand()*3)})
    return i
   })
   return {id,pos,systems,links:[],name:id?name(id*8):'Atlas',faction}
  })
  // A minimum spanning tree guarantees reachability even across spiral arms.
  function link(a,b){
   if(a.links.includes(b.id))return
   a.links.push(b.id);b.links.push(a.id)
  }
  const seen=new Set([regions[0]])
  while(seen.size<regions.length){
   let best=Infinity,from,to
   for(const a of seen)for(const b of regions)if(!seen.has(b)){
    const d=dist(a.pos,b.pos)
    if(d<best){best=d;from=a;to=b}
   }
   link(from,to);seen.add(to)
  }
  for(const b of regions.slice(1,5))link(regions[0],b)
  for(const a of regions){
   const near=regions.filter(b=>a!==b).sort((b,c)=>dist(a.pos,b.pos)-dist(a.pos,c.pos))
   for(const b of near.slice(0,a.id?3:4))link(a,b)
  }
  const data={regions,worlds}
  cache.set(s,data);return data
 }
 function init(s){
  const n=s.navy
  if(n.galaxy)return
  n.galaxy={known:[0],outposts:{},routes:[],earned:0,relations:D.names.map((_,id)=>({
   status:id<=2?'war':'neutral',trust:id<=2?0:[0,0,0,35,20,30,25][id],next:0,met:id<=2
  }))}
  for(let id=3;id<D.names.length;id++)n.factions[id]={next:0,sorties:0,built:0}
 }
 const local=(s,r)=>map(s).regions[r].systems.map(i=>N.field(s,i))
 const surveyable=(s,i)=>!known(s,i)&&!!map(s).regions[i]?.links.some(j=>known(s,j))
 const allied=(s,id)=>s.navy.galaxy.relations[id]?.status==='ally'
 const price=s=>Math.max(12,35-5*s.navy.galaxy.relations.filter(r=>r.status==='ally').length)
 const hostile=(s,id)=>!id||s.navy.galaxy.relations[id].status==='war'
 function color(s,i){
  if(!known(s,i))return surveyable(s,i)?'#ffd88a':'#7486ae'
  const fields=local(s,i)
  if(fields.some(b=>b.owned))return '#70ffda'
  const counts=D.names.map(()=>0)
  for(const b of fields)if(b.faction)counts[b.faction]++
  return D.colors[counts.indexOf(Math.max(...counts))]
 }
 function survey(s,id){
  const n=s.navy,g=n.galaxy
  if(!Number.isInteger(id)||!surveyable(s,id)||n.metal<price(s))return false
  n.metal-=price(s)
  const {worlds,regions}=map(s)
  for(const i of regions[id].systems){
   const w=worlds[i],b=A.create({seed:w.seed,stage:w.stage,boss:i%8===7&&w.stage>=4,name:w.name})
   Object.assign(b,{index:i,sunseed:w.seed,owned:false,war:false,claimed:false,yard:0,waves:[],state:'run',
    faction:w.faction,orders:{reserve:2,support:false,recruit:false,route:-1},truce:n.time+100,serialBuilt:0,ore:28})
   b.units=b.units.filter(u=>u.side)
   if(!b.boss)b.units.length=Math.min(b.units.length,i%8===1?2:3+Math.floor(w.stage*.57))
   for(const u of b.units){u.faction=w.faction;u.hull=++n.next}
   g.outposts[i]=b
   if(w.faction&&!g.relations[w.faction].met){
    g.relations[w.faction].met=true;n.factions[w.faction].next=n.time+58
   }
  }
  g.known.push(id)
  N.status(s,regions[id].name+' · huit systèmes · '+D.names[regions[id].faction])
  return true
 }
 function travel(s,i,j){
  const r=i>>3,t=j>>3
  const {regions,worlds}=map(s)
  if(r===t)return Math.round(6+dist(worlds[i].pos,worlds[j].pos)*5)
  return Math.round(16+dist(regions[r].pos,regions[t].pos)*21+dist(worlds[i].pos,worlds[j].pos)*2)
 }
 const costs={peace:120,gift:50,trade:40,ally:100,war:0}
 function busy(s,id){
  const n=s.navy
  return n.hostiles.some(f=>f.faction===id&&N.field(s,f.to).owned)||
   n.flights.some(f=>N.field(s,f.to).faction===id)||
   N.systems(s).some(b=>b.war&&(b.raid===id||!b.rival&&b.faction===id))
 }
 function negotiate(s,id,act){
  const n=s.navy,r=n.galaxy.relations[id]
  if(!id||!r?.met||n.metal<costs[act])return false
  if(act==='peace'&&r.status==='war'&&!busy(s,id)){r.status='neutral';r.trust=10}
  else if(act==='gift'&&r.status!=='war'&&r.trust<100)r.trust=Math.min(100,r.trust+15)
  else if(act==='trade'&&r.status==='neutral'&&r.trust>=30)r.status='trade'
  else if(act==='ally'&&r.status==='trade'&&r.trust>=65)r.status='ally'
  else if(act==='war'&&r.status!=='war'){r.status='war';r.trust=0}
  else return false
  n.metal-=costs[act]
  for(const route of n.galaxy.routes)route.blocked=!!block(s,route.from,route.to)
  N.status(s,D.names[id]+' · '+statuses[r.status]+' · confiance '+r.trust)
  return true
 }
 // Allies transfer real ships from their garrisons. The transfer is permanent.
 function escort(s,fields,id){
  const n=s.navy,r=n.galaxy.relations[id]
  if(!allied(s,id)||n.time<r.next)return
  const target=fields.find(b=>b.owned&&N.free(s,b.index)>0&&(b.raid||D.incoming(s,b.index).some(f=>f.mission==='raid')))
  if(!target)return
  const donor=fields.filter(b=>b.faction===id&&!b.war&&N.count(b,1)>=5)
   .sort((a,b)=>N.duration(s,a.index,target.index)-N.duration(s,b.index,target.index))[0]
  if(!donor)return
  const ships=A.ships(donor,1).filter(u=>u.kind!==4).slice(0,Math.min(2,N.free(s,target.index)))
  if(!ships.length)return
  donor.units=donor.units.filter(u=>!ships.includes(u))
  for(const u of ships){u.ally=id;u.side=0;u.faction=0}
  const span=Math.ceil(N.duration(s,donor.index,target.index)*.48)
  n.flights.push({id:++n.next,ships,from:donor.index,to:target.index,aid:true,ally:id,span,left:span})
  r.next=n.time+100
  N.status(s,D.names[id]+' envoie '+ships.length+' renforts à '+N.name(target.index))
 }
 const partner=(s,b)=>!!b&&(b.owned||['trade','ally'].includes(s.navy.galaxy.relations[b.faction]?.status))
 function block(s,from,to){
  const a=N.field(s,from),b=N.field(s,to)
  if(!a?.owned)return 'Origine perdue'
  if(!partner(s,b))return 'Accord requis'
  return a.war||b.war?'Sous blocus':''
 }
 function quote(s,from,to,level=1){
  const w=map(s).worlds,a=w[from],b=w[to],id=N.field(s,to).faction
  const span=N.duration(s,from,to)+6
  const research=1+.03*(s.legacy?.civ?.powers[id]?.level||0)
  const commerce=window.Civilizations?.licensed(s,4)?1.25:1
  const value=Math.round((span*.85+3*(a.rich+b.rich)+(a.good===b.good?0:14))*(allied(s,id)?1.5:1)*(1+.65*(level-1))*research*commerce)
  return {span,value}
 }
 const limit=s=>Math.min(24,3+Math.floor(s.navy.conquests/3)+s.navy.galaxy.relations.filter(r=>r.status==='ally').length)
 function open(s,from,to){
  const n=s.navy,routes=n.galaxy.routes
  if(![from,to].every(i=>Number.isInteger(i)&&i>=0&&i<384)||from===to||n.metal<60||routes.length>=limit(s)||block(s,from,to))return false
  if(routes.some(f=>f.from===from&&f.to===to||f.from===to&&f.to===from))return false
  const {span}=quote(s,from,to)
  routes.push({id:++n.next,from,to,level:1,span,left:span,blocked:false,trips:0})
  n.metal-=60;return true
 }
 function manage(s,id,upgrade){
  const n=s.navy,routes=n.galaxy.routes,f=routes.find(x=>x.id===id)
  if(!f)return false
  if(!upgrade){routes.splice(routes.indexOf(f),1);return true}
  if(f.level>=3||n.metal<90*f.level||f.blocked)return false
  n.metal-=90*f.level;f.level++;return true
 }
 function step(s,d){
  const n=s.navy,g=n.galaxy
  for(const f of g.routes){
   f.blocked=!!block(s,f.from,f.to)
   if(f.blocked)continue
   f.left-=d
   while(f.left<=1e-8){
    f.trips++;f.left+=f.span
    const q=quote(s,f.from,f.to,f.level)
    n.metal=Math.min(9999,n.metal+q.value);g.earned+=q.value
    const b=N.field(s,f.to),r=g.relations[b.faction]
    if(b.faction)r.trust=Math.min(100,r.trust+5)
   }
  }
 }
 return {init,map,known,local,surveyable,price,name,color,survey,travel,statuses,goods,costs,hostile,allied,negotiate,busy,escort,partner,block,quote,limit,open,manage,step}
})()
