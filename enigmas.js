/* Quatre expériences de l’horizon. Aucun temps imposé ni état de partie partagé. */
(()=>{
'use strict';
const gold='#ffc477',aqua='#7dede2',pale='#fff5df',cold='#81afff',fire='#ff8d78';
const seq=n=>Array.from({length:n},(_,i)=>i),dice=n=>Math.floor(n*Math.random()),pick=a=>a[dice(a.length)];
const style=`<style>
.hen{display:grid;min-width:0;gap:10px;font:15px/1.35 SG,system-ui,sans-serif;overflow-wrap:anywhere;letter-spacing:normal;color:#e5eff0}
.hen *{box-sizing:border-box}
.hen .hen-line,.hen .hen-group{display:flex;align-items:center;justify-content:space-between;gap:6px;min-width:0}
.hen .hen-line,.hen .hen-small{font:13px/1.35 Plex,monospace;color:#adc8d5}
.hen .hen-line{flex-wrap:wrap;border-top:1px solid #3f5263;padding-top:8px}
.hen .hen-line span:last-child{color:#7dede2}
.hen .hen-view{border-radius:8px;overflow:hidden;background:radial-gradient(ellipse at 38% 18%,#16304b,#030b13 79%);border:1px solid #334954;position:relative}
.hen svg{display:block;width:100%;height:auto;overflow:visible}
.hen button[data-enigma]{user-select:none;touch-action:manipulation;min-width:0;min-height:44px;background:#142534;color:#faf3e6;flex:1;padding:7px 5px;line-height:1.2;font-size:15px;border-radius:6px;border:1px solid #486070}
.hen button.hen-on{background:#ffbf65;color:#06171d;border-color:#ffc978;font-weight:bold}
.hen button[data-enigma]:enabled:hover{border-color:#82ffe7;background-color:#245065;color:#fff}
.hen button[data-enigma]:disabled{opacity:.42}
.hen button[data-enigma]:focus-visible{outline:2px solid #fff;outline-offset:-3px}
.hen button[data-enigma]:active:enabled{transform:scale(.97)}
.hen .hen-board{position:relative;width:min(100%,305px);margin:auto;aspect-ratio:1}
.hen .hen-board button{position:absolute;padding:2px;box-shadow:none;background:none;display:grid;place-items:stretch}
.hen .hen-board button.hen-debris{border:2px solid transparent;border-radius:10px}
.hen .hen-board button.hen-debris[aria-pressed=true]{background:#51e3d12b;border:2px solid #7dede2}
.hen .hen-board button.hen-step{background:#123833;font:bold 24px/1 SG,sans-serif;color:#7dede2;border-color:#539b99}
.hen .hen-board button.hen-rift{padding:0;background:#0a1c2b;border-color:#293f53}
.hen .hen-board button.hen-rift[aria-pressed=true]{background:radial-gradient(ellipse,#ec5c2e69,#2b1721 75%);border-color:#fe916a}
.hen .hen-board button.hen-rift.hen-ghost{box-shadow:0 0 0 3px #a0f7ff inset}
.hen .hen-board button svg{width:100%;height:100%}
.hen .hen-aim{display:grid;grid-template-columns:1fr 48px minmax(74px,1fr) 48px;align-items:center;gap:5px}
.hen .hen-aim span{text-align:center;color:#ffcb90;font:15px Plex,monospace}
.hen .hen-lane{display:flex;gap:3px;justify-content:center;align-items:center;font:700 clamp(12px,3vw,16px)/1.4 Plex,monospace}
.hen .hen-lane span{flex:1;max-width:48px;padding:8px 0;border-radius:20px;text-align:center;background:#1f3444;border:1px solid #446074}
.hen .hen-lane span:first-child,.hen .hen-lane span:last-child{border-color:#ffbf65;color:#ffdfae}
.hen .hen-report{padding:20px;text-align:center}
.hen .hen-report strong{display:block;font-size:23px;margin:6px 0;color:#ffcb90}
.hen .hen-report .hen-stars{font-size:30px;letter-spacing:.18em;color:#ffcb90}
@keyframes hen-dash{to{stroke-dashoffset:0}}
@keyframes hen-in{from{opacity:0;transform:scale(.8)}to{opacity:1;transform:scale(1)}}
@media(prefers-reduced-motion:no-preference){.hen .hen-trail{stroke-dasharray:1;stroke-dashoffset:1;animation:hen-dash .7s ease-out forwards}.hen .hen-changed svg{animation:hen-in .18s ease-out}}
</style>`;
const button=(id,label,disabled=false,extra='')=>`<button type="button" data-enigma="${id}" ${disabled?'disabled':''} ${extra}>${label}</button>`;
const group=(...b)=>`<div class="hen-group">${b.join('')}</div>`;
const line=(a,b)=>`<div class="hen-line" role="status"><span>${a}</span><span>${b}</span></div>`;
const note=t=>`<div class="hen-small">${t}</div>`;
const screen=(h,svg)=>`<div class="hen-view"><svg viewBox="0 0 420 ${h}" aria-hidden="true">${svg}</svg></div>`;
const dust=h=>seq(89).map(i=>`<circle cx="${(i*877)%417}" cy="${(i*i*37+i*41)%h}" r="${.25+(i*19%10)/9}" fill="#b9ddff" opacity="${.17+(i*41%9)/14}"/>`).join('');
const square=(n,x,y,w=1,h=1,inset=0)=>`style="left:${x/n*100+inset}%;top:${y/n*100+inset}%;width:${w/n*100-2*inset}%;height:${h/n*100-2*inset}%"`;
function run(build){
 return (root,level,finish)=>{
  let closed=false,result=null;
  const box=document.createElement('div');box.className='hen';
  const cleanup=()=>{if(closed)return;closed=true;box.removeEventListener('click',click);box.remove()};
  function report(score,title,message){
   if(result!==null||closed)return;
   result=score;
   box.innerHTML=style+`<div class="hen-view hen-report" role="status"><div class="hen-stars" aria-label="${score} sur 3">${'★'.repeat(score)+'☆'.repeat(3-score)}</div><strong>${title}</strong>${message}</div>`+button('claim','Terminer',false,'class="hen-on"');
  }
  const game=build(Math.max(0,Math.min(5,level|0)),report);
  function paint(){box.innerHTML=style+game.view()}
  function click(e){
   const b=e.target.closest('button[data-enigma]');
   if(closed||!b||b.disabled||!box.contains(b))return;
   const id=b.dataset.enigma;
   if(result!==null){
    if(id==='claim'){cleanup();finish(result)}
    return;
   }
   game.act(id);if(result===null)paint();
   if(e.detail===0)(box.querySelector(`button[data-enigma="${id}"]:enabled`)||box.querySelector('button:enabled'))?.focus({preventScroll:true});
  }
  box.addEventListener('click',click);root.replaceChildren(box);paint();return cleanup
 }
}

// Each layout was solved by breadth-first search. Two digits encode an anchor
// and two flags (three cells, vertical). Reflection preserves shortest paths.
const wrecks=[
 ['10680357','105462666831','100357','1046165705','101621540158','10661805655462','10645320055452','101567006864'],
 ['1062542100','102057165905','103218212362','1017585901','1008640523','1021525162','10086268520364','1001682153541657'],
 ['105957155820','100116502257','10011805036559','10636462086665','1022516253641550','1053052301591557','105120080268646757','106351216215'],
 ['1064650251576308','1058226205152059','1003581850065923','106362216405','106766590357056801','1017580603215969','10160163225703','10675958035051'],
 ['10210315625958','102663666507676423','1058031568216264','1015626353012364','10475963035751','1022010565626463','10586254226402','105006216323640254'],
 ['10510323586259','105721271658000559','106754230258060064','1022151803625852','106223312163545002','1021621803595223','1059622321650751','106916502158570359']
];
const par=[4,5,6,7,9,11];
function layout(code,flip){
 return code.match(/../g).map(s=>{
  const n=+s,a=n>=50?5:1,l=2+(n%50>=25),p=n%25;
  return {a,l,p:flip?5*(5-(a===5?l:1)-Math.floor(p/5))+p%5:p}
 })
}
function directions(ships,k){
 const {a,p,l}=ships[k],u=a===5?Math.floor(p/5):p%5;
 const cells=ships.flatMap(t=>seq(t.l).map(j=>t.p+t.a*j));
 return [-1,1].filter(m=>m===-1?u>0&&!cells.includes(p-a):u+l<5&&!cells.includes(p+a*l))
}
function vessel(k,{l,a}){
 const w=l*50-8,b=k?'#5c91b4':gold,f=k?'#18354a':'#905634';
 const body=`<path fill="${f}" stroke="${b}" stroke-width="2" d="M2 9L12 3H${w-18}L${w-1} 17V25L${w-18} 39H12L2 33Z"/>
 <path stroke="${b}" stroke-width="3" d="M11 8H${w-17}M11 34H${w-17}"/><path stroke-width="5" stroke="${k?cold:gold}" d="M3 14v14"/>
 <path fill="#081929" stroke="${b}" d="M${w-25} 10H${w-20}L${w-8} 21L${w-20} 32H${w-25}Z"/>
 ${seq(l).map(i=>`<rect x="${14+i*(w-45)/l}" y="14" width="${(w-45)/l-4}" height="14" rx="3" fill="${k?'#112434':'#ffe6ad'}" stroke="${b}"/>`).join('')}`;
 return `<svg aria-hidden="true" viewBox="0 0 ${a===1?w+' 42':'42 '+w}"><g transform="${a===1?'':'translate(42 0) rotate(90)'}">${body}</g></svg>`;
}
function rescue(lv,end){
 const ships=layout(pick(wrecks[lv]),dice(2)),history=[],goal=par[lv];
 let k=0;
 function act(id){
  if(id==='undo'&&history.length){const [i,p]=history.pop();k=i;ships[k].p=p;return}
  if(id.startsWith('ship')){k=+id.slice(4);return}
  if(!id.startsWith('step')&&!id.startsWith('move'))return;
  const d=+id.slice(4);
  if(!directions(ships,k).includes(d))return;
  history.push([k,ships[k].p]);ships[k].p+=d*ships[k].a;
  if(ships[0].p===13)end(history.length<=goal?3:history.length<=goal+3?2:1,'Capsule récupérée',`Le dernier sas s’ouvre en ${history.length} coups. Le trajet le plus court en demandait ${goal}.`)
 }
 function view(){
  const {a,p,l}=ships[k],arrow=a===1?['←','→']:['↑','↓'],allowed=directions(ships,k);
  const shipsUI=ships.map((v,i)=>button('ship'+i,vessel(i,v),false,`class="hen-debris" aria-pressed="${i===k}" aria-label="${i?'Épave '+i:'Capsule'}, ${v.a===1?'horizontale':'verticale'}, ligne ${1+Math.floor(v.p/5)}, colonne ${1+v.p%5}" ${square(5,v.p%5,Math.floor(v.p/5),v.a===1?v.l:1,v.a===5?v.l:1)}`)).join('');
  const steps=allowed.map(m=>{
   const cell=p+(m<0?-1:l)*a;
   return button('move'+m,arrow[m===1?1:0],false,`class="hen-step" ${square(5,cell%5,Math.floor(cell/5),1,1,1)}`)
  }).join('');
  return 'Touche une épave puis une flèche pour la déplacer. Fais glisser la capsule dorée jusqu’au bord droit.'+
   line(history.length+' coup'+(history.length>1?'s':''),'★★★ en '+goal+' coups')+
   `<div class="hen-board hen-view"><svg viewBox="0 0 250 250" aria-hidden="true">
   ${seq(4).map(i=>`<path d="M${50+i*50} 0v250M0 ${50+i*50}h250" stroke="#385365" stroke-width=".7"/>`).join('')}
   <path fill="#ffcd7824" d="M0 100H250v50H0Z"/><path d="M247 101v48M231 112l10 13-10 13" stroke="${gold}" stroke-width="4" fill="none"/></svg>${shipsUI+steps}</div>`+
   group(button('undo','Annuler',!history.length),button('step-1',arrow[0],!allowed.includes(-1)),button('step1',arrow[1],!allowed.includes(1)))+
   note((k?'Épave '+k:'Capsule')+' · '+(allowed.length?'Les flèches déplacent d’une case.':'Passage bloqué. Déplace un autre vaisseau.'))
 }
 return {act,view}
}


// The dashed preview and the flight use the same fixed-step trajectory.
// A portal is chosen only from endpoints reachable with the controls.
function orbit(map,angle,power){
 let x=18,y=map.start,vx=power*Math.cos(angle*Math.PI/180),vy=power*Math.sin(angle*Math.PI/180);
 const path=[[x,y]];
 let state='orbit';
 for(let i=0;i<400;i++){
  const dx=map.x-x,dy=map.y-y,r=Math.hypot(dx,dy),g=map.gravity/r**3;
  vx+=g*dx;vy+=g*dy;x+=vx;y+=vy;
  if(x>=398){y-=(x-398)*vy/vx;x=398;state='exit'}
  else if(x<0||y<0||y>238)state='off';
  else if(r<27)state='lost';
  path.push([x,y]);if(state!=='orbit')break
 }
 return {path,y,state}
}
const speeds=[2.5,3.2,4,4.8];
function portal(lv){
 const sign=pick([-1,1]),map={start:119+sign*(25+dice(45)),x:185+dice(45),y:104+dice(31),gravity:118+dice(40)+10*lv,r:27-lv*3};
 const shots=[];
 for(let a=-36;a<=36;a+=3)for(const v of speeds){
  const shot=orbit(map,a,v);
  if(shot.state==='exit'&&shot.y>=33&&shot.y<=205&&Math.abs(shot.y-map.start)>25)shots.push(shot.y)
 }
 if(!shots.length)return {start:160,x:210,y:119,gravity:120,r:24,target:orbit({start:160,x:210,y:119,gravity:120},9,4).y};
 const initial=orbit(map,0,4);
 const tilted=shots.filter(y=>initial.state!=='exit'||Math.abs(y-initial.y)>map.r);
 return {...map,target:pick(tilted.length?tilted:shots)}
}
const trace=(path,n=path.length)=>'M'+path.slice(0,n).map(([x,y])=>x.toFixed(1)+' '+y.toFixed(1)).join('L');
function slingshot(lv,end){
 const map=portal(lv),{x,y,target,r}=map;
 let angle=0,power=2,tries=0,last,remark='Le pointillé prédit le début du vol.',done=false;
 function act(id){
  if(done){if(id==='dock')end(done.score,done.title,remark);return}
  if(id==='less')angle=Math.max(-36,angle-3);
  if(id==='more')angle=Math.min(36,angle+3);
  if(id==='slow')power=Math.max(0,power-1);
  if(id==='fast')power=Math.min(3,power+1);
  if(id!=='fire')return;
  last=orbit(map,angle,speeds[power]);tries++;
  const delta=last.y-target,hit=last.state==='exit'&&Math.abs(delta)<=r;
  remark=hit?'La sonde a franchi la porte en '+tries+' essai'+(tries>1?'s':'')+'.':
   last.state==='exit'?`Écart de ${Math.round(Math.abs(delta))} unités ${delta<0?'au-dessus':'en dessous'} du centre.`:
   last.state==='lost'?'La sonde a été engloutie. Éloigne-toi du disque.':
   last.state==='off'?'La sonde a quitté le champ. Réduis l’angle ou accélère.':'La sonde est en orbite. Augmente la poussée.';
  if(hit||tries===6)done={score:hit?(tries<=2?3:tries<=4?2:1):0,title:hit?'Horizon franchi':'Sondes épuisées'}
 }
 function view(){
  const shot=orbit(map,angle,speeds[power]),len=lv===0?shot.path.length:Math.ceil(shot.path.length*(.88-.09*lv));
  const svg=`<defs><radialGradient id="hen-a"><stop offset="0" stop-color="#ffbf90"/><stop offset=".35" stop-color="#ff9158" stop-opacity=".85"/><stop offset=".65" stop-color="#ff6c48" stop-opacity=".18"/><stop offset="1" stop-color="#7e407f" stop-opacity="0"/></radialGradient></defs>
  ${dust(238)}
  <g transform="translate(${x} ${y}) rotate(-18)">
   <circle r="103" fill="url(#hen-a)"/>
   <ellipse rx="96" ry="15" fill="url(#hen-a)"/>
   ${seq(10).map(i=>`<ellipse rx="${40+6*i}" ry="${6+i}" fill="none" stroke="#ffd299" opacity="${.7-.06*i}"/>`).join('')}
   <circle r="28" fill="#020309" stroke="#ffda94" stroke-width="2"/>
   <path d="M-65 0Q0 24 65 0Q0 18 -65 0" fill="#ffebba"/>
  </g>
  <path d="M398 0V238" stroke="#537181" stroke-dasharray="3 5"/>
  <rect x="389" y="${target-r}" width="18" height="${r*2}" rx="9" stroke="${aqua}" stroke-width="3" fill="#65efd036"/>
  <circle cx="398" cy="${target}" r="3" fill="${aqua}"/>
  ${last?`<path d="${trace(last.path)}" stroke="${done.score?aqua:fire}" pathLength="1" class="hen-trail" stroke-width="2" fill="none"/>`:''}
  ${done?'':`<path d="${trace(shot.path,len)}" fill="none" stroke="${gold}" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 7"/>`}
  <path d="M13 0L-8 7L-4 0L-8 -7Z" transform="translate(18 ${map.start}) rotate(${angle})" fill="${gold}"/>`;
  const control=(name,minus,plus,val,lo,hi)=>`<div class="hen-aim">${name}${button(minus,'−',lo,`aria-label="Réduire · ${name}"`)}<span>${val}</span>${button(plus,'+',hi,`aria-label="Augmenter · ${name}"`)}</div>`;
  return 'Vise la porte turquoise à droite. Un angle positif incline vers le bas. Plus la sonde vole vite, moins le trou noir la dévie.'+
   line(tries+' / 6 essais','★★★ en 2 essais')+screen(238,svg)+note(remark)+(done?button('dock','Bilan de vol',false,'class="hen-on"'):
   control('Angle','less','more',(angle>0?'+':'')+angle+'°',angle===-36,angle===36)+
   control('Poussée','slow','fast',(power+1)+' / 4',power===0,power===3)+button('fire','Lancer la sonde',false,'class="hen-on"'))
 }
 return {act,view}
}

// XOR moves commute. One reverse breadth-first search per board size
// provides solvable starting states and optimal hints, even after a misstep.
const cracks=new Map();
function fracture(n){
 if(cracks.has(n))return cracks.get(n);
 const ids=seq(n*n),masks=ids.map(i=>ids.reduce((b,j)=>b|(Math.abs(i%n-j%n)+Math.abs(Math.floor(i/n)-Math.floor(j/n))<=1?1<<j:0),0));
 const dist=new Int8Array(1<<(n*n)).fill(-1),q=[0],sets=[[0]];dist[0]=0;
 for(const f of q)for(const m of masks){
  const next=f^m;if(dist[next]!==-1)continue;
  dist[next]=1+dist[f];q.push(next);(sets[dist[next]]??=[]).push(next)
 }
 const graph={ids,masks,sets,dist};cracks.set(n,graph);return graph
}
function suture(lv,end){
 const n=lv<2?3:4,goal=[2,3,3,4,5,6][lv],{ids,masks,sets,dist}=fracture(n);
 const first=pick(sets[goal]),stack=[];
 let field=first,hint=-1,changed=0,tips=0;
 function act(id){
  if(id==='hint'&&hint<0){hint=masks.findIndex(m=>dist[m^field]<dist[field]);tips++;return}
  if(id==='back'&&stack.length){field=stack.pop();hint=-1;changed=0;return}
  if(!id.startsWith('seal'))return;
  const i=+id.slice(4);
  stack.push(field);changed=masks[i];field^=changed;hint=-1;
  if(!field)end(Math.max(1,3-Math.ceil((stack.length-goal)/2)-tips),'Ciel recousu',`La lumière ne fuit plus. ${stack.length} impulsions sur un minimum de ${goal}. Indices utilisés · ${tips}.`)
 }
 function view(){
  const grid=ids.map(i=>{
   const open=!!(field&(1<<i)),x=i%n,y=Math.floor(i/n);
   const glyph=`<svg aria-hidden="true" viewBox="0 0 64 64">${open?`<g transform="rotate(${(i%5)*30-60} 32 32)"><path d="M26 3L47 20L33 33L38 44L20 60L29 43L20 31L36 20Z" fill="#ff753c"/><path d="M26 3L43 20L26 32L35 44L20 60" fill="none" stroke="#fff4cc" stroke-width="2"/><path d="M26 32L13 28L7 36M34 44L48 42L53 38" stroke="#ffb28b" fill="none"/></g>`:`<circle cx="32" cy="32" r="13" fill="none" stroke="#274962"/><path d="M32 22V42M22 32H42" stroke="#5b8c96"/><circle cx="32" cy="32" r="2" fill="${aqua}"/>`}</svg>`;
   return button('seal'+i,glyph,false,`class="hen-rift ${changed&(1<<i)?'hen-changed':''} ${hint===i?'hen-ghost':''}" aria-pressed="${open}" aria-label="Ligne ${y+1}, colonne ${x+1}, ${open?'ouverte':'fermée'}${hint===i?', conseillée':''}" ${square(n,x,y,1,1,.65)}`)
  }).join('');
  return 'Éteins toutes les failles orange. Chaque pression inverse la case et ses voisines en croix. Une case fermée peut aussi être activée.'+
   line(stack.length+' impulsions','Minimum restant · '+dist[field])+
   `<div class="hen-board hen-view">${grid}</div>`+
   group(button('back','Annuler',!stack.length),button('hint','Indice',hint>=0))+
   note(hint>=0?'Presse la case encadrée de blanc.':`★★★ en ${goal} impulsions sans aide. Chaque indice coûte une étoile, avec une étoile garantie si tu termines.`)
 }
 return {act,view}
}


// Feed alternating stars from either end. Make a concealed, valid sequence
// first so every queue admits an exact balance, including odd lengths.
function cometTrain(lv){
 const values=seq(6+lv).map(()=>1+dice(6+lv));
 if(values[0]===values.at(-1))values[0]=1+values[0]%(6+lv);
 const q=values.slice(),steps=values.map(()=>dice(2)),mass=[0,0];
 steps.forEach((v,i)=>mass[i%2]+=v?q.pop():q.shift());
 const goal=8+Math.max(...mass);
 return {values,steps,goal,initial:mass.map(m=>goal-m)}
}
function sun(cx,r,hot){
 const tone=hot?'#ffbf68':'#78ceff',id=hot?'hen-orange':'hen-blue';
 return `<g transform="translate(${cx} 76)"><defs>
 <radialGradient id="${id}" cx=".34" cy=".35" r=".7"><stop offset=".04" stop-color="#fffddd"/><stop offset=".65" stop-color="${tone}"/><stop offset="1" stop-color="${hot?'#c73c28':'#274ab3'}"/></radialGradient></defs>
 <circle r="${r+13}" fill="${tone}" opacity=".07"/><circle r="${r+6}" fill="${tone}" opacity=".16"/>
 ${seq(25).map(i=>`<path transform="rotate(${i*14.4})" d="M${r-1} 0 q${3+(i*i)%11} -5 0 -12" stroke="${tone}" opacity=".52" fill="none"/>`).join('')}
 <circle r="${r}" fill="url(#${id})" stroke="${tone}"/>
 ${seq(12).map(i=>`<ellipse transform="rotate(${i*137})" rx="${r*(.09+.04*(i%3))}" ry="${r*.055}" cx="0" cy="${r*(.22+i*.056)}" fill="#ffffdd47"/>`).join('')}
 </g>`
}
function twins(lv,end){
 const {values,goal,initial}=cometTrain(lv),train=values.slice(),stars=initial.slice(),history=[];
 const names=['Aube','Vesper'];
 function act(id){
  const turn=history.length%2;
  if(id==='undo'&&history.length){
   const [right,v]=history.pop();stars[1-turn]-=v;
   if(right)train.push(v);else train.unshift(v)
  }else if(train.length&&(id==='left'||id==='right')){
   const right=id==='right',v=right?train.pop():train.shift();stars[turn]+=v;history.push([right,v])
  }else if(id==='lock'&&!train.length){
   const gap=Math.abs(stars[0]-goal),score=gap===0?3:gap<=2?2:gap<=4?1:0;
   end(score,gap?'Transfert achevé':'Équilibre parfait',`Aube atteint ${stars[0]} et Vesper ${stars[1]}, pour une masse idéale de ${goal}.`)
  }
 }
 function view(){
  const active=history.length%2;
  const svg=dust(186)+`<ellipse cx="210" cy="76" rx="147" ry="33" fill="none" stroke="#719bbb" stroke-dasharray="3 7" opacity=".5"/>`+
   stars.map((m,i)=>{
    const x=i?312:108;
    return sun(x,Math.min(54,18+30*m/goal),!i)+
     (train.length&&active===i?`<circle cx="${x}" cy="76" r="67" stroke="#7eeedb" stroke-width="2" fill="none" stroke-dasharray="92 13"/>`:'')+
     `<text x="${x}" y="168" text-anchor="middle" fill="${i?cold:gold}" font-size="19" font-family="SG, sans-serif">${names[i]} · ${m} / ${goal}</text>`
   }).join('');
  return 'Prends une comète à une extrémité de la file. Les étoiles se nourrissent chacune à leur tour. Donne-leur la même masse.'+
   line(train.length?'À nourrir · '+names[active]:'File épuisée','Cible · '+goal+' chacune')+screen(186,svg)+
   (train.length?`<div class="hen-lane">${train.map(v=>`<span>${v}</span>`).join('')}</div>`+
    group(button('left','Gauche +'+train[0]),button('right','Droite +'+train.at(-1),train.length===1)):
    button('lock','Valider les masses',false,'class="hen-on"'))+
   group(button('undo','Annuler le dernier transfert',!history.length))+
   note('★★★ pour deux masses identiques. Tu peux revenir sur tes choix avant de valider.')
 }
 return {act,view}
}
window.Enigmas=[rescue,slingshot,suture,twins].map(run);
})();
