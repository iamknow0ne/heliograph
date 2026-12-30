'use strict';
// Confluence is additive. A choice, never loading a file, starts the campaign.
window.Legacy=(()=>{
 const N=window.Navy,G=window.Galaxy,L=window.Colonies,X=window.Expansion
 const {floor,min,max,ceil,log10}=Math
 const goods=['Silicium','Alliage','Flux','Circuits','Coques','Arches']
 const structures=['Essaim de Dyson','Anneau orbital','Planète artificielle']
 const models=['Récolte','Génie','Escorte']
 const skies=[
  ['Rive','Alma reconnaît une lampe dans le noir. Son signal est ancien. Pour lui répondre, il faut capter le soleil tout entier.'],
  ['Isobare','Les convoyeurs traversent un nuage de verre. Des quais abrités offrent un passage aux familles des deux rives.'],
  ['Les Veilles','Un peuple de guetteurs vit entre deux aurores. Ses antennes tournent dans le sens opposé aux nôtres.'],
  ['Lagune','Des radeaux de culture dérivent autour des géantes de gaz. Les pilotes veulent un port sur la terre ferme.'],
  ['Silex','Des forges lancent des coques sans équipage. Une balise gravée sous chaque quille indique une adresse.'],
  ['Les Écluses','Les équipages reconnaissent ce code. Il ouvre un détroit qui n’apparaît sur aucune carte de Rive.'],
  ['Amarante','Des semences ont survécu au trajet. Les fermiers cherchent un sol où leurs enfants pourront grandir.'],
  ['Le Cairn','Une lune porte les noms des convois perdus. Inès y retrouve le matricule de son premier navire.'],
  ['Sillage','Des colonies longtemps isolées demandent à choisir ensemble le tracé des prochaines routes.'],
  ['Nadir','Leurs cartes se rejoignent sous le plan des étoiles. Chaque passage dépend du travail d’un monde différent.'],
  ['La Relève','Une équipe de Rive approche enfin du premier signal. Quelqu’un a gardé son phare allumé pendant toute la traversée.'],
  ['Confluence','La lampe appartient à une enfant. Elle a recopié la carte de nos phares sur les murs de sa maison. Il lui manque une route vers Rive.']
 ]
 const branches=['Voiles · collecte','Docks · assemblage','Jardins · habitats']
 const unlocked=s=>X.on(s)
 function start(s){
  if(s.legacy||!unlocked(s)||s.pending)return false
  N.init(s)
  s.legacy={v:1,clock:0,time:0,stock:[75,56,100,16,10,1],rates:[0,0,0,0,0,0],focus:0,
   galaxies:[{name:skies[0][0],level:0,mode:0}],works:[],sites:[0,0,0],rings:0,
   auto:false,priority:0,feed:true,levy:false,spent:0,last:xCount(s),season:0,relay:0,treasury:0,
   notes:[],finished:0,design:0,focusSite:0,harvest:0,decree:0}
  window.Civilizations.init(s);window.Crises.init(s)
  bonuses(s)
  log(s,'Le premier équipage quitte Rive. Les six réserves sont ouvertes.')
  return true
 }
 const xCount=s=>s.expansion.completed
 const stage=h=>h.galaxies.length-1
 const level=(h,i)=>h.works.find(w=>w.kind===i)?.level||0
 const area=h=>h.galaxies[stage(h)]
 const target=(h,k)=>min(5,1+floor(stage(h)/2)+(k===stage(h)%3&&stage(h)>0?1:0))
 const total=(a)=>a.reduce((n,x)=>n+x,0)
 const log=(s,t)=>{s.legacy.notes.unshift(t);s.legacy.notes.length=min(s.legacy.notes.length,8)}
 function survey(s){
  const n=s.navy,map=G.map(s),fields=N.systems(s).filter(b=>b.owned&&!b.war)
  const ports=fields.filter(b=>b.colony)
  const routes=n.galaxy.routes.filter(f=>!G.block(s,f.from,f.to)).length
  const lines=n.empire.lines.filter(f=>!f.founding&&!f.closing&&!L.blocked(s,f)).length
  const regions=new Set(fields.map(b=>b.index>>3))
  const supplies=new Set(fields.map(b=>map.worlds[b.index].good))
  const friends=n.galaxy.relations.filter(r=>r.status==='ally').length
  const pact=n.galaxy.relations.filter(r=>['trade','ally'].includes(r.status)).length
  const yieldAt=(b,k)=>(b.colony.workers[k]||0)*(window.Streets?.productivity(b.colony,k)??1)
  const staff=k=>total(ports.map(b=>yieldAt(b,k)))
  const pop=total(ports.map(b=>b.colony.pop))
  const richness=total(fields.map(b=>map.worlds[b.index].rich))
  return {fields,ports,routes,lines,regions:regions.size,supplies:supplies.size,friends,pact,pop,richness,
   mines:staff(1),factories:staff(2),farms:staff(3),known:n.galaxy.known.length}
 }
 // Local output is calculated from staffed, connected lots. A blockade
 // removes both the source and its trade routes on the next production tick.
 function zone(s,a){
  const h=s.legacy,i=stage(h)
  const [name,stat,source,amount,cap]=[
   ['Lumière de Rive','flux','système sécurisé',a.fields.length,.025],
   ['Quais abrités','construction','ligne commerciale',a.routes,.08],
   ['Observatoires','circuits','secteur exploré',a.known,.04],
   ['Cultures flottantes','arches','fermier actif',a.farms,.02],
   ['Forges autonomes','coques','mineur actif',a.mines,.02],
   ['Détroits','construction','ligne de fret',a.lines,.12],
   ['Pépinières','arches','colonie',a.ports.length,.075],
   ['Chantiers de secours','construction','crise résolue',h.crisis.wins,.05],
   ['Marchés communs','circuits','accord ou alliance',a.pact,.18],
   ['Spectre complet','flux','spécialité de système',a.supplies,.1],
   ['Escorte commune','coques','alliance',a.friends,.25],
   ['Retour à Rive','construction','secteur contrôlé',a.regions,.05]
  ][i]
  const boost=min(.6,amount*cap)
  return {name,boost,get description(){return 'Bonus de '+stat+' · +'+(cap*100).toLocaleString('fr-FR')+' % par '+source+' (max. 60 %).'},rate:k=>stat===k?1+boost:1}
 }
 function modes(h){
  const m=[0,0,0]
  for(const g of h.galaxies)m[g.mode]+=1+g.level
  return m
 }
 function bonuses(s){
  const h=s.legacy,m=modes(h),all=h.sites.map((z,k)=>z+level(h,k))
  const a=survey(s)
  h.rings=min(15,all[1]+m[2])
  h.light=1+.13*all[0]+.05*m[0]+.025*a.fields.length
  h.industry=1+.085*all[2]+.025*m[1]+.045*a.routes+.035*a.lines
  h.escort=m[2]
  return a
 }
 const price=(h,k)=>{
  const l=level(h,k),i=stage(h)
  const n=(1+i*.7+l*.65)*(1+h.season*.16)
  const base=[[32,12,50,12,5,0],[12,38,33,8,18,0],[24,28,42,16,12,2]][k]
  return base.map(z=>ceil(z*n))
 }
 const enough=(stock,cost)=>stock.every((x,j)=>x>=cost[j])
 const pay=(h,cost)=>{if(!enough(h.stock,cost))return false;cost.forEach((v,j)=>h.stock[j]-=v);return true}
 // The first three sites teach the chain. Later construction competes for
 // expedition stock with fleet supply, crisis relief and permanent investment.
 const span=(h,k)=>Math.round((stage(h)===0?90:1800+stage(h)*810+level(h,k)*840)*(1+.12*k))
 const rushCost=(h,k)=>price(h,k).map((v,i)=>ceil(v*(i===5?1:1.75)))
 function rush(s,k){
  const h=s.legacy,w=h.works.find(w=>w.kind===k),b=w&&N.field(s,w.system)
  if(!w?.busy||!b?.owned||b.war||w.progress>=.95||!pay(h,rushCost(h,k)))return false
  w.progress+=.05;w.eta=0;return true
 }
 function build(s,k,id){
  const h=s.legacy,b=N.field(s,id)
  if(![0,1,2].includes(k)||!b?.owned||b.war||!Number.isInteger(id))return false
  let w=h.works.find(w=>w.kind===k)
  if(w?.busy||level(h,k)>=5||w&&w.system!==id||h.works.some(t=>t.system===id&&t.kind!==k))return false
  if(!pay(h,price(h,k)))return false
  if(!w){w={system:id,kind:k,level:0,progress:0};h.works.push(w)}
  w.busy=true;w.span=span(h,k);w.progress=0
  log(s,N.name(id)+' · '+structures[k]+' en chantier')
  return true
 }
 function location(s,k,a){
  const h=s.legacy
  return h.works.find(w=>w.kind===k)?.system??a.fields.find(b=>!h.works.some(w=>w.system===b.index))?.index
 }
 function rescue(s,k,id){
  const h=s.legacy,w=h.works.find(w=>w.kind===k),b=N.field(s,id)
  if(!w||N.field(s,w.system)?.owned||!b?.owned||b.war||h.works.some(x=>x.system===id)||s.navy.metal<180)return false
  s.navy.metal-=180;w.system=id;return true
 }
 function aims(s,a=survey(s)){
  const h=s.legacy,i=stage(h)
  const list=[
   ['Secteurs explorés',a.known,min(16,2+i),'frontier'],
   ['Systèmes sécurisés',a.fields.length,3+2*i,'fleet'],
   ['Colonies en paix',a.ports.length,2+floor(i*.6),'colonize'],
   ['Lignes commerciales ouvertes',a.routes,1+floor(i/3),'trade'],
   ['Chantiers industriels livrés',xCount(s),3*(1+i*3),'industry']
  ]
  if(i>=1)list.push(['Secteurs sous contrôle',a.regions,2+floor(i/3),'fleet'])
  if(i>=2)list.push(['Accords ou alliances',a.pact,min(3,floor(i/2)),'diplomacy'])
  if(i>=3)list.push(['Habitants',a.pop,16+7*i,'cities'])
  if(i>=4)list.push(['Lignes de fret colonial',a.lines,min(3,floor(i/3)),'cities'])
  if(i>=5)list.push(['Spécialités des systèmes',a.supplies,i<8?4:5,'frontier'])
  if(i>=6)list.push(['Alliances',a.friends,i>=9?2:1,'diplomacy'])
  if(i>=7)list.push(['Crises résolues',h.crisis.wins,i-6,'crisis'])
  return list
 }
 const launchCost=h=>[0,0,100+stage(h)*100,0,10+stage(h)*18,4+stage(h)*7]
 function canLaunch(s,a){
  const h=s.legacy
  return h.works.length===3&&h.works.every(w=>!w.busy&&w.level>=target(h,w.kind)&&a.fields.some(b=>w.system===b.index))&&
   aims(s,a).every(([,v,n])=>v>=n)&&enough(h.stock,launchCost(h))&&!h.crisis.active
 }
 function launch(s,mode){
  const h=s.legacy
  if(![0,1,2].includes(mode)||!canLaunch(s,survey(s)))return false
  pay(h,launchCost(h))
  const i=stage(h)
  // Only the local expedition is renewed. Preserve all campaign and RTS state.
  area(h).sites=h.works.map(w=>[w.system,w.kind,w.level])
  h.works.forEach(w=>h.sites[w.kind]+=w.level)
  h.works=[];h.relay++;h.focusSite=0
  if(i+1===skies.length){
   h.finished++;h.season++
   h.galaxies.forEach(g=>{g.level++;delete g.sites})
   h.galaxies=[{name:skies[0][0],level:h.season,mode}]
   log(s,'Les douze phares répondent. La route de Rive est ouverte. Traversée '+h.finished+' accomplie.')
  }else{
   h.galaxies.push({name:skies[i+1][0],level:h.season,mode})
   log(s,'Liaison établie avec '+area(h).name+' · '+models[mode])
  }
  h.focus=stage(h)
  // Surplus stock becomes an endowment for the next expedition.
  h.stock=h.stock.map((v,k)=>min(v,100+20*i)*(k===5?.1:.6))
  bonuses(s)
  return true
 }
 function tick(s,dt,live){
  const h=s.legacy
  if(!h||!unlocked(s)||s.pending||!Number.isFinite(dt)||dt<=0)return
  h.clock+=min(dt,28800)
  while(h.clock>=10){
   h.clock-=10;step(s,live&&!s.navy.paused)
  }
 }
 function step(s,live){
  const h=s.legacy,n=s.navy,q=h.stock
  h.time+=10
  window.Civilizations.step(s,10,live)
  window.Crises.step(s,10,live)
  const a=bonuses(s),m=modes(h),mods=window.Crises.mods(s,live)
  const district=zone(s,a)
  const foundry=min(3,.09*a.factories+.04*a.lines)
  const arrivals=max(0,xCount(s)-h.last);h.last=xCount(s)
  // Expansion deliveries yield components, while this expedition powers Expansion.
  q[3]+=arrivals*3;q[4]+=arrivals*2
  let ore=0,kits=0
  if(live&&h.levy)for(const b of a.ports){
   if(!b.colony.share)continue
   const c=b.colony.stock
   const raw=min(1,max(0,c[1]-30)),part=min(.5,max(0,c[2]-18))
   c[1]-=raw;c[2]-=part;ore+=raw;kits+=part
  }
  const input=h.feed?min(1,max(0,(n.metal-200)/6)):0
  if(live&&input>0){n.metal-=6*input;h.spent+=6*input}
  const burn=live?input:0
  const f=(1+.09*m[0]+.12*a.routes+.08*a.friends)*window.Civilizations.boost(s)*mods.production
  const before=q.slice()
  const years=1+min(2,log10(1+s.core.generations)/8+log10(1+s.a[0])/280)
  q[0]+=(2.7+.17*a.richness+.16*a.mines+.44*a.supplies)*f
  q[1]+=(1+.14*a.mines+2.6*burn+ore*1.6+.1*a.fields.length)*f
  q[2]+=(4+2*years+min(5,s.expansion.research[0]*.2)+.24*a.farms+.65*level(h,0))*f*district.rate('flux')
  const power=(1+foundry+.06*m[1])*mods.production
  const reserve=[.38,.38,.32,.38,.38,0]
  // Hold a working reserve for the next site. Above this, accumulated
  // inputs can be refined during a blockade, even if output falls.
  const buffer=[90,95,160,50,45,0].map(v=>v*(1+stage(h)*.7)*(1+h.season*.16))
  const make=(k,amount,recipe)=>{
   const count=max(0,min(amount,...recipe.map(([i,c])=>Math.max(0,q[i]-min(before[i],buffer[i])-max(0,q[i]-before[i])*reserve[i])/c)))
   for(const [i,c] of recipe)q[i]-=count*c
   q[k]+=count
  }
  make(3,(1.2+kits)*power*district.rate('circuits')*(h.priority===1?1.7:1),[[0,1.3],[2,1.1]])
  make(4,(.65+kits)*power*district.rate('coques')*(h.priority===2?1.7:1),[[1,1.9],[2,.9]])
  make(5,.135*power*district.rate('arches')*(h.priority===3?1.8:1),[[3,2],[4,1.6],[2,2]])
  h.rates=q.map((v,k)=>(v-before[k])*6)
  h.stock=q.map(v=>min(1e8,max(0,v)))
  const speed=mods.build*district.rate('construction')*(1+.07*m[1]+.045*a.routes+.04*a.lines+.015*min(24,a.factories))
  for(const w of h.works){
   const b=N.field(s,w.system)
   if(!w.busy||!b?.owned||b.war)continue
   const rate=speed*(b.colony?1.2:1)*(h.design===w.kind+1?1.5:h.design?.8:1)
   w.progress+=10*rate/w.span
   w.eta=ceil((1-w.progress)*w.span/rate)
   if(w.progress>=1){
    w.level++;w.progress=0;w.busy=false;w.eta=0
    log(s,structures[w.kind]+' · niveau '+w.level+' à '+N.name(w.system))
    bonuses(s)
   }
  }
  if(h.auto&&!s.core.paused)for(const k of [0,1,2])if(level(h,k)<target(h,k))build(s,k,location(s,k,a))
 }
 function act(s,cmd){
  if(cmd==='start')return start(s)
  if(!s.legacy||!unlocked(s)||s.pending)return false
  const h=s.legacy,[key,id,value]=cmd.split('-'),k=+id
  if(key==='civ')return window.Civilizations.act(s,cmd)
  if(key==='crisis')return window.Crises.act(s,cmd.slice(7))
  if(key==='rush')return rush(s,k)
  if(key==='build')return build(s,k,+value)
  if(key==='rescue')return rescue(s,k,+value)
  if(key==='launch')return launch(s,k)
  if(key==='focus'&&h.galaxies[k]){h.focus=k;return true}
  if(key==='mode'&&[0,1,2].includes(k)){
   const g=h.galaxies[h.focus]
   if(g.mode===k||!pay(h,[0,0,60,8,0,0]))return false
   g.mode=k;bonuses(s);return true
  }
  if(key==='invest'){
   const g=h.galaxies[h.focus]
   if(g.level>=h.season+4||!pay(h,investPrice(g)))return false
   g.level++;bonuses(s);return true
  }
  if(['priority','design'].includes(key)&&[0,1,2,3].includes(k)){h[key]=k;return true}
  if(['feed','levy','auto'].includes(key)){h[key]=!h[key];return true}
  if(key==='supply'){
   const b=N.field(s,k)
   if(!b?.owned||b.war||!b.colony||b.colony.stock[2]>L.stockCap(b.colony)-12||!pay(h,[0,0,0,8,4,0]))return false
   b.colony.stock[2]+=12;return true
  }
  if(key==='boost'&&s.core.bank>=60){s.core.bank-=60;h.stock[2]+=100;return true}
  return false
 }
 const investPrice=g=>[0,0,0,42*(g.level+1),32*(g.level+1),14*(g.level+1)]
 return {zone,rushCost,unlocked,start,act,tick,aims,survey,stage,area,level,target,location,canLaunch,price,span,launchCost,investPrice,enough,goods,structures,skies,models,modes}
})()
