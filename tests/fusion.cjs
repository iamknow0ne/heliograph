const assert=require('node:assert/strict');
function pilot(F,s) {
  let n=0;
  while(F.score(s)===null) {
    if(++n>230)throw Error('Athanor stalled');
    if(s.choose){assert(F.act(s,'echo'));continue;}
    // A one-ply player, breaking ties in favor of close pairs.
    let top=-Infinity,move=null;
    for(let i=0;i<22;i++) {
      if(s.plate[i]||s.ice.includes(i))continue;
      const next=JSON.parse(JSON.stringify(s));
      assert(F.act(next,'p'+i));
      const neighbors=[i-1,i+1,i+4,i-4,i+5,i-5].filter(j=>s.plate[j]===s.queue[0]).length;
      const value=next.gain*10+neighbors-(next.overflows-s.overflows)*500;
      if(value>top) {top=value;move='p'+i;}
    }
    assert(F.act(s,move));
  }
  return n;
}
module.exports=pilot;
if(require.main===module){
  global.window={};
  require('../fusion.js');
  const F=window.Fusion;
  for(let d=0;d<10;d++){
    const counts=[],stars=[0,0,0,0];
    for(let i=0;i<80;i++){
      const s=F.create(Math.imul(i,1234567),d,i%4);
      const old=JSON.stringify(s);
      assert.match(F.view(s),/mission-p0/);
      ['p1','p22','p-1','p','store0','prism','oops'].forEach(a=>assert.equal(F.act(s,a),false));
      assert.equal(JSON.stringify(s),old);
      const copy=JSON.parse(old);assert(F.act(copy,'p0'));assert(copy.gain>=6);
      counts.push(pilot(F,s));
      assert(F.score(s)>=1&&F.score(s)<=3);
      stars[F.score(s)]++;
      assert.equal(F.act(s,'p0'),false);
      let moves=0;
      while(F.score(copy)===null){
        const valid=copy.plate.map((_,k)=>k).filter(k=>!copy.plate[k]&&!copy.ice.includes(k));
        const j=(i+17*(++moves))%valid.length;
        assert(F.act(copy,copy.choose?'prism':'p'+valid[j]));
        assert(moves<250);
      }
    }
    console.log(d,Math.min(...counts),counts.reduce((x,y)=>x+y)/counts.length,Math.max(...counts),stars);
  }
}
if(require.main===module){
  const F=window.Fusion;
  const s=F.create(13,9,0);
  s.plate.fill(0);
  // Three concentric reactions at the same hex, using all six directions.
  s.plate[5]=s.plate[6]=1;s.plate[9]=s.plate[11]=2;s.plate[14]=s.plate[15]=3;
  s.kiln=10;s.gate=[];s.ice=[0];s.request=3;
  assert(F.act(s,'p10'));
  assert.equal(s.plate[10],4);assert.deepEqual(s.trail,[2,3,4]);assert.equal(s.ice.length,0);
  assert.equal(s.light,2*(6+9*2+12*3+5)+3);
  assert(s.choose);assert(!F.act(s,'p1'));assert(F.act(s,'prism'));assert(!F.act(s,'mass'));
  assert(F.act(s,'store'));assert(!F.act(s,'store'));assert(F.act(s,'raise'));
  const r=F.create(0,6,0);
  r.plate.fill(0);r.ice=[];r.gate=[0,21];r.plate[21]=r.plate[20]=1;
  assert(F.act(r,'p0'));assert.equal(r.plate[0],2);assert.equal(r.plate[21],0);
  r.plate.fill(7);r.plate[2]=0;r.kiln=2;assert(F.act(r,'p2'));
  assert.equal(r.overflows,1);assert(r.plate.includes(0));
}
