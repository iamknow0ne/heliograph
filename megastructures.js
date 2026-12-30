'use strict';
// Prism geometry is expressed either in the local tactical frame or on the
// intergalactic chart. The cache below holds stars, never simulation state.
window.Monuments=(()=>{
 const {sin,cos,PI,max,min,sqrt,floor}=Math,tau=PI*2
 const clamp=(n,lo=0,hi=1)=>max(lo,min(hi,n))
 const smooth=x=>clamp(x)**2*(3-2*clamp(x))
 const mix=(l,r,u)=>l+(r-l)*u
 const white='#fff7d9',gold='#ffd07e',sunset='#ff773b',ice='#80d9ff',mint='#64ffe1',steel='#6687a9',violet='#ca94ff'
 const hues=[gold,mint,ice]
 const titles=['Essaim de Dyson','Anneau orbital','Planète artificielle']
 const modes=['Récolte','Génie','Escorte']
 const modeColors=[mint,gold,ice]
 const level=w=>clamp((w.level||0)+(w.progress||0),0,5)
 // Orthonormal frame matching Prism's Rz(tilt) * Ry(-angle) convention.
 const plane=(p,tilt=0)=>{
  const c=cos(tilt),s=sin(tilt)
  return (r,k,h=0)=>[p[0]+c*r*cos(k)-h*s,p[1]+s*r*cos(k)+h*c,p[2]+r*sin(k)]
 }
 function path(a,fn,n,c,light,dash=1){
  let p=fn(0)
  for(let j=1;j<=n;j++){
   const q=fn(j/n)
   if((j-1)%dash===0)a.line(p,q,c,light)
   p=q
  }
 }
 function flare(a,p,r,color,strength){
  a.glow(p,r,color,strength)
  a.point(p,r*.156,white,strength)
 }
 // Incomplete arcs end in a bright welding head. On completion the
 // maintenance traffic loops around a closed track.
 function beacon(a,at,r,l,t,lit){
  const u=l/5
  if(u<1)path(a,k=>at(r,tau*(u+k*(1-u))),32,ice,.29,2)
  const p=at(r,u<1?tau*u:t*.66)
  flare(a,p,r*.29,lit,.96)
  if(u<1){
   for(const side of [-1,1]){
    const q=at(r*1.12,tau*u+.09,.07*side*r)
    a.line(p,q,lit,.63)
    a.point(q,r*.031,white)
   }
  }
 }
 // Inclined collector swarms. Each orbit fills separately. Rotation and
 // counter-rotation reveal the empty spaces between adjacent sails.
 function dyson(a,p,r,l,t,fine,lit){
  if(fine)a.sun(p,r*.395)
  else a.sphere(p,r*.395,gold,.99)
  a.glow(p,2.4*r,sunset,.64)
  a.glow(p,1.3*r,gold,.85)
  for(let j=0;j<3;j++){
   const tilt=[-.76,.47,1.45][j],at=plane(p,tilt)
   const R=r*(.71+.143*j),angle=(j===1?-1:1)*t*.34/(1+.24*j)+2.4*j
   const n=fine?22:10,fill=clamp((l*3/5)-j)
   path(a,u=>at(R,tau*u+angle),fine?50:20,lit,.23+fill*.45,fill?1:2)
   for(let i=0;i<fill*n;i++){
    const k=angle+tau*i/n,q=at(R,k)
    const rot=[0,-k,tilt]
    a.box(q,[r*.037,r*.176,R*(fine?.22:.36)],i%4?'#b47a3c':white,rot,.56)
    if(!fine)continue
    a.box(at(R+.024*r,k),[.012*r,r*.142,R*.19],i%4?'#144886':'#76baff',rot,.57)
    for(const z of [-1,1])a.line(at(R+r*.032,k-.09,z*r*.023),at(R+r*.032,k+.09,z*r*.023),ice,.5)
    if(i%4===0){
     const u=(t*.63+i*.23)%1
     a.line(at(.39*r,k),q,gold,.28)
     flare(a,at(mix(.39*r,R,u),k),r*.114,gold,.88)
    }
   }
   if(fine&&fill>0)flare(a,at(R,angle+tau*fill),r*.29,lit,.88)
  }
 }
 // Paired rails support a continuously inhabited band. Traffic starts as
 // soon as the first segment is complete, turning back at its last dock.
 function annulus(a,p,r,l,t,fine,lit){
  const tilt=.32,at=plane(p,tilt),n=fine?60:22
  const extent=l/5
  for(const d of [-1,1]){
   const R=r*(1+d*.037)
   if(extent===1&&fine)a.ring(p,R,r*.008,steel,[0,0,tilt],.48)
   if(extent)path(a,u=>at(R,u*tau*extent),n,lit,.88)
  }
  for(let j=0;j<n*extent;j++){
   const k=tau*(j+.5)/n,rot=[0,-k,tilt]
   a.box(at(r,k),[r*.061,r*.044,r*tau*.94/n],j%4?steel:white,rot,.36)
   if(!fine)continue
   const R=r*(1.055+(j%5===0?.054:.014*sin(j*6.92)))
   a.box(at(R,k),[r*.04,r*.053,r*.047],j%5?ice:white,rot,.45)
   a.point(at(R+.024*r,k),.022*r,j%5?lit:gold,.96)
   if(!(j%5)){
    a.rod(at(r,k),at(R,k),r*.016,steel,.31)
    for(const sign of [-1,1])a.box(at(R,k,sign*.057*r),[r*.058,r*.074,r*.021],gold,rot,.6)
    flare(a,at(R+.043*r,k),.131*r,lit,.74)
   }
  }
  if(fine)for(let j=0;j<7;j++){
   const k=(.5+.5*sin(t*.4+j*tau/7))*extent*tau
   a.point(at(r,k,.031*r),.029*r,white)
  }
  beacon(a,at,r,l,t,lit)
 }
 // A new world accretes around a molten spindle. Latitude hoops and
 // meridians shrink into the biosphere as the last districts are enclosed.
 function planet(a,p,r,l,t,fine,lit,seed){
  const u=l/5,R=r*(.21+u*.58),at=plane(p,-.47)
  if(l>=3&&fine)a.planet(p,R,'#146c91',seed)
  else a.sphere(p,R,l>=3?ice:'#cf5131',.58)
  a.glow(p,r*1.91,l>=3?lit:sunset,.55)
  const shell=.8*r
  for(let j=-2;j<=2;j++){
   const h=shell*j*.35,R=sqrt(shell*shell-h*h)
   path(a,v=>at(R,tau*v,h),fine?42:16,j<0?steel:lit,.66,Math.abs(j)>l?2:1)
  }
  for(let j=0;j<(fine?12:6);j++){
   const k=t*.14+j*tau/(fine?12:6)
   path(a,u=>at(shell*sin(u*PI),k,shell*cos(u*PI)),fine?20:8,j%3?steel:gold,.84)
   if(!fine||j>12*u)continue
   for(let m=-2;m<=2;m++){
    const h=shell*m*.35,rim=sqrt(shell*shell-h*h)
    const q=at(rim*1.023,k,h)
    a.box(q,[r*.044,r*.069,r*.103],m%2?white:ice,[0,-k,-.47],.69)
    if(!(j%2))flare(a,q,.105*r,lit,.87)
   }
  }
  for(const sign of [-1,1]){
   const x=at(0,0,sign*r*.78),y=at(0,0,sign*r*1.06)
   a.rod(x,y,r*.061,gold,.52);flare(a,y,.32*r,lit,.81)
  }
  path(a,u=>at(r,u*tau),fine?64:24,lit,.52)
  beacon(a,at,r,l,t,lit)
 }
 const models=[dyson,annulus,planet]
 // Supply pulses travel along bowed trajectories, darkening under blockade.
 function flow(a,p,q,t,color,available,bend){
  const at=v=>p.map((x,j)=>mix(x,q[j],v)+(j===1?bend*4*v*(1-v):0))
  path(a,at,30,color,available?.51:.23,available?1:2)
  if(!available)return
  for(let i=0;i<3;i++){
   const v=(t*.19+i/3)%1
   const spot=at(v)
   a.line(at(max(0,v-.053)),spot,color,.93)
   flare(a,spot,.116,color,.91)
  }
 }
 function orbit(a,s,b,t,reduced,detail){
  const state=s.legacy
  if(!state)return
  // Completed projects persist when an expedition departs. A new stage
  // erected at the same site takes precedence over its earlier model.
  const structures=[]
  for(const g of state.galaxies||[])for(const [id,k,l] of g.sites||[]){
   if(id===b.index&&(!structures[k]||structures[k].level<l))structures[k]={kind:k,level:l}
  }
  for(const w of state.works||[])if(w.system===b.index)structures[w.kind]=w
  if(!structures.length)return
  const close=smooth(detail/.94),fine=detail>.37
  if(reduced)t=0
  // Follow OrbitalArt's exact translation of the primary as Atlas zooms.
  const primary=[-2.75*close,-1.48*smooth(detail/.62),-1.15*close]
  const points=[[mix(1.38,1.55,close),mix(-.22,-.95,close),mix(-.67,-1.18,close)],primary,
    [mix(-1.32,.56,close),mix(.08,-1.12,close),mix(.81,1.17,close)]]
  const radii=[mix(.41,.69,close),1.51-.06*close,mix(.37,.56,close)]
  for(const w of structures){
   if(!w)continue
   const k=w.kind
   if(!models[k])continue
   const p=points[k],l=level(w),lit=!b.owned||b.war?'#f78764':hues[k]
   models[k](a,p,radii[k],l,t,fine,lit,b.sunseed||b.index)
   if(!fine)continue
   const to=k===1?[-1.68,-.08,0]:primary
   const source=k===1?plane(primary,.32)(radii[k],.68):p
   flow(a,source,to,t,lit,b.owned&&!b.war&&l>=1,.31)
  }
 }
 const colors=[
  ['#5875ff','#59e0ff','#ed8496'],['#9570ff','#daacff','#ff844a'],
  ['#1ba0ac','#53ffcc','#f5d774'],['#b9508d','#ffac90','#828aff'],
  ['#6542e8','#5bb6ff','#ff6196'],['#c5612c','#ffd485','#ad9bff']
 ]
 // An immutable set of volume samples per galaxy. The radial distribution
 // traces a logarithmic spiral with a central bulge and broad dust lane.
 const fields=new Map()
 function stars(id,large){
  const key=id*2+Number(large)
  if(fields.has(key))return fields.get(key)
  if(fields.size>=26)fields.delete(fields.keys().next().value)
  const entries=[]
  let seed=(id+3)*49331
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const spread=()=>rand()+rand()+rand()-1.5
  const arms=2+id%3,n=large?1880:176
  const [gas,blue,rose]=colors[id%colors.length]
  for(let i=0;i<n;i++){
   const r=.075+.87*rand()**.75,arm=i%arms
   const theta=(arm/arms)*tau+id*2.381+Math.log(1+r*4)*(id%2?-1:1)*(2.65+.35*sin(id*8))
   const lane=i%4?1:-1
   const d=r+.017*sin(35*r+arm)+.035*spread()
   const angle=theta+lane*.056+spread()*(.13+.036/r)+.072*sin(12*r)
   const coord=[d*cos(angle),spread()*(.056-.03*r),d*sin(angle)]
   const power=(1-r**3)*(.24+.63*rand()),c=lane===1?blue:rose
   entries.push([coord,.006+.022*rand()**6,i%5?c:white,power,false])
   if(i%8===0)entries.push([coord,.16+.26*rand(),i%16?gas:c,power*.33,true])
  }
  for(let j=0;j<n/6;j++){
   const r=.36*rand()**2,k=rand()*tau
   entries.push([[cos(k)*r,spread()*.109,sin(k)*r],.009+.013*rand(),j%3?gold:white,.62,false])
  }
  fields.set(key,entries)
  return entries
 }
 function spiral(a,p,id,r,l,t,center,known,mode){
  const [gas,blue]=colors[id%colors.length],accent=modeColors[mode]||ice
  const tilt=.25*sin(2.64*id)+.29,inc=cos(tilt),ob=sin(tilt)
  const phase=t*.049+id,dx=cos(phase),dz=sin(phase)
  const strength=known?1:.54
  const size=r*(1+.11*clamp(l/5))
  for(const [coord,rad,c,alpha,fog] of stars(id,center)){
   const x=(dx*coord[0]-dz*coord[2])*size,y=coord[1]*size
   const q=[p[0]+x*inc-y*ob,p[1]+x*ob+y*inc,p[2]+(dx*coord[2]+dz*coord[0])*size]
   if(fog)a.glow(q,rad*size,c,alpha*strength)
   else a.point(q,rad*size,c,alpha*strength)
  }
  a.glow(p,r*1.8,gas,.43*strength)
  a.glow(p,r*.72,gold,.8*strength)
  a.glow(p,r*.39,blue,.83*strength)
  a.point(p,r*.103,white,strength)
  const at=plane(p,tilt)
  for(let i=0;i<4;i++){
   const angle=t*.075+i*PI*.5
   path(a,k=>at(r*1.036,angle+k*PI*.31),14,known?accent:blue,known?.83:.44,known?1:2)
  }
  if(known)for(let j=0;j<min(16,l);j++){
   const k=t*.17+j*2.39996323
   flare(a,at(r*(.97-j*.026),k),r*.093,accent,.91)
  }
 }
 function network(a,s,t,w,h){
  const state=s.legacy||{}
  const list=state.galaxies?.length?state.galaxies:[{name:'Rive',level:0}]
  const focus=clamp(floor(state.focus||0),0,list.length-1)
  const portals=[focus]
  // Show adjacent realms in both directions. The chart stays bounded even
  // after many prestige cycles while every established realm is reachable.
  for(let n=1;n<list.length&&portals.length<12;n++){
   if(focus+n<list.length)portals.push(focus+n)
   if(focus>=n&&portals.length<12)portals.push(focus-n)
  }
  const remaining=max(0,(window.Legacy?.skies?.length||Infinity)-list.length)
  const futures=min(remaining,list.length===1?3:list.length<6?2:1)
  for(let i=0;i<futures;i++)portals.push(list.length+i)
  const population=s.navy?.galaxy?.routes?.length||0
  const main=[0,0,0],at=plane(main),small=min(w,h)<460
  const radius=small?.52:.55
  const positions=portals.map((id,j)=>{
   if(!j)return main
   const k=(j-1)*tau/(portals.length-1)-PI/2+.24
   return at(1.21+.047*sin(id*7),k,.12*sin(id*2.31))
  })
  for(let i=0;i<portals.length;i++){
   const id=portals[i],member=list[id],p=positions[i],known=!!member
   const r=i===0?radius:known?.225:.183
   const color=modeColors[member?.mode]||ice
   if(i)flow(a,p,main,t+id*.53,known?color:'#95b9f4',known,.12+.04*(i%3))
   spiral(a,p,id,r,member?.level||0,t,i===0,known,member?.mode)
   if(!known){
    const phi=(t*.22+id*1.66)
    for(let j=0;j<3;j++)flare(a,plane(p)(r*1.25,phi+tau*j/3),r*.28,gold,.86)
   }
   const name=known?member.name||'Galaxie '+(id+1):'Signal '+(id+1)
   const note=known?(modes[member.mode]||modes[0])+' · niv. '+(member.level||0):'À découvrir'
   a.pick(p,i?r:.34,(known?'galaxy-':'frontier-')+id,name,note)
  }
  // Resource signals travel towards the focused core. Their count depends
  // on the actual stock and the speed on the number of open trade routes.
  for(let i=0;i<6;i++){
   const amount=state.stock?.[i]||0
   if(!(amount>0))continue
   const n=min(8,1+floor(Math.log10(1+amount)))
   for(let j=0;j<n;j++){
    const u=(t*(.078+min(.078,population*.01))+j/n)%1
    flare(a,at(.72*(1-u),i*tau/6+u*1.6,.18*(1-u)),.036,hues[i%3],.83)
   }
  }
  const previous=list[focus].sites
  const sites=previous?previous.map(([system,kind,level])=>({system,kind,level})):state.works||[]
  for(let k=0;k<3;k++){
   let best=null
   for(const item of sites)if(item.kind===k&&(!best||level(item)>level(best)))best=item
   if(!best)continue
   const p=at(.766,.68+k*tau/3,.07)
   if(k===1)a.planet(p,.077,'#2854a3',best.system)
   models[k](a,p,k===1?.121:.149,level(best),t,true,hues[k],best.system)
   if(previous)flare(a,p,.26,hues[k],.26)
   else a.pick(p,.126,'monument-'+k,titles[k],'Niveau '+(best.level||0)+' / 5')
  }
 }
 function scene(s,w,h,yaw,pitch,t,reduced,zoom=1,level=3){
  const elevation=clamp(.92+.5*pitch,.64,1.44)
  const c=cos(yaw),d=sin(yaw),v=sin(elevation),u=cos(elevation)
  const f=2.39*min(1,w/h)*clamp(zoom,.54,3.8)
  const basis={right:[c,0,-d],up:[-d*v,u,-c*v],eye:[d*u,v,c*u],focal:[f*h/w,f]}
  const layers=[{level,scale:1,alpha:1,paint:a=>network(a,s,reduced?0:t,w,h)}]
  return {basis,layers,cam:null}
 }
 return {orbit,network,scene}
})()
