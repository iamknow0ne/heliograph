'use strict';
window.Orbit=(()=>{
 const {sin,cos,hypot,PI}=Math
 const clamp=(v,l,h)=>Math.max(l,Math.min(v,h))
 const names=['Le phare','Rive','La ceinture','Atlas','La galaxie','Les colonies']
 const title=n=>names[n]||'Filament '+(n-5).toLocaleString('fr-FR')
 const limit=s=>s.core.generations>=3?6+Math.floor(s.expansion.n/5):s.phase>=17?5:s.phase>=9?4:s.phase>=6?3:s.phase>=4?2:s.phase?1:0
 const observer=document.createElement('div')
 observer.id='telescope';observer.hidden=true;observer.setAttribute('role','dialog');observer.setAttribute('aria-modal','true')
 observer.setAttribute('aria-label','Observatoire en trois dimensions')
 observer.innerHTML=`
  <canvas aria-label="Glisse pour tourner et pince pour zoomer"></canvas>
  <div class="scope-labels"></div>
  <div class="scope-top"><div><small>OBSERVATOIRE　/　<span id="scope-scale"></span></small><h2></h2><span id="scope-count"></span></div>
   <button data-lens="close" aria-label="Fermer la vue 3D">Fermer　×</button></div>
  <div class="scope-tools">
   <button data-lens="rotate" aria-pressed="false" aria-label="Rotation automatique" title="Rotation automatique">↻</button>
   <button data-lens="tags" aria-pressed="true" aria-label="Afficher les repères" title="Repères">◎</button>
   <button data-lens="home" aria-label="Recentrer" title="Recentrer"><svg aria-hidden="true" viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="7"/><path d="M12 1v6m0 10v6M1 12h6m10 0h6"/><circle cx="12" cy="12" r="1" fill="currentColor"/></svg></button>
  </div>
  <div class="scope-base">
   <div id="scope-info"></div>
   <div class="scope-track"><button data-lens="in" aria-label="Zoom avant">+</button>
   <input type="range" min="-.36" max="1" step=".001" aria-label="Échelle">
   <button data-lens="out" aria-label="Zoom arrière">−</button></div>
   <div class="scope-links"></div>
  </div>`
 document.body.append(observer)
 const el=q=>observer.querySelector(q),canvas=el('canvas'),slider=el('input')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 let z=0,target=0,yaw=.38,pitch=.32,maximum=-1,rotating=!reduced,tags=true,selected=-1,level=-1,previous=0
 let draw,back,failed=false,seed,tracking=true
 const hands=new Map()
 const tagButtons=Array.from({length:10},(_,i)=>{
  const b=document.createElement('button');b.dataset.lens='tag'+i
  const stem=document.createElement('i')
  el('.scope-labels').append(stem,b);return b
 })
 function go(next){
  target=clamp(next,-.36,maximum+.24);slider.value=target
  tracking=target>=maximum
 }
 function links(n){
  maximum=n;slider.max=n+.24
  const indices=Array.from(new Set([0,1,2,3,4,5,6,n])).filter(i=>i<=n)
  el('.scope-links').innerHTML=indices.map(k=>'<button data-lens="go'+k+'">'+(k===n&&n>6?'Frontière':title(k))+'</button>').join('')
 }
 function center(){yaw=.38;pitch=.32;selected=-1}
 function open(state){
  if(seed!==state.core.key){seed=state.core.key;z=target=limit(state);center();tracking=true}
  links(limit(state));go(tracking?maximum:target)
  back=document.activeElement;observer.hidden=false;previous=0
  document.body.classList.add('scoping')
  for(const node of document.querySelectorAll('body>main,body>header'))node.inert=true
  el('[data-lens=close]').focus({preventScroll:true})
  el('[data-lens=rotate]').setAttribute('aria-pressed',rotating)
  try{draw??=window.Prism(canvas);failed=!draw}catch(err){console.error(err);failed=true}
  if(failed)failure()
 }
 function failure(){
  failed=true
  el('h2').textContent='Vue 3D indisponible'
  el('#scope-info').textContent='WebGL 2 est nécessaire. Ferme cette vue pour continuer à jouer.'
 }
 function close(){
  observer.hidden=true;hands.clear()
  document.body.classList.remove('scoping')
  for(const node of document.querySelectorAll('body>main,body>header'))node.inert=false
  back?.focus({preventScroll:true})
 }
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();failure()})
 canvas.addEventListener('webglcontextrestored',()=>{draw=window.Prism(canvas);failed=!draw})
 observer.addEventListener('click',e=>{
  const cmd=e.target.closest('button')?.dataset.lens
  if(!cmd)return
  if(cmd==='close')close()
  if(cmd==='in')go(target-.25)
  if(cmd==='out')go(target+.25)
  if(cmd==='tags'){tags=!tags;e.target.setAttribute('aria-pressed',tags);selected=-1}
  if(cmd==='rotate'){rotating=!rotating;e.target.setAttribute('aria-pressed',rotating)}
  if(cmd==='home'){center();go(Math.round(z))}
  if(cmd.startsWith('go'))go(+cmd.slice(2))
  if(cmd.startsWith('tag'))selected=selected===+cmd.slice(3)?-1:+cmd.slice(3)
 })
 slider.oninput=()=>go(+slider.value)
 window.addEventListener('keydown',e=>{
  if(observer.hidden)return
  if(e.key==='Escape')close()
  if(e.key==='+')go(target-.2)
  if(e.key==='-')go(target+.2)
  if(e.target!==slider&&e.key.startsWith('Arrow')){
   e.preventDefault();yaw+=.12*((e.key==='ArrowRight')-(e.key==='ArrowLeft'))
   pitch=clamp(pitch+.12*((e.key==='ArrowUp')-(e.key==='ArrowDown')),-1.45,1.45)
  }
 })
 canvas.addEventListener('wheel',e=>{
  e.preventDefault();go(target+clamp(e.deltaY*(e.deltaMode?.042:e.ctrlKey?.009:.00145),-.32,.32))
 },{passive:false})
 canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId);hands.set(e.pointerId,[e.clientX,e.clientY])
 }
 canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=e=>hands.delete(e.pointerId)
 canvas.onpointermove=e=>{
  const last=hands.get(e.pointerId)
  if(!last)return
  const x=e.clientX,y=e.clientY
  if(hands.size===1){
   yaw-=(x-last[0])*.008;pitch=clamp(pitch+(y-last[1])*.007,-1.45,1.45)
  }else{
   const [u,v]=Array.from(hands.values()).find(p=>p!==last)
   go(target+Math.log(Math.max(8,hypot(last[0]-u,last[1]-v))/Math.max(8,hypot(x-u,y-v)))/Math.log(12))
  }
  hands.set(e.pointerId,[x,y])
 }
 function system(a,s,t){
  const sun=[-.72,0,-.44],gold='#ffd79c',ice='#9ee5ff',c=s.core
  const accent=Gene.paths[s.genes.path]?.color||'#94edcf'
  const orbit=(r,b,h=0)=>[sun[0]+r*cos(b),.12*r*sin(b)+h,sun[2]+r*sin(b)]
  a.sphere(sun,.235,'#ffe9b2',1)
  a.glow(sun,2.1,'#ff9944',.93);a.glow(sun,.86,gold,.78)
  a.label(sun,'Soleil',fmt(flows(s).raw)+' grains / s')
  for(let i=0;i<5;i++){
   const r=.31+i*.023
   a.ring(sun,r,.0027,gold,[.12*i-.4,t*.08,.2*i],1)
   for(let j=0;j<12;j++)a.point(orbit(r,i+j*PI/6+t*(i+1)*.06,.08*cos(i+j)),.022,gold,.9)
  }
  for(let i=0;i<4;i++){
   const r=[.58,.85,1.28,1.99][i],b=(s.core.key%137)*.1+i*3+t*.095/(i+1)
   const pos=i===1?[0,0,0]:orbit(r,b)
   for(let k=0;k<120;k++)a.line(orbit(r,k*PI/60),orbit(r,(k+1)*PI/60),ice,.19)
   if(i!==1){
    a.planet(pos,i===3?.16:.076,['#943924',ice,'#4966a3','#905a38'][i],s.core.key+i)
    if(i===3)for(let k=0;k<7;k++)a.ring(pos,.21+.014*k,.003,gold,[-.12,.6,.35],.45)
    a.line(pos,[0,0,0],accent,.26)
    for(let k=0;k<=c.nodes[i];k++){
     const v=(t*.13+k/(c.nodes[i]+1))%1
     a.point(pos.map(n=>n*v),.03,accent)
    }
   }
   a.label(pos,['Les miroirs','Rive','Le chantier','La géante'][i],
    [fmt(s.counts[4]||0)+' machines',fmt(s.city)+' foyers',fmt(s.a[3])+' plaques',routes(s)+' routes ouvertes'][i])
  }
  for(let i=0;i<520;i++){
   const b=i*2.39996+t*.026,r=1.48+.31*sin(i*182.78)**2
   const p=orbit(r,b,sin(i*1.35)*.072)
   if(i%8===0)a.box(p,[.022,.013,.018],'#bca889',[i,t*.1,i*.7],.15)
   else a.point(p,.006+.013*(i%3),gold,.68)
  }
  for(let i=0;i<Math.min(64,5+s.counts[4]);i++){
   const b=t*.15+i*.3,p=orbit(1.05,b)
   a.box(p,[.07,.006,.034],accent,[.23,-b,-.3],.3)
   a.glow(p,.068,accent,.65)
  }
 }
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
 function hud(s,labels,camera,w,h){
  const n=clamp(Math.round(z),0,maximum),local=labels.filter(l=>l.level===n)
  if(level!==n){selected=-1;level=n}
  el('h2').textContent=title(n)
  el('#scope-scale').textContent='ÉCHELLE '+String(n+1).padStart(2,'0')+'　·　10^'+(Math.log10(12)*z).toFixed(2)
  el('#scope-count').textContent=fmt(s.a[0])+' ϟ　+'+fmt(flows(s).net)+'/s'+(s.phase>=6?'　·　'+routes(s)+' routes':'')+(s.core.generations?'　·　'+fmt(s.core.generations)+' générations':'')
  el('#scope-info').textContent=local[selected]?local[selected].name+'　·　'+local[selected].detail:maximum===0?'Le premier signal révélera Rive.':'Glisse pour tourner　·　Molette ou pincement pour zoomer'
  for(const link of el('.scope-links').children)link.classList.toggle('here',+link.dataset.lens.slice(2)===n)
  const used=[]
  tagButtons.forEach((button,i)=>{
   const l=local[i],stem=button.previousElementSibling
   if(!tags||!l){button.hidden=stem.hidden=true;return}
   const d=4.5-dot(camera.eye,l.p),x=w*(1+dot(camera.right,l.p)*camera.focal[0]/d)/2,y=h*(1-dot(camera.up,l.p)*camera.focal[1]/d)/2
   const half=18+String(l.name).length*3.6
   if(d<=.1||x<=0||x>w||y<78||y>h-112){button.hidden=stem.hidden=true;return}
   const dir=Math.abs(x-w/2)<25?(i%2?1:-1):Math.sign(x-w/2)
   const gap=(n<2?.17:.052)*Math.min(w,h)
   const offsets=[dir,-dir].flatMap(sign=>[0,-38,38].map(dy=>[x+sign*(half+gap),y+dy]))
   const place=offsets.find(([a,b])=>a>=half+5&&a<w-half-(Math.abs(h/2-b)<90?62:6)&&b>106&&b<h-(w<670?186:145)&&!used.some(([u,v,r])=>Math.abs(u-a)<r+half&&Math.abs(v-b)<34))
   if(!place){button.hidden=stem.hidden=true;return}
   const [a,b]=place,dx=a-x-Math.sign(a-x)*(half-6),dy=b-y
   used.push([a,b,half]);button.hidden=false;stem.hidden=false
   stem.style.width=hypot(dx,dy)+'px';stem.style.transform='translate('+x+'px,'+y+'px) rotate('+Math.atan2(dy,dx)+'rad)'
   button.style.transform='translate('+a+'px,'+b+'px) translate(-50%,-50%)' 
   if(button.textContent!==l.name)button.textContent=l.name
   button.classList.toggle('here',selected===i)
  })
 }
 function frame(s,ms){
  if(failed||ms-previous<25)return
  try{
   const w=canvas.clientWidth,h=canvas.clientHeight
   if(!w||!h)return
   const dpr=Math.min(devicePixelRatio,1.75,Math.sqrt(2350000/(w*h)))
   if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)
   }
   if(limit(s)!==maximum){links(limit(s));if(tracking)go(maximum)}
   const dt=Math.min(.18,(ms-previous)/1000);previous=ms
   if(rotating&&!hands.size)yaw+=dt*.04
   const delta=target-z
   z=Math.abs(delta)<.002||reduced?target:z+Math.sign(delta)*Math.min(Math.abs(delta)*(1-Math.exp(-7*dt)),Math.max(2.1,Math.abs(delta)*1.8)*dt)
   const f=2.84*Math.min(1,w/h)
   const basis={right:[cos(yaw),0,-sin(yaw)],up:[-sin(yaw)*sin(pitch),cos(pitch),-cos(yaw)*sin(pitch)],eye:[sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)],focal:[f*h/w,f]}
   const t=reduced?0:s.time,layers=[]
   for(let i=Math.max(0,Math.floor(z));i<=Math.min(maximum,Math.ceil(z));i++){
    const diff=i-z
    const alpha=clamp(diff>0?(1-diff)/.58:(1+diff)/.32,0,1)
    if(alpha<.005)continue
    const paint=i<2?window.ObservatoryModels:i===2?system:window.DeepSpaceModels
    layers.push({level:i,scale:12**(diff>0?diff*.64:diff),alpha,paint:a=>paint(a,s,t,i)})
   }
   hud(s,draw(basis,t,layers),basis,w,h)
   observer.dataset.level=Math.round(z);observer.dataset.ready='true'
  }catch(e){failure();console.error(e);observer.dataset.error=e.message}
 }
 return {open,close,active:()=>!observer.hidden,frame,limit}
})()
