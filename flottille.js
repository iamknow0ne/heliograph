'use strict';
// A single command strip on the observatory. Changing the lens never owns a timer.
window.FleetUI=(()=>{
 const A=window.Armada,N=window.Navy,D=window.Front,F=window.Battlefield,{icon}=window.Cockpit
 const G=window.Galaxy,C=window.Council,L=window.Colonies,U=window.Province
 const {max,min,hypot}=Math
 const clamp=(n,lo,hi)=>min(hi,max(lo,n))
 const root=document.querySelector('#telescope'),world=root.querySelector('.scope-world')
 const deck=document.createElement('div'),map=document.createElement('div'),feed=document.createElement('div')
 deck.className='nav-deck';map.className='war-map';feed.className='nav-feed';map.tabIndex=0
 map.setAttribute('aria-label','Sélection et ordres en orbite')
 const find=q=>root.querySelector(q),btn=(cmd,sym,hint,text='')=>'<button data-war="'+cmd+'" title="'+hint+'" aria-label="'+hint+'">'+icon(sym)+(text?'<span>'+text+'</span>':'')+'</button>'
 const shipIcon=i=>'<svg width="30" height="30" viewBox="0 0 32 32" fill="#204555" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="'+[
  'M16 2 22 17 29 24 28 28 19 24 16 28 13 24 4 28 3 24 10 17Z M16 9v11',
  'M16 2 22 9 22 25 16 29 10 25 10 9Z M6 9 10 15 10 23 3 27Z M26 9 22 15 22 23 29 27Z M13 16h6m-6 4h6',
  'M16 5 21 16 21 25 11 25 11 16Z M6 3l3 5v17H3V8Z M26 3l3 5v17h-6V8Z M16 24v6',
  'M16 2 27 9 27 23 16 30 5 23 5 9Z M14 9h4v5h5v4h-5v5h-4v-5H9v-4h5Z'][i]+'"/></svg>'

 map.innerHTML='<div class="war-health"></div><div class="war-box" hidden></div>'
 world.append(map,feed);root.append(deck)
 const box=find('.war-box'),bars=find('.war-health'),help=find('.scope-help')
 help.insertAdjacentHTML('afterbegin','<b>Flottes · Atlas</b><p>Sélectionne Rive et construis un chantier. Chaque planète conquise te rapporte du métal et renforce tes machines de 6 %. Choisis Envoyer, puis une destination. Une deuxième escadre peut venir en renfort.</p><p>Clique sur une planète puis sur Zoom, ou rapproche-toi avec la molette ou deux doigts. Sélectionne un vaisseau, double-clique pour prendre sa classe ou trace un rectangle. Maj ajoute des unités ou des ordres. Clic sur le vide pour déplacer, sur le rouge pour tirer. Clic sur le chantier puis sur le terrain pour fixer le ralliement.</p><p>F · flotte entière &nbsp; A · assaut &nbsp; H · tenir &nbsp; B · bouclier &nbsp; V · frappe &nbsp; Espace · suspendre les flottes. Ctrl + 1 à 3 enregistre un groupe. Les cercles dorés rapportent du métal. Une icône dans la file annule la commande et rembourse son coût.</p>')
 help.insertAdjacentHTML('afterbegin','<b>Guerre de territoires</b><p>Les Braises rouges privilégient les chasseurs. Le Prisme violet construit des frégates et des corvettes. Leurs chantiers consomment le métal des systèmes qu’ils occupent. Touche une alerte pour suivre le combat.</p><p>Dans Défense, pose une batterie laser, un silo à missiles ou une Égide qui absorbe 45 % des dégâts dans son rayon. Quatre emplacements par orbite. Une flotte ennemie doit tenir huit secondes sans résistance pour reprendre la planète. Rive peut être pillée, mais reste ton port.</p><p>Automates règle la garnison minimale. Renforts envoie le surplus aux systèmes menacés. Recruter construit jusqu’à trois combattants de plus que la réserve et garde 110 métal. Patrouille organise une ronde locale ou une navette de deux bâtiments entre deux alliés. Tenir garde les vaisseaux choisis sur place.</p>')
 help.insertAdjacentHTML('afterbegin','<b>Galaxie · 384 systèmes</b><p>Ouvre Galaxie et choisis Frontière. Une sonde explore huit systèmes reliés à ta carte. Touche leur amas puis Entrer. Pour attaquer depuis Rive, choisis Envoyer, Galaxie, puis Cibler ici dans un secteur exploré. Les indépendants peuvent être conquis directement.</p><p>Dans Diplomatie, utilise les flèches pour changer de faction. Un don rapporte 15 de confiance. À 30, signe un accord. Ouvre Commerce pour relier ton port à une colonie ou à un partenaire. Les flèches changent la destination. Des cargaisons différentes et des systèmes riches rapportent davantage. Chaque arrivée chez un partenaire vaut 5 de confiance.</p><p>À 65, propose une alliance. Tes alliés envoient des renforts si leurs garnisons le permettent. Les combats bloquent le commerce. Déclarer la guerre annule les accords et permet de conquérir les mondes de la faction.</p>')
 help.insertAdjacentHTML('afterbegin','<b>Colonies et intendance</b><p>Sur Rive, touche Colonie. Choisis un quartier dans la vue 3D puis Améliorer. Chaque ville accueille 16 habitants. Les fermes les nourrissent, les mines extraient le minerai et les usines transforment deux minerais en un kit. Dans Population, libère des habitants avec −, puis affecte-les avec +. Active Auto pour déléguer.</p><p>Une fois une autre planète conquise, touche Coloniser. Le port disponible le plus proche doit avoir au moins 8 habitants et 24 vivres. Quatre personnes partent y fonder une ville et une ferme. Le réseau automatique dessert les colonies qui acceptent le partage. Il garde au départ 42 vivres, 30 minerais et 18 kits. Ouvre Fret pour choisir une ligne régulière et ses réserves ou faire migrer des habitants.</p><p>Flotte utilise deux kits pour douze tirs ou soins renforcés de 25 %. Quatre kits réduisent de 25 % le prix et la durée de construction d’un vaisseau. Une colonie occupée reste en sommeil jusqu’à sa libération.</p>')
 help.insertAdjacentHTML('afterbegin','<b>De la galaxie à la rue</b><p>Sélectionne un secteur exploré et rapproche-toi à la molette, avec + ou en écartant deux doigts. Sélectionne une planète, puis continue depuis l’orbite jusqu’au sol. Les mondes sans colonie se visitent en observation. Sur une colonie, glisse pour déplacer la vue, fais glisser avec le bouton droit ou Maj pour tourner. La cible recentre la caméra.</p><p>Choisis un bâtiment et touche le terrain libre. Le vert autorise la pose. Sur écran tactile, touche à nouveau pour ajuster, puis confirme. Tourne avec deux doigts. La flèche en bas de la carte masque ou rétablit les commandes. Touche un édifice existant pour le déplacer ou le renforcer. Route se trace en glissant ou en touchant les points successifs. Les croisements forment des carrefours. Les bâtiments proches des routes se raccordent. Les sites sans liaison vers une ville fonctionnent à 40 %. Les camions verts transportent les vivres, les jaunes le minerai et les orange les kits.</p>')
 let streetCam=null,blend=null
 const SV=window.StreetView,R=window.Streets
 let s,n,b,v,cam,shown=false,depth=0,aim=0,lastTap={},drag,stamp=0,notice='',layout='',feedKey='',lastSound=0
 const badges=new Map(),hands=new Map()
 const active=()=>shown
 const handheld=()=>window.Helm.active()
 // View state only. Don't attach pending orders or navigation to a saved system.
 let page='world',destination=null,lastContext=''
 function reveal(next){
  page=next;destination=null
  if(handheld()){
   window.Orbit.fold(false)
   deck.scrollTop=0
  }
 }
 function context(){
  if(!shown||!v||v.galactic||v.cosmic||v.sending)return null
  return {index:v.index,name:N.name(v.index),owned:b.owned,colony:b.owned&&!!b.colony,surface:!!v.surface}
 }
 function inspect(next){
  reveal(next)
  v.ops='';v.asset=0;v.place=0;v.yard=false;v.mode='move'
  if(next==='squad'||next==='roster'){
   if(!picked().length)select(A.ships(b,0).map(u=>u.id),true)
   aim=1
  }
 }
 function fleet(state){
  if(!context()||(!b.owned&&!picked().length)||s!==state)return enter(state)
  if(v.surface)action('orbit')
  inspect('squad')
 }
 function issue(i){
  if(i==null||!b.owned)return
  if(!N.send(s,v.index,i,v.selected)){feedback('Vérifie la capacité, la destination et les unités de combat');return}
  v.sending=false;focus(i);aim=0;save();tone(620)
 }
 function feedback(text){stamp=performance.now()+2400;notice=text}
 function sync(state){
  if(s===state)return
  s=state;n=N.init(s);depth=aim=0;layout=feedKey='';stamp=0
  focus(0)
 }
 function focus(i){
  reveal('world')
  if(v)v.cosmic=false
  blend=null;streetCam=null
  if(b&&b===N.field(s,i)&&v){
   v.region=i>>3;v.galactic=false;v.surface=false;v.ops='';v.panel='';return
  }
  b=N.field(s,i);lastSound=b.serial;lastTap={};drag=null;hands.clear();box.hidden=true
  v={index:i,region:i>>3,galactic:false,panel:'',x:0,z:0,zoom:1,clock:0,join:true,selected:A.ships(b,0).map(u=>u.id),mode:'move',groups:[[],[],[]],yard:false,hover:-1}
 }
 function leave(){
  destination=null;lastContext=''
  blend=null;streetCam=null;shown=false;cam=null;depth=aim=0;drag=null;hands.clear();box.hidden=true
  if(v){v.cosmic=false;v.surface=false;v.galactic=false;v.region=v.index>>3;v.panel='';v.ops='';v.place=0;v.sending=false;v.x=v.z=0;v.zoom=1}
  root.classList.remove('in-atlas','near-orbit','drafting','street-close')
  delete root.dataset.system;delete root.dataset.zoom
 }
 function enter(state,sector=false){
  if(state.pending||root.dataset.error)return
  sync(state)
  let i=0
  if(sector){
   if(!N.deploy(s))feedback(D.incoming(s,0).length?'Attaque imminente · défends d’abord Rive':'Construis un chantier à Rive pour déployer la défense')
   else {n.paused=true;feedback('Défense de Rive · prépare tes ordres puis appuie sur ▶')}
  }else i=N.systems(s).find(x=>x.war&&!x.rival)?.index??n.hostiles.find(f=>f.mission==='raid')?.to??n.flights[0]?.to??0
  window.Orbit.atlas(s);focus(i)
  aim=1;v.sending=false
  if(!window.Orbit.active())root.scrollIntoView({block:'nearest'})
  save()
 }
 function locate(state,target){
  if(handheld()&&s===state&&!state.pending&&context()){
   if(target==='cities'&&b.owned&&b.colony){
    window.Orbit.fold(false)
    if(!v.surface)action('surface')
    return
   }
   if((target==='trade'||target==='diplomacy')&&!v.surface){
    window.Orbit.fold(false);action(target==='trade'?'commerce':'diplomacy');return
   }
  }
  enter(state)
  if(!v||state.pending)return
  const orbit=target.startsWith('orbit-'),index=orbit?+target.slice(6):target==='colonize'?N.systems(s).find(x=>x.owned&&!x.colony&&!x.war&&!L.bound(s,x.index))?.index:0
  if(!N.field(s,index??0))return
  focus(index??0);blend=null;v.sending=false;v.place=0;v.mode='move';v.ops=''
  if(orbit||target==='fleet')return
  if(target==='cities'){action('surface');return}
  if(target==='colonize'&&index!=null){action('settle');return}
  if(target==='map'&&s.legacy){
   v.cosmic=true;v.spaceZoom=1;v.galactic=false;v.surface=false;depth=aim=0
   cam=streetCam=null;drag=null;hands.clear();box.hidden=true
   return
  }
  galaxy()
  if(target==='trade')action('commerce')
  else if(target==='diplomacy')action('diplomacy')
  else if(target==='frontier')action('frontier')
 }
 function galaxy(){
  destination=null
  v.cosmic=false
  blend=v.galactic?null:{outer:true,k:0,sign:1}
  aim=depth=0;center();v.surface=false;v.galactic=true;v.ops='';v.panel='';v.place=0;v.mode='move';stamp=0
 }
 function visit(){
  if(!G.known(s,v.region))return
  v.galactic=false;v.panel='';aim=depth=0;center()
  if(!v.sending&&v.region!==v.index>>3)focus(v.region*8)
  blend={outer:true,k:1,sign:-1}
 }
 function pick(key,quick){
  const [type,str]=key.split('-')
  if(type==='dock'){window.Orbit.atlas(s);focus(0);aim=1;return true}
  if(!shown)return false
  if(v.cosmic){
   if(type==='galaxy')window.Compass.handle('focus-'+str)
   else if(type==='frontier')window.Compass.open('network')
   else if(type==='monument')window.Compass.open('works')
   return true
  }
  if(v.surface){
   if(b.owned&&b.colony&&['district','lot'].includes(type)){
    const lot=R.plan(b.colony).lots.find(l=>type==='lot'?l.id===+str:l.k===+str)
    if(lot){if(handheld())window.Orbit.fold(false);U.action(s,v,'lot-'+lot.id);tone(460)}
   }
   return true
  }
  if(type==='region'){
   if(handheld())window.Orbit.fold(false)
   if(!v.panel&&v.region===+str&&G.known(s,+str))visit()
   else C.select(s,v,+str)
   return true
  }
  if(type==='convoy'){
   const f=[...n.flights,...n.hostiles].find(x=>x.id===+str)
   if(f){
    if(handheld()&&v.sending){destination=f.to;window.Orbit.fold(false);return true}
    focus(f.to);aim=1
    if(handheld()){v.sending=false;v.flight=f.id;reveal('flight')}
   }
   return true
  }
  if(!['home','ship','node','star'].includes(type))return false
  const i=type==='home'?0:type==='star'?+str:+str+1
  if(!N.field(s,i))return true
  if(handheld()){
   if(v.sending){
    window.Orbit.fold(false)
    if(i!==v.index){destination=i;deck.scrollTop=0}
    else feedback('Choisis un autre système')
   }else{
    if(i!==v.index){focus(i);aim=0}
    else if(page==='world'&&!v.ops)aim=1
    inspect('world')
   }
   return true
  }
  if(v.sending||quick&&i!==v.index&&b.owned&&v.selected.length){
   const target=N.field(s,i)
   if(!target.owned&&!G.hostile(s,target.faction)){feedback('Paix avec '+D.names[target.faction]+' · consulte Diplomatie');return true}
   issue(i)
  }else if(v.index===i)aim=1
  else {focus(i);aim=0}
  return type==='star'
 }
 function center(){
  if(v.cosmic)v.spaceZoom=1
  v.x=0;v.z=0;v.zoom=1
  if(v.surface){v.panX=v.panZ=0;v.streetAim=v.streetZoom=2;v.anchor=null}
 }
 function surface(){return shown&&v?.surface}
 function streetGround(p){return streetCam&&streetCam.ground(p.x,p.y)}
 function streetHover(p){if(surface())v.streetCursor=p?streetGround(p):null}
 function streetPan(from,to){
  if(!surface()||!streetCam)return
  const a=streetGround(from),c=streetGround(to)
  v.anchor=null;SV.pan(v,a.x-c.x,a.z-c.z);v.streetCursor=null
 }
 function streetTap(p,hit='',origin=null,finger=false){
  if(!surface()||!streetCam||!b.owned||!b.colony)return
  const [type,str]=hit.split('-')
  const lot=R.plan(b.colony).lots.find(l=>type==='district'?l.k===+str:type==='lot'&&l.id===+str)
  if(origin&&v.tool==='road'){v.start=null;U.touch(s,v,streetGround(origin));if(!v.start)return}
  if(finger&&(v.tool==='build'||v.tool==='move')){
   U.preview(v,streetGround(p));return
  }
  U.touch(s,v,streetGround(p),lot?.id)
  if(handheld()&&v.lot&&!v.tool)window.Orbit.fold(false)
  tone(480);save()
 }
 function streetDrag(p,start){
  if(!surface()||v.tool!=='road'||!b.colony||!streetCam||!b.owned)return false
  const q=R.snap(R.plan(b.colony),streetGround(start))
  if(R.validStart(b.colony,q))v.start=q
  streetHover(p);return true
 }
 function zoomBy(delta,p){
  if(shown&&v.cosmic){v.spaceZoom=clamp(v.spaceZoom*Math.exp(-delta*1.6),.55,3.8);return true}
  if(!shown)return false
  if(v.surface){
   if(delta>0&&v.streetAim<=1){action('orbit');return true}
   v.streetAim=clamp(v.streetAim*Math.exp(-delta*1.72),1,12)
   v.anchor=p||null
   return true
  }
  if(v.galactic){if(delta<0)visit();return true}
  if(aim>=1&&(delta<0||v.zoom>1)){
   if(delta<0&&v.zoom*Math.exp(-delta*1.6)>=2.8&&!v.place&&!v.ops){
    action('surface');v.streetAim=v.streetZoom=1.2;return true
   }
   zoom(Math.exp(-delta*1.6),p);return true
  }
  if(aim<=0&&delta>0){galaxy();return true}
  if(v.sending)return true
  aim=clamp(aim-delta*1.65,0,1)
  if(aim>.85)aim=1
  if(aim<.15)aim=0
  v.sending=false
  return true
 }
 function scene(w,h,yaw,pitch,dt,reduced,hover){
  if(v.galactic||v.surface)v.hover=hover
  shown=true
  depth=reduced||Math.abs(aim-depth)<.004?aim:depth+(aim-depth)*(1-Math.exp(-dt*8))
  if(!b.owned){v.tool='';v.ops='';v.place=0;if(v.sending){v.sending=false;v.region=v.index>>3}}
  if(b.war&&!v.engaged&&!v.selected.length)select(A.ships(b,0).map(u=>u.id))
  v.engaged=b.war
  v.clock=n.time
  if(N.field(s,v.index)!==b)focus(v.index)
  if(v.join&&v.selected.length!==A.ships(b,0).length)select(A.ships(b,0).map(u=>u.id),true)
  const t=reduced?0:n.time
  if(v.cosmic&&s.legacy){
   cam=null;streetCam=null
   root.classList.add('in-atlas')
   root.classList.remove('near-orbit','drafting','street-close')
   root.dataset.transition='still';root.dataset.zoom='network';root.dataset.system=v.index
   return window.Monuments.scene(s,w,h,yaw,pitch,t,reduced,v.spaceZoom)
  }
  if(v.surface){
   const goal=v.streetAim||2
   if(goal!==v.streetZoom){
    const anchor=v.anchor&&streetGround(v.anchor)
    v.streetZoom=reduced||Math.abs(goal-v.streetZoom)<.002?goal:v.streetZoom+(goal-v.streetZoom)*(1-Math.exp(-dt*15))
    const after=anchor&&SV.camera(w,h,yaw,pitch,v).ground(v.anchor.x,v.anchor.y)
    SV.pan(v,anchor?anchor.x-after.x:0,anchor?anchor.z-after.z:0)
   }
  }
  if(blend){
   blend.k+=dt*blend.sign*2.7
   if(reduced||blend.k<=0||blend.k>=1)blend=null
  }
  const main=blend?{...v,region:G.known(s,v.region)?v.region:v.index>>3,galactic:false,surface:false}:v
  let result=window.OrbitalMap.scene(s,w,h,yaw,pitch,main,depth,t,reduced)
  if(blend)result=SV.transition(s,w,h,yaw,pitch,v,t,reduced,result,blend.k,blend.outer)
  streetCam=v.surface?SV.camera(w,h,yaw,pitch,v):null
  root.classList.toggle('drafting',!!(v.surface&&v.tool))
  root.classList.toggle('street-close',!!(v.surface&&v.streetZoom>4.5))
  cam=result.cam
  root.classList.add('in-atlas');root.classList.toggle('near-orbit',!!cam)
  root.dataset.transition=blend?'travel':'still'
  root.dataset.system=v.index;root.dataset.zoom=v.surface?'surface':v.galactic?'galaxy':cam?'orbit':depth===0?'atlas':'moving'
  if(cam)drawBars()
  if(lastSound!==b.serial){
   if(cam){
    const boom=b.events.some(e=>e.id>lastSound&&e.kind==='boom')
    if(boom||b.events.some(e=>e.id>lastSound&&['pulse','beam','hit'].includes(e.kind)))window.FleetSound?.(boom)
   }
   lastSound=b.serial
  }
  return result
 }
 function action(cmd){
  const [key,u]=cmd.split('-'),k=+u
  if(key==='view'){if(page==='roster'&&u==='squad'&&!picked().length)return;inspect(u);return}
  if(key==='mobilize'){
   const port=N.field(s,k),target=v.index
   if(!port?.owned||!N.count(port)||k===target)return
   focus(k);v.sending=true;v.region=target>>3;destination=target;aim=0
   return
  }
  if(key==='class'){
   select(A.ships(b,0).filter(o=>o.kind===k).map(o=>o.id));inspect('squad');return
  }
  if(key==='unit'){
   select(v.selected.includes(k)?v.selected.filter(id=>id!==k):v.selected.concat(k));return
  }
  if(cmd==='review'){destination=null;return}
  if(cmd==='dispatch'){issue(destination);return}
  if(cmd==='returnport'){v.sending=false;focus(v.index);aim=1;inspect('squad');return}
  if(cmd==='rally'){select([]);v.yard=true;aim=1;return}
  if(key==='civic'){action('surface');U.action(s,v,'tab-'+k);return}
  if(key==='manage'){window.Helm.visit(k);return}
  if(key==='legacy'){window.Compass.open(u,v.index);return}
  if(cmd==='network'){locate(s,'map');return}
  if(cmd==='works'){window.Compass.open('works',v.index);return}
  if(cmd==='roadmap'){window.Compass.open('road');return}
  if(cmd==='passage'){window.Compass.open('network');return}
  if(cmd==='surface'){
   reveal('world')
   blend={outer:false,k:0,sign:1}
   v.sending=false;v.ops='';v.place=0;v.mode='move';v.yard=false;center();U.enter(s,v);depth=aim=1
  }
  if(cmd==='orbit'){blend={outer:false,k:1,sign:-1};streetCam=null;v.surface=false;v.hover=-1;aim=depth=1;center()}
  if(cmd==='settle')v.ops='settle'
  if(cmd==='found'&&L.colonize(s,v.index))v.ops=''
  if(cmd==='galaxy')galaxy()
  if(cmd==='homeport'){focus(0);aim=0;v.sending=false}
  if(cmd==='visit')visit()
  if((cmd==='diplomacy'||cmd==='commerce')&&!v.galactic)galaxy()
  if(v.galactic&&C.action(s,v,cmd)){tone(520);save();return}
  if(key==='watch'){
   if(!shown)window.Orbit.atlas(s)
   focus(k);v.sending=false;aim=1
  }
  if(cmd==='pause')n.paused=!n.paused
  if(cmd==='challenge'||cmd==='security'||cmd==='policy'||cmd==='routes'||cmd==='normal'){
   v.ops=cmd==='normal'?'':cmd;v.place=0;v.asset=0;v.mode='move';v.yard=false;stamp=0
  }
  if(cmd==='incursion'&&D.incursion(s)){v.ops='';aim=0;center()}
  if(key==='fort'){stamp=0;v.cursor=null;v.place=k;v.asset=0;aim=1;center()}
  if(cmd==='suggest'&&D.fortify(s,v.index,v.place))v.place=0
  if(cmd==='abort')v.place=0
  if(cmd==='refund')D.cancel(s,b)
  if(cmd==='remove'){
   const gun=A.byId(b,v.asset)
   if(!b.war&&gun?.kind>=6){
    b.units=b.units.filter(x=>x!==gun);n.metal+=Math.floor(A.stats[gun.kind].cost/2);v.asset=0
   }
  }
  if(key==='reserve')D.configure(s,b.index,'reserve',k)
  if(cmd==='support'||cmd==='recruit')D.configure(s,b.index,cmd,!b.orders[cmd])
  if(key==='route'){D.configure(s,b.index,'route',k-1);v.ops='policy'}

  if(cmd==='yard'&&N.yard(s,v.index)){feedback('Assemblage en orbite · 5 s');if(handheld())inspect('dock')}
  if(key==='build'&&N.build(s,v.index,k))feedback(A.stats[k].name+' en production')
  if(key==='cancel'&&N.cancel(s,v.index,k))feedback('Métal remboursé')
  if(cmd==='zoom'){aim=1;v.sending=false;center()}
  if(cmd==='wide'){reveal('world');v.region=v.index>>3;v.galactic=false;v.panel='';v.ops='';v.place=0;aim=0;center();v.sending=false}
  if(cmd==='send'){
   if(!v.selected.length)select(A.ships(b,0).map(x=>x.id))
   reveal('world');stamp=0;v.sending=true;aim=0;center()
  }
  if(key==='dest')pick(k>=8?'star-'+k:k?'ship-'+(k-1):'home')
  if(cmd==='defend'){enter(s,true);return}
  if(cmd==='all')select(A.ships(b,0).map(u=>u.id),true)
  if(cmd==='shape'){b.formation=(b.formation+1)%3;feedback('Formation · '+A.formations[b.formation])}
  if(cmd==='hold'){A.command(b,v.selected,'hold');v.mode='move';feedback('Position maintenue')}
  if(cmd==='sweep'){v.mode=v.mode==='sweep'?'move':'sweep';if(v.mode==='sweep')feedback('Choisis la destination de l’assaut')}
  if(cmd==='shield'&&b.war&&!b.rival&&A.ability(b,'shield'))feedback('Boucliers renforcés · 5 s')
  if(cmd==='pulse'&&b.war&&!b.rival&&b.pulseCD<=0){v.mode=v.mode==='pulse'?'move':'pulse';if(v.mode==='pulse')feedback('Désigne la zone de frappe')}
  tone(480);save()
 }
 root.addEventListener('click',e=>{
  const civic=e.target.closest('button[data-civic]')
  if(civic&&v?.surface&&!civic.disabled){
   const cmd=civic.dataset.civic
   if(cmd==='orbit')action('orbit')
   else {U.action(s,v,cmd);tone(510);save()}
   return
  }
  const button=e.target.closest('button[data-war]')
  if(button&&!button.disabled)action(button.dataset.war)
 })
 root.addEventListener('change',e=>{
  const key=e.target.dataset.value
  if(!key||!v?.surface)return
  const i=+e.target.value
  if(key==='world'){
   const next=N.field(s,i)
   if(next?.colony&&next.owned){focus(i);action('surface')}
  }else U.input(v,key,i)
 })
 window.addEventListener('keydown',e=>{
  if(root.inert||!shown||root.hidden||e.metaKey||e.altKey||e.repeat||document.querySelector('dialog[open]')||e.target.matches('input,textarea,select'))return
  const k=e.key.toLowerCase()
  if(k==='escape'){
   if(!help.hidden)help.hidden=true
   else if(v.cosmic)galaxy()
   else if(v.surface&&v.tool)U.action(s,v,'done')
   else if(v.surface)action('orbit')
   else if(v.galactic&&v.panel)action('galaxy')
   else if(v.galactic)action('wide')
   else if(v.place)v.place=0
   else if(v.ops)action('normal')
   else if(v.mode!=='move')v.mode='move'
   else if(aim||v.sending)action('wide')
   else return
  }else if(v.surface&&k!==' ')return
  else if(/^[123]$/.test(k)){
   const index=+k-1
   if(e.ctrlKey){v.groups[index]=v.selected.slice();feedback('Groupe '+k+' enregistré')}
   else select(v.groups[index])
  }else if(!e.ctrlKey){
   const cmd=({' ':'pause',f:'all',a:'sweep',h:'hold',b:'shield',v:'pulse'})[k]
   if(!cmd)return
   action(cmd)
  }else return
  e.preventDefault();e.stopImmediatePropagation()
 },true)
 const picked=()=>A.ships(b,0).filter(u=>v.selected.includes(u.id))
 function select(ids,join=false){
  v.join=join
  v.selected=Array.from(new Set(ids)).filter(id=>A.byId(b,id)?.side===0)
  v.yard=false;v.mode='move'
 }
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
  return {x:e.clientX-r.left,y:e.clientY-r.top,touch:e.pointerType==='touch'}
 }
 function hit(p){
  let nearest=null,best=Infinity
  for(const u of b.units){
   const q=cam.project(u),d=hypot(q.x-p.x,q.y-p.y)
   const r=max(p.touch?22:17,q.ratio*A.stats[u.kind].r*1.16)
   if(d<r&&d/(r+22)<best){nearest=u;best=d/(r+22)}
  }
  return nearest
 }
 function tap(p,shift,right){
  if(A.ended(b))return
  const u=hit(p),target=cam.ground(p.x,p.y),now=performance.now()
  if(v.place){
   if(D.fortify(s,b.index,v.place,target)){v.place=0;save();tone(560)}
   else feedback('Place la défense dans la zone verte, loin des autres installations')
   return
  }
  if(handheld()&&!u&&!right&&v.mode==='move'&&!v.yard){
   const globe=cam.project({x:-2.75,y:-1.48,z:-1.15})
   if(hypot(p.x-globe.x,p.y-globe.y)<1.07*globe.ratio){inspect('world');return}
  }
  if(b.rival){feedback('Combat entre factions · observation');return}
  if(u?.kind>=6&&!right){reveal('world');v.ops='security';v.asset=u.id;v.mode='move';return}
  if(v.mode==='pulse'){
   if(A.ability(b,'pulse',target))feedback('Frappe engagée')
   v.mode='move'
  }else if(u&&!u.side&&!right){
   if(handheld())inspect(u.kind===5?'dock':'squad')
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
  tone(u?.side?285:650);save()
 }
 map.oncontextmenu=e=>e.preventDefault()
 map.addEventListener('wheel',e=>{
  if(!cam||!help.hidden)return
  e.preventDefault();zoomBy(clamp(e.deltaY*.0017,-.38,.38),local(e))
 },{passive:false})
 map.onpointerdown=e=>{
  if(!cam)return;help.hidden=true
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
   zoomBy(-Math.log(d(p)/d(last))/1.6,{x:(p.x+other.x)/2,y:(p.y+other.y)/2});pan((p.x-last.x)/2,(p.y-last.y)/2);return
  }
  if(!drag)return
  const u=drag.start
  if(!drag.moved&&hypot(u.x-p.x,u.y-p.y)<(p.touch?10:6))return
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
   if(ids.length&&handheld())inspect('squad')
   select(info.shift?v.selected.concat(ids):ids)
  }
 }
 map.onpointercancel=map.onlostpointercapture=e=>{hands.delete(e.pointerId);drag=null;box.hidden=true}
 function drawBars(){
  const seen=new Set()
  for(const u of b.units){
   let badge=badges.get(u.id)
   if(!badge){
    badge=document.createElement('div');badge.dataset.vessel=u.id
    badge.innerHTML='<i></i>';badges.set(u.id,badge);bars.append(badge)
   }
   badge.dataset.side=u.faction?1:u.side;badge.dataset.faction=u.faction||u.ally||0;badge.dataset.kind=u.kind;seen.add(u.id)
   const p=cam.project(u),r=clamp(p.ratio*A.stats[u.kind].r,9,47)
   badge.style.transform='translate('+p.x+'px,'+p.y+'px)'
   badge.classList.toggle('selected',v.selected.includes(u.id))
   badge.style.setProperty('--r',r+'px')
   badge.style.setProperty('--health',u.hp/u.max)
  }
  for(const [id,badge] of badges)if(!seen.has(id)){badge.remove();badges.delete(id)}
 }
 // Reuse the desktop actions and their availability checks. Only the visible
 // group and the labels change when selecting an object on a small screen.
 function ordersForTouch(s,v,b,rows,team,all,foes,owner,yard,cam,detail){
  const pool=rows.flat().filter(x=>x.id!=='pause')
  const item=(id,ico,label,tip=label,off=false,lit=false)=>({id,ico,label,tip,off,lit})
  const get=(id,label)=>{
   const x=pool.find(x=>x.id===id)
   if(x&&label)x.label=label
   return x
  }
  const pick=(...entries)=>entries.flat().map(x=>typeof x==='string'?get(x):x).filter(Boolean)
  const i=b.index,name=N.name(i)
  const card=(key,icon,title,info,tone)=>({key,icon,title,info,tone})
  const go=(id,ico,label)=>item('view-'+id,ico,label,label,false,page===id)
  const back=go('world','back','Planète')
  const short=stamp>performance.now()?notice:''
  const owned=b.owned
  rows[0]=rows[0].filter(x=>x.id!=='pause')
  if(v.cosmic)return card('network','link','Traversées',detail,'violet')
  if(v.galactic){
   const labels={diplomacy:['people',D.names[v.party]+' · '+n.galaxy.relations[v.party]?.trust+'/100'],commerce:['trade','Commerce'],manifest:['route','Lignes']}
   const [ico,title]=labels[v.panel]||['stars',G.map(s).regions[v.region].name]
   if(!v.sending&&G.known(s,v.index>>3))rows[0].unshift(item('watch-'+i,'back',name,'Retour à '+name))
   if(i===0&&rows[0].some(x=>x.id==='watch-0'))rows[0]=rows[0].filter(x=>x.id!=='homeport')
   return card(v.panel||'galaxy',ico,title,detail,'blue')
  }
  if(v.ops&&owned){
   const labels={security:'Défense',policy:'Garnison',routes:'Patrouille',settle:'Coloniser',challenge:'Invasion'}
   get('normal','Retour')
   return card(v.ops,v.ops==='security'?'fort':'governor',labels[v.ops]+' · '+name,detail,'blue')
  }
  if(v.sending){
   rows[0]=pick(item('returnport','back','Annuler'),'galaxy')
   if(destination!=null&&destination!==i){
    const j=destination,dest=N.field(s,j)
    if(dest){
     const peace=!dest.owned&&!G.hostile(s,dest.faction)
     const reason=peace?'Accord diplomatique en vigueur':!team.length?'Aucun vaisseau disponible':
      N.free(s,j)<team.length?'Capacité d’accueil insuffisante':!dest.owned&&!dest.war&&team.every(u=>u.kind===3)?'Sélectionne au moins un combattant':''
     const eta=N.duration(s,i,j)
     rows[1]=[item('review','atlas','Changer'),item('dispatch',dest.owned?'send':'blade',dest.owned?'Renforcer':'Attaquer','Confirmer le départ vers '+N.name(j),!!reason)]
     return card('dispatch','route',name+' → '+N.name(j),reason||team.length+' en partance · '+N.count(dest,1)+' ennemis · trajet '+eta+' s',dest.owned?'sea':'red')
    }
   }
   for(const x of rows[1]){
    const j=+x.id.split('-')[1]
    x.label+=' · '+N.duration(s,i,j)+' s'
    x.off=false // The preview explains unavailable destinations before launch.
   }
   return card('send','send','Départ de '+name,short||team.length+(team.length===1?' vaisseau':' vaisseaux')+' · touche une planète pour voir le trajet')
  }
  if(page==='ports'){
   rows[0]=[back]
   const ports=N.systems(s).filter(x=>x.owned&&x!==b&&N.count(x)).map(x=>[x,N.duration(s,x.index,i)]).sort((a,b)=>a[1]-b[1])
   rows[1]=ports.map(([x,eta])=>item('mobilize-'+x.index,'fleet',N.name(x.index)+' · '+N.count(x)+' / '+eta+' s'))
   if(!ports.length)rows[1]=[item('watch-0','wrench','Recruter à Rive')]
   return card('ports','fleet','Vers '+name,ports.length?'Choisis un départ · vaisseaux disponibles / durée':'Construis des vaisseaux dans un chantier allié.')
  }
  if(page==='flight'){
   const f=n.flights.find(x=>x.id===v.flight)||n.hostiles.find(x=>x.id===v.flight)
   if(f&&f.to===i){
    rows[0]=pick(back,'wide','galaxy')
    rows[1]=pick('security','surface',owned&&item('policy','auto','Renforts'))
    return card('flight','send','Vers '+name,(f.faction?D.names[f.faction]:'Ta flotte')+' · '+f.ships.length+' vaisseaux · arrivée dans '+Math.ceil(f.left)+' s',f.faction?'red':'blue')
   }
   page='world'
  }
  if((!owned&&page==='dock')||(!all.length&&['squad','roster'].includes(page)))page='world'
  const tabs=pick(go('world','orbit','Planète'),all.length&&go('squad','fleet','Escadre'),owned&&go('dock','wrench','Chantier'),go('links','grid','Plus'))
  rows[0]=tabs
  const zoom=get('zoom','Orbite')||get('wide','Atlas')
  const diplo=b.faction&&(get('diplomacy','Diplomatie')||item('diplomacy','people','Diplomatie'))
  const trade=G.partner(s,b)&&(get('commerce')||item('commerce','trade','Commerce'))
  const status=owned?(b.colony?b.colony.pop+' hab.':'Sans colonie')+' · '+all.length+' vaisseaux · '+D.defences(b).length+'/4 défenses':
   owner+' · '+foes+' défenseurs · '+N.incoming(s,i)+' en approche'
  if(page==='links'){
   rows[1]=pick(zoom,'galaxy',trade,diplo,'works','challenge','defend',
    owned&&s.legacy&&item('legacy-governor','governor','Gouverneur'),
    owned&&s.legacy&&item('legacy-stock','cargo','Filières'),
    item('manage-0','sail','Machines'),window.Helm.available(11)&&item('manage-11','auto','Automates'),
    pool.filter(x=>x.order))
   return card('links','grid',name,status,'violet')
  }
  if(page==='dock'){
   const queue=b.queue.map((q,j)=>get('cancel-'+j,'× '+A.stats[q.kind].name+(j?'':' · '+Math.ceil(q.left)+' s')))
   const choices=[0,1,2,3].map(k=>get('build-'+k,A.stats[k].name+' · '+L.shipPrice(b,k)))
   rows[1]=pick('yard',choices,yard&&item('rally','aim','Ralliement'),queue)
   return card('dock','wrench',name+' · Chantier',v.yard?'Touche le point de ralliement sur la carte':short||(!yard?b.yard?'Assemblage · '+Math.ceil(b.yard)+' s':'Construis un chantier pour produire des vaisseaux':
    b.queue.length?b.queue.length+'/6 en file · touche × pour annuler':N.free(s,i)+' places · prix en métal'+(L.discount(b)?' · remise de 25 %':'')),'gold')
  }
  if(page==='roster'){
   rows[0]=[go('squad','back','Ordres'),get('all','Tout')||item('all','fleet','Tout')]
   rows[0][0].off=!team.length
   for(const kind of new Set(all.map(u=>u.kind)))rows[0].push(item('class-'+kind,kind,A.stats[kind].name))
   rows[1]=all.map(u=>item('unit-'+u.id,u.kind,'N° '+u.id+' · '+Math.ceil(u.hp)+' PV',A.stats[u.kind].name+' '+u.id,false,team.includes(u)))
   return card('roster','fleet','Sélection · '+team.length+'/'+all.length,'Touche un vaisseau pour l’ajouter ou le retirer.','gold')
  }
  if(page==='squad'){
   const title=team.length===1?A.stats[team[0].kind].name+' · '+Math.ceil(team[0].hp)+' PV':'Escadre · '+team.length+'/'+all.length
   rows[1]=pick(go('roster','formation','Sélection'),get('all','Tous'),'send','sweep','hold','shape','shield','pulse')
   const info=v.mode==='pulse'?'Touche la zone à frapper':v.mode==='sweep'?'Touche le point d’assaut':short||
    (b.war?foes+' ennemis · touche une cible pour tirer':'Touche le terrain pour te déplacer ou un ennemi pour tirer.')
   return card('squad','fleet',title,info,b.war?'red':'gold')
  }
  rows[1]=pick(zoom,'galaxy',get('surface',b.colony&&owned?'Bâtir':'Surface'),'settle',
   b.colony&&owned&&item('civic-1','people','Population'),b.colony&&owned&&item('civic-2','cargo','Fret'),
   'security',owned&&item('policy','auto','Patrouilles'),'send',
   (!owned&&G.hostile(s,b.faction)||owned&&i!==0)&&go('ports','fleet',owned?'Renforcer':'Mobiliser'),
   !owned&&diplo,!owned&&trade)
  return card('world','orbit',name,short||(b.war?foes+' hostiles · '+all.length+' alliés en orbite':status),b.war?'red':owned?'sea':'blue')
 }

 function hud(){
  const fields=N.systems(s),conflicts=fields.filter(x=>x.war&&!x.rival)
  // Live events remain accessible from every lens, including the lighthouse.
  const signals=conflicts.map(x=>['watch-'+x.index,'sector',N.name(x.index)+' · '+N.count(x,1),true])
  for(const f of n.hostiles)if(f.mission==='raid')signals.unshift(['watch-'+f.to,'sector',D.names[f.faction]+' ×'+f.ships.length+' → '+N.name(f.to)+' · '+Math.ceil(f.left)+' s',true])
  for(const f of n.flights)signals.push(['watch-'+f.to,f.aid?'sector':f.patrol?'route':'send',(f.aid?'Renforts ':f.patrol?'Patrouille ':'')+N.name(f.to)+' · '+Math.ceil(f.left)+' s'])
  if(!shown||!signals.length&&!depth)signals.unshift(['watch-0','fleet',fields.reduce((c,x)=>c+N.count(x),0)+n.flights.reduce((c,x)=>c+x.ships.length,0)+' · '+(n.conquests+1)+'/384'])
  for(const f of n.empire.lines)if(f.founding)signals.push(['watch-'+f.to,'city',N.name(f.to)+' · '+(L.blocked(s,f)||'Colons '+f.left+' s')])
  if(n.paused&&!shown)signals.unshift(['pause','play','Reprendre'])
  const key=signals.map(x=>x.slice(0,2).join()+(x[3]?'!':'')).join()
  if(key!==feedKey){
   feedKey=key;feed.innerHTML=signals.map(([cmd,ico,text,hot])=>btn(cmd,ico,hot?'Suivre le combat':'Suivre la flotte',text)).join('')
   signals.forEach((f,i)=>feed.children[i].classList.toggle('hostile',!!f[3]))
  }
  signals.forEach((f,i)=>put(feed.children[i].lastElementChild,f[2]))
  if(!shown)return
  v.selected=v.selected.filter(id=>A.byId(b,id)?.side===0)
  const i=b.index,team=picked(),all=A.ships(b,0),foes=N.count(b,1),yard=A.base(b)
  const money=Math.floor(n.metal),free=N.free(s,i)
  root.dataset.battle=n.paused?'paused':b.war?'run':'peace'
  if(v.surface){
   const section=['surface',i,v.section,v.lot,v.tool].join('-')
   if(lastContext!==section){find('.province').scrollTop=0;lastContext=section}
   return U.draw(s,v,b,(selector,text)=>put(find(selector),text))
  }
  put(find('h2'),v.sending?'Destination':N.name(i)+(b.war?' · Combat':''))
  root.dataset.owner=b.owned?'ally':b.faction
  const owner=b.owned?'Alliance':D.names[b.faction]
  put(find('#scope-scale'),cam?owner.toUpperCase():v.region?G.map(s).regions[v.region].name.toUpperCase():'ATLAS')
  put(find('#scope-count'),(n.conquests+1)+'/384 systèmes · +'+(6*n.conquests)+' %')
  const rows=[[],[]]
  const add=(row,id,ico,tip,label='',off=false,lit=false,order=false)=>rows[row].push({id,ico,tip,label,off,lit,order})
  add(0,'pause',n.paused?'play':'pause','Pause des flottes · Espace',n.paused?'Reprendre':'',false,n.paused)
  const o=b.orders,count=D.defences(b).length,asset=A.byId(b,v.asset)
  const patrol=o.route<0?'Non':o.route===i?'Locale':N.name(o.route)
  let detail=''
  if(v.cosmic&&s.legacy){
   const h=s.legacy,g=h.galaxies[h.focus]
   put(find('h2'),g.name)
   put(find('#scope-scale'),'RÉSEAU')
   put(find('#scope-count'),h.galaxies.length+' / 12 galaxies')
   add(0,'galaxy','back','Retour aux systèmes','Galaxie')
   add(0,'roadmap','aim','Prochaine étape','Cap')
   add(1,'works','tower','Voir les ouvrages','Ouvrages')
   add(1,'passage','stars','Changer de mission ou franchir le passage','Traversées')
   detail=(h.focus+1)+' / 12 · '+window.Legacy.models[g.mode]+' · niveau '+(g.level+1)+' · Touche une galaxie'
  }else if(v.galactic){
   if(s.legacy)add(0,'network','stars','Réseau des galaxies','Confluence')
   detail=C.rows(s,v,add,(selector,text)=>put(find(selector),text))
  }else if(v.ops==='settle'&&b.owned){
   const donor=L.source(s,i)
   detail=b.war?'Sécurise l’orbite avant de bâtir':donor?'Depuis '+N.name(donor.index)+' · 4 colons et 24 vivres · '+(N.duration(s,donor.index,i)+3)+' s':'Il faut 8 habitants et 24 vivres dans une colonie libre'
   add(0,'normal','back','Retour à la flotte','Retour')
   add(1,'found','city','Fonder une ville et une ferme','Fonder · '+L.charter,!donor||b.war||money<L.charter)
   add(1,'watch-0','tower','Gérer la planète mère','Rive')
  }else if(v.ops&&b.owned){
   add(0,'normal','back','Retour à la flotte','Flotte')
   add(0,'security','sector','Défenses orbitales','Défense',false,v.ops==='security')
   add(0,'policy','auto','Automatisation du système','Automates',false,v.ops!=='security')
   if(v.ops==='challenge'){
    detail='Deux flottes attaqueront tes colonies les moins défendues dans 36 et 55 s.'
    add(1,'incursion','sector','Déclencher une nouvelle invasion','Lancer l’invasion',!D.liberated(s))
    add(1,'normal','x','Garder la paix','Annuler')
   }else if(v.ops==='routes'){
    detail='Patrouille · '+patrol+' · choisis une destination alliée'
    add(1,'route-0','x','Désactiver la patrouille','Arrêt',false,o.route===-1)
    for(const x of fields)if(x.owned)add(1,'route-'+(x.index+1),'route','Patrouille · '+N.name(x.index),x.index===i?'Locale':N.name(x.index),false,o.route===x.index)
   }else if(v.ops==='policy'){
    detail='Réserve · '+o.reserve+' combattants sur place · patrouille '+patrol
    add(1,'reserve-'+(o.reserve-1),'less','Diminuer la réserve','',o.reserve===1)
    add(1,'reserve-'+(o.reserve+1),'more','Augmenter la réserve','',o.reserve===6)
    add(1,'routes','route','Choisir une patrouille','Patrouille',false,o.route>=0)
    add(1,'support','send','Envoyer le surplus en cas d’attaque','Renforts '+(o.support?'✓':'–'),false,o.support)
    add(1,'recruit','buy','Produire jusqu’à '+(o.reserve+3)+' combattants · réserve de 110 métal',yard?'Recruter '+(o.recruit?'✓':'–'):'Chantier requis',!yard,o.recruit&&!!yard)
   }else if(v.place){
    detail=stamp>performance.now()?notice:A.stats[v.place].name+' · touche la zone verte ou utilise la position suggérée'
    add(1,'suggest','aim','Placer automatiquement','Position suggérée',money<A.stats[v.place].cost)
    add(1,'abort','x','Annuler le placement','Annuler')
   }else if(b.fort){
    detail=A.stats[b.fort.kind].name+' en construction · '+Math.ceil(b.fort.left)+' s'
    add(1,'refund','back','Annuler et récupérer le métal','Annuler la construction')
   }else if(asset?.kind>=6){
    detail=A.stats[asset.kind].name+' · '+Math.ceil(asset.hp)+' PV · '+A.stats[asset.kind].role
    add(1,'remove','x','Démonter hors combat','Démonter +'+Math.floor(A.stats[asset.kind].cost/2),b.war)
    add(1,'security','back','Quitter la sélection','Retour')
   }else{
    detail=count+'/4 défenses · laser, missiles ou bouclier de proximité'
    for(const kind of [6,7,8]){
     const st=A.stats[kind]
     add(1,'fort-'+kind,['focus','fire','sector'][kind-6],st.role+' · '+st.time+' s',st.name+' · '+st.cost,count>=4||money<st.cost)
    }
   }
  }else if(v.sending){
   add(0,'wide','x','Annuler la destination','Annuler')
   add(0,'galaxy','stars','Changer de secteur','Galaxie')
   for(const dest of G.local(s,v.region))if(i!==dest.index){
    const j=dest.index,eta=N.duration(s,i,j)
    const protectedPort=!dest.owned&&!G.hostile(s,dest.faction)
    add(1,'dest-'+j,dest.owned?'city':'sector',N.name(j)+' · '+(protectedPort?'Accord diplomatique':N.count(dest,1)+' défenseurs · '+eta+' s'),N.name(j),protectedPort||N.free(s,j)<team.length)
   }
  }else{
   if(aim>0)add(0,'wide','atlas','Dézoomer sur l’Atlas','Atlas')
   else add(0,'zoom','focus','Zoomer dans cette orbite','Zoom')
   add(0,'galaxy','stars','Explorer les 48 secteurs','Galaxie')
   if(b.owned){
    if(s.legacy)add(0,'works','tower','Mégastructures en orbite','Ouvrages')
    const convoy=L.bound(s,i)
    if(b.colony)add(0,'surface','city','Construire, gérer la population et les transports','Colonie · '+b.colony.pop)
    else add(0,'settle','city','Fonder une colonie',convoy?'Colons · '+convoy.left+' s':'Coloniser',!!convoy)
    if(!b.colony)add(0,'surface','eye','Observer la surface','Surface')
    if(!yard)add(0,'yard','buy','Chantier orbital · construit et répare les vaisseaux',b.yard?'Montage · '+Math.ceil(b.yard)+' s':'Chantier · '+N.price,b.yard>0||money<N.price)
    add(0,'security','sector','Défenses et automatisation','Défense')
    if(all.length)add(0,'send','send','Envoyer les unités choisies vers un autre système','Envoyer · '+(team.length||all.length))
    if(!i&&D.liberated(s))add(0,'challenge','stars','Ouvrir la frontière aux flottes adverses','Invasion')
    if(!i&&yard&&!b.war&&s.mapRun?.mode==='fight')add(0,'defend','sector','Défendre Rive','Défendre')
   }
   if(!b.owned)add(0,'surface','eye','Observer la surface','Surface')
   if(!cam&&b.faction)add(0,'diplomacy','tree','Négocier avec '+owner,owner)
   if(!cam&&G.partner(s,b))add(0,'commerce','cargo','Organiser les convois','Commerce')
   if(!cam&&i&&i<8&&s.phase>=6){
    add(0,'ship-'+(i-1),'sail','Expédier une navette commerciale','Vol · '+fmt(launchPrice(s)),!!s.flight||s.a[3]<launchPrice(s),false,true)
    const j=i-1
    if(s.routes[j])add(0,'core-node-'+j,'tower','Améliorer la balise · '+fmt(P.nodePrice(s.core,j))+' ondes','Niv. '+s.core.nodes[j],s.core.nodes[j]>=6||s.core.radio<P.nodePrice(s.core,j),false,true)
   }
   if(cam&&all.length){
    add(1,'all','fleet','Sélectionner la flotte · F','×'+all.length)
    add(1,'sweep','route','Avancer et combattre · A','Assaut',!team.length,v.mode==='sweep')
    add(1,'hold','pause','Tenir la position · H','Tenir',!team.length)
    add(1,'shape','flux','Changer de formation',A.formations[b.formation])
    if(b.war){
     add(1,'shield','sector','Boucliers · B',b.shieldCD?Math.ceil(b.shieldCD)+' s':'Bouclier',b.shieldCD>0,b.shield>0)
     add(1,'pulse','focus','Frappe orbitale · V',b.pulseCD?Math.ceil(b.pulseCD)+' s':'Frappe',b.pulseCD>0,v.mode==='pulse')
    }
   }
   if(yard){
    for(let k=0;k<4;k++){
     const st=A.stats[k]
     const price=L.shipPrice(b,k),boost=price!==st.cost
     add(1,'build-'+k,k,st.name+' · '+st.role+' · '+N.buildDuration(s,b,k).toFixed(1)+' s'+(boost?' · 4 kits':''),String(price),free<1||b.queue.length>=6||price>money)
    }
    b.queue.forEach((q,j)=>add(1,'cancel-'+j,q.kind,'Annuler · '+A.stats[q.kind].name,j?'':' '+Math.ceil(q.left)+' s'))
   }
   if(!b.owned&&!all.length&&!n.flights.some(f=>f.to===i))add(1,'watch-0','back','Retour à Rive','Mobiliser à Rive')
  }
  const mobile=handheld()
  const card=mobile?ordersForTouch(s,v,b,rows,team,all,foes,owner,yard,cam,detail):null
  const screen=card?.key||''
  if(lastContext!==screen){deck.scrollTop=0;lastContext=screen}
  const sig=screen+'|'+(mobile?n.paused:'')+'|'+rows.map(r=>r.map(x=>x.id+':'+x.ico).join()).join('|')
  if(sig!==layout){
   layout=sig
   deck.classList.toggle('touch-deck',mobile)
   deck.dataset.context=screen
   deck.innerHTML=(card?'<div class="nav-info"><div class="nav-caption">'+icon(card.icon)+'<b></b><strong></strong></div><small></small>'+btn('pause',n.paused?'play':'pause',n.paused?'Reprendre les flottes':'Suspendre les flottes')+'</div>':'<div class="nav-info"><strong></strong><small></small></div>')+rows.map(r=>'<div class="nav-row">'+r.map(x=>'<button '+(x.order?'data-order':'data-war')+'="'+x.id+'">'+(typeof x.ico==='number'?shipIcon(x.ico):icon(window.Cockpit.warIcons[x.id]||x.ico))+'<span></span></button>').join('')+'</div>').join('')
  }
  const rival=b.rival?D.names[b.rival]+' attaque '+owner:''
  const threat=b.raid?(b.breach?'Occupation dans '+Math.ceil(8-b.breach)+' s':D.names[b.raid]+' · '+foes+' hostiles · '+count+' défenses'):''
  const factory=b.factory&&!b.war?owner+' · '+foes+' en orbite · '+A.stats[b.factory.kind].name+' dans '+Math.ceil(b.factory.left)+' s':''
  const port=!b.owned&&!b.war&&b.faction&&!G.hostile(s,b.faction)?owner+' · '+G.statuses[n.galaxy.relations[b.faction].status]+' · '+foes+' en orbite':''
  const supplies=team.filter(u=>u.charges>0).length
  if(!detail&&!v.sending&&!v.ops&&!b.war&&b.owned&&supplies&&n.until<=n.time&&stamp<=performance.now()&&v.mode==='move'&&!v.yard)
   detail=supplies+'/'+team.length+' équipés · +25 %'+(yard&&L.discount(b)?' · chantier −25 %':'')
  const info=detail||(stamp>performance.now()&&v.sending?notice:'')||rival||port||threat||(!v.sending&&factory)||(v.sending?'Choisis un système · '+team.length+' en partance':v.yard?'Place le ralliement':v.mode==='pulse'?'Vise la frappe orbitale':v.mode==='sweep'?'Choisis le point d’assaut':stamp>performance.now()?notice:n.until>n.time?n.report:
   b.war?(team.length+' sélectionnés · '+foes+' hostiles'+(b.waves.length?' · renforts '+Math.ceil(b.waves[0]-b.time)+' s':'')):
   !b.owned?(foes+' hostiles · '+N.incoming(s,i)+' en approche'):!yard&&!b.yard?'Construis un chantier pour produire et réparer':team.length===1?A.stats[team[0].kind].name+' · '+Math.ceil(team[0].hp)+' PV':team.length+' sélectionnés · '+all.length+'/'+A.cap+' en orbite')
  deck.classList.toggle('directives',!!v.ops||v.galactic)
  deck.classList.toggle('strategic',v.galactic)
  deck.style.setProperty('--party',v.galactic&&v.panel==='diplomacy'?D.colors[v.party]:'#83e9e8')
  put(deck.querySelector('strong'),'⬡ '+money+'  +'+N.income(s).toFixed(1)+'/s')
  if(card){
   put(deck.querySelector('b'),card.title)
   deck.dataset.tone=card.tone||'sea'
   deck.querySelector('[data-war=pause]').classList.toggle('chosen',n.paused)
  }
  put(deck.querySelector('small'),card?.info||info)
  rows.forEach((r,j)=>r.forEach((x,k)=>{
   const button=deck.children[j+1].children[k]
   if(mobile){
    button.classList.toggle('current',!!x.lit)
    if(x.id.startsWith('view-')||x.id.startsWith('unit-'))button.setAttribute('aria-pressed',String(!!x.lit))
   }
   button.title=x.tip;button.setAttribute('aria-label',x.tip);button.disabled=!!x.off
   button.classList.toggle('chosen',!!x.lit);put(button.lastElementChild,x.label)
  }))
 }
 function put(el,str){if(el.textContent!==str)el.textContent=str}
 function detach(){
  if(!shown||!v)return
  if(v.sending){v.sending=false;v.region=v.index>>3}
  destination=null;page='world'
 }
 return {active,context,fleet,detach,enter,locate,leave,center,scene,hud,pick,zoomBy,sync,surface,streetPan,streetTap,streetHover,streetDrag,region:()=>v?.region,closeUp:()=>!!cam}
})()
