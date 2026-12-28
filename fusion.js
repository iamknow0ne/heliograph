// Athanor. Offset rows form a 22-cell hex lattice. A reaction always condenses
// back into the chosen cell, so the preview and the actual cascade can share it.
(() => {
  'use strict';
  const matter=['Vide','Rosée','Sel','Soufre','Argent','Or','Éther','Soleil'];
  const shades=['','#62d5fa','#a6f1c8','#f59b75','#c4bcff','#ffd167','#fa9fdb','#fffbe1'];
  const faces=['','I','II','III','IV','V','VI','VII'];
  const paths=['','M20 3C18 10 8 18 8 25a12 12 0 0 0 24 0C32 18 22 10 20 3Z',
    'M20 3L35 11V29L20 37L5 29V11Z','M20 3L37 33H3Z',
    'M20 2L35 20L20 38L5 20Z','M20 2L25 13L37 14L28 23L31 36L20 30L9 36L12 23L3 14L15 13Z',
    'M20 1Q22 18 39 20Q22 22 20 39Q18 22 1 20Q18 18 20 1Z','M20 1L25 8L34 6L32 15L39 20L32 25L34 34L25 32L20 39L15 32L6 34L8 25L1 20L8 15L6 6L15 8Z'];
  const positions=[];
  for(let y=0;y<5;y++)for(let x=0;x<4+y%2;x++) positions.push([2*x+1-y%2,y]);
  const cells=positions.map((_,i)=>i);
  const adj=cells.map(i=>cells.filter(j=>{
    const dx=Math.abs(positions[i][0]-positions[j][0]),dy=Math.abs(positions[i][1]-positions[j][1]);
    return (dy===1&&dx===1)||(dy===0&&dx===2);
  }));
  function rand(s,n){
    s.rng=(Math.imul(s.rng,1664525)+1013904223)>>>0;
    return Math.floor(s.rng*n/4294967296);
  }
  const pick=(s,a)=>a[rand(s,a.length)];
  function draw(s) {
    if(!s.bag.length) s.bag=s.d<3?[1,1,1,1,1,1,2,2,2]:[1,1,1,1,1,2,2,2,3];
    return s.bag.splice(rand(s,s.bag.length),1)[0];
  }
  function create(seed,d,boost){
    const s={rng:seed>>>0,d,turn:0,light:0,goal:145+d*25,best:0,overflows:0,
      plate:cells.map(()=>0),ice:[],gate:[],kiln:-1,
      bag:[],queue:[1,2,1],reserve:0,locked:false,charge:1+boost,
      lens:'',choose:false,request:0,last:-1,trail:[],gain:0,note:''};
    s.plate[1]=s.plate[4]=1;
    const pool=[8,9,10,11,12,13,14,15,16,17,18,19,20,21];
    const take=()=>pool.splice(rand(s,pool.length),1)[0];
    for(const n of [1,2,2,1]) s.plate[take()]=n;
    if(d>=2) s.kiln=pick(s,[2,3,5,6,7]);
    if(d>=3) s.ice=[take(),take()];
    if(d>=4) s.request=2+rand(s,2);
    if(d>=6) s.gate=[take(),take()];
    if(d>=8) s.ice.push(take());
    return s;
  }
  const empty=(s,i)=>s.plate[i]===0&&!s.ice.includes(i);
  const around=(s,i)=>s.gate.includes(i)?adj[i].concat(s.gate.filter(j=>j!==i)):adj[i];
  function reaction(s,i) {
    const plate=s.plate.slice(),trail=[],cleared=[];
    let level=plate[i]=s.queue[0],gain=0,order=false;
    while(level<7) {
      const group=[i];
      for(const k of group) for(const j of around(s,k)) {
        if(plate[j]===level && !group.includes(j)) group.push(j);
      }
      if(group.length<3) break;
      for(const j of group) {plate[j]=0;if(j!==i)cleared.push(j);}
      level++;
      plate[i]=level;
      trail.push(level);
      const extra=(group.length-3)*(s.lens==='mass'?7:3);
      gain+=(level*3+extra)*trail.length;
      if(level===s.request) {order=true;gain+=5;}
    }
    if(i===s.kiln) gain*=2;
    if(s.lens==='echo'&&trail.length>1) gain+=15;
    return {plate,trail,gain,order,cleared};
  }
  function score(s) {
    if(s.light<s.goal) return null;
    return Math.max(1,1+Number(s.turn<=31+s.d*2)+Number(s.best>=2)-s.overflows);
  }
  function act(s,a) {
    if(typeof a!=='string'||score(s)!==null) return false;
    if(s.choose) {
      if(!['mass','echo','prism'].includes(a)) return false;
      s.lens=a;s.choose=false;
      if(a==='prism')s.charge+=3;
      return true;
    }
    if(a==='store' && s.d>=1 && !s.locked) {
      const old=s.reserve;
      s.reserve=s.queue.shift();s.note='Réserve · '+matter[s.reserve];s.trail=[];
      if(old) s.queue.unshift(old);
      else s.queue.push(draw(s));
      s.locked=true;
      return true;
    }
    if(a==='raise' && s.charge>0 && s.queue[0]<4) {
      s.queue[0]++;s.charge--;s.note='Transmutation · '+matter[s.queue[0]];s.trail=[];return true;
    }
    if(!/^p(?:[0-9]|1\d|2[01])$/.test(a)) return false;
    const i=+a.slice(1);
    if(!empty(s,i)) return false;
    const r=reaction(s,i);
    s.plate=r.plate;s.trail=r.trail;s.gain=r.gain;s.last=i;
    s.best=Math.max(s.best,r.trail.length);
    s.turn++;s.locked=false;s.note='';
    const notes=[];
    if(r.order) {
      notes.push('Commande +5');
      s.request=2+(s.request-1+rand(s,2))%3;
    }
    if(r.trail.length){
      const melt=s.ice.filter(j=>[i,...r.cleared].some(k=>adj[k].includes(j)));
      s.ice=s.ice.filter(j=>!melt.includes(j));
      if(melt.length) {s.gain+=melt.length*3;notes.push('Dégel +'+melt.length*3);}
      if(r.trail.length>1&&s.d>=1){s.charge++;notes.push('+1 charge');}
      if(i===s.kiln) notes.push('Creuset ×2');
    }
    s.queue.shift();s.queue.push(draw(s));
    if(s.d>=7 && s.turn%7===0) {
      const common=[1,2,3].map(n=>s.plate.filter(x=>x===n).length);
      s.queue[0]=1+common.indexOf(Math.max(...common));
      notes.push('Aimant · '+matter[s.queue[0]]);
    }
    if(s.d>=8 && s.turn%(s.d===9?4:6)===0 && s.ice.length<4) {
      const slots=cells.filter(j=>empty(s,j)&&!s.gate.includes(j)&&j!==s.kiln);
      if(slots.length>3){s.ice.push(pick(s,slots));notes.push('Nouvelle glace');}
    }
    if(!cells.some(i=>empty(s,i))) {
      // No failed run. Even a player who never obtains a combo makes progress.
      s.plate=s.plate.map(v=>v>3?v:0);
      if(!cells.some(j=>empty(s,j))) s.plate.fill(0);
      s.ice=[];s.gain+=24;s.overflows++;
      notes.push('Recyclage +24 · −1 ★');
    }
    s.light+=s.gain;
    if(s.d>=2 && (i===s.kiln||s.turn%5===0)) {
      s.kiln=pick(s,cells.filter(j=>empty(s,j)));
    }
    if(s.d>=5 && !s.lens && s.light>=s.goal/3 && s.light<s.goal) s.choose=true;
    s.note=notes.join(' · ');
    return true;
  }
  function gem(level) {
    if(!level) return '';
    return '<svg viewBox="0 0 40 40" aria-hidden="true" style="color:'+shades[level]+'">'+
      '<path d="'+paths[level]+'" fill="currentColor" fill-opacity=".29" stroke="currentColor" stroke-width="1.6"/>'+
      '<path d="'+paths[level]+'" fill="currentColor" fill-opacity=".31" transform="translate(6 6) scale(.7)"/>'+
      '<path d="M20 6L20 33L10 22Z" fill="white" opacity=".3"/><path d="M20 9L29 22L20 33Z" fill="#060b17" opacity=".28"/>'+
      '<path d="M14 11l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5Z" fill="#fff"/>'+
      '</svg>';
  }
  function board(s) {
    return '<div class="fu-grid">'+cells.map(i=>{
      const v=s.plate[i],open=empty(s,i)&&!s.choose&&score(s)===null;
      const preview=open?reaction(s,i):null;
      const [x,y]=positions[i];
      const conduit=s.gate.includes(i),kiln=i===s.kiln;
      const qty=preview?.trail.length||0;
      const icon=v?gem(v)+'<small>'+faces[v]+'</small>':s.ice.includes(i)?'❄':qty?'✦'.repeat(Math.min(qty,2)):'·';
      const desc='Case '+(i+1)+(conduit?', pont':'')+(kiln?', creuset':'')+
        (v?', '+matter[v]:s.ice.includes(i)?', glace':', poser '+matter[s.queue[0]]+(qty?', fusion vers '+matter[preview.plate[i]]:''));
      return '<button class="fu-cell'+(qty?' fu-match':'')+(kiln?' fu-kiln':'')+(conduit?' fu-link':'')+
        (s.last===i?' fu-last':'')+(s.ice.includes(i)?' fu-ice':'')+'" style="grid-column:'+(x+1)+' / span 2;grid-row:'+(y+1)+
        '" title="'+desc+'" aria-label="'+desc+'" '+(open?'data-act="mission-p'+i+'"':'disabled')+'>'+
        (conduit?'<em>∞</em>':'')+(kiln?'<em>×2</em>':'')+icon+'</button>';
    }).join('')+'</div>';
  }
  function view(s){
    const status='<div class="fu-line"><strong>✧ '+s.light+' / '+s.goal+'</strong><span>Pose '+s.turn+'</span><span>Record ×'+s.best+'</span></div>'+
      '<div class="fu-bar"><div style="width:'+Math.min(100,s.light*100/s.goal)+'%"></div></div>';
    const start='<div class="fusion">'+status;
    const queue=s.queue.map((n,k)=>'<span style="color:'+shades[n]+'">'+gem(n)+(k?'':'<strong>'+matter[n]+'</strong>')+'</span>').join('<i>‹</i>');
    if(score(s)!==null) return start+'<b>Athanor allumé · '+score(s)+' ★</b>'+board(s)+'</div>';
    if(s.choose) {
      return start+'<div class="fu-pick"><strong>Scellez une lentille</strong>Un effet jusqu’à la fin de ce monde.'+
        '<button data-act="mission-mass"><b>Opale</b> +7 au lieu de +3 par matière au-delà de trois</button>'+
        '<button data-act="mission-echo"><b>Rubis</b> +15 par cascade de deux fusions ou plus</button>'+
        '<button data-act="mission-prism"><b>Saphir</b> Trois charges de transmutation immédiates</button></div>'+board(s)+'</div>';
    }
    const report=s.trail.length?s.trail.map(n=>matter[n]).join(' → ')+' · total +'+s.gain+' ✧':'';
    const intro='Posez près de deux matières identiques. Les trois fusionnent sur la case choisie. ✦✦ indique une cascade.';
    const help=s.turn===0&&s.queue[0]===1?'Touchez ✦ en haut à gauche pour condenser trois Rosées en Sel.':s.turn<3?intro:
      'Reliez trois matières identiques. ✦ Fusion · ✦✦ Cascade';
    const story=[report,s.note].filter(Boolean).join(' · ');
    const reserve=s.d>=1?'<button data-act="mission-store" '+(s.locked?'disabled':'')+'>'+(s.reserve?'Échanger · '+matter[s.reserve]:'Mettre en réserve')+'</button>':'';
    const charge='<button data-act="mission-raise" '+(s.charge===0||s.queue[0]>=4?'disabled':'')+'>Élever · '+s.charge+' charge'+(s.charge===1?'':'s')+'</button>';
    const notes=[
      s.kiln>=0?'×2 Creuset mobile':'',s.ice.length?'❄ Fusion voisine pour dégeler':'',
      s.request?'Créer '+matter[s.request]+' · +5':'',s.gate.length?'∞ Cases reliées':'',
      s.lens?({mass:'Opale · groupes',echo:'Rubis · cascades',prism:'Saphir · charges'})[s.lens]:''
    ].filter(Boolean).join(' · ');
    return start+'<div class="fu-help">'+help+'</div><div class="fu-line fu-q">'+queue+'</div>'+
      board(s)+'<div class="fu-log" role="status">'+(story||'✧ Remplissez la jauge de lumière.')+'</div>'+
      '<div class="fu-line fu-action">'+reserve+charge+'</div>'+
      '<div class="fu-notes">'+notes+'</div>'+
      '<details><summary>Recettes et étoiles</summary><div class="fu-recipes">'+
      matter.slice(1).map((name,k)=>'<span>'+gem(k+1)+faces[k+1]+' '+name+'</span>').join('')+'</div>'+
      '<p>La matière à gauche est active. Trois voisines ou plus deviennent une matière du rang suivant. Une cascade multiplie la valeur de chaque nouvelle réaction. Élever augmente le rang actif d’un cran, jusqu’à Argent.'+
      (s.d>=1?' La réserve se débloque après chaque pose. Une cascade recharge le catalyseur.':'')+
      (s.d>=2?' Le creuset double la réaction, puis se déplace après usage ou toutes les cinq poses.':'')+
      (s.d>=6?' Les deux ponts ∞ sont voisins, même à distance.':'')+
      (s.d>=7?' Toutes les sept poses, l’aimant fournit la matière la plus présente parmi les trois premiers rangs.':'')+
      (s.d>=8?' Le gel revient toutes les '+(s.d===9?4:6)+' poses.':'')+
      '</p>1 ★ pour remplir la jauge, +1 ★ en '+(31+s.d*2)+' poses maximum, +1 ★ pour une cascade. Plateau saturé · recyclage automatique +24 ✧ et −1 ★, minimum une à l’arrivée.</details></div>';
  }
  window.Fusion={create,act,score,view};
})();
