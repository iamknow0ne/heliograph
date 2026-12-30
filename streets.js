'use strict';
// Coordinates are continuous in the planet's tangent plane. A saved town
// contains only the player geometry. Crossings, driveways and routes rebuild.
window.Streets=(()=>{
 const {hypot,min,max,abs}=Math,cache=new WeakMap()
 const d=(a,b)=>hypot(a.x-b.x,a.z-b.z),len=p=>hypot(p.x,p.z)
 const end=r=>({x:r.X,z:r.Z}),point=(a,b,t)=>({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t})
 const clamp=(v,l,h)=>max(l,min(h,v))
 const line=(a,b)=>({x:a.x,z:a.z,X:b.x,Z:b.z})
 const plot=(x,z)=>({x,z}),xy=p=>[p.x,p.z]
 const initial=[[-.47,-.42],[.47,-.42],[.47,.42],[-.47,.42]]
 const wilderness={roads:[],lots:[]}
 function plan(c){
  if(!c)return wilderness
  if(c.town)return c.town
  const p={roads:[],lots:[],seq:0}
  for(let k=0;k<4;k++)if(c.levels[k]){
   const [x,z]=initial[k]
   p.lots.push({id:++p.seq,k,x,z,level:c.levels[k]})
  }
  for(const z of [-.84,0,.84])p.roads.push({x:-.94,z,X:.94,Z:z})
  for(const x of [-.94,0,.94])p.roads.push({x,z:-.84,X:x,Z:.84})
  c.town=p
  if(c.project&&!c.project.lot){
   const q=c.project,k=q.kind,l=p.lots.find(a=>a.k===k)
   q.lot=l?{...l,level:l.level+1}:{id:++p.seq,k,x:initial[k][0],z:initial[k][1],level:1}
  }
  return p
 }
 function nearest(r,p){
  const u=r.X-r.x,v=r.Z-r.z
  const t=clamp(((p.x-r.x)*u+(p.z-r.z)*v)/(u*u+v*v||1),0,1)
  return point(r,end(r),t)
 }
 const distance=(a,r)=>d(a,nearest(r,a))
 function can(c,q,ignore=0){
  if(!q||!(len(q)<=2.16))return false
  const p=plan(c)
  return !p.lots.some(l=>l.id!==ignore&&d(l,q)<.495)&&!p.roads.some(r=>distance(q,r)<.3)&&
   !(c.project?.lot&&d(c.project.lot,q)<.495)
 }
 function suggest(c,k){
  const p=plan(c),q=plot(...initial[k])
  if(can(c,q))return q
  let best=Infinity,choice=null
  for(let j=0;j<600;j++){
   const angle=j*2.39996323,r=Math.sqrt(j/600)*2.16
   const x=plot(r*Math.cos(angle),r*Math.sin(angle))
   if(!can(c,x))continue
   const score=r+(p.roads.some(a=>distance(x,a)<.51)?0:4)
   if(score<best){best=score;choice=x}
  }
  return choice
 }
 function prepare(c,k,where,upgrade){
  const p=plan(c)
  if(upgrade){
   const l=p.lots.find(l=>l.id===upgrade&&l.k===k)
   return l&&l.level<6?{...l,level:l.level+1}:null
  }
  const pos=where||suggest(c,k)
  return can(c,pos)?{k,id:++p.seq,x:pos.x,z:pos.z,level:1}:null
 }
 function complete(c){
  const p=plan(c),q=c.project.lot,l=p.lots.find(x=>x.id===q.id)
  if(l)l.level=q.level
  else p.lots.push(q)
  cache.delete(p)
 }
 function relocate(b,id,q){
  if(!b.owned||b.war||!b.colony)return false
  const c=b.colony,p=plan(c),l=p.lots.find(a=>a.id===id)
  if(!l||c.project?.lot?.id===id||!can(c,q,id))return false
  l.x=q.x;l.z=q.z;cache.delete(p);return true
 }
 function snap(p,q){
  let limit=.126,closest=q
  for(const r of p.roads)for(const x of [r,end(r)])if(d(x,q)<limit){
   limit=d(x,q);closest=plot(x.x,x.z)
  }
  if(closest!==q)return closest
  for(const r of p.roads){
   const x=nearest(r,q)
   if(d(x,q)<limit){limit=d(x,q);closest=x}
  }
  return closest
 }
 const validStart=(c,a)=>a&&len(a)<=2.38&&!plan(c).lots.some(l=>d(a,l)<.299)&&!(c.project?.lot&&d(c.project.lot,a)<.299)
 function valid(c,a,b){
  if(!validStart(c,a)||!validStart(c,b)||d(a,b)<.14)return false
  const p=plan(c),r=line(a,b)
  if(p.lots.some(l=>distance(l,r)<.299)||c.project?.lot&&distance(c.project.lot,r)<.299)return false
  // Forbid tracing an existing lane in either direction, including subsegments.
  return p.roads.length<160&&!p.roads.some(x=>{
   const dx=x.X-x.x,dz=x.Z-x.z,span=hypot(dx,dz)
   if(abs((b.x-a.x)*dz-(b.z-a.z)*dx)>.07*d(a,b)*span)return false
   const dot=q=>((q.x-x.x)*dx+(q.z-x.z)*dz)/span
   return min(max(dot(a),dot(b)),span)-max(0,min(dot(a),dot(b)))>.06&&
    min(distance(x,r),distance(end(x),r),distance(a,x),distance(b,x))<.103
  })
 }
 function road(b,a,q){
  if(!b?.owned||b.war||!b.colony||!valid(b.colony,a,q))return false
  const p=plan(b.colony);p.roads.push(line(a,q));cache.delete(p);return true
 }
 function undo(b,segment){
  if(!b?.owned||b.war||!b.colony||!segment)return false
  const p=plan(b.colony)
  if(p.roads.at(-1)!==segment)return false
  p.roads.pop();cache.delete(p);return true
 }
 function cut(b,q){
  if(!b?.owned||b.war||!b.colony)return false
  const p=plan(b.colony)
  const r=p.roads.reduce((a,x)=>distance(q,x)<(a?distance(q,a):.124)?x:a,null)
  if(!r)return false
  p.roads.splice(p.roads.indexOf(r),1);cache.delete(p);return true
 }
 function crossing(a,b){
  const u=a.X-a.x,v=a.Z-a.z,h=b.X-b.x,k=b.Z-b.z,det=u*k-v*h
  if(abs(det)<1e-8)return null
  const x=b.x-a.x,z=b.z-a.z,t=(x*k-z*h)/det,s=(x*v-z*u)/det
  return t>=-1e-7&&t<=1.0000001&&s>=-1e-7&&s<=1.0000001?point(a,end(a),t):null
 }
 // Split both intersecting segments at every junction, then find shortest
 // paths over the road graph. A building never acts as a shortcut.
 function network(c){
  const p=plan(c)
  if(cache.has(p))return cache.get(p)
  const nodes=[],index=new Map(),edges=[]
  function node(q){
   const key=Math.round(q.x*1e5)+','+Math.round(q.z*1e5)
   if(!index.has(key)){index.set(key,nodes.length);nodes.push(q);edges.push(new Map())}
   return index.get(key)
  }
  const lines=p.roads.map(r=>[node(r),node(end(r))])
  p.roads.forEach((r,i)=>{
   for(let j=0;j<i;j++){
    const q=crossing(r,p.roads[j])
    if(q){lines[i].push(node(q));lines[j].push(node(q))}
   }
  })
  const access=new Map()
  for(const l of p.lots){
   const entries=[]
   const closest=Math.min(...p.roads.map(r=>distance(l,r)))
   p.roads.forEach((r,i)=>{
    const q=nearest(r,l)
    if(d(l,q)>.55||d(l,q)>closest+.001||entries.length)return
    const id=node(q)
    lines[i].push(id)
    if(!entries.includes(id))entries.push(id)
   })
   access.set(l.id,entries)
  }
  lines.forEach((ids,i)=>{
   const r=p.roads[i]
   ids.sort((a,b)=>d(nodes[a],r)-d(nodes[b],r))
   for(let k=1;k<ids.length;k++){
    const a=ids[k-1],b=ids[k]
    if(a===b)continue
    const w=d(nodes[a],nodes[b])
    edges[a].set(b,w);edges[b].set(a,w)
   }
  })
  function paths(origins){
   const cost=nodes.map(()=>Infinity),prev=[],origin=[],todo=new Set()
   for(const l of origins)for(const i of access.get(l.id)){
    const w=d(l,nodes[i])
    if(w<cost[i]){cost[i]=w;origin[i]=l;todo.add(i)}
   }
   while(todo.size){
    let i
    for(const j of todo)if(i===undefined||cost[j]<cost[i])i=j
    todo.delete(i)
    for(const [j,w] of edges[i])if(cost[i]+w<cost[j]){
     cost[j]=cost[i]+w;prev[j]=i;origin[j]=origin[i];todo.add(j)
    }
   }
   return target=>{
    let pick,score=Infinity
    for(const i of access.get(target.id)){
     const n=cost[i]+d(nodes[i],target)
     if(n<score){score=n;pick=i}
    }
    if(pick===undefined)return null
    const start=origin[pick],route=[]
    for(let i=pick;i!==undefined;i=prev[i])route.unshift(nodes[i])
    const curb=(l,q)=>point(l,q,.209/d(l,q))
    return [curb(start,route[0]),...route,curb(target,route.at(-1))].map(xy)
   }
  }
  const city=paths(p.lots.filter(l=>l.k===0)),mine=paths(p.lots.filter(l=>l.k===1))
  const jobs=[],linked=new Set(),served=[0,0,0,0]
  for(const l of p.lots){
   if(!l.k)continue
   const path=city(l)
   if(!path)continue
   linked.add(l.id);served[l.k]+=l.level
   jobs.push({path,lot:l,kind:'commute'})
   if(l.k===2){
    const from=mine(l)
    if(from)jobs.push({path:from,lot:l,kind:'ore'})
   }
   jobs.push({path:path.slice().reverse(),lot:l,kind:['','ore','kits','food'][l.k]})
  }
  const graph={jobs,linked,served,junctions:nodes.filter((q,i)=>edges[i].size>=3)}
  cache.set(p,graph);return graph
 }
 function productivity(c,k){
  const w=c.workers[k]
  if(!w)return 1
  const connected=min(w,network(c).served[k]*4)
  return .4+.6*connected/w
 }
 function lanes(c,production){
  const g=network(c),used=[0,0,0,0],assigned=new Map(),out=[]
  for(const {lot,kind,path} of g.jobs){
   const k=lot.k
   if(!assigned.has(lot.id)){
    const n=min(lot.level*4,max(0,c.workers[k]-used[k]))
    assigned.set(lot.id,n);used[k]+=n
   }
   const workers=assigned.get(lot.id)
   const rate=kind==='commute'?workers:kind==='kits'?production[2]:kind==='food'?production[0]+c.pop*.019:
    k===2?production[2]*2:production[1]+production[2]*2
   if(workers&&rate>0)out.push({kind,path,workers,rate})
  }
  return out
 }
 return {plan,network,productivity,lanes,prepare,complete,can,relocate,suggest,snap,validStart,valid,road,undo,cut,nearest,distance,d,end}
})()
