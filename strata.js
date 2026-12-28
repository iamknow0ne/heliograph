'use strict';
// Each descent is a connected mine. Survey marks indicate the number of
// adjacent buried crystals (four directions), even through a sealed wall.
window.Strata=(()=>{
 const around=i=>[i-6,i+6,i-1,i+1].filter(j=>j>=0&&j<36&&(Math.abs(j-i)===6||Math.floor(i/6)===Math.floor(j/6)))
 const create=(seed,d,b)=>{
  const m={seed,d,b,layer:0,points:0,goal:3+(d>=5),saved:0};
  next(m);return m
 }
 function next(m){
  const rand=()=>((m.seed=(Math.imul(1664525,m.seed)+1013904223)>>>0)/4294967296)
  const cells=Array.from({length:30},(_,i)=>i+6)
  for(let i=cells.length-1;i>0;i--){let j=Math.floor(rand()*(i+1));[cells[i],cells[j]]=[cells[j],cells[i]]}
  m.ore=Array(36).fill(0)
  ;[1,1,1,1,1,1,1,1,2,2,2,...(m.d>=2?[3,3,3,3]:[]),...(m.d>=4?[4,4,4]:[]),...(m.d>=7?[5,5]:[])].forEach((v,i)=>m.ore[cells[i]]=v)
  m.open=Array(36).fill(false);m.open[2]=true;m.fuel=12+m.b;m.echo=2;m.survey=[];m.chain=0;m.drill=0;m.geode=0;m.layer++;m.note='Le puits touche une veine froide.'
 }
 const legal=(m,i)=>!m.open[i]&&around(i).some(k=>m.open[k])
 const hint=(m,i)=>around(i).filter(k=>m.ore[k]===1&&!m.open[k]).length
 const score=m=>m.layer===m.goal&&m.fuel<=0?1+(m.points>=m.goal*9)+(m.points>=m.goal*15):null
 const icons=['·','◆','✚','▲','✹','◈']
 function act(m,a){
  if(score(m))return false
  if(a==='down'&&m.fuel<=0){next(m);return true}
  if(m.fuel<=0)return false
  if(a==='scan'&&m.echo){
   m.echo--;m.survey=m.open.map((_,i)=>i).filter(i=>legal(m,i));m.note='Front de taille révélé jusqu’au prochain forage.';return true
  }
  if(a==='blast'&&m.drill){m.drill--;m.fuel+=2;m.note='La poche de vapeur libère deux charges.';return true}
  if(!/^dig\d+$/.test(a))return false
  const i=+a.slice(3)
  if(i>=36||!legal(m,i))return false
  const v=m.ore[i],near=around(i).filter(k=>m.open[k]&&m.ore[k]===1).length
  m.open[i]=true;m.survey=[];m.fuel--;m.note='Roche stérile.'
  if(v===1){
   const pts=2+near+(m.d>=1?Math.min(m.chain,3):0)+m.geode
   m.points+=pts;m.note='Cristal +'+pts+(m.geode?' · la géode se referme.':'');m.geode=0
  }
  m.chain=v===1?m.chain+1:0
  if(v===2){m.fuel+=2;m.note='Réserve +2 charges.'}
  if(v===3){m.fuel=Math.max(0,m.fuel-1);m.note='Éboulis −1 charge.'}
  if(v===4){m.drill++;m.echo++;m.note='Vapeur captée. Garde-la pour 3 points ou brûle-la.'}
  if(v===5){m.geode+=4;m.note='Géode · prochain cristal +'+m.geode+'.'}
  if(i>=30&&!m.bottom){m.bottom=true;m.points+=4;m.note+=' Noyau +4.'}
  if(m.fuel<=0){m.points+=m.drill*3;m.drill=0;m.bottom=false;m.note='Puits épuisé. Les réserves de vapeur ont été vendues.'}
  return true
 }
 function view(m){
  return '<div class="shaft"><div class="row"><strong>Puits '+m.layer+' / '+m.goal+'</strong><b>'+m.points+' pts · '+m.fuel+' charges</b></div><p>Creuse depuis le haut. Chaque chiffre indique les cristaux encore cachés sur les quatre côtés de la case.</p><div>'+m.ore.map((v,i)=>{
   const open=m.open[i],ok=legal(m,i)&&m.fuel>0
   return '<button class="'+(open?'cut':ok?'vein':'buried')+'" data-act="mission-dig'+i+'" '+(ok?'':'disabled')+' aria-label="Forer '+(1+i%6)+', '+(1+Math.floor(i/6))+'">'+(open?(v?'<i>'+icons[v]+'</i>':'')+hint(m,i):m.survey.includes(i)?icons[v]:ok?'?':'')+'</button>'
  }).join('')+'</div><p class="amber">'+m.note+'</p>'+(m.fuel?'<button data-act="mission-scan" '+(!m.echo?'disabled':'')+'>Sonder · '+m.echo+'</button> '+(m.drill?'<button data-act="mission-blast">Brûler · +2 charges</button>':''):'<button class="gold" data-act="mission-down">Descendre au puits suivant</button>')+
  '<small>◆ +2 et +1 par cristal voisin extrait · ✚ +2 charges · fond +4 pts'+(m.d?' · série de cristaux +1 à +3':'')+(m.d>=2?' · ▲ −1 charge':'')+(m.d>=4?' · ✹ vapeur +1 sonde et 3 pts si invendue':'')+(m.d>=7?' · ◈ +4 au prochain cristal':'')+'<br>★★ '+m.goal*9+' pts　★★★ '+m.goal*15+' pts</small></div>'
 }
 return {create,view,act,score}
})()
