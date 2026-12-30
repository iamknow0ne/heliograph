'use strict';
// Each power retains a small civilian homeland even after losing its last
// outpost. Only active ports and fleets count towards its frontier economy.
window.Civilizations=(()=>{
 const N=window.Navy,G=window.Galaxy,D=window.Front,L=window.Colonies,A=window.Armada
 const specialties=[
  null,
  ['Fonderies','Forges à plasma','−15 % de temps de construction des vaisseaux'],
  ['Laboratoires','Découpe optique','+20 % de minerai extrait'],
  ['Aquaculture','Bassins de marée','+25 % de vivres récoltés'],
  ['Comptoirs','Crédit solaire','+25 % de recettes sur les routes commerciales'],
  ['Arsenaux','Coques de nacre','−10 % de temps de construction des vaisseaux'],
  ['Jardins','Sols vivants','+15 % de vivres et de minerai']
 ]
 const pactPrice=140,pactKits=10
 function init(s){
  const v=s.legacy
  if(!v)return null
  if(!v.civ){
   const powers=[null]
   for(let id=1;id<=6;id++)powers.push({level:0,labs:0,reserve:35+id*3,cities:1,imports:0})
   v.civ={powers,pacts:0,runs:0,rules:[],cursor:0,bank:2,focus:3,stop:false,notice:'',clock:0}
  }
  return v.civ
 }
 const licensed=(s,id)=>!!(s.legacy?.civ?.pacts&(1<<(id-1)))
 function boost(s){
  let count=0
  for(let id=1;id<=6;id++)if(licensed(s,id))count++
  return 1+.1*count
 }
 // Expansion of cities competes for local supplies with fundamental research.
 const goal=p=>Math.ceil(170*1.52**p.level)
 const cityCost=p=>200*p.cities**2
 function economy(s,c,dt,fields){
  const g=s.navy.galaxy
  for(let id=1;id<=6;id++){
   const p=c.powers[id],r=g.relations[id]
   const worlds=fields.filter(b=>b.faction===id&&!b.war)
   const routes=g.routes.filter(f=>!G.block(s,f.from,f.to)&&N.field(s,f.to).faction===id)
   const freight=routes.reduce((a,f)=>a+f.level,0)
   const commerce=(id===4?1.45:1)*freight
   const extraction=(id===1||id===5?1.24:1)*(.36+.2*Math.sqrt(worlds.length)+.095*p.cities)
   const trade=commerce*(r.status==='ally'?.45:.31)
   p.imports+=dt*trade
   p.reserve+=dt*(extraction+trade)
   if(p.cities<12&&p.reserve>=cityCost(p)){
    p.reserve-=cityCost(p);p.cities++
   }
   if(p.level<18){
    const grant=Math.min(p.reserve,dt*(.19+.035*p.cities+.16*trade))
    p.reserve-=grant
    p.labs+=grant*(id===2?1.48:id===6||id===3?1.2:1)
    while(p.level<18&&p.labs>=goal(p)){
     p.labs-=goal(p);p.level++
    }
   }
   p.reserve=Math.min(p.reserve,50000)
   // Transfer surplus from the homeland, shared equally across ports.
   if(worlds.length){
    const output=Math.min(Math.max(0,p.reserve-25),dt*(.12+.05*p.level))
    p.reserve-=output
    for(const b of worlds)b.ore=Math.min(210,b.ore+output/worlds.length)
   }
  }
 }
 const floors=[0,125,300,600,1200,2400]
 const triggers=['Toujours','En temps de paix','En cas d’alerte','Au moins deux colonies','Route commerciale active','Alliance signée']
 const policies=[
  ['Explorer','secteurs connus',[2,3,4,5,6],'Explore la frontière la plus proche. La découverte peut révéler des forces hostiles.'],
  ['Coloniser','colonies',[2,3,5,8,12],'Envoie quatre personnes et 24 vivres vers un monde déjà conquis. Coût de 90 métal.'],
  ['Urbaniser','niveaux par quartier',[1,2,3,4],'Sur les colonies en affectation automatique, bâtit fermes, mines, usines et villes.'],
  ['Commercer','routes',[1,2,4,8,12],'Privilégie les partenaires étrangers, puis les systèmes alliés à Rive. Coût de 60 métal.'],
  ['Recruter','combattants par colonie',[3,5,7,9],'Crée les chantiers manquants et alterne chasseurs, frégates et corvettes.'],
  ['Fortifier','défenses par colonie',[1,2,3,4],'Installe batteries, silos et égides en priorité sur les colonies menacées.'],
  ['Patrouiller','vaisseaux en réserve',[1,2,3,4],'Active les rondes locales et le soutien des voisins. Les ordres restent après l’arrêt de la règle.'],
  ['Secourir','renforts par départ',[1,2,3,4],'Mobilise les réserves libres les plus proches pour défendre un système attaqué.']
 ]
 const safe=(s,b)=>b.owned&&!b.war&&!D.incoming(s,b.index).length
 const cost=(n,c,amount)=>n.metal>=floors[c.bank]+amount
 function command(s,c,k,limit,fields,owned,ports,threat){
  const n=s.navy,g=n.galaxy
  if(k===0){
   if(g.known.length>=limit||!cost(n,c,G.price(s)))return false
   const zone=G.map(s).regions.find(r=>G.surveyable(s,r.id))
   return zone&&G.survey(s,zone.id)
  }
  if(k===1){
   if(ports.length+n.empire.lines.filter(f=>f.founding).length>=limit||!cost(n,c,L.charter))return false
   const target=owned.find(b=>safe(s,b)&&!b.colony&&!L.bound(s,b.index))
   if(!target)return false
   const donor=ports.find(b=>safe(s,b)&&b.colony.pop>=8&&b.colony.stock[0]>=24)
   return donor&&L.colonize(s,target.index,donor.index)
  }
  if(k===2){
   for(const b of ports){
    const t=b.colony
    if(!safe(s,b)||!t.auto||t.project)continue
    for(const key of [3,1,2,0]){
     if(t.levels[key]>=limit||t.levels[key]>Math.min(...t.levels))continue
     if(!cost(n,c,L.cost(t,key).metal))continue
     if(L.build(s,b,key))return true
    }
   }
   return false
  }
  if(k===3){
   if(g.routes.length>=Math.min(limit,G.limit(s))||!cost(n,c,60)||!safe(s,N.field(s,0)))return false
   const eligible=fields.filter(b=>b.index&&!b.war&&G.partner(s,b)&&!g.routes.some(f=>!f.from&&f.to===b.index||!f.to&&f.from===b.index))
   const dest=eligible.find(b=>b.faction)||eligible[0]
   return dest&&G.open(s,0,dest.index)
  }
  if(k===4){
   for(const b of ports){
    const count=D.combat(b).length
    if(count>=limit||b.queue.length||N.free(s,b.index)<1||b.yard)continue
    if(!A.base(b)){
     if(cost(n,c,N.price)&&N.yard(s,b.index))return true
    }else{
     const type=count%3
     if(cost(n,c,L.shipPrice(b,type))&&N.build(s,b.index,type))return true
    }
   }
   return false
  }
  if(k===5){
   for(const b of ports.slice().sort((a,b)=>Number(safe(s,a))-Number(safe(s,b)))){
    const count=D.defences(b).length,type=[6,7,8,6][count]
    if(count<limit&&cost(n,c,A.stats[type].cost)&&D.fortify(s,b.index,type))return true
   }
   return false
  }
  if(k===6){
   for(const b of owned){
    if(!safe(s,b)||b.orders.route!==-1)continue
    D.configure(s,b.index,'reserve',limit)
    D.configure(s,b.index,'support',true)
    return D.configure(s,b.index,'route',b.index)
   }
   return false
  }
  if(k===7){
   for(const b of threat){
    const danger=D.incoming(s,b.index).reduce((a,f)=>a+f.ships.length,N.count(b,1))
    const need=danger+1-D.combat(b).length-N.incoming(s,b.index)
    if(need<=0)continue
    const donors=owned.filter(a=>safe(s,a)&&D.combat(a).length>a.orders.reserve)
    donors.sort((a,d)=>N.duration(s,a.index,b.index)-N.duration(s,d.index,b.index))
    for(const a of donors){
     const wing=D.combat(a)
     const qty=Math.min(limit,need,N.free(s,b.index),wing.length-a.orders.reserve)
     if(qty<=0)continue
     const ids=wing.filter(u=>!u.patrol&&u.job!=='hold'&&u.hp>=u.max*.56).slice(0,qty).map(u=>u.id)
     if(ids.length&&N.send(s,a.index,b.index,ids,true)){n.flights.at(-1).aid=true;return true}
    }
   }
  }
  return false
 }
 function govern(s,c,fields){
  const g=s.navy.galaxy,ports=L.ports(s),owned=fields.filter(b=>b.owned)
  const threat=owned.filter(b=>!safe(s,b))
  const conditions=[true,!threat.length,!!threat.length,ports.length>=2,g.routes.some(f=>!G.block(s,f.from,f.to)),g.relations.some(r=>r.status==='ally')]
  const count=c.rules.length
  for(let i=0;i<count;i++){
   const idx=(c.cursor+i)%count,r=c.rules[idx]
   if(!r.on||!conditions[r.when])continue
   if(command(s,c,r.k,policies[r.k][2][r.cap],fields,owned,ports,threat)){
    c.runs++;r.runs++;c.cursor=(idx+1)%count
    c.notice=policies[r.k][0]+' · ordre transmis'
    return
   }
  }
  c.notice=conditions[2]?'Alerte · aucune consigne applicable':'En veille · conditions, budget ou plafonds'
 }
 function step(s,seconds,live){
  if(!s.legacy||!s.navy?.galaxy||!s.navy.empire||s.pending||s.navy.paused||!Number.isFinite(seconds)||seconds<=0)return
  const c=init(s),fields=N.systems(s)
  economy(s,c,seconds,fields)
  if(!live||c.stop||s.core.paused||!c.rules.length)return
  c.clock+=seconds
  if(c.clock>=10){
   c.clock%=10
   govern(s,c,fields)
  }
 }
 const card=(cmd,label,disabled=false,on=false)=>'<button data-act="legacy-civ-'+cmd+'" class="wide'+(on?' on':'')+'"'+(disabled?' disabled':'')+'>'+label+'</button>'
 const row=(a,b)=>'<div class="row"><strong>'+a+'</strong><span>'+b+'</span></div>'
 const note=t=>'<small>'+t+'</small>'
 const title=(f,i)=>'<strong style="color:'+D.colors[i]+'">'+f+'</strong>'
 function eligible(s,id){
  const g=s.navy.galaxy,r=g.relations[id]
  return r.met&&(r.status==='trade'||r.status==='ally')
 }
 function partnerView(s,c){
  const n=s.navy,g=n.galaxy,i=c.focus,r=g.relations[i],p=c.powers[i],worlds=N.systems(s)
  const home=N.field(s,0),b=home.colony
  let z=row('Conseil des mondes','+'+Math.round((boost(s)-1)*100)+' % industrie')
  z+='<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px">'+D.names.slice(1).map((a,j)=>card('pick-'+(j+1),title(a,j+1)+note(g.relations[j+1].met?'Niv. '+c.powers[j+1].level:'Inconnu'),false,i===j+1)).join('')+'</div>'
  if(!r.met)return z+'<article>'+title(D.names[i],i)+' · '+specialties[i][0]+note('Flotte → Galaxie → Frontière → Explorer. Repère un secteur de cette puissance pour établir le contact.')+'</article>'
  const power=worlds.filter(b=>b.faction===i&&!b.war).length
  z+='<article>'+row(title(D.names[i],i),G.statuses[r.status]+' · '+r.trust+'/100')+
   note(specialties[i][0]+' · '+p.cities+' villes · '+power+' bases actives')+
   note('Réserves '+Math.floor(p.reserve)+' · Importations '+Math.floor(p.imports))+
   note(p.level===18?'Technologie maximale':'Recherche '+Math.floor(p.labs)+' / '+goal(p))+
   '<progress style="width:100%" value="'+(p.level===18?1:p.labs/goal(p))+'"></progress>'+
   note('Chaque niveau accélère ses chantiers de 2 % et augmente de 3 % la valeur de tes livraisons à cette puissance.')+'</article>'
  if(r.status==='war'){
   const busy=G.busy(s,i)
   z+=card('peace-'+i,'Paix · 120 métal'+note(busy?'Attends la fin des combats et des approches.':'Ouvre les négociations.'),busy||n.metal<120)
  }else{
   if(r.trust<100)z+=card('gift-'+i,'Don · 50 métal'+note('+15 de confiance'),n.metal<50)
   if(r.status==='neutral')z+=card('trade-'+i,'Accord commercial · 40 métal'+note('Confiance requise · 30'),n.metal<40||r.trust<30)
   if(r.status==='trade')z+=card('ally-'+i,'Alliance · 100 métal'+note('Confiance requise · 65'),n.metal<100||r.trust<65)
  }
  const has=licensed(s,i)
  z+=card('license-'+i,specialties[i][1]+' · '+(has?'Acquis':'140 métal + 10 kits')+
   note(specialties[i][2]+' et +10 % industrie')+
   (has?'':note(!eligible(s,i)?'Signe un accord commercial.':p.level<1?'Attends la première découverte.':home.war?'Rive est sous blocus.':'Rive · '+Math.floor(b.stock[2])+' kits')),has||!eligible(s,i)||p.level<1||home.war||n.metal<pactPrice||b.stock[2]<pactKits)
  return z
 }
 function ordersView(s,c){
  const paused=s.navy.paused||s.core.paused
  let z=row('Gouverneur',c.runs+' ordres')+note(paused?'Reprends la flotte et les automates pour déléguer.':'Un ordre toutes les 10 s de jeu actif. Aucun assaut automatique. Les règles alternent après chaque succès.')
  z+=card('bank','Réserve · '+floors[c.bank]+' métal'+note('Touche pour changer le seuil de dépenses du gouverneur.'))
  if(c.rules.length)z+=card('stop',c.stop?'Relancer les règles':'Suspendre les règles',false,c.stop)+note(c.notice)
  c.rules.forEach((r,i)=>{
   const [label,unit,values,hint]=policies[r.k]
   z+='<article>'+row(label,r.runs+' ordres')+note(hint)+card('when-'+i,'Si · '+triggers[r.when])+card('limit-'+i,'Cible · '+values[r.cap]+' '+unit)+
    '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">'+card('toggle-'+i,r.on?'Active ✓':'Activer',false,r.on)+card('delete-'+i,'Retirer')+'</div></article>'
  })
  z+=note('Ajoute une règle, touche sa condition et sa cible, puis active-la.')
  return z+policies.map(([label,unit,values,hint],k)=>c.rules.some(r=>r.k===k)?'':card('add-'+k,'＋ '+label+note(hint))).join('')
 }
 function view(s,section){
  const c=init(s)
  if(!c||!s.navy?.galaxy||!s.navy.empire)return ''
  return section==='governor'?ordersView(s,c):partnerView(s,c)
 }
 function act(s,cmd){
  if(!cmd.startsWith('civ-')||!s.legacy||!s.navy?.galaxy||!s.navy.empire||s.pending)return false
  const [,op,value]=cmd.split('-'),i=Number(value)
  const c=init(s),n=s.navy,g=n.galaxy
  if(op==='stop'){c.stop=!c.stop;return true}
  if(op==='bank'){c.bank=(c.bank+1)%floors.length;return true}
  if(!Number.isInteger(i)||i<0)return false
  if(op==='add'){
   if(!policies[i]||c.rules.some(r=>r.k===i))return false
   c.rules.push({k:i,cap:0,when:i===7?2:0,on:false,runs:0});return true
  }
  const r=c.rules[i]
  if(op==='delete'&&r){c.rules.splice(i,1);c.cursor=0;return true}
  if(op==='toggle'&&r){r.on=!r.on;return true}
  if(op==='when'&&r){r.when=(r.when+1)%triggers.length;return true}
  if(op==='limit'&&r){r.cap=(r.cap+1)%policies[r.k][2].length;return true}
  if(!specialties[i])return false
  if(op==='pick'){c.focus=i;return true}
  if(!g.relations[i].met)return false
  if(['gift','peace','trade','ally'].includes(op))return G.negotiate(s,i,op)
  if(op!=='license'||!eligible(s,i)||c.powers[i].level<1||licensed(s,i)||n.metal<pactPrice)return false
  const home=N.field(s,0)
  if(home.war||home.colony.stock[2]<pactKits)return false
  home.colony.stock[2]-=pactKits;n.metal-=pactPrice;c.pacts|=1<<(i-1)
  N.status(s,specialties[i][1]+' · licence reçue')
  return true
 }
 return {init,step,view,act,boost,licensed}
})()
