const assert=require('node:assert/strict')
const model=['universe','sectors','horizon','voyage','phare','lignee','recit','pupitre','phare-view'].map(x=>require('node:fs').readFileSync(__dirname+'/../'+x+'.js','utf8')).join('\n;')
const stubs=`
let s
const btn=(a,t)=>'<button data-act="'+a+'">'+t+'</button>',row=(a,b)=>a+b,fmt=String
`
function verify(){
 const save=x=>extend(JSON.parse(JSON.stringify(x)))
 const act=a=>assert(P.act(s,a),a)
 for(const seed of [0,11,205]){
  s=begin({},seed)
  for(let turn=0;turn<200&&!ready(s);turn++){fire(s);if(s.counts[0]<2)buyUnit(s,0);simulate(s,.5)}
  assert(ready(s))
  for(let p=1;p<=17;p++){
   assert(jump(s))
   if(s.pending==='crossing')cross(s,seed%3)
   if(['voice','city'].includes(s.pending))decision(s,seed%2)
   if(s.pending==='draft')select(s,s.draft[0])
   if(s.pending==='fate')chooseFate(s,seed%2)
   assert.equal(s.phase,p)
   assert.equal(s.pending,'')
   act('all')
   const c=s.core
   if(p>=3)assert(!/NaN|undefined|Infinity/.test(mainRoom()))
   assert(!/NaN|undefined|Infinity/.test(controlRoom()))
   assert(!/NaN|undefined/.test(R.journal(s)))
   for(let second=0;second<1200&&!ready(s);second++){
    if(p===1||p===2)for(let i=0;i<=p;i++)if(s.counts[i]<16)buyUnit(s,i)
    if(p===3&&!land(s)[7])install(s,7)
    if(p===3||p===4)for(let i=0;i<2;i++)deliver(s,i)
    if(p===3)P.act(s,'restore-0')
    if(p===6||p===7)for(let i=0;i<7;i++)if(!c.nodes[i])P.act(s,'node-'+i)
    if(p===9)P.act(s,'give-1')
    if(p===9||p===10)require('./pilot.cjs')(window.Sectors,s,requiredSectors(s))
    if(p===12&&s.horizon.law<0)vote(s,1)
    if(p===13){
     if(!s.horizon.echoes)echo(s,0)
     if(!c.sync){
      for(let i=0;i<3;i++)while(c.clocks[i]!==c.target)act('left-'+i)
      act('align-0')
     }
    }
    if(p===14){
     s.horizon.calendar[0]=s.horizon.calendar[2]=[25,20,15,1]
     if(s.horizon.echoes<2)echo(s,0)
    }
    simulate(s,1)
   }
   if(!ready(s))console.log('STUCK',seed,p,s.a,needs(s),objectives(s),s.counts,stores(s),s.split,c,s.mapRun?.mode)
   assert(ready(s))
   assert(sum(s.split)<=80&&s.split.every(n=>n>=0))
   assert(c.power.every(x=>x>=0)&&sum(c.power)===P.capacity(c))
   assert(s.a.every(n=>Number.isFinite(n)&&n>=0))
   assert(stores(s).every(n=>n>=0))
   s=save(s)
  }
  assert(jump(s));assert.equal(s.pending,'ending')
  const paused=JSON.stringify(s);simulate(s,300);assert.equal(JSON.stringify(s),paused)
  chapterEnd(s,3);beyond(s)
  console.log('18 chapters',seed,Math.round(s.time),s.core.count)
  act('all');act('pause');const count=sum(s.core.count)
  simulate(s,9);assert.equal(sum(s.core.count),count)
  act('pause');simulate(s,seed===0?28800:300)
  console.log('Fabrique',seed,s.depth,s.core.generations,s.core.stock,s.voyage.pearls)
  assert(s.core.generations>0)
  assert(s.core.stock.every(x=>Number.isFinite(x)&&x>=0))
  assert(!/NaN|undefined|Infinity/.test(mainRoom()))
  assert(s.a.every(n=>Number.isFinite(n)&&n>=0))
  s=save(s);assert(P.free(s))
  act('plan-2');assert(P.waveBoost(s)>1)
  assert(P.stage(s)===6)
  act('all');simulate(s,120)
  assert(s.core.far.epoch>0);assert(s.core.count[19]>0)
  assert(!/NaN|undefined|Infinity/.test(mainRoom()))
  assert(s.core.far.sites.every(x=>Number.isFinite(x)&&x>=0))
  act('none');assert.equal(sum(s.core.flags),0)
  const next=rebirth(s);assert.equal(next.core.generations,0);assert(!next.core.flags.some(Boolean))
 }
 for(let p=0;p<=17;p++){
  s=begin({},14);s.phase=p;delete s.core;s=save(s)
  assert.deepEqual(P.quota(s),[])
  assert(!s.core.flags.some(Boolean));simulate(s,5)
  if(p>=3)for(room=1;room<=P.stage(s);room++)assert(!/NaN|undefined/.test(mainRoom()))
  room=0
 }
}
new Function('assert','require','window',model+';'+stubs+';('+verify+')()')(assert,require,{})
