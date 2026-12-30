'use strict';
// The same controls move into the glass. They keep their input handlers,
// native focus, saved values and simulation updates across orientation changes.
window.Helm=(()=>{
 const icon=window.Cockpit.icon,by=id=>document.getElementById(id)
 const narrow=matchMedia('(max-width:760px),(max-height:520px),(pointer:coarse)')
 const names=['Machines','Flux','Études','Expériences','Atlas','Mémoire','Chantier','Refuge','Secteurs','Archipels','Pilotage','Automates','Expansion','Lignées','Confluence']
 const symbols=['sail','flux','lab','games','atlas','memory','cargo','city','sector','sea','tower','auto','stars','tree','route']
 const button=(cmd,sym,label,hint=label)=>'<button type="button" data-helm="'+cmd+'" title="'+hint+'" aria-label="'+hint+'">'+icon(sym)+(label?'<span>'+label+'</span>':'')+'</button>'
 const tool=(cmd,sym,hint)=>button(cmd,sym,'',hint)
 const shell=document.createElement('div')
 shell.id='helm';shell.hidden=true
 shell.innerHTML='<div class="helm-veil"></div>'+
  '<section id="helm-sheet" aria-labelledby="helm-title" hidden>'+
   '<div class="helm-head">'+tool('back','back','Tous les postes')+'<h2 id="helm-title"></h2>'+
    '<div class="helm-pages">'+tool('prev','back','Page précédente')+'<small></small>'+tool('next','go','Page suivante')+'</div>'+
    tool('size','expand','Agrandir ou réduire')+tool('hide','x','Retour à la carte')+'</div>'+
   '<div id="helm-content"><div id="helm-menu"></div><div id="helm-tools"></div><div id="helm-hint"></div></div>'+
  '</section><div class="helm-dock" role="group" aria-label="Poste de commandement">'+
   button('menu','atlas','Gestion')+button('goal','aim','Objectif')+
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
 function directory(){
  const keys=screens.filter(available)
  const sig=keys.join()+':'+!!document.fullscreenElement+':'+(s.total>=3)
  if(last===sig)return
  last=sig
  const grid=items=>'<div class="helm-grid">'+items.join('')+'</div>'
  const main=keys.map(i=>button('tab-'+i,symbols[i],names[i]))
  const system=[button('settings','settings','Réglages')]
  if(s.total>=3)system.unshift(button('log','log','Journal'))
  if(document.fullscreenEnabled)system.push(button('native','expand',document.fullscreenElement?'Fenêtré':'Plein écran'))
  menu.innerHTML=grid(main)+(X.on(s)?'<p>Réseau industriel</p>'+grid([button('ex-3','auto','Automates'),button('ex-4','settings','Règles')]):'')+
   '<p>Système</p>'+grid(system)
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
 function display(next,reset=true){
  if(!active)return
  if(sheet.hidden)returnTo=document.activeElement
  mode=next;shell.dataset.mode=mode;sheet.hidden=false;shell.classList.add('show')
  map.inert=true
  if(mode==='menu')directory()
  const heading=mode==='menu'?'Gestion':mode==='goal'?'Objectif':mode==='locked'?'Automates':names[tab]
  by('helm-title').textContent=heading
  find('back').hidden=mode==='menu'
  menu.hidden=mode!=='menu'
  by('helm-hint').hidden=mode!=='locked'&&!(mode==='tab'&&!tab&&!by('pane'))
  by('helm-hint').textContent=mode==='locked'?'Après le premier signal, choisis les tâches à déléguer ici. Ouvre Objectif pour suivre ta progression.':'Capte six grains pour révéler les machines. La première voile en coûte huit.'
  const showEx=mode==='tab'&&tab===11&&X.on(s)
  tools.hidden=!showEx
  if(showEx&&!tools.childNodes.length)tools.innerHTML=button('gov','tree','Gouverneur')+button('ex-3','stars','Industrie')+button('ex-4','settings','Règles')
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
  }else if(cmd==='fleet'){hide();interact('battle')}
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
  hide();active=false;shell.hidden=field.hidden=story.hidden=true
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
 return {mount,unmount,visit,hide,refresh,after,restore,available,active:()=>active,showing:()=>active&&!!mode}
})()
