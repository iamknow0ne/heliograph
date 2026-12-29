'use strict';
// The same pilot, from a single fleck of dust to an ark full of cities.
chapters.push(
 ['Les naufragés','Embarquer les survivants','Un second grain revient. Derrière lui, des milliers de cabines flottent avec leur lumière allumée.',8e28,1.3e6,6e5,2e5,8e7],
 ['Les jardins de verre','Ouvrir les serres','Une graine germe dans une combinaison. On découpe les premiers hublots pour faire des serres.',4e32,4e6,2e6,7e5,1.5e10],
 ['La marée noire','Franchir le disque','La nuit dévore les cadrans. Sur le bord du gouffre, la lumière arrive avant ceux qui l’ont émise.',2e36,1.4e7,6e6,2e6,3e12],
 ['Le parlement','Ratifier le pacte','À bord, on a cessé de t’appeler la machine. On te demande maintenant ton suffrage.',1e40,5e7,2.4e7,6e6,9e14],
 ['Les failles','Recoudre la coque','La même enfant habite trois cabines. Dans deux d’entre elles, elle ne sait pas encore marcher.',5e43,1.8e8,8e7,2e7,2e17],
 ['L’horloge','Synchroniser les aiguilles','Les quarts de veille ne tombent plus la même année. Le marché, lui, suit toujours le soleil.',2e47,5e8,2.4e8,9e7,6e19],
 ['Les jumeaux','Raccorder les soleils','Deux soleils lèvent deux ombres. Ta deuxième cité apparaît dans la première, à travers les murs.',1e51,1.6e9,8e8,3e8,2e22],
 ['Les constellations perdues','Nommer les étoiles','Les enfants dessinent le ciel d’origine de mémoire. À chaque trait, une étoile absente se rallume.',5e54,5e9,2.6e9,9e8,5e24],
 ['La dernière fenêtre','Ouvrir la fenêtre','Le verre cède sous ta main. De l’autre côté, une main attendait aussi.',2e58,1.8e10,8e9,3e9,2e27]
);
for(const [i,name] of ['Remorqueur','Biosphère','Accréteur','Agora','Couture','Pendule','Binaire','Nébuleuse','Horizon'].entries()){
 const base=chapters[i+8][3];machines.push([name,base*.008,base*.00013])
}
trials.push(
 ['Couloir de secours',9,'Fais coulisser les épaves pour libérer la capsule.',5],
 ['Fronde noire',11,'Utilise la gravité pour courber ta trajectoire.',6],
 ['Suture',13,'Inverse des failles voisines pour refermer la brèche.',7],
 ['Soleils jumeaux',15,'Partage les comètes entre les deux étoiles.',7]
);
names.push('réserve','alliage','indice');symbols.push('◉','⬡','◇');
labs.push(
 ['Hydroponie',3,95,'Les serres produisent 40 % de réserves en plus.'],
 ['Moules creux',4,360,'Les forges du refuge produisent 40 % d’alliages en plus.'],
 ['Langage commun',5,950,'Les archives génèrent 40 % d’indices en plus.'],
 ['Récifs artificiels',6,2500,'Débloque les prismes qui doublent la production des voisins.'],
 ['Uniformes solaires',7,8500,'Deux unités de puissance supplémentaires au cœur.'],
 ['Préfabrication',8,42000,'Réduit de 15 % le coût des livraisons.'],
 ['Navette',9,9e5,'Une livraison ravitaille aussi la flotte tactique.'],
 ['Mycélium',10,3e6,'Les bâtiments identiques voisins se renforcent davantage.'],
 ['Dynamo de marée',11,9e6,'Les générateurs fournissent une unité supplémentaire.'],
 ['Concordat',12,4e7,'Les votes du conseil coûtent moitié moins d’indices.'],
 ['Repli',13,1.2e8,'Chaque faille refermée renforce la production du refuge de 5 %.'],
 ['Éphémérides',14,4e8,'Chaque quart programmé donne 10 % de production au refuge.'],
 ['Parhélie',15,1.2e9,'La cité jumelle fournit 80 % de ses ressources au lieu de 50 %.'],
 ['Legs',16,4.2e9,'Le prochain cycle reçoit douze éclats supplémentaires.'],
 ['Remontée',17,1.2e10,'Double la production des trois ressources du refuge.']
);
endings.push(
 ['Débarquer','Les premières empreintes sur le sable sont minuscules. On laisse les portes de l’arche ouvertes pour les retardataires.','Le cœur du refuge donne deux unités de puissance de plus à chaque cycle.'],
 ['Devenir un phare','Ton nom disparaît des cartes. Au bord de chacune, une flèche indique ta lumière.','Chaque traversée commence avec 30 réserves et 30 alliages de plus.'],
 ['Disséminer les voix','Les voix trouvent autant de fenêtres que d’étoiles. Aucune ne reste seule.','Chaque nouvelle expérience réussie donne deux fois plus de ressources au refuge.']
);
const houses=['Jardiniers','Chantiers','Veilleurs'];
const tiles=[
 ['Sol libre','Retirer gratuitement.'],['Générateur','+3 puissance. Renforce les voisins productifs de 70 %.'],
 ['Serre','Produit les réserves du bord.'],['Forge','Fond les plaques en alliages.'],['Archives','Transforment les lectures en indices.'],
 ['Prisme','Double le rendement des voisins. Un seul effet par bâtiment.'],['Cœur','Source de puissance. Renforce ses voisins.']
];
const firstSite=()=>Array.from({length:25},(_,i)=>i===12?6:0);
function extend(s,old){
 window.Voyage?.init(s,old);
 for(const [a,n] of [[s.counts,machines.length],[s.played,trials.length],[s.record,trials.length],[s.cooldown,trials.length]])while(a.length<n)a.push(0);
 if(!s.horizon){
  const legacy=s.phase>2;
  if(s.phase===8&&s.pending==='ending')s.pending='crossing';
  s.horizon={store:[s.endings.includes(4)?30:0,s.endings.includes(4)?30:0],charge:0,
   sites:[firstSite(),firstSite()],site:0,tile:2,preset:null,deliveries:0,lastHouse:-1,streak:0,
   support:[0,0,0],law:-1,echoes:0,freight:0,calendar:[null,null,null],quarter:-1,
   chosen:[]};
  if(legacy){
   for(const [i,k] of [[7,2],[11,3],[13,4],[17,1]])if(allowedTile(s,k))s.horizon.sites[0][i]=k;
   remember(s,'Le refuge a ouvert ses portes. Dans Chantier, décide du sort de ses habitants.')
  }
 }
 if(s.phase>=9)window.Sectors.init(s);
 window.Phare.init(s,old===undefined);window.Expansion?.init(s);Gene.init(s);window.Phare.enter(s);
 return s
}
// Each row describes the visible stages of one construction project.
const projects=[
 [],[],[],
 ['Remplir les citernes'],
 ['Étanchéifier le quai','Monter le sas'],
 ['Préserver les graines','Isoler le four'],
 ['Équiper la capitainerie','Déployer les grues'],
 ['Recruter les équipages','Construire une infirmerie'],
 ['Retrouver les voix','Lancer le message','Attendre la réponse'],
 ['Dégager les épaves','Amarrer les capsules','Réveiller les dormeurs'],
 ['Sauver les semences','Replanter la mangrove','Libérer les insectes'],
 ['Ancrer les voiles','Protéger les dortoirs','Récupérer la sonde','Tracer la fronde'],
 ['Élire les délégués','Ouvrir les débats','Partager les rations','Signer la charte'],
 ['Localiser les doubles','Consolider la nef','Rapatrier les familles','Fermer les failles'],
 ['Remonter le balancier','Recenser les années','Retrouver les absents','Régler les horaires'],
 ['Établir la jumelle','Doubler les ponts','Accorder les orbites','Relier les jumelles','Unifier les calendriers'],
 ['Cartographier la brume','Reconstituer la Lyre','Retrouver le Cygne','Redresser la Croix','Tracer le chemin'],
 ['Rassembler le conseil','Distribuer les clefs','Choisir les témoins','Faire silence','Poser la dernière vitre']
];
const orderSize=[0,0,0,12,22,32,46,74,96,180,255,360,470,580,720,1050,1450,1900];
const districts=s=>Math.min(24,5+Math.floor((s.phase-3)*1.5)+(s.horizon.chosen[4]===1?2:0));
const land=s=>s.horizon.sites[s.horizon.site];
const neighbors=Array.from({length:25},(_,i)=>[i-5,i+5,i%5?i-1:-1,i%5<4?i+1:-1].filter(j=>j>=0&&j<25));
const allowedTile=(s,k)=>k>=0&&k<=5&&s.phase>=(k===3?4:k===4?5:k===5?6:3)&&(k!==5||tech(s,17));
function install(s,i){
 const a=land(s),k=s.horizon.tile;
 if(i<0||i>24||i===12||!allowedTile(s,k))return false;
 if(!a[i]&&k&&a.filter(x=>x&&x!==6).length>=districts(s))return false;
 a[i]=a[i]===k?0:k;return true
}
function settlement(s,a){
 const h=s.horizon,used=a.filter(k=>k!==0&&k!==6).length;
 const power=4+(Gene.has(s,24)?sum(s.core.teams):0)+2*tech(s,18)+2*s.endings.includes(3)+(3+Number(tech(s,22))+Number(h.chosen[1]===1))*a.filter(k=>k===1).length;
 const draw=a.reduce((n,k)=>n+(k===5?2:(k>=2&&k<=4)?1:0),0);
 const efficiency=Math.min(1,power/Math.max(1,draw));
 const rates=[0,0,0],boost=[];
 for(let i=0;i<25;i++){
  const k=a[i];if(k<2||k>4)continue;
  const near=neighbors[i].map(j=>a[j]);
  const reactors=near.filter(x=>x===1||x===6).length;
  const twins=near.filter(x=>x===k).length;
  boost[i]=(twins&&Gene.has(s,23)?1.5:1)*(1+reactors*.7+twins*(tech(s,21)?.65:.25))*(near.includes(5)?2:1);
  rates[k-2]+=boost[i]*.09*efficiency
 }
 return {used,power,draw,efficiency,rates,boost}
}
function supply(s){
 const h=s.horizon,home=settlement(s,h.sites[0]),mirror=s.phase>=15?settlement(s,h.sites[1]):null;
 const effect=(h.chosen[5]===0?1.2:1)*(h.chosen[8]===0?1.25:1)*(1+Math.min(.4,h.echoes*.05)*tech(s,24))*(tech(s,28)?2:1)*(1+Number(tech(s,25))*.1*h.calendar.filter(Boolean).length);
 const rates=home.rates.map((x,i)=>{
  let v=(x+(mirror?mirror.rates[i]*((tech(s,26)?.8:.5)+(h.chosen[6]===0?.25:0)):0))*effect*(tech(s,14+i)?1.4:1);
  if(h.chosen[[1,0,2][i]]===0)v*=1.4;
  v*=1+Math.min(1,h.support[i]*(h.chosen[3]===1?.07:.04));
  if(s.phase===10)v*=i===0?2:i===1?.7:1;
  if(s.phase===11)v*=mkt(s)===i?2.4:.75;
  if(h.law>=0)v*=h.law===i?2.1:h.law===(i+1)%3?.65:1;
  return v*Gene.local(s,i)*window.Phare.local(s,i)
 });
 // Existing stock can sustain a temporary deficit. Limit consumption over each actual simulation step.
 return rates
}
function stores(s){return [...s.horizon.store,s.horizon.charge]}
function deposit(s,i,n){if(i===2)s.horizon.charge+=n;else s.horizon.store[i]+=n}
function runSite(s,f,dt){
 const h=s.horizon;
 if(s.phase>=14&&h.quarter!==mkt(s)){
  h.quarter=mkt(s);const v=h.calendar[h.quarter];if(v){s.split=v.slice(0,3);s.price=v[3]}
 }
 const rates=supply(s),goals=needs(s);
 deposit(s,0,rates[0]*dt);
 for(const [i,k] of [[1,3],[2,1]]){
  // Even an oversized settlement leaves half the incoming supply for the passage.
  const inflow=i===2?f.reads:f.plates*(s.rankForge?2:1)*(s.a[2]>0||!f.burn?1:Math.min(1,f.income/f.burn));
  const surplus=Math.max(0,s.a[k]-goals[k]);
  const made=Math.min(rates[i]*dt,s.a[k],surplus+inflow*dt*.5);s.a[k]-=made;deposit(s,i,made)
 }
}
function sectorCount(s){return s.phase>=9?window.Sectors.clears(s):0}
const requiredSectors=s=>s.phase>=9?Math.min(8,s.phase-8):0;
function fees(s,i){
 const h=s.horizon;
 const tariff=(Gene.has(s,10)?.85:1)*(h.chosen[7]===0?.8:1)*orderSize[s.phase]*(1-.05*Math.min(8,sectorCount(s)))*(tech(s,19)?.85:1)*(1+s.abyss*.08);
 const fee=[0,0,0];
 fee[i]=Math.ceil(tariff*(i===h.lastHouse?1+.35*h.streak:1));
 if(s.phase>=5)fee[(i+1)%3]=Math.ceil(tariff*.22);
 return fee
}
function canPay(s,cost){const a=stores(s);return cost.every((v,i)=>a[i]>=v)}
function deliver(s,i){
 const h=s.horizon,cost=fees(s,i);
 if(s.pending||s.phase<3||h.deliveries>=projects[s.phase].length||i<0||i>Math.min(s.phase-3,2)||!canPay(s,cost))return false;
 cost.forEach((v,j)=>deposit(s,j,-v*(Gene.pair(s,4)?.75:1)));
 if(s.phase>=9&&Gene.origin(s,7)&&sectorCount(s)>=2)window.Sectors.refill(s,1);
 const task=projects[s.phase][h.deliveries++];
 h.streak=h.lastHouse===i?Math.min(4,h.streak+1):1;h.lastHouse=i;h.support[i]++;
 if(s.phase>=9&&tech(s,20))window.Sectors.refill(s,1);
 if(h.deliveries===projects[s.phase].length)s.bonus++;
 remember(s,task+' · Les '+houses[i]+' ont tenu parole.');return true
}
function vote(s,i){
 const h=s.horizon,cost=h.chosen[3]===0?0:tech(s,23)?20:40;
 if(i<0||i>2||s.phase<12||h.law===i||h.charge<cost)return false;
 h.charge-=cost;h.law=i;remember(s,'Le conseil accorde la priorité aux '+houses[i]+'.');return true
}
function echoPrice(s){return 6+s.horizon.echoes*2}
function echo(s,i){
 const h=s.horizon,n=echoPrice(s);
 if(s.phase<13||i>=s.phase-1||i<0||s.counts[i]<n)return false;
 s.counts[i]-=n;h.echoes++;
 for(let k=0;k<3;k++)deposit(s,k,(Gene.has(s,11)?2:1)*Math.ceil(orderSize[s.phase]*(h.chosen[4]===0?.3:.15)));
 remember(s,n+' machines démontées pour recaler les horloges. La faille est refermée.');return true
}
function objectives(s){
 const p=s.phase,h=s.horizon;
 if(s.depth||!h)return [];
 const goals=window.Phare.quota(s);
 if(p===2)goals.push([s.tech.length,1,'étude',2]);
 if(p>=3)goals.push([h.deliveries,projects[p].length,'livraisons',6]);
 if(p===6)goals.push([routes(s),2,'routes',4]);
 if(p>=9)goals.push([sectorCount(s),requiredSectors(s),'secteurs',8]);
 if(p===12)goals.push([Number(h.law>=0),1,'vote',6]);
 if(p>=13)goals.push([h.echoes,[1,2,3,5,7][p-13],'failles',6]);
 if(p===14)goals.push([h.calendar.filter(Boolean).length,2,'quarts',1]);
 if(p===15)goals.push([settlement(s,h.sites[1]).used,8,'bâtiments jumeaux',7]);
 return goals
}
const offers=[
 ['Ce que les survivants ont gardé','Récupérer leurs outils','+40 % de production des forges','Ouvrir les rations','+280 réserves et deux rations tactiques'],
 ['Le semis','Semer au sol','+40 % de production des serres','Planter sur les coques','Les générateurs gagnent une unité de puissance'],
 ['Le silence','Écouter le disque','+40 % de production des archives','Remorquer la sonde','+500 indices et trois rations tactiques'],
 ['Le droit de vote','Ouvrir les registres','Les votes sont gratuits','Élire un délégué','Les livraisons renforcent davantage leur maison'],
 ['Reflets','Évacuer les doubles','Fermer une faille donne le double de ressources','Les intégrer','Le refuge gagne deux emplacements'],
 ['Les années perdues','Travailler en rotation','+20 % de production au refuge','Cesser le travail de nuit','+8 éclats et six rations tactiques'],
 ['L’ombre portée','Construire en miroir','La jumelle fournit 25 points de rendement en plus','Rapatrier les familles','+1 200 de chaque ressource du refuge'],
 ['Le ciel des enfants','Adopter leur carte','Livraisons 20 % moins coûteuses','Préserver l’ancienne','+16 éclats de mémoire'],
 ['Le dernier passager','Le laisser entrer','+25 % de production au refuge','Prendre sa place','+25 éclats à la renaissance']
];
function chooseFate(s,n){
 if(s.pending!=='fate'||![0,1].includes(n))return;
 const h=s.horizon,i=s.phase-9;h.chosen[i]=n;
 if(i===0&&n){deposit(s,0,280);window.Sectors.refill(s,2)}
 if(i===2&&n){deposit(s,2,500);window.Sectors.refill(s,3)}
 if(i===5&&n){s.bonus+=8;window.Sectors.refill(s,6)}
 if(i===6&&n)for(let k=0;k<3;k++)deposit(s,k,1200);
 if(i===7&&n)s.bonus+=16;
 if(i===8&&n)s.bonus+=25;
 remember(s,offers[i][1+2*n]+' · '+offers[i][2+2*n]+'.');s.pending=''
}
function startAct(s){
 if(s.phase!==8||!(s.depth||s.pending==='epilogue'||s.pending==='crossing'))return;
 s.phase=9;s.depth=0;s.horizon.freight=0;s.ending=-1;s.best=Math.max(s.best,9);
 s.counts[9]++;s.horizon.deliveries=0;s.pending='fate';
 window.Sectors.init(s);remember(s,chapters[9][2])
}
function cross(s,i){
 if(s.pending!=='crossing'||i<0||i>2)return;
 if(!s.endings.includes(i))s.endings.push(i);
 s.horizon.crossing=i;remember(s,endings[i][1]);startAct(s)
}
function bonusTrial(s,i,stars){
 if(!stars||s.phase<3)return 0;
 const n=Math.ceil(orderSize[s.phase]*(.035+.035*stars)*(i>=8?1.6:1)*(s.endings.includes(5)?2:1));
 const res=i>=8?trials[i][3]-5:i%Math.min(3,s.phase-2);
 deposit(s,res,n);
 if(stars===3&&s.phase>=9)window.Sectors.refill(s,1);
 return [n,res+5]
}
// A previous winner may board with a standard fleet on a fresh cycle.
function catchup(s){
 if(!s.wins||s.phase||s.pending)return;
 const balance=begin({...s,cycle:s.cycle-1},s.seed);
 Object.assign(s,balance);s.phase=8;s.best=Math.max(9,s.best);
 s.counts.fill(22,0,9);s.a=[1e25,1e5,5e4,3e4,2e6];s.total=1e25;s.read=messages.length;
 s.routes.fill(1);s.tech=Array.from({length:20},(_,i)=>i);
 s.auto=true;s.split=[25,20,15];s.pulseMode='silence';
 s.horizon.sites[0]=[0,2,1,3,0,4,1,2,4,0,5,3,6,2,0,0,1,4,2,0,0,0,1,0,0];
 s.horizon.shortcut=true;s.pending='epilogue';startAct(s);window.Phare.restore(s);s.core.legacy=8
}

// Surplus solar production can finance emergency freight. Repeated orders outgrow production.
const freightPrice=s=>needs(s)[0]*.35*5**s.horizon.freight;
const freightSize=s=>Math.ceil(orderSize[s.phase]*.26);
function importCargo(s,i){
 const h=s.horizon;
 if(s.pending||s.phase<4||i<0||i>Math.min(2,s.phase-3)||h.freight>=5||s.a[0]<freightPrice(s))return false;
 s.a[0]-=freightPrice(s);deposit(s,i,freightSize(s));h.freight++;
 remember(s,'Navette de ravitaillement · +'+freightSize(s)+' '+names[5+i]+'s.');return true
}
