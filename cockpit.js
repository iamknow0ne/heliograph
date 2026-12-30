'use strict';
// Each symbol uses the same optical grid in the instrument panel and in orbit.
window.Cockpit=(()=>{
 const paths={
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
 const tabs=['sail','flux','lab','games','atlas','memory','cargo','city','sector','sea','tower','auto','stars','tree','route']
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
 return {icon,fill,patch,bind}
})()
