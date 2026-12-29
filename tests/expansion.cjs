const assert=require('node:assert/strict')
const model=['universe','sectors','horizon','voyage','phare','lignee','recit','annales','expansion','expansion-view'].map(x=>require('node:fs').readFileSync(__dirname+'/../'+x+'.js','utf8')).join('\n;')
const ui=`
let s
const btn=(a,t)=>'<button data-act="'+a+'">'+t+'</button>',row=(a,b)=>a+b,opt=(a,b,c)=>btn(a,b+c),fmt=String
`
function verify(){
 const C=window.Phare,save=s=>extend(JSON.parse(JSON.stringify(s)))
 const orders=new Set()
 for(const a of window.Annales){assert.equal(a.chapters.length,5);a.chapters.forEach(z=>{assert.equal(z.length,5);z.slice(2).forEach(t=>orders.add(t))})}
 assert.equal(orders.size,120)
 const check=()=>{
  const x=s.expansion
  for(exPage=0;exPage<5;exPage++){
   const html=expansionView()+expansionHUD()+expansionLog()
   assert(!/NaN|undefined|Infinity/.test(html),html.slice(0,200))
  }
  assert(!s.voyage.job&&!s.voyage.n&&!s.voyage.steps&&s.voyage.stars===0)
  assert(x.bin.every(n=>n>=0&&Number.isFinite(n)))
  assert(x.lvl.every(n=>n<=X.cap(x)))
  assert(x.completed===x.n*3+x.rank)
 }
 for(let test=0;test<3;test++){
  s=begin({},[0,11,205][test])
  for(let turn=0;turn<200&&!ready(s);turn++){fire(s);if(s.counts[0]<2)buyUnit(s,0);simulate(s,.5)}
  assert(ready(s))
  // No trial, tactical input or archipelago action in this entire route.
  for(let p=1;p<=17;p++){
   assert(jump(s))
   if(s.pending==='crossing')cross(s,test)
   if(['voice','city'].includes(s.pending))decision(s,test%2)
   if(s.pending==='draft')select(s,s.draft[0])
   if(s.pending==='fate')chooseFate(s,test%2)
   assert.equal(s.phase,p)
   C.act(s,'all')
   const c=s.core
   for(let second=0;second<1500&&!ready(s);second++){
    if(p===1||p===2)for(let i=0;i<=p;i++)if(s.counts[i]<16)buyUnit(s,i)
    if(p===3&&!land(s)[7])install(s,7)
    if(p===3||p===4)for(let i=0;i<2;i++)deliver(s,i)
    if(p===3)C.act(s,'restore-0')
    if(p===6||p===7)for(let i=0;i<7;i++)if(!c.nodes[i])C.act(s,'node-'+i)
    if(p===9)C.act(s,'give-1')
    if(p===12&&s.horizon.law<0)vote(s,1)
    if(p===13){
     if(!s.horizon.echoes)echo(s,0)
     if(!c.sync){
      for(let i=0;i<3;i++)while(c.clocks[i]!==c.target)assert(C.act(s,'left-'+i))
      assert(C.act(s,'align-0'))
     }
    }
    if(p===14){
     s.horizon.calendar[0]=s.horizon.calendar[2]=[25,20,15,1]
     if(s.horizon.echoes<2)echo(s,0)
    }
    simulate(s,1)
   }
   assert(ready(s),'Chapter '+p)
   s=save(s)
  }
  assert(jump(s));chapterEnd(s,3);beyond(s)
  C.act(s,'all')
  for(let t=0;t<1200&&!X.on(s);t++)simulate(s,1)
  assert(X.on(s));C.act(s,'all')
  const start=Math.round(s.time)
  let x=s.expansion
  const old=save(s);delete old.expansion;assert.equal(save(old).expansion.n,0)
  assert(X.act(s,'add'));assert(X.act(s,'edit-0-4'));assert(X.act(s,'save-0'));assert(X.act(s,'edit-0-5'));assert(X.act(s,'load-0'))
  assert(x.programs[0].enabled)
  X.act(s,'edit-0-4')
  assert(X.act(s,'budget-'+[2,1,0][test]))
  X.act(s,'legacy-'+test)
  const eras=[]
  for(let n=0;n<40;n++){
   check();assert.equal(x.n,n)
   X.act(s,'enable')
   if(test===0){
    if(n===4)X.act(s,'design-1')
    if(n===16)X.act(s,'design-5')
   }
   if(test===1&&n>=1)X.act(s,'rule-9')
   if(test===2)X.act(s,'rule-2')
   for(let t=0;t<2400&&x.n===n;t++){
    simulate(s,1)
    if(test===1&&t%30===0)X.act(s,'invest-'+(n%3))
    if(test===0&&!x.pulse&&n<2)X.act(s,'pulse')
    if(x.rank===3)assert(X.act(s,'next-'+test))
   }
   if(x.n===n)console.log(n,x.bin,x.lvl,x.rank,x.orders,x.delivered)
   assert.equal(x.n,n+1)
   if(n%5===4)eras.push(Math.round(s.time-start-sum(eras)))
   s=save(s);x=s.expansion
  }
  assert(!s.played.some(Boolean));check()
  console.log(JSON.stringify({profile:test,opening:start,eras,expansion:x.time,actions:sum(x.counts),total:Math.round(s.time),minutes:Math.round(s.time/60),size:JSON.stringify(s).length}))
  assert.equal(x.n,40);assert.equal(x.completed,120)
  assert(s.time>9000)
  assert(!x.auto[8])
  C.act(s,'pause')
  const frozen=JSON.stringify(x.counts)
  simulate(s,10);assert.equal(frozen,JSON.stringify(x.counts));C.act(s,'pause')
  if(!test){
   assert(X.act(s,'rule-8'));const prior=x.n
   simulate(s,28800);check()
   console.log('After 8h',x.n,'chapters',JSON.stringify(s).length,'bytes')
   assert(x.n>prior+40);assert(x.history.length<=40)
  }
 }
}
new Function('assert','require','window',model+ui+';('+verify+')()')(assert,require,{})
