'use strict';
window.Orbit=(()=>{
 const {sin,cos,hypot,PI}=Math
 const clamp=(v,l,h)=>Math.max(l,Math.min(v,h))
 const names=['Le phare','Rive','La ceinture','Atlas','La galaxie','Les colonies']
 const title=n=>names[n]||'Filament '+(n-5).toLocaleString('fr-FR')
 const limit=s=>s.core.generations>=3?6+Math.floor(s.expansion.n/5):s.phase>=17?5:s.phase>=9?4:s.phase>=6?3:s.phase?1:0
 const {icon}=window.Cockpit,{menu,execute,posts,perks}=window.Orders
 const glass=document.getElementById('glass'),observer=document.createElement('div')
 const tool=(cmd,symbol,hint)=>'<button data-lens="'+cmd+'" title="'+hint+'" aria-label="'+hint+'">'+icon(symbol)+'</button>'
 observer.id='telescope';observer.hidden=true;observer.setAttribute('role','region');observer.setAttribute('aria-label','Carte de commandement 3D')
 observer.innerHTML=`
 <div class="scope-world">
  <canvas aria-label="Carte 3D. Sélectionne une installation. Glisse pour tourner et pince pour zoomer." tabindex="0"></canvas>
  <div class="scope-pins"></div>
  <div class="scope-top"><div><small>ORBITE <span id="scope-scale"></span></small><h2></h2><span id="scope-count"></span></div>
  <div class="scope-glass">${tool('help','help','Commandes')}${tool('tags','eye','Repères')}${tool('rotate','spin','Rotation automatique')}${tool('expand','expand','Agrandir la carte')}${tool('close','x','Fermer le plein écran')}</div></div>
  <div class="scope-tools">${tool('in','more','Zoom avant')}${tool('home','aim','Recentrer')}${tool('out','less','Zoom arrière')}${tool('fold','go','Masquer les commandes')}</div>
  <div class="scope-drones"></div>
  <div class="scope-links"></div>
  <div class="scope-help" hidden><b>Pilotage</b>Glisse pour tourner. Pince ou utilise la molette pour changer d’échelle. Touche une station ou son repère pour afficher ses commandes. Maintiens le cœur du phare pour capter.<br><br><b>Drones de soutien</b>Sélectionne un drone ou l’escadrille, puis une station. Maj permet de grouper les drones. Tu peux aussi faire un clic droit sur la cible. Les trois drones apportent ensemble +48 % après leur trajet.<br><br><b>Construction</b>Depuis Rive, ouvre le refuge, choisis une parcelle puis un bâtiment. Les voisins du cœur bénéficient d’un bonus.</div>
  <div class="scope-feedback" role="status"></div>
 </div>
 <div class="scope-base"><div class="scope-meta"><strong></strong><small></small></div><div class="scope-cmd"></div></div>`
 glass.append(observer)
 const el=q=>observer.querySelector(q),canvas=el('canvas'),world=el('.scope-world'),meta=el('.scope-meta'),tray=el('.scope-cmd')
 const handheld=matchMedia('(max-width:760px),(max-width:1024px) and (max-height:520px)')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 let z=0,target=0,yaw=.38,pitch=.32,maximum=-1,rotating=false,tags=true,selected='',level=-1,previous=0
 let draw,back,failed=false,game,tracking=true,full=false,ground=false,groundZoom=1,units=[],hover='',points=[],drag,notice,lastButtons='',lastDrones='',slow=0,quickFrames=0,resolution=1,visible=true
 const hands=new Map(),pins=new Map()
 if('IntersectionObserver' in window)new IntersectionObserver(items=>{
  visible=items[0].isIntersecting
 },{rootMargin:'32px'}).observe(glass)
 const active=()=>full
 const context=()=>({level,pick:points.find(l=>l.key===selected),ground,units})
 function feedback(text){
  if(!text)return
  const n=el('.scope-feedback');n.textContent=text;n.classList.add('show')
  clearTimeout(notice);notice=setTimeout(()=>n.classList.remove('show'),1400)
 }
 function reset(){selected='';hover='';units=[];drag=null}
 function fold(hide){
  const button=el('[data-lens=fold]')
  observer.classList.toggle('map-only',hide)
  button.title=hide?'Afficher les commandes':'Masquer les commandes'
  button.setAttribute('aria-label',button.title)
  button.setAttribute('aria-expanded',String(!hide))
 }
 function go(next,snap=false){
  fold(false)
  if(window.FleetUI?.active())window.FleetUI.leave()
  if(z===3&&maximum<3)snap=true
  if(ground){ground=false;center()}
  target=next===3?3:clamp(next,-.34,maximum+.24);tracking=target>=maximum&&next!==3
  if(next===3)snap=true
  if(snap||Math.abs(target-z)>5)z=target
  reset()
 }
 function links(n){
  maximum=n
  const indices=Array.from(new Set([0,1,2,3,4,5,6,n])).filter(i=>i<=n||i===3)
  const syms=['tower','city','ring','atlas','stars','orbit','link']
  const short=['Phare','Rive','Anneau','Atlas','Galaxie','Colons','Fil. 1']
  el('.scope-links').innerHTML=indices.map(k=>'<button data-lens="go'+k+'" data-short="'+(short[k]||'Fil. '+(k-5))+'" title="'+title(k)+'" aria-label="'+title(k)+'">'+icon(syms[k]||'stars')+'<span>'+(k===n&&n>6?'Frontière':title(k))+'</span></button>').join('')
 }
 function center(){yaw=ground?.26:.38;pitch=ground?1.02:.32;groundZoom=1;reset()}
 function sync(s){
  if(game===s)return
  window.FleetUI.leave();window.FleetUI.sync(s);game=s;ground=false;links(limit(s));center();go(maximum,true)
  if(s.phase<3)go(0,true)
 }
 function landView(s,i){
  if(s.phase<3||i===1&&s.phase<15)return
  if(i!==s.horizon.site)interact('site-'+i)
  window.FleetUI.leave();z=target=1;ground=true;tracking=false;center();points=[]
 }
 function panel(s,i){
  sync(s)
  if(i===7&&s.phase>=3)landView(s,s.horizon.site)
  else if(i===4||i===8||i===12||i===0)go(i===0?0:i===4?3:i===8?4:limit(s))
  else if(ground)go(1)
 }
 function open(state){
  if(full)return
  sync(state);if(failed)return
  fold(false)
  back=document.activeElement;full=true;observer.hidden=false;previous=0
  observer.classList.add('scope-full');observer.setAttribute('role','dialog');observer.setAttribute('aria-modal','true')
  document.body.append(observer);document.body.classList.add('scoping')
  for(const node of document.querySelectorAll('body>main,body>header'))node.inert=true
  el('[data-lens=close]').focus({preventScroll:true})
  window.Helm.mount()
 }
 function close(){
  window.Helm.unmount()
  full=false;hands.clear();drag=null
  observer.classList.remove('scope-full');observer.setAttribute('role','region');observer.removeAttribute('aria-modal')
  glass.append(observer);document.body.classList.remove('scoping')
  for(const node of document.querySelectorAll('body>main,body>header'))node.inert=false
  back?.focus({preventScroll:true})
 }
 function failure(e){
  failed=true;window.FleetUI?.leave();if(full)close()
  observer.hidden=true;glass.classList.remove('has3d')
  const b=document.querySelector('[data-act=orbit]');b.disabled=true;b.title='WebGL 2 indisponible'
  document.querySelector('header [data-act=battle]').disabled=true
  observer.dataset.error=e?.message||b.title
  if(e)console.error(e)
 }
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();failure()})
 canvas.addEventListener('webglcontextrestored',()=>{
  failed=false;draw=null;document.querySelector('[data-act=orbit]').disabled=false
  document.querySelector('header [data-act=battle]').disabled=false
  delete observer.dataset.error
 })
 function atlas(state){
  sync(state);if(failed)return
  fold(false)
  if(!window.FleetUI.active())go(3,true)
  rotating=false
 }
 function zoom(delta,anchor){
  if(window.FleetUI.zoomBy(delta,anchor))return
  if(z===3&&maximum<=3&&delta>0)return
  if(ground)groundZoom=clamp(groundZoom*1.6**(-delta*3),.65,1.56)
  else go(target+delta)
 }
 function order(cmd){
  const [type,str]=cmd.split('-'),k=+str
  if(type==='battle'){window.FleetUI.enter(game,true);return}
  if(type==='panel'){if(window.Helm.active())return window.Helm.visit(k);if(full)close();interact('tab-'+k);return}
  if(type==='land'){landView(game,k);return}
  if(type==='lift'){go(1);return}
  if(type==='front'){go(maximum,true);return}
  if(type==='go'){go(k);return}
  if(type==='clear'){reset();return}
  if(type==='fleet'){units=Array.from({length:tenderCount(game)},(_,i)=>i);selected='';return}
  const result=execute(game,cmd,context())
  feedback(result)
  if(type==='assign')reset()
  if(type==='core'&&str==='launch'&&game.core.generations===3)go(limit(game),true)
 }
 function select(key,multiple=false,quick=false){
  if(window.FleetUI.pick(key,quick))return
  if(!key){reset();return}
  if(key.startsWith('unit-')){
   const i=+key.slice(5)
   units=multiple?(units.includes(i)?units.filter(n=>n!==i):units.concat(i)):[i]
   selected='';return
  }
  if((units.length||quick)&&level===0&&posts.includes(key)&&tenderCount(game)){
   if(!units.length)units=Array.from({length:tenderCount(game)},(_,i)=>i)
   order('assign-'+posts.indexOf(key));return
  }
  selected=key;units=[]
  if(key==='fire')order('capture')
  if(quick&&key.startsWith('ship-')&&!game.flight&&game.a[3]>=launchPrice(game))order(key)
 }
 observer.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b||b.disabled)return
  const {lens:cmd,pick,order:op}=b.dataset
  if(op){order(op);return}
  if(pick){select(pick,e.shiftKey);return}
  if(!cmd)return
  if(cmd==='fold')fold(!observer.classList.contains('map-only'))
  if(cmd==='close')close()
  if(cmd==='expand')open(game)
  if(cmd==='in')zoom(-.2)
  if(cmd==='out')zoom(.2)
  if(cmd==='help'){
   const help=el('.scope-help')
   if(window.Helm.active()&&help.hidden)window.Helm.guide()
   else help.hidden=!help.hidden
  }
  if(cmd==='tags')tags=!tags
  if(cmd==='rotate')rotating=!rotating
  if(cmd==='home'){window.FleetUI.center();center();z=target=Math.round(z)}
  if(cmd.startsWith('go'))go(+cmd.slice(2))
 })
 window.addEventListener('keydown',e=>{
  if(observer.hidden||document.querySelector('dialog[open]')||e.target.matches('select'))return
  if(e.key==='Escape'){
   if(!el('.scope-help').hidden)el('.scope-help').hidden=true
   else if(full)close()
   else if(selected||units.length)reset()
   else if(ground)go(1)
  }
  if(!full&&!observer.contains(e.target))return
  if(e.key==='+')zoom(-.2)
  if(e.key==='-')zoom(.2)
  if(e.key.startsWith('Arrow')){
   e.preventDefault();yaw+=.12*((e.key==='ArrowRight')-(e.key==='ArrowLeft'))
   pitch=clamp(pitch+.12*((e.key==='ArrowUp')-(e.key==='ArrowDown')),ground?.45:-1.45,1.45)
  }
 })
 function pixel(e){
  const r=canvas.getBoundingClientRect()
  return {x:e.clientX-r.left,y:e.clientY-r.top}
 }
 canvas.addEventListener('wheel',e=>{
  e.preventDefault();zoom(clamp(e.deltaY*(e.deltaMode?.042:e.ctrlKey?.009:.00145),-.32,.32),pixel(e))
 },{passive:false})
 function hitTest(e){
  const rect=canvas.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top
  let best=Infinity,key=''
  for(const pt of points){
   const r=Math.max(e.pointerType==='touch'?22:ground?10:17,pt.r)
   const d=hypot(pt.x-x,pt.y-y)
   if(d<=r&&d/(r+16)<best){key=pt.key;best=d/(r+16)}
  }
  return key
 }
 canvas.oncontextmenu=e=>e.preventDefault()
 canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId);hands.set(e.pointerId,[e.clientX,e.clientY])
  drag=hands.size===1?{start:pixel(e),turn:e.shiftKey||e.button===2,x:e.clientX,y:e.clientY,key:hitTest(e),time:performance.now(),quick:e.button===2}:null
  el('.scope-help').hidden=true
 }
 canvas.onpointerup=e=>{
  const tap=drag;drag=null;hands.delete(e.pointerId)
  if(tap&&window.FleetUI.surface()){
   if(!tap.moved||tap.road)window.FleetUI.streetTap(pixel(e),tap.key,tap.road?tap.start:null,e.pointerType==='touch')
   return
  }
  if(tap&&!tap.fired)select(tap.key,e.shiftKey,tap.quick)
 }
 canvas.onlostpointercapture=canvas.onpointercancel=e=>{hands.delete(e.pointerId);drag=null}
 canvas.onpointerleave=()=>{hover='';window.FleetUI.streetHover(null)}
 canvas.onpointermove=e=>{
  const last=hands.get(e.pointerId)
  if(!last){window.FleetUI.streetHover(pixel(e));hover=hitTest(e);canvas.style.cursor=hover?'pointer':'grab';return}
  const x=e.clientX,y=e.clientY
  if(drag&&!drag.moved&&hypot(x-drag.x,y-drag.y)<(e.pointerType==='touch'?10:6))return
  if(drag&&hands.size===1&&window.FleetUI.surface()&&!drag.turn){
   drag.moved=true
   const q=pixel(e)
   drag.road=window.FleetUI.streetDrag(q,drag.start)
   if(!drag.road)window.FleetUI.streetPan({x:q.x-x+last[0],y:q.y-y+last[1]},q)
   hands.set(e.pointerId,[x,y]);return
  }
  drag=null;hover=''
  if(hands.size===1){
   yaw-=(x-last[0])*.008;pitch=clamp(pitch+(y-last[1])*.007,ground?.45:-1.45,1.45)
  }else{
   const [u,v]=Array.from(hands.values()).find(p=>p!==last)
   const r=canvas.getBoundingClientRect()
   if(hands.size===2&&window.FleetUI.surface()){
    const ax=last[0]-u,ay=last[1]-v,bx=x-u,by=y-v
    if(Math.min(hypot(ax,ay),hypot(bx,by))>24)
     yaw-=Math.atan2(ax*by-ay*bx,ax*bx+ay*by)
   }
   zoom(Math.log(Math.max(8,hypot(last[0]-u,last[1]-v))/Math.max(8,hypot(x-u,y-v)))/Math.log(12),{x:(x+u)/2-r.left,y:(y+v)/2-r.top})
  }
  hands.set(e.pointerId,[x,y])
 }
 function system(a,s,t){
  const sun=[-.72,0,-.44],gold='#ffd79c',ice='#9ee5ff',c=s.core
  const accent=Gene.paths[s.genes.path]?.color||'#94edcf'
  const orbit=(r,b,h=0)=>[sun[0]+r*cos(b),.12*r*sin(b)+h,sun[2]+r*sin(b)]
  a.sphere(sun,.235,'#ffe9b2',1)
  a.glow(sun,2.1,'#ff9944',.93);a.glow(sun,.86,gold,.78)
  a.pick(sun,.235,'fire','Soleil',fmt(flows(s).raw)+' grains / s')
  for(let i=0;i<5;i++){
   const r=.31+i*.023
   a.ring(sun,r,.0027,gold,[.12*i-.4,t*.08,.2*i],1)
   for(let j=0;j<12;j++)a.point(orbit(r,i+j*PI/6+t*(i+1)*.06,.08*cos(i+j)),.022,gold,.9)
  }
  for(let i=0;i<4;i++){
   const r=[.58,.85,1.28,1.99][i],b=(s.core.key%137)*.1+i*3+t*.095/(i+1)
   const pos=i===1?[0,0,0]:orbit(r,b)
   for(let k=0;k<120;k++)a.line(orbit(r,k*PI/60),orbit(r,(k+1)*PI/60),ice,.19)
   if(i===1)a.planet(pos,.106,'#1267a3',s.core.key)
   if(i!==1){
    a.planet(pos,i===3?.16:.076,['#943924',ice,'#4966a3','#905a38'][i],s.core.key+i)
    if(i===3)for(let k=0;k<7;k++)a.ring(pos,.21+.014*k,.003,gold,[-.12,.6,.35],.45)
    a.line(pos,[0,0,0],accent,.26)
    for(let k=0;k<=c.nodes[i];k++){
     const v=(t*.13+k/(c.nodes[i]+1))%1
     a.point(pos.map(n=>n*v),.03,accent)
    }
   }
   a.pick(pos,i===3?.16:.11,['buy-3','city-0','buy-4',s.phase>=5?'buy-5':'buy-2'][i],['Les miroirs','Rive','Le chantier','La géante'][i],
    [fmt(s.counts[4]||0)+' machines',fmt(s.city)+' foyers',fmt(s.a[3])+' plaques',routes(s)+' routes ouvertes'][i])
  }
  for(let i=0;i<520;i++){
   const b=i*2.39996+t*.026,r=1.48+.31*sin(i*182.78)**2
   const p=orbit(r,b,sin(i*1.35)*.072)
   if(i%8===0)a.box(p,[.022,.013,.018],'#bca889',[i,t*.1,i*.7],.15)
   else a.point(p,.006+.013*(i%3),gold,.68)
  }
  for(let i=0;i<Math.min(64,5+s.counts[4]);i++){
   const b=t*.15+i*.3,p=orbit(1.05,b)
   a.box(p,[.07,.006,.034],accent,[.23,-b,-.3],.3)
   a.glow(p,.068,accent,.65)
  }
 }
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
 function project(labels,camera,w,h){
  points=[]
  for(const l of labels){
   if(l.level!==level||!l.key)continue
   const d=4.5-dot(camera.eye,l.p)
   if(d<.1)continue
   const x=w*(1+dot(camera.right,l.p)*camera.focal[0]/d)/2,y=h*(1-dot(camera.up,l.p)*camera.focal[1]/d)/2
   points.push({...l,x,y,r:l.radius*h*camera.focal[1]/(2*d)})
  }
  if(points[0]?.key.startsWith('region-')){
   const priority=p=>p.key===hover?0:p.key==='region-'+window.FleetUI.region()?1:2
   points.sort((a,b)=>priority(a)-priority(b))
  }
  const used=[],seen=new Set()
  const minEdge=w>540?56:42
  // Protect all four touch controls, including the panel toggle. Work
  // in map pixels so projecting labels never forces a DOM layout per pin.
  const touch=handheld.matches,toolsHalf=touch?(level===3?112:88):85
  for(const pt of points){
   const {x,y,key,r}=pt
   if(seen.has(key))continue
   seen.add(key)
   let b=pins.get(key)
   if(!b){
    b=document.createElement('button');b.dataset.pick=key;b.className='scope-pin'
    b.innerHTML='<i></i><span></span>';pins.set(key,b);el('.scope-pins').append(b)
   }
   const regional=key.startsWith('region-'),chosen=regional&&+key.slice(7)===window.FleetUI.region()
   const drone=key.startsWith('unit-'),active=chosen||selected===key||hover===key||drone&&units.includes(+key.slice(5))
   const highlighted=units.length&&posts.includes(key)
   const show=active||highlighted||tags&&!key.startsWith('lot-')&&(!regional||key==='region-0'||window.Galaxy.surveyable(game,+key.slice(7)))&&!ground&&!drone&&key!=='fire'&&key!=='dock'&&!key.startsWith('node-')
   const system=key==='home'?0:key.startsWith('star-')?+key.slice(5):key.startsWith('ship-')?1+Number(key.slice(5)):-1
   const fleet=level===3&&system>=0?window.Navy.field(game,system):null
   const convoy=key.startsWith('convoy-')?game.navy.hostiles.find(q=>q.id===+key.slice(7)):null
   b.dataset.faction=convoy?.faction||fleet?.faction||0
   if(regional)b.style.setProperty('--pin',window.Galaxy.color(game,+key.slice(7)))
   if(fleet)b.style.setProperty('--power',window.Front.colors[fleet.faction])
   b.classList.toggle('friendly',!!fleet?.owned)
   b.classList.toggle('hostile',!!convoy||!!fleet&&!fleet.owned)
   b.classList.toggle('engaged',!!fleet?.war)
   const text=fleet?pt.name+' · '+(fleet.war?'⚔ ':fleet.owned?'':'')+window.Navy.count(fleet,fleet.owned?0:1)+(fleet.owned&&fleet.colony?' ◇':''):highlighted?perks[posts.indexOf(key)]:pt.name
   b.hidden=x<0||x>w||y<0||y>h
   b.title=(fleet&&!fleet.owned?window.Front.names[fleet.faction]+' · ':'')+pt.name+' · '+pt.detail;b.setAttribute('aria-label',b.title)
   b.classList.toggle('marked',!!active);b.classList.toggle('available',!!highlighted)
   b.classList.toggle('small',!show)
   b.classList.toggle('plot',ground)
   b.style.transform='translate('+x+'px,'+y+'px)'
   b.style.setProperty('--diameter',clamp(r*2,22,82)+'px')
   const caption=b.lastElementChild
   if(caption.textContent!==text)caption.textContent=text
   const pinWidth=clamp(17+text.length*(w>540?6.6:6),55,w>540?126:92)
   const left=x<w*.5,dir=left?-1:1,edge=Math.max(20,Math.min(75,r+14))
   const safe=level===0?.4:level===1?.36:.17
   const gap=Math.min(w*.5-pinWidth-minEdge,Math.min(w,h)*safe)
   let loc,dx
   if(show&&!ground){
    const fixed=dir*Math.max(0,gap-Math.abs(x-w*.5))
    const offsets=[dir*Math.max(Math.abs(fixed),edge),dir*edge,-dir*edge]
    if(touch&&level===3)offsets.splice(1,0,dir*9)
    find:for(const reach of offsets)for(const dy of [0,-30,30,-60,60]){
     if(Math.abs(reach)<12&&!dy)continue
     const px=x+reach-(reach<0?pinWidth:0),py=y+dy
     const bounds=Math.abs(h*.5-py)<toolsHalf?minEdge:6
     if(touch&&Math.abs(h*.5-py)<toolsHalf&&px+pinWidth>w-54)continue
     if(px<bounds||px+pinWidth>w-bounds||py<54||py>h-51||used.some(([u,v,n])=>u+ n+4>px&&u<px+pinWidth+4&&Math.abs(v-py)<27))continue
     if(!active&&points.some(q=>q!==pt&&Math.abs(py-q.y)<17&&q.x>px-13&&q.x<px+pinWidth+13))continue
     dx=px-x;loc=[px,py,reach];used.push([px,py,pinWidth]);break find
    }
   }
   caption.hidden=!loc
   if(loc){
    caption.style.left=dx+'px';caption.style.top=(loc[1]-y)+'px';caption.style.width=pinWidth+'px'
    const line=b.firstElementChild,tx=loc[2],ty=loc[1]-y
    line.style.width=hypot(tx,ty)+'px';line.style.transform='rotate('+Math.atan2(ty,tx)+'rad)'
   }
   b.firstElementChild.hidden=!loc
  }
  for(const [key,b] of pins)if(!seen.has(key)){b.remove();pins.delete(key)}
 }
 function controls(s){
  const ctx=context(),v=window.FleetUI.active()?{name:'',detail:'',buttons:[]}:menu(s,ctx)
  if(window.Helm.active()&&!window.FleetUI.active()&&ctx.pick&&!units.length&&!ground){
   const kind=ctx.pick.key.split('-')[0]
   const dest=({buy:0,core:10,service:10,city:7,line:12,order:12,ship:4,node:4})[kind]
   if(dest!==undefined&&window.Helm.available(dest)&&v.buttons.length<5&&!v.buttons.some(b=>b.cmd==='panel-'+dest))
    v.buttons.splice(v.buttons.length-1,0,{cmd:'panel-'+dest,icon:'settings',label:'',hint:'Gérer · '+v.name})
  }
  if(window.Helm.active()){
   for(const a of v.buttons)if(!a.label){
    const [cmd,arg]=a.cmd.split('-')
    a.label=cmd==='place'?(+arg?tiles[+arg][0]:'Retirer'):cmd==='panel'?'Gérer':
     cmd==='assign'?perks[+arg]:({lift:'Orbite',clear:'Retour',fleet:'Drones',capture:'Capter'})[cmd]||''
   }
  }
  meta.firstElementChild.textContent=v.name
  meta.lastElementChild.textContent=v.detail;meta.title=v.detail
  const sig=v.buttons.map(a=>a.cmd).join('|')
  if(lastButtons!==sig){
   lastButtons=sig
   tray.innerHTML=v.buttons.map(a=>'<button data-order="'+a.cmd+'">'+(a.icon.startsWith('tile')?pict(+a.icon.slice(4)):icon(a.icon))+'<span></span></button>').join('')
  }
  v.buttons.forEach((a,i)=>{
   const b=tray.children[i]
   if(b.lastElementChild.textContent!==a.label)b.lastElementChild.textContent=a.label
   b.disabled=!!a.off;b.classList.toggle('chosen',!!a.on);b.title=a.hint;b.setAttribute('aria-label',a.hint)
  })
  const drones=level===0&&!ground?tenderCount(s):0
  if(lastDrones!==drones){
   lastDrones=drones
   el('.scope-drones').innerHTML=Array.from({length:drones},(_,k)=>'<button data-pick="unit-'+k+'">'+icon('fleet')+'<span>'+(k+1)+'</span></button>').join('')
  }
  Array.from(el('.scope-drones').children).forEach((b,k)=>{
   const u=s.tenders?.[k],left=u?Math.max(0,Math.ceil(u.arrival-s.time)):0
   b.title='Drone '+(k+1)+' · '+(!u?'Disponible':perks[u.target]+(left?' · '+left+' s':' +'+Math.round((tenderBoost(s,u.target)-1)*100)+' %'))
   b.setAttribute('aria-label',b.title);b.classList.toggle('chosen',units.includes(k));b.classList.toggle('assigned',!!u&&!left)
  })
  el('h2').textContent=ground?s.horizon.site?'Cité jumelle':'Refuge':title(level)
  el('#scope-scale').textContent=ground?'AU SOL':String(level+1).padStart(2,'0')
  el('#scope-count').textContent=fmt(s.a[0])+' ϟ  +'+fmt(flows(s).net)+'/s'
  for(const b of el('.scope-links').children)b.classList.toggle('chosen',+b.dataset.lens.slice(2)===level)
  el('[data-lens=rotate]').setAttribute('aria-pressed',rotating)
  el('[data-lens=tags]').setAttribute('aria-pressed',tags)
 }
 function frame(s,ms,tab){
  if(failed)return false
  if(tab===9&&!full){if(window.FleetUI.active())window.FleetUI.leave();observer.hidden=true;glass.classList.remove('has3d');return false}
  if(document.hidden||!full&&!visible&&observer.dataset.ready)return true
  if(ms-previous<(hands.size?15:reduced?90:32))return true
  if(document.querySelector('dialog[open]')&&previous&&game===s)return true
  try{
   sync(s)
   observer.hidden=false
   if(!draw)draw=window.Prism(canvas)
   if(!draw){failure();return false}
   glass.classList.add('has3d')
   const w=world.clientWidth,h=world.clientHeight
   if(!w||!h)return true
   const elapsed=ms-previous,dt=Math.min(.18,elapsed/1000);previous=ms
   // Leave the HTML overlay at native resolution. Dampen long frame times on
   // high-density displays and recover gradually when rendering gets cheaper.
   if(!reduced&&elapsed<1200){
    slow=elapsed>76?slow+1:Math.max(0,slow-1)
    quickFrames=elapsed<45?quickFrames+1:0
    if(slow>=12){resolution=Math.max(.56,resolution-.15);slow=0}
    if(quickFrames>=150){resolution=Math.min(1,resolution+.1);quickFrames=0}
   }
   if(limit(s)!==maximum){links(limit(s));if(tracking&&!ground)go(maximum)}
   const dpr=Math.max(.84,Math.min(devicePixelRatio,1.7)*resolution)
   const factor=Math.min(dpr,Math.sqrt((full?1900000:1070000)/(w*h)))
   if(canvas.width!==Math.round(w*factor)||canvas.height!==Math.round(h*factor)){
    canvas.width=Math.round(w*factor);canvas.height=Math.round(h*factor)
   }

   if(drag?.key==='fire'&&!drag.quick&&!units.length&&ms-drag.time>320){
    drag.fired=true;selected='fire';order('capture')
   }
   if(rotating&&!hands.size)yaw+=dt*.067
   const delta=target-z
   z=Math.abs(delta)<.002||reduced?target:z+Math.sign(delta)*Math.min(Math.abs(delta)*(1-Math.exp(-7*dt)),Math.max(2.5,Math.abs(delta)*2)*dt)
   const n=z===3?3:clamp(Math.round(z),0,maximum)
   if(n!==level){level=n;reset()}
   if(!ground&&z===3){
    const ui=window.FleetUI
    const {basis,layers}=ui.scene(w,h,yaw,pitch,dt,reduced,hover)
    const labels=draw(basis,reduced?0:s.navy.time,layers)
    project(labels,basis,w,h);controls(s);ui.hud()
    observer.dataset.level=3;observer.dataset.ready='true';observer.dataset.ground='no'
    return true
   }
   const f=(ground?2.96*groundZoom:2.84)*Math.min(1,w/h)
   const basis={right:[cos(yaw),0,-sin(yaw)],up:[-sin(yaw)*sin(pitch),cos(pitch),-cos(yaw)*sin(pitch)],eye:[sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)],focal:[f*h/w,f]}
   const t=reduced?0:s.time,layers=[]
   if(ground)layers.push({level,scale:1,alpha:1,paint:a=>window.Habitat.site(a,s,t,selected,hover)})
   else for(let i=Math.max(0,Math.floor(z));i<=Math.min(maximum,Math.ceil(z));i++){
    const diff=i-z,alpha=clamp(diff>0?(1-diff)/.58:(1+diff)/.32,0,1)
    if(alpha<.005)continue
    const paint=i<2?window.ObservatoryModels:i===2?system:window.DeepSpaceModels
    layers.push({level:i,scale:12**(diff>0?diff*.64:diff),alpha,paint:a=>{
     if(!i)window.Habitat.station(a,s,t,api=>paint(api,s,t,i),units)
     else paint(a,s,t,i)
     if(i!==3)window.OrbitalMap.overview(a,s,reduced?0:s.navy.time,i)
    }})
   }
   project(draw(basis,t,layers),basis,w,h);controls(s);window.FleetUI.hud()
   observer.dataset.level=level;observer.dataset.ready='true';observer.dataset.ground=ground?'yes':'no'
   return true
  }catch(e){failure(e);return false}
 }
 return {open,close,active,frame,limit,panel,atlas,fold}
})()
