'use strict';
window.Compass=(()=>{
 const H=window.Legacy,N=window.Navy,L=window.Colonies,G=window.Galaxy
 const icon=window.Cockpit.icon,by=id=>document.getElementById(id)
 let section='road',last='',refreshAt=0,source=-1
 const pages={road:['aim','Cap'],works:['tower','Ouvrages'],stock:['cargo','Filières'],powers:['tree','Peuples'],governor:['auto','Gouverneur'],crisis:['sector','Crises'],network:['stars','Traversées']}
 const btn=(key,label,off=false,on=false)=>'<button data-act="legacy-'+key+'"'+(off?' disabled':'')+(on?' class="on"':'')+'>'+label+'</button>'
 const bar=(n,max)=>'<progress value="'+Math.min(n,max)+'" max="'+max+'"></progress>'
 const row=(x,y)=>'<div class="row"><strong>'+x+'</strong><span>'+y+'</span></div>'
 const unit=v=>Math.floor(v).toLocaleString('fr-FR')
 const duration=v=>v<60?Math.ceil(v)+' s':v<3600?Math.ceil(v/60)+' min':Math.floor(v/3600)+' h '+Math.floor(v%3600/60)+' min'
 const cost=(h,p)=>p.map((v,k)=>v?'<span class="'+(h.stock[k]>=v?'ok':'short')+'">'+v+' '+H.goods[k]+'</span>':'').filter(Boolean).join(' · ')
 const grid=html=>'<div class="cf-grid">'+html+'</div>'
 const article=(t,body)=>'<article><h3>'+t+'</h3>'+body+'</article>'
 const line=t=>'<small>'+t+'</small>'
 const routes={frontier:'Explorer une frontière',fleet:'Commander la flotte',colonize:'Fonder une colonie',trade:'Ouvrir une ligne',industry:'Ouvrir Expansion',diplomacy:'Négocier',cities:'Gérer les colonies',crisis:'Intervenir'}
 function next(s){
  const h=s.legacy
  if(!H.unlocked(s)){
   if(!s.depth&&ready(s))return ['Passage disponible','Valide le prochain chapitre du phare.','jump','Passer']
   if(!s.phase&&!s.counts[0])return s.a[0]<8?['Recueillir 8 grains','Maintiens Capter. La première voile produit ensuite en continu.','light','Au phare']:['Monter une voile','Une voile capte des grains sans intervention.','tab0','Machines']
   if(s.depth)return ['Lancer trois générations',s.core.generations+' / 3 · alimente les ateliers de la fabrique pour ouvrir Confluence.','tab10','Pilotage']
   const goal=objectives(s).find(([v,n])=>v<n)
   if(goal)return ['Chapitre '+(s.phase+1)+' · '+goal[2],goal[0]+' / '+goal[1]+' · '+chapters[s.phase][1],'tab'+goal[3],'Continuer']
   const needsNow=needs(s),k=needsNow.findIndex((v,i)=>s.a[i]<v)
   return k<0?['Consulter le journal',chapters[s.phase][0],'log','Journal']:['Réunir les '+names[k]+'s',fmt(s.a[k])+' / '+fmt(needsNow[k])+' · '+(k?'Ajuste les flux de production.':'Construis les machines qui rapportent le plus.'),'tab'+(k===4?4:k?1:0),k===4?'Atlas':k?'Flux':'Machines']
  }
  if(!h)return ['Une lumière au-delà de Rive','Tes phares peuvent relier douze galaxies. Ton empire et tes ateliers restent en place.','road','Confluence']
  const crisis=window.Crises.guide(s)
  if(crisis&&h.crisis.active?.job<0&&!s.navy.paused)return ['Alerte du réseau',crisis,'crisis','Intervenir']
  const a=H.survey(s)
  if(s.navy.paused)return ['Flotte en pause','Reprends la simulation pour faire circuler les cargos et les escadres.','resume','Reprendre']
  if(a.known===1&&s.navy.metal<G.price(s))return ['Préparer une sonde',unit(s.navy.metal)+' / '+G.price(s)+' métal. Conserve le revenu de tes systèmes pour lancer la sonde.','fleet','Flotte']
  if(a.known===1)return ['Explorer un deuxième secteur','Dans la carte, touche Explorer · '+G.price(s)+' pour découvrir huit systèmes et rencontrer un peuple.','frontier','Voir la frontière']
  if(a.fields.length<3)return ['Sécuriser trois systèmes','Envoie une escadre vers un monde indépendant. Les chantiers sont suspendus sous blocus.','fleet','Flotte']
  const lost=h.works.find(w=>!a.fields.some(b=>b.index===w.system))
  if(lost)return ['Secourir '+N.name(lost.system),'Le site est occupé ou bloqué. Défends-le ou déplace l’ouvrage en territoire allié.','works','Ouvrages']
  for(let k=0;k<3;k++){
   const w=h.works.find(w=>w.kind===k)
   if(w?.busy||H.level(h,k)>=H.target(h,k))continue
   const missing=H.price(h,k).map((v,j)=>Math.ceil(v-h.stock[j])).findIndex(v=>v>0)
   if(missing<0)return ['Construire · '+H.structures[k],'Niveau '+(H.level(h,k)+1)+' sur '+H.target(h,k)+' pour la traversée. Choisis une orbite libre.','works','Construire']
  }
  const task=H.aims(s,a).find(([,v,n])=>v<n)
  if(task){
   const [label,v,n,dest]=task
   if(dest==='colonize'&&s.navy.empire.lines.some(f=>f.founding))return ['Colons en route','Le nouveau port ouvrira à l’arrivée du convoi.','cities','Population']
   return [label+' · '+v+' / '+n,({frontier:'Une sonde révèle huit systèmes voisins.',colonize:'Prépare 90 métal et un port de 8 habitants avec 24 vivres. Confirme la fondation.',trade:'Choisis deux ports distincts puis touche Ouvrir · 60.',cities:'Développe les villes, puis ouvre Fret pour relier leurs stocks.',diplomacy:'Les dons augmentent la confiance. Commerce à 30, alliance à 65.',industry:'Approvisionne les ateliers et livre les commandes.',fleet:'Envoie tes vaisseaux au-delà de l’Atlas. Un monde assiégé ne compte pas.',crisis:'Les secours terminés renforcent tous les chantiers.'})[dest],dest,routes[dest]]
  }
  if(h.crisis.active)return ['Secourir le réseau',crisis,'crisis','Crise']
  if(H.canLaunch(s,a))return ['Le passage est ouvert','Choisis la mission de la nouvelle galaxie. Ton empire reste intact.','network','Traverser']
  const w=h.works.find(w=>w.busy)
  if(w)return [H.structures[w.kind]+' · '+Math.floor(100*w.progress)+' %','Chantier de '+N.name(w.system)+' · '+(w.eta?duration(w.eta):'en cours')+'. Priorise-le ou finance une livraison.','works','Suivre']
  const k=[0,1,2].find(i=>H.level(h,i)<H.target(h,i))
  const p=k===undefined?H.launchCost(h):H.price(h,k),i=p.findIndex((v,i)=>v>h.stock[i])
  return i>=0?['Produire · '+H.goods[i],unit(h.stock[i])+' / '+p[i]+' · '+(k===undefined?'Traversée':H.structures[k])+'. Vérifie les matières en amont.','stock','Filières']:['Préparer la traversée','Vérifie les conditions de passage.','network','Passage']
 }
 function card(s,inside=false){
  const [title,note,target,label]=next(s)
  return '<button class="cf-next" data-act="legacy-to-'+(inside&&target==='road'?'start':target)+'">'+icon('aim')+'<span><small>PROCHAINE ÉTAPE</small><b>'+title+'</b><small>'+note+'</small></span><i>'+(inside&&target==='road'?'Relier':label)+' →</i></button>'
 }
 const totals=h=>'<div class="cf-totals">'+h.stock.map((v,i)=>'<div><small>'+H.goods[i]+'</small><b>'+unit(v)+'</b><small>'+(h.rates[i]>=0?'+':'')+h.rates[i].toFixed(1).replace('.',',')+'/min</small></div>').join('')+'</div>'
 function overview(s,h,a){
  const i=H.stage(h),goals=H.aims(s,a),zone=H.zone(s,a)
  return card(s,true)+article('Transmission · '+H.skies[i][0],'<p>'+H.skies[i][1]+'</p>'+row(zone.name,'+'+Math.round(zone.boost*100)+' %')+line(zone.description)+btn('to-map',icon('stars')+' Carte des traversées 3D'))+
   article('Avant le départ',goals.map(([label,v,n,key])=>btn('to-'+key,row(label,(v>=n?'✓ ':'' )+v+' / '+n)+bar(v,n))).join('')+
   H.structures.map((name,k)=>btn('to-works',row(name,H.level(h,k)+' / '+H.target(h,k))+bar(H.level(h,k),H.target(h,k)))).join(''))+
   grid(btn('to-governor','Déléguer au gouverneur')+btn('to-network','Choisir la traversée'))+
   article('Journal de bord',h.notes.map(line).join(''))
 }
 function chooser(h,a){
  if(!a.fields.some(b=>b.index===source))source=a.fields[0]?.index??0
  return '<div class="cf-site">'+btn('site-back','←')+'<strong>'+N.name(source)+'</strong>'+btn('site-next','→')+'</div>'
 }
 function works(s,h,a){
  return chooser(h,a)+line('Une orbite par ouvrage. Les colonies accélèrent la construction de 20 %. Une orbite occupée est protégée par sa flotte.')+
   grid(btn('auto',h.auto?'Chantiers auto ✓':'Chantiers auto',false,h.auto)+btn('orbit-'+source,'Survoler en 3D'))+
   H.structures.map((name,k)=>{
    const w=h.works.find(w=>w.kind===k),l=H.level(h,k),goal=H.target(h,k),bill=H.price(h,k)
    const b=w&&N.field(s,w.system),reserved=h.works.some(x=>x.system===source&&x.kind!==k)
    const site=w?w.system:source
    let out=line(['+13 % de production du phare par niveau, et davantage de flux.','Accélère les chantiers navals et la création des flottes.','+8,5 % de rendement aux ateliers industriels par niveau.'][k])
    if(w)out+=btn('orbit-'+site,icon('eye')+' '+N.name(site)+' · 3D')
    if(w&&(!b?.owned||b.war)){
     out+=line('Chantier interrompu · reprends le contrôle de ce système.')
     if(!b?.owned)out+=btn('rescue-'+k+'-'+source,'Reloger à '+N.name(source)+' · 180 métal',reserved||s.navy.metal<180)
    }else if(w?.busy){
     out+=bar(w.progress,1)+line(w.eta?duration(w.eta)+' restantes':'Démarrage…')+grid(btn('design-'+(h.design===k+1?0:k+1),'Priorité +50 %',false,h.design===k+1)+btn('rush-'+k,'Livrer un convoi',!H.enough(h.stock,H.rushCost(h,k))))
     out+=line('Convoi · '+cost(h,H.rushCost(h,k))+' · avance de 5 %')
    }else if(l<5){
     out+=line(cost(h,bill))+btn('build-'+k+'-'+site,!w&&reserved?'Change d’orbite ↑':'Bâtir à '+N.name(site),!H.enough(h.stock,bill)||!w&&reserved||!a.fields.length)
     if(!w&&reserved)out+=btn('site-free','Prochaine orbite libre')
    }
    return article(name+' · '+l+' / '+goal,out)
   }).join('')+line('La priorité ralentit les autres ouvrages de 20 %. Les niveaux au-delà de la cible sont facultatifs.')+totals(h)
 }
 function stocks(s,h,a){
  const support=H.modes(h)
  return totals(h)+line('Solde par minute au dernier cycle de dix secondes. Les primes de livraison sont comptées séparément.')+
   article('De la mine au passage',line('Les mondes sécurisés fournissent le silicium. Les mines et le métal donnent l’alliage. Le phare et les fermes alimentent le flux.')+
    line('Silicium + flux → circuits. Alliage + flux → coques. Circuits + coques + flux → arches. Chaque livraison dans Expansion ajoute 3 circuits et 2 coques.')+
    grid(['Équilibre','Circuits','Coques','Arches'].map((t,i)=>btn('priority-'+i,t,false,h.priority===i)).join('')))+
   article('Approvisionnement',row('Métal',unit(s.navy.metal)+' ⬡')+btn('feed','Fonderie · '+(h.feed?'active':'arrêtée'),false,h.feed)+line('Jusqu’à 6 métal par cycle actif. Garde 200 en réserve.')+
    btn('levy','Entrepôts · '+(h.levy?'partagés':'isolés'),false,h.levy)+line('Utilise les surplus des villes en partage. Garde 30 minerais et 18 kits par port.')+
    btn('boost','60 s de réserve → 100 flux',s.core.bank<60)+line('Horloges · '+unit(s.core.bank)+' s'))+
   article('Soutien mutuel',line(a.fields.length+' systèmes · '+a.pop+' habitants · '+a.routes+' échanges · '+a.lines+' lignes de fret')+
    line('Phare ×'+(h.light||1).toFixed(2)+' · Expansion ×'+(h.industry||1).toFixed(2)+' · Escortes '+support[2])+
    grid(btn('to-trade','Commerce')+btn('to-cities','Colonies')))+
    chooser(h,a)+btn('supply-'+source,'8 circuits + 4 coques → 12 kits à '+N.name(source),!a.ports.some(b=>b.index===source&&L.stockCap(b.colony)-b.colony.stock[2]>=12)||h.stock[3]<8||h.stock[4]<4)+line('Les kits arment les vaisseaux et accélèrent les recrutements.')
 }
 function network(s,h,a){
  const g=h.galaxies[h.focus],p=H.investPrice(g),m=H.models
  return btn('to-map',icon('stars')+' Explorer en 3D')+
   article(g.name+' · niveau '+(g.level+1),grid(h.galaxies.map((v,i)=>btn('focus-'+i,v.name,false,i===h.focus)).join(''))+
    line('Changer de mission coûte 60 flux et 8 circuits. Chaque niveau ajoute 9 % de collecte, 7 % de construction ou un bonus aux chantiers navals.')+
    grid(m.map((t,i)=>btn('mode-'+i,t,false,i===g.mode)).join(''))+
    btn('invest','Développer · '+cost(h,p),g.level>=h.season+4||!H.enough(h.stock,p)))+
   article('Vers '+H.skies[(H.stage(h)+1)%12][0],line('Garde tes conquêtes, toutes les technologies et les bonus des ouvrages. Une nouvelle équipe repart avec 60 % des réserves plafonnées et 10 % des arches. Le dernier passage referme la boucle et renforce la génération suivante.')+
    line(cost(h,H.launchCost(h)))+(H.canLaunch(s,a)?m.map((t,i)=>btn('launch-'+i,'Partir · '+t)).join(''):btn('to-road','Voir les conditions manquantes')))
 }
 function view(s){
  const h=s.legacy
  if(!h)return '<div class="cf"><div class="cf-intro"><small>NOUVELLE CAMPAGNE</small><h2>Confluence</h2><p>Alma a capté une lumière qui clignote derrière la nôtre. Pour la rejoindre, relie douze galaxies avec les villes et les flottes que tu as déjà construites.</p></div>'+
   article('Prendre le départ',line('Ton cycle et tes stocks sont conservés. Une fois la campagne ouverte, la fonderie prélève jusqu’à 6 métal toutes les dix secondes en jeu, au-dessus de 200. Tu peux la couper dans Filières.')+
   line('Les puissances développent leurs technologies. La première crise arrive après neuf minutes de jeu actif. Aucun assaut automatique du gouverneur.')+
   btn('start','Lancer Confluence →',!H.unlocked(s)))+'</div>'
  const a=H.survey(s)
  const buttons=Object.entries(pages).map(([id,[sym,label]])=>btn('to-'+id,icon(sym)+label+(id==='crisis'&&h.crisis.active?' •':''),false,section===id)).join('')
  const body=section==='road'?overview(s,h,a):section==='works'?works(s,h,a):section==='stock'?stocks(s,h,a):section==='network'?network(s,h,a):section==='crisis'?window.Crises.view(s):window.Civilizations.view(s,section)
  return '<div class="cf">'+row('Confluence · '+H.area(h).name,(H.stage(h)+1)+' / 12')+'<div class="cf-tabs">'+buttons+btn('to-map',icon('stars')+'3D')+'</div>'+body+'</div>'
 }
 // Patch only changed attributes and text so a production tick never
 // steals a finger press, focus, or the user's place on a long sheet.
 function patch(a,b){
  if(!a||a.isEqualNode(b))return
  if(a.nodeName!==b.nodeName){a.replaceWith(b.cloneNode(true));return}
  if(a.nodeType===3){a.data=b.data;return}
  for(const x of Array.from(a.attributes))if(!b.hasAttribute(x.name))a.removeAttribute(x.name)
  for(const x of b.attributes)if(a.getAttribute(x.name)!==x.value)a.setAttribute(x.name,x.value)
  while(a.childNodes.length>b.childNodes.length)a.lastChild.remove()
  Array.from(b.childNodes).forEach((el,i)=>a.childNodes[i]?patch(a.childNodes[i],el):a.append(el.cloneNode(true)))
 }
 function refresh(s,force=false){
  const now=performance.now()
  if(!force&&now<refreshAt)return
  refreshAt=now+800
  const hint=by('waypoint')
  if(hint){
   const html=card(s)
   if(!hint.childElementCount||last!==html){last=html;hint.innerHTML=html}
  }
  if(tab===14&&by('pane')?.firstElementChild){
   const el=document.createElement('template');el.innerHTML=view(s)
   patch(by('pane').firstElementChild,el.content.firstElementChild)
  }
 }
 function open(part='road',id){
  if(!H.unlocked(s))return
  section=Object.hasOwn(pages,part)?part:'road'
  if(Number.isInteger(id))source=id
  if(window.Helm.active()){window.Helm.visit(14);render(true)}
  else{
   if(window.Orbit.active())window.Orbit.close()
   interact('tab-14');by('pane')?.scrollIntoView({block:'nearest'})
  }
 }
 function go(target){
  if(target==='start'){open('road');return}
  if(Object.hasOwn(pages,target)){open(target);return}
  if(target==='log'||target==='jump'){interact(target);return}
  if(target.startsWith('tab')||target==='industry'){
   const k=target==='industry'?12:+target.slice(3)
   if(window.Helm.active())window.Helm.visit(k)
   else {interact('tab-'+k);by('pane')?.scrollIntoView({block:'nearest'})}
   return
  }
  window.Helm.hide()
  if(target==='light'){window.Orbit.panel(s,0);if(!window.Orbit.active())by('glass').scrollIntoView();return}
  if(target==='resume'){s.navy.paused=false;save();return}
  if(tab===9)interact('tab-0')
  window.FleetUI.locate(s,target)
 }
 function handle(cmd){
  if(cmd.startsWith('to-'))return go(cmd.slice(3))
  if(cmd.startsWith('orbit-'))return go(cmd)
  if(cmd.startsWith('site-')){
   const a=H.survey(s).fields.map(b=>b.index),n=a.indexOf(source)
   source=cmd==='site-free'?a.find(i=>!s.legacy.works.some(w=>w.system===i))??source:a[(n+(cmd==='site-back'?-1:1)+a.length)%a.length]
  }else{
   if(cmd==='start'&&!s.legacy&&H.unlocked(s)&&!s.pending)snapshot()
   if(!H.act(s,cmd)){toast('Vérifie les réserves et les conditions du chantier.');return}
   if(cmd==='start'||cmd.startsWith('launch-'))section='road'
   tone(580);save()
  }
  refresh(s,true)
  if(cmd==='start'||cmd.startsWith('launch-'))open('road')
 }
 return {view,open,go,handle,refresh,next}
})()
