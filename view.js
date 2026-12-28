'use strict';
const gold='#ffba52',orange='#ff723b',jade='#76ead4',ink='#091217',ivory='#fff9eb',grey='#a3b2b6',rule='#303d42',red='#ff745d';
let c,solar,W,H,M,targets=[],hover='',now=0,s,lens='',note='',until=0,held=false,fx=[],flash=0,bulk=false;
const fmt=x=>{
  let units=['',' k',' M',' G',' T',' P',' E'],n=Math.abs(x),i=Math.min(6,Math.max(0,Math.floor(Math.log10(n||1)/3)));
  if(i===0)return String(Math.floor(x));
  return (Math.floor(x/1000**i*100)/100).toLocaleString('fr-FR',{maximumFractionDigits:2})+units[i];
};
const t2=n=>String(n).padStart(2,'0');
const clock=t=>t2(Math.floor(t/60))+':'+t2(Math.floor(t%60));
const point=(x,y)=>[Math.round(x),Math.round(y)];
function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
function line(x,y,a,b,color,width=1){c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.strokeStyle=color;c.lineWidth=width;c.stroke()}
function label(str,x,y,size,color=ivory,bold=false,mono=false,align='left',max=2000){
  c.font=(bold?'bold ':'')+size+'px '+(mono?'Plex, monospace':'SG, sans-serif');
  c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;c.fillText(String(str),x,y,max);
}
function mono(str,x,y,size=13,color=grey,align='left',max){label(str,x,y,size,color,false,true,align,max)}
function mid(str,x,y,size=16,color=ivory,max){label(str,x,y,size,color,true,false,'center',max)}
function icon(i,x,y,r=1,color=gold){
  c.save();c.translate(x,y);c.scale(r,r);c.strokeStyle=color;c.lineWidth=1.6/r;c.lineJoin='round';c.stroke(new Path2D(rigs[i][3]));c.restore()
}
function ring(x,y,r,color,width=1,start=0,end=Math.PI*2){
  c.beginPath();c.arc(x,y,r,start,end);c.strokeStyle=color;c.lineWidth=width;c.stroke()
}
function sun(x,y,r,color){
  c.save();c.translate(x,y);ring(0,0,r*.5,color,r*.12);
  for(let i=0;i<20;i++){c.rotate(Math.PI/10);line(0,r*.68,0,r*(i%2?.87:1),color,r*.1)}
  c.restore()
}
function fade(x,y,w,h,a,b,vertical=false){
  const g=c.createLinearGradient(x,y,x+(vertical?0:w),y+(vertical?h:0));g.addColorStop(0,a);g.addColorStop(1,b);rect(x,y,w,h,g)
}
function cut(x,y,w,h,bg,stroke,corner=9){
  c.beginPath();c.moveTo(x+corner,y);c.lineTo(x+w,y);c.lineTo(x+w,y+h-corner);c.lineTo(x+w-corner,y+h);c.lineTo(x,y+h);c.lineTo(x,y+corner);c.closePath();c.fillStyle=bg;c.fill();
  if(stroke){c.lineWidth=1;c.strokeStyle=stroke;c.stroke()}
}
function zone(id,text,x,y,w,h){targets.push({id,text,x,y,w,h});return hover===id}
function btn(id,text,x,y,w,h,loud=false){
  const hot=zone(id,text,x,y,w,h);
  cut(x,y,w,h,loud?(hot?ivory:gold):(hot?'#2a3c42':'#152329'),loud?'':rule);
  mid(text,x+w/2,y+h/2+1,M?15:18,loud?ink:ivory,w-12)
}
function scenery(w,y,h){
  c.save();c.beginPath();c.rect(0,y,w,h);c.clip();rect(0,y,w,h,'#4c220b');
  const scale=Math.max(w/solar.width,h/solar.height),dw=scale*solar.width,dh=scale*solar.height;
  const x=(w-dw)*.62,top=y+(h-dh)*.44;
  const cx=x+.586*dw,cy=top+.437*dh;
  c.drawImage(solar,x,top,dw,dh);
  const energy=Math.min(1,s.heat/100+flash);
  const g=c.createRadialGradient(cx,cy,1,cx,cy,.38*dw);
  g.addColorStop(0,'rgba(255,230,130,'+(.065+energy*.46+.04*Math.sin(now*3))+')');g.addColorStop(1,'#ffb00000');
  c.globalCompositeOperation='lighter';rect(0,y,w,h,g);
  const total=s.counts.reduce((a,b)=>a+b,0);
  for(let i=0;i<Math.min(100,total+4);i++){
    let a=now*(.08+(i%6)*.025)+i*17,b=.22+i%5*.04;
    const px=cx+Math.cos(a)*b*dw,py=cy+Math.sin(a)*b*dw*.4-(px-cx)*.15;
    line(px,py,px+Math.sin(a)*9,py-Math.cos(a)*4,'#ffefa987',1.8);
    rect(px-1.6,py-1.6,3.2,3.2,'#d7faff');
  }
  for(let i=0;i<42;i++){
    let px=(i*41.42+now*(3+i%4))%w,py=y+h-((i*71+now*(7+i%6))%h);
    rect(px,py,1.3+i%3,1.2,'#ff9810aa')
  }
  c.globalCompositeOperation='source-over';
  fade(0,y,w,h*.4,'#071015cf','#080d1100',true);
  fade(0,y+h*.52,w,h*.48,'#080d1100','#080e12fc',true);
  fade(0,y,w*.55,h,'#080e1280','#080e1200');
  if(!M){
    c.globalAlpha=.72;
    for(let i=0;i<4;i++){
      const a=i*Math.PI/2+.24;
      ring(cx,cy,Math.min(w,h)*.304,'#fffada',1,a,a+.18);
      ring(cx,cy,Math.min(w,h)*.314,'#fffada',2,a+.02,a+.06);
    }
    c.globalAlpha=1;
  }
  for(let f of fx){
    const t=(now-f.t)/1.05;if(t<0||t>=1)continue;
    c.globalAlpha=1-t;
    const xx=cx+f.offset*w,yy=cy-h*.12*t;
    c.shadowBlur=6;c.shadowColor=ink;
    mid('+'+f.n,xx,yy,M?21:32,ivory);
    c.shadowBlur=0
  }
  c.restore()
}
function header(h){
  rect(0,0,W,h,'#091115');line(0,h-1,W,h-1,rule);
  sun(M?28:43,h/2,M?15:22,gold);
  label('HELIOGRAPH',M?53:80,h/2,M?21:30,ivory,true);
  if(!M){mono('CYCLE  '+t2(s.cycles),310,h/2,14,gold);mono('T + '+clock(s.elapsed),450,h/2,14);mono('ÉCLATS  '+s.shards,W-458,h/2,14,jade)}
  if(M)mono('C'+t2(s.cycles),209,h/2,13,gold,'center');
  const items=[['lab',M?'Mémoire':'Mémoire  /  '+s.shards],['sound',s.sound?'Son actif':'Son coupé'],['help','Guide']];
  let edge=W-8;
  for(let i=2;i>=0;i--){
    let [id,title]=items[i],width=M?47:(i===0?146:82);
    edge-=width;
    let active=zone(id,title,edge,0,width,h);
    let cx=edge+width/2,cy=h/2,color=active?gold:ivory;
    if(i===0&&M)icon(5,cx,cy,.65,s.shards?jade:color);
    else if(i===1){
      for(let j=0;j<5;j++)line(cx-10+j*5,cy-[3,7,11,5,8][j],cx-10+j*5,cy+[3,7,11,5,8][j],s.sound?color:grey,2);
      if(!s.sound)line(cx-14,cy+13,cx+14,cy-13,red,2)
    }
    else if(i===2){ring(cx,cy,11,color,1.5);mid('?',cx,cy+1,15,color)}
    else mid('Mémoire',cx,cy,17,color);
    if(!M)line(edge,cy-10,edge,cy+10,rule)
  }
}
function controls(x,y,w,h){
  const fireW=M?w*.56:w*.55,can=s.vent<=0;
  zone('fire','Impulsion solaire. Maintenir pour répéter.',x,y,fireW,h);
  cut(x,y,fireW,h,can?(held?'#ff8b38':hover==='fire'?ivory:gold):'#813728');
  sun(x+(M?25:39),y+h/2,M?15:22,can?ink:ivory);
  label(can?'Impulsion':'Refroidissement',x+(M?48:78),y+h*.37,M?19:27,can?ink:ivory,true,false,'left',fireW-(M?53:150));
  mono(can?'+'+fmt(pulse(s))+'  /  MAINTENIR':s.vent.toFixed(1)+' s',x+(M?48:78),y+h*.72,M?11:14,can?ink:ivory,'left',fireW-(M?56:170));
  if(!M)mono('[ ESPACE ]',x+fireW-20,y+h/2,13,ink,'right');
  let a=x+fireW+(M?16:34),b=w-(a-x);
  mono('CHALEUR',a,y+h*.21,M?11:14,grey);mono(Math.ceil(s.heat)+' %',a+b,y+h*.21,M?12:15,s.heat>=80?red:ivory,'right');
  for(let i=0;i<20;i++)rect(a+b*i/20,y+h*.42,b/20-2,M?8:12,i<s.heat/5?(i>15?red:i>=10?gold:jade):'#3f4848');
  mono(s.heat>=50?'SURRÉGIME  ×1,6':'×1,6 DÈS 50 %',a,y+h*.82,M?11:14,s.heat>=50?gold:grey)
}
function workshop(x,y,w,h){
  rect(x,y,w,h,ink);
  const pad=M?16:28,top=y+(M?36:62);
  mono('ASSEMBLAGE',x+pad,(y+top)/2,M?12:15,gold);
  const modeW=M?100:138;
  if(zone('bulk','Changer la quantité',x+w-pad-modeW,y,modeW+pad,top-y)){rect(x+w-pad-modeW,y,modeW,top-y,'#162429')}
  mono('×1',x+w-pad-modeW*.76,(y+top)/2,M?13:15,bulk?grey:ivory,'center');
  mono('MAX',x+w-pad-modeW*.24,(y+top)/2,M?13:15,bulk?ivory:grey,'center');
  line(x+w-pad-modeW*(bulk?.46:.96),top-4,x+w-pad-modeW*(bulk?.02:.56),top-4,gold,2);
  let row=(h-(top-y))/6;
  for(let i=0;i<6;i++){
    const a=top+i*row,cy=a+row/2,locked=i>s.phase,can=!locked&&s.money>=cost(s,i);
    const hot=!locked&&zone('buy'+i,'Acheter '+rigs[i][0]+', '+fmt(cost(s,i))+' unités',x,a,w,row);
    const col=locked?'#63747c':can?jade:ivory;
    if(can||hot)fade(x,a,w,row,hot?'#30504c':'#15312e','#102224');
    line(x+pad,a,x+w-pad,a,rule);
    if(can)rect(x,a+1,4,row-2,jade);
    icon(i,x+pad+(M?15:24),cy,M?.83:1.24,locked?'#4c6169':gold);
    const left=x+pad+(M?45:70);
    label(rigs[i][0],left,cy-(M?9:13),M?16:21,col,true);
    if(!locked){
      label('×'+s.counts[i],x+w*(M?.64:.63),cy-(M?9:13),M?14:18,ivory,true,true,'right');
      mono('+'+fmt(rate(s,i)*power(s))+' /s',left,cy+(M?10:15),M?12:14,grey);
      let steps=threshold(s),tickW=M?6:8;
      for(let k=0;k<steps;k++)rect(x+w*.64-(steps-k)*tickW,cy+(M?8:12),tickW-2,M?5:7,k<s.counts[i]%steps?gold:'#37464d');
      const price=cost(s,i);
      const b=x+w-pad-(M?98:138);
      cut(b,cy-row*.29,x+w-pad-b,row*.58,can?jade:'#16242a',can?'':rule,5);
      mid(price?fmt(price)+'  ϟ':'Gratuit',(b+x+w-pad)/2,cy,M?15:19,can?ink:grey,x+w-pad-b-9);
    }else{
      mono('ÉTAPE '+t2(i+1),left,cy+(M?10:15),M?11:13,'#71838b');
      const lx=x+w-pad-(M?16:23);
      ring(lx,cy-2,5,'#71838b',1.7,Math.PI,Math.PI*2);rect(lx-7,cy-2,14,10,'#71838b');rect(lx-1,cy+1,2,4,ink)
    }
  }
}
function mission(x,y,w,h){
  const progress=Math.min(1,s.money/goal(s)),ready=progress>=1;
  let b=M?w*.41:w*.36;
  label(phases[s.phase][0],x,y+h*.18,M?20:30,ivory,true,false,'left',w-b-12);
  mono(fmt(s.money)+' / '+fmt(goal(s))+' ϟ',x,y+h*.53,M?12:16,ready?jade:grey,'left',w-b-12);
  rect(x,y+h*.8,w-b-20,M?5:7,rule);rect(x,y+h*.8,(w-b-20)*progress,M?5:7,ready?jade:gold);
  if(ready)btn('advance',s.phase===5?'Illuminer':'Déployer',x+w-b,y,b,h,true);
  else{
    cut(x+w-b,y,b,h,'#101c22',rule);
    mono(s.timer?'AVANT IMPLOSION':'DÉPLOIEMENT',x+w-b/2,y+h*.3,M?11:13,grey,'center');
    mid(s.timer?clock(Math.ceil(s.timer)):Math.floor(progress*100)+' %',x+w-b/2,y+h*.66,M?19:26,s.timer?red:ivory)
  }
}
function draw(){
  targets=[];
  const hd=M?52:78,w=M?W:W-500,p=M?16:42;
  const h=M?Math.round(H*.323):H-hd-140;
  const statusY=hd+(M?22:47);
  rect(0,0,W,H,ink);scenery(w,hd,h);header(hd);
  mono('ÉNERGIE',p,statusY,M?11:14,ivory);
  c.shadowBlur=10;c.shadowColor=ink;
  label(fmt(s.money)+' ϟ',p,statusY+(M?32:55),M?34:66,ivory,true,false,'left',w*.55);
  label('+'+fmt(output(s))+' /s',p,statusY+(M?63:112),M?17:24,jade,true,true);
  const title='ÉTAPE  '+t2(s.phase+1)+' / 06';
  mono(title,w-p,statusY,M?12:15,ivory,'right');
  if(!M)label(phases[s.phase][2],w-p,statusY+34,19,ivory,true,false,'right');
  c.shadowBlur=0;
  if(!M){
    for(let i=0;i<6;i++)rect(w-p-204+i*35,statusY+62,29,4,i<=s.phase?gold:'#746554');
    for(let [j,id] of s.relic.entries()){
      let x=w-p-19-j*45;
      cut(x-18,statusY+90,36,36,'#091217dc',gold,4);
      icon(relics[id][3],x,statusY+108,.77,gold);
      zone('relic'+j,relics[id][0],x-18,statusY+90,36,36)
    }
  }
  controls(p,hd+h-(M?71:119),w-2*p,M?55:76);
  mission(p,hd+h+(M?10:29),w-2*p,M?56:79);
  if(M)workshop(0,hd+h+79,W,H-hd-h-79);
  else{workshop(w,hd,W-w,H-hd);line(w,hd,w,H,rule)}
  if(now<until&&!s.pending&&!lens){
    let cx=w/2,cy=hd+h-(M?102:170),tw=Math.min(w-20,475);
    cut(cx-tw/2,cy-20,tw,40,'#081217f2',rule);
    mid(note,cx,cy,M?14:18,jade,tw-24);
  }
  if(lens||s.pending)overlay(lens||s.pending)
}
function overlay(mode){
  targets=[];
  rect(0,0,W,H,'#02080fb0');
  const w=M?398:810,h=M?632:564,x=(W-w)/2,y=(H-h)*.5,p=M?19:38,center=W/2,inner=w-p*2;
  cut(x,y,w,h,'#0c171cf9','#567070',18);
  line(x+24,y+1,x+w*.35,y+1,gold,3);
  const left=x+p;
  const title=(k,v)=>{
    mono(k,left,y+40,M?12:15,gold);
    label(v,left,y+89,M?28:40,ivory,true,false,'left',inner)
  };
  const msg=(v,dy,col=grey,sz=M?15:19)=>label(v,left,y+dy,sz,col,false,false,'left',inner);
  const end=(id,v)=>btn(id,v,left,y+h-85,inner,57,true);
  if(mode==='draft'){
    title('MODULE  /  '+t2(s.phase)+'  ·  CYCLE '+t2(s.cycles),'Choisis un schéma');
    msg('Le schéma reste actif jusqu’à la renaissance.',134);
    s.choices.forEach((id,j)=>{
      const [name,desc,,code]=relics[id],a=y+166+j*(M?119:93),dh=M?105:82;
      const hot=zone('pick'+id,name+' · '+desc,left,a,inner,dh);
      cut(left,a,inner,dh,hot?'#263831':'#14252c',hot?gold:rule);
      icon(code,left+(M?25:44),a+dh*.5,M?1:1.45,gold);
      label(name,left+(M?52:94),a+dh*.34,M?19:23,ivory,true);
      label(desc,left+(M?52:94),a+dh*.68,M?15:18,jade,false,false,'left',inner-(M?64:104));
      if(!M)mono(t2(j+1),left+inner-26,a+dh*.5,16,gold,'right')
    });
    if(s.reroll)btn('reroll','Renouveler la sélection  ·  1/1',left,y+h-83,inner,54);
    else mono('RENOUVELLEMENT UTILISÉ',center,y+h-50,13,grey,'center');
  }else if(mode==='event'){
    const [name,desc,...choices]=anomalies[s.event];
    title('SIGNAL INATTENDU',name);msg(desc,150);
    [0,1].forEach(i=>{
      let a=y+204+i*146;
      let hot=zone('event'+i,choices[i*2],left,a,inner,120);
      cut(left,a,inner,120,hot?'#273a3b':'#14242a',hot?gold:rule);
      mid(choices[i*2],center,a+39,M?20:24,ivory);mid(choices[i*2+1],center,a+79,M?15:19,jade,inner-18)
    })
  }else if(mode==='warning'){
    title('ÉTAPE FINALE','La couronne vacille');
    sun(center,y+225,76,gold);
    msg('Le dernier cœur est instable. Accumule '+fmt(goal(s))+' ϟ en 3 min 30.',355,ivory);
    msg('Le compte à rebours continue même hors ligne.',397);
    msg('Si tu échoues, tes éclats restent acquis.',432);
    end('start','Allumer le cœur')
  }else if(['loss','win','reset'].includes(mode)){
    const win=mode==='win';
    title('BILAN   /   CYCLE '+t2(s.cycles),win?'Une étoile est née':mode==='loss'?'Étoile effondrée':'Quitter ce cycle ?');
    msg(win?'Les arches de lumière ont rallumé les mondes extérieurs.':'Les machines et schémas seront perdus.',154);
    msg('Énergie cumulée    '+fmt(s.total)+' ϟ',220,ivory);
    msg('Durée du cycle      '+clock(s.elapsed),260,ivory);
    msg('Éclats acquis         +'+reward(s),305,jade,24);
    msg('Tu peux investir ces éclats dans ta mémoire permanente.',357);
    if(mode==='reset')btn('close','Continuer le cycle',left,y+h-158,inner,55);
    end('reset','Renaître   ·   +'+reward(s)+' éclats')
  }else if(mode==='lab'){
    title('MÉMOIRE   /   '+s.shards+' ÉCLATS','Héritage solaire');
    msg('Ces améliorations survivent à chaque renaissance.',132);
    talents.forEach(([name,desc],i)=>{
      let a=y+158+i*72,r=s.rank[i],available=s.shards>r&&r<10;
      let hot=available&&zone('rank'+i,name,left,a,inner,66);
      rect(left,a,inner,66,hot?'#203b38':'#122229');
      label(name+'  ·  '+r+'/10',left+12,a+19,M?16:19,ivory,true);
      label(desc,left+12,a+45,M?13:16,grey,false,false,'left',inner-(M?107:165));
      label(r===10?'MAX':(r+1)+' éclat'+(r?'s':''),left+inner-12,a+33,M?14:19,available?jade:grey,true,false,'right')
    });
    if(s.pending==='lab'){
      if(s.wins)btn('difficulty','Orbite '+s.difficulty+'   ·   Objectifs +'+45*s.difficulty+' %',left,y+h-106,inner,40);
      btn('launch','Lancer le cycle '+t2(s.cycles),left,y+h-58,inner,47,true)
    }else{
      if(reward(s)>0)btn('abort','Renaître  +'+reward(s),left,y+h-85,inner*.49,55);
      else mono('ÉCLATS À L’ÉTAPE 02',left,y+h-55,M?11:15,grey);
      btn('close','Retour',center+5,y+h-85,inner*.49,55,true)
    }
  }else{
    title('GUIDE DE VOL','Les forges du Soleil');
    let copy=[
      'Maintiens Impulsion ou Espace pour capter la lumière.',
      'À 50 % de chaleur, tu gagnes 60 % de plus par tir.',
      'À 100 %, le canon se bloque le temps de refroidir.',
      'Achète des machines pour produire automatiquement.',
      'Chaque série de '+threshold(s)+' double le rendement de ce type.',
      'Passe de ×1 à MAX pour acheter en série.',
      'Épargne le coût du déploiement pour franchir une étape.',
      'Après six étapes, le cœur te donnera une nouvelle étoile.',
      'Mémoire donne accès à la renaissance et aux talents.'
    ];
    if(s.relic.length){
      copy=['Schémas actifs',...s.relic.map(i=>relics[i][0]+'    ·    '+relics[i][1])];
      btn('manual','Revoir les commandes',left,y+h-148,inner,49)
    }
    if(mode==='manual')copy=['Maintiens Impulsion ou Espace pour capter la lumière.','Chaleur ≥ 50 %  ·  +60 % par tir. À 100 %, le canon se bloque.','Achète des machines pour produire automatiquement.','Chaque série de '+threshold(s)+' double le rendement de ce type.','Passe de ×1 à MAX pour acheter en série.','Épargne pour déployer, puis choisis un schéma.','Dans Mémoire, renais et améliore tes talents.'];
    copy.forEach((txt,i)=>msg(txt,146+i*(M?42:34),i%3===0?ivory:grey));
    end('close','Reprendre')
  }
}
