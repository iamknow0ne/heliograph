'use strict';
// Local-space meshes. Only the two neighbouring scales ever enter GPU coordinates.
window.Prism=function(canvas){
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'})
 if(!gl)return null
 const {cos,sin,PI,hypot}=Math,tau=PI*2
 const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a]
 const norm=a=>mul(a,1/(hypot(...a)||1)),mul=(a,n)=>a.map(v=>v*n)
 const colors=new Map()
 function rgb(hex){
  if(!colors.has(hex)){
   const h=parseInt(hex.slice(1),16)
   colors.set(hex,[(h>>16)/255,(h>>8&255)/255,(h&255)/255])
  }
  return colors.get(hex)
 }
 function shader(type,src){
  const v=gl.createShader(type)
  gl.shaderSource(v,'#version 300 es\nprecision highp float;\n'+src);gl.compileShader(v)
  if(!gl.getShaderParameter(v,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(v))
  return v
 }
 const cam=`uniform vec3 right, up, eye;
 uniform vec2 focal;
 vec4 project(vec3 w){
  float d=4.5-dot(eye,w);
  return vec4(vec2(dot(right,w),dot(up,w))*focal,d*1.00012-.026,d);
 }`
 function program(vert,frag){
  const p=gl.createProgram()
  gl.attachShader(p,shader(gl.VERTEX_SHADER,cam+vert))
  gl.attachShader(p,shader(gl.FRAGMENT_SHADER,'out vec4 outColor;\n'+frag))
  gl.linkProgram(p)
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p))
  const u={}
  for(const name of ['right','up','eye','focal','clock','stellar'])u[name]=gl.getUniformLocation(p,name)
  const flash=gl.getUniformLocation(p,'blast[0]')
  return (basis,t)=>{
   gl.useProgram(p)
   if(flash)gl.uniform4fv(flash,lighting)
   for(const name of ['right','up','eye'])gl.uniform3fv(u[name],basis[name])
   gl.uniform2fv(u.focal,basis.focal);gl.uniform1f(u.clock,t)
   gl.uniform1f(u.stellar,Math.min(1.65,Math.max(.82,canvas.height*basis.focal[1]/1800)))
  }
 }
 // One repeatable, tileable volume supplies both large-scale interstellar
 // veils and small-scale oceans. A trilinear lookup replaces eight hash taps.
 const volume=gl.createTexture(),side=64,noise=new Uint8Array(side**3*2)
 let seed=76253
 function random(){
  seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5
  return (seed>>>0)/4294967296
 }
 for(let i=0;i<noise.length;i++)noise[i]=random()*256
 gl.bindTexture(gl.TEXTURE_3D,volume)
 gl.texImage3D(gl.TEXTURE_3D,0,gl.RG8,side,side,side,0,gl.RG,gl.UNSIGNED_BYTE,noise)
 gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
 gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
 const clouds=`
 uniform highp sampler3D dust;
 vec2 field(vec3 p){
  vec3 q=floor(p),f=fract(p);
  return textureLod(dust,(q+f*f*(3.-2.*f)+.5)/64.,0.).rg;
 }
 vec2 fbm(vec3 p){
  vec2 a=field(p)*.49;
  p=p.yzx*2.08+7.13;a+=.25*field(p);
  p=p.zxy*2.06+2.21;a+=.14*field(p);
  p=p.yzx*2.04+4.21;a+=.08*field(p);
  return a+.04*field(p*2.28);
 }
 `
 const fragments=clouds+`
 float grain(){
  return fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
 }`
 // All features live on the celestial sphere. Slow camera orbits keep the
 // star clusters and the illuminated dust lanes in the same orientation.
 // Sample the large-scale veils on a continuous 176×112 strip mesh.
 // Interpolate density, but resolve narrow color ridges per pixel.
 const sky=program(clouds+`
 out vec2 ndc,broad,folds;
 out float lat,billow;
 void main(){
  int row=gl_VertexID/354,col=gl_VertexID%354;
  float x=float(col/2)/176.;
  ndc=vec2(row%2==0?x:1.-x,float(row+col%2)/112.)*2.-1.;
  vec3 v=normalize(right*ndc.x/focal.x+up*ndc.y/focal.y-eye);
  broad=fbm(v*5.2+vec3(3.2,9.5,2.1));
  vec3 twist=vec3(broad.xy,broad.y-broad.x)-vec3(.5,.5,0.);
  folds=fbm(v*18.+twist*3.1);
  vec2 silk=field(v*88.+twist*6.+folds.y);
  lat=dot(v,normalize(vec3(-.46,.86,-.124)))+.22*(broad.x-.5)+.055*(folds.x-.5);
  billow=folds.x*.65+folds.y*.2+silk.x*.15;
  gl_Position=vec4(ndc,0.,1.);
 }`,fragments+`
 in vec2 ndc,broad,folds;
 in float lat,billow;
 void main(){
  float lane=exp(-19.*lat*lat);
  float den=smoothstep(.22,.91,broad.y*.48+billow*.52);
  float drift=lat+.085*(billow-.5);
  float ridge=exp(-510.*drift*drift);
  float gap=1.-.91*exp(-2350.*drift*drift)*smoothstep(.24,.74,folds.y);
  vec3 blue=vec3(.048,.175,.273),violet=vec3(.157,.088,.265);
  vec3 wisps=mix(blue,violet,smoothstep(.36,.73,broad.x));
  vec3 nebula=wisps*(.18+lane*1.16)*den*gap;
  nebula+=mix(vec3(.026,.15,.19),vec3(.36,.14,.065),smoothstep(.3,.55,broad.y))*ridge*billow*den*gap;
  float edge=smoothstep(.25,1.3,length(ndc));
  vec3 col=vec3(.009,.021,.051)+nebula*(.56+.26*edge)+.0038*(grain()-.5);
  outColor=vec4(col*(1.-.45*edge),1.);
 }`)
 const solid=program(`
 layout(location=0) in vec3 v;
 layout(location=1) in vec3 normal;
 layout(location=2) in vec3 origin;
 layout(location=3) in vec3 a;
 layout(location=4) in vec3 b;
 layout(location=5) in vec3 c;
 layout(location=6) in vec4 paint;
 layout(location=7) in vec3 info;
 out vec3 N,view,local,world;
 flat out vec4 color;
 flat out vec2 extra;
 void main(){
  world=origin+mat3(a,b,c)*(v+normal*info.x);
  N=normalize(mat3(a/max(1e-14,dot(a,a)),b/max(1e-14,dot(b,b)),c/max(1e-14,dot(c,c)))*normal);
  view=eye*4.5-world;local=v;color=paint;extra=info.yz;
  gl_Position=project(world);
 }`,fragments+`
 uniform float clock;
 uniform vec4 blast[2];
 in vec3 N,view,local,world;
 flat in vec4 color;
 flat in vec2 extra;
 vec3 globe(vec3 q,float d,float grazing,float spec){
  float a=clock*.012+extra.x;
  q.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*q.xz;
  vec3 offset=fract(extra.x*vec3(.39,.91,.74))*39.;
  vec2 continental=fbm(q*3.15+offset);
  vec2 rocky=fbm(q*23.+offset+continental.x*2.);
  float h=continental.x+rocky.x*.18-.09;
  float land=smoothstep(.504,.523,h);
  float shelf=smoothstep(.41,.519,h);
  vec3 deep=color.rgb*(.43+.64*continental.y);
  vec3 shore=mix(deep,vec3(.115,.72,.69),.76*shelf);
  vec3 vegetation=mix(vec3(.11,.33,.23),vec3(.69,.49,.28),smoothstep(.26,.66,continental.y));
  vec3 earth=vegetation*(.6+.81*rocky.y);
  earth=mix(earth,vec3(.9,.77,.49),1.-smoothstep(.5,.546,h));
  vec3 terrain=mix(shore,earth,land);
  float ice=smoothstep(.78,.89,abs(q.y)+.54*(h-.52)+.26*(rocky.y-.5));
  terrain=mix(terrain,vec3(.74,.87,.94),ice);
  vec3 wind=q*6.9+vec3(clock*.016,.27*sin(q.y*13.),3.14);
  vec2 vapor=fbm(wind+vec3(rocky.x,continental.x,continental.y)*.87);
  float cover=smoothstep(.51,.72,vapor.x+.12*(rocky.y-.5));
  float light=smoothstep(-.22,.55,d);
  float fringe=exp(-16.*d*d);
  vec3 oceanGlint=vec3(.76,.91,1.)*pow(spec,76.)*(1.-land)*(1.-ice)*light;
  vec3 col=terrain*(vec3(.061,.108,.188)+light*vec3(1.01,.92,.78))+oceanGlint;
  col+=vec3(.51,.26,.085)*fringe*max(0.,d+.19);
  col=mix(col,vec3(.88,.96,1.)*(.09+.91*light),cover*.81);
  float rim=grazing*grazing*grazing;
  col+=vec3(.14,.55,1.)*rim*(.36+.84*light)+vec3(.22,.63,.95)*rim*rim;
  return col;
 }
 void main(){
  if(extra.y<.999 && grain()>extra.y)discard;
  vec3 n=normalize(N),e=normalize(view),l=normalize(vec3(-.78,.57,.19));
  float d=dot(l,n),facing=dot(n,e),grazing=1.-clamp(facing,0.,1.);
  float spec=max(0.,dot(n,normalize(l+e)));
  if(extra.x>0.){
   outColor=vec4(globe(normalize(local),d,grazing,spec),1.);
   return;
  }
  // Local coordinates keep patterns attached to the island during the descent.
  if(extra.x< -4.5){
   vec2 p=local.xz;
   vec2 swell=field(vec3(p*15.,clock*.17));
   vec2 wave=field(vec3(p*48.+swell*2.,clock*.32));
   float glint=smoothstep(.72,.96,wave.x*.6+swell.y*.4);
   float crest=1.-smoothstep(.0,.08,abs(wave.y-.54));
   float foam=smoothstep(.724,.793,length(p)+.045*swell.x);
   vec3 sea=color.rgb*(.76+.35*swell.x+.23*wave.x);
   sea+=vec3(.31,.67,.73)*(.13*grazing+.32*crest*foam+.65*glint);
   outColor=vec4(sea*(.63+.37*abs(n.y)),1.);return;
  }
  if(extra.x< -3.5){
   vec2 p=local.xz;
   vec2 patchwork=field(vec3(p*9.,7.1));
   vec2 blades=field(vec3(p*65.+patchwork*3.,21.));
   vec3 turf=mix(color.rgb*vec3(.72,.96,1.08),color.rgb*vec3(1.48,1.08,.72),
                 smoothstep(.19,.87,patchwork.x*.75+.25*blades.y));
   turf*=.79+.31*patchwork.y+.23*blades.x;
   turf*=1.-.24*smoothstep(.89,1.,length(p));
   outColor=vec4(turf*(.44+.56*abs(n.y)),1.);return;
  }
  if(extra.x< -2.5){
   float ridge=field(local*6.2).x;
   vec3 shade=vec3(.11,.18,.32)+max(d,0.)*vec3(.97,.88,.79);
   vec3 edge=vec3(.22,.38,.55)*grazing*grazing;
   outColor=vec4((shade*color.rgb+edge)*(.55+.64*ridge),1.);
   return;
  }
  if(extra.x< -1.5){
   // Thin additive scattering shell, brightest just above the horizon.
   float h=clamp(facing/.397,0.,1.);
   float thin=h*h*h*(1.-smoothstep(.4,.55,facing));
   outColor=vec4(color.rgb*thin*(.2+.63*smoothstep(-.36,.63,d)),1.);
   return;
  }
  if(extra.x< -.5){
   vec3 q=normalize(local);
   vec2 plasma=fbm(q*10.+vec3(.09*clock,0.,0.));
   float convection=field(q*44.+plasma.y*4.).x;
   float f=plasma.x*.86+convection*.28-.3*grazing;
   outColor=vec4(1.,.34+.63*f,.08+.67*f*f,1.);
   return;
  }
  float rim=grazing*grazing*grazing;
  float metal=smoothstep(.01,.36,color.r-color.b);
  vec3 key=vec3(1.06,.92,.78)*max(d,0.);
  vec3 fill=vec3(.17,.28,.48)*(.65+.35*n.y);
  float back=max(0.,dot(n,vec3(.63,.39,-.67)));
  vec3 edge=vec3(.31,.67,1.)*(.55*back*back+rim*.36);
  vec3 alloy=mix(vec3(.68,.87,1.),vec3(1.,.68,.22),metal);
  vec3 reflection=reflect(-e,n);
  float band=1.-smoothstep(.025,.16,abs(reflection.y-.12));
  float gleam=pow(spec,55.)*.86+pow(spec,9.)*.18+band*(.08+.25*rim);
  vec3 lamp=vec3(1.,.48,.13)*max(0.,dot(n,-world))*exp(-4.3*dot(world,world));
  vec3 lit=color.rgb*(key+fill+edge)+alloy*gleam+edge*.51+lamp*.79;
  for(int i=0;i<2;i++){
   vec3 delta=blast[i].xyz-world;
   float dist2=dot(delta,delta)+.001;
   float incidence=max(0.,dot(n,delta)*inversesqrt(dist2));
   lit+=vec3(1.,.33,.065)*blast[i].w*(incidence+.14)/(1.+27.*dist2);
  }
  vec3 hot=color.rgb*(1.09+.12*max(d,0.))+.086*color.rgb*color.rgb;
  outColor=vec4(mix(lit,hot,color.a),1.);
 }`)
 const sparks=program(`
 uniform float stellar,clock;
 layout(location=0) in vec3 xyz;
 layout(location=1) in float radius;
 layout(location=2) in vec4 tint;
 layout(location=3) in float kind;
 out vec4 col;
 out float mode;
 void main(){
  gl_Position=project(xyz);
  gl_PointSize=clamp(radius/max(.01,gl_Position.w),1.25,768.);
  col=tint;mode=kind;
  if(kind>2.5){
   gl_PointSize=radius*stellar;
   col.a*=.85+.15*sin(dot(xyz,vec3(42.1,7.3,9.7))+clock*1.21);
  }
 }`,`
 in vec4 col;
 in float mode;
 void main(){
  float a=col.a;
  if(mode>0.){
   vec2 p=gl_PointCoord*2.-1.;
   float r=dot(p,p);
   if(mode>3.5){
    vec2 flare=exp(-abs(p)*43.)*exp(-abs(p.yx)*3.9);
    a*=exp(-r*103.)+.45*(flare.x+flare.y)+.11*exp(-r*5.);
   }else if(mode>2.5)a*=max(0.,1.-r);
   else if(mode>1.5)a*=max(0.,exp(-5.*sqrt(r))-.0068);
   else{float k=max(0.,1.-r);a*=k*k*k;}
  }
  outColor=vec4(col.rgb*a,a);
 }`)
 function attrs(first,widths,divisor){
  let offset=0
  for(const size of widths){
   gl.enableVertexAttribArray(first)
   gl.vertexAttribPointer(first,size,gl.FLOAT,false,4*widths.reduce((x,y)=>x+y),offset)
   gl.vertexAttribDivisor(first++,divisor);offset+=size*4
  }
 }
 function batch(mesh,mode,keep=false){
  const vao=gl.createVertexArray();gl.bindVertexArray(vao)
  if(mesh){
   gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
   gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(mesh),gl.STATIC_DRAW)
   attrs(0,[3,3],0)
  }
  const vbo=gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER,vbo)
  if(mesh)attrs(2,[3,3,3,3,4,3],1)
  else attrs(0,[3,1,4,1],0)
  let data=new Float32Array(mesh?4096:65536),i=0,uploaded=false
  return {
   add(...a){
    if(i+a.length>data.length){const next=new Float32Array(data.length*2);next.set(data);data=next}
    data.set(a,i);i+=a.length
   },
   draw(){
    if(!i)return
    gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vbo)
    if(!keep||!uploaded){
     gl.bufferData(gl.ARRAY_BUFFER,data.subarray(0,i),keep?gl.STATIC_DRAW:gl.STREAM_DRAW)
     uploaded=true
    }
    if(mesh)gl.drawArraysInstanced(gl.TRIANGLES,0,mesh.length/6,i/19)
    else gl.drawArrays(mode,0,i/9)
    if(!keep)i=0
   }
  }
 }
 function surface(w,h,at){
  const out=[]
  for(let i=0;i<w;i++)for(let j=0;j<h;j++){
   const p=(a,b)=>at(tau*(i+a)/w,(j+b)/h)
   out.push(...p(0,0),...p(1,0),...p(1,1),...p(0,0),...p(1,1),...p(0,1))
  }
  return out
 }
 function ball(a,k){
  const b=PI*(k-.5),n=[cos(a)*cos(b),sin(b),sin(a)*cos(b)]
  return [...n,...n]
 }
 // Uneven silhouettes with flat face normals. All rocks share a single draw.
 const rockData=[],rough=surface(10,6,(a,k)=>{
  const v=ball(a,k).slice(0,3)
  return mul(v,.89+.12*sin(v[0]*12+v[1]*9)+.16*cos(v[2]*8-v[1]*13))
 })
 for(let i=0;i<rough.length;i+=9){
  const tri=[0,3,6].map(k=>rough.slice(i+k,i+k+3))
  const diff=v=>v.map((q,j)=>q-tri[0][j])
  const n=cross(diff(tri[2]),diff(tri[1]))
  if(hypot(...n)<.0001)continue
  for(const p of tri)rockData.push(...p,...norm(n))
 }
 const rock=batch(rockData),lighting=new Float32Array(8)
 let lights=0
 const cube=[]
 for(let i=0;i<3;i++)for(const sign of [-1,1]){
  const n=[0,0,0];n[i]=sign
  for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){
   const v=n.slice();v[(i+1)%3]=x;v[(i+2)%3]=y;cube.push(...mul(v,.5),...n)
  }
 }
 const box=batch(cube),smallBall=surface(16,10,ball),sphere=batch(smallBall),planet=batch(surface(72,40,ball)),air=batch(surface(52,30,ball))
 const ring=batch(surface(64,7,(a,k)=>[cos(a),0,sin(a),cos(a)*cos(k*tau),sin(k*tau),sin(a)*cos(k*tau)]))
 function cylinder(facets){
  const vertices=surface(facets,1,(a,k)=>[cos(a),k-.5,sin(a),cos(a),0,sin(a)])
  for(const sign of [-1,1])for(let i=0;i<facets;i++){
   const h=sign*.5,a=tau*i/facets,b=tau*(i+sign)/facets
   vertices.push(0,h,0,0,sign,0,cos(a),h,sin(a),0,sign,0,cos(b),h,sin(b),0,sign,0)
  }
  return batch(vertices)
 }
 const rod=cylinder(7),plate=cylinder(28)
 const points=batch(null,gl.POINTS),lines=batch(null,gl.LINES)
 let scale,alpha,height,labels=[],level,offset
 function mesh(type,p,size,color,rot,emit=0,tube=0,seed=0,basis){
  const [rx,ry,rz]=rot||[0,0,0],x=cos(rx),y=cos(ry),z=cos(rz),u=sin(rx),v=sin(ry),w=sin(rz)
  const [a,b,c]=basis||[[y*z,y*w,-v],[z*v*u-w*x,w*v*u+z*x,y*u],[z*v*x+w*u,w*v*x-z*u,y*x]]
  type.add(p[0]*scale+offset[0],p[1]*scale+offset[1],p[2]*scale+offset[2],...mul(a,size[0]*scale),...mul(b,size[1]*scale),...mul(c,size[2]*scale),...rgb(color),emit,tube,seed,alpha)
 }
 function particle(p,r,c,o,k){
  points.add(p[0]*scale+offset[0],p[1]*scale+offset[1],p[2]*scale+offset[2],r*scale*height,...rgb(c),alpha*o,k)
 }
 const api={
  sun:(p,r)=>mesh(planet,p,[r,r,r],'#ffe9b2',null,1,0,-1),
  sphere:(p,r,c,e)=>c==='#ffe9b2'&&r>.18?api.sun(p,r):mesh(sphere,p,[r,r,r],c,null,e),
  planet:(p,r,c,n)=>{
   mesh(planet,p,[r,r,r],c,null,0,0,1+(n>>>0)%211)
   const tip=1.09*r
   mesh(air,p,[tip,tip,tip],'#55bfff',null,0,0,-2)
  },
  flash(p,power){
   if(lights>=2)return
   lighting.set([p[0]*scale+offset[0],p[1]*scale+offset[1],p[2]*scale+offset[2],power],4*lights++)
  },
  rock:(p,size,c,rot)=>mesh(rock,p,size,c,rot,0,0,-3),
  box:(p,size,c,rot,e)=>mesh(box,p,size,c,rot,e),
  ring:(p,r,b,c,rot,e)=>mesh(ring,p,[r,r,r],c,rot,e,b/r),
  rod(a,b,r,c,e,seed=0){
   const d=b.map((v,i)=>v-a[i]),len=hypot(...d)
   if(len<1e-8)return
   const y=norm(d),x=norm(cross(y,Math.abs(y[0])<.9?[1,0,0]:[0,0,1]))
   mesh(r>.04?plate:rod,a.map((v,i)=>v+d[i]/2),[r,len,r],c,null,e,0,seed,[x,y,cross(x,y)])
  },
  point:(p,r,c,o=1)=>particle(p,r,c,o,1),
  glow:(p,r,c,o=1)=>particle(p,r,c,o,2),
  line(a,b,c,o=1){
   const v=rgb(c)
   for(const p of [a,b])lines.add(p[0]*scale+offset[0],p[1]*scale+offset[1],p[2]*scale+offset[2],1,...v,o*alpha,0)
  },
  pick:(p,radius,key,name,detail)=>labels.push({p:p.map((x,j)=>x*scale+offset[j]),radius:radius*scale,key,name,detail,level}),
  label:(p,name,detail)=>labels.push({p:p.map((x,j)=>x*scale+offset[j]),name,detail,level})
 }
 // The background stars are immutable. Their size and scintillation are
 // evaluated in the vertex shader, so no CPU copies are needed per frame.
 const stars=batch(null,gl.POINTS,true)
 const swatches=['#b9d6ff','#f4e3ba','#94beff','#bbf5ff','#b8c5ff','#dfedff']
 for(let i=0;i<15100;i++){
  const y=2*random()-1,a=random()*tau,r=Math.sqrt(1-y*y)
  const p=[cos(a)*r,y,sin(a)*r]
  const lane=1-Math.min(1,Math.abs(-.46*p[0]+.86*p[1]-.124*p[2])*4)
  const intensity=random()**6
  const color=rgb(swatches[i%swatches.length])
  const position=mul(p,130)
  stars.add(...position,1.31+1.6*intensity,...color,.135+.16*lane+.59*intensity,3)
  if(intensity>.956)stars.add(...position,13+14*lane,...color,.56,4)
 }
 return function draw(basis,t,layers){
  height=canvas.height*basis.focal[1];labels=[];lighting.fill(0);lights=0
  for(const layer of layers){
   ;({scale,alpha,level}=layer)
   offset=layer.offset||[0,0,0]
   layer.paint(api)
  }
  gl.viewport(0,0,canvas.width,canvas.height)
  gl.clearColor(.012,.026,.057,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND)
  gl.bindVertexArray(null)
  sky(basis,t);gl.drawArrays(gl.TRIANGLE_STRIP,0,354*112)
  gl.enable(gl.DEPTH_TEST)
  solid(basis,t)
  for(const b of [box,rod,plate,ring,sphere,planet,rock])b.draw()
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false)
  air.draw();sparks(basis,t);stars.draw();lines.draw();points.draw();gl.depthMask(true)
  return labels
 }
}
