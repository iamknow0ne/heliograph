'use strict';
// All quantities live in the run. Only memory crosses the boundary between skies.
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
const sum=a=>a.reduce((x,y)=>x+y,0);
const names=['grain','lecture','crédit','plaque','monde'];
const symbols=['ϟ','∿','¤','⬡','✦'];
const chapters=[
 ['Le point','Tendre un fil','Un éclat. Puis exactement le même, au même endroit.',85,0,0,0,0],
 ['Le fil','Trianguler la source','Le fil vibre. À son autre extrémité, quelque chose tire aussi.',3300,0,0,0,0],
 ['La distance','Traduire les intervalles','Une seconde entre deux éclats ici. Quatorze ans là-bas.',240000,52,0,0,0],
 ['La ville de nuit','Rallumer le quai','Ce que tu prenais pour du bruit était une ville. Elle achète tes excédents de lumière.',4e7,180,90,0,0],
 ['La ceinture','Souder les deux arcs','Les ouvriers gravent un nom sur chaque plaque. Le tien revient souvent.',9e9,510,260,55,0],
 ['La chambre ardente','Fermer la sphère','Les continents connaissent le jour. Au centre, les astronomes ont perdu le ciel.',8e12,1400,800,195,0],
 ['Les autres soleils','Passer la frontière','Tu faisais écran. En détournant les miroirs tu découvres sept autres feux.',2.6e16,3900,2100,560,12],
 ['La mer de phares','Suivre la réponse','Chaque phare en réveille un autre. À présent la ville de nuit est un point sur ta carte.',4e20,10000,5800,1500,1800],
 ['La première seconde','Renvoyer le signal','La réponse porte ton empreinte. Tu la reconnais, c’est le tout premier grain.',1e25,26000,16000,4100,2e6]
];
const machines=[
 ['Voile',8,1],['Relais',160,12],['Lentille',8800,330],['Centrale',6e5,18000],
 ['Fonderie',1.2e8,3e6],['Anneau',5e10,1.1e9],['Arche',8e13,1.6e12],['Constellation',4e17,8e15],['Filament',2e22,3e20]
];
const labs=[
 ['Ajustage',2,14,'Double chaque impulsion.'],
 ['Interféromètre',2,28,'Les capteurs lisent deux fois plus de données.'],
 ['Séquençage',2,44,'Une série double la production tous les 7 achats au lieu de 10.'],
 ['Fret nocturne',3,80,'Chaque vente à la ville rapporte 70 % de plus.'],
 ['Mandataire',3,115,'Autorise les achats automatiques sous plafond.'],
 ['Laminage',4,180,'La forge tire deux fois plus de plaques des mêmes crédits.'],
 ['Échangeur',4,250,'Réduit de moitié la chaleur des impulsions.'],
 ['Ciel partagé',5,415,'Les habitants éclairés renforcent la puissance des machines.'],
 ['Récupération',5,630,'Les passages coûtent 25 % de ressources en moins.'],
 ['Semis',6,900,'Chaque arche livrée emmène aussi une pépinière.'],
 ['Routes libres',6,1300,'Chaque destination distincte renforce tous les capteurs de 35 %.'],
 ['Synchronie',7,2900,'Les mondes multiplient aussi les lectures, ventes et plaques.'],
 ['Veille',7,3800,'Les balises protègent deux fois mieux les traversées.'],
 ['Gravure',8,7200,'La prochaine mémoire reçoit huit éclats supplémentaires.']
];
const perks=[
 ['Vent arrière','Les machines coûtent 25 % de moins.'],['Éclat double','Impulsions ×3.'],['Faisceau étroit','Rendement ×2,4 quand la part conservée atteint 60 %.'],
 ['Chœur','Chaque famille avec 5 unités renforce le flux de 20 %.'],['Hublot','Les expériences reviennent deux fois plus vite.'],['Verre froid','La surchauffe ne dure qu’une seconde.'],
 ['Déphasage','Lectures ×2 si au moins 30 % du flux va à l’écoute.'],['Garde de nuit','Le flux est doublé après 12 s sans impulsion.'],['Archive','Trois éclats en plus à la renaissance.'],
 ['Marée','Chaque vente rapporte le double au tarif populaire.'],['Parallaxe','Une impulsion au-dessus de 50 % de chaleur rapporte cinq fois plus.'],['Convoi','Les expéditions transportent le triple de foyers.'],
 ['Reflet','Après une expérience réussie, le flux triple pendant 90 secondes.'],['Écume','Dès 10 unités, chaque famille triple sa propre puissance.'],['Transfert','Les passages rendent 40 % des grains dépensés.']
];
const memory=[
 ['Verre','Machines +25 %'],['Étincelle','Impulsions +40 %'],['Dérive','Une voile de départ'],['Sillage','Ressources secondaires +20 %'],['Boussole','Un nouveau tirage par cycle']
];
const trials=[
 ['Passage',1,'Déclenche le capteur au passage de la lune.',0],
 ['Résonance',2,'Retrouve la fréquence et la phase du signal.',1],
 ['Balises',2,'Rejoue une séquence de lumière.',0],
 ['Périscope',3,'Guide un rayon de miroir en miroir.',1],
 ['Bourse du vide',3,'Spécule sur le cours des cristaux.',2],
 ['Quart de nuit',4,'Répartis la réserve entre les quartiers.',3],
 ['Passe du Cygne',6,'Trace une route avant de manquer de carburant.',4],
 ['Ambassade muette',7,'Déduis la langue des autres phares.',4]
];
const destinations=[
 ['Ivoire','Dunes de verre','Flux ×1,65'],['Alvéole','Villes creuses','Ventes ×2'],['Hune','Observatoires','Lectures ×2'],
 ['Silex','Marées de roche','Forge ×2'],['Mue','Vaisseaux vivants','Population ×2 à chaque départ'],
 ['Averse','Feux jumeaux','Réplication accélérée'],['Orée','Sentinelles','Protection renforcée']
];
const endings=[
 ['Laisser passer la nuit','Les lampes s’éteignent une à une. Pour la première fois depuis des générations, un enfant voit la Voie lactée.','Les lectures de toutes les prochaines vies gagnent 40 %.'],
 ['Garder les fenêtres allumées','On ne voit plus les étoiles. Il en reste une dans chaque fenêtre, et plus personne ne mange dans le noir.','Tes machines gagnent 35 % sur toutes les prochaines vies.'],
 ['Renvoyer un seul grain','Un grain traverse la chambre, remonte le fil et disparaît. Très loin, quelque chose vient de commencer.','Chaque expérience réussie rapporte un éclat de plus par première victoire du cycle.']
];
const messages=[
 [1,'Le point a bougé.'],[3,'Trois éclats. Le troisième a laissé une trace.'],[6,'Du verre se forme sur la paroi.'],[14,'Les grains s’accrochent au verre.'],[40,'Un fil dépasse de la paroi.'],[400,'Il y a un rythme dans les éclats.'],[18000,'Un battement sur cinq arrive en retard.'],[2e6,'Une voix passe entre deux nombres. « Encore. »'],[3e8,'Une rue entière a demandé à voir la mer.'],[1e11,'Un ouvrier te demande combien pèse l’ombre.'],[1e15,'Le premier vaisseau n’a pas de hublots.'],[1e19,'La carte s’allume plus vite que tu ne peux la lire.'],[1e23,'Le signal ne vient pas de devant toi.']
];
function rng(s){s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;return s.seed/4294967296}
function remember(s,t){s.log.unshift([Math.floor(s.time),t]);s.log.length=Math.min(100,s.log.length)}
function begin(old={},seed=Math.floor(Math.random()*4294967296)){
 const rank=old.rank?.slice()||[0,0,0,0,0];
 const s={v:2,seed,rank,shards:old.shards||0,cycle:(old.cycle||0)+1,wins:old.wins||0,endings:old.endings?.slice()||[],
 sound:old.sound??true,record:old.record?.slice()||Array(8).fill(0),best:old.best||0,abyss:old.abyss||0,
 a:[0,0,0,0,0],total:0,counts:[rank[2],0,0,0,0,0,0,0,0],phase:0,heat:0,vent:0,since:60,taps:0,
 time:0,savedAt:Date.now(),log:[],read:0,split:[0,0,0],price:1,city:0,tech:[],relic:[],draft:[],reroll:1+rank[4],
 cooldown:Array(8).fill(0),played:Array(8).fill(0),spark:0,glow:0,bonus:0,auto:false,autoTime:0,
 routes:Array(7).fill(0),flight:null,sector:0,fleet:[4,3,3],map:0,loss:0,storm:0,
 pending:'',ending:-1,depth:0,contract:0,focused:false,flags:[],pulseMode:'',choice:[],market:rngMarket(seed)};
 return extend(s,old)
}
function rngMarket(seed){return (seed%60)}
const relic=(s,i)=>s.relic.includes(i),tech=(s,i)=>s.tech.includes(i);
const group=s=>(tech(s,2)?7:10)-(Gene.has(s,8)?2:0);
function priceOf(s,i,n=s.counts[i]){
 return Math.ceil(machines[i][1]*1.18**n*Gene.price(s,i,n)*(relic(s,0)?.75:1));
}
function quantity(s,i,bulk=1,limit=s.a[0]){
 if(i<0||i>s.phase)return [0,0]
 let n=0,cost=0;
 while(n<bulk&&s.counts[i]+n<650){
  const next=priceOf(s,i,s.counts[i]+n);
  if(cost+next>limit)break;
  n++;cost+=next
 }
 return [n,cost];
}
function buyUnit(s,i,bulk=1,budget=s.a[0]){
 if(s.pending||i>s.phase||i<0||!Number.isInteger(i))return 0;
 const [n,cost]=quantity(s,i,bulk,Math.min(s.a[0],budget));
 if(!n)return 0;
 s.a[0]-=cost;if(n>=2&&Gene.path(s,1))s.a[0]+=cost*.2;s.counts[i]+=n;
 if(!i&&!s.flags.includes('sail'))secret(s,'sail','La voile continue même quand tu retires ta main.');
 return n
}
function secret(s,k,t){if(!s.flags.includes(k)){s.flags.push(k);remember(s,t)}}
function routes(s){return s.routes.filter(Boolean).length}
const kept=s=>100-sum(s.split);
// Tenders travel for three simulated seconds, even across a save or a closed tab.
// There is one unit per early production milestone. The fleet is optional.
function tenderCount(s){return s.counts[0]||s.phase?1+Number(s.phase>=1)+Number(s.phase>=2):0}
function tenderOrder(s,ids,target){
 if(s.pending||!Number.isInteger(target)||target<0||target>Math.min(4,s.phase+1))return false
 let changed=false
 for(const i of ids){
  if(!Number.isInteger(i)||i<0||i>=tenderCount(s))continue
  const old=s.tenders?.[i]
  if(old?.target===target)continue
  s.tenders??={}
  s.tenders[i]={from:old?.target??-1,target,arrival:s.time+3}
  changed=true
 }
 return changed
}
function tenderBoost(s,k){
 if(!s.tenders)return 1
 let n=0
 for(let i=0;i<tenderCount(s);i++){
  const u=s.tenders[i]
  if(u?.target===k&&s.time>=u.arrival)n++
 }
 return 1+[0,.24,.39,.48][n]
}
function efficiency(s){
 return (s.legacy?.light||1)*(1+.06*(s.navy?.conquests||0))*tenderBoost(s,1)*Gene.raw(s)*(s.phase>=3?window.Phare.bonus(s):1)*(1+Math.min(3,(s.voyage?.stars||0)*.05))*(1+.25*s.rank[0])*(s.endings.includes(1)?1.35:1)*(s.glow>0?3:1)
 *(relic(s,2)&&kept(s)>=60?2.4:1)*(relic(s,3)?1.2**s.counts.filter(n=>n>=5).length:1)
 *(relic(s,7)&&s.since>=12?2:1)*(tech(s,7)?1+Math.log10(1+s.city)*.28:1)
 *(s.routes[0]?1.65:1)*(tech(s,10)?1+routes(s)*.35:1)*(1+sum(s.played)*.025)
 *(1+Math.log10(1+s.a[4])*.6)*(s.pulseMode==='silence'?1.5:1)
}
function machineRate(s,i){const n=s.counts[i];return machines[i][2]*2**Math.floor(n/group(s))*(relic(s,13)&&n>=10?3:1)}
function gross(s){return s.counts.reduce((x,n,i)=>x+n*machineRate(s,i),0)*efficiency(s)}
function impulse(s){
 return tenderBoost(s,0)*Gene.impulseFactor(s)*(1+gross(s)*.115)*(1+.4*s.rank[1])*(tech(s,0)?2:1)*(relic(s,1)?3:1)*
 (s.heat>=50?(relic(s,10)?5:1.55):1)*(s.pulseMode==='call'?2:1);
}
function credit(s,n){s.a[0]+=n;s.total+=n;while(s.read<messages.length&&s.total>=messages[s.read][0])remember(s,messages[s.read++][1])}
function fire(s){
 if(s.pending||s.vent>0||s.since<.148)return 0;
 const v=impulse(s);s.taps++;s.since=0;credit(s,v);
 if(s.phase>=1){
  s.heat=clamp(s.heat+(tech(s,6)?4:8),0,100);
  if(s.heat>=100){s.vent=relic(s,5)?1:4;secret(s,'heat','Du givre sur le verre. Un tir juste avant la surchauffe porte plus loin.')}
 }
 Gene.capture(s);return v
}
function allocate(s,i,n){
 if(s.phase<i+2||i<0||i>2)return;
 s.split[i]=clamp(Math.round(n/5)*5,0,80-sum(s.split)+s.split[i]);
 if(s.split[0]>=45)secret(s,'whisper','À travers le souffle, tu entends quelqu’un compter avec toi.');
 if(s.split[0]===0&&s.phase>=2)secret(s,'mute','Écoute coupée. Le récepteur n’enregistre plus de lectures.');
 if(sum(s.split)===80)secret(s,'edge','Le phare réserve toujours 20 % du flux à ses propres machines.')
}
const mkt=s=>Math.floor((s.time+s.market)/40)%3;
const weather=['Veille','Pointe','Fête'];
function flows(s){
 const raw=gross(s),stage=s.phase;
 const mult=(1+.2*s.rank[3])*(tech(s,11)?1+Math.log10(1+s.a[4])*.36:1)*(1+.03*sum(s.played));
 const depth=(1+s.depth)**1.25;
 const feed=raw?Math.pow(2.23,stage-2)*clamp((raw/machines[stage][2])**.255,0,6)*mult*depth:0;
 const [listen,trade,forge]=s.split;
 const reads=tenderBoost(s,2)*Gene.read(s)*feed*(listen/25)*(tech(s,1)?2:1)*(s.routes[2]?2:1)*(s.endings.includes(0)?1.4:1)*(relic(s,6)&&listen>=30?2:1);
 const demand=[[1.35,1,.48],[1.3,1.8,.95],[1.2,1.5,2.4]][mkt(s)][s.price];
 const income=tenderBoost(s,3)*Gene.trade(s)*(1+s.core.power[0]*.05)*feed*(trade/25)*.66*demand*(tech(s,3)?1.7:1)*(s.routes[1]?2:1)*(s.price===0&&relic(s,9)?2:1);
 const burn=feed*(forge/25)*.34;
 const efficiencyForge=tenderBoost(s,4)*Gene.forge(s)*(tech(s,5)?2:1)*(s.routes[3]?2:1);
 const replica=swarm(s);
 return {raw,net:raw*kept(s)/100,reads,income,burn,plates:burn*efficiencyForge,replica}
}
function research(s,i){
 const l=labs[i];if(!l||s.pending||tech(s,i)||s.phase<l[1]||s.a[1]<Gene.labCost(s,i))return false;
 s.a[1]-=Gene.labCost(s,i);s.tech.push(i);Gene.research(s,i);remember(s,l[0]+' achevé. '+l[3]);return true
}
function needs(s){
 let arr=chapters[s.phase].slice(3);
 if(s.depth){
  arr=chapters[s.phase].slice(3);arr[0]*=1.95**Math.min(s.depth,200);
  arr=arr.map((x,i)=>x*(s.contract===i?4:1)*(i?Math.pow(s.depth+1,1.6):1))
 }
 return arr.map(x=>Math.ceil(x*(tech(s,8)?.75:1)*(1+.15*s.abyss)))
}
function ready(s){return !s.pending&&needs(s).every((n,i)=>s.a[i]>=n)&&objectives(s).every(([n,total])=>n>=total)}
function jump(s){
 if(!ready(s))return false;
 if(s.phase===17&&!s.depth){s.pending='ending';return true}
 const need=needs(s);need.forEach((v,i)=>{if(i!==4)s.a[i]-=v});
 if(relic(s,14))credit(s,need[0]*.4);
 if(s.phase===8&&!s.depth){s.pending='crossing';return true}
 if(s.depth){
  s.depth++;s.horizon.freight=0;s.contract=(s.contract+1+Math.floor(rng(s)*4))%5;s.bonus+=2;
  s.counts[s.phase]=Math.min(650,s.counts[s.phase]+4);
  remember(s,'Décalage '+s.depth+' · Un nouveau contrat d’approvisionnement pour les colonies.');return true
 }
 s.phase++;s.horizon.deliveries=0;s.horizon.freight=0;s.best=Math.max(s.phase,s.best);s.counts[s.phase]++;
 if(s.phase===2){
  s.split[0]=25;
  if(s.voyage)remember(s,'Un relais isolé répond. Explore sa région dans Archipels.')
 }
 if(s.phase===3){s.split[0]=Math.min(50,s.split[0]);s.split[1]=20;}
 if(s.phase===4){while(sum(s.split)>65)s.split[s.split[0]>s.split[1]?0:1]-=5;s.split[2]=15;}
 window.Phare.enter(s);remember(s,chapters[s.phase][2]);
 if(s.phase>=9)s.pending='fate';
 else if(s.phase===1)s.pending='voice';
 else if(s.phase===5)s.pending='city';
 else draw(s);
 return true
}
function draw(s){
 let pool=perks.map((_,i)=>i).filter(i=>!relic(s,i)&&!s.draft.includes(i)&&
 (i!==11||s.phase>=5)&&(i!==9||s.phase>=3)&&(i!==6||s.phase>=2));
 s.draft=[];while(s.draft.length<3&&pool.length)s.draft.push(pool.splice(Math.floor(rng(s)*pool.length),1)[0]);
 s.pending='draft'
}
function select(s,id){
 if(s.pending!=='draft'||!s.draft.includes(id))return;
 s.relic.push(id);s.draft=[];s.pending='';remember(s,perks[id][0]+' · '+perks[id][1]);
 if(id===8)s.bonus+=3
}
function decision(s,n){
 if(s.pending==='voice'){
  s.pulseMode=n?'silence':'call';
  remember(s,n?'Tu laisses le fil chanter seul. Les machines gagnent 50 %.':'Tu imites le battement. Tes impulsions sont doublées.');draw(s)
 }else if(s.pending==='city'){
  if(n){s.bonus+=5;s.city*=2;remember(s,'Les lampes resteront allumées. La ville te donne cinq éclats.')}
  else{s.rankForge=true;remember(s,'Le quartier du port tombe dans le noir. La forge a doublé sa cadence.')}
  draw(s)
 }
}
function chapterEnd(s,i){
 if(s.pending!=='ending'||!endings[i])return;
 if(!s.endings.includes(i))s.endings.push(i);
 s.ending=i;s.pending='epilogue';s.wins++;remember(s,endings[i][1])
}
function beyond(s){
 if(s.pending!=='epilogue')return;
 s.pending='';s.depth=1;s.contract=Math.floor(rng(s)*5);
 remember(s,'Les colonies isolées répondent. La fabrique de phares peut maintenant leur envoyer des relais.')
}
function payout(s){return (s.horizon.shortcut?0:s.phase+Math.floor(s.phase*s.phase/6))+s.bonus+(tech(s,13)&&!s.horizon.shortcut?8:0)+(tech(s,27)?12:0)+(s.ending>=0?12+s.abyss*4:0)}
function rebirth(s){
 if(!payout(s))return s;
 const n=begin(s);n.shards+=payout(s);n.pending='lab';return n
}
function invest(s,i){
 const cost=s.rank[i]+1;if(s.pending!=='lab'||s.shards<cost||cost>12||!memory[i])return;
 s.shards-=cost;s.rank[i]++;if(i===4)s.reroll++;if(i===2)s.counts[0]=s.rank[2]
}
function launchPrice(s){return Math.ceil((Gene.climate(s,4)?.75:1)*22*(1+sum(s.routes)*.35))}
function dispatch(s,id){
 if(s.flight||s.phase<6||s.pending||!destinations[id]||s.a[3]<launchPrice(s))return false;
 s.a[3]-=launchPrice(s);
 s.flight={id,left:(14+id*2)*(Gene.has(s,17)?.5:1),amount:Math.ceil((6+sum(s.routes)*2)*(relic(s,11)?3:1)*(tech(s,9)?2:1)*(s.routes[4]?2:1))};
 return true
}
function arrive(s){
 const {id,amount}=s.flight;s.routes[id]++;s.a[4]+=amount*(Gene.origin(s,5)&&sum(s.routes)%2===0?2:1);s.flight=null;
 remember(s,'Une lumière sur '+destinations[id][0]+'. '+amount+' mondes reliés.')
}
function swarm(s){
 if(s.phase<7)return 0;
 const [scout,build,guard]=s.fleet;
 const risk=[2,4,7][Math.floor(s.time/50)%3];
 const safety=guard*(tech(s,12)?2:1)+(s.routes[6]?2:0);
 const loss=Math.max(0,risk-safety);
 return (Math.min(scout,build*1.25)*.009*(s.routes[5]?1.65:1)-loss*.005*(Gene.has(s,25)?1-.09*routes(s):1))*s.a[4];
}
function simulate(s,dt,live=false){
 if(dt<=0||s.pending||!Number.isFinite(dt))return;
 dt=Math.min(28800,dt);

 while(dt>1e-7){
  const step=Math.min(dt,1-s.core.clock,s.heat>0?.15:1,s.flight?.left??Infinity,40-(s.time+s.market)%40,50-s.time%50);
  if(step<1e-8){s.time+=1e-7;dt-=1e-7;if(s.flight?.left<1e-8)arrive(s);continue}
  const f=flows(s);
  s.since+=step;s.time+=step;
  s.heat=Math.max(0,s.heat-step*(s.vent>0?100/(relic(s,5)?1:4):Gene.origin(s,6)?24:16));
  s.vent=Math.max(0,s.vent-step);s.glow=Math.max(0,s.glow-step);
  credit(s,f.net*step);s.a[1]+=f.reads*step;s.a[2]+=f.income*step;
  s.city+=f.income*step*[1.8,1,.35][s.price];
  const fuel=Math.min(f.burn*step,s.a[2]);
  s.a[2]-=fuel;s.a[3]+=f.burn?fuel*(f.plates/f.burn)*(s.rankForge?2:1):0;
  if(s.phase>=3)runSite(s,f,step);
  if(s.flight){s.flight.left-=step;if(s.flight.left<1e-7)arrive(s)}
  if(s.phase>=7)s.a[4]=clamp(s.a[4]+f.replica*step,1,1e100);
  window.Voyage.tick(s,step);window.Phare.tick(s,step);
  if(s.auto&&!s.core.flags[2]&&!s.core.paused&&tech(s,4)){
   s.autoTime+=step;
   if(s.autoTime>=3){s.autoTime-=3;let budget=s.a[0]*.16;
    for(let i=s.phase;i>=0;i--)if(buyUnit(s,i,1,budget))break
   }
  }
  dt-=step
  if(s.legacy)window.Legacy?.tick(s,step,live)
 }
}
function gameReady(s,i){return trials[i]&&s.phase>=trials[i][1]&&s.time>=s.cooldown[i]&&!s.pending}
function collectGame(s,i,stars){
 if(!gameReady(s,i))return false;
 stars=clamp(Math.round(+stars||0),0,3);
 if(!stars){s.cooldown[i]=s.time+4;return [0,0,0]}
 const first=!s.played[i],res=trials[i][3],bonus=bonusTrial(s,i,stars);
 const value=res>=5?bonus[0]:Math.ceil(Math.max(1,needs(s)[res])*(.045+.04*stars));
 s.cooldown[i]=s.time+(relic(s,4)?35:70);
 s.record[i]=Math.max(s.record[i],stars);s.played[i]=Math.max(s.played[i],stars);
 if(res===0)credit(s,value);else if(res<5)s.a[res]+=value;
 if(first)s.bonus+=s.endings.includes(2)?2:1;
 if(relic(s,12))s.glow=90;
 remember(s,trials[i][0]+' · '+stars+' / 3. Gain de '+value+' '+symbols[res]+'.');
 return [res,value,first?(s.endings.includes(2)?2:1):0,res<5?bonus:null]
}

function canSail(s){return !s.phase&&s.endings.some(x=>x>=3)}
function resumeVoyage(s){
 if(!canSail(s)||s.pending||!s.wins)return
 catchup(s);s.phase=17;s.pending='';s.depth=1;s.ending=s.endings.find(x=>x>=3)
 s.counts.fill(18,9);s.a=chapters[17].slice(3);s.total=s.a[0]
 s.tech=labs.map((_,i)=>i);s.horizon.deliveries=projects[17].length;window.Phare.restore(s);window.Phare.enter(s)
 remember(s,'Alma a rétabli la liaison avec le convoi. Équipe les colonies isolées avec la fabrique de phares.')
}
