'use strict';
// Commands route into the same validated actions as the side panel.
window.Orders=(()=>{
 const posts=['fire','buy-0','buy-1','buy-2','buy-3'],perks=['Impulsions','Machines','Lectures','Ventes','Plaques']
 function menu(s,{pick,level,units,ground}){
  let name=pick?.name||'',detail=pick?.detail||''
  const buttons=[],action=(cmd,icon,hint,label='',off=false,on=false)=>buttons.push({cmd,icon,hint,label,off,on})
  const [kind,idx]=pick?.key?.split('-')||[],i=Number(idx),p=s.phase,c=s.core,x=s.expansion
  const buy=id=>{
   const cost=priceOf(s,id),ok=s.counts[id]<650
   action('make-'+id,id===0?'sail':'buy','Construire une unité · '+machines[id][0],ok?fmt(cost)+' ϟ':'MAX',!ok||cost>s.a[0])
  }
  const fleet=()=>{if(tenderCount(s))action('fleet','fleet','Sélectionner tous les drones','×'+tenderCount(s))}
  const landing=()=>{if(p>=3)action('land-'+s.horizon.site,'city','Construire sur le refuge','Refuge')}
  if(ground){
   const a=land(s),v=settlement(s,a)
   name=kind==='plot'?tiles[a[i]][0]:'Plan de ville'
   detail=v.used+'/'+districts(s)+' sites · '+v.draw+'/'+v.power+' ⚡'
   if(kind==='plot'&&i!==12){
    for(let k=1;k<=5;k++)if(allowedTile(s,k))action('place-'+k,'tile'+k,tiles[k][0]+' · '+tiles[k][1],'',a[i]===k,a[i]===k)
    if(a[i])action('place-0','x','Retirer '+tiles[a[i]][0])
   }else{
    detail='Choisis une parcelle · '+detail
    if(p>=15)action('land-'+(1-s.horizon.site),'city','Changer de cité',s.horizon.site?'Rive':'Jumelle')
   }
   action('lift','back','Retour en orbite')
   return {name,detail,buttons}
  }
  if(units.length){
   name=units.length>1?units.length+' drones':'Drone '+(units[0]+1)
   detail='Choisis une station cible'
   for(let j=0;j<=Math.min(4,p+1);j++)action('assign-'+j,['fire','sail','tower','aim','buy'][j],perks[j]+' · affecter les drones','',false,units.every(k=>s.tenders?.[k]?.target===j))
   action('clear','x','Annuler la sélection')
   return {name,detail,buttons}
  }
  if(kind==='buy'){
   name=machines[i][0]+' ×'+s.counts[i]
   detail='+'+fmt(machineRate(s,i)*efficiency(s))+' ϟ/s par unité'
   buy(i)
   const [q,cost]=quantity(s,i,10)
   if(q>1)action('batch-'+i,'buy','Construire '+q+' unités pour '+fmt(cost)+' grains','×'+q)
   if(i<4)fleet()
  }else if(kind==='fire'||!level){
   name=name||'Cœur solaire'
   const incoming=Object.values(s.tenders||{}).filter(u=>u.arrival>s.time).length
   detail=incoming?incoming+' en transit':!tenderCount(s)?'Touche le cœur pour capter':s.tenders?perks.map((v,k)=>tenderBoost(s,k)>1?v+' +'+Math.round((tenderBoost(s,k)-1)*100)+' %':'').filter(Boolean).join(' · '):'Envoie un drone vers une station'
   action('capture','fire','Capter une impulsion','+'+fmt(impulse(s)),s.vent>0)
   if(!s.phase||level===0)buy(0)
   fleet()
  }else if(kind==='core'){
   const k=+pick.key.split('-')[2]
   name=P.block[k]
   detail=c.power[k]+' ⚡ · '+(c.restored[k]?'Rétabli':Math.floor(c.charge[k])+'/'+P.load[k])
   action('core-power-'+k,'fire','Réaffecter une unité de courant','+1')
   if(!c.restored[k])action('core-restore-'+k,'check','Rétablir le quartier','Rétablir',c.charge[k]<P.load[k])
   if(p>=9)action('core-give-'+k,'more','Affecter une équipe','',P.awake(c)<1)
  }else if(kind==='city'){
   action('land-'+i,'city','Ouvrir la grille de construction','Construire')
  }else if(kind==='ship'||kind==='node'){
   name=destinations[i][0]+' · '+s.routes[i]+' vols'
   detail=s.flight?'Vers '+destinations[s.flight.id][0]+' · '+Math.ceil(s.flight.left)+' s':destinations[i][2]
   action('ship-'+i,'send','Expédier une navette',fmt(launchPrice(s))+' ⬡',!!s.flight||s.a[3]<launchPrice(s))
   if(s.routes[i])action('core-node-'+i,'tower','Améliorer la balise · '+fmt(P.nodePrice(c,i))+' ondes',c.nodes[i]>=6?'MAX':'Niv. '+(c.nodes[i]+1),c.nodes[i]>=6||c.radio<P.nodePrice(c,i))
  }else if(kind==='sector'){
   if(i===s.mapRun.cleared%8){
    detail='Flotte · '+s.mapRun.hp+' coque · '+s.mapRun.food+' rations'
    if(s.mapRun.mode==='fight')action('battle','fleet','Prendre le commandement','Combat 3D')
    else action('advance','send','Confier la prochaine manœuvre au pilote','Manœuvre')
    action('core-rule-10','auto','Pilote automatique des secteurs','',false,c.flags[10])
   }else detail='Secteur actif · '+(s.mapRun.cleared%8+1)
   action('panel-8','sector','Ouvrir la carte tactique')
  }else if(kind==='service'&&c.generations>=3){
   const f=c.far
   detail=f.workers[i]+' équipes · '+fmt(f.sites[i])+' / '+fmt(P.price(c,i))
   action('core-transfer-'+i,'fleet','Transférer une équipe vers ce service','+1',!f.workers.some((n,k)=>k!==i&&n))
   action('core-priority-'+i,'focus','Rendre prioritaire','',false,f.boost===i)
   action('core-expand-'+i,'more','Agrandir le service','Niv. '+(f.levels[i]+1),f.sites[i]<P.price(c,i))
  }else if(kind==='line'&&X.on(s)){
   const price=X.price(x,i)
   detail='Niv. '+x.lvl[i]+' · '+fmt(x.bin[i])+' en stock'
   action('ex-focus-'+i,'focus','Priorité de cette ligne','',false,x.focus===i)
   action('ex-up-'+i,'more','Améliorer la ligne',x.lvl[i]>=X.cap(x)?'MAX':fmt(price),x.lvl[i]>=X.cap(x)||x.bin[i]<price)
   action('ex-batch','auto','Réinvestir les stocks de toutes les lignes')
  }else if(kind==='order'&&X.on(s)){
   action('ex-send-'+i,'send','Livrer le chantier','Livrer',X.done(x,i)||x.active>=0&&x.active!==i||!x.bin.some((v,j)=>v>0&&X.need(x,i,j)>0))
  }else{
   if(level===1){
    name='Rive';detail=p>=3?'Choisis un quartier ou construis au sol.':'Le signal vient de cette planète.'
    landing()
    if(p>=3)action('core-balance','flux','Équilibrer la puissance des quartiers')
   }else if(level===2){name='Ceinture';detail='Sélectionne une planète pour bâtir.';buy(4)}
   else if(level===3){name='Atlas';detail='Choisis la destination d’un vol.';action('panel-4','atlas','Ouvrir la flotte')}
   else if(level===4){name='La galaxie';detail='Choisis le secteur actif.';if(s.mapRun.mode==='fight')action('battle','fleet','Prendre le commandement','Combat 3D');else action('panel-8','sector','Carte des secteurs','Secteurs')}
   else if(level===5){
    name='Colonies';detail=c.generations<3?'Lance trois générations à la fabrique.':'Sélectionne un service à renforcer.'
    if(P.free(s))action('core-launch-0','send','Lancer une génération','Lancer',c.stock[2]<P.limit(c))
    action('panel-10','tower','Ouvrir le pilotage')
   }else if(X.on(s)){
    name='Réseau industriel';detail=x.completed+' chantiers livrés'
    action('front','stars','Atteindre les ateliers actifs','Frontière')
    action('panel-12','cargo','Ouvrir les ateliers')
   }
   if(level>0)action('go-0','tower','Revenir au phare')
  }
  if(pick)action('clear','x','Désélectionner')
  return {name,detail,buttons}
 }
 function execute(s,cmd,ctx){
  if(s.pending)return ''
  const [type,str]=cmd.split('-'),k=Number(str)
  if(type==='make'||type==='batch'){
   const n=buyUnit(s,k,type==='make'?1:10)
   if(!n)return ''
   pulse=1;tone();render(true);save()
   return '+'+n+' · '+machines[k][0]
  }
  if(type==='capture'){
   const v=fire(s)
   if(!v)return ''
   pulse=1;tone();save()
   return '+'+fmt(v)+' ϟ'
  }
  if(type==='assign'){
   if(!tenderOrder(s,ctx.units,k))return 'Déjà sur place'
   save();tone(710)
   return perks[k]+' · arrivée dans 3 s'
  }
  if(type==='place'){
   const n=+ctx.pick.key.split('-')[1]
   if(!allowedTile(s,k)||n===12||land(s)[n]===k)return ''
   const old=s.horizon.tile;s.horizon.tile=k
   const ok=install(s,n);s.horizon.tile=old
   if(!ok)return 'Capacité atteinte · remplace un bâtiment'
   render(true);save();tone()
   return k?tiles[k][0]+' · en service':'Terrain libéré'
  }
  if(type==='advance'){
   if(!window.Sectors.delegate(s))return 'Flotte en attente'
   render(true);save();tone();return 'Manœuvre effectuée'
  }
  if(type==='core'||type==='ship'||type==='ex'){
   interact(cmd)
   return type==='ship'?'Départ · '+destinations[k][0]:'Ordre transmis'
  }
  return ''
 }
 return {menu,execute,posts,perks}
})()
