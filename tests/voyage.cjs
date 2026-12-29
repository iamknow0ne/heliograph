const assert=require('node:assert/strict')
const model=['universe','sectors','horizon','voyage','phare','lignee','recit','terra','caravan','orbits','strata','rover','envoy','fusion','voyage-view'].map(x=>require('node:fs').readFileSync(__dirname+'/../'+x+'.js','utf8')).join('\n;')
function verify(){
 const btn=(a,t)=>'<button data-act="'+a+'">'+t+'</button>',row=(a,b)=>a+b,opt=(a,b,c)=>btn(a,b+c),fmt=String
 const load=x=>extend(JSON.parse(JSON.stringify(x)))
 const pilots=V.worlds.map(w=>require('./'+w[0].toLowerCase()+'.cjs'))
 let s=begin({wins:1,endings:[3]},123)
 delete s.voyage;s=load(s);assert(canSail(s));resumeVoyage(s)
 assert(V.free(s)&&s.voyage.n===0)
 for(let p=0;p<=17;p++){
  const z=begin({},123);z.phase=p
  assert.equal(V.limit(z),p<2?0:1+Math.floor((p-2)/3))
 }
 let start=begin({},42);start.phase=2
 assert(V.act(start,'sail-0'));simulate(start,7200)
 assert(start.voyage.money>=7200)
 assert.deepEqual(load(start).voyage,start.voyage)
 const maps=new Set()
 for(const seed of [73,286,62409,9876]){
  s=begin({wins:1,endings:[3]},seed);resumeVoyage(s)
  let cmds=0,count=0,byMode=V.worlds.map(()=>0),history=[]
  const act=c=>{assert(V.act(s,c),c+' at '+s.voyage.n);cmds++}
  function view(){
   const html=bridge(s)+seaHUD()
   assert(!/NaN|undefined|Infinity/.test(html),html.slice(0,800))
  }
  while(s.voyage.n<161){
   const v=s.voyage,n=v.n
   if(n===160){
    console.log(JSON.stringify({seed,escales:n,missions:v.counts,inputs:byMode,actions:v.steps,nav:cmds-v.steps,stars:v.stars,bytes:JSON.stringify(s).length}))
    assert.equal(V.sea(v),20)
   }
   view()
   if(n>=8&&n%8===0&&seed===9876){act('vow-1');if(v.lumens>v.beacons[1])act('beacon-1')}
   if(!V.ready(v))act('answer-'+(n%2))
   if(seed===9876){
    if(n===16)act('bet-2')
    if(n===24)act('hire-0')
    if(n===40)act('loan')
    if(n===49)act('flip-0')
    if(n===56)act('dual')
    if(n===72)act('chord-0')
    if(n===80)act('smuggle-2')
    if(n===113)act('hold-0')
    if(n===114)act('clone-1')
   }
   deck='ship';view();deck='book';view();deck='map'
   if(!v.job){
    if(v.money>=V.prices(v)[0]&&n%3===0)act('gear')
    if(v.money>=V.prices(v)[1]&&n%4===1)act('drive')
    const options=V.routesFor(v)
    assert.deepEqual(options,V.routesFor(load(s).voyage))
    act('sail-'+(V.code(v,140)%options.length))
   }
   while(v.job){
    view()
    const {r,state}=v.job,k=r.k,T=V.moduleFor(k)
    history.push(r.seed)
    const size=pilots[k]({...T,act(m,a){if(m!==state)return T.act(m,a);act('move-'+a);return true}},state)
    byMode[k]+=size;count++
   }
   view();assert(v.prize)
   act('place-'+(n%8))
   if(v.ritual){
    view();act('link-1');act('undo');assert.equal(v.ritual.pts,v.beacons[2])
    for(let i=0;i<8;i++)act('link-'+i)
    if(v.n>=128)act('tide-'+v.n%6)
    if(v.n===160)act('law-2')
    view();act('take-'+(n%3))
   }
   assert(Number.isFinite(v.money)&&v.pearls>=0)
   assert(JSON.stringify(s).length<50000)
   s=load(s)
  }
  assert(s.voyage.counts.every(Boolean));maps.add(history.join(','))
  assert.equal(rebirth(s).voyage.record,161)
 }
 assert.equal(maps.size,4)
 const x=begin({wins:1,endings:[4]},2)
 resumeVoyage(x);x.voyage.n=1000000;simulate(x,1)
 assert(!waves(x.voyage,x.voyage.money).includes('Infinity'))
}
new Function('assert','require','window',model+';'+verify.toString().slice(verify.toString().indexOf('{')+1,-1))(assert,require,{})
