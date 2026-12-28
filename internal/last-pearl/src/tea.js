/* Surface film for the tea cup. A damped height field and an advected milk
   concentration share the gameplay velocity field. No images are required. */
(function(scope){
'use strict';
const TAU=Math.PI*2,W=81,N=2*W-1,D=360,HALF=D/2,CELL=D/(W-1),CLOUD=16;
const clamp=(x,lo=0,hi=1)=>Math.min(hi,Math.max(lo,x));
const flat=n=>new Float32Array(n*n);
const colorways=[
 // concentrated sweet tea, body, cream
 [[113,48,19],[209,148,99],[255,235,206]],
 [[85,32,12],[185,103,56],[255,226,179]],
 [[101,44,16],[195,128,81],[251,217,170]],
 [[80,38,76],[173,118,151],[253,221,216]],
 [[57,63,17],[153,158,80],[254,240,198]],
 [[119,42,6],[220,128,52],[255,229,160]]
];
function rng(seed){
 return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
}
function canvas(w,h=w){
 const c=document.createElement('canvas');c.width=w;c.height=h;return c;
}
function interp(a,n,x,y){
 const col=x|0,row=y|0,f=x-col,g=y-row,i=col+row*n;
 const p=a[i]+f*(a[i+1]-a[i]),q=a[i+n]+f*(a[i+n+1]-a[i+n]);
 return p+g*(q-p)
}
function satHermite(t){return t*t*(3-2*t)}
// Initial tea and cream concentrations: layer the base, fold it around three
// stirring centres, then add a separate fine emulsion. Optionally seed with
// luminance from a top-down tea study. The entire scalar field can move.
function concentrate(picture){
 const random=rng(50904),lattice=flat(64),seed=flat(N),fine=flat(N);
 for(let i=0;i<lattice.length;i++)lattice[i]=random()-.5;
 function noise(x,y){
  x+=256;y+=256;
  const i=x|0,j=y|0,u=satHermite(x-i),v=satHermite(y-j),a=(j&63)*64,b=((j+1)&63)*64;
  const l=i&63,r=(i+1)&63;
  return (lattice[a+l]*(1-u)+lattice[a+r]*u)*(1-v)+(lattice[b+l]*(1-u)+lattice[b+r]*u)*v;
 }
 let data=null,mean=0,dev=0;
 if(picture)try{
  const g=canvas(N).getContext('2d',{willReadFrequently:true});
  g.drawImage(picture,0,0,N,N);
  const rgba=g.getImageData(0,0,N,N).data;
  data=flat(N);
  for(let i=0;i<data.length;i++){
   const u=i*4;
   data[i]=.25*rgba[u]+.5*rgba[u+1]+.25*rgba[u+2];
   mean+=data[i];dev+=data[i]*data[i]
  }
  mean/=data.length;dev=Math.sqrt(Math.max(0,dev/data.length-mean*mean));
  if(dev<4)data=null;
 }catch(_){data=null}
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
  const k=i+N*j,ox=(i-W+1)/(W-1),oy=(j-W+1)/(W-1);
  let x=ox,y=oy;
  for(let h=0;h<3;h++){
   const u=x-(h===0?-.43:h===1?.41:.17),v=y-(h===0?.26:h===1?-.43:.54);
   const r2=u*u+v*v,z=(h===0?3.6:h===1?-3.2:3.1)*Math.exp(-(h===0?3.3:h===1?5.4:8.3)*r2);
   const c=Math.cos(z),s=Math.sin(z);
   x+=u*(c-1)-v*s;y+=v*(c-1)+u*s
  }
  const a=x*1.95+.4*noise(x*3.1,y*3.1)+.17*noise(ox*8,oy*8);
  const b=y*2.1+.6*noise(x*2.2-6,y*3.1)+.16*noise(ox*10+8,oy*9);
  const marble=.83*noise(a+2,b+5)+.32*noise(2.7*a,2.7*b)+.12*noise(6*a,7*b)+.04*noise(14*a,15*b);
  const ribbon=Math.exp(-Math.abs(marble+.17)*38);
  const c=clamp(.54+.83*marble+.17*ribbon+.071*noise(ox*16,oy*16),.04,.998);
  seed[k]=data?clamp(.532+.162*(data[k]-mean)/dev+.23*(c-.5),.02,.995):c;
  fine[k]=clamp(.5+.58*noise(a*6,b*6)+.22*noise(ox*27,oy*27)+.13*random()-.065)
 }
 return {seed,fine}
}
// Uniform 4.5 px grid, reflecting side walls. Extrapolation beyond the circle
// only supplies the one-cell stencil at the wall; no wave energy wraps around.
function simulation(source,flow){
 const h=flat(W),v=flat(W),u=flat(W),w=flat(W),pot=flat(W),q=flat(W);
 const wall=new Uint8Array(W*W),ghost=[],x0=flat(W),y0=flat(W);
 const velX=flat(CLOUD+1),velY=flat(CLOUD+1),vec={x:0,y:0};
 for(let j=0;j<W;j++)for(let i=0;i<W;i++){
  const k=i+j*W,x=i*CELL-HALF,y=j*CELL-HALF,r=Math.hypot(x,y);
  x0[k]=x;y0[k]=y;
  if(r>HALF-1||!i||!j||i===W-1||j===W-1){
   wall[k]=1;
   const z=(HALF-5)/r;
   const m=Math.round((x*z+HALF)/CELL)+W*Math.round((y*z+HALF)/CELL);
   ghost.push(k,m)
  }
 }
 const dye=flat(N),temp=flat(N),lo=flat(N),hi=flat(N),base=flat(N);
 let fieldWait=0,paintWait=0,time=0;
 function reset(n){
  const transform=n>1?(n*3)%8:0;
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){
   let a=transform&1?N-1-i:i,b=transform&2?N-1-j:j;
   if(transform&4){let t=a;a=b;b=t}
   const k=i+N*j,m=a+b*N;dye[k]=base[k]=clamp(source.seed[m]+.092*(source.fine[m]-.5));
  }
  fieldWait=paintWait=time=0;h.fill(0);v.fill(0);u.fill(0);w.fill(0);pot.fill(0)
 }
 function sample(s){
  const f=CLOUD+1;
  for(let j=0;j<f;j++)for(let i=0;i<f;i++){
   const k=i+j*f,x=i*D/CLOUD-HALF,y=j*D/CLOUD-HALF;
   const r=Math.sqrt(x*x+y*y),z=r>179?179/r:1;
   if(flow&&r<HALF+32){
    const vel=flow(x*z,y*z,vec)||vec;
    velX[k]=clamp(vel.x||0,-490,490);velY[k]=clamp(vel.y||0,-490,490)
   }else{velX[k]=velY[k]=0}
  }
  const speed=s.phase==='ready'?1.1:1,stamp=Math.sin(time*.93);
  const twirl=speed*(.013+.008*stamp);
  const lean=1.6*Math.sin(time*.86+.6);
  for(let j=0;j<W;j++){
   const gy=Math.min(j/(W-1)*CLOUD,CLOUD-.001);
   for(let i=0;i<W;i++){
    const gx=Math.min(i/(W-1)*CLOUD,CLOUD-.001),k=i+j*W;
    const x=x0[k],y=y0[k];
    const phase=(1-(x*x+y*y)/32400);
    u[k]=.77*interp(velX,f,gx,gy)-y*twirl+lean*phase;
    w[k]=.77*interp(velY,f,gx,gy)+x*twirl+stamp*phase;
   }
  }
 }
 // Moving bodies drive a pressure dipole at the detached end of their wake.
 function body(p,r,amp){
  const speed=Math.sqrt(p.vx*p.vx+p.vy*p.vy)||0;
  if(speed<1)return;
  const size=1.82*r,iv=1/r,scale=amp*.007/(1+.0028*speed);
  const l=Math.max(0,((p.x-size+HALF)/CELL)|0),t=Math.max(0,((p.y-size+HALF)/CELL)|0);
  const b=Math.min(W-1,(p.y+size+HALF)/CELL),right=Math.min(W-1,(p.x+size+HALF)/CELL);
  for(let j=t;j<=b;j++)for(let i=l;i<=right;i++){
   const k=i+j*W,a=(x0[k]-p.x)*iv,c=(y0[k]-p.y)*iv,r2=a*a+c*c;
   if(r2<3.2){
    const d=(r2-.62)*1.6;
    const fade=satHermite(clamp((3.2-r2)*.555556));
    q[k]+=(a*p.vx+c*p.vy)*scale*fade/(1+d*d);
   }
  }
 }
 function pressure(s){
  q.fill(0);
  const tx=s.tilt?.x||0,ty=s.tilt?.y||0;
  if(tx||ty)for(let k=0;k<q.length;k++)q[k]=(tx*x0[k]+ty*y0[k])*.005;
  body(s.pearl,s.pearl.r,1.4);
  for(const p of s.ice)body(p,p.r*1.1,.85);
  for(const p of s.straws){
   const a=clamp(p.power)*(1-.81*clamp(p.blocked||0));
   body(p,p.r,.45);
   if(a<.01)continue;
   const cs=Math.cos(time*7.7),sn=Math.sin(time*7.7);
   const r=p.r*3.6,t=Math.max(0,((p.y-r+HALF)/CELL)|0),l=Math.max(0,((p.x-r+HALF)/CELL)|0);
   const b=Math.min(W-1,(p.y+r+HALF)/CELL),right=Math.min(W-1,(p.x+r+HALF)/CELL);
   for(let j=t;j<=b;j++)for(let i=l;i<=right;i++){
    const k=i+j*W,x=x0[k]-p.x,y=y0[k]-p.y;
    const d2=(x*x+y*y)/(p.r*p.r);
    if(d2>12)continue;
    const spiral=.29*(x*cs+y*sn)/p.r;
    q[k]-=a*satHermite(clamp((12-d2)/6))*(2.25+spiral+.12*Math.sin(d2*1.2-time*9))/(1+.85*d2)
   }
  }
 }
 // Semi-implicit discretization of a damped free-surface wave equation.
 // c = 146 px/s, dt <= 1/54 s => Courant number < .61 (5-point Laplacian).
 function wave(dt){
  const dtv=dt*54,damp=1/(1+dt*3.4),a=.36*dtv;
  // A small viscosity term attenuates sub-grid capillary chatter.
  for(let k=0;k<h.length;k++)pot[k]=h[k]-q[k]+.094*v[k];
  for(let k=0;k<ghost.length;k+=2)pot[ghost[k]]=pot[ghost[k+1]];
  for(let k=W+1;k<h.length-W-1;k++){
   if(wall[k])continue;
   const lap=pot[k-1]+pot[k+1]+pot[k-W]+pot[k+W]-4*pot[k];
   v[k]=(v[k]+a*lap-.013*dtv*pot[k])*damp;
   h[k]=clamp(h[k]+v[k]*dtv,-2.8,2.8)
  }
  for(let k=0;k<ghost.length;k+=2)h[ghost[k]]=h[ghost[k+1]];
 }
 const dx=flat(N),dy=flat(N);
 function path(dt){
  const scale=(N-1)/D*dt;
  for(let j=0;j<N;j++){
   const y=Math.min(W-1.001,j*.5);
   for(let i=0;i<N;i++){
    const k=j*N+i,x=Math.min(W-1.001,i*.5);
    dx[k]=interp(u,W,x,y)*scale;dy[k]=interp(w,W,x,y)*scale
   }
  }
 }
 // Bounded MacCormack advection preserves the thin streaks of milk without
 // the ringing of a raw high-order update or long-term semi-Lagrangian blur.
 function advect(sheet,target,amount){
  const high=N-1.001;
  for(let j=0,k=0;j<N;j++)for(let i=0;i<N;i++,k++){
   let x=clamp(i-dx[k],0,high),y=clamp(j-dy[k],0,high);
   const ix=x|0,iy=y|0,o=iy*N+ix;
   x-=ix;y-=iy;
   const a=sheet[o],b=sheet[o+1],c=sheet[o+N],d=sheet[o+N+1];
   temp[k]=(a+(b-a)*x)*(1-y)+(c+(d-c)*x)*y;
   hi[k]=Math.max(a,b,c,d);lo[k]=Math.min(a,b,c,d);
  }
  for(let j=0,k=0;j<N;j++)for(let i=0;i<N;i++,k++){
   const x=clamp(i+dx[k],0,high),y=clamp(j+dy[k],0,high);
   // Save old values: no read of sheet except the current cell on this pass.
   const corrected=clamp(temp[k]+.46*(sheet[k]-interp(temp,N,x,y)),lo[k],hi[k]);
   sheet[k]=corrected+(target[k]-corrected)*amount
  }
 }
 // An impact drives a compact, zero-mean velocity pulse at the contact point.
 // The outgoing wave reflects from the glass and interferes with other wakes.
 function impact(x,y,strength){
  const sigma=8+4*strength,scale=1/(sigma*sigma),span=2.65*sigma;
  const i0=Math.max(1,Math.floor((x-span+HALF)/CELL)),i1=Math.min(W-2,(x+span+HALF)/CELL);
  const j0=Math.max(1,Math.floor((y-span+HALF)/CELL)),j1=Math.min(W-2,(y+span+HALF)/CELL);
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
   const k=i+j*W,ax=x0[k]-x,ay=y0[k]-y,d2=(ax*ax+ay*ay)*scale;
   if(!wall[k]&&d2<7)v[k]+=strength*1.37*(1-d2)*Math.exp(-d2)
  }
 }
 function advance(s,dt){
  dt=clamp(dt,0,.085);time+=dt;
  fieldWait-=dt;paintWait+=dt;
  if(fieldWait<=0){sample(s);fieldWait=.030}
  if(dt>0){
   pressure(s);
   const ticks=Math.ceil(dt*54);for(let n=0;n<ticks;n++)wave(dt/ticks);
   if(paintWait>=(s.phase==='play'?.013:.031)){
    path(paintWait);
    advect(dye,base,.102*paintWait);paintWait=0
   }
  }
 }
 return {h,u,w,dye,reset,advance,impact}
}

// Compute optical normals and milk density once for both renderers.
function film(f,a,gxMap,gyMap){
 const {dye,h}=f;
 // Face-centred derivatives, smoothed transversely. Interpolating the normals
 // prevents a cell boundary from acting like an optical edge under refraction.
 for(let k=W+1;k<h.length-W-1;k++){
  const d1=h[k+W+1]-h[k-W-1],d2=h[k-W+1]-h[k+W-1];
  gxMap[k]=.25*(h[k+1]-h[k-1])+.125*(d1+d2);
  gyMap[k]=.25*(h[k+W]-h[k-W])+.125*(d1-d2)
 }
 let k=0;
 for(let y=0;y<N;y++){
  const gy=clamp(y*.5,.01,W-1.001);
  const j=gy|0,t=gy-j;
  for(let x=0;x<N;x++,k++){
   const gx=clamp(x*.5,.01,W-1.001),i=gx|0,u=gx-i;
   const b=j*W+i;
   const l=h[b],r=h[b+1],ll=h[b+W],rr=h[b+W+1];
   const height=(l+(r-l)*u)*(1-t)+(ll+(rr-ll)*u)*t;
   const slopeX=interp(gxMap,W,gx,gy),slopeY=interp(gyMap,W,gx,gy);
   const m=k*4;
   a[m]=255*dye[k];
   a[m+1]=clamp(128+202*slopeX,0,255);
   a[m+2]=clamp(128+202*slopeY,0,255);
   a[m+3]=clamp(128+51*height,0,255);
  }
 }
}
const vertex=`
attribute vec2 a;
varying vec2 p;
void main(){p=a;gl_Position=vec4(a.x,-a.y,0.,1.);}
`;
const fragment=`
precision highp float;
varying vec2 p;
uniform vec3 syrup;
uniform vec3 milk;
uniform vec3 cream;
uniform sampler2D film;
uniform sampler2D grain;
uniform vec3 lean;
void main(){
 float radius=length(p);
 vec2 uv=(p*.5+.5)*.99379+.0031056;
 vec4 field=texture2D(film,uv);
 vec2 slope=field.gb-vec2(.50196);
 float h=field.a-.502;
 vec3 freckle=texture2D(grain,uv+.03*slope+vec2(h*.004,-h*.003)).rgb-.5;
 vec2 ripple=vec2(freckle.x*.010,freckle.y*.009);
 vec2 bend=slope*.038+ripple*(.23+.24*abs(h));
 float c=texture2D(film,uv+bend).r;
 float creaminess=.013*freckle.r+.010*freckle.b;
 c=clamp(c+creaminess+.45*h*field.r,0.,1.);
 vec3 dark=mix(syrup,milk,smoothstep(-.07,.66,c));
 vec3 body=mix(dark,cream,smoothstep(.357,.999,c));
 // Edge meniscus, ripples, and window reflection all use a common surface normal.
 vec2 q=p-slope*2.1-lean.xy*.088+freckle.rg*.012;
 float edge=smoothstep(.80,1.,radius);
 q+=edge*p*.23;
 float incidence=(p.x*.71+p.y*.69);
 body*=.995-.053*incidence+.028*dot(lean.xy,p)-.165*edge;
 body+=vec3(.96,.61,.19)*(.21*edge*(.7+.5*incidence));
 body+=vec3(1.,.92,.8)*(.008*freckle.b+.20*h-.100*dot(slope,vec2(1.,.65)));
 // Plane of the softbox plus a narrow capillary highlight over the moving film.
 vec2 glint=vec2(q.x*.88+q.y*.47,q.y*.88-q.x*.47)-vec2(-.764,-.123);
 vec2 dist=abs(glint);
 float pane=1.-smoothstep(.165,.234,dist.x);
 pane*=1.-smoothstep(.378,.484,dist.y);
 pane*=.5+.5*smoothstep(.009,.04,abs(glint.x-.029));
 pane*=.5+.5*smoothstep(.009,.042,abs(glint.y+.045));
 float cap=max(0.,-.69*slope.x-.62*slope.y);
 float shine=.115*pane+.52*smoothstep(.13,.34,cap)+.072*smoothstep(.05,.29,length(slope));
 body=mix(body,vec3(1.,.985,.938),clamp(shine,0.,.8));
 gl_FragColor=vec4(body,1.);
}`;
function webgl(dpr){
 const size=Math.min(612,Math.max(360,(dpr||1)*334|0));
 const c=canvas(size);
 const gl=c.getContext('webgl',{alpha:false,antialias:false,depth:false,stencil:false,preserveDrawingBuffer:false,powerPreference:'low-power'});
 if(!gl)throw Error('WebGL unavailable');
 const program=gl.createProgram();
 function bind(type,source){
  const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
  gl.attachShader(program,s);gl.deleteShader(s)
 }
 bind(gl.VERTEX_SHADER,vertex);bind(gl.FRAGMENT_SHADER,fragment);
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);
 const loc=k=>gl.getUniformLocation(program,k);
 const attr=gl.getAttribLocation(program,'a'),vbo=gl.createBuffer();
 gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0);
 function texture(i,name,n,data){
  gl.activeTexture(gl.TEXTURE0+i);
  const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,n,n,0,gl.RGBA,gl.UNSIGNED_BYTE,data);
  gl.uniform1i(loc(name),i);return t
 }
 const noise=new Uint8Array(4*384*384),rnd=rng(744);
 for(let j=0;j<noise.length;j++)noise[j]=rnd()*255;
 const grain=texture(1,'grain',384,noise),map=texture(0,'film',N,null);
 const colors=['syrup','milk','cream'].map(loc),lean=loc('lean');
 gl.viewport(0,0,size,size);
 return {
  mode:'webgl',
  draw(ctx,data,palette,s){
   if(gl.isContextLost())throw Error('lost surface');
   gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,N,N,gl.RGBA,gl.UNSIGNED_BYTE,data);
   for(let i=0;i<3;i++){const z=palette[i];gl.uniform3f(colors[i],z[0]/255,z[1]/255,z[2]/255)}
   gl.uniform3f(lean,s.tilt?.x||0,s.tilt?.y||0,0);
   gl.drawArrays(gl.TRIANGLES,0,3);ctx.drawImage(c,-HALF,-HALF,D,D);
  },
  destroy(){gl.deleteTexture(grain);gl.deleteTexture(map);gl.deleteBuffer(vbo);gl.deleteProgram(program)}
 }
}
function shade2d(){
 const c=canvas(N),g=c.getContext('2d',{alpha:false}),image=g.createImageData(N,N),pixels=image.data;
 const light=flat(N),refl=flat(N),noise=flat(N),random=rng(2709);
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
  const x=i/80-1,y=j/80-1,k=j*N+i;
  light[k]=.994-.038*(x+y)-.11*satHermite(clamp((Math.hypot(x,y)-.80)/.2));
  refl[k]=clamp((.235-Math.abs(x*.88+y*.47+.764))/.064)*clamp((.484-Math.abs(y*.88-x*.47+.123))/.091);
  noise[k]=(random()-.5)*5
 }
 return {
  mode:'canvas',
  draw(ctx,a,pal){
   const [brown,gold,white]=pal;
   for(let k=0,i=0;k<light.length;k++,i+=4){
    const slope=128-.52*a[i+1]-.48*a[i+2],h=a[i+3]-128;
    const t=clamp((a[i]+.23*h)*.003922),q=satHermite(clamp((t+.07)/.73)),u=satHermite(clamp((t-.357)/.642));
    const spec=clamp(.107*refl[k]+.005*clamp(slope-21,0,90));
    const shade=light[k]*(1-spec),value=spec*249+.17*slope+.207*h+noise[k];
    for(let z=0;z<3;z++)pixels[i+z]=((brown[z]*(1-q)+gold[z]*q)*(1-u)+white[z]*u)*shade+value;
    pixels[i+3]=255
   }
   g.putImageData(image,0,0);ctx.drawImage(c,-HALF,-HALF,D,D)
  },
  destroy(){}
 }
}

// Tracer bubbles drift with the same velocity field, clustering and
// disappearing through the straw. Their highlight stays fixed to the light.
function bubbles(field){
 const halo=canvas(80),g=halo.getContext('2d');
 g.translate(39,39);
 const shine=g.createRadialGradient(-5,-3,1,0,0,37);
 [[0,'#42210c44'],[.52,'#401a0e66'],[.65,'#4c170e8a'],[.71,'#764523a0'],[.79,'#ffead660'],[.89,'#fff9e680'],[1,'#ebd7b400']].forEach(([i,c])=>shine.addColorStop(i,c));
 g.fillStyle=shine;g.fillRect(-40,-40,80,80);
 g.strokeStyle='#fff9eab8';g.lineCap='round';g.lineWidth=6;
 g.beginPath();g.arc(0,0,27,.10,1.62);g.stroke();
 g.fillStyle='#fffffa';g.beginPath();g.ellipse(-9,-14,9,5,-.54,0,TAU);g.fill();
 g.fillStyle='#fff8d689';g.beginPath();g.arc(5,-15,3,0,TAU);g.fill();
 let random=rng(9980),foam=[],distance=0,index=0;
 const wake=Array.from({length:23},()=>({life:0}));
 function place(p,initial=false){
  const a=random()*TAU,r=(initial?74:135)+random()*(initial?96:34);
  p.x=Math.cos(a)*r;p.y=Math.sin(a)*r;p.vx=p.vy=0;
  p.age=initial?1+random()*4:0;p.life=5+random()*7;
  return p
 }
 function reset(n){
  random=rng(17471*n+383);foam.length=distance=index=0;
  for(const p of wake)p.life=0;
  for(let i=0;i<24;i++){
   const p=place({r:i%4===0?2.7+1.9*random():.9+1.4*random()},true);
   foam.push(p);
   for(let m=1;m<(i%4===0?4:2);m++){
    const a=random()*TAU,d=p.r*(1.3+random()*.54);
    foam.push({...p,x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d,r:p.r*(.25+.28*random())})
   }
  }
 }
 function emit(x,y,vx,vy,r,life){
  const p=wake[index];index=(index+1)%wake.length;
  p.x=x;p.y=y;p.vx=vx;p.vy=vy;p.r=r;p.life=life;p.age=0
 }
 function impact(x,y,strength){
  for(let n=0;n<2+3*strength;n++){
   const a=random()*TAU,u=Math.cos(a),v=Math.sin(a),speed=126+random()*146;
   emit(x+4*u,y+4*v,u*speed,v*speed,.59+1.12*random(),.35+random()*.38)
  }
 }
 function draw(ctx,s,dt){
  const z=1-Math.exp(-14*dt);
  ctx.save();
  for(const p of foam){
   const x=clamp((p.x+HALF)/CELL,0,W-1.001),y=clamp((p.y+HALF)/CELL,0,W-1.001);
   p.vx+=(interp(field.u,W,x,y)-p.vx)*z;p.vy+=(interp(field.w,W,x,y)-p.vy)*z;
   p.x+=p.vx*dt;p.y+=p.vy*dt;p.age+=dt;
   let fade=clamp(p.age*2.3)*clamp((p.life-p.age)*1.45);
   for(const t of s.straws)if(t.power>.15){
    const d=Math.hypot(t.x-p.x,t.y-p.y);
    if(d<t.r*.84){p.age=p.life;break}
    fade*=clamp((d-.85*t.r)/(1.18*t.r))
   }
   const d=Math.hypot(p.x,p.y);fade*=clamp((178-d)*.2);
   if(d>=178||p.age>p.life){place(p);continue}
   ctx.globalAlpha=.9*fade;
   const r=p.r;ctx.drawImage(halo,p.x-r,p.y-r,r*2,r*2)
  }
  const b=s.pearl,speed=Math.hypot(b.vx,b.vy);
  if(s.phase==='play'&&speed>115){
   distance+=speed*dt;
   if(distance>22){
    distance%=22;
    const u=b.vx/speed,v=b.vy/speed,span=(random()<.5?-1:1)*b.r*.72;
    const x=b.x-b.r*.85*u-span*v,y=b.y-b.r*.85*v+span*u;
    const size=.72+random()*.88;
    emit(x,y,14*u-v*span,14*v+u*span,size,.49+random()*.33);
    if(random()<.55)emit(x+u*3,y+v*3,18*u-v*span,18*v+u*span,size*.61,.45)
   }
  }
  for(const p of wake){
   if(p.life<=0)continue;
   if((p.age+=dt)>=p.life||p.x*p.x+p.y*p.y>174*174){p.life=0;continue}
   const x=(p.x+HALF)/CELL,y=(p.y+HALF)/CELL;
   p.vx+=(interp(field.u,W,x,y)-p.vx)*z*.57;
   p.vy+=(interp(field.w,W,x,y)-p.vy)*z*.57;
   p.x+=p.vx*dt;p.y+=p.vy*dt;
   const progress=p.age/p.life,r=p.r*(1.14-progress*.34);
   ctx.globalAlpha=.86*(1-progress*progress)*clamp(p.age*27);
   ctx.drawImage(halo,p.x-r,p.y-r,2*r,2*r)
  }
  ctx.restore()
 }
 return {draw,reset,impact}
}
function create({picture=null,dpr=1,flow=null}={}){
 const fields=simulation(concentrate(picture),flow),foam=bubbles(fields);
 const pixels=new Uint8Array(N*N*4),gxMap=flat(W),gyMap=flat(W);
 let level=0,renderer,reason='';
 function fallback(e){reason=e?.message||'Canvas mode';renderer?.destroy();renderer=shade2d()}
 try{renderer=webgl(dpr)}catch(e){fallback(e)}
 function reset(n=1){level=n;fields.reset(n);foam.reset(n)}
 function event(name,strength,detail){
  if((name!=='ice'&&name!=='bump')||!Number.isFinite(detail?.x)||!Number.isFinite(detail?.y))return;
  const amp=clamp(strength||0,.12,1);
  fields.impact(detail.x,detail.y,amp);
  if(amp>.32)foam.impact(detail.x,detail.y,amp)
 }
 function render(ctx,s,dt=0){
  const next=s.level||1;
  if(next!==level)reset(next);
  const palette=colorways[s.L?.chapter||0]||colorways[0];
  dt=clamp(dt||0,0,.085);
  fields.advance(s,dt);film(fields,pixels,gxMap,gyMap);
  ctx.save();ctx.beginPath();ctx.arc(0,0,HALF,0,TAU);ctx.clip();
  try{renderer.draw(ctx,pixels,palette,s)}catch(e){
   fallback(e);renderer.draw(ctx,pixels,palette,s)
  }
  foam.draw(ctx,s,dt);
  ctx.restore()
 }
 return {render,reset,event,get mode(){return renderer.mode},get reason(){return reason},destroy(){renderer.destroy()}}
}
scope.PearlTea={create};
})(globalThis);
