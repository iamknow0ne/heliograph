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
  for(const name of ['right','up','eye','focal','clock'])u[name]=gl.getUniformLocation(p,name)
  return (basis,t)=>{
   gl.useProgram(p)
   for(const name of ['right','up','eye'])gl.uniform3fv(u[name],basis[name])
   gl.uniform2fv(u.focal,basis.focal);gl.uniform1f(u.clock,t)
  }
 }
 const solid=program(`
 layout(location=0) in vec3 v;
 layout(location=1) in vec3 normal;
 layout(location=2) in vec3 origin;
 layout(location=3) in vec3 a;
 layout(location=4) in vec3 b;
 layout(location=5) in vec3 c;
 layout(location=6) in vec4 paint;
 layout(location=7) in vec3 info;
 out vec3 N,view,local;
 flat out vec4 color;
 flat out vec2 extra;
 void main(){
  vec3 w=origin+mat3(a,b,c)*(v+normal*info.x);
  N=normalize(mat3(a/dot(a,a),b/dot(b,b),c/dot(c,c))*normal);
  view=eye*4.5-w;local=v;color=paint;extra=info.yz;
  gl_Position=project(w);
 }`,`
 uniform float clock;
 in vec3 N,view,local;
 flat in vec4 color;
 flat in vec2 extra;
 float hash(vec3 p){
  p=fract(p*.1031);p+=dot(p,p.yzx+33.33);
  return fract((p.x+p.y)*p.z);
 }
 float noise3(vec3 p){
  vec3 b=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  vec2 k=vec2(0,1);
  return mix(mix(mix(hash(b),hash(b+k.yxx),f.x),mix(hash(b+k.xyx),hash(b+k.yyx),f.x),f.y),
    mix(mix(hash(b+k.xxy),hash(b+k.yxy),f.x),mix(hash(b+k.xyy),hash(b+k.yyy),f.x),f.y),f.z);
 }
 float fbm(vec3 p){return .54*noise3(p)+.26*noise3(2.07*p)+.14*noise3(p*4.12)+.06*noise3(p*8.6);}
 void main(){
  if(extra.y<.999 && fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))>extra.y)discard;
  vec3 n=normalize(N),e=normalize(view),l=normalize(vec3(-.72,.59,.35));
  float d=dot(l,n),rim=pow(1.-clamp(dot(n,e),0.,1.),3.);
  vec3 albedo=color.rgb;
  float reflectance=.55;
  if(extra.x>0.){
   vec3 q=normalize(local);
   float a=clock*.023+extra.x;
   q.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*q.xz;
   float h=fbm(q*3.8+extra.x);
   float land=smoothstep(.502,.53,h);
   vec3 ground=mix(vec3(.18,.37,.31),vec3(.8,.63,.36),smoothstep(.48,.74,h));
   albedo=mix(albedo*(.6+h),ground,land);
   albedo=mix(albedo,vec3(.89,.97,1.),smoothstep(.79,.94,abs(q.y)+.4*(h-.48)));
   float cloud=smoothstep(.54,.75,fbm(q*6.+vec3(clock*.052,0,0)));
   albedo=mix(albedo,vec3(.94,.97,1.),cloud*.83);
   reflectance=.42*(1.-land);
   albedo+=vec3(.43,.88,1.)*rim;
  }
  float spec=pow(max(0.,dot(n,normalize(l+e))),38.)*reflectance;
  vec3 lum=albedo*(vec3(.23,.3,.44)+vec3(1.,.92,.8)*max(d,0.));
  lum+=vec3(.47,.81,1.)*(rim*.41+max(0.,-d)*.085)+spec;
  outColor=vec4(mix(lum,albedo*1.18,color.a),1.);
 }`)
 const sparks=program(`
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
 }`,`
 in vec4 col;
 in float mode;
 void main(){
  float a=col.a;
  if(mode>0.){
   vec2 p=gl_PointCoord*2.-1.;
   float r=dot(p,p);
   a*=mode>1.5?max(0.,exp(-5.*sqrt(r))-.0068):pow(max(0.,1.-r),3.);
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
 function batch(mesh,mode){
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
  let data=new Float32Array(mesh?4096:65536),i=0
  return {
   add(...a){
    if(i+a.length>data.length){const next=new Float32Array(data.length*2);next.set(data);data=next}
    data.set(a,i);i+=a.length
   },
   draw(){
    if(!i)return
    gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vbo)
    gl.bufferData(gl.ARRAY_BUFFER,data.subarray(0,i),gl.STREAM_DRAW)
    if(mesh)gl.drawArraysInstanced(gl.TRIANGLES,0,mesh.length/6,i/19)
    else gl.drawArrays(mode,0,i/9)
    i=0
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
 const cube=[]
 for(let i=0;i<3;i++)for(const sign of [-1,1]){
  const n=[0,0,0];n[i]=sign
  for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){
   const v=n.slice();v[(i+1)%3]=x;v[(i+2)%3]=y;cube.push(...mul(v,.5),...n)
  }
 }
 const box=batch(cube),sphere=batch(surface(16,10,ball)),planet=batch(surface(72,40,ball))
 const ring=batch(surface(64,7,(a,k)=>[cos(a),0,sin(a),cos(a)*cos(k*tau),sin(k*tau),sin(a)*cos(k*tau)]))
 const rod=batch(surface(9,1,(a,k)=>[cos(a),k-.5,sin(a),cos(a),0,sin(a)]))
 const points=batch(null,gl.POINTS),lines=batch(null,gl.LINES)
 let scale,alpha,height,labels=[],level
 function mesh(type,p,size,color,rot,emit=0,tube=0,seed=0,basis){
  const [rx,ry,rz]=rot||[0,0,0],x=cos(rx),y=cos(ry),z=cos(rz),u=sin(rx),v=sin(ry),w=sin(rz)
  const [a,b,c]=basis||[[y*z,y*w,-v],[z*v*u-w*x,w*v*u+z*x,y*u],[z*v*x+w*u,w*v*x-z*u,y*x]]
  type.add(...mul(p,scale),...mul(a,size[0]*scale),...mul(b,size[1]*scale),...mul(c,size[2]*scale),...rgb(color),emit,tube,seed,alpha)
 }
 function particle(p,r,c,o,k){
  points.add(p[0]*scale,p[1]*scale,p[2]*scale,r*scale*height,...rgb(c),alpha*o,k)
 }
 const api={
  sphere:(p,r,c,e)=>mesh(sphere,p,[r,r,r],c,null,e),
  planet:(p,r,c,n)=>mesh(planet,p,[r,r,r],c,null,0,0,1+(n>>>0)%211),
  box:(p,size,c,rot,e)=>mesh(box,p,size,c,rot,e),
  ring:(p,r,b,c,rot,e)=>mesh(ring,p,[r,r,r],c,rot,e,b/r),
  rod(a,b,r,c,e){
   const d=b.map((v,i)=>v-a[i]),len=hypot(...d)
   if(len<1e-8)return
   const y=norm(d),x=norm(cross(y,Math.abs(y[0])<.9?[1,0,0]:[0,0,1]))
   mesh(rod,a.map((v,i)=>v+d[i]/2),[r,len,r],c,null,e,0,0,[x,y,cross(x,y)])
  },
  point:(p,r,c,o=1)=>particle(p,r,c,o,1),
  glow:(p,r,c,o=1)=>particle(p,r,c,o,2),
  line(a,b,c,o=1){
   const v=rgb(c)
   for(const p of [a,b])lines.add(p[0]*scale,p[1]*scale,p[2]*scale,1,...v,o*alpha,0)
  },
  label:(p,name,detail)=>labels.push({p:mul(p,scale),name,detail,level})
 }
 const stars=[]
 for(let i=0;i<6800;i++){
  const y=2*i/6800-1,a=i*2.39996323,r=Math.sqrt(1-y*y)
  stars.push([cos(a)*r*38,y*38,sin(a)*r*38])
 }
 return function draw(basis,t,layers){
  height=canvas.height*basis.focal[1];labels=[]
  scale=1;alpha=1
  for(let i=0;i<stars.length;i++){
   const p=stars[i],k=(i*673%997)/997
   api.point(p,.031+.063*k**4,i%5?'#b8ddff':'#ffce99',.24+.64*k)
   if(k>.989)api.glow(p,.44,'#88bdff',.36)
  }
  for(const layer of layers){
   ;({scale,alpha,level}=layer)
   layer.paint(api)
  }
  gl.viewport(0,0,canvas.width,canvas.height)
  gl.clearColor(.012,.026,.057,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND)
  solid(basis,t)
  for(const b of [box,rod,ring,sphere,planet])b.draw()
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false)
  sparks(basis,t);lines.draw();points.draw();gl.depthMask(true)
  return labels
 }
}
