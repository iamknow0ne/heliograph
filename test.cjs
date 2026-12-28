const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(__dirname + '/economy.js', 'utf8');
vm.runInNewContext(source + '\n(' + test.toString() + ')()', { assert, console });

function test() {
  let seed = 25;
  Math.random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  let run = fresh();
  assert.equal(buy(run,0),0);
  for (let i=0; i<30 && !run.vent; i++) {
    fire(run);
    tick(run,.16);
  }
  assert(run.vent > 0);
  assert.equal(fire(run),0);
  tick(run,4);
  assert.equal(run.vent,0);
  assert(buy(run,0)>0);
  assert.equal(buy(run,1),0);
  const loaded = JSON.parse(JSON.stringify(run));
  tick(loaded,100);
  assert(Math.abs(loaded.money-run.money-100)<1e-8);
  loaded.phase=5;loaded.timer=1;
  tick(loaded,300);
  assert.equal(loaded.pending,'loss');
  const next=prestige(loaded);
  assert.equal(next.shards,5);
  assert.equal(next.cycles,2);
  assert.equal(next.phase,0);
  let wins=0;
  for(let n=0;n<100;n++){
    let state=fresh();
    state.active=true;
    for(let i=0;i<20000;i++){
      tick(state,.25);
      if(i%2===0&&state.heat<90)fire(state);
      if(state.money>=goal(state)){
        advance(state);
        if(state.pending==='win')break;
        if(state.phase===3)drawCards(state);
        assert.equal(new Set(state.choices).size,3);
        assert(state.choices.every(id=>relics[id]&&!state.relic.includes(id)));
        pick(state,state.choices[0]);
        if(state.pending==='event')resolveEvent(state,n%2);
        if(state.pending==='warning'){state.pending='';state.timer=210}
      }
      if(state.pending==='loss')break;
      for(let j=state.phase;j>=0;j--){
        if(state.money>=cost(state,j)&&cost(state,j)/rate(state,j)/power(state)<(goal(state)-state.money)/(1+output(state))){
          buy(state,j);break
        }
      }
      assert(Number.isFinite(state.money)&&state.money>=0);
    }
    assert(['win','loss'].includes(state.pending));
    assert.equal(state.relic.length,5);
    assert.equal(new Set(state.seen).size,2);
    if(state.pending==='win')wins++;
    assert(prestige(state).shards>=5);
  }
  assert(wins>0);
  console.log('100 cycles terminés, '+wins+' victoires.');
}
