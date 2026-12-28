/* Heliograph – missions de l'équipage. No clock or external game state. */
(()=>{
'use strict';
const gold='#ffbe64',mint='#7aead4',ivory='#fff7e8',red='#ff8672',dim='#adc2c8';
const range=n=>Array.from({length:n},(_,i)=>i),dice=n=>Math.floor(Math.random()*n);
const sum=a=>a.reduce((x,y)=>x+y,0),pct=(x,y)=>Math.floor(100*x/y);
const theme=`<style>
.hx-mission{--he-ink:#091319;--he-tier:#14252e;--he-rule:#334b57;--he-white:#fff7e8;--he-gold:#ffbe64;--he-mint:#7aead4;display:block;width:100%;max-width:560px;margin:0 auto;color:var(--he-white);font:15px/1.36 SG,system-ui,sans-serif;letter-spacing:normal;text-align:left;overflow-wrap:break-word}
.hx-mission *{box-sizing:border-box}
.hx-mission .hx-row{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap}
.hx-mission .hx-mono{font:13px/1.35 Plex,monospace;font-variant-numeric:tabular-nums}
.hx-mission .hx-note{font-size:14px;line-height:1.35;color:#bfd0d4;margin:8px 0}
.hx-mission .hx-heading{border-block:1px solid var(--he-rule);padding:8px 0;margin:8px 0}
.hx-mission strong{color:var(--he-gold)}
.hx-mission .hx-screen{display:block;position:relative;background:radial-gradient(ellipse at 34% 64%,#153446,#091319 74%);border:1px solid var(--he-rule);margin:8px 0}
.hx-mission svg{display:block;width:100%;height:auto;overflow:visible}
.hx-mission .hx-actions{display:flex;gap:6px;margin-top:8px}
.hx-mission button[data-exp]{font:700 15px/1.15 SG,system-ui,sans-serif;letter-spacing:normal;text-transform:none;text-align:center;position:relative;display:grid;place-items:center;flex:1;min-width:0;width:auto;height:auto;min-height:44px;padding:7px 3px;border:1px solid #456270;border-radius:4px;box-shadow:none;background:var(--he-tier);color:var(--he-white);opacity:1;cursor:pointer;touch-action:manipulation;user-select:none;transition:background .12s}
.hx-mission button[data-exp].hx-hot{background:var(--he-gold);border-color:var(--he-gold);color:var(--he-ink)}
.hx-mission button[data-exp].hx-green{background:var(--he-mint);border-color:var(--he-mint);color:var(--he-ink)}
.hx-mission button[data-exp]:disabled{opacity:.48;cursor:default}
.hx-mission button[data-exp]:enabled:hover{border-color:var(--he-white);filter:brightness(1.14)}
.hx-mission button[data-exp]:enabled:active{transform:scale(.97)}
.hx-mission button[data-exp]:focus-visible{outline:2px solid white;outline-offset:1px;z-index:3}
.hx-mission .hx-gauge{display:flex;gap:3px;margin:5px 0}
.hx-mission .hx-gauge i{height:8px;flex:1;background:#233a45;border-radius:1px}
.hx-mission .hx-district{padding:8px 0;border-bottom:1px solid #30434e;display:grid;grid-template-columns:1fr 40px 40px;gap:5px;align-items:center}
.hx-mission .hx-district button{font-size:21px}
.hx-mission .hx-map{height:clamp(200px,49vw,264px);background:radial-gradient(ellipse at 30% 65%,#22415780,transparent 58%),radial-gradient(ellipse at 76% 18%,#66402050,transparent 46%),#091319}
.hx-mission svg.hx-lines{position:absolute;inset:0;height:100%}
.hx-mission .hx-map .hx-world{position:absolute;display:grid;place-items:center;width:34px;height:34px;border-radius:50%;margin:-17px 0 0 -17px;background:#102732;color:var(--he-white);border:1px solid #5b7786;font:bold 16px Plex,monospace}
.hx-mission .hx-map button.hx-world[data-exp]{width:40px;height:40px;min-height:40px;border-radius:50%;margin:-20px 0 0 -20px;background:#153b3e;color:var(--he-mint);border:2px solid var(--he-mint);box-shadow:0 0 13px #7aead428}
.hx-mission .hx-map .hx-world.hx-here{color:#091319;background:var(--he-gold);border-color:var(--he-gold);box-shadow:0 0 15px #ffbe6455}
.hx-mission .hx-map .hx-leg{position:absolute;min-width:15px;line-height:18px;margin:-9px 0 0 -8px;background:#091319;text-align:center;color:#c5d6dd}
.hx-mission .hx-rebus{display:flex;gap:5px;justify-content:center;align-items:center;min-height:31px}
.hx-mission .hx-rebus svg,.hx-mission button .hx-glyph{width:24px;height:24px}
.hx-mission .hx-slot{width:29px;height:30px;display:grid;place-items:center;border-bottom:1px solid #68808c}
.hx-mission .hx-log{max-height:138px;overflow:auto;scrollbar-width:thin;padding:0 6px}
.hx-mission .hx-log .hx-row{padding:3px 0;border-bottom:1px solid #314550}
.hx-mission .hx-result{padding:18px;text-align:center}
.hx-mission .hx-result .hx-medals{font:700 30px Plex,monospace;letter-spacing:8px;margin:8px auto 16px}
</style>`;
const note=t=>`<div class="hx-note">${t}</div>`;
const row=(a,b,c='')=>`<div class="hx-row ${c}"><span>${a}</span><span>${b}</span></div>`;
const head=(a,b)=>row(a,b,'hx-heading hx-mono');
const btn=(id,label,cls='',disabled=false,accessible='')=>`<button type="button" class="${cls}" data-exp="${id}" ${disabled?'disabled':''} ${accessible?`aria-label="${accessible}"`:''}>${label}</button>`;
const actions=(...a)=>`<div class="hx-actions">${a.join('')}</div>`;
const tone=(color,t)=>`<span style="color:${color}">${t}</span>`;
function mission(build){
 return (root,level,finish)=>{
  let closed=false,score=null;
  const box=document.createElement('div');
  box.className='hx-mission';root.replaceChildren(box);
  const close=()=>{closed=true;box.removeEventListener('click',click);box.remove()};
  function result(n,report){
   if(score!==null||closed)return;
   score=n;
   paint(`<div class="hx-screen hx-result" role="status"><div class="hx-mono">${['Transmission perdue','Écho reçu','Signal stable','Signal parfait'][n].toUpperCase()}</div><div class="hx-medals" aria-label="${n} sur 3">${tone(gold,'◆'.repeat(n))}${tone('#486171','◇'.repeat(3-n))}</div>${report}</div>`+actions(btn('claim','Terminer','hx-hot')));
  }
  function paint(html){
   if(!closed)box.innerHTML=theme+html;
  }
  const game=build(level,result);
  function click(e){
   const el=e.target.closest('button[data-exp]');
   if(closed||!el||!box.contains(el)||el.disabled)return;
   const id=el.dataset.exp;
   if(score!==null){
    if(id==='claim'){close();finish(score)}
    return;
   }
   game.act(id);
   if(score===null)paint(game.render());
   if(e.detail===0){
    const same=box.querySelector(`button[data-exp="${id}"]:enabled`);
    (same||box.querySelector('button:enabled'))?.focus({preventScroll:true});
   }
  }
  box.addEventListener('click',click);paint(game.render());
  return close;
 };
}

// One order per tick. The last quotation automatically clears outstanding stock.
// Dominance: among portfolios with equal inventory, only the richest can matter.
function bestTrade(prices,start){
 let cash=[start,-Infinity,-Infinity,-Infinity];
 for(const p of prices.slice(0,-1)){
  cash=cash.map((v,j)=>Math.max(v,j&&cash[j-1]>=p?cash[j-1]-p:-Infinity,j<3?cash[j+1]+p:-Infinity));
 }
 return Math.max(...cash.map((v,j)=>v+j*prices.at(-1)))-start;
}
function market(lv,result){
 const days=8+Math.floor(lv/2),rangeAhead=lv<2?3:2,start=80;
 let prices=range(days+1).map(()=>10+dice(45));
 prices[0]=10+dice(12);prices[2]=32+dice(19);
 prices[days-2]=12+dice(10);prices[days]=34+dice(20);
 const optimum=bestTrade(prices,start),target=Math.ceil(optimum*(.68+lv*.044));
 let cash=start,day=0,hold=0,record=[];
 function chart(){
  const stride=320/prices.length,limit=Math.min(days,day+rangeAhead);
  let title='Cours connus, par tour, en crédits. '+prices.slice(0,limit+1).join(', ');
  return `<div class="hx-screen"><svg viewBox="0 0 332 123" role="img" aria-label="${title}">
  ${[20,45,70,95].map(y=>`<path d="M6 ${y}h320" stroke="#435c65" stroke-dasharray="2 4"/>`).join('')}
  ${prices.map((p,i)=>{
   let x=6+stride*(i+.5),hide=i>limit,y=hide?62:95-p*1.35;
   const color=i===day?gold:i<day?'#9ab1bd':mint;
   return `<g transform="translate(${x} 0)">${day===i?`<rect x="${-stride/2+1}" width="${stride-2}" height="123" fill="#ffbe6412"/>`:''}
   <rect x="-7" y="${y}" width="14" height="${95-y}" fill="${hide?'#1a2b36':color}" opacity="${i===day?1:i<day?.38:.62}"/>
   <text y="${y-5}" text-anchor="middle" fill="${hide?dim:color}" font-family="Plex, monospace" font-size="14">${hide?'?':p}</text>
   <text text-anchor="middle" y="114" font-size="14" fill="${color}" font-weight="bold">${i===days?'Fin':i===day?'▲':record[i]||''}</text></g>`;
  }).join('')}</svg></div>`;
 }
 return {
  act(id){
   const price=prices[day];
   if(id==='buy'&&hold<3&&cash>=price){hold++;cash-=price;record.push('+')}
   else if(id==='sell'&&hold){hold--;cash+=price;record.push('−')}
   else if(id==='wait')record.push('·');
   else return;
   if(++day===days){
    const profit=cash+hold*prices[days]-start;
    result(profit>=target?3:profit>=target*.6?2:profit>0?1:0,
     `Clôture à ${prices[days]} crédits<br><strong>${profit>=0?'+':''}${profit} crédits</strong>`+note(`Gain maximal de cette séance, ${optimum} crédits. Les cristaux restants ont été revendus.`));
   }
  },
  render(){
   const p=prices[day],gain=cash+hold*p-start;
   return note('Achète bas, revends haut. Un ordre par tour. Les barres vertes annoncent les prochains cours. Le stock est vendu automatiquement à la clôture.')+
    head(`Tour ${day+1} / ${days}`,`Objectif +${target} crédits`)+chart()+
    `<div role="status">${row(`Cours <strong>${p}</strong>`,`Stock ${hold} / 3`)}${row(`${cash} crédits`,tone(gain<0?red:mint,`Bilan ${gain>=0?'+':''}${gain}`))}</div>`+
    actions(btn('buy','Acheter','hx-green',hold===3||cash<p),btn('wait','Attendre'),btn('sell','Vendre','hx-hot',!hold));
  }
 };
}

// Each night is built from a feasible schedule with intermittent surges.
// A district can accept at most three units per turn, forcing advance storage.
function nightPlan(lv){
 const n=4+Math.floor(lv/2),demand=range(n).map(()=>[1+dice(2),1+dice(2),1+dice(2)]);
 const supply=demand.map(sum);
 let prev=-1;
 for(let t=1;t<n;t++){
  const i=([0,1,2].filter(v=>v!==prev))[dice(prev<0?3:2)];
  const reserve=1+(lv>=2&&demand[t-1][i]===1?dice(2):0);
  supply[t-1]+=reserve;
  supply[t]+=3-demand[t][i];
  demand[t][i]=3+reserve;
  prev=i;
 }
 return {demand,supply};
}
function night(lv,result){
 const sectors=['Serres','Docks','Hôpital'],{demand,supply}=nightPlan(lv);
 let stores=[0,0,0],sent=[0,0,0],hour=0,loss=0;
 const deficit=i=>Math.max(0,demand[hour][i]-stores[i]-sent[i]);
 return {
  act(id){
   if(id==='next'){
    stores=stores.map((n,i)=>{loss+=deficit(i);return Math.max(0,n+sent[i]-demand[hour][i])});
    sent=[0,0,0];
    if(++hour===supply.length){
     result(loss===0?3:loss<=2?2:loss<=5?1:0,loss?`À l’aube, il a manqué <strong>${loss} unité${loss>1?'s':''}</strong> d’énergie.`:'<strong>Toute la colonie est restée éclairée.</strong>'+note('Le premier convoi repart à l’aube.'));
    }
   }else{
    const i=+id.split('-')[1];
    if(id.startsWith('add')&&sent[i]<3&&sum(sent)<supply[hour])sent[i]++;
    if(id.startsWith('sub')&&sent[i]>0)sent[i]--;
   }
  },
  render(){
   const free=supply[hour]-sum(sent),last=hour===supply.length-1,miss=sum(range(3).map(deficit));
   return note('Distribue le courant. Chaque quartier reçoit 3 unités maximum. Le surplus envoyé reste en réserve sur place. Anticipe les besoins du tour suivant.')+
    head(`Quart ${hour+1} / ${supply.length}`,`Manque cumulé ${loss}`)+
    `<div role="status" class="hx-mono">${row(`À envoyer <strong>${free} / ${supply[hour]}</strong>`,miss?tone(red,`Manque ${miss}`):tone(mint,'Tout est alimenté'))}</div>`+
    sectors.map((name,i)=>{
     const n=stores[i]+sent[i],need=demand[hour][i];
     return `<div class="hx-district"><div>${row(name,tone(deficit(i)?red:mint,`${n} / ${need}`))}
     <div class="hx-gauge" aria-hidden="true">${range(Math.max(5,n)).map(k=>`<i style="background:${k<stores[i]?gold:k<n?mint:k<need?'#9e4946':'#233a45'}"></i>`).join('')}</div>
     <div class="hx-mono">+${sent[i]} · ${last?'Aube':'Ensuite '+demand[hour+1][i]}</div></div>
     ${btn('sub-'+i,'−','',!sent[i],'Réduire, '+name)}${btn('add-'+i,'+','',!free||sent[i]>=3,'Alimenter, '+name)}</div>`;
    }).join('')+
    actions(btn('next',miss?`Valider malgré le manque (−${miss})`:last?'Accueillir l’aube':free?'Valider et perdre le reste':'Valider la répartition','hx-hot'));
  }
 };
}

// Enumerate all safe, simple paths. The beacon is always reachable and the
// three-medal target is bounded by the best actual path, not a random threshold.
function starChart(lv){
 const links=[],nodes=range(12),origin=4,beacon=7;
 const stars=nodes.map(i=>({x:10+(i%4)*80/3,y:15+Math.floor(i/4)*35,value:1+dice(8)}));
 stars[origin].value=stars[beacon].value=0;
 const link=(u,v,cost)=>links.push({u,v,cost});
 for(const i of nodes){
  if(i%4!==3)link(i,i+1,i>=4&&i<7?2:1+dice(3));
  if(i<8)link(i,i+4,1+dice(3));
  if(i<8&&i%4!==3){
   if(i===0||dice(2))link(i+4,i+1,2+dice(2));
   else link(i,i+5,2+dice(2));
  }
 }
 const fuel=14-Math.floor(lv/2),routes=[];
 function walk(path,left,score){
  const pos=path.at(-1);
  if(pos===beacon){routes.push({path,score,left});return}
  for(const {u,v,cost} of links){
   const next=pos===u?v:pos===v?u:-1;
   if(next<0||path.includes(next)||left<cost)continue;
   walk([...path,next],left-cost,score+stars[next].value);
  }
 }
 walk([origin],fuel,0);
 return {links,nodes,origin,beacon,stars,fuel,routes};
}
function voyage(lv,result){
 const {links,nodes,origin,beacon,stars,fuel,routes}=starChart(lv);
 let path=[origin],left=fuel;
 const maximum=routes.reduce((max,r)=>Math.max(max,r.score),0);
 const target=Math.ceil(maximum*(.74+.05*lv));
 const moves=()=>new Set(routes.filter(r=>path.every((id,i)=>r.path[i]===id)).map(r=>r.path[path.length]));
 const value=()=>sum(path.map(i=>stars[i].value));
 const cost=(a,b)=>links.find(({u,v})=>(a===u&&b===v)||(a===v&&b===u)).cost;
 const dots=range(95).map(()=>`<circle cx="${dice(320)}" cy="${dice(220)}" r="${.3+Math.random()*.8}" fill="#b9dae8" opacity="${.15+Math.random()*.6}"/>`).join('');
 return {
  act(id){
   if(id==='undo'&&path.length>1){
    const from=path.pop();left+=cost(from,path.at(-1));
   }else if(id==='dock'&&path.at(-1)===beacon){
    const n=value();
    result(n>=target?3:n>=.6*target?2:n>0?1:0,`<strong>${n} fragments</strong> ramenés à la balise.`+note(`Le meilleur itinéraire en rapportait ${maximum}. Il te reste ${left} unités de carburant.`));
   }else if(id.startsWith('star-')){
    const next=+id.split('-')[1];
    if(moves().has(next)){left-=cost(path.at(-1),next);path.push(next)}
   }
  },
  render(){
   const pos=path.at(-1),allowed=moves();
   let labels='',lines='';
   for(const {u,v,cost:n} of links){
    const a=stars[u],b=stars[v];
    const used=path.includes(u)&&path.includes(v)&&Math.abs(path.indexOf(u)-path.indexOf(v))===1;
    const available=u===pos&&allowed.has(v)||v===pos&&allowed.has(u);
    const color=used?gold:available?mint:'#506571';
    lines+=`<line x1="${a.x}%" y1="${a.y}%" x2="${b.x}%" y2="${b.y}%" stroke="${color}" stroke-width="${used||available?2:1}" />`;
    labels+=`<span aria-hidden="true" class="hx-leg hx-mono" style="left:${(a.x+b.x)/2}%;top:${(a.y+b.y)/2}%;color:${used||available?color:'#a7bac3'}">${n}</span>`;
   }
   const map=nodes.map(i=>{
    const a=stars[i],style=`style="left:${a.x}%;top:${a.y}%"`,goal=i===beacon;
    if(allowed.has(i)){
     const desc=goal?'Balise':`Étoile ${i+1}, ${a.value} fragments`;
     return `<button type="button" class="hx-world" data-exp="star-${i}" ${style} aria-label="${desc}, coût ${cost(pos,i)}">${goal?'⚑':a.value}</button>`;
    }
    const here=i===pos;
    return `<span class="hx-world ${here?'hx-here':''}" ${style} aria-label="${here?'Ta sonde':goal?'Balise':path.includes(i)?'Visitée':a.value+' fragments'}">${here?'✦':goal?'⚑':path.includes(i)?'·':a.value}</span>`;
   }).join('');
   return note(`Rejoins le drapeau ⚑ avec ${target} fragments. Chaque étoile indique son butin, chaque trajet son coût. Seules les routes sûres sont ouvertes. Un seul passage par étoile.`)+
    `<div role="status">${head(`Carburant <strong>${left}</strong>`,`Fragments ${value()} / ${target}`)}</div>`+
    `<div class="hx-screen hx-map"><svg aria-hidden="true" class="hx-lines" viewBox="0 0 320 220" preserveAspectRatio="none">${dots}${lines}</svg>${labels}${map}</div>`+
    actions(btn('undo','Revenir','',path.length===1),btn('dock','Accoster','hx-hot',pos!==beacon));
  }
 };
}

// Distinct symbols make each answer an unambiguous permutation. Keep exactly
// those phrases consistent with every reply to power the optional translator.
const signs=[
 ['Orbite','M3 12a9 9 0 1 1 18 0a9 9 0 1 1-18 0M8 12h8',gold],
 ['Pic','M2 19L12 3L22 19ZM12 13v6',mint],
 ['Porte','M4 20V4H20V20ZM9 20V11H15V20','#e6acff'],
 ['Étoile','M12 2L15 9L22 12L15 15L12 22L9 15L2 12L9 9Z','#ff937a'],
 ['Vague','M2 9Q7 3 12 9T22 9M2 16Q7 10 12 16T22 16','#80c8ff'],
 ['Croix','M3 3L21 21M21 3L3 21M12 3V21M3 12H21',ivory]
];
function glyph(i){
 const [name,path,color]=signs[i];
 return `<svg class="hx-glyph" role="img" aria-label="${name}" viewBox="0 0 24 24"><path d="${path}" fill="none" stroke="${color}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}
function dictionary(length,alphabet){
 const words=[];
 function add(prefix){
  if(prefix.length===length){words.push(prefix);return}
  for(const x of alphabet)if(!prefix.includes(x))add([...prefix,x]);
 }
 add([]);return words;
}
function compare(word,guess){
 const exact=word.filter((x,i)=>guess[i]===x).length;
 return [exact,word.filter(x=>guess.includes(x)).length-exact];
}
function envoy(lv,result){
 const length=lv>=2?4:3,alphabet=range(lv>=4?6:lv===0?4:5),rounds=length+3;
 let possible=dictionary(length,alphabet),msg=[],history=[],used=false;
 const secret=possible[dice(possible.length)];
 function listen(word){
  const [yes,near]=compare(secret,word);
  history.unshift({word,yes,near});
  possible=possible.filter(w=>{const [a,b]=compare(w,word);return a===yes&&b===near});
  return yes===length;
 }
 // A first fragment helps the player reason before taking a turn.
 listen(possible.find(w=>compare(secret,w)[0]===1));
 return {
  act(id){
   if(id==='clear')msg.pop();
   else if(id==='hint'){used=true;msg=possible[dice(possible.length)].slice()}
   else if(id.startsWith('sign-')){
    const x=+id.split('-')[1];
    if(msg.length<length&&alphabet.includes(x)&&!msg.includes(x))msg.push(x);
   }else if(id==='send'&&msg.length===length){
    const solved=listen(msg);
    msg=[];
    const count=history.length-1;
    if(solved||count===rounds){
     const score=!solved?0:used?1:count<=rounds-2?3:2;
     result(score,`<div class="hx-rebus">${secret.map(glyph).join('')}</div>`+note(solved?`Les portes s’ouvrent après ${count} envoi${count>1?'s':''}.`:'Le vaisseau s’éloigne. Son mot de passe reste inscrit dans le journal de bord.'));
    }
   }
  },
  render(){
   const counter=history.length-1;
   const previous=history.map(({word,yes,near},i)=>row(`<span class="hx-rebus">${word.map(glyph).join('')}</span>`,`<span class="hx-mono">${tone(mint,'Justes '+yes)} · ${tone(gold,'Ailleurs '+near)}</span>`)).join('');
   return note('Retrouve le salut secret sans répéter de signe. La première ligne est la plus récente. « Justes » compte les signes bien placés, « Ailleurs » les signes mal placés.')+
    `<div role="status">${head(`Envois ${counter} / ${rounds}`,`${possible.length} piste${possible.length>1?'s':''}`)}</div>`+
    `<div class="hx-screen hx-log" tabindex="0" aria-label="Réponses reçues">${previous}</div>`+
    `<div class="hx-rebus" role="status">${range(length).map(i=>`<span class="hx-slot">${msg[i]===undefined?'':glyph(msg[i])}</span>`).join('')}</div>`+
    actions(...alphabet.map(i=>btn('sign-'+i,glyph(i),'',msg.length===length||msg.includes(i),signs[i][0])))+
    actions(btn('clear','Effacer','',!msg.length),btn('hint','Indice','',false,'Proposer une réponse, score limité à 1 sur 3'),btn('send','Envoyer','hx-hot',msg.length!==length))+
    note(used?'Traduction assistée · score limité à 1 sur 3.':'Indice propose une réponse possible et limite le score à 1 sur 3.');
  }
 };
}
window.Expeditions=[market,night,voyage,envoy].map(mission);
})();
