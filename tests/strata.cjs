const assert=require('node:assert/strict')
module.exports=function pilot(T,m){
 let steps=0
 while(!T.score(m)){
  if(m.fuel<=0)assert(T.act(m,'down'))
  else{
   const moves=Array.from(T.view(m).matchAll(/data-act="mission-dig(\d+)"  aria/g),a=>+a[1])
   if(m.echo&&moves.length>=4&&!m.survey.length)assert(T.act(m,'scan'))
   else {
    let n=m.survey.find(i=>m.ore[i]===1)??m.survey.find(i=>m.ore[i]===2)??moves.at(-1)
    assert(T.act(m,'dig'+n))
   }
  }
  assert(++steps<200)
 }
 return steps
}
