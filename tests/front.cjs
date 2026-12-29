const assert=require('node:assert/strict')
const model=['universe','sectors','horizon','voyage','phare','lignee','recit','annales','expansion','observatory','deepspace','prism','habitat','orders','armada','hulls','supernova','battlefield','navy','orbitalart','orbitalmap','front'].map(x=>require('node:fs').readFileSync(__dirname+'/../'+x+'.js','utf8')).join('\n;')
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
 function paint(v,depth,w=1280,h=568){
  const scene=M.scene(s,w,h,.38,.32,v,depth,n.time,false)
  const points=draw(scene.basis,n.time,scene.layers)
  assert(points.every(l=>l.p.every(Number.isFinite)))
  if(!depth)assert(points.some(l=>l.key==='home'))
  if(depth===1)assert(scene.cam)
 }
 const v={index:0,x:0,z:0,zoom:1,clock:0,selected:ids(home),mode:'move',hover:-1}
 const D=window.Front
 const check=(s)=>{
  const n=s.navy
  const fields=N.systems(s)
  assert.equal(n.conquests,fields.filter(b=>b.owned).length-1)
  assert(fields[0].owned&&Number.isFinite(n.metal)&&n.metal>=0)
  const serials=fields.flatMap(b=>b.units).concat(...[...n.hostiles,...n.flights].map(f=>f.ships)).map(u=>u.hull).filter(Boolean)
  assert.equal(new Set(serials).size,serials.length)
  for(const b of fields){
   assert(N.free(s,b.index)>=0)
   assert(D.defences(b).length<=4)
   if(b.rival)assert.equal(A.ships(b,0).length,0)
   if(!b.owned)assert(!A.base(b)&&!b.queue.length&&!b.fort)
   assert(b.units.every(u=>u.hp>0&&Number.isFinite(u.x+u.z)))
  }
 }
 assert(N.yard(s,0));N.tick(s,6)
 assert(N.build(s,0,0));N.tick(s,4)
 assert(N.send(s,0,1,ids(home)))
 N.tick(s,32)
 const port=N.field(s,1)
 assert(port.owned)
 assert(n.hostiles.length)
 assert(n.factions[1].built&&n.factions[2].built)
 const f=n.hostiles[0]
 assert(f.ships.every(u=>!N.field(s,f.from).units.includes(u)))
 const branch=state()
 assert(!D.fortify(s,2,6)&&!D.fortify(s,1,2))
 const cash=n.metal
 assert(D.fortify(s,1,8)&&D.cancel(s,port)&&n.metal===cash)
 assert(!D.fortify(s,1,6,{x:-1.6,z:0}))
 v.index=1
 for(const kind of [6,7,8]){
  assert(D.fortify(s,1,kind))
  assert(!D.fortify(s,1,6))
  N.tick(s,2);paint(v,1);N.tick(s,7)
 }
 assert.equal(D.defences(port).length,3)
 assert(!D.fortify(s,1,6,D.defences(port)[0]))
 assert(!A.command(port,D.defences(port).map(u=>u.id),'move',{x:.1,z:0}))
 assert(!N.send(s,1,0,D.defences(port).map(u=>u.id)))
 assert.equal(N.count(port),4)
 assert(!D.configure(s,0,'reserve',-1)&&!D.configure(s,0,'route',2))
 for(const [key,value] of [['reserve',2],['support',true],['recruit',true],['route',1]])assert(D.configure(s,0,key,value))
 let transit=false,press=false,reinforced=false,arrivals=0
 const lost=extend(JSON.parse(JSON.stringify(branch)))
 for(let j=0;j<620;j++){
  N.tick(s,1);N.tick(lost,1);check(s);check(lost)
  if(n.flights.some(f=>f.patrol))transit=true
  if(n.hostiles.some(f=>f.mission==='raid')){
   if(!press){
    const reloaded=extend(state())
    const copy=extend(state())
    reloaded.navy.paused=true
    const frozen=JSON.stringify(reloaded.navy)
    N.tick(reloaded,180);assert.equal(JSON.stringify(reloaded.navy),frozen)
    reloaded.navy.paused=false;N.tick(reloaded,36);N.tick(copy,36)
    assert.deepEqual(reloaded.navy,copy.navy)
   }
   press=true
  }
  if(n.flights.some(f=>f.aid))reinforced=true
  if(port.raid){arrivals++;if(arrivals===2){paint(v,1);paint(v,0)}}
  if(j===80)assert(N.systems(s).some(b=>b.faction&&![4,6].includes(b.index)))
 }
 assert(press&&transit&&arrivals>0)
 assert(lost.log.some(x=>x[1].includes('Ivoire perdue')))
 assert(lost.log.some(x=>x[1].includes('Rive pillée')))
 assert(s.log.some(x=>x[1].includes('attaque repoussée')))
 // Verify a real reserve and actual reinforcements, even with no patrol.
 const q=extend(JSON.parse(JSON.stringify(branch)))
 const base=N.field(q,0)
 assert(N.send(q,1,0,ids(N.field(q,1)).slice(0,2)))
 D.configure(q,0,'recruit',true);D.configure(q,0,'support',true)
 let response=false
 for(let j=0;j<250;j++){
  N.tick(q,1)
  if(q.navy.flights.some(f=>f.aid&&f.from===0)){
   assert(D.combat(base).length>=base.orders.reserve)
   response=true;break
  }
 }
 assert(response)
 const old=state();delete old.navy.factions
 for(const b of old.navy.systems){delete b.orders;delete b.faction}
 const before=old.navy.systems.map(b=>b.owned)
 N.init(old)
 assert.deepEqual(old.navy.systems.map(b=>b.owned),before)
 assert(old.navy.systems.every(b=>b.orders.reserve===2))
 const atlas=begin({},23),win=N.init(atlas)
 assert(!D.incursion(atlas))
 for(const b of win.systems.slice(1)){
  b.owned=true;b.claimed=true;b.units=[];b.faction=0
 }
 win.conquests=7
 assert(D.incursion(atlas)&&!D.incursion(atlas))
 const chart=M.scene(atlas,900,520,.38,.32,v,0,win.time,false)
 draw(chart.basis,win.time,chart.layers)
 assert(win.hostiles.length===2&&win.conquests===7)
 N.tick(atlas,65)
 assert.equal(win.conquests,5)
 assert(win.systems.some(b=>b.faction===1)&&win.systems.some(b=>b.faction===2))
 console.log('Verified 3 defense platforms, rendering, saved attacks, rival economies, territory loss, recovery, patrols, reserve limits and reinforcements.')
}
new Function('assert','require','window',model+';'+stubs+';('+verify+')()')(assert,require,{})
