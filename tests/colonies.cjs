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
 const L=window.Colonies,G=window.Galaxy,e=n.empire,r=home.colony
 const legacy=state()
 delete legacy.navy.empire;delete legacy.navy.systems[0].colony
 N.init(legacy)
 assert.deepEqual(legacy.navy,n)
 assert.equal(r.pop,12)
 assert(!L.colonize(s,1))
 assert(N.send(s,0,1,ids(home)))
 assert(n.flights[0].ships.every(u=>u.charges===12))
 N.tick(s,56)
 const out=N.field(s,1)
 assert(out.owned)
 assert(L.colonize(s,1))
 assert(!L.colonize(s,1))
 assert.equal(L.bound(s,1).cargo,4)
 const clone=state()
 N.tick(s,25);N.tick(clone,25)
 assert.deepEqual(clone.navy,n)
 assert(out.colony)
 const c=out.colony
 assert.equal(c.pop,4)
 n.paused=true;const stopped=state();N.tick(s,50);assert.deepEqual(n,stopped.navy)
 n.paused=false
 e.auto=false
 const start=n.metal
 assert(L.build(s,out,1))
 assert(!L.build(s,out,2))
 assert(L.stop(s,out));assert.equal(n.metal,start)
 assert(L.build(s,out,1));N.tick(s,7)
 assert.equal(c.levels[1],1)
 assert(L.build(s,out,2));N.tick(s,7)
 assert.deepEqual(c.levels,[1,1,1,1])
 assert(c.workers[1]>0)
 assert(L.assign(s,out,1,-1))
 assert(!c.auto)
 assert.equal(L.idle(c),1)
 assert(L.assign(s,out,3,1))
 assert(!L.assign(s,out,3,1))
 c.auto=true
 // A single intersector link debits only the manifest, honors the reserve,
 // freezes on invasion and survives serialization without cloning the cargo.
 assert(G.survey(s,1))
 const far=N.field(s,9)
 far.owned=true;far.units=[];far.faction=0;n.conquests++
 r.stock[0]=100;r.pop=16
 assert(L.colonize(s,9,0))
 const cross=L.bound(s,9)
 for(let i=0;i<cross.span;i++)L.step(s,1)
 assert.equal(far.colony.pop,4)
 assert(!L.link(s,0,9,0,-1,0))
 assert(!L.link(s,0,9,3,4,0))
 assert(!L.link(s,0,9,0,10,-10))
 assert(!L.link(s,9,9,1,8,2))
 r.stock[2]=48
 assert(L.link(s,0,9,2,40,18))
 assert(!L.link(s,0,9,2,12,10))
 const f=e.lines.at(-1),d=far.colony
 assert.equal(f.cargo,30);assert.equal(r.stock[2],18)
 far.war=true;L.step(s,1)
 assert(f.blocked);assert.equal(f.left,f.span)
 far.war=false;far.owned=false;L.step(s,1)
 assert.equal(f.left,f.span);assert.equal(d.stock[2],0)
 far.owned=true
 const twin=state()
 for(let i=0;i<f.span;i++){L.step(s,1);L.step(twin,1)}
 assert.equal(f.trips,1);assert.equal(d.stock[2],30)
 assert.deepEqual(twin.navy,n)
 L.step(s,1);assert(f.cargo>0);assert(L.close(s,f.id))
 for(let i=0;i<f.span;i++)L.step(s,1)
 assert(!e.lines.includes(f))
 const pop=r.pop
 assert(L.link(s,0,9,3,3,4))
 const bus=e.lines.at(-1)
 assert.equal(r.pop,pop-3);assert.equal(bus.cargo,3)
 for(let i=0;i<bus.span;i++)L.step(s,1)
 assert(!e.lines.includes(bus));assert(d.pop>=7)
 // A manual deficit triggers the network, except at an isolated port.
 e.auto=true;d.stock[0]=1;r.stock[0]=120;c.share=false;d.share=false
 n.time=120;L.step(s,1)
 assert(!e.lines.some(f=>f.to===9))
 d.share=true;L.step(s,1)
 assert(e.lines.some(f=>f.auto&&f.to===9&&f.kind===0))
 // Shipyard rebate returns exactly what was spent.
 n.metal=3000;r.stock[2]=30
 A.spawn(home,0,5,-1.68,0)
 const before=n.metal,basePrice=A.stats[1].cost
 assert(N.build(s,0,1));assert.equal(n.metal,before-Math.ceil(basePrice*.75))
 assert.equal(home.queue[0].left,A.stats[1].time*.75)
 assert.equal(r.stock[2],26);assert(N.cancel(s,0,0))
 assert.equal(r.stock[2],30);assert.equal(n.metal,before)
 r.supply=false;assert(N.build(s,0,1));assert.equal(n.metal,before-basePrice)
 assert(N.cancel(s,0,0))
 // No one is duplicated when food runs out or workers move.
 d.share=false;for(let j=0;j<90;j++)L.step(s,1)
 d.auto=false;d.workers.fill(0);d.stock[0]=0
 const prev=d.pop
 for(let j=0;j<46;j++)L.step(s,1)
 assert.equal(d.pop,prev-1)
 d.auto=true;d.stock[0]=100
 for(let j=0;j<25;j++)L.step(s,1)
 assert(d.pop>=prev)
 for(const [w,h] of [[1280,550],[390,289]]){
  for(const i of [0,1,9]){
   const v={surface:true,index:i,district:1,hover:'district-2'}
   const scene=M.scene(s,w,h,.38,.32,v,1,n.time,false)
   const picks=draw(scene.basis,n.time,scene.layers)
   assert.equal(picks.filter(x=>x.key.startsWith('district-')).length,N.field(s,i).colony.levels.filter(Boolean).length)
  }
  for(const v of [{index:0,region:0,x:0,z:0,selected:[],zoom:1},{index:9,region:1,galactic:true}]){
   const scene=M.scene(s,w,h,.38,.32,v,0,n.time,false)
   draw(scene.basis,n.time,scene.layers)
  }
 }
 console.log('Settlers, district production, staffing, fleet equipment, reserves, migration, blockades, auto supply, save/reload and 3D terrain passed')
}
new Function('assert','require','window',model+';'+stubs+';('+verify+')()')(assert,require,{})
