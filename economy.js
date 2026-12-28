'use strict';
const rigs = [
  ['Voile solaire', 12, 1, 'M-17 2L8 -14L13 7L-10 14Z M-17 2L13 7M8 -14L-10 14M-12 -1L10 3M-4 -5L-2 12M-8 15L-15 18M14 -8L17 -11'],
  ['Satellite', 85, 6, 'M-5 -6H5V6H-5ZM-16 -9H-8V9H-16ZM8 -9H16V9H8ZM-16 0H-5M5 0H16M0 6V12M-6 10Q0 19 6 10M0 -6V-14M-4 -14H4'],
  ['Prisme orbital', 850, 48, 'M0 -17L16 10L0 16L-16 10ZM0 -17V16M-16 10L0 5L16 10M-8 -3L0 -6L8 -3M-11 0L-19 -3M11 0L19 -3'],
  ['Forge ionique', 9400, 490, 'M0 -17L15 -8V9L0 17L-15 9V-8ZM0 -9L8 -4V5L0 9L-8 5V-4ZM0 -9V-17M8 5L15 9M-8 5L-15 9M-3 -1H3V2H-3Z'],
  ['Anneau de flux', 130000, 5350, 'M-17 7C-24 -6 14 -21 17 -8C24 7 -14 22 -17 7ZM-17 7L-14 12C-6 21 24 6 17 -8M-10 4C-14 -1 9 -12 11 -6C15 -1 -7 10 -10 4ZM0 -9V-18M0 9V18'],
  ['Cœur de Dyson', 1900000, 65000, 'M0 -17L14 -9V9L0 17L-14 9V-9ZM-14 -9L14 9M14 -9L-14 9M0 -17V17M-14 -9L0 17L14 -9ZM-14 9L0 -17L14 9Z']
];
const phases=[
  ['Amorçage', 100, 'Capter le premier rayon'],
  ['Constellation', 1450, 'Tisser un réseau de satellites'],
  ['Réfraction', 18000, 'Canaliser la couronne'],
  ['Fusion', 285000, 'Fondre les arcs porteurs'],
  ['Ceinture', 5200000, 'Souder les deux hémisphères'],
  ['Héliosphère', 140000000, 'Illuminer les mondes extérieurs']
];
const relics=[
  ['Ailes jumelles', 'Voiles et satellites ×4', 'La lumière rebondit une seconde fois.',0],
  ['Photosynthèse','Toutes les machines ×1,5','Les collecteurs réparent leurs cellules.',4],
  ['Marché noir','Coût des machines −30 %','Des pièces échangées sous le manteau.',3],
  ['Conduction','Impulsions ×2,5','La coque devient une antenne géante.',2],
  ['Essaim','Production ×1,18 par type actif','Chaque famille alimente ses voisines.',1],
  ['Résonance','Premier exemplaire gratuit','Du métal ensemencé par les étoiles.',5],
  ['Cryogénie','Surchauffe limitée à 1 seconde','La glace cométaire absorbe les pics.',4],
  ['Équilibre','Seuils de rendement tous les 7 achats','Des chaînes plus courtes et plus rapides.',0],
  ['Amas dense','Production ×1,18 par série complète','Les séries de chaque machine se cumulent.',3],
  ['Héritage','+3 éclats à la prochaine renaissance','Quelques graines pour la prochaine étoile.',5],
  ['Recyclage','Restitue 20 % du coût des étapes','Les étages de fusée regagnent la forge.',2],
  ['Grand prisme','Prismes et forges ×3','Le plasma bleu double la réfraction.',2],
  ['Marée vive','Production ×2 si chaleur ≥ 40 %','Les marées attisent le plasma.',4],
  ['Réverbération','Anneaux et cœurs ×2,5','Les dernières structures jouent en écho.',5],
  ['Périhélie','Impulsions ×4 et chaleur ×1,5','Frôler la surface du soleil a un prix.',1],
];
const anomalies=[
  ['Les naufragés d’Io','Une flottille en détresse dérive dans la couronne.','Accueillir les pilotes','Production +25 % pour ce cycle','Récupérer les soutes','Recevoir 30 % du coût de cette étape'],
  ['Éruption blanche','Le vent solaire menace de déchirer les voiles.','Renforcer la coque','Chaleur par impulsion −25 %','Ouvrir les vannes','Impulsions +80 % et chaleur +20 %'],
  ['Le dernier signal','Une brève transmission traverse le vide.','Déchiffrer le signal','+2 éclats à la renaissance','Détourner le faisceau','Production +35 % pour ce cycle'],
  ['La faille de verre','Un miroir instable peut se briser à tout instant.','Démonter le miroir','Recevoir 25 % du coût de cette étape','Tenter la fusion','60 % de chance de doubler la production']
];
const talents=[
  ['Optique','+30 % de production par rang'],
  ['Balistique','+40 % par impulsion par rang'],
  ['Amorce','+3 voiles au départ par rang'],
  ['Thermique','+10 % de refroidissement par rang']
];
function fresh(old = {}){
  const rank = old.rank || [0,0,0,0];
  return {version:1, money:0, total:0, counts:[rank[2]*3,0,0,0,0,0], phase:0, heat:0, vent:0, cooldown:0,
    relic:[], choices:[], pending:'', rank, shards:old.shards||0, bonus:0, cycles:(old.cycles||0)+1,
    wins:old.wins||0, best:old.best||0, elapsed:0, timer:0, prod:1, tap:1, friction:1, event:-1, seen:[],
    active:!!old.active, sound:old.sound??true, savedAt:Date.now(), difficulty:old.difficulty||0,
    reroll:1, purchase:0, used:0};
}
const has=(s,id)=>s.relic.includes(id);
const threshold=s=>has(s,7)?7:10;
const series=s=>s.counts.reduce((sum,n)=>sum+Math.floor(n/threshold(s)),0);
function rate(s, i){
  return rigs[i][2]*2**Math.floor(s.counts[i]/threshold(s))
    *(has(s,0)&&i<=1?4:1)*(has(s,11)&&i>=2&&i<=3?3:1)*(has(s,13)&&i>=4?2.5:1);
}
function power(s){
  const families=s.counts.filter(Boolean).length;
  return s.prod*(1+.3*s.rank[0])*(has(s,1)?1.5:1)*(has(s,4)?1.18**families:1)
    *(has(s,8)?1.18**series(s):1)*(has(s,12)&&s.heat>=40?2:1);
}
function output(s){return s.counts.reduce((sum,n,i)=>sum+n*rate(s,i),0)*power(s)}
function pulse(s){
  return (2+output(s)*.14)*(1+.4*s.rank[1])*s.tap*(has(s,3)?2.5:1)*(has(s,14)?4:1)*(s.heat>=50?1.6:1);
}
function cost(s,i,n=s.counts[i]){
  return has(s,5)&&n===0?0:Math.ceil(rigs[i][1]*1.19**n*(has(s,2)?.7:1));
}
function goal(s){return Math.ceil(phases[s.phase][1] * (1+.45*s.difficulty))}
function earn(s,n){s.money+=n;s.total+=n}
function fire(s){
  if(s.vent>0||s.cooldown>0||s.pending)return 0;
  s.active=true;
  const n=pulse(s);earn(s,n);s.cooldown=.15;
  s.heat=Math.min(100,s.heat+8*s.friction*(has(s,14)?1.5:1));
  if(s.heat>=100)s.vent=has(s,6)?1:4;
  return n;
}
function buy(s,i,many=false){
  if(s.pending||i>s.phase||i<0)return 0;
  let n=0;
  while(s.money>=cost(s,i)&&n<1000){
    s.money-=cost(s,i);s.counts[i]++;n++;
    if(!many)break;
  }
  return n;
}
function tick(s,dt){
  if(!s.active||dt<=0||s.pending)return;
  // Bound the integration step until all thermal multipliers are gone.
  while(dt>1e-8){
    const t=Math.min(dt,s.heat>0?.05:dt,s.timer>0?s.timer:dt);
    earn(s,t*output(s));
    s.elapsed+=t;
    s.cooldown=Math.max(0,s.cooldown-t);
    s.heat=Math.max(0,s.heat-t*(s.vent>0?(has(s,6)?100:25):16*(1+.1*s.rank[3])));
    s.vent=Math.max(0,s.vent-t);
    dt-=t;
    if(s.timer>0){
      s.timer-=t;
      if(s.timer<=0){
        s.timer=0;s.pending=s.money>=goal(s)?'win':'loss';break;
      }
    }
  }
}
function drawCards(s,random=Math.random){
  let pool=relics.map((_,i)=>i).filter(i=>!has(s,i)&&!s.choices.includes(i)&&(i!==13||s.phase>=3)&&(i!==0||s.phase<4));
  s.choices=Array.from({length:3},()=>pool.splice(Math.floor(random()*pool.length),1)[0]);
}
function advance(s){
  if(s.pending||s.money<goal(s))return false;
  if(s.phase===5){s.pending='win';return true}
  s.money-=goal(s)*(has(s,10)?.8:1);
  s.phase++;s.pending='draft';drawCards(s);return true;
}
function pick(s,id){
  if(s.pending!=='draft'||!s.choices.includes(id))return;
  s.relic.push(id);s.choices=[];s.pending='';
  if(id===9)s.bonus+=3;
  if(s.phase===2||s.phase===4){
    let pool=anomalies.map((_,i)=>i).filter(i=>!s.seen.includes(i));
    s.event=pool[Math.floor(Math.random()*pool.length)];s.seen.push(s.event);s.pending='event';
  }
  if(s.phase===5)s.pending='warning';
}
function resolveEvent(s,b){
  if(s.pending!=='event')return;
  s.pending='';
  switch(s.event){
    case 0: if(b)earn(s,.3*goal(s));else s.prod*=1.25;break;
    case 1: if(b){s.tap*=1.8;s.friction*=1.2}else s.friction*=.75;break;
    case 2: if(b)s.prod*=1.35;else s.bonus+=2;break;
    case 3: if(!b)earn(s,.25*goal(s));else if(Math.random()<.6){s.prod*=2;return 'Fusion réussie · Production ×2'}else return 'Le miroir se brise · Aucun bonus';break;
  }
}
function reward(s){return s.phase+s.bonus+(s.pending==='win'?6+2*s.difficulty:0)}
function prestige(s){
  if(!reward(s))return s;
  s.shards+=reward(s);
  s.best=Math.max(s.best,s.phase+(s.pending==='win'?1:0));
  if(s.pending==='win')s.wins++;
  let next=fresh(s);
  next.pending='lab';return next;
}
