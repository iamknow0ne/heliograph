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
 assert(!N.build(s,0,1)&&!N.yard(s,1))
 assert(N.yard(s,0)&&!N.yard(s,0))
 N.tick(s,2.1);paint(v,.9)
 n.paused=true;const frozen=state();N.tick(s,120);assert.deepEqual(state(),frozen)
 n.paused=false;N.tick(s,3.2)
 assert(A.base(home))
 let budget=n.metal
 assert(N.build(s,0,2)&&N.cancel(s,0,0));assert.equal(n.metal,budget)
 assert(N.build(s,0,3)&&N.build(s,0,1));N.tick(s,11)
 assert.equal(count(home),6)
 assert(!N.send(s,0,1,[A.base(home).id]))
 const ships=ids(home)
 const originals=A.ships(home,0).slice(0,4).map(u=>u.hull)
 assert(N.send(s,0,1,ships.slice(0,4)))
 assert(!N.send(s,0,1,ships.slice(0,4)))
 assert.equal(count(home),2)
 N.tick(s,4);paint(v,0)
 const save=extend(state());const reloaded=save.navy
 assert.equal(reloaded.flights.length,1)
 N.tick(s,n.flights[0].left+.1)
 assert.deepEqual(A.ships(N.field(s,1),0).map(u=>u.hull),originals)
 assert(N.field(s,1).war)
 v.index=1
 for(const depth of [0,.45,.75,1])for(const w of [390,980])paint(v,depth,w,554)
 N.tick(s,75);N.tick(save,90)
 assert(n.conquests===1&&reloaded.conquests===1)
 assert(N.field(s,1).owned&&N.yard(s,1))
 N.tick(s,6)
 assert(N.build(s,1,0));N.tick(s,4)
 assert(N.send(s,1,0,ids(N.field(s,1))))
 N.tick(s,23);assert(count(home)>2)
 for(let i=0;i<8;i++){v.index=i;paint(v,1)}
 assert(N.send(s,0,2,ids(home).slice(0,2)))
 assert(N.send(s,0,3,ids(home)))
 N.tick(s,6);assert(n.flights.length===2);N.tick(s,110)
 // Other powers can be fighting elsewhere, but our invasions must resolve.
 assert(!n.flights.length&&!N.systems(s).some(b=>b.invasion&&!b.rival))
 const c=begin({wins:1,endings:[4]},53);resumeVoyage(c)
 const m=S.init(c);assert(S.act(c,'n1'));assert(!N.deploy(c))
 assert(N.yard(c,0));N.tick(c,6);assert(N.deploy(c))
 assert.equal(N.field(c,0),m.fight.rts);assert(!S.delegate(c))
 assert(S.act(c,'handoff'));assert.equal(N.count(N.field(c,0)),4)
 assert(N.deploy(c))
 const clone=extend(JSON.parse(JSON.stringify(c)))
 N.tick(clone,120)
 assert(!clone.mapRun.fight?.rts);assert(clone.navy.systems[0])
 assert(!N.field(clone,0).war)
 console.log('Verified construction, split fleets, transit, simultaneous battles, zoom, conquest, reinforcements, sector defense, handoff and reload.')
}
new Function('assert','require','window',model+';'+stubs+';('+verify+')()')(assert,require,{})
