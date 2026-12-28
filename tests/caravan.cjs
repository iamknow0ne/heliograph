const assert = require('node:assert/strict');
function pilot(Caravan,s) {
  let n=0;
  function play(action) {
    if(++n>130 || !Caravan.act(s,action)) throw new Error('Failed action '+action+' '+JSON.stringify(s));
  }
  while(Caravan.score(s)===null) {
    if(s.event){play('no');continue;}
    const j=s.jobs[0];
    const missing=j.need.findIndex((v,i)=>s.cargo[i]<v);
    if(missing!==-1) {
      if(s.cargo.reduce((a,b)=>a+b,0)===s.hold) play('sell'+s.cargo.findIndex((x,k)=>x>j.need[k]));
      else play(s.cash>=s.ports[s.at].price[missing]?'buy'+missing:'rescue');
      continue;
    }
    if(j.port===s.at) {play('give0');continue;}
    // Dijkstra, minimizing fuel first and jumps second.
    const dist=s.ports.map(()=>Infinity),via=[],todo=new Set(s.ports.map((_,k)=>k));
    dist[j.port]=0;
    while(todo.size) {
      const i=[...todo].sort((a,b)=>dist[a]-dist[b])[0];
      todo.delete(i);
      s.edges.forEach(([a,b],k)=>{
        if(i!==a&&i!==b) return;
        const u=i===a?b:a;
        const cost=dist[i]+(s.storm.includes(k)&&s.ship!=='shield'?31:11);
        if(dist[u]>cost) {dist[u]=cost;via[u]=i;}
      });
    }
    const next=via[s.at],cost=(dist[s.at]-dist[next]-1)/10;
    if(s.fuel<cost) play(s.cash>=(s.tank-s.fuel)*s.ports[s.at].gas?'fuel':'rescue');
    else play('go'+next);
  }
  return n;
}
module.exports=pilot;
if(require.main===module) {
  global.window={};
  require('../caravan.js');
  const C=window.Caravan;
  for(let d=0;d<10;d++){
    const counts=[],stars=[0,0,0,0];
    for(let i=0;i<200;i++){
      const s=C.create(Math.imul(i,1234567),d,i%4);
      const old=JSON.stringify(s);
      assert.match(C.view(s),/mission-buy0/);
      ['go0','go9','buy9','sell0','give0','fuel','oops'].forEach(a=>assert.equal(C.act(s,a),false));
      assert.equal(JSON.stringify(s),old);
      if(d&&i%3===0) assert(C.act(s,d>=7?'warp':d>=3?'shield':'barge'));
      const copy=JSON.parse(JSON.stringify(s));
      counts.push(pilot(C,s));
      assert.equal(pilot(C,copy),counts.at(-1));assert.deepEqual(s,copy);
      assert(C.score(s)>=1&&C.score(s)<=3);
      stars[C.score(s)]++;
      assert.equal(C.act(s,'buy0'),false);
    }
    console.log(d,Math.min(...counts),counts.reduce((x,y)=>x+y)/counts.length,Math.max(...counts),stars);
  }
}
if(require.main===module){
  const C=window.Caravan;
  const s=C.create(411,9,0);
  assert(C.act(s,'warp'));assert(!C.act(s,'barge'));
  assert(C.act(s,'buy0'));assert(C.act(s,'buy0'));
  assert(C.act(s,'go2'));assert.equal(s.fuel,s.tank-2);
  assert(C.act(s,'give0'));assert.equal(s.tips,14);
  s.cash=0;s.fuel=0;assert(C.act(s,'rescue'));assert.equal(s.rescues,1);assert(!C.act(s,'rescue'));
  for(let event=1;event<=4;event++){
    const a=JSON.parse(JSON.stringify(s));
    a.event=event;a.cargo[1]=1;
    const b=JSON.parse(JSON.stringify(a));
    assert(!C.act(a,'sell1'));assert(C.act(a,'yes'));assert(C.act(b,'no'));assert.notDeepEqual(a,b);
  }
  const t=C.create(111,4,0);
  t.storm=[0];t.fuel=1;
  assert(!C.act(t,'go1'));assert(C.act(t,'shield'));assert(C.act(t,'go1'));assert.equal(t.fuel,0);
  assert(C.act(t,'fuel'));assert.equal(t.fuel,t.tank);
}
