'use strict'
const assert=require('node:assert/strict')
const model=['prism','megastructures'].map(n=>require('node:fs').readFileSync(__dirname+'/../'+n+'.js','utf8')).join('\n;')
const window={}
new Function('window',model)(window)
const M=window.Monuments
const gl=new Proxy({
 getShaderParameter:()=>true,getProgramParameter:()=>true,
 bufferData:(_,data)=>assert(data.every(Number.isFinite)),
 drawArraysInstanced:(m,i,n,count)=>assert(Number.isInteger(count)),
 drawArrays:(m,i,count)=>assert(Number.isInteger(count))
},{get:(obj,key)=>key in obj?obj[key]:()=>{}})
const draw=window.Prism({getContext:()=>gl,height:720})
const b={index:10,sunseed:231,owned:true,war:false}
const s={navy:{galaxy:{routes:[{},{}]}}}
const l={galaxies:[{name:'Rive',level:3,mode:0}],focus:0,stock:[12,10,89,500,0,1e72],works:[]}
const capture=paint=>{
 const out=[]
 paint(new Proxy({},{get:(_,key)=>(...args)=>{assert(args.flat().every(v=>typeof v!=='number'||Number.isFinite(v)));out.push([key,...args])}}))
 return out
}
function chart(w,h,t=32,reduced=false,zoom=1){
 const before=JSON.stringify(s)
 const data=M.scene(s,w,h,.38,.32,t,reduced,zoom)
 const pins=draw(data.basis,t,data.layers)
 assert.equal(JSON.stringify(s),before)
 assert(pins.every(p=>p.p.every(Number.isFinite)&&p.level===3&&p.radius>0))
 return pins
}
assert.equal(capture(a=>M.orbit(a,s,b,0,false,1)).length,0)
s.legacy=l
const first=chart(360,640)
assert.equal(first.length,4)
assert.equal(first.filter(p=>p.key.startsWith('frontier-')).length,3)
for(const kind of [0,1,2]){
 const item={kind,system:10,level:0,progress:.1}
 l.works.push(item)
 const render=(time,reduced=false,d=1,field=b)=>capture(a=>M.orbit(a,s,field,time,reduced,d))
 const early=render(17)
 assert(early.length>0)
 for(const lv of [0,1,2,3,4,5]){
  item.level=lv
  item.progress=lv===5?0:.53
  for(const detail of [0,.5,1]){
   const layers=[{scale:.54,level:3,alpha:1,paint:a=>M.orbit(a,s,b,19,false,detail)}]
   draw(M.scene(s,390,844,0,.32,19,false).basis,19,layers)
  }
 }
 assert.notDeepEqual(early,render(17))
 assert.notDeepEqual(render(12),render(16))
 assert.notDeepEqual(render(12),render(12,false,1,{...b,war:true}))
 assert.deepEqual(render(12,true),render(16,true))
 assert.equal(render(12,false,1,{...b,index:8}).length,0)
}
for(let j=1;j<16;j++)l.galaxies.push({name:'Île '+j,level:j*2,mode:j%3})
for(const focus of [0,4,10,15]){
 l.focus=focus
 const pins=chart(844,390)
 assert(pins.some(p=>p.key==='galaxy-'+focus&&p.p.every(v=>v===0)))
 assert.equal(pins.filter(p=>p.key.startsWith('monument-')).length,3)
 assert.equal(pins.filter(p=>p.key.startsWith('frontier-')).length,1)
 assert.equal(new Set(pins.map(p=>p.key)).size,pins.length)
 if(focus)assert(pins.some(p=>p.key==='galaxy-'+(focus-1)))
 if(focus<15)assert(pins.some(p=>p.key==='galaxy-'+(focus+1)))
}
// A completed traversal has no phantom thirteenth frontier. Former
// colonies keep their geometry after the active work list is cleared.
l.galaxies.length=12
l.galaxies[0].sites=[[10,1,4],[10,2,2]]
l.focus=0
l.works=[]
window.Legacy={skies:Array(12)}
const full=chart(390,844)
assert.equal(full.length,12)
assert(full.every(p=>p.key.startsWith('galaxy-')))
assert(capture(a=>M.orbit(a,s,b,18,false,1)).length>0)
const still=t=>capture(M.scene(s,375,670,.39,.61,t,true).layers[0].paint)
assert.deepEqual(still(21),still(277))
chart(320,400,0,true,.46)
chart(1920,1080,1800,false,4.6)
console.log('Orbital construction, blockade, stock signals, prestige network, reduced motion and finite Prism geometry passed')
