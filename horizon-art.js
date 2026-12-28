/* The second sky. A fixed seed keeps each sky stable on resize. Textures and
   large geometry are baked once; only ships, transits and pulses move. */
(()=>{
'use strict';
const {sin,cos,abs,min,max,exp,sqrt,floor,atan2,PI}=Math,T=2*PI;
const amber='#ffc570',ice='#89faff',pearl='#fff6d0',pink='#ff829f';
const seed=n=>()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
const rnd=seed(1829),grain=Float32Array.from({length:65536},rnd);
const mix=(x,y,k)=>x+(y-x)*k,clip=x=>max(0,min(1,x));
function noise(x,y){
 const i=floor(x),j=floor(y),k=i+j*251;
 let u=x-i,v=y-j;u*=u*(3-2*u);v*=v*(3-2*v);
 return mix(mix(grain[k&65535],grain[k+1&65535],u),mix(grain[k+251&65535],grain[k+252&65535],u),v)
}
function cloud(x,y){
 return .51*noise(x,y)+.26*noise(y*2.15,x*2.2)+.13*noise(x*5,y*4.6)+.07*noise(y*9,x*12)+.03*noise(x*24,y*20)
}
function surface(w,h){
 const l=typeof OffscreenCanvas==='function'?new OffscreenCanvas(w,h):document.createElement('canvas');
 l.width=w;l.height=h;return l.getContext('2d')
}
function dot(c,x,y,r,col){
 c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,T);c.fill()
}
function orbit(c,x,y,r,b,col,line=1,a=0,e=T){
 c.strokeStyle=col;c.lineWidth=line;c.beginPath();c.ellipse(x,y,r,b,0,a,e);c.stroke()
}
function path(c,pts,col,line=0){
 c.beginPath();for(const [x,y] of pts)c.lineTo(x,y);
 if(line){c.lineWidth=line;c.strokeStyle=col;c.stroke()}else{c.fillStyle=col;c.fill()}
}
function mist(c,x,y,r,col,opacity=1){
 const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,col);g.addColorStop(.4,col+'40');g.addColorStop(1,col+'00');
 c.save();c.globalAlpha*=opacity;c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore()
}
function glint(c,x,y,r,col){
 mist(c,x,y,r*9,col,.45);mist(c,x,y,r*3,col,.89);
 path(c,[[x-r*6,y],[x-r*.39,y-r*.42],[x,y-r*3],[x+r*.39,y-r*.42],[x+6*r,y],[x+r*.39,y+r*.42],[x,y+r*3],[x-r*.39,y+r*.42]],col);
 dot(c,x,y,r*.72,'#fffef4')
}
const palettes=[
 [[2,8,19],[38,97,163],[255,98,43]], [[3,10,25],[42,139,145],[111,62,149]],
 [[1,3,13],[36,47,114],[149,49,26]], [[2,6,14],[36,95,137],[194,122,40]],
 [[5,2,17],[80,40,164],[34,133,187]], [[3,12,22],[16,97,103],[124,99,59]],
 [[4,3,13],[224,45,19],[37,115,233]], [[2,6,28],[53,48,162],[20,108,177]],
 [[1,6,17],[110,32,143],[16,145,112]]
];
// Light scattering for the nebulae and the lens around the event horizon.
function sky(c,w,h,k,unit){
 const d=min(1.35,665/w,355/h),W=Math.ceil(w*d),H=Math.ceil(h*d),l=surface(W,H);
 const im=l.createImageData(W,H),pix=im.data,rand=seed(k*5);
 const [base,a,b]=palettes[k-9];
 for(let j=0,i=0;j<H;j++)for(let m=0;m<W;m++,i+=4){
  const x=(m-W/2)/(unit*d),y=(j-H/2)/(unit*d),u=x/119+k*10,v=y/115+k;
  const z=cloud(u,v),n=cloud(u*1.67+z*2.8,v*2+z),vapor=max(0,z+n-.56);
  const mid=y+.26*x+110*(n-.5),t=exp(-mid*mid/13500);
  const mixLight=clip(.43+.002*x+.8*(z-n)),brightness=vapor*vapor*(.31+t);
  const jitter=(rand()-.5)*(3+brightness*6);
  let r=base[0]+jitter+brightness*mix(a[0],b[0],mixLight);
  let g=base[1]+jitter+brightness*mix(a[1],b[1],mixLight);
  let bl=base[2]+jitter+brightness*mix(a[2],b[2],mixLight);
  if(k===11){
   const X=.987*x-.16*y,Y=.16*x+.987*y,R=sqrt(X*X+Y*Y);
   const pole=Y<0?1:.6,y0=abs(Y)-76*exp(-X*X/8100)*pole;
   const dr=sqrt(X*X+Y*Y*35),ring=abs(R-56);
   const dust=powDust(noise(X*.009,R*.044),noise(X*.006,(R-1.6*Y)*.45));
   const skyBend=exp(-abs(y0)*.058)*exp(-abs(X)/133);
   const crest=(1+.3*cos(dr*1.65+n*4))*(.5+noise(X*.02,dr*.12));
   const disk=exp(-abs(Y)*.05)*exp(-abs(X)/184)*(.85+crest);
   const spine=exp(-abs(Y)*.43)*exp(-abs(X)/285);
   const light=(1.04+clip(-X/155)*.52)*((.22+dust)*skyBend+disk+1.24*spine);
   const rim=exp(-ring*.36)*1.8+exp(-ring*.075)*.54;
   const lightCut=clip((R-55)*.32),front=clip((Y+4)*.35);
   const illum=light*max(lightCut,front*exp(-abs(Y)*.035))+rim;
   const black=clip((R-56)*.022);
   r=black*r+261*illum;g=black*g+101*illum**1.25;bl=black*bl+41*illum**1.36
  }
  pix[i]=r;pix[i+1]=g;pix[i+2]=bl;pix[i+3]=255
 }
 l.putImageData(im,0,0);c.drawImage(l.canvas,0,0,w,h)
}
function powDust(a,b){return (.32+a)*(.48+b*1.24)}
function sphere(c,X,Y,R,type){
 const d=min(2,440/(2*R)),W=Math.ceil(2*R*d),l=surface(W,W);
 const im=l.createImageData(W,W),pix=im.data;
 const tint=type===1?'#49ffff':type===2?'#ff6435':'#63bdff';
 if(type>1){
  const rand=seed(type*145);c.save();c.translate(X,Y);
  for(let i=0;i<380;i++){
   c.rotate(rand()*T);const b=rand()**3*.4;
   c.beginPath();c.moveTo(.92*R,-.26*R);
   c.bezierCurveTo(R*(.91+b),-R*.71,R*(1.12+b),R*.36,R*.95,R*.08);
   c.strokeStyle=tint+(i%7?'13':'49');c.lineWidth=rand()+.31;c.stroke()
  }
  c.restore()
 }
 mist(c,X,Y,R*2.55,tint,.39);mist(c,X,Y,R*1.35,tint,.87);
 for(let j=0,i=0;j<W;j++)for(let m=0;m<W;m++,i+=4){
  const x=2*m/W-1,y=2*j/W-1,q=1-x*x-y*y;
  if(q<0)continue;
  const z=sqrt(q),u=atan2(x,z)*3.35+type*8,v=y*4,z1=cloud(u,v),n=cloud(u*2+z1*2,v*2-z1);
  let r,g,b;
  if(type===1){
   const lit=clip(.18-.66*x-.69*y+.22*z),intensity=lit**.74;
   const land=clip((z1+.65*n-.94)*9);
   const rim=(1-z)**3.6;
   const clouds=clip((cloud(u*1.44+z1,v*3.35+3.1*n)-.48)*4);
   const city=(1-lit)*land*clip((noise(u*37,v*43)-.75)*5);
   r=6+lit*(2+land*82+clouds*162)+50*rim+224*city;
   g=15+intensity*(42+65*land+clouds*100+61*n)+160*rim+158*city;
   b=22+intensity*(116-42*land+88*clouds+40*n)+225*rim+58*city
  }else{
   const heat=clip((z1+n-.66)*1.25+.22*z+.58*(1-z)**4+.27*(noise(u*17,v*17)-.5));
   if(type===2){r=225+heat*130;g=33+210*heat;b=12+158*heat**2.5}
   else{r=44+205*heat;g=135+132*heat;b=255}
  }
  pix[i]=r;pix[i+1]=g;pix[i+2]=b;pix[i+3]=255
 }
 l.putImageData(im,0,0);c.drawImage(l.canvas,X-R,Y-R,2*R,2*R);
 orbit(c,X,Y,R,R,type===1?'#aafcffb3':pearl,1.3)
}
function wreck(c,rand){
 c.save();c.rotate(-.29);
 mist(c,25,-20,172,'#ffb258',.65);
 for(let i=0;i<240;i++){
  const a=rand()*T,r=105+rand()**2*240,x=cos(a)*r,y=sin(a)*r*.69;
  const s=rand()**4*12+1;
  path(c,[[x,y],[x+s,y-s*.45],[x+.75*s,y+s*.5],[x-.2*s,y+s]],'#101723');
  path(c,[[x,y],[x+s,y-s*.45],[x+.23*s,y+.26*s]],i%2?'#da8657':'#618a98')
 }
 for(let j=0;j<3;j++){
  c.save();c.translate(j*117-128,0);c.rotate(-.09+j*.12);c.scale(1-.17*j,1-.17*j);
  for(let i=0;i<47;i++){
   if((i+j*7)%29<3||rand()<.11)continue;
   const a=i/47*T,b=a+.123;
   for(const [r,m] of [[126,'#32262b'],[117,'#0e1e2d'],[104,'#cc8155']]){
    orbit(c,0,0,r*.5,r,m,9,a,b);
    orbit(c,0,0,r*.5,r,i%6===0?amber:'#83acb1',1.25,a,b)
   }
   if(i%3===0)glint(c,56*cos(a),106*sin(a),1.2,i%5?amber:ice)
  }
  c.restore()
 }
 c.restore()
}
function gardens(c,rand){
 c.save();c.rotate(-.325);
 for(const fore of [false,true]){
  const a=fore?0:PI;
  for(let j=0;j<100;j++){
   const r=156+rand()*128;
   if(r>221&&r<239)continue;
   orbit(c,0,0,r,.222*r,(j%4?'#b8ffd8':'#fff4bf')+(r<196?'53':'36'),rand()*1.8+.28,a,a+PI)
  }
  if(!fore)sphere(c,0,0,115,1)
 }
 c.restore();
 glint(c,-88,-72,5.6,ice)
}
function city(c,rand){
 c.save();c.rotate(-.073);
 for(let j=0;j<3;j++){
  const R=250-j*58,B=R*.26,Y=58-j*20;
  for(const front of [false,true]){
   const a=front?0:PI;
   for(let h=0;h<9;h++)orbit(c,0,Y+h,R,B,h===1||h===8?amber:'#1c2a36',2,a,a+PI);
   for(let i=0;i<148;i++){
    const t=a+PI*(i/148),x=cos(t)*R,y=Y+sin(t)*B;
    const h=(8+rand()**4*78)*(1.23-abs(x)/R*.69)*(front?.59:1.04),w=rand()*5+2;
    c.fillStyle='#061627';c.fillRect(x,y-h,w,h);
    c.fillStyle=i%4?'#728586':'#ffe19f';c.fillRect(x,y-h,1,h);c.fillRect(x,y-h,w,1);
    c.fillStyle=i%2?amber:ice;
    for(let b=2;b<h;b+=3)if(rand()>.36)c.fillRect(x+2,y-b,w*.56,.86)
   }
  }
 }
 c.restore();
 for(let i=0;i<30;i++){
  let a=i/30*T,x=cos(a)*88,y=31+sin(a)*15;
  path(c,[[x,y],[x*.75,y-42],[x*.44,y-48],[0,-112],[x*.56,y-42],[x*1.25,y]],'#0b1c2c');
  path(c,[[x,y],[x*.75,y-42],[x*.44,y-48],[0,-112]],i%2?'#82d5d9':'#ffd78b',1.1)
 }
 for(let i=0;i<6;i++)orbit(c,0,32+i*2,94,13,i%2?amber:'#0a172a',2);
 c.fillStyle=ice;c.fillRect(-.7,-168,1.4,64);glint(c,0,-109,6,ice)
}
function fracture(c,rand){
 function crack(x,y,end,height,width,recursion){
  const pts=[];
  for(let i=0;i<=36;i++){
   const t=i/36,amp=sin(t*PI)*width;
   const a=mix(x,end,t)+(rand()-.5)*amp*5,b=mix(y,height,t)+(rand()-.5)*amp*4;
   pts.push([a,b]);
   if(recursion&&i%7===3)crack(a,b,a+(rand()-.5)*width*71,b+(rand()-.5)*width*42,width*.35,recursion-1)
  }
  for(const [col,scale] of [['#9648ff18',11],['#cd74ff24',6],['#7188ff44',3],['#fdb5fe87',1.3],['#fff5ff',.4]])path(c,pts,col,scale*width)
 }
 for(let i=0;i<210;i++){
  const x=rand()*720-360,y=rand()*360-180,s=rand()**3*44+2;
  const points=[[x,y],[x+s*.22,y+s*.32],[x+.7*s,y-s*.63],[x,y]];
  path(c,points,'#03081bd4');path(c,points,x>0?'#99bfff80':'#f999ff9a',.6)
 }
 c.lineJoin='round';crack(-112,178,101,-180,6.8,2);
 mist(c,0,0,95,'#bb89ff',.8);glint(c,0,0,10,pearl)
}
function astrolabe(c){
 mist(c,0,0,195,'#c27b47',.55);
 c.save();
 dot(c,0,0,138,'#031e24b0');
 for(let i=0;i<180;i++){
  c.rotate(T/180);const m=!(i%15),h=m?24:i%5?6:14;
  c.fillStyle=m?pearl:amber;c.fillRect(-.5,118,1,h);
  if(m){
   path(c,[[0,115],[-5,98],[0,86],[5,98],[0,115]],amber,1);
   c.save();c.translate(0,102);dot(c,0,0,2,ice);c.restore()
  }
 }
 for(const r of [36,42,71,79,115,118,135,138])orbit(c,0,0,r,r,r%2?'#fdc778':'#cf8042',r===135?3:1.1);
 for(let i=0;i<8;i++){
  c.rotate(T/8);orbit(c,0,-33,31,37,'#d7bd77',.78);
  const p=[[0,-123],[17,-41],[0,-71],[-17,-41],[0,-123]];
  path(c,p,'#133c3d');path(c,p,amber,1);
  path(c,[[0,-123],[0,-71],[-17,-41]],'#fbeaa7ae')
 }
 c.restore();
 for(const x of [-1,1]){
  for(let i=0;i<3;i++)orbit(c,x*216,0,64+i*6,64+i*6,'#e1b67187',1);
  for(let i=0;i<60;i++){
   const a=T*i/60;dot(c,x*216+cos(a)*64,sin(a)*64,i%5?.7:2,amber)
  }
  dot(c,x*216,0,29,'#01222c');orbit(c,x*216,0,29,29,ice);
  for(const off of [-1,1])path(c,[[x*216,off*76],[x*310,off*76],[x*360,off*13]],'#f6bd6696',1)
 }
}
function twins(c,rand){
 c.save();c.rotate(-.195);
 for(let j=0;j<540;j++){
  const s=rand()*2-1;
  c.beginPath();c.moveTo(-137,0);
  c.bezierCurveTo(-88,s*181,74,-s*132,129,0);
  c.strokeStyle=j%4?'#ffd3ac14':'#9afaff29';c.lineWidth=rand();c.stroke()
 }
 sphere(c,-135,0,81,2);sphere(c,127,0,57,3);c.restore()
}
const whale=[[-285,7],[-235,-37],[-130,-53],[-54,-91],[38,-109],[129,-92],[211,-31],[236,29],[196,68],[99,79],[10,56],[-45,100],[-116,116],[-68,49],[-181,13],[-230,-22],[-306,52],[-272,-23],[-285,-95],[-240,-71],[-235,-37]];
const strands=[[2,10,4,9,6],[1,14,2,13,10],[3,10,5,8,6],[6,9,7],[9,8],[12,10],[16,1],[17,19],[18,1]];
function stars(c,rand,links){
 c.save();c.rotate(.068);
 const q=whale.map((p,i)=>i);
 for(const chain of [q,...strands]){
  const pts=chain.map(i=>whale[i]);path(c,pts,q===chain?'#c5fbff':'#a1ebff84',q===chain?1.38:.82);
  for(let j=1;j<pts.length;j++){
   const [x,y]=pts[j-1],[a,b]=pts[j];links.push([x,y,a,b]);
   for(let i=0;i<98;i++){
    const t=rand(),r=(rand()-.5)*26;
    c.fillStyle=i%3?'#97e6ff6c':'#d7f0ff95';
    c.fillRect(mix(x,a,t)+r,mix(y,b,t)+(rand()-.5)*10,rand()*1.7,1)
   }
  }
 }
 for(let i=0;i<whale.length;i++)glint(c,...whale[i],1.6+(i%4)*.58,i%3?ice:amber);
 glint(c,157,-22,5,amber);
 c.restore()
}
function aperture(c,rand){
 c.save();c.rotate(-.064);
 for(let i=0;i<960;i++){
  const y=rand()*2-1,a=rand(),height=sin(a*PI),x=a*660-330;
  const peak=Math.sign(y)*height*(119+cos(4*a)*18+abs(y)*18);
  const b=rand()**2*93;
  const gr=c.createLinearGradient(x,peak,x,peak+Math.sign(y)*(b+3));
  gr.addColorStop(0,i%3?'#b4ffe58c':'#da86ff77');gr.addColorStop(1,'#44cfaf00');
  path(c,[[x,peak],[x+.38*b,peak+Math.sign(y)*(b+3)]],gr,1+rand()*2.2)
 }
 for(const sign of [-1,1])for(let i=0;i<110;i++){
  const a=rand()*182+48;c.beginPath();c.moveTo(-338,0);
  c.bezierCurveTo(-183,-sign*a,168,-sign*a*.78,338,0);c.lineWidth=rand()*1.16;
  c.strokeStyle=i%3?'#67ffd838':'#e48cff45';c.stroke()
 }
 dot(c,0,0,101,'#022a3d');
 for(let i=0;i<2500;i++){
  const a=rand()*T,d=rand(),r=46+rand()*15,end=r+rand()*54;
  c.strokeStyle=i%3?'#76fcebc9':'#eee7fff2';c.globalAlpha=d*.76;
  c.beginPath();c.moveTo(r*cos(a),r*sin(a));c.lineTo(end*cos(a+.068),end*sin(a+.068));
  c.lineWidth=.2+rand()*1.25;c.stroke()
 }
 c.globalAlpha=1;
 dot(c,0,0,49,'#030917');orbit(c,0,0,49,49,pearl,2);
 for(let i=0;i<160;i++)dot(c,rand()*54-26,rand()*60-30,rand(),ice);
 glint(c,-34,-38,7,pearl);c.restore()
}
function build(w,h,d,k,u){
 const rand=seed(k*193431),c=surface(Math.ceil(d*w),Math.ceil(d*h)),links=[];
 c.scale(d,d);sky(c,w,h,k,u);
 for(let i=0;i<min(2900,w*h/74);i++){
  const a=rand()*w,b=rand()*h;
  if(k===11&&Math.hypot(a-w*.5,b-h*.5)<u*75)continue;
  c.globalAlpha=.16+rand()*.72;
  if(i%79===0)glint(c,a,b,.6+rand()**3*1.4,i%2?ice:pearl);
  else{c.fillStyle=i%4?'#f3ffff':amber;c.fillRect(a,b,.36+rand()**5,1.05)}
 }
 c.globalAlpha=1;c.translate(w/2,h*.48);c.scale(u,u);
 switch(k){
 case 9:wreck(c,rand);break;
 case 10:gardens(c,rand);break;
 case 12:city(c,rand);break;
 case 13:fracture(c,rand);break;
 case 14:astrolabe(c);break;
 case 15:twins(c,rand);break;
 case 16:stars(c,rand,links);break;
 case 17:aperture(c,rand);break
 }
 return {image:c.canvas,w,h,k,d,links}
}
let cache;
window.paintHorizon=function(c,w,h,t,k=9,p=0,pulse=0,image,units=[]){
 if(!(w>0&&h>0))return;
 k=max(9,min(17,k|0));p=clip(p);pulse=clip(pulse);
 const d=min(2,max(1,c.getTransform?.().a||1)),u=min(h,w*.55)/320;
 if(!cache||cache.w!==w||cache.h!==h||cache.d!==d||cache.k!==k)cache=build(w,h,d,k,u);
 c.save();c.beginPath();c.rect(0,0,w,h);c.clip();c.drawImage(cache.image,0,0,w,h);
 c.translate(w*.5,h*(k===11?.5:.48));c.scale(u,u);
 c.globalCompositeOperation='lighter';
 const count=Array.isArray(units)?units.reduce((a,b)=>a+b,0):0;
 const n=6+floor(13*p+min(5,sqrt(count)*.33));
 if(k===9||k===12){
  for(let i=0;i<n;i++){
   const a=(i*.618+t*.061)%1,x=(a-.5)*745,y=67*sin(4*a+i)-i*3+33;
   const col=i%3?ice:amber;path(c,[[x-28,y-7*cos(4*a+i)],[x,y]],col+'97',1.2);glint(c,x,y,1.45,col)
  }
 }else if(k===10){
  c.rotate(-.325);
  for(let i=0;i<n;i++){
   const a=t*.22+i*3.861,r=183+i%6*13;
   if(sin(a)<0&&abs(cos(a))*r<116)continue;
   glint(c,cos(a)*r,sin(a)*r*.222,1.44,i%4?ice:amber)
  }
 }else if(k===11){
  c.rotate(-.16);
  for(let i=0;i<n*3;i++){
   const a=i*2.37+t*(.57+i%7*.1),r=77+i%13*16;
   if(sin(a)<0&&abs(cos(a))*r<61)continue;
   orbit(c,0,0,r,r*.084,'#ff8b563e',1.6,a-.65,a);dot(c,r*cos(a),r*sin(a)*.084,1.2,pearl)
  }
 }else if(k===13){
  for(let i=0;i<n;i++){
   const a=(i*.65+t*.126)%1,x=(a-.5)*213+sin(i)*52,y=(.5-a)*360;
   glint(c,x,y,2*sin(a*PI),i%2?pink:ice)
  }
 }else if(k===14){
  for(let i=0;i<3;i++){
   c.save();c.rotate(t*[.12,-.33,1][i]+2.11*i);const L=74+27*i;
   path(c,[[-6,0],[0,-L],[6,0],[0,8]],i===2?ice:amber);glint(c,0,-L,2.4,pearl);c.restore()
  }
  for(const j of [-1,1])glint(c,j*(216+62*cos(t*.44)),62*sin(t*.44),2.65,ice);
  glint(c,0,0,5+p*3,amber)
 }else if(k===15){
  c.rotate(-.195);
  for(let i=0;i<n;i++){
   const a=(t*.16+i*.618)%1,x=(a-.5)*160,y=36*sin(a*T)*cos(i);
   glint(c,x,y,1.9*sin(a*PI),i%2?ice:amber)
  }
 }else if(k===16){
  c.rotate(.068);
  cache.links.forEach(([x,y,a,b],i)=>{
   const u=(i*.67+t*.22)%1;
   glint(c,mix(x,a,u),mix(y,b,u),1.1+.44*p,i%3?ice:amber)
  })
 }else{
  c.rotate(-.064);
  for(let i=0;i<n*2;i++){
   const a=i*2.431+t*(i%2?.18:-.1),r=49+(i*19+13*t)%51;
   glint(c,cos(a)*r,sin(a)*r,1.17+.28*sin(a),i%4?ice:pink)
  }
  glint(c,0,0,2+p*4+sin(t)*.5,amber)
 }
 if(pulse>.008){
  c.globalAlpha=pulse*.8;orbit(c,0,0,28+(1-pulse)*161,28+(1-pulse)*161,pearl,1.6);
  mist(c,0,0,186,amber,.42)
 }
 c.restore()
};
})();
