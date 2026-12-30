'use strict';
// Each symbol uses the same optical grid in the instrument panel and in orbit.
window.Cockpit=(()=>{
 const paths={
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  compass:'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M16.7 7.3l-2.9 6.5-6.5 2.9 2.9-6.5zM10.2 10.2l3.6 3.6',
  orbit:'M7 12a5 5 0 1 1 10 0 5 5 0 1 1-10 0M16.7 8.6c8.3-2.8 6.9.9-2.9 5.3S-3 18.6 7.3 11M19 3h2m-1-1v2',
  link:'M8 6h8m-7 12h6M5 9v5M19 9v5M2 6a3 3 0 1 0 6 0 3 3 0 1 0-6 0M16 6a3 3 0 1 0 6 0 3 3 0 1 0-6 0M2 17a3 3 0 1 0 6 0 3 3 0 1 0-6 0M16 17a3 3 0 1 0 6 0 3 3 0 1 0-6 0M7 8l10 7',
  people:'M5 8a3.5 3.5 0 1 0 7 0 3.5 3.5 0 1 0-7 0M2 20v-1a6.5 5 0 0 1 13 0v1M16 5a3.5 3.5 0 0 1 0 7m1 3q5 .5 5 5',
  banner:'M5 21V4q4-3 8 0t8 0v10q-4 3-8 0t-8 0',
  trade:'M3 8h17l-5-5m6 13H4l5 5',
  mine:'M3 20 16 7m-8-4q11 0 13 13L8 3ZM3 20l1 1M9 15l-4 5',
  leaf:'M4 20 16 8M6 17C0 7 11 5 20 3c0 11-2 19-14 14Z',
  factory:'M3 21V10l6 4v-4l6 4V4h4l2 17zM7 17h1m3 0h1m3 0h1',
  road:'M2 21 8 3m8 0 6 18M12 4v2m0 4v3m0 4v4',
  wrench:'M21 7a6 6 0 0 1-8 6L5 21a2 2 0 0 1-3-3l8-8a6 6 0 0 1 7-7l-4 4 4 4z',
  truck:'M2 6h12v11H8m-4 0H2zm12 4h4l4 4v3h-2m-4 0h-2M4 18a2 2 0 1 0 4 0 2 2 0 1 0-4 0m12 0a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
  clock:'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M12 6v6l4 2',
  signal:'M12 9v12m-4 0h8M8 5a6 6 0 0 0 0 9m8-9a6 6 0 0 1 0 9M5 2a10 10 0 0 0 0 15M19 2a10 10 0 0 1 0 15M12 9h.1',
  alert:'M11 4Q12 2 13 4l9 15q1 2-2 2H4q-3 0-2-2zM12 9v5m0 3v.2',
  governor:'M12 2 3 6v6q0 6 9 10 9-4 9-10V6zM8 12l3 3 5-6',
  rules:'M3 3h6v6H3zM15 15h6v6h-6zM6 9v9h9M6 13h8q4 0 4-4V5m-3 3 3-3 3 3',
  coin:'M3 7a9 4 0 1 0 18 0 9 4 0 1 0-18 0M3 7v10a9 4 0 1 0 18 0V7M3 12a9 4 0 1 0 18 0',
  glass:'M12 2l6 6v9l-6 5-6-5V8zM6 8l6 3 6-3m-6 3v11',
  alloy:'M2 10l4-5h12l4 5-4 8H6zM2 10h20M6 18l3-8 2-5',
  chip:'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3',
  hull:'M3 5h18l-3 11-6 5-6-5zM3 5l9 5 9-5M12 10v11',
  gate:'M3 21h18m-16 0V11a7 8 0 0 1 14 0v10M9 21V11a3 4 0 0 1 6 0v10',
  sun:'M7 12a5 5 0 1 1 10 0 5 5 0 1 1-10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
  ring:'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M7 12a5 5 0 1 0 10 0 5 5 0 1 0-10 0M3 12h4m10 0h4M12 3v4m0 10v4',
  radar:'M21 12a9 9 0 1 1-9-9M17 12a5 5 0 1 1-5-5m0 5 9-9M12 12h.2',
  blade:'M4 3l4 1 11 14m-5-1 4-4m-1 4 4 4M20 3l-4 1L4 18m2-5 5 5m-4-1-4 4',
  fort:'M3 4h4v4h3V4h4v4h3V4h4v8l-2 2v7H5v-7l-2-2zM10 21v-4a2 2 0 1 1 4 0v4',
  aid:'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',
  gift:'M3 9h18v4H3zM5 13v8h14v-8M12 9v12M12 9C-1 8 9-4 12 9c13-1 3-13 0 0Z',
  off:'M6 6h12v12H6z',
  save:'M4 3h13l4 4v14H3V3zM8 3v6h8V3M7 21v-7h10v7',
  scroll:'M5 3h10l4 4v14H5zM14 3v5h5M9 12h6m-6 4h4',
  rocket:'M10 15 6 11C11 4 15 3 21 3c0 6-1 10-8 15zM7 10H4l-2 5 5-1m7 3v5l-4-1v-4M7 17l-4 4M14 9a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0',
  box3d:'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5m-9 5v10M7 12v3m10-3v3',
  formation:'M12 3l4 7-4-1-4 1zM6 13l4 7-4-1-4 1zm12 0 4 7-4-1-4 1z',
  expand:'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5M4 4l5 5m6 0 5-5M4 20l5-5m6 0 5 5',
  x:'M5 5l14 14m0-14L5 19',back:'M20 12H4m7-7-7 7 7 7',more:'M5 12h14M12 5v14',less:'M5 12h14',
  spin:'M20 10a8 8 0 1 0-1 7M20 4v6h-6',
  aim:'M12 2v5m0 10v5M2 12h5m10 0h5M5 12a7 7 0 1 1 14 0 7 7 0 1 1-14 0M11 12h2',
  eye:'M2 12q10-15 20 0-10 15-20 0M9 12a3 3 0 1 1 6 0 3 3 0 1 1-6 0',
  log:'M12 6Q8 3 3 5v14q5-2 9 1 4-3 9-1V5q-5-2-9 1v14M6 9h3m-3 4h3m6-4h3m-3 4h3',
  settings:'M3 6h4m4 0h10M3 12h11m4 0h3M3 18h6m4 0h8M7 4h4v4H7zM14 10h4v4h-4zM9 16h4v4H9z',
  fire:'M14 2 4 14h7l-1 8 10-13h-7z',
  buy:'M3 16h12v4H3zM6 16v-6l5-5 4 4-4 4-2-1M16 4h6m-3-3v6',
  fleet:'M12 2l6 13-6-3-6 3zM5 11 2 21l6-3m11-7 3 10-6-3M12 16v5',
  sail:'M11 2 3 16h8zM14 7l7 9h-7zM3 19h18l-4 3H7z',
  flux:'M2 6h8c5 0 5 12 10 12h2M2 18h7c5 0 5-12 11-12h2M18 3l4 3-4 3m0 6 4 3-4 3',
  lab:'M8 3h8m-6 1v6L4 19q-1 2 2 2h12q3 0 2-2l-6-9V4M7 15h10m-5 2h1',
  games:'M3 16 5 8q1-3 5-1h4q4-2 5 1l2 8q0 4-4 1l-2-2H9l-2 2q-4 3-4-1M7 11h4m-2-2v4m6-2h.4m2-2h.4',
  atlas:'M7 12a5 8 35 1 1 10 0 5 8 35 1 1-10 0M7 5C-3 7 4 16 17 18c7 0 6-5 1-8M12 12h.2',
  memory:'M12 2 3 8l9 14 9-14zM3 8h18M9 8l3 14 3-14-3-6z',
  cargo:'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5m-9 5v10M7 5l9 5v4',
  city:'M2 21h20M4 21V10h5v11m0-14 4-4 4 4v14m0-9h4v9M13 9v1m0 4v1M6 6h1',
  sector:'M12 2 3 6v6q1 7 9 10 8-3 9-10V6zM8 13l4-6 4 6-4-2z',
  sea:'M3 17q2 2 5 0 2-2 4 0 2 2 4 0 2-2 5 0M3 21q2 2 5 0 2-2 4 0 2 2 4 0 2-2 5 0M5 13l5-9 4 7 2-3 4 5',
  tower:'M4 21h16M8 21l2-11h4l2 11M8 10h8V6l-4-3-4 3zM2 6l3 1M2 11l3-1m14-3 3-1m-3 4 3 1',
  auto:'M5 7h14l2 3v8H3v-8zM12 7V3M10 3h4M8 11v3m8-3v3M7 18v2m10-2v2',
  stars:'M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5zM4 3v4M2 5h4m12 13h4m-2-2v4',
  tree:'M10 3h4v4h-4zM3 16h5v5H3zM16 16h5v5h-5zM12 7v5H5v4m7-4h7v4',
  send:'M3 3l19 9-19 9 3-9zM6 12h10',
  route:'M4 19l5-10 6 6 5-11M15 5l5-1 1 5',
  focus:'M12 2v5M2 12h5m10 0h5M12 17v5m-4-10a4 4 0 1 1 8 0 4 4 0 1 1-8 0',
  pause:'M7 5h3v14H7zM14 5h3v14h-3z',play:'M6 4v16l14-8z',
  go:'M4 12h16m-7-7 7 7-7 7',
  check:'M4 13l5 5L20 6',
  help:'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0m6-3a3 3 0 1 1 4 3l-1 2m0 3v.2'
 }
 const icon=k=>'<svg class="glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(paths[k]||paths.aim)+'"/></svg>'
  const ruleSymbols=['fire','lab','sail','flux','city','truck','compass','sector','signal','people','fort','settings','clock','gate','factory','leaf','scroll','cargo','tower','orbit','scroll']
 const factorySymbols=['coin','truck','settings','factory','fire','flux','go','signal','rocket','lab']
 const governors=['radar','banner','city','trade','fleet','fort','route','aid']
 const goods=['glass','alloy','fire','chip','hull','gate']
 const structures=['sun','ring','orbit']
 const pages=['factory','compass','lab','auto','rules']
 const legacySymbols={start:'rocket',auto:'auto',orbit:'eye',rescue:'aid',design:'aim',rush:'truck',feed:'factory',levy:'cargo',boost:'fire',supply:'truck',invest:'coin',launch:'rocket'}
 const civic={gift:'gift',peace:'banner',ally:'governor',trade:'trade',license:'scroll',bank:'coin',stop:'pause',when:'rules',limit:'aim',toggle:'check',delete:'x'}
 const pathsTo={frontier:'radar',fleet:'fleet',cities:'city',trade:'trade',diplomacy:'people',governor:'governor',industry:'factory',colonize:'banner',crisis:'alert',network:'gate',road:'aim',map:'box3d'}
 const warIcons={works:'wrench',passage:'gate',network:'link',commerce:'trade',diplomacy:'people',routes:'route',support:'aid',recruit:'fleet',settle:'banner',found:'city',frontier:'compass',survey:'radar',yard:'wrench',hold:'fort',sweep:'blade',shape:'formation',challenge:'alert',incursion:'blade',hostilities:'blade','deal-gift':'gift','deal-ally':'governor','deal-peace':'banner','deal-trade':'trade'}
 const resourceSets=[
  ['fire','hull','rocket','fleet'],['mine','glass','alloy','cargo'],['glass','sun','chip','signal'],['flux','leaf','cargo','city'],
  ['glass','signal','chip','log'],['orbit','tower','gate','route'],['flux','stars','ring','sun'],['signal','compass','people','link']
 ]
 function symbol(b){
  const [type,op,j,n]=b.dataset.act.split('-')
  if(type==='room')return ['','city','signal','hull','clock','factory','orbit'][op]
  if(type==='deck')return ['compass','sail','log'][op]
  if(type==='game')return 'games'
  if(type==='xpage')return pages[op]
  if(type==='tab'&&(b.closest('.exNav,.voybar,.bank,.cf')||b.classList.contains('exlink')))return tabs[op]
  if(type==='jump')return 'rocket'
  if(type==='core'){
   if(op==='rule')return ruleSymbols[j]
   if(op==='pause')return b.textContent.includes('Reprendre')?'play':'pause'
   return ({all:'play',none:'off',launch:'rocket',plan:'scroll',balance:'flux',align:'clock',node:'signal',restore:'wrench',power:'fire',wake:'people'})[op]
  }
  if(type==='ex'){
   if(op==='rule')return factorySymbols[j]
   if(op==='invest')return ['factory','coin','fire'][j]
   if(op==='focus')return resourceSets[window.Expansion.era(s.expansion)][j]
   return ({add:'more',load:'log',save:'save',enable:'play',stop:'off',batch:'coin',pulse:'fire',send:'truck',next:'go',relay:'signal',design:'scroll'})[op]
  }
  if(type!=='legacy')return
  if(op==='civ')return j==='add'?governors[n]:civic[j]
  if(op==='crisis')return j==='job'?['wrench','fort','truck','people','signal'][n]:['aim','link','cargo'][n]
  if(op==='to')return pathsTo[j]
  if(op==='mode')return ['leaf','wrench','sector'][j]
  if(op==='build')return structures[j]
  if(op==='priority')return ['flux','chip','hull','gate'][j]
  return legacySymbols[op]
 }
 function decorate(root){
  for(const b of root.querySelectorAll('button[data-act]')){
   if(b.closest('nav,.cf-tabs,.cf-site')||b.querySelector('svg'))continue
   const key=symbol(b)
   if(!key)continue
   b.dataset.pict=key
   b.insertAdjacentHTML('afterbegin',icon(key))
   if(b.matches('[data-act^="core-rule-"],[data-act^="ex-rule-"],[data-act^="legacy-civ-toggle-"]')){
    b.setAttribute('aria-pressed',String(b.classList.contains('on')))
   }
  }
 }
 const tabs=['sail','flux','lab','games','atlas','memory','cargo','city','sector','sea','tower','auto','stars','tree','link']
 function bind(){
  for(const [cmd,key,title] of [['log','log','Journal de bord'],['settings','settings','Réglages et sauvegarde'],['orbit','expand','Agrandir la carte 3D']]){
   const b=document.querySelector('header [data-act='+cmd+']')
   b.innerHTML=icon(key);b.title=title;b.setAttribute('aria-label',title)
  }
 }
 // Only a deliberate change of view should replace controls or center
 // the tab rail. Live ticks keep native focus, open disclosures and gestures.
 function patch(a,b){
  if(a.isEqualNode(b))return
  if(a.nodeName!==b.nodeName||a.nodeType===1&&(a.id!==b.id||a.dataset.act!==b.dataset.act)){
   a.replaceWith(b.cloneNode(true));return
  }
  if(a.nodeType!==1){a.nodeValue=b.nodeValue;return}
  if(a.id==='waypoint')return // populated independently by Compass
  for(const x of Array.from(a.attributes)){
   if(x.name==='open'&&a.tagName==='DETAILS')continue
   if(!b.hasAttribute(x.name))a.removeAttribute(x.name)
  }
  for(const x of b.attributes)if(a.getAttribute(x.name)!==x.value)a.setAttribute(x.name,x.value)
  reconcile(a,b)
 }
 function reconcile(dest,src){
  // Match named siblings even when a newly unlocked shortcut precedes them.
  let cur=dest.firstChild
  const key=n=>n.nodeType===1&&(n.id||n.dataset.act)
  for(const node of src.childNodes){
   if(cur&&key(node)&&key(cur)!==key(node)){
    let match=cur.nextSibling
    while(match&&key(match)!==key(node))match=match.nextSibling
    if(match){
     while(cur!==match){const old=cur;cur=cur.nextSibling;old.remove()}
    }else if(key(cur)){dest.insertBefore(node.cloneNode(true),cur);continue}
   }
   if(!cur){dest.append(node.cloneNode(true));continue}
   const next=cur.nextSibling
   patch(cur,node)
   cur=next
  }
  while(cur){const old=cur;cur=cur.nextSibling;old.remove()}
 }
 function fill(dest,html,keep=true,work=false){
  if(!keep){
   dest.innerHTML=html
   if(work)update(dest,true)
   return
  }
  const next=document.createElement('template')
  next.innerHTML=html
  if(work)update(next.content,false)
  reconcile(dest,next.content)
 }
 function update(root,center){
  decorate(root)
  for(const button of root.querySelectorAll('nav button')){
   const k=+button.dataset.act.slice(4),label=button.textContent
   button.title=label;button.setAttribute('aria-label',label)
   const active=button.classList.contains('on')
   if(active){
    button.setAttribute('aria-current','page')
    if(center)requestAnimationFrame(()=>{
     if(!button.isConnected)return
     const rail=button.closest('nav')
     if(rail&&rail.scrollWidth>rail.clientWidth)
      rail.scrollLeft=button.offsetLeft+(button.offsetWidth-rail.clientWidth)/2
    })
   }
   button.innerHTML=icon(tabs[k])+'<span>'+label+'</span>'
   if(label.includes('✦'))button.classList.add('dot')
  }
  for(const b of root.querySelectorAll('button[data-act^=buy-],button[data-act^=ship-],button[data-act^=tech-]')){
   const [key,id]=b.dataset.act.split('-')
   const sym=key==='buy'?['sail','tower','aim','fire','buy','atlas','fleet','stars','tree'][id]||'stars':key==='ship'?'send':'lab'
   b.classList.add('has-symbol');b.insertAdjacentHTML('afterbegin',icon(sym))
  }
  for(const b of root.querySelectorAll('button[data-act^=fleet-],button[data-act^=more-],button[data-act^=core-left-],button[data-act^=core-right-]')){
   const [a,k]=b.dataset.act.split('-')
   const key=a==='core'?k==='left'?'back':'go':a==='more'?'more':'less'
   b.title=b.getAttribute('aria-label')||b.textContent;b.setAttribute('aria-label',b.title)
   b.innerHTML=icon(key)
  }
 }
 return {icon,fill,patch,bind,decorate,goods,structures,warIcons}
})()
