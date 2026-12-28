/* The torso has inertial strands and a curved cross-section. Each sleeve
   uses a two-bone chain from shoulder to cuff, with a knitted tube around
   its centre line. All three pieces share one wool texture and light. */
(function(root){
'use strict';
const {sin,cos,PI,max,min,sqrt,hypot,exp}=Math;
const {clamp,ease}=root.SpinGame;
const N=11,M=13,L=8,Q=14,D=6;
const area=(N+1)*(M+1)+2*(L+1)*(Q+1);
const vs='attribute vec3 pos;attribute vec2 st;attribute float shade;varying vec2 uv;varying float sunlight;void main(){uv=st;sunlight=shade;gl_Position=vec4(pos.x/88.,-pos.y/88.,pos.z*.01,1.);}';
const fs=[
'precision mediump float; varying vec2 uv;varying float sunlight;',
'uniform sampler2D tex;uniform vec2 dye;',
'void main(){',
' vec4 v=texture2D(tex,uv);',
' if(v.a<.012)discard;',
' vec3 c=v.rgb*(.74+.39*sunlight)+vec3(.04,.018,.0);',
' float stain=dye.x*(.56+.41*sin(uv.x*9.+uv.y*15.));',
' vec3 pink=vec3(c.r*1.08,c.g*.54,c.r*.42);',
' c=mix(c,pink,stain);',
' c=mix(c,c*vec3(.83,.89,.93)+vec3(.0,.03,.06),dye.y*.54);',
' gl_FragColor=vec4(c*v.a,v.a);',
'}'].join('\n');
function surface(image,data,indices,quality){
 const cvs=document.createElement('canvas'),size=Math.round(176*clamp(quality,1,2));
 cvs.width=cvs.height=size;
 const gl=cvs.getContext('webgl',{alpha:true,antialias:false,stencil:false,depth:false,premultipliedAlpha:true});
 if(!gl)return null;
 const program=gl.createProgram();
 for(const [type,code] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
  const shader=gl.createShader(type);gl.shaderSource(shader,code);gl.compileShader(shader);
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
  gl.attachShader(program,shader);gl.deleteShader(shader)
 }
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
 gl.bufferData(gl.ARRAY_BUFFER,data.byteLength,gl.DYNAMIC_DRAW);
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
 gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);
 for(const [name,len,offset] of [['pos',3,0],['st',2,3],['shade',1,5]]){
  const a=gl.getAttribLocation(program,name);
  gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,len,gl.FLOAT,false,D*4,offset*4)
 }
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
 for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);
 for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
 gl.uniform1i(gl.getUniformLocation(program,'tex'),0);
 const shade=gl.getUniformLocation(program,'dye');
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 let alive=true;
 cvs.addEventListener('webglcontextlost',()=>{alive=false});
 return (c,tint,wet)=>{
  if(!alive||gl.isContextLost())return false;
  gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform2f(shade,tint,wet);
  gl.bufferSubData(gl.ARRAY_BUFFER,0,data);
  gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);
  c.drawImage(cvs,-88,-88,176,176);return true
 }
}
function create(image,quality){
 const verts=new Float32Array(area*D),indices=[];
 const lag=new Float32Array(M+1),sv=new Float32Array(M+1);
 const ropes=[{x:0,y:0,mx:0,my:0},{x:0,y:0,mx:0,my:0}];
 let last=-1,vx=0,vy=0,turn=0,lead=0,accX=0,accY=0;
 const ball=(L+1)*(Q+1);
 function plane(start,w,h,u,v,du,dv){
  for(let y=0;y<=h;y++)for(let x=0;x<=w;x++){
   const a=start+y*(w+1)+x,i=D*a;
   verts[i+3]=(u+du*x/w)/1254;verts[i+4]=(v+dv*y/h)/1254;
   if(x===w||y===h)continue;
   indices.push(a,a+w+1,a+1,a+1,a+w+1,a+w+2)
  }
 }
 plane(0,L,Q,711,24,263,710);
 plane(ball,L,Q,976,23,277,712);
 plane(2*ball,N,M,19,0,688,733);
 let paint;
 try{paint=surface(image,verts,indices,quality)}catch(e){console.warn('改用分节袖口。',e)}
 function update(s){
  const p=s.p;
  const delta=clamp(s.t-last,0,.095);
  if(last<0||s.t<last){lag.fill(0);sv.fill(0);vx=p.vx;vy=p.vy;turn=p.spin;lead=accX=accY=0}
  last=s.t;
  if(delta<=0)return;
  const c=cos(p.angle),d=sin(p.angle);
  const ax=(vx-p.vx)*c+(vy-p.vy)*d,ay=-(vx-p.vx)*d+(vy-p.vy)*c;
  vx=p.vx;vy=p.vy;
  const pulse=1-exp(-29*delta);
  accX+=(clamp(ax*.021,-6,6)-accX)*pulse;accY+=(clamp(ay*.019,-5,5)-accY)*pulse;
  const u=(-p.vx*c-p.vy*d)*.014+(turn-p.spin)*.67;
  turn=p.spin;
  lead+=(clamp(u,-7,7)-lead)*(1-exp(-8*delta));
  const count=Math.ceil(delta*120),step=delta/count;
  for(let k=0;k<count;k++){
   for(let i=0;i<=M;i++){
    const f=i/M;
    const aim=(lead+accX*.61)*(f*f-.17)+1.13*f*sin(s.t*4.8-f*3);
    const prev=i>0?lag[i-1]:0,next=i<M?lag[i+1]:lag[M-1];
    sv[i]+=step*(154*(aim-lag[i])+1060*(prev+next-2*lag[i])-12*sv[i])
   }
   for(let i=0;i<=M;i++)lag[i]+=sv[i]*step
  }
 }
 function set(i,x,y,z){verts[i]=x;verts[i+1]=y;verts[i+2]=z}
 function light(start,w,h,a){
  const lx=-.49*cos(a)-.58*sin(a),ly=.49*sin(a)-.58*cos(a);
  for(let y=0;y<=h;y++)for(let x=0;x<=w;x++){
   const idx=D*(start+y*(w+1)+x);
   const l=idx-(x>0?D:0),r=idx+(x<w?D:0);
   const b=idx+(y<h?(w+1)*D:0),u=idx-(y>0?(w+1)*D:0);
   const x1=verts[r]-verts[l],y1=verts[r+1]-verts[l+1],z1=verts[r+2]-verts[l+2];
   const x2=verts[b]-verts[u],y2=verts[b+1]-verts[u+1],z2=verts[b+2]-verts[u+2];
   const nx=y1*z2-y2*z1,ny=z1*x2-z2*x1,nz=x1*y2-y1*x2;
   verts[idx+5]=clamp((nx*lx+ny*ly+.76*nz)/max(.01,sqrt(nx*nx+ny*ny+nz*nz))+.12,-.22,1.14)
  }
 }
 function body(s){
  const p=s.p;
  for(let j=0;j<=M;j++){
   const t=j/M,v=t*2-1;
   for(let i=0;i<=N;i++){
    const u=2*i/N-1;
    const hem=ease((t-.44)*1.9);
    const wave=sin(u*5.23+v*2.9+s.t*5.17);
    const w=34.5*(1+.05*cos(PI*v)-p.stretch*.53);
    const x=u*w+lag[j]+.51*sin(s.t*4+j*.41)*hem;
    const y=v*36*(1+p.stretch)+wave*hem*.94+accY*hem;
    const z=12*sqrt(max(.006,1-u*u))*(1-.62*v*v)+1.74*wave*hem+cos(u*13+t*3)*.49;
    set(D*(2*ball+j*(N+1)+i),x,y,z)
   }
  }
  light(ball*2,N,M,p.angle)
 }
 function sleeve(s,index){
  const p=s.p,side=index?1:-1;
  const src=s.bars[s.source],dst=s.bars[s.target];
  const c=cos(p.angle),d=sin(p.angle);
  const anchored=s.mode==='hang'||s.phase==='win';
  const end=anchored?src:s.mode==='rescue'?src:dst;
  const u=cos(end.a),v=sin(end.a);
  const x=end.x-p.x-side*v*22,y=end.y-p.y+side*u*22;
  const axis=anchored?1:s.mode==='rescue'?ease(s.modeAge/.55):ease((s.arcT/s.arcMax-.53)*2.2);
  const throwX=side*(48+7*cos(s.t*8.93))+accX,throwY=-18+13*sin(s.t*6.72+side)+accY-.41*p.z;
  const sx=side*23,sy=-17*(1+p.stretch);
  const tx=axis*(x*c+y*d)+(1-axis)*throwX;
  const ty=axis*(-x*d+y*c)+(1-axis)*throwY;
  const limit=min(1,61/max(.01,hypot(tx-sx,ty-sy)));
  const kx=sx+(tx-sx)*limit,ky=sy+(ty-sy)*limit;
  const l=hypot(kx-sx,ky-sy);
  const bend=sqrt(max(5,31**2-.25*l*l));
  const mx=(sx+kx)*.5+side*bend*.96,my=(sy+ky)*.5+13-l*.08+p.stretch*9;
  Object.assign(ropes[index],{x:sx,y:sy,mx,my,kx,ky});
  for(let j=0;j<=Q;j++){
   const f=j/Q,g=1-f;
   const cx=sx*g*g+2*f*g*mx+f*f*kx,cy=sy*g*g+2*f*g*my+f*f*ky;
   const tx=(mx-sx)*g+(kx-mx)*f,ty=(my-sy)*g+(ky-my)*f;
   const d=max(.02,hypot(tx,ty));
   const w=10.8*(1-.17*f);
   for(let i=0;i<=L;i++){
    const u=2*i/L-1;
    set(D*(index*ball+j*(L+1)+i),cx+ty/d*u*w,cy-tx/d*u*w,9*sqrt(max(.016,1-u*u))+2*sin(f*PI))
   }
  }
  light(index*ball,L,Q,p.angle)
 }
 function paintSimple(c,s){
  function joint(x,y,m,n,a,b,j){
   const d=hypot(m-x,n-y);
   c.save();c.translate(x,y);c.rotate(Math.atan2(n-y,m-x)-PI/2);
   c.drawImage(image,j?978:713,a,260,b,-10,-4,20,d+8);c.restore()
  }
  for(let i=0;i<2;i++){
   const {x,y,mx,my,kx,ky}=ropes[i];joint(x,y,mx,my,19,402,i);joint(mx,my,kx,ky,416,314,i)
  }
  const stretch=s.p.stretch;
  c.save();c.scale(1-.55*stretch,1+stretch);
  c.drawImage(image,19,0,688,733,-35,-36,70,72);c.restore()
 }
 function draw(c,s,wet){
  update(s);body(s);sleeve(s,0);sleeve(s,1);
  const dye=clamp(s.dyed+.16*s.stains);
  if(!paint||!paint(c,dye,wet))paintSimple(c,s);
  return {x:lag[6]+.08*accX,y:2*accY*.15}
 }
 return {draw,shaded:!!paint}
}
root.SpinKnit={create};
})(globalThis);
