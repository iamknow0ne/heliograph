'use strict';
// A single perspective model for rendering, touch targeting and movement on y=0.
window.Battlefield=(()=>{
 const A=window.Armada,{min,max,sin,cos,PI}=Math,tau=PI*2
 const teal='#63ffe4',aqua='#85dbff',red='#ff665b',gold='#ffd581'
 const colors=[aqua,'#6be2ff','#ff8c70','#b7a3ff','#50ebff',gold,'#ffa8bc','#aacfff']
 const pos=u=>[u.x,u.y||0,u.z]
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
 function camera(w,h,view){
  const portrait=w/h<1.04
  const yaw=portrait?-PI/2:0,pitch=portrait?1.26:1.04
  const right=[cos(yaw),0,-sin(yaw)],up=[-sin(yaw)*sin(pitch),cos(pitch),-cos(yaw)*sin(pitch)]
  const eye=[sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)]
  const scale=portrait?.58:.76
  const f=(portrait?min(3.21,5.1*w/h):min(3.75,2.38*w/h))*view.zoom
  const focal=[f*h/w,f]
  const offset=[-view.x*scale,0,-view.z*scale]
  function project(p){
   const q=[(p.x-view.x)*scale,(p.y||0)*scale,(p.z-view.z)*scale]
   const ratio=f*scale*h/2/(4.5-dot(eye,q))
   return {x:w/2+ratio*dot(right,q)/scale,y:h/2-ratio*dot(up,q)/scale,ratio}
  }
  function ground(x,y){
   const a=(x*2/w-1)/focal[0],b=(1-y*2/h)/focal[1]
   const d=4.5*eye[1]/(eye[1]-b*up[1])
   return A.bound({x:view.x+(4.5*eye[0]+d*(a*right[0]+b*up[0]-eye[0]))/scale,
    z:view.z+(4.5*eye[2]+d*(a*right[2]+b*up[2]-eye[2]))/scale})
  }
  return {w,h,right,up,eye,focal,scale,offset,project,ground,portrait}
 }
 function circle(a,p,r,color,power=.5,amount=1,spin=0,dash=false){
  const n=48,x=p.x,y=p.y||-.019,z=p.z
  const at=k=>[x+cos(tau*k/n+spin)*r,y,z+sin(tau*k/n+spin)*r]
  for(let i=0;i<amount*n;i+=dash?2:1)a.line(at(i),at(i+1),color,power)
 }
 function backdrop(a,b,t){
  const accent=colors[b.stage%8]
  a.planet([-2.94,-1.78,-1.48],1.02,['#13527e','#243c9b','#963a21','#444099'][b.stage%4],b.stage+28)
  a.glow([-2.94,-1.78,-1.48],2.65,accent,.6)
  a.glow([2.31,-.85,.2],2.55,'#af3649',.48)
  for(let i=0;i<145;i++){
   const k=i*2.39996323+b.stage+t*.006,r=.007+.042*(.5+.5*cos(i*27.3))**3
   const x=2.19*cos(k)+sin(k*24)*.22,z=1.38*sin(k)+cos(k*9)*.26
   const y=-.37-.26*sin(i*7.9),p=[x,y,z]
   a.rock(p,[r*1.14,r*.63,r*.88],i%3?'#5e677c':'#88725b',[i+k,i+t*.115,i*3])
   if(i%4===0)a.rock([x+r*2,y+.02,z+.03],[r*.39,r*.42,r*.29],'#6c6171',[i*.7,k,t*.23])
   if(!(i%5))a.point(p,.029,accent,.6)
  }
  for(let i=-9;i<=9;i++){
   const x=i*.21
   a.line([x,-.06,-1.13],[x,-.06,1.13],accent,.044)
   for(let j=-5;j<=5;j++)a.point([x,-.06,j*.21],.011,accent,.27)
  }
  for(let i=-5;i<=5;i++)a.line([-1.96,-.06,i*.21],[1.96,-.06,i*.21],accent,.048)
  for(const s of [-1,1]){
   const c=s<0?teal:red
   a.line([s*1.98,-.055,-1.13],[s*1.98,-.055,1.13],c,.4)
   for(const z of [-1.13,1.13]){
    a.line([s*1.98,-.055,z],[0,-.055,z],c,.23)
    a.point([s*1.98,-.055,z],.05,c)
   }
  }
  for(const r of b.relays){
   const col=r.value>=1?teal:gold
   circle(a,r,.294,col,.46,1,t*.07,true)
   circle(a,r,.276,col,.95,r.value,-PI/2)
   a.glow([r.x,0,r.z],.38,col,.37)
   a.ring([r.x,0,r.z],.076,.006,col,[0,t,0],.9)
   a.box([r.x,.04+.02*sin(t*2),r.z],[.068,.068,.068],col,[.77,t,PI/4],.75)
   for(let i=0;i<3;i++){
    const u=t+i*tau/3;a.point([r.x+.113*cos(u),.015,r.z+.113*sin(u)],.024,col)
   }
  }
 }
 function paint(a,b,v,reduced,local=false){
  const t=b.time
  if(!local)backdrop(a,b,reduced?0:t)
  if(!reduced)for(let i=b.events.length-1;i>=0;i--){
   const e=b.events[i],age=t-e.start
   if(age>.65)break
   if(e.kind==='boom'||e.kind==='pulse')a.flash([e.x,.13,e.z],(e.kind==='boom'?2.6:1.15)*Math.exp(-5*age))
  }
  for(const warning of b.zones){
   const f=(warning.end-t)/(warning.end-warning.start)
   const color=warning.side?red:aqua
   circle(a,warning,warning.r,color,.9);circle(a,warning,warning.r*f,color,1)
   a.glow(pos(warning),warning.r*1.67,color,.4)
   a.line(pos(warning),[warning.x,.6,warning.z],color,.33)
  }
  if(v.place&&b.owned){
   const outline=[[-1.60,0,-.94],[.62,0,-.94],[.62,0,.94],[-1.60,0,.94]]
   for(let j=0;j<4;j++)a.line(outline[j],outline[(j+1)%4],teal,.91)
   for(let x=-1.52;x<.6;x+=.136)for(let z=-.87;z<.94;z+=.136){
    if(window.Front.legal(b,{x,z},v.place))a.point([x,0,z],.016,teal,.71)
   }
   const q=v.cursor||{x:-.39,z:-.46},col=window.Front.legal(b,q,v.place)?teal:red
   circle(a,q,A.stats[v.place].r,col,1)
   circle(a,q,A.stats[v.place].range,col,.56,1,0,true)
   a.glow(pos(q),.42,col,.63)
  }
  const yard=A.base(b)
  if(yard&&v.yard){
   a.line(pos(yard),pos(b.rally),teal,.54)
   circle(a,b.rally,.07,teal,.9)
  }
  // The field radius is measured on the same orbital plane as damage.
  // Leave the interior transparent to keep attack paths legible.
  for(const u of b.units)if(u.kind===8&&u.hp>0&&(b.war||v.hover===u.id)){
   const r=A.stats[u.kind].range,k=reduced?0:t*.18
   circle(a,u,r,'#65caff',.38,1,k,true)
   circle(a,u,r*.974,'#7bbaff',.14)
   for(let j=0;j<6;j++){
    const angle=j*tau/6-k
    const tip=[u.x+r*cos(angle),.004,u.z+r*sin(angle)]
    a.point(tip,.024,aqua,.81)
    a.glow(tip,.076,'#368aff',.56)
   }
  }
  const targets=new Set()
  for(const u of b.units){
   const selected=v.selected.includes(u.id)||v.yard&&u.kind===5
   const st=A.stats[u.kind],color=u.ally&&!u.side?teal:u.faction?window.Hulls.color(u.faction):u.side?red:teal
   if(!u.side&&u.ally)circle(a,u,st.r*1.11,window.Hulls.color(u.ally),.84,.39,PI*.13)
   if((u.id===v.hover||v.asset===u.id)&&(u.kind===6||u.kind===7))circle(a,u,st.range,teal,.29,1,0,true)
   if(selected||u.id===v.hover)circle(a,u,st.r*1.32,color,.92)
   if(selected&&v.selected.length===1)circle(a,u,st.range,teal,.31,1,0,true)
   if(selected){
    const target=A.byId(b,u.target),dest=target||u.goal
    if(target)targets.add(target.id)
    if(dest){
     a.line(pos(u),pos(dest),target?red:teal,.47)
     if(!target)circle(a,dest,.032,teal,.76)
     let end=dest
     for(const q of u.queue){
      const p=q.goal||A.byId(b,q.target)
      if(p){a.line(pos(end),pos(p),gold,.35);end=p}
     }
    }
   }
   if(!u.side&&b.shield>0){
    a.ring(pos(u),st.r*1.38,.003,aqua,[0,t,0],1)
    a.ring(pos(u),st.r*1.29,.002,aqua,[1.35,t*1.4,0],1)
    a.glow(pos(u),st.r*2.35,aqua,.45)
   }
   window.Hulls.draw(a,u,reduced?0:t,selected)
  }
  for(const id of targets){
   const u=A.byId(b,id);if(!u)continue
   circle(a,u,A.stats[u.kind].r*1.4,red,1,1,t*.36,true)
  }
  if(v.cursor&&v.mode==='pulse')circle(a,v.cursor,.418,aqua,1,1,t*.2,true)
  if(v.ping&&v.ping.until>v.clock){
   const d=(v.ping.until-v.clock)/.7
   circle(a,v.ping,.03+d*.18,v.ping.color,.92)
   a.point(pos(v.ping),.08,v.ping.color)
  }
  for(const p of b.shots)window.Supernova.projectile(a,p,t)
  window.Supernova.draw(a,b.events,t,reduced)
 }
 return {camera,paint}
})()
