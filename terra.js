/* Héliographe · Biosphères / un tour = une greffe. */
(function () {
'use strict'
const soils = ['lagon','prairie','crête']
const life = [
  ['Corail',0,1,'#ffb08d'], ['Saule',1,2,'#aff38c'], ['Prisme',2,0,'#e4b3ff'],
  ['Méduse',0,2,'#94ecfb'], ['Amanite',1,3,'#ffafcc'], ['Phénix',2,4,'#ffe473']
]
const traits = [
  ['Rhizomes','+2 par voisin identique.',e=>2*e.same],
  ['Pionniers','+4 sans aucun voisin.',e=>e.n===0?4:0],
  ['Canopée','+4 avec au moins deux voisins.',e=>e.n>=2?4:0],
  ['Endémisme','+2 sur le sol préféré.',e=>2*e.fit],
  ['Métissage','+2 par espèce voisine différente de la vôtre.',e=>2*(e.kinds-Number(e.same>0))],
  ['Lisière','+3 en bord de carte.',e=>3*e.edge],
  ['Symbiose','+3 par allié adjacent.',e=>3*e.ally],
  ['Acclimatation','+3 hors du sol préféré.',e=>3*(1-e.fit)],
  ['Refuge','+6 au contact de trois espèces distinctes.',e=>e.kinds>=3?6:0]
]
const tasks = [
  ['Sols préférés',e=>e.fit,.64],
  ['Greffes avec allié',e=>e.ally>0,.44],
  ['Greffes en bordure occupée',e=>e.edge && e.n>0,.4],
  ['Greffes sans voisin',e=>!e.n,.29],
  ['Greffes avec deux espèces voisines',e=>e.kinds>=2,.33],
  ['Greffes avec voisin identique',e=>e.same>0,.42]
]
function draw(s,n) {
  let x = s.rng = (s.rng+0x6d2b79f5)>>>0
  x = Math.imul(x^x>>>15,x|1)
  x ^= x+Math.imul(x^x>>>7,x|61)
  return Math.floor(((x^x>>>14)>>>0)/4294967296*n)
}
function take(s,bag) {return bag.splice(draw(s,bag.length),1)[0]}
function create(seed,d,boost) {
  const size=d>=5?6:5, count=size*size, pool=3+(d>=3)+(d>=5)+(d>=7)
  const s={rng:seed>>>0,d,size,pool,turn:0,points:boost*6,goal:0,boost,
    used:Array(count).fill(-1),land:[],hand:[],choice:0,perks:[],draft:[],weather:[],
    relics:[],quests:[],last:-1,gain:0}
  const land=Array.from({length:count},(_,i)=>i%3)
  while(land.length) s.land.push(take(s,land))
  const bag=life.slice(0,pool).map((_,i)=>i)
  while(s.hand.length<(d>=3?3:2)) s.hand.push(take(s,bag))
  if(d>=2) {
    for(let i=0;i<count;i+=5) {
      let w=draw(s,d>=8?9:d>=4?6:3)
      if(s.weather.at(-1)===w) w=(w+1)%3
      s.weather.push(w)
    }
  }
  if(d>=6) {
    const places=s.used.map((_,i)=>i)
    for(let j=0;j<5;j++) s.relics.push(take(s,places))
  }
  const questBag=tasks.map((_,i)=>i)
  for(let i=0;i<(d>=9?2:d>=1?1:0);i++) {
    const id=take(s,questBag)
    s.quests.push({id,n:0,need:Math.ceil(count*tasks[id][2])})
  }
  s.goal=Math.round(count*[4.9,6.8,8.2,8.2,7.7,7.8,8.2,8.3,8.6,9.3][d])
  return s
}
function neighbors(s,i) {
  const n=s.size, x=i%n
  return [i-n,i+n,x>0?i-1:-1,x<n-1?i+1:-1].filter(j=>s.used[j]>=0)
}
function preview(s,i,k=s.choice) {
  const species=s.hand[k], near=neighbors(s,i).map(j=>s.used[j])
  const w=s.weather[Math.floor(s.turn/5)], land=s.land[i]
  const e={n:near.length,kinds:new Set(near).size,
    edge:+(i<s.size || i>=s.used.length-s.size || i%s.size===0 || i%s.size===s.size-1),
    same:near.filter(x=>x===species).length,fit:+(land===life[species][1]),
    ally:near.filter(x=>x===life[species][2]).length}
  let points=1+3*e.fit+2*e.ally
  if(w<3 && land===w) points+=3
  if(w>=3 && w<6 && land===w-3) points-=2
  if(w>=6 && life[species][1]===w-6) points+=e.n
  const bloom=s.relics.includes(i) && e.kinds>=2
  if(bloom) points+=6
  for(const p of s.perks) points+=traits[p][2](e)
  const hits=s.quests.map(q=>!!tasks[q.id][1](e))
  for(let j=0;j<hits.length;j++) if(hits[j] && s.quests[j].n===s.quests[j].need-1) points+=s.size*4
  return {points:Math.max(0,points),hits,bloom}
}
function score(s) {
  if(s.turn!==s.used.length) return null
  return 1+Number(s.points>=Math.ceil(s.goal*.68))+Number(s.points>=s.goal)
}
function act(s,action) {
  if(score(s)!==null) return false
  const match=/^(pick|cell|trait)-(\d+)$/.exec(action)
  if(!match) return false
  const [,type,key]=match,i=Number(key)
  if(s.draft.length) {
    if(type!=='trait'||s.draft[i]===undefined) return false
    s.perks.push(s.draft[i])
    s.draft=[]
    return true
  }
  if(type==='pick' && s.hand[i]!==undefined && i!==s.choice) {
    s.choice=i
    return true
  }
  if(type!=='cell'||s.used[i]!==-1) return false
  const {points,hits}=preview(s,i)
  hits.forEach((v,j)=>{if(v) s.quests[j].n++})
  s.gain=points
  s.points+=points
  s.last=i
  s.used[i]=s.hand[s.choice]
  s.turn++
  if(s.turn===s.used.length) return true
  const bag=life.slice(0,s.pool).map((_,j)=>j).filter(j=>!s.hand.includes(j))
  s.hand[s.choice]=take(s,bag)
  if(s.d && s.turn%(s.size===5?9:10)===0) {
    const choices=traits.map((_,j)=>j).filter(j=>!s.perks.includes(j))
    for(let j=0;j<3;j++) s.draft.push(take(s,choices))
  }
  return true
}
const climate=w=>w<3?'Floraison · +3 sur '+soils[w]:w<6?'Gel · −2 sur '+soils[w-3]:
  'Migration · espèces de '+soils[w-6]+' +1 par voisin'
const svg=[
  '<path fill="#237e98" d="M0 26Q8 18 18 25T37 25T60 21V45H0Z"/><path fill="#124462" d="M0 31Q12 25 20 32T40 30T60 28V46H0Z"/><path fill="none" stroke="#92e5ee" stroke-width="1.6" d="M5 22q6-4 12 0t13 0m-9 7q6 4 13 0t14 0m-14-10h8m-30 15h7"/>',
  '<path fill="#2f815f" d="M0 31Q19 27 33 20T60 22V47H0Z"/><path fill="#195742" d="M0 20Q20 21 43 40L0 47Z"/><path fill="#b5ec9a" d="M25 35Q20 22 13 21Q22 21 26 26Q27 14 35 12Q30 19 30 28Q34 24 40 24Q33 28 31 35Z"/><circle fill="#f3e7ae" cx="15" cy="15" r="1.5"/>',
  '<path fill="#9f6946" d="M0 35L16 17L25 25L34 10L55 35Z"/><path fill="#613e38" d="M0 37L16 17L14 35L34 10L28 38Z"/><path fill="#ffd7a3" d="M26 20L34 10L42 20L34 17L31 21ZM10 24L16 17L21 22L17 21L15 24Z"/>',
  '<path d="M27 41L25 15M26 33Q10 30 11 19M26 24Q35 24 36 11M27 36Q43 33 43 23M18 30L19 22" fill="none" stroke="#ed7569" stroke-width="5" stroke-linecap="round"/><g fill="#ffd8ab"><circle cx="25" cy="14" r="4"/><circle cx="11" cy="18" r="3"/><circle cx="36" cy="11" r="3.7"/><circle cx="43" cy="22" r="4"/><circle cx="19" cy="22" r="3"/></g>',
  '<path d="M20 43L25 27L29 26L34 43" fill="#e1ae77"/><path fill="#4aab76" d="M7 34Q7 7 28 7Q48 7 48 34L40 29L39 35L30 26L17 35V29Z"/><path fill="#bcee83" d="M9 29Q13 4 31 8Q41 9 44 20L35 15L37 24L29 17L24 26L22 18L15 27L16 19Z"/>',
  '<path fill="#a37bf6" d="M23 41L10 30L9 16L21 21L29 5L36 20L47 18L43 32L31 41Z"/><path fill="#e2c8ff" d="M21 21L29 5L26 27L30 39ZM37 24L47 18L34 36ZM9 16L18 25L23 38Z"/><path fill="#644591" d="M29 5L36 20L30 39L26 27Z"/>',
  '<path d="M15 22Q23 29 16 34T19 43M27 24Q34 31 26 40M37 24Q42 29 36 36T37 42" stroke="#a3eafb" fill="none" stroke-width="2.6"/><path fill="#79d3f0" d="M8 25C10 2 44 1 46 25Q27 32 8 25Z"/><path fill="#fffada" d="M14 20Q17 10 29 11L23 15L21 20Z"/>',
  '<path fill="#ffe5c7" d="M19 41Q26 31 22 21L31 21L34 41Z"/><path fill="#f26398" d="M6 26Q25-10 48 25Q27 31 6 26Z"/><g fill="#fff1df"><circle cx="24" cy="13" r="3"/><circle cx="16" cy="21" r="2"/><circle cx="35" cy="20" r="3.5"/></g>',
  '<path fill="#ef9749" d="M26 43L21 31L8 22L4 7L23 22L27 12L33 13L30 22L49 6L46 24L33 32Z"/><path fill="#ffef80" d="M26 36L21 27L9 18L24 24L27 12L33 13L30 24L44 18L32 27Z"/>'
]
const symbols='<svg width="0" height="0" aria-hidden="true" style="position:absolute"><defs>'+svg.map((v,i)=>'<g id="tr-shape-'+i+'">'+v+'</g>').join('')+'</defs></svg>'
function icon(i) {return '<svg viewBox="0 0 54 46" aria-hidden="true"><use href="#tr-shape-'+i+'"/></svg>'}
function view(s) {
  const done=score(s),locked=done||s.draft.length,n=s.used.length
  const step=Math.floor(s.turn/5),species=life[s.hand[s.choice]]
  let html='<div class="terra">'+symbols+'<div class="tr-top"><strong>Greffes '+s.turn+'/'+n+'</strong><span>✦ '+s.points+' · ★★ '+Math.ceil(s.goal*.68)+' · ★★★ '+s.goal+'</span></div>'
  if(done) html+='<strong>Biosphère autonome · '+'★'.repeat(done)+'</strong>'
  else if(s.draft.length) {
    html+='<b>Mutation · choisissez un pouvoir pour les greffes restantes</b><div class="tr-hand">'+s.draft.map((p,i)=>'<button data-act="mission-trait-'+i+'"><b>'+traits[p][0]+'</b>'+traits[p][1]+'</button>').join('')+'</div>'
  } else {
    html+='<div class="tr-hand">'+s.hand.map((p,i)=>'<button data-act="mission-pick-'+i+'" aria-pressed="'+(s.choice===i)+'" style="--ink:'+life[p][3]+'">'+icon(p)+'<strong>'+life[p][0]+'</strong>'+soils[life[p][1]]+'</button>').join('')+'</div>'
    html+='<div class="tr-tip">'+(s.turn<2?'Choisissez une espèce et touchez une case libre. Les chiffres indiquent le gain. ':'')+'<b>'+species[0]+'</b> · +3 sur '+soils[species[1]]+' · +2 par '+life[species[2]][0]+' voisin (↕ ↔)</div>'
  }
  if(!done && s.weather.length) html+='<div class="tr-climate">'+climate(s.weather[step])+' · '+Math.min(5-s.turn%5,n-s.turn)+(Math.min(5-s.turn%5,n-s.turn)===1?' tour':' tours')+(s.weather[step+1]!==undefined?'<small>Ensuite · '+climate(s.weather[step+1])+'</small>':'')+'</div>'
  html+='<div class="tr-board" style="--n:'+s.size+'">'
  for(let i=0;i<n;i++) {
    const soil=s.land[i],id=s.used[i],free=id===-1
    const action=free&&!locked, e=action?preview(s,i):null
    const relic=s.relics.includes(i)&&free
    const desc=String.fromCharCode(65+i%s.size)+(1+Math.floor(i/s.size))+' · '+soils[soil]+(relic?' · source':'')+(free?(e?' · +'+e.points:''):' · '+life[id][0])
    html+='<button class="tr-soil'+soil+(free?'':' tr-live')+(s.last===i?' tr-last':'')+'" title="'+desc+'" aria-label="'+desc+'" '+(action?'data-act="mission-cell-'+i+'"':'disabled')+'>'+icon(free?soil:3+id)+(relic?'<i>✧</i>':'')+(e?'<span class="'+(e.points>=5?'tr-rich':'')+'">+'+e.points+'</span>':'')+'</button>'
  }
  html+='</div>'
  if(s.last!==-1) html+='<div class="tr-note">'+life[s.used[s.last]][0]+' · +'+s.gain+' ✦'+(s.perks.length?' · '+s.perks.map(i=>traits[i][0]).join(' / '):'')+'</div>'
  if(s.relics.length) html+='<div>✧ Source · +6 avec deux espèces voisines distinctes.</div>'
  for(const q of s.quests) html+='<div>'+tasks[q.id][0]+' · <b>'+q.n+'/'+q.need+(q.n>=q.need?' ✓':'')+'</b> · +'+s.size*4+' ✦</div>'
  html+='<details><summary>Guide des greffes</summary>Chaque greffe rapporte 1 ✦ avant bonus et remplace la graine jouée. Seuls les voisins déjà plantés comptent. Les gains sont définitifs. Remplir la carte garantit une étoile. Les symboles vagues, herbes et montagnes indiquent lagon, prairie et crête.'
  if(s.boost) html+='<div>Réserve initiale · +'+(s.boost*6)+' ✦</div>'
  for(let i=0;i<s.pool;i++) html+='<div><b>'+life[i][0]+'</b> · '+soils[life[i][1]]+' +3 · allié '+life[life[i][2]][0]+' +2</div>'
  for(const p of s.perks) html+='<div>'+traits[p][0]+' · '+traits[p][1]+'</div>'
  return html+'</details></div>'
}
window.Terra={create,view,act,score,preview}
})()
