'use strict';
// A port owns its warehouses. Each cargo leaves one warehouse exactly once,
// then occupies a ship until the receiving port can unload it.
window.Colonies=(()=>{
 const N=window.Navy,A=window.Armada,G=window.Galaxy
 const names=['Ville','Mine','Usine','Ferme'],goods=['Vivres','Minerai','Kits','Habitants']
 const icons=['city','memory','settings','tree'],crates=['tree','memory','cargo','city']
 const cap=c=>16*c.levels[0],stockCap=c=>100+60*c.levels[0]
 const idle=c=>c.pop-c.workers.reduce((a,x)=>a+x,0)
 const active=b=>!!b?.owned&&!!b.colony
 const ports=s=>s.navy.empire.ports.map(i=>N.field(s,i)).filter(active)
 const charter=90
 function settlement(home){
  return {pop:home?12:4,levels:home?[1,1,1,1]:[1,0,0,1],workers:home?[0,4,4,4]:[0,0,0,4],
   stock:home?[64,40,12]:[24,0,0],auto:true,supply:true,share:true,priority:0,project:null,growth:0,hunger:0}
 }
 function init(s){
  const n=s.navy
  if(n.empire)return
  n.empire={ports:[0],auto:true,clock:0,lines:[],delivered:0,tax:0}
  N.field(s,0).colony=settlement(true)
 }
 function plan(s,b){
  const c=b.colony,w=G.map(s).worlds[b.index]
  const food=.095+(w.good===1||w.good===5?.04:0)
  const powers=window.Civilizations
  const biomatter=powers?.licensed(s,6)?.15:0
  return {food:food*(1+biomatter+(powers?.licensed(s,3)?.25:0)),
   ore:(.11+.035*w.rich)*(1+biomatter+(powers?.licensed(s,2)?.2:0)),industry:w.good===3||w.good===4?.1:.08}
 }
 function balance(s,b){
  const c=b.colony,p=plan(s,b),w=c.workers
  const eat=.019*c.pop
  const yieldAt=k=>window.Streets?.productivity(c,k)??1
  const harvest=w[3]*p.food*yieldAt(3)
  const ratio=c.stock[0]+harvest<eat?.4:1
  const ore=w[1]*p.ore*ratio*yieldAt(1)
  const kits=Math.min(w[2]*p.industry*ratio*yieldAt(2),(c.stock[1]+ore)/2,Math.max(0,stockCap(c)-c.stock[2]))
  return [harvest-eat,ore-2*kits,kits]
 }
 function allocate(s,b){
  const c=b.colony,w=c.workers,p=plan(s,b)
  for(let i=1;i<4;i++)w[i]=Math.min(w[i],4*c.levels[i])
  if(!c.auto){
   while(idle(c)<0)w[w.indexOf(Math.max(...w))]--
   return
  }
  w.fill(0)
  // Secure food before filling jobs in the governor's chosen industry.
  const max=i=>c.levels[i]*4
  w[3]=Math.min(max(3),c.pop,Math.ceil((.019*c.pop+.05)/p.food))
  let left=c.pop-w[3]
  function fill(i,n=max(i)){
   const qty=Math.min(left,max(i)-w[i],n)
   w[i]+=qty;left-=qty
  }
  if(c.priority)fill(c.priority)
  while(left&&(w[1]<max(1)||w[2]<max(2))){
   const mine=w[1]<max(1)&&(w[2]===max(2)||w[1]*p.ore<=w[2]*p.industry*2)
   fill(mine?1:2,1)
  }
  fill(3)
 }
 function assign(s,b,i,delta){
  if(!active(b)||b.war||![1,2,3].includes(i)||![-1,1].includes(delta))return false
  const c=b.colony
  if(delta>0&&(!idle(c)||c.workers[i]>=c.levels[i]*4)||delta<0&&!c.workers[i])return false
  c.auto=false;c.workers[i]+=delta;return true
 }
 function cost(c,k){
  const l=Math.min(6,c.levels[k])
  return {metal:Math.round([90,54,76,45][k]*1.55**l),ore:l*9,time:6+l*4}
 }
 function build(s,b,k,where,upgrade){
  if(!active(b)||b.war||![0,1,2,3].includes(k))return false
  const c=b.colony,x=cost(c,k)
  if(c.project||c.levels[k]>=12||s.navy.metal<x.metal||c.stock[1]<x.ore)return false
  const lot=window.Streets?.prepare(c,k,where,upgrade)
  if(window.Streets&&!lot)return false
  c.project={...x,kind:k,left:x.time,...(lot?{lot}:{})};c.stock[1]-=x.ore;s.navy.metal-=x.metal
  return true
 }
 function stop(s,b){
  if(!active(b)||b.war||!b.colony.project)return false
  const c=b.colony
  c.stock[1]+=c.project.ore;s.navy.metal+=c.project.metal;c.project=null
  return true
 }
 function reload(b,ships){
  if(!active(b)||!b.colony.supply||b.war)return
  const c=b.colony
  for(const u of ships){
   if(c.stock[2]<2)break
   if(!u.charges&&u.kind<4){c.stock[2]-=2;u.charges=12}
  }
 }
 const discount=b=>active(b)&&!b.war&&b.colony.supply&&b.colony.stock[2]>=4
 const shipPrice=(b,k)=>Math.ceil(A.stats[k].cost*(discount(b)?.75:1))
 function produce(s,b){
  const c=b.colony
  if(b.war)return
  if(c.project&&--c.project.left<=0){
   const k=c.project.kind
   window.Streets?.complete(c);c.levels[k]++;c.project=null
   N.status(s,N.name(b.index)+' · '+names[k]+' niv. '+c.levels[k])
  }
  allocate(s,b)
  const rates=balance(s,b)
  for(let i=0;i<3;i++)c.stock[i]=Math.min(Math.max(c.stock[i],stockCap(c)),Math.max(0,c.stock[i]+rates[i]))
  if(c.stock[0]<=0){
   c.growth=0
   if(++c.hunger>=45&&c.pop>2){c.hunger=0;c.pop--;allocate(s,b)}
  }else{
   c.hunger=0
   if(c.pop<cap(c)&&c.stock[0]>=5&&++c.growth>=24){
    c.pop++;c.growth=0;c.stock[0]-=2;allocate(s,b)
   }
  }
  reload(b,A.ships(b,0))
 }
 const bound=(s,to)=>s.navy.empire.lines.find(f=>f.founding&&f.to===to)
 function source(s,i){
  return ports(s).filter(b=>b.index!==i&&!b.war&&b.colony.pop>=8&&b.colony.stock[0]>=24)
   .sort((a,b)=>N.duration(s,a.index,i)-N.duration(s,b.index,i))[0]
 }
 function trip(s,a,b,k,amount,reserve){
  const span=N.duration(s,a.index,b.index)+3
  return {id:++s.navy.next,from:a.index,to:b.index,kind:k,amount,reserve,span,left:0,cargo:0,trips:0,blocked:false}
 }
 function colonize(s,i,from){
  const n=s.navy,b=N.field(s,i),a=from==null?source(s,i):N.field(s,from)
  if(!b?.owned||b.war||b.colony||!active(a)||a.war||bound(s,i)||n.metal<charter||a.colony.pop<8||a.colony.stock[0]<24)return false
  n.metal-=charter;a.colony.pop-=4;a.colony.stock[0]-=24;allocate(s,a)
  const f=trip(s,a,b,3,4,0)
  f.founding=true;f.cargo=4;f.left=f.span;n.empire.lines.push(f)
  N.status(s,'Quatre colons en route vers '+N.name(i))
  return true
 }
 const stock=(c,k)=>k===3?c.pop:c.stock[k]
 const space=(c,k)=>k===3?cap(c)-c.pop:stockCap(c)-c.stock[k]
 function load(s,f){
  const a=N.field(s,f.from),b=N.field(s,f.to)
  if(f.cargo||!active(a)||!active(b)||a.war||b.war)return
  const k=f.kind,c=a.colony,qty=Math.floor(Math.min(f.amount,stock(c,k)-f.reserve,space(b.colony,k)))
  if(qty<=0)return
  if(k===3){c.pop-=qty;allocate(s,a)}
  else c.stock[k]-=qty
  f.cargo=qty;f.left=f.span
 }
 function link(s,from,to,k,qty,reserve){
  const a=N.field(s,from),b=N.field(s,to),e=s.navy.empire
  if(![from,to,k,qty,reserve].every(Number.isInteger)||a===b||!active(a)||!active(b)||a.war||b.war||
   k<0||k>3||qty<1||qty>(k===3?8:80)||reserve<(k===3?4:0)||reserve>stockCap(a.colony))return false
  if(e.lines.some(f=>!f.auto&&!f.founding&&f.from===from&&f.to===to&&f.kind===k))return false
  const f=trip(s,a,b,k,qty,reserve)
  e.lines.push(f);load(s,f)
  return true
 }
 function close(s,id){
  const lines=s.navy.empire.lines,f=lines.find(x=>x.id===id)
  if(!f||f.founding||f.closing)return false
  if(f.cargo)f.closing=true
  else lines.splice(lines.indexOf(f),1)
  return true
 }
 function blocked(s,f){
  const a=N.field(s,f.from),b=N.field(s,f.to)
  return !b.owned||!f.cargo&&!a.owned?'Occupation':b.war||!f.cargo&&a.war?'Blocus':''
 }
 function advance(s,f){
  const n=s.navy,e=n.empire,b=N.field(s,f.to)
  f.blocked=!!blocked(s,f)
  if(f.blocked)return true
  if(!f.cargo){load(s,f);return true}
  if(f.left>0&&--f.left>0)return true
  if(f.founding){
   b.colony=settlement(false);e.ports.push(b.index);allocate(s,b)
   N.status(s,'Colonie fondée · '+N.name(b.index));return false
  }
  const c=b.colony,k=f.kind
  const qty=Math.min(f.cargo,Math.max(0,space(c,k)))
  if(k===3){c.pop+=qty;allocate(s,b)}
  else c.stock[k]+=qty
  f.cargo-=qty;e.delivered+=qty
  if(f.cargo>1e-7){
   // A full warehouse may accept less than the manifest. Return surplus
   // to the sender, or hold it in orbit while the home port is occupied.
   const a=N.field(s,f.from)
   if(!active(a)||a.war)return true
   if(k===3){
    const returning=Math.min(f.cargo,space(a.colony,3))
    a.colony.pop+=returning;f.cargo-=returning;allocate(s,a)
    if(f.cargo)return true
   }else a.colony.stock[k]+=f.cargo
  }
  f.cargo=0;f.trips++
  return !f.closing&&!f.auto&&k!==3
 }
 function distribute(s,list){
  const e=s.navy.empire,available=list.filter(b=>!b.war&&b.colony.share)
  const pending=new Set(e.lines.map(f=>f.to*4+f.kind))
  const reserve=[42,30,18],limit=[16,10,9],outgoing=new Set(e.lines.filter(f=>f.auto).map(f=>f.from))
  for(const b of available){
   const c=b.colony
   for(const k of [0,2,1]){
    if(c.stock[k]>=limit[k]||pending.has(b.index*4+k)||k===1&&!c.levels[2]||k===2&&(!c.supply||!A.base(b)&&!N.count(b)))continue
    let best=null,eta=Infinity
    for(const a of available){
     if(a===b||outgoing.has(a.index)||a.colony.stock[k]<reserve[k]+8)continue
     const d=N.duration(s,a.index,b.index)
     if(d<eta){eta=d;best=a}
    }
    if(!best)continue
    const f=trip(s,best,b,k,24,reserve[k]);f.auto=true
    load(s,f)
    if(f.cargo){e.lines.push(f);outgoing.add(best.index)}
   }
  }
 }
 function step(s,d){
  const e=s.navy.empire
  e.clock+=d
  if(e.clock<1-1e-8)return
  e.clock-=1
  const list=ports(s)
  e.tax=0
  for(const b of list){
   produce(s,b)
   if(!b.war&&!b.colony.hunger)e.tax+=.035*b.colony.pop
  }
  e.lines=e.lines.filter(f=>advance(s,f))
  if(e.auto&&list.length>1&&Math.floor(s.navy.time+1e-6)%6===0)distribute(s,list)
 }
 return {init,step,ports,source,bound,charter,colonize,link,close,blocked,assign,allocate,build,cost,stop,cap,stockCap,idle,balance,plan,stock,space,
  names,goods,icons,crates,reload,shipPrice,discount}
})()
