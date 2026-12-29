'use strict';
// Coordinates in thousandths of a scene unit. The local keel points down +Z.
// Hulls stay centered on the simulation pose, including when a ship turns.
window.Hulls=(()=>{
 const {sin,cos,min,max,PI}=Math
 const fleets=[
  {shell:'#f3ebd7',plate:'#418196',keel:'#10253d',trim:'#efaf50',glass:'#157991',light:'#63fff1',drive:'#4ce3ff',core:'#e1ffff'},
  {shell:'#bd3444',plate:'#692239',keel:'#211529',trim:'#ff7445',glass:'#57192c',light:'#ff553e',drive:'#ff382d',core:'#ffca70'},
  {shell:'#ba81ff',plate:'#743bb7',keel:'#23143d',trim:'#f1afff',glass:'#452276',light:'#dfa0ff',drive:'#ac6aff',core:'#ffedff'},
  {shell:'#507de5',plate:'#23469c',keel:'#111a42',trim:'#73bbff',glass:'#304dbc',light:'#65a5ff',drive:'#3876ff',core:'#e2f5ff'},
  {shell:'#e9ae42',plate:'#a04c1c',keel:'#402614',trim:'#fff9b5',glass:'#885920',light:'#efcb59',drive:'#ff9d24',core:'#ffffe4'},
  {shell:'#ec81c1',plate:'#ae376e',keel:'#351338',trim:'#ffc7ee',glass:'#832a70',light:'#ec72bc',drive:'#fb4b9e',core:'#ffe8fc'},
  {shell:'#83c15d',plate:'#32774c',keel:'#112f2b',trim:'#ceff86',glass:'#275944',light:'#94da72',drive:'#5cfa5f',core:'#f1ffbd'}
 ]
 const flanks=[-1,1]
 const colors=['#ffbb8b','#ff715b','#ce9aff','#65a5ff','#efcb59','#ec72bc','#94da72']
 const color=id=>window.Front?.colors?.[id]||colors[id]||colors[0]
 function draw(a,u,t,selected=false){
  const allied=!u.side&&u.ally
  const flag=allied||u.faction||u.side
  const {shell,plate,keel,trim,glass,light,drive,core}=fleets[allied?0:flag]||fleets[1]
  const yaw=u.yaw,C=cos(yaw)*.001,S=sin(yaw)*.001
  const phase=Number(u.id)*2.39996||0,thrust=min(1,max(0,(u.speed||0)/.34))
  const damage=min(1,max(0,(u.flash||0)*5))
  const signal=selected?core:allied?color(allied):light
  const p=(x,y,z)=>[u.x+x*C+z*S,(u.y||0)+y*.001,u.z+z*C-x*S]
  const panel=(x,y,z,w,h,d,c,turn=0,e=.18,slope=0)=>{
   a.box(p(x,y,z),[w*.001,h*.001,d*.001],damage>.72&&c===shell?'#ffdab3':c,[slope,yaw+turn,0],min(1,e+damage*.55))
  }
  const pipe=(x,y,z,X,Y,Z,r,c,e=.23)=>a.rod(p(x,y,z),p(X,Y,Z),r*.001,c,e)
  const beacon=(x,y,z,r,c=signal,power=1)=>{
   const q=p(x,y,z)
   a.point(q,r*.001,c,power)
   a.glow(q,r*.004,c,power*.76)
  }
  const hoop=(x,y,z,r,width,c,e=.4,tilt=0,spin=0)=>a.ring(p(x,y,z),r*.001,width*.001,c,[tilt,yaw+spin,0],e)
  const engine=(x,y,z,r)=>{
   pipe(x,y,z+r*1.6,x,y,z,r,keel)
   pipe(x,y,z+r*.34,x,y,z-.5,r*.86,trim,.54)
   const flicker=.88+.12*sin(40*t+x+phase)
   const depth=r*(.94+thrust*4.85)*flicker
   const q=p(x,y,z-1)
   a.glow(q,.006*r,drive,.89)
   a.line(q,p(x,y,z-depth),drive,.75)
   for(let i=0;i<6;i++){
    const f=i/6
    a.point(p(x,y,z-1-f*depth),.002*r*(1-f*.68),i<2?core:drive,1-f*.75)
   }
   if(thrust>.26)a.line(p(x,y,z-depth),p(x,y,z-depth*(1.15+flicker)),drive,thrust*.22)
  }
  if(u.kind>=6){
   // Static outriggers surround a live copper bearing. Rotating the gun
   // never rotates the mooring points anchored in the orbital plane.
   const N=u.kind===7?4:6
   pipe(0,-29,0,0,1,0,74,keel)
   hoop(0,-5,0,76,5,trim,.56)
   for(let j=0;j<N;j++){
    const angle=2*PI*j/N+PI/N-yaw,x=sin(angle),z=cos(angle)
    panel(79*x,-8,79*z,28,21,41,plate,angle)
    panel(86*x,4,86*z,22,6,25,shell,angle)
    beacon(95*x,9,95*z,8)
   }
  }
  switch(u.kind){
   case 0:{
    // A needle cockpit, copper lances and delta wings. Hostile wings sweep forward.
    const flip=u.side||u.faction?-1:1
    panel(0,0,-13,36,21,89,keel)
    panel(0,3,7,23,19,88,shell)
    panel(0,1,55,12,10,49,trim,0,.46,.085)
    panel(0,13,16,15,12,37,glass,0,.7,.12)
    panel(0,20,20,8,2,18,signal,0,.96,.12)
    for(const j of flanks){
     const x=flip*j
     panel(34*j,-3,-9-11*flip,24,9,92,shell,-x*.84)
     panel(39*j,3,-4-11*flip,8,5,85,plate,-x*.84)
     panel(55*j,-2,-9-27*flip,12,10,52,keel)
     panel(55*j,4,-9-25*flip,6,3,39,signal,0,.93)
     pipe(55*j,0,9-26*flip,55*j,0,37-26*flip,3,trim)
     panel(15*j,10,-43,7,15,33,trim,-j*.21,.44,-.45)
     beacon(55*j,7,8-25*flip,10)
     engine(j*12,-1,-69,10)
    }
    break
   }
   case 1:{
    // Twin bow rails surround a recessed spine. Raised, staggered bridge armour.
    panel(0,0,-10,79,34,170,keel)
    panel(0,14,-38,55,24,88,plate)
    panel(0,27,-29,42,12,62,shell)
    panel(0,34,-18,28,8,21,glass,0,.76)
    panel(0,38,-10,24,3,7,signal,0,1)
    panel(0,18,42,15,8,72,trim)
    panel(0,24,42,7,4,68,light,0,.94)
    for(const j of flanks){
     panel(48*j,1,-17,38,34,125,plate,-j*.05)
     panel(48*j,19,-10,32,8,103,shell,-j*.05)
     panel(50*j,24,-29,33,4,12,trim)
     panel(59*j,23,3,5,4,49,signal,0,.91)
     panel(25*j,0,60,30,27,105,shell,-j*.09)
     panel(25*j,14,54,17,5,55,plate,-j*.09)
     pipe(21*j,4,87,21*j,4,120,7,keel)
     pipe(21*j,4,111,21*j,4,120,4,light,.98)
     panel(61*j,-2,-45,15,18,100,keel)
     panel(51*j,13,-70,24,15,25,trim)
     beacon(23*j,12,108,11)
     engine(j*50,0,-103,15)
     engine(j*20,0,-115,13)
    }
    break
   }
   case 2:{
    // H-shaped corvette. Each launcher has three exposed, individually lit tubes.
    panel(0,0,-14,48,25,127,keel)
    panel(0,10,16,29,18,111,shell)
    panel(0,6,74,14,13,47,trim)
    panel(0,22,22,16,8,36,glass,0,.69)
    panel(0,26,32,14,3,11,signal,0,1)
    panel(0,0,-16,151,15,41,trim)
    for(const j of flanks){
     panel(58*j,1,-11,48,30,104,plate)
     panel(58*j,17,-24,48,9,66,shell)
     panel(58*j,17,23,48,6,33,keel)
     panel(78*j,23,-22,5,5,62,light,0,.87)
     panel(58*j,24,-33,34,4,13,trim)
     for(let k=-1;k<=1;k++){
      const x=j*58+k*14,z=k===0?73:63
      pipe(x,12,34,x,12,z,6,shell,.5)
      pipe(x,12,z-7,x,12,z+3,5,signal,.96)
      beacon(x,18,z,9,light,.82)
     }
     engine(57*j,0,-75,13)
    }
    engine(0,0,-96,17)
    break
   }
   case 3:{
    // A rotary repair cradle with two long manipulator claws.
    const arc=.33*sin(t*1.55+phase)
    panel(0,-5,-26,122,16,47,keel)
    pipe(0,-21,-17,0,19,-17,41,plate)
    pipe(0,17,-17,0,25,-17,35,shell)
    panel(0,27,-17,43,5,14,glass,0,.75)
    panel(0,28,-17,14,6,43,glass,0,.75)
    panel(0,32,-17,39,3,9,signal,0,.98)
    panel(0,32,-17,9,3,39,signal,0,.98)
    hoop(0,10,-17,52,3.8,trim,.71,arc,t)
    for(const j of flanks){
     panel(j*57,3,3,18,18,77,shell,j*.13)
     pipe(j*61,3,36,j*37,9,74,7,trim)
     panel(j*34,10,78,13,18,29,plate,-j*.47)
     const flicker=.54+.45*sin(t*3+phase)**2
     beacon(29*j,11,90,16,signal,flicker)
     pipe(j*32,12,80,j*28,12,94,5,signal,.97)
     panel(j*47,2,-49,21,19,43,glass,-j*.27,.33)
     engine(j*41,-1,-78,9)
    }
    engine(0,-2,-90,15)
    break
   }
   case 4:{
    // Guardian. Six articulated petals cage a suspended double gyroscope.
    const beat=sin(t*2.35+phase),r=88+5*beat
    pipe(0,-27,0,0,4,0,92,keel)
    pipe(0,2,0,0,17,0,77,plate)
    hoop(0,23,0,67,6,trim,.8)
    hoop(0,42,0,59,3.4,signal,.9,1.12,t)
    a.sphere(p(0,40,0),.038,signal,.87)
    beacon(0,75,0,42,core,.87+.12*beat)
    for(let i=0;i<6;i++){
     const v=i*PI/3+.12*beat,x=sin(v),z=cos(v)
     panel(x*r,6,z*r,34,32,85,plate,v)
     panel(x*124,18,z*124,46,26,83,shell,v+.37,.37,.31)
     panel(x*120,34,z*120,16,9,73,trim,v+.37,.76,.31)
     pipe(x*147,8,z*147,x*183,26,z*183,10,keel)
     pipe(x*167,18,z*167,x*186,28,z*186,5,light,.94)
     beacon(x*182,31,z*182,25,light,.68+.31*sin(i+t*4))
    }
    for(const j of flanks)engine(j*63,-14,-122,21)
    break
   }
   case 5:{
    // Orbital foundry. Rotating gantry, beacon masts and an open launch corridor.
    pipe(0,-37,-20,0,1,-20,110,keel)
    pipe(0,1,-20,0,18,-20,92,plate)
    hoop(0,-2,-20,138,7,trim,.72)
    hoop(0,23,-20,84,5,shell,.47)
    pipe(0,17,-20,0,61,-20,43,trim)
    pipe(0,58,-20,0,86,-20,30,glass,.72)
    a.sphere(p(0,89,-20),.022,core,1)
    beacon(0,96,-20,42,light,.86)
    for(let i=0;i<6;i++){
     const v=i*PI/3+t*.21,x=cos(v),z=-sin(v)
     panel(138*x,3,138*z-20,28,21,45,shell,v)
     beacon(138*x,15,138*z-20,13)
    }
    for(const j of flanks){
     panel(j*110,-26,37,41,28,315,plate)
     panel(j*110,-9,109,33,13,165,shell)
     panel(j*110,0,114,10,6,153,light,0,.82)
     panel(j*138,-20,-114,72,47,76,shell,j*.1)
     panel(j*138,7,-115,51,13,45,trim)
     pipe(j*143,12,-114,j*143,84,-114,6,keel)
     pipe(j*143,39,-114,j*143,83,-114,3,signal,.92)
     beacon(j*143,84,-114,18,light,.75+.24*sin(t*4))
     for(let k=0;k<4;k++){
      const z=66+((t*.46+k*.25)%1)*125
      beacon(j*92,2,z,12,signal,.88)
     }
    }
    break
   }
   case 6:{
    // Dual light lances. Barrel collars face the actual aim direction.
    pipe(0,0,0,0,17,0,58,plate)
    hoop(0,17,0,51,4,light,.92)
    panel(0,32,-21,94,34,72,keel)
    panel(0,52,-32,78,11,45,shell)
    panel(0,61,-34,35,6,13,glass)
    beacon(0,65,-34,10)
    for(const j of flanks){
     const x=30*j
     pipe(x,52,-18,x,52,109,9,keel)
     panel(x,52,13,26,26,62,shell)
     pipe(x,52,43,x,52,68,12,trim)
     pipe(x,52,95,x,52,108,11,plate)
     pipe(x,52,107,x,52,111,8,core,1)
     panel(x,66,8,8,4,42,light,0,.94)
     beacon(x,54,112,12)
    }
    break
   }
   case 7:{
    // Hardened split silo with six individually illuminated launch cells.
    panel(0,12,0,142,24,120,keel)
    panel(0,27,0,18,16,127,trim)
    panel(0,36,0,8,4,115,signal,0,.95)
    for(const j of flanks){
     const x=j*43
     panel(x,23,0,62,43,143,shell)
     panel(x,46,0,47,5,132,plate)
     panel(76*j,28,0,8,19,89,trim)
     for(let k=-1;k<=1;k++){
      const z=42*k
      pipe(x,47,z,x,59,z,19,keel)
      hoop(x,59,z,16,2.4,trim,.68)
      a.sphere(p(x,59,z),.010,'#ff9344',.92)
      beacon(x,67,z,12,'#ffc252',.82)
     }
    }
    break
   }
   case 8:{
    // Three induction pylons suspend a blue gyroscope above the emitter.
    const blue='#74dfff',spin=t*.84+phase
    pipe(0,0,0,0,23,0,61,glass)
    hoop(0,24,0,58,4,blue,.96)
    for(let i=0;i<3;i++){
     const v=i*2*PI/3,x=sin(v),z=cos(v)
     panel(70*x,25,70*z,27,56,28,shell,v)
     pipe(70*x,46,70*z,57*x,81,57*z,9,trim)
     beacon(57*x,81,57*z,17,blue)
    }
    hoop(0,67,0,45,3.8,core,.88,1.08,spin)
    hoop(0,67,0,40,3.6,blue,.91,-.77,-spin)
    a.sphere(p(0,67,0),.026,blue,.91)
    beacon(0,84,0,32,core,.85)
    a.glow(p(0,67,0),.28,'#258dff',.63)
    break
   }
  }
  // The escort keeps Rive's ivory armour, with the donor's cap badge.
  // Distinct silhouettes also identify factions when hues are hard to read.
  if((flag>1||allied)&&u.kind<5){
   const y=u.kind===4?94:u.kind===0?28:44,r=u.kind===4?44:23
   const c=color(flag)
   if(flag===2){
    panel(0,y,-6,r,6,r,keel,PI/4)
    panel(0,y+4,-6,r*.67,4,r*.67,c,PI/4,1)
    beacon(0,y+7,-6,r*.47,core,.9)
   }else if(flag===3){
    // Marées, two raised swept foils.
    for(const j of flanks){
     panel(j*r*.54,y,-6,r*.33,8,1.8*r,c,j*.39,.95,-.23)
     beacon(j*r*.8,y+5,9,r*.43,core)
    }
   }else if(flag===4){
    hoop(0,y+4,-6,r*.97,3.8,c,1)
    beacon(0,y+8,-6,r*.62,core)
   }else if(flag===5){
    // Three pearls wrap around the dorsal spine.
    for(let i=0;i<3;i++){
     const angle=i*2*PI/3
     a.sphere(p(.62*r*cos(angle),y,-6+.62*r*sin(angle)),r*.00036,c,.96)
    }
    beacon(0,y+7,-6,r*.52,core)
   }else if(flag===6){
    for(const j of flanks){
     panel(j*r*.53,y,-6,r*.53,6,r*1.72,c,-j*.69,.87,.29)
     panel(j*r*.8,y+4,-11,r*.16,3,r*.97,core,-j*.69,.89,.29)
    }
   }else panel(0,y,-6,r*1.45,7,r*.46,c,0,1)
   if(allied)a.glow(p(0,y+6,-6),r*.0036,c,.77)
  }
  if(damage>0){
   const r=[.082,.118,.098,.095,.189,.20,.11,.125,.12][u.kind]
   a.glow(p(0,32,0),r*2.6,'#ffb05f',damage*.94)
  }
  // Hull leaks drift aft. The size of each plume follows the local hull class.
  if(u.hp>0&&u.hp<u.max*.42){
   const r=[80,120,97,94,184,193,110,125,120][u.kind]
   for(let i=0;i<8;i++){
    const age=(i/8+t*1.7)%1
    a.point(p(r*(.18+.13*sin(i*7+phase)),r*(.16+.42*age),-r*(.26+age)),
     r*.00015*(1-.63*age),i%3?'#ff813a':'#ffe094',1-age)
   }
  }
 }
 return {draw,color}
})()
