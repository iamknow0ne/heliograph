'use strict';
// World-space details for Atlas. All distances are expressed in the local
// combat frame. The camera, economy and ship positions belong to the caller.
window.OrbitalArt=(()=>{
 const {cos,sin,PI,min,max}=Math,tau=2*PI
 const mint='#74ffe2',ice='#89dfff',red='#ff7768',gold='#ffd082',white='#fffae5'
 const owner=b=>b.owned?mint:window.Hulls.color(b.faction||0)
 // Sea colour, dust, geological seed, inclination, ring width, satellites.
 const worlds=[
  ['#135c96',ice,28,.32,0,1],          // Rive
  ['#295d7a','#ffdeab',141,-.41,.22,1], // Ivoire
  ['#643388','#ecb0ff',39,.64,0,3],    // Alvéole
  ['#223eb0','#78c8ff',108,-.32,.1,2], // Hune
  ['#9e3824','#ff8968',16,.42,.14,0],  // Silex
  ['#087061','#77ffd9',71,-.63,.19,1], // Mue
  ['#3b3e92','#f5bd66',68,.35,0,2],    // Averse
  ['#47327d','#c7a2ff',130,-.18,.31,3] // Orée
 ]
 function smooth(k){
  k=min(1,max(0,k))
  return k*k*(3-2*k)
 }
 function arc(a,point,r,angle,extent,n,color,strength,stride=1){
  const step=extent/n
  let p=point(r,angle)
  for(let i=1;i<=n;i++){
   const q=point(r,angle+step*i)
   if((i-1)%stride===0)a.line(p,q,color,strength)
   p=q
  }
 }
 const plane=(p,h=0)=>(r,k)=>[p[0]+r*cos(k),p[1]+h,p[2]+r*sin(k)]
 function planet(a,b,t,d){
  const id=b.index||0,far=id>=8
  // Decode the orbital elements from a stable seed. No mutable PRNG during
  // rendering, so a change of ownership never rearranges the moons.
  const key=far?Math.imul((b.sunseed||id)>>>0,2654435761)>>>0:0
  const type=far?key>>>29:id
  const [sea,dust,geology,inclination,width,satellites]=worlds[type]
  const seed=far?key:geology,tilt=far?((key>>>16&255)/255-.5)*1.78:inclination
  const belt=far?((key&4) ? .09+(key>>>5&15)*.024 : 0):width
  const moons=far?key>>>12&3:satellites
  const node=far?(key>>>21&255)*tau/256:0,dx=cos(node),dz=sin(node)
  const close=smooth(d/.94),lit=smooth((d-.11)/.66)
  // Sink the globe before opening the disc. This keeps ships in front of
  // its illuminated limb as their small-scale markers resolve into hulls.
  const c=[-2.75*close,-1.48*smooth(d/.62),-1.15*close],r=1.09-.048*close
  const incline=sin(tilt),depth=cos(tilt)
  const orbit=(R,k)=>{
   const x=R*cos(k),z=R*sin(k)
   return [c[0]+x*dx-z*depth*dz,c[1]+z*incline,c[2]+z*depth*dx+x*dz]
  }
  a.planet(c,r,sea,seed)
  a.glow(c,3.8,dust,.43)
  if(belt){
   // The radial gaps in the bands are fixed, while the particles shear.
   for(let j=0;j<7;j++){
    const u=j/6
    arc(a,orbit,1.18+belt*(u+(j>4?.23:0)),0,tau,d>.25?80:28,
     j===0||j===4?white:dust,(j%2?.18:.38)*(.38+.62*lit))
   }
  }
  if(d<.1)return
  a.glow([2.31,-.85,.2],3.72,dust,.31*lit)
  for(let j=0;j<moons;j++){
   const R=1.48+1.24*belt+.22*j,k=t*(far ? .18/R**1.5 : .1/(1+j*.41))+(far?node:id*2.7)+j*2.09
   const q=orbit(R,k),radius=(j?.055:.096)*lit
   arc(a,orbit,R,0,tau,74,dust,lit*.13)
   a.sphere(q,radius,j?'#8f807d':'#8c9fad',.04)
   a.glow(q,radius*3,dust,.43*lit)
  }
  if(belt)for(let i=0;i<118;i++){
   const u=sin(i*37.4)**2,R=1.18+(u+(u>.72?.23:0))*belt
   const q=orbit(R,i*2.399963+t*.19/(R*R))
   a.point(q,i%4?.012:.023,i%5?dust:white,lit*.55)
  }
  if(type===6){
   // The two suns of Averse pass behind the local orbit.
   for(const sign of [-1,1]){
    const k=t*.055,p=[1.57+.32*sign*cos(k),-2.3+.11*sign*sin(k),-2.41+.38*sign*sin(k)]
    const hue=sign>0?gold:ice
    a.sphere(p,(sign>0?.127:.088)*lit,sign>0?'#ffe9b2':'#ade4ff',1)
    a.glow(p,1.7,hue,.9*lit)
    a.glow(p,.5,hue,.75*lit)
   }
  }
  // Orbital ferries and a bright freight line connect the base to the world.
  const yard=window.Armada.base(b)
  if(yard||b.yard>0){
   const q=orbit(1.19,t*.13+id),end=[-1.68,-.06,0]
   const at=f=>q.map((x,i)=>x+(end[i]-x)*f)
   arc(a,orbit,1.19,0,tau,80,mint,lit*.23)
   a.line(q,end,mint,.17*lit)
   a.point(q,.045,mint,.86*lit)
   for(let j=0;j<3;j++)a.point(at((t*.12+j/3)%1),.024,gold,.75*lit)
  }
  // Distinct belts of debris, well below the selectable plane.
  const count=type===4?146:78
  for(let i=0;i<count;i++){
   const k=i*2.39996323+id+t*.012
   const q=[2.19*cos(k)+sin(k*24)*.22,-.54-.25*sin(i*7.9),1.42*sin(k)+cos(k*9)*.26]
   const radius=lit*(.009+.046*(.5+.5*cos(i*27.3))**4)
   if(radius>.004)a.rock(q,[radius*1.14,radius*.61,radius*.88],i%3?'#5e677c':'#88725b',[i+k,i+t*.114,i*3])
   if(!(i%5))a.point(q,.023,dust,.5*lit)
  }
 }
 function overview(a,b,t,d){
  const col=owner(b)
  const path=plane([0,0,0],-.04),strength=1-smooth(d/.58)
  const radius=b.war?2.16+.1*sin(t*4):1.99
  for(let i=0;i<3;i++)arc(a,path,radius,t*.056+i*tau/3,1.77,14,col,strength*(b.war?.79:.46))
  if(b.war){
   a.glow([0,0,0],5.6,red,strength*(.35+.24*sin(t*5)))
   arc(a,path,radius+.32,-t*.56,tau,28,gold,strength*.84,2)
  }
  for(const u of b.units){
   const hue=u.ally&&!u.side?mint:u.faction?window.Hulls.color(u.faction):u.side?red:mint
   const bright=u.flash>0?white:!u.side&&u.ally?window.Hulls.color(u.ally):hue
   const p=[u.x,u.y||0,u.z]
   if(u.kind>=6){
    const c=u.kind===8?ice:u.kind===7?gold:mint
    a.rod(p,[u.x,.085,u.z],.12,'#7f98a9',.22)
    arc(a,plane(p,.091),.158,0,tau,8,c,.87)
    a.point([u.x,.10,u.z],.18,c)
    a.glow(p,.73,c,.47)
    continue
   }
   if(u.kind===5){
    const R=.205+strength*.085
    a.rod([u.x,-.045,u.z],[u.x,.085,u.z],R*.55,'#6398ac',.42)
    arc(a,plane(p,.054),R,0,tau,18,gold,.96)
    a.point([u.x,.14,u.z],.27,gold)
    a.glow(p,1.13,gold,.69)
    continue
   }
   const k=u.yaw,x=sin(k),z=cos(k),size=window.Armada.stats[u.kind].r*(1+strength*.8)
   const tip=[u.x+x*size,p[1],u.z+z*size],rear=[u.x-x*size,p[1],u.z-z*size]
   a.box(p,[size*.76,size*.39,size*1.8],u.side?hue:'#b0e1e9',[0,k,0],.78)
   for(const s of [-1,1])a.line(tip,[rear[0]+z*size*s*.89,p[1],rear[2]-x*size*s*.89],hue,.95)
   a.point(rear,size*1.13,bright,.9)
   a.glow(p,size*4.85,bright,.59)
   if(u.speed>.01)a.line(rear,[rear[0]-x*u.speed,p[1],rear[2]-z*u.speed],hue,.73)
  }
  for(const p of b.shots){
   const q=[p.x,p.y,p.z]
   a.point(q,.102,p.side?red:ice)
   a.line(q,[p.x-p.dx*.21,p.y,p.z-p.dz*.21],p.side?red:mint,.81)
  }
  for(const e of b.events){
   const age=b.time-e.start,p=[e.x,e.y,e.z]
   if(e.kind==='beam'&&age<.27)a.line([e.ax,e.ay,e.az],p,e.side?red:ice,1-age/.27)
   if((e.kind==='boom'||e.kind==='pulse')&&age<1){
    a.glow(p,2.4,gold,1-age)
    a.point(p,.48,white,(1-age)**3)
    arc(a,plane(p),.16+age*.87,0,tau,18,red,1-age)
   }
  }
 }
 // The enemy drydock sits behind the far edge. Each launched hull is
 // revealed section by section between rails as its build timer counts down.
 function fabrication(a,b,t,d){
  if(!b.owned&&b.factory){
   const f=b.factory,c=owner(b),progress=max(0,min(1,1-f.left/f.time))
   const q=[1.57,-.16,-1.30],at=plane(q)
   arc(a,at,.21,0,tau,32,c,.5,2)
   arc(a,at,.23,-PI/2,tau*progress,40,c,1)
   a.point(at(.23,tau*progress-PI/2),.048,white)
   a.glow(q,.75,c,.48)
   if(d>.32){
    const pos=(x,y,z)=>[q[0]+x,q[1]+y,q[2]+z]
    for(const j of [-1,1]){
     a.box(pos(0,0,j*.102),[.34,.039,.037],'#384468',[0,0,0],.25)
     a.box(pos(0,.022,j*.102),[.33,.012,.013],c,[0,0,0],.92)
     for(const x of [-.14,.14]){
      a.box(pos(x,.016,j*.103),[.049,.06,.065],'#a0a5b7',[0,0,0],.32)
      a.point(pos(x,.05,j*.103),.029,c)
     }
    }
    const width=[.07,.103,.124,.092][f.kind]||.09
    for(let i=0;i<progress*9;i++){
     a.box(pos(-.115+i*.028,.014,0),[.023,.038,width*(.71+.38*sin(i*.38))],i%3?c:'#fef7df',[0,0,0],.48)
    }
    const x=-.13+.26*progress,p=pos(x,.05,0)
    a.line(pos(x,.05,-.10),pos(x,.05,.10),white,.94)
    a.glow(p,.14,c,.89)
    a.point(p,.038,white)
   }
  }
  if(!b.fort)return
  const f=b.fort,q=[f.x,0,f.z],at=plane(q),c=f.kind===8?ice:f.kind===7?gold:mint
  const progress=max(0,min(1,1-f.left/f.time))
  arc(a,at,.143,0,tau,32,c,.62,2)
  arc(a,at,.155,-PI/2,tau*progress,48,gold,1)
  a.glow(q,.38,c,.46)
  for(let i=0;i<12*progress;i++){
   const k=i*tau/12
   a.box(at(.078,k),[.035,.035,.04],i%3?'#3c647e':white,[0,-k,0],.31)
  }
  for(const sign of [-1,1]){
   const k=sign*t*1.83,welder=at(.125,k),weld=at(.074,k+.17)
   welder[1]=.055+.045*progress
   a.rod(welder,weld,.003,c,1)
   a.point(weld,.035,white)
   a.point(welder,.031,c)
   a.glow(weld,.093,c,.86)
  }
 }
 function assembly(a,b,t,d){
  const yard=window.Armada.base(b)
  if(!(b.yard>0)&&!yard)return
  const pending=b.yard>0
  if(!pending&&!b.queue.length)return
  const progress=pending?1-b.yard/5:1-b.queue[0].left/window.Armada.stats[b.queue[0].kind].time
  const hub=[-1.68,0,0],ring=plane(hub,.022),r=.246
  arc(a,ring,r,0,tau,48,ice,.52,2)
  arc(a,ring,r,-PI/2,tau*progress,48,gold,1)
  a.point(ring(r,-PI/2+tau*progress),.038,white)
  a.glow(hub,.81,gold,.43)
  if(d<.28)return
  if(pending){
   for(let j=0;j<12;j++){
    const k=tau*j/12,p=ring(.141,k)
    if(j<progress*12)a.box(p,[.023,.024,.069],j%3?'#7db1c2':gold,[0,-k,0],.55)
    if(j%3===0){
     const q=ring(.216,k),y=[q[0],.135,q[2]]
     a.rod(q,y,.0075,white,.23)
     a.line(y,[hub[0],.09,0],ice,.52)
     a.point(y,.029,ice)
    }
   }
   a.rod([hub[0],-.04,0],[hub[0],.03+.04*progress,0],.037+.044*progress,'#7c9dad',.19)
  }
  for(const sign of [-1,1]){
   const k=t*1.65+sign*PI/2,bot=ring(.21,k),tip=ring(.13,k+.2)
   bot[1]=.126
   a.box(bot,[.04,.02,.025],gold,[0,-k,0],.58)
   a.line(bot,tip,ice,.83)
   a.point(tip,.052,white)
   a.glow(tip,.21,ice,.9)
   for(let i=0;i<5;i++){
    const u=(t*2.8+.2*i)%1
    a.point([tip[0]+u*.059*cos(i*7),.02+.093*u,tip[2]+u*.071*sin(i*7)],.017,gold,.96-u*.92)
   }
  }
 }
 function tactical(a,b,t,d){
  const alpha=smooth((d-.36)/.39)
  for(let i=-9;i<=9;i++){
   const x=i*.21
   a.line([x,-.06,-1.13],[x,-.06,1.13],ice,(b.war?.051:.022)*alpha)
   for(let j=-5;j<=5;j++)a.point([x,-.06,j*.21],.011,ice,.27*alpha)
  }
  for(let j=-5;j<=5;j++)a.line([-1.96,-.06,j*.21],[1.96,-.06,j*.21],ice,(b.war?.051:.022)*alpha)
  for(const sign of [-1,1]){
   const hue=sign<0||b.owned&&!b.war?mint:red
   a.line([sign*1.98,-.055,-1.13],[sign*1.98,-.055,1.13],hue,.36*alpha)
   for(const z of [-1.13,1.13]){
    a.line([sign*1.98,-.055,z],[0,-.055,z],hue,.26*alpha)
    a.point([sign*1.98,-.055,z],.05,hue,alpha)
   }
  }
  if(!b.war)return
  for(const r of b.relays){
   const hue=r.value>=1?mint:gold,x=r.x,z=r.z,p=[x,0,z],at=plane(p,-.023)
   arc(a,at,.294,t*.07,tau,48,hue,.56*alpha,2)
   arc(a,at,.276,-PI/2,tau*r.value,48,hue,.95*alpha)
   a.glow(p,.42,hue,.37*alpha)
   a.ring(p,.076,.006,hue,[0,t,0],.9)
   a.box([x,.04+.02*sin(t*2),z],[.068,.068,.068],hue,[.77,t,PI/4],.75)
   for(let j=0;j<3;j++)a.point(at(.118,t+j*tau/3),.028,hue,alpha)
  }
 }
 function paint(a,b,t,v,reduced,detail){
  const d=min(1,max(0,detail))
  if(reduced)t=0
  planet(a,b,t,d)
  assembly(a,b,t,d)
  fabrication(a,b,t,d)
  if(d>.36)tactical(a,b,t,d)
  if(d>.6)window.Battlefield.paint(a,b,v,reduced,true)
  else overview(a,b,t,d)
 }
 return {paint}
})()
