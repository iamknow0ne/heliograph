const assert=require('node:assert/strict')
const model=['universe','sectors','horizon','voyage','phare','lignee','recit','annales','expansion','observatory','deepspace','prism','habitat','orders','armada','hulls','supernova','battlefield','navy','orbitalart','orbitalmap','front','spiral','galaxy','council','colonies','streets','civilizations'].map(x=>require('node:fs').readFileSync(__dirname+'/../'+x+'.js','utf8')).join('\n;')
function verify(){
 const {Civilizations:C,Navy:N,Galaxy:G,Colonies:L,Front:D,Armada:A}=window
 const copy=s=>JSON.parse(JSON.stringify(s))
 const make=()=>{
  const s=begin({},173)
  N.init(s)
  s.legacy={rings:2}
  C.init(s)
  return s
 }
 const s=make(),n=s.navy,c=s.legacy.civ,home=N.field(s,0)
 const cmd=x=>C.act(s,'civ-'+x)
 assert(C.init(s)===c)
 assert.equal(C.boost(s),1)
 assert.equal(C.act(s,'bad'),false)
 assert(!cmd('license-3')&&!cmd('trade-3'))
 assert(cmd('add-0')&&!cmd('add-0'))
 n.metal=1000
 C.step(s,100,true)
 assert.equal(c.runs,0)
 assert(cmd('toggle-0'))
 C.step(s,10,false)
 assert.equal(c.runs,0)
 n.metal=334
 C.step(s,10,true)
 assert.equal(c.runs,0)
 n.metal=335
 C.step(s,10,true)
 assert.equal(c.runs,1)
 assert.equal(n.metal,300)
 assert.equal(n.galaxy.known.length,2)
 assert(cmd('trade-3'))
 assert(cmd('add-3')&&cmd('toggle-1'))
 n.metal=2000
 C.step(s,10,true)
 assert.equal(n.galaxy.routes[0].to,8)
 const before=G.quote(s,0,8).value
 const resumed=copy(s)
 for(let i=0;i<200;i++){
  C.step(s,10,false);C.step(resumed,10,false)
 }
 assert.deepEqual(resumed,copy(s))
 assert(c.powers[3].imports>0)
 assert(c.powers[3].level>=2)
 assert(G.quote(s,0,8).value>before)
 const harvest=L.plan(s,home).food
 assert(cmd('license-3')&&!cmd('license-3'))
 assert.equal(home.colony.stock[2],2)
 assert.equal(C.boost(s),1.1)
 assert(L.plan(s,home).food>harvest)
 assert.equal(n.metal,1800)
 assert(cmd('add-4')&&cmd('limit-2')&&cmd('toggle-2'))
 C.step(s,10,true)
 assert(home.yard<N.buildTime&&home.yard>0)
 N.tick(s,5)
 assert(A.base(home))
 const seconds=N.buildDuration(s,home,0)
 assert(N.build(s,0,0))
 assert.equal(home.queue[0].left,seconds)
 assert(home.queue[0].left<A.stats[0].time)
 assert(N.cancel(s,0,0))
 assert(cmd('stop'))
 const runs=c.runs
 C.step(s,10,true);assert.equal(c.runs,runs)
 assert(cmd('stop'))
 for(let i=0;i<=7;i++){assert(cmd('add-'+i)||c.rules.some(r=>r.k===i))}
 assert.equal(c.rules.length,8)
 assert(cmd('limit-0')&&cmd('when-0')&&cmd('delete-2'))
 assert(!cmd('add-99')&&!cmd('toggle-999'))
 assert(C.view(s,'powers').includes('Bassins de marée'))
 assert(C.view(s,'governor').includes('Patrouiller'))
 const f=make(),v=f.legacy.civ,p=f.navy
 p.metal=3000
 const b=N.field(f,1)
 b.owned=true;b.units=[];b.faction=0
 const rule=(k,cap=0,when=0)=>{v.rules=[{k,cap,on:true,when,runs:0}];C.step(f,10,true)}
 rule(1)
 assert(L.bound(f,1))
 N.tick(f,22)
 assert(b.colony)
 rule(2)
 assert(b.colony.project)
 rule(5)
 assert(N.field(f,0).fort)
 rule(6)
 assert.equal(N.field(f,0).orders.support,true)
 assert.equal(N.field(f,0).orders.route,0)
 const r=v.runs
 rule(7,0,2);assert.equal(r,v.runs)
 p.hostiles=[{faction:1,to:1,ships:[{}],mission:'raid',span:35,left:35}]
 rule(7,0,2)
 assert.equal(p.flights.at(-1).to,1)
 assert.equal(p.flights.at(-1).aid,true)
 const z=copy(f);delete z.legacy
 const old=copy(z)
 C.step(z,3600,true)
 assert.deepEqual(z,old)
 assert.equal(C.boost(z),1)
 console.log('Six economies, conditional governors, license costs, safe reserves, trade, settlement, patrol, aid and save replay passed')
}
new Function('assert','require','window',model+';('+verify+')()')(assert,require,{})
