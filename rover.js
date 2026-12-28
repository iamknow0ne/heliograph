'use strict';
// Each map is accepted only after finding a route with its actual physics.
window.Rover=(()=>{
 const cmds={F:['↑','Avance'],L:['↶','Gauche'],R:['↷','Droite'],J:['⇈','Saut'],W:['◷','Attente'],2:['×2','Duo'],3:['×3','Trio']}
 const dirs=['↑','→','↓','←']
 function step(s,i,h) {
   const n=s.n
   if((h===1 && i%n===n-1)||(h===3 && i%n===0))return -1
   const j=i+[-n,1,n,-1][h]
   return j<0||j>=n*n?-1:j
 }
 function start(s){return {i:s.origin,h:s.heading,k:0,t:0}}
 function next(s,p,op,path) {
   let {i,h,k,t}=p
   t=s.d>=7?1-t:0
   if(op==='L') h=(h+3)%4
   if(op==='R') h=(h+1)%4
   if(op==='F'||op==='J'){
     const hop=op==='J'?step(s,i,h):i
     if(hop<0)return null
     let j=step(s,hop,h)
     if(j<0||s.map[j]==='#')return null
     const forced=s.map[j]
     if(forced==='o'){
       if(path) path.push([j,'hop'])
       j=s.tunnels[0]===j?s.tunnels[1]:s.tunnels[0]
       if(s.d>=9)h=(h+2)%4
       if(path)path.push([j,'warp'])
     }else if(typeof forced==='number'){
       if(path)path.push([j,'move'])
       j=step(s,j,forced)
     }else if(forced==='~'){
       while(s.map[j]==='~'){
         if(path)path.push([j,'move'])
         j=step(s,j,h)
       }
     }
     if(j<0||s.map[j]==='#'||s.map[j]==='|'&&t)return null
     if(path && forced!=='o')path.push([j,op==='J'?'hop':'move'])
     i=j
     if(s.beacons[k]===i)k++
   }
   return {i,h,k,t}
 }
 // No queue of programs can diverge. Every state is enqueued at most once.
 function route(s,from=start(s)) {
   const queue=[[from,'']],seen=new Set()
   for(let a=0;a<queue.length;a++){
     const [p,code]=queue[a]
     if(p.k===s.beacons.length)return code
     for(const op of s.ops){
       const q=next(s,p,op)
       if(!q)continue
       const key=(((q.k*s.n*s.n+q.i)*4+q.h)*2)+q.t
       if(!seen.has(key)){seen.add(key);queue.push([q,code+op])}
     }
   }
   return null
 }
 function generate(s) {
   const rand=n=>Math.floor(((s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0)/4294967296)*n)
   const {d,n}=s
   s.tape='';s.tip='';s.help=false
   for(let tryNo=0;;tryNo++){
     const free=Array.from({length:n*n},(_,i)=>i), take=()=>free.splice(rand(free.length),1)[0]
     s.origin=take()
     s.heading=rand(4)
     s.beacons=Array.from({length:2+(d>=3)+(d>=8)},take)
     s.map=Array(n*n).fill('.')
     s.tunnels=[];s.gems=[]
     if(tryNo<60){
       for(let j=0;j<n-1+Math.floor(d/2);j++)s.map[take()]='#'
       if(d>=3)s.gems=[take(),take()]
       if(d>=6){
         s.tunnels=[take(),take()]
         for(const i of s.tunnels)s.map[i]='o'
       }
       if(d>=4){
         for(let j=0;j<3;j++){
           const i=take(),options=[0,1,2,3].filter(h=>s.map[step(s,i,h)]==='.')
           if(options.length)s.map[i]=options[rand(options.length)]
         }
       }
       if(d>=7)for(let j=0;j<4;j++)s.map[take()]='|'
       if(d>=8)for(let j=0;j<3;j++)s.map[take()]='~'
     }
     const code=route(s)
     if(code && (tryNo>=60 || code.length>=9+d && code.length<=17+d)){
       s.par=code.length
       return
     }
   }
 }
 function create(seed,d,boost) {
   const s={seed:seed>>>0,d,boost,n:5+(d>=3)+(d>=5),stage:1,grades:[],ops:'FLR'+(d>=2?'J':'')+(d>=7?'W':'')}
   generate(s);return s
 }
 function trace(s,tape=s.tape){
   let p=start(s),raw=''
   const path=[[s.origin,'start']]
   for(const c of tape){
     const block=s.ops.includes(c)?c:raw.slice(-Number(c))
     if(!block.length||(!s.ops.includes(c)&&block.length!==Number(c)))return null
     for(const op of block){
       p=next(s,p,op,path)
       if(!p)return null
       raw+=op
       if(p.k===s.beacons.length)break
     }
   }
   const gems=s.gems.filter(i=>path.some(([j])=>i===j)).length
   const cost=Math.max(0,tape.length+2*Number(s.help)-3*gems)
   const grade=1+(cost<=s.par+s.boost+4)+(cost<=s.par+s.boost)
   return {p,path,raw,gems,cost,grade,done:p.k===s.beacons.length}
 }
 const score=s=>s.grades.length===2?Math.floor((s.grades[0]+s.grades[1])/2):null
 function act(s,a){
   if(score(s)||typeof a!=='string')return false
   if(a==='run'){
     const r=trace(s)
     if(!r.done)return false
     s.grades.push(r.grade)
     if(s.stage===1){s.stage++;generate(s)}
     return true
   }
   if(a==='undo' && s.tape.length)s.tape=s.tape.slice(0,-1)
   else if(a==='clear' && s.tape.length)s.tape=''
   else if(/^cut-\d+$/.test(a)&&Number(a.slice(4))<s.tape.length)s.tape=s.tape.slice(0,Number(a.slice(4)))
   else if(a==='hint'&&!trace(s).done){
     const path=route(s,trace(s).p)
     s.tip=path && path.length+s.tape.length<=80?cmds[path[0]][1]:'Revenez en arrière'
     s.help=true
     return true
   }else if(/^add-[FLRJW23]$/.test(a) && s.tape.length<80){
     const op=a.slice(-1)
     if(!(s.ops+(s.d?'23':'')).includes(op)||trace(s).done||!trace(s,s.tape+op))return false
     s.tape+=op
   }else return false
   s.tip=''
   return true
 }
 function board(s,r) {
   const n=s.n*50,x=i=>(i%s.n)*50+25,y=i=>Math.floor(i/s.n)*50+25
   const {p}=r
   let out='<svg class="rv-board" role="img" aria-label="Rover en '+String.fromCharCode(65+p.i%s.n)+(1+Math.floor(p.i/s.n))+' vers '+['le nord','l’est','le sud','l’ouest'][p.h]+'" viewBox="0 0 '+n+' '+n+'"><defs><linearGradient id="rv-tile" x2="0.4" y2="1"><stop stop-color="#1b3645"/><stop offset="1" stop-color="#0e1a25"/></linearGradient><radialGradient id="rv-ring"><stop stop-color="#121739"/><stop offset=".7" stop-color="#8250aa"/><stop offset="1" stop-color="#1d2143"/></radialGradient></defs>'
   s.map.forEach((v,i)=>{
     out+='<g transform="translate('+x(i)+' '+y(i)+')"><rect x="-24" y="-24" width="48" height="48" rx="6" fill="url(#rv-tile)"/><path stroke="#507486" fill="none" d="M-19 -14v-5h5m33 33v5h-5"/>'
     if(v==='#')out+='<path d="M-21 7L-12 -11L3 -17L17 -7L22 12L4 20L-15 17Z" fill="#573e3c"/><path d="M-21 7L-12 -11L3 -17L17 -7L0 8L-11 0Z" fill="#a56857"/><path d="M-12 -11L3 -17L17 -7L6 -11L-11 0Z" fill="#e1a683"/><path fill="#342b30" d="M3 19L0 8L17 -7L11 7L22 12Z"/>'
     else if(v==='o')out+='<circle r="19" fill="url(#rv-ring)" stroke="#d7a6fd"/><ellipse rx="12" ry="15" stroke="#f0c2ff" fill="none" transform="rotate(42)"/>'
     else if(v==='|')out+='<path stroke="'+(p.t?'#9ef7d4':'#ff9b96')+'" stroke-width="4" d="M-15 -15v30M15 -15v30'+(p.t?'':'M-14 -14L14 14M14 -14L-14 14')+'"/>'
     else if(v==='~')out+='<path fill="#296b89" d="M-18 -18H18V18H-18Z"/><path d="M-16 9L9 -16M-11 16L16 -11M0 16L16 0" stroke="#8bdff4" stroke-width="3"/>'
     else if(typeof v==='number')out+='<path transform="rotate('+v*90+')" stroke="#e29ad6" fill="none" stroke-width="4" d="M-11 0L0 -10L11 0M-11 10L0 0L11 10"/>'
     else if(s.gems.includes(i))out+='<path fill="#7beac2" stroke="#bafbf2" d="M0 -13L9 -2L0 13L-9 -2Z"/><path fill="#34757b" d="M0 12L-9 -2H9Z"/>'
     else if(i===s.origin)out+='<circle r="15" fill="none" stroke="#86d5f1" stroke-dasharray="3 4" stroke-width="3"/>'
     else out+='<circle r="1.5" fill="#5f8090"/>'
     out+='</g>'
   })
   for(let j=1;j<r.path.length;j++){
     const [a]=r.path[j-1],[b,mode]=r.path[j]
     out+='<path fill="none" stroke="'+(mode==='warp'?'#d590f9':'#74e3d7')+'" stroke-width="3" stroke-linecap="round" opacity=".8" '+(mode!=='move'?'stroke-dasharray="2 6" ':'')+'d="M'+x(a)+' '+y(a)+'L'+x(b)+' '+y(b)+'"/>'
   }
   s.beacons.forEach((i,j)=>{
     const ready=j===p.k,ok=j<p.k,c=ok?'#89efd5':ready?'#ffcd77':'#a6b6ca'
     out+='<g transform="translate('+x(i)+' '+y(i)+')">'+(ready?'<circle r="20" stroke="#ffc166" fill="none" stroke-dasharray="5 4"/>':'')+'<circle r="14" fill="'+c+'"/><text text-anchor="middle" fill="#10212a" y="6" font-size="18" font-weight="bold">'+(ok?'✓':j+1)+'</text></g>'
   })
   out+='<g transform="translate('+x(p.i)+' '+y(p.i)+') rotate('+(90*p.h)+')"><circle r="21" fill="#051019" stroke="#91e3f7"/><path d="M-10 -10L0 -22L10 -10Z" fill="#f3ce83"/><path d="M-13 -6V11M13 -6V11" stroke="#87c7de" stroke-width="6" stroke-dasharray="4 2"/><rect x="-9" y="-10" width="18" height="24" rx="5" fill="#f6f7df"/><rect x="-7" y="-5" width="14" height="9" rx="3" fill="#142535"/><circle cx="-3" r="2" fill="#80f2ef"/><circle cx="3" r="2" fill="#80f2ef"/><path stroke="#5299af" stroke-width="2" d="M-5 8H5"/></g></svg>'
   return out
 }
 function button(a,t,on=true,css=''){return '<button data-act="mission-'+a+'" class="'+css+'"'+(on?'':' disabled')+'>'+t+'</button>'}
 function view(s){
   const r=trace(s),done=score(s),limit=s.par+s.boost
   let html='<div class="rover"><div class="rv-top"><b>Trajet '+s.stage+'/2'+(s.grades.length?' · '+'★'.repeat(s.grades[0]):'')+'</b><span>Coût '+r.cost+' · ★★★ ≤ '+limit+' · ★★ ≤ '+(limit+4)+'</span></div>'
   html+=r.done?'Trajet prêt · '+'★'.repeat(r.grade):'Programmez le rover vers les balises dans l’ordre. '+(s.d>=7?'Les portes changent à chaque instruction.':'Le triangle doré indique l’avant.')
   html+=board(s,r)
   if(done)return html+'Trajets transmis · '+'★'.repeat(done)+'</div>'
   html+='<div class="rv-status">Cap '+dirs[r.p.h]+' · '+(r.done?'Balises reliées':'Cible '+(r.p.k+1)+'/'+s.beacons.length)+(s.gems.length?' · ◆ '+r.gems+'/2':'')+(s.tip?' · <b>'+s.tip+'</b>':'')+'</div>'
   html+='<div class="rv-code">'+([...s.tape].map((c,i)=>button('cut-'+i,cmds[c][0])).join('')||'Programme vide · choisissez une instruction')+'</div>'
   html+='<div class="rv-ctrl">'
   for(const c of 'LFR'+s.ops.slice(3)+(s.d?'23':''))html+=button('add-'+c,'<strong>'+cmds[c][0]+'</strong>'+cmds[c][1],!r.done&&s.tape.length<80&&!!trace(s,s.tape+c))
   html+='</div><div class="rv-edit">'+button('undo','Annuler',s.tape.length)+button('clear','Effacer',s.tape.length)+button('hint','Indice'+(s.help?'':' +2'),!r.done)+'</div>'
   if(r.done)html+=button('run',s.stage===1?'Transmettre · trajet suivant':'Transmettre les relevés',true,'gold rv-send')
   if(s.tape.length>=80&&!r.done)html+='<b>Mémoire pleine · retirez des commandes.</b>'
   html+='<div class="rv-guide">Le tracé prédit la position finale. Touchez une instruction du programme pour la retirer avec sa suite.'
   if(s.d)html+='<div>×2 et ×3 rejouent les deux ou trois dernières instructions une fois pour un seul point.</div>'
   if(s.d>=2)html+='<div>⇈ Le saut franchit deux cases sans activer la première.</div>'
   if(s.d>=3)html+='<div>◆ Chaque cristal traversé réduit le coût de 3.</div>'
   if(s.d>=4)html+='<div>Les flèches roses poussent d’une case. Seul le premier mécanisme déclenché agit.</div>'
   if(s.d>=6)html+='<div>Les anneaux violets téléportent'+(s.d>=9?' et inversent le cap':'')+'.</div>'
   if(s.d>=7)html+='<div>Les portes vertes acceptent le prochain mouvement. Pivoter ou attendre inverse aussi les portes.</div>'
   if(s.d>=8)html+='<div>Les dalles striées font glisser jusqu’à la sortie de la glace.</div>'
   return html+'<details><summary>Coût de transmission</summary>Une instruction coûte un point. Le premier indice ajoute deux points pour ce trajet. Chaque trajet terminé vaut au moins une étoile. La note finale est la moyenne des deux trajets arrondie à l’entier inférieur.</details></div></div>'
 }
 return {create,view,act,score,route,trace}
})()
