'use strict';
// A cutaway of the continental shelf. The plain is the y=0 picking plane.
// Scenery depends only on the world seed and the footprints in the plan.
window.Terraces=(()=>{
 const {sin,cos,hypot,PI}=Math,tau=2*PI
 const slate='#304465',dark='#132d47',ivory='#fff4d5',alloy='#aecade',ice='#56eaff',gold='#ffc259',rust='#de693d'
 const accents=[ice,gold,'#ff8159','#a4ff79']
 // Deep water, shallows, plain, grasses, evergreen, flowering crown, shade.
 const biomes=[
  ['#125881','#1baaa7','#508d70','#97bc64','#23be8b','#ff9772','#245650'],
  ['#344b99','#617de0','#7e78a5','#9984b2','#eb76bc','#6cf3ff','#4a467a'],
  ['#106783','#1fac9a','#b97858','#d18e5d','#ffae4c','#69e6af','#84534a'],
  ['#285580','#4c9fbc','#88afc6','#a2c9d5','#4ea2be','#effcff','#48678a']
 ]
 const radial=([x,y,z],r,u,h=0)=>[x+r*cos(u),y+h,z+r*sin(u)]
 function beacon(a,p,c,r=.013,pulse=1){
  a.point(p,r,c,pulse);a.glow(p,r*4,c,pulse*.68)
 }
 function pillar(a,x,y,z,r,h,c,e,material){
  a.rod([x,y,z],[x,y+h,z],r,c,e,material)
 }
 function clear(x,z,r,plan,site){
  const near=lot=>(x-lot.x)**2+(z-lot.z)**2<(.26+r)**2
  if((site&&near(site))||plan.lots.some(near))return false
  for(const road of plan.roads){
   const dx=road.X-road.x,dz=road.Z-road.z
   const u=Math.max(0,Math.min(1,((x-road.x)*dx+(z-road.z)*dz)/(dx*dx+dz*dz||1)))
   if((x-road.x-u*dx)**2+(z-road.z-u*dz)**2<(.09+r)**2)return false
  }
  return true
 }
 function landscape(a,seed,index,t,plan,site,detail){
  let n=seed>>>0
  const rand=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)
  const [water,reef,grass,meadow,leaves,bloom,shade]=biomes[index?(seed>>>3)%4:0]
  // The brass graduations and lit rim belong to the projection table.
  pillar(a,0,-.48,0,3.04,.19,slate)
  pillar(a,0,-.31,0,3.15,.103,dark)
  pillar(a,0,-.215,0,3.2,.073,water,.14,-5)
  a.ring([0,-.224,0],3.16,.009,ice,null,.72)
  a.ring([0,-.318,0],3.055,.019,alloy)
  for(let i=0;i<56;i++){
   const u=i*tau/56
   a.box(radial([0,-.27,0],3.144,u),[.023,.022,i%7?.019:.165],i%7?alloy:gold,[0,-u,0],.52)
  }
  pillar(a,0,-.145,0,2.88,.007,reef,.11,-5)
  pillar(a,0,-.14,0,2.49,.117,slate)
  pillar(a,0,-.026,0,2.49,.026,grass,.14,-4)
  for(let i=0;i<210;i++){
   const u=rand()*tau,r=2.57+rand()*.595,p=radial([0,-.13,0],r,u),wave=sin(t*1.72+i*3)
   a.line(p,radial(p,.052+.032*wave,u+PI/2),ice,.28+.21*wave)
   if(i%3===0){
    const glint=(.5+.5*wave)**4
    beacon(a,p,ivory,.019+.019*glint,.18+.8*glint)
    if(glint>.35)a.line(radial(p,-.039,0),radial(p,.039,0),ivory,glint*.81)
   }
   const surf=2.81+.076*cos(u*6)+.037*wave
   a.line(radial([0,-.131,0],surf,u),radial([0,-.131,0],surf,u+.031),ivory,.34+.21*wave)
  }
  // Basalt columns rise in groups along the shore, with occasional snowcaps.
  const phase=rand()*tau
  for(let i=0;i<77;i++){
   const u=i*tau/77,r=2.56+.068*sin(u*6+phase),size=.13+rand()*.086
   const [x,,z]=radial([0,0,0],r,u)
   const ridge=Math.max(0,cos(u*5+phase)-.26)
   const y=-.052+.072*rand()+ridge*.24
   const peak=ridge*(.24+.32*rand()),rock=.04+.095*rand()
   if(!clear(x,z,size*1.22,plan,site))continue
   pillar(a,x,-.15,z,size,.134+y,slate)
   pillar(a,x,y-.038,z,size+.003,.038,i%3?grass:meadow,.12)
   a.rock(radial([x,-.14,z],size+.068,u),[rock,rock*.85,rock],i%2?alloy:slate,[0,u,0])
   if(peak>.084){
    a.rock([x,y,z],[size,peak,size],'#7396ad',[0,u,.13])
    if(peak>.235)a.rock([x-.018,y+peak*.68,z],[size*.62,peak*.38,size*.65],'#e7f4ff',[0,u,.13])
   }else if(i%3===0){
    a.rock([x,y+.067,z],[.048,.13,.048],bloom,[0,u,.22])
    beacon(a,[x-.02,y+.18,z],bloom,.037)
   }
  }
  // Generate whole groves even when a road has cleared part of one.
  // Advancing the same random stream keeps the rest of the forest stable.
  for(let i=0;i<85;i++){
   const u=rand()*tau,r=i<44?2.22+rand()*.16:Math.sqrt(rand())*2.15
   const center=radial([0,0,0],r,u)
   for(let j=0;j<(i<44?4:3);j++){
    const [x,,z]=radial(center,.139*rand(),tau*rand())
    const h=(.08+.166*rand())*(i<44?1:.66),flower=rand()<.22
    const w=flower?.057:.027+h*.086
    const radius=hypot(x,z)
    if(radius>2.41||!clear(x,z,w*1.55,plan,site))continue
    // Shadows follow the same westward key light as the buildings.
    const tail=Math.min(.13,h*.74,2.44-radius)
    a.box([x+tail*.54,.001,z-tail*.13],[tail+w*.74,.0018,w*1.52],shade,[0,.24,0])
    pillar(a,x,0,z,.009,h*.71,shade)
    const crown=flower?bloom:(i+j)%5===0?meadow:leaves
    a.rock([x,h*.72,z],[w,h*(flower?.31:.58),w],crown,[0,u,.09])
    if(flower)beacon(a,[x,h*1.02,z],bloom,.019,.7)
    else if(h>.16)a.rock([x,h*.43,z],[w*1.32,h*.27,w*1.32],leaves,[0,u+.86,.07])
   }
  }
  // Short, wind-combed patches break up the plain in the close view.
  for(let i=0;i<230;i++){
   const [x,,z]=radial([0,0,0],2.35*Math.sqrt(rand()),rand()*tau)
   const w=.026+.102*rand(),u=.15+.35*sin(x*3+z),c=i%4?meadow:leaves
   if(!clear(x,z,Math.max(.05,w*.75),plan,site))continue
   const dx=cos(u)*w,dz=-sin(u)*w
   for(let j=-1;j<=1;j++){
    const f=j*.16,g=.26+.19*cos(j*2.9+i)
    a.line([x-dx*g-dz*f,.002,z-dz*g+dx*f],[x+dx*g-dz*f,.002,z+dz*g+dx*f],c,.23)
   }
   if(detail&&i%2){
    for(let j=-1;j<=1;j++){
     const h=w*(j?.21:.35)
     a.box([x+j*w*.15,h*.48,z+j*dz*.4],[.007,h,.006],j?c:meadow,[0,u,-.22-j*.36],.17)
    }
   }
  }
  return shade
 }
 function city(a,[x,y,z],l,t,working,style){
  const glass=['#326693','#167a94','#595e9e'][style]
  const blocks=[[0,0,.285],[-.12,.035,.16],[.098,-.095,.20],[.059,.13,.09],[-.105,-.123,.125],[.169,.01,.175],[-.122,.132,.086],[.012,-.17,.25],[-.018,.175,.128]]
  for(let i=0;i<3+l;i++){
   const [dx,dz,b]=blocks[i],r=i?.035:.065,h=b*(1+l*.102+.24*style*(i%2?.65:.35))
   const X=x+(style===1?dz:dx),Z=z+(style===2?-dz:style===1?-dx:dz)
   const floors=Math.floor(h/.036)
   pillar(a,X,y,Z,r*1.17,h*.21,alloy)
   pillar(a,X,y+.018,Z,r,h-.018,glass,.17)
   for(let j=1;j<floors;j++){
    const lit=(j+i)%4===1,Y=y+j*h/floors
    pillar(a,X,Y,Z,r*1.03,.008,lit?gold:ice,lit?.75:.28)
    // Individual apartments light up in irregular clusters on the dark glass.
    for(let k=0;k<8;k++){
     const key=(k*7+i*13+j*3+k*j)%17
     if(key>6)continue
     const angle=k*PI/4+i*.34+.39,p=radial([X,Y+.005,Z],r*1.035,angle)
     const light=key<3?'#ffcd70':'#b0faff'
     a.box(p,[.006,.013,r*.31],light,[0,-angle,0],.96)
     if(key<2)a.glow(p,.059,light,.59)
    }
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
 function mine(a,[x,y,z],l,t,working,style){
  // Concentric benches descend to an amber seam beneath a bucket wheel.
  for(let j=0;j<4;j++)a.ring([x,y+.065-.014*j,z],.188-.04*j,.023,j%2?'#c98658':['#885142','#8e5e56','#89463a'][style])
  pillar(a,x,y,z,.055,.022,gold,.82)
  a.glow([x,y+.04,z],.205,gold,.68)
  for(let i=0;i<Math.min(6,l+style+1);i++){
   const [X,,Z]=radial([x,0,z],.188,.7+i*.62)
   pillar(a,X,y+.06,Z,.028,.064+i*.009,alloy)
   pillar(a,X,y+.12+i*.009,Z,.03,.013,gold,.55)
  }
  const station=[x+.138,y+.09,z-.069]
  a.box(station,[.098,.124,.103],rust)
  const pivot=[x+.138,y+.253+style*.024,z-.069],hub=[x-.042,y+.128+.016*sin(t),z+.025]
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
 function factory(a,[x,y,z],l,t,working,style){
  const stripe=[rust,'#ef7842','#e6543a'][style]
  a.box([x,y+.05,z],[.276,.098,.197],slate)
  for(let j=0;j<3;j++){
   const X=x+(j-1)*.09
   a.box([X,y+.102,z],[.082,.033,.212],j===style?stripe:alloy)
   for(let i=0;i<5;i++)a.box([X,y+.12,z+.015+i*.015],[.061,.005,.006],slate)
   a.box([X,y+.047,z+.10],[.062,.061,.012],dark)
   for(let i=0;i<3;i++)a.box([X,y+.041+i*.014,z+.108],[.05,.006,.003],gold,null,.85)
  }
  for(let i=0;i<Math.min(4,1+Math.ceil(l/2)+style);i++){
   const X=x-.105+i*.071,Z=z-.064,h=.226+.032*((i+style)%2)+.012*l
   pillar(a,X,y+.08,Z,.028,h-.08,ivory)
   for(let j=0;j<2;j++)pillar(a,X,y+h-.022-j*.04,Z,.03,.017,stripe,.35)
   a.ring([X,y+h,Z],.027,.006,slate)
   if(working)for(let j=0;j<12;j++){
    const f=(t*.48+j/12+i*.7)%1
    a.point([X+.082*f*f,y+h+.148*f,Z+.015*sin(j+f*3)],.026+.061*f,ivory,.29*(1-f))
   }
  }
  for(let i=0;i<Math.min(6,l+style);i++){
   const X=x+(i%2?-.164:.164),Z=z+.072-Math.floor(i/2)*.072
   pillar(a,X,y,Z,.032,.082,alloy)
   a.sphere([X,y+.082,Z],.032,stripe)
   a.rod([X,y+.064,Z],[x,y+.064,Z],.012,gold)
  }
  for(let i=0;i<6;i++)a.box([x-.12+(t*.073+i*.04)%.24,y+.044,z+.14],[.036,.039,.037],i%2?rust:gold)
  a.box([x,y+.015,z+.14],[.26,.026,.053],slate)
 }
 function farm(a,[x,y,z],l,t,working,style){
  const crops=['#9dd046','#54e082','#e5cb54'][style]
  for(let i=0;i<Math.min(6,4+l+style);i++){
   const X=x+(i%2?-.081:.081),Z=z+.121-Math.floor(i/2)*.071
   a.box([X,y+.013,Z],[.156,.026,.066],dark)
   for(let j=0;j<4;j++)a.box([X,y+.032,Z-.024+j*.016],[.146,.016,.012],(j+i)%3?crops:'#ffd662',null,.22)
   const arc=[X+.071*sin(t*.54+i),y+.041,Z]
   a.box(arc,[.005,.028,.066],ivory)
   a.line([arc[0],arc[1]+.016,Z-.033],[arc[0],arc[1]+.016,Z+.033],ice)
  }
  for(const sign of [-1,1]){
   const X=x+sign*.092,Z=z-.105,h=.196+sign*.024+style*.021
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
  const Z=z-.124
  pillar(a,x,y,Z,.074,.046,alloy)
  a.sphere([x,y+.04,Z],.069,'#33aba3',.24)
  for(let i=0;i<4;i++)a.ring([x,y+.04,Z],.069,.003,ivory,[PI/2,0,i*PI/4])
  beacon(a,[x,y+.112,Z],ice,.02)
 }
 function boundary(a,p,c,t,progress){
  for(let i=0;i<48;i++){
   const u=i*tau/48
   if(progress===null&&i%12>=8)continue
   const r=.226,lit=progress===null||i<48*progress
   const h=progress===null?.033:.11+.049*sin(t*2)
   const q=radial(p,r,u,h)
   a.line(q,radial(p,r,u+tau/48,h),c,lit?.98:.31)
   if(i%12===0){
    a.rod(radial(p,r,u,.01),radial(p,r,u,h+.023),.004,c,.82)
    beacon(a,q,c,.023)
   }else if(progress!==null&&i%3===0)a.line(radial(p,r,u,.012),q,c,.38)
  }
 }
 function construction(a,[x,y,z],k,t,f){
  // A gantry hoists a pallet over a frame that rises as the work progresses.
  const h=.025+f*[.257,.082,.14,.069][k],X=x-.144
  a.box([x,y+.01,z],[.232,.02,.218],slate)
  for(const dx of [-.093,.093])for(const dz of [-.085,.085]){
   pillar(a,x+dx,y,z+dz,.009,h,alloy)
  }
  for(let i=0;i<=Math.floor(f*5);i++){
   const Y=y+h*(1-i/6)
   a.box([x,Y,z],[.21,.009,.192],i===0?accents[k]:slate,null,.19)
  }
  const top=y+.365,J=X+.16+.089*sin(t*1.52),lift=y+h+.033+.014*(1+cos(t*3))
  pillar(a,X,y,z,.017,.412,gold)
  a.box([X+.114,top,z],[.349,.019,.024],gold)
  a.box([X-.047,top-.021,z],[.037,.046,.048],slate)
  a.rod([X,y+.412,z],[X+.241,top,z],.005,alloy)
  a.line([J,top,z],[J,lift,z],ivory,.82)
  a.box([J,lift,z],[.06,.026,.063],rust)
  beacon(a,[X,y+.417,z],gold,.021)
  boundary(a,[x,y,z],gold,t,f)
 }
 const render=[city,mine,factory,farm]
 function paint(a,s,b,v,t,plan){
  const c=b.colony,project=c?.project,site=project?.lot
  const seed=(s.core.key+b.index*7919)>>>0
  // Include the access lanes generated between sidewalks and front gates.
  const network=c&&window.Streets?.network(c),roads=plan.roads.slice()
  if(network)for(const {path,kind} of network.jobs)if(kind==='commute'){
   for(const [[x,z],[X,Z]] of [[path[0],path[1]],[path.at(-1),path.at(-2)]])roads.push({x,z,X,Z})
  }
  const shade=landscape(a,seed,b.index,t,{lots:plan.lots,roads},site,v.streetZoom>=3)
  const workers=c?.workers?.slice()||[]
  const remote=workers.map((w,k)=>w-4*(network?.served[k]||0))
  const progress=site?Math.min(1,Math.max(0,1-project.left/project.time)):0
  for(const lot of plan.lots){
   const {x,z,k}=lot,p=[x,.018,z]
   const variant=Math.abs((Number(lot.id)||Math.round(x*157+z*313))+seed)%3
   const level=Math.min(6,(lot.level||1)+(k===0?Math.floor((c?.pop||0)/8):0))
   const staff=network&&!network.linked.has(lot.id)?remote:workers
   const active=k===0||(!b.war&&staff[k]>0)
   if(k&&active)staff[k]-=4*(lot.level||1)
   const length=Math.min(k===0?.139+.014*level:k===2?.107:.055,2.297-hypot(x,z))
   pillar(a,x+length,0,z-length*.24,.166,.0024,shade)
   pillar(a,x+.024,0,z-.01,.234,.003,shade)
   pillar(a,x,0,z,.225,.018,dark)
   a.ring(p,.219,.007,accents[k],null,active?.75:.18)
   if(active)for(let j=0;j<4;j++){
    const q=radial(p,.208,j*PI/2+.68,.009)
    a.glow(q,.096,accents[k],.49)
    a.point(q,.021,ivory,.8)
   }
   render[k](a,p,level,active||k===3?t+variant*1.7:0,active,variant)
   if(site?.id===lot.id)boundary(a,p,gold,t,progress)
   else if(v.lot===lot.id)boundary(a,p,ice,t,null)
  }
  if(site&&!plan.lots.some(l=>l.id===site.id)){
   const {x,z}=site
   pillar(a,x,0,z,.225,.018,dark)
   construction(a,[x,.018,z],project.kind,t,progress)
  }
 }
 return {paint}
})()
