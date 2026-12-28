'use strict';
const canvas=document.querySelector('canvas'),nav=document.querySelector('nav'),main=document.querySelector('main');
const key='hostin.heliograph.1';
c=canvas.getContext('2d',{alpha:false});
let last=Date.now(),previous=0,saved=0,audio,dirty=true;
try{s=JSON.parse(localStorage.getItem(key))}catch{}
if(!s||s.version!==1||!Array.isArray(s.counts))s=fresh();
function save(){
  s.savedAt=last;
  try{localStorage.setItem(key,JSON.stringify(s))}catch{notify('Sauvegarde locale indisponible')}
}
function notify(text){note=text;until=now+3.4}
function beep(f,end,len=.1,gain=.045){
  if(!s.sound)return;
  try{
    audio??=new AudioContext();if(audio.state==='suspended')audio.resume();
    const t=audio.currentTime,osc=audio.createOscillator(),amp=audio.createGain();
    osc.type='triangle';osc.frequency.setValueAtTime(f,t);osc.frequency.exponentialRampToValueAtTime(end,t+len);
    amp.gain.setValueAtTime(gain,t);amp.gain.exponentialRampToValueAtTime(.0001,t+len);
    osc.connect(amp);amp.connect(audio.destination);osc.start(t);osc.stop(t+len)
  }catch{}
}
function resize(){
  let b=getComputedStyle(document.body),ww=innerWidth-parseFloat(b.paddingLeft)-parseFloat(b.paddingRight),hh=innerHeight-parseFloat(b.paddingTop)-parseFloat(b.paddingBottom);
  M=ww/hh<1.09||ww<690;
  W=M?420:1400;H=M?Math.max(782,Math.min(1024,hh*W/ww)):Math.max(760,Math.min(960,hh*W/ww));
  let scale=M?Math.min(ww/W,Math.max(.82,hh/H)):Math.min(ww/W,hh/H);
  let d=Math.min(2,scale*devicePixelRatio);
  canvas.width=Math.ceil(W*d);canvas.height=Math.ceil(H*d);
  canvas.style.width=W*scale+'px';canvas.style.height=H*scale+'px';
  c.setTransform(d,0,0,d,0,0);dirty=true;
}
function shoot(){
  let n=fire(s);
  if(!n)return;
  beep(110+s.heat*1.6,600+s.heat,.14);
  if(s.vent)beep(170,32,.65,.14);
  fx.push({t:now,n:fmt(n),offset:Math.random()*.25-.125});flash=.45;dirty=true
}
function sync(){
  const time=Date.now(),dt=Math.max(0,Math.min((time-last)/1000,8*3600));
  last=time;
  const before=s.money;
  tick(s,dt);
  if(dt>=10&&s.money>before)notify('Hors ligne  ·  +'+fmt(s.money-before)+' ϟ')
}
function action(id){
  sync();dirty=true;
  const n=Number(id.match(/\d+$/)?.[0]);
  if(s.pending&&!targets.some(t=>t.id===id))return;
  if(id==='fire'){shoot();return}
  if(id.startsWith('buy')){
    const prior=series(s),b=buy(s,n,bulk);
    if(!b){notify('Il manque '+Math.ceil(cost(s,n)-s.money).toLocaleString('fr-FR')+' ϟ');beep(80,60);return}
    if(series(s)>prior)notify('Série complète  ·  '+rigs[n][0]+' ×2');
    beep(340+n*90,1600,.19);flash=.4;
  }else if(id==='bulk')bulk=!bulk;
  else if(id==='sound')s.sound=!s.sound;
  else if(id==='advance'){advance(s);beep(65,950,.82,.16)}
  else if(id==='reroll'&&s.reroll){drawCards(s);s.reroll--}
  else if(id.startsWith('pick'))pick(s,n);
  else if(id.startsWith('event')){const m=resolveEvent(s,n);if(m)notify(m)}
  else if(id==='start'){s.timer=210;s.pending=''}
  else if(id==='reset'){s=prestige(s);lens='';bulk=false}
  else if(id==='difficulty')s.difficulty=(s.difficulty+1)%(Math.min(10,s.wins)+1);
  else if(id==='launch'){s.counts[0]=s.rank[2]*3;s.pending=''}
  else if(id.startsWith('rank')&&s.rank[n]<10&&s.shards>s.rank[n]){s.shards-=++s.rank[n]}
  else if(id==='close')lens='';
  else if(id==='abort')lens='reset';
  else if(id.startsWith('relic'))lens='help';
  else if(['help','lab','manual'].includes(id))lens=id;
  if(s.pending||lens)held=false;
  if(!id.startsWith('buy'))beep(380,490);
  save();render()
}
function render(){
  if(s.pending&&s.pending!=='lab')lens='';
  draw();
  const ids=new Set(targets.map(t=>t.id));
  for(let b of [...nav.children])if(!ids.has(b.dataset.id))b.remove();
  for(let t of targets){
    let b=nav.querySelector('[data-id="'+t.id+'"]');
    if(!b){
      b=document.createElement('button');b.dataset.id=t.id;
      b.onpointerenter=()=>hover=t.id;b.onpointerleave=()=>hover='';
      b.onpointerdown=e=>{if(t.id==='fire'&&e.isPrimary){held=true;shoot();b.setPointerCapture(e.pointerId)}};
      b.onclick=e=>{if(t.id!=='fire'||e.detail===0)action(t.id)};
      nav.appendChild(b)
    }
    const coords=[t.x/W,t.y/H,t.w/W,t.h/H].map(n=>n*100+'%');
    const css='left:'+coords[0]+';top:'+coords[1]+';width:'+coords[2]+';height:'+coords[3];
    if(b.dataset.box!==css){b.style.cssText=css;b.dataset.box=css}
    if(b.getAttribute('aria-label')!==t.text)b.setAttribute('aria-label',t.text)
  }
  dirty=false
}
function loop(t){
  if(t-previous>32||dirty){
    now=t/1000;previous=t;sync();
    fx=fx.filter(f=>now-f.t<1.05);flash*=.8;
    if(held&&!s.pending&&!lens)shoot();
    render();if(t-saved>2500){save();saved=t}
  }
  requestAnimationFrame(loop)
}
for(let event of ['pointerup','pointercancel','blur'])window.addEventListener(event,()=>held=false);
window.addEventListener('keydown',e=>{
  if(e.code==='Escape'&&lens)action('close');
  if(e.code==='Space'&&!lens&&!s.pending){e.preventDefault();if(!e.repeat){held=true;shoot()}}
  if(!e.repeat&&e.key>='1'&&e.key<='6'&&!lens&&!s.pending&&+e.key<=s.phase+1)action('buy'+(+e.key-1))
});
window.addEventListener('keyup',e=>{if(e.code==='Space')held=false});
window.addEventListener('resize',resize);
document.addEventListener('visibilitychange',()=>{held=false;sync();save()});
window.addEventListener('pagehide',()=>{sync();save()});
solar=new Image();
solar.onload=async()=>{
  await Promise.all(['16px SG','bold 16px SG','16px Plex','bold 16px Plex'].map(f=>document.fonts.load(f).catch(()=>null)));
  last=s.savedAt;now=performance.now()/1000;sync();resize();
  document.querySelector('#loading').remove();render();requestAnimationFrame(loop)
};
solar.onerror=()=>document.querySelector('#loading').textContent='Illustration indisponible. Recharge la page.';
solar.src='solar.webp';
