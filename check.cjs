const assert=require('node:assert/strict')
const model=['universe','sectors','horizon','voyage','phare','lignee','recit'].map(x=>require('node:fs').readFileSync(__dirname+'/'+x+'.js','utf8')).join('\n')
function verify(){
 const pilot=require('./tests/pilot.cjs')
 const winner=begin({wins:1,endings:[1]},73)
 catchup(winner);assert.equal(winner.pending,'fate');chooseFate(winner,1)
 assert.equal(payout(winner),0);assert(settlement(winner,land(winner)).used<=districts(winner))
 assert.equal(winner.phase,9);assert.equal(winner.counts[9],1)
 assert(collectGame(winner,8,3));assert(!collectGame(winner,8,3))
 assert.equal(winner.record[8],3)
 const h=winner.horizon,prev=h.store[0]
 winner.a[0]=needs(winner)[0]*1000
 for(let i=0;i<5;i++)assert(importCargo(winner,0))
 assert(!importCargo(winner,0));assert.equal(h.store[0],prev+5*freightSize(winner))
 const first=begin();first.phase=3;first.horizon.tile=2
 assert(!install(first,12));assert(install(first,7));const adjacent=supply(first)[0]
 install(first,7);install(first,1);assert(supply(first)[0]<adjacent)
 simulate(first,200);assert(deliver(first,0));assert(!deliver(first,0))
 for(let path=0;path<3;path++){
  let s=begin({},path+42),marks=[],n=0,steps=0,orders=0
  function plan(){
   const p=s.phase,h=s.horizon;
   if(p<3)return;
   for(let [pos,type] of [[7,2],[11,3],[13,4],[17,2],[6,1],[8,3],[16,4],[18,1],[1,2],[2,5],[3,4],[5,3],[10,5],[15,2],[23,4],[22,5],[21,3],[19,4],[14,1],[9,2],[0,2],[4,3],[20,4],[24,3]]){
    if(land(s)[pos]||!allowedTile(s,type))continue;
    h.tile=type;install(s,pos)
   }
   if(s.phase>=15)h.sites[1]=h.sites[0].slice()
   if(p>=14)for(let k=0;k<3;k++)h.calendar[k]=[...s.split,k]
   if(p>=9)steps+=pilot(window.Sectors,s,requiredSectors(s))
  }
  for(;n<45000;n++){
   if(path===1||s.phase===0||!(n%4))fire(s)
   if(s.phase>=2)for(let k=0;k<labs.length;k++)research(s,k)
   if(s.phase>=6&&routes(s)<6)dispatch(s,[0,5,3,6,2,1][routes(s)])
   if(path===2&&!(n%70)){const i=(n/70)%12;if(gameReady(s,i))collectGame(s,i,2)}
   if(s.phase>=3){
    const C=window.Phare,c=s.core
    for(let i=0;i<3;i++)C.act(s,'restore-'+i)
    if(s.phase>=6)for(let i=0;i<7;i++)if(!c.nodes[i])C.act(s,'node-'+i)
    if(s.phase>=9&&C.awake(c)>0)C.act(s,'give-'+n%3)
    if(s.phase>=13&&c.sync<C.maxSync(s)){
     for(let i=0;i<3;i++)while(c.clocks[i]!==c.target)assert(C.act(s,'right-'+i))
     assert(C.act(s,'align-0'))
    }
    if(s.phase>=12&&s.horizon.law<0)vote(s,path)
    if(s.phase>=13&&s.horizon.echoes<[1,2,3,5,7][s.phase-13])echo(s,0)
    if(!s.horizon.deliveries&&!(n%20))plan()
    for(let i=0;i<3;i++)if(deliver(s,(i+orders)%3)) {orders++;break}
   }
   if(ready(s)){
    marks.push(Math.round(s.time));jump(s)
    if(s.pending==='ending')break
    if(s.pending==='crossing')cross(s,path)
    if(['voice','city'].includes(s.pending))decision(s,path%2)
    if(s.pending==='fate')chooseFate(s,path===2?s.phase%2:path)
    else {assert.equal(s.draft.length,3);select(s,s.draft[0])}
    s=extend(JSON.parse(JSON.stringify(s)))
    plan()
   }
   for(let i=s.phase;i>=0;i--)if(s.counts[i]<27&&priceOf(s,i)<needs(s)[0]*.15)buyUnit(s,i)
   simulate(s,.5)
  }
  console.log({path,marks,steps,orders,minutes:(s.time/60).toFixed(1)})
  if(!s.pending)console.log(s.phase,s.a,needs(s),objectives(s),stores(s),supply(s),s.horizon)
  assert.equal(s.pending,'ending')
  assert.equal(s.phase,17)
  assert.equal(s.horizon.echoes,7);assert.equal(sectorCount(s),8)
  chapterEnd(s,path+3);assert.equal(s.wins,1)
  beyond(s);simulate(s,28800);assert(ready(s));jump(s);assert.equal(s.depth,2)
  assert(s.a.every(Number.isFinite));assert(stores(s).every(x=>x>=0))
  const next=rebirth(s);invest(next,4);assert.equal(next.rank[4],1);assert.equal(next.reroll,2)
  assert.deepEqual(next.endings,[path,path+3]);assert.equal(next.horizon.echoes,0)
 }
 for(const pending of ['ending','epilogue','']){
  const s=begin();delete s.horizon;s.phase=8;s.depth=pending?0:1;s.pending=pending;
  s.played.length=s.cooldown.length=s.record.length=8;s.counts.length=9
  extend(s);if(pending==='ending')cross(s,0);else startAct(s)
  assert.equal(s.phase,9);assert.equal(s.counts[9],1)
  chooseFate(s,1);simulate(s,300);assert(s.a.every(Number.isFinite))
 }
}
new Function('assert','require','window',model+';('+verify+')()')(assert,require,{})
