'use strict';
// Additional workbenches only appear once their first decision is available.
const buildingArt=[
 '<path d="M12 7v10M7 12h10"/>',
 '<path d="M13 2 5 14h6l-1 8 9-13h-7z"/>',
 '<path d="M4 20c0-7 11-6 15-14M5 18C-2 2 14 6 21 2c1 16-6 20-16 16Z"/>',
 '<path d="m3 7 9-5 9 5v10l-9 5-9-5Zm0 0 9 5 9-5m-9 5v10M8 5l9 5v5"/>',
 '<path d="m12 2 10 5-10 5L2 7Zm-10 10 10 5 10-5M2 17l10 5 10-5"/>',
 '<path d="M12 2 2 20h20ZM12 2v12l10 6M2 20l10-6"/>',
 '<circle cx="12" cy="12" r="6"/><path d="M12 1v5m0 12v5M1 12h5m12 0h5M4 4l4 4m8 8 4 4m0-16-4 4m-8 8-4 4"/>'
];
const pict=k=>'<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+buildingArt[k]+'</svg>';
const tally=()=>'<div class="tally">'+stores(s).map((_,i)=>s.phase>=3+i?'<div class="tone'+(i+2)+'"><small>'+names[i+5]+'s</small><strong id="bin'+i+'"></strong><small id="speed'+i+'"></small></div>':'').join('')+'</div>';
function buildView(){
 const h=s.horizon,a=land(s),v=settlement(s,a);
 const size=districts(s);
 let desk=tally();
 if(!v.used)desk+='<small class="amber">Pose ta première serre sur une case voisine du soleil, puis ouvre Chantier. Tu pourras tout réorganiser gratuitement.</small>';
 if(s.phase>=15)desk+='<div class="row">'+btn('site-0','Refuge',!h.site?'on':'')+btn('site-1','Cité jumelle',h.site?'on':'')+btn('mirror','Copier l’autre cité')+'</div>';
 desk+='<div class="row"><small>Emplacements '+v.used+' / '+size+'</small><small class="'+(v.draw>v.power?'warn':'')+'">Puissance '+v.draw+' / '+v.power+' · '+Math.round(v.efficiency*100)+' %</small></div>';
 if(v.draw>v.power)desk+='<small class="warn">Surcharge. Ajoute des générateurs pour retrouver le plein rendement.</small>';
 desk+='<div class="layout"><div class="grid">'+a.map((k,i)=>btn('place-'+i,pict(k)+(v.boost[i]?'<em>×'+fmt(v.boost[i])+'</em>':''),'block tone'+k,k===6,'aria-label="'+tiles[k][0]+', case '+(i+1)+'"')).join('')+'</div>';
 desk+='<div class="tools">'+tiles.map(([n,d],k)=>allowedTile(s,k)?btn('tile-'+k,pict(k)+n,'tool tone'+k+(h.tile===k?' active':''),false,'aria-pressed="'+(k===h.tile)+'" title="'+d+'"'):'').join('')+'</div></div>';
 const tip=['Retire un bâtiment pour récupérer sa place.', 'Alimente le refuge. +70 % par générateur adjacent pour les serres, forges et archives.', 'Installe une serre à côté du cœur pour nourrir les habitants.', 'Une plaque par alliage. Le passage garde la moitié du flux jusqu’à son seuil. Alimente la forge dans Flux.', 'Une lecture par indice. Le passage garde la moitié du flux jusqu’à son seuil. Conserve une part d’écoute dans Flux.', 'Double le rendement des producteurs adjacents. Deux prismes sur la même case ne se cumulent pas.'][h.tile];
 desk+='<small>'+tip+'</small><div class="row">'+btn('pattern','Mémoriser ce plan')+btn('restore','Restaurer', '',!h.preset)+btn('tab-6','Chantier →','on')+'</div>';
 desk+='<details><summary>Agencer les bâtiments</summary><p>Choisis un outil et touche une case. Construire, déplacer par remplacement ou retirer ne coûte rien. Le cœur ne bouge pas. Son voisinage et celui des générateurs ajoutent 70 % par côté. Chaque voisin identique ajoute '+(tech(s,21)?65:25)+' %. Les chiffres indiquent le multiplicateur local.</p><p>Chaque producteur utilise une unité de puissance. Chaque prisme en utilise deux. Les générateurs alimentent toute la grille. Une surcharge ralentit tout le refuge.</p>'+(s.phase>=15?'<p>La jumelle apporte '+Math.round((tech(s,26)?80:50)+(h.chosen[6]===0?25:0))+' % de son rendement. Les stocks sont partagés.</p>':'')+'</details>';
 return desk
}
function workView(){
 const h=s.horizon,p=s.phase,task=projects[p][h.deliveries];
 let v=tally();
 const incident=p===10?'Saison des semis · Serres ×2, forges à 70 %.':p===11?'Marée noire · Une ressource amplifiée à tour de rôle.':p===15?'Deuxième cité disponible dans Refuge.':p===14?'Programme deux quarts dans Flux.':'';
 if(incident)v+='<small class="amber">'+incident+'</small>';
 if(p===11)v+='<small id="tide"></small>';
 v+='<div class="row"><h2>'+(task||'Chantier terminé')+'</h2>'+btn('tab-7','Refuge →','on')+'</div>';
 if(task){
  v+='<small>Choisis une maison pour la livraison. Sa production augmentera. La solliciter plusieurs fois de suite coûte plus cher.</small>';
  houses.forEach((name,i)=>{
   if(p<i+3)return;
   const fee=fees(s,i);
   v+=btn('deliver-'+i,row(name+' · '+h.support[i],'<span id="eta'+i+'"></span>')+'<small>'+fee.map((x,k)=>x?qty(x,k+5):'').filter(Boolean).join(' + ')+'</small>','wide',true)
  })
 }else v+='<small>Un éclat de plus à la renaissance. Les ressources accumulées restent disponibles.</small>';
 if(p>=4&&task&&h.freight<5){
  const cargo=stores(s).map((_,i)=>p>=3+i?btn('cargo-'+i,names[5+i]+'s'):'').join('');
  v+='<article><h3>Fret express · '+fmt(freightPrice(s))+' ϟ</h3><small>Commande '+freightSize(s)+' unités avec tes grains. Tarif ×5 après chaque vol, cinq vols par chapitre.</small><div class="houses">'+cargo+'</div></article>'
 }
 if(p>=12){
  const price=h.chosen[3]===0?0:tech(s,23)?20:40;
  v+='<article><h3>Conseil · '+price+' indices par vote</h3><small>La maison élue produit ×2,1. La précédente dans le cercle passe à 65 %.</small><div class="houses">'+houses.map((n,i)=>btn('vote-'+i,n+'<small>−35 % '+names[5+(i+2)%3]+'s</small>',i===h.law?'on':'')).join('')+'</div></article>'
 }
 if(p>=13){
  v+='<article><h3>Failles · '+h.echoes+' refermées</h3><small>Consomme définitivement '+echoPrice(s)+' machines d’une même famille pour obtenir '+fmt((Gene.has(s,11)?2:1)*Math.ceil(orderSize[p]*(h.chosen[4]===0?.3:.15)))+' de chaque ressource du refuge. Rachète des machines dans Machines.</small><div class="houses">'+machines.slice(0,Math.min(p-1,6)).map(([n],i)=>btn('echo-'+i,n+' <span id="scrap'+i+'"></span>')).join('')+'</div></article>'
 }
 return v
}
function timetable(){
 const h=s.horizon;
 return '<article><h3>Horloge des quarts</h3><small>Règle les curseurs et le tarif ci-dessus, puis enregistre une consigne. Elle s’appliquera à chaque retour du quart.</small>'+weather.map((name,i)=>{
  const a=h.calendar[i];
  return '<div class="row schedule"><span>'+name+'<small>'+(a?a.slice(0,3).join(' / ')+' % · '+['Populaire','Normal','Rare'][a[3]]:'Libre')+'</small></span>'+btn('clock-'+i,'Enregistrer')+(a?btn('unset-'+i,'Effacer'):'')+'</div>'
 }).join('')+'</article>'
}
function orders(){
 const h=s.horizon;
 const shortcut=s.phase===8&&s.depth?btn('acttwo','Poursuivre vers les naufragés →','gold'):'';
 return '<div id="objectives">'+objectives(s).map(([v,n,name,t])=>btn('tab-'+t,(v>=n?'✓ ':v+' / '+n+' ')+name+(v>=n?'':' ↗'),v>=n?'met':'todo')).join('')+'</div>'+shortcut
}
function refreshHome(){
 const h=s.horizon,p=s.phase;
 if(p<3)return;
 if(tab===6||tab===7){
  const bin=stores(s),rates=supply(s),f=flows(s),limits=needs(s);
  for(const [i,k] of [[1,3],[2,1]])if(s.a[k]<=limits[k]){
   const input=i===2?f.reads:f.plates*(s.rankForge?2:1)*(s.a[2]>0||!f.burn?1:Math.min(1,f.income/f.burn));
   rates[i]=Math.min(rates[i],input*.5)
  }
  for(let i=0;i<3;i++){txt('bin'+i,fmt(bin[i]));txt('speed'+i,'+'+fmt(rates[i])+'/s')}
  if(p===11)txt('tide',names[mkt(s)+5]+'s ×2,4 · '+Math.ceil(40-(s.time+s.market)%40)+' s');
  if(tab===6){
   for(let i=0;i<3;i++){
    const b=$('[data-act="deliver-'+i+'"]');
    if(b){
     const fee=fees(s,i);b.disabled=!canPay(s,fee);
     const eta=Math.max(0,...fee.map((v,k)=>v<=bin[k]?0:(v-bin[k])/(rates[k]||0)));
     txt('eta'+i,!b.disabled?'Livrer':!Number.isFinite(eta)?'À produire':eta>60?Math.ceil(eta/60)+' min':Math.ceil(eta)+' s')
    }
    const cargo=$('[data-act="cargo-'+i+'"]');
    if(cargo)cargo.disabled=s.a[0]<freightPrice(s);
    const law=$('[data-act="vote-'+i+'"]');
    if(law)law.disabled=i===h.law||h.charge<(h.chosen[3]===0?0:tech(s,23)?20:40)
   }
   for(let i=0;i<6;i++){
    const b=$('[data-act="echo-'+i+'"]');
    if(b){b.disabled=s.counts[i]<echoPrice(s);txt('scrap'+i,s.counts[i])}
   }
  }
 }
 
}
function newCommand(action,a,i){
 const h=s.horizon;
 switch(a){
  case 'sector':window.Sectors.act(s,action.slice(7));break;
  case 'site':h.site=i;break;
  case 'pattern':h.preset=land(s).slice();toast('Plan enregistré pour ce cycle.');break;
  case 'restore':if(h.preset)h.sites[h.site]=h.preset.slice();break;
  case 'mirror':h.sites[h.site]=h.sites[1-h.site].slice();break;
  case 'tile':h.tile=i;break;
  case 'place':if(!install(s,i))toast('Remplace un bâtiment ou libère une case.');break;
  case 'cargo':importCargo(s,i);break;
  case 'deliver':if(deliver(s,i))pulse=1;break;
  case 'vote':vote(s,i);break;
  case 'echo':if(echo(s,i))pulse=1;break;
  case 'clock':h.calendar[i]=[...s.split,s.price];break;
  case 'unset':h.calendar[i]=null;break;
  case 'cross':cross(s,i);tab=8;break;
  case 'acttwo':startAct(s);tab=8;break;
  case 'fate':chooseFate(s,i);break;
  default:return false
 }
 return true
}
