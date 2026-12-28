'use strict';
// An analytic light terminator over fractal clouds. Paint the full surface once
// per destination. Only the near particles and the flight path move each frame.
window.paintVoyage=(()=>{
 let back,last,lights
 const tau=2*Math.PI
 function create(w,h,seed){
  const c=document.createElement('canvas'),d=Math.min(2,1180/w)
  c.width=w*d;c.height=h*d
  const g=c.getContext('2d');g.scale(d,d)
  let a=seed
  const rnd=()=>((a=(Math.imul(1664525,a)+1013904223)>>>0)/4294967296)
  const hue=[168,204,258,23,350,181,224,43][seed%8],r=Math.min(w*.32,h*.346),x=w*.54,y=h*.477
  function spot(x,y,r,b,inner,outer){
   const f=g.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,inner);f.addColorStop(1,outer)
   g.fillStyle=f;g.beginPath();g.ellipse(x,y,r,b,0,0,tau);g.fill()
  }
  g.fillStyle='#030915';g.fillRect(0,0,w,h)
  spot(x,y,h*.66,h*.66,'hsl('+hue+',65%,26%)','transparent')
  g.globalCompositeOperation='lighter'
  for(let i=0;i<320;i++){
   const k=rnd(),b=w*(.04+rnd()*.14)
   spot(k*w,h*(.78-k*.56+.15*Math.sin(k*7)+(rnd()-.5)*.24),b,b,'hsla('+(hue+45*rnd())+',85%,60%,.025)','transparent')
  }
  for(let i=0;i<1130;i++){
   g.fillStyle='rgba(223,245,255,'+(.15+rnd()*.65)+')';const b=.3+rnd()**6*1.65
   g.fillRect(rnd()*w,rnd()*h,b,b)
  }
  g.globalCompositeOperation='source-over'
  const angle=-.5+rnd()*.22
  function rings(front){
   g.save();g.translate(x,y);g.rotate(angle);g.scale(1,.245)
   for(let j=0;j<175;j++){
    const k=1.27+j*.0055
    if((k>1.56&&k<1.6)||(k>1.92&&k<2.1))continue
    g.beginPath();g.arc(0,0,r*k,front?0:Math.PI,front?Math.PI:tau)
    g.lineWidth=r*(j%20?.0055:.014)
    g.strokeStyle='hsla('+(k<1.65?37:hue)+',78%,81%,'+(.03+rnd()*.51)+')';g.stroke()
   }
   g.restore()
  }
  rings(false)
  const table=Array.from({length:65536},rnd)
  function noise(x,y){
   const a=Math.floor(x),b=Math.floor(y),p=x-a,q=y-b,u=p*p*(3-2*p),v=q*q*(3-2*q),i=a+256*b
   return (1-v)*(table[i&65535]*(1-u)+table[i+1&65535]*u)+v*(table[i+256&65535]*(1-u)+table[i+257&65535]*u)
  }
  const ball=document.createElement('canvas'),n=ball.width=ball.height=Math.ceil(r*d*2)
  const b=ball.getContext('2d'),im=b.createImageData(n,n),color=key=>[0,1,2].map(i=>.57+.43*Math.cos(tau*(key/360-i/3)))
  const rgb=color(hue),ash=color(hue+42),stripes=seed%3===0
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   const u=(i+.5)*2/n-1,v=(j+.5)*2/n-1,z2=1-u*u-v*v
   if(z2<0)continue
   const z=Math.sqrt(z2),light=(-.62*u-.68*v+.27*z),m=Math.max(0,light)**.78
   const X=3*u+.8*z,Y=3*v+u*1.1,t=noise(X,Y)*1.3
   let f=0,k=.55
   for(let p=1;p<90;p*=2){f+=noise((X+t*.74)*p,(Y+z*.51+t*.43)*p*(stripes?3:1))*k;k*=.53}
   const rim=(1-z)**3.6,glow=(1-z)**1.5
   const city=f>.58&&f<.63&&rnd()>.81&&light<0?rnd()**3*1.3:0
   const surf=clamp((f-.44)*4,0,1),cloud=clamp((f-.65)*8,0,1)
   const o=(j*n+i)*4
   for(let h=0;h<3;h++){
    im.data[o+h]=[3,9,20][h]+255*(m*(.26*ash[h]+.68*rgb[h]*surf+.53*cloud)+rim*(.17+.8*m)+glow*rgb[h]*(.12+m)+city*[1,.6,.21][h])
   }
   im.data[o+3]=255
  }
  b.putImageData(im,0,0);g.drawImage(ball,x-r,y-r,2*r,2*r)
  rings(true)
  g.globalCompositeOperation='lighter'
  const sx=x-r*.74,sy=y-r*.67
  spot(sx,sy,r*.7,r*.7,'#ffe5b870','transparent')
  spot(sx,sy,r*.23,r*.23,'#fff2cb','transparent')
  g.save();g.translate(sx,sy);g.scale(1,.017);spot(0,0,r,r,'#ffd9a8','transparent');g.restore()
  g.globalCompositeOperation='source-over'
  for(let i=0;i<3;i++){
   const px=w*[.18,.81,.76][i],py=h*[.38,.22,.79][i],b=r*[.11,.066,.135][i]
   const f=g.createRadialGradient(px-.6*b,py-.61*b,0,px,py,b)
   f.addColorStop(0,'#ffecc5');f.addColorStop(.15,'#97765e');f.addColorStop(.44,'#16182a');f.addColorStop(1,'#040615')
   g.fillStyle=f;g.beginPath();g.arc(px,py,b,0,tau);g.fill()
  }
  lights=Array.from({length:60},()=>[rnd()*w,rnd()*h,rnd()*2,rnd()*tau])
  return c
 }
 return function(ctx,w,h,time,v,pulse){
  const seed=v.job?.r.seed??v.prize?.seed??v.path,key=[w,h,seed].join(':')
  if(last!==key){back=create(w,h,seed);last=key}
  ctx.drawImage(back,0,0,w,h);ctx.save();ctx.globalCompositeOperation='lighter'
  for(const [x,y,r,p] of lights){
   ctx.globalAlpha=.48+.45*Math.sin(time+p);ctx.fillStyle='#ffe2a8'
   ctx.beginPath();ctx.arc((x+w+time*.95*r)%w,y,r*.84,0,tau);ctx.fill()
  }
  ctx.globalAlpha=1
  const nodes=Array.from({length:8},(_,i)=>[w*(.09+i*.116),h*(.78-Math.sin(i*.88)*.068-.057*i)])
  ctx.lineWidth=.85;ctx.strokeStyle='#e6edff7a';ctx.setLineDash([3,5]);ctx.lineDashOffset=-time*5
  ctx.beginPath();nodes.forEach(([x,y])=>ctx.lineTo(x,y));ctx.stroke();ctx.setLineDash([])
  ctx.globalCompositeOperation='source-over'
  nodes.forEach(([x,y],i)=>{
   const current=!v.ritual&&i===v.n%8
   ctx.beginPath();ctx.arc(x,y,current?5:3,0,tau)
   ctx.fillStyle=current?'#fff5b4':v.board[i]?'#82ffdc':'#02101b';ctx.fill()
   ctx.strokeStyle=current?'#ffd285':'#c3d6e0';ctx.stroke()
   if(current){ctx.beginPath();ctx.arc(x,y,11+Math.sin(time*2)*2+pulse*5,0,tau);ctx.stroke()}
  })
  ctx.restore()
 }
})()
