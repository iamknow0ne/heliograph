'use strict';
// The same projection and its analytic inverse drive drawing, free placement,
// cursor-centered zoom and drag panning at every scale.
window.StreetView=(()=>{
 const R=window.Streets,L=window.Colonies
 const {sin,cos,hypot,min,max}=Math
 const clamp=(n,lo,hi)=>max(lo,min(hi,n))
 function camera(w,h,yaw,pitch,v){
  const z=v.streetZoom||1,px=v.panX||0,pz=v.panZ||0
  pitch=clamp(.79+.56*(pitch-.32)-.16*Math.log(z/2),.36,1.49)
  const right=[cos(yaw),0,-sin(yaw)],up=[-sin(yaw)*sin(pitch),cos(pitch),-cos(yaw)*sin(pitch)]
  const eye=[sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)]
  const scale=.53,f=min(2.64,2.52*w/h)*z
  const focal=[f*h/w,f],offset=[-px*scale,0,-pz*scale]
  function ground(x,y){
   const a=(2*x/w-1)/focal[0],b=(1-2*y/h)/f
   const D=4.5*eye[1]/max(.001,eye[1]-b*up[1])
   return {x:px+(4.5*eye[0]+D*(a*right[0]+b*up[0]-eye[0]))/scale,z:pz+(4.5*eye[2]+D*(a*right[2]+b*up[2]-eye[2]))/scale}
  }
  return {right,up,eye,focal,offset,scale,ground,w,h}
 }
 function pan(v,dx,dz){
  v.panX=(v.panX||0)+dx;v.panZ=(v.panZ||0)+dz
  const k=min(1,min(2.35,(v.streetZoom-1)*1.6)/(hypot(v.panX,v.panZ)||1))
  v.panX*=k;v.panZ*=k
 }
 function paintRoad(a,r,ghost){
  const l=hypot(r.X-r.x,r.Z-r.z),rot=[0,-Math.atan2(r.Z-r.z,r.X-r.x),0]
  const at=(t,j=0,h=.009)=>[r.x+(r.X-r.x)*t-(r.Z-r.z)*j/l,h,r.z+(r.Z-r.z)*t+(r.X-r.x)*j/l]
  if(l<.001)return
  if(ghost){
   a.box(at(.5,0,.013),[l,.007,.114],ghost,rot,.51);return
  }
  a.box(at(.5,0,.005),[l,.006,.117],'#213548',rot)
  for(const sign of [-1,1]){
   a.box(at(.5,.065*sign,.005),[l,.006,.014],'#8cabc0',rot)
   a.line(at(0,.052*sign),at(1,.052*sign),'#badcf4',.63)
  }
  const n=Math.max(1,Math.floor(l/.1))
  for(let i=0;i<n;i++)a.line(at((i+.28)/n),at((i+.72)/n),'#ffe697',.9)
  for(let i=.28;i<l-.1;i+=.51){
   const p=at(i/l,.082),q=at(i/l,.082,.068),top=at(i/l,.059,.068)
   a.rod(p,q,.0034,'#203d56');a.rod(q,top,.0036,'#a4bccd')
   a.point(top,.01,'#fff2b7');a.glow(top,.047,'#ffeaa2',.61)
  }
 }
 function paint(a,s,b,v,t){
  const c=b.colony,p=R.plan(c)
  window.Terraces.paint(a,s,b,v,t,p)
  if(!c)return
  const g=R.network(c)
  for(const r of p.roads)paintRoad(a,r)
  for(const q of g.junctions){
   a.rod([q.x,.008,q.z],[q.x,.011,q.z],.086,'#283d50')
   a.ring([q.x,.012,q.z],.038,.0025,'#ffecab',null,.51)
  }
  const seen=new Set()
  for(const l of p.lots){
   const first=!seen.has(l.k)
   seen.add(l.k)
   const linked=!l.k||g.linked.has(l.id)
   const key=first?'district-'+l.k:'lot-'+l.id
   const y=l.k===0?.207:.118
   a.pick([l.x,y,l.z],.213,key,L.names[l.k]+(linked?'':' · !'),linked?'Niveau '+l.level:'Route manquante')
   if(!linked)a.ring([l.x,.027,l.z],.25,.007,'#ff875a',null,.9)
  }
  // Draw the same access spurs the citizens use, including inactive shifts.
  const spurs=new Set()
  for(const j of g.jobs){
   const path=j.path
   for(const [a0,b0] of [[path[0],path[1]],[path.at(-1),path.at(-2)]]){
    if(spurs.has(a0))continue
    spurs.add(a0)
    const l=hypot(b0[0]-a0[0],b0[1]-a0[1])
    a.box([(a0[0]+b0[0])/2,.005,(a0[1]+b0[1])/2],[l,.006,.144],'#445970',[0,-Math.atan2(b0[1]-a0[1],b0[0]-a0[0]),0])
   }
  }
  if(!b.war&&b.owned)window.Citizens.paint(a,s,b,v,t,p,R.lanes(c,L.balance(s,b)))
  const cursor=v.streetCursor
  if(v.tool==='road'&&v.start)a.ring([v.start.x,.019,v.start.z],.075,.009,'#fff2a1',null,.98)
  if(!cursor||!v.tool||b.war||!b.owned)return
  const cyan='#72ffcd',red='#ff6c53'
  if(v.tool==='road'){
   const q=R.snap(p,cursor),u=v.start
   const color=(u?R.valid(c,u,q):R.validStart(c,q))?cyan:red
   if(u)paintRoad(a,{x:u.x,z:u.z,X:q.x,Z:q.z},color)
   a.ring([q.x,.021,q.z],.07,.006,color,null,1)
  }else if(v.tool==='cut'){
   const r=p.roads.reduce((a,x)=>R.distance(cursor,x)<(a?R.distance(cursor,a):.124)?x:a,null)
   if(r)paintRoad(a,r,red)
  }else{
   const col=R.can(c,cursor,v.tool==='move'?v.lot:0)?cyan:red
   a.ring([cursor.x,.028,cursor.z],.239,.012,col,null,.98)
   for(let j=0;j<4;j++){
    const u=j*Math.PI/2,x=cursor.x+.231*cos(u),z=cursor.z+.231*sin(u)
    a.line([x,.02,z],[x,.18,z],col,.96)
   }
  }
 }
 function scene(s,w,h,yaw,pitch,v,t,reduced){
  const b=window.Navy.field(s,v.index)
  const basis=camera(w,h,yaw,pitch,v)
  return {basis,cam:null,layers:[{level:3,scale:basis.scale,alpha:1,offset:basis.offset,paint:a=>paint(a,s,b,v,reduced?0:t)}]}
 }
 // Glide towards the selected sector while the local sky resolves. Use
 // the same two endpoint views in reverse when departing a system.
 function transition(s,w,h,yaw,pitch,v,t,reduced,local,amount,outer){
  const k=amount*amount*(3-2*amount),G=window.Galaxy
  const far=outer?window.Spiral.scene(s,w,h,yaw,pitch,v,t,reduced):scene(s,w,h,yaw,pitch,v,t,reduced)
  const mix=(a,b)=>a.map((x,i)=>x+(b[i]-x)*k)
  const unit=a=>a.map(x=>x/hypot(...a))
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
  const eye=unit(mix(local.basis.eye,far.basis.eye)),right=unit(cross(mix(local.basis.up,far.basis.up),eye))
  const basis={eye,right,up:cross(eye,right),focal:mix(local.basis.focal,far.basis.focal)}
  const layers=[]
  const add=(arr,factor,fade,target=[0,0,0],pivot=0)=>{
   if(fade<.003)return
   for(const l of arr){
    const offset=(l.offset||[0,0,0]).map((x,i)=>factor*(x*(1-pivot)-pivot*target[i]*l.scale))
    layers.push({...l,offset,scale:l.scale*factor,alpha:l.alpha*fade})
   }
  }
  if(outer){
   add(far.layers,1+5*(1-k)**2,k,G.map(s).regions[v.region].pos,1-k)
   add(local.layers,1-.94*k,1-k)
  }else{
   add(local.layers,1+1.3*k,1-k,[-2.75,-1.48,-1.15],k)
   add(far.layers,.24+.76*k,k)
  }
  return {basis,layers,cam:null}
 }
 return {camera,scene,transition,pan}
})()
