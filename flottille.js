'use strict';
window.FleetUI=(()=>{
 const A=window.Armada,F=window.Battlefield,{icon}=window.Cockpit
 const {max,min,hypot}=Math
 const clamp=(n,lo,hi)=>min(hi,max(lo,n))
 const root=document.querySelector('#telescope'),world=root.querySelector('.scope-world')
 const top=document.createElement('div'),deck=document.createElement('div'),map=document.createElement('div')
 top.className='war-head';deck.className='war-deck';map.className='war-map';map.tabIndex=0
 map.setAttribute('aria-label','Champ de bataille. Glisse pour sélectionner et touche pour donner un ordre.')
 const find=q=>root.querySelector(q),btn=(cmd,sym,hint,text='')=>'<button data-war="'+cmd+'" title="'+hint+'" aria-label="'+hint+'">'+icon(sym)+(text?'<span>'+text+'</span>':'')+'</button>'
 const shipIcon=i=>'<svg width="30" height="30" viewBox="0 0 32 32" fill="#204555" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="'+[
  'M16 2 22 17 29 24 28 28 19 24 16 28 13 24 4 28 3 24 10 17Z M16 9v11',
  'M16 2 22 9 22 25 16 29 10 25 10 9Z M6 9 10 15 10 23 3 27Z M26 9 22 15 22 23 29 27Z M13 16h6m-6 4h6',
  'M16 5 21 16 21 25 11 25 11 16Z M6 3l3 5v17H3V8Z M26 3l3 5v17h-6V8Z M16 24v6',
  'M16 2 27 9 27 23 16 30 5 23 5 9Z M14 9h4v5h5v4h-5v5h-4v-5H9v-4h5Z'][i]+'"/></svg>'
 top.innerHTML='<div class="war-title">'+icon('fleet')+'<div><small></small><strong></strong></div></div><div class="war-stats"><span id="war-money"></span><span id="war-count"></span><span id="war-foe"></span></div><div class="war-window">'+btn('help','help','Aide tactique')+btn('pause','play','Lancer le combat','Engager')+btn('exit','x','Retour à la carte')+'</div>'
 const modes=[['all','fleet','Sélectionner la flotte · F','Flotte'],['sweep','route','Avancer en engageant les ennemis · A','Assaut'],['hold','pause','Tenir la position · H','Tenir'],['shape','flux','Changer de formation','Chevron'],['shield','sector','Réduire les dégâts pendant 5 s · B','Bouclier'],['pulse','focus','Viser une frappe orbitale · V','Frappe']]
 deck.innerHTML='<div class="war-selection"><small>COMMANDE</small><strong></strong><div class="war-vitals"><i></i></div></div><div class="war-actions">'+modes.map(m=>btn(...m)).join('')+'</div><div class="war-yard"><div class="war-row"><small>CHANTIER</small><div class="war-queue"></div></div><div class="war-build">'+A.stats.slice(0,4).map((u,i)=>'<button data-war="build-'+i+'" aria-label="Construire · '+u.name+'" title="'+u.role+' · '+u.time+' s">'+shipIcon(i)+'<span>'+u.name+'<b>⬡ '+u.cost+'</b></span></button>').join('')+'</div></div>'
 map.innerHTML='<div class="war-health"></div><div class="war-box" hidden></div><div class="war-zoom">'+btn('plus','more','Zoom avant')+btn('center','aim','Recentrer la vue')+btn('minus','less','Zoom arrière')+'</div><div class="war-banner" role="status"></div><div class="war-tip"></div><div class="war-result" hidden><small></small><strong></strong><p></p><div>'+btn('again','spin','Nouvel exercice','Rejouer')+btn('done','go','Terminer','Continuer')+'</div></div><div class="war-help" hidden><b>Défends ton chantier et élimine les forces rouges.</b><p>Sélectionne des vaisseaux par clic ou rectangle. Maj ajoute à la sélection. Double-clic pour sélectionner une classe. F sélectionne la flotte. Ctrl + 1 à 3 mémorise un groupe, 1 à 3 le rappelle.</p><p>Clic ou toucher sur le vide pour déplacer la sélection, sur un ennemi pour concentrer le feu. Le clic droit donne aussi un ordre. Maj enchaîne les destinations. Clique sur le chantier puis sur le terrain pour fixer le ralliement.</p><p>Occupe les cercles dorés pour accélérer la production de métal. Touche un vaisseau du chantier pour le commander, ou une icône dans la file pour annuler. Les renforts ennemis cessent si tu élimines toute leur flotte.</p><p>A · assaut en mouvement　 H · tenir　 B · bouclier　 V · frappe puis cible　 Espace · pause tactique. Glisse avec deux doigts ou le bouton central pour déplacer la caméra. Pince ou utilise la molette pour zoomer.</p>'+btn('help','back','Retour','Retour')+'</div>'
 root.prepend(top);root.append(deck);world.append(map)
 const q=cmd=>find('[data-war="'+cmd+'"]'),box=find('.war-box'),bars=find('.war-health'),help=find('.war-help'),result=find('.war-result')
 const put=(n,text)=>{if(n.textContent!==text)n.textContent=text}
 let b=null,s=null,v=null,cam=null,last=0,stamp=0,hoverTime=0,notice='',drag=null,queueKey='',lastTap={},lastSound=0,leaveFull=false
 const hands=new Map(),badges=new Map()
 const active=()=>!!b
 function feedback(message){notice=message;stamp=performance.now()+1650}
 const picked=()=>A.ships(b,0).filter(u=>v.selected.includes(u.id))
 function select(ids){
  v.selected=Array.from(new Set(ids)).filter(id=>A.byId(b,id)?.side===0)
  v.yard=false;v.mode='move'
 }
 function center(){v.x=0;v.z=0;v.zoom=1}
 function mount(battle){
  b=battle;last=0;stamp=0;lastTap={};drag=null;hands.clear();box.hidden=true
  help.hidden=true;result.hidden=true;lastSound=b.serial;queueKey='';find('.war-queue').innerHTML=''
  if(b.state==='run')b.state='paused'
  v={x:0,z:0,zoom:1,clock:0,selected:[],mode:'move',groups:[[],[],[]],yard:false,hover:-1}
  delete root.dataset.battle
  select(A.ships(b,0).map(u=>u.id))
  put(find('.war-title small'),b.drill?'SIMULATION  /  EXERCICE '+(s.drillNumber||1):'SECTEUR '+(b.stage+1)+'  /  '+(b.boss?'GARDIEN':'CONTACT'))
  put(find('.war-title strong'),b.name)
  cam=null;map.focus({preventScroll:true});hud()
 }
 function practice(){
  s.drillNumber=(s.drillNumber||0)+1
  const n=s.drillNumber-1
  s.drill=A.create({drill:true,seed:s.core.key+79*n,name:['Le brise-lames','Les anneaux','La sentinelle'][n%3],stage:[0,3,5][n%3],boss:n%3===2})
  mount(s.drill)
 }
 function enter(state){
  if(b||state.pending||root.dataset.error)return
  s=state
  leaveFull=!window.Orbit.active()
  const real=state.phase>=9&&state.mapRun?.mode==='fight'
  if(leaveFull)window.Orbit.open(state)
  root.classList.add('at-war')
  if(real)mount(window.Sectors.deploy(s))
  else if(s.drill&&!A.ended(s.drill))mount(s.drill)
  else practice()
  save()
 }
 function exit(){
  if(!b)return
  if(b.state==='run')b.state='paused'
  const campaign=!b.drill
  b=null;cam=null;drag=null;hands.clear();root.classList.remove('at-war')
  if(leaveFull||campaign)window.Orbit.close()
  if(campaign)interact('tab-8')
  else {render(true);save()}
 }
 function pause(){
  if(b?.state==='run'){A.toggle(b);save();hud()}
  hands.clear();drag=null;box.hidden=true
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
 window.addEventListener('blur',pause)
 function action(cmd){
  if(!b)return
  if(cmd==='exit'||cmd==='done'){exit();return}
  if(cmd==='again'&&b.drill&&A.ended(b)){practice();save();return}
  if(cmd==='help'){pause();help.hidden=!help.hidden;return}
  if(!help.hidden)return
  if(cmd==='center')center()
  if(cmd==='plus'||cmd==='minus')zoom(cmd==='plus'?1.24:1/1.24)
  if(A.ended(b))return
  const i=Number(cmd.split('-')[1])
  if(cmd==='pause'){A.toggle(b);last=0}
  if(cmd.startsWith('build-')&&A.build(b,i))feedback(A.stats[i].name+' · construction lancée')
  if(cmd.startsWith('cancel-')&&A.cancel(b,i))feedback('Commande remboursée')
  if(cmd==='all')select(A.ships(b,0).map(u=>u.id))
  if(cmd==='shape'){b.formation=(b.formation+1)%3;feedback('Prochain déplacement · '+A.formations[b.formation])}
  if(cmd==='hold'){A.command(b,v.selected,'hold');v.mode='move';feedback('Position maintenue')}
  if(cmd==='sweep'){v.mode=v.mode==='sweep'?'move':'sweep';if(v.mode==='sweep')feedback('Choisis la destination de l’assaut')}
  if(cmd==='shield'&&A.ability(b,'shield'))feedback('Boucliers renforcés · 5 s')
  if(cmd==='pulse'&&b.state==='run'&&b.pulseCD<=0){v.mode=v.mode==='pulse'?'move':'pulse';if(v.mode==='pulse')feedback('Désigne la zone de frappe')}
  tone(480);hud();save()
 }
 root.addEventListener('click',e=>{
  const btn=e.target.closest('button[data-war]')
  if(b&&btn&&!btn.disabled)action(btn.dataset.war)
 })
 window.addEventListener('keydown',e=>{
  if(!b||e.metaKey||e.altKey||e.repeat)return
  const k=e.key.toLowerCase()
  if(k==='escape'){
   if(!help.hidden)help.hidden=true
   else if(v.mode!=='move')v.mode='move'
   else exit()
  }else if(/^[123]$/.test(k)){
   const index=+k-1
   if(e.ctrlKey){v.groups[index]=v.selected.slice();feedback('Groupe '+k+' enregistré')}
   else select(v.groups[index])
  }else if(!e.ctrlKey){
   const cmd=({' ':'pause',f:'all',a:'sweep',h:'hold',b:'shield',v:'pulse','+':'plus','-':'minus','?':'help'})[k]
   if(!cmd)return
   action(cmd)
  }else return
  e.preventDefault();e.stopImmediatePropagation()
 },true)
 function zoom(ratio,anchor){
  v.zoom=clamp(v.zoom*ratio,.8,4.5)
  if(v.zoom<=1){v.x=0;v.z=0}
  else if(anchor&&cam){
   const old=cam.ground(anchor.x,anchor.y)
   const next=F.camera(cam.w,cam.h,v).ground(anchor.x,anchor.y)
   v.x=clamp(v.x+old.x-next.x,-1.92,1.92)
   v.z=clamp(v.z+old.z-next.z,-1.09,1.09)
  }
  if(cam)cam=F.camera(cam.w,cam.h,v)
 }
 function pan(dx,dy){
  const u=cam.ground(cam.w*.5,cam.h*.5),w=cam.ground(cam.w*.5+dx,cam.h*.5+dy)
  v.x=clamp(v.x+u.x-w.x,-1.92,1.92);v.z=clamp(v.z+u.z-w.z,-1.09,1.09)
 }
 function local(e){
  const r=map.getBoundingClientRect()
  return {x:e.clientX-r.left,y:e.clientY-r.top}
 }
 function hit(p){
  let nearest=null,best=Infinity
  for(const u of b.units){
   const q=cam.project(u),d=hypot(q.x-p.x,q.y-p.y)
   const r=max(17,q.ratio*A.stats[u.kind].r*1.16)
   if(d<r&&d/(r+22)<best){nearest=u;best=d/(r+22)}
  }
  return nearest
 }
 function tap(p,shift,right){
  if(A.ended(b))return
  const u=hit(p),target=cam.ground(p.x,p.y),now=performance.now()
  if(v.mode==='pulse'){
   if(A.ability(b,'pulse',target))feedback('Frappe engagée')
   v.mode='move'
  }else if(u&&!u.side&&!right){
   if(u.kind===5){select([]);v.yard=true;feedback('Place le point de ralliement sur la carte')}
   else if(lastTap.id===u.id&&now-lastTap.at<360)select(A.ships(b,0).filter(o=>o.kind===u.kind).map(o=>o.id))
   else select(shift?(v.selected.includes(u.id)?v.selected.filter(id=>id!==u.id):v.selected.concat(u.id)):[u.id])
   lastTap={id:u.id,at:now}
  }else if(v.yard){
   b.rally=target;feedback('Point de ralliement fixé');v.yard=false
  }else if(!v.selected.length)feedback('Sélectionne un vaisseau ou la flotte')
  else{
   const kind=u?.side?'attack':v.mode
   if(A.command(b,v.selected,kind,target,u?.id||0,shift)){
    v.ping={...target,until:v.clock+.7,color:u?.side?'#ff7965':'#59ffdf'}
    feedback(shift?'Ordre ajouté':kind==='attack'?'Feu concentré · '+A.stats[u.kind].name:kind==='sweep'?'Assaut engagé':'Déplacement · '+A.formations[b.formation])
   }
   v.mode='move'
  }
  tone(u?.side?285:650);save();hud()
 }
 map.oncontextmenu=e=>e.preventDefault()
 map.addEventListener('wheel',e=>{
  if(!cam||!help.hidden)return
  e.preventDefault();zoom(Math.exp(-clamp(e.deltaY*.0017,-.38,.38)),local(e))
 },{passive:false})
 map.onpointerdown=e=>{
  if(!cam||e.target.closest('button,.war-help,.war-result')||!help.hidden)return
  map.setPointerCapture(e.pointerId)
  const p=local(e)
  hands.set(e.pointerId,p)
  drag=hands.size===1?{start:p,button:e.button,shift:e.shiftKey,pan:e.button===1||e.altKey}:null
  box.hidden=true
 }
 map.onpointermove=e=>{
  if(!cam)return
  const p=local(e),last=hands.get(e.pointerId)
  v.cursor=cam.ground(p.x,p.y)
  if(!last){v.hover=hit(p)?.id||-1;return}
  hands.set(e.pointerId,p)
  if(hands.size===2){
   const other=Array.from(hands.values()).find(q=>q!==p)
   const d=q=>max(12,hypot(other.x-q.x,other.y-q.y))
   zoom(d(p)/d(last),{x:(p.x+other.x)/2,y:(p.y+other.y)/2});pan((p.x-last.x)/2,(p.y-last.y)/2);return
  }
  if(!drag)return
  const u=drag.start
  if(!drag.moved&&hypot(u.x-p.x,u.y-p.y)<6)return
  drag.moved=true
  if(drag.pan||drag.button===2){pan(p.x-last.x,p.y-last.y);return}
  box.hidden=false
  Object.assign(box.style,{left:min(u.x,p.x)+'px',top:min(u.y,p.y)+'px',width:Math.abs(u.x-p.x)+'px',height:Math.abs(u.y-p.y)+'px'})
 }
 map.onpointerup=e=>{
  const info=drag;hands.delete(e.pointerId);drag=null;box.hidden=true
  if(!info||!b||!cam)return
  const u=info.start,p=local(e)
  if(!info.moved&&!info.pan)tap(p,info.shift,info.button===2)
  else if(!info.pan&&info.button!==2){
   const ids=A.ships(b,0).filter(unit=>{
    const v=cam.project(unit)
    return (v.x-p.x)*(v.x-u.x)<=0&&(v.y-p.y)*(v.y-u.y)<=0
   }).map(o=>o.id)
   select(info.shift?v.selected.concat(ids):ids)
  }
 }
 map.onpointercancel=map.onlostpointercapture=e=>{hands.delete(e.pointerId);drag=null;box.hidden=true}
 function hud(){
  if(!b)return
  const all=A.ships(b,0),foes=A.ships(b,1),team=picked(),yard=A.base(b)
  const done=A.ended(b),running=b.state==='run'
  const live=running?'Pause':b.state==='ready'?'Engager':'Reprendre'
  const pause=q('pause')
  if(pause.dataset.status!==b.state){
   pause.dataset.status=b.state
   pause.innerHTML=icon(running?'pause':'play')+'<span>'+live+'</span>'
   pause.setAttribute('aria-label',live+' · Espace')
   pause.title=live+' · Espace';pause.disabled=done
  }
  put(find('#war-money'),'⬡ '+Math.floor(b.credits)+'  +'+A.income(b).toFixed(1)+'/s')
  put(find('#war-count'),all.length+'/'+A.cap+' alliés')
  put(find('#war-foe'),foes.length+' hostiles')
  put(find('.war-selection strong'),v.yard?'Chantier':team.length===1?A.stats[team[0].kind].name:team.length+' sélectionnés')
  put(find('.war-selection small'),v.yard?'RALLIEMENT':team.some(u=>u.target)?'CIBLE VERROUILLÉE':'GROUPE ACTIF')
  const hp=v.yard&&yard?[yard]:team
  const sum=k=>hp.reduce((n,u)=>n+u[k],0)
  find('.war-vitals i').style.width=100*sum('hp')/max(1,sum('max'))+'%'
  put(q('shape').lastElementChild,A.formations[b.formation])
  for(const key of ['shield','pulse']){
   const cd=b[key+'CD']
   q(key).disabled=!running||cd>0
   put(q(key).lastElementChild,cd>0?Math.ceil(cd)+' s':key==='shield'?'Bouclier':'Frappe')
  }
  for(const k of ['hold','sweep','shape'])q(k).disabled=done||!team.length
  for(const k of ['pulse','sweep'])q(k).classList.toggle('armed',v.mode===k)
  for(let i=0;i<4;i++)q('build-'+i).disabled=done||b.credits<A.stats[i].cost||b.queue.length>=6||!A.room(b)
  const sig=b.queue.map(x=>x.kind).join('-')
  if(queueKey!==sig){
   queueKey=sig
   find('.war-queue').innerHTML=b.queue.map((u,i)=>'<button data-war="cancel-'+i+'" aria-label="Annuler · '+A.stats[u.kind].name+'" title="Annuler · '+A.stats[u.kind].name+'">'+shipIcon(u.kind)+'</button>').join('')
  }
  if(b.queue.length)q('cancel-0').style.setProperty('--ready',(100-100*b.queue[0].left/A.stats[b.queue[0].kind].time)+'%')
  const eta=b.waves.length?Math.ceil(b.waves[0]-b.time):0
  put(find('.war-yard small'),b.queue.length?'FILE · '+Math.ceil(b.queue[0].left)+' s':'CHANTIER')
  put(find('.war-tip'),stamp>performance.now()?notice:b.state==='ready'?'Prépare ta flotte puis appuie sur ▶ pour engager.':b.state==='paused'?'Pause tactique · les ordres restent disponibles':v.mode==='pulse'?'Désigne la zone de frappe':eta?'Renforts hostiles dans '+eta+' s':'Élimine les derniers hostiles')
  put(find('.war-banner'),done?'':b.state==='run'?'':b.state==='ready'?'Défends le chantier':'Pause tactique')
  result.hidden=!done||b.time-b.finished<.77
  if(!result.hidden){
   put(result.querySelector('small'),b.drill?'EXERCICE TERMINÉ':b.name)
   put(result.querySelector('strong'),b.state==='won'?'Victoire':'Chantier détruit')
   put(result.querySelector('p'),b.kills+' hostiles détruits · '+b.lost+' pertes · '+b.built+' construits'+(!b.drill?' · '+(b.state==='won'?all.length+' survivants embarqués':'Secours disponible dans Secteurs'):''))
   q('again').hidden=!b.drill
  }
 }
 function drawBars(){
  const seen=new Set()
  for(const u of b.units){
   let badge=badges.get(u.id)
   if(!badge){
    badge=document.createElement('div');badge.dataset.vessel=u.id
    badge.innerHTML='<i></i>';badges.set(u.id,badge);bars.append(badge)
   }
   badge.dataset.side=u.side;badge.dataset.kind=u.kind;seen.add(u.id)
   const p=cam.project(u),r=clamp(p.ratio*A.stats[u.kind].r,9,47)
   badge.style.transform='translate('+p.x+'px,'+p.y+'px)'
   badge.classList.toggle('selected',v.selected.includes(u.id))
   badge.style.setProperty('--r',r+'px')
   badge.style.setProperty('--health',u.hp/u.max)
  }
  for(const [id,badge] of badges)if(!seen.has(id)){badge.remove();badges.delete(id)}
 }
 function frame(draw,w,h,ms,reduced){
  const dt=last?min(.25,(ms-last)/1000):0;last=ms
  v.clock+=dt
  const before=b.state
  A.update(b,dt)
  if(before!==b.state&&A.ended(b)){
   if(!b.drill)window.Sectors.settle(s,b)
   save();render(true)
  }
  v.selected=v.selected.filter(i=>!!A.byId(b,i))
  cam=F.camera(w,h,v)
  draw(cam,reduced?0:b.time,[{level:0,scale:cam.scale,offset:cam.offset,alpha:1,paint:a=>F.paint(a,b,v,reduced)}])
  drawBars();hud()
  if(lastSound!==b.serial){
   const burst=b.events.find(e=>e.id>lastSound&&e.kind==='boom')
   const shot=b.events.some(e=>e.id>lastSound&&['pulse','beam','hit'].includes(e.kind))
   if(burst||shot)window.FleetSound?.(!!burst)
   lastSound=b.serial
  }
  root.dataset.battle=b.state
 }
 return {enter,active,exit,frame}
})()
