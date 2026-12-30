'use strict';
// Incidents borrow the actual local garrison, routes to other ports and treaties.
// No ships or routes are copied into the save. Losing access pauses that response.
window.Crises=(()=>{
 const goods=['silicium','alliage','flux','circuits','coques','arches']
 const plans=['Réparer sur place','Mobiliser la garnison','Dévier un convoi','Appeler une délégation','Relayer depuis Rive']
 const policies=['Décision manuelle','Mobiliser le réseau','Utiliser les réserves']
 const sectors=['production','construction']
 // Name, first and second dispatches, epilogue, affected sector, preferred
 // response in each phase, and the two supplies for a field repair.
 const incidents=[
  ['Le soleil double',
   'Les miroirs projettent deux faisceaux sur la même serre. Alma ferme les volets du versant est.',
   'Les volets tiennent. Il faut remplacer la lentille fendue avant de les rouvrir.',
   'Un seul rayon traverse la serre. Les jardiniers reprennent les semis.',0,1,0,[0,3]],
  ['La voie des glaces',
   'Inès repère une traînée de glace dans le sillage des transporteurs. Leurs réservoirs fuient.',
   'Les remorqueurs ont récupéré les équipages. Les colonies attendent toujours leur eau.',
   'Les citernes arrivent au port. Inès transmet une carte du passage sûr.',1,1,2,[1,4]],
  ['Les noms effacés',
   'Deux colonies revendiquent la même cargaison. Leurs bordereaux portent le même sceau.',
   'Le registre a été corrigé. Les dockers demandent un témoin pour reprendre les échanges.',
   'Les deux quais partagent désormais un registre et une horloge.',0,2,3,[0,3]],
  ['La nuit des grues',
   'Un câble rompu s’enroule autour du moyeu du chantier. Les grues sont à l’arrêt.',
   'Le moyeu tourne de nouveau. Des débris dérivent encore vers les navettes.',
   'Les ferrailleurs rapportent le dernier câble. Le port rallume ses feux.',1,0,1,[1,4]],
  ['Le signal des profondeurs',
   'Un écho de la mine brouille les appels des foreuses. Les équipes remontent sans leurs outils.',
   'Des galeries inconnues s’ouvrent sous le puits. Une délégation propose ses cartes.',
   'Les mineurs reconnaissent une ancienne chambre de guidage et rétablissent la liaison.',0,0,3,[2,3]],
  ['La frontière mouvante',
   'Une balise arrachée à son ancrage guide les vaisseaux vers un territoire contesté.',
   'Les deux flottes ont convenu d’un couloir. Il reste à escorter les navettes égarées.',
   'Les navigateurs signent ensemble la nouvelle carte du couloir.',1,3,1,[2,4]],
  ['Le dernier verger',
   'Les récoltes ne passent plus les sas de fret. Noé réserve les derniers fruits pour les graines.',
   'La réserve est à l’abri. Il faut installer les serres mobiles sur leur nouvelle orbite.',
   'Une première pousse apparaît dans la serre de Noé.',0,2,0,[0,5]],
  ['Le retour de l’Aube',
   'Un appel de l’Aube retentit sur toutes les fréquences. Inès reconnaît sa voix, enregistrée des années plus tôt.',
   'Une arche suit encore cet ancien appel. Elle demande du carburant pour changer de cap.',
   'Les passagers aperçoivent les lumières de Rive et répondent à Alma.',1,3,2,[2,5]]
 ]
 function init(s){
  if(!s.legacy)return null
  return s.legacy.crisis??={next:540,mode:0,wins:0,active:null,learn:[0,0],bonus:0,boost:0,method:-1,last:-1}
 }
 const clock=t=>Math.floor(Math.ceil(t)/60)+' min '+String(Math.ceil(t)%60).padStart(2,'0')+' s'
 const name=i=>window.Navy?.name(i)||'Rive'
 const seed=s=>s.core?.key>>>0
 const loss=a=>incidents[a.id][4]^a.stage
 const favored=a=>incidents[a.id][5+a.stage]
 const cut=a=>10+a.level*3
 const dispatch=a=>name(a.site)+' · '+incidents[a.id][0]
 function start(s,c){
  const l=s.legacy,ports=(s.navy?.empire?.ports||[]).filter(i=>window.Navy?.field(s,i)?.owned)
  const sites=[...new Set(ports.concat(l.works.filter(w=>w.level&&window.Navy?.field(s,w.system)?.owned).map(w=>w.system)))]
  const site=sites.length?sites[(seed(s)+c.wins)%sites.length]:0
  // An odd stride visits each incident once before any repeats.
  const id=(seed(s)+c.wins*(1+2*((seed(s)>>>7)%4)))%incidents.length
  const level=Math.min(5,1+Math.floor(c.wins/4)+Math.floor(l.galaxies.length/3))
  c.active={id,site,level,stage:0,job:-1,progress:0}
  c.next=0
 }
 function support(s,a){
  const n=s.navy,b=n&&window.Navy?.field(s,a.site),safe=b?.owned&&!b.war&&!n.paused
  const power=safe?b.units.reduce((count,u)=>count+(!u.side&&u.hp>0&&u.kind!==5?(u.kind>=6?2:1):0),0):0
  const touches=r=>(r.from===a.site||r.to===a.site)&&!r.blocked
  const routes=safe?n.galaxy.routes.filter(touches).length+n.empire.lines.filter(r=>touches(r)&&!r.founding&&!r.closing&&(r.cargo||r.trips)).length:0
  const partners=n?.galaxy?.relations.filter(r=>r.met&&(r.status==='trade'||r.status==='ally'))||[]
  const allies=partners.filter(r=>r.status==='ally').length
  const cost=incidents[a.id][7].map(i=>[i,[40,28,60,10,5,1][i]*a.level])
  const ready=[cost.every(([i,k])=>s.legacy.stock[i]>=k),power>=a.level+1,routes>0,partners.length>0,true]
  const times=[30,Math.max(45,115-7*power),Math.max(45,110-15*routes),Math.max(40,100-20*allies),150+a.level*20]
  const boosted=b?.owned&&s.legacy.works.some(w=>w.system===a.site&&w.level>0&&w.kind===a.id%3)
  const seconds=times.map((t,i)=>Math.ceil(t*(i===favored(a)?.65:1)*(boosted?.8:1)))
  const details=[
   'Stock / coût · '+cost.map(([i,k])=>Math.floor(s.legacy.stock[i])+'/'+k+' '+goods[i]).join(' · '),
   'Défense '+power+'/'+(a.level+1)+' · 1 par vaisseau et 2 par défense orbitale',
   'Lignes actives sur ce monde · '+routes+' / 1',
   'Accords ou alliances · '+partners.length+' / 1',
   'Sans dépense · intervention lente'
  ]
  if(!safe)details[1]=details[2]=n?.paused?'Reprends la flotte':b?.owned?'Lève le blocus':'Reprends le système'
  return {ready,cost,seconds,details,boosted}
 }
 function choose(s,a,i,u){
  if(!u.ready[i]||a.job===i||a.job===0)return false
  if(i===0)for(const [k,q] of u.cost)s.legacy.stock[k]-=q
  a.job=i
  return true
 }
 function policy(s,c,a,u){
  if(!c.mode||s.core?.paused||a.job===0||u.ready[a.job])return
  const safeStock=c.mode===2&&u.cost.every(([k,q])=>s.legacy.stock[k]>=q*3)
  const pick=[0,1,2,3,4].filter(i=>i===0?safeStock:u.ready[i]).sort((i,j)=>u.seconds[i]-u.seconds[j])[0]
  choose(s,a,pick,u)
 }
 function complete(c,a){
  if(c.wins>=3&&!a.stage){
   a.stage=1;a.progress=0;a.job=-1
   return
  }
  c.wins++
  c.method=a.job;c.last=a.id
  c.bonus=a.job===4?120:a.job===favored(a)?480:300
  const k=loss(a)
  c.boost=k
  c.learn[k]=Math.min(12,c.learn[k]+1)
  c.active=null
  c.next=900+((a.id*73+c.wins*127)%61)*10
 }
 function step(s,seconds,live){
  if(!live||s.navy?.paused||s.pending||!Number.isFinite(seconds)||seconds<=0)return false
  const c=init(s)
  if(!c)return false
  const a=c.active
  c.bonus=Math.max(0,c.bonus-seconds)
  if(!a){
   c.next=Math.max(0,c.next-seconds)
   if(c.next>0)return false
   start(s,c)
   return true
  }
  const u=support(s,a),old=a.job
  policy(s,c,a,u)
  if(a.job!==0&&!u.ready[a.job])return false
  a.progress+=seconds/u.seconds[a.job]
  if(a.progress<1-1e-8)return old!==a.job
  complete(c,a)
  return true
 }
 function mods(s,live=true){
  const c=s.legacy?.crisis,values=[1,1]
  if(c){
   for(let i=0;i<2;i++)values[i]+=c.learn[i]/100
   if(live&&c.bonus>0)values[c.boost]+=.25
   if(live&&c.active)values[loss(c.active)]*=1-cut(c.active)/100
  }
  return {production:values[0],build:values[1]}
 }
 function act(s,cmd){
  const c=s.legacy?.crisis
  if(!c||s.pending||typeof cmd!=='string')return false
  const m=/^(?:(?:legacy-)?crisis-)?(mode|job)-([0-4])$/.exec(cmd)
  if(!m)return false
  const i=+m[2]
  if(m[1]==='mode'){
   if(i>=policies.length||c.wins<3||i===c.mode)return false
   c.mode=i
   return true
  }
  const a=c.active
  return !!a&&!s.navy?.paused&&choose(s,a,i,support(s,a))
 }
 function guide(s){
  const a=s.legacy?.crisis?.active
  if(!a)return ''
  if(s.navy?.paused)return 'Flotte en pause · reprends la simulation pour porter secours'
  if(a.job===0)return name(a.site)+' · Réparation en cours'
  const u=support(s,a)
  if(u.ready[a.job])return name(a.site)+' · '+plans[a.job]+' · '+Math.ceil((1-a.progress)*u.seconds[a.job])+' s'
  return name(a.site)+' · '+(a.job<0?'Alerte':'Secours interrompus')+' · '+plans[u.ready[favored(a)]?favored(a):[1,2,3,0,4].find(i=>u.ready[i])]
 }
 const btn=(id,label,hint,off=false,on=false)=>'<button class="wide'+(on?' on':'')+'" data-act="legacy-crisis-'+id+'"'+(off?' disabled':'')+'><strong>'+label+'</strong><small>'+hint+'</small></button>'
 function view(s){
  const c=s.legacy?.crisis
  if(!c)return ''
  const a=c.active
  let html=s.navy?.paused?'<small class="amber">La flotte est en pause. Reprends-la pour lancer les secours.</small>':''
  if(a){
   const u=support(s,a),event=incidents[a.id]
   const running=a.job===0||u.ready[a.job]
   html+='<article><div class="cap">Alerte '+a.level+' · Phase '+(a.stage+1)+' / '+(c.wins>=3?2:1)+'</div><h3>'+dispatch(a)+'</h3><p>'+event[1+a.stage]+'</p>'+
    '<small class="amber">−'+cut(a)+' % de '+sectors[loss(a)]+' pendant la crise en jeu.</small>'+
    (u.boosted?'<small>Ouvrage local · durée réduite de 20 %.</small>':'')+
    (a.job<0?'<p>'+(c.mode&&!s.core?.paused?'Le gouverneur prendra la main au prochain tour.':'Choisis les secours.')+'</p>':'<div class="bar"><i style="width:'+Math.floor(a.progress*100)+'%"></i></div><b>'+plans[a.job]+' · '+(running?Math.ceil((1-a.progress)*u.seconds[a.job])+' s':'En attente')+'</b>')+'</article>'
   if(a.job!==0){
    if(a.stage||c.wins<3)html+='<small>Après résolution, +25 % de '+sectors[loss(a)]+' pendant 8 min avec le choix conseillé, 2 min avec le relais, 5 min sinon.</small>'
    html+='<div>'+[favored(a),...[0,1,2,3,4].filter(i=>i!==favored(a))].map(i=>{
     const title=plans[i]+(u.ready[i]?' · '+Math.ceil((1-a.progress)*u.seconds[i])+' s':'')
     return btn('job-'+i,title,(i===favored(a)?'Conseillé · ':'')+u.details[i],!!s.navy?.paused||!u.ready[i]||a.job===i,a.job===i)
    }).join('')+'</div>'
   }
  }else{
   html+='<article><div class="cap">Veille · '+c.wins+(c.wins===1?' crise résolue':' crises résolues')+'</div><h3>Prochaine alerte dans '+clock(c.next)+'</h3><small>La veille et les interventions s’arrêtent hors ligne. Aucune perte de territoire.</small>'
   if(c.last>=0)html+='<p>'+incidents[c.last][3]+'</p><small>'+plans[c.method]+(c.bonus?' · +25 % de '+sectors[c.boost]+' pendant encore '+clock(c.bonus):'')+'</small>'
   html+='</article>'
  }
  html+='<article><h3>Cellule de crise</h3><small>Expérience permanente · +'+c.learn[0]+' % de production et +'+c.learn[1]+' % de construction.</small>'
  if(c.wins<3)html+='<p>Résous trois crises pour déléguer les interventions ('+c.wins+'/3). Les alertes auront alors deux phases.</p>'
  else{
   html+='<p>En mode automatique, le gouverneur choisit la solution la plus rapide et intervient si les secours se bloquent.</p>'
   if(s.core?.paused)html+='<small>Automates suspendus · décisions manuelles disponibles.</small>'
   html+=policies.map((label,i)=>btn('mode-'+i,label,['Tu décides à chaque phase.','Aucune dépense de matériaux.','Réparer si le stock couvre trois fois le coût.'][i],c.mode===i,c.mode===i)).join('')
  }
  return html+'</article>'
 }
 return {init,step,mods,act,guide,view}
})()
