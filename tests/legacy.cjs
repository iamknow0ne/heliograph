const assert=require('node:assert/strict')
const model=['universe','sectors','horizon','voyage','phare','lignee','recit','annales','expansion','observatory','deepspace','prism','habitat','orders','armada','hulls','supernova','battlefield','navy','orbitalart','orbitalmap','front','spiral','galaxy','council','colonies','streets','civilizations','crises','megastructures','legacy'].map(x=>require('node:fs').readFileSync(__dirname+'/../'+x+'.js','utf8')).join('\n;')
function verify(imported){
 const {Legacy:H,Navy:N,Galaxy:G}=window
 const copy=x=>JSON.parse(JSON.stringify(x))
 const size=x=>require('node:zlib').gzipSync(JSON.stringify(x)).length
 let s=imported||begin({wins:1,endings:[4]},381)
 if(!imported){resumeVoyage(s);s.core.generations=3;N.init(s).metal=9999;window.Streets.plan(s.navy.systems[0].colony)}
 assert.equal(s.v,2)
 const fingerprint=x=>copy([x.depth,x.wins,x.phase,x.a,x.endings,x.core.generations,x.expansion.completed,x.expansion.auto,x.navy])
 const before=fingerprint(s),original=size(s)
 s=extend(copy(s));N.init(s)
 assert.deepEqual(fingerprint(s),before)
 assert(!s.legacy)
 assert(H.start(s));assert(!H.start(s))
 assert.deepEqual(fingerprint(s),before)
 const n=s.navy,h=s.legacy
 console.log('v2 migration OK. Compressed bytes',original,size(s),'phase',s.phase,'depth',s.depth,'generations',s.core.generations,'orders',s.expansion.completed,'owned',H.survey(s).fields.length,'sectors',H.survey(s).known,'ports',H.survey(s).ports.length)
 assert(H.act(s,'build-0-0'))
 assert(!H.act(s,'build-1-0'))
 const bank=n.metal
 simulate(s,60)
 assert.equal(n.metal,bank)
 assert(h.works[0].progress>0)
 const replay=extend(copy(s))
 N.init(replay);N.tick(replay,.2);H.tick(replay,10,true)
 assert(replay.legacy.stock.every(Number.isFinite))
 assert.equal(replay.legacy.works.length,1)
 if(imported)return
 n.systems[0].war=true
 const progress=h.works[0].progress
 H.tick(s,120,false)
 assert.equal(progress,h.works[0].progress)
 n.systems[0].war=false
 H.tick(s,60,false);assert.equal(H.level(h,0),1)
 assert(!H.act(s,'launch-0'))
 // Test the production chain independently with a fully staffed empire.
 for(let k=1;k<16;k++){
  n.metal=9999
  assert(G.survey(s,G.map(s).regions.find(r=>G.surveyable(s,r.id)).id))
 }
 N.systems(s).forEach((b,i)=>{
  b.owned=true;b.faction=0;b.war=false
  if(i&&i<9){b.colony=copy(n.systems[0].colony);n.empire.ports.push(b.index)}
 })
 for(let i=1;i<=4;i++)n.galaxy.routes.push({from:0,to:i})
 for(let i=1;i<=3;i++)n.empire.lines.push({from:0,to:i})
 n.galaxy.relations.forEach((r,i)=>{if(i)r.status='ally'})
 s.expansion.completed=120;h.auto=true;h.crisis.wins=8
 const duration=[]
 for(let i=0;i<12;i++){
  const t=h.time
  assert.deepEqual(H.aims(s).filter(([,v,x])=>v<x),[])
  while(!H.canLaunch(s,H.survey(s))&&h.time-t<86400)H.tick(s,100,false)
  duration.push(h.time-t)
  assert(H.act(s,'launch-'+(i%3)),'galaxy '+i)
  assert.equal(s.navy,n);assert.equal(s.expansion.completed,120)
 }
 assert.equal(h.finished,1);assert.equal(h.season,1)
 console.log('12 stages and renewal passed. Simulated construction hours',h.time/3600,duration)
}
function run(s){new Function('assert','require','window','imported',model+';('+verify+')(imported)')(assert,require,{},s)}
if(require.main===module)run()
module.exports=run
