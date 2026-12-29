const assert=require('node:assert/strict')
const model=['universe','sectors','horizon','voyage','phare','lignee','recit','annales','expansion','lignee-view','observatory','deepspace','prism'].map(x=>require('node:fs').readFileSync(__dirname+'/../'+x+'.js','utf8')).join('\n;')
function verify(){
 const G=window.Genes,X=window.Expansion,P=window.Phare
 const run=seed=>{let s=begin({wins:1,endings:[4]},seed);resumeVoyage(s);s.core.generations=3;return s}
 const buy=(s,...ids)=>ids.forEach(i=>assert(G.act(s,'buy-'+i),'buy '+i))
 const variations=new Set()
 for(let n=0;n<128;n++){
  let s=begin({},n)
  assert.deepEqual(s.genes,begin({},n).genes)
  variations.add(JSON.stringify([s.genes.origin,s.genes.climate,s.genes.resonant]))
  assert(!G.act(s,'buy-0'))
  const prev=s.genes;delete s.genes;extend(s);assert.deepEqual(s.genes,prev)
 }
 assert(variations.size>115)
 for(let f=0;f<4;f++){
  const s=run(281),g=s.genes,i=f*7
  assert(!G.act(s,'major-'+f)&&!G.act(s,'buy-'+(i+5)))
  buy(s,i,i+1,i+3,i+2,i+4,f===2?i+6:i+5)
  assert(!G.can(s,f===2?i+5:i+6)&&G.points(s)===3)
  assert(G.act(s,'major-'+f))
  assert(!G.act(s,'major-'+f)&&!G.act(s,'buy-'+i))
  assert.deepEqual(extend(JSON.parse(JSON.stringify(s))).genes,g)
  for(let id=0;id<28;id++){
   window.geneNavigate(s,'view-'+id)
   assert(!/NaN|undefined|Infinity/.test(window.geneView(s)))
  }
  if(f===0){
   s.core.flags[0]=true
   simulate(s,37);assert(g.surge>0);assert(G.raw(s)>=2)
  }
  if(f===1){
   const x=s.expansion;x.active=0;x.delivered[0][0]=x.orders[0][0];x.bin[0]=200
   G.tick(s);assert(g.reused>0)
   x.lvl[0]=2;assert.equal(X.price(x,0),0)
  }
  if(f===2){
   assert.equal(X.programOpen(s.expansion),3)
   s.expansion.lvl=[1,1,1,1];s.expansion.points=3
   assert(X.act(s,'invest-1'));assert.equal(sum(s.expansion.lvl),5)
  }
  if(f===3){
   s.expansion.lvl.fill(1);simulate(s,101);assert.equal(g.bloom,100)
   s.expansion.lvl[0]=4;simulate(s,12);assert(g.bloom<100)
  }
  assert(G.act(s,'mode-1'));assert(G.alternate(s,f))
  if(f===0){
   g.surge=0;g.charge=35;s.core.flags[0]=false;s.core.bank=0;G.tick(s);assert.equal(s.core.bank,15)
  }
  if(f===1){
   const old=g.reused;G.tick(s);assert.equal(old,g.reused)
  }
  if(f===2){
   s.time=40;s.split=[5,5,0];G.tick(s);assert(sum(s.split)>=50&&sum(s.split)<=70)
  }
  if(f===3){
   s.expansion.bin.fill(1000);s.expansion.lvl=[3,0,0,0];s.expansion.auto[0]=true
   simulate(s,1);assert.equal(s.expansion.lvl[0],3)
  }
  assert(G.act(s,'protocol'));assert(!G.uses(s,f))
  assert(G.act(s,'confirm'));assert(!G.act(s,'confirm'))
  assert(!g.picks.length&&g.path===-1&&G.points(s)===10)
  buy(s,i,i+2,i+4,i+6)
 }
 for(let j=0;j<G.pairs.length;j++){
  const {a,b}=G.pairs[j],s=run(221)
  const learn=id=>{
   if(G.has(s,id))return
   if(id%7)learn(id-(id%7===1?1:2))
   buy(s,id)
  }
  learn(a);assert(!G.pair(s,j));learn(b);assert(G.pair(s,j))
  P.act(s,'all');X.act(s,'enable');simulate(s,123)
  assert(X.rates(s).net.every(v=>Number.isFinite(v)&&v>=0))
 }
 const s=run(201)
 buy(s,0,1,7,8)
 assert(G.forge(s)>=2)
 const rate=G.forge(s);s.heat=31;assert.equal(rate,2*G.forge(s))
 const gl=new Proxy({
  getShaderParameter:()=>true,getProgramParameter:()=>true,
  bufferData:(_,data)=>assert(data.every(Number.isFinite)),
  drawArraysInstanced:(m,i,n,count)=>assert(Number.isInteger(count)),
  drawArrays:(m,i,count)=>assert(Number.isInteger(count))
 },{get:(o,k)=>k in o?o[k]:()=>{}})
 const draw=window.Prism({getContext:()=>gl,height:720})
 for(const level of [0,1,3,4,5,6,7,12,23,125]){
  const paint=level<2?window.ObservatoryModels:window.DeepSpaceModels
  const labels=draw({focal:[1.6,2.84]},10,[{level,alpha:1,scale:1,paint:a=>paint(a,s,10,level)}])
  assert(labels.length>0&&labels.every(l=>l.p.every(Number.isFinite)))
 }
 console.log(variations.size,'variations, 4 specializations, 10 synergies, 3D buffers to level 125')
}
new Function('assert','require','window',model+';('+verify+')()')(assert,require,{})
