'use strict';
// Fixed local frames. Distances never grow with the number of galaxies.
// Keep only a handful of nearby procedural cells, including their dust clouds.
window.DeepSpaceModels=(()=>{
 const tau=2*Math.PI,{sin,cos}=Math
 const white='#fff6d5',gold='#ffd483',amber='#ff9c4a',copper='#c98359'
 const ice='#a4e6ff',mint='#63ffe3',indigo='#718aff',rose='#ff87ad',blue='#4dafff'
 const accents=[gold,amber,ice,mint]
 const palette=[white,ice,ice,blue,indigo,'#aaaaff','#f8e6d3']
 const origin=[0,0,0],cache=new Map()
 const routeNames=['Ivoire','Alvéole','Hune','Silex','Mue','Averse','Orée']
 const clusterNames=['Rive','Cap d’Inès','Les Jardins','La Ceinture','Orée','Les îles']
 const sectorNames=['Lisière','Lac d’azur','Charbon','Agora','Césure','Méridien','Binaire','Grand silence']
 const flux=v=>v<1e3?v.toFixed(1).replace('.',','):v.toExponential(1).replace('e+','e')
 const routeColors=[white,gold,ice,amber,mint,blue,'#d7adff']
 const themes=[
  ['Quais de Rive',mint,blue,gold],
  ['Veine sidérale',amber,copper,ice],
  ['Couronne solaire',gold,amber,white],
  ['Anneau fertile',mint,'#50a3bf','#e3ff9c'],
  ['Mémoire de quartz','#c595ff',indigo,ice],
  ['Détroit des arches',ice,blue,amber],
  ['Pépinière stellaire',rose,'#965de1',gold],
  ['Fédération',white,blue,mint]
 ]
 function rng(n){
  let x=n>>>0
  return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296}
 }
 const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]]
 const scaled=(a,b)=>[a[0]*b,a[1]*b,a[2]*b]
 const jitter=(r,d)=>[d*(r()+r()-1),d*(r()+r()-1),d*(r()+r()-1)]
 function matrix(a,b,c){
  const A=cos(a),B=sin(a),C=cos(b),D=sin(b),E=cos(c),F=sin(c)
  return (x,y,z)=>[x*C*E+y*(B*D*E-A*F)+z*(A*D*E+B*F),x*C*F+y*(B*D*F+A*E)+z*(A*D*F-B*E),-x*D+y*B*C+z*A*C]
 }
 const polar=(m,r,a,h=0)=>m(cos(a)*r,h,sin(a)*r)
 function berth(a,b,height){
  // A low arc between two stars in this frame, including an exact end point.
  return u=>{
   const w=4*u*(1-u)
   return [(1-u)*a[0]+u*b[0],(1-u)*a[1]+u*b[1]+height*w,(1-u)*a[2]+u*b[2]+.32*w*height]
  }
 }
 function travel(api,curve,u,col,size,tail=6){
  u-=Math.floor(u)
  for(let j=tail;j>=0;j--){
   const f=u-j*.008
   if(f<0)continue
   const p=curve(f),k=1-j/(tail+1)
   api.point(p,size*k,j?col:white,k)
   if(!j)api.glow(p,size*4.8,col,.69)
  }
 }
 function lineArc(api,curve,n,color,opacity){
  let a=curve(0)
  for(let i=1;i<=n;i++){const b=curve(i/n);api.line(a,b,color,opacity);a=b}
 }
 function beacon(api,p,r,col){
  api.glow(p,r*10,col,.6)
  api.point(p,r*2.35,col,.85)
  api.point(p,r*1.35,white,1)
  api.sphere(p,r*.46,white,1)
 }
 // The hull axis follows the 3D tangent of the transfer, even on steep routes.
 // Freight, patrols and the player expedition share the same local frame.
 function courier(api,curve,u,scale,col,escorts=0){
  const p=curve(u),q=curve(u+.001),d=q.map((v,i)=>v-p[i])
  const rot=[.22*sin(u*tau),-Math.atan2(d[2],Math.hypot(d[0],d[1])),Math.atan2(d[1],d[0])]
  const m=matrix(...rot),at=(x,y,z)=>add(p,scaled(m(x,y,z),scale))
  api.rod(at(-.67,0,0),at(.78,0,0),scale*.15,'#afc4ce',.38)
  api.box(at(.27,.12,0),scaled([.56,.12,.19],scale),col,rot,.7)
  for(const k of [-1,1]){
   api.rod(at(.35,0,0),at(-.59,0,k*.54),.105*scale,white,.49)
   api.rod(at(-.66,0,k*.51),at(-.22,0,k*.51),.111*scale,copper,.35)
   const tip=at(-.7,0,k*.51)
   api.point(tip,.33*scale,ice);api.glow(tip,1.12*scale,col,.86)
   api.line(tip,at(-1.88,0,k*.51),ice,.77)
  }
  for(let i=0;i<escorts;i++){
   const n=1+(i>>1),z=(i%2?1:-1)*n*1.03
   const v=at(-n*.96,0,z)
   api.rod(v,at(-n*.96+.58,0,z),scale*.113,white,.45)
   api.glow(v,scale*.86,col,.6)
   api.line(v,at(-n*.96-.65,0,z),col,.66)
  }
 }
 // A ring of individual occupied modules. The lights mark capacity in use.
 function habitat(api,p,r,rot,t,n,occupied,col){
  const m=matrix(...rot)
  api.ring(p,r,.024*r,'#708da5',rot,.39)
  for(let j=0;j<n;j++){
   const a=t+j*tau/n,q=add(p,polar(m,r,a)),live=j<occupied
   api.box(q,scaled([.18,.21,.19],r),live?white:'#496382',rot,live?.33:.08)
   if(live){
    api.point(add(p,polar(m,r,a,.14*r)),.18*r,col,.98)
    api.line(q,add(p,polar(m,r*.58,a)),col,.43)
   }
  }
 }
 function mark(api,p,r,key,title,detail){
  api.label(p,title,detail)
  api.pick?.(p,r,key,title,detail)
 }
 function dust(map,r,count,reach){
  for(let i=0;i<count;i++){
   const p=[(r()*2-1)*reach,(r()*2-1)*reach,(r()*2-1)*reach]
   map.dot(p,.0035+r()**4*.016,palette[Math.floor(r()*palette.length)],.14+r()*.61)
  }
 }
 function buildSector(map,r){
  dust(map,r,720,3.8)
  const plane=matrix(.5+r()*.17,.04,.12+r()*.18)
  for(let i=0;i<7;i++){
   const a=tau*(i+.33)/7+r()*.16,k=1.02+.46*r(),h=.35*(r()-.5)
   const pos=polar(plane,k,a,h)
   const star={pos,orbit:[.12+r()*.7,.9*r(),r()*1.5],curve:berth(origin,pos,(i%2?.28:-.3)+.09*r())}
   map.hubs.push(star)
   // Young, clumped stars around the bright Atlas beacons.
   for(let j=0;j<93;j++){
    const p=add(pos,jitter(r,.55)),color=j%4?routeColors[i]:white
    if(j<9)map.halo(p,.33+r()*.56,color,.046)
    else map.dot(p,.005+r()**4*.026,color,.18+r()*.61)
   }
  }
  for(let i=0;i<530;i++){
   const p=add(polar(plane,.2+r()*2.9,r()*tau),jitter(r,.28))
   if(i%11===0)map.halo(p,.52+r()*.7,indigo,.035)
   map.dot(p,.003+r()*.01,ice,.38)
  }
  // Place the relay of each star on its own radial arm. Choose between a few
  // nearby orbits once per seed to avoid stacking commands at the home angle.
  const project=([x,y,z])=>{
   const k=2.84/(4.5-.35*x-.32*y-.88*z)
   return [k*(.93*x-.37*z),k*(-.12*x+.94*y-.29*z)]
  }
  const occupied=map.hubs.map(h=>project(h.pos))
  occupied.push([0,0])
  for(const hub of map.hubs){
   let best=-1
   for(const radius of [.58,.51,.66])for(const offset of [.11,-.11,.22,-.22]){
    const p=hub.pos,q=add(scaled(p,radius),[offset*p[2],.017,-offset*p[0]])
    const [x,y]=project(q),d=Math.min(...occupied.map(([a,b])=>(x-a)**2+(y-b)**2))
    if(d>best){best=d;hub.relay=q}
   }
   occupied.push(project(hub.relay))
  }
 }
 function ark(api,s,t,pos,accent){
  const rot=[-.1,-.37,.16],m=matrix(...rot)
  const at=(x,y,z)=>add(pos,m(x,y,z))
  api.rod(at(-.23,0,0),at(.23,0,0),.018,'#abb8c0',.18)
  api.rod(at(.065,0,0),at(.16,0,0),.045,'#b99c6b',.15)
  api.sphere(at(.16,0,0),.045,'#fddcb4',.16)
  api.rod(at(.2,0,0),at(.244,0,0),.007,white,.4)
  const seats=s.core.teams.reduce((a,b)=>a+b,0)
  for(let j=0;j<3;j++){
   const x=-.13+j*.075
   api.ring(at(x,0,0),.075,.009,j===1?white:copper,[.37,0,.16-Math.PI/2],.35)
   for(let i=0;i<8;i++){
    const a=i*tau/8+t*.28
    const p=at(x,cos(a)*.075,sin(a)*.075)
    api.box(p,[.044,.021,.029],i%2?'#7b96a1':'#c6c7bc',rot,.23)
    if(i+j*8<seats)api.point(at(x,cos(a)*.086,sin(a)*.086),.012,accent,.91)
   }
  }
  for(let j=-1;j<=1;j++){
   const b=at(-.218,j*.024,0)
   api.rod(at(-.17,j*.024,0),b,.012,copper,.26)
   api.point(b,.027,ice,.98);api.glow(b,.068,accent,.85)
   for(let k=1;k<11;k++)api.point(at(-.218-.016*k,j*.024,0),.016,accent,.76*(1-k/11))
  }
  api.label(pos,'L’Aube',seats+' équipes affectées')
 }
 function outpost(api,p,orbit,i,rank,active,col,t){
  const m=matrix(...orbit),point=(d,a,y)=>add(p,polar(m,d,a,y))
  const r=[.083,.076,.064,.082,.084,.063,.078][i]
  api.glow(p,r*5.2,col,active?.6:.34)
  if(i===5){
   // Averse has two bound stars.
   beacon(api,point(.054,t*.64),.078,ice)
   beacon(api,point(.054,t*.64+Math.PI),.067,amber)
  }else if(i===1){
   beacon(api,p,.047,gold)
   for(let j=0;j<3;j++)api.ring(p,r,.005,'#e8c27e',[orbit[0],orbit[1]+j,orbit[2]+t*.14],.51)
  }else{
   api.planet(p,r,['#967252',blue,'#2e5e9d','#a04038','#076463',amber,'#493893'][i],i*127+11)
   if(i===0||i===3){
    for(let j=0;j<42;j++){
     const a=t*.22+j*2.4
     const q=point(.108+.014*sin(j*77),a,.008*cos(j))
     if(j%5)api.point(q,.009+.006*sin(j+1),col,.89)
     else api.box(q,[.015,.009,.012],i?copper:ice,[a,.1,j],.24)
    }
   }
   if(i===4)for(let j=0;j<4;j++)api.ring(p,.104+j*.008,.0029,j%2?mint:ice,orbit,.56)
   if(i===2||i===6){
    for(let j=0;j<3;j++){
     const m=point(.107,t*.31+j*tau/3)
     api.sphere(m,.014,j?col:white,.4)
     api.glow(m,.081,col,.77)
    }
   }
  }
  if(active){
   habitat(api,p,.154,orbit,t*.21,6,rank,col)
   if(rank>2)api.ring(p,.144,.0016,col,orbit,.83)
  }else api.ring(p,.151,.0016,'#5882ac',orbit,.36)
 }
 function sector(api,s,t,map,accent){
  const hubs=map.hubs,phase=s.phase
  const openCount=s.routes.filter(Boolean).length
  if(!s.navy)beacon(api,origin,.102,gold)
  habitat(api,origin,.196,[.49,.08,-.32],t*.17,7,openCount,accent)
  api.ring(origin,.173,.005,gold,[.49,.08,-.32],.71)
  const relays=[]
  for(let i=0;i<7;i++){
   const {pos:p,curve,orbit}=hubs[i],col=routeColors[i],n=s.routes[i],rank=s.core.nodes[i]
   const inFlight=s.flight?.id===i,open=n||inFlight
   if(!s.navy)outpost(api,p,orbit,i,rank,open,col,t)
   if(n){
    // Keep the clickable relay detached from the destination in screen space.
    const q=hubs[i].relay
    const top=add(q,[0,.085,0]),bottom=add(q,[0,-.077,0])
    api.rod(bottom,top,.013,white,.43)
    api.rod(add(q,[-.052,0,0]),add(q,[.052,0,0]),.009,copper,.38)
    api.ring(q,.052,.005,rank?gold:indigo,[.21,.06,.24],.57)
    beacon(api,top,.019,rank?accent:indigo)
    api.line(bottom,p,col,.34)
    relays.push([q,.1,'node-'+i,'Relais de '+routeNames[i],'Balise '+rank+' / 6'])
   }
   lineArc(api,curve,16,inFlight?gold:open?accent:indigo,inFlight?.94:open?.49:.19)
   if(n)for(let k=0;k<Math.min(n,3);k++){
    const u=(t*(.075+.013*rank)+i*.19+k*.31)%1
    travel(api,curve,u,col,.021)
    if(!k&&u>.15&&u<.91)courier(api,curve,u,.037,col)
   }
   if(inFlight){
    const duration=(14+i*2)*(s.genes?.picks.includes(17)?.5:1)
    const u=Math.max(0,1-s.flight.left/duration)
    travel(api,curve,u,white,.038,12)
    courier(api,curve,u,.102,accent,Math.min(4,s.fleet[2]))
    api.ring(curve(u),.099,.003,gold,orbit,.95)
   }
   if(rank&&s.core.nodes[(i+1)%7]){
    const link=berth(p,hubs[(i+1)%7].pos,.075)
    lineArc(api,link,9,col,.28);travel(api,link,t*.10+i*.18,mint,.017,4)
   }
   mark(api,p,.158,'ship-'+i,routeNames[i],inFlight?'Arrivée dans '+Math.ceil(s.flight.left)+' s':n?'Balise '+rank+' / 6 · '+n+(n===1?' vol':' vols'):'Route à ouvrir')
  }
  for(const record of relays)mark(api,...record)
  if(phase>=9){
   const f=Math.min(8,s.mapRun?.cleared||0)/8
   const pos=[.16+.58*(1-f),.36+.013*cos(t*.45),.18+.13*sin(f*Math.PI)]
   ark(api,s,t,pos,accent)
  }
 }
 // The central bulge, dust regions and hot H II associations share an
 // inclined spiral disk. No positions are flattened into a sprite or texture.
 function spiral(map,r,center,size,m,n,arms,phase,main=false){
  const winding=(r()>.5?1:-1)*(3.45+r()*1.05)
  const pattern=(radius,track)=>phase+track*tau/arms+winding*Math.log(.27+radius)
  const star=(d,a,h)=>add(center,polar(m,size*d,a,size*h))
  const dots=main?1:.52
  map.halo(center,size*.46,amber,.53);map.halo(center,size*.23,gold,.78)
  map.halo(center,size*.093,white,.88);map.dot(center,size*.036,white,1)
  for(let i=0;i<n;i++){
   const bulge=i%5===0,cloud=i%7===0,assoc=i%53===0
   let d,a,y,col
   if(bulge){
    d=.26*r()**1.42;a=r()*tau;y=.13*(r()+r()-1)*(1-d/.27)
    col=d<.11?gold:r()<.5?amber:'#ffb58a'
   }else{
    d=.09+1.04*r()**.88
    const scatter=(r()+r()+r()-1.5)*(.17+.16/(d+.16))
    a=pattern(d,i%arms)+scatter+.061*sin(31*d+i%arms)
    y=.067*(r()+r()-1)+.018*d*sin(3*a)
    col=d<.3?(r()>.3?amber:gold):assoc?rose:palette[Math.floor(r()*palette.length)]
    if(r()<.14)a+=r()*tau
   }
   const p=star(d,a,y)
   if(cloud){
    map.halo(p,size*(.045+.135*r())*dots,col,(main?.05:.11)+.04*r())
   }else{
    const b=r()**5
    map.dot(p,size*(.0028+.011*b)*(main?1:2.85),col,.31+.64*r())
    if(assoc)map.halo(p,size*.067,col,.43)
   }
  }
  if(main){
   // Each flag has its own longitude. This keeps small satellites distinct
   // from the inner bulge at the initial camera bearing.
   for(let i=0;i<8;i++){
    const d=.54+.089*(i%3)+.052*r(),a=i*tau/8+.15+r()*.13
    const p=star(d,a,.075)
    map.hubs.push({pos:p,curve:berth(origin,p,.09+.025*i)})
    for(let j=0;j<31;j++)map.dot(add(p,jitter(r,.08)),.005+r()*.012,i%2?rose:ice,.51)
   }
  }
 }
 function buildGalaxy(map,r){
  const plane=matrix(.33+r()*.23,.21,.25),center=plane(-.32,.014,-.29)
  dust(map,r,510,3.1)
  spiral(map,r,center,1.67,plane,5170,2+Math.floor(3*r()),r()*tau,true)
 }
 function galaxy(api,s,t,map,accent){
  const m=s.mapRun,cleared=m?.cleared||0,pass=cleared%8
  const spread=Math.min(8,Math.floor(Math.log10(1+s.a[4])/3))
  for(let i=0;i<8;i++){
   const {pos,curve}=map.hubs[i],open=i<pass,now=i===pass,col=now?gold:open?accent:blue
   if(i<spread||open||now){
    lineArc(api,curve,18,col,now?.56:.29)
    const u=(t*(.055+.002*Math.min(20,s.depth))+i*.24)%1
    travel(api,curve,u,col,.023)
    if(open&&u>.15&&u<.91)courier(api,curve,u,.043,accent)
   }
   beacon(api,pos,now?.035:.024,col)
   if(open){
    habitat(api,pos,.085,[.7,.11,.4],t*.31,5,5,accent)
    const next=map.hubs[i+1].pos,link=berth(pos,next,.11)
    lineArc(api,link,11,accent,.37)
    travel(api,link,.124*t+i*.35,accent,.018)
   }
   if(now){
    const fighting=m?.mode==='fight',atRisk=m?.mode==='rescue'
    const shade=fighting||atRisk?rose:gold
    api.ring(pos,.127+.016*sin(t*2),.003,shade,[.7,.1,.4],.93)
    api.ring(pos,.093,.003,shade,[.7,.1,.4],.8)
    const patrol=matrix(.53,.13,.43)
    const orbit=u=>add(pos,polar(patrol,.193,u*tau))
    const u=t*.087
    courier(api,orbit,u,.072,accent,m?.fight?.boost?4:2)
    if(fighting){
     const enemy=orbit(u+.45)
     courier(api,orbit,u+.45,.062,rose)
     const strike=berth(orbit(u),enemy,.04)
     if(m.fight.action==='shield')api.ring(orbit(u),.077,.004,ice,[t,.3,.22],1)
     if(m.fight.action==='beam')api.line(orbit(u),enemy,ice,.7)
     travel(api,strike,t*1.4,ice,.028,5)
     travel(api,strike,1-t*.88,rose,.021,4)
    }
   }
   const detail=now?(m?.mode==='fight'?'Contact · coque '+m.hp:m?.mode==='won'?'Prochain secteur':'Flotte · coque '+(m?.hp??15)):
    open?'Secteur libéré':'Au-delà de la flotte'
   mark(api,pos,now?.16:.099,'sector-'+i,sectorNames[i],detail)
  }
 }
 function buildCluster(map,r){
  dust(map,r,760,3.3)
  const plane=matrix(.37,.26,-.13)
  for(let i=0;i<13;i++){
   const angle=i*2.4+.22*r()
   const p=i<3?polar(plane,.93,i*tau/3-.54,(r()-.5)*.27):polar(plane,.7+.154*i,angle,(r()-.5)*.81)
   const m=matrix(.16+.96*r(),r()*tau,(r()-.5)*1.5)
   spiral(map,r,p,.28+r()*.21,m,510-22*i,2+i%3,tau*r())
   map.hubs.push({pos:p,curve:berth(i<4?origin:map.hubs[i-4].pos,p,(r()-.38)*.33)})
  }
  for(let i=0;i<290;i++){
   const p=add(polar(plane,r()*2.48,r()*tau),jitter(r,.34))
   map.halo(p,.3+r()*.45,i%4?indigo:rose,.039)
  }
 }
 function cluster(api,s,t,map,accent){
  const c=s.core,linked=c.generations>=3?Math.min(13,3+c.far.epoch):0
  const rates=window.Phare.networkRates(c,s),targets=window.Phare.targetCost(c)
  const old=s.voyage?.n||0
  for(let i=0;i<map.hubs.length;i++){
   const {pos:p,curve}=map.hubs[i]
   if(i<linked){
    lineArc(api,curve,15,accent,.21)
    if(i<3){
     const traffic=Math.log2(1+rates[i])
     const count=Math.min(7,Math.ceil(traffic))
     for(let j=0;j<count;j++)travel(api,curve,t*.092+i*.19+j/count,i===c.far.boost?gold:accent,.023)
     const r=.152+Math.min(.075,c.far.levels[i]*.008),col=i===c.far.boost?gold:accent
     habitat(api,p,r,[.71,.26,.23],t*(.1+.043*i),9,Math.ceil(9*c.far.sites[i]/targets[i]),col)
     const rot=[.57+i*.26,t*.08,.42],ring=matrix(...rot)
     for(let j=0;j<Math.min(5,c.far.workers[i]);j++){
      const orbit=u=>add(p,polar(ring,r*1.5,u*tau))
      const u=t*.089+j/Math.min(5,c.far.workers[i])
      if(!j)courier(api,orbit,u,.052,col)
      else beacon(api,orbit(u),.015,col)
     }
     if(c.far.special===i)api.ring(p,r*1.23,.004,rose,rot,.91)
     if(c.far.favored===i)api.ring(p,r*.86,.003,gold,[.71,.26,.23],.86)
    }else{
     travel(api,curve,t*(.067+.04*(i%3))+i*.19,accent,.021)
     if(c.generations>i+3)travel(api,curve,.48+t*.068+i*.1,gold,.013,4)
    }
    if(old>i)api.glow(p,.146,rose,.29)
   }
   if(i<3){
    if(!linked)api.ring(p,.158,.005,ice,[.71,.26,.23],.62)
    mark(api,p,.19,'service-'+i,clusterNames[i],!linked?'En attente de liaison':
     window.Phare.fields[i]+' · '+flux(rates[i])+' / s')
   }else if(i<6)api.label(p,clusterNames[i],i>=linked?'En attente de liaison':'Relié au réseau des colonies')
  }
 }
 function buildWeb(map,r,level){
  const era=(level-6)%8,[,a,b,c]=themes[era]
  const n=14+(level+2)%5,plane=matrix(.43+r()*.3,r()*.48,(r()-.5)*.8)
  const phase=r()*tau
  dust(map,r,465,2.7)
  const curve=u=>{
   const theta=tau*u+phase
   switch(era){
    case 0:return polar(plane,1.08+.43*cos(3*theta),theta,.63*sin(3*theta))
    case 1:return plane((u-.5)*3.98,.49*sin(2*theta),.51*cos(3*theta))
    case 2:return polar(plane,.98+.4*cos(5*theta),theta,.24*sin(5*theta))
    case 3:return polar(plane,1+.18*sin(3*theta),theta,.19*sin(4*theta))
    case 4:return polar(plane,.56+.52*(1+sin(7*theta)),theta,.65*cos(6*theta))
    case 5:return plane(.43*cos(theta*3),.49*sin(theta*3),(u-.5)*4.3)
    case 6:return polar(plane,.32+1.47*u,theta*1.86,.42*sin(4*theta))
    default:return polar(plane,1.14,theta,.79*sin(2*theta))
   }
  }
  const ends=era===1||era===5||era===6
  const cloud=(p,radius,col)=>{
   map.halo(p,radius*3,col,.38);map.halo(p,radius*1.4,col,.71)
   map.dot(p,radius*.32,white,.93)
   for(let j=0;j<55;j++){
    const q=add(p,jitter(r,radius*1.6))
    map.dot(q,.005+r()**4*.021,j%3?col:white,.26+r()*.63)
   }
  }
  const filament=(get,k,coarse,color)=>{
   const seed=r()*tau
   for(let j=0;j<k;j++){
    const u=r(),f=tau*u+seed,p=get(u),d=coarse*(.41+.38*sin(f*2.5)**2)
    const q=add(add(p,plane(.54*d*cos(f),d*sin(f),d*sin(2*f))),jitter(r,d*.86))
    if(j%6===0)map.halo(q,.097+r()*.25,color,.08)
    else map.dot(q,.005+r()**3*.018,j%4?color:white,.16+.59*r())
   }
  }
  filament(curve,1520,.16,b)
  for(let i=0;i<n;i++){
   const u=i/(n-Number(ends)),p=curve(u)
   const far=add(scaled(p,1.6),jitter(r,.9))
   const k=i===0||i%4===0?origin:map.hubs[i-1].pos
   const link=berth(k,p,.045+.18*(r()-.4))
   map.hubs.push({pos:p,curve:link})
   const shade=i%3===0?c:a
   cloud(p,.048+.065*r(),shade)
   filament(berth(p,far,.4-r()*.8),84,.16,shade)
   filament(link,43,.067,b)
   if(i%2===0)cloud(far,.045,shade)
  }
  // Diffuse walls between the bright filaments of the cosmic web.
  for(let i=0;i<305;i++){
   const p=add(curve(r()),jitter(r,.96))
   map.halo(p,.24+r()*.53,i%3?b:a,.048)
  }
  // Keep the commissioning yards in the foreground on each new filament.
  // The permanent web behind them still shows every completed contract.
  const floor=matrix(.18,.32,(r()-.5)*.24)
  map.yards=[-1,0,1].map(j=>floor(.79*j,.03,.46))
  map.lines=[[-.78,.74],[.78,.74],[-.78,-.74],[.78,-.74]].map(([x,y])=>floor(x,y,.23))
  map.lanes=map.lines.map((p,i)=>map.yards.map(q=>berth(p,q,i%2?.13:-.13)))
 }
 function construction(api,s,t,map,accent,col){
  const X=window.Expansion,x=s.expansion,net=X.rates(s).net,labels=X.labels(x)
  const order=X.order(x),cap=X.cap(x),target=x.active<0?[0,1,2].find(i=>!X.done(x,i)):x.active
  for(let i=0;i<4;i++){
   const p=map.lines[i],n=x.lvl[i],r=.148+.03*n/cap,focus=x.focus===i
   const tint=x.pulse>0||focus?gold:accent,axis=[.38,.29,.31*(i%2?1:-1)]
   const at=matrix(...axis),dock=(a,b,c)=>add(p,at(a,b,c))
   habitat(api,p,r,axis,t*(i%2?.16:-.16),8,Math.ceil(8*n/cap),tint)
   api.rod(dock(0,-.116,0),dock(0,.122,0),.029,'#6a859c',.19)
   api.rod(dock(0,.039,0),dock(0,.068,0),.067,copper,.48)
   const lamps=2+Math.min(i+1,3)
   for(let j=0;j<lamps;j++){
    const theta=j*tau/lamps+t*.32,position=add(p,polar(at,.079,theta))
    api.box(position,[.055,.084+.065*n/cap,.055],'#abc2ce',axis,.18)
    api.point(add(position,at(0,.057+.034*n/cap,0)),.028,tint,.93)
   }
   beacon(api,dock(0,.137,0),.034,tint)
   if(focus)api.ring(p,r*1.22,.0037,gold,axis,.92)
   if(x.pulse>0)api.glow(p,.41,gold,.82)
   if(target!=null){
    const curve=map.lanes[i][target]
    if(X.need(x,target,i)>.00001){
     const count=Math.max(1,Math.min(4,Math.ceil(Math.log2(1+net[i])*.42)))
     lineArc(api,curve,14,tint,.45)
     for(let q=0;q<count;q++){
      const u=(t*(.078+.018*i)+q/count)%1
      travel(api,curve,u,tint,.024,5)
      if(q===0)courier(api,curve,u,.052,tint)
     }
    }
   }
   mark(api,p,.183,'line-'+i,labels[i],'Niv. '+n+' · '+flux(net[i])+' / s'+(focus?' · priorité':''))
  }
  for(let i=0;i<3;i++){
   const p=map.yards[i],done=X.done(x,i),progress=X.progress(x,i)
   const active=i===target,tint=done?mint:active?gold:col
   const axis=[1.29,.34,.11],m=matrix(...axis)
   api.ring(p,.123,.009,done?mint:'#5a7495',axis,.47)
   const count=Math.round(progress*24)
   for(let j=0;j<count;j++){
    const pos=a=>add(p,polar(m,.124,a*tau/24))
    api.rod(pos(j),pos(j+.81),.009,tint,.86)
   }
   for(let k=0;k<4;k++){
    const rot=[axis[0],axis[1],axis[2]],a=t*.12+k*Math.PI*.5
    api.box(add(p,polar(m,.143,a)),[.032,.042,.032],tint,rot,.61)
   }
   beacon(api,p,active?.052:.033,tint)
   if(active)api.glow(p,.43,tint,.42+.14*sin(t*2))
   mark(api,p,.152,'order-'+i,'Quai '+(i+1),order[i+2]+' · '+(done?'Livré':Math.floor(progress*100)+' %'))
  }
 }
 function web(api,s,t,map,level,accent){
  const era=(level-6)%8,region=Math.floor((level-6)/8),[name,a,b,c]=themes[era]
  const x=s.expansion,current=window.Expansion.on(s)&&x.n>=5*(level-6)&&x.n<5*(level-5)
  if(current)construction(api,s,t,map,accent,c)
  const complete=Math.max(0,Math.min(15,x.completed-15*(level-6)))
  const open=Math.round(map.hubs.length*complete/15)
  const speed=.034+Math.min(.08,Math.log10(1+x.shipped)*.003)
  for(let i=0;i<map.hubs.length;i++){
   const {pos:p,curve}=map.hubs[i],col=i%2?a:c
   if(i<open){
    lineArc(api,curve,12,col,.25)
    travel(api,curve,t*speed+i*.36,accent,.016)
    api.glow(p,.17+.05*sin(i+t),col,.31)
   }
   if(!current&&i<4)api.label(p,name+' '+(i+1),'Galaxie '+(region+1)+' · '+complete+' / 15 chantiers')
   else if(!current&&i>6&&i<10)api.label(p,name+' '+(i+1),i<open?'Chantier livré':'En cours de raccordement')
  }
 }
 function cell(seed,level){
  const key=seed+'/'+level
  if(cache.has(key)){
   const v=cache.get(key);cache.delete(key);cache.set(key,v)
   return v
  }
  const r=rng(seed^Math.imul(0x9e3779b9,level))
  const map={hubs:[],stars:[],clouds:[],
   dot(p,r,c,a){this.stars.push([p,r,c,a])},
   halo(p,r,c,a){this.clouds.push([p,r,c,a])}}
  if(level===3)buildSector(map,r)
  else if(level===4)buildGalaxy(map,r)
  else if(level===5)buildCluster(map,r)
  else buildWeb(map,r,level)
  if(cache.size>=6)cache.delete(cache.keys().next().value)
  cache.set(key,map)
  return map
 }
 window.AtlasHubs=s=>cell(s.core.key,3).hubs
 return function DeepSpaceModels(api,s,t,level){
  const map=cell(s.core.key,level),accent=accents[s.genes?.path]||mint
  for(const g of map.clouds)api.glow(g[0],g[1],g[2],g[3])
  for(const p of map.stars)api.point(p[0],p[1],p[2],p[3])
  if(level===3)sector(api,s,t,map,accent)
  else if(level===4)galaxy(api,s,t,map,accent)
  else if(level===5)cluster(api,s,t,map,accent)
  else web(api,s,t,map,level,accent)
 }
})()
