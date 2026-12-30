'use strict';
// The campaign owns the hulls. A convoy moves them between systems, never copies them.
window.Navy=(()=>{
 const A=window.Armada,price=110,buildTime=5
 const name=i=>i>=8?window.Galaxy.name(i):i?destinations[i-1][0]:'Rive'
 const field=(s,i)=>i===0?s.navy.systems[0]||s.mapRun.fight.rts:i>=8?s.navy.galaxy?.outposts[i]:s.navy.systems[i]
 const count=(b,side=0)=>A.ships(b,side).length
 const systems=s=>s.navy.systems.map((b,i)=>field(s,i)).concat(Object.values(s.navy.galaxy?.outposts||{}))
 const incoming=(s,i)=>s.navy.flights.reduce((n,f)=>n+(f.to===i?f.ships.length:0),0)
 const free=(s,i)=>A.room(field(s,i))-incoming(s,i)
 const status=(s,text)=>{
  const n=s.navy
  n.report=text;n.until=n.time+6
  remember(s,text)
 }
 function init(s){
  if(s.navy){window.Front?.init(s);window.Galaxy?.init(s);window.Colonies?.init(s);return s.navy}
  const n=s.navy={metal:314,next:0,time:0,conquests:0,paused:false,flights:[],systems:[],until:0}
  const prior=s.mapRun?.fight?.rts
  for(let i=0;i<8;i++){
   const b=i===0&&prior?prior:A.create({seed:s.core.key+i*239,stage:Math.max(0,i-1),boss:i===7,wing:i?[]:s.mapRun?.wing})
   b.index=i;b.owned=!i;b.yard=0;b.war=false;b.state='run'
   if(!i&&prior){
    b.war=true;n.paused=true;n.systems.push(null);n.metal+=b.credits
   }else{
    b.units=b.units.filter(u=>i?u.side:!u.side&&u.kind!==5)
    b.waves=[];b.name=name(i)
    if(i===1)b.units.splice(3)
    if(i===2)b.units.pop()
    n.systems.push(b)
   }
   for(const u of A.ships(b,0))u.hull=++n.next
  }
  window.Front?.init(s);window.Galaxy?.init(s);window.Colonies?.init(s)
  return n
 }
 const yardSpeed=s=>1+.07*(s.legacy?.rings||0)
 function yard(s,i){
  const n=init(s),b=field(s,i)
  if(!b.owned||b.yard||A.base(b)||n.metal<price)return false
  n.metal-=price;b.yard=buildTime/yardSpeed(s)
  return true
 }
 function buildDuration(s,b,k){
  const c=window.Civilizations
  const factor=1-(c?.licensed(s,1)?.15:0)-(c?.licensed(s,5)?.1:0)
  return A.stats[k].time*(window.Colonies?.discount(b)?.75:1)*factor/yardSpeed(s)
 }
 function build(s,i,k){
  const n=init(s),b=field(s,i)
  if(!A.base(b)||free(s,i)<1)return false
  const kit=window.Colonies?.discount(b)&&A.stats[k]&&k>=0&&k<=3
  const rebate=kit?A.stats[k].cost-window.Colonies.shipPrice(b,k):0
  b.credits=n.metal+rebate
  if(!A.build(b,k)){b.credits=n.metal;return false}
  const q=b.queue.at(-1)
  q.left=buildDuration(s,b,k)
  if(kit){
   b.colony.stock[2]-=4
   q.rebate=rebate
  }
  n.metal=b.credits;return true
 }
 function cancel(s,i,k){
  const b=field(s,i)
  b.credits=s.navy.metal
  if(!A.cancel(b,k))return false
  s.navy.metal=b.credits;return true
 }
 const duration=(s,from,to)=>from>=8||to>=8?window.Galaxy.travel(s,from,to):Math.round((6+Math.hypot(...position(s,from).map((x,i)=>x-position(s,to)[i]))*5)/(1+.09*(s.core.nodes[to-1]||0)))
 function position(s,i){return i>=8?window.Galaxy.map(s).worlds[i].pos:i?window.AtlasHubs(s)[i-1].pos:[0,0,0]}
 function send(s,from,to,ids,automatic=false){
  const n=init(s)
  if(!Number.isInteger(to)||!Number.isInteger(from)||from===to||to<0||from<0)return false
  const a=field(s,from),b=field(s,to)
  if(!a?.owned||!b||!b.owned&&window.Galaxy&&!window.Galaxy.hostile(s,b.faction))return false
  const ships=A.ships(a,0).filter(u=>ids.includes(u.id))
  if(!ships.length||free(s,to)<ships.length||!b.owned&&!ships.some(u=>u.kind!==3)&&!b.war)return false
  const span=duration(s,from,to)
  window.Colonies?.reload(a,ships)
  for(const u of ships){delete u.watch;delete u.patrol;delete u.stop}
  a.units=a.units.filter(u=>!ships.includes(u))
  n.flights.push({id:++n.next,from,to,left:span,span,ships})
  if(!automatic)status(s,name(from)+' → '+name(to)+' · '+ships.length+' en transit')
  return true
 }
 function arrive(s,f){
  const b=field(s,f.to)
  if(!b.owned&&window.Galaxy&&!window.Galaxy.hostile(s,b.faction)){
   // A third party claimed the target mid-flight. Divert to a safe port.
   const port=systems(s).find(x=>x.owned&&free(s,x.index)>=f.ships.length)
   if(!port)return false
   f.from=f.to;f.to=port.index;f.left=f.span=duration(s,f.from,f.to)
   delete f.patrol;status(s,'Traité respecté · retour vers '+name(f.to))
   return false
  }
  if(!b.owned&&!b.war){
   b.war=true;b.invasion=true
   b.waves=[]
   b.wave=0
   status(s,'Contact hostile · '+name(f.to))
  }else if(!f.patrol)status(s,name(f.to)+' · renforts en orbite')
  f.ships.forEach((u,j)=>{
   const k=j%6
   Object.assign(u,{id:++b.uid,x:-1.47+.245*Math.floor(j/6),z:(k-2.5)*.33,yaw:Math.PI/2,cd:.23,flash:0,target:0,job:'guard',goal:null,queue:[]})
   b.units.push(u);A.fx(b,'launch',u,0,.14)
  })
  A.command(b,f.ships.map(u=>u.id),'sweep',b.war?{x:1.55,z:0}:{x:-.43,z:0})
  if(f.patrol&&b.owned)for(const u of f.ships){u.patrol=f.patrol;u.stop=s.navy.time+9}
  return true
 }
 function deploy(s){
  const n=init(s),home=field(s,0)
  if(home.war)return n.systems[0]===null
  if(n.hostiles?.some(f=>f.to===0))return false
  if(!A.base(home))return false
  const enc=window.Sectors.deploy(s)
  if(!enc)return false
  for(const u of A.ships(enc,1))home.units.push({...u,id:++home.uid})
  Object.assign(home,{name:enc.name,stage:enc.stage,war:true,boss:enc.boss,force:enc.force,guard:enc.guard,strength:enc.strength,
   wave:0,waves:enc.waves.map(t=>t+home.time),lost:0,kills:0,built:0})
  s.mapRun.fight.rts=home;n.systems[0]=null
  status(s,'Rive attaquée · '+enc.name)
  return true
 }
 function pacify(b){
  b.state='run';b.war=false;b.invasion=false;b.name=name(b.index)
  b.waves=[];b.shots=[];b.zones=[];delete b.finished
  for(const r of b.relays)r.value=0
  for(const u of b.units)Object.assign(u,{job:'guard',queue:[],target:0,goal:null,speed:0})
 }
 function withdraw(s){
  if(s.navy&&s.navy.systems[0]===null){
   const b=field(s,0)
   b.units=b.units.filter(u=>!u.side)
   pacify(b);s.navy.systems[0]=b
  }
 }
 function finish(s,b){
  const n=s.navy,won=b.state==='won',i=b.index
  if(b.rival||b.raid){
   window.Front.finish(s,b,won);pacify(b);return
  }
  if(i===0){
   window.Sectors.settle(s,b)
   n.systems[0]=b
   b.units=b.units.filter(u=>!u.side)
   if(!won){
    while(b.queue.length)A.cancel(b,0)
    n.metal=Math.max(price,b.credits)
   }
   status(s,won?'Rive défendue · secteur sécurisé':'Chantier perdu · reconstruis à Rive')
   n.refresh=true
  }else if(won){
   const first=!b.claimed
   b.owned=true;n.conquests++;if(first)n.metal+=70
   b.former=b.faction||0;b.faction=0;b.claimed=true;b.truce=n.time+82;b.factory=null;b.ore=0
   status(s,name(i)+' conquise · +6 % de production'+(first?' · +70 métal':''))
  }else{
   b.units=b.units.filter(u=>u.side)
   status(s,'Assaut repoussé · '+name(i)+' conserve ses dégâts')
  }
  pacify(b)
 }
 const income=s=>1.7+(s.navy.empire?.tax||0)+s.navy.conquests*.82+systems(s).reduce((n,b)=>n+(b.war&&!b.rival?A.income(b)-2.3:0),0)
 function tick(s,dt){
  const n=init(s)
  if(n.paused||s.pending||!Number.isFinite(dt)||dt<=0)return
  for(let left=dt;left>1e-8;left-=.25){
   const d=Math.min(left,.25)
   n.time+=d;n.metal=Math.min(9999,n.metal+income(s)*d)
   window.Front?.step(s,d);window.Galaxy?.step(s,d);window.Colonies?.step(s,d)
   for(const b of systems(s)){
    if(b.yard>0&&(b.yard=Math.max(0,b.yard-d))===0){
     const u=A.spawn(b,0,5,-1.68,0)
     A.fx(b,'launch',u,0,.26)
     status(s,name(b.index)+' · chantier opérationnel')
    }
    if(!b.owned&&!b.war&&!b.events.length)continue
    if(!b.war&&A.base(b))for(const u of b.units)u.hp=Math.min(u.max,u.hp+d*u.max*.024)
    if(!b.war&&!b.queue.length&&!b.events.length&&!b.shots.length&&!b.zones.length&&!b.shieldCD&&!b.pulseCD&&
      !b.units.some(u=>u.goal||u.queue.length||u.speed>.001||u.flash||u.job!=='guard'&&u.job!=='hold'||u.kind===3&&b.units.some(x=>x.hp<x.max)))continue
    b.credits=n.metal
    const before=b.built
    A.update(b,d)
    n.metal=b.credits
    if(before!==b.built)for(const u of A.ships(b,0))if(!u.hull)u.hull=++n.next
    if(!A.base(b)&&b.queue.length){
     while(b.queue.length)A.cancel(b,0)
     n.metal=b.credits
    }
    if(A.ended(b))finish(s,b)
   }
   n.flights=n.flights.filter(f=>{f.left=Math.max(0,f.left-d);if(f.left>1e-8||field(s,f.to).rival)return true;return !arrive(s,f)})
  }
 }
 return {init,tick,status,build,cancel,send,field,systems,count,free,yard,price,buildTime,buildDuration,deploy,withdraw,name,income,duration,position,incoming}
})()
