'use strict'
// The plan supplies working routes. Traffic is a view of those routes and
// never consumes inventory or advances the simulation clock.
window.Citizens=(()=>{
 const {PI,sin,cos,hypot,min,max,floor}=Math
 const ink='#102036',glass='#1a5072',white='#fff4d5',blue='#56eaff',amber='#ffc259'
 const colors={food:'#a4ff79',ore:amber,kits:'#ff8159',bus:blue}
 const coats=[blue,'#ff8159',white,'#ffca50','#b8a6ff','#78f7af']
 const skin=['#e59b69','#995844','#ffcc98','#bd7954']
 const routes=new WeakMap(),traffic=new WeakMap()
 const mix=([x,z],[X,Z],u)=>[x+(X-x)*u,z+(Z-z)*u]
 const distance=([x,z],[X,Z])=>hypot(X-x,Z-z)
 function tangent(p,q){
  const n=distance(p,q)
  return [(q[0]-p[0])/n,(q[1]-p[1])/n]
 }

 // Join two offset paths with half-turns at the building entrances. Sample
 // the rounded corners once and measure their actual length for steady speed.
 function circuit(path,r){
  const points=[],stops=[]
  let length=0
  function add(p){
   if(points.length){
    const step=distance(points[points.length-1].p,p)
    if(step<1e-8)return
    length+=step
   }
   points.push({p,d:length})
  }
  for(const leg of [path,path.slice().reverse()]){
   const last=leg.length-1
   const shifted=leg.map(([x,z],i)=>{
    const p=leg[i],prev=leg[max(0,i-1)],next=leg[min(last,i+1)]
    const [dx,dz]=tangent(i?prev:p,i?p:next)
    if(!i||i===last){
     const inset=min(r+.043,.44*distance(prev,next))*(i?-1:1)
     return [x-dz*r+dx*inset,z+dx*r+dz*inset]
    }
    const [u,v]=tangent(p,next)
    const m=r/max(.8,1+dx*u+dz*v)
    return [x-(dz+v)*m,z+(dx+u)*m]
   })
   add(shifted[0])
   for(let i=1;i<last;i++){
    const p=shifted[i],before=shifted[i-1],after=shifted[i+1]
    const a=distance(before,p),b=distance(after,p),trim=min(.057,.42*a,.42*b)
    if(!trim)continue
    const l=mix(p,before,trim/a),h=mix(p,after,trim/b)
    for(let j=0;j<=6;j++){
     const u=j/6
     add(mix(mix(l,p,u),mix(p,h,u),u))
    }
   }
   const [x,z]=shifted[last],[dx,dz]=tangent(leg[last-1],leg[last])
   for(let j=0;j<=16;j++){
    const f=r*sin(PI*j/16),w=r*(cos(PI*j/16)-1)
    add([x+dx*f-dz*w,z+dz*f+dx*w])
    if(j===8)stops.push(length)
   }
  }
  function at(d){
   d=(d%length+length)%length
   let lo=0,hi=points.length-1
   while(hi>lo+1){
    const i=(lo+hi)>>1
    if(points[i].d<=d)lo=i
    else hi=i
   }
   const a=points[lo],b=points[hi]
   return mix(a.p,b.p,(d-a.d)/(b.d-a.d))
  }
  return {length,stops,at}
 }

 // Positive x is the nose, positive z the passenger side. Use both axles
 // for the heading so long vehicles steer into bends without snapping.
 function frame(a,track,d,axle){
  const [x,z]=track.at(d),[dx,dz]=tangent(track.at(d-axle),track.at(d+axle))
  const rot=[0,-Math.atan2(dz,dx),0]
  const at=(f,h,w=0)=>[x+dx*f-dz*w,.008+h,z+dz*f+dx*w]
  const box=(f,h,w,l,y,b,c,e=.15)=>a.box(at(f,h,w),[l,y,b],c,rot,e)
  return {at,box,rot}
 }

 function pedestrian(a,track,d,id,zoom){
  const {at,box}=frame(a,track,d,.005),coat=coats[id%coats.length],face=skin[id%skin.length]
  // An integer number of strides keeps the gait continuous over the seam.
  const phase=2*PI*d/track.length*Math.round(track.length/.029)+id
  const lift=.0011*sin(phase)**2
  box(0,.018+lift,0,.008,.012,.011,coat,.53)
  box(.0006,.028+lift,0,.0078,.008,.008,face,.44)
  if(zoom<2){
   box(0,.006,0,.006,.012,.007,ink)
   return
  }
  box(0,.0005,0,.014,.0008,.012,ink)
  box(0,.0315+lift,0,.009,.0037,.009,id%3===0?amber:id%3===1?ink:white,.3)
  if(zoom>=4){
   box(.004,.0305+lift,0,.002,.0028,.008,glass)
   box(-.0045,.018+lift,0,.0036,.008,.007,ink)
  }
  for(const side of [-1,1]){
   const step=side*cos(phase),up=max(0,-side*sin(phase))
   const x=.006*step,y=.002+.003*up,z=.0025*side
   const hip=at(0,.013+lift,z),foot=at(x,y,z),knee=at(.5*x+.003*up,.0075+up*.002,z)
   const shoulder=at(0,.022+lift,.006*side),hand=at(-x,.013+lift+.002*step*step,.0067*side)
   a.rod(hip,knee,.0022,ink)
   a.rod(knee,foot,.0019,ink)
   a.rod(shoulder,hand,.0019,coat,.37)
   if(zoom>=4){
    box(x+.0008,y-.0006,z,.005,.0028,.004,ink)
    box(-x,.013+lift+.002*step*step,.0067*side,.0035,.0036,.0034,face,.36)
   }
  }
 }

 function payload(a,{at,box,rot},kind,zoom){
  const c=colors[kind]
  if(zoom<2){
   box(-.015,.026,0,.044,.019,.031,c,.67)
  }else if(kind==='ore'){
   // An open skip with a jagged crown of mineral chunks.
   box(-.015,.021,0,.046,.01,.034,'#b06039',.29)
   for(let j=0;j<5;j++){
    const f=j===4?-.015:j<2?-.027:-.004
    const w=j===4?0:j%2?.007:-.007
    a.rock(at(f,j===4?.035:.028,w),[.011,.010,.009],j%2?'#ff8b38':c,[.4,rot[1]+j,0])
   }
   box(-.015,.026,0,.046,.003,.035,c,.64)
  }else if(kind==='food'){
   // Open fruit bins, each with a second layer of leafy greens.
   for(const f of [-.027,-.004]){
    box(f,.023,0,.020,.013,.031,'#6dad43',.34)
    for(const side of [-1,1])box(f,.031,side*.0075,.017,.007,.013,side>0?c:'#d4f45a',.54)
   }
  }else{
   for(const f of [-.027,-.004]){
    box(f,.026,0,.020,.020,.031,c,.38)
    box(f,.026,0,.004,.021,.032,white,.39)
    box(f,.036,0,.021,.0018,.004,white,.45)
   }
  }
  a.point(at(-.015,.04),.024,c,.68)
 }

 function vehicle(a,track,d,kind,loaded,id,zoom){
  const bus=kind==='bus',car=kind==='car',truck=!bus&&!car
  const half=bus?.047:car?.031:.041,axle=half-.014
  const body=frame(a,track,d,axle),{at,box}=body
  const c=colors[kind]||coats[id%coats.length]
  box(0,.011,0,2*half,.011,car?.031:.036,truck?white:c,.36)
  if(truck){
   box(.026,.019,0,.029,.012,.035,c,.4)
   box(.026,.029,0,.027,.012,.033,glass)
   box(.025,.036,0,.029,.004,.035,white,.37)
   if(loaded)payload(a,body,kind,zoom)
   else box(-.015,.017,0,.044,.002,.03,'#46617b')
  }else{
   const h=bus?.026:.020
   box(-.002,h,0,bus?.091:.041,bus?.019:.010,bus?.034:.029,glass)
   box(-.003,2*h-.014,0,bus?.092:.032,.005,bus?.036:.028,bus?white:c,.42)
   if(bus&&zoom>=2){
    for(let i=-2;i<=2;i++)box(.016*i,.026,0,.003,.019,.035,c,.4)
    box(-.013,.042,0,.029,.004,.022,'#63859e')
    box(.044,.031,0,.002,.005,.021,amber,.86)
   }
  }
  if(zoom>=2){
   box(0,.0006,0,2*half,.0009,.036,ink)
   for(const f of [-axle,axle]){
    a.rod(at(f,.006,-.019),at(f,.006,.019),.006,ink)
    if(zoom>=4)a.rod(at(f,.006,-.0196),at(f,.006,.0196),.0032,'#b4d2e1')
   }
   for(const w of [-.011,.011]){
    box(half,.013,w,.002,.004,.006,white,.92)
    box(-half,.012,w,.002,.003,.006,'#ff5a37',.91)
   }
  }
  a.point(at(half+.002,.014),.018,white,.86)
  a.point(at(-half-.002,.012),.013,'#ff5840',.85)
 }

 // Opposite shipments and commuters on the same road share one timetable.
 // Keep the path cache weak so rebuilding the road network releases old loops.
 function route(path){
  if(routes.has(path))return routes.get(path)
  const [x,z]=path[0],[X,Z]=path[path.length-1]
  const reversed=x>X||x===X&&z>Z
  const p=reversed?path.slice().reverse():path
  const key=p.join('|'),road=circuit(p,.026),walk=circuit(p,.064)
  let seed=0
  for(let i=0;i<key.length;i++)seed=(Math.imul(seed,31)+key.charCodeAt(i))>>>0
  const r={road,walk,key,reversed,seed:seed%997}
  routes.set(path,r)
  return r
 }

 // Different routes may merge for part of their trip. Use the previous
 // frame for headway so yielding never depends on which car is drawn first.
 function drive(a,c,t,cars,zoom){
  const last=traffic.get(c),dt=t-last?.time
  const fresh=!last||dt<0||dt>.5
  const next=[]
  for(let i=0;i<cars.length;i++){
   const {road,kind,reversed,phase,id}=cars[i]
   const old=!fresh&&last.cars[i]
   let d
   if(old&&old.road===road&&old.kind===kind){
    let speed=.137
    for(let j=0;j<last.cars.length;j++){
     const lead=last.cars[j]
     if(lead===old)continue
     const x=lead.x-old.x,z=lead.z-old.z
     // Yield before two paths converge at a junction.
     if(i>j&&(lead.X-old.X)**2+(lead.Z-old.Z)**2<.064**2&&x*x+z*z>.085**2)
      speed=min(speed,.048)
     const ahead=x*old.dx+z*old.dz,side=z*old.dx-x*old.dz
     if(ahead<=0||ahead>.16||Math.abs(side)>.039)continue
     // Use the mean heading at a merge so both drivers agree who leads.
     if(ahead+x*lead.dx+z*lead.dz<=0)continue
     if(old.dx*lead.dx+old.dz*lead.dz>.6)speed=min(speed,max(.012,(ahead-.094)*3))
    }
    d=(old.d+dt*speed)%road.length
   }else{
    d=(phase*road.length+t*.137)%road.length
    for(let j=0;j<12;j++){
     const [x,z]=road.at(d)
     if(!next.some(p=>(x-p.x)**2+(z-p.z)**2<.096**2))break
     d=(d+.106)%road.length
    }
   }
   const [x,z]=road.at(d),[dx,dz]=tangent(road.at(d-.017),road.at(d+.017))
   const [X,Z]=road.at(d+.116)
   next.push({road,kind,x,z,dx,dz,d,X,Z})
   const returning=d>=road.stops[0]&&d<road.stops[1]
   vehicle(a,road,d,kind,returning===reversed,id,zoom)
  }
  traffic.set(c,{time:t,cars:next})
 }

 function paint(a,s,b,v,t,plan,lanes){
  if(b.war||!b.colony?.pop||!lanes?.length)return
  const zoom=v.streetZoom||1,groups=new Map()
  for(const lane of lanes){
   if(!(lane.rate>0)||lane.path.length<2)continue
   const {key,road,walk,seed,reversed}=route(lane.path)
   if(!groups.has(key))groups.set(key,{road,walk,seed,fleet:[],people:0})
   const g=groups.get(key)
   if(lane.kind==='commute'){
    g.people+=lane.workers
    g.fleet.push({kind:lane.workers>2?'bus':'car'})
   }else{
    const freight={kind:lane.kind,reversed}
    g.fleet.unshift(freight)
    if(lane.rate>=.15&&road.length>.65)g.fleet.push(freight)
   }
  }
  const cars=[]
  let people=min(b.colony.pop,48)
  for(const {road,walk,seed,fleet,people:n} of groups.values()){
   if(n>=3&&road.length>1.3)fleet.push({kind:'car'})
   const total=min(fleet.length,max(1,floor(road.length/.18)),32-cars.length)
   const count=min(n,floor(walk.length/.047),people)
   for(let j=0;j<total;j++){
    cars.push({...fleet[j],road,phase:seed/997+j/total,id:seed+j})
   }
   for(let j=0;j<count;j++){
    const d=t*(.035+.001*(seed%5))+(seed/997+(j+.1*sin(seed+j))/count)*walk.length
    pedestrian(a,walk,d,seed+j,zoom)
   }
   people-=count
   if(!people&&cars.length===32)break
  }
  drive(a,b.colony,t,cars,zoom)
 }
 return {paint}
})()
