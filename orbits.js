/* Les astres masqués • deck, hand, discard, intents and entropy live in the save. */
window.Orbits = (() => {
  const tones = ['#ffb281','#80e7d4','#d4afff']
  const signs = ['☀ Feu','◇ Givre','✦ Vide']
  // Name, suit, cost, damage, guard, effect, unlock, rules text
  const cards = [
    ['Éclat',0,1,5,0],['Voile',1,1,1,6],['Sillage',2,1,3,2],
    ['Fournaise',0,2,14,0],['Rempart',1,2,5,11],['Marée',2,1,3,0,'echo',0,'+5 tir après Givre'],
    ['Météore',0,1,4,0,'flare',0,'+4 tir après Vide'],
    ['Flocon',1,1,2,4,'snow',0,'+5 garde après Feu'],
    ['Nuit',2,1,4,0,'heal',0,'Répare 2 coque'],
    ['Bélier',0,1,3,0,'ram',1,'+1 tir par garde'],
    ['Aiguille',1,1,3,2,'ice',1,'Garde +6 si menace ≥ 10'],
    ['Éclipse',2,2,10,0,'drain',1,'Répare 5 coque'],
    ['Bûcher',0,1,3,0,'fire',2,'Braise +3'],
    ['Banquise',1,1,1,4,'store',2,'Garde +5 au prochain tour'],
    ['Halo',2,1,2,2,'boost',2,'Prochain tir +6'],
    ['Comète',0,2,10,0,'explode',3,'+4 tir par braise'],
    ['Miroir',1,2,2,6,'mirror',3,'Ajoute la menace au tir'],
    ['Quasar',2,1,2,0,'link',3,'+9 tir en fin de trio'],
    ['Foudre',0,1,3,1,'rage',5,'Tir +8 à mi-coque ou moins'],
    ['Geyser',1,1,1,5,'steam',5,'Braise +4 si garde active'],
    ['Gémeaux',2,2,6,4,'twin',5,'Double après Vide'],
    ['Zénith',0,1,3,0,'peak',7,'+9 tir si première carte du tour'],
    ['Hiver',1,1,2,2,'polar',7,'+3 garde par braise'],
    ['Pulsar',2,1,2,1,'pulse',7,'+2 tir par trio du duel']
  ]
  // Damage sequence, temperament, portrait hue
  const masks = [
    ['Iria, la veilleuse',[4,6,12],'Sa lumière culmine tous les trois tours.','#ffc470'],
    ['Oros, le bélier',[9,3,7],'Il charge dès le premier tour.','#ff9982'],
    ['Lume, la fileuse',[5,8,7],'Chaque trio achevé répare 2 coque.','#86e4e6'],
    ['Aube, la jumelle',[4,9,5],'Chaque tour, son tir gagne 1.','#f6a4ff'],
    ['Nox, le voleur',[8,7,10],'Il se soigne de 4 si la coque est touchée.','#baacff'],
    ['Vesper, la lune',[6,11,4],'Elle absorbe les 5 premiers dégâts du tour.','#a8c9ff'],
    ['Aster, le juge',[11,8,5],'Une paire dans le trio coûte 3 coque.','#fd9772'],
    ['Mira, la dévoreuse',[7,8,12],'À mi-vie, sa menace augmente de 6.','#f68daa'],
    ['Éon, le tisseur',[6,10,8],'Tous les deux tours, une famille perd 5 de tir.','#83eabc']
  ]
  function roll(s,n) {
    s.rng = (Math.imul(s.rng,1664525) + 1013904223) >>> 0
    return Math.floor(s.rng * n / 4294967296)
  }
  function shuffle(s,a) {
    for(let i=a.length-1;i>0;i--) {
      const j=roll(s,i+1)
      ;[a[i],a[j]]=[a[j],a[i]]
    }
    return a
  }
  function create(seed,d,boost) {
    const cap=29+boost*4
    const s={rng:seed>>>0,d,cap,hp:cap,stage:0,loss:0,deck:[0,0,0,1,1,1,2,2,2],note:''}
    const pool=Array.from({length:Math.min(9,3+d)},(_,i)=>i)
    s.foes=shuffle(s,pool).slice(0,3+(d>=3)+(d>=7))
    if(!s.foes.includes(pool.length-1))s.foes[s.foes.length-1]=pool.length-1
    draft(s)
    return s
  }
  function draft(s) {
    s.mode='draft'
    s.foe=s.foes[s.stage]
    s.life=s.max=43+3*s.stage+Math.min(6,s.d)-(s.d>=7?8:0)
    s.mute=-1
    s.turn=1
    s.trios=s.armor=s.fire=s.bonus=s.reserve=s.guard=s.assist=0
    s.line=[]
    s.options=shuffle(s,[0,1,2].map(f=>{
      const choices=cards.map((v,i)=>i).filter(i=>i>2&&cards[i][1]===f&&cards[i][6]<=s.d)
      return choices[roll(s,choices.length)]
    }))
  }
  function deal(s) {
    s.energy=3
    s.guard=s.reserve
    s.reserve=0
    s.armor=s.foe===5?5:0
    s.mute=s.foe===8&&s.turn%2===0?roll(s,3):-1
    s.discard.push(...s.hand)
    s.hand=[]
    while(s.hand.length<4) {
      if(!s.pile.length) {
        s.pile=shuffle(s,s.discard)
        s.discard=[]
      }
      s.hand.push(s.pile.pop())
    }
  }
  function intent(s) {
    return masks[s.foe][1][(s.turn-1)%3]+Math.floor(s.d*.8)+
      (s.foe===3?s.turn-1:0)+(s.foe===7&&s.life*2<=s.max?6:0)
  }
  function effect(s,id) {
    let [,suit,,hit,guard,k]=cards[id]
    const prev=s.line.at(-1),trio=s.line.length===2?new Set([...s.line,suit]).size:0
    let heal=0,burn=0
    switch(k) {
      case 'echo':if(prev===1)hit+=5;break
      case 'flare':if(prev===2)hit+=4;break
      case 'snow':if(prev===0)guard+=5;break
      case 'heal':heal=2;break
      case 'ram':hit+=s.guard;break
      case 'ice':if(intent(s)>=10)guard+=6;break
      case 'drain':heal=5;break
      case 'fire':burn=3;break
      case 'explode':hit+=s.fire*4;break
      case 'mirror':hit+=intent(s);break
      case 'link':if(trio)hit+=9;break
      case 'rage':if(s.hp*2<=s.cap)hit+=8;break
      case 'steam':if(s.guard)burn=4;break
      case 'twin':if(prev===2){hit*=2;guard*=2}break
      case 'peak':if(s.energy===3)hit+=9;break
      case 'polar':guard+=3*s.fire;break
      case 'pulse':hit+=2*s.trios;break
    }
    if(trio) {
      hit+=[0,5,3,9][trio]
      if(trio===1)guard+=10
      if(s.foe===2)heal+=2
      if(trio===2&&s.foe===6)heal-=3
    }
    hit=Math.max(0,hit+s.assist+s.bonus-(s.mute===suit?5:0))
    return {hit:Math.max(0,hit-s.armor),guard,heal,burn,trio,armor:Math.max(0,s.armor-hit)}
  }
  function resolve(s) {
    if(s.hp<=0) {
      s.loss++
      s.hp=s.cap
      s.assist+=3
      s.note='Secours · coque restaurée, +3 par tir pour ce duel. Une étoile en moins, minimum 1.'
    }
    if(s.life>0)return
    s.stage++
    if(s.stage===s.foes.length){s.mode='done';return}
    s.hp=Math.min(s.cap,s.hp+8)
    s.note='Masque libéré · 8 coque récupérées.'
    if(s.d>=2) {
      s.mode='purge'
      s.options=shuffle(s,[...new Set(s.deck)]).slice(0,3)
    } else draft(s)
  }
  function end(s) {
    const damage=Math.max(0,intent(s)-s.guard)
    s.life-=s.fire
    if(s.life>0){
      s.hp-=damage
      if(s.foe===4&&damage)s.life=Math.min(s.max,s.life+4)
      s.note='Impact · '+(damage? '−'+damage+' coque':'tir dévié')+(s.fire?' · −'+s.fire+' par le feu':'')
      s.fire=Math.max(0,s.fire-1)
      s.turn++
      deal(s)
    }
    resolve(s)
  }
  function act(s,a) {
    if(typeof a!=='string'||s.mode==='done')return false
    const i=Number(a[1])
    if(s.mode==='draft'&&/^d[012]$/.test(a)){
      const id=s.options[i]
      s.pile=shuffle(s,s.deck.slice())
      s.pile.push(id)
      s.deck.push(id)
      s.hand=[]
      s.discard=[]
      s.mode='play'
      s.note='Joue tes cartes. À zéro énergie, le masque tire.'
      deal(s)
      return true
    }
    if(s.mode==='purge'&&/^r[0123]$/.test(a)){
      if(i===3)s.hp=Math.min(s.cap,s.hp+6)
      else s.deck.splice(s.deck.indexOf(s.options[i]),1)
      s.note=i===3?'Réparation effectuée.':'Carte retirée du paquet.'
      draft(s)
      return true
    }
    if(s.mode!=='play')return false
    if(a==='end'&&s.energy<3){end(s);return true}
    if(!/^p[0-3]$/.test(a)||i>=s.hand.length)return false
    const id=s.hand[i],[name,suit,cost,,,k]=cards[id]
    if(cost>s.energy)return false
    const x=effect(s,id)
    s.discard.push(...s.hand.splice(i,1))
    s.energy-=cost
    s.guard+=x.guard
    s.armor=x.armor
    s.life-=x.hit
    s.fire+=x.burn
    s.hp=Math.min(s.cap,s.hp+x.heal)
    s.bonus=k==='boost'?6:0
    if(k==='store')s.reserve+=5
    s.line.push(suit)
    if(x.trio){s.line=[];s.trios++}
    s.note=(['', 'Couronne · ','Paire · ','Prisme · '][x.trio])+name+' · −'+x.hit+' au masque · +'+x.guard+' garde'
    if(s.life<=0)resolve(s)
    else if(!s.energy||!s.hand.some(j=>cards[j][2]<=s.energy))end(s)
    else resolve(s)
    return true
  }
  function score(s){return s.mode==='done'?Math.max(1,3-s.loss):null}

  function portrait(id) {
    const tone=masks[id][3]
    const rays=Array.from({length:18+id},(_,i)=>`<path d="M0 -34l2 -6 -2 -${i%2?7:13} -2 13Z" transform="rotate(${i*360/(18+id)})" fill="${tone}" opacity=".57"/>`).join('')
    const crown=['M0 -31L13 -12L36 -34L23 2L5 22Z','M0 -32L12 -7Q39 -15 26 -41Q55 -13 18 6L0 29Z','M0 -32Q3 -9 36 -17L11 14L0 32Z'][id%3]
    const cheek=['M2 5L25 0L20 13L4 29Z','M4 8L24 -3L30 26L14 12L4 31Z','M3 9L29 -1L21 23L14 14L8 32Z'][Math.floor(id/3)]
    const half=`<path d="${crown}" fill="url(#orb-c)"/><path d="${cheek}" fill="#192b3a"/><path d="M2 -9L21 -6L11 9L5 8Z" fill="#091320"/><path d="M5 -4L17 -3L9 2Z" fill="#fff"/><path d="M10 15L17 9" stroke="#fff4c2"/>`
    return `<svg class="orb-mask" viewBox="-56 -56 112 112" aria-hidden="true"><defs><linearGradient id="orb-c" x2="0" y2="1"><stop stop-color="#fff5c3"/><stop offset=".42" stop-color="${tone}"/><stop offset="1" stop-color="#112333"/></linearGradient></defs>
    <circle r="39" fill="${tone}" fill-opacity=".08" stroke="${tone}" stroke-opacity=".6"/>
    <g class="orb-rotate">${rays}</g>
    <g class="orb-float" stroke="${tone}" stroke-width=".8">${half}<g transform="scale(-1 1)">${half}</g>
    <path d="M0 -23L6 -11L0 2L-6 -11Z" fill="#091320"/><circle cy="-11" r="2" fill="#fff"/></g></svg>`
  }
  function glyph(id,f){
    const motif=['M0 -16L5 -6L15 -4L8 4L9 15L0 10L-9 15L-8 4L-15 -4L-5 -6Z','M0 -17L13 0L0 17L-13 0ZM0 -9L-6 0L0 9L6 0Z','M0 -17Q1 -2 17 0Q1 2 0 17Q-1 2 -17 0Q-1 -2 0 -17Z'][f]
    return `<svg viewBox="-48 -24 96 48" aria-hidden="true"><g stroke="currentColor" fill="none" stroke-width=".8">
    <circle r="19" opacity=".48"/><ellipse rx="39" ry="9" transform="rotate(${id%5*10-20})"/>
    <circle cx="-30" r="1"/><circle cx="30" r="1"/><path d="${motif}" fill="currentColor" fill-rule="evenodd" fill-opacity=".55"/>
    <circle r="4" fill="white"/></g></svg>`
  }
  function button(a,html,attr=''){
    return `<button type="button" data-act="mission-${a}" ${attr}>${html}</button>`
  }
  function card(s,id,i,prefix) {
    const [name,f,cost,hit,guard,,,desc]=cards[id]
    const live=prefix==='p'
    const x=live?effect(s,id):{hit,guard}
    const details=live?[x.heal?`${x.heal>0?'+':''}${x.heal} coque`:'',x.burn?`+${x.burn} braises`:'',['boost','store','ram','echo','flare','snow','mirror','explode','link','pulse','peak','polar','rage','twin','ice'].includes(cards[id][5])?desc:'',x.trio?['','Couronne','Paire','Prisme'][x.trio]:''].filter(Boolean).join(' · '):desc
    return button(prefix+i,`<span class="orb-t">${signs[f]} <strong aria-label="${cost} énergie">${cost}</strong></span>${glyph(id,f)}
    <strong>${name}</strong><span class="orb-val">${x.hit} tir · ${x.guard} garde</span>
    <span>${details||''}</span>`,`class="orb-card" style="--suit:${tones[f]}" data-hit="${x.hit}" data-guard="${x.guard}" data-cost="${cost}" ${live&&cost>s.energy?'disabled':''}`)
  }
  function view(s){
    const v=s.mode==='play',r=s.mode==='purge'
    if(score(s))return `<div class="orb">${portrait(s.foe)}<strong>${s.stage} astres libérés · ${'★'.repeat(score(s))}</strong></div>`
    const [name,,rule,tone]=masks[s.foe]
    const label=v?'p':r?'r':'d'
    const line=Array.from({length:3},(_,i)=>s.line[i]===undefined?'○':`<span style="color:${tones[s.line[i]]}">${signs[s.line[i]]}</span>`).join(' › ')
    const flags=[s.armor?`Armure ${s.armor}`:'',s.fire?`Braises ${s.fire}`:'',s.reserve?`Réserve ${s.reserve}`:'',s.bonus?`Tir suivant +${s.bonus}`:'',s.assist?`Secours +${s.assist}`:'',s.mute>=0?`${signs[s.mute]} −5 tir`:''].filter(Boolean)
    const threat=intent(s)
    const hand=v?s.hand:s.options
    return `<div class="orb" style="--mask:${tone}">
      <div class="orb-row"><strong>Les astres masqués</strong><span>Duel ${s.stage+1}/${s.foes.length} · ${'★'.repeat(Math.max(1,3-s.loss))}</span></div>
      ${r?'':`<div class="orb-face">${portrait(s.foe)}<div>
      <strong>${name} · ${s.life}/${s.max}</strong>
      <div class="orb-life"><div style="width:${100*s.life/s.max}%"></div></div>${rule}
      <div class="orb-incoming">${v?'Tour '+s.turn:'Ouverture'} · menace ${threat}${v?' · perte '+Math.max(0,threat-s.guard):''}</div>
      ${v&&flags.length?flags.join(' · '):''}</div></div>`}
      <div class="orb-row"><span>Coque ${s.hp}/${s.cap}${v?' · garde '+s.guard:''}</span><strong>${v?'Énergie '+s.energy+'/3':s.deck.length+' cartes'}</strong></div>
      ${v?`<div class="orb-line">Orbite　${line}</div>`:''}
      <div class="orb-note" role="status">${s.note}</div>
      ${v?'<div class="orb-tip">3 familles différentes → +9 tir · 3 identiques → +5 tir et +10 garde · paire → +3 tir. Bonus inclus.</div>':r?'<p>Retire une de ces cartes du paquet ou répare la coque.</p>':'<p>Choisis une carte pour ouvrir le duel. Son coût en énergie figure en haut à droite. Elle restera dans ton paquet.</p>'}
      <div class="orb-hand ${v?'orb-play':''}">${hand.map((id,i)=>card(s,id,i,label)).join('')}</div>
      ${v?button('end','Fin du tour · renouveler la main',s.energy===3?'disabled':''):r?button('r3','Réparer 6 coque') :''}
      <details><summary>Règles et paquet · ${s.deck.length}</summary>
      <p>Clique sur une carte pour la jouer. Le tir réduit la vie du masque. La garde absorbe sa menace pour ce tour. Sans carte jouable, il attaque, puis tu pioches quatre cartes. La défausse reforme la pioche quand elle est vide.</p>
      <p>Chaque troisième carte déclenche un bonus. Ton orbite survit au changement de tour. Les chiffres sur les cartes en main incluent tous les effets actuels, armure comprise. Les braises frappent avant le masque puis diminuent de 1.</p>
      <p>Chaque victoire répare 8 coque. À zéro coque, le secours répare tout et ajoute 3 à tes tirs pour ce duel. Il coûte une étoile, avec une étoile garantie.</p>
      ${[...new Set(s.deck)].map(id=>`<div><b style="color:${tones[cards[id][1]]}">${s.deck.filter(j=>id===j).length} × ${cards[id][0]}</b> · ${cards[id][3]} tir · ${cards[id][4]} garde ${cards[id][7]||''}</div>`).join('')}
      </details></div>`
  }
  return {create,view,act,score}

})()
