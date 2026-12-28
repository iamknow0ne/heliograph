const assert=require('node:assert/strict')
function pilot(O,s) {
  let n=0
  while(!O.score(s)){
    const tags=O.view(s).match(/<button[^>]*>/g).filter(t=>!t.includes('disabled'))
    const best=tags.map(t=>{
      const a=t.match(/data-act="mission-([^"]+)"/)[1]
      const num=k=>Number(t.match(new RegExp('data-'+k+'="(\\d+)"'))?.[1]||0)
      let value=(num('hit')+Math.min(num('guard'),Math.max(0,8-s.guard))*.65)/num('cost')
      if(a==='end')value=-1
      if(a==='r3')value=100
      if(a[0]==='p'&&num('hit')>=s.life)value=100
      return {a,value}
    }).sort((a,b)=>b.value-a.value)[0]
    assert.ok(best&&O.act(s,best.a))
    assert.ok(++n<250)
  }
  return n
}
module.exports=pilot
if(require.main===module){
  global.window={}
  require('../orbits.js')
  const O=window.Orbits
  for(let d=0;d<=9;d++){
    let sum=0,min=999,max=0,stars=0
    for(let i=0;i<100;i++){
      const s=O.create(65787*i+12,d,i%4)
      assert.deepEqual(s,O.create(65787*i+12,d,i%4))
      const start=JSON.stringify(s)
      assert.equal(O.act(s,'p0'),false)
      assert.equal(start,JSON.stringify(s))
      if(!i){
        const demo=JSON.parse(start)
        assert(O.view(demo).includes('mission-d0'))
        assert(O.act(demo,'d0'))
        for(const width of [295,390,610]){
          const cols=width<=425?2:4
          assert((width-7*(cols-1))/cols>=92)
          assert((width-14)/3>=90)
        }
        assert(!/NaN|undefined/.test(O.view(demo)))
        demo.hp=1;demo.foe=7;demo.guard=0;demo.energy=1
        assert(O.act(demo,'end'))
        assert.equal(demo.loss,1)
        assert.equal(demo.hp,demo.cap)
        pilot(O,demo)
        assert(O.score(demo)<=2)
      }
      const n=pilot(O,s)
      if(!i){
        const copy=JSON.parse(start)
        O.act(copy,'d0')
        const resume=JSON.parse(JSON.stringify(copy))
        assert.equal(1+pilot(O,resume),1+pilot(O,copy))
        assert.deepEqual(resume,copy)
      }
      assert.equal(O.act(s,'p0'),false)
      assert.ok([1,2,3].includes(O.score(s)))
      sum+=n;min=Math.min(n,min);max=Math.max(n,max);stars+=O.score(s)
    }
    console.log(d,min,sum/100,max,stars/100)
  }
}
