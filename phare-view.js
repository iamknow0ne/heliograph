'use strict'
const P=window.Phare, R=window.Recit
const stationName=['Lentille','Ville','Balises','Arche','Horloges','Fabrique','Colonies']
let room=0
const present=k=>'<span id="ph'+k+'"></span>'
const cmd=(a,t,off=false,c='')=>btn('core-'+a,t,c,off)
const group3=v=>'<div class="bank">'+v.join('')+'</div>'
const comment=t=>'<small class="brief">'+t+'</small>'
const activeRules=s=>s.core.paused?0:s.core.flags.filter((x,k)=>x&&P.unlocked(s,k)).length+Number(s.auto&&tech(s,4)&&!s.core.flags[2])
function mainRoom(){
 const c=s.core,t=P.stage(s),k=room||t
 const rooms=P.stages.slice(1,t+1).map((a,i)=>btn('room-'+(i+1),stationName[i+1],k===i+1?'on':'')).join('')
 const sample=k===t||k===5?s:{...s,depth:0,phase:[0,3,6,9,13,17][k]}
 let v='<div class="commandMap">'+(t>1?'<div class="previous">'+rooms+'</div>':'')+row('<h2>'+P.stages[k]+'</h2>',present('meter'))+'<div class="diagram">'+(k===6?colonySky(c):window.pupitre(sample))+'</div></div>'
 if(k===1){
  v+=comment('Touche un quartier pour lui transférer une unité de courant depuis la ligne la plus chargée. Rétablir une ligne libère deux unités de plus.')
  v+=group3(P.block.map((a,i)=>cmd('power-'+i,'<strong>'+a+'</strong><b>'+c.power[i]+' ⚡</b><small>'+['Ventes','Réveils','Machines'][i]+' +'+fmt(c.power[i]*[5,4.5,4.5][i])+' %</small>',c.power[i]>=P.capacity(c))))
  v+=group3(P.block.map((a,i)=>cmd('restore-'+i,c.restored[i]?'✓ Rétabli':present('charge'+i)+'<small>Rétablir</small>',true)))
  v+=row(cmd('balance','Équilibrer'),btn('tab-7','Aménager le refuge →'))
  if(s.phase===3)v+=comment('Pour la première livraison, ouvre le refuge, place une serre contre le cœur puis confie les réserves au Chantier.')
 }else if(k===2){
  v+=comment('Ouvre des routes dans l’Atlas. Allume une balise par route avec les signaux reçus. Deux balises voisines accélèrent la réception et ajoutent 11 % au rendement des machines.')
  v+='<div class="nodes">'+c.nodes.map((n,i)=>s.routes[i]?cmd('node-'+i,(i+1)+' · '+destinations[i][0]+'<small>'+(n===6?'Niveau 6':(n?'Niv. '+n+' → '+(n+1):'Allumer')+' · '+P.nodePrice(c,i))+'</small>',true,n?'on':''):btn('ship-'+i,(i+1)+' · '+destinations[i][0]+'<small>Ouvrir la route</small>','',true)).join('')+'</div>'
  v+=row('<small>'+P.links(c)+' liaisons · +'+fmt(P.radioRate(s))+' signaux/s</small>',btn('tab-4','Atlas →'))
  v+=comment(present('ship'))
 }else if(k===3){
  v+=comment('Les passagers réveillés forment des équipes. Affecte-les selon les besoins du convoi. Chaque secteur libéré permet de réveiller trois équipes de plus.')
  v+=P.jobs.map((name,i)=>'<div class="crewRow">'+row('<strong>'+name+'</strong><small>'+['Production des machines','Cadence des réveils','Réception des signaux'][i]+' +'+fmt(c.teams[i]*[5,14,12][i])+' %</small>',cmd('take-'+i,'−',!c.teams[i])+' <b>'+c.teams[i]+'</b> '+cmd('give-'+i,'+',true))+'</div>').join('')
  v+=row('<small>'+present('wake')+'</small>',btn('tab-8','Secteurs →'))
 }else if(k===4){
  const done=c.sync>=P.maxSync(s)
  v+=comment(done?'Rendez-vous confirmé. Les horloges synchronisées accumulent du temps que tu peux réinvestir.':'Aligne les trois aiguilles dorées sur le repère turquoise à '+(c.target||12)+' h. Chaque rendez-vous augmente le rendement des machines de 15 % et met 40 secondes en réserve.')
  if(!done){
   v+=group3(P.clocks.map((name,i)=>'<div><small>'+name+'</small>'+cmd('left-'+i,'−')+' <b>'+(c.clocks[i]||12)+'</b> '+cmd('right-'+i,'+')+'</div>'))
   v+=cmd('align-0','Confirmer le rendez-vous',!c.clocks.every(x=>x===c.target),'gold')
  }
  v+=comment('Investir 20 secondes de réserve pour récupérer immédiatement la production équivalente.')
  v+=group3(['Grains','Refuge','Ondes'].map((a,i)=>cmd('pulse-'+i,a,true)))
  if(s.phase===14)v+=btn('tab-1','Programmer les quarts dans Flux →')
 }else if(k===6){
  const a=c.far
  v+=comment('Rive peut enfin rester allumée sans toi. Chaque génération de phares équipe un nouveau service. Réunis métal, savoir et cartes pour rendre la colonie suivante autonome.')
  v+=group3(P.fields.map((name,i)=>cmd('transfer-'+i,name+'<b>'+a.workers[i]+' équipes</b><small>'+present('far'+i)+'</small>')))
  v+=comment('Touche un service pour lui transférer une équipe. Investis son stock pour renforcer le service suivant de 28 % ou conserve-le pour la liaison.')
  v+=group3(P.fields.map((name,i)=>cmd('expand-'+i,'→ '+P.fields[(i+1)%3]+'<small>'+fmt(P.price(c,i))+' '+['métal','savoir','cartes'][i]+'</small>',true)))
  v+=comment('Priorité de transmission · +70 % au service choisi. Toutes les huit liaisons, il accueille une équipe et reçoit deux renforts pour la série suivante.')
  v+=group3(P.fields.map((name,i)=>cmd('priority-'+i,name,false,a.boost===i?'on':'')))
  v+=cmd('connect-0',present('network'),true,'gold')
  v+=comment('Chaque liaison augmente le débit de la fabrique et les ondes des archipels. La fabrique continue en parallèle. Clique sur Fabrique pour dépenser tes plans.')
  v+=btn('tab-9','Rejoindre les archipels · ondes ×'+fmt(P.waveBoost(s))+' →')
 }else{
  v+=comment('Les collecteurs fondent le verre. Deux verres donnent une pièce, deux pièces donnent un phare. Touche un poste pour lui donner 60 % de capacité en plus.')
  v+=group3(P.line.map((x,i)=>cmd('focus-'+i,x+'<b>'+present('units'+i)+'</b><small>'+present('stock'+i)+'</small>',false,c.allocation===i?'on':'')))
  v+=group3(P.line.map((_,i)=>cmd('buy-'+i,present('cost'+i),true)))
  v+=comment(present('factory'))
  v+=cmd('launch-0',present('send'),true,'gold')
  v+=comment('Chaque départ donne un plan et relance la chaîne avec un collecteur. Le premier puis chaque dixième donne une nacre. Dès la troisième génération, les colonies deviennent autonomes.')
  v+=group3(['10 verres','1 imprimante','Nacres ×2'].map((a,i)=>cmd('design-'+i,a,false,c.design===i?'on':'')))
  if(c.generations>=3)v+=comment('La dotation choisie envoie aussi une équipe aux '+P.fields[c.design].toLowerCase()+'.')
  if(c.generations){
   v+=comment('Chaque plan améliore définitivement un poste de 32 % dans ce cycle. Plans disponibles · '+c.blueprints)
   v+=group3(P.line.map((a,i)=>cmd('plan-'+i,a+'<small>+'+fmt(c.plans[i]*32)+' %</small>',!c.blueprints)))
  }
  v+=btn('tab-9','Rejoindre les archipels · ondes ×'+fmt(P.waveBoost(s))+' →')
 }
 v+=row('<small>Machines ×'+fmt(P.bonus(s))+' grâce à tes installations</small>',btn('tab-11','Automates · '+activeRules(s)))
 return v
}
function controlRoom(){
 const c=s.core
 let v=row('<h2>Automates</h2>','<span class="num">'+present('count')+'</span>')+
  comment('Les tâches activées continuent hors ligne, jusqu’à huit heures. Les passages de chapitre et les décisions du récit restent entre tes mains.')+
  group3([cmd('all','Tout activer'),cmd('pause',c.paused?'Reprendre':'Suspendre',false,c.paused?'gold':''),cmd('none','Tout couper')])
 if(s.phase>=3)v+=row('Budget machines','<span>'+P.budget.map((n,i)=>cmd('budget-'+i,Math.round(n*100)+' %',false,i===c.budget?'on':'')).join(' ')+'</span>')+comment('Part maximale du stock à chaque achat. Une fois la cible atteinte, seuls les grains en surplus sont dépensés.')
 if(s.auto&&!c.flags[2]&&tech(s,4))v+=comment('L’ancien mandataire reste actif. Activer Machines le remplace. La suspension agit aussi sur lui.')
 v+='<div class="rules">'+P.policies.map(([p,a,h],i)=>P.unlocked(s,i)?cmd('rule-'+i,row('<strong>'+a+'</strong>',(c.flags[i]?(c.paused?'Pause':'Actif'):'Arrêt')+' · '+present('ran'+i))+'<small>'+h+'</small>',false,'wide'+(c.flags[i]?' on':'')):'').reverse().join('')+'</div>'
 return v
}
function refreshControl(){
 const c=s.core,d=(k,x)=>txt('ph'+k,x)
 if(tab===11){
  d('count',sum(c.count)+' opérations')
  c.count.forEach((v,i)=>d('ran'+i,v))
  return
 }
 const enable=(key,allowed)=>{const a=$('#pane [data-act="'+key+'"]');if(a)a.disabled=!allowed}
 const on=(key,allowed)=>enable('core-'+key,allowed)
 const k=room||P.stage(s)
 if(k===1){
  d('meter',P.capacity(c)+' ⚡')
  c.charge.forEach((x,i)=>{d('charge'+i,Math.floor(x)+' / '+P.load[i]);on('restore-'+i,!c.restored[i]&&x>=P.load[i])})
 }else if(k===2){
  d('meter',fmt(c.radio)+' signaux')
  d('ship',s.flight?'Vers '+destinations[s.flight.id][0]+' · '+Math.ceil(s.flight.left)+' s':'Départ · '+qty(launchPrice(s),3)+'　/　'+fmt(s.a[3])+' en stock')
  c.nodes.forEach((n,i)=>{on('node-'+i,n<6&&c.radio>=P.nodePrice(c,i));enable('ship-'+i,!s.flight&&s.a[3]>=launchPrice(s))})
 }else if(k===3){
  d('meter',P.awake(c)+' à affecter')
  d('wake',Math.floor(c.wake)+' / '+P.beds(s)+' équipes réveillées'+(c.wake<P.beds(s)?' · prochaine dans '+Math.ceil((Math.floor(c.wake)+1-c.wake)/P.medicine(s))+' s':''))
  for(let i=0;i<3;i++)on('give-'+i,P.awake(c)>0)
 }else if(k===4){
  d('meter',fmt(c.bank)+' s en réserve')
  for(let i=0;i<3;i++)on('pulse-'+i,c.bank>=20)
 }else if(k===6){
  const a=c.far,r=P.networkRates(c,s),cost=P.targetCost(c)
  d('meter',fmt(a.epoch)+' liaisons')
  a.sites.forEach((v,i)=>{
   d('far'+i,fmt(v)+' / '+fmt(cost[i])+' · +'+fmt(r[i])+'/s')
   on('expand-'+i,v>=P.price(c,i))
  })
  d('network','Relier '+P.provinces[a.favored]+' · secteur '+(a.epoch+1))
  on('connect-0',a.sites.every((x,i)=>x>=cost[i]))
 }else if(k===5){
  const rates=P.production(s)
  d('meter','Génération '+(1+c.generations))
  c.units.forEach((n,i)=>{
   d('units'+i,'× '+n)
   d('stock'+i,fmt(c.stock[i])+' '+['verres','pièces','phares'][i])
   d('cost'+i,n>=50?'Maximum':'+1 · '+fmt(P.cost(c,i))+(i===2?' pièces':' verres'))
   on('buy-'+i,n<50&&c.stock[i===2?1:0]>=P.cost(c,i))
  })
  d('factory','Capacités par seconde · '+rates.map((x,i)=>fmt(x)+' '+['verres','pièces','phares'][i]).join(' · '))
  d('send','Envoyer les phares · '+Math.floor(c.stock[2])+' / '+P.limit(c))
  on('launch-0',c.stock[2]>=P.limit(c))
 }
}

function colonySky(c){
 const a=c.far
 const point=(k,r)=>[270+Math.cos(k)*r,72+Math.sin(k)*r*.34]
 const stars=Array.from({length:135},(_,i)=>{
  const k=i*2.399963+c.key%100,r=9+Math.sqrt(i)*17,[x,y]=point(k,r),[u,v]=point(k+.13,r*.68)
  const lit=i<3+a.epoch%135
  return (lit?'<path d="M'+u+' '+v+'L'+x+' '+y+'" stroke="#76e7ed" opacity=".34"/>':'')+'<circle cx="'+x+'" cy="'+y+'" r="'+(lit?2.3:1.2)+'" fill="'+(lit?'#fbdfa3':'#536880')+'"/>'
 }).join('')
 return '<svg viewBox="0 0 540 145" aria-hidden="true"><defs><radialGradient id="gal"><stop stop-color="#f8d7a8"/><stop offset=".18" stop-color="#396e81"/><stop offset="1" stop-color="#06141e"/></radialGradient></defs><ellipse cx="270" cy="72" rx="220" ry="73" fill="url(#gal)"/>'+stars+'<circle cx="270" cy="72" r="6" fill="#ffffec"/></svg>'
}
