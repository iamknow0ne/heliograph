'use strict';
// Strategic scale. The spiral and its dust share a seed, independent of the
// campaign RNG. All coordinates, including fleet destinations, stay in 3D.
window.Spiral=(()=>{
 const {sin,cos,hypot,PI}=Math,tau=2*PI
 const white='#fff6de',gold='#ffd483',ice='#89faff',steel='#8eabdd'
 function random(seed){
  let x=seed>>>0
  return ()=>((x=Math.imul(x,1664525)+1013904223>>>0)/4294967296)
 }
 function arms(seed){
  const rand=random(seed),angle=tau*rand(),slope=(rand()<.5?-1:1)*(4.1+.26*rand())
  return (i,r)=>angle+i*PI/2+slope*r
 }
 function polar(p,r,a,y=0){return [p[0]+r*cos(a),p[1]+y,p[2]+r*sin(a)]}
 function regions(seed){
  const arm=arms(seed),rand=random(seed^943537),origin=[0,0,0],out=[origin]
  // Nearly constant chord length, using the tangent at the step midpoint.
  // Reserve every site before adding scatter, so no rerolls can strand a star.
  const slope=arm(0,1)-arm(0,0)
  for(let r=.302;out.length<48;){
   for(let j=0;j<4&&out.length<48;j++)
    out.push(polar(origin,r,arm(j,r),.058*(rand()-.5)))
   const mid=r+.146/hypot(1,r*slope)
   r+=.292/hypot(1,mid*slope)
  }
  for(let i=1;i<out.length;i++){
   for(let k=0;k<8;k++){
    const p=polar(out[i],(.085-.01*k)*Math.sqrt(rand()),rand()*tau)
    if(hypot(...p)>1.28||out.some((q,j)=>i!==j&&hypot(p[0]-q[0],p[2]-q[2])<.25))continue
    out[i]=p;break
   }
  }
  return out
 }
 let cache
 function clouds(seed,map){
  if(cache?.map===map&&cache.seed===seed)return cache
  const arm=arms(seed),rand=random(seed^417721),gas=[],stars=[],knots=[],lights=[]
  const scatter=()=>rand()+rand()+rand()-1.5
  const palette=['#4281fe','#aa61fd','#2996da','#6c59eb']
  for(let i=0;i<4;i++){
   const hue=palette[i],phase=rand()*tau,length=1.27+.18*rand()
   // Two narrow filaments split around a dust lane. Clumps belong to the
   // same strand as the surrounding ionized gas, even viewed edge on.
   for(let j=0;j<98;j++){
    const u=j/98,r=.142+length*Math.sqrt(u),theta=arm(i,r)
    const wave=sin(21*r+phase)+.42*cos(38*r-phase)
    const d=r+.03*wave+.026*scatter()
    const c=polar([0,-.045,0],d,theta,.026*scatter())
    const intensity=(.81+.19*sin(24*u+phase))*(1-u**4)
    if(j%2===0)gas.push([c,.33+rand()*.19,hue,.19*intensity])
    const lane=j%3===0?-.082:.033
    const tint=lane<0?(i%2?'#ff8b67':'#e464ac'):(i%2?'#748aff':'#35bfec')
    const p=polar(c,lane+.02*scatter(),theta,.016*scatter())
    gas.push([p,.082+rand()*.114,tint,(.16+.2*rand())*intensity])
    for(let k=0;k<8;k++){
     const x=.046*scatter(),z=.084*scatter()
     const q=[p[0]+x*cos(theta)-z*sin(theta),p[1]+.05*scatter(),p[2]+x*sin(theta)+z*cos(theta)]
     stars.push([q,.003+rand()**5*.01,k%4?tint:white,(.19+rand()*.54)*intensity])
    }
    if(j%5===1)knots.push([i,r,rand()*tau,tint])
   }
  }
  // Clouds bridging the bright arms, with diffuse star-forming knots.
  for(let i=0;i<130;i++){
   const r=.25+rand()*1.25,angle=arm(i%4,r)+.59+.3*scatter()
   const p=polar([0,-.08,0],r,angle,.12*scatter()),c=i%4<2?'#5062ed':'#cb4365'
   gas.push([p,.13+.38*rand(),c,.055+.07*rand()])
   for(let j=0;j<7;j++){
    const q=polar(p,.126*scatter(),rand()*tau,.036*scatter())
    stars.push([q,.004+.006*rand(),j%3?steel:c,.17+.28*rand()])
   }
  }
  // An amber stellar bulge, with a much thinner plane of blue stars.
  gas.push([[0,-.025,0],.57,'#ff9944',.36],[[0,0,0],.24,'#ffd688',.36])
  for(let i=0;i<320;i++){
   const r=.41*rand()**1.15
   stars.push([polar([0,0,0],r,tau*rand(),.08*scatter()),.003+.006*rand(),i%3?gold:white,.15+.43*rand()])
  }
  // Miniaturize the actual local charts. Ships travel to the correct star,
  // including short flights that never leave their home sector.
  for(const g of map.regions){
   const ps=g.systems.map(id=>map.worlds[id].pos)
   const scale=.093/Math.max(.01,...ps.map(p=>hypot(...p)))
   g.systems.forEach((id,j)=>lights[id]=g.pos.map((v,k)=>v+ps[j][k]*scale*(k===1?.43:1)))
  }
  return cache={seed,map,gas,stars,knots,lights,arm}
 }
 function reticle(a,p,r,color,t){
  for(let i=0;i<4;i++){
   const angle=i*PI/2+.24*t
   let q=polar(p,r,angle-.43)
   for(let k=1;k<=8;k++){
    const next=polar(p,r,angle-.43+.86*k/8)
    a.line(q,next,color,.94);q=next
   }
   const tip=polar(p,r,angle)
   a.line(tip,polar(p,r+.02,angle),color)
   a.point(tip,.013,color)
  }
 }
 function region(a,g,lights,v,t,known,open,color){
  const {pos:p,id}=g,chosen=id===v.region,hover=v.hover==='region-'+id
  const shine=.5+.5*sin(t*2+id*8.6)
  const c=known?color:open?gold:steel
  a.glow(p,.214,c,known?.58:open?.4:.2)
  a.glow(p,.061,c,known?.93:open?.71:.48)
  for(const j of g.systems){
   const q=lights[j],primary=j%8===0
   if(!primary){
    if(known||hover)a.line(p,q,c,.23)
    a.point(q,.013+.004*sin(j*91),known?j%3?c:white:c,(known?.86:open?.65:.42)+.1*sin(t*1.7+j))
   }else{
    a.point(q,known?.039:.03,c,known||open?1:.87)
    a.point(q,known?.019:.013,white,known||open?1:.69)
   }
  }
  if(open&&!known){
   for(let sign of [-1,1]){
    const q=polar(p,.048,sign*PI/2)
    a.line(q,polar(q,.025,sign*.77),gold,.82)
    a.line(q,polar(q,-.025,-sign*.77),gold,.82)
    a.glow(q,.032,gold,.4+.5*shine)
   }
  }
  if(known){
   const r=.103
   let q=polar(p,r,0)
   for(let i=1;i<=28;i++){
    const b=polar(p,r,i*tau/28)
    a.line(q,b,c,v.sending?.74:.33);q=b
   }
  }
  if(hover||chosen)reticle(a,p,.114,hover?ice:gold,t)
  if(g.systems.includes(v.index))a.glow(lights[v.index],.056,white,.69+.26*shine)
  a.pick(p,.114,'region-'+id,g.name,known?g.systems.length+' systèmes':open?'À explorer':'Hors de portée')
 }
 function flight(a,lights,f,trade,hostile){
  const p=lights[f.from],q=lights[f.to]
  if(!p||!q||f.from===f.to)return
  const color=f.blocked?'#c06a68':f.founding?'#fffbd1':f.cargo?'#89ff9e':trade?'#ffcb5f':hostile?'#ff533d':f.ally?'#91ffa2':ice
  const x=q[0]-p[0],z=q[2]-p[2],d=hypot(x,z),bound=Math.max(0,Math.min(1,1-f.left/(f.span||1)))
  const at=k=>{
   const bend=k*(1-k)*(trade?-.42:.28)
   return [p[0]+x*k-z*bend,p[1]+(q[1]-p[1])*k+d*k*(1-k)*.4,p[2]+z*k+x*bend]
  }
  const n=Math.min(48,Math.ceil(d*23)+4)
  for(let i=0;i<n;i++)if(!(i%2)||!f.blocked&&(trade||i/n<bound))
   a.line(at(i/n),at((i+1)/n),color,f.blocked?.29:trade?.56:.87)
  if(f.blocked)return
  const spot=at(bound)
  a.glow(spot,.078,color,.96);a.point(spot,.024,white)
  if(!trade){
   const next=at(bound+.016),angle=Math.atan2(next[2]-spot[2],next[0]-spot[0])
   for(const sign of [-1,1])a.line(spot,polar(spot,-.04,angle+sign*.46),color)
   if(hostile)a.glow(q,.13,color,.9)
  }
 }
 function scene(s,w,h,yaw,pitch,v,t,reduced){
  if(reduced)t=0
  const G=window.Galaxy,map=G.map(s),dust=clouds(s.core.key,map)
  // Fit the tilted disk under the telescope controls. Keep the whole disk
  // inside the frustum as the player drags, without zoom breathing.
  pitch=1.09+Math.max(-.18,Math.min(.26,(pitch-.32)*.23))
  const right=[cos(yaw),0,-sin(yaw)],up=[-sin(yaw)*sin(pitch),cos(pitch),-cos(yaw)*sin(pitch)]
  const eye=[sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)]
  const scale=.52,f=Math.min(.90*w/h,.68/sin(pitch))*4.45/(scale*1.4)
  const offset=up.map(x=>x*(.08*4.5/f+cos(pitch)*sin(pitch)*(.72**2)/4.5))
  const basis={right,up,eye,focal:[f*h/w,f]}
  const layers=[{level:3,scale,offset,alpha:1,paint:a=>{
   for(const [p,r,c,o] of dust.gas)a.glow(p,r,c,o)
   for(const [p,r,c,o] of dust.stars)a.point(p,r,c,o)
   for(const [i,r,phase,tint] of dust.knots){
    const u=phase+.48*t,q=polar([0,0,0],r+.038*cos(u),dust.arm(i,r)+.074*sin(u),.05*cos(u))
    a.point(q,.011,tint,.64);a.glow(q,.05,tint,.28+.15*sin(u*3))
   }
   const known=map.regions.map(g=>G.known(s,g.id))
   for(const g of map.regions){
    const i=g.id,open=!known[i]&&G.surveyable(s,i)
    for(const j of g.links)if(i<j){
     const active=known[i]||known[j],focus=v.region===i||v.region===j
     a.line(g.pos,map.regions[j].pos,focus?gold:active?ice:steel,focus?.48:active?.28:.115)
    }
    region(a,g,dust.lights,v,t,known[i],open,known[i]?G.color(s,i):steel)
   }
   for(const q of s.navy.empire?.lines||[])if(q.cargo)flight(a,dust.lights,q,true,false)
   for(const q of s.navy.galaxy.routes)flight(a,dust.lights,q,true,false)
   for(const q of s.navy.flights)flight(a,dust.lights,q,false,false)
   for(const q of s.navy.hostiles)flight(a,dust.lights,q,false,true)
  }}]
  return {basis,layers,cam:null}
 }
 return {regions,scene}
})()
