'use strict';
// Fleet economy and deterministic combat. Coordinates are measured on the orbital plane.
window.Armada=(()=>{
 const stats=[
  {name:'Intercepteur',cost:36,time:3,hp:72,range:.49,damage:9,period:.62,speed:.36,r:.079,role:'Chasseur rapide · capture des relais'},
  {name:'Frégate',cost:84,time:6,hp:208,range:.61,damage:23,period:1.26,speed:.174,r:.118,role:'Lance lourde · blindage frontal'},
  {name:'Corvette',cost:68,time:5,hp:89,range:1.08,damage:34,period:2.55,speed:.215,r:.101,role:'Missile guidé · dégâts de zone'},
  {name:'Secouriste',cost:55,time:4,hp:86,range:.62,damage:10,period:.75,speed:.267,r:.091,role:'Répare automatiquement les alliés proches'},
  {name:'Gardien',hp:440,range:.94,damage:27,period:1.36,speed:.128,r:.181},
  {name:'Chantier',hp:515,range:.57,damage:9,period:.89,speed:0,r:.19},
  {name:'Batterie',hp:182,range:.94,damage:16,period:.86,speed:0,r:.11,cost:74,time:5,role:'Double laser · tir rapide'},
  {name:'Silo',hp:136,range:1.55,damage:40,period:2.9,speed:0,r:.125,cost:126,time:8,role:'Missiles à longue portée · explosion de zone'},
  {name:'Égide',hp:156,range:.62,damage:0,period:1,speed:0,r:.12,cost:99,time:6,role:'Réduit de 45 % les dégâts subis dans le cercle'}
 ]
 const formations=['Chevron','Ligne','Serrée'],cap=14,step=1/40
 const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n))
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
 const bound=p=>{p.x=clamp(p.x,-1.92,1.92);p.z=clamp(p.z,-1.09,1.09);return p}
 const ships=(b,side)=>b.units.filter(u=>u.hp>0&&u.side===side&&u.kind<5&&(side||!b.rival))
 const byId=(b,id)=>b.units.find(u=>u.id===id&&u.hp>0)
 const base=b=>b.units.find(u=>u.kind===5)
 const rng=b=>((b.seed=(Math.imul(b.seed,1664525)+1013904223)>>>0)/4294967296)
 function spawn(b,side,kind,x,z,health=1){
  const st=stats[kind],max=Math.ceil(st.hp*(side?b.strength:b.hull))
  const u={id:++b.uid,side,kind,x,z,y:0,yaw:side?-Math.PI/2:Math.PI/2,speed:0,max,hp:Math.ceil(max*health),flash:0,cd:.22+rng(b)*.53,
   job:'guard',goal:null,target:0,queue:[],special:kind===4?5:0}
  b.units.push(u);return u
 }
 function create({seed=17,stage=0,boss=false,name='Manœuvres',wing=[],favor=[0,0,0],aid=0,integrity=1,boost=false,drill=false}={}){
  const level=stage%8
  const b={version:1,seed:seed>>>0,stage,boss,name,drill,time:0,carry:0,state:'ready',uid:0,serial:0,
   credits:drill?166:130+aid*20,formation:0,rally:{x:-1.03,z:.12},units:[],queue:[],shots:[],events:[],zones:[],
   hull:1+favor[0]*.05,shield:0,shieldCD:0,pulseCD:0,force:1+favor[2]*.075+aid*.13+(boost?.14:0),guard:favor[1],
   strength:(drill?.86:.81+.062*level)*clamp(integrity,.32,1),kills:0,lost:0,built:0,
   relays:[{x:-.27,z:-.71,value:0},{x:.27,z:.71,value:0}],wave:0,
   waves:boss?[11,26,44]:level>=4?[10,24]:[12]}
  spawn(b,0,5,-1.68,0)
  const roster=wing.slice(0,cap)
  for(const kind of [0,0,1,2])if(roster.length<4)roster.push({kind,hp:1})
  roster.forEach(({kind,hp},i)=>{
   const row=i%5,col=Math.floor(i/5)
   spawn(b,0,kind,-1.17+.27*col-.06*Math.abs(row-2),-.66+.33*row,clamp(hp+.29,.55,1))
  })
  const enemies=[0,1,0,2,0]
  if(level>1)enemies.push(1)
  if(level>4)enemies.push(2)
  if(boss)enemies.push(4)
  else if(drill)enemies.push(1)
  enemies.forEach((kind,i)=>spawn(b,1,kind,i<5?.98+.11*Math.abs(2-i):1.63,(i<5?i-2:i-6)*.36))
  return b
 }
 function fx(b,kind,to,side,size=.1,from=to){
  b.events.push({kind,start:b.time,id:++b.serial,x:to.x,y:to.y||0,z:to.z,ax:from.x,ay:from.y||0,az:from.z,side,size})
  if(b.events.length>80)b.events.shift()
 }
 function toggle(b){
  if(b.state==='run'){b.state='paused';return true}
  if(b.state==='paused'||b.state==='ready'){b.state='run';return true}
  return false
 }
 const ended=b=>b.state==='won'||b.state==='lost'
 const room=b=>cap-ships(b,0).length-b.queue.length
 function build(b,k){
  if(ended(b)||!Number.isInteger(k)||k<0||k>3||room(b)<1||b.queue.length>=6||b.credits<stats[k].cost)return false
  b.credits-=stats[k].cost;b.queue.push({kind:k,left:stats[k].time});return true
 }
 function cancel(b,i){
  if(ended(b)||!Number.isInteger(i)||!b.queue[i])return false
  const q=b.queue[i]
  if(q.rebate&&b.colony)b.colony.stock[2]+=4
  b.credits+=stats[q.kind].cost-(q.rebate||0);b.queue.splice(i,1);return true
 }
 function formation(b,group,point){
  const center=group.reduce((p,u)=>({x:p.x+u.x/group.length,z:p.z+u.z/group.length}),{x:0,z:0})
  const yaw=Math.atan2(point.x-center.x,point.z-center.z),n=group.length
  const list=group.slice().sort((a,c)=>((a.z-c.z)*-Math.sin(yaw)+(a.x-c.x)*Math.cos(yaw)))
  return list.map((u,i)=>{
   const cols=b.formation===2?Math.ceil(Math.sqrt(n)):Math.min(n,6),row=Math.floor(i/cols)
   const dx=i%cols-(Math.min(n-row*cols,cols)-1)*.5
   const x=dx*(b.formation===2?.18:.245),z=(b.formation===0?-.12*Math.abs(dx):0)-row*.215
   return [u,bound({x:point.x+Math.cos(yaw)*x+Math.sin(yaw)*z,z:point.z-Math.sin(yaw)*x+Math.cos(yaw)*z})]
  })
 }
 function assign(u,order){u.goal=order.goal;u.target=order.target;u.job=order.job}
 function command(b,ids,job,point,enemy=0,append=false){
  if(ended(b)||b.rival)return false
  const group=ships(b,0).filter(u=>ids.includes(u.id))
  if(!group.length||!['move','attack','sweep','hold','guard'].includes(job))return false
  const foe=byId(b,enemy)
  if(job==='attack'&&foe?.side!==1)return false
  const march=job==='move'||job==='sweep'
  if(march&&(!Number.isFinite(point?.x)||!Number.isFinite(point?.z)))return false
  for(const [u,slot] of march?formation(b,group,point):group.map(u=>[u,null])){
   if(!append){delete u.patrol;delete u.stop;delete u.watch}
   const next={job,target:job==='attack'?enemy:0,goal:slot}
   if(append&&u.job!=='guard'&&u.job!=='hold'&&u.queue.length<8)u.queue.push(next)
   else {u.queue=[];assign(u,next)}
  }
  return true
 }
 function advance(u){assign(u,u.queue.shift()||{job:'guard',goal:null,target:0})}
 function ability(b,k,point){
  if(b.state!=='run'||b.rival)return false
  if(k==='shield'&&b.shieldCD<=0){
   b.shield=5;b.shieldCD=23
   for(const u of b.units)if(!u.side)fx(b,'shield',u,0,stats[u.kind].r)
   return true
  }
  if(k==='pulse'&&b.pulseCD<=0&&Number.isFinite(point?.x)&&Number.isFinite(point?.z)){
   b.pulseCD=19;b.zones.push({...bound({x:point.x,z:point.z}),start:b.time,end:b.time+.95,r:.418,side:0});return true
  }
  return false
 }
 function damage(b,u,n,from){
  if(u.hp<=0)return
  const dot=(from.x-u.x)*Math.sin(u.yaw)+(from.z-u.z)*Math.cos(u.yaw)
  const frontal=u.kind===1&&dot>dist(u,from)*.45
  const shielded=!u.side&&b.units.some(v=>v.kind===8&&v.hp>0&&dist(u,v)<=stats[8].range)
  const ratio=u.side?1:(b.shield>0?.29:1)*(1-.05*b.guard)*(shielded?.55:1)
  u.hp=Math.max(0,u.hp-n*ratio*(frontal?.69:1));u.flash=.17
  if(!u.hp){
   if(u.side){b.kills++;if(!b.rival)b.credits+=u.kind===4?35:13}else if(u.kind<5)b.lost++
   fx(b,'boom',u,u.side,stats[u.kind].r*1.22)
  }else fx(b,'hit',u,u.side,stats[u.kind].r*.68)
 }
 function fire(b,u,v){
  const bonus=u.charges>0?1.25:1
  if(u.charges>0)u.charges--
  const st=stats[u.kind],n=st.damage*bonus*(u.side?.84+Math.min(.24,b.stage*.02):b.force)
  u.cd=st.period
  if(u.kind===3){
   v.hp=Math.min(v.max,v.hp+st.damage*bonus)
   fx(b,'repair',v,u.side,.09,u);return
  }
  if(u.kind===6){
   const x=Math.sin(u.yaw),z=Math.cos(u.yaw)
   for(const d of [-.03,.03])fx(b,'beam',v,0,.07,{x:u.x+.108*x+d*z,z:u.z+.108*z-d*x,y:.052})
   damage(b,v,n,u);return
  }
  if(u.kind===1||u.kind===4){
   fx(b,'beam',v,u.side,st.r,u);damage(b,v,n,u);return
  }
  const missile=u.kind===2||u.kind===7
  b.shots.push({id:++b.serial,kind:missile?'missile':'bolt',side:u.side,x:u.x,z:u.z,y:u.y,dx:Math.sin(u.yaw),dy:0,dz:Math.cos(u.yaw),
   ax:u.x,az:u.z,speed:missile?.88:2.55,target:v.id,damage:n,age:0})
 }
 function projectiles(b,dt){
  b.shots=b.shots.filter(p=>{
   p.age+=dt
   const v=byId(b,p.target)
   if(!v||p.age>4)return false
   const d=dist(p,v),r=stats[v.kind].r,step=p.speed*dt
   if(d<step+r*.7){
    const from={x:p.ax,z:p.az}
    damage(b,v,p.damage,from)
    if(p.kind==='missile'){
     fx(b,'pulse',v,p.side,.093)
     for(const q of b.units)if(q.side!==p.side&&q!==v&&dist(q,v)<.254)damage(b,q,p.damage*.45,from)
    }
    return false
   }
   p.dx=(v.x-p.x)/d;p.dz=(v.z-p.z)/d
   p.x+=p.dx*step;p.z+=p.dz*step
   p.y=p.kind==='missile'?Math.min(1,d/.28)*.14*Math.sin(Math.min(p.age*3,Math.PI*.73)):0
   return true
  })
  b.zones=b.zones.filter(z=>{
   if(z.end>b.time)return true
   fx(b,'pulse',z,z.side,z.r)
   for(const u of b.units)if(u.side!==z.side&&dist(u,z)<z.r)damage(b,u,z.side?58:85,z)
   return false
  })
 }
 function closest(u,others,heal=false){
  let best=null,score=Infinity
  for(const v of others){
   if(!v.hp||u===v||heal&&v.max-v.hp<1)continue
   const d=dist(u,v)+(heal?.26*v.hp/v.max:v.kind===3?-.12:0)
   if(d<score){score=d;best=v}
  }
  return best
 }
 function pilot(b,u,allies,enemies,dt){
  const st=stats[u.kind],medic=u.kind===3
  u.cd=Math.max(0,u.cd-dt);u.flash=Math.max(0,u.flash-dt);u.speed=0
  if(u.kind===8)return
  if(u.target&&!byId(b,u.target))advance(u)
  const v=medic?closest(u,allies,true):byId(b,u.target)||closest(u,enemies)
  let waypoint=u.goal
  if(waypoint){
   // A stacked destination may already be occupied by a friendly hull.
   const remaining=dist(u,waypoint)
   if(remaining<.044||remaining<.28&&allies.some(v=>v!==u&&dist(v,waypoint)<stats[v.kind].r)){
    advance(u);waypoint=u.goal
   }
  }
  const d=v?dist(u,v):Infinity
  const chase=u.side||b.rival||u.watch&&b.war||u.job==='attack'||u.job==='sweep'&&d<st.range+.32
  if(u.job!=='move'&&v&&(d<=st.range+stats[v.kind].r*.48||chase||medic&&u.job==='guard')){
   waypoint=null
   if(d>st.range+stats[v.kind].r*.48)waypoint=v
   else{
    u.yaw=Math.atan2(v.x-u.x,v.z-u.z)
    if(!u.cd)fire(b,u,v)
   }
  }else if(medic&&u.job==='attack')waypoint=closest(u,allies.filter(x=>x.kind!==5))
  if(u.kind===4&&v&&(u.special-=dt)<=0){
   u.special=7
   b.zones.push({x:v.x,z:v.z,start:b.time,end:b.time+1.86,r:.38,side:1})
  }
  if(st.speed&&u.job!=='hold'&&waypoint){
   const angle=Math.atan2(waypoint.x-u.x,waypoint.z-u.z)
   const diff=Math.atan2(Math.sin(angle-u.yaw),Math.cos(angle-u.yaw))
   u.yaw+=clamp(diff,-dt*6,dt*6)
   u.speed=st.speed*(Math.abs(diff)>1.1?.24:1)
   u.x+=dt*u.speed*Math.sin(u.yaw);u.z+=dt*u.speed*Math.cos(u.yaw)
  }
  bound(u)
 }
 function separate(units){
  for(let i=0;i<units.length;i++)for(let j=i+1;j<units.length;j++){
   const a=units[i],b=units[j],r=(stats[a.kind].r+stats[b.kind].r)*.89,d=dist(a,b)
   if(d>=r||a.kind>=5&&b.kind>=5)continue
   const x=(d?(a.x-b.x)/d:1)*(r-d),z=(d?(a.z-b.z)/d:0)*(r-d)
   const weight=a.kind>=5?0:b.kind>=5?1:.5
   a.x+=x*weight;a.z+=z*weight;b.x-=x*(1-weight);b.z-=z*(1-weight);bound(a);bound(b)
  }
 }
 const income=b=>2.3+2.6*b.relays.filter(r=>r.value>=1).length
 function tick(b,dt){
  b.time+=dt;b.pulseCD=Math.max(0,b.pulseCD-dt);b.shield=Math.max(0,b.shield-dt);b.shieldCD=Math.max(0,b.shieldCD-dt)
  b.events=b.events.filter(e=>b.time-e.start<2.4)
  if(ended(b))return
  if(b.war!==false)for(const r of b.relays){
   let count=0
   for(const u of b.units)if(dist(u,r)<.294)count+=u.side?-1:1
   r.value=clamp(r.value+dt*.38*clamp(count,-2,2),0,1)
  }
  if(b.index==null)b.credits=Math.min(999,b.credits+income(b)*dt)
  if(b.queue.length&&base(b)&&(b.queue[0].left-=dt)<=0){
   const {kind}=b.queue.shift(),u=spawn(b,0,kind,-1.57,b.built%2?.28:-.28)
   b.built++;fx(b,'launch',u,0,.15)
   command(b,[u.id],'sweep',b.rally)
  }
  if(b.war!==false&&b.waves.length&&b.time>=b.waves[0]){
   b.waves.shift();b.wave++
   for(const k of [-1,1]){
    const u=spawn(b,1,k<0?0:b.wave%2?2:1,1.78,k*(.58+rng(b)*.39))
    fx(b,'launch',u,1,.16)
   }
  }
  const teams=[b.units.filter(u=>!u.side),b.units.filter(u=>u.side)]
  for(const u of b.units)if(u.hp>0)pilot(b,u,teams[u.side],teams[1-u.side],dt)
  projectiles(b,dt);separate(b.units)
  b.units=b.units.filter(u=>u.hp>0)
  if(b.war===false)return
  if(b.raid){
   // Occupation takes eight uninterrupted seconds without resistance.
   const defence=b.units.some(u=>!u.side&&u.kind!==3&&u.kind!==8)
   b.breach=defence?0:(b.breach||0)+dt
   if(ships(b,1).length&&b.breach<8)return
  }
  const alive=b.raid?b.breach<8:b.invasion?b.units.some(u=>!u.side&&u.kind!==3):!!base(b)
  if(!alive||!ships(b,1).length){
   b.state=alive?'won':'lost';b.finished=b.time;b.shots=[];b.zones=[]
  }
 }
 function update(b,seconds){
  if(b.state!=='run'&&!ended(b)||b.time-b.finished>2.45||!Number.isFinite(seconds))return
  b.carry+=clamp(seconds,0,.25)
  while(b.carry+1e-10>=step){tick(b,step);b.carry-=step}
 }
 return {spawn,fx,create,build,cancel,room,toggle,update,command,ability,byId,ships,stats,formations,cap,ended,base,income,bound}
})()
