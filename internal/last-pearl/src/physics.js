/* A 120 Hz rigid-body solver on a 60 Hz shallow-water field.
   One unit is a CSS pixel in the 420-wide portrait composition. No DOM or randomness. */
(function(root){
'use strict';
const {levels}=root.PearlLevels;
const {abs,min,max,sin,cos,hypot,sqrt,exp,floor,PI,atan2}=Math;
const R=180,P=21.5,TAU=2*PI,dt=1/120;
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v;
const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
const ramp=(x,a,b)=>smooth((x-a)/(b-a));
const norm=(x,y)=>sqrt(x*x+y*y);
const wrap=a=>atan2(sin(a),cos(a));
function field(s){
 // Face flux at the circular boundary is zero. The dynamic surface carries
 // inertia after a shake, passing the disturbance to nearby floating bodies.
 const N=23,Z=N*N,C=11,H=18;
 const buf=()=>new Float32Array(Z);
 let u=buf(),v=buf(),h=buf(),uu=buf(),vv=buf(),hh=buf();
 const mask=buf(),xs=buf(),ys=buf(),edge=buf(),nx=buf(),ny=buf(),cells=[];
 for(let j=-10;j<=10;j++)for(let i=-10;i<=10;i++){
  const k=(j+C)*N+i+C,x=i*H,y=j*H,d=norm(x,y);
  if(d>R+.001)continue;
  mask[k]=1;xs[k]=x;ys[k]=y;edge[k]=ramp(d,R-H*1.5,R);
  nx[k]=d?x/d:0;ny[k]=d?y/d:0;cells.push(k)
 }
 const L=new Uint16Array(Z),A=new Uint16Array(Z),B=new Uint16Array(Z),D=new Uint16Array(Z);
 for(const k of cells){
  L[k]=mask[k-1]?k-1:k;A[k]=mask[k+1]?k+1:k;B[k]=mask[k-N]?k-N:k;D[k]=mask[k+N]?k+N:k;
 }
 function reset(){
  for(const a of [u,v,h,uu,vv,hh])a.fill(0);
  for(const k of cells){u[k]=-.047*ys[k];v[k]=.047*xs[k]}
 }
 function sample(x,y,out){
  x=clamp(C+x/H,1,N-2.001);y=clamp(C+y/H,1,N-2.001);
  let i=x|0,j=y|0,k=j*N+i;
  x-=i;y-=j;
  const a=(1-x)*(1-y),b=x*(1-y),c=(1-x)*y,d=x*y;
  out.x=u[k]*a+u[k+1]*b+u[k+N]*c+u[k+N+1]*d;
  out.y=v[k]*a+v[k+1]*b+v[k+N]*c+v[k+N+1]*d;
  return out
 }
 function wake(o,f){
  const r=o.r,rr=r*r,limit=rr*4.5,cx=C+o.x/H,cy=C+o.y/H,z=2.15*r/H;
  const spin=o.spin||0,x0=max(1,Math.ceil(cx-z)),x1=min(N-2,floor(cx+z));
  const y0=max(1,Math.ceil(cy-z)),y1=min(N-2,floor(cy+z));
  for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){
   const k=j*N+i;if(!mask[k])continue;
   const x=xs[k]-o.x,y=ys[k]-o.y,d=x*x+y*y;if(d>limit)continue;
   const w=f*(1-d/limit)**2,dx=o.vx-spin*y,dy=o.vy+spin*x;
   uu[k]+=w*(dx-uu[k]);vv[k]+=w*(dy-vv[k]);
   // Pile-up in front of a moving object, followed by a short depression.
   h[k]=clamp(h[k]+w*.013*(x*dx+y*dy)/r,-19,19)
  }
 }
 function step(){
  const G=1120/60/(2*H),U=49/60/(2*H);
  const rot=s.swirl,ax=s.surge.x*.0145,ay=s.surge.y*.0145;
  for(let n=0;n<cells.length;n++){
   const k=cells[n],l=L[k],r=A[k],a=B[k],b=D[k];
   // Upwind transport, cap the backtrace to keep one cell of support.
   const fx=clamp(u[k]/(H*60),-.49,.49),fy=clamp(v[k]/(H*60),-.49,.49);
   const ix=fx>=0?l:r,iy=fy>=0?a:b;
   let x=u[k]+abs(fx)*(u[ix]-u[k])+abs(fy)*(u[iy]-u[k]);
   let y=v[k]+abs(fx)*(v[ix]-v[k])+abs(fy)*(v[iy]-v[k]);
   x=x*.97+.03*(u[l]+u[r]+u[a]+u[b])*.25-G*(h[r]-h[l])+ax-rot*.034*ys[k];
   y=y*.97+.03*(v[l]+v[r]+v[a]+v[b])*.25-G*(h[b]-h[a])+ay+rot*.034*xs[k];
   uu[k]=x;vv[k]=y
  }
  for(const block of s.ice)wake(block,.13);
  wake(s.pearl,.18);
  for(let n=0;n<cells.length;n++){
   const k=cells[n];let x=uu[k],y=vv[k];
   const vn=(x*nx[k]+y*ny[k])*edge[k];
   x-=vn*nx[k];y-=vn*ny[k];
   const drag=.976/(1+(x*x+y*y)*.0000005);
   uu[k]=x*drag;vv[k]=y*drag
  }
  for(let n=0;n<cells.length;n++){
   const k=cells[n],l=L[k],r=A[k],a=B[k],b=D[k];
   const div=(r===k?-uu[k]:uu[r])-(l===k?-uu[k]:uu[l])+(b===k?-vv[k]:vv[b])-(a===k?-vv[k]:vv[a]);
   hh[k]=clamp(.831*h[k]+.038*(h[l]+h[r]+h[a]+h[b])-U*div,-18,18)
  }
  let swap=u;u=uu;uu=swap;swap=v;v=vv;vv=swap;swap=h;h=hh;hh=swap
 }
 function splash(x,y,speed){
  const k=(C+Math.round(y/H))*N+C+Math.round(x/H);
  if(mask[k])h[k]=min(17,h[k]+speed*.035)
 }
 return {sample,step,splash,reset};
}
function orientation(b){
 const u=b.angle;b.c=cos(u);b.sn=sin(u);
}
function square(t,index){
 const [x,y,r,a]=t,corner=.30*r,mass=1.65*(r/31)**2;
 const b={x,y,r,vx:0,vy:0,angle:a,spin:0,corner,core:r-corner,m:1/mass,I:1.5/(mass*r*r),homeX:x,homeY:y,homeA:a,id:index};
 orientation(b);return b
}
// Signed distance to the Minkowski sum of an oriented box and a circular fillet.
function distance(b,x,y){
 const dx=x-b.x,dy=y-b.y,t=abs(dx*b.c+dy*b.sn)-b.core,z=abs(-dx*b.sn+dy*b.c)-b.core;
 return (t>0&&z>0?norm(t,z):max(t,z))-b.corner
}
function cover(s,q,x,y,skip){
 const dx=x-q.x,dy=y-q.y,inv=1/(.0001+dx*dx+dy*dy);
 let shield=0;
 for(const b of s.ice){
  if(b===skip)continue;
  const ox=b.x-q.x,oy=b.y-q.y,t=clamp((ox*dx+oy*dy)*inv);
  const ax=dx*t-ox,ay=dy*t-oy,limit=b.r*1.42+8;
  if(ax*ax+ay*ay>limit*limit)continue;
  const d=distance(b,q.x+dx*t,q.y+dy*t);
  shield=max(shield,ramp(d,9,-3));if(shield>=1)break
 }
 return shield
}
function mouth(i,dual){
 const x=dual?(i?-65:65):19,y=dual?-80:-83;
 return {x,y,r:dual?20.5:22,vx:0,vy:0,angle:i?-2.18:-.96,power:0,warning:0,blocked:0,lift:0,
  originX:x,originY:y,sip:0,sealed:false,age:0,sign:i?-1:1,mask:0}
}
function create(send=()=>{}){
 const s={};const water=field(s),sample={x:0,y:0};
 let acc=0,ticks=0,events={},catcher=null,locked=false,stretchX=0,stretchY=0,sx=0,sy=0;
 let preRim=0,oldShake=0,oldTilt=0;
 function emit(name,strength=1,x=0,y=0,kind='',gap=0){
  if(gap&&events[name]!==undefined&&s.time-events[name]<gap)return;
  events[name]=s.time;send(name,clamp(strength),{x,y,kind})
 }
 function reset(n=1){
  const level=clamp(Number(n)|0,1,levels.length),L=levels[level-1];
  const pearl={x:0,y:98,r:P,vx:0,vy:0,angle:0,stretch:1,capture:0,trap:0,m:1,I:0,spin:0};
  Object.assign(s,{level,L,phase:'ready',time:0,elapsed:0,phaseTime:0,remaining:L.duration,stars:0,down:false,
   target:{x:0,y:98},pearl,ice:L.layout.map(square),straws:L.duo?[mouth(0,true),mouth(1,true)]:[mouth(0,false)],
   tilt:{x:0,y:0},surge:{x:0,y:0},swirl:.045,rim:null,danger:0,closeCalls:0,blocks:0,loss:'',shake:0,still:0,anchorX:0,anchorY:98});
  acc=0;ticks=0;events={};catcher=null;locked=false;stretchX=stretchY=sx=sy=0;oldShake=oldTilt=preRim=-1;
  water.reset();return s
 }
 function phase(name){s.phase=name;s.phaseTime=0}
 function press(x,y){
  if((s.phase!=='ready'&&s.phase!=='play')||!Number.isFinite(x)||!Number.isFinite(y))return false;
  if(s.phase==='ready'){phase('play');for(const q of s.straws)q.warning=0;emit('start')}
  s.down=true;move(x,y);return true
 }
 function move(x,y){
  if(!s.down||s.phase!=='play'||!Number.isFinite(x)||!Number.isFinite(y))return false;
  const a=min(1,(R-4)/max(.01,hypot(x,y)));
  s.target.x=x*a;s.target.y=y*a;return true
 }
 function lift(){s.down=false}
 function impulse(o,x,y,nx,ny,f){
  o.vx+=nx*f*o.m;o.vy+=ny*f*o.m;
  if(o.I)o.spin=clamp(o.spin+((x-o.x)*ny-(y-o.y)*nx)*o.I*f,-5.8,5.8)
 }
 function bounce(nx,ny,speed){
  const strain=clamp(.012*speed,0,3.45);
  sx-=strain*(nx*nx-ny*ny);sy-=strain*2*nx*ny
 }
 function contact(a,b,nx,ny,x,y,pen){
  // n points from a to b, or from the fixed glass into the fluid.
  const ra=a?(x-a.x)*ny-(y-a.y)*nx:0,rb=(x-b.x)*ny-(y-b.y)*nx;
  const avx=a?a.vx-(y-a.y)*a.spin:0,avy=a?a.vy+(x-a.x)*a.spin:0;
  const vx=b.vx-(y-b.y)*b.spin-avx,vy=b.vy+(x-b.x)*b.spin-avy;
  const speed=-(vx*nx+vy*ny),sum=(a?a.m:0)+b.m;
  if(speed>0){
   const player=b===s.pearl,elastic=speed<14?0:player?.55:a?.47:.43;
   const j=(1+elastic)*speed/(sum+(a?a.I*ra*ra:0)+b.I*rb*rb);
   if(a)impulse(a,x,y,-nx,-ny,j);impulse(b,x,y,nx,ny,j);
   const ta=a?(x-a.x)*nx+(y-a.y)*ny:0,tb=(x-b.x)*nx+(y-b.y)*ny;
   const f=clamp((vx*ny-vy*nx)/(sum+(a?a.I*ta*ta:0)+b.I*tb*tb),-.115*j,.115*j);
   if(a)impulse(a,x,y,ny,-nx,f);impulse(b,x,y,-ny,nx,f);
   if(player&&speed>12)bounce(nx,ny,speed);
   if(speed>(player?34:25)){
    water.splash(x,y,speed);
    emit(player?'bump':'ice',.11+speed/262,x,y,a?'ice':'rim',player?.08:.062)
   }
  }
  // Split positional correction to avoid injecting kinetic energy into a stack.
  const z=max(0,pen-.004)*.94/sum;
  if(a){a.x-=z*nx*a.m;a.y-=z*ny*a.m}
  b.x+=z*nx*b.m;b.y+=z*ny*b.m
 }
 function glass(o){
  if(o===s.pearl){
   const d=norm(o.x,o.y);if(d<=R-o.r)return;
   const nx=o.x/d,ny=o.y/d;contact(null,o,-nx,-ny,nx*R,ny*R,d+o.r-R);return
  }
  if(o.x*o.x+o.y*o.y<(R-o.r*1.32)**2)return;
  const a=o.core*o.c,b=o.core*o.sn;
  for(let i=-1;i<2;i+=2)for(let j=-1;j<2;j+=2){
   const x=o.x+i*a-j*b,y=o.y+i*b+j*a,d=norm(x,y);
   if(d>R-o.corner)contact(null,o,-x/d,-y/d,x/d*R,y/d*R,d+o.corner-R)
  }
 }
 function beadBlock(b,p){
  const dx=p.x-b.x,dy=p.y-b.y;
  if(dx*dx+dy*dy>(b.r*1.32+p.r)**2)return;
  const u=dx*b.c+dy*b.sn,v=dy*b.c-dx*b.sn;
  let x=u-clamp(u,-b.core,b.core),y=v-clamp(v,-b.core,b.core),d=norm(x,y);
  if(d>=p.r+b.corner)return;
  if(d>.0001){x/=d;y/=d}else if(abs(u)>=abs(v)){x=u<0?-1:1;y=0;d=abs(u)-b.core}else{x=0;y=v<0?-1:1;d=abs(v)-b.core}
  const nx=b.c*x-b.sn*y,ny=b.sn*x+b.c*y;
  contact(b,p,nx,ny,p.x-p.r*nx,p.y-p.r*ny,p.r+b.corner-d)
 }
 function pair(a,b){
  const x=b.x-a.x,y=b.y-a.y;
  if(x*x+y*y>((a.r+b.r)*1.32)**2)return;
  let depth=Infinity,nx=0,ny=0;
  // SAT of the inner rectangles expanded by the two corner radii.
  for(let k=0;k<4;k++){
   const o=k<2?a:b,u=k%2?-o.sn:o.c,v=k%2?o.c:o.sn;
   const sep=u*x+v*y,ra=a.core*(abs(u*a.c+v*a.sn)+abs(v*a.c-u*a.sn));
   const rb=b.core*(abs(u*b.c+v*b.sn)+abs(v*b.c-u*b.sn));
   const d=ra+rb+a.corner+b.corner-abs(sep);
   if(d<=0)return;
   if(d<depth){const sign=sep<0?-1:1;depth=d;nx=u*sign;ny=v*sign}
  }
  if(depth<a.corner+b.corner){
   // For corner-to-corner contacts, the face normals alone are insufficient.
   for(let k=0;k<2;k++){
    const o=k?b:a,m=k?a:b;
    for(let i=-1;i<2;i+=2)for(let j=-1;j<2;j+=2){
     const px=o.x-m.x+o.core*(i*o.c-j*o.sn),py=o.y-m.y+o.core*(i*o.sn+j*o.c);
     const u=px*m.c+py*m.sn,v=py*m.c-px*m.sn;
     if(abs(u)<=m.core||abs(v)<=m.core)continue;
     const dx=u-clamp(u,-m.core,m.core),dy=v-clamp(v,-m.core,m.core),d=norm(dx,dy);
     if(d<.0001)continue;
     const ax=(m.c*dx-m.sn*dy)/d,ay=(m.sn*dx+m.c*dy)/d;
     const qx=o.c*ax+o.sn*ay,qy=o.c*ay-o.sn*ax;
     if(qx*i>0||qy*j>0)continue;
     const z=o.corner+m.corner-d;
     if(z<=0)return;
     if(z<depth){depth=z;nx=k?ax:-ax;ny=k?ay:-ay}
    }
   }
  }
  // Intersect the support features on the contact tangent. A flat hit has
  // zero angular impulse through the centre, an off-axis one produces spin.
  let left=-Infinity,right=Infinity,px=0,py=0;
  for(let k=0;k<2;k++){
   const o=k?b:a,side=k?-1:1;
   const u=nx*o.c+ny*o.sn,v=ny*o.c-nx*o.sn;
   const sx=abs(u)<.024?0:u>0?1:-1,sy=abs(v)<.024?0:v>0?1:-1;
   const tx=o.x+side*(o.core*(sx*o.c-sy*o.sn)+nx*o.corner);
   const ty=o.y+side*(o.core*(sx*o.sn+sy*o.c)+ny*o.corner);
   const z=ty*nx-tx*ny,w=sx&&sy?0:o.core;
   if(k===0){left=z-w;right=z+w}
   else if(w>0&&left===right){left=right=clamp(left,z-w,z+w)}
   else if(w===0&&right>left){left=right=clamp(z,left,right)}
   else {left=max(left,z-w);right=min(right,z+w)}
   px+=tx*.5;py+=ty*.5
  }
  const delta=(left+right)*.5-(py*nx-px*ny);
  contact(a,b,nx,ny,px-delta*ny,py+delta*nx,depth)
 }
 function collisions(){
  const {ice,pearl}=s;
  for(let pass=0;pass<5;pass++){
   for(let i=0;i<ice.length;i++){
    const b=ice[i];
    for(let k=i+1;k<ice.length;k++)pair(b,ice[k]);
    beadBlock(b,pearl);glass(b)
   }
   glass(pearl)
  }
 }
 function weather(){
  const t=s.elapsed,L=s.L,p=s.pearl;
  let tx=0,ty=0,fx=0,fy=0,rot=L.spin+.043*cos(t*1.8);
  const u=t*(L.shake===5?.51:.41),pulse=floor(u),q=u-pulse;
  if(L.shake){
   const k=L.shake,osc=sin(TAU*q)*sin(PI*q),w=sin(TAU*q*2)*sin(PI*q);
   s.shake=abs(osc);
   if(pulse!==oldShake&&q>.03){oldShake=pulse;emit('shake',.77)}
   if(k===1||k===5){fx=osc*1210;fy=w*(k===5?970:180)}
   if(k===2){rot+=.76*osc;fx=510*w;fy=450*osc}
   if(k===3){fx=980*osc;fy=670*w;rot+=osc*1.26}
   if(k===4){fx=430*w;fy=1250*osc;rot+=.63*w}
   if(k===5)rot+=w*1.57
  }
  if(L.tilt){
   const k=L.tilt,z=t/(k===4?2.62:3.36),i=floor(z),v=z-i;
   const scale=ramp(v,0,.25)*ramp(v,.91,.67);
   const angle=k===1?PI*i:k===2?1.08*t:k===3?.6+i*2.59:-.86+i*2.49;
   tx=cos(angle)*(k===2?.84:scale);ty=sin(angle)*(k===2?.84:scale);
   if(i!==oldTilt&&v>.035){oldTilt=i;emit('tilt',.7,tx*150,ty*150,'rim')}
  }
  if(L.drink){
   const z=t-L.duration*L.withdraw;
   if(z>-.36){
    const f=ramp(z,-.36,.44);
    for(const a of s.straws)a.lift=f
   }
   if(z>=.18){
    const variant=L.drink,period=3.24-variant*.11,progress=(z-.18)/period;
    const id=floor(progress),v=progress-id;
    if(id!==preRim){
     const prev=s.rim?s.rim.angle:PI/2;
     let target=norm(p.x,p.y)>28?atan2(p.y,p.x):prev+2.64;
     if(id&&variant===2)target=prev+PI;
     if(id&&variant===4)target=prev+2.38;
     if(variant===5)target=(id%2)*PI+.18;
     s.rim={angle:target,half:.67+variant*.063,warning:0,power:0,base:target};
     preRim=id;emit('warn',.86,cos(target)*R,sin(target)*R,'rim')
    }
    const rim=s.rim,wind=variant===1?.39:.32;
    if((variant===3||variant===6)&&v<wind*.56){
     const desired=atan2(p.y,p.x);rim.angle+=clamp(wrap(desired-rim.angle),-.014,.014)
    }
    const nx=cos(rim.angle),ny=sin(rim.angle);
    const amt=ramp(v,wind,wind+.145)*ramp(v,.96,.755);
    if(amt>.01&&rim.power<=.01)emit('gulp',.92,nx*R,ny*R,'rim');
    rim.power=amt;rim.warning=ramp(v,0,.078)*ramp(v,wind+.087,wind);
    const slope=amt+.32*rim.warning;
    tx=nx*slope;ty=ny*slope;fx*=.46;fy*=.46;rot*=.35
   }
  }
  s.tilt.x=tx;s.tilt.y=ty;s.swirl=rot;
  s.surge.x=fx+tx*935;s.surge.y=fy+ty*935
 }
 function straws(){
  const L=s.L,t=s.elapsed,p=s.pearl;
  // Unload while the tip is still in the drink. Once the tip moves above
  // the surface, its old position must exert neither a sink nor a warning.
  const wet=L.drink?ramp(t-L.duration*L.withdraw,-.36,-.52):1;
  for(let i=0;i<s.straws.length;i++){
   const a=s.straws[i],sgn=a.sign,duo=L.duo;
   const period=L.period*(i&&duo==='drift'?1.37:1);
   const shift=i?(duo==='sync'?0:duo==='relay'?.5:duo==='cross'?.27:.41):L.offset;
   const total=t/period+shift,z=total-floor(total);
   const end=.92,begin=end-L.thirst,wind=max(.012,begin-.63/period);
   const entrance=ramp(t,.61,.94);
   const pull=ramp(z,begin,begin+.101)*ramp(z,end,end-.115)*wet;
   const power=pull*entrance;
   const warning=max(ramp(z,wind,wind+.077)*ramp(z,begin+.063,begin)*wet,pull*(1-entrance));
   if(warning>.06&&a.warning<=.06)emit('warn',.69,a.x,a.y,'straw',.21);
   if(power>.08&&a.power<=.08)emit('slurp',.55*L.suction,a.x,a.y,'straw',.18);
   a.power=power;a.warning=warning;
   const dx=p.x-a.x,dy=p.y-a.y,d=max(.1,norm(dx,dy)),k=ramp(d,20,126);
   let tx=p.x,ty=p.y,v=0;
   const drift=sin(t*1.75+L.id*.36),idle=1-power;
   if(L.route==='hook')v=sgn*drift*97*k;
   if(L.route==='arc')v=sgn*(54+28*cos(t*2.5))*k;
   if(L.route==='zig')v=sgn*83*sin(t*3.1+.8)*k;
   if(L.route==='lead'){
    const time=duo?(i?.015:.085)+.045*idle:.126+.054*idle;
    tx+=p.vx*time;ty+=p.vy*time
   }
   if(L.route==='coast'){tx+=p.x*.19+43*idle*drift;ty+=p.y*.19}
   if(duo){
    const l=max(10,norm(p.x,p.y));
    const spread=duo==='tango'?1.54*t:duo==='cross'?1.27*t+.54:atan2(p.y/l,p.x/l)+PI*.5;
    const dist=duo==='sync'?32:duo==='relay'?100*idle:57*(1-.63*power);
    tx+=cos(spread)*dist*sgn;ty+=sin(spread)*dist*sgn;
    if(i===1&&duo==='sentry'){tx=cos(-1.24*t)*128;ty=sin(-1.24*t)*128}
    if(duo==='cross'){tx+=sgn*43*cos(t*2.27);ty+=sgn*36*sin(t*2.27)}
   }
   tx-=v*dy/d;ty+=v*dx/d;
   // An unchanging target gives the drinker time to line up the next sip.
   // Only steering changes. Ice still blocks the flow and the timing stays visible.
   const focus=i===0?ramp(s.still,1.05,2.25):0;
   tx+=focus*(p.x+p.vx*.067-tx);ty+=focus*(p.y+p.vy*.067-ty);
   const push=norm(tx,ty)/(R-a.r-4);if(push>1){tx/=push;ty/=push}
   const u=tx-a.x,w=ty-a.y,mag=max(.1,norm(u,w));
   const cap=L.speed*(1-.30*power)*(duo==='drift'&&i?.72:duo?.90:1)*(1+.48*focus);
   const rate=min(6,cap/mag)*(1-.6*a.blocked*power)*(1-a.lift);
   const ax=u*rate-a.vx,ay=w*rate-a.vy,rate2=min(dt*9,dt*815/max(.01,norm(ax,ay)));
   a.vx+=ax*rate2;a.vy+=ay*rate2;
   a.x+=a.vx*dt;a.y+=a.vy*dt;
   a.angle=(i?-2.18:-.96)-a.x*.0015+.023*sin(t*3+i*PI)
  }
  if(s.straws.length>1){
   const [a,b]=s.straws,x=a.x-b.x,y=a.y-b.y,d=norm(x,y);
   const z=max(0,a.r+b.r+2-d)*.5/max(.001,d);
   a.x+=z*x;a.y+=z*y;b.x-=z*x;b.y-=z*y
  }
  for(const a of s.straws){
   const d=max(1,norm(a.x,a.y)/(R-a.r-3));a.x/=d;a.y/=d;
   let plug=0;
   for(const b of s.ice){
    const dist=distance(b,a.x,a.y);
    plug=max(plug,ramp(dist,a.r*.88,-a.r*.52));
    // Ice can stick to the mouth during a sip. On release it slides off.
    if(dist<a.r&&a.power>.04){
     const gain=(.2+.8*a.power)*dt*3.6;
     b.vx+=(a.vx-b.vx)*gain;b.vy+=(a.vy-b.vy)*gain;
     b.spin+=(a.vy*(a.x-b.x)-a.vx*(a.y-b.y))*gain*.00035
    }
   }
   a.blocked=plug*(1-a.lift);
   const covered=cover(s,a,p.x,p.y,null);
   a.mask=covered;
   if(a.blocked>.68&&a.power>.32&&!a.sealed){
    a.sealed=true;s.blocks++;emit('block',a.blocked,a.x,a.y,'straw',.27)
   }
   if(a.blocked<.29||a.power<.045)a.sealed=false
  }
 }
 // Local sink velocities are algebraic terms added to the unsteady surface.
 // Solid-angle loss at the mouth and a segment test model the ice's wake.
 function sampleFlow(x,y,out,skip){
  water.sample(x,y,out);let u=out.x,v=out.y;
  for(let i=0;i<s.straws.length;i++){
   const q=s.straws[i],a=q.power+.037*q.warning;
   if(a<.002)continue;
   const dx=q.x-x,dy=q.y-y,d=sqrt(dx*dx+dy*dy+36);
   const shade=skip===s.pearl?q.mask:cover(s,q,x,y,skip);
   const blocked=skip&&skip!==s.pearl?q.blocked*.65:q.blocked;
   const f=(1-.97*blocked)*(1-.958*shade)*a*s.L.suction*(s.L.duo?.90:1);
   const speed=(f*347*56*56)/((d+27)*(d+27)*d);
   const swirl=q.sign*.19;
   u+=(dx-dy*swirl)*speed;v+=(dy+dx*swirl)*speed
  }
  if(s.rim?.power){
   const rim=s.rim,nx=cos(rim.angle),ny=sin(rim.angle);
   const advance=(x*nx+y*ny)/R,lateral=(-x*ny+y*nx)/R;
   const factor=rim.power*(149+72*advance);
   u+=factor*(nx+.37*ny*lateral);v+=factor*(ny-.37*nx*lateral)
  }
  const d=x*x+y*y;
  if(d>152*152){
   const wall=ramp(d,152*152,180*180)*(x*u+y*v)/d;
   u-=x*wall;v-=y*wall
  }
  out.x=u;out.y=v;return out
 }
 function flow(x,y,out={}){return sampleFlow(x,y,out,null)}
 function solids(){
  const p=s.pearl;
  for(const b of s.ice){
   const x=b.x,y=b.y;
   sampleFlow(x,y,sample,b);
   const drag=3.45*(31/b.r);
   b.vx+=dt*((sample.x-b.vx)*drag+s.surge.x*.34);
   b.vy+=dt*((sample.y-b.vy)*drag+s.surge.y*.34);
   const side=b.r*.73;
   water.sample(x+side,y,sample);let curl=sample.y;
   water.sample(x-side,y,sample);curl-=sample.y;
   water.sample(x,y+side,sample);curl-=sample.x;
   water.sample(x,y-side,sample);curl+=sample.x;
   b.spin=clamp(b.spin+dt*(curl/(4*side)-b.spin)*2.85,-5,5);
   const z=max(1,norm(b.vx,b.vy)/247);
   b.vx/=z;b.vy/=z;b.x+=b.vx*dt;b.y+=b.vy*dt;b.angle+=b.spin*dt;orientation(b)
  }
  sampleFlow(p.x,p.y,sample,p);
  // On release the short coasting phase becomes an entrained drift.
  // Terminal speed in steady water is now ~85% of the local current.
  const drag=s.down?1.65:3.9+2.95*ramp(s.still,.15,.64);
  let ax=sample.x*5.8+s.surge.x*.68-p.vx*drag,ay=sample.y*5.8+s.surge.y*.68-p.vy*drag;
  const pour=s.rim?.power||0;
  if(pour){
   // As milk drains the pearl rolls down the sloping base. The low side
   // has a much faster current. Move uphill before the warning disappears.
   const nx=cos(s.rim.angle),ny=sin(s.rim.angle),grade=(nx*p.x+ny*p.y)/R;
   const slope=pour*(1300+1350*grade);
   ax+=nx*slope;ay+=ny*slope
  }
  if(s.down){
   const x=s.target.x-p.x,y=s.target.y-p.y,d=max(.01,norm(x,y));
   const u=min(13,305/d);
   const fx=(x*u-p.vx)*19,fy=(y*u-p.vy)*19,z=max(1,norm(fx,fy)/(3630-1130*pour));
   ax+=fx/z;ay+=fy/z
  }
  const cap=max(1,norm(ax,ay)/4930);
  p.vx+=dt*ax/cap;p.vy+=dt*ay/cap;
  const z=max(1,norm(p.vx,p.vy)/355);p.vx/=z;p.vy/=z;
  p.x+=p.vx*dt;p.y+=p.vy*dt;
  collisions()
 }
 function shape(){
  const p=s.pearl,speed=norm(p.vx,p.vy);
  let a=speed>16?atan2(p.vy,p.vx):p.angle,gain=.095*min(1,speed/280);
  const fresh=s.danger>.17&&catcher;
  if(fresh){
   gain+=.26*s.danger;
   a=atan2(catcher.y-p.y,catcher.x-p.x);
   if(s.phase==='caught')gain=.33+.74*p.capture
  }
  // Twice-angle representation avoids discontinuities when the major and
  // minor axes swap during a bounce. The renderer preserves cross-section.
  sx+=dt*(720*(gain*cos(2*a)-stretchX)-22*sx);
  sy+=dt*(720*(gain*sin(2*a)-stretchY)-22*sy);
  stretchX+=sx*dt;stretchY+=sy*dt;
  const size=norm(stretchX,stretchY);
  if(size>.002)p.angle+=.5*wrap(atan2(stretchY,stretchX)-2*p.angle);
  p.stretch=1+min(s.phase==='caught'?1.2:.45,size)
 }
 function evaluate(){
  const p=s.pearl;
  let exposure=0,danger=0,nearest=null;
  for(const q of s.straws){
   const d=norm(q.x-p.x,q.y-p.y),effective=q.power*(1-q.blocked)*(1-q.mask);
   const risk=ramp(d,88,19)*(effective+.26*q.warning);
   if(risk>danger){danger=risk;nearest=q}
   const suck=ramp(d,q.r+21,q.r+3)*ramp(effective,.36,.91);
   exposure=max(exposure,suck)
  }
  if(s.rim){
   const a=s.rim,nx=cos(a.angle),ny=sin(a.angle),depth=p.x*nx+p.y*ny,d=norm(p.x,p.y);
   const f=ramp(depth/max(1,d),cos(a.half+.074),cos(a.half-.063));
   const risk=f*ramp(d,78,151)*(a.power+.3*a.warning);
   if(risk>danger){danger=risk;nearest={x:R*nx,y:R*ny}}
   exposure=max(exposure,f*ramp(d,123,151)*ramp(a.power,.32,.85))
  }
  catcher=nearest;
  p.trap=clamp(p.trap+dt*(exposure*(s.level<4?2.18:2.70)-(1-exposure)*2.36));
  if(s.straws[0].lift>0&&!s.rim)p.trap=0;
  s.danger=clamp(max(p.trap,danger));
  if(!locked&&p.trap>=.31){locked=true;s.closeCalls++}
  if(p.trap<.025)locked=false;
  if(p.trap>=1){
   s.loss=s.rim?'rim':'straw';phase('caught');lift();
   if(!catcher)catcher={x:p.x,y:p.y};
   p.startX=p.x;p.startY=p.y;
   emit('caught',1,p.x,p.y,s.loss);return
  }
  if(s.remaining<=1e-7){
   s.elapsed=s.L.duration;s.remaining=0;phase('win');lift();
   s.stars=s.closeCalls===0?3:s.closeCalls<=2?2:1;
   for(const a of s.straws){a.warning=0;a.power=0}
   if(s.rim){s.rim.warning=0;s.rim.power=0}
   s.danger=0;p.trap=0;emit('win',1,p.x,p.y,'pearl')
  }
 }
 function idle(){
  const t=s.time,p=s.pearl;
  p.x=sin(t*1.29)*3.15;p.y=98+sin(t*1.6)*2.4;
  for(let i=0;i<s.ice.length;i++){
   const b=s.ice[i];b.x=b.homeX+sin(i+t)*2;b.y=b.homeY+cos(i+t*1.4)*1.9;
   b.angle=b.homeA+.054*sin(i*2+t*.83);orientation(b)
  }
  for(let i=0;i<s.straws.length;i++){
   const q=s.straws[i];q.x=q.originX+sin(t*1.73+i*2)*4.5;q.y=q.originY+cos(t*1.27+i*2)*4;
   q.warning=.19+.15*sin(t*3.7+i*2)
  }
 }
 function advance(){
  s.time+=dt;s.phaseTime+=dt;
  if(s.phase==='ready'){idle();return}
  const p=s.pearl;
  if(s.phase==='play'){
   s.elapsed+=dt;s.remaining=max(0,s.L.duration-s.elapsed);
   if(s.down&&norm(s.target.x-s.anchorX,s.target.y-s.anchorY)>5){
    s.anchorX=s.target.x;s.anchorY=s.target.y;s.still=0
   }else s.still+=dt;
   weather();straws();if(!(ticks++&1))water.step();solids();evaluate();shape();
  }else if(s.phase==='caught'){
   const t=clamp(s.phaseTime/.61);
   p.capture=t*t*(2-t);
   p.x=p.startX+(catcher.x-p.startX)*smooth(t);p.y=p.startY+(catcher.y-p.startY)*smooth(t);
   p.vx*=.91;p.vy*=.91;shape();
   if(t>=1){phase('lose');emit('lose',1,p.x,p.y,s.loss)}
  }else if(s.phase==='win'){
   p.vx*=.88;p.vy*=.88;shape()
  }
 }
 function tick(seconds){
  if(!Number.isFinite(seconds)||seconds<=0)return;
  acc+=min(seconds,.25);
  while(acc>=dt-1e-10){advance();acc-=dt}
 }
 reset(1);
 return {s,reset,press,move,lift,tick,flow}
}
root.PearlPlay={create};
})(globalThis);
