'use strict'
const assert=require('node:assert/strict')
function pilot(T,s) {
  let n=0
  while(!T.score(s)){
    const path=T.route(s,T.trace(s).p)
    assert.notEqual(path,null)
    for(const c of path){
      assert(T.act(s,'add-'+c))
      n++
    }
    assert(T.act(s,'run'))
    n++
  }
  return n
}
module.exports=pilot
if(require.main===module){
  global.window={}
  require('../rover.js')
  const T=window.Rover
  for(let d=0;d<10;d++){
    const maps=new Set()
    let moves=0,min=Infinity,max=0
    for(let i=0;i<100;i++){
      const s=T.create(i,d,i%4)
      assert.deepEqual(s,T.create(i,d,i%4))
      maps.add(JSON.stringify([s.map,s.beacons]))
      assert(!T.act(s,'run'))
      assert(!T.act(s,'add-3'))
      assert(!T.act(s,'add-P'))
      if(i<3){
        const copy=JSON.parse(JSON.stringify(s))
        assert(T.act(copy,'hint'))
        assert(T.act(copy,'add-L'))
        assert(T.act(copy,'add-R'))
        if(d){
          assert(T.act(copy,'add-2'))
          assert.equal(T.trace(copy).raw,'LRLR')
          assert(T.act(copy,'add-3'))
          assert.equal(T.trace(copy).raw,'LRLRRLR')
        }
        assert(T.act(copy,'undo'))
        assert(T.act(copy,'clear'))
        assert.equal(T.trace(copy).cost,2)
        while(!T.score(copy)){
          const html=T.view(copy)
          assert(!/NaN|undefined/.test(html))
          const path=T.route(copy,T.trace(copy).p)
          const a=path?'add-'+path[0]:'run'
          assert(html.includes('mission-'+a+'" class="'))
          assert(T.act(copy,a))
        }
        assert(T.score(copy)>=1)
      }
      const m=pilot(T,s);moves+=m;min=Math.min(min,m);max=Math.max(max,m)
      assert.equal(T.score(s),3)
      assert(!T.act(s,'run'))
      assert(!T.act(s,'clear'))
      assert(!/NaN|undefined/.test(T.view(s)))
    }
    console.log(d,maps.size,min,max,moves/100)
  }
}
