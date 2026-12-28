'use strict'
const assert = require('node:assert/strict')
function pilot(T,s) {
  let n=0
  function move(a) {assert(T.act(s,a),a);n++}
  while(!T.score(s)){
    if(s.draft.length){move('trait-0');continue}
    let best=-1,slot=-1,pos=-1
    s.hand.forEach((card,k)=>s.used.forEach((v,i)=>{
      if(v!==-1) return
      const e=T.preview(s,i,k)
      const val=e.points+e.hits.reduce((a,h,j)=>a+(h&&s.quests[j].n<s.quests[j].need?1:0),0)
      if(val>best){best=val;slot=k;pos=i}
    }))
    if(slot!==s.choice) move('pick-'+slot)
    move('cell-'+pos)
  }
  return n
}
module.exports=pilot
if(require.main===module) {
  global.window={}
  require('../terra.js')
  const T=window.Terra
  for(let d=0;d<10;d++){
    const bins=[0,0,0,0],naive=[0,0,0,0]
    let total=0,moves=0
    for(let i=0;i<100;i++){
      const s=T.create(i,d,0),b=T.create(i,d,0)
      assert.deepEqual(s,b)
      assert.equal(T.act(s,'cell-555'),false)
      assert.equal(T.score(s),null)
      if(i<3) {
        for(const width of [295,390,610]){
          const html=T.view(s)
          assert(html.includes('mission-cell-0'))
          assert(!/NaN|undefined/.test(html))
          assert.equal((html.match(/mission-cell-/g)||[]).length,s.size*s.size)
          assert((Math.min(width,450)-(s.size-1)*3)/s.size>=44)
        }
      }
      moves+=pilot(T,s);bins[T.score(s)]++;total+=s.points/s.goal
      assert.equal(T.act(s,'cell-0'),false)
      assert.equal(T.act(s,'trait-0'),false)
      assert(!/NaN|undefined/.test(T.view(s)))
      while(!T.score(b)){
        if(i===0) assert(!/NaN|undefined/.test(T.view(b)))
        assert(T.act(b,b.draft.length?'trait-0':'cell-'+b.turn))
        if(i===0) {
          const copy=JSON.parse(JSON.stringify(b))
          const dup=JSON.parse(JSON.stringify(b))
          pilot(T,copy);pilot(T,dup);assert.deepEqual(copy,dup)
        }
      }
      naive[T.score(b)]++
    }
    console.log(d,bins,naive,total.toFixed(1),moves/100)
  }
}
