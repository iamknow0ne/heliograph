// Courriers de la lisière. All choices, including the next storm, live in the save.
(() => {
  'use strict';
  const goods = ['Verre','Ambre','Spore','Soie'], icons = ['◇','⬡','✳','≋'];
  const names = 'Aube Mira Nox Ciel Vega Lys Alta Silo Iode Ion Saï Ocre Iria Ora Aïko Léto Isar Aro Dune Rune Névé'.split(' ');
  const pts = [[48,115],[115,34],[231,31],[365,52],[366,175],[232,201],[111,194],[182,112],[282,112]];
  const sum = a => a.reduce((x,y)=>x+y,0);
  function rand(s,n) {
    s.rng = (Math.imul(s.rng,1664525)+1013904223)>>>0;
    return Math.floor(s.rng/4294967296*n);
  }
  function create(seed,d,boost) {
    const s = {rng:seed>>>0,d,turn:0,at:0,goal:5+Math.floor(d/3),done:0,
      tank:7+boost,fuel:7+boost,cash:66+boost*14,hold:4,cargo:[],ship:'',tips:0,
      rescues:0,ports:[],edges:[],jobs:[],storm:[],event:0,last:-1,
      news:'Le bureau paie à destination. Les prix changent après chaque saut.'};
    const n = 7+(d>=2)+(d>=6), g = 2+(d>=1)+(d>=5), pool = names.slice();
    s.cargo = Array(g).fill(0);
    for(let i=0;i<n;i++) {
      const source = i===0 ? 0 : i<g ? i : rand(s,g);
      s.ports.push({name:pool.splice(rand(s,pool.length),1)[0],source,want:(source+1+rand(s,g-1))%g,
        price:[],gas:2+rand(s,3)});
      if(i<7) s.edges.push([i,(i+1)%7]);
    }
    const add=(a,b)=>s.edges.push([a,b]);
    if(n===7) {add(1,5);add(2,4);if(rand(s,2)) add(0,5);}
    if(n>=8){add(0,7);add(1,7);add(6,7);add(7,rand(s,2)?5:2);}
    if(n===8){add(7,3);add(7,4);}
    if(n===9){add(7,8);add(8,3);add(8,4);add(8,rand(s,2)?2:5);}
    markets(s);
    s.jobs.push({port:2,need:s.cargo.map((_,i)=>i?0:2),pay:52,by:3});
    if(d>=1) issue(s);
    return s;
  }
  function markets(s) {
    for(const p of s.ports) {
      if(s.d>=5 && s.turn && s.turn%4===0) p.want=(p.source+1+rand(s,s.cargo.length-1))%s.cargo.length;
      p.price=s.cargo.map((_,i)=> (i===p.source?5:i===p.want?14:10)+rand(s,4));
    }
    s.storm=[];
    if(s.d>=3 && s.turn>0) {
      const ring = Array.from({length:s.edges.length},(_,i)=>i);
      for(let j=0;j<1+Math.floor(s.d/3);j++) s.storm.push(ring.splice(rand(s,ring.length),1)[0]);
    }
  }
  function issue(s) {
    const choices=s.ports.map((p,i)=>i).filter(i=>i!==s.at && !s.jobs.some(j=>j.port===i));
    const port=choices[rand(s,choices.length)], need=s.cargo.map(()=>0);
    const i=rand(s,2)?s.ports[port].want:rand(s,need.length);
    need[i]=2+rand(s,2);
    if(s.d>=6 && rand(s,3)!==0) need[(i+1+rand(s,need.length-1))%need.length]=1;
    s.jobs.push({port,need,pay:18*sum(need)+10+rand(s,9),by:s.turn+2+rand(s,2)});
  }
  const target=s=>220+40*(s.goal-5)+(s.d>=2?28:0);
  function score(s) {
    if(s.done<s.goal) return null;
    const efficient = s.turn<=s.goal*2+2;
    const rich = s.cash>=target(s);
    return Math.max(1,1+Number(efficient)+Number(rich)-s.rescues);
  }
  const neighbors=(s,i)=>s.edges.filter(e=>e.includes(i)).map(e=>e[0]===i?e[1]:e[0]);
  function route(s,i) {
    if(i===s.at) return 0;
    const k=s.edges.findIndex(e=>e.includes(i)&&e.includes(s.at));
    if(k>=0) return 1+(s.storm.includes(k)&&s.ship!=='shield'?2:0);
    if(s.ship==='warp' && neighbors(s,s.at).some(j=>neighbors(s,j).includes(i))) return 2;
    return 0;
  }
  const price=(s,i)=>s.ports[s.at].price[i];
  const fill=s=>(s.tank-s.fuel)*s.ports[s.at].gas;
  const ready=(s,j)=>j.need.every((n,i)=>s.cargo[i]>=n);
  const bonus=(s,j)=>s.d>=2 && s.turn<=j.by ? 14 : 0;
  const fleet={
    barge:['Gabare','+2 places · +3 carburant',28],
    shield:['Coque solaire','Ignore les orages',32],
    warp:['Pli stellaire','2 routes en un saut',44]
  };
  function ships(s){return Object.keys(fleet).slice(0,s.d>=7?3:s.d>=3?2:1);}
  const events=[
    null,
    ['Une voile en détresse émet un SOS.','Céder 2 carburants · +19 ¤','Prendre le fret · +1 verre'],
    ['Un collecteur effleure le soleil.','Refaire le plein · 6 ¤','Revendre le plan · +9 ¤'],
    ['Le syndicat réquisitionne le quai.','Payer le sauf-conduit · 8 ¤','Patienter · +1 saut'],
    ['Un acheteur demande toute la soute.','Vendre à 18 ¤ par unité','Conserver le fret · +2 carburants']
  ];
  function canChoose(s) {
    return [false,s.fuel>=2,s.cash>=6,s.cash>=8,sum(s.cargo)>0][s.event];
  }
  function act(s,a) {
    if(score(s)!==null || typeof a!=='string') return false;
    if(s.event) {
      const yes=a==='yes';
      if(yes?!canChoose(s):a!=='no') return false;
      switch(s.event) {
        case 1:
          if(yes) { s.fuel-=2;s.cash+=19; }
          else if(sum(s.cargo)<s.hold) s.cargo[0]++;
          break;
        case 2: if(yes){s.fuel=s.tank;s.cash-=6;}else s.cash+=9;break;
        case 3: if(yes)s.cash-=8;else {s.turn++;markets(s);}break;
        case 4: if(yes){s.cash+=18*sum(s.cargo);s.cargo.fill(0);}else s.fuel=Math.min(s.tank,s.fuel+2);break;
      }
      s.news=events[s.event][yes?1:2];s.event=0;
      return true;
    }
    if(a==='rescue' && (s.cash<18 || s.cash<fill(s))) {
      s.rescues++;s.cash+=55;s.fuel=s.tank;
      s.news='Le remorqueur vous a ravitaillé. Une étoile en moins.';
      return true;
    }
    if(a==='fuel' && fill(s)>0 && s.cash>=fill(s)) {
      s.cash-=fill(s);s.fuel=s.tank;s.news='Réservoir plein.';return true;
    }
    if(s.d>=1 && !s.ship && ships(s).includes(a) && s.cash>=fleet[a][2]) {
      s.ship=a;s.cash-=fleet[a][2];s.news=fleet[a][1]+'.';
      if(a==='barge'){s.hold+=2;s.tank+=3;s.fuel+=3;}
      return true;
    }
    const m=/^(go|buy|sell|give)([0-9])$/.exec(a);
    if(!m) return false;
    const i=+m[2];
    if(m[1]==='go' && s.ports[i]) {
      const cost=route(s,i);
      if(!cost||s.fuel<cost) return false;
      s.fuel-=cost;s.last=s.at;s.at=i;s.turn++;
      markets(s);
      s.news='Quai de '+s.ports[i].name+' · −'+cost+' carburant. Cours actualisés.';
      if(s.d>=4 && s.turn%(s.d>=8?3:4)===0) s.event=1+rand(s,s.d>=5?4:2);
      if(s.event===1 && sum(s.cargo)===s.hold) s.event=2;
      return true;
    }
    if(m[1]==='give') {
      const j=s.jobs[i];
      if(!j||s.at!==j.port||!ready(s,j)) return false;
      j.need.forEach((v,k)=>s.cargo[k]-=v);
      const tip=bonus(s,j);
      s.cash+=j.pay+tip;s.tips+=tip;s.done++;s.jobs.splice(i,1);
      s.news='Livraison payée · +'+j.pay+' ¤'+(tip?' et '+tip+' ¤ de prime.':'.');
      if(s.done+s.jobs.length<s.goal) issue(s);
      return true;
    }
    if(i>=s.cargo.length) return false;
    if(m[1]==='buy' && s.cash>=price(s,i) && sum(s.cargo)<s.hold) {
      s.cash-=price(s,i);s.cargo[i]++;s.news=goods[i]+' en soute · −'+price(s,i)+' ¤.';return true;
    }
    if(m[1]==='sell' && s.cargo[i]) {
      s.cash+=price(s,i)-2;s.cargo[i]--;s.news=goods[i]+' vendu · +'+(price(s,i)-2)+' ¤.';return true;
    }
    return false;
  }
  function button(a,label,enabled=true,lit=false) {
    return '<button data-act="mission-'+a+'"'+(enabled?'':' disabled')+(lit?' class="gold"':'')+'>'+label+'</button>';
  }
  function map(s) {
    const stars=Array.from({length:104},(_,i)=>'<circle cx="'+(i*i*31+17*i+5)%420+'" cy="'+(i*67+11)%232+'" r="'+(i%8===0?1:.55)+'" opacity="'+(.25+i%5/8)+'"/>').join('');
    const edges=s.edges.map(([a,b],k)=>{
      const [x,y]=pts[a],[u,v]=pts[b],active=a===s.at||b===s.at,storm=s.storm.includes(k);
      return '<path d="M'+x+' '+y+' L'+u+' '+v+'" stroke="'+(storm?'#ff8b6a':active?'#80e7d4':'#3e5b6b')+'" stroke-width="'+(active?2:1.5)+'" '+(storm?'stroke-dasharray="4 3"':'')+'/>';
    }).join('');
    const [x,y]=pts[s.at];
    const ports=s.ports.map((p,i)=>{
      const [x,y]=pts[i],cost=route(s,i),dest=s.jobs.some(j=>j.port===i),at=s.at===i;
      return '<button class="cvport '+(at?'cvhere':dest?'cvtgt':'')+'" style="left:'+x/4.2+'%;top:'+y/2.32+'%" data-act="mission-go'+i+'" title="'+p.name+' · produit '+goods[p.source]+' · recherche '+goods[p.want]+(cost?' · trajet '+cost+' carburant':'')+'"'+(!cost||cost>s.fuel||s.event?' disabled':'')+'>'+(at?'▲ ':dest?'◆ ':'')+p.name+'<small>'+icons[p.source]+' '+goods[p.source]+(cost?' · '+cost:'')+'</small></button>';
    }).join('');
    return '<div class="cvmap"><svg viewBox="0 0 420 232" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><radialGradient id="cvh"><stop stop-color="#f8b864" stop-opacity=".5"/><stop offset="1" stop-color="#c8624e" stop-opacity="0"/></radialGradient></defs><g fill="#e1fbff">'+stars+'</g><g fill="none" stroke="#90cbd9" stroke-opacity=".14" transform="rotate(-16 213 110)"><ellipse cx="213" cy="110" rx="160" ry="92"/><ellipse cx="213" cy="110" rx="207" ry="101"/></g>'+edges+'<circle cx="'+x+'" cy="'+y+'" r="60" fill="url(#cvh)"/><circle cx="'+x+'" cy="'+y+'" r="34" fill="none" stroke="#ffce88" stroke-dasharray="40 6"/></svg>'+ports+'</div>';
  }
  function hint(s) {
    const j=s.jobs.find(j=>j.port===s.at) || s.jobs.find(j=>ready(s,j)) || s.jobs[0];
    if(!j) return 'Tous les plis sont arrivés.';
    if(ready(s,j)&&s.at===j.port) return 'La cargaison est prête. Touchez « Livrer » pour encaisser.';
    if(!ready(s,j)) {
      if(sum(s.cargo)===s.hold) return 'Soute pleine. Revendez le surplus ou livrez un autre contrat.';
      const i=j.need.findIndex((n,k)=>s.cargo[k]<n);
      if(s.cash<price(s,i)) return 'Fonds insuffisants. Revendez du fret ou appelez les secours.';
      return 'Achetez '+(j.need[i]-s.cargo[i])+' × '+goods[i]+' pour '+s.ports[j.port].name+'. Le bouton Achat charge une unité.';
    }
    if(!s.ports.some((_,i)=>route(s,i)>0&&route(s,i)<=s.fuel)) return 'Trajet impossible. Faites le plein ou appelez les secours.';
    if(route(s,j.port)>s.fuel) return 'Faites le plein ou choisissez une autre route.';
    const path=[j.port];
    for(const i of path) {
      if(route(s,i)>0 && route(s,i)<=s.fuel) return 'Touchez '+s.ports[i].name+(i===j.port?' pour y livrer le fret.':' pour rejoindre '+s.ports[j.port].name+'.');
      neighbors(s,i).forEach(n=>{if(!path.includes(n)&&n!==s.at)path.push(n);});
    }
    return 'Choisissez un comptoir sur la carte.';
  }
  function view(s) {
    const used=sum(s.cargo),p=s.ports[s.at],finished=score(s),needRescue=s.cash<18||s.cash<fill(s);
    const top='<div class="cvstats"><strong>'+s.done+'/'+s.goal+' livrés</strong><span>◈ '+s.cash+' ¤</span><span>Soute '+used+'/'+s.hold+'</span><span>Gaz '+s.fuel+'/'+s.tank+'</span></div>';
    const start='<div class="cv">'+top;
    if(finished) return start+'<p>Convoi arrivé · '+s.turn+' sauts · '+finished+' ★</p></div>';
    if(s.event) {
      const row=events[s.event];
      return start+'<div class="cvevent"><b>'+row[0]+'</b>'+button('yes',row[1],canChoose(s))+button('no',row[2])+'</div>'+map(s)+'</div>';
    }
    const jobs=s.jobs.map((j,i)=>{
      const ok=ready(s,j)&&s.at===j.port;
      return '<div class="cvjob"><div><strong>◆ '+s.ports[j.port].name+'</strong> · '+j.pay+' ¤'+(bonus(s,j)?' <b>+14 '+(j.by===s.turn?'ici':(j.by-s.turn)+' sauts max.')+'</b>':'')+'<br>'+j.need.map((n,k)=>n?'<span class="'+(n<=s.cargo[k]?'on':'')+'">'+n+' × '+goods[k]+'</span>':'').filter(Boolean).join(' + ')+'</div>'+button('give'+i,'Livrer',ok,ok)+'</div>';
    }).join('');
    const trade=s.cargo.map((q,i)=>{
      const v=price(s,i),local=i===p.source;
      return '<div class="cvitem"><span class="'+(local?'on':'')+'">'+icons[i]+' '+goods[i]+' <b>×'+q+'</b></span>'+button('buy'+i,'Achat '+v,used<s.hold&&s.cash>=v)+button('sell'+i,'Vente '+(v-2),q>0)+'</div>';
    }).join('');
    const dock=s.d&&!s.ship?'<details><summary>Chantier · choisir un seul vaisseau</summary>'+ships(s).map(a=>button(a,fleet[a][0]+' · '+fleet[a][2]+' ¤<small>'+fleet[a][1]+'</small>',s.cash>=fleet[a][2])).join('')+'</details>':'';
    return start+'<div class="cvhint">'+hint(s)+'</div>'+map(s)+'<div class="cvlegend">▲ Vous · ◆ Livraison · Produit local puis coût du trajet'+(s.storm.length?(s.ship==='shield'?' · Coque active':' · Pointillés rouges +2 gaz'):'')+'</div>'+jobs+
      '<div class="cvline"><b>Marché de '+p.name+'</b>'+button('fuel','Plein · '+fill(s)+' ¤',fill(s)>0&&s.cash>=fill(s))+'</div>'+trade+
      (needRescue?button('rescue','Secours · plein et +55 ¤ contre 1 ★'):'')+
      '<div class="cvlegend">'+s.news+'</div>'+dock+
      '<details><summary>Saut '+s.turn+' · objectifs et négoce'+(s.ship?' · '+fleet[s.ship][0]:'')+'</summary>Livrez '+s.goal+' commandes pour 1 ★. Gagnez 1 ★ en '+(2*s.goal+2)+' sauts maximum et 1 ★ avec au moins '+(target(s))+' ¤ en caisse. Chaque secours coûte une étoile, minimum une à l’arrivée.<p>Les comptoirs vendent leur spécialité à bas prix. Revendez ailleurs ou chargez deux commandes ensemble. Les prix changent à chaque saut.'+(s.d>=2?' La prime de 14 ¤ expire, la commande reste valable.':'')+'</p>'+s.ports.map(p=>p.name+' recherche '+goods[p.want].toLowerCase()).join(' · ')+'</details></div>';
  }
  window.Caravan={create,view,act,score};
})();
