'use strict';
// Only navigation lives outside the save. The tree always reads its prices,
// prerequisites and effects from the simulation, including after a reset.
window.geneView=(()=>{
 const G=window.Genes
 const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 const ids=f=>Array.from({length:7},(_,i)=>f*7+i)
 const family=id=>Math.floor(id/7)
 const skill=id=>G.families[family(id)][id%7]
 const tally=(s,f)=>ids(f).filter(id=>G.has(s,id)).length
 const live=(s,p)=>G.has(s,p.a)&&G.has(s,p.b)
 const paint=f=>'--dna:'+G.paths[f].color
 const number=(n,t)=>n+' '+t+(n>1?'s':'')
 const button=(cmd,text,cls='',attrs='',off=false)=>'<button data-act="gene-'+cmd+'" class="'+cls+'" '+attrs+(off?' disabled':'')+'>'+text+'</button>'
 const nav={seed:null,id:0,page:'map',path:0}
 function touch(s){
  if(nav.seed!==s.genes.seed){
   nav.seed=s.genes.seed
   nav.page='map'
   nav.id=s.genes.path<0?0:s.genes.path*7
  }
 }
 window.geneNavigate=(s,command)=>{
  touch(s)
  if(['map','pairs','origins','record'].includes(command)){nav.page=command;return true}
  const match=/^(view|family|path)-(\d+)$/.exec(command)
  if(!match)return false
  const n=Number(match[2])
  if(n>=(match[1]==='view'?28:4))return false
  nav.page='map'
  if(match[1]==='view')nav.id=n
  if(match[1]==='family')nav.id=ids(n).find(id=>G.can(s,id)&&!G.has(s,id))??n*7
  if(match[1]==='path'){nav.path=n;nav.page='path'}
  return true
 }
 // Glyphs use a common 24-unit optical grid, one drawing per technology.
 const circle=(r=4,x=12,y=12)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'"/>'
 const d=p=>'<path d="'+p+'"/>'
 const petals=(n,p)=>Array.from({length:n},(_,i)=>'<g transform="rotate('+i*360/n+' 12 12)">'+p+'</g>').join('')
 const glow=circle(5)+petals(8,d('M12 2v2.5'))
 const gear=circle(7)+circle(3)+petals(8,d('M11 5V2h2v3'))
 const logic=d('M12 3 21 8v9l-9 5-9-5V8ZM3 8l9 5 9-5M12 13v9')
 const leaf=d('M5 18C-2 5 15 7 20 2c1 10-1 22-15 16ZM3 21 16 8m-6 6 0-4m0 4h5')
 const glyphs=[
  glow,d('M20 14A9 9 0 1 1 10 3a8 8 0 0 0 10 11Z')+d('M17 3v6m-3-3h6'),
  d('M2 5l8 6M2 19l8-6M2 12h20M12 2c-4 4-4 16 0 20 4-4 4-16 0-20Z'),
  circle(3)+petals(3,d('M12 5c8-8 12 6 4 7')),
  d('M6 17c-4-4-2-9 1-11 0 3 1 4 2 4 2-2 3-5 2-8 9 5 13 14 4 19 3-4-2-5-3-8-1 4-5 4-2 8Z'),
  d('M3 17h18M5 20h14M5 14a7 7 0 1 1 14 0M12 2v2M4 5l2 2m14-2-2 2M2 11h2m18 0h-2'),
  circle(4)+petals(6,d('M12 7l2-2-2-3-2 3Z')),
  gear,d('M3 3h7v7H3Zm11 0h7v7h-7ZM3 14h7v7H3Zm11 0h7v7h-7Z'),
  d('M3 5h18l-3 6H6ZM9 11v4l-4 3v2h14v-2l-4-3v-4'),
  d('M2 15h20M5 15V8h5v7m4 0V5h5v10M5 19h14')+circle(2,5,19)+circle(2,19,19),
  d('M5 14V6h14v8M3 18h18M8 18v3m8-3v3M9 10h6v4H9Z')+circle(1,12,3),
  logic+circle(2.5,12,8),
  d('M3 9h5l4-7 4 7h5l-9 13Zm5 0 4 13 4-13M8 9h8'),
  logic,d('M5 5h14v14H5Z M9 9h6v6H9Z')+petals(4,d('M9 5V2m6 3V2')),
  circle(3)+petals(4,d('M12 9V6')+circle(2,12,4)),
  d('M3 6h18v5H3Zm0 8h18v5H3ZM7 8.5h2m-2 8h2'),
  d('M3 12c5-9 13-9 18 0-5 9-13 9-18 0Z')+circle(3),
  d('M2 12c2-7 7-7 10 0s8 7 10 0c-2-7-7-7-10 0s-8 7-10 0Z'),
  petals(3,'<ellipse cx="12" cy="12" rx="4" ry="10"/>')+circle(1.5),
  leaf,d('M12 21V10c0-7 6-7 9-7 0 9-5 10-9 10M12 16C12 8 5 8 3 8c0 8 5 8 9 8M6 21h12'),
  d('M5 15c0-5 5-8 7-13 2 5 7 8 7 13a7 7 0 0 1-14 0ZM8 15q0 3 3 3'),
  d('M3 21h18M5 21V9l7-6 7 6v12M12 21v-9M8 14l4 4 4-4M7 9h10'),
  d('M4 3c0 9 16 9 16 18M20 3c0 9-16 9-16 18M6 5h12M6 19h12M9 9h6m-6 6h6'),
  petals(5,'<ellipse cx="12" cy="7" rx="3" ry="5"/>')+circle(3),
  d('M12 21V7M3 20h18M12 12l5-4m-5 8-7-6M8 4a5 5 0 0 1 9 2c6-1 6 9 1 9H6C0 15 0 6 6 6Z')
 ]
 const icon=i=>'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+glyphs[i]+'</svg>'
 const state=(s,id)=>G.has(s,id)?'owned':G.can(s,id)?'open':'locked'
 const status={owned:'Acquis',open:'Disponible',locked:'Verrouillé'}
 const parents=[null,0,0,1,2,3,4]
 // Each synergy links different families. Count all missing ancestors once
 // so that the quoted price includes the path to both targets.
 function remaining(s,...targets){
  const missing=new Set()
  for(let id of targets){
   if(id%7>4&&G.has(s,id%7===5?id+1:id-1))return Infinity
   while(!G.has(s,id)){
    missing.add(id)
    if(id%7===0)break
    id=family(id)*7+parents[id%7]
   }
  }
  return [...missing].reduce((n,id)=>n+G.cost(id),0)
 }
 function kind(id){
  if([1,2,5,22,23,26].includes(id))return 'Sous condition'
  if([4,6,12,19,20,27].includes(id))return 'Déclenchement'
  if([3,16,18].includes(id))return 'Automatisation'
  return 'Passif'
 }
 // The SVG and button layout use the same normalized positions. The graph
 // stretches horizontally while labels and hit areas stay at readable sizes.
 function graph(s,f){
  const pos=i=>[12.5+25*Math.ceil(i/2),i===0?45:i%2?21:68]
  const points=ids(f)
  const edges=points.slice(1).map((id,i)=>{
   const p=parents[i+1],[a,b]=pos(p),[x,y]=pos(i+1)
   const level=G.has(s,id)?'owned':G.can(s,id)?'ready':'locked'
   const path='M'+a+' '+b+'C'+(a+12)+' '+b+' '+(x-12)+' '+y+' '+x+' '+y
   return '<path class="dna-edge '+level+'" vector-effect="non-scaling-stroke" d="'+path+'"/>'
  }).join('')
  const nodes=points.map((id,i)=>{
   const [x,y]=pos(i),selected=nav.id===id,st=state(s,id)
   const bonus=G.bonus(s,id)
   const title=skill(id).name+' · '+status[st]+(bonus?' · Variante':'')
   const attr='style="left:'+x+'%;top:'+y+'%" title="'+esc(title)+'" aria-label="'+esc(title)+'" aria-pressed="'+selected+'"'
   const badge=st==='owned'?'<i>✓</i>':st==='locked'?'<i><svg viewBox="0 0 12 12" fill="none" stroke="currentColor" aria-hidden="true"><rect x="2" y="5" width="8" height="6" rx="1"/><path d="M3.5 5V3.5a2.5 2.5 0 0 1 5 0V5"/></svg></i>':''
   const mark=bonus?'<em>✦</em>':''
   const caption=esc(skill(id).name).replace('Standardisation','Stan&shy;dar&shy;di&shy;sa&shy;tion').replace('Photosphère','Photo&shy;sphère')
   return button('view-'+id,'<span class="dna-seal">'+icon(id)+badge+mark+'</span><span class="dna-caption">'+caption+'</span>',
    'dna-talent '+st+(selected?' selected':'')+(i>4?' terminal':''),attr)
  }).join('')
  return '<div class="dna-field" role="group" aria-label="Arbre de recherche '+esc(G.paths[f].name)+'"><svg aria-hidden="true" class="dna-wires" viewBox="0 0 100 100" preserveAspectRatio="none">'+edges+'</svg>'+nodes+'</div>'
 }
 const heading=(left,right)=>'<div class="dna-row">'+left+right+'</div>'
 const tip=t=>'<small>'+esc(t)+'</small>'
 const selectedClass=on=>on?'dna-act':''
 function families(s,f){
  return '<div class="dna-schools">'+G.paths.map((path,i)=>{
   const count=tally(s,i)
   return button('family-'+i,icon(i*7)+'<span>'+esc(path.name)+'</span><small>'+(s.genes.path===i?'★ ':'')+count+' / 6</small>',
    selectedClass(f===i),'aria-pressed="'+(f===i)+'" style="'+paint(i)+'"')
  }).join('')+'</div>'
 }
 function focus(s,id){
  const st=state(s,id),a=skill(id),bonus=G.bonus(s,id),owned=st==='owned',why=G.why(s,id)
  const candidate=G.pairs.find(p=>(p.a===id||p.b===id)&&!live(s,p))
  let v=heading('<strong>'+esc(a.name)+'</strong>','<span class="dna-state '+st+'">'+status[st]+'</span>')
  v+='<p><span class="dna-sub">'+kind(id)+' · </span>'+esc(a.desc)+'</p>'
  if(bonus)v+='<p class="dna-extra">✦ '+esc(bonus)+'</p>'
  if(id%7>4&&!owned&& !G.has(s,id%7===5?id+1:id-1))v+=tip('Ce choix exclut « '+skill(id%7===5?id+1:id-1).name+' » pour cette recherche.')
  if(candidate){
   const other=candidate.a===id?candidate.b:candidate.a
   v+='<div class="dna-combo"><small>Synergie · '+esc(candidate.name)+'</small>'+jump(s,other)+'</div>'
  }
  if(!owned){
   const need=remaining(s,id)
   const label=esc(why||'Condition non remplie')+(isFinite(need)?' · '+number(need,'point')+(need>G.cost(id)?' au total':''):'')
   v+=button('buy-'+id,st==='open'?'Acquérir · '+number(G.cost(id),'point'):label,st==='open'?'dna-acquire':'dna-reason','',st!=='open')
  }
  return '<div class="dna-focus">'+v+'</div>'
 }
 const jump=(s,id)=>button('view-'+id,(G.has(s,id)?'✓ ':'')+esc(skill(id).name)+' ↗','dna-link','style="'+paint(family(id))+'"')
 function gauge(g){
  if(g.path===0)return g.surge?
   ['Production doublée · encore '+g.surge+' s',g.surge/15]:
   ['Couronne · '+g.charge+' / 35 impulsions',g.charge/35]
  if(g.path===1)return ['Matières réemployées · '+Math.floor(g.reused).toLocaleString('fr-FR')]
  if(g.path===3)return ['Colonie · +'+(g.bloom*.6).toFixed(1).replace('.',',')+' % de production',g.bloom/100]
 }
 window.geneRefresh=s=>{
  const label=document.getElementById('dna-gauge')
  if(!label)return
  const g=gauge(s.genes)
  if(!g||label.textContent===g[0])return
  label.textContent=g[0]
  const bar=document.getElementById('dna-fill')
  if(bar)bar.style.width=100*g[1]+'%'
 }
 function pathPanel(s,f,confirm=false){
  const g=s.genes,p=G.paths[f],eligible=G.special(s,f),count=tally(s,f)
  const title=g.path===f?'Spécialisation active':g.path!==-1?'Autre spécialisation':'Spécialisation'
  let v=heading('<strong>'+esc(p.major)+'</strong>','<small>'+title+'</small>')
  if(confirm||g.path===f)v+='<p>'+esc(p.description)+'</p>'
  if(g.path===-1){
   if(confirm&&eligible){
    v+=tip('Tu gardes tes autres talents. Tu ne peux choisir qu’une seule spécialisation par cycle.')
    v+=button('major-'+f,'Choisir '+esc(p.major),'dna-acquire')
   }else if(!confirm){
    v+=button('path-'+f,eligible?'Choisir ma spécialisation →':'Voir les effets →','dna-wide')
   }
   if(!eligible)v+=tip('Disponible au chapitre 4 avec trois talents en '+p.name+' ('+count+' acquis).')
  }else if(g.path===f){
   const mode=G.modes[f]
   v+='<div class="dna-modes">'+[0,1].map(n=>button('mode-'+n,mode[n],selectedClass(g.mode===n),'aria-pressed="'+(g.mode===n)+'"')).join('')+'</div>'
   v+=tip('Variante · '+mode[2])
   const meter=gauge(g)
   if(meter){
    v+='<small id="dna-gauge">'+meter[0]+'</small>'
    if(meter.length>1)v+='<div class="bar"><i id="dna-fill" style="width:'+(100*meter[1])+'%"></i></div>'
   }
   if(s.core.paused)v+=tip('Les automates sont en pause.')
   v+=button('protocol',g.protocol?'Suspendre l’automatisation':'Réactiver l’automatisation','dna-wide','aria-pressed="'+g.protocol+'"')
  }else{
   if(confirm)v+=tip('Tu as choisi '+G.paths[g.path].major+'.')
   else v+=button('path-'+g.path,'Voir '+esc(G.paths[g.path].major)+' →','dna-wide')
  }
  return '<div class="dna-focus dna-path" style="'+paint(f)+'">'+v+'</div>'
 }
 function combos(s){
  const groups=G.pairs.map(p=>({p,score:+G.has(s,p.a)+Number(G.has(s,p.b)),cost:remaining(s,p.a,p.b)})).sort((a,b)=>a.cost-b.cost||b.score-a.score)
  return tip('Combine les deux talents pour débloquer leur effet commun. Le coût inclut tous les prérequis manquants.')+
   groups.map(({p,score,cost})=>'<div class="dna-focus">'+heading('<strong>'+esc(p.name)+'</strong>','<span class="dna-state '+(score===2?'owned':'locked')+'">'+(score===2?'Débloquée':score+' / 2')+'</span>')+
    '<div class="dna-combo">'+jump(s,p.a)+'<span>+</span>'+jump(s,p.b)+'</div><p>'+esc(p.desc)+'</p>'+
    (cost?tip(isFinite(cost)?number(cost,'point')+' à investir':'Branche opposée choisie · réinitialisation requise'):'')+'</div>').join('')
 }
 function origins(s){
  const g=s.genes
  const origin=G.origins[g.origin],climate=G.climates[g.climate]
  return '<div class="dna-focus"><small>Origine</small><strong>'+esc(origin.name)+'</strong><p>'+esc(origin.desc)+'</p></div>'+
   '<div class="dna-focus"><small>Environnement</small><strong>'+esc(climate.name)+'</strong><p>'+esc(climate.desc)+'</p></div>'+
   '<div class="dna-sub">Talents marqués ✦</div>'+Array.from({length:28},(_,id)=>{
    const bonus=G.bonus(s,id)
    return bonus?'<div class="dna-focus">'+jump(s,id)+tip(bonus)+'</div>':''
   }).join('')
 }
 function record(s){
  let v=tip(G.next(s))
  if(s.genes.path!==-1)v+=pathPanel(s,s.genes.path)
  const all=G.paths.map((p,f)=>{
   const picked=ids(f).filter(i=>G.has(s,i))
   return !picked.length?'':'<div class="dna-focus" style="'+paint(f)+'"><strong>'+esc(p.name)+'</strong>'+picked.map(i=>{
    const bonus=G.bonus(s,i)
    return '<div>'+jump(s,i)+tip(kind(i)+' · '+skill(i).desc)+(bonus?'<small class="dna-extra">✦ '+esc(bonus)+'</small>':'')+'</div>'
   }).join('')+'</div>'
  }).join('')
  v+=all||tip('Aucun talent acquis pour le moment.')
  return v+tip('La réinitialisation rend tes points et efface ta spécialisation.')+button('reset','Réinitialiser · '+s.genes.respec+' disponible'+(s.genes.respec>1?'s':''),'dna-wide','',!s.genes.respec||!all)
 }
 return function geneView(s){
  touch(s)
  const f=family(nav.id),g=s.genes,points=G.points(s),pairs=G.pairs.filter(p=>live(s,p)).length
  const tab=(cmd,t)=>button(cmd,t,selectedClass(nav.page===cmd),'aria-pressed="'+(nav.page===cmd)+'"')
  const header=heading('<h2>Lignées</h2>','<span class="dna-budget">'+number(points,'point')+' libre'+(points>1?'s':'')+' sur '+G.earned(s)+'</span>')
  const menus='<div class="dna-tabs">'+tab('map','Arbres')+tab('pairs','Synergies · '+pairs)+tab('origins','Origine')+tab('record','Bilan')+'</div>'
  let body
  switch(nav.page){
   case 'pairs':body=combos(s);break
   case 'path':body=pathPanel(s,nav.path,true)+button('map','← Revenir à l’arbre','dna-wide');break
   case 'origins':body=origins(s);break
   case 'record':body=record(s);break
   default:{
    const active=G.pairs.filter(p=>live(s,p)&&(p.a===nav.id||p.b===nav.id))
    body=families(s,f)+tip('Combine les familles. Un seul talent final par arbre. ✦ Bonus de ce cycle.')+graph(s,f)+focus(s,nav.id)+
     active.map(p=>button('pairs','✓ '+esc(p.name)+' · débloquée →','dna-active')).join('')+
     (G.special(s,f)||g.path===f?'':tip(G.next(s)))+pathPanel(s,f)
   }
  }
  return '<div class="dna" style="'+paint(f)+'">'+header+menus+body+'</div>'
 }
})()
