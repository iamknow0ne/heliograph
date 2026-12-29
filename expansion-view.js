'use strict'
const X=window.Expansion
let exPage=0
const exVar=k=>'<span id="ex'+k+'"></span>'
const exButton=(a,t,c='',off=false)=>btn('ex-'+a,t,c,off)
const exHint=t=>'<small class="exHint">'+t+'</small>'
const exStrip=t=>'<div class="exStrip">'+t+'</div>'
const exChoice=(action,options,selected)=>exStrip(options.map((t,i)=>exButton(action+'-'+i,t,i===selected?'on':'')).join(''))
const exInvest=['Rendement','Économie','Impulsions']
const exBudget=['Prudent','Normal','Intensif']
const exGifts=['Sources +12 %','Assemblage +12 %','Matières −9 %']
const exIcons=['◈','◉','⬡','✦']
const expansionProgress=x=>(X.chapter(x)+[0,1,2].reduce((n,j)=>n+X.progress(x,j),0)/3)/5
function expansionMark(){
 const x=s.expansion
 return ['exp',x.revision,x.active,x.n,exPage,exPage===1?x.spec.allocation.join('')+':'+x.spec.mode+':'+x.spec.to+':'+x.spec.from:'',exPage===2?x.research.join(','):''].join('|')
}
function expansionLog(){
 const x=s.expansion,m=window.Annales[X.era(x)]
 return '<div class="recit"><h2>Expansion · '+m.name+'</h2><p>'+m.intro+'</p><p>'+X.order(x)[1]+'</p><p class="amber">'+x.completed+' chantiers livrés · '+fmt(x.shipped)+' unités expédiées</p><details><summary>Journal des opérations</summary>'+x.history.map(([n,d,i])=>{
  const a=window.Annales[Math.floor(n/5)%8],r=a.chapters[n%5]
  return '<h3>'+r[0]+'</h3><p>'+r[1]+'</p><small>'+Math.floor(d/60)+' min '+d%60+' s · '+(n%5===4?X.heritage:X.laws)[i][0]+'</small>'+(n%5===4?'<p>'+a.outro+'</p>':'')
 }).join('')+'</details></div>'
}
function expansionHUD(){
 const x=s.expansion,e=X.era(x),a=window.Annales[e],story=X.order(x)
 const latest=X.rules.filter(([n])=>n===x.n).map(v=>v[1])
 return '<div class="exStory"><div class="cap">Ère '+(e+1)+' / 8　·　'+a.name+'</div><h2>'+story[0]+'</h2><p>'+story[1]+'</p>'+
 '<div class="exSteps">'+Array.from({length:5},(_,i)=>'<i class="'+(i<X.chapter(x)?'over':i===X.chapter(x)?'nowStep':'')+'"></i>').join('')+'</div>'+
 row('<small>Chapitre '+(X.chapter(x)+1)+' sur 5</small>','<small>'+x.completed+' chantiers livrés</small>')+
 '<div class="exHint">'+exVar('tip')+'</div>'+(latest.length?btn('xpage-3','Automates disponibles · '+latest.join(', '),'exLearn'):'')+'</div>'
}
function expansionView(){
 const x=s.expansion,e=X.era(x),a=window.Annales[e],story=X.order(x),res=X.resources(x)
 const nav=['Ateliers',X.specialties[e][0].split(' ')[0],'Études','Automates','Règles']
 let z='<div class="exNav">'+btn('tab-10','← Phare')+btn('tab-13','Lignées · '+Gene.points(s))+nav.map((v,i)=>btn('xpage-'+i,v,exPage===i?'on':'')).join('')+'</div>'
 if(s.core.paused)z+=btn('core-pause','Automates suspendus · Reprendre','gold')
 if(exPage===0&&X.chapter(x)===0&&x.rank===0)z+='<details><summary>Transmission · '+a.title+'</summary><p>'+a.intro+'</p></details>'
 if(X.cleared(x)===3){
  const final=X.chapter(x)===4
  z+='<section class="nextEra"><div class="cap">'+(final?'Ère achevée':'Chantiers livrés')+'</div><h2>'+(final?a.name:story[0])+'</h2><p>'+(final?a.outro+' Le prochain réseau conserve tes études et tes automates. Les ateliers locaux repartent de zéro.':'Choisis une doctrine pour les chapitres restants de cette ère.')+'</p>'+
   (final?X.heritage:X.laws).map(([name,d],i)=>opt('ex-next-'+i,name,d,'→')).join('')+'</section>'
 }
 if(exPage===0){
  z+=row('<h2>'+X.industries[e][1]+'</h2>',exVar('cap'))
  z+='<div class="exLines">'+res.map((r,i)=>'<div class="exLine">'+
   exButton('focus-'+i,'<b>'+exIcons[i]+'</b> '+r+'<small>'+X.labels(x)[i]+' · '+exVar('lv'+i)+'</small>','focusLine')+
   '<span class="exQty">'+exVar('bin'+i)+'<small>'+exVar('rate'+i)+'</small></span>'+
   exButton('up-'+i,exVar('buy'+i),'buyLine',true)+'</div>').join('')+'</div>'
  z+=exStrip(exButton('batch','Réinvestir les stocks')+exButton('pulse',exVar('pulse'),'pulse',true))
  z+=exHint('Touche une ressource pour la privilégier. Chaque +1 coûte cette ressource et augmente la capacité de 51 %.')
  if(X.cleared(x)<3){
   z+=row('<h2>Chantiers</h2>','<small>'+x.rank+' / 3</small>')
   z+='<div class="exOrders">'+[0,1,2].map(j=>{
    const over=X.done(x,j),chosen=x.active===j
    return exButton('send-'+j,row('<strong>'+story[2+j]+'</strong>',exVar('progress'+j))+
     '<div class="bar"><i id="exBar'+j+'"></i></div><small>'+exVar('order'+j)+'</small>'+(!over&&x.active===-1?'<span class="exGift">'+exGifts[(j+x.rotation)%3]+'</span>':''),over?'over':chosen?'working':'',true)
   }).join('')+'</div>'
   z+=exHint('Le premier envoi engage le chantier. Chaque livraison complète ouvre six niveaux supplémentaires ou un choix de doctrine.')
  }
  z+='<details><summary>Consommation des ateliers et renforts</summary><p>'+exVar('recipe')+'</p>'+
   '<p>La priorité concentre le courant sur une ligne. Le bouton Réinvestir dépense les stocks disponibles pour améliorer toutes les lignes. Les impulsions utilisent le temps accumulé par les horloges du phare.</p>'+
   '<p>Développement des colonies, générations de phares et contrats accélèrent ces ateliers. Aucun voyage dans les Archipels n’est requis.</p></details>'
 }else if(exPage===1){
  const spec=x.spec
  z+='<div class="cap">'+a.name+'</div><h2>'+X.specialties[e][0]+'</h2><p>'+X.specialties[e][1]+'</p>'
  z+=row('État',exVar('spec'))
  if(e===0||e===7)z+='<div class="exGrid">'+res.map((t,i)=>exButton('assign-'+i,t+'<b>'+spec.allocation[i]+'</b><small>Réaffecter +1</small>')).join('')+'</div>'
  if(e===7)z+=exHint('Service qui recevra le prochain siège')+exChoice('mode',res,spec.mode)
  if(e===1)z+=exChoice('mode',res.slice(0,3),spec.mode)
  if(e===2)z+=exChoice('mode',['Refroidir','Équilibre','Concentrer'],spec.mode)
  if(e===3)z+=exChoice('mode',['Pas de réserve','Ration 15 %','Ration 34 %'],spec.mode)
  if(e===4)z+=exChoice('mode',res,spec.mode)
  if(e===5)z+=exHint('Source')+exChoice('from',res,spec.from)+exHint('Destination')+exChoice('to',res,spec.to)+exChoice('mode',['Fermé','Simple','Double'],spec.mode)
  if(e===6)z+=exChoice('mode',['Accumuler','Longue durée','Haute intensité'],spec.mode)+exHint('L’allumage consomme 40 unités de combustible.')
  z+='<div class="exGrid">'+res.map((t,i)=>'<article>'+t+'<b>'+exVar('mult'+i)+'</b></article>').join('')+'</div>'
  z+=exHint('Multiplicateurs locaux, avant transformation. Les changements de réglage sont gratuits.')
  if(X.unlock(x,3))z+=exButton('rule-3',x.auto[3]?'Exploitation automatique · active':'Déléguer ce poste',x.auto[3]?'on':'')
 }else if(exPage===2){
  z+=row('<h2>Bureau d’études</h2>',exVar('credits'))+exHint('Chaque chantier terminé finance un crédit. La recherche se conserve entre les ères.')
  z+=exInvest.map((name,i)=>opt('ex-invest-'+i,name+' · '+x.research[i]+'/12',['Renforcer les quatre lignes de production.','Réduire les besoins en matières premières.','Prolonger chaque impulsion de deux secondes.'][i],x.research[i]===12?'Max':(1+Math.floor(x.research[i]/3))+' cr.',true)).join('')
  if(x.n>=15)z+=opt('ex-relay','Déployer un relais','Ajoute 120 s aux horloges et 20 s de production brute à chaque réserve.','5 cr.',x.points<5)
  z+=row('<h2>Doctrines de cette ère</h2>',x.inherit===-1?'':X.heritage[x.inherit][0])+exHint(X.laws.map(([name],i)=>name+' ×'+x.laws[i]).join(' · '))
  if(x.n>0)z+='<h2>Plans actifs · '+x.designs.length+'/2</h2>'+exHint('Choisis deux plans. Un troisième remplace le plus ancien. Touche un plan actif pour le retirer.')+X.designs.map(([name,d],i)=>x.n>=i*3+1?exButton('design-'+i,'<strong>'+name+'</strong><small>'+d+'</small>','wide'+(x.designs.includes(i)?' on':'')):'').join('')
 }else if(exPage===3){
  z+=row('<h2>Automates industriels</h2>',exVar('count'))
  z+=exStrip(exButton('enable','Activer les acquis','on')+exButton('stop','Tout couper')+btn('core-pause',s.core.paused?'Reprendre':'Suspendre'))
  z+=exHint('Les tâches apprises restent disponibles. Activer les acquis inclut les transitions débloquées, sauf le départ vers la galaxie suivante. La suspension concerne aussi le phare.')
  z+=X.rules.map(([n,name,desc],i)=>X.unlock(x,i)?exButton('rule-'+i,row('<strong>'+name+'</strong>',(x.auto[i]?'Actif':'Arrêt')+' · '+exVar('run'+i))+'<small>'+desc+'</small>','wide'+(x.auto[i]?' on':'')):'').join('')
  z+='<h3>Budget d’investissement</h3>'+exChoice('budget',exBudget,x.budget)+exHint('L’achat attend un stock de '+['3','1,75','1'][x.budget]+' fois le coût. Les livraisons automatiques préservent cette réserve.')
  z+='<h3>Ordre des chantiers</h3>'+exChoice('orderMode',['Direct','Inverse','Plus léger'],x.orderMode)
  z+='<h3>Doctrine par défaut</h3>'+exChoice('policy',X.laws.map(l=>l[0]),x.policy)+exHint('Répartir remplace cette préférence lorsqu’il est actif.')
  z+='<h3>Héritage par défaut</h3>'+exChoice('legacy',X.heritage.map(l=>l[0]),x.legacy)
  z+=btn('tab-11','Automates du phare →')
 }else{
  z+=row('<h2>Règles conditionnelles</h2>',x.programs.length+' / '+X.programOpen(x))
  z+=exHint('Une vérification par seconde, après les automates industriels, de haut en bas. La dernière consigne appliquée prévaut. Touche un champ pour changer sa valeur.')
  z+=x.programs.map((p,i)=>{
   const edit=(k,t,cl='')=>exButton('edit-'+i+'-'+k,t,cl)
   const source=p.when===3?story[2+p.sensor]:res[p.sensor]
   const dest=({2:story.slice(2),5:exInvest,6:['Mode 1','Mode 2','Mode 3'],7:exBudget,8:X.laws.map(a=>a[0])})[p.then]||res
   return '<article class="exProgram">'+row('Règle '+(i+1),exVar('fires'+i))+exStrip('Si '+edit(0,X.conditions[p.when])+([0,1,2,3,5].includes(p.when)?edit(1,source):''))+exStrip('Alors '+edit(2,X.effects[p.then])+(p.then!==3?edit(3,dest[p.dest]):''))+
    (p.then===4&&e!==5?exHint('En veille jusqu’à l’ère des Passages.'):'')+
    exStrip((i>=X.programOpen(x)?exHint('Emplacement en veille · requiert Récursion'):edit(4,p.enabled?'Active':'Désactivée',p.enabled?'on':''))+(i?exButton('upward-'+i,'Monter'):'')+edit(5,'Supprimer'))+'</article>'
  }).join('')
  z+=exButton('add','+ Ajouter une règle','',x.programs.length>=X.programOpen(x))
  z+=exHint('Six emplacements de base à débloquer au fil des chapitres, deux de plus avec Récursion.')+'<h2>Profils</h2>'+exHint('Les profils mémorisent les automatismes industriels, les règles et les priorités. Enregistrer remplace le profil choisi.')
  z+=[0,1,2].map(i=>row('Profil '+(i+1),exButton('save-'+i,'Enregistrer')+' '+exButton('load-'+i,'Appliquer','',!x.presets[i]))).join('')
 }
 return '<div id="pane" class="expanel">'+z+'</div>'
}
function refreshExpansion(){
 const x=s.expansion,a=window.Annales[X.era(x)],r=X.rates(s),names=X.resources(x),spec=x.spec
 const put=(k,v)=>txt('ex'+k,v),button=k=>$('[data-act="ex-'+k+'"]')
 const enable=(k,v)=>{const b=button(k);if(b)b.disabled=!v}
 txt('legend',a.title+'　/　'+fmt(x.shipped)+' unités')
 txt('era','Galaxie '+(X.galaxy(x)+1)+'　/　Expansion')
 const d=X.deficits(s),k=d.indexOf(Math.max(...d))
 put('tip',X.cleared(x)===3?'Les trois chantiers sont prêts. Choisis la suite dans Ateliers.':s.core.paused?'Automates suspendus. La production continue.':x.active<0?'Choisis un chantier ou active Investir et Expédier dans Automates.':!x.auto[1]?'Touche le chantier en cours pour livrer les stocks.':'Livraisons automatiques · priorité suggérée pour '+names[k].toLowerCase()+'.')
 if(!exPage){
  put('cap','Niv. max '+X.cap(x))
  const maxed=x.lvl.every(n=>n===X.cap(x))
  for(let i=0;i<4;i++){
   const max=x.lvl[i]>=X.cap(x)
   put('lv'+i,x.lvl[i]);put('bin'+i,fmt(x.bin[i]));put('rate'+i,'+'+fmt(r.net[i])+'/s')
   put('buy'+i,max?'Maximum':'+1 · '+fmt(X.price(x,i)))
   enable('up-'+i,!max&&x.bin[i]>=X.price(x,i))
   button('focus-'+i)?.classList.toggle('on',x.focus===i)
  }
  enable('batch',!maxed&&x.lvl.some((n,i)=>n<X.cap(x)&&x.bin[i]>=X.price(x,i)))
  enable('pulse',!x.pulse&&s.core.bank>=X.impulseCost(x))
  put('pulse',x.pulse?'Impulsion · '+x.pulse+' s':'Impulsion · '+Math.floor(s.core.bank)+' / '+X.impulseCost(x)+' s')
  for(let j=0;j<3;j++){
   const pct=Math.min(100,X.progress(x,j)*100),done=X.done(x,j),live=x.active===j
   put('progress'+j,done?'✓':live?Math.floor(pct)+' %':x.active>=0?'Ensuite':'Livrer →')
   if(id('exBar'+j))id('exBar'+j).style.width=pct+'%'
   put('order'+j,done?exGifts[(j+x.rotation)%3]:!live&&x.active>=0?'Bonus · '+exGifts[(j+x.rotation)%3]:names.map((t,i)=>exIcons[i]+' '+fmt(X.need(x,j,i))).join('　'))
   enable('send-'+j,!done&&(live||x.active===-1)&&x.bin.some((v,i)=>v>0&&X.need(x,j,i)>0))
  }
  put('recipe',names[2]+' consomme '+fmt(r.fee[0])+' × '+names[0]+' et '+fmt(r.fee[1])+' × '+names[1]+'. '+names[3]+' consomme '+fmt(r.fee[2])+' × '+names[2]+' et '+fmt(r.fee[3])+' × '+names[1]+'. Une part de chaque flux reste disponible pour tes chantiers.')
 }
 if(exPage===1){
  const v=fmt(spec.reserve)
  put('spec',['8 remorqueurs',v+' scories',v+' %'+(spec.hot?' · repli':''),Math.floor(spec.reserve)+' familles',Math.floor(spec.reserve)+' volumes',names[spec.from]+' → '+names[spec.to],v+' en réserve · '+spec.charge+' s',sum(spec.allocation)+' voix'][X.era(x)])
  X.multipliers(x).forEach((m,i)=>put('mult'+i,'× '+fmt(m)))
 }
 if(exPage===2){enable('relay',x.points>=5);put('credits',x.points+' crédits');x.research.forEach((v,i)=>enable('invest-'+i,v<12&&x.points>=1+Math.floor(v/3)))}
 if(exPage===3){put('count',fmt(sum(x.counts))+' actions');x.counts.forEach((v,i)=>put('run'+i,fmt(v)))}
 if(exPage===4)x.programs.forEach((p,i)=>put('fires'+i,fmt(p.runs)+' actions'))
}
