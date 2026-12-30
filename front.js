'use strict';
// An Atlas day runs on the fleet clock. Economies, orders, fleets in transit
// and combat all survive a save, including a change of ownership mid-route.
window.Front=(()=>{
 const A=window.Armada,N=window.Navy
 const names=['Indépendants','Braises','Prisme','Marées','Auréole','Nacre','Canopée'],colors=['#ffbb8b','#ff715b','#ce9aff','#65a5ff','#efcb59','#ec72bc','#94da72']
 const plans=[[],[0,0,1,0,2],[2,1,0,2,1],[0,2,0,2,1],[1,1,2,0,1],[2,2,0,1,2],[0,1,0,0,1]]
 const defaults=()=>({reserve:2,support:false,recruit:false,route:-1})
 const defences=b=>b.units.filter(u=>u.kind>=6)
 const combat=b=>A.ships(b,0).filter(u=>u.kind!==3)
 const incoming=(s,i)=>s.navy.hostiles.filter(f=>f.to===i)
 const danger=(s,b)=>b.war||s.navy.hostiles.some(f=>f.to===b.index)
 const distance=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z)
 function init(s){
  const n=s.navy
  if(n.factions)return
  n.hostiles=[]
  n.factions=[null,{next:n.time+32,sorties:0,built:0},{next:n.time+52,sorties:0,built:0}]
  n.planAt=n.time+1;n.raidAt=n.time+110
  const fields=N.systems(s)
  for(const b of fields){
   b.faction=0;b.orders=defaults();b.claimed=b.owned;b.ore=0;b.serialBuilt=0
   b.truce=n.time+(b.index?85:125)
   if(b.invasion)b.waves=[]
   for(const u of A.ships(b,1))if(!u.hull)u.hull=++n.next
  }
  // Old saves always retain their territory. Start displaced factions in
  // unclaimed systems only. A fully liberated Atlas stays liberated.
  for(const id of [1,2]){
   const b=[id===1?4:6,5,3,2,7,1].map(i=>fields[i]).find(x=>!x.owned&&!x.faction)
   if(!b)continue
   b.faction=id;b.ore=50
   for(const u of A.ships(b,1))u.faction=id
  }
 }
 function sites(b,kind){
  const r=A.stats[kind].r
  return [{x:-.39,z:-.46},{x:-.38,z:.46},{x:-.84,z:0},{x:.12,z:0},{x:-1.14,z:.69},{x:-1.14,z:-.69}]
   .filter(p=>defences(b).every(u=>distance(p,u)>r+A.stats[u.kind].r+.04))
 }
 function legal(b,p,k){
  return !!p&&p.x>=-1.6&&p.x<=.62&&Math.abs(p.z)<=.94&&Math.hypot(p.x+1.68,p.z)>.4&&
   defences(b).every(u=>distance(p,u)>A.stats[u.kind].r+A.stats[k].r+.04)
 }
 function fortify(s,i,k,point){
  const n=N.init(s),b=N.field(s,i)
  if(![6,7,8].includes(k)||!b.owned||b.fort||defences(b).length>=4||n.metal<A.stats[k].cost)return false
  const p=point||sites(b,k)[0]
  if(!legal(b,p,k))return false
  n.metal-=A.stats[k].cost
  b.fort={kind:k,x:p.x,z:p.z,left:A.stats[k].time,time:A.stats[k].time}
  return true
 }
 function cancel(s,b){
  if(!b.fort)return false
  s.navy.metal+=A.stats[b.fort.kind].cost;b.fort=null;return true
 }
 function produce(s,b,d){
  const n=s.navy
  if(b.fort&&(b.fort.left-=d)<=0){
   const f=b.fort,u=A.spawn(b,0,f.kind,f.x,f.z)
   b.fort=null;A.fx(b,'launch',u,0,.19)
  }
  const id=b.faction
  if(!id||b.owned||b.war)return
  b.ore=Math.min(210,b.ore+d*(id===1?1.86:2.08))
  const plan=plans[id],k=plan[b.serialBuilt%plan.length],st=A.stats[k]
  if(!b.factory&&b.ore>=st.cost&&b.units.length<9){
   b.ore-=st.cost
   const level=s.legacy?.civ?.powers[id]?.level||0
   const time=st.time*3/(1+.02*level)
   b.factory={kind:k,left:time,time}
  }
  if(b.factory&&(b.factory.left-=d)<=0){
   const p=N.count(b,1),u=A.spawn(b,1,k,1.56-.24*Math.floor(p/5),(p%5-2)*.37)
   u.faction=id;u.hull=++n.next
   b.factory=null;b.serialBuilt++;n.factions[id].built++
   A.fx(b,'launch',u,1,.18)
  }
 }
 function launch(s,from,to,id,ships,mission){
  const n=s.navy,span=N.duration(s,from,to)+(mission==='raid'?13:5)
  const f={id:++n.next,from,to,faction:id,span,left:span,ships,mission}
  n.hostiles.push(f)
  if(mission==='raid')N.status(s,names[id]+' → '+N.name(to)+' · '+ships.length+' hostiles dans '+span+' s')
 }
 // Liberated saves can invite the surviving expeditionary fleets in from
 // beyond the map. A power needs to capture a real planet to produce again.
 const liberated=s=>s.navy.conquests>=7&&!s.navy.hostiles.some(f=>f.to<8)&&(!window.Galaxy||[1,2].every(i=>window.Galaxy.hostile(s,i)))&&N.systems(s).slice(0,8).every(b=>b.owned&&!b.war)
 function incursion(s){
  if(!liberated(s))return false
  const n=s.navy
  n.campaign=(n.campaign||0)+1
  const target=N.systems(s).slice(1,8).sort((a,b)=>
   (combat(a).length+defences(a).length)-(combat(b).length+defences(b).length))
  for(const id of [1,2]){
   const to=target[id-1].index,span=id===1?36:55
   const wing={strength:1.04,uid:0,seed:s.core.key+id+n.campaign,units:[]}
   for(let j=0;j<Math.min(11,5+n.campaign);j++){
    const u=A.spawn(wing,1,plans[id][j%plans[id].length],0,0)
    u.faction=id;u.hull=++n.next
   }
   n.hostiles.push({id:++n.next,from:-id,to,faction:id,span,left:span,ships:wing.units,mission:'raid'})
  }
  N.status(s,'Deux flottes ont franchi la frontière de l’Atlas.')
  return true
 }
 function strategy(s,worlds,id){
  const n=s.navy,ai=n.factions[id]
  if(n.time<ai.next)return
  const bases=worlds.filter(b=>b.faction===id&&!b.war)
  const candidates=bases.map(b=>({b,flot:A.ships(b,1).filter(u=>u.kind!==4)}))
   .filter(c=>c.flot.length>=5).sort((a,b)=>b.flot.length-a.flot.length)
  ai.next=n.time+6
  if(!candidates.length)return
  const {b,flot}=candidates[0]
  const targets=worlds.filter(x=>x!==b&&!x.war&&!incoming(s,x.index).length&&!N.incoming(s,x.index))
  const weak=x=>(x.owned?combat(x).length+defences(x).length*1.5+(A.base(x)?2:0):N.count(x,1))+
   .12*N.duration(s,b.index,x.index)-(x.former===id?4:0)
  const sort=(a,c)=>weak(a)-weak(c)
  let target
  if(n.time>=n.raidAt&&(!window.Galaxy||window.Galaxy.hostile(s,id))){
   const vulnerable=targets.filter(x=>x.owned&&n.time>=x.truce&&(x.index||A.base(x)||n.conquests>0))
   target=vulnerable.filter(x=>x.index).sort(sort)[0]||vulnerable[0]
  }
  if(!target)target=targets.filter(x=>!x.owned&&!x.faction&&(x.index!==1||n.time>165)).sort(sort)[0]
  if(!target)target=targets.filter(x=>!x.owned&&x.faction!==id&&n.time>=x.truce&&(!window.Galaxy||!window.Galaxy.allied(s,id)||!window.Galaxy.allied(s,x.faction))).sort(sort)[0]
  if(!target)return
  const strength=target.owned?Math.min(7,3+Math.floor(n.conquests/2)+Math.min(2,Math.floor(ai.sorties/3))):6
  const fleet=flot.slice(0,Math.min(strength,flot.length-2))
  b.units=b.units.filter(u=>!fleet.includes(u))
  launch(s,b.index,target.index,id,fleet,target.owned?'raid':'claim')
  if(target.owned)n.raidAt=n.time+Math.max(46,83-5*n.conquests)
  ai.next=n.time+(id===1?68:79);ai.sorties++
 }
 function dock(b,f,side){
  f.ships.forEach((u,j)=>{
   Object.assign(u,{side,id:++b.uid,x:(side?1:-1)*(1.56-.27*Math.floor(j/6)),z:(j%6-2.5)*.34,
    yaw:side?-Math.PI/2:Math.PI/2,speed:0,job:'guard',goal:null,queue:[],target:0,cd:.4,flash:0})
   b.units.push(u);A.fx(b,'launch',u,side,.15)
  })
 }
 function land(s,f){
  const b=N.field(s,f.to)
  // Never inject third parties into a sector encounter or a duel.
  if(b.war)return false
  if(b.faction===f.faction&&!b.owned){dock(b,f,1);return true}
  if(window.Galaxy&&(b.owned&&!window.Galaxy.hostile(s,f.faction)||!b.owned&&window.Galaxy.allied(s,f.faction)&&window.Galaxy.allied(s,b.faction))){
   const port=N.systems(s).find(x=>x.faction===f.faction&&!x.war)
   if(port){f.from=f.to;f.to=port.index;f.left=f.span=N.duration(s,f.from,f.to);f.mission='retour';return false}
   return true
  }
  if(b.owned&&f.mission!=='raid'){
   // Ownership changed en route. Warn the new owner before committing.
   f.mission='raid';f.left=f.span=18
   N.status(s,names[f.faction]+' en approche de '+N.name(f.to))
   return false
  }
  b.war=true;b.wave=0;b.waves=[];b.breach=0;b.lost=b.kills=0
  b.origin=f.from
  if(b.owned){
   b.raid=f.faction;b.invasion=false
   dock(b,f,1)
   N.status(s,'Attaque de '+names[f.faction]+' · '+N.name(f.to))
  }else{
   b.invasion=true;b.rival=f.faction
   dock(b,f,0)
  }
  return true
 }
 function finish(s,b,won){
  const n=s.navy,id=b.rival||b.raid
  if(b.rival){
   if(won){
    b.faction=id;b.factory=null;b.ore=12
    for(const u of b.units){u.side=1;u.yaw=-Math.PI/2}
    N.status(s,names[id]+' prend '+N.name(b.index))
   }
   b.rival=0
  }else{
   if(won){
    N.status(s,N.name(b.index)+' · attaque repoussée')
   }else{
    // Destroyed infrastructure cannot keep building or supplying patrols.
    b.units=b.units.filter(u=>u.side)
    b.queue=[];b.yard=0;b.fort=null;b.orders=defaults()
    if(b.index){
     b.owned=false;b.faction=id;b.ore=18;b.factory=null;n.conquests=Math.max(0,n.conquests-1)
     N.status(s,N.name(b.index)+' perdue · occupée par '+names[id])
    }else{
     const survivors=b.units.splice(0)
     const port=N.systems(s).find(x=>x.faction===id)
     if(port&&survivors.length)launch(s,0,port.index,id,survivors,'retour')
     n.metal=Math.max(N.price+36,n.metal)
     N.status(s,'Rive pillée · reconstruis le chantier et la flotte')
    }
   }
   b.raid=0;b.breach=0
  }
  b.truce=n.time+88
 }
 function configure(s,i,key,value){
  const n=N.init(s),b=N.field(s,i),o=b.orders
  if(!b.owned)return false
  if(key==='reserve'){
   if(!Number.isInteger(value)||value<1||value>6)return false
  }else if(key==='route'){
   if(!Number.isInteger(value)||value< -1||value>=0&&!N.field(s,value)?.owned)return false
   for(const system of N.systems(s))for(const u of A.ships(system,0)){
    if(u.patrol===i+1){delete u.patrol;delete u.stop}
    if(system===b&&u.watch){delete u.watch;u.goal=null;u.job='guard'}
   }
   for(const f of n.flights)if(f.patrol===i+1)delete f.patrol
  }else if(!['support','recruit'].includes(key)||typeof value!=='boolean')return false
  o[key]=value;return true
 }
 const available=b=>combat(b).filter(u=>!u.patrol&&u.job!=='hold'&&u.hp>=u.max*.56)
 function help(s,worlds){
  const n=s.navy
  for(const b of worlds){
   if(!b.owned||!danger(s,b))continue
   const threat=N.count(b,1)+incoming(s,b.index).reduce((c,f)=>c+f.ships.length,0)
   let need=threat+1-combat(b).length-N.incoming(s,b.index)
   const bases=worlds.filter(x=>x.owned&&x.orders.support&&!danger(s,x))
   bases.sort((a,c)=>N.duration(s,a.index,b.index)-N.duration(s,c.index,b.index))
   for(const source of bases){
    const qty=Math.min(N.free(s,b.index),need,combat(source).length-source.orders.reserve)
    if(qty<=0)continue
    const squad=available(source).slice(0,qty)
    if(N.send(s,source.index,b.index,squad.map(u=>u.id))){
     need-=squad.length;n.flights.at(-1).aid=true
    }
   }
  }
 }
 function patrol(s,b){
  const n=s.navy,o=b.orders,i=b.index,j=o.route
  // Finish round trips only after the receiving orbit is secure.
  for(const u of combat(b)){
   if(!u.patrol)continue
   const home=N.field(s,u.patrol-1)
   if(!home.owned||home.orders.route!==i&&home!==b){delete u.patrol;continue}
   if(n.time<u.stop)continue
   if(home===b){delete u.patrol;continue}
   if(combat(b).length<=o.reserve||N.free(s,home.index)<1)continue
   if(N.send(s,i,home.index,[u.id],true))n.flights.at(-1).patrol=home.index+1
  }
  if(j<0)return
  const to=N.field(s,j)
  if(!to.owned){configure(s,i,'route',-1);return}
  if(j===i){
   const patrol=available(b)
   for(let k=0;k<patrol.length;k++){
    const u=patrol[k]
    if(u.job!=='guard')continue
    u.watch=((u.watch??k)%4)+1
    u.job='sweep';u.goal={x:u.watch<3?.69:-.71,z:u.watch===1||u.watch===4?-.62:.62}
   }
   return
  }
  if(danger(s,to)||n.flights.some(f=>f.patrol===i+1)||N.systems(s).some(x=>A.ships(x,0).some(u=>u.patrol===i+1)))return
  const qty=Math.min(2,combat(b).length-o.reserve,N.free(s,j))
  if(qty>0&&N.send(s,i,j,available(b).slice(0,qty).map(u=>u.id),true))n.flights.at(-1).patrol=i+1
 }
 function step(s,d){
  const n=s.navy,worlds=N.systems(s)
  for(const b of worlds)produce(s,b,d)
  n.hostiles=n.hostiles.filter(f=>{
   f.left=Math.max(0,f.left-d)
   return f.left>1e-8||!land(s,f)
  })
  if(n.time<n.planAt)return
  n.planAt=n.time+1
  for(let id=1;id<n.factions.length;id++){
   if(n.galaxy&&!n.galaxy.relations[id].met)continue
   window.Galaxy?.escort(s,worlds,id)
   strategy(s,worlds,id)
  }
  help(s,worlds)
  for(const b of worlds){
   if(!b.owned)continue
   if(b.orders.recruit&&A.base(b)&&!b.queue.length&&N.free(s,b.index)>0){
    const target=Math.min(10,b.orders.reserve+3)
    const k=combat(b).length%3===2?1:0
    if(combat(b).length<target&&n.metal>=N.price+A.stats[k].cost)N.build(s,b.index,k)
   }
   if(!danger(s,b))patrol(s,b)
  }
 }
 return {names,colors,liberated,incursion,incoming,init,step,finish,configure,fortify,cancel,legal,defences,combat}
})()
