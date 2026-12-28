'use strict'
const assert=require('node:assert/strict')
const mismatch=(p,q)=>(p.a[q.key]===q.value)===q.neg
const wrong=(p,clues)=>clues.filter(q=>mismatch(p,q)).length
// A solver that only reads the revealed testimony and chooses the most diverse topic.
function pilot(E,s){
  let n=0
  while(!E.score(s)){
    let a
    if(s.phase==='report')a='next'
    else if(s.phase==='judge')a='j'+s.clues.findIndex(q=>!q.cleared&&mismatch(s.people[s.focus],q))
    else{
      const open=s.clues.filter(q=>q.open)
      const left=s.clues.length-open.length
      const candidates=s.people.filter((p,i)=>{
        const m=wrong(p,open)
        return !s.dismissed.includes(i)&&m<=s.k&&m+left>=s.k
      })
      assert.ok(candidates.length>0)
      if(open.length<2||candidates.length>1){
        const themes=s.clues.map(q=>q.open?-1:new Set(candidates.map(p=>p.a[q.key])).size)
        a='q'+themes.indexOf(Math.max(...themes))
      } else {
        const i=s.people.indexOf(candidates[0])
        a=s.focus===i?'send':'p'+i
      }
    }
    assert(E.act(s,a),a)
    assert(++n<=100)
  }
  return n
}
module.exports=pilot
if(require.main===module){
  global.window={}
  require('../envoy.js')
  const E=window.Envoy
  for(let d=0;d<10;d++){
    let moves=0,cases=0
    for(let i=0;i<500;i++){
      const s=E.create(i*7603,d,i%4)
      assert.deepEqual(E.create(i*7603,d,i%4),s)
      const control=JSON.stringify(s)
      assert.equal(E.act(s,'send'),false)
      assert.equal(E.act(s,'q9'),false)
      assert.equal(JSON.stringify(s),control)
      moves+=pilot(E,s)
      assert.equal(E.score(s),3)
      assert.equal(E.act(s,'next'),false)
      const b=JSON.parse(control)
      while(!E.score(b)){
        cases++
        assert.equal(b.people.filter(p=>wrong(p,b.clues)===b.k).length,1)
        assert.equal(wrong(b.people[b.target],b.clues),b.k)
        assert.ok(b.clues.every(q=>q.name))
        if(!i){
          const html=E.view(b)
          assert(!/NaN|undefined/.test(html))
          assert(html.includes('mission-q0'))
          for(const width of [295,390,610]){
            const columns=b.people.length===4?4:3
            assert((width-5*(columns-1))/columns>=68)
            assert((width-10)/(width>=480?3:2)>=140)
          }
        }
        for(let j=0;j<b.clues.length;j++)assert(E.act(b,'q'+j))
        for(let j=0;j<b.people.length;j++){
          if(j===b.target)continue
          assert(E.act(b,'p'+j))
          assert(E.act(b,'send'))
        }
        assert(E.act(b,'p'+b.target))
        assert(E.act(b,'send'))
        for(let j=0;b.phase==='judge';j++)assert(E.act(b,'j'+j))
        assert(E.act(b,'next'))
      }
      assert.equal(E.score(b),1)
    }
    console.log(d,cases,moves/500)
  }
}
