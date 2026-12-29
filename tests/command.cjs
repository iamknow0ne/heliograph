const assert=require('node:assert/strict')
const model=['universe','sectors','horizon','voyage','phare','lignee','recit','annales','expansion','observatory','deepspace','prism','habitat','orders'].map(x=>require('node:fs').readFileSync(__dirname+'/../'+x+'.js','utf8')).join('\n;')
const stubs=` const P=window.Phare,X=window.Expansion,fmt=String,save=()=>{},render=()=>{},tone=()=>{}
 let pulse=0
`
function verify(){
 const {execute,menu}=window.Orders
 const s=begin({},927)
 assert.equal(tenderCount(s),0)
 assert(!tenderOrder(s,[0],0))
 credit(s,48);buyUnit(s,0)
 const base=gross(s)
 assert(tenderOrder(s,[0],1))
 assert(!tenderOrder(s,[0],2))
 simulate(s,2.9)
 assert.equal(gross(s),base)
 simulate(s,.2)
 assert.equal(gross(s),1.24*base)
 assert.equal(tenderBoost(extend(JSON.parse(JSON.stringify(s))),1),1.24)
 const gl=new Proxy({
  getShaderParameter:()=>true,getProgramParameter:()=>true,
  bufferData:(_,data)=>assert(data.every(Number.isFinite)),
  drawArraysInstanced:(m,i,n,count)=>assert(Number.isInteger(count)),
  drawArrays:(m,i,count)=>assert(Number.isInteger(count))
 },{get:(o,k)=>k in o?o[k]:()=>{}})
 const draw=window.Prism({getContext:()=>gl,height:720})
 const pilot=begin({wins:1,endings:[4]},53)
 resumeVoyage(pilot);pilot.core.generations=3;pilot.horizon.sites[0]=firstSite()
 assert(tenderOrder(pilot,[0,1,2],3))
 simulate(pilot,4);assert.equal(tenderBoost(pilot,3),1.48)
 const ctx={pick:{key:'plot-7'},ground:true,units:[],level:1}
 assert(execute(pilot,'place-2',ctx));assert.equal(land(pilot)[7],2)
 assert(!execute(pilot,'place-2',ctx));assert.equal(land(pilot)[7],2)
 let seen=0
 for(const state of [s,pilot]){
  for(const level of state===s?[0]:[0,1,3,4,5,6,'ground']){
   const paint=a=>{
    if(level==='ground')window.Habitat.site(a,state,10,'plot-7','')
    else if(level===0)window.Habitat.station(a,state,10,v=>window.ObservatoryModels(v,state,10,0),[0])
    else if(level===1)window.ObservatoryModels(a,state,10,1)
    else window.DeepSpaceModels(a,state,10,level)
   }
   const picks=draw({focal:[1.6,2.84]},10,[{level,alpha:1,scale:1,paint}]).filter(p=>p.key)
   assert(picks.length>0)
   if(level==='ground')assert.equal(picks.length,25)
   for(const pick of picks){
    const text=JSON.stringify(menu(state,{level,ground:level==='ground',units:[],pick}))
    assert(!/NaN|undefined|Infinity/.test(text),text)
    seen++
   }
  }
 }
 console.log('Verified',seen,'selectable targets, drone travel, save, bonuses and 3D construction')
}
new Function('assert','require','window',model+';'+stubs+';('+verify+')()')(assert,require,{})
