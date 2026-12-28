/* A fixed-seed sky for each distance. The large textures, filaments and stellar
   populations are generated only on a change of scale or viewport. */
(() => {
  'use strict';
  const {min,max,sin,cos,pow,sqrt,exp,PI,abs,floor}=Math, tau=2*PI;
  const rng=n=>()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
  const gold='#ffbe64',ice='#89faff',pearl='#fffad7';
  const mix=(a,b,t)=>a+(b-a)*t;
  function layer(w,h,d=1){
    const l=typeof OffscreenCanvas==='function'?new OffscreenCanvas(Math.ceil(w*d),Math.ceil(h*d)):document.createElement('canvas');
    l.width=Math.ceil(w*d);l.height=Math.ceil(h*d);
    const c=l.getContext('2d');c.scale(d,d);return c;
  }
  function dot(c,x,y,r,tint){
    c.fillStyle=tint;c.beginPath();c.arc(x,y,r,0,tau);c.fill();
  }
  function line(c,x,y,u,v,col,d=1){
    c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=col;c.lineWidth=d;c.stroke();
  }
  function haze(c,x,y,r,col,a){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,col);g.addColorStop(.42,col+'42');g.addColorStop(1,col+'00');
    c.save();c.globalAlpha*=a;c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore();
  }
  function flare(c,x,y,r,col,a){
    c.save();c.translate(x,y);c.globalAlpha*=a;
    haze(c,0,0,r*7,col,.4);haze(c,0,0,r*2.7,col,.8);
    const g=c.createLinearGradient(-r*13,0,r*13,0);
    g.addColorStop(0,col+'00');g.addColorStop(.5,col+'aa');g.addColorStop(1,col+'00');
    c.fillStyle=g;c.fillRect(-r*13,-.45,r*26,.9);
    c.fillStyle=col;c.beginPath();
    for(let i=0;i<8;i++){
      const d=(i%2?.28:i%4?3.5:6.5)*r;
      c.lineTo(cos(i*PI/4)*d,sin(i*PI/4)*d);
    }
    c.fill();dot(c,0,0,r*.78,'#fffff8');c.restore();
  }
  const random=rng(881),grain=Float32Array.from({length:65536},random);
  function noise(x,y){
    const i=floor(x),j=floor(y);
    let u=x-i,v=y-j;u*=u*(3-2*u);v*=v*(3-2*v);
    const n=i+j*251;
    return mix(mix(grain[n&65535],grain[n+1&65535],u),mix(grain[n+251&65535],grain[n+252&65535],u),v);
  }
  function cloud(x,y){
    return noise(x,y)*.48+noise(y*2.12,x*2.07)*.27+noise(x*5,y*4)*.14+noise(y*11,x*10)*.075+noise(x*21,y*23)*.035;
  }
  function texture(c,w,h,k){
    const d=min(.78,430/w,236/h),W=Math.ceil(w*d),H=Math.ceil(h*d),l=layer(W,H);
    const im=l.createImageData(W,H),pix=im.data;
    const random=rng(121);
    for(let j=0,i=0;j<H;j++)for(let m=0;m<W;m++,i+=4){
      const x=(m-W/2)/H,y=j/H-.5;
      const a=cloud(x*2+18,y*3+80);
      const n=cloud(x*4+a,y*5+a);
      const v=y+.24*x+.32*a-.18;
      const density=exp(-6*v*v)*max(0,(a+n+.06)-.73);
      const f=k===0?.34:k===1?.60:k===8?.83:1;
      const side=min(1,max(0,x+.5));
      const blue=density*density*f*(1-.46*side);
      const rust=density*density*f*(.13+.43*side);
      let R=3+blue*30+rust*180,G=8+blue*98+rust*64,B=14+blue*133+rust*9;
      if(k===7){
        const dx=(x-.18*y)*h/min(h,w*.56),dy=(y+.18*x)*h/min(h,w*.56)*2.1;
        const r=sqrt(dx*dx+dy*dy);
        const phase=Math.atan2(dy,dx)-4.5*Math.log(1+r*4);
        const band=.5+.5*cos(3*phase+3*n+1.6*noise(dx*10,dy*9));
        const neb=exp(-r*3.4)*(.55+pow(band,3)*2.6)*pow(2*n,2);
        const dust=max(.1,1-1.6*pow(band,6)*(1-a));
        const core=exp(-r*7)*dust;
        R+=core*394+neb*43;G+=core*209+neb*88;B+=core*88+neb*152;
      }
      const jitter=(random()-.5)*(1.7+density*8);
      pix[i]=R+jitter;pix[i+1]=G+jitter;pix[i+2]=B+jitter;pix[i+3]=255;
    }
    l.putImageData(im,0,0);c.drawImage(l.canvas,0,0,w,h);
  }
  function spiral(c,w,h,rand){
    const scale=min(h,w*.56);
    c.save();c.translate(w/2,h/2);c.rotate(-.179);
    c.globalCompositeOperation='lighter';
    for(let i=0;i<17800;i++){
      const r=pow(rand(),1.42),a=i%3*tau/3+4.5*Math.log(1+r*4)-.73+(rand()+rand()-1)*(i%4?.53:3);
      const x=cos(a)*r*scale,y=sin(a)*r*scale*.475+(rand()+rand()+rand()-1.5)*scale*.042;
      const b=rand()**5;
      c.globalAlpha=(.15+.81*b)*(1-r*.82);
      c.fillStyle=r<.34?(i%4?'#ffe9b1':'#ff964a'):(i%4?'#a4defb':'#ffc590');
      const s=.45+b*1.35;
      c.fillRect(x,y,s,s);
      if(i%103===0)haze(c,x,y,scale*(.01+.045*rand()),i%2?'#68bbff':'#ff7e45',.49);
    }
    c.globalAlpha=1;
    haze(c,0,0,scale*.17,gold,.5);
    c.restore();
  }
  function cosmicWeb(c,w,h,rand,links){
    const d=min(w/1.5,h)*.42,pts=[[w*.5,h*.5]];
    c.globalCompositeOperation='lighter';
    for(let i=0;i<320;i++){
      const x=rand()*w,y=rand()*h;
      if(pts.every(([a,b])=>(x-a)**2+(y-b)**2>d*d*.125))pts.push([x,y]);
    }
    for(let i=0;i<pts.length;i++){
      const [x,y]=pts[i];
      for(let j=0;j<i;j++){
        const [u,v]=pts[j];
        const e=Math.hypot(u-x,v-y)/d;
        if(e>.75)continue;
        const blue=(i+j)%3!==0,col=blue?ice:gold;
        links.push([x,y,u,v,col]);
        line(c,x,y,u,v,col+'21',.65);
        for(let l=0;l<100;l++){
          const t=rand(),size=.1+rand()*1.23;
          const fuzz=d*(.012+.085*sin(t*PI)**2);
          const sx=mix(x,u,t)+(rand()+rand()-1)*fuzz,sy=mix(y,v,t)+(rand()+rand()-1)*fuzz;
          c.globalAlpha=rand()**3*.44;c.fillStyle=col;c.fillRect(sx,sy,size,size);
        }
        c.globalAlpha=1;
      }
      let radius=i===0?d*.94:(.13+rand()**2*.48)*d;
      c.save();c.translate(x,y);c.rotate(rand()*PI);c.scale(1,.33+rand()*.36);
      haze(c,0,0,radius,i%2?ice:'#ff8545',.18);
      for(let n=0;n<200;n++){
        const z=rand()**2,a=n%2*PI+z*4.2+rand();
        const b=radius*z*.83;
        c.fillStyle=i%3?'#97e0ff':'#ffb25d';c.globalAlpha=(1-z)*rand()*.77;
        c.fillRect(cos(a)*b,sin(a)*b,.8+rand(),.8+rand());
      }
      c.restore();flare(c,x,y,i===0?4:radius*.038+.35,i%3?ice:gold,.85);
    }
    c.globalCompositeOperation='source-over';
  }
  function star(r,rand){
    const c=layer(6*r,6*r,2);c.translate(r*3,r*3);
    haze(c,0,0,3*r,'#ff440a',.6);
    haze(c,0,0,1.8*r,'#ffae22',.98);
    c.globalCompositeOperation='lighter';
    for(let i=0;i<450;i++){
      const a=rand()*tau,b=rand()**4*r*.5;
      c.rotate(a);
      c.beginPath();c.moveTo(r*.9,-.15*r);
      c.bezierCurveTo(r+b,-r*.4,r+.62*b,r*.55,r*.92,r*.035);
      c.strokeStyle=i%6?'#ff751414':'#ffb15469';c.lineWidth=.25+rand()*.65;c.stroke();
    }
    c.globalCompositeOperation='source-over';
    const f=c.createRadialGradient(0,0,0,0,0,r);
    for(const [p,v] of [[0,'#ffbf3e'],[.7,'#ff791f'],[.95,'#ffb830'],[1,'#fffcd1']])f.addColorStop(p,v);
    dot(c,0,0,r,f);
    c.clip();
    for(let i=0;i<r*95;i++){
      const x=rand()*2-1,y=rand()*2-1,mag=cloud(x*4,y*4+33);
      c.fillStyle=mag<.45?'#ac210c46':mag<.56?'#ff9b0a5b':'#ffe948ad';
      c.fillRect(x*r,y*r,rand()*r*.09,rand()*r*.07);
    }
    return c.canvas;
  }
  let cache;
  function build(w,h,k,d,image){
    const rand=rng(1984),c=layer(w,h,d),links=[],hasArt=(k===5||k===6)&&image?.width>0;
    let x=w*.5,y=h*.5,r=min(h,w*.64)*[.012,.025,.089,.148,.22,.306,.34,.026,.018][k];
    if(hasArt){
      const a=max(w/image.width,h/image.height),W=image.width*a,H=image.height*a;
      const dx=min(0,max(w-W,x-.578*W)),dy=min(0,max(h-H,y-.426*H));
      c.drawImage(image,dx,dy,W,H);x=dx+.578*W;y=dy+.426*H;r=.163*W;
      const g=c.createRadialGradient(x,y,r*.44,x,y,max(w*.6,h*.66));
      g.addColorStop(0,'#09040600');g.addColorStop(1,'#020a11be');c.fillStyle=g;c.fillRect(0,0,w,h);
    }else{
      texture(c,w,h,k);
      for(let i=0;i<w*h/178;i++){
        const m=rand()**8,px=rand()*w,py=rand()*h,b=.42+m*1.02;
        c.globalAlpha=(.18+.75*m)*(k===0?.67:1);
        c.fillStyle=i%5?'#abe1ff':'#ffbe64';c.fillRect(px,py,b,b);
        if(m>.91)haze(c,px,py,5,ice,.24);
      }
      c.globalAlpha=1;
      if(k===7)spiral(c,w,h,rand);
      if(k===8)cosmicWeb(c,w,h,rand,links);
      if(k<2)haze(c,x,y,r*25,gold,.105);
    }
    return {image:c.canvas,w,h,k,d,x,y,r,links,hasArt,body:k>=2&&k<=6&&!hasArt?star(r,rand):null};
  }
  function sail(c,x,y,a,size,fold){
    c.save();c.translate(x,y);c.rotate(a);c.scale(size,size);
    const pts=[[-1,0],[.08,-.42],[1,0],[.08,.42],[-1,0]];
    const colors=['#829c9e','#264951','#b7611f','#ffe09a'];
    for(let j=0;j<4;j++){
      c.beginPath();c.moveTo(-.22,fold*.2);
      c.lineTo(...pts[j]);c.lineTo(...pts[j+1]);c.closePath();
      c.fillStyle=colors[j];c.fill();
      c.strokeStyle='#fff4bf';c.lineWidth=.55/size;c.stroke();
    }
    c.restore();
  }
  function orbit(c,x,y,a,slope,tilt,t,fore,segments,units,belt){
    c.save();c.translate(x,y);c.rotate(tilt);c.scale(1,slope);
    const start=fore?0:PI,end=start+PI;
    c.lineWidth=.92;c.strokeStyle=fore?'#fff5b166':'#fff5b133';
    c.beginPath();c.arc(0,0,a,start,end);c.stroke();
    if(belt){
      c.lineWidth=7;c.strokeStyle='#071218c9';
      c.beginPath();c.arc(0,0,a,start,end);c.stroke();
      c.setLineDash([12,2,7,3]);c.lineDashOffset=-t*a*.4;
      for(let j=-2;j<4;j+=2){
        c.lineWidth=j===-2?1:1.55;c.strokeStyle=['#ffd574','#778782','#c06e32'][1+j/2];
        c.beginPath();c.arc(0,0,a+j,start,end);c.stroke();
      }
      c.setLineDash([]);
    }
    const n=segments+min(17,Math.round(sqrt(units)));
    for(let j=0;j<n;j++){
      const angle=t+j*tau/n;
      if(fore!==(sin(angle)>0))continue;
      c.save();c.translate(a*cos(angle),a*sin(angle));c.scale(1,1/slope);
      if(j%5===0)sail(c,0,0,angle*.9,fore?7:4,cos(angle));
      else {
        const col=j%2?ice:gold;
        haze(c,0,0,5,col,.58);dot(c,0,0,fore?1.44:1,col);
      }
      c.restore();
    }
    c.restore();
  }
  window.paintCosmos=function(c,w,h,t,k=0,p=0,pulse=0,image,units=[]){
    if(!(w>0&&h>0))return;
    k=min(8,max(0,k|0));p=min(1,max(0,p||0));pulse=min(1,max(0,pulse||0));
    const d=min(2,max(1,c.getTransform?.().a||1));
    if(!cache||cache.w!==w||cache.h!==h||cache.k!==k||cache.d!==d||(k===5||k===6)&&!cache.hasArt&&image?.width)
      cache=build(w,h,k,d,image);
    const {x,y,r,links,body}=cache;
    c.save();c.beginPath();c.rect(0,0,w,h);c.clip();c.drawImage(cache.image,0,0,w,h);
    const beats=.5+.5*cos(t*2.26),count=Array.isArray(units)?units.reduce((s,n)=>s+(Number(n)||0),0):Number(units)||0;
    if(k<2){
      const e=max(1.7,r*(k===0?.77:.58))*(1+.11*beats+.22*p+1.24*pulse);
      flare(c,x,y,e,gold,1);
      haze(c,x,y,e*14,'#ffc075',.11+p*.09);
      if(k===1){
        const a=t*.22+.4,sx=x-cos(a)*min(w*.31,h*.42),sy=y+sin(a)*h*.19;
        line(c,x,y,sx,sy,'#ffd57b2b',.7);
        sail(c,sx,sy,a*.46-.44,min(w,h)*.073,sin(a));
        flare(c,sx,sy,1+2*beats,ice,.69);
      }
    }else if(k<7){
      const extent=min(w*.41,h*.83);
      const rings=k===2?2:k===3?3:k===4?5:k===5?1:4;
      for(let j=0;j<2;j++){
        if(j===1&&body)c.drawImage(body,x-3*r,y-3*r,r*6,r*6);
        for(let i=0;i<rings;i++){
          const rad=k<5?extent*(.37+(i+1)*.52/rings):r*(1.16+i*.18);
          const tilt=k===6?(i-1.5)*.54:-.24+i*.095;
          orbit(c,x,y,rad,.33+i*.055,tilt,t*(.19/(i+1))+.75*i,!!j,2+i*2,count,(k===4||k===6)&&i<2+p*2);
        }
      }
      if(k===3||k===4){
        const a=t*.05+.22,px=x+extent*cos(a),py=y+extent*sin(a)*.37,R=h*.051;
        const g=c.createRadialGradient(px-R*cos(a),py-R*sin(a),0,px,py,R*1.33);
        g.addColorStop(0,'#e1faff');g.addColorStop(.17,'#70a4a8');g.addColorStop(.45,'#0e1e27');g.addColorStop(1,'#050b0e');
        dot(c,px,py,R,g);
      }
      c.globalCompositeOperation='lighter';haze(c,x,y,2.14*r,'#ffbb53',.095+.06*beats+.44*pulse);
    }else{
      c.globalCompositeOperation='lighter';
      if(k===7){
        c.save();c.translate(x,y);c.rotate(-.179);
        for(let j=1;j<=18+24*p;j++){
          const z=.14+j*3.78%1*.78,a=j%3*tau/3+4.5*Math.log(1+z*4)-.73+t*.013;
          const distance=min(h,w*.56)*z;
          flare(c,cos(a)*distance,sin(a)*distance*.475,1.2+sin(t*.72+j)*.85,j%2?ice:gold,.71);
        }
        c.restore();
      }else for(let i=0;i<links.length;i+=p>.66?1:2){
        const [sx,sy,dx,dy,col]=links[i],q=(t*(.09+i%5*.028)+i*.237)%1;
        const ex=mix(sx,dx,q),ey=mix(sy,dy,q);
        line(c,ex,ey,mix(sx,dx,max(0,q-.08)),mix(sy,dy,max(0,q-.08)),col+'85',.75);
        dot(c,ex,ey,1,col);
      }
      flare(c,x,y,r*(.58+.21*beats),gold,.82);
    }
    c.globalCompositeOperation='lighter';
    if(k<5||k>6)for(let i=1;i<34;i++){
      const px=w*(i*.3822%1),py=h*(i*.13488%1);
      dot(c,px,py,.89,'#8bd2fd'+(40+floor((sin(t*1.25+i)+1)*69)).toString(16));
    }
    if(pulse>.008){
      const R=max(r,h*.028)+h*(1-pulse)*.38;
      c.globalAlpha=pulse*.76;c.strokeStyle=pearl;c.lineWidth=1.6;
      c.beginPath();c.arc(x,y,R,0,tau);c.stroke();
      haze(c,x,y,R*1.6,gold,.36);
    }
    c.restore();
  };
})();
