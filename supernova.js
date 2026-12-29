'use strict';
// Combat FX are pure functions of the simulation clock. Camera moves, pause
// and restoring a battle all preserve the trajectories of the same fragments.
window.Supernova=(()=>{
 const {sin,cos,PI,sqrt,exp,min,max,hypot}=Math,tau=PI*2
 const white='#fffbee',mint='#55ffb3',turquoise='#8affeb',gold='#ffd073'
 const ion=['#65efff','#ff6f56'],aura=['#468bff','#ff344a'],hot=['#ecffff','#fff3b1']
 const fire=['#fff5b4','#ffd267','#ff9329','#ff5e19','#fa2e13','#d22a25','#713552']
 const clamp=x=>max(0,min(1,x))
 const tint=x=>fire[min(6,Math.floor(7*clamp(x)))]
 const pos=e=>[e.x,e.y??0,e.z]
 const add=(p,v,d)=>[p[0]+v[0]*d,p[1]+v[1]*d,p[2]+v[2]*d]
 const mix=(p,q,u)=>[p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u,p[2]+(q[2]-p[2])*u]
 const origin=e=>[e.ax??e.x,e.ay??e.y??0,e.az??e.z]
 const emit=(p,r,h,b)=>[p[0]+r*cos(b),p[1]+h,p[2]+r*sin(b)]
 function random(id){
  let x=Math.imul(id+17,0x9e3779b9)
  return ()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/4294967296}
 }
 // Analytic drag makes the first expansion fast, then slows the debris.
 const travel=u=>1-exp(-3.1*u)
 function wave(a,p,r,color,alpha,offset=0,tilt=.08,partial=false){
  if(alpha<.025||r<.0005)return
  let v=emit(p,r,0,offset)
  for(let i=1;i<=48;i++){
   const h=i*tau/48,w=emit(p,r,tilt*r*sin(h),offset+h)
   if(!partial||i%12<8)a.line(v,w,color,alpha*(.71+.28*cos(h*3)))
   if(i%12===3)a.glow(w,r*.17,color,alpha*.49)
   v=w
  }
 }
 function detonate(a,p,r,time,id,light){
  const u=time/(r>.18?2.36:1.88)
  if(u>=1)return
  const rand=random(id),rotation=rand()*tau,front=travel(u*2.7),dusk=(1-u)**2
  // Expanding pressure front and blue-white flash, followed by hot vapor.
  const flash=exp(-19*u),core=clamp(1-2*u)
  if(core>0){
   a.glow(p,r*(3.4+3.1*front),'#ff4a12',core*.89)
   a.point(p,r*(.42+.9*front),tint(u*2.08),core)
   a.glow(p,r*3.2,gold,core*.86)
   a.point(p,r*(.22+.56*front),white,clamp(1-u*5))
   if(flash>.04){
    const span=r*(1.46+1.6*front)
    a.line(emit(p,-span,0,rotation),emit(p,span,0,rotation),white,flash)
    a.glow(p,r*5.2,'#acddff',flash)
   }
  }
  wave(a,p,r*(.38+2.55*front),u<.1?'#98edff':'#ffb16b',.86*clamp(1-u*2.95),rotation)
  if(!light)wave(a,p,r*(.19+1.98*front),gold,.68*clamp(1-u*2.1),rotation-.4,.34,true)
  // Consume the same seeds even when the frame budget trims particles.
  for(let j=0;j<9;j++){
   const b=rotation+j*2.4+rand()*.32,dy=rand()-.51
   const velocity=.52+rand()*(j%3===0?2.01:1.23),width=.38+rand()*.57
   const life=.22+rand()*.53,v=u/life,delay=rand()*.05
   if((light&&j>=4)||v>1||u<delay)continue
   const age=(u-delay)/(life-delay),fade=(1-age)**1.4
   for(let k=0;k<(light?2:4);k++){
    const f=k*.22,g=velocity*travel(age)*(1-f)
    const q=emit(p,r*g,dy*r*g,b+f*sin(2*b)*.23)
    const size=r*width*(.32+.94*sqrt(age))*(1-f*.63)
    const color=tint(age+.3*f+.045*(j%4))
    a.point(q,size,color,.82*fade)
    if(k===0)a.glow(q,size*1.94,color,.53*fade)
   }
  }
  // Hull panels rotate along different axes. Larger fragments emit secondary
  // bursts when their cells rupture, well after the main flash.
  for(let j=0;j<9;j++){
   const b=rotation+2.4*j+rand()*.3,dy=rand()-.45
   const speed=.98+rand()*1.97,life=.51+.49*rand(),age=u/life,spin=rand()*21-10
   const pop=.17+rand()*.22,mag=rand()*.18+.14
   if((light&&j>=4)||age>=1)continue
   const g=travel(age)*speed*r,q=emit(p,g,g*dy,b),w=mag*r*(1-age*age)
   a.box(q,[w,w*.46,w*1.63],age<.26?'#e78240':'#633747',[b+age*spin,age*9,j+age*spin*.77],.84*(1-age))
   a.glow(q,w*3.8,tint(.25+age),.64*(1-age))
   const delta=(age-pop)*6
   if(j%3===0&&delta>0&&delta<1){
    a.glow(q,r*1.38,'#ff5922',1-delta)
    a.point(q,r*(.19+delta*.34),gold,1-delta)
    for(let i=0;i<5;i++){
     const v=emit(q,r*.65*delta,sin(i*13)*r*.24*delta,b+i*tau/5)
     a.line(mix(q,v,.57),v,gold,1-delta)
    }
   }
  }
  for(let j=0;j<(light?13:43);j++){
   const b=rotation+rand()*tau,dy=rand()*1.39-.68
   const speed=.93+rand()*(j%4===0?3.5:2.6),life=.18+rand()*.82
   const age=u/life
   if(age>=1)continue
   const distance=r*speed*travel(age),q=emit(p,distance,distance*dy,b)
   const heat=1-age*.79,color=tint(age*.86)
   const tail=r*speed*travel(max(0,age-.095))
   a.line(emit(p,tail,tail*dy,b),q,color,heat*.83)
   a.point(q,r*(.06+(j%3)*.035),j%3===0?white:color,heat)
   if(!light&&j%3===0)a.glow(q,r*.39,color,dusk*.8)
  }
 }
 function impact(a,e,p,r,age,side,light){
  const u=age/.38
  if(u>=1)return
  const f=1-u,angle=e.ax==null?e.id:Math.atan2(e.az-e.z,e.ax-e.x)
  a.point(p,r*(.52+.28*u),hot[side],f*f)
  a.glow(p,r*1.7,ion[side],f*.89)
  for(let i=0;i<(light?4:9);i++){
   const b=angle+sin(i*83+e.id)*1.36
   const d=r*(.43+.085*i)*travel(u),dy=.53*sin(i*11)
   const q=emit(p,d,d*dy,b)
   a.line(mix(p,q,.32+.65*u),q,i%2?gold:ion[side],f)
   a.point(q,r*.086,white,f)
  }
 }
 function strand(a,p,q,r,hue,core,strength){
  if(strength<=.015)return
  a.line(p,q,core,strength)
  const sections=min(32,Math.ceil(hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2])/max(.01,r*.42)))
  for(let i=0;i<sections;i++)a.glow(mix(p,q,(i+.5)/sections),r,hue,.61*strength)
 }
 function projectile(a,p,t){
  const q=pos(p),side=p.side===1?1:0,velocity=[p.dx,p.dy??0,p.dz]
  const missile=p.kind==='missile',size=missile?.026:.016
  const hue=missile?(side?'#ff5857':'#ffc168'):ion[side]
  const tail=add(q,velocity,missile?-.187:-.113)
  a.line(tail,q,hue,.76)
  if(missile){
   const f=.85+.13*sin(t*53+p.id)
   a.rod(add(q,velocity,-.04),q,.009,hot[side],.87)
   for(let i=1;i<=9;i++){
    const u=i*.1,v=mix(q,tail,u)
    v[1]+=.008*sin(6*u+p.id)*u
    a.point(v,size*f*(.55+u),hue,(1-u)*.74)
   }
   a.glow(add(q,velocity,-.033),.08*f,hue,.91)
  }else{
   a.line(mix(q,tail,.5),q,white,.95)
   a.glow(mix(q,tail,.33),.056,hue,.74)
  }
  a.glow(q,size*3.4,hue,.85)
  a.point(q,size,white,1)
 }
 function draw(a,events,t,reduced=false){
  const light=events.length>20
  for(const e of events){
   const age=t-e.start
   if(age<0||age>2.4)continue
   const p=pos(e),r=e.size||.09,side=e.side===1?1:0
   if(reduced){
    if(age<.32){
     const hue=e.kind==='repair'?mint:e.kind==='boom'?gold:ion[side]
     if(e.kind==='beam'||e.kind==='repair')a.line(origin(e),p,hue,.54)
     a.point(p,r*.73,hue,.44);a.glow(p,r*1.5,hue,.31)
    }
    continue
   }
   switch(e.kind){
    case 'boom':detonate(a,p,r,age,e.id,light);break
    case 'hit':impact(a,e,p,r,age,side,light);break
    case 'beam':{
     if(age>.42)break
     const f=clamp((.42-age)*3.1),o=origin(e)
     strand(a,o,p,.064,ion[side],hot[side],f)
     a.glow(o,.16,ion[side],.76*f)
     a.point(p,r*.52,white,f);a.glow(p,r*1.8,ion[side],f)
     if(!light)for(let i=0;i<12;i++){
      const v=mix(o,p,(i/12+age*2)%1)
      a.point(v,.019,hot[side],f)
     }
     break
    }
    case 'repair':{
     const u=age/.72
     if(u>=1)break
     const o=origin(e),f=1-u
     a.line(o,p,mint,.39*f)
     for(let i=0;i<4;i++){
      const q=mix(o,p,(i*.25+u*1.65)%1)
      a.glow(q,.079,mint,.73*f);a.point(q,.021,turquoise,f)
     }
     for(const side of [-1,1]){
      const q=emit(p,r*(1.12-.43*u),r*(u-.3),side*PI*.5+u*tau)
      a.glow(q,r*.63,mint,f);a.point(q,r*.16,turquoise,f)
     }
     if(!light)wave(a,add(p,[0,1,0],(u-.4)*r),r*.96,mint,.77*f,u*tau,.1,true)
     break
    }
    case 'shield':
    case 'launch':
    case 'pulse':{
     const pulse=e.kind==='pulse',shield=e.kind==='shield',u=age/(pulse?1.12:.72)
     if(u>=1)break
     const f=1-u,hue=shield?'#78bdff':ion[side]
     const radius=r*(shield?1.06+.06*sin(u*PI):.34+(pulse?2.35:1.19)*travel(u))
     a.glow(p,r*2,hue,.37*f)
     wave(a,p,radius,hue,f,u*2,.15)
     if(!light)wave(a,p,radius*.93,shield?turquoise:gold,.87*f,-u*3,shield?1:.06,true)
     if(pulse)for(let i=0;i<12;i++)a.point(emit(p,radius,0,i*tau/12),.036,white,f)
     break
    }
   }
  }
 }
 return {draw,projectile}
})()
