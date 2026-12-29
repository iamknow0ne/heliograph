'use strict';
// Coordinates in thousandths of a scene unit. The local keel points down +Z.
// Hulls stay centered on the simulation pose, including when a ship turns.
window.Hulls=(()=>{
 const {sin,cos,min,max,PI}=Math
 const fleets=[
  {shell:'#f3ebd7',plate:'#418196',keel:'#10253d',trim:'#efaf50',glass:'#157991',light:'#63fff1',drive:'#4ce3ff',core:'#e1ffff'},
  {shell:'#bd3444',plate:'#692239',keel:'#211529',trim:'#ff7445',glass:'#57192c',light:'#ff553e',drive:'#ff382d',core:'#ffca70'}
 ]
 const flanks=[-1,1]
 function draw(a,u,t,selected=false){
  const {shell,plate,keel,trim,glass,light,drive,core}=fleets[u.side]
  const yaw=u.yaw,C=cos(yaw)*.001,S=sin(yaw)*.001
  const phase=Number(u.id)*2.39996||0,thrust=min(1,max(0,(u.speed||0)/.34))
  const damage=min(1,max(0,(u.flash||0)*5))
  const signal=selected?core:light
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
  switch(u.kind){
   case 0:{
    // A needle cockpit, copper lances and delta wings. Hostile wings sweep forward.
    const flip=u.side?-1:1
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
  }
  if(damage>0){
   const r=[.082,.118,.098,.095,.189,.20][u.kind]
   a.glow(p(0,32,0),r*2.6,'#ffb05f',damage*.94)
  }
  // Hull leaks drift aft. The size of each plume follows the local hull class.
  if(u.hp>0&&u.hp<u.max*.42){
   const r=[80,120,97,94,184,193][u.kind]
   for(let i=0;i<8;i++){
    const age=(i/8+t*1.7)%1
    a.point(p(r*(.18+.13*sin(i*7+phase)),r*(.16+.42*age),-r*(.26+age)),
     r*.00015*(1-.63*age),i%3?'#ff813a':'#ffe094',1-age)
   }
  }
 }
 return {draw}
})()
