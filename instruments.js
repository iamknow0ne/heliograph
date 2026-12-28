/* Four independent optical instruments. The host owns the dialog, rewards and lifetime. */
(() => {
  'use strict';
  const amber='#ffbe64', mint='#7aead4', ivory='#fff5df', dim='#799296', ink='#091319', coral='#ff8d70';
  const TAU=Math.PI*2, roll=n=>Math.floor(Math.random()*n), cap=(v,l,h)=>Math.max(l,Math.min(v,h));
  const style=`
  .hg-opt{display:grid;grid-template-columns:minmax(0,1fr);gap:10px;font:15px/1.36 SG,system-ui,sans-serif;color:${ivory};width:100%;margin:auto;text-align:left;letter-spacing:normal}
  .hg-opt *{box-sizing:border-box}
  .hg-opt .hg-live{font:13px/1.35 Plex,monospace;text-align:center;min-height:1.35em;color:${mint};font-variant-numeric:tabular-nums}
  .hg-opt .hg-display{position:relative;width:100%;overflow:hidden;margin:auto;display:block;border:1px solid #34494e;background:${ink};border-radius:8px;isolation:isolate}
  .hg-opt .hg-display canvas{position:static;display:block;transform:none;width:100%;height:auto;max-height:none;opacity:1;pointer-events:none}
  .hg-opt .hg-actions{display:flex;gap:8px;align-items:stretch}
  .hg-opt button{all:unset;display:grid;place-items:center;box-sizing:border-box;cursor:pointer;touch-action:manipulation;user-select:none;min-height:43px;flex:1;padding:6px;border:1px solid #456066;border-radius:6px;font:600 15px/1.2 SG,system-ui,sans-serif;text-align:center;color:${ivory};background:#14242a;pointer-events:auto}
  .hg-opt button.hg-go{flex:2;background:${amber};border-color:${amber};color:${ink}}
  .hg-opt button:disabled{opacity:.52;cursor:default}
  .hg-opt button:enabled:active{filter:brightness(.85)}
  .hg-opt button:focus-visible,.hg-opt input:focus-visible{outline:2px solid ${ivory};outline-offset:2px}
  .hg-opt button[aria-pressed=true]{color:${mint};border-color:${mint}}
  .hg-opt .hg-mixer{display:grid;grid-template-columns:92px 1fr 45px;align-items:center;color:${ivory};font:14px SG,system-ui,sans-serif;gap:6px}
  .hg-opt input[type=range]{display:block;position:static;appearance:auto;width:100%;min-width:0;height:34px;padding:0;margin:0;accent-color:${mint};cursor:ew-resize}
  .hg-opt output{font:13px Plex,monospace;color:${mint};text-align:right}
  .hg-opt .hg-pads{display:grid;grid-template-columns:1fr 1fr;gap:8px}
  .hg-opt .hg-pads button{min-height:60px;font:17px Plex,monospace;display:flex;align-items:center;justify-content:center;gap:10px}
  .hg-opt .hg-pads button:disabled{opacity:1}
  .hg-opt .hg-pads button svg{width:26px;height:26px}
  .hg-opt .hg-pads button[data-on=true]{color:${ink};background:${amber};border-color:${ivory};box-shadow:0 0 16px #ee9a493b}
  .hg-opt .hg-display button.hg-mirror{position:absolute;background:transparent;border:0;min-height:0;padding:0;border-radius:4px;outline-offset:-3px}
  .hg-opt .hg-display button.hg-mirror:hover{box-shadow:inset 0 0 0 1px ${mint}}
  `;
  function mount(root,level,finish,description){
    const box=document.createElement('div');
    box.className='hg-opt';
    root.appendChild(box);
    const add=(parent,tag,cls='',text='')=>{
      const el=document.createElement(tag);
      if(cls)el.className=cls;
      if(text!=='')el.textContent=text;
      parent.appendChild(el);
      return el;
    };
    add(box,'style','',style);
    add(box,'div','',description);
    let stopped=false,ended=false,raf=0;
    const timeouts=new Set(), listeners=[];
    function on(el,event,handler){
      el.addEventListener(event,handler);
      listeners.push(()=>el.removeEventListener(event,handler));
    }
    function later(ms,fn){
      const id=setTimeout(()=>{timeouts.delete(id);if(!stopped&&!ended)fn()},ms);
      timeouts.add(id);
    }
    function frame(fn){
      function paint(t){
        if(!stopped&&!ended){fn(t);raf=requestAnimationFrame(paint)}
      }
      raf=requestAnimationFrame(paint);
    }
    function stop(){
      if(stopped)return;
      stopped=true;
      cancelAnimationFrame(raf);
      timeouts.forEach(clearTimeout);
      listeners.forEach(fn=>fn());
      box.remove();
    }
    function end(score){
      if(stopped||ended)return;
      ended=true;
      stop();
      finish(score);
    }
    function button(parent,title,action,cls=''){
      const el=add(parent,'button',cls,title);el.type='button';
      on(el,'click',()=>{if(!stopped&&!ended)action()});
      return el;
    }
    function keys(handler){
      on(document,'keydown',e=>{
        if(e.repeat||e.defaultPrevented||e.metaKey||e.altKey||e.ctrlKey||!box.isConnected)return;
        if(!box.contains(e.target)&&e.target!==document.body&&!e.target.contains(box))return;
        if(handler(e))e.preventDefault();
      });
    }
    function live(){
      const el=add(box,'div','hg-live');
      el.setAttribute('role','status');
      el.setAttribute('aria-live','polite');
      return el;
    }
    function canvas(w,h,alt){
      const parent=add(box,'div','hg-display');
      const el=add(parent,'canvas');
      el.width=w*2;el.height=h*2;
      el.setAttribute('role','img');el.setAttribute('aria-label',alt);
      const c=el.getContext('2d');c.scale(2,2);
      function clear(){
        c.fillStyle=ink;c.fillRect(0,0,w,h);
        for(let i=0;i<80;i++){
          c.fillStyle=i%4?'#365158':'#607d83';
          c.fillRect((i*37.4+5)%w,(i*i*31+91)%h,1.1,1.1);
        }
      }
      function line(x,y,u,v,col,width=1){
        c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=col;c.lineWidth=width;c.stroke();
      }
      function circle(x,y,r,col,stroke=0){
        c.beginPath();c.arc(x,y,r,0,TAU);
        if(stroke){c.lineWidth=stroke;c.strokeStyle=col;c.stroke()}
        else{c.fillStyle=col;c.fill()}
      }
      function glow(x,y,r,col){
        const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');circle(x,y,r,g);
      }
      return {parent,c,clear,line,circle,glow};
    }
    return {box,add,on,later,frame,stop,end,button,keys,live,canvas,d:cap(Math.floor(level)||0,0,5)};
  }

  function passage(root,level,finish){
    const {box,add,button,keys,live,canvas,d,frame,later,stop,end}=mount(root,level,finish,
      'Quand le centre de la lune entre dans les repères dorés, déclenche le capteur. Trois passages, sans limite de temps.');
    const {c,clear,line,circle,glow}=canvas(360,144,'Une lune se déplace entre les repères. Déclenche au centre de la couronne.');
    const msg=live(),bar=add(box,'div','hg-actions');
    const trigger=button(bar,'Déclencher',fire,'hg-go');
    let slow=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const speed=button(bar,'Ralenti',()=>{slow=!slow;speed.setAttribute('aria-pressed',String(slow))});
    speed.setAttribute('aria-pressed',String(slow));
    const shots=[];
    let x=25,dir=1,goal=180,locked=false,prev=0;
    const half=28-2*d;
    msg.textContent='Passage 1 / 3  ·  Espace ou bouton';
    function fire(){
      if(locked)return;
      locked=true;
      const ok=Math.abs(x-goal)<=half;
      shots.push(ok);
      msg.textContent=(ok?'Éclipse captée':'Hors axe')+'  ·  '+shots.filter(Boolean).length+' / 3';
      trigger.disabled=true;
      later(450,()=>{
        if(shots.length===3){end(shots.filter(Boolean).length);return}
        goal=110+roll(141);dir=roll(2)?-1:1;x=dir<0?335:25;
        locked=false;trigger.disabled=false;
        msg.textContent='Passage '+(shots.length+1)+' / 3  ·  '+shots.filter(Boolean).length+' capté'+(shots.filter(Boolean).length>1?'s':'');
      });
    }
    keys(e=>{if(e.code==='Space'&&e.target!==speed){fire();return true}});
    frame(t=>{
      if(!locked){
        x+=Math.min(.06,(t-(prev||t))/1000)*dir*(112+d*15+shots.length*13)*(slow?.52:1);
        if(x>=335||x<=25){x=cap(x,25,335);dir=x===25?1:-1}
      }
      prev=t;clear();
      const aligned=Math.abs(x-goal)<=half;
      const color=locked?(aligned?mint:coral):aligned?mint:amber;
      line(12,68,348,68,'#517077');
      for(let i=0;i<33;i++){
        const a=20+i*10;
        line(a,106,a,106+(i%4?4:8),dim);
      }
      glow(goal,68,76,'#ffa4439e');circle(goal,68,half,amber);
      for(let i=0;i<36;i++){
        const a=i/36*TAU,u=Math.cos(a),v=Math.sin(a);
        line(goal+u*(half+4),68+v*(half+4),goal+u*(half+8+i%3*2),68+v*(half+8+i%3*2),amber,1.5);
      }
      for(const sign of [-1,1]){
        const a=goal+half*sign;
        line(a,15,a,119,color,1.25);
        line(a,15,a+sign*7,15,color,2);
      }
      circle(x,68,half*.89,'#101e27');circle(x,68,half*.89,aligned?ivory:dim,1.6);
      circle(x,68,3,aligned?mint:ivory);line(x,29,x,38,ivory,2);
      if(locked)circle(x,68,half+8,color,3);
      for(let j=0;j<3;j++){
        circle(160+j*20,129,5,j>=shots.length?dim:shots[j]?mint:coral,j>=shots.length?1:0);
        if(shots[j]===false)line(157+j*20,126,163+j*20,132,ink,1.8);
      }
    });
    return stop;
  }

  function resonance(root,level,finish){
    const {box,add,on,button,live,canvas,d,end,stop}=mount(root,level,finish,
      'Superpose ton onde continue au tracé doré en pointillés. Règle d’abord le nombre de crêtes, puis leur décalage.');
    const {c,clear,line,circle}=canvas(360,120,'Signal de référence en pointillés et signal réglable en trait continu.');
    const range=4+d, steps=8+d*2, freq=2+roll(range), phase=1+roll(steps-1);
    function slider(name,min,max,start){
      const row=add(box,'label','hg-mixer',name);
      const input=add(row,'input');input.type='range';input.min=min;input.max=max;input.step=1;input.value=start;
      input.setAttribute('aria-label',name);
      const value=add(row,'output');
      on(input,'input',draw);
      return {input,value};
    }
    const a=slider('Fréquence',2,range+1,freq===2?range+1:2);
    const b=slider('Phase',0,steps-1,0);
    const msg=live();
    let stars=0;
    button(box,'Transmettre',()=>end(stars),'hg-go');
    function draw(){
      const f=+a.input.value,p=+b.input.value;
      const angle=Math.round(p*360/steps)+'°';
      a.value.textContent=f+' Hz';b.value.textContent=angle;
      b.input.setAttribute('aria-valuetext',angle);
      clear();
      for(let i=0;i<=16;i++)line(12+21*i,8,12+21*i,112,'#193036');
      for(let i=0;i<5;i++)line(12,16+22*i,348,16+22*i,i===2?'#516665':'#193036');
      const y=(n,q,j)=>60-39*Math.sin(TAU*(n*j/336+q/steps));
      function wave(n,q,reference){
        c.beginPath();c.setLineDash(reference?[5,5]:[]);
        for(let j=0;j<=336;j++)c.lineTo(12+j,y(n,q,j));
        c.strokeStyle=reference?amber:mint;c.lineWidth=reference?4:2;c.stroke();
        c.setLineDash([]);
        for(let j of [0,336])circle(12+j,y(n,q,j),3,reference?amber:mint);
      }
      wave(freq,phase,true);wave(f,p,false);
      const dp=Math.min(Math.abs(phase-p),steps-Math.abs(phase-p));
      const purity=Math.round(100*(.65/(1+Math.abs(freq-f))+.35*(1-2*dp/steps)));
      stars=purity===100?3:purity>=80?2:purity>=55?1:0;
      msg.textContent='Accord '+purity+' %  ·  '+stars+' / 3';
    }
    draw();return stop;
  }

  function beacons(root,level,finish){
    const {box,add,button,keys,live,canvas,d,later,stop,end}=mount(root,level,finish,
      'Observe les balises, puis répète la séquence avec les boutons ou les touches 1 à 4. Chaque séquence correcte vaut un point.');
    const {c,clear,glow,circle,line}=canvas(360,64,'Ordre des balises déjà activées.');
    const msg=live(),pad=add(box,'div','hg-pads');
    const shapes=['M12 2L22 12L12 22L2 12Z','M12 2L23 21H1Z','M12 2A10 10 0 1 1 11.99 2Z','M3 3H21V21H3Z'];
    const names=['Losange','Triangle','Cercle','Carré'];
    const lights=shapes.map((path,i)=>{
      const b=button(pad,String(i+1),()=>echo(i));
      b.setAttribute('aria-label',(i+1)+' · '+names[i]);
      b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="'+path+'"/></svg>'+(i+1);
      return b;
    });
    let sequence=[],reply=[],score=0,round=1,locked=true,version=0;
    const play=button(box,'Écouter',transmit,'hg-go');
    function panel(active=-1,failed=false){
      clear();
      const n=sequence.length;
      const offset=180-20*(n-1);
      line(offset,32,360-offset,32,'#47646a',2);
      for(let j=0;j<n;j++){
        const a=offset+j*40,b=reply[j]!==undefined;
        const col=failed&&j===reply.length-1?coral:b?mint:j===active?amber:dim;
        if(j===active||b)glow(a,32,29,col+'60');
        circle(a,32,14,ink);circle(a,32,14,col,b||j===active?2:1);
        c.textAlign='center';c.textBaseline='middle';c.font='bold 15px Plex,monospace';c.fillStyle=col;
        c.fillText(b?reply[j]+1:j===active?sequence[j]+1:'·',a,33);
      }
    }
    function illuminate(i){
      version++;
      lights.forEach((b,j)=>b.dataset.on=String(j===i));
      return version;
    }
    function arm(enabled){locked=!enabled;lights.forEach(b=>b.disabled=locked)}
    function prepare(){
      sequence=Array.from({length:round+2+Math.floor(d/2)},()=>roll(4));
      reply=[];arm(false);illuminate(-1);panel();
      play.disabled=false;play.textContent='Recevoir le signal';
      msg.textContent='Signal '+round+' / 3  ·  '+sequence.length+' impulsions';
    }
    function transmit(){
      if(play.disabled)return;
      play.disabled=true;play.textContent='Réception…';arm(false);
      const gap=760-35*d;
      sequence.forEach((v,j)=>{
        later(j*gap,()=>{
          illuminate(v);panel(j);
          msg.textContent='Balise '+(v+1)+'  ·  '+names[v];
        });
        later(j*gap+gap*.68,()=>{illuminate(-1);panel();msg.textContent='…'});
      });
      later(sequence.length*gap,()=>{
        msg.textContent='À toi  ·  0 / '+sequence.length;
        arm(true);play.disabled=false;play.textContent='Revoir le signal';
      });
    }
    function echo(i){
      if(locked)return;
      const good=sequence[reply.length]===i;
      reply.push(i);play.disabled=true;play.textContent='Signal '+round+' / 3';
      const current=illuminate(i);
      later(210,()=>{if(current===version)illuminate(-1)});
      panel(reply.length-1,!good);
      if(good&&reply.length<sequence.length){
        msg.textContent='À toi  ·  '+reply.length+' / '+sequence.length;return;
      }
      arm(false);
      if(good)score++;
      msg.textContent=(good?'Signal reçu':'Attendu  ·  '+(sequence[reply.length-1]+1))+'  ·  '+score+' / 3';
      later(940,()=>{if(round===3)end(score);else{round++;prepare()}});
    }
    keys(e=>{
      const digit=Number(e.code?.replace(/^(Digit|Numpad)/,''));
      if(digit>=1&&digit<=4){echo(digit-1);return true}
    });
    prepare();return stop;
  }

  // Every puzzle starts with a valid monotone path. Unused cells may contain
  // extra mirrors, so determine the true minimum rotations across all solutions.
  function optics(d){
    const mirrors=[],path=new Set(),cols=[0,1,2,3,4],turns=2+Math.floor(d/2);
    const start=roll(4);
    let row=start,x=0;
    const bends=Array.from({length:turns},()=>cols.splice(roll(cols.length),1)[0]).sort((a,b)=>a-b);
    for(const column of bends){
      const target=(row+1+roll(3))%4;
      for(;x<=column;x++)path.add(row*5+x);
      for(let y=Math.min(row,target);y<=Math.max(row,target);y++)path.add(y*5+column);
      for(const y of [row,target])mirrors.push({cell:y*5+column,down:target>row});
      row=target;
    }
    for(;x<5;x++)path.add(row*5+x);
    const extra=Array.from({length:20},(_,i)=>i).filter(i=>!path.has(i));
    for(let i=0;i<Math.min(3,d)&&extra.length;i++)mirrors.push({cell:extra.splice(roll(extra.length),1)[0],down:!!roll(2)});
    mirrors.sort((a,b)=>a.cell-b.cell);
    const lookup=Array(20).fill(-1);
    mirrors.forEach(({cell},i)=>lookup[cell]=i);
    function trace(mask,record=false){
      const points=record?[[-.5,start]]:null;
      let u=0,v=start,dx=1,dy=0;
      // Reversible optics give at most four visits per cell before a loop.
      for(let i=0;i<80&&u>=0&&u<5&&v>=0&&v<4;i++){
        const j=lookup[u+v*5];
        if(j>=0){
          if(record)points.push([u,v]);
          const slope=mirrors[j].down!==!!(mask&(1<<j))?1:-1;
          [dx,dy]=[dy*slope,dx*slope];
        }
        u+=dx;v+=dy;
      }
      if(record)points.push([u-dx*.5,v-dy*.5]);
      const success=u===5&&v===row;
      return record?{success,points}:success;
    }
    const limit=1<<mirrors.length,dist=Array(limit).fill(Infinity),queue=[];
    for(let mask=0;mask<limit;mask++)if(trace(mask)){dist[mask]=0;queue.push(mask)}
    for(let i=0;i<queue.length;i++){
      const mask=queue[i];
      for(let k=0;k<mirrors.length;k++){
        const next=mask^(1<<k);
        if(dist[next]===Infinity){dist[next]=dist[mask]+1;queue.push(next)}
      }
    }
    const minimum=Math.min(2+Math.floor(d/2),Math.max(...dist));
    const valid=dist.flatMap((n,i)=>n===minimum?[i]:[]);
    return {start,goal:row,mirrors,minimum,trace,initial:valid[roll(valid.length)]};
  }

  function periscope(root,level,finish){
    const {box,live,canvas,d,button,later,stop,end}=mount(root,level,finish,
      'Fais pivoter les miroirs pour guider le rayon vers le losange à droite. Chaque paire de rotations au-delà du minimum coûte un point.');
    const {start,goal,mirrors,minimum,trace,initial}=optics(d);
    const {parent,c,clear,circle,glow,line}=canvas(344,256,'Le rayon part de la ligne '+(start+1)+' et doit ressortir à droite sur la ligne '+(goal+1)+'.');
    parent.style.maxWidth='344px';
    const msg=live();
    let mask=initial,moves=0,done=false;
    const px=x=>52+x*60,py=y=>38+y*60;
    const knobs=mirrors.map(({cell},i)=>{
      const x=cell%5,y=Math.floor(cell/5);
      const knob=button(parent,'',()=>{
        if(done)return;
        moves++;mask^=1<<i;render();
      },'hg-mirror');
      Object.assign(knob.style,{left:(px(x)-29)/344*100+'%',top:(py(y)-29)/256*100+'%',width:58/344*100+'%',height:58/256*100+'%'});
      return knob;
    });
    function render(){
      const {success,points}=trace(mask,true),col=success?mint:amber;
      clear();
      c.strokeStyle='#193339';c.lineWidth=1;
      for(let i=0;i<20;i++){
        const x=px(i%5),y=py(Math.floor(i/5));
        c.strokeRect(x-29,y-29,58,58);circle(x,y,1.3,dim);
      }
      for(let i=0;i<mirrors.length;i++){
        const {cell}=mirrors[i],x=px(cell%5),y=py(Math.floor(cell/5));
        c.fillStyle='#13292f';c.fillRect(x-27,y-27,54,54);
        circle(x,y,23,'#42636a',1);
      }
      glow(13,py(start),26,'#ffb545c9');
      line(5,py(start),24,py(start),amber,4);
      circle(12,py(start),6,amber);circle(12,py(start),3,ink);
      const ry=py(goal);glow(332,ry,25,'#70e1d3ae');
      for(const side of [-1,1]){
        line(322,ry,332,ry+side*11,mint,2.5);
        line(332,ry+side*11,342,ry,mint,2.5);
      }
      if(success)circle(332,ry,5,mint);
      c.save();c.shadowColor=col;c.shadowBlur=15;c.lineJoin='round';
      c.beginPath();for(const [x,y] of points)c.lineTo(px(x),py(y));
      c.strokeStyle=col;c.lineWidth=4;c.stroke();c.strokeStyle=ivory;c.lineWidth=1.5;c.stroke();c.restore();
      mirrors.forEach(({cell,down},i)=>{
        const x=px(cell%5),y=py(Math.floor(cell/5)),tilt=down!==!!(mask&(1<<i))?1:-1;
        const lit=points.some(([u,v])=>px(u)===x&&py(v)===y);
        line(x-18,y-18*tilt,x+18,y+18*tilt,lit?ivory:mint,4.2);
        for(const sign of [-1,1])circle(x+sign*18,y+sign*18*tilt,3.8,lit?amber:dim);
        knobs[i].setAttribute('aria-label','Miroir, ligne '+(1+Math.floor(cell/5))+', colonne '+(cell%5+1)+', '+(tilt===1?'descendant':'montant')+(lit?', éclairé':''));
      });
      const score=Math.max(0,3-Math.floor(Math.max(0,moves-minimum)/2));
      msg.textContent=success?'Faisceau reçu  ·  '+score+' / 3':'Rotations '+moves+'  ·  Minimum '+minimum+'  ·  '+score+' / 3';
      if(success){done=true;later(620,()=>end(score))}
    }
    render();return stop;
  }
  window.Instruments=[passage,resonance,beacons,periscope];
})();
