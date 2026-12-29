const assert=require('node:assert/strict')
const model=['universe','sectors','horizon','voyage','phare','lignee','recit','annales','expansion','observatory','deepspace','prism','habitat','orders','armada','hulls','supernova','battlefield','navy','orbitalart','orbitalmap','front','spiral','galaxy','council'].map(x=>require('node:fs').readFileSync(__dirname+'/../'+x+'.js','utf8')).join('\n;')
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
 const G=window.Galaxy,D=window.Front,C=window.Council
 const {regions,worlds}=G.map(s)
 assert.equal(worlds.length,384)
 assert.equal(new Set(worlds.map(w=>w.name)).size,384)
 assert.deepEqual(G.map(begin({},173)),G.map(s))
 assert.notDeepEqual(G.map(begin({},174)).regions,regions)
 function paint(v,depth,w=1280,h=568){
  const scene=M.scene(s,w,h,.38,.32,v,depth,n.time,false)
  const points=draw(scene.basis,n.time,scene.layers)
  assert(points.every(l=>l.p.every(Number.isFinite)))
  if(v.galactic)assert.equal(points.filter(l=>l.key.startsWith('region-')).length,48)
  else if(depth===0)assert.equal(points.filter(l=>l.key.startsWith('star-')).length,8)
  if(depth===1)assert(scene.cam)
 }
 const v={index:0,region:0,x:0,z:0,zoom:1,clock:0,join:true,selected:ids(home),galactic:true,mode:'move'}
 function menu(){
  const cmds=[]
  C.rows(s,v,(row,id,ico,tip,label,off)=>{if(!off)cmds.push(id)},()=>{})
  return cmds
 }
 function act(cmd){
  assert(menu().includes(cmd),cmd+' missing from '+menu())
  assert(C.action(s,v,cmd))
 }
 const legacy=state()
 delete legacy.navy.galaxy
 legacy.navy.factions.length=3
 N.init(legacy)
 assert.deepEqual(legacy.navy,n)
 assert(!G.survey(s,47)&&!G.survey(s,0))
 assert(!N.send(s,0,9,ids(home)))
 paint(v,0)
 act('frontier');assert.equal(v.region,1);act('survey')
 assert(!G.survey(s,1))
 assert.equal(N.systems(s).length,16)
 act('diplomacy')
 assert.equal(v.party,3)
 assert(!N.send(s,0,8,ids(home)))
 assert(!G.open(s,0,8))
 act('deal-trade');act('commerce');act('charter')
 const f=n.galaxy.routes[0],r=n.galaxy.relations[3]
 assert.equal(f.to,8)
 assert(!G.open(s,0,8))
 const copy=state()
 n.paused=true;N.tick(s,10);n.paused=false
 assert.deepEqual(copy.navy,n)
 const seconds=f.span*6
 N.tick(s,seconds);N.tick(copy,seconds)
 assert.deepEqual(n,copy.navy)
 assert.equal(r.trust,65)
 assert.equal(f.trips,6);assert(n.galaxy.earned>0)
 act('upgrade');act('diplomacy');act('deal-ally')
 assert.equal(r.status,'ally')
 assert.equal(G.price(s),30)
 assert.equal(G.limit(s),4)
 const escort=JSON.parse(JSON.stringify(s)),en=escort.navy
 en.hostiles=[{faction:1,to:0,ships:[{}],mission:'raid',span:35,left:35}]
 const before=N.count(N.field(escort,8),1)+N.count(N.field(escort,12),1)
 G.escort(escort,N.systems(escort),3)
 assert.equal(en.flights.at(-1).ally,3)
 assert.equal(en.flights.at(-1).ships.length,2)
 assert.equal(N.count(N.field(escort,8),1)+N.count(N.field(escort,12),1),before-2)
 act('hostilities');assert.equal(r.status,'ally');act('hostilities')
 assert.equal(r.status,'war');assert(f.blocked)
 const left=f.left
 N.tick(s,1);assert.equal(f.left,left)
 assert(!G.negotiate(s,3,'trade'))
 assert(G.negotiate(s,3,'peace'))
 assert(f.blocked)
 act('manifest');act('retire')
 assert.equal(n.galaxy.routes.length,0)
 const q=begin({},173),m=N.init(q)
 assert(G.survey(q,1))
 assert(N.send(q,0,9,ids(N.field(q,0))))
 N.tick(q,60)
 assert(N.field(q,9).owned)
 assert.equal(m.conquests,1)
 assert(N.yard(q,9))
 assert(D.configure(q,0,'route',9))
 assert(G.open(q,9,0))
 N.tick(q,7)
 assert(A.base(N.field(q,9)))
 assert(N.build(q,9,0))
 // Every frontier must be reachable through the generated graph.
 n.metal=9999
 for(let k=2;k<48;k++){
  const fresh=regions.find(r=>G.surveyable(s,r.id))
  assert(fresh&&G.survey(s,fresh.id))
 }
 assert.equal(N.systems(s).length,384)
 assert(n.galaxy.relations.every(p=>p.met))
 for(const [w,h] of [[1440,810],[390,665]]){
  paint(v,0,w,h)
  for(const id of [1,9,13,35,47]){
   const u={...v,region:id,index:id*8+5,galactic:false}
   for(const depth of [0,.45,1])paint(u,depth,w,h)
  }
 }
 const tick=performance.now()
 N.tick(s,200)
 const bytes=JSON.stringify(s).length
 assert(bytes<2200000)
 assert.deepEqual(G.map(state()),G.map(s))
 const tracked=N.systems(s).flatMap(b=>b.units).concat(...n.flights.map(f=>f.ships),...n.hostiles.map(f=>f.ships)).map(u=>u.hull).filter(Boolean)
 assert.equal(tracked.length,new Set(tracked).size)
 console.log('Galaxy passed · 384 worlds · '+bytes+' characters · 200 s simulated in '+Math.round(performance.now()-tick)+' ms')
}
new Function('assert','require','window',model+';'+stubs+';('+verify+')()')(assert,require,{})
