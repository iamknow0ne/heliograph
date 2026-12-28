'use strict';
// The voyage RNG is independent of the factory clock and of UI polling.
// An archipelago is one monetary unit. Carry the mantissa into the next
// archipelago and increase the exponent, never compute 10 ** voyageLength.
window.Voyage=(()=>{
 const worlds=[
  ['Terra',0,'Biosphère','Greffe des espèces et façonne leurs alliances.'],
  ['Caravan',0,'Caravane','Achemine les commandes entre des marchés mouvants.'],
  ['Orbits',2,'Astres masqués','Compose ton jeu de cartes et affronte les gardiens.'],
  ['Strata',5,'Sous la croûte','Sonde des filons et creuse jusqu’au cœur.'],
  ['Rover',32,'Automates','Programme des robots pour explorer les ruines.'],
  ['Envoy',64,'Ambassades','Enquête et confronte les témoignages.'],
  ['Fusion',96,'Alchimie','Fusionne la matière pour provoquer des réactions en chaîne.']
 ]
 const tribes=['Jardiniers','Pilotes','Veilleurs'], icons=['❖','◒','✧']
 const origins=['Rosée','Midi','Éclipse']
 const namesA='Nér Aur Is Cal Or Sov Naï Bos Tyr Umb Io Oza Atr Noc Sév Kir Tal Var Myr Sir Os Maï Yll Ri Sha Eri Oth Ely Pha Zén Ara Véla'.split(' ')
 const namesB='a ée an ès ia on el us ys eï aï in ène iel or al eil une ysse ide il ane oss yne ar ie rise ethe oïs oma ae eth'.split(' ')
 const sigils=[
  ['Abeille','Une station de même famille en plus pour calculer les paires.'],
  ['Marée','Chaque geste en mission produit aussi une seconde de flux.'],
  ['Phare','+1 de soutien pour une discipline jamais jouée dans cette mer.'],
  ['Ambre','+2 nacres pour chaque escale à trois étoiles.'],
  ['Lisière','Les escales risquées rapportent deux fois plus d’ondes.'],
  ['Janus','Une station qui touche deux autres familles double sa production.'],
  ['Cartographe','Les nouvelles cartes coûtent une nacre de moins.'],
  ['Sillage','Le soutien des machines se déclenche dès le premier décalage.'],
  ['Voûte','Les stations de la famille minoritaire produisent le triple.'],
  ['Couronne','+2 nacres à chaque victoire sans soutien.'],
  ['Mue','Les plans de station de ta famille d’origine valent une étoile de plus.'],
  ['Lichen','Chaque famille présente multiplie le flux par 1,4.']
 ]
 const tides=['Les serres respirent','Le grand convoi','La nuit des vigies','Le désert blanc','Les deux rives','Les courants contraires']
 const tidesDesc=['Stations des Jardiniers ×3','Stations des Pilotes ×3','Stations des Veilleurs ×3','Récolte à chaque geste ×2, flux passif divisé par deux','Voisins de familles différentes ×2 par contact','Une escale sans soutien rapporte deux nacres de plus']
 const chaptersAt=[
 [0,'Une mer au dos du ciel','Une main retire la vitre. Les grains sont des hublots. Choisis une route, puis installe une station après chaque escale.'],
 [1,'Le métier à lumière','Les stations créent des ondes pendant ton absence et quand tu joues. Dépense-les à bord pour équiper ta prochaine mission.'],
 [2,'Les astres masqués','Des gardiens proposent un duel. Leur jeu se construit à mesure que tu avances.'],
 [3,'Le pavillon','Un appel demande asile. Les décisions de bord infléchissent la réputation et les routes futures.'],
 [5,'La première faille','Le silence sous tes pieds est creux. Les sondeurs ouvrent une voie souterraine.'],
 [7,'La jointure','Après la huitième station, relie les îles en une seule constellation. Le tracé détermine ton héritage.'],
 [8,'Les marées','Chaque mer impose sa propre loi. Le ciel garde la trace de ton premier dessin.'],
 [12,'Les trois maisons','Tes alliés prêts à te suivre prêtent leurs équipages. À quatre voix, leur soutien devient permanent sur leurs routes.'],
 [16,'Le pari de verre','Tu peux t’engager sur un score avant le départ. La maison mise contre toi.'],
 [24,'Les compagnons','Recrute à bord. Forme deux spécialistes puis choisis qui voyage et qui enseigne.'],
 [32,'Le sommeil des machines','Sous chaque ville, des automates attendent ton premier programme.'],
 [40,'Les dettes de la nuit','Emprunte pour équiper ton navire. Les prêteurs prennent ensuite leur part sur chaque station.'],
 [48,'La mer inversée','Tu peux retourner une station pour changer sa famille. Redessine des voisinages entiers.'],
 [56,'Les chimères','Embarque pour deux mondes de suite sous un seul pavillon. La première note arme la seconde expédition.'],
 [64,'Une chambre sans fenêtres','Les ambassadeurs ont chacun leur vérité. Il faut désormais enquêter.'],
 [72,'La chambre de résonance','Accorde deux reliques pour créer un soutien lié à la famille d’une route.'],
 [80,'Les chemins de contrebande','Tu peux désormais choisir ta discipline en payant le passage aux passeurs.'],
 [88,'Le voilier immobile','Chaque station peut quitter la mer et devenir une voile qui renforce les expéditions suivantes.'],
 [96,'La soupe des soleils','Les alchimistes ont trouvé comment faire tenir deux soleils dans une main.'],
 [104,'La relève','Les capitaines peuvent céder une partie de leur savoir à un autre équipage.'],
 [112,'Le double fond','Conserve une station dans la cale pour la déployer à nouveau de l’autre côté.'],
 [120,'Les voix empruntées','Renonce à la faveur d’une maison pour en faire une alliée ailleurs.'],
 [128,'Le miroir','Tu reconnais la main. Elle a vieilli. À la prochaine jointure, tu pourras choisir la loi de la mer suivante.'],
 [144,'L’autre rive','Trois voix peuvent désormais former une seule constellation en diagonale.'],
 [159,'Le premier grain','Sous la lentille, les mers réunies forment un point. Une seconde lumière naît à côté. Après la jointure, choisis le ciel qui va les contenir.']
 ]
 function mix(x){x=Math.imul(x^x>>>16,0x7feb352d);x=Math.imul(x^x>>>15,0x846ca68b);return (x^x>>>16)>>>0}
 const code=(v,k)=>mix(v.path+Math.imul(v.n+1,2891336453)+Math.imul(k+7,805459861)+v.reroll*4327)
 const name=k=>namesA[k%32]+namesB[(k>>>5)%32]
 const sea=v=>Math.floor(v.n/8)
 const free=s=>s.phase===17&&s.depth>0
 const limit=s=>free(s)?Infinity:s.phase<2?0:1+Math.floor((s.phase-2)/3)
 const has=(v,k)=>v.items.includes(k)
 const moduleFor=k=>window[worlds[k][0]]
 function init(s,old){
  if(s.voyage)return
  const seed=mix(s.seed)
  s.voyage={seed,path:seed,n:0,origin:seed%3,money:0,pearls:3,renown:[0,0,0],board:Array(8).fill(null),tide:-1,items:[],stars:0,
   reroll:0,gear:0,drive:0,bet:0,job:null,prize:null,log:[],counts:worlds.map(()=>0),mode:0,ritual:null,answered:false,seen:[],vow:null,lumens:0,beacons:[0,0,0],won:0,treasury:0,record:Math.max(old?.voyage?.record||0,old?.voyage?.n||0),
   crew:[],active:0,debt:0,dual:false,chord:-1,wing:0,hold:null,law:0,steps:0,starsBest:worlds.map(()=>0)}
 }
 function kinds(v){return worlds.map((_,k)=>k).filter(k=>v.n>=worlds[k][1])}
 function routesFor(v){
  const pool=kinds(v),r=[]
  const fresh=pool.find(k=>worlds[k][1]===v.n&&v.n>=2)
  if(fresh!==undefined)r.push(pool.splice(pool.indexOf(fresh),1)[0])
  while(pool.length&&r.length<3)r.push(pool.splice(code(v,15+r.length)%pool.length,1)[0])
  return r.map((k,i)=>route(v,k,i))
 }
 function route(v,k,i){
  const seed=code(v,i*39+k+1),f=(seed>>>9)%3,risk=v.n>=4&&i===2?1:0
  const d=Math.min(9,Math.floor((v.n-worlds[k][1])/(k>=4?7:12))+risk+(v.law===2?1:0))
  return {seed,k,f,d,risk,name:name(seed)}
 }
 function boost(s,r){
  const v=s.voyage,cap=v.crew[v.active]
  return Math.min(3, v.gear + (r.f===v.origin?1:0) + (v.n>=12&&v.renown[r.f]>=4?1:0)+
   (has(v,2)&&!v.seen.includes(r.k)?1:0)+(s.depth>=(has(v,7)?1:4)&&s.phase===17&&s.contract%3===r.f?1:0)+
   (cap?.k===r.k?1+(cap.xp>=4):0)+(v.chord===r.f?1:0)+(v.wing===r.f+1?1:0))
 }
 const neighbors=i=>[i^4,...(i%4?[i-1]:[]),...(i%4<3?[i+1]:[])]
 function output(v,i){
  const x=v.board[i];if(!x)return 0
  const adj=neighbors(i).map(j=>v.board[j]?.f).filter(a=>a!=null)
  const allies=adj.filter(k=>k===x.f).length,other=adj.length-allies
  let base=(x.stars+1)*(1+allies+(has(v,0)?1:0))*(x.f===v.tide?3:1)
  if(v.tide===4)base*=2**other
  if(has(v,5)&&new Set(adj.filter(a=>a!==x.f)).size===2)base*=2
  if(has(v,8)&&v.renown[x.f]===Math.min(...v.renown))base*=3
  return base
 }
 function rate(s){
  const v=s.voyage
  let x=1
  for(let i=0;i<8;i++)x+=output(v,i)
  return x*window.Phare.waveBoost(s)*(1+.25*v.beacons[0])*(1+s.tech.length*.02+Math.min(s.depth,20)*.05+sum(s.played)*.01)*1.8**v.drive*
   (has(v,11)?1.4**new Set(v.board.filter(Boolean).map(x=>x.f)).size:1)*(v.tide===3?.5:1)*(v.law===1?2:1)
 }
 function tick(s,dt){
  if(s.phase>=2)s.voyage.money=Math.min(1e40,s.voyage.money+rate(s)*dt)
 }
 function prices(v){return [60*4**v.gear,120*3**v.drive,Math.max(1,2+v.reroll-Number(has(v,6)))]}
 const event=v=>v.n%8===3||v.n%8===6
 const choice=v=>[code(v,61)%3,(code(v,61)+1+code(v,62)%2)%3]
 const blueprints=['Lentille · +25 % de flux par rang','Calendrier · +1 nacre par rang à la jointure','Diapason · +1 point par rang à la jointure']
 const vows=[
 ['La traversée nue','Escales sans soutien',3],
 ['Les sept voix','Étoiles de mission',20],
 ['Le passeport','Disciplines différentes',4],
 ['Feu de Saint-Elme','Escales risquées',3],
 ['Les lueurs jumelles','Paires voisines de même maison',4],
 ['L’archiviste','Niveaux de turbine',7],
 ['Le phare liquide','Ondes envoyées au phare',500000],
 ['Un monde entier','Stations de la même maison',4]
 ]
 const proposals=v=>[0,1,2].map(i=>(code(v,99)+i*3)%8)
 function progress(v){
  const o=v.vow
  if(!o)return 0
  if(o.id===2)return new Set(v.seen).size
  if(o.id===4)return v.board.reduce((n,x,i)=>n+(x?neighbors(i).filter(j=>j>i&&v.board[j]?.f===x.f).length:0),0)
  if(o.id===5)return v.drive
  if(o.id===6)return v.treasury
  if(o.id===7)return Math.max(...[0,1,2].map(f=>v.board.filter(x=>x?.f===f).length))
  return o.count
 }
 function start(s,r,b=boost(s,r)){
  const v=s.voyage
  v.job={r,b,state:moduleFor(r.k).create(r.seed,r.d,b),actions:0}
  v.gear=0
 }
 function solve(s,command){
  const v=s.voyage,j=v.job
  if(!j)return false
  const {r,state}=j,mod=moduleFor(r.k)
  if(!mod.act(state,command))return false
  j.actions++;v.steps++;tick(s,(has(v,1)?2:1)*(v.tide===3?4:1))
  const star=mod.score(state)
  if(!star)return true
  v.counts[r.k]++;v.starsBest[r.k]=Math.max(v.starsBest[r.k],star);v.seen.push(r.k)
  const cap=v.crew[v.active]
  if(cap&&cap.k===r.k)cap.xp++
  if(v.dual&&!v.first){
   v.first={...r,star};const next=routesFor(v).find(x=>x.k!==r.k)
   start(s,next,star);return true
  }
  const stars=v.first?Math.ceil((v.first.star+star)/2):star
  if(v.vow)v.vow.count+=[Number(!j.b),stars,0,r.risk,0,0,0,0][v.vow.id]
  const wager=v.bet&&stars>=v.bet?v.bet===3?8:4:0
  const amount=stars+r.risk+wager+(stars===3&&has(v,3)?2:0)+(!j.b?(has(v,9)?2:0)+(v.tide===5?2:0):0)+(v.dual?5:0)+(v.law===2?1:0)
  const paid=Math.min(v.debt,Math.ceil(amount/2))
  v.debt-=paid;v.pearls+=amount-paid
  const waves=(60+stars*45)*(r.risk?has(v,4)?4:2:1)*rate(s)
  v.money+=waves;v.stars+=stars;s.bonus+=stars
  v.prize={...r,stars:stars+Number(has(v,10)&&r.f===v.origin),earned:stars,paid,amount:amount-paid,waves,wager}
  v.job=null;v.first=null;v.dual=false;v.bet=0
  if(s.phase>=3){deposit(s,0,stars*6);deposit(s,1,stars*4)}
  remember(s,r.name+' · Les '+tribes[r.f]+' ont dressé une nouvelle carte. '+stars+' ★')
  return true
 }
 const relics=v=>Array.from({length:3},(_,i)=>(code(v,81)%sigils.length+i*5)%sigils.length)
 const crewOffers=v=>[0,1,2].map(i=>kinds(v)[(code(v,83)+i)%kinds(v).length])
 const ready=v=>!v.job&&!v.prize&&!v.ritual&&(!event(v)||v.answered)
 function edge(v,i){
  const a=v.ritual,path=a.path,prev=path.at(-1),x=v.board[i]
  let pts=0
  if(x.f===a.target[path.length])pts+=3
  if(prev!=null){
   if(neighbors(prev).includes(i))pts+=2
   if(x.f!==v.board[prev].f)pts++
   if(v.n>=144&&path.length>1&&new Set([x.f,v.board[prev].f,v.board[path.at(-2)].f]).size===3)pts+=2
  }
  return pts
 }
 function settle(s,i){
  const v=s.voyage,x=v.prize
  v.board[i]={f:x.f,stars:x.stars,name:x.name}
  v.renown[x.f]++;v.path=mix(v.path^x.seed^Math.imul(i+1,1789));v.prize=null
  v.log.unshift([x.name,x.k,x.earned]);v.log.length=Math.min(16,v.log.length)
  v.n++;v.answered=false;
  if(free(s)){s.core.stock[0]+=12*x.earned;s.core.stock[1]+=5*x.earned}v.reroll=0;v.wing=0
  if(v.n%8===0){
   const target=v.board.map(x=>x.f)
   for(let j=7;j;j--){const k=code(v,97+j)%(j+1);[target[k],target[j]]=[target[j],target[k]]}
   const success=v.vow&&progress(v)>=vows[v.vow.id][2]
   if(success){v.won++;v.lumens+=2}
   v.ritual={success,path:[],target,pts:v.beacons[2],newTide:code(v,43)%6,newLaw:v.law}
  }
 }
 function closeSea(s,i){
  const v=s.voyage,t=v.ritual,grab=relics(v)[i]
  v.vow=null;v.treasury=0
  const gain=v.beacons[1]+Math.floor(t.pts/4)+Number(has(v,grab))*4
  if(!has(v,grab)){v.items.push(grab);if(v.items.length>5)v.items.shift()}
  v.pearls+=gain;v.path=mix(v.path^code(v,i+8)^t.pts);v.tide=t.newTide;v.law=t.newLaw
  v.renown=v.renown.map(x=>Math.floor(x*.5));v.board.fill(null);v.ritual=null;v.drive=0;v.money=Math.min(5000,v.money/100);v.seen=[];v.chord=-1
  remember(s,'Mer '+sea(v)+' · '+t.pts+' points de jointure. '+sigils[grab][0]+' rejoint le bord.')
 }
 function act(s,c){
  if(s.pending||s.phase<2)return false
  const v=s.voyage,[a,z]=c.split('-'),i=Number(z),t=v.ritual
  const valid=n=>Number.isInteger(i)&&i>=0&&i<n
  if(a==='withdraw'&&v.job){
   v.job=null;v.bet=0;v.dual=false;v.first=null;v.wing=0;v.path=mix(v.path+437);return true
  }
  if(a==='move'&&v.job)return solve(s,c.slice(5))
  if(t){
   if(a==='link'&&valid(8)&&!t.path.includes(i)){t.pts+=edge(v,i);t.path.push(i)}
   else if(a==='undo'&&t.path.length){const j=t.path.pop();t.pts-=edge(v,j)}
   else if(a==='tide'&&v.n>=128&&valid(6))t.newTide=i
   else if(a==='law'&&v.n%160===0&&valid(3))t.newLaw=i
   else if(a==='take'&&valid(3)&&t.path.length===8)closeSea(s,i)
   else return false
   return true
  }
  if(v.prize&&a==='place'&&valid(8)&&!v.board[i]){settle(s,i);return true}
  if(v.n>=limit(s)||v.job||v.prize)return false
  if(!ready(v)){
   if(a!=='answer'||!valid(2))return false
   v.renown[choice(v)[i]]+=2
   if(i===0)v.pearls+=3
   else {v.gear=Math.min(3,v.gear+2);v.money+=rate(s)*100}
   v.path=mix(v.path+37+i);v.answered=true;return true
  }
  const [g,d,p]=prices(v)
  if(a==='vow'&&v.n>=8&&v.n%8===0&&!v.vow&&valid(3)){v.vow={id:proposals(v)[i],count:0}}
  else if(a==='beacon'&&valid(3)&&v.lumens>=v.beacons[i]+1){v.lumens-=v.beacons[i]+1;v.beacons[i]++}
  else if(a==='light'&&v.n>=8&&v.money>=1){v.treasury+=v.money;v.money=0}
  else if(a==='sail'&&valid(routesFor(v).length))start(s,routesFor(v)[i])
  else if(a==='smuggle'&&v.n>=80&&kinds(v).includes(i)&&v.pearls>=4){v.pearls-=4;start(s,route(v,i,5))}
  else if(a==='gear'&&v.money>=g&&v.gear<3){v.money-=g;v.gear++}
  else if(a==='drive'&&v.money>=d&&v.drive<10){v.money-=d;v.drive++}
  else if(a==='reroll'&&v.pearls>=p){v.pearls-=p;v.reroll++}
  else if(a==='bet'&&v.n>=16&&!v.bet&&v.pearls>=2&&[2,3].includes(i)){v.pearls-=2;v.bet=i}
  else if(a==='hire'&&v.n>=24&&v.pearls>=5&&valid(3)){
   const k=crewOffers(v)[i];if(v.crew.some(c=>c.k===k))return false
   v.pearls-=5
   const c={k,xp:0}
   if(v.crew.length===2)v.crew[v.active]=c
   else v.active=v.crew.push(c)-1
  }
  else if(a==='lead'&&valid(v.crew.length))v.active=i
  else if(a==='loan'&&v.n>=40&&!v.debt){v.debt=12;v.pearls+=9}
  else if(a==='flip'&&v.n>=48&&valid(8)&&v.board[i]&&v.pearls>=1){v.pearls--;v.board[i].f=(v.board[i].f+1)%3}
  else if(a==='dual'&&v.n>=56)v.dual=!v.dual
  else if(a==='chord'&&v.n>=72&&valid(v.items.length)&&v.items.length>=2&&v.pearls>=2){v.pearls-=2;v.chord=(v.items[i]+v.items[(i+1)%v.items.length])%3}
  else if(a==='wing'&&v.n>=88&&valid(8)&&v.board[i]?.stars>1&&!v.wing){v.wing=v.board[i].f+1;v.board[i].stars--}
  else if(a==='train'&&v.n>=104&&v.crew.length===2&&v.crew[v.active].xp>=2){v.crew[v.active].xp-=2;v.crew[1-v.active].xp+=2}
  else if(a==='hold'&&v.n>=112&&valid(8)&&v.board[i]&&!v.hold&&v.pearls>=4){v.hold={...v.board[i]};v.pearls-=4}
  else if(a==='clone'&&v.n>=112&&valid(8)&&v.board[i]&&v.hold){v.board[i]=v.hold;v.hold=null}
  else if(a==='swap'&&v.n>=120&&valid(3)&&v.renown[i]>=3){v.renown[i]-=3;v.renown[(i+1)%3]+=3}
  else return false
  return true
 }
 return {init,tick,act,rate,output,worlds,tribes,origins,icons,tides,tidesDesc,sigils,chaptersAt,kinds,routesFor,moduleFor,sea,limit,boost,prices,event,choice,proposals,vows,progress,blueprints,ready,relics,edge,crewOffers,name,code,free}
})()
