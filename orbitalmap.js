'use strict';
// Atlas coordinates stay fixed. Zoom translates the chosen orbit to the camera
// origin and magnifies all neighbours by the same factor.
window.OrbitalMap=(()=>{
 const N=window.Navy,A=window.Armada,{sin,cos,PI}=Math
 const mix=(a,b,k)=>a+(b-a)*k
 const ease=k=>k*k*(3-2*k)
 function scene(s,w,h,yaw,pitch,v,depth,t,reduced){
  if(v.surface)return window.StreetView.scene(s,w,h,yaw,pitch,v,t,reduced)
  if(v.galactic)return window.Spiral.scene(s,w,h,yaw,pitch,v,t,reduced)
  const region=v.region||0,fields=region?window.Galaxy.local(s,region):s.navy.systems.map((_,i)=>N.field(s,i))
  const k=ease(Math.min(1,depth)),base=N.position(s,v.index)
  const camera=window.Battlefield.camera(w,h,v)
  const scale=.069*(camera.scale/.069)**k,factor=scale/.069
  const to=camera.portrait?-PI/2:0
  yaw+=Math.atan2(sin(to-yaw),cos(to-yaw))*k
  pitch=mix(pitch,camera.portrait?1.26:1.04,k)
  const f=mix(2.62*Math.min(1,w/h),camera.focal[1],k)
  const basis=k===1?camera:{right:[cos(yaw),0,-sin(yaw)],up:[-sin(yaw)*sin(pitch),cos(pitch),-cos(yaw)*sin(pitch)],eye:[sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)],focal:[f*h/w,f]}
  const offset=base.map((x,j)=>-x*factor*(1-(1-k)**4)+camera.offset[j]*k)
  const layers=[]
  const alpha=Math.max(0,1-k*1.52)
  if(alpha>0)layers.push({level:3,scale:factor,offset,alpha,paint:a=>{
   if(region){
    const G=window.Galaxy,worlds=G.map(s).worlds
    for(const b of fields){
     const id=b.index,p=N.position(s,id),color=b.owned?'#62fadd':window.Front.colors[b.faction]
     a.glow(p,.42,color,.38)
     if(id%8){
      for(let j=2;j<19;j+=3)a.line(p.map(x=>x*j/20),p.map(x=>x*(j+1)/20),color,.28)
     }
     a.pick(p,.14,'star-'+id,b.name,G.goods[worlds[id].good]+' · '+(b.owned?'Colonie':window.Front.names[b.faction]))
    }
    const phase=fields[0].sunseed%200
    for(let i=0;i<420;i++){
     const angle=i*2.39996+phase,r=Math.sqrt(i)*.138
     const p=[r*cos(angle),-.7*r*sin(angle)-.11+.073*sin(i),.69*r*sin(angle)+.23]
     a.point(p,.003+.005*(i%9)/9,i%4?'#9db9fb':'#ffe6ad',.48)
     if(i%13===0)a.glow(p,.25+.16*sin(angle),i%4?'#4472fb':'#d35790',.09)
    }
   }else{
   window.DeepSpaceModels(a,s,t,3)
   a.pick([0,0,0],.15,'home','Rive',N.count(N.field(s,0))+' vaisseaux')
   }
   for(const flight of [...s.navy.flights,...s.navy.hostiles,...(s.navy.galaxy?.routes||[]),...(s.navy.empire?.lines||[]).filter(f=>f.cargo)]){
    if(flight.to>>3===region&&(flight.from<0||flight.from>>3===region))trail(a,s,flight)
   }
   for(const b of fields){
    const j=b.orders.route
    if(!b.owned||j<0||j===b.index||j>>3!==region||!N.field(s,j).owned)continue
    const p=N.position(s,b.index),q=N.position(s,j)
    const at=k=>p.map((x,h)=>mix(x,q[h],k))
    for(let i=0;i<36;i+=2)a.line(at(i/36),at((i+1)/36),'#52dbff',.56)
   }
   if(v.sending)for(const {index:i} of fields){
    if(i===v.index)continue
    const p=N.position(s,i)
    a.ring(p,.174,.005,i&& !N.field(s,i).owned?'#ff8b67':'#67ffe5',[.48,t*.1,-.28],.83)
   }
  }})
  for(const b of fields){
   const here=b.index===v.index
   if(!here&&k>.69)continue
   const off=N.position(s,b.index).map((x,j)=>factor*x+offset[j])
   layers.push({level:3,scale,offset:off,alpha:here?1:Math.min(1,alpha*2),paint:a=>{
    window.OrbitalArt.paint(a,b,t,v,reduced,here?k:0)
    if(s.legacy)window.Monuments.orbit(a,s,b,t,reduced,here?k:0)
    if(here&&k<.42)a.ring([0,0,0],2.42,.066,'#ffdb85',[.48,t*.1,-.28],.91)
   }})
  }
  return {layers,basis,cam:k===1?camera:null}
 }
 function trail(a,s,f){
  const col=!f.ships?(f.blocked?'#b87c81':f.founding?'#fffbd1':f.cargo?'#89ff9e':'#ffd170'):f.faction?window.Front.colors[f.faction]:f.aid?'#ffd27a':f.patrol?'#70cdff':'#7affef'
  const p=f.from<0?(f.from===-1?[-2.08,.66,-.81]:[2.08,-.66,.81]):N.position(s,f.from),q=N.position(s,f.to)
  const at=t=>p.map((x,j)=>mix(x,q[j],t)+(j===1?.92:j===2?-.18:0)*t*(1-t))
  const k=1-f.left/f.span
  for(let i=0;i<36;i++)if(i<36*k||i%2===0)a.line(at(i/36),at((i+1)/36),col,i/36<k?.73:.45)
  const spot=at(k),yaw=Math.atan2(q[0]-p[0],q[2]-p[2])
  if(!f.ships){
   if(!f.blocked){scout(a,spot,yaw,.053,col);a.glow(spot,.18,col,.8)}
   return
  }
  for(let i=0;i<Math.min(5,f.ships.length);i++){
   const j=Math.ceil(i/2),x=(i%2?1:-1)*.059*j,z=-j*.063
   const pos=[spot[0]+x*cos(yaw)+z*sin(yaw),spot[1],spot[2]-x*sin(yaw)+z*cos(yaw)]
   scout(a,pos,yaw,.048,col)
  }
  a.glow(spot,.31,col,.75)
  if(f.faction){
   a.ring(spot,.091,.005,col,[.4,0,.2],.97)
   if(f.mission==='raid')a.ring(q,.2+.016*sin(f.left*3),.007,col,[.6,0,.1],1)
  }
  a.pick(spot,.083,'convoy-'+f.id,(f.faction?'⚔ ':f.patrol?'↔ ':'×')+f.ships.length+' · '+Math.ceil(f.left)+' s','Vers '+N.name(f.to))
 }
 function scout(a,p,yaw,r,col){
  const at=(x,z)=>[p[0]+r*(x*cos(yaw)+z*sin(yaw)),p[1],p[2]+r*(z*cos(yaw)-x*sin(yaw))]
  for(const sign of [-1,1]){
   a.rod(at(.51*sign,-.58),at(0,.84),.153*r,'#f8f6dd',.75)
   a.line(at(.42*sign,-.5),at(.42*sign,-2.36),col,.7)
  }
  a.point(p,r*.9,col);a.glow(p,r*3.1,col,.7)
 }
 // Smaller lenses retain a local silhouette of the Rive defence group.
 // At intergalactic distances only its transponder and transfers are resolved.
 function overview(a,s,t,i){
  const home=N.field(s,0)
  if(i===1||i===2||i===0){
   const r=[1.33,1.31,.26][i],c=i===1?[-.57,-.28,-.35]:[0,0,0]
   const at=k=>[c[0]+r*cos(k),c[1]+r*.42*sin(k),c[2]+r*.91*sin(k)]
   const units=A.ships(home,0)
   for(let j=0;j<units.length;j++){
    const u=units[j],k=.22*t+j*.16+.8*Math.floor(j/4)
    scout(a,at(k),-k,r*(u.kind===1?.069:.049),'#6bffe9')
   }
   if(A.base(home)||home.yard){
    const p=at(2.51+.045*t),size=r*.081
    a.ring(p,size,.13*size,'#a5e3ef',[.34,t*.07,.3],.65)
    a.ring(p,.71*size,.19*size,'#ffdd9c',[.34,t*.07,.3],.46)
    a.point(p,size*.81,'#7dfffb')
    a.pick(p,size,'dock','Chantier de Rive',units.length+' en orbite')
   }
  }else if(i>3){
   for(const b of s.navy.systems.map((_,i)=>N.field(s,i))){
    if(!N.count(b)&&!b.war)continue
    const k=b.index*PI/4+t*.027,r=.36+.14*(b.index%2)
    scout(a,[r*cos(k),.13*sin(2*k),r*sin(k)],-k,.041,b.war?'#ff724a':'#6ffbd6')
   }
  }
 }
 return {scene,overview}
})()
