const assert=require('node:assert/strict')
const model=['universe','sectors','horizon','voyage','phare','lignee','recit','annales','expansion','observatory','deepspace','prism','habitat','orders','armada','hulls','supernova','battlefield'].map(x=>require('node:fs').readFileSync(__dirname+'/../'+x+'.js','utf8')).join('\n;')
const stubs=` const P=window.Phare,X=window.Expansion,fmt=String,save=()=>{},render=()=>{},tone=()=>{}
 let pulse=0
`
function verify(){
 const {Armada:A,Sectors:S,Battlefield:F}=window
 const gl=new Proxy({
  getShaderParameter:()=>true,getProgramParameter:()=>true,
  bufferData:(_,data)=>assert(data.every(Number.isFinite)),
  drawArraysInstanced:(m,i,n,count)=>assert(Number.isInteger(count)),
  drawArrays:(m,i,count)=>assert(Number.isInteger(count))
 },{get:(o,k)=>k in o?o[k]:()=>{}})
 const draw=window.Prism({getContext:()=>gl,height:720})
 const b=A.create({drill:true})
 const ids=A.ships(b,0).map(u=>u.id)
 assert(A.build(b,1)&&A.cancel(b,0)&&b.credits===166)
 assert(A.build(b,3)&&A.build(b,2)&&!A.build(b,1))
 assert(A.command(b,[2],'move',b.relays[0]))
 assert(A.command(b,[3],'attack',null,7))
 assert(A.command(b,[3],'move',b.relays[1],0,true))
 assert.equal(A.byId(b,3).queue.length,1)
 assert(!A.command(b,[6],'move',b.relays[1]))
 assert(!A.command(b,ids,'attack',null,2))
 A.update(b,.2);assert.equal(b.time,0);A.toggle(b)
 assert(A.ability(b,'pulse',A.byId(b,7))&&!A.ability(b,'pulse',A.byId(b,7)))
 const copy=JSON.parse(JSON.stringify(b))
 const v={x:.15,z:-.05,zoom:1.13,clock:1,selected:ids,mode:'move',hover:2}
 const cameras=[[1250,520],[390,658],[945,370]].map(([w,h])=>F.camera(w,h,v))
 for(const cam of cameras)for(const unit of b.units){
  const pos=cam.project(unit),p=cam.ground(pos.x,pos.y)
  assert(Math.hypot(unit.x-p.x,unit.z-p.z)<1e-6)
 }
 let boom=false,relay=false
 for(let i=0;i<80;i++){
  A.update(b,.2);A.update(copy,.12);A.update(copy,.08)
  if(b.events.some(e=>e.kind==='boom'))boom=true
  if(A.income(b)>2.3)relay=true
  if(i%3===0)for(const c of cameras){
   draw(c,b.time,[{level:0,scale:c.scale,offset:c.offset,alpha:1,paint:a=>F.paint(a,b,v,i%2===0)}])
  }
 }
 assert.equal(b.built,2);assert(boom);assert(relay)
 assert.deepEqual(copy.units,b.units)
 const s=begin({wins:1,endings:[4]},53);resumeVoyage(s)
 const m=S.init(s);assert(S.act(s,'n1'))
 const first=S.deploy(s)
 assert(first&&!S.delegate(s)&&!S.act(s,'shot'))
 assert(S.act(s,'handoff'))
 assert(S.act(s,'shot'));assert(!S.settle(s,first))
 const loss=S.deploy(s)
 A.toggle(loss);A.base(loss).hp=0;A.update(loss,.05)
 assert.equal(loss.state,'lost');assert(S.settle(s,loss))
 assert(m.mode==='rescue'&&S.act(s,'recover'))
 let battles=0,losses=0,steps=0
 const goal=m.cleared+8
 while(m.cleared<goal){
  assert(++steps<200,m.mode)
  if(m.mode!=='fight'){assert(S.delegate(s),m.mode);continue}
  const a=S.deploy(s);battles++
  assert(a===S.deploy(s));A.toggle(a)
  for(let n=0;n<600&&!A.ended(a);n++){
   if(n%4===0){
    const team=A.ships(a,0)
    A.build(a,team.some(u=>u.kind===3)?(n%8?2:1):3)
    const foes=A.ships(a,1)
    if(a.time>3)A.ability(a,'shield')
    if(a.time>2)A.ability(a,'pulse',foes[Math.floor(foes.length/2)])
    if(n%20===0)A.command(a,team.map(u=>u.id),'sweep',{x:1.52,z:0})
   }
   A.update(a,.25)
  }
  assert(A.ended(a));assert(S.settle(s,a));assert(!S.settle(s,a))
  if(a.state==='lost')losses++
  else assert.equal(m.wing.length,A.ships(a,0).length)
 }
 console.log('8 sectors cleared,',battles,'battles,',losses,'rescues. Verified command queue, handoff, saves, rendering, relays and fleet carryover.')
}
new Function('assert','require','window',model+';'+stubs+';('+verify+')()')(assert,require,{})
