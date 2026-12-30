const assert=require('node:assert/strict')
const model=['universe','sectors','horizon','voyage','phare','lignee','recit','annales','expansion','observatory','deepspace','prism','habitat','orders','armada','hulls','supernova','battlefield','navy','orbitalart','orbitalmap','front','spiral','galaxy','council','colonies','streets','crises'].map(x=>require('node:fs').readFileSync(__dirname+'/../'+x+'.js','utf8')).join('\n;')
function verify(){
 const {Crises:C,Navy:N,Galaxy:G}=window
 const fresh=()=>{
  const s=begin({},173)
  N.init(s)
  assert.deepEqual(C.mods(s),{production:1,build:1})
  assert.equal(C.step(s,2000,true),false)
  s.legacy={stock:[0,0,0,0,0,0],galaxies:[{}],works:[]}
  C.init(s)
  return s
 }
 const s=fresh(),n=s.navy,c=s.legacy.crisis
 const copy=x=>JSON.parse(JSON.stringify(x))
 const start=()=>{
  assert.equal(C.guide(s),'')
  assert(C.step(s,c.next,true))
  assert(C.guide(s))
  assert(C.view(s).includes('legacy-crisis-job-4'))
  assert(!/undefined|NaN|Infinity/.test(C.view(s)))
  assert(!C.act(s,'job-9'))
  const mods=C.mods(s)
  if(c.wins===0)assert(mods.production<1||mods.build<1)
 }
 assert.equal(C.init(s),c)
 assert(!C.act(s,'mode-1'))
 const old=copy(c)
 C.step(s,3600,false)
 assert.deepEqual(c,old)
 start()
 const before=copy(c)
 C.step(s,3600,false)
 C.step(s,2000,true)
 assert.deepEqual(c,before)
 assert.deepEqual(C.mods(s,false),{production:1,build:1})
 n.paused=true
 assert(!C.act(s,'job-4'))
 assert(C.guide(s).includes('pause'))
 C.step(s,200,true)
 assert.deepEqual(c,before)
 n.paused=false
 assert(!C.act(s,'job-0'))
 assert(!C.act(s,'job-2'))
 assert(!C.act(s,'job-3'))
 assert(C.act(s,'legacy-crisis-job-1'))
 const fighters=N.field(s,0).units
 N.field(s,0).units=[]
 C.step(s,30,true)
 assert.equal(c.active.progress,0)
 assert(C.guide(s).includes('interrompus'))
 assert(C.act(s,'job-4'))
 N.field(s,0).units=fighters
 C.step(s,260,true)
 assert.equal(c.wins,1)
 assert.equal(c.active,null)
 assert(C.mods(s).build>1.2||C.mods(s).production>1.2)
 assert(C.mods(s,false).build<1.2&&C.mods(s,false).production<1.2)
 start()
 // An open line to the stricken port can be repurposed until blockaded.
 N.field(s,1).owned=true
 assert(G.open(s,0,1))
 assert(C.act(s,'job-2'))
 C.step(s,10,true)
 const partial=c.active.progress
 assert(partial>0)
 n.galaxy.routes[0].blocked=true
 C.step(s,20,true)
 assert.equal(c.active.progress,partial)
 const ally=n.galaxy.relations[3]
 ally.met=true
 ally.status='ally'
 assert(C.act(s,'job-3'))
 C.step(s,150,true)
 assert.equal(c.wins,2)
 start()
 s.legacy.stock.fill(500)
 assert(C.act(s,'crisis-job-0'))
 assert.equal(s.legacy.stock.filter(x=>x<500).length,2)
 const reserve=copy(s.legacy.stock)
 assert(!C.act(s,'job-0'))
 assert(!C.act(s,'job-4'))
 C.step(s,10,true)
 const restored=copy(s)
 C.step(s,40,true)
 C.step(restored,40,true)
 assert.deepEqual(s.legacy,restored.legacy)
 assert.deepEqual(s.legacy.stock,reserve)
 assert.equal(c.wins,3)
 assert(C.act(s,'mode-1'))
 start()
 s.core.paused=true
 C.step(s,60,true)
 assert.equal(c.active.job,-1)
 s.core.paused=false
 C.step(s,300,true)
 assert.equal(c.active.stage,1)
 C.step(s,300,true)
 assert.equal(c.wins,4)
 assert.deepEqual(s.legacy.stock,reserve)
 assert(C.act(s,'mode-2'))
 const seen=new Set()
 const ownership=N.systems(s).map(b=>b.owned)
 for(let i=0;i<80;i++){
  start()
  seen.add(c.active.id)
  assert.equal(c.active.level,Math.min(5,1+Math.floor(c.wins/4)))
  if(i===1)s.legacy.stock.fill(1)
  for(let t=0;t<60&&c.active;t++)C.step(s,10,true)
  assert.equal(c.wins,i+5)
  assert(c.next>=900&&c.next<=1500)
  assert(!/undefined|NaN|Infinity/.test(C.view(s)))
 }
 assert.deepEqual(s.legacy.stock,[1,1,1,1,1,1])
 assert.equal(seen.size,8)
 assert.deepEqual(c.learn,[12,12])
 assert.deepEqual(N.systems(s).map(b=>b.owned),ownership)
 assert(JSON.stringify(c).length<280)
 console.log('Crises passed · 84 signals, manual and delegated relief, stock, treaties, blockades, resumption and offline safety')
}
new Function('assert','window',model+'\n;('+verify+')()')(assert,{})
