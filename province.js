'use strict';
// A single governor's desk under the main WebGL canvas. Update values in
// place so an incoming shipment cannot interrupt an open native selector.
window.Province=(()=>{
 const R=window.Streets,N=window.Navy,L=window.Colonies,A=window.Armada,{icon}=window.Cockpit
 const panel=document.createElement('section')
 panel.className='province'
 panel.setAttribute('aria-label','Gestion de la colonie')
 const root=document.querySelector('#telescope')
 root.append(panel)
 const tools=['wrench','people','cargo','truck'],districtIcons=['city','mine','factory','leaf'],stockIcons=['leaf','mine','cargo','people']
 const tabs=['Bâtir','Population','Fret','Convois']
 const descriptions=['+16 places et +60 de stockage','4 emplois · extrait le minerai','4 emplois · 2 minerais par kit','4 emplois · nourrit la population']
 const priority=['Équilibre','Extraction','Fabrication','Agriculture']
 const colors=['#a6efaa','#f1c38a','#80d7ff','#bdb3ff']
 const floor=x=>Math.floor(x+1e-8), rate=n=>(n>0?'+':'')+n.toFixed(2).replace('.',',')
 const btn=(id,sym,label,hint,off=false,on=false)=>'<button data-civic="'+id+'" title="'+hint+'" aria-label="'+hint+'"'+(off?' disabled':'')+(on?' class="chosen"':'')+'>'+(sym?icon(sym):'')+label+'</button>'
 const select=(key,choices,value,tip)=>'<select data-value="'+key+'" title="'+tip+'" aria-label="'+tip+'">'+choices.map(([id,text])=>'<option value="'+id+'"'+(id===value?' selected':'')+'>'+text+'</option>').join('')+'</select>'
 const toggle=(id,state,label,tip)=>btn(id,'',label+' '+(state?'✓':'–'),tip,false,state)
 let previous='',refresh=0
 function enter(s,v){
  Object.assign(v,{surface:true,streetZoom:2,streetAim:2,panX:0,panZ:0,tool:"",lot:0,start:null,streetCursor:null,preview:null,roadStack:[],district:-1,section:0,dest:null,kind:2,qty:24,keep:18,line:null,civicMsg:''})
  previous='';refresh=0
 }
 function message(v,text){v.civicMsg=text;v.civicUntil=performance.now()+3600}
 function action(s,v,cmd){
  const n=s.navy,b=N.field(s,v.index),c=b.colony,e=n.empire
  if(cmd==='clock'){n.paused=!n.paused;refresh=0;return}
  if(!b.owned||!c)return
  refresh=0;v.civicMsg=''
  const [key,x]=cmd.split('-'),k=+x
  const p=R.plan(c)
  if(['tab','district','lot','road','cut','move','done'].includes(key)){
   v.tool='';v.start=null;v.streetCursor=null;v.preview=null;v.roadStack=[]
  }
  if(key==='tab'||key==='done'){if(key==='tab')v.section=k;v.district=-1;v.lot=0}
  if(key==='road'||key==='cut'){v.tool=key;v.district=-1;v.lot=0}
  if(key==='move'&&v.lot)v.tool='move'
  if(key==='lot'){
   const l=p.lots.find(x=>x.id===k)
   if(l){v.section=0;v.lot=l.id;v.district=l.k}
  }
  if(key==='district'){v.section=0;v.district=k;v.lot=0;v.tool='build'}
  if(key==='undo'&&v.tool==='road'){
   if(R.undo(b,v.roadStack.at(-1))){
    const {x,z}=v.roadStack.pop()
    v.start={x,z};v.streetCursor=null
   }
  }
  if(key==='confirm'&&v.preview&&['build','move'].includes(v.tool))touch(s,v,v.preview)
  if(key==='raise'){
   if(!L.build(s,b,v.district,null,v.lot))message(v,'Vérifie la place et les stocks de métal et de minerai.')
   else {v.tool='';v.district=-1;v.lot=0}
  }
  if(key==='abort')L.stop(s,b)
  if(key==='more'||key==='less')L.assign(s,b,k,key==='more'?1:-1)
  if(key==='govern'){c.auto=!c.auto;L.allocate(s,b)}
  if(key==='focus'){c.priority=(c.priority+1)%4;c.auto=true;L.allocate(s,b)}
  if(key==='supply')c.supply=!c.supply
  if(key==='network')e.auto=!e.auto
  if(key==='share')c.share=!c.share
  if(key==='ship'){
   if(L.link(s,v.index,v.dest,v.kind,v.qty,v.keep)){
    v.section=3;v.line=e.lines.at(-1).id
   }else message(v,'Ligne existante ou port indisponible.')
  }
  if(key==='stop')L.close(s,v.line)

 }
 function input(v,key,value){
  refresh=0;v[key]=value;v.civicMsg=''
  if(key==='kind'){
   v.qty=value===3?4:24
   v.keep=[42,30,18,8][value]
  }
 }
 function preview(v,q){
  refresh=0;v.preview=q;v.civicMsg=''
 }
 function touch(s,v,q,hit){
  const b=N.field(s,v.index),c=b.colony
  if(!c||!b.owned)return
  const p=R.plan(c)
  refresh=0;v.civicMsg=''
  if(v.tool&&b.war){message(v,'Blocus · travaux suspendus');return}
  if(v.tool==='build'){
   if(!R.can(c,q)){message(v,'Terrain occupé ou hors de la zone constructible');return}
   if(!L.build(s,b,v.district,q)){message(v,'Vérifie les stocks et les travaux en cours');return}
   action(s,v,'done')
  }else if(v.tool==='move'){
   if(!R.relocate(b,v.lot,q)){message(v,'Choisis un emplacement dégagé');return}
   v.tool='';v.preview=null
  }else if(v.tool==='road'){
   const x=R.snap(p,q)
   if(!v.start&&!R.validStart(c,x)){message(v,'Choisis un départ près des bâtiments');return}
   if(v.start&&!R.road(b,v.start,x)){message(v,'Tracé bloqué · évite les bâtiments et les voies existantes');return}
   if(v.start)v.roadStack.push(p.roads.at(-1))
   v.start=x;v.streetCursor=null
  }else if(v.tool==='cut'){
   if(!R.cut(b,q))message(v,'Touche la chaussée à retirer')
  }else{
   const l=p.lots.find(l=>R.d(l,q)<.243)||p.lots.find(l=>l.id===hit)
   if(l)action(s,v,'lot-'+l.id)
   else action(s,v,'done')
  }
 }
 function building(s,v,b){
  const c=b.colony,k=v.district,project=c.project,p=R.plan(c)
  const grid=L.names.map((name,i)=>{
   const l=c.levels[i]
   const label='<span>'+name+'<small>'+l+' / 12</small></span>'
   return btn('district-'+i,districtIcons[i],label,name+' · '+descriptions[i],!!project||l>=12||b.war,k===i)
  }).join('')+btn('road','road','Route','Tracer une route par points ou en glissant',b.war,v.tool==='road')+
    btn('cut','x','Effacer','Retirer un tronçon de route',b.war,v.tool==='cut')
  let status='Choisis un bâtiment puis touche le terrain.'
  let controls=''
  const done=btn('done','check','Fin','Terminer ou annuler le tracé')
  if(v.tool==='road'){
   status=v.start?'Touche le prochain point · raccord à 0,55 des bâtiments':'Trace par glissement ou touche les deux extrémités'
   if(v.roadStack.length)status='Touche le point suivant'
   controls=(v.roadStack.length?btn('undo','back','Annuler','Retirer le dernier tronçon',b.war):'')+done
  }else if(v.preview){
   const move=v.tool==='move',cost=L.cost(c,k)
   const clear=R.can(c,v.preview,move?v.lot:0)
   const poor=!move&&(s.navy.metal<cost.metal||c.stock[1]<cost.ore)
   status=!clear?'Zone bloquée · touche ailleurs':move?'Nouvelle position':(poor?'Il faut ':'')+cost.metal+' ⬡'+(cost.ore?' + '+cost.ore+' minerai':'')
   controls=btn('done','x','','Annuler le placement')+btn('confirm','check',move?'Déplacer':'Bâtir','Confirmer le placement',!clear||poor||b.war,true)
  }else if(v.tool==='cut'||v.tool==='move'){
   status=v.tool==='cut'?'Touche une route pour la retirer':'Touche le nouvel emplacement'
   controls=done
  }else if(project){
   const ratio=1-project.left/project.time
   status=L.names[project.kind]+' · '+project.left+' s <progress value="'+ratio+'" max="1"></progress>'
   controls=btn('abort','x','Annuler','Rembourser la construction',b.war)
  }else if(k>=0){
   const x=L.cost(c,k),l=p.lots.find(l=>l.id===v.lot)
   const linked=l&&(!k||R.network(c).linked.has(l.id))
   status=l?L.names[k]+' '+l.level+' · '+(!k?'Habitat':linked?'Reliée':'Isolée · 40 %'):'Touche le sol · '+x.metal+' ⬡'+(x.ore?' + '+x.ore+' minerai':'')
   controls=l?btn('move','send','Déplacer','Déplacer librement le bâtiment',b.war):btn('done','x','','Annuler le placement')
   if(c.levels[k]<12&&(!l||l.level<6))controls+=btn('raise','buy',l?'Améliorer · '+x.metal:'Auto','Coût · '+x.metal+' métal et '+x.ore+' minerai · '+x.time+' s',b.war||s.navy.metal<x.metal||c.stock[1]<x.ore)
  }else{
   const n=p.lots.filter(l=>l.k&&!R.network(c).linked.has(l.id)).length
   if(n)status=n+' site(s) isolé(s) · relie-les à une ville'
  }
  if(window.Helm.active()&&v.lot&&!v.tool&&!project){
   const lot=p.lots.find(x=>x.id===v.lot)
   if(lot){
    const price=L.cost(c,k)
    const details=k?c.workers[k]+' / '+(4*c.levels[k])+' postes occupés · '+descriptions[k].split(' · ')[1]:c.pop+' / '+L.cap(c)+' habitants'
    return '<div class="lot-card"><div>'+icon(districtIcons[k])+'<b>'+status+'</b>'+btn('done','x','','Fermer la fiche')+'</div>'+
     '<small>'+details+'</small>'+
     (lot.level<6&&c.levels[k]<12?'<small>Amélioration · '+price.metal+' métal · '+price.ore+' minerai · '+price.time+' s</small>':'<small>Niveau maximal atteint</small>')+
     '<div>'+controls+'</div></div>'
   }
  }
  return '<div class="districts">'+grid+'</div><div class="civic-actions"><span>'+status+'</span>'+controls+'</div>'
 }
 function people(s,v,b){
  const c=b.colony
  const jobs=[1,2,3].map(i=>'<div class="crew">'+btn('less-'+i,'less','','Retirer de '+L.names[i],b.war||!c.workers[i])+
   '<span>'+L.names[i]+'<small>'+c.workers[i]+' / '+4*c.levels[i]+'</small></span>'+
   btn('more-'+i,'more','','Affecter à '+L.names[i],b.war||!L.idle(c)||c.workers[i]>=4*c.levels[i])+'</div>').join('')
  const status=c.hunger?'Famine · '+(45-c.hunger)+' s':c.pop===L.cap(c)?'Ville pleine':c.stock[0]<5?'Vivres faibles':'+'+1+' hab. dans '+(24-c.growth)+' s'
  return '<div class="crews">'+jobs+'</div><div class="civic-actions"><span>'+L.idle(c)+' libres · '+status+'</span>'+
   toggle('govern',c.auto,'Auto','Affectation automatique des habitants')+
   btn('focus','auto',priority[c.priority],'Changer la priorité après les besoins alimentaires')+'</div>'
 }
 function freight(s,v,b,ports){
  const e=s.navy.empire,c=b.colony
  const others=ports.filter(x=>x!==b)
  if(!others.some(x=>x.index===v.dest))v.dest=others[0]?.index
  const k=v.kind,people=k===3,target=others.find(x=>x.index===v.dest)
  const auto='<div class="civic-actions">'+toggle('network',e.auto,'Réseau','Répartir automatiquement les surplus entre colonies')+
   toggle('share',c.share,'Partage','Inclure ce monde dans le réseau automatique')+
   toggle('supply',c.supply,'Flotte','Équiper les vaisseaux et soutenir le chantier avec les kits locaux')+'</div>'
  if(!target)return auto+'<div class="civic-actions"><span>Fonde une autre colonie pour transporter des ressources. Les kits équipent déjà la flotte locale.</span></div>'
  const row=select('dest',others.map(x=>[x.index,N.name(x.index)]),v.dest,'Destination')+
   select('kind',L.goods.map((name,i)=>[i,name]),k,'Chargement')+
   select('qty',(people?[1,2,4,8]:[8,16,24,40,60,80]).map(i=>[i,'× '+i]),v.qty,'Charge maximale')+
   select('keep',(people?[4,8,12,16]:[0,8,18,30,42,60,90]).map(i=>[i,'Garder '+i]),v.keep,'Réserve à conserver au départ')
  const excess=Math.max(0,floor(L.stock(c,k)-v.keep))
  const capacity=L.space(target.colony,k)
  const off=b.war||target.war||people&&(!excess||!capacity)
  const estimate=N.duration(s,v.index,v.dest)+3
  const tip=target.war?'Destination bloquée':(!excess?'En attente de stock':capacity<1?'Destination pleine':Math.min(v.qty,excess,floor(capacity))+' à expédier')+' · '+estimate+' s'
  return auto+'<div class="civic-fields">'+row+'</div><div class="civic-actions"><span>'+tip+'</span>'+
   btn('ship','send',people?'Migrer':'Ligne continue',people?'Transfert unique de population':'Charger et expédier à chaque retour',off)+'</div>'
 }
 function manifest(s,v,b){
  const e=s.navy.empire,lines=e.lines
  if(!lines.length)return '<div class="civic-actions"><span>Aucun convoi · le réseau expédie les surplus selon les besoins.</span>'+btn('tab-2','cargo','Fret','Programmer une ligne')+'</div>'
  const f=lines.find(x=>x.id===v.line)||lines.find(x=>x.from===b.index||x.to===b.index)||lines[0]
  v.line=f.id
  const picker=select('line',lines.map(x=>[x.id,N.name(x.from)+' → '+N.name(x.to)+' · '+(x.founding?'Colons':L.goods[x.kind])+(x.auto?' · auto':'')]),f.id,'Toutes les liaisons de l’empire')
  const info=L.blocked(s,f)||(f.cargo?floor(f.cargo)+' en vol · '+(f.left?f.left+' s':'Port plein'):L.space(N.field(s,f.to).colony,f.kind)<1?'Destination pleine':'Attente de surplus')
  return '<div class="civic-actions">'+picker+(f.founding||f.auto||f.closing||f.kind===3?'':btn('stop','x','Arrêter','Fermer après la dernière livraison'))+'</div>'+
   '<div class="civic-actions"><span>'+info+(f.closing?' · dernier trajet':'')+'</span><progress value="'+(f.cargo?1-f.left/f.span:0)+'" max="1"></progress><span>'+(f.founding?'Fondation':f.kind===3?'Migration':f.trips+' livr. · réserve '+f.reserve)+'</span></div>'
 }
 function draw(s,v,b,put){
  const c=b.colony,n=s.navy,e=n.empire,now=performance.now()
  put('h2',N.name(v.index)+(b.war?' · Blocus':''))
  put('#scope-scale',v.streetZoom>5?'RUES':'SURFACE')
  put('#scope-count',e.ports.length+' sites · +'+e.tax.toFixed(1)+' métal/s')
  if(!b.owned||!c){
   const info=!b.owned?(b.faction?window.Front.names[b.faction]:'Indépendants')+' · Observation seule':'Fonde une colonie depuis l’orbite'
   const html='<div class="civic-actions">'+btn('orbit','back','Orbite','Retour aux vaisseaux')+'<span>'+info+'</span>'+btn('clock',n.paused?'play':'pause','','Pause de la flotte')+'</div>'
   if(previous!==html){previous=html;panel.innerHTML=html}
   return
  }
  if(now<refresh)return
  refresh=now+180
  const ports=L.ports(s),rates=L.balance(s,b)
  const menu=btn('orbit','back','Orbite','Retour aux vaisseaux')+
   select('world',ports.map(x=>[x.index,N.name(x.index)+' · '+x.colony.pop]),v.index,'Administrer une autre colonie')+
   tabs.map((label,i)=>btn('tab-'+i,tools[i],label,label,false,v.section===i)).join('')+
   btn('clock',n.paused?'play':'pause','',n.paused?'Reprendre':'Suspendre',false,n.paused)
  const pop=c.pop+'/'+L.cap(c)
  const inventory=[3,0,1,2].map(k=>{
   const note=k===3?'Population':L.goods[k]+' · capacité '+L.stockCap(c)
   return '<span style="--cargo:'+colors[k]+'" title="'+note+'">'+icon(stockIcons[k])+'<b>'+(k===3?pop:floor(c.stock[k]))+'</b><small>'+(k===3?'hab.':L.goods[k]+' '+rate(b.war?0:rates[k]))+'</small></span>'
  }).join('')
  const body=[building,people,freight,manifest][v.section](s,v,b,ports)
  const warning=b.war?'Blocus · production suspendue':v.civicMsg&&now<v.civicUntil?v.civicMsg:c.hunger?'Famine · affecte des fermiers ou importe des vivres':''
  const html='<div class="civic-top">'+menu+'</div><div class="inventory"><span>⬡ '+floor(n.metal)+'</span>'+inventory+'</div>'+body+
   (warning?'<div role="status" class="civic-alert">'+warning+'</div>':'')
  if(previous===html)return
  previous=html
  const next=document.createElement('template');next.innerHTML=html
  patch(panel,next.content)
 }
 function patch(el,src){
  while(el.childNodes.length>src.childNodes.length)el.lastChild.remove()
  Array.from(src.childNodes).forEach((child,i)=>{
   const old=el.childNodes[i]
   if(!old){el.append(child);return}
   if(old.nodeName!==child.nodeName){old.replaceWith(child);return}
   if(child.nodeType===3){if(old.data!==child.data)old.data=child.data;return}
   for(const a of Array.from(old.attributes))if(!child.hasAttribute(a.name))old.removeAttribute(a.name)
   for(const a of child.attributes)if(old.getAttribute(a.name)!==a.value)old.setAttribute(a.name,a.value)
   if(child.nodeName==='SELECT'){
    if(old.innerHTML!==child.innerHTML)old.innerHTML=child.innerHTML
    old.value=child.value;return
   }
   if(child.childNodes.length||old.childNodes.length)patch(old,child)
  })
 }
 return {enter,draw,action,input,touch,preview}
})()
