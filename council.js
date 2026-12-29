'use strict';
// Strategic commands live on the same deck as tactical orders. The map can
// change focus without changing the departure port of a selected task force.
window.Council=(()=>{
 const G=window.Galaxy,N=window.Navy,D=window.Front
 const next=(ids,id,d=1)=>ids[(ids.indexOf(id)+d+ids.length)%ids.length]
 const parties=s=>D.names.map((_,i)=>i).filter(i=>i&&s.navy.galaxy.relations[i].met)
 const ports=s=>N.systems(s).filter(b=>b.owned).map(b=>b.index)
 const buyers=(s,from)=>N.systems(s).filter(b=>b.index!==from&&G.partner(s,b)).map(b=>b.index)
 const best=(s,v)=>buyers(s,v.from).sort((a,b)=>G.quote(s,v.from,b).value-G.quote(s,v.from,a).value)[0]
 function select(s,v,id){
  v.region=id;v.confirm=false
  if(!G.known(s,id)){v.panel='';return}
  if(v.panel==='diplomacy')v.party=G.local(s,id).find(x=>x.faction)?.faction||v.party
  if(v.panel==='commerce'){
   const dest=buyers(s,v.from).find(i=>i>>3===id)
   if(dest!=null)v.to=dest
   else v.panel=''
  }
 }
 function action(s,v,cmd){
  const n=s.navy,g=n.galaxy,[key,arg]=cmd.split('-')
  const ids=g.routes.map(x=>x.id)
  if(cmd!=='hostilities')v.confirm=false
  switch(key){
   case 'galaxy':v.panel='';break
   case 'frontier':{
    const options=G.map(s).regions.filter(x=>G.surveyable(s,x.id)).map(x=>x.id)
    if(options.length)select(s,v,next(options,v.region));break
   }
   case 'prev':case 'next':select(s,v,(v.region+(cmd==='prev'?47:1))%48);break
   case 'survey':G.survey(s,v.region);break
   case 'diplomacy':{
    v.panel=cmd
    const party=G.known(s,v.region)&&G.local(s,v.region).find(b=>b.faction)?.faction
    v.party=(v.index>>3===v.region&&N.field(s,v.index).faction)||party||parties(s).at(-1)
    break
   }
   case 'envoy':{
    v.party=next(parties(s),v.party,+arg?1:-1)
    const b=N.systems(s).find(b=>b.faction===v.party)
    if(b)v.region=b.index>>3
    break
   }
   case 'deal':G.negotiate(s,v.party,arg);break
   case 'hostilities':
    if(v.confirm){G.negotiate(s,v.party,'war');v.confirm=false}
    else v.confirm=true
    break
   case 'cancelwar':break
   case 'commerce':
    v.panel=cmd;v.from=N.field(s,v.index).owned?v.index:0
    v.to=buyers(s,v.from).includes(v.index)?v.index:buyers(s,v.from).find(i=>i>>3===v.region)??best(s,v)
    if(v.to!=null)v.region=v.to>>3
    break
   case 'port':v.from=next(ports(s),v.from);v.to=best(s,v);if(v.to!=null)v.region=v.to>>3;break
   case 'market':v.to=next(buyers(s,v.from),v.to,+arg?1:-1);if(v.to!=null)v.region=v.to>>3;break
   case 'charter':
    if(!G.open(s,v.from,v.to))break
    v.line=g.routes.at(-1).id;v.panel='manifest';break
   case 'manifest':case 'line':
    v.panel='manifest';v.line=cmd==='manifest'?ids[0]:next(ids,v.line,+arg?1:-1)
    v.region=g.routes.find(f=>f.id===v.line).to>>3;break
   case 'upgrade':G.manage(s,v.line,true);break
   case 'retire':
    G.manage(s,v.line,false)
    if(g.routes.length)action(s,v,'manifest')
    else action(s,v,'commerce')
    break
   default:return false
  }
  return true
 }
 function rows(s,v,add,put){
  const n=s.navy,g=n.galaxy,{regions,worlds}=G.map(s),r=regions[v.region],seen=G.known(s,v.region)
  const money=n.metal,full=g.routes.length>=G.limit(s)
  const nav=(id,ico,label,off=false,lit=false)=>add(0,id,ico,label,label,off,lit)
  const cmd=(id,ico,label,off=false,lit=false,tip=label)=>add(1,id,ico,tip,label,off,lit)
  const cycle=(key,disabled=false)=>{
   cmd(key+'-0','back','',disabled,false,'Précédent')
   cmd(key+'-1','go','',disabled,false,'Suivant')
  }
  put('h2',r.name+(seen?'':' · ?'))
  put('#scope-scale','GALAXIE')
  put('#scope-count',g.known.length+'/48 secteurs · '+(n.conquests+1)+'/384 systèmes')
  if(v.sending)nav('wide','x','Annuler')
  else {
   nav('homeport','tower','Rive')
   if(v.panel)nav('galaxy','stars','Carte')
   nav('diplomacy','tree','Diplomatie',false,v.panel==='diplomacy')
   nav('commerce','cargo','Commerce',false,v.panel==='commerce')
   if(g.routes.length)nav('manifest','route','Lignes · '+g.routes.length,false,v.panel==='manifest')
  }
  if(v.panel==='diplomacy'){
   const id=v.party,rel=g.relations[id],status=rel.status,war=status==='war'
   const trust=rel.trust,locked=war&&G.busy(s,id)
   const territory=N.systems(s).filter(b=>b.faction===id).length
   put('h2',D.names[id]+' · '+G.statuses[status])
   put('#scope-count',territory+' systèmes · confiance '+trust+'/100')
   if(v.confirm){
    cmd('cancelwar','back','Annuler');cmd('hostilities','fire','Déclarer la guerre')
    return 'Fin des accords et du soutien militaire. Confiance à zéro.'
   }
   cycle('envoy')
   if(war)cmd('deal-peace','check','Paix · 120',money<120||locked)
   else{
    if(trust<100)cmd('deal-gift','memory','Don · 50',money<50,false,'Offrir 50 métal · +15 confiance')
    if(status==='neutral')cmd('deal-trade','cargo','Accord · 40',trust<30||money<40)
    if(status==='trade')cmd('deal-ally','sector','Alliance · 100',trust<65||money<100)
    cmd('hostilities','fire','Guerre')
   }
   return locked?'Attends la fin des combats et des vols engagés':war?'La paix suspend les attaques des deux camps':
    status==='neutral'?'Commerce dès 30 de confiance · don +15':status==='trade'?'Alliance dès 65 · livraison +5 · don +15':
    'Renforts automatiques · fret +50 % · sondes moins chères'
  }
  if(v.panel==='commerce'){
   if(!N.field(s,v.from)?.owned){v.from=0;v.to=best(s,v)}
   const ids=buyers(s,v.from)
   if(!ids.includes(v.to))v.to=ids[0]
   const a=v.from,b=v.to
   put('h2',N.name(a)+' → '+(b==null?'?':N.name(b)))
   put('#scope-count',g.routes.length+'/'+G.limit(s)+' lignes · '+g.earned+' métal livré')
   cmd('port','city','Départ · '+N.name(a),ports(s).length===1)
   if(!ids.length){
    cmd('diplomacy','tree','Négocier')
    return 'Conquiers un système ou signe un accord commercial'
   }
   cycle('market',ids.length<2)
   const {span,value}=G.quote(s,a,b),block=G.block(s,a,b)
   const exists=g.routes.some(f=>f.from===a&&f.to===b||f.from===b&&f.to===a)
   cmd('charter','cargo',exists?'Déjà reliés':'Ouvrir · 60',!!block||money<60||full||exists)
   return block||(full?'Limite atteinte · étends ton territoire':G.goods[worlds[a].good]+' → '+G.goods[worlds[b].good]+' · +'+value+' métal / '+span+' s')
  }
  if(v.panel==='manifest'){
   const f=g.routes.find(f=>f.id===v.line)
   put('h2',N.name(f.from)+' → '+N.name(f.to))
   put('#scope-count','Ligne '+(1+g.routes.indexOf(f))+'/'+g.routes.length+' · niveau '+f.level+' · '+f.trips+' livraisons')
   cycle('line',g.routes.length===1)
   if(f.level<3)cmd('upgrade','more','Améliorer · '+90*f.level,money<90*f.level||f.blocked)
   cmd('retire','x','Fermer la ligne')
   return G.block(s,f.from,f.to)||'+'+G.quote(s,f.from,f.to,f.level).value+' métal dans '+Math.ceil(f.left)+' s · cumul '+g.earned
  }
  cmd('prev','back','',false,false,'Secteur précédent')
  cmd('next','go','',false,false,'Secteur suivant')
  if(g.known.length<48)cmd('frontier','aim','Frontière')
  if(seen)cmd('visit','focus',v.sending?'Cibler ici':'Entrer',false,true)
  else cmd('survey','stars','Explorer · '+G.price(s),!G.surveyable(s,r.id)||money<G.price(s))
  if(v.sending)return N.name(v.index)+' · '+v.selected.length+' vaisseaux · choisis un secteur'
  if(!seen)return G.surveyable(s,r.id)?'Sonde huit systèmes et établis le premier contact':'Explore un secteur voisin pour ouvrir le passage'
  const fields=G.local(s,r.id),ids=[...new Set(fields.map(b=>b.faction).filter(Boolean))]
  return fields.filter(b=>b.owned).length+'/8 sous contrôle · '+(ids.map(id=>D.names[id]).join(' · ')||'Aucune faction')
 }
 return {select,action,rows}
})()
