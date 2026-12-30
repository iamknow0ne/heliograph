const assert=require('node:assert/strict')
const model=['universe','sectors','horizon','voyage','phare','lignee','recit','annales','expansion','observatory','deepspace','prism','habitat','orders','armada','hulls','supernova','battlefield','navy','orbitalart','orbitalmap','front','spiral','galaxy','council','colonies','streets','terraces','citizens','streets-view'].map(x=>require('node:fs').readFileSync(__dirname+'/../'+x+'.js','utf8')).join('\n;')
const stubs=` const P=window.Phare,X=window.Expansion,fmt=String,save=()=>{},render=()=>{},tone=()=>{}
 let pulse=0
`
function verify(){
 const {Armada:A,Sectors:S,Battlefield:F}=window
 const gl=new Proxy({
  getShaderParameter:()=>true,getProgramParameter:()=>true,
  bufferData:(_,data)=>assert(data.every(Number.isFinite)),
  drawArraysInstanced:(m,i,n,count)=>assert(Number.isInteger(count)),
  drawArrays:(m,i,count)=>assert(Number.isInteger(count))
 },{get:(o,k)=>k in o?o[k]:()=>{}})
 const draw=window.Prism({getContext:()=>gl,height:720})
 const N=window.Navy,M=window.OrbitalMap
 const s=begin({},173),n=N.init(s),home=N.field(s,0)
 const ids=b=>A.ships(b,0).map(u=>u.id)
 const count=(b)=>A.ships(b,0).length
 const state=()=>JSON.parse(JSON.stringify(s))
 const R=window.Streets,L=window.Colonies,SV=window.StreetView,c=home.colony,p=R.plan(c)
 const pos=(x,z)=>({x,z})
 assert.equal(p.lots.length,4)
 assert.equal(R.network(c).linked.size,3)
 assert(R.lanes(c,L.balance(s,home)).some(l=>l.kind==='food'))
 const graph=R.network(c),size=p.roads.length
 assert(R.road(home,pos(-.94,0),pos(-1.65,0)))
 const segment=p.roads.at(-1),changed=R.network(c)
 assert.notEqual(changed,graph)
 assert(!R.undo(home,{...segment}))
 assert(!R.undo({...home,war:true},segment))
 assert(R.undo(home,segment))
 assert(!R.undo(home,segment))
 assert.notEqual(R.network(c),changed)
 assert.equal(p.roads.length,size)
 const old=state(),before=n.metal
 assert(!L.build(s,home,1,pos(0,0)))
 assert(!L.build(s,home,2,p.lots[1]))
 assert(!L.build(s,home,0,pos(2,2)))
 assert.equal(n.metal,before)
 assert(!R.road(home,pos(-.75,-.4),pos(.75,-.4)))
 assert(!R.road(home,pos(-.8,0),pos(.8,0)))
 assert(L.build(s,home,0,pos(-1.37,.33)))
 assert(!R.road(home,pos(-1.37,0),pos(-1.37,1)))
 const resumed=state()
 N.tick(s,11);N.tick(resumed,11)
 assert.deepEqual(resumed.navy,n)
 assert.equal(p.lots.length,5)
 assert.equal(p.lots.at(-1).x,-1.37)
 assert.equal(L.cap(c),32)
 assert(R.relocate(home,p.lots.at(-1).id,pos(-1.53,.61)))
 assert(!R.relocate(home,p.lots.at(-1).id,pos(0,0)))
 const mine=p.lots.find(x=>x.k===1)
 assert(R.relocate(home,mine.id,pos(1.71,-.4)))
 assert.equal(R.productivity(c,1),.4)
 assert(!R.network(c).linked.has(mine.id))
 assert(R.road(home,pos(1.35,-1),pos(1.35,.8)))
 assert(!R.network(c).linked.has(mine.id))
 assert(R.road(home,pos(.94,0),pos(1.7,0)))
 assert(R.network(c).linked.has(mine.id))
 assert.equal(R.productivity(c,1),1)
 assert(R.network(c).junctions.some(j=>R.d(pos(1.35,0),j)<1e-6))
 assert(R.cut(home,pos(1.13,0)))
 assert.equal(R.productivity(c,1),.4)
 assert(R.road(home,pos(.94,0),pos(1.7,0)))
 const way=R.lanes(c,L.balance(s,home))
 for(const road of way)for(let i=1;i<road.path.length;i++){
  const [x,z]=road.path[i-1],[X,Z]=road.path[i]
  assert(Math.hypot(X-x,Z-z)>1e-6)
 }
 // Legacy project must resolve once, without a second invoice.
 const prior=old.navy.systems[0].colony
 delete prior.town;prior.project={left:1,time:8,kind:1,metal:75,ore:9}
 N.tick(old,1)
 assert.equal(prior.levels[1],2)
 assert.equal(prior.town.lots.find(l=>l.k===1).level,2)
 const dot=(a,b)=>a.reduce((x,k,i)=>x+k*b[i],0)
 for(const [w,h] of [[1280,538],[390,289]])for(const index of [0,2])for(const zoom of [1,2,5,12]){
  const v={index,x:0,z:0,zoom:1,region:0,selected:[],surface:true,streetZoom:zoom,panX:.13,panZ:-.42}
  const shot=M.scene(s,w,h,.38,.32,v,1,7,false)
  const {basis:a}=shot
  const p=pos(.18,-.34)
  const q=[p.x*a.scale+a.offset[0],0,p.z*a.scale+a.offset[2]]
  const depth=4.5-dot(a.eye,q),x=w*(1+dot(a.right,q)*a.focal[0]/depth)*.5,y=h*(1-dot(a.up,q)*a.focal[1]/depth)*.5
  assert(R.d(p,a.ground(x,y))<1e-6)
  draw(a,7,shot.layers)
  for(const outer of [true,false]){
   const local=M.scene(s,w,h,.38,.32,{...v,surface:false},outer?0:1,7,false)
   const result=SV.transition(s,w,h,.38,.32,v,7,false,local,.5,outer)
   draw(result.basis,7,result.layers)
  }
 }
 console.log('Placement, relocation, road crossings, production, project migration, 3D zoom, traffic and inverse picking passed')
}
new Function('assert','require','window',model+';'+stubs+';('+verify+')()')(assert,require,{})
