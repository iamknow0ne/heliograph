const assert=require('node:assert/strict')
const model=require('fs').readFileSync(__dirname+'/universe.js','utf8')
function verify(){
for(let path=0;path<3;path++){
 let s=begin({},path+42),marks=[],n=0;
 for(;n<10000;n++){
  if(s.phase===1&&s.time<30)assert(s.heat<=100)
  if(path===1||s.phase===0||!(n%4))fire(s)
  if(s.phase>=2)for(let k=0;k<labs.length;k++)research(s,k)
  if(s.phase>=6&&routes(s)<6)dispatch(s,[0,5,3,6,2,1][routes(s)])
  if(path===2)for(let i=0;i<8;i++)if(gameReady(s,i))collectGame(s,i,2)
  if(ready(s)){
   marks.push(Math.round(s.time));jump(s)
   if(s.pending==='ending')break
   if(['voice','city'].includes(s.pending))decision(s,path%2)
   assert(s.draft.length===3)
   select(s,s.draft[0])
  }
  for(let i=s.phase;i>=0;i--)if(s.counts[i]<27&&priceOf(s,i)<needs(s)[0]*.15)buyUnit(s,i)
  simulate(s,.5)
 }
 console.log(path,marks,s.a.map(Math.floor))
 assert.equal(s.pending,'ending')
 chapterEnd(s,path);assert.equal(s.wins,1)
 beyond(s);simulate(s,28800);assert(ready(s));jump(s);assert.equal(s.depth,2)
 const next=rebirth(s);invest(next,4);assert.equal(next.rank[4],1);assert.equal(next.reroll,2)
 assert.equal(next.endings[0],path)
}
let s=begin();s.a[0]=1e26;for(let i=0;i<4;i++){s.a[1]=1000;s.a[2]=1000;jump(s);decision(s,0);select(s,s.draft[0]);allocate(s,0,80);assert(kept(s)>=20)}
}
new Function('assert',model+';('+verify+')()')(assert)
