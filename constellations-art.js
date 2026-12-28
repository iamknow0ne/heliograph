/* Each era has a baked landscape and a small set of moving lights. Positions
   use a centred 560 × 300 safe area with extra sky on either side. */
(()=> {
 'use strict'
 const {sin,cos,sqrt,PI,exp,min,max,floor,abs,atan2}=Math,T=PI*2
 const rng=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const table=Float32Array.from({length:65536},rng(387))
 const lerp=(a,b,p)=>a+p*(b-a),clamp=x=>max(0,min(1,x))
 const white='#fffbdf',amber='#ffad57',ice='#7fecff',mint='#84ffca',rose='#ff8796',lavender='#d4a3ff'
 const hues=[[74,137,202,230,123,54],[215,75,31,77,115,164],[102,36,26,164,88,36],[23,154,112,41,98,165],[72,28,173,217,58,131],[52,41,148,34,170,215],[228,67,61,126,69,199],[45,93,167,155,56,120]]
 function noise(x,y){
  let i=floor(x),j=floor(y),k=i+j*391;x-=i;y-=j;x*=x*(3-2*x);y*=y*(3-2*y)
  return lerp(lerp(table[k&65535],table[k+1&65535],x),lerp(table[k+391&65535],table[k+392&65535],x),y)
 }
 const fb=(x,y)=>.51*noise(x,y)+.26*noise(y*2.15,x*2.23)+.14*noise(x*5,y*4.8)+.06*noise(y*11,x*10)+.03*noise(x*21,y*25)
 function surface(w,h){
  const c=typeof OffscreenCanvas==='function'?new OffscreenCanvas(w,h):document.createElement('canvas')
  c.width=w;c.height=h
  return c.getContext('2d')
 }
 function pool(c,x,y,r,tint,a=1){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,tint);g.addColorStop(.24,tint+'70');g.addColorStop(1,tint+'00')
  c.save();c.globalAlpha*=a;c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore()
 }
 function dot(c,x,y,r,color){
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,T);c.fill()
 }
 function ellipse(c,x,y,r,b,color,width=1,start=0,end=T){
  c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.ellipse(x,y,r,b,0,start,end);c.stroke()
 }
 function line(c,x,y,u,v,col,w=1){
  c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
 }
 function poly(c,fill,...points){
  c.beginPath()
  for(let n=0;n<points.length;n+=2)c.lineTo(points[n],points[n+1])
  c.closePath();c.fillStyle=fill;c.fill()
 }
 function gleam(c,x,y,r,col){
  if(!(r>0))return
  pool(c,x,y,r*9,col,.55)
  poly(c,col,x-r*6,y,x-r*.64,y-r*.55,x,y-r*3.2,x+r*.64,y-r*.55,x+r*6,y,x+r*.64,y+r*.55,x,y+r*3.2,x-r*.64,y+r*.55)
  dot(c,x,y,r*.72,white)
 }
 function ground(c,w,h,u,k,seed){
  const d=min(1.25,710/w,345/h),W=Math.ceil(w*d),H=Math.ceil(h*d),l=surface(W,H),img=l.createImageData(W,H),a=img.data
  const p=hues[k],rnd=rng(seed^49713),offset=rnd()*91
  for(let j=0,i=0;j<H;j++)for(let m=0;m<W;m++,i+=4){
   let x=(m-W/2)/d/u,y=(j-H*.48)/d/u
   const v=x*.008+offset,z=y*.01+11*k,n=fb(v,z),f=fb(v*2.1,n*3+z*2.1),q=fb(v*4+f*3,z*4+n*1.6)
   const arc=y+sin(v)*47+(f-.5)*95+x*(k%2?-.15:.17),lane=exp(-arc*arc/4600)
   let fog=max(0,(n+f+q*.5-.8))**2*(.33+lane)
   if(k===6)fog*=1.6
   const b=clamp(.42+sin(v*.6)*.32+n-f+.4*q-.13)
   const grit=(rnd()-.5)*(3+fog*9)
   let R=3+grit+lerp(p[0],p[3],b)*fog,G=9+grit+lerp(p[1],p[4],b)*fog,B=21+grit+lerp(p[2],p[5],b)*fog
   if(k===0||k===3){
    const X=(x-(k===0?148:0))/(k===0?140:65),Y=(y-(k===0?53:0))/(k===0?140:65),D=X*X+Y*Y
    if(D<1){
     const Z=sqrt(1-D),X1=atan2(X,Z),F=fb(X1*4,5*Y+n),land=clamp((F+n*.45-.61)*10),shine=clamp(.29*Z-.64*X-.72*Y)
     const clouds=clamp((fb(X1*4+F*2,Y*15+f*2)-.48)*5),town=(1-shine)*land*clamp((noise(X*210,Y*186)-.75)*8)
     const rim=(1-Z)**3
     R=grit+4+shine*(39+land*46+clouds*162)+town*236+rim*100
     G=grit+15+shine*(90+land*55+clouds*96)+town*158+rim*216
     B=grit+29+shine*(172-land*88+clouds*68)+town*58+rim*230
    }else{
     const halo=exp((1-D)*8);R+=35*halo;G+=136*halo;B+=224*halo
    }
   }
   if(k===2){
    const d=sqrt(x*x+y*y)/98
    if(d<1){
     const Z=sqrt(1-d*d),F=fb(atan2(x,98*Z)*5+offset,y*.045),spikes=fb(n+F*2+x*.12,f+y*.13)
     const fire=clamp((F+spikes-.66)*1.3+.2*Z+.5*(1-Z)**3+.16*(rnd()-.5))
     R=234+fire*180;G=45+fire*202;B=14+fire**2.5*125
    }else{
     const plasma=(exp((1-d)*4.8)*1.15+exp((1-d)*1.9)*.3)*(.64+n*.58)
     R+=plasma*241;G+=plasma*88;B+=plasma*28
    }
   }
   a[i]=R;a[i+1]=G;a[i+2]=B;a[i+3]=255
  }
  l.putImageData(img,0,0);c.drawImage(l.canvas,0,0,w,h)
  c.translate(w*.5,h*.48);c.scale(u,u)
  for(let i=0;i<2400;i++){
   const x=(rnd()-.5)*w/u,y=(rnd()-.48)*h/u
   if(k===0&&(x-148)**2+(y-53)**2<19600||k===2&&x*x+y*y<9604||k===3&&x*x+y*y<4225)continue
   const r=.2+rnd()**12
   if(rnd()<.004)gleam(c,x,y,1.3,rnd()>.5?ice:amber)
   else {c.fillStyle=[white,ice,lavender][i%3]+(r>.8?'bb':'66');c.fillRect(x,y,r,r)}
  }
 }
 // Framed trusses and docking lights.
 function rail(c,r,b,tint,front,count=46){
  const a=front?0:PI
  ellipse(c,0,7,r,b,'#030913',11,a,a+PI)
  ellipse(c,0,1,r,b,'#172a39',11,a,a+PI)
  ellipse(c,0,0,r,b,tint+'a0',1,a,a+PI)
  for(let i=0;i<count;i++){
   const t=a+PI*i/count,t1=t+.85*PI/count,x=r*cos(t),y=b*sin(t),u=r*cos(t1),v=b*sin(t1)
   line(c,x,y+3,u,v+3,i%4?'#466079':'#8c9794',4)
   line(c,x,y+11,u,v+11,i%3?tint+'70':white,1.3)
   line(c,x,y,u,v+9,'#06101c',1.8)
   if(!(i%8))gleam(c,x,y+4,1.4,tint)
  }
 }
 function port(c,rnd){
  c.save();c.translate(-66,11);c.rotate(-.16)
  for(const s of [-1,1]){
   for(let j=0;j<4;j++){
    const x=s*(115+j*43)
    c.fillStyle='#132538';c.fillRect(x-19,-29,38,64)
    for(let n=0;n<5;n++)for(let i=0;i<10;i++){
     c.fillStyle=i%3?'#325986':'#516e9a';c.fillRect(x-18+n*7,-26+6*i,6,5)
    }
   }
  }
  line(c,-292,3,292,3,'#051223',11);line(c,-292,0,292,0,'#ffb666',1.4)
  rail(c,167,55,ice,false)
  for(let j=-4;j<=4;j++){
   const x=j*22,h=38+91/(1+abs(j)*.85),b=8+rnd()*7
   line(c,x,-h-14,x,-h,white,.7)
   poly(c,'#152131',x-b,-h+8,x,-h,x+b,-h+12,x+b,h*.62,x,h*.8,x-b,h*.65)
   poly(c,'#52758e',x-b,-h+8,x,-h,x,h*.8,x-b,h*.65)
   line(c,x-b,-h+8,x,-h,white,2)
   for(let i=0;i<h*.21;i++){
    const y=-h+16+i*7
    line(c,x-b+2,y,x+b-2,y,rnd()>.44?'#071421':'#f8bc6f',2.4)
   }
   gleam(c,x,-h-14,1.4,amber)
  }
  rail(c,167,55,ice,true);rail(c,75,26,amber,false);rail(c,75,26,amber,true)
  pool(c,0,-103,57,amber,.63);c.restore()
 }
 function rock(c,x,y,r,rnd){
  const n=r>15?14:7,vertices=[]
  for(let i=0;i<n;i++){
   const t=i*T/n,d=r*(.77+.34*rnd());vertices.push([x+d*cos(t),y+d*sin(t)*.84])
  }
  const u=x-.21*r,v=y-.25*r
  for(let j=0;j<n;j++){
   const [a,b]=vertices[j],[d,e]=vertices[(j+1)%n],m=clamp(.47+(y-b)/r*.6+(x-a)/r*.32)
   const t=.25+.42*rnd(),p=lerp((a+d)*.5,u,t),q=lerp((b+e)*.5,v,t)
   poly(c,'#0e1220',a,b,d,e,u,v)
   for(const [i,l,h,k,bias] of [[a,b,d,e,1.12],[a,b,u,v,.75],[d,e,u,v,.46]]){
    const w=m*bias*(.62+rnd()*.6)
    poly(c,'rgb('+[16+floor(w*183),20+floor(w*119),31+floor(w*98)].join(',')+')',i,l,h,k,p,q)
   }
   if(m>.69)line(c,a,b,d,e,'#ffd6a2a3',1)
   if(r>22){
    for(let i=0;i<30;i++){
     const a0=rnd(),b0=(1-a0)*rnd()
     const px=a*a0+d*b0+u*(1-a0-b0),py=b*a0+e*b0+v*(1-a0-b0),sr=.23+r*rnd()**6*.038
     poly(c,rnd()>.5?'#ffcd943c':'#100e215e',px-sr,py,px,py-sr*.74,px+sr,py+sr)
    }
   }
  }
 }
 function mines(c,rnd){
  for(let j=0;j<115;j++){
   const x=rnd()*940-470,y=x*.22+105*(rnd()-.5)
   rock(c,x,y,1+rnd()**4*16,rnd)
  }
  for(const [x,y,r] of [[182,53,75],[42,-83,41],[-202,83,47],[-58,12,126],[284,-64,21],[-318,38,39]]){
   rock(c,x,y,r,rnd)
   if(r<55)continue
   c.save();c.translate(x,y);c.rotate(.35)
   for(let i=0;i<8;i++){
    const sz=r*(.52-.046*i)
    ellipse(c,0,1,sz,sz*.64,'#11101c',r*.064)
    ellipse(c,0,2,sz,sz*.64,i%2?amber:'#ff5d21',1.5,.4+i*.7,6+i*.7)
   }
   pool(c,0,0,r*.65,'#fb5931',.84);gleam(c,0,0,4,amber);c.restore()
  }
  for(const [x,y,u,v] of [[-226,-95,-58,12],[196,-89,182,53],[88,-121,-58,12]]){
   line(c,x,y,u,v,'#ff6f4499',3);line(c,x,y,u,v,'#ffedab',.8)
   c.fillStyle='#162435';c.fillRect(x-14,y-6,29,12);line(c,x-11,y-6,x+15,y-6,ice,1.4);gleam(c,x,y,2,ice)
  }
 }
 function swarm(c,rnd){
  for(let i=0;i<205;i++){
   const t=rnd()*T,r=105+rnd()**3*37
   c.beginPath();c.arc(98*cos(t),98*sin(t),r-98,t-1.6,t+1.6)
   c.strokeStyle=i%8?'#ff8b282e':'#ffb2409c';c.lineWidth=.46+rnd();c.stroke()
  }
  for(let j=0;j<3;j++){
   c.save();c.rotate([-1.01,-.23,.43][j])
   const r=157+43*j,b=37+j*7
   for(let i=0;i<90;i++){
    const t=i*T/90,x=cos(t)*r,y=sin(t)*b
    if(y<0&&x*x+y*y<10200)continue
    ellipse(c,0,0,r,b,'#ffc47199',.7,t,t+.07)
    c.save();c.translate(x,y);c.rotate(atan2(b*cos(t),-r*sin(t)))
    c.fillStyle='#1b1d30';c.fillRect(-6,-4,12,9)
    c.fillStyle=i%7?'#60738c':'#f3bb79';c.fillRect(-5,-3,10,6)
    line(c,-5,3,5,3,white,1.15)
    c.restore()
    if(i%13===0)gleam(c,x,y,2.1,amber)
   }
   c.restore()
  }
 }
 function biosphere(c,rnd){
  c.save();c.rotate(-.27)
  for(const fore of [false,true]){
   rail(c,217,84,mint,fore);rail(c,185,69,ice,fore)
   const start=fore?0:PI
   for(let i=0;i<88;i++){
    const a=start+i*PI/88,b=a+.037
    poly(c,i%4?'#355c46':'#d7c37b',185*cos(a),69*sin(a),217*cos(a),84*sin(a),217*cos(b),84*sin(b),185*cos(b),69*sin(b))
    const r=185+30*rnd(),x=r*cos(a),y=r*.38*sin(a)
    for(let j=0;j<4;j++){
     let h=2+8*rnd()
     poly(c,j%2?'#93d567':'#20685d',x-j-3,y,x-j,y-h,x-j+3,y)
    }
   }
   for(let i=0;i<8;i++){
    const t=start+PI*(.5+i)/8,x=201*cos(t),y=76*sin(t),r=15+11*abs(sin(t))
    pool(c,x,y-r*.4,r*1.7,mint,.39)
    ellipse(c,x,y,r,r,'#aeffe1',1.25,PI,T)
    for(let j=0;j<32;j++){
     const a=r*(rnd()-.5)*1.6,h=sqrt(r*r-a*a)*(.23+.52*rnd())
     line(c,x+a,y,x+a,y-h,'#1c3731',1)
     dot(c,x+a,y-h,1+3*rnd(),['#ccec6b','#3fab74','#71e892'][j%3])
    }
    ellipse(c,x,y,r*.54,r,'#e1ffcdaf',.9,PI,T)
    ellipse(c,x,y,r,3,white,1.3)
    gleam(c,x-r*.64,y-r*.77,1.35,mint)
   }
  }
  c.restore()
 }
 function archive(c,rnd){
  for(let i=0;i<4;i++)ellipse(c,0,66,270-i*47,43-i*8,i%2?ice:lavender,.9)
  for(const [x,y,h,r] of [[-208,49,82,20],[183,32,89,29],[-130,41,134,37],[104,60,159,40],[0,92,225,48],[-66,96,90,25],[69,103,77,22]]){
   const v=y-h
   pool(c,x,v+35,r*2.7,x<0?'#279aff':'#f271ff',.65)
   const color=x<0?ice:lavender
   poly(c,'#142444',x,v,x+r,v+h*.24,x+r,y-16,x,y,x-r,y-16,x-r,v+h*.24)
   poly(c,color+'9c',x,v,x-r,v+h*.24,x,y-37)
   poly(c,'#ffbaffaf',x,v,x+r,v+h*.24,x,y-37)
   poly(c,'#6f3aabb8',x+r,v+h*.24,x+r,y-16,x,y)
   for(let i=0;i<58;i++){
    const u=x+r*(rnd()*2-1),m=abs(x-u)/r,d=m*.34+h*.15
    line(c,u,v+.24*h*m,u,lerp(v+d,y-24,rnd()),i%4?color+'44':'#ffffffae',.2+rnd())
   }
   for(let i=0;i<7;i++){
    const a=v+h*(.33+i*.076)
    line(c,x-r,a,x,a+8,'#0b1136',2.2);line(c,x,a+8,x+r,a,color,1.1)
    for(let k=0;k<8;k++)dot(c,x-r+k*r/8,a+1+k,.72,rnd()<.6?ice:rose)
   }
   line(c,x,v,x-r,v+.24*h,white,1.4);line(c,x,v,x+r,v+.24*h,color,2)
   line(c,x,v,x,y,white,.7);gleam(c,x,v,2.1,color)
  }
 }
 function tunnel(c){
  for(const sign of [-1,1]){
   c.save();c.translate(sign*149,-sign*18);c.rotate(-.32)
   const tint=sign<0?ice:rose
   pool(c,0,0,165,tint,.64)
   for(let i=0;i<12;i++){
    const r=108-i*6
    ellipse(c,sign*i*3,0,r*.58,r,i%4===0?white:tint+'99',i%3===0?1.7:.6)
   }
   c.scale(.59,1);dot(c,sign*36,0,47,'#020812')
   for(let j=0;j<113;j++){
    const r=46+(.35+.37*sin(j*12.33))*j
    ellipse(c,sign*(80-r*.76),0,r,r,j%2?tint+'33':tint+'77',.6,j,j+1.1)
   }
   pool(c,sign*38,0,48,tint,.5)
   c.restore()
  }
  for(let i=0;i<33;i++){
   const h=i*1.7-28
   c.beginPath();c.moveTo(-168,21+h*.4);c.bezierCurveTo(-63,-202+h,38,195+h,168,-15+h*.4)
   c.strokeStyle=i%2?'#ffadc844':'#69faf76b';c.lineWidth=.85;c.stroke()
  }
 }
 function nursery(c,rnd){
  c.save();c.rotate(.14)
  for(const [x,y,r] of [[-180,5,21],[172,-43,31],[0,4,62]]){
   c.save();c.translate(x,y)
   const tint=x<0?rose:x>0?amber:ice
   for(let i=0;i<3;i++){
    c.rotate(T/3)
    line(c,0,r+18,0,r+69,'#0b1c29',13)
    for(let j=0;j<9;j++)line(c,-6,r+21+j*5,6,r+21+j*5,j%3?tint+'85':white,1.4)
    for(const [size,col] of [[18,'#07131d'],[11,'#677388'],[6,'#1b2434'],[2,tint]]){
     ellipse(c,0,0,r+24,r+24,col,size,.9,2.2)
    }
    gleam(c,0,r+16,2.4,tint)
   }
   pool(c,0,0,r*2.65,tint,.65)
   for(let j=0;j<220;j++){
    const a=T*rnd()
    ellipse(c,0,0,r*(.9+.38*rnd()),r*(.8+.23*rnd()),tint+'66',.8,a,a+rnd()*.67)
   }
   dot(c,0,0,r*.94,tint)
   pool(c,-.2*r,-.14*r,r*1.19,white)
   for(let i=0;i<870;i++){
    const a=rnd()*T,m=r*sqrt(rnd())*.92
    dot(c,m*cos(a),m*sin(a),.25+rnd()*1.42,i%2?'#fffedd4d':'#5c409526')
   }
   gleam(c,0,0,r*.16,white);c.restore()
  }
  c.restore()
 }
 const galaxyColors=['#7bafffb0','#ff964e8d','#9578e98f','#fff2c488']
 function galaxies(c,rnd,links){
  const pos=[[0,-9,143,-.36],[-205,-80,45,.4],[-192,65,58,-.59],[184,-62,61,.19],[196,65,53,.81],[-331,-32,45,-.3],[331,-23,76,-.8]]
  for(const [a,b] of [[0,1],[0,2],[0,3],[0,4],[1,2],[3,4],[1,5],[2,5],[3,6],[4,6]]){
   const [x,y]=pos[a],[u,v]=pos[b]
   line(c,x,y,u,v,'#8bdffca3',1)
   links.push([x,y,u,v])
  }
  c.globalCompositeOperation='lighter'
  for(const [x,y,r,a] of pos){
   c.save();c.translate(x,y);c.rotate(a);c.scale(1,.54)
   pool(c,0,0,r*1.2,'#645de2',.5)
   for(let j=0;j<r*49;j++){
    const q=rnd(),t=(j%3)*T/3+q*5.49+(rnd()+rnd()-1)*.64,b=(.05+q+.15*(rnd()-.5))*r
    const px=cos(t)*b,py=sin(t)*b,d=.3+rnd()**3*1.4
    c.fillStyle=galaxyColors[j%4];c.fillRect(px,py,d,d*1.6)
   }
   pool(c,0,0,r*.57,rose,.55);pool(c,0,0,r*.27,white,.88)
   c.restore();gleam(c,x,y,r*.054,amber)
  }
 }
 function build(w,h,d,k,u,seed){
  const c=surface(Math.ceil(w*d),Math.ceil(h*d)),links=[]
  c.scale(d,d);ground(c,w,h,u,k,seed)
  const rnd=rng(seed^0x7d716a)
  ;[port,mines,swarm,biosphere,archive,tunnel,nursery,galaxies][k](c,rnd,links)
  return {w,h,d,k,seed,links,image:c.canvas}
 }
 let cache
 window.paintConstellations=(c,w,h,time,era,progress,pulse,seed=1)=>{
  if(!(w>0&&h>0))return
  const k=max(0,min(7,era|0)),u=min(h/300,w/560),d=min(2,max(1,c.getTransform?.().a||1))
  seed>>>=0
  if(!cache||cache.w!==w||cache.h!==h||cache.d!==d||cache.k!==k||cache.seed!==seed)cache=build(w,h,d,k,u,seed)
  c.save();c.drawImage(cache.image,0,0,w,h);c.translate(w*.5,h*.48);c.scale(u,u)
  c.globalCompositeOperation='lighter'
  const p=clamp(progress),t=time,n=8+floor(p*14)
  for(let i=0;i<n;i++){
   const q=(i*.618+t*.12)%1,a=q*T,b=sin(q*PI)
   let x,y,col=i%2?amber:ice,r=1.6
   if(k===0){
    x=(q-.5)*860;y=67*sin(i*1.4)-x*.16+10
    line(c,x-39,y+6.24,x,y,col+'ab',1.2);r=2
   }else if(k===1){
    const [u,v]=i%2?[-58,12]:[182,53]
    x=u+q*55*cos(i*12.7);y=v-51*q+19*sin(i*3)*q
    col=amber
   }else if(k===2){
    const m=i%3,angle=[-1.01,-.23,.43][m]
    const u=cos(a)*(157+43*m),v=sin(a)*(37+m*7)
    if(v<0&&u*u+v*v<10200)continue
    x=u*cos(angle)-v*sin(angle);y=v*cos(angle)+u*sin(angle)
   }else if(k===3){
    x=217*cos(a)*.964+84*sin(a)*.267;y=84*sin(a)*.964-217*cos(a)*.267
    col=mint
   }else if(k===4){
    x=cos(i*3.077)*186;y=(.5-q)*250
    line(c,x,y+14,x,y,lavender+'8b',1.15);col=lavender
   }else if(k===5){
    const z=1-q
    x=-168*z**3-189*z*z*q+114*z*q*q+168*q**3
    y=21*z**3-606*z*z*q+585*z*q*q-15*q**3+sin(i*4.1)*12
    r=2.2
   }else if(k===6){
    x=cos(a)*(110-44*q);y=sin(a)*(110-44*q);col=ice
   }else{
    const [X,Y,U,V]=cache.links[i%cache.links.length]
    x=lerp(X,U,q);y=lerp(Y,V,q)
   }
   gleam(c,x,y,r*b,col)
  }
  if(pulse>.008){
   c.globalAlpha=clamp(pulse)*.68
   const radius=30+(1-clamp(pulse))*210
   ellipse(c,0,0,radius,radius,white,1.4);pool(c,0,0,194,amber,.44)
  }
  c.restore()
 }
})()
