'use strict';
const V=window.Voyage
let deck='map'
const badge=f=>'<span class="family f'+f+'">'+V.icons[f]+' '+V.tribes[f]+'</span>'
const voyageBtn=(c,t,off=false,cl='')=>btn('sea-'+c,t,cl,off)
function waves(v,value){
 if(!value)return '0'
 const power=2*V.sea(v),e=Math.floor(Math.log10(value))
 return e+power<9?fmt(value*10**power):fmt(value/10**e)+'e'+(e+power)
}
function gridSea(v,mode){
 const t=v.ritual
 return '<div class="mooring">'+v.board.map((x,i)=>{
  const pos=t?.path.indexOf(i),fill=x!=null
  let label=x?V.icons[x.f]+' '+x.name:'＋',desc=fill?'+'+V.output(v,i):'libre',off=!fill
  if(mode==='place'){
   off=fill
   if(!fill){const board=v.board.slice();board[i]=v.prize
    desc='+'+V.output({...v,board},i)
   }
  }else if(mode==='link'){
   off=pos>=0;desc=off?'№ '+(pos+1):'+'+V.edge(v,i)
  }else if(mode==='read')off=true
  else if(mode==='wing')off=!x||x.stars<=1||!!v.wing
  return voyageBtn(mode+'-'+i,label+'<small>'+desc+'</small>',off,'berth '+(fill?'f'+x.f:'')+(mode==='link'&&off?' linked':''))
 }).join('')+'</div>'
}
function bridge(s){
 const v=s.voyage,p=v.prize,t=v.ritual,[g,d,c]=V.prices(v),n=v.n
 const B=voyageBtn,all=V.ready(v)&&v.n<V.limit(s)
 const segment=(h,b)=>'<article><h3>'+h+'</h3>'+b+'</article>'
 const small=x=>'<small>'+x+'</small>'
 const line=x=>'<div class="deckline">'+x+'</div>'
 const crew=k=>V.worlds[k][2]
 const family=v.renown.map((a,i)=>badge(i)+' '+a).join('　')
 let top='<div class="voybar">'+btn('return',V.free(s)?'← Fabrique':'← Atelier')+['Carte','À bord','Carnet'].map((a,i)=>btn('deck-'+i,a,deck===['map','ship','book'][i]?'on':'')).join('')+'</div>'
 if(deck==='book'){
  return top+segment('Ciel '+(Math.floor(n/160)+1)+' · '+v.seed.toString(36).toUpperCase(),'<p>'+n+' escales · '+v.stars+' ★ · '+v.won+' pactes · record '+Math.max(n,v.record)+'</p>'+V.worlds.map((w,k)=>n>=w[1]?row(crew(k),v.counts[k]+'　'+'★'.repeat(v.starsBest[k])):'').join(''))+
   segment('Objets de bord · '+v.items.length+' / 5',v.items.map(k=>'<p><b>'+V.sigils[k][0]+'</b> · '+V.sigils[k][1]+'</p>').join('')||'Aucun objet recueilli.')+
   (v.log.length?segment('Dernières escales',v.log.map(([a,k,j])=>row(a+' · '+crew(k),'★'.repeat(j))).join('')):'')+
   V.chaptersAt.filter(c=>c[0]<=n).reverse().map(([a,b,c])=>segment(b,small(c))).join('')
 }
 if(deck==='ship'){
  let z=segment('Pavillon de '+V.origins[v.origin],'<p>'+badge(v.origin)+' · +1 soutien sur ces routes. Le soutien total est limité à trois.</p>'+line(family)+small(n>=12?'Quatre voix donnent +1 sur la route de la maison. La moitié des voix subsiste après la jointure.':'Les maisons se souviennent de tes escales.'))
  z+=segment('Réseau des stations',gridSea(v,'read')+small('Chaque station produit sa valeur multipliée par 1 + le nombre de voisins de même famille. Les études, expériences et décalages amplifient le flux. Les stations alimentent aussi tes machines, +5 % par étoile jusqu’à +300 %.'))
  if(!all)return top+small('Les équipements se règlent avant le départ.')+z
  z=segment('Machines de bord',opt('sea-gear','Renfort · '+v.gear+'/3','+1 soutien pour le prochain départ.',waves(v,g)+' ∿',v.gear>=3||v.money<g)+opt('sea-drive','Turbine · '+v.drive+'/10','Flux ×1,8 pour cette mer.',waves(v,d)+' ∿',v.drive>=10||v.money<d)+opt('sea-reroll','Relire le ciel','Changer les routes disponibles.',c+' ◇',v.pearls<c))+z
  if(n>=8)z=segment('Le grand phare · '+v.lumens+' ☀',small('Un pacte réussi donne 2 soleils. Ces améliorations durent toute la partie. Les décalages de l’atelier donnent aussi +1 soutien à la maison correspondante à partir du quatrième.')+V.blueprints.map((a,i)=>opt('sea-beacon-'+i,a.split(' · ')[0]+' · '+v.beacons[i],a.split(' · ')[1],(1+v.beacons[i])+' ☀',v.lumens<v.beacons[i]+1)).join(''))+z
  if(n>=16)z+=segment('Pari de verre',v.bet?'Engagé sur '+v.bet+' ★':small('Mise 2 nacres. Un échec coûte ta mise.')+line([2,3].map(i=>B('bet-'+i,i+' ★ → '+(i===2?4:8)+' ◇',v.pearls<2)).join('')))
  if(n>=24)z+=segment('Capitaines',small('Le capitaine actif ajoute un soutien dans sa spécialité, deux après quatre succès. Recruter remplace le capitaine actif si les deux postes sont occupés.')+line(v.crew.map((x,i)=>B('lead-'+i,crew(x.k)+' · '+x.xp+' XP',false,v.active===i?'on':'')).join(''))+line(V.crewOffers(v).map((k,i)=>B('hire-'+i,'+ '+crew(k)+' · 5 ◇',v.pearls<5||v.crew.some(a=>a.k===k))).join(''))+(n>=104?B('train','Transférer 2 XP',v.crew.length!==2||v.crew[v.active].xp<2):''))
  if(n>=40)z+=segment('La banque de nuit',v.debt?'Dette restante · '+v.debt+' ◇':opt('sea-loan','Emprunter 9 ◇','Rembourser 12 en cédant la moitié des gains à chaque escale.'))
  if(n>=48)z+=segment('Métamorphose · 1 ◇',small('Changer la famille d’une station dans l’ordre '+V.icons.join(' → ')+'.')+gridSea(v,'flip'))
  if(n>=56)z+=segment('Chimère',opt('sea-dual',v.dual?'Désactiver la traversée double':'Traversée double','Une deuxième mission avec ton score en soutien. Moyenne arrondie au supérieur et 5 nacres de prime.'))
  if(n>=72)z+=segment('Résonance · 2 ◇',small('Accorde deux objets voisins pour +1 soutien dans une maison jusqu’à la fin de la mer.')+line(v.items.map((k,i)=>B('chord-'+i,V.sigils[k][0]+' × '+V.sigils[v.items[(i+1)%v.items.length]][0]+' → '+V.icons[(k+v.items[(i+1)%v.items.length])%3],v.pearls<2||v.items.length<2)).join('')))
  if(n>=88)z+=segment('Voiles',small('Sacrifier une étoile pour +1 soutien de même famille à la prochaine escale.')+gridSea(v,'wing'))
  if(n>=112)z+=segment('Cale',small(v.hold?'Déployer la copie de '+v.hold.name+' sur une station existante.':'Copier une station pour 4 nacres. La copie survit à la traversée.')+gridSea(v,v.hold?'clone':'hold'))
  if(n>=120)z+=segment('Échange de voix',line(V.tribes.map((x,i)=>B('swap-'+i,'3 '+V.icons[i]+' → '+V.icons[(i+1)%3],v.renown[i]<3)).join('')))
  return top+z
 }
 if(V.free(s)&&!v.job)top+='<div class="chainShortcut">'+btn('return','Fabrique · <span id="seaFactory"></span>')+'<small>+12 verres et 5 pièces par étoile à chaque amarrage.</small></div>'
 if(v.job){
  const j=v.job
  return top+'<div class="row"><h2>'+j.r.name+' · '+crew(j.r.k)+'</h2><b>+'+j.b+'</b></div><div id="mission">'+V.moduleFor(j.r.k).view(j.state)+'</div><details><summary>Quitter cette expédition</summary><p>Tu perds la mise, les renforts et le progrès de cette mission. Pour la mettre en pause, utilise Atelier.</p>'+B('withdraw','Abandonner et changer de route')+'</details>'
 }
 if(t){
  let x=top+(v.vow?'<div class="cap">'+V.vows[v.vow.id][0]+(t.success?' · pacte tenu, +2 ☀':' · pacte manqué')+'</div>':'')+'<h2>La jointure · '+t.pts+' points</h2><p>Relie les huit stations. Chaque symbole suivi vaut 3 points, un contact direct 2, un changement de famille 1. Chaque tranche de 4 points rapporte une nacre.</p>'+
   '<div class="chord">'+t.target.map((x,i)=>'<span class="f'+x+(i===t.path.length?' now':'')+'">'+V.icons[x]+'</span>').join('')+'</div>'+gridSea(v,'link')+B('undo','Annuler le dernier trait',!t.path.length)
  if(t.path.length<8)return x
  if(n>=128)x+=segment('Marée suivante',line(V.tides.map((a,i)=>B('tide-'+i,a,false,i===t.newTide?'on':'')).join(''))+small(V.tidesDesc[t.newTide]))
  if(n%160===0)x+=segment('Un autre ciel','<p>Les vingt mers sont reliées. Choisis comment équiper les phares du prochain ciel.</p>'+line(['Équilibre','Flux ×2','Danger +1 · prime +1 ◇'].map((a,i)=>B('law-'+i,a,false,i===t.newLaw?'on':'')).join('')))
  return x+segment('Un objet pour la traversée',small('Les cinq derniers objets restent actifs. Un doublon donne 4 nacres. La turbine et les stations sont converties à la jointure. Tu gardes jusqu’à 5 000 unités de la mer suivante.')+V.relics(v).map((k,i)=>opt('sea-take-'+i,...V.sigils[k],v.items.includes(k)?'+4 ◇':'→')).join(''))
 }
 if(p)return top+'<div class="cap">'+p.name+'　'+'★'.repeat(p.earned)+'</div><h2>Où amarrer la station ?</h2><p>'+badge(p.f)+' · +'+p.amount+' ◇ · +'+waves(v,p.waves)+' ondes'+(p.paid?' · dette −'+p.paid:'')+(p.wager?' · pari gagné':'')+'</p>'+small('Les cases libres indiquent la production de base prévue. Rapproche les stations de même famille pour multiplier leurs débits.')+gridSea(v,'place')
 if(n>=V.limit(s))return top+segment('Au bout du fil','<p>Le signal est encore trop faible. Poursuis « '+chapters[s.phase][0]+' » dans l’atelier pour ouvrir la prochaine route.</p>'+btn('return','Revenir à l’atelier','gold'))+gridSea(v,'read')
 if(!V.ready(v)){
  const [a,b]=V.choice(v),calls=[
   ['La capsule','Une capsule cogne à la coque. Deux maisons revendiquent sa cargaison.'],
   ['Le chant du puits','Du fond du puits, un enfant dicte des coordonnées. Qui doit les entendre ?'],
   ['L’encre pâle','Une carte s’efface sous tes doigts. Tu peux encore en confier les fragments à une maison.'],
   ['L’appel','Une balise répète le nom de ta ville. À qui confier le remorquage ?'],
   ['Les aveugles','Un peuple qui navigue sans lumière demande un guide.'],
   ['Le phare éteint','Le gardien souhaite passer la main. Qui reprendra le feu ?']
  ]
  const [h,m]=calls[V.code(v,63)%calls.length]
  return top+segment(h,'<p>'+m+'</p>'+opt('sea-answer-0',badge(a),'+2 voix et 3 nacres')+opt('sea-answer-1',badge(b),'+2 voix, +2 renforts et 100 secondes de flux'))
 }
 const ch=V.chaptersAt.find(c=>c[0]===n)
 const routes=V.routesFor(v)
 let x=top+(ch?'<div class="arrival"><h2>'+ch[1]+'</h2>'+small(ch[2])+'</div>':'<h2>Choisis ta prochaine escale</h2>')
 if(n>=8&&n%8===0&&!v.vow)x+=segment('Pacte facultatif · +2 ☀',small('Choisis un défi pour les huit prochaines escales. Les soleils équipent le grand phare. Tu peux aussi partir librement.')+line(V.proposals(v).map((id,i)=>B('vow-'+i,V.vows[id][1]+' · '+fmt(V.vows[id][2]))).join('')))
 if(v.vow){
  const [a,b,c]=V.vows[v.vow.id]
  x+=segment(a,row(b,fmt(V.progress(v))+' / '+fmt(c))+(v.vow.id===6?B('light','Transférer toutes les ondes · '+fmt(v.money)+' unités'):''))
 }
 x+=routes.map((r,i)=>'<button data-act="sea-sail-'+i+'" class="crossway"><span class="world w'+r.k+'"></span><span><strong>'+r.name+' · '+crew(r.k)+'</strong>'+small(V.worlds[r.k][3])+badge(r.f)+' <small>Palier '+(r.d+1)+(r.risk?' · +1 ◇ et prime de risque':'')+'</small></span><b>+'+V.boost(s,r)+' →</b></button>').join('')
 if(n)x+=line(B('gear','Renfort · '+waves(v,g)+' ∿',v.money<g||v.gear===3)+B('reroll','Autres routes · '+c+' ◇',v.pearls<c)+btn('deck-1','À bord →'))
 x+=small('Le + indique le soutien au départ. '+(n?'':'Ton pavillon '+badge(v.origin)+' apporte un soutien à sa famille. ')+'Tu peux retourner à l’atelier à tout moment. La mission reste en mémoire.')
 if(n>=80)x+='<details><summary>Passeurs · 4 ◇</summary>'+line(V.kinds(v).map(k=>B('smuggle-'+k,crew(k),v.pearls<4)).join(''))+'</details>'
 return x
}
function seaHUD(){
 const v=s.voyage
 return '<div class="cap">Mer '+(V.sea(v)+1-(v.ritual?1:0))+'　 /　 '+(v.ritual?'Jointure':'Escale '+(v.n%8+1)+' sur 8')+'</div><div class="row"><strong><span id="waves"></span> ∿</strong><b>'+v.pearls+' ◇</b></div><div class="row"><small id="waveRate"></small><small>Nacres</small></div>'+
  (v.tide>=0?'<p>'+V.tides[v.tide]+' · '+V.tidesDesc[v.tide]+'</p>':'')+
  '<div class="routeDots">'+v.board.map((x,i)=>'<span class="'+(x?'f'+x.f:'')+'">'+(x?V.icons[x.f]:'·')+'</span>').join('')+'</div>'+
  (!V.free(s)?'<p>Atelier · '+chapters[s.phase][0]+'　'+btn('return','<span id="backStatus">Revenir</span>')+'</p>':'')
}
function refreshSea(){
 const v=s.voyage,[g,d]=V.prices(v)
 txt('seaFactory',Math.floor(s.core.stock[2])+' / '+window.Phare.limit(s.core)+' phares');txt('waves',waves(v,v.money));txt('waveRate','+'+waves(v,V.rate(s))+' ondes/s')
 txt('backStatus',ready(s)?'Passage prêt →':'Revenir')
 for(const k of ['gear','drive']){const el=$('[data-act=sea-'+k+']');if(el)el.disabled=k==='gear'?v.money<g||v.gear===3:v.money<d||v.drive===10}
 txt('legend',(v.job?.r.name||v.prize?.name||'Mer de '+V.name(v.path))+'　/　'+v.stars+' ★')
 txt('era','Les archipels　/　Ciel '+(1+Math.floor(v.n/160)))
}
