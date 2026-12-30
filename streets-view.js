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
 function paintRoad(a,r,ghost,detail,spur=false){
  const l=hypot(r.X-r.x,r.Z-r.z),rot=[0,-Math.atan2(r.Z-r.z,r.X-r.x),0]
  const at=(t,j=0,h=.009)=>[r.x+(r.X-r.x)*t-(r.Z-r.z)*j/l,h,r.z+(r.Z-r.z)*t+(r.X-r.x)*j/l]
  if(l<.001)return
  if(ghost){
   a.box(at(.5,0,.014),[l,.004,.137],'#173848',rot)
   for(const sign of [-1,1])a.box(at(.5,.065*sign,.017),[l,.006,.012],ghost,rot,.95)
   const steps=max(1,Math.floor(l/.114))
   for(let i=0;i<steps;i++){
    const u=(i+.5)/steps
    for(const sign of [-1,1])a.line(at(u-.02/l,.033*sign,.019),at(u+.016/l,0,.019),ghost,.94)
   }
   return
  }
  // Sidewalk centers coincide with the walking lanes. Keep their tops
  // below the wheels, including where two roads overlap at a junction.
  a.box(at(.5,0,.002),[l,.004,.163],'#1b4549',rot)
  a.box(at(.5,0,.005),[l,.006,.112],spur?'#47586a':'#1c3147',rot)
  for(const sign of [-1,1]){
   a.box(at(.5,.065*sign,.005),[l,.005,.021],'#8097a8',rot)
   a.line(at(0,.051*sign),at(1,.051*sign),'#c4e3ef',.53)
  }
  if(spur){
   for(let j=-2;j<=2;j++)a.box(at(.53,j*.019,.0086),[min(.033,l*.24),.001,.011],'#eee6cc',rot,.39)
   return
  }
  const n=max(1,Math.floor(l/.1))
  for(let i=0;i<n;i++){
   if(detail)a.box(at((i+.5)/n,0,.0085),[.044,.001,.004],'#ffda81',rot,.76)
   else a.line(at((i+.28)/n),at((i+.72)/n),'#ffe697',.9)
  }
  for(let i=.28;i<l-.1;i+=.51){
   const p=at(i/l,.082,.002),q=at(i/l,.082,.068),top=at(i/l,.059,.068)
   a.rod(p,q,.0038,'#203d56');a.rod(q,top,.0036,'#a4bccd')
   a.box(top,[.014,.006,.012],'#fff2b7',rot,.93)
   a.point(top,.017,'#fff2b7');a.glow(top,.068,'#ffeaa2',.65)
   a.glow(at(i/l,.04,.011),.128,'#ffb650',.33)
  }
 }
 function anchor(a,{x,z},color,t,start){
  const pulse=.5+.5*sin(t*3.4),h=start?.158+.014*pulse:.073
  const p=[x,.027,z],tip=[x,h,z]
  a.rod([x,.019,z],p,.083,'#0e3344')
  a.ring(p,.079,.011,color,null,1)
  a.rod(p,tip,.008,color,.95)
  a.glow(tip,.124,color,.66)
  if(start){
   a.sphere(tip,.034,color,.97)
   a.point([x,h+.029,z],.04,'#fffde0')
   a.ring([x,.025,z],.105+.029*pulse,.0045,color,null,.88)
  }else a.point(tip,.051,color)
 }
 function footprint(a,{x,z},color,valid,t){
  // A transparent survey grid leaves roads and occupied land visible.
  const pulse=.5+.5*sin(t*3.3),h=.107+.047*pulse
  a.ring([x,.025,z],.24,.022,'#122c41')
  a.ring([x,.041,z],.239,.012,color,null,1)
  for(let j=-5;j<=5;j++){
   const d=j*.039,r=Math.sqrt(.216**2-d*d)
   a.line([x+d,.026,z-r],[x+d,.026,z+r],color,.29)
   a.line([x-r,.026,z+d],[x+r,.026,z+d],color,.29)
  }
  for(let i=0;i<40;i++){
   const u=i*Math.PI/20
   const point=(angle,y)=>[x+.239*cos(angle),y,z+.239*sin(angle)]
   const q=point(u,h)
   a.line(q,point(u+Math.PI/20,h),color,.74)
   if(i%10===0){
    a.rod(point(u,.038),q,.007,color,.91)
    a.point(q,.035,color);a.glow(q,.134,color,.65)
   }else if(i%2===0)a.line(point(u,.04),q,color,.29)
  }
  // The target and cross remain distinct even as the camera rotates.
  a.rod([x,.042,z],[x,.058,z],.103,'#122c41')
  if(valid){
   a.ring([x,.066,z],.069,.01,color,null,1)
   a.rod([x,.058,z],[x,.072,z],.027,color,1)
  }else for(let j=0;j<2;j++)a.box([x,.068,z],[.174,.012,.025],color,[0,j*Math.PI/2+Math.PI/4,0],1)
  a.glow([x,.074,z],.3,color,.43)
 }
 function paint(a,s,b,v,t){
  const c=b.colony,p=R.plan(c)
  window.Terraces.paint(a,s,b,v,t,p)
  if(!c)return
  const g=R.network(c)
  for(const r of p.roads)paintRoad(a,r,null,v.streetZoom>=3)
  for(const q of g.junctions){
   a.rod([q.x,.008,q.z],[q.x,.011,q.z],.101,'#283d50')
   a.ring([q.x,.012,q.z],.038,.0025,'#ffecab',null,.66)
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
    paintRoad(a,{x:a0[0],z:a0[1],X:b0[0],Z:b0[1]},null,false,true)
   }
  }
  if(!b.war&&b.owned)window.Citizens.paint(a,s,b,v,t,p,R.lanes(c,L.balance(s,b)))
  const cursor=v.preview||v.streetCursor
  if(v.tool==='road'&&v.start)anchor(a,v.start,'#ffd267',t,true)
  if(!cursor||!v.tool||b.war||!b.owned)return
  const cyan='#72ffcd',red='#ff6c53'
  if(v.tool==='road'){
   const q=R.snap(p,cursor),u=v.start
   const color=(u?R.valid(c,u,q):R.validStart(c,q))?cyan:red
   if(u&&R.d(u,q)<.001)return
   if(u)paintRoad(a,{x:u.x,z:u.z,X:q.x,Z:q.z},color)
   anchor(a,q,color,t,false)
  }else if(v.tool==='cut'){
   const r=p.roads.reduce((a,x)=>R.distance(cursor,x)<(a?R.distance(cursor,a):.124)?x:a,null)
   if(r)paintRoad(a,r,red)
  }else{
   const valid=R.can(c,cursor,v.tool==='move'?v.lot:0)
   footprint(a,cursor,valid?cyan:red,valid,t)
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
