/* Le passage des arches. All actions commit synchronously; the sky owns saving and redraws. */
(() => {
 'use strict';
 const skies = [
  ['Lisière','La Sentinelle','Des appels au secours rebondissent entre les arches.','Un enfant vient d’allumer la première fenêtre.','#7ceadd'],
  ['Lac d’azur','Le Scaphandre','À ce fond bleu, les équipages reconnaissent leur mer.','Une pluie tiède frappe la verrière.','#74c1ff'],
  ['Charbon','La Gueule','Une masse sans lumière double les ombres des vaisseaux.','Les constellations retrouvent leur place.','#ff8c70'],
  ['Agora','Le Bailli','Chaque balise plaide au nom d’une planète disparue.','Pour la première fois, le conseil entend les absents.','#f1b3ff'],
  ['Césure','La Mue','Une déchirure traverse même le reflet des étoiles.','Les deux rives se font signe.','#50ebff'],
  ['Méridien','Le Pendule','Les secondes s’écoulent dans les deux sens.','Une seconde enfin neuve.','#ffcd70'],
  ['Binaire','Les Sœurs','Une couronne de débris suit deux étoiles enlacées.','Les deux soleils se lèvent ensemble.','#ffa8bc'],
  ['Grand silence','Le Veilleur','Les routes convergent vers une minuscule fenêtre.','Derrière la vitre, quelqu’un t’attendait.','#cfccff']
 ];
 const guilds=[
  ['Charpentiers','Coque maximale +2','Répare aussi 5 points.'],
  ['Veilleurs','Parade +1','Reçois aussi 2 rations.'],
  ['Orfèvres','Lance +1','Répare 2 points et reçois 1 ration.']
 ];
 // [name, base hull, pattern, short mark]. Patterns are offset per encounter.
 const foes=[
  ['Rôdeur',9,[0,1,2],'R'],['Épervier',10,[2,3,1],'É'],['Écluse',11,[0,4,2],'É'],
  ['Faucon',13,[1,3,2,0],'F'],['Carapace',14,[4,0,1,2],'C'],['Dard',13,[2,1,5,0],'D']
 ];
 // [name, incoming damage, armour, energy drain]
 const intents=[
  ['Salve',3,0,0],['Foudre',6,0,0],['Recharge',0,0,0],
  ['Éperon',4,1,0],['Forteresse',1,3,0],['Sangsue',2,0,2]
 ];
 const patterns=[[0,1,2,0],[4,3,1,2],[5,0,1,2],[1,4,3,2],[4,5,2,1],[1,2,1,3],[3,5,0,1,2],[5,1,4,1,2]];
 const rules=[
  'Chaque adversaire annonce son prochain coup.',
  'Les ennemis ont 3 points de coque de plus.',
  'Une attaque ennemie sur trois inflige 3 dégâts de plus.',
  'Les salves ennemies sont protégées par 2 points de blindage.',
  'Une sangsue vide 3 unités du condensateur.',
  'La foudre frappe plus fort. La recharge rend 1 énergie à ton vaisseau.',
  'Les attaques infligent 2 dégâts de plus sous la moitié de la coque ennemie.',
  'Les ennemis alternent un blindage de 2 et une attaque renforcée.'
 ];
 const code=m=>m.cleared%8;
 const hull=m=>15+m.favor[0]*2;
 const guard=m=>5+m.favor[1];
 const lance=m=>8+m.favor[2];
 const clearCount=s=>s.mapRun?.cleared||0;
 function init(s){
  if(!s.mapRun)s.mapRun={
   version:1,seed:((s.seed||17)^(s.cycle||1)*9017)>>>0,cleared:0,
   mode:'map',path:[0],target:0,hp:15,food:4,favor:[0,0,0],
   rescues:0,aid:0,notice:'',fight:null
  };
  return s.mapRun
 }
 function refill(s,n){
  if(Number.isFinite(n)&&n>0)init(s).food+=Math.floor(n)
 }
 function generator(seed){
  let x=seed>>>0;
  return n=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return Math.floor(x/4294967296*n)}
 }
 // Topology and rewards are reconstructed from the run seed, never from real time.
 function chart(m){
  const k=code(m),r=generator(m.seed+Math.imul(m.cleared,2654435761));
  r(7);r(3);r(9);
  const nodes=[{x:26,y:90,type:'start',name:'Entrée'}],paths=[];
  const point=(type,extra={})=>{
   const n=nodes.length;
   nodes.push({x:26+Math.ceil(n/2)*61+r(7)-3,y:(n%2?43:139)+r(17)-8,type,...extra})
  };
  const fight=(tier,variant,gift)=>{
   const [name,hp,pattern,mark]=foes[tier*3+variant];
   point('fight',{name,mark,hp:hp+k+(k===1?3:0)+Math.min(5,Math.floor(m.cleared/8)),pattern,offset:r(pattern.length),gift})
  };
  const pair=tier=>{
   const t=r(3),gift=r(2);
   fight(tier,t,gift);fight(tier,(t+1+r(2))%3,1-gift)
  };
  const refuge=()=>point('port',{name:'Chantier',mark:'+'});
  const salvage=()=>point('wreck',{name:'Épave',mark:'◇'});
  const treaty=()=>{
   const f=r(3);
   point('guild',{name:'Ambassade',mark:'✦',allies:[f,(f+1+r(2))%3]})
  };
  pair(0);
  treaty();if(r(2))refuge();else salvage();
  if(r(2)) [nodes[3].y,nodes[4].y]=[nodes[4].y,nodes[3].y];
  pair(1);
  if(r(2)){salvage();refuge()}else{refuge();salvage()}
  if(r(2)){treaty();fight(1,r(3),2)}else{fight(1,r(3),2);treaty()}
  nodes.push({x:392,y:90,type:'boss',mark:'◎',name:skies[k][1],hp:20+k*2+(k===1?3:0)+Math.min(10,Math.floor(m.cleared/8)*2),pattern:patterns[k],offset:r(patterns[k].length),gift:0});
  const lanes=i=>[1+i*2,2+i*2].sort((a,b)=>nodes[a].y-nodes[b].y);
  for(let i=0;i<5;i++){
   const to=lanes(i);
   if(!i){for(const j of to)paths.push([0,j,0]);continue}
   const from=lanes(i-1),blocked=r(2);
   for(let j=0;j<2;j++){
    paths.push([from[j],to[j],0]);
    paths.push([from[j],to[1-j],blocked===j?1:0])
   }
  }
  paths.push([9,11,0],[10,11,0]);
  return {nodes,paths}
 }
 function intent(m,n,offset=0){
  const turn=m.fight.turn+offset;
  const i=n.pattern[(turn+n.offset)%n.pattern.length];
  let [name,hit,armor,drain]=intents[i];
  const k=code(m);
  if(hit){
   if(k===2&&turn%3===2)hit+=3;
   if(k===3&&i===0)armor=2;
   if(k===5&&i===1)hit+=2;
   if(k===6&&m.fight.hp*2<n.hp)hit+=2;
   if(k===7){if(turn%2)hit+=2;else armor=Math.max(armor,2)}
  }
  if(k===4&&drain)drain=3;
  return {name,hit,armor,drain,recharge:k===5&&i===2?1:0}
 }
 function finish(s,m,n,notice){
  m.path.push(m.target);m.target=0;m.aid=0;m.mode='map';m.fight=null;
  m.notice=notice;
  if(n.type!=='boss')return;
  const [name,,,story]=skies[code(m)];
  m.mode='won';m.cleared++;
  s.bonus=(s.bonus||0)+1;
  s.horizon.charge+=15;
  if(!m.rescues)m.food+=2;
  remember(s,name+' · '+story+' +15 indices et +1 éclat.')
 }
 function victory(s,m,n){
   const loot=n.gift;
   if(n.type!=='boss'){
    if(loot===1)m.hp=Math.min(hull(m),m.hp+4);
    else m.food+=loot===2?4:2;
   }
   finish(s,m,n,'Victoire · '+n.name+'. '+gift(n))
 }
 function deploy(s){
  const m=s.mapRun
  if(s.phase<9||s.pending||m?.mode!=='fight'||!m.fight)return
  const n=chart(m).nodes[m.target]
  return m.fight.rts??=window.Armada.create({seed:m.seed+m.target+m.cleared*97,stage:m.cleared,
   name:n.name,boss:n.type==='boss',wing:m.wing||[],favor:m.favor,aid:m.aid,boost:m.fight.boost,integrity:m.fight.hp/n.hp})
 }
 function settle(s,b){
  const m=s.mapRun
  if(!m||m.mode!=='fight'||m.fight?.rts!==b||!window.Armada.ended(b))return false
  const n=chart(m).nodes[m.target]
  if(b.state==='won'){
   const yard=window.Armada.base(b)
   m.hp=Math.max(1,m.hp-Math.ceil((1-yard.hp/yard.max)*4))
   m.wing=window.Armada.ships(b,0).map(u=>({kind:u.kind,hp:u.hp/u.max}))
   victory(s,m,n)
  }else{
   const total=window.Armada.ships(b,1).reduce((a,u)=>a+u.hp,0)
   const ratio=total/(b.kills*96+total)
   m.fight.hp=Math.max(1,Math.ceil(m.fight.hp*ratio))
   delete m.fight.rts;m.rescues++;m.mode='rescue';m.hp=0;m.wing=[]
   m.notice='Le chantier est perdu. Les renforts peuvent reprendre le combat.'
  }
  return true
 }
 function reply(s,m,n,a){
  if(m.fight.rts)return false
  const f=m.fight;
  if(a==='reinforce'){
   if(m.food<4||f.boost)return false;
   m.food-=4;f.boost=true;f.energy=4;
   m.notice='Escorte déployée. +2 aux tirs et aux lances de ce combat.';return true
  }
  if(a==='repair'){
   if(m.food<2||m.hp===hull(m))return false;
   m.food-=2;m.hp=Math.min(hull(m),m.hp+5);
   m.notice='Réparation effectuée sans perdre de tour.';return true
  }
  if(!['shot','shield','beam'].includes(a)||(a==='beam'&&f.energy<3))return false;
  const {hit,armor,drain,recharge}=intent(m,n);
  const blocks=a==='shield',beam=a==='beam';
  const bonus=m.aid+(f.boost?2:0);
  const damage=beam?lance(m)+bonus:blocks?(hit?1:0):Math.max(0,3+bonus-armor);
  f.hp-=damage;
  if(f.hp<=0){
   victory(s,m,n);return true
  }
  const lost=Math.max(0,hit-(blocks?guard(m):0));
  const leak=blocks?0:Math.min(drain,f.energy+(beam?-3:1));
  f.energy=Math.max(0,Math.min(4,f.energy+(beam?-3:blocks?2:1)+recharge)-leak);
  f.turn++;f.action=a;
  m.hp=Math.max(0,m.hp-lost);
  m.notice='Impact '+damage+' · Coque −'+lost+(leak?' · Drain −'+leak:'');
  if(!m.hp){m.mode='rescue';m.rescues++}
  return true
 }
 const gift=n=>n.gift===1?'Répare 4 points de coque.':n.gift===2?'+4 rations.':'+2 rations.';
 const choices=(m,layout)=>layout.paths.filter(([a])=>a===m.path[m.path.length-1]).sort((a,b)=>layout.nodes[a[1]].y-layout.nodes[b[1]].y);
 function act(s,a){
  if(s.phase<9||s.pending||!s.horizon)return false;
  const m=init(s),layout=chart(m);
  if(m.mode==='won'){
   if(a!=='next')return false;
   Object.assign(m,{mode:'map',path:[0],hp:hull(m),rescues:0,notice:''});
   m.food=Math.max(2,m.food-3);return true
  }
  if(m.mode==='map'){
   const route=choices(m,layout).find(([,id])=>a==='n'+id||a==='p'+id);
   if(!route||route[2]>m.food)return false;
   m.food-=route[2];m.target=route[1];m.notice='';
   const node=layout.nodes[m.target];
   m.mode=node.type;
   if(node.type==='fight'||node.type==='boss'){
    m.mode='fight';m.fight={hp:node.hp,turn:0,energy:1,action:''}
   }
   return true
  }
  const n=layout.nodes[m.target];
  if(m.mode==='rescue'){
   if(a!=='recover')return false;
   // No reload or resource is necessary. A defeated group retains all damage dealt.
   m.hp=hull(m);m.fight.energy=4;m.aid++;m.mode='fight';
   m.notice='Les renforts ont rejoint ton arche. Dégâts de tir et de lance +'+m.aid+'.';return true
  }
  if(m.mode==='fight'&&a==='handoff'&&m.fight.rts){
   window.Navy?.withdraw(s)
   delete m.fight.rts
   return true
  }
  if(m.mode==='fight')return reply(s,m,n,a);
  let result='';
  if(m.mode==='port'){
   if(a==='patch'){m.hp=hull(m);m.food++;result='Coque restaurée. +1 ration.'}
   else if(a==='stock'){m.food+=3;result='Caisses embarquées. +3 rations.'}
   else return false
  }else if(m.mode==='wreck'){
   if(a==='scavenge'){m.food+=2;result='Vivres récupérés. +2 rations.'}
   else if(a==='dive'&&m.hp>4){m.hp-=4;m.food+=5;result='Récupération en profondeur. +5 rations.'}
   else return false
  }else if(m.mode==='guild'){
   const faction=n.allies.find(i=>a==='g'+i);
   if(faction===undefined)return false;
   if(m.favor[faction]<3)m.favor[faction]++;
   else m.food+=2;
   m.hp=Math.min(hull(m),m.hp+[5,0,2][faction]);m.food+=[0,2,1][faction];
   result='Alliance · '+guilds[faction][0]+' '+m.favor[faction]+'/3.'
  }else return false;
  finish(s,m,n,result);return true
 }
 function button(cmd,title,detail='',off=false,cls=''){
  return '<button type="button" class="'+cls+'" data-act="sector-'+cmd+'"'+(off?' disabled':'')+'>'+title+(detail?'<small>'+detail+'</small>':'')+'</button>'
 }
 const scene=(m,content)=>{
  const random=generator(m.seed+m.cleared);
  let stars='';
  for(let i=0;i<80;i++)stars+='<circle cx="'+random(420)+'" cy="'+random(180)+'" r="'+(random(12)+2)*.1+'" opacity=".'+(random(8)+2)+'"/>';
  return '<svg class="sc-sky" viewBox="0 0 420 180" aria-hidden="true"><defs>'+
   '<radialGradient id="sc-planet" cx="30%" cy="17%"><stop stop-color="#fef4d4"/><stop offset=".18" stop-color="var(--sc)"/><stop offset=".66" stop-color="#163954"/><stop offset="1" stop-color="#03081b"/></radialGradient>'+
   '<linearGradient id="sc-haze" x2="95%" y2="100%"><stop stop-color="var(--sc)" stop-opacity=".3"/><stop offset=".65" stop-color="#101534" stop-opacity="0"/></linearGradient>'+
   '</defs><g fill="#f3faff">'+stars+'</g><g opacity=".28" transform="translate('+[290,124,310,230][code(m)%4]+' 210) rotate(-17)"><ellipse rx="146" ry="15" fill="none" stroke="var(--sc)" stroke-width="4"/><circle r="82" fill="url(#sc-planet)"/><ellipse rx="142" ry="12" stroke="var(--sc)" fill="none"/></g>'+
   '<path fill="url(#sc-haze)" d="M0 0H420V180H0Z"/>'+content+'</svg>'
 };
 function routeDetail(n){
  if(n.type==='fight')return n.hp+' de coque · '+gift(n);
  if(n.type==='boss')return 'Gardien · '+n.hp+' de coque';
  if(n.type==='guild')return n.allies.map(i=>guilds[i][0]).join(' ou ');
  return n.type==='port'?'Réparations ou vivres.':'Récupère 2 à 5 rations.'
 }
 function map(m,layout){
  const pos=m.path[m.path.length-1],dest=choices(m,layout);
  let marks='',hitboxes='',cards='';
  for(const [a,b,toll] of layout.paths){
   const u=layout.nodes[a],v=layout.nodes[b];
   const taken=m.path.includes(a)&&m.path.includes(b);
   marks+='<path d="M'+u.x+' '+u.y+'L'+v.x+' '+v.y+'" class="sc-edge '+(taken?'done':a===pos?'here':'')+'"'+(toll?' stroke-dasharray="4 5"':'')+'/>'
  }
  layout.nodes.forEach(({x,y,type,mark},i)=>{
   const reached=m.path.includes(i),next=dest.find(d=>d[1]===i),current=pos===i;
   const color=reached?'#80e7d4':type==='boss'?'#ffbf6c':type==='fight'?'#ff9b86':'#b8daff';
   marks+='<g transform="translate('+x+','+y+')" opacity="'+(next||current?1:.76)+'">'+
    (next?'<circle r="22" class="sc-orbit" fill="none" stroke="var(--sc)" stroke-dasharray="17 6 6 6"/>':'')+
    (current?'<path d="M-19 -16L22 0L-19 16L-11 0Z" fill="#80e7d4" stroke="#fdffe5"/><path d="M-22 0h-20" stroke="#ffb365" stroke-width="3"/>':
     '<circle r="'+(type==='boss'?19:16)+'" fill="#0c1a28" stroke="'+color+'" stroke-width="2"/><text x="0" y="6" text-anchor="middle" font-size="18" font-family="SG, sans-serif" fill="'+color+'">'+(reached?'✓':mark)+'</text>')+'</g>'
  });
  for(const [,id,cost] of dest){
   const n=layout.nodes[id],limit=cost>m.food,title=n.name+(cost?' · −1 ration':'');
   if(!limit)hitboxes+='<button type="button" tabindex="-1" aria-label="Aller vers '+title+'" class="sc-pin" data-act="sector-p'+id+'" style="left:'+n.x/4.2+'%;top:'+n.y/1.8+'%"></button>';
   cards+=button('n'+id,'<em>'+n.mark+'</em> '+title,routeDetail(n),limit,n.type==='boss'?'sc-boss':'')
  }
  return '<p>'+skies[code(m)][2]+' '+rules[code(m)]+'</p>'+
    '<div class="sc-map">'+scene(m,marks)+hitboxes+'</div>'+
    '<div class="sc-sub">'+(pos===0?'Choisis une route vers le gardien à droite.':'Choisis la prochaine escale.')+' <span>Pointillés · 1 ration</span></div>'+
    '<div class="sc-pair">'+cards+'</div>'
 }
 function battle(m,n){
  const f=m.fight,now=intent(m,n),next=intent(m,n,1);
  const bonus=m.aid+(f.boost?2:0),own=guard(m),power=lance(m)+bonus,shot=Math.max(0,3+bonus-now.armor);
  const desc=now.hit?now.name+' · '+now.hit+' dégâts'+(now.armor?' · blindage '+now.armor:'')+(now.drain?' · drain '+now.drain:''):'Recharge · aucune attaque';
  const illustration='<g transform="translate(78 92)">'+
   '<path d="M-79 -6H4M-79 6H4" stroke="#80e7d4" stroke-width="4" opacity=".55"/>'+
   '<path d="M-36 -43L69 0L-36 43L-14 14L-43 0L-14 -14Z" fill="#22596f" stroke="#74f6e8" stroke-width="2"/>'+
   '<path d="M-14 -14L69 0L-14 14L4 0Z" fill="#aafbf0"/><path d="M-42 0L-10 -9L32 0L-10 9Z" fill="#f4cb70"/>'+
   (f.action==='shield'?'<path d="M48 -55Q112 0 48 55" stroke="#8efaff" fill="none" stroke-width="4" />':'')+'</g>'+
   '<g transform="translate(333 92)"><circle r="49" fill="#1e233a" stroke="#ff9575" stroke-dasharray="15 7" stroke-width="3"/>'+
   '<g class="sc-foe">'+Array.from({length:6},(_,i)=>'<path d="M-32 0L-15 -54L-6 -21L13 -12L-11 0Z" transform="rotate('+60*i+')" fill="#7f383e" stroke="#ffb77d" stroke-width="2"/>').join('')+'</g>'+
   '<circle r="18" fill="#ffc083"/><circle r="10" fill="#fff3cd"/>'+
   (now.armor?'<circle r="62" fill="none" stroke="#c89fff" stroke-width="3"/>':'')+'</g>'+
   (f.action==='beam'||f.action==='shot'?'<path class="sc-blast" stroke="'+(f.action==='beam'?'#ffc778':'#85fbe9')+'" stroke-width="'+(f.action==='beam'?8:3)+'" d="M140 92H307"/>':'')+
   '<text x="210" y="24" text-anchor="middle" fill="#c6dce9" font-size="15" font-family="Plex, monospace">TOUR '+(f.turn+1)+'</text>'+
   '<g transform="translate(16 163)"><path d="M0 0H160M228 0H388" stroke="#334250" stroke-width="7"/>'+
   '<path d="M0 0h'+160*m.hp/hull(m)+'" stroke="#80e7d4" stroke-width="7"/><path d="M388 0h-'+160*f.hp/n.hp+'" stroke="#ff956e" stroke-width="7"/></g>';
  return '<div class="sc-caption"><span>Arche · '+m.hp+'/'+hull(m)+'</span><span>'+n.name+' · '+f.hp+'/'+n.hp+'</span></div>'+
    scene(m,illustration)+
    '<div class="sc-alert" data-hit="'+now.hit+'">'+desc+'<small>Ensuite · '+next.name+' ('+next.hit+')'+(now.recharge?' · +1 énergie ce tour':'')+'</small></div>'+
    '<div class="sc-sub"><span>Énergie '+f.energy+'/4</span><span>Tu frappes en premier.</span></div>'+
    '<div class="sc-pair">'+
    button('shot','Tir · '+shot,'+1 énergie')+
    button('shield','Parade · '+Math.min(own,now.hit)+' bloqués','+2 énergie'+(now.hit?' · riposte 1':'')+(now.drain?' · stoppe le drain':''))+
    button('beam','Lance · '+power,'−3 énergie · perce le blindage',f.energy<3,'sc-boss')+
    button('repair','Réparer · +5','−2 rations · sans riposte',m.food<2||m.hp===hull(m))+'</div>'+
    (f.boost?'<small>Escorte en vol · +2 aux tirs et aux lances</small>':button('reinforce','Escorte · −4 rations','Énergie pleine, tirs et lances +2 pour ce combat. Aucun tour consommé.',m.food<4,'sc-reserve'))
 }
 function encounter(m,n){
  if(m.mode==='fight'){
   if(!window.Armada)return battle(m,n)
   const active=m.fight.rts
   const lead='<button class="sc-launch" data-act="defend">'+(active?'Voir la défense de Rive':'Déployer la flotte en 3D')+'<small>'+n.name+' · '+(active?'Défense de Rive · suivre la flotte':'Construire, manœuvrer et attaquer en temps réel')+'</small></button>'
   return lead+(active?'<p>Le combat se déroule en orbite de Rive. Le pilote de secteur attend son issue.</p>'+button('handoff','Revenir au tour par tour','Rappelle les survivants et reprend la rencontre initiale. Les pertes de vaisseaux sont définitives.'):battle(m,n))
  }
  if(m.mode==='rescue')return '<h3>Signal de détresse</h3><p>Un remorqueur approche. Ta route reste ouverte et la coque adverse ne se régénère pas.</p>'+button('recover','Recevoir les renforts','Réparation et énergie complètes · +1 aux dégâts de tir et de lance. Secours gratuit et illimité.',false,'sc-boss');
  let intro='',options='';
  if(m.mode==='guild'){
   intro='Une seule délégation peut embarquer. Son savoir te suivra dans tous les secteurs de ce cycle.';
   for(const i of n.allies){
    const [name,effect,bonus]=guilds[i];
    options+=button('g'+i,name+' · '+m.favor[i]+'/3',(m.favor[i]===3?'+2 rations':effect)+'. '+bonus)
   }
  }else if(m.mode==='port'){
   intro='Le chantier ferme ses portes. Quelle équipe rappeler ?';
   options=button('patch','Mécaniciens','Coque restaurée et +1 ration.')+button('stock','Intendants','+3 rations.')
  }else{
   intro='Au fond de la soute, des vivres. Traverser la zone de débris risque d’endommager la coque.';
   options=button('scavenge','Saisir les caisses','+2 rations.')+button('dive','Fouiller la soute','+5 rations · −4 coque.',m.hp<=4)
  }
  return '<h3>'+n.mark+' '+n.name+'</h3><p>'+intro+'</p><div class="sc-pair">'+options+'</div>'
 }
 function view(s){
  const m=init(s),won=m.mode==='won',number=m.cleared+(won?0:1);
  const [name,,,story,color]=skies[(number-1)%8];
  const layout=chart(m);
  const detail=won?
   '<div class="sc-finale"><h3>✦ Secteur libéré</h3><p>'+story+'</p><b>+15 indices · +1 éclat</b><small>'+(m.rescues?'Sauvetages · '+m.rescues:'Aucun sauvetage · +2 rations')+'</small></div>'+
   button('next','Vers '+skies[code(m)][0],'Coque restaurée. Le trajet consomme 3 rations. Le port garantit un stock de départ de 2.',false,'sc-boss'):
   m.mode==='map'?map(m,layout):encounter(m,layout.nodes[m.target]);
  const favor=m.favor.map((rank,i)=>rank?guilds[i][0]+' '+rank:'').filter(Boolean).join(' · ');
  return '<article class="sc" style="--sc:'+color+'">'+
   '<div class="sc-head"><strong>'+number+' · '+name+'</strong><span>Coque '+m.hp+'/'+hull(m)+' · '+m.food+' ration'+(m.food>1?'s':'')+'</span></div>'+
   detail+
   '<div class="sc-report" role="status">'+(won?'':m.notice)+'</div>'+
   '<div class="sc-record">'+m.cleared+' secteur'+(m.cleared===1?'':'s')+' libéré'+(m.cleared===1?'':'s')+' · Livraisons −'+Math.min(40,m.cleared*5)+' %</div>'+
   (favor?'<small>'+favor+'</small>':'')+
   '<details><summary>Guide de la traversée</summary><p>Depuis la flèche, rejoins le gardien ◎. Chaque ligne mène à une escale. Les routes en pointillés coûtent une ration. Le gardien rapporte 15 indices et 1 éclat. Chaque secteur libéré réduit les coûts de livraison de l’acte II de 5 %, jusqu’à 40 %.</p>'+
   '<p>'+rules[code(m)]+' La parade bloque '+guard(m)+' dégâts et empêche le drain. Le blindage réduit le tir. La lance et la riposte le traversent. Deux rations permettent de réparer en combat, sans passer ton tour.</p>'+
   '<p>En cas de défaite, demande du secours. Les dégâts infligés sont conservés. Une victoire sans secours donne 2 rations en plus.</p>'+
   guilds.map(([name,bonus],i)=>'<small>'+name+' '+m.favor[i]+'/3 · '+bonus+' par rang.</small>').join('')+'</details></article>'
 }
 // Use only visible information and the same actions available to the player.
 function delegate(s){
  if(s.mapRun?.fight?.rts)return false
  const m=init(s),layout=chart(m),n=layout.nodes[m.target]
  let a
  if(m.mode==='map'){
   const path=choices(m,layout).find(([,id,cost])=>!cost)
   if(!path)return false
   a='n'+path[1]
  }else if(m.mode==='won')a='next'
  else if(m.mode==='rescue')a='recover'
  else if(m.mode==='fight'){
   const hit=intent(m,n).hit
   a=m.hp<=5&&m.food>=2?'repair':m.fight.energy>=3&&(m.fight.hp<=8||hit<=3)?'beam':hit>=4||hit===1?'shield':'shot'
  }else if(m.mode==='port')a=m.hp<hull(m)?'patch':'stock'
  else if(m.mode==='wreck')a='scavenge'
  else if(m.mode==='guild')a='g'+n.allies.slice().sort((i,j)=>m.favor[i]-m.favor[j])[0]
  return a?act(s,a):false
 }
 window.Sectors={init,act,view,deploy,settle,refill,clears:clearCount,delegate}
})();
