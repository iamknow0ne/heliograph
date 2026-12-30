'use strict';
const $=q=>document.querySelector(q),id=n=>document.getElementById(n),modal=$('dialog'),page=id('page'),key='hostin.heliograph.2';
const canvas=$('canvas'),ctx=canvas.getContext('2d'),solar=new Image(),games=[...window.Instruments,...window.Expeditions,...window.Enigmas];
solar.src='solar.webp';
let protect=false
let s=begin(),tab=0,bulk=1,layout='',held=false,pulse=0,cleanup=null,saveOK=true,old=false,ac,last=Date.now(),saved=last,frameAt=0,refreshed=0,stat='',warn;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
try{
 old=!!localStorage.getItem('hostin.heliograph.1');
 const raw=localStorage.getItem(key)
 let v=JSON.parse(raw);
 if(raw&&!(v?.v===2&&Array.isArray(v.a)&&chapters[v.phase]))throw Error('Sauvegarde incompatible')
 if(raw&&!v.legacy&&!localStorage.getItem(key+'.pre-confluence')){
  try{localStorage.setItem(key+'.pre-confluence',raw)}catch{}
 }
 if(v?.v===2&&Array.isArray(v.a)&&chapters[v.phase]){
  s=extend(v);let dt=Math.min(28800,(last-s.savedAt)/1000),before=s.a[0];
  simulate(s,dt);
  if(dt>60&&s.a[0]>before)remember(s,'Pendant ton absence, le phare a accumulé '+fmt(s.a[0]-before)+' grains.')
 }
}catch{protect=true;saveOK=false}
function save(){if(protect)return;try{s.lastTab=tab;s.savedAt=last;localStorage.setItem(key,JSON.stringify(s));saved=last;saveOK=true}catch{saveOK=false}}
function fmt(x){
 if(Math.abs(x)<.00001)return '0';
 if(Math.abs(x)>=1e12)return x.toExponential(3).replace('e+','e').replace('.',',');
 const i=Math.max(0,Math.floor(Math.log10(Math.abs(x))/3));
 return (x/1000**i).toLocaleString('fr-FR',{maximumFractionDigits:i?2:x<10?2:1})+['',' k',' M',' Md'][i]
}
const qty=(x,i=0)=>fmt(x)+' '+names[i]+(x>=2?'s':'');
const pct=(x,y)=>clamp(x/y*100,0,100)+'%';
function txt(k,t){const el=id(k);if(el&&el.textContent!==String(t))el.textContent=t}
function tone(hz=430){
 if(!s.sound)return;
 try{ac??=new AudioContext();if(ac.state==='suspended')ac.resume();
 const o=ac.createOscillator(),gain=ac.createGain(),t=ac.currentTime;
 o.frequency.value=hz;o.frequency.exponentialRampToValueAtTime(hz*.65,t+.1);
 gain.gain.setValueAtTime(.045,t);gain.gain.exponentialRampToValueAtTime(.0001,t+.16);
 o.connect(gain);gain.connect(ac.destination);o.start();o.stop(t+.17)
 }catch{}
}
// Impacts use short, filtered noise bursts. The existing sound switch controls both views.
let combatNoise,lastBlast=-1
window.FleetSound=heavy=>{
 if(!s.sound||!ac||ac.state!=='running')return
 const t=ac.currentTime
 if(t-lastBlast<(heavy?.06:.16))return
 lastBlast=t
 if(!combatNoise){
  combatNoise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate)
  const data=combatNoise.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 }
 const src=ac.createBufferSource(),filter=ac.createBiquadFilter(),gain=ac.createGain()
 src.buffer=combatNoise;filter.type=heavy?'lowpass':'bandpass'
 const d=heavy?.64:.13
 filter.frequency.setValueAtTime(heavy?1250:3200,t);filter.frequency.exponentialRampToValueAtTime(heavy?65:340,t+d)
 gain.gain.setValueAtTime(heavy?.3:.065,t);gain.gain.exponentialRampToValueAtTime(.0001,t+d)
 src.connect(filter);filter.connect(gain);gain.connect(ac.destination);src.start(t);src.stop(t+d)
}
const btn=(a,t,c='',off=false,extra='')=>'<button data-act="'+a+'" class="'+c+'" '+(off?'disabled':'')+' '+extra+'>'+t+'</button>';
const row=(x,y)=>'<div class="row"><span>'+x+'</span><b>'+y+'</b></div>';
const opt=(a,name,desc,right='',off=false)=>btn(a,row('<strong>'+name+'</strong>',right)+'<small>'+desc+'</small>','wide',off);
const meter=i=>'<div class="bar"><i id="bar'+i+'"></i></div>';
function toast(t){clearTimeout(warn);txt('toast',t);id('toast').hidden=false;warn=setTimeout(()=>id('toast').hidden=true,2900)}
function hit(){
 const value=fire(s);if(!value)return;
 pulse=1;if(!held||s.taps%3===1)tone(370+Math.min(s.heat,90)*4);
 if(!reduce){
 const rect=id('fire').getBoundingClientRect(),el=document.createElement('span');
 el.textContent='+'+fmt(value);el.style.cssText='position:fixed;pointer-events:none;color:#ffdca0;font:14px Plex;top:'+(rect.y+4)+'px;left:'+(rect.right-35+Math.random()*32)+'px';
 document.body.append(el);el.animate([{opacity:1},{opacity:0,transform:'translateY(-56px)'}],{duration:790}).onfinish=()=>el.remove()
 }
}
const tabs=[['Machines',0],['Flux',2],['Études',2],['Expériences',1],['Atlas',6],['Mémoire',1],['Chantier',3],['Refuge',3],['Secteurs',9],['Archipels',2],['Pilotage',3],['Automates',1]];
function panel(){
 const p=s.phase,goal=needs(s);
 if(tab===12)return expansionView();
 if(tab===9)return '<div id="pane">'+bridge(s)+'</div>';
 let desk='';
 if(p||s.total>=40)desk='<div id="target">'+goal.map((v,i)=>v?'<div class="row"><span>'+symbols[i]+' '+names[i]+'s</span><span id="res'+i+'"></span></div>'+meter(i):'').join('')+orders()+btn('jump',s.depth?'Décalage '+s.depth+' · '+names[s.contract]+'s':chapters[p][1],'gold',true)+'</div>';
 if(p)desk+='<nav>'+(X.on(s)?btn('tab-14','Confluence','exlink'):'')+btn('tab-13','Lignées'+(Gene.points(s)?' ✦ '+Gene.points(s):''),tab===13?'on':'dna-link')+(X.on(s)?btn('tab-12','Expansion →','exlink'):'')+[10,11,0,1,2,7,6,4,8,3,5,9].map(i=>{
 const [name,level]=tabs[i]
 const label=i===10?stationName[P.stage(s)]:i===11?'Automates'+(activeRules(s)?' · '+activeRules(s):''):name
 return p>=level?btn('tab-'+i,label+(i===9&&s.voyage.n<V.limit(s)?' ✦':''),tab===i?'on':''):''
 }).join('')+'</nav>';
 if(canSail(s))desk+=btn('direct','Reprendre à la fabrique →','wide')+btn('voyage','Partir vers les archipels →','wide');
 if(!p&&s.wins)desk+=btn('skip','Reprendre au second acte →','wide');
 if(!p&&s.total<6&&!s.counts[0])return desk;
 let v='';
 if(tab===14)v=window.Compass.view(s);
 else if(tab===13)v=window.geneView(s);
 else if(tab===10)v=mainRoom();
 else if(tab===11)v=controlRoom();
 else if(tab===6)v=workView();
 else if(tab===7)v=buildView();
 else if(tab===8)v=window.Sectors.view(s);
 else if(tab===0){
  if(p)v+='<div class="row"><small>Production par série de '+group(s)+' · ×2</small>'+btn('bulk','× '+(bulk===650?'MAX':bulk))+'</div>';
  if(p>=3)v+=btn('tab-11','Achats automatiques · '+(s.core.paused?'suspendus':s.auto||s.core.flags[2]?'actifs':'arrêtés')+' →');
  for(let i=p;i>=0;i--)v+=btn('buy-'+i,row('<strong>'+machines[i][0]+'</strong> <span id="count'+i+'"></span>','<span id="cost'+i+'"></span>')+'<small id="yield'+i+'"></small>','wide',true,'id="machine'+i+'"')
 }else if(tab===1){
  v+='<article><h3 id="gross"></h3><small id="net"></small></article>';
  ['Écouter','Alimenter la ville','Faire tourner la forge'].forEach((name,i)=>{
   if(p<i+2)return;
   v+='<article><label>'+row(name,'<span id="part'+i+'"></span>')+'<input type="range" min="0" max="80" step="5" data-share="'+i+'" value="'+s.split[i]+'"></label><small id="feed'+i+'"></small></article>'
  });
  if(p>=3)v+='<article><h3 id="market"></h3><div class="row">'+['Populaire','Normal','Rare'].map((a,i)=>btn('price-'+i,a,s.price===i?'on':'')).join('')+'</div><small id="city"></small><small>La demande change toutes les 40 s. Un tarif populaire éclaire plus de foyers.</small></article>'
  if(p>=14)v+=timetable();
 }else if(tab===2){
  v='<div class="row"><b id="lab"></b><small>'+s.tech.length+' études achevées</small></div>';
  labs.forEach(([a,l,c,d],i)=>{if(l<=p&&!tech(s,i))v+=opt('tech-'+i,a,d,fmt(Gene.labCost(s,i))+' ∿')});
  if(!v.includes('data-act'))v+='<p>Tout est déchiffré pour le moment.</p>'
 }else if(tab===3){
  v='<small>Chaque étoile gagnée au-delà de ton meilleur score du cycle renforce le flux. Première réussite de chaque expérience du cycle · +'+(s.endings.includes(2)?2:1)+' éclat'+(s.endings.includes(2)?'s':'')+'.</small>';
  if(p>=3)v+='<small>Chaque succès fournit aussi des ressources au refuge.'+(p>=9?' Trois étoiles rapportent une ration.':'')+'</small>';
  for(let i=trials.length-1;i>=0;i--){
   const [a,l,d,r]=trials[i];
   if(l<=p)v+=opt('game-'+i,a,d+' · '+names[r]+'s · Record '+s.record[i]+'/3','<span id="trial'+i+'"></span>')
  }
 }else if(tab===4){
  v='<article><h3 id="flight"></h3><small>Les routes s’additionnent. Revisiter un système y envoie de nouveaux habitants.</small></article>';
  if(p>=7){
   v+='<article><h3 id="risk"></h3><small>Répartis les dix équipages. Exploration et construction se complètent. La garde compense les tempêtes.</small>';
   ['Exploration','Construction','Garde'].forEach((a,i)=>v+='<div class="row"><span>'+a+'</span><div>'+btn('fleet-'+i,'−','','','aria-label="Réduire '+a+'"')+' <b> '+s.fleet[i]+' </b> '+btn('more-'+i,'+','','','aria-label="Renforcer '+a+'"')+'</div></div>');
   v+='<small id="swarm"></small></article>'
  }
  destinations.forEach(([a,d,m],i)=>v+=opt('ship-'+i,a,d+' · '+m,s.routes[i]?'✦ '+s.routes[i]:'→'))
 }else{
  v='<article><h2>Cycle '+s.cycle+' · '+s.shards+' éclats</h2><p>'+qty(s.total)+' captés dans cette vie. Les schémas durent jusqu’à la renaissance.</p>'+btn('reborn','Renaître · +'+payout(s)+' éclats','gold',!payout(s))+'</article>';
  s.horizon.chosen.forEach((n,i)=>{if(n!=null)v+='<article><b>'+offers[i][1+2*n]+'</b><small>'+offers[i][2+2*n]+'</small></article>'});
  for(const k of s.relic)v+='<article><b>'+perks[k][0]+'</b><small>'+perks[k][1]+'</small></article>';
  for(const k of s.endings)v+='<article><span class="amber">'+endings[k][0]+'</span><small>'+endings[k][2]+'</small></article>'
 }
 if(P.free(s)&&[10,11].includes(tab)){
  const x=s.expansion
  v=(X.on(s)?btn('tab-12',row('Expansion · '+window.Annales[X.era(x)].name,'→')+'<small>'+X.order(x)[0]+' · '+x.completed+' chantiers livrés</small>','wide exlink'):comment('Prochaine étape · lance trois générations de phares pour ouvrir les ports orbitaux. Les automates Chaîne et Ensemencement peuvent le faire pour toi.'))+v
 }
 return desk+'<div id="pane">'+v+'</div>'
}
// Let native scrolling (including inertial scrolling on iOS) finish before
// refreshing the sheet. Simulation, saves and the 3D renderer run separately.
let gesture=false,settleAt=0,viewId='',viewState=null
const quiet=()=>{settleAt=performance.now()+165}
document.addEventListener('touchstart',e=>{
 if(e.target.closest?.('#work,#helm-content,#bridge,#dispatch'))gesture=true
},{passive:true,capture:true})
function release(e){
 if(!gesture||e.touches?.length)return
 gesture=false;quiet()
}
for(const type of ['touchend','touchcancel'])document.addEventListener(type,release,{passive:true,capture:true})
window.addEventListener('blur',release)
document.addEventListener('scroll',e=>{
 if(e.target===document||e.target.closest?.('#work,#helm-content'))quiet()
},{passive:true,capture:true})
function render(force=false){
 if(!force&&(gesture||performance.now()<settleAt))return

 const p=s.phase,g=needs(s),f=flows(s);
 const mark=tab===11&&s.depth?['rules',p,P.stage(s),s.core.paused,s.core.flags.join(','),s.core.budget,s.depth,s.auto,s.tech.length].join('|'):tab===14?'legacy:'+s.phase+':'+!!s.legacy:tab===13?['arbre',p,Gene.earned(s),s.genes.respec,s.core.paused].join('|'):tab===12?expansionMark():tab===9?(s.voyage.job?'mission':'voyage'+[s.voyage.gear,s.voyage.drive,s.depth,s.core.generations].join('/')):[s.core.revision,s.expansion?.n,p,s.total>=3,s.total>=6,s.total>=40,!!s.counts[0],s.depth,tab,s.tech.length,s.relic.length,s.routes.join(','),s.played.join(',')].join('|');
 if(force||layout!==mark){
  layout=mark;document.body.classList.toggle('dawn',!p);
  document.body.classList.toggle('wide-sky',p>=3);
  document.body.classList.toggle('atSea',tab===9);document.body.dataset.scale=P.stage(s);
  document.body.classList.toggle('expanding',tab===12)
  const where=[tab,tab===10?room:tab===12?exPage:tab===9?deck+'-'+s.voyage.job?.kind:''].join('/')
  const keep=viewState===s&&where===viewId
  viewId=where;viewState=s
  const {fill}=window.Cockpit
  id('dispatch').hidden=tab!==12;id('bridge').hidden=tab!==9
  if(tab===12||!keep)fill(id('dispatch'),tab===12?expansionHUD():'',keep)
  if(tab===9||!keep)fill(id('bridge'),tab===9?seaHUD():'',keep)
  const html=panel()
  const guide=tab===9||(!html&&!window.Helm.active())?'':tab===14?'<div id="waypoint" class="cf-goal-only"></div>':'<div id="waypoint"></div>'
  fill(id('work'),guide+html,keep,true)
  window.Compass.refresh(s,true)
  $('[data-act=log]').hidden=s.total<3;
  id('heat').hidden=!p;txt('era',p?'Cycle '+String(s.cycle).padStart(2,'0')+'   /   '+chapters[p][0]:'');
  txt('legend',chapters[p][0]+'   /   '+fmt(s.total)+' ϟ')
 }
 txt('legend',chapters[p][0]+'   /   '+fmt(s.total)+' ϟ');
 window.Compass.refresh(s)
 if(tab===12){refreshExpansion();return}
 if(tab===9){refreshSea();return}
 if(P.free(s))txt('era','Cycle '+s.cycle+'　/　'+P.stages[P.stage(s)]);
 txt('stock',fmt(s.a[0]));id('stock').nextElementSibling.textContent=s.a[0]>=2?' grains':' grain';
 txt('rate',f.net?'+'+fmt(f.net)+'/s':'');
 txt('signal',p?R.summary(s):s.log[0]?.[1]||'Une lumière clignote derrière la vitre.');
 txt('tip',p?R.goal(s):navigator.maxTouchPoints?'Maintiens « Capter » pour recueillir les grains.':s.taps>=2?'Maintenir ou appuyer sur Espace':'');
 if(p>=3)txt('fire',window.Helm.active()?'Impulsion':'Impulsion · +'+fmt(impulse(s))+' ϟ')
 else txt('fire','Capter')
 if(tab===13)window.geneRefresh(s)
 if(tab===10||tab===11)refreshControl()
 if(p){
  $('#heat i').style.width=s.heat+'%';$('#heat small').textContent=s.vent>0?'Refroidissement · '+Math.ceil(s.vent)+' s':'Chaleur '+Math.round(s.heat)+' %'+(s.heat>=50?' · amplification':'')
 }
 if(id('target')){
  for(let i=0;i<5;i++)if(g[i]){
   txt('res'+i,fmt(s.a[i])+' / '+fmt(g[i])+(s.a[i]>=g[i]?' ✓':''));
   id('bar'+i).style.width=pct(s.a[i],g[i])
  }
  refreshHome();$('[data-act=jump]').disabled=!ready(s)
 }
 if(!id('pane'))return;
 const control=a=>$('[data-act="'+a+'"]');
 if(!tab)for(let i=0;i<=p;i++){
  const [n,cost]=quantity(s,i,bulk);
  txt('count'+i,' · '+s.counts[i]);
  txt('cost'+i,s.counts[i]===650?'MAX':(n>1?'×'+n+' · ':'')+fmt(cost||priceOf(s,i))+' ϟ');
  txt('yield'+i,'+'+fmt(machineRate(s,i)*efficiency(s))+' grains/s par unité'+(p?' · ×2 dans '+(group(s)-s.counts[i]%group(s)):''));
  id('machine'+i).disabled=!n
 }
 if(tab===1){
  for(const el of document.querySelectorAll('[data-share]'))el.value=s.split[+el.dataset.share];
  for(let k=0;k<3;k++)control('price-'+k)?.classList.toggle('on',s.price===k);
  txt('gross',fmt(f.raw)+' grains/s');txt('net',kept(s)+' % conservés · '+fmt(f.net)+'/s');
  s.split.forEach((v,i)=>txt('part'+i,v+' %'));
  txt('feed0','+'+fmt(f.reads)+' lectures/s');txt('feed1','+'+fmt(f.income)+' crédits/s');
  txt('feed2','Consomme '+fmt(f.burn)+' crédits/s · '+fmt(f.plates*(s.rankForge?2:1)*(f.burn&&s.a[2]<.01?Math.min(1,f.income/f.burn):1))+' plaques/s'+(s.a[2]<.01&&f.income<f.burn?' · manque de crédits':''));
  txt('market',weather[mkt(s)]+' · '+Math.ceil(40-(s.time+s.market)%40)+' s');txt('city',fmt(s.city)+' foyers éclairés')
 }
 if(tab===2){txt('lab',qty(s.a[1],1));labs.forEach((l,i)=>{let b=control('tech-'+i);if(b)b.disabled=s.a[1]<Gene.labCost(s,i)})}
 if(tab===3)trials.forEach((a,i)=>{let b=control('game-'+i);if(b){b.disabled=!gameReady(s,i);txt('trial'+i,b.disabled?Math.ceil(s.cooldown[i]-s.time)+' s':'★'.repeat(s.played[i])+' →')}})
 if(tab===4){
  txt('flight',s.flight?'Vers '+destinations[s.flight.id][0]+' · '+Math.ceil(s.flight.left)+' s':'Départ · '+qty(launchPrice(s),3));
  txt('risk','Tempête '+[2,4,7][Math.floor(s.time/50)%3]+' · Garde '+(s.fleet[2]*(tech(s,12)?2:1)+(s.routes[6]?2:0)));
  txt('swarm',fmt(f.replica)+' mondes/s · changement dans '+Math.ceil(50-s.time%50)+' s');
  destinations.forEach((a,i)=>control('ship-'+i).disabled=!!s.flight||s.a[3]<launchPrice(s))
 }
}
function closePage(){
 if(cleanup){cleanup();cleanup=null}
 if(modal.open)modal.close();page.replaceChildren()
}
function show(title,html,locked=false){
 held=false;
 page.innerHTML='<div class="row"><h1>'+title+'</h1>'+(locked?'':btn('close','Fermer'))+'</div>'+html;
 if(!modal.open)modal.showModal();modal.scrollTop=0;page.scrollTop=0
}
function checkpoint(){
 const p=s.pending;
 if(!p){closePage();return}
 const offer=(a,b)=>opt('choose-0',...a)+opt('choose-1',...b);
 let t=chapters[s.phase][0],v='<p>'+chapters[s.phase][2]+'</p>';
 const learned=P.policies.filter(rule=>rule[0]===s.phase).map(rule=>rule[1])
 if(learned.length&&['voice','city','draft','fate'].includes(p))v+='<p class="unlock">Automates disponibles · '+learned.join(' · ')+'</p>';
 if(p==='voice')v+='<p class="unlock">'+Gene.origins[s.genes.origin].name+' · '+Gene.climates[s.genes.climate].name+'</p><p>'+Gene.origins[s.genes.origin].desc+' '+Gene.climates[s.genes.climate].desc+' Ouvre Lignées pour investir tes deux premiers points de recherche.</p>';
 if(p==='voice')v+=offer(['Répondre au battement','Impulsions ×2 pour cette vie.'],['Garder le silence','Machines +50 % pour cette vie.']);
 if(p==='city')v+=offer(['Détourner le courant du port','Forge ×2 pour cette vie.'],['Éclairer les quais','Double les foyers déjà éclairés et conserve cinq éclats de mémoire.']);
 if(p==='draft'){
  v+='<div class="cap">Un schéma à garder pour cette vie</div>'+s.draft.map(k=>opt('pick-'+k,...perks[k])).join('');
  if(s.reroll)v+='<hr>'+btn('roll','Renouveler · '+s.reroll+' en réserve')
 }
 if(p==='crossing'){
  t='Quel signal renvoyer ?';
  v='<p>'+R.crossing+'</p>'+endings.slice(0,3).map(([a,,r],i)=>opt('cross-'+i,a,r,s.endings.includes(i)?'✦':'')).join('')
 }
 if(p==='fate'){
  const [title,a,d,b,e]=offers[s.phase-9];
  v+='<h2>'+title+'</h2>'+opt('fate-0',a,d)+opt('fate-1',b,e)
 }
 if(p==='ending'){t='La décision du convoi';v='<p>'+chapters[17][2]+'</p><p>'+R.ending+'</p>'+endings.slice(3).map(([a,,r],i)=>opt('end-'+(i+3),a,r,s.endings.includes(i+3)?'✦':'')).join('')}
 if(p==='epilogue'){
  const [a,d,r]=endings[s.ending];t=a;v='<p>'+d+'</p><p class="amber">'+r+'</p>'+(s.phase===8?opt('acttwo','Poursuivre vers les naufragés','Embarquer pour le second acte avec cette installation.'):opt('beyond','Ouvrir la fabrique','Lance trois générations de phares pour poursuivre le programme industriel de Rive. Les archipels restent facultatifs.'))+opt('reset','Renaître','Emporter '+payout(s)+' éclats dans le cycle suivant.')
 }
 if(p==='lab'){
  t='Mémoire · '+s.shards+' éclats';v='<p>Les améliorations restent acquises. Les éclats inutilisés aussi.</p>'+memory.map(([a,d],i)=>opt('invest-'+i,a+' · '+s.rank[i],d,s.rank[i]===12?'Max':(s.rank[i]+1)+' ✦',s.shards<=s.rank[i]||s.rank[i]>=12)).join('');
  if(s.wins)v+='<hr>'+btn('abyss','Profondeur '+s.abyss+' / '+s.wins+' · +'+(s.abyss*15)+' % de coût')+'<small>Toucher pour changer. Chaque degré donne quatre éclats de plus en fin de cycle.</small>';
  v+='<hr>'+btn('begin','Ouvrir le cycle '+s.cycle,'gold')
 }
 show(t,v,true)
}
function snapshot(){
 if(protect)return
 try{localStorage.setItem(key+'.departure',JSON.stringify(s))}catch{toast('Copie locale indisponible · exporte ta partie dans Réglages.')}
}
function downloadSave(previous){
 try{
  const data=previous?localStorage.getItem(key+'.departure')||localStorage.getItem(key+'.pre-confluence'):JSON.stringify(s)
  if(!data)return toast('Aucune copie avant le départ sur cet appareil.')
  const link=document.createElement('a')
  link.download='heliograph-'+(previous?'avant-confluence':'cycle-'+s.cycle)+'.json'
  link.href=URL.createObjectURL(new Blob([data],{type:'application/json'}))
  link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
 }catch{toast('Export indisponible dans ce navigateur.')}
}
function settings(){
 show('Observatoire',btn('sound','Son · '+(s.sound?'actif':'coupé'))+'<p>'+(saveOK?'Sauvegarde automatique dans ce navigateur.':'Stockage bloqué. Ta progression sera perdue à la fermeture.')+' La production continue jusqu’à huit heures hors ligne. Les décisions de chapitre suspendent le temps.</p>'+(s.phase?'<p>Maintiens le bouton de capture ou Espace pour transmettre des impulsions. Après 50 % de chaleur, la lumière est amplifiée. À 100 %, le verre doit refroidir. Les touches 1 à 9 achètent des machines.</p>':'')+(s.phase>=2?'<p>Répartis jusqu’à 80 % du flux. Les expériences sont facultatives. Les passages consomment les ressources indiquées, sauf les mondes.</p>':'')+btn('export','Exporter ma partie · JSON')+(s.legacy?btn('export-before','Copie avant Confluence · JSON'):'')+'<hr><a href="classic.html">'+(old?'Reprendre ma partie classique':'Ouvrir la version classique')+'</a><small>La version classique conserve sa sauvegarde séparée.</small>')
}
function play(i){
 if(!gameReady(s,i))return;
 show(trials[i][0],'<div id="game"></div>');
 cleanup=games[i](id('game'),Math.min(5,s.abyss+Math.floor(s.phase/4)+Math.floor(s.played[i]/2)),stars=>{
  if(cleanup){cleanup();cleanup=null}
  const [k,v,shards,extra]=collectGame(s,i,stars);
  tone(v?870:170);save();render(true);
  show(trials[i][0],'<h2>'+('★'.repeat(stars)+'☆'.repeat(3-stars))+'</h2><p>'+(v?'+'+qty(v,k)+(extra?' · +'+qty(...extra):'')+(shards?' · +'+shards+' éclat'+(shards>1?'s':''):''):'Le signal se perd. Réessaie dans quatre secondes.')+'</p>'+btn('close','Retour aux expériences','gold'))
 })
}
function interact(action){
 const [a,val]=action.split('-'),i=Number(val);
 if(a==='legacy'){window.Compass.handle(action.slice(7));return}
 if(a==='battle'||a==='defend'){
  held=false
  if(tab===9)interact('tab-0')
  window.Helm.hide()
  window.FleetUI.enter(s,a==='defend');return
 }
 if(a==='orbit'){held=false;window.Orbit.open(s);return}
 if(a==='fire'){hit();return}
 if(a==='close'){if(!s.pending)closePage();return}
 if(a==='export'){downloadSave(val==='before');return}
 if(a==='settings'){settings();return}
 if(a==='sound'){s.sound=!s.sound;settings();save();tone();return}
 if(a==='log'){
  show('Journal de bord',(X.on(s)?expansionLog():'')+R.journal(s)+'<details class="techlog"><summary>Historique technique</summary>'+s.log.map(([n,t])=>'<p><b class="num">'+Math.floor(n/60)+'′'+String(n%60).padStart(2,'0')+'</b>　'+t.replaceAll('&','&amp;').replaceAll('<','&lt;')+'</p>').join('')+'</details>');return
 }
 if(a==='game'){play(i);return}
 if(a==='voyage'){show('Les archipels','<p>Rejoindre directement la traversée avec un atelier équipé ? Le début de ce cycle sera remplacé. Tu gardes tes améliorations permanentes et tes records.</p>'+btn('embark','Embarquer','gold'));return}
 if(a==='skip'){show('Les naufragés','<p>Rejoindre directement le second acte avec une installation de départ et tes améliorations permanentes ? Cela remplacera le début de ce cycle.</p>'+btn('catchup','Embarquer','gold'));return}
 if(a==='reborn'){show('Renaître ?','<p>Tu abandonnes cette installation et ses schémas.'+(s.legacy?' Les flottes, colonies et la campagne Confluence seront réinitialisées. Pour garder ton empire, choisis Traversées.':'')+' La prochaine vie conserve tes records, tes améliorations et reçoit '+payout(s)+' éclats.</p>'+btn('reset','Quitter ce cycle','gold'));return}
 let force=true;
 switch(a){
  case 'gene':{
   const cmd=action.slice(5)
   if(cmd==='reset'){
    show('Réinitialiser les recherches ?', '<p>Tous les points seront restitués. Tu perdras ta spécialisation et tes synergies. Les automates qui dépendent de ces recherches seront désactivés. Tes bâtiments et tes stocks sont conservés.</p>'+btn('gene-confirm','Dépenser une réinitialisation','gold'));return
   }
   if(!window.geneNavigate(s,cmd)&&!Gene.act(s,cmd))return
   if(cmd==='confirm'||val==='major')window.geneNavigate(s,'map')
   break
  }
  case 'buy':if(buyUnit(s,i,bulk))pulse=.45;force=false;break;
  case 'bulk':bulk=bulk===1?10:bulk===10?650:1;break;
  case 'tab':if((i===12||i===14)&&!X.on(s))return;if(!window.Helm.active())window.Orbit.panel(s,i);tab=i;deck='map';room=0;exPage=0;break;
  case 'xpage':exPage=i;break;
  case 'ex':{
   if(!X.act(s,action.slice(3)))return
   if(val==='next'){exPage=0;window.scrollTo(0,0)}
   if(['up','batch','send','pulse','next'].includes(val))pulse=.9
   if(val==='save'||val==='load')toast(val==='save'?'Profil enregistré.':'Profil appliqué.')
   break
  }
  case 'industry':if(canSail(s)){resumeVoyage(s);tab=10;room=0}break;
  case 'direct':show('Reprendre à la fabrique','<p>Rejoindre le convoi après son retour à Rive ? La fabrique remplacera le début de ce cycle. Les améliorations permanentes restent acquises.</p>'+btn('industry','Reprendre la production','gold'));return;
  case 'room':room=i;break;
  case 'core':if(!P.act(s,action.slice(5)))return;
   if(val==='launch'&&s.core.generations===3){tab=12;exPage=0;window.scrollTo(0,0)}break;
  case 'deck':deck=['map','ship','book'][i];break;
  case 'return':room=0;tab=s.phase>=3?10:0;break;
  case 'embark':if(canSail(s)){resumeVoyage(s);tab=9;deck='map'}break;
  case 'sea':case 'mission':{
   const before=s.voyage.job
   if(!V.act(s,a==='sea'?action.slice(4):'move-'+action.slice(8)))return
   if(a==='mission'){pulse=.22;if(before!==s.voyage.job){pulse=1;window.scrollTo(0,0)}}
   if(a==='sea'&&['sail','take','answer','smuggle','place','withdraw'].includes(val)){deck='map';pulse=1;window.scrollTo(0,0)}
   break
  }
  case 'catchup':if(s.wins&&!s.phase){catchup(s);tab=8;window.scrollTo(0,0)}break;
  case 'jump':if(!jump(s))return;room=0;tab=s.phase>=3?10:[0,3,2][s.phase];window.scrollTo(0,0);pulse=1;break;
  case 'choose':decision(s,i);break;
  case 'pick':select(s,i);break;
  case 'roll':if(s.reroll&&s.pending==='draft'){s.reroll--;draw(s)}break;
  case 'price':s.price=i;break;
  case 'auto':s.auto=!s.auto;break;
  case 'tech':research(s,i);break;
  case 'ship':dispatch(s,i);break;
  case 'more':case 'fleet':{
   const others=[(i+1)%3,(i+2)%3].sort((a,b)=>s.fleet[b]-s.fleet[a]);
   const from=a==='more'?others[0]:i,to=a==='more'?i:others[1];
   if(s.fleet[from]){s.fleet[from]--;s.fleet[to]++}break
  }
  case 'end':chapterEnd(s,i);break;
  case 'beyond':beyond(s);tab=10;room=0;deck='map';break;
  case 'reset':if(!payout(s))return;s=rebirth(s);tab=0;bulk=1;window.scrollTo(0,0);break;
  case 'invest':invest(s,i);break;
  case 'abyss':s.abyss=(s.abyss+1)%(s.wins+1);break;
  case 'begin':s.pending='';break;
  default:if(!newCommand(action,a,i))return
 }
 checkpoint();tone(a==='jump'?890:560);render(force);save();
 if(window.Helm.active()){window.Helm.after(a);return}
 // On short desktop screens the map scrolls with the workspace. Entering
 // the refuge or atlas should bring its interactive surface back into view.
 if(!modal.open&&a==='tab'&&(i===7||i===4)&&innerWidth>=950&&!window.Orbit.active()){
  const glass=id('glass'),rect=glass.getBoundingClientRect()
  if(rect.top<0||rect.bottom>innerHeight)glass.scrollIntoView({block:'nearest',behavior:'instant'})
 }
 if(!modal.open&&(a==='deck'||a==='return'||(a==='tab'&&(i===9||i===12))||a==='beyond'))window.scrollTo(0,0)
 if(!modal.open&&(a==='xpage'||a==='tab'&&i===12)&&window.innerWidth<761)$('.exNav')?.scrollIntoView({block:'start'});
 if(!modal.open&&a==='tab'&&window.innerWidth<761)$('nav')?.scrollIntoView({block:'start'})
}
document.addEventListener('click',e=>{
 let button=e.target.closest('button[data-act]');if(!button||button.disabled)return;
 if(button.id==='fire'&&e.detail>0)return;
 interact(button.dataset.act)
});
document.addEventListener('input',e=>{
 if(e.target.dataset.share===undefined)return;const i=Number(e.target.dataset.share);
 allocate(s,i,+e.target.value);e.target.value=s.split[i];render();save()
});
id('fire').addEventListener('pointerdown',e=>{if(e.button!==0)return;held=true;e.currentTarget.setPointerCapture(e.pointerId);hit();save()});
for(const event of ['pointerup','lostpointercapture','pointercancel'])id('fire').addEventListener(event,()=>held=false);
modal.addEventListener('cancel',e=>{e.preventDefault();if(!s.pending)closePage()});
window.addEventListener('keydown',e=>{
 if(e.target.matches('button')&&e.code==='Space'||window.Orbit.active()||tab===12||tab===9||modal.open||e.altKey||e.ctrlKey||e.metaKey||e.target.matches('input'))return;
 if(e.code==='Space'){e.preventDefault();if(!e.repeat){held=true;hit()}}
 if(!e.repeat&&/^[1-9]$/.test(e.key)&&Number(e.key)<=s.phase+1&&(s.phase||s.total>=6))interact('buy-'+(+e.key-1))
});
window.addEventListener('keyup',e=>{if(e.code==='Space')held=false});
window.addEventListener('blur',()=>{held=false;save()});
window.addEventListener('pagehide',save);
document.addEventListener('visibilitychange',()=>{if(document.hidden){held=false;save()}});
function frame(ms){
 const now=Date.now(),dt=Math.max(0,(now-last)/1000);last=now;
 simulate(s,dt,!document.hidden&&!modal.open&&dt<2)
 // Foreground simulation belongs to the universe, even when another lens is visible.
 if(!document.hidden&&!modal.open&&!s.pending){
  window.Navy.tick(s,Math.min(dt,.5))
  if(s.navy.refresh){delete s.navy.refresh;layout='';save()}
 }
 if(held&&!modal.open)hit();
 if(ms-refreshed>115){render();window.Helm.refresh();refreshed=ms}
 if(now-saved>5000)save();
 pulse=Math.max(0,pulse-dt*1.65);
 if(!window.Orbit.frame(s,ms,tab)&&ms-frameAt>(reduce?220:32)){
  frameAt=ms;
  const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(devicePixelRatio,2);
  if(w&&h){
   if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)}
   ctx.setTransform(d,0,0,d,0,0);if(tab===12)window.paintConstellations(ctx,w,h,reduce?3:ms/1000,X.era(s.expansion),expansionProgress(s.expansion),reduce?0:pulse,s.core.key);else if(tab===9)window.paintVoyage(ctx,w,h,reduce?3:ms/1000,s.voyage,reduce?0:pulse);else (s.phase>=9?window.paintHorizon:window.paintCosmos)(ctx,w,h,reduce?3:ms/1000,s.phase,clamp(s.a[0]/needs(s)[0],0,1),reduce?0:pulse,solar,s.counts)
  }
 }
 requestAnimationFrame(frame)
}
matchMedia('(min-width:950px)').addEventListener('change',()=>render(true));
if(X.on(s)&&s.lastTab!==9)tab=s.lastTab===14?14:12;
else if(s.voyage.job||s.voyage.prize||s.voyage.ritual||V.free(s)&&s.lastTab===9)tab=9;
else if(s.phase>=3)tab=10;
document.querySelector('header [data-act=battle]').insertAdjacentHTML('afterbegin',window.Cockpit.icon('fleet'))
window.Cockpit.bind();render();window.Helm.restore();checkpoint();requestAnimationFrame(frame);
if(!saveOK)toast(protect?'Lecture impossible · la sauvegarde existante est protégée.':'Sauvegarde indisponible dans ce navigateur.')
