'use strict';
// The same controls move into the glass. They keep their input handlers,
// native focus, saved values and simulation updates across orientation changes.
window.Helm=(()=>{
 const icon=window.Cockpit.icon,by=id=>document.getElementById(id)
 const narrow=matchMedia('(max-width:760px),(max-height:520px),(pointer:coarse)')
 const names=['Machines','Flux','Études','Expériences','Atlas','Mémoire','Chantier','Refuge','Secteurs','Archipels','Pilotage','Automates','Expansion','Lignées','Confluence']
 const button=(cmd,sym,label,hint=label)=>'<button type="button" data-helm="'+cmd+'" title="'+hint+'" aria-label="'+hint+'">'+icon(sym)+(label?'<span>'+label+'</span>':'')+'</button>'
 const tool=(cmd,sym,hint)=>button(cmd,sym,'',hint)
 const shell=document.createElement('div')
 shell.id='helm';shell.hidden=true
 shell.innerHTML='<div class="helm-veil"></div>'+
  '<section id="helm-sheet" aria-labelledby="helm-title" hidden>'+
   '<div class="helm-head">'+tool('back','back','Tous les postes')+'<h2 id="helm-title"></h2>'+
    '<div class="helm-pages">'+tool('prev','back','Page précédente')+'<small></small>'+tool('next','go','Page suivante')+'</div>'+
    tool('size','expand','Agrandir ou réduire')+tool('hide','x','Retour à la carte')+'</div>'+
   '<div id="helm-content"><div id="helm-menu"></div><div id="helm-guide" hidden></div><div id="helm-related" hidden></div><div id="helm-tools"></div><div id="helm-hint"></div></div>'+
  '</section><div class="helm-dock" role="group" aria-label="Poste de commandement">'+
   button('menu','grid','Gestion')+button('goal','aim','Objectif')+
   '<div id="helm-fire"></div>'+button('auto','auto','Automates')+button('fleet','fleet','Flotte')+'</div>'
 document.body.append(shell)
 const sheet=by('helm-sheet'),content=by('helm-content'),menu=by('helm-menu'),tools=by('helm-tools')
 const find=cmd=>shell.querySelector('[data-helm="'+cmd+'"]')
 const map=by('telescope'),storage='heliograph.helm.v1'
 const homes=new Map(),moving=['console','dispatch','bridge','work','fire']
 let active=false,mode='',large=false,opening=false,native=false,last='',lastNav='',queued=false,returnTo=null
 const remember=on=>{try{if(on)sessionStorage.setItem(storage,'1');else sessionStorage.removeItem(storage)}catch{}}
 function restore(){
  try{if(narrow.matches&&sessionStorage.getItem(storage)==='1')window.Orbit.open(s)}catch{}
 }
 const screens=[14,10,11,12,13,0,1,2,6,7,4,8,3,5,9]
 function available(i){
  if(i===12||i===14)return X.on(s)
  if(i===13)return s.phase>0
  return !!tabs[i]&&s.phase>=tabs[i][1]
 }
 let category='',nextCheck=0,shortcut=''
 const categories=[
  ['empire','orbit','Empire'],['industry','factory','Production'],
  ['auto','auto','Automates'],['explore','lab','Progrès']
 ]
 const shortcuts=[
  ['tab-14','link','Confluence','Relier les galaxies'],
  ['jump-cities','city','Colonies','Bâtir sur Rive'],
  ['jump-frontier','radar','Explorer','Sonder un secteur'],
  ['jump-trade','trade','Commerce','Ouvrir une ligne'],
  ['jump-diplomacy','people','Diplomatie','Négocier un accord'],
  ['tab-4','atlas','Atlas','Envoyer une navette']
 ]
 function choose(group){
  category=group
  for(const item of menu.querySelectorAll('[data-group]'))item.hidden=item.dataset.group!==group
  for(const item of menu.querySelectorAll('[data-helm^="group-"]'))item.setAttribute('aria-pressed',String(item.dataset.helm==='group-'+group))
  menu.dataset.current=group
 }
 function directory(){
  const local=window.FleetUI.context()
  const keys=screens.filter(available)
  const sig=(local?.colony?local.index:'-')+':'+keys.join()+':'+!!document.fullscreenElement+':'+(s.total>=3)+':'+!!s.legacy
  if(last!==sig){
   last=sig
   const panes=[shortcuts,[
    ['tab-0','sail','Machines','Capter des grains'],
    ['tab-1','flux','Flux','Répartir l’énergie'],
    ['tab-10','tower','Pilotage','Régler le phare'],
    ['tab-12','factory','Expansion','Livrer les commandes'],
    ['tab-6','cargo','Chantier','Fournir le refuge'],
    ['tab-7','city','Refuge','Placer les bâtiments']
   ],[
    ['tab-11','auto','Phare','Gérer les tâches'],
    ['ex-3','factory','Usines','Automatiser les lignes'],
    ['ex-4','rules','Règles','Définir les conditions'],
    ['jump-governor','governor','Gouverneur','Déléguer les colonies'],
    ['jump-stock','cargo','Filières','Gérer les stocks'],
    ['jump-works','wrench','Ouvrages','Bâtir en orbite']
   ],[
    ['tab-2','lab','Études','Acheter une avancée'],
    ['tab-13','tree','Lignées','Choisir tes talents'],
    ['tab-5','memory','Mémoire','Consulter le cycle'],
    ['tab-3','games','Expériences','Lancer un défi'],
    ['tab-9','sea','Archipels','Partir en voyage'],
    ['tab-8','sector','Secteurs','Combattre les gardiens']
   ]].map(items=>items.filter(([cmd])=>{
    if(cmd.startsWith('tab-'))return available(+cmd.slice(4))
    if(cmd.startsWith('ex-'))return X.on(s)
    if(['jump-governor','jump-stock','jump-works'].includes(cmd))return !!s.legacy
    return true
   }))
   const groups=categories.filter((_,i)=>panes[i].length)
   if(!groups.some(([key])=>key===category))category=X.on(s)?'empire':'industry'
   const tile=([key,sym,label,hint])=>'<button data-helm="'+key+'">'+icon(sym)+'<span><b>'+label+'</b><small>'+(key==='jump-cities'&&local?.colony?'Bâtir sur '+local.name:hint)+'</small></span></button>'
   let html='<button data-helm="step">'+icon('aim')+'<span><small>Prochaine étape</small><b></b></span>'+icon('go')+'</button>'+
    '<div class="helm-switch" role="group" aria-label="Catégories">'+groups.map(([key,sym,label])=>button('group-'+key,sym,label)).join('')+'</div>'+
    panes.map((items,i)=>items.length?'<div class="helm-tiles" data-group="'+categories[i][0]+'">'+items.map(tile).join('')+'</div>':'').join('')
   const system=[button('guide','compass','Guide','Guide des icônes et raccourcis')]
   if(s.total>=3)system.push(button('log','log','Journal'))
   system.push(button('settings','settings','Réglages'))
   if(document.fullscreenEnabled)system.push(button('native','expand',document.fullscreenElement?'Fenêtré':'Plein écran'))
   menu.innerHTML=html+'<div class="helm-system">'+system.join('')+'</div>'
   choose(category);nextCheck=0
  }
  if(performance.now()<nextCheck)return
  nextCheck=performance.now()+800
  const [title,note,target,label]=window.Compass.next(s)
  const step=menu.querySelector('[data-helm="step"]')
  shortcut=target
  if(step.querySelector('b').textContent!==title)step.querySelector('b').textContent=title
  step.setAttribute('aria-label',title+' · '+label)
  step.title=note
 }
 function guide(){
  const row=(cmd,sym,label,detail)=>'<button data-helm="guide-'+cmd+'">'+icon(sym)+'<span><b>'+label+'</b><small>'+detail+'</small></span>'+icon('go')+'</button>'
  const local=window.FleetUI.context()
  let html=row('goal','aim','Prochaine étape','Voir ton objectif et ouvrir le bon écran.')+
   row('tab-0','sail','Produire des grains','Construire des machines pour alimenter le phare.')
  if(available(11))html+=row('tab-11','auto','Automates du phare','Déléguer les achats, les livraisons et la recherche.')
  if(available(12))html+=row('ex-3','factory','Automates industriels','Gérer la production et les commandes des ateliers.')+
   row('ex-4','rules','Règles','Choisir une condition et l’action à déclencher.')
  html+='<h3>Dans la carte 3D</h3>'+row('fleet','fleet','Commander la flotte','Sélectionner les vaisseaux et choisir une destination.')+
   row('jump-frontier','radar','Explorer','Envoyer une sonde vers un secteur voisin.')+
   row('jump-cities','city','Administrer '+(local?.colony?local.name:'Rive'),'Bâtir une ville, affecter des habitants et organiser le fret.')+
   row('jump-trade','trade','Commercer','Ouvrir une ligne entre deux systèmes.')+
   row('jump-diplomacy','people','Négocier','Rencontrer les peuples et conclure des alliances.')
  if(s.legacy)html+='<h3>Confluence</h3>'+row('jump-works','wrench','Ouvrages','Choisir une orbite et lancer un chantier.')+
   row('jump-stock','cargo','Filières','Voir les six stocks et choisir quoi fabriquer.')+
   row('jump-governor','governor','Gouverneur','Automatiser les colonies, le commerce et les renforts.')+
   row('jump-crisis','alert','Crises','Choisir les secours à envoyer.')+
   row('jump-network','gate','Traversées','Choisir une mission et relier une nouvelle galaxie.')
  else if(available(14))html+=row('tab-14','link','Confluence','Découvrir les traversées entre galaxies.')
  by('helm-guide').innerHTML=html+'<h3>Gestes</h3><p>Touche une planète dans l’Atlas pour la gérer. En orbite, touche un vaisseau, puis Sélection pour composer ton escadre. Choisis Envoyer, touche la destination et confirme le trajet. Glisse sur la carte pour tourner. Écarte deux doigts pour te rapprocher. Dans un menu, fais défiler les options ou utilise les flèches en haut.</p>'+row('manual','log','Manuel de vol','Consulter toutes les commandes de la carte.')
 }
 // Arrows give an alternative to swiping for every tall panel, including
 // story choices and the tactical command deck on small landscape screens.
 function pager(box,controls){
  const max=box.scrollHeight-box.clientHeight
  const top=box.scrollTop,step=Math.max(1,box.clientHeight-Math.min(80,box.clientHeight*.32))
  controls.hidden=max<2
  if(max<2)return
  const [prev,next]=controls.querySelectorAll('button')
  prev.disabled=top<1;next.disabled=top>=max-1
  const n=Math.ceil(max/step)+1
  const count=controls.querySelector('small')
  const label=(next.disabled?n:Math.min(n-1,1+Math.round(top/step)))+'/'+n
  if(count&&count.textContent!==label)count.textContent=label
 }
 function turn(box,forward){
  const h=box.clientHeight
  box.scrollTop+=(forward?1:-1)*Math.max(1,h-Math.min(80,h*.32))
  measure()
 }
 const page=document.querySelector('dialog #page')
 const bar=(where,label)=>{
  const div=document.createElement('div');div.className='helm-pages '+label;div.hidden=true
  div.innerHTML=tool('prev','back','Page précédente')+'<small></small>'+tool('next','go','Page suivante')
  where.append(div);return div
 }
 const story=bar(page.parentElement,'helm-story')
 const field=bar(document.body,'helm-field')
 const panels=[map.querySelector('.nav-deck'),map.querySelector('.province'),map.querySelector('.scope-base')]
 let current=null
 function measure(){
  if(!active||queued)return
  queued=true
  requestAnimationFrame(()=>{
   queued=false
   if(!active)return
   if(!sheet.hidden)pager(content,sheet.querySelector('.helm-pages'))
   if(page.parentElement.open)pager(page,story)
   current=panels.find(box=>box?.clientHeight)
   if(!sheet.hidden||!current){field.hidden=true;return}
   pager(current,field)
   field.classList.toggle('over-chart',current.classList.contains('touch-deck'))
   if(!field.hidden){
    const rect=current.getBoundingClientRect()
    const side=rect.left>map.getBoundingClientRect().left+100
    field.classList.toggle('side',side)
    field.style.top=rect.top+'px';field.style.left=rect.left+(side?0:rect.width/2)+'px'
   }
  })
 }
 for(const box of [content,page,...panels])box.addEventListener('scroll',measure,{passive:true})
 for(const [controls,box] of [[story,()=>page],[field,()=>current]]){
  controls.addEventListener('click',e=>{
   const el=e.target.closest('button')
   if(el&&box())turn(box(),el.dataset.helm==='next')
  })
 }
 const resize=new ResizeObserver(measure)
 for(const box of [content,page,...panels])resize.observe(box)
 window.addEventListener('resize',measure)
 function hide(){
  if(!active)return
  mode='';sheet.hidden=true;shell.classList.remove('show')
  map.inert=false
  if(returnTo?.isConnected&&!returnTo.closest('[hidden]'))returnTo.focus({preventScroll:true})
  returnTo=null;measure()
 }
 const related=by('helm-related')
 const symbols=['sail','flux','lab','games','atlas','memory','cargo','city','sector','sea','tower','auto','factory','tree','link']
 // Related destinations are explicit. Browsing them never moves the 3D camera.
 const links=[
  [1,11,2],[0,2],[13,3,1],[2,5],[8,14],[13,2],
  [7,1],[6,1],[4,14],[3,12],[0,11],[10,12],[11,14],[2,5],[12,4]
 ]
 const advice=[
  'Achète des machines pour capter davantage de grains.',
  'Répartis la production entre tes ateliers.',
  'Choisis une avancée à financer avec tes indices.',
  'Choisis une expérience pour gagner des ressources.',
  'Envoie une navette ou ouvre la carte des systèmes.',
  'Consulte tes héritages avant de relancer un cycle.',
  'Prépare les livraisons qui alimentent le refuge.',
  'Choisis une parcelle dans la vue 3D ou sur le plan.',
  'Prépare ton escadre avant de défier un gardien.',
  'Choisis une destination et prépare ton voyage.',
  'Sélectionne un poste pour régler la production.',
  'Active les tâches que tu veux déléguer.',
  'Organise les ateliers, les commandes et les règles.',
  'Dépense tes points pour spécialiser cette partie.',
  'Coordonne les colonies et les projets intergalactiques.'
 ]
 function showRelated(){
  related.hidden=mode!=='tab'
  if(related.hidden)return
  const local=window.FleetUI.context()
  const back=button('resume-map',local?.surface?'city':'orbit',local?.name||'Carte 3D','Revenir à la sélection en 3D')
  const go3d=({0:'Phare',4:'Atlas 3D',7:'Sol 3D',8:'Secteurs 3D',12:'Industrie 3D'})[tab]
  const near=links[tab].filter(available).slice(0,go3d?1:2)
  const html='<p>'+icon(symbols[tab])+advice[tab]+'</p><div>'+back+
   (go3d?button('show-3d','box3d',go3d,'Centrer la carte sur '+go3d):'')+
   near.map(k=>button('related-'+k,symbols[k],names[k])).join('')+'</div>'
  if(related.innerHTML!==html)related.innerHTML=html
 }
 function display(next,reset=true){
  if(!active)return
  if(sheet.hidden)returnTo=document.activeElement
  mode=next;shell.dataset.mode=mode;sheet.hidden=false;shell.classList.add('show')
  map.inert=true
  if(mode==='menu'){nextCheck=0;directory()}
  by('helm-guide').hidden=mode!=='guide'
  if(mode==='guide'&&reset)guide()
  const heading=mode==='guide'?'Guide':mode==='menu'?'Commandement':mode==='goal'?'Objectif':mode==='locked'?'Automates':names[tab]
  by('helm-title').textContent=heading
  find('back').hidden=mode==='menu'
  menu.hidden=mode!=='menu'
  by('helm-hint').hidden=mode!=='locked'&&!(mode==='tab'&&!tab&&!by('pane'))
  by('helm-hint').textContent=mode==='locked'?'Après le premier signal, choisis les tâches à déléguer ici. Ouvre Objectif pour suivre ta progression.':'Capte six grains pour révéler les machines. La première voile en coûte huit.'
  showRelated()
  const showEx=mode==='tab'&&tab===11&&X.on(s)
  tools.hidden=!showEx
  if(showEx&&!tools.childNodes.length)tools.innerHTML=button('gov','governor','Gouverneur')+button('ex-3','factory','Industrie')+button('ex-4','rules','Règles')
  sheet.classList.toggle('large',large||mode==='tab'&&tab===9&&!!s.voyage.job)
  if(reset){content.scrollTop=0;find('hide').focus({preventScroll:true})}
  measure()
 }
 function visit(i,sub){
  if(!active||!available(i))return
  opening=true
  try{
   if(tab!==i||sub!==undefined)interact('tab-'+i)
   if(sub!==undefined)interact('xpage-'+sub)
  }finally{opening=false}
  display('tab')
 }
 function action(cmd){
  if(cmd.startsWith('group-')){choose(cmd.slice(6));measure();return}
  if(cmd==='resume-map'){hide();return}
  if(cmd==='show-3d'){hide();window.Orbit.panel(s,tab);return}
  if(cmd.startsWith('related-')){visit(+cmd.slice(8));return}
  if(cmd==='step'){
   if(!shortcut||['jump','resume','start','log'].includes(shortcut))action('goal')
   else{
    if(tab===9)interact('tab-0')
    window.Compass.go(shortcut)
   }
   return
  }
  if(cmd==='guide'){display('guide');return}
  if(cmd.startsWith('guide-'))cmd=cmd.slice(6)
  if(cmd==='manual'){hide();map.querySelector('.scope-help').hidden=false;return}
  if(cmd.startsWith('jump-')){
   if(tab===9)interact('tab-0')
   window.Compass.go(cmd.slice(5));return
  }
  if(cmd==='hide'){hide();return}
  if(cmd==='menu'||cmd==='back'){
   if(mode==='menu'&&cmd==='menu')hide();else display('menu')
  }else if(cmd==='goal'){
   if(mode==='goal'){hide();return}
   if(tab===9||tab===12)interact('tab-0')
   display('goal')
  }else if(cmd==='auto'){
   if(mode==='tab'&&tab===11)hide()
   else if(available(11))visit(11)
   else display('locked')
  }else if(cmd==='fleet'){
   if(tab===9)interact('tab-0')
   hide();window.FleetUI.fleet(s)
  }
  else if(cmd==='gov')window.Compass.open('governor')
  else if(cmd==='size'){large=!sheet.classList.contains('large');sheet.classList.toggle('large',large);measure()}
  else if(cmd==='next'||cmd==='prev')turn(content,cmd==='next')
  else if(cmd.startsWith('tab-'))visit(+cmd.slice(4))
  else if(cmd.startsWith('ex-'))visit(12,+cmd.slice(3))
  else if(cmd==='settings'||cmd==='log')interact(cmd)
  else if(cmd==='native'){
   if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})
   else document.documentElement.requestFullscreen({navigationUI:'hide'}).then(()=>{native=true}).catch(()=>toast('Le navigateur conserve ses barres de navigation.'))
  }
 }
 shell.addEventListener('click',e=>{
  if(e.target.classList.contains('helm-veil'))hide()
  const b=e.target.closest('[data-helm]')
  if(b&&!b.disabled)action(b.dataset.helm)
 })
 document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)native=false;if(active&&mode==='menu')directory()})
 window.addEventListener('keydown',e=>{
  if(!active||!mode||page.parentElement.open||e.key!=='Escape')return
  e.preventDefault();e.stopImmediatePropagation();hide()
 },true)
 function mount(){
  if(active||!narrow.matches)return
  active=true;last='';lastNav='';large=false
  document.body.classList.add('at-helm')
  map.removeAttribute('aria-modal');map.setAttribute('role','region')
  for(const id of moving){
   const el=by(id),slot=document.createComment(id)
   el.before(slot);homes.set(el,slot)
   const parent=id==='fire'?by('helm-fire'):content
   parent.append(el)
  }
  // Keep the opening map at its full size outside the helm. Its empty
  // workspace also determines the projection used by the first Atlas.
  if(!by('work').childElementCount){
   by('work').innerHTML='<div id="waypoint"></div>'
   window.Compass.refresh(s,true)
  }
  shell.hidden=false;remember(true)
  if(tab===9||tab===12||tab===14)display('tab')
  refresh()
 }
 function unmount(){
  if(!active)return
  hide();window.FleetUI.detach();active=false;shell.hidden=field.hidden=story.hidden=true
  document.body.classList.remove('at-helm')
  for(const [el,slot] of homes)slot.replaceWith(el)
  if(by('work').childElementCount===1)by('work').querySelector('#waypoint')?.remove()
  homes.clear();remember(false)
  by('fire').removeAttribute('aria-label');by('fire').removeAttribute('title');delete by('fire').dataset.stock
  if(native&&document.fullscreenElement)document.exitFullscreen().catch(()=>{})
  native=false
 }
 function refresh(){
  if(!active)return
  const key=[tab,room,exPage,deck,s.phase,s.voyage.job?.kind,!!s.voyage.prize,!!s.voyage.ritual,!!by('pane')].join('/')
  if(lastNav!==key){
   lastNav=key
   if(mode&&!opening)display(mode==='locked'&&s.phase?'menu':mode,false)
  }
  if(mode==='menu')directory()
  const goal=find('goal'),auto=find('auto')
  const go=by('target')?.querySelector('[data-act=jump]')
  goal.classList.toggle('ready',X.on(s)|| (go?!go.disabled:ready(s)))
  goal.classList.toggle('urgent',!!s.legacy?.crisis.active)
  goal.classList.toggle('here',mode==='goal')
  auto.classList.toggle('here',mode==='tab'&&tab===11)
  auto.classList.toggle('running',!!s.phase&&activeRules(s)>0)
  find('menu').classList.toggle('here',mode==='menu')
  find('fleet').classList.toggle('here',window.FleetUI.active()&&!mode)
  const fire=by('fire')
  if(tab===9||tab===12)txt('fire',s.phase>=3?'Impulsion':'Capter')
  const amount=fmt(s.a[0])+' ϟ'
  const gain='+'+fmt(impulse(s))+' ϟ'
  if(fire.title!==gain)fire.title=gain
  if(fire.dataset.stock!==amount)fire.dataset.stock=amount
  const note=fire.textContent+' · '+gain+' · Stock '+amount
  if(fire.getAttribute('aria-label')!==note)fire.setAttribute('aria-label',note)
  measure()
 }
 function after(a){
  if(!active||opening)return
  if(['tab','deck','return','catchup','industry','embark','beyond','reset','jump','xpage','room','acttwo'].includes(a))display('tab')
  refresh()
 }
 return {mount,unmount,visit,hide,refresh,after,restore,available,guide:()=>display('guide'),active:()=>active,showing:()=>active&&!!mode}
})()
