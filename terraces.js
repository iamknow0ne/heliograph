'use strict';
// An ocean shelf in section. The four settlements have a fixed footprint so
// the bridges, traffic and picking targets survive every construction stage.
window.Terraces=(()=>{
 const {sin,cos,hypot,PI}=Math,tau=2*PI
 const slate='#304465',dark='#132d47',ivory='#fff4d5',alloy='#aecade',ice='#56eaff',gold='#ffc259',rust='#de693d'
 const sites=[[-.36,.15,-.33],[.36,.15,-.33],[.36,.092,.33],[-.36,.092,.33]]
 const names=['Ville','Mine','Usine','Ferme']
 const accents=[ice,gold,'#ff8159','#a4ff79']
 const biomes=[
  ['#177fa0','#399f7e','#6eae79','#2bc68f','#ff9474'],
  ['#3254a3','#8476ad','#b695bf','#ef80cc','#6cf3ff'],
  ['#158080','#b87851','#dc9a56','#ffb04e','#6de9b2'],
  ['#216597','#5788a8','#a2ccda','#7bcde3','#d2ecff']
 ]
 const radial=([x,y,z],r,u,h=0)=>[x+r*cos(u),y+h,z+r*sin(u)]
 function beacon(a,p,c,r=.013,pulse=1){
  a.point(p,r,c,pulse);a.glow(p,r*4,c,pulse*.68)
 }
 function pillar(a,x,y,z,r,h,c,e){
  a.rod([x,y,z],[x,y+h,z],r,c,e)
 }
 function landscape(a,seed,index,t){
  let n=seed>>>0
  const rand=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)
  const [water,grass,meadow,leaves,bloom]=biomes[index?(seed>>>3)%4:0]
  // Layered cutaway of the seabed and luminous tide mark.
  pillar(a,0,-.16,0,.92,.11,slate)
  pillar(a,0,-.115,0,.975,.052,dark)
  pillar(a,0,-.068,0,.994,.068,water,.18)
  a.ring([0,-.067,0],.99,.006,ice,null,.72)
  a.ring([0,-.116,0],.966,.008,alloy)
  for(let i=0;i<56;i++){
   const u=i*tau/56
   a.box(radial([0,-.09,0],.974,u),[.012,.013,i%7?.011:.066],i%7?alloy:gold,[0,-u,0],.52)
  }
  for(let i=0;i<245;i++){
   const u=rand()*tau,r=.97*Math.sqrt(rand()),p=radial([0,.002,0],r,u),wave=sin(t*1.72+i*3)
   const q=[p[0]+.024+.016*wave,p[1],p[2]-.005]
   a.line(p,q,ice,.24+.19*wave)
   if(i%4===0)beacon(a,p,ivory,.009,.46+.43*wave)
  }
  for(const [k,[x,y,z]] of sites.entries()){
   // A shallow reef follows the island profile. The tide ripples round it.
   const sea=.001+k*.0006
   pillar(a,x,0,z,.414,sea,'#208c9a',.24)
   pillar(a,x,sea,z,.378,.003,'#32b9af',.27)
   for(let j=0;j<57;j++){
    const u=j*tau/57,p=[x,.006,z],r=.407+.009*sin(u*8+t*1.6)+.012*cos(u*3)
    if(j%7<5)a.line(radial(p,r,u),radial(p,r,u+.074),ice,.43+.28*cos(j+t*2))
   }
   pillar(a,x,-.01,z,.277,y+.011,slate)
   pillar(a,x,y-.021,z,.282,.021,meadow,.09)
   for(let i=0;i<21;i++){
    const u=i*tau/21,r=.26+.044*rand(),size=.054+.047*rand()
    const [X,,Z]=radial([x,0,z],r,u)
    const outer=hypot(X,Z)>.61
    const base=y*(.44+.5*rand())
    pillar(a,X,-.008,Z,size,base,slate)
    pillar(a,X,base-.023,Z,size+.002,.025,i%3?grass:meadow,.16)
    const rock=.045+rand()*.05
    a.rock([X+cos(u)*size*.88,.001,Z+sin(u)*size*.88],[rock,rock*.77,rock],i%2?alloy:slate,[0,u,0])
    if(outer&&Z<-.46){
     const peak=.095+rand()*.145
     a.rock([X,base,Z],[size*1.42,peak,size*1.36],'#7396ad',[0,u,.16])
     a.rock([X-.015,base+peak*.68,Z],[size*.87,peak*.38,size*.84],'#e7f4ff',[0,u,.16])
    }else if(Math.min(Math.abs(X),Math.abs(Z))>.112){
     // Thin, blossoming crowns on the seaward cliffs.
     for(let j=0;j<3;j++){
      const [px,,pz]=radial([X,0,Z],.044*rand(),tau*rand())
      const h=.035+.083*rand(),b=rand()<.22
      pillar(a,px,base,pz,.005,h*.82,dark)
      a.rock([px,base+h*.84,pz],[.024,h*(b?.24:.6),.024],b?bloom:leaves,[0,u,.14])
      if(b)beacon(a,[px,base+h*1.08,pz],bloom,.021)
     }
    }
   }
  }
  // Bridges over the canals, with moving pairs of marker lights.
  for(let k=0;k<4;k++){
   const p=sites[k],q=sites[(k+1)%4]
   const at=(d,b=0,h=0)=>[p[0]+(q[0]-p[0])*d+(k%2?b:0),p[1]+(q[1]-p[1])*d+h,p[2]+(q[2]-p[2])*d+(k%2?0:b)]
   const c=at(.5,0,.02)
   a.box(c,k%2?[.078,.03,.43]:[.46,.03,.078],slate,[k===1?.088:k===3?-.088:0,0,0])
   for(const d of [.37,.63]){
    const [X,Y,Z]=at(d)
    pillar(a,X,0,Z,.03,Y+.006,alloy)
    pillar(a,X,Y-.027,Z,.038,.023,dark)
   }
   for(const side of [-1,1]){
    const b=.036*side
    a.rod(at(.2,b,.037),at(.8,b,.037),.005,alloy)
    a.line(at(.2,b,.043),at(.8,b,.043),ice,.77)
    const car=at(.5+side*((t*.17+k*.27)%.56-.28),b*.43,.044)
    beacon(a,car,side===1?gold:ice,.015)
   }
  }
 }
 function city(a,[x,y,z],l,t){
  const blocks=[[0,0,.285],[-.12,.035,.16],[.098,-.095,.20],[.059,.13,.09],[-.105,-.123,.125],[.169,.01,.175],[-.138,.137,.086],[.012,-.18,.25],[-.018,.189,.128]]
  for(let i=0;i<3+l;i++){
   const [dx,dz,b]=blocks[i],X=x+dx,Z=z+dz,r=i?.038:.068,h=b*(1+l*.102)
   const floors=Math.floor(h/.036)
   pillar(a,X,y,Z,r*1.17,h*.21,alloy)
   pillar(a,X,y+.018,Z,r,h-.018,'#326693',.17)
   for(let j=1;j<floors;j++){
    const lit=(j+i)%4===1
    pillar(a,X,y+j*h/floors,Z,r*1.03,.007,lit?gold:ice,lit?.78:.48)
   }
   for(let j=0;j<4;j++){
    const u=j*PI/2+i*.34
    pillar(a,X+r*cos(u),y,Z+r*sin(u),r*.15,h+.01,ivory)
   }
   pillar(a,X,y+h,Z,r*1.11,.019,ivory)
   pillar(a,X,y+h+.019,Z,r*.69,.019,slate)
   if(i%3===0){
    pillar(a,X,y+h+.038,Z,.005,.066,alloy)
    beacon(a,[X,y+h+.108,Z],i?gold:ice,.022,.78+.22*sin(t*4+i))
   }
   if(!i){
    a.ring([X,y+h*.81,Z],r*1.57,.011,ivory)
    a.ring([X,y+h*.84,Z],r*1.56,.004,ice,null,.97)
    beacon(a,radial([X,y+h*.85,Z],r*1.56,t),ivory,.022)
   }
  }
 }
 function mine(a,[x,y,z],l,t,working){
  // Concentric benches descend to an amber seam beneath a bucket wheel.
  for(let j=0;j<4;j++)a.ring([x,y+.065-.014*j,z],.188-.04*j,.023,j%2?'#bc7155':'#885142')
  pillar(a,x,y,z,.055,.022,gold,.82)
  a.glow([x,y+.04,z],.205,gold,.68)
  for(let i=0;i<l;i++){
   const [X,,Z]=radial([x,0,z],.188,.7+i*.62)
   pillar(a,X,y+.06,Z,.028,.064+i*.009,alloy)
   pillar(a,X,y+.12+i*.009,Z,.03,.013,gold,.55)
  }
  const station=[x+.138,y+.09,z-.069]
  a.box(station,[.098,.124,.103],rust)
  const pivot=[x+.138,y+.253,z-.069],hub=[x-.042,y+.128+.016*sin(t),z+.025]
  for(const d of [-1,1]){
   const anchor=[x+.138+d*.046,y+.118,z-.069]
   a.rod(anchor,pivot,.011,gold)
   a.rod(anchor,hub,.014,slate)
   a.rod(pivot,[hub[0]+.018*d,hub[1],hub[2]],.004,ivory)
  }
  beacon(a,pivot,gold,.022)
  a.ring(hub,.066,.013,rust,[PI/2,0,0])
  for(let i=0;i<8;i++){
   const u=i*PI/4-t*1.6,p=[hub[0]+.074*cos(u),hub[1]+.074*sin(u),hub[2]]
   a.rod(hub,p,.006,alloy)
   a.box(p,[.027,.023,.042],gold,[0,0,u],.28)
  }
  if(working)for(let i=0;i<16;i++){
   const f=(t*1.45+i/16)%1
   a.point([hub[0]+.064*f,y+.06+.068*f*(1-f)*4,hub[2]+sin(i*7)*.036],.009,gold,1-f)
  }
 }
 function factory(a,[x,y,z],l,t,working){
  a.box([x,y+.05,z],[.276,.098,.197],slate)
  for(let j=0;j<3;j++){
   const X=x+(j-1)*.09
   a.box([X,y+.102,z],[.082,.033,.212],j===1?rust:alloy)
   for(let i=0;i<5;i++)a.box([X,y+.12,z+.015+i*.015],[.061,.005,.006],slate)
   a.box([X,y+.047,z+.10],[.062,.061,.012],dark)
   for(let i=0;i<3;i++)a.box([X,y+.041+i*.014,z+.108],[.05,.006,.003],gold,null,.85)
  }
  for(let i=0;i<1+Math.ceil(l/2);i++){
   const X=x-.105+i*.071,Z=z-.064,h=.219+.024*(i%2)+.012*l
   pillar(a,X,y+.08,Z,.028,h-.08,ivory)
   for(let j=0;j<2;j++)pillar(a,X,y+h-.022-j*.04,Z,.03,.017,rust,.35)
   a.ring([X,y+h,Z],.027,.006,slate)
   if(working)for(let j=0;j<12;j++){
    const f=(t*.48+j/12+i*.7)%1
    a.point([X+.082*f*f,y+h+.148*f,Z+.015*sin(j+f*3)],.026+.061*f,ivory,.29*(1-f))
   }
  }
  for(let i=0;i<l;i++){
   const X=x+(i%2?-.18:.18),Z=z+.083-Math.floor(i/2)*.085
   pillar(a,X,y,Z,.038,.082,alloy)
   a.sphere([X,y+.082,Z],.038,rust)
   a.rod([X,y+.064,Z],[x,y+.064,Z],.012,gold)
  }
  for(let i=0;i<6;i++)a.box([x-.135+(t*.073+i*.045)%.27,y+.044,z+.148],[.036,.039,.037],i%2?rust:gold)
  a.box([x,y+.015,z+.148],[.293,.026,.057],slate)
 }
 function farm(a,[x,y,z],l,t){
  for(let i=0;i<2+l;i++){
   const X=x+(i%2?-.092:.092),Z=z+.142-Math.floor(i/2)*.084
   a.box([X,y+.013,Z],[.178,.026,.08],dark)
   for(let j=0;j<4;j++)a.box([X,y+.032,Z-.03+j*.02],[.169,.016,.015],(j+i)%3?'#9dd046':'#f3c552',null,.22)
   const arc=[X+.078*sin(t*.54+i),y+.041,Z]
   a.box(arc,[.005,.028,.08],ivory)
   a.line([arc[0],arc[1]+.016,Z-.04],[arc[0],arc[1]+.016,Z+.04],ice)
  }
  for(const sign of [-1,1]){
   const X=x+sign*.109,Z=z-.103,h=.21+sign*.024
   pillar(a,X,y,Z,.013,h,ivory)
   const hub=[X,y+h,Z+.023]
   a.rod(hub,[X,y+h,Z],.015,slate)
   for(let i=0;i<3;i++){
    const u=i*tau/3+t*1.35+sign
    a.box([X+.055*cos(u),y+h+.055*sin(u),hub[2]],[.109,.015,.008],ivory,[0,0,u],.23)
    a.box([X+.097*cos(u),y+h+.097*sin(u),hub[2]],[.019,.016,.01],rust,[0,0,u])
   }
   a.sphere(hub,.018,slate)
   beacon(a,[X,y+h,Z+.044],gold)
  }
  const Z=z-.087
  pillar(a,x,y,Z,.074,.046,alloy)
  a.sphere([x,y+.04,Z],.069,'#33aba3',.24)
  for(let i=0;i<4;i++)a.ring([x,y+.04,Z],.069,.003,ivory,[PI/2,0,i*PI/4])
  beacon(a,[x,y+.112,Z],ice,.02)
 }
 function shuttle(a,t,i){
  // Keep the shuttles on one lane. Climb ahead of the snow line.
  const u=t*.255+i*2.4,r=.828+.028*cos(3*u)
  const climb=Math.min(1,Math.max(0,.52-1.6*sin(u)))
  const p=radial([0,.247+.222*climb*climb*(3-2*climb),0],r,u)
  const at=(d,b=0,h=0)=>radial(radial(p,d,u+PI/2,h),b,u)
  const rot=[0,-u,0]
  a.box(p,[.027,.023,.082],ivory,rot,.2)
  a.box(at(.021,0,.012),[.023,.014,.026],dark,rot)
  a.box(at(-.011),[.089,.01,.031],i%2?gold:alloy,rot)
  for(const b of [-.029,.029]){
   a.rod(at(-.034,b),at(.012,b),.008,slate)
   beacon(a,at(-.039,b),ice,.02)
   for(let j=0;j<8;j++){
    const d=.045+j*.013
    a.point(radial([0,p[1],0],r+b,u-d/r),.014,ice,.87-j*.108)
   }
  }
 }
 function boundary(a,p,c,t,progress){
  for(let i=0;i<48;i++){
   const u=i*tau/48
   if(progress===null&&i%12>=8)continue
   const r=.253,lit=progress===null||i<48*progress
   const h=progress===null?.033:.11+.049*sin(t*2)
   const q=radial(p,r,u,h)
   a.line(q,radial(p,r,u+tau/48,h),c,lit?.98:.31)
   if(i%12===0){
    a.rod(radial(p,r,u,.01),radial(p,r,u,h+.023),.004,c,.82)
    beacon(a,q,c,.023)
   }else if(progress!==null&&i%3===0)a.line(radial(p,r,u,.012),q,c,.38)
  }
 }
 function district(a,b,v,k,t){
  const p=sites[k],l=b.levels[k],key='district-'+k,c=accents[k]
  const [x,y,z]=p,busy=b.project?.kind===k
  const focus=v.district===k||v.hover===key
  if(l){
   pillar(a,x,y,z,.235,.018,dark)
   a.ring([x,y+.018,z],.234,.005,c,null,.49)
   const working=k===0||b.workers[k]>0
   const render=[city,mine,factory,farm][k]
   render(a,[x,y+.018,z],l,working||k===3?t:0,working)
  }else{
   a.ring([x,y+.012,z],.162,.008,slate)
   for(let i=0;i<4;i++){
    const [X,,Z]=radial(p,.162,i*PI/2)
    pillar(a,X,y,Z,.013,.064,slate)
    beacon(a,[X,y+.066,Z],c,.022)
   }
   for(const u of [0,PI/2])a.box([x,y+.011,z],[.12,.011,.024],ivory,[0,u,0],.46)
  }
  if(busy||focus)boundary(a,p,busy?gold:ice,t,busy?1-b.project.left/b.project.time:null)
  const detail=busy?'Chantier en cours':l?'Niveau '+l+' · '+(k?b.workers[k]+' au travail':b.pop+' hab.'):'Terrain libre'
  const height=!l?.038:k===0?.178+.012*l:.105
  a.pick([x,y+height,z],.242,key,names[k],detail)
 }
 function scene(s,w,h,yaw,pitch,v,t,reduced){
  if(reduced)t=0
  const b=window.Navy.field(s,v.index).colony,seed=s.core.key+v.index*7919
  pitch=.695+.31*(pitch-.32)
  pitch=Math.max(.48,Math.min(1.22,pitch))
  yaw-=.18
  const right=[cos(yaw),0,-sin(yaw)],up=[-sin(yaw)*sin(pitch),cos(pitch),-cos(yaw)*sin(pitch)]
  const eye=[sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)]
  // Fit the near cutaway and far skyline together under perspective.
  // Radial bounds keep the framing steady during the entire orbit.
  const scale=.75,depth=4.5/scale,S=sin(pitch),C=cos(pitch)
  const bottom=S+.16*C,near=1-(C-.16*S)/depth
  let span=0
  for(const [r,y] of [[.92,.496],[.5,.752],[.68,.613],[1,.11]]){
   const far=1+(r*C-y*S)/depth
   span=Math.max(span,(bottom+r*S+y*C)/(near+far))
  }
  const shift=bottom-span*near
  const f=depth*Math.min(.895*w/h,.754/span)
  const offset=up.map(q=>q*shift*scale)
  const basis={right,up,eye,focal:[f*h/w,f]}
  const layers=[{level:3,alpha:1,scale,offset,paint:a=>{
   landscape(a,seed,v.index,t)
   for(let k=0;k<4;k++)district(a,b,v,k,t)
   for(let i=0;i<Math.min(5,1+Math.ceil(b.pop/6));i++)shuttle(a,t,i)
  }}]
  return {basis,layers,cam:null}
 }
 return {scene}
})()
