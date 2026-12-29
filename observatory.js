/* The optical engine and the cities of Rive. Local coordinates, +Y up.
   One unit at the planetary level spans twelve units in the lighthouse. */
window.ObservatoryModels=(()=>{
 'use strict'
 const {sin,cos,PI,min,max,floor}=Math,turn=2*PI
 const ivory='#f3dfb2',steel='#5b839c',hull='#2a4862',dark='#132638',solar='#22529a',brass='#dc9743',copper='#a75526',gold='#ffd379',ice='#6ee7ff',white='#fffcde',red='#ff703b',mint='#8effad',purple='#c5a1ff'
 const tint=[gold,red,purple,mint]
 const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]]
 const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]
 const y=h=>[0,h,0],rad=(a,r,h=0)=>[cos(a)*r,h,sin(a)*r]
 const zero=[0,0,0]
 const bit=(seed,n)=>{let x=Math.imul(seed+Math.imul(n,0x2965d41),0x7feb352d);x=Math.imul(x^x>>>15,0x846ca68b);return ((x^x>>>16)>>>0)/4294967296}
 const frame=(base,pitch,yaw)=>{
  const u=cos(yaw),v=sin(yaw),a=cos(pitch),b=sin(pitch)
  return (x,y,z)=>[base[0]+u*x+v*(a*z+b*y),base[1]+a*y-b*z,base[2]-v*x+u*(a*z+b*y)]
 }
 // One transform for geometry, annotations and interaction volumes. The
 // lantern is closest at ignition, then the extending panels need more room.
 function beacon(A,s,t,seed,path,accent){
  const p=s.phase,heat=s.heat*.01,grain=s.total>0,busy=p>=1
  const scale=1.38-.24*min(1,s.counts[0]/12)
  const w=v=>[v[0]*scale,v[1]*scale,v[2]*scale]
  const box=(v,size,c,r=zero,e=0)=>A.box(w(v),w(size),c,r,e)
  const rod=(a,b,r,c,e=0)=>A.rod(w(a),w(b),scale*r,c,e)
  const ring=(v,r,b,c,rot,e=0)=>A.ring(w(v),scale*r,scale*b,c,rot,e)
  const sphere=(v,r,c,e=0)=>A.sphere(w(v),r*scale,c,e)
  const point=(v,r,c,e=1)=>A.point(w(v),r*scale,c,e)
  const glow=(v,r,c,e=1)=>A.glow(w(v),r*scale,c,e)
  const line=(a,b,c,e=1)=>A.line(w(a),w(b),c,e)
  const pick=(v,r,key,title,detail)=>{
   if(A.pick)A.pick(w(v),scale*r,key,title,detail)
   else if(busy)A.label(w(v),title,detail)
  }
  const spark=s.vent>0?ice:heat>.55?red:gold
  const spin=t*(.16+(s.tech.length*.006)),sweep=.87*t-.29
  const burst=grain?max(0,1-(s.since||0)*1.8):0
  const light=(pos,r,c)=>{sphere(pos,r,c,1);point(pos,r*4.5,c,.75)}
  const plate=(h,r,d,c,e=0)=>rod(y(h-d*.5),y(h+d*.5),r,c,e)
  const tor=(h,r,d,c,e=0)=>ring(y(h),r,d,c,zero,e)
  // The brass astrolabe is bolted to the back of the lantern. Its pointers
  // advance around a graduated, geared track as the generator turns.
  const base=[-.184,-.138,-.46],pitch=1.31+.048*sin(t*.17),yaw=.38
  const arch=frame(base,pitch,yaw),rot=[pitch,yaw,0]
  const dial=(a,r,h=0)=>arch(r*cos(a),h,r*sin(a))
  const orbit=.90
  ring(base,orbit,.023,dark,rot)
  ring(arch(0,.022,0),orbit,.011,brass,rot,.16)
  ring(base,orbit+.038,.004,ivory,rot,.21)
  ring(base,orbit-.066,.004,brass,rot,.25)
  ring(arch(0,-.076,0),orbit+.098,.004,spark,rot,.58)
  for(let i=0;i<96;i++){
   const a=turn*i/96-.14*t,major=i%8===0
   if(major){
    rod(dial(a,.819,.023),dial(a,.964,.023),.009,brass)
    rod(dial(a,.873,.023),dial(a,.899,.038),.017,ivory)
    light(dial(a,.973,.024),.011,i%3?accent:white)
   }else line(dial(a,i%2?.859:.837,.022),dial(a,.892,.022),ivory,i%2?.44:.75)
  }
  for(let i=0;i<3;i++){
   const a=.23*t+turn*i/3
   for(let j=0;j<20;j++){
    const b=a+j*.041
    rod(dial(b,.77,.024),dial(b+.041,.77,.024),.007,j%5?brass:ivory,.18)
    point(dial(b,.807,.032),.013,spark,.35+j*.032)
   }
   rod(dial(a,.77,.024),dial(a,.90,.024),.012,steel)
   const tip=dial(a,.77,.026)
   sphere(tip,.029,brass)
   light(dial(a,.77,.054),.016,accent)
   glow(tip,.16,accent,.58)
  }
  for(const sign of [-1,1]){
   for(const h of [-1,1]){
    const arm=arch(sign*.57,0,h*.57),elbow=arch(sign*.365,.054,h*.409)
    rod(arm,elbow,.019,steel)
    rod(elbow,[sign*.17,h*-.264,-.119],.012,brass)
    sphere(elbow,.028,brass)
   }
  }
  // A transfer station moves slowly along the fine outer rail.
  if(p>=3){
   const a=PI+.68+.22*sin(t*.071),v=dial(a,.997,-.076)
   sphere(v,.077,dark)
   ring(v,.101,.006,brass,rot,.2)
   for(const sign of [-1,1]){
    const q=dial(a+sign*.144,.997,-.076)
    rod(v,q,.011,ivory)
    box(q,[.084,.18,.029],solar,[0,yaw,sign*.15],.32)
   }
   light(dial(a,.997,0),.026,gold)
   glow(v,.27,spark,.7)
   pick(v,.133,'buy-3','Centrale',s.counts[3]+' en service')
  }
  // Radial wake of a captured pulse. Points and arcs lie in the same
  // inclined plane as the hands of the instrument.
  if(burst>0){
   for(let i=0;i<90;i++){
    const a=turn*i/90,r=.19+(1-burst)*1.15
    line(dial(a,r,.53),dial(a+turn/90,r,.53),spark,burst)
    point(dial(a,r,.53),.074,spark,burst*.42)
   }
  }
  for(let i=0;i<124;i++){
   const a=bit(seed,i)*turn+t*.032+(i%6)*.031*t
   const r=.33+bit(seed,121+i)*1.01
   const v=dial(a,r,.52+sin(i*4.1+t*.18)*.56)
   point(v,.009+.019*bit(seed,260+i),i%4?gold:ice,.33+.19*sin(i+t*2))
  }
  // Biconvex stepped Fresnel lens, core and two insulated collars.
  plate(0,.044,.39,white,1)
  sphere(zero,.126+.009*sin(2*t),white,1)
  glow(zero,.88,spark,.52+.1*sin(t*3))
  glow(rad(1.16,.19),.53+.38*burst,spark,.65+.21*burst)
  point(rad(1.16,.185),.14+.09*burst,white,.78)
  for(let i=-5;i<=5;i++){
   const h=i*.029,r=.17-.0026*i*i
   tor(h,r,.009,i%2?spark:white,.95)
   if(i%2===0)tor(h+.011,r+.005,.0028,brass,.55)
  }
  for(const sign of [-1,1]){
   plate(.20*sign,.211,.041,hull)
   plate(.173*sign,.169,.02,copper)
   tor(.168*sign,.15,.008,white,.9)
   tor(.184*sign,.222,.012,brass)
   tor(.209*sign,.224,.005,accent,1)
   tor(.226*sign,.228,.015,ivory)
  }
  for(let i=0;i<8;i++){
   const a=turn*i/8+spin
   const c=rad(a,.216)
   rod(add(c,y(-.18)),add(c,y(.18)),.009,brass)
   for(const sign of [-1,1]){
    rod(rad(a,.216,.13*sign),rad(a,.216,.191*sign),.017,steel)
    box(rad(a,.234,.204*sign),[.039,.056,.058],brass,[0,-a,0])
    point(rad(a,.259,.2*sign),.019,white,.9)
   }
  }
  // Opposed rotating beams. No opaque cone blocking the far side of the glass.
  for(const sign of [-1,1]){
   const a=sweep+(sign<0?PI:0),v=rad(a,.19)
   glow(v,.29,white,.87)
   for(let j=-2;j<=2;j++)line(v,rad(a+j*.025,1.77,j*.05),spark,j===0?.94:.19)
   for(let j=0;j<44;j++){
    const u=(j/44+t*.65)%1
    const q=rad(a,.192+u*1.58)
    point(q,.057+.168*u,spark,(.42+burst*.35)*(1-u))
    point(add(q,y(.13*u*sin(j*9))),.016,spark,.82*(1-u))
    if(j%2===0)glow(q,.27+.16*u,spark,.22*(1-u))
   }
  }
  // Brass lantern roof, ribbed eaves, crown and radio mast.
  plate(.26,.177,.067,dark)
  for(let i=0;i<7;i++)plate(.251+i*.021,.249-i*.027,.0215,i===0||i===6?brass:hull)
  for(let i=0;i<12;i++){
   const a=turn*i/12
   rod(rad(a,.247,.257),rad(a,.08,.381),.008,brass)
   if(i%2===0)rod(rad(a,.067,.394),rad(a,.117,.444),.006,ivory)
  }
  tor(.397,.078,.01,gold,.5)
  plate(.432,.043,.09,steel)
  rod(y(.45),y(.736),.008,ivory)
  for(let i=0;i<3;i++)tor(.486+.043*i,.057-i*.011,.006,brass)
  light(y(.738),.017,red)
  glow(y(.738),.185,spark,.85)
  tor(.645,.082,.005,brass,.28)
  tor(.645,.068,.003,white,.9)
  for(let j=0;j<4;j++)rod(rad(j*PI/2+spin,.082,.645),y(.694),.004,brass)
  if(busy){
   for(let j=0;j<6;j++){
    const a=turn*j/6+spin*.6
    rod(rad(a,.045,.457),rad(a,.194,.553),.006,brass)
    rod(rad(a,.194,.553),rad(a,.183,.605),.004,steel)
    point(rad(a,.183,.606),.022,ice,.9)
   }
   tor(.55,.193,.004,accent,.7)
  }
  // Lower gearbox, rotating flywheel and ion drive.
  plate(-.298,.215,.126,hull);plate(-.308,.29,.05,dark)
  tor(-.283,.287,.009,brass);tor(-.33,.291,.009,steel)
  for(let i=0;i<24;i++){
   const a=turn*i/24-spin*.61
   box(rad(a,.284,-.313),[.035,.051,.035],i%3?steel:ivory,[0,-a,0])
   rod(rad(a,.207,-.353),rad(a,.115,-.524),.011,i%3?dark:brass)
  }
  plate(-.429,.163,.11,hull)
  plate(-.534,.109,.137,steel)
  tor(-.484,.149,.01,brass);tor(-.58,.119,.012,accent,.75)
  plate(-.603,.087,.02,ice,1)
  glow(y(-.619),.19,ice,.68)
  for(let j=0;j<50;j++){
   const v=(j/50+t*.96)%1
   point(rad(j*3.4,.066*(1-v),-.614-v*.37),.057,ice,.65*(1-v))
  }
  // Photovoltaic petals. A new pair of wings and additional cells unfold
  // as the player purchases sails and refits the array.
  const blades=p>=5?6:p>=2?4:2
  const cells=min(4,2+floor(Math.sqrt(s.counts[0]/2)))
  const azimuth=-.34+.16*sin(.12*t)
  for(let i=0;i<blades;i++){
   const a=azimuth+i*turn/blades
   const length=i%2&&blades===6?max(2,cells-1):cells
   const tilt=.64*cos(a+.34)+.15*sin(.26*t+i)
   const f=frame(y(-.305),tilt,-a),rot=[tilt,-a,0]
   rod(f(.24,0,0),f(.46+length*.172,0,0),.014,ivory)
   rod(f(.20,-.111,0),f(.468,0,0),.009,brass)
   for(const sign of [-1,1]){
    rod(f(.332,0,0),f(.412,0,.137*sign),.007,copper)
    rod(f(.412,0,.137*sign),f(.421+length*.172,0,.137*sign),.005,brass)
    for(let n=0;n<length;n++){
     const x=.498+.172*n,z=.074*sign
     box(f(x,0,z),[.161,.013,.121],!s.counts[0]?'#634128':(n+i)%2?solar:'#258eb2',rot,.17)
     for(const side of [-1,1]){
      const h=.007*side
      for(const d of [-.04,0,.04])line(f(x+d,h,z-.06),f(x+d,h,z+.06),s.counts[0]?ice:gold,.61)
      line(f(x-.08,h,z),f(x+.08,h,z),ice,.46)
     }
    }
   }
   for(let n=0;n<=length;n++)rod(f(.412+n*.172,0,-.139),f(.412+n*.172,0,.139),.004,steel)
   light(f(.46+length*.172,0,0),.01,i%2?red:ice)
   if(grain){
    for(let j=0;j<3;j++){
     const u=(j/3+.53*t)%1
     point(f(.26+(1-u)*(.19+length*.172),.014,0),.022,accent,.87)
    }
   }
   if(!i)pick(f(.47+length*.084,0,0),.205,'buy-0','Voiles',s.counts[0]+' installées')
  }
  pick(y(.024),.263,'fire','Héliographe','Chaleur '+Math.round(s.heat)+' %')
  if(busy){
   pick(y(.569),.182,'buy-1','Antenne',s.counts[1]+' relais')
   if(p>=2)pick(y(-.47),.174,'buy-2','Optique',s.counts[2]+' lentilles')
  }
  if(path>=0){
   // Different silhouettes for solar, industry, computation and life.
   for(let i=0;i<8;i++){
    const a=turn*i/8+.075*t
    const base=rad(a,.30,.286),joint=rad(a,.477,.376)
    rod(rad(a,.159,.299),base,.012,steel)
    rod(base,joint,.008,brass)
    if(path===0){
     box(joint,[.164,.018,.137],ivory,[.40,-a,0],.15)
     rod(joint,rad(a,.525,.548),.005,gold,.75)
     light(rad(a,.525,.548),.012,white)
    }else if(path===1){
     box(joint,[.157,.092,.155],hull,[0,-a,0])
     for(let q=0;q<3;q++)box(rad(a,.431+q*.047,.425),[.018,.016,.133],red,[0,-a,0],.8)
     rod(joint,rad(a,.55,.213),.012,brass)
     light(rad(a,.55,.213),.014,red)
    }else if(path===2){
     const n=rad(a+turn/8,.477,.376)
     box(joint,[.065,.065,.065],purple,[.785,-a,0],.6)
     line(joint,n,purple,.82);line(joint,rad(a+PI*.75,.477,.376),purple,.46)
     glow(joint,.082,purple,.67)
    }else{
     sphere(joint,.078,'#388d72',.2)
     ring(joint,.08,.005,brass,[.44,-a,0])
     glow(add(joint,y(.065)),.057,mint,.8)
    }
   }
   if(busy&&!A.pick)A.label(w(y(.41)),['Couronne solaire','Docks industriels','Nœuds de calcul','Biosphères'][path],'Spécialisation')
  }
  // Pulses trace inclined trajectories around the lighthouse.
  for(let i=0;i<(busy?3:2);i++){
   const radius=1.28+.47*i,r=[-.32+.53*i,0,.10-.32*i]
   const at=a=>{
    const x=radius*cos(a),z=radius*sin(a),h=-sin(r[0])*z
    return [x*cos(r[2])-h*sin(r[2]),x*sin(r[2])+h*cos(r[2]),z*cos(r[0])]
   }
   for(let j=0;j<64;j++){
    const a=(j+.06*t)*turn/64
    if(j%8!==0)line(at(a),at(a+turn/64),i===0?gold:ice,.25)
   }
   for(let n=0;n<min(5,1+floor(p/3));n++){
    const a=bit(seed,n+50*i)*turn+t*(.20-i*.05)
    light(at(a),.014,accent)
    for(let j=1;j<12;j++)point(at(a-.021*j),.018,accent,(1-j/12)*.55)
   }
  }
 }
 function rive(A,s,t,seed,path,accent){
  const {box,rod,sphere,planet,ring,point,line,glow,label}=A
  const p=s.phase,c=s.core,h=s.horizon
  const center=[-.57,-.28,-.35],radius=.86
  planet(center,radius,'#105271',seed)
  glow(center,radius*2.6,'#369bcc',.44)
  const pick=(v,r,key,title,detail)=>{
   if(A.pick)A.pick(v,r,key,title,detail)
   else label(v,title,detail)
  }
  const surface=(lat,lon,height)=>add(center,rad(lon,(radius+height)*cos(lat),(radius+height)*sin(lat)))
  // Rive's shore follows the planetary curvature. The three neighborhoods
  // have separate grids, and more lamps light up as their circuits recover.
  const neighborhoods=[[.66,1.66],[.12,.95],[-.28,1.61]]
  neighborhoods.forEach(([lat,lon],n)=>{
   const powered=p>=3&&c.restored?.[n]
   const strength=powered?1:p>=3?.62:p>=1?.36:.01
   const color=[gold,ice,mint][n]
   const a=surface(lat,lon,.002)
   const top=surface(lat,lon,.121)
   rod(a,top,.009,steel)
   sphere(top,.006,color,.93)
   point(top,.032,color,.68)
   const tangent=(ang,r,h)=>surface(lat+r*cos(ang),lon+r*sin(ang)/cos(lat),h)
   // Each district has a relay landing pad embedded in its patch of coast.
   // Concentric rings trace the current load while the circuit is charging.
   const charge=powered?1:Math.min(1,(c.charge?.[n]||0)/[36,95,165][n])
   const size=p>=3?1:.6
   for(let j=0;j<32;j++){
    const ang=j*turn/32
    const edge=(u,r)=>tangent(u,r*size,.012)
    if(j%8!==0)line(edge(ang,.151),edge(ang+turn/32,.151),color,.44)
    if(j<charge*32)line(edge(ang,.136),edge(ang+turn/32,.136),color,.88)
    if(j%4===0){
     const spire=tangent(ang,.059*size,(.044+.024*bit(seed,n*12+j))*size)
     rod(edge(ang,.059),spire,.012*size,hull)
     point(spire,.015*size,color,strength*.83)
     line(edge(ang,.059),edge(ang,.17),color,.69)
    }
   }
   if(p>=3){
    rod(a,surface(lat,lon,.053),.035,hull)
    rod(surface(lat,lon,.053),surface(lat,lon,.078),.019,ivory)
    sphere(top,.014,color,.83)
    const title=['Port','Hôpital','Atelier'][n]
    pick(surface(lat,lon,.045),.129,'core-restore-'+n,title,powered?'Réseau rétabli':'Charge '+floor(100*charge)+' %')
   }
   for(let j=0;j<90;j++){
    const row=(j%6)-3,z=floor(j/6)-7
    const l=lat+row*.012+.022*sin(z*.5)+bit(seed,j)*.004
    const k=lon+z*.019
    const b=surface(l,k,.004)
    point(b,.006+bit(seed,j+114)*.008,color,strength*(.26+bit(seed,j*6)*.66))
    if(p>=3&&j%10===n){
     const u=surface(l,k,.009+bit(seed+12,j)*(.007+c.power[n]*.002))
     rod(b,u,.005,hull)
     point(u,.009,color,.4+strength*.48)
    }
   }
   if(powered)glow(surface(lat,lon,.036),.24,color,.58)
   if(n===0&&p>=1&&p<3)label(top,'Rive','Tour sud')
   if(p>=3){
    const [lat2,lon2]=neighborhoods[(n+1)%3]
    const route=u=>surface(lat+(lat2-lat)*u,lon+(lon2-lon)*u,.10+.088*sin(PI*u))
    for(let k=0;k<22;k++)line(route(k/22),route((k+1)/22),color,powered?.71:.31)
    for(let k=0;k<2;k++){
     const u=(t*(.13+.023*c.power[n])+k*.5)%1
     point(route(u),.028,color,.92)
     for(let q=1;q<=5;q++)point(route(max(0,u-q*.016)),.019,color,(6-q)*.09)
    }
   }
  })
  // Distant settlements on the night side.
  for(let i=0;i<12;i++){
   const lon=bit(seed,790+i)*turn,lat=bit(seed,820+i)*2-1
   for(let j=0;j<18;j++){
    const q=surface(lat+sin(j*3.1+i)*.037,lon+.015*j,.005)
    point(q,.008+bit(seed+55,i*18+j)*.005,ivory,p>=3?.83:.09)
   }
  }
  // Orbital tracks, animated telemetry and lit relay satellites.
  const activeRoutes=s.routes.map((opened,i)=>opened?i:-1).filter(i=>i>=0)
  const routeCount=activeRoutes.length
  for(let n=0;n<3;n++){
   const r=.974+.195*n
   const orbit=frame(center,.32+n*.50,.36+n*2.7)
   const at=a=>orbit(r*cos(a),0,r*sin(a))
   for(let j=0;j<68;j++)line(at(turn*j/68),at(turn*(j+1)/68),n===1?gold:ice,.24)
   for(let i=0;i<2+(n===0?routeCount:0);i++){
    const a=turn*i/(2+(n===0?routeCount:0))+t*(.078+.033*n)
    const b=at(a)
    const lit=i<2||c.nodes[activeRoutes[i-2]]>0
    const color=i<2?ice:gold
    sphere(b,.018,ivory,.32)
    rod(at(a-.047),at(a+.047),.005,brass)
    for(const sign of [-1,1]){
     box(at(a+.035*sign),[.022,.052,.016],solar,[0,-a,0],.34)
     point(at(a+.055*sign),.012,ice,.77)
    }
    if(lit){
     point(b,.053,color,.84)
     for(let j=1;j<=7;j++)point(at(a-.011*j),.014,color,(8-j)*.08)
    }
   }
  }
  // The actual 5x5 site grids, including empty berths. Rows run from back
  // to front, the same direction as in the placement view.
  function city(anchor,pitch,yaw,size,id){
   const f=frame(anchor,pitch,yaw)
   const pos=(x,y,z)=>f(size*x,size*y,size*z),rotation=[pitch,yaw,0]
   const building=(x,y,z,w,h,d,color,e=0)=>box(pos(x,y,z),[w*size,h*size,d*size],color,rotation,e)
   const disc=(x,z,a,b,w,color,e=0)=>rod(pos(x,a,z),pos(x,b,z),size*w,color,e)
   const hoop=(x,h,z,r,d,col,e=0)=>ring(pos(x,h,z),r*size,d*size,col,rotation,e)
   const sites=h.sites[id],tiles=sites.filter(k=>k!==0&&k!==6).length
   const colors=[hull,ice,mint,red,purple,gold,accent]
   building(0,-.038,0,.633,.044,.633,hull)
   building(0,-.073,0,.454,.034,.454,steel)
   disc(0,0,-.19,-.091,.139,hull)
   hoop(0,-.157,0,.14,.009,ice,.87)
   hoop(0,-.042,0,.465,.009,brass)
   hoop(0,-.055,0,.477,.004,ice,.7)
   for(let i=0;i<8;i++){
    const a=turn*i/8
    rod(pos(.135*cos(a),-.16,.135*sin(a)),pos(.465*cos(a),-.042,.465*sin(a)),size*.009,steel)
    point(pos(.465*cos(a),-.027,.465*sin(a)),.021*size,white,.84)
    const pad=pos(.465*cos(a),-.05,.465*sin(a))
    box(pad,[.059*size,.052*size,.059*size],i%2?steel:brass,rotation)
    const nozzle=pos(.465*cos(a),-.101,.465*sin(a))
    rod(pad,nozzle,.017*size,dark)
    glow(nozzle,.105*size,ice,.92)
    for(let j=0;j<6;j++){
     const v=(j/6+t*1.58)%1
     point(pos(.465*cos(a),-.106-v*.088,.465*sin(a)),.021*size,ice,.81*(1-v))
    }
    const u=a+t*.32
    point(pos(.477*cos(u),-.055,.477*sin(u)),.026*size,white,.95)
   }
   for(let i=0;i<25;i++){
    const x=(i%5-2)*.124,z=(floor(i/5)-2)*.124
    const type=sites[i],lit=colors[type]
    building(x,-.009,z,.112,.017,.112,type?steel:dark)
    if(!type)continue
    if(type===1){
     disc(x,z,0,.083,.045,hull)
     hoop(x,.069,z,.045,.006,ice,.92)
     disc(x,z,.083,.099,.022,ivory)
    }else if(type===2){
     building(x,.024,z,.093,.05,.093,'#346854')
     sphere(pos(x,.045,z),size*.044,mint,.36)
     hoop(x,.056,z,.043,.004,ivory)
    }else if(type===3){
     building(x,.035,z,.097,.07,.092,copper)
     for(const side of [-1,1]){
      disc(x+side*.022,z,.068,.122,.018,dark)
      point(pos(x+side*.022,.126,z),.023*size,red,.94)
     }
    }else if(type===4){
     building(x,.074,z,.064,.148,.061,hull)
     for(let j=0;j<3;j++)building(x,.071+j*.027,z,.069,.007,.066,purple,.82)
    }else if(type===5){
     disc(x,z,0,.052,.044,brass)
     rod(pos(x,.045,z),pos(x,.137,z),size*.009,gold,.75)
     sphere(pos(x,.128,z),size*.022,white,.85)
    }else{
     disc(x,z,0,.18,.053,ivory)
     disc(x,z,.168,.26,.026,brass)
     hoop(x,.139,z,.08,.008,accent,.91)
     hoop(x,.203,z,.053,.006,ice,.82)
     glow(pos(x,.265,z),.08*size,accent,.8)
    }
    const a=pos(x,.012,z),b=pos(0,.012,0)
    if(type!==6){
     line(a,b,lit,.46)
     point(mix(a,b,(i*.13+t*.55)%1),.012*size,lit,.91)
    }
   }
   const name=id?'Cité jumelle':'Refuge'
   pick(pos(0,.041,0),.35*size,'city-'+id,name,tiles+' bâtiments')
   return pos(0,.27,0)
  }
  const main=[.84,-.12,-.23],twin=[.70,.665,-.81]
  const origin=surface(.66,1.66,.121)
  let dock=origin
  if(p>=3)dock=city(main,.562,.28,1.16,0)
  if(p>=15)city(twin,.50,.52,.84,1)
  // Shipping lanes follow raised parabolic arcs, rather than cutting through
  // the planet. Their traffic reflects actual household and fleet growth.
  function lane(a,b,height,n,col){
   const at=u=>{
    const v=mix(a,b,u)
    v[1]+=4*height*u*(1-u)
    return v
   }
   for(let j=0;j<30;j++)line(at(j/30),at((j+1)/30),col,.44)
   for(let k=0;k<n;k++){
    const u=(t*.115+k/n)%1
    const pos=at(u)
    rod(at(max(0,u-.016)),at(max(.004,u)),.009,ivory,.52)
    if(k%2===0){
     const trail=at(max(0,u-.024))
     rod(trail,pos,.012,brass,.3)
     for(const sign of [-1,1])rod(trail,add(pos,[.008,0,.022*sign]),.004,steel)
     glow(trail,.055,col,.7)
    }
    point(pos,.029,col,.9)
    for(let i=1;i<6;i++)point(at(max(0,u-.008*i)),.013,col,.16*(6-i))
   }
  }
  if(p>=1)lane(origin,zero,.145,2,gold)
  if(p>=3)lane(origin,dock,.42,min(6,1+floor(Math.log10(1+s.city))),ice)
  if(p>=15)lane(dock,twin,.112,3,accent)
  if(p>=9){
   const school=frame([.15,.84,.17],-.1,.28)
   const rot=[-.1,.28,0]
   // Ark hull, forward ring and twin engine nacelles.
   rod(school(-.263,0,0),school(.27,0,0),.035,steel)
   for(let i=0;i<7;i++){
    const x=i*.061-.185
    box(school(x,0,0),[.055,.084,.093],i%2?ivory:hull,rot,.1)
    point(school(x,.012,.05),.012,gold,.94)
   }
   ring(school(-.10,0,0),.123,.013,brass,[0,0,PI/2],.24)
   for(const sign of [-1,1]){
    rod(school(.12,0,.061*sign),school(.272,0,.061*sign),.027,ivory)
    glow(school(.276,0,.061*sign),.073,ice,.87)
   }
   label(school(-.08,.12,0),'L’Aube',c.teams.reduce((x,y)=>x+y,0)+' équipes')
   lane(dock,school(0,0,0),.145,2,accent)
  }
  // Phobos-like escort moon and its signal station.
  const m=rad(t*.038-2.67,1.72,.56)
  sphere(m,.132,steel)
  ring(m,.19,.004,brass,[.45,.31,.36],.48)
  point(add(m,y(.134)),.027,white,.93)
  if(p>=6)label(add(center,y(-.86)),'Réseau orbital',routeCount+' routes')
 }
 return (api,s,t,level)=>{
  const path=s.genes?.path??-1,accent=tint[path]||ice,seed=s.core.key
  if(level===0)beacon(api,s,t,seed,path,accent)
  else if(level===1)rive(api,s,t,seed,path,accent)
 }
})()
