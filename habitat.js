'use strict';
// The same 25 plots, electrical network and adjacency bonuses as the management grid.
window.Habitat=(()=>{
 const {sin,cos,PI}=Math,turn=2*PI
 const colors=['#637b97','#ffce68','#63efad','#ff8a59','#76dfff','#bd9aff','#fff1a7']
 const steel='#415978',brass='#deac71',ice='#9addff',hull='#172943'
 function site(a,s,t,selected,hover){
  const grid=land(s),status=settlement(s,grid)
  const {box,rod,sphere,ring,point,glow,line}=a
  const at=i=>[(i%5-2)*.411,-.135,(Math.floor(i/5)-2)*.411]
  box([0,-.32,0],[2.12,.105,2.12],hull)
  box([0,-.38,0],[1.98,.02,1.98],brass)
  ring([0,-.48,0],1.29,.013,brass,null,.35)
  for(let i=0;i<4;i++){
   const k=i*PI/2
   for(let j=0;j<20;j++){
    const u=j/20*1.98-.93
    const v=[u*cos(k)-1.068*sin(k),-.29,u*sin(k)+1.068*cos(k)]
    point(v,.03,ice);if(!(j%4))glow(v,.16,ice,.46)
   }
  }
  for(let i=0;i<25;i++){
   const [x,y,z]=at(i),type=grid[i],color=colors[type],key='plot-'+i,active=selected===key||hover===key
   const p=(u=0,v=0,w=0)=>[x+u,y+v,z+w]
   const cube=(u,v,w,dx,dy,dz,c,e=0,r=0)=>box(p(u,v,w),[dx,dy,dz],c,[0,r,0],e)
   const tower=(u,v,w,h,r,c,e=0)=>rod(p(u,v,w),p(u,v+h,w),r,c,e)
   cube(0,-.091,0,.393,.135,.393,active?ice:steel,active?.7:0)
   cube(0,-.016,0,.38,.034,.38,type?'#1f3548':'#0f2030')
   const hot=active?'#fffbd5':color
   for(const u of [-1,1])for(const w of [-1,1]){
    line(p(.108*u,.005,.174*w),p(.174*u,.005,.174*w),hot,.8)
    line(p(.174*u,.005,.108*w),p(.174*u,.005,.174*w),hot,.8)
   }
   if(type)cube(0,.01,0,.282,.025,.282,brass,.05)
   if(type===0){
    for(let n=0;n<2;n++)cube(0,.009,0,n?.064:.01,.007,n?.01:.064,hot,.6)
   }else if(type===1){
    for(const j of [-1,1]){
     tower(j*.078,.012,0,.205,.052,steel)
     for(let l=0;l<4;l++)ring(p(j*.078,.056+l*.046,0),.053,.008,color,null,.88)
     sphere(p(j*.078,.23,0),.032,color,.92)
    }
    line(p(-.08,.24),p(.08,.24),color)
   }else if(type===2){
    for(let j=-1;j<=1;j++){
     cube(0,.05,.083*j,.256,.07,.07,'#285f57')
     for(let k=-1;k<=1;k++){
      const v=p(.083*k,.101+.012*cos(t+k),.083*j)
      sphere(v,.046,k===0?'#abeb91':color,.42)
     }
    }
    for(let j=-1;j<=1;j++)ring(p(0,.04,j*.081),.13,.004,ice,[PI/2,0,0],.54)
   }else if(type===3){
    cube(0,.075,0,.24,.122,.2,steel)
    for(const j of [-1,1]){
     tower(.06*j,.136,0,.094,.037,brass)
     ring(p(.06*j,.23,0),.037,.006,color,null,1)
     for(let u=0;u<8;u++){
      const age=(t*.66+u*.125)%1
      point(p(.06*j+.028*sin(u+t),.244+age*.16,.024*cos(u+t)),.024*(1-age),color)
     }
     cube(0,.07,.102*j,.19,.03,.006,color,1)
    }
   }else if(type===4){
    for(let j=0;j<6;j++){
     cube(0,.046+j*.04,0,.18,.032,.18,j%2?steel:ice,.22,j*.18)
     cube(0,.065+j*.04,0,.16,.008,.16,color,.87,j*.18)
    }
   }else if(type===5){
    for(let j=0;j<4;j++){
     const v=j*PI/2+t*.42,o=p(.1*cos(v),.173,.1*sin(v))
     rod(o,p(0,.33),.012,color,.8);rod(o,p(0,.036),.012,color,.8)
    }
    sphere(p(0,.175),.063,color,1);glow(p(0,.175),.34,color,.9)
   }else{
    tower(0,.025,0,.28,.086,steel)
    sphere(p(0,.33),.094,color,1);glow(p(0,.33),.56,'#ffb355',.94)
    for(let j=0;j<3;j++)ring(p(0,.33),.138+j*.025,.006,brass,[t*.3+j,.2,t*.5],.68)
   }
   if(type){
    glow(p(0,.113),.36,color,.24)
    for(const j of neighbors[i])if(grid[j]&&i<j){
     const u=(t*.55+i*.32)%1,b=at(j)
     const end=[b[0],b[1]+.06,b[2]]
     line(p(0,.06),end,color,.54);point(p((b[0]-x)*u,.06,(b[2]-z)*u),.032,color)
    }
   }
   if(active)ring(p(0,.03),.17,.007,hot,null,1)
   a.pick(p(0,.024),.185,key,tiles[type][0], 'Case '+(i+1)+(status.boost[i]?' · ×'+fmt(status.boost[i]):''))
  }
 }
 // Pick points from the actual rotating supports are also the fleet's destinations.
 function station(a,s,t,paint,units,chosen){
  const sockets={},anchors=['fire','buy-0','buy-1','buy-2','buy-3']
  paint({...a,pick:(p,r,key,name,detail)=>{sockets[key]=p;a.pick(p,r,key,name,detail)}})
  const count=tenderCount(s)
  for(let i=0;i<count;i++){
   const u=s.tenders?.[i],angle=i*2.08+t*.085+.17,active=units.includes(i)
   const base=[1.11*cos(angle),.23*sin(angle*2),1.11*sin(angle)]
   const loc=k=>{
    const v=sockets[anchors[k]]
    return v?v.map((x,j)=>x+[.28*cos(angle),.18*sin(i+t*.8),.28*sin(angle)][j]):base
   }
   const end=loc(u?.target),start=loc(u?.from),f=u?clamp(1-(u.arrival-s.time)/3,0,1):1
   const xyz=q=>start.map((v,j)=>v+(end[j]-v)*q+(j===1?.59*sin(PI*q):0))
   const pos=xyz(f),col=active?'#fff097':['#83f9fc','#77ffc2','#ffba7d'][i]
   const p=(x=0,y=0,z=0)=>[pos[0]+x,pos[1]+y,pos[2]+z]
   a.box(p(),[.084,.044,.127],steel,[0,angle,0],.26)
   a.sphere(p(0,.025),.029,col,1)
   for(const j of [-1,1]){
    const v=p(j*.06*cos(angle),0,-j*.06*sin(angle))
    a.box(v,[.032,.024,.094],brass,[0,angle,0],.46)
    a.point(v,.053,col)
   }
   a.glow(p(),.23,col,.65)
   if(active)a.ring(p(0,-.04),.115,.008,col,null,.98)
   if(f<1)for(let k=0;k<18;k++){
    const v=f+(1-f)*k/18
    a.line(xyz(v),xyz(v+.036*(1-f)),col,.72)
   }
   if(f===1&&u&&sockets[anchors[u.target]])a.line(pos,sockets[anchors[u.target]],col,.56)
   a.pick(pos,.1,'unit-'+i,'Drone '+(i+1),f<1?'En transit':u?['Capture','Production','Écoute','Commerce','Forge'][u.target]:'En orbite')
  }
 }
 return {site,station}
})()
