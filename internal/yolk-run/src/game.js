/* A damped, tilting skillet and a viscous egg membrane. Units: seconds, radians,
   pan coordinates on a 420-wide stage. Input is a normalized thumb displacement. */
(function(root){
'use strict';
const {levels}=root.YolkLevels;
const {sin,cos,atan2,abs,max,min,sqrt,PI}=Math;
const R=29.5,W=164,H=167,ROUND=35,dt=1/120,TAU=2*PI;
const clamp=(x,a=0,b=1)=>max(a,min(b,x));
const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
const S=(x,a,b)=>smooth((x-a)/(b-a)),length=(x,y)=>sqrt(x*x+y*y);
const directions={L:[1,0],R:[-1,0],U:[0,1],D:[0,-1]};
function turner(item){
 const [nx,ny]=directions[item.side];
 return {...item,nx,ny,angle:atan2(-ny,-nx),opening:false,extend:0,speed:0,x:0,y:0,active:false,warn:0,cd:0}
}
function strip(item){
 const u=cos(item.angle),v=sin(item.angle),r=clamp(item.length*.083,12,19);
 return {...item,u,v,r,h:item.length*.5-r}
}
function nearest(b,x,y,out={}){
 const dx=x-b.x,dy=y-b.y,t=clamp(dx*b.u+dy*b.v,-b.h,b.h);
 const u=dx-t*b.u,v=dy-t*b.v,d=length(u,v);
 out.gap=d-b.r-R;out.x=d<.00001?-b.v:u/d;out.y=d<.00001?b.u:v/d;
 return out
}
function create(onEvent=()=>{}){
 const s={};let time=0;
 const n=52,tmp={},amp=new Float64Array(n),speed=new Float64Array(n),base=new Float64Array(n);
 let wobX=0,wobY=0,dx=0,dy=0;
 function phase(k){s.phase=k;s.age=0}
 function emit(key,strength=1,x=s.p.x,y=s.p.y){onEvent(key,clamp(strength),x,y)}
 function reset(level=1){
  const L=levels[clamp(level|0,1,36)-1],{x,y}=L.start;
  const p={x,y,r:R,vx:0,vy:0,z:0,vz:0,stretch:1,axis:0,leanX:0,leanY:0,rotation:0};
  const g={x:x*.36,y:y*.36,vx:0,vy:0,profile:new Float64Array(n),lift:0};
  for(let i=0;i<n;i++){
   const a=TAU*i/n,q=L.id*.41;
   amp[i]=0;speed[i]=0;
   base[i]=g.profile[i]=120+12*sin(3*a+q)+9*cos(4*a-2*q)+6*sin(6*a+q)+3*cos(9*a-q)+1.5*sin(16*a-q)
  }
  time=0;wobX=wobY=dx=dy=0;
  Object.assign(s,{L,p,g,level:L.id,phase:'ready',t:0,clock:0,remaining:L.seconds,age:0,stars:0,
   marks:L.targets.map((t,i)=>({...t,cx:t.x,cy:t.y,a:.6+1.86*i,collected:false,when:-1})),
   strips:L.bacon.map(strip),tools:L.tools.map(turner),count:0,heat:0,peak:0,hot:false,shove:0,hits:0,
   flash:0,collectAt:-4,bumpAt:-4,reason:'',aimX:0,aimY:0,tx:0,ty:0,wx:0,wy:0,dirX:0,dirY:-1,
   tosses:0,cool:0,land:0,lift:0,bumpPower:0,perfect:false,danger:false});
  poses();return s
 }
 function start(){
  if(s.phase==='ready'){phase('play');emit('start');return true}
  return s.phase==='play'
 }
 function tilt(x,y){
  if(!Number.isFinite(x)||!Number.isFinite(y))return;
  const d=length(x,y);if(d<.045){s.aimX=s.aimY=0;return}
  if(!start())return;
  const k=min(1,1/d);s.aimX=x*k;s.aimY=y*k;
  if(d>.17){s.dirX=x/d;s.dirY=y/d}
 }
 function neutral(){s.aimX=s.aimY=0}
 function toss(){
  if(!start()||s.cool>.00001||s.p.z>0)return false;
  const p=s.p;
  let x=s.dirX,y=s.dirY,closest=29;
  // At the foot of a bacon barrier, the snap is normal to its crispy edge.
  for(const b of s.strips){
   const q=nearest(b,p.x,p.y,tmp);
   const intent=q.x*s.dirX+q.y*s.dirY;
   const score=q.gap+Math.max(intent,0)*30;
   if(q.gap<29&&score<closest){
    closest=score;x=-q.x;y=-q.y
   }
  }
  p.vx=p.vx*.19+x*(closest<29?210:149);p.vy=p.vy*.19+y*(closest<29?210:149);
  p.vz=267;p.z=.02;s.cool=1.08;s.tosses++;s.lift=1;emit('hop');return true
 }
 function poses(){
  const L=s.L,t=s.clock;
  if(L.glide){
   for(let i=0;i<s.marks.length;i++){
    const m=s.marks[i];if(m.collected)continue;
    m.x=m.cx+L.glide*sin(t*1.12+2*i);
    m.y=m.cy+L.glide*.59*sin(t*1.85+.74*i)
   }
  }
  for(const u of s.tools){
   const z=t-u.delay,ratio=z<0?-1:(z/u.period)%1;
   const mode=ratio>=0&&ratio<.22;
   if(mode&&!u.opening)emit('warn',.54,u.nx?-u.nx*156:u.lane,u.ny?-u.ny*156:u.lane);
   u.opening=mode;u.warn=mode?S(ratio,0,.045):0;
   const d=S(ratio,.21,.485)*S(ratio,.83,.569)*u.reach;
   u.speed=(d-u.extend)/dt;
   if(u.extend<6&&d>=6)emit('steel',.86,u.nx?-u.nx*147:u.lane,u.ny?-u.ny*147:u.lane);
   u.extend=d;u.active=d>8;u.cd=max(0,u.cd-dt);
   u.x=u.nx?u.nx*(d-185):u.lane;u.y=u.ny?u.ny*(d-185):u.lane
  }
 }
 function quake(nx,ny,v){
  if(v<6)return;
  const f=min(5.8,v*.017);
  dx-=f*(nx*nx-ny*ny);dy-=f*2*nx*ny;
  const center=atan2(-ny,-nx);
  for(let i=0;i<n;i++)speed[i]+=f*25*max(0,cos(center-TAU*i/n))**6;
  s.bumpPower=clamp(v/280)
 }
 function bounce(nx,ny,vx,vy,e,kind){
  const p=s.p,k=-((p.vx-vx)*nx+(p.vy-vy)*ny);
  if(k>0){
   p.vx+=(1+e)*k*nx;p.vy+=(1+e)*k*ny;quake(nx,ny,k);
   if(k>58&&s.t-s.bumpAt>.115){s.bumpAt=s.t;emit(kind,clamp(k/265))}
  }
 }
 function wall(){
  const p=s.p,x=p.x-clamp(p.x,-W+ROUND,W-ROUND),y=p.y-clamp(p.y,-H+ROUND,H-ROUND);
  const d=length(x,y);
  if(d+R>ROUND){
   const a=-x/d,b=-y/d;const z=d+R-ROUND;p.x+=a*z;p.y+=b*z;
   bounce(a,b,0,0,.49,'wall')
  }
 }
 function slide(){
  const p=s.p;
  let hit=false;
  // Capsules represent the bacon. Rounded rectangles represent the leading
  // blades. Contacts use the actual motion of the advancing metal edge.
  for(let pass=0;pass<3;pass++){
   if(p.z<12&&p.vz<=0)for(const b of s.strips){
    const q=nearest(b,p.x,p.y,tmp);
    if(q.gap<0){
     p.x-=q.gap*q.x;p.y-=q.gap*q.y;bounce(q.x,q.y,0,0,.82,'crisp')
    }
   }
   if(p.z<17&&p.vz<=0)for(const u of s.tools){
    if(!u.active)continue;
    const l=(p.x-u.x)*u.nx+(p.y-u.y)*u.ny,k=(p.y-u.y)*u.nx-(p.x-u.x)*u.ny;
    if(l>R||l<-112-R||abs(k)>R+36)continue;
    let x=l-clamp(l,-104,-8),y=k-clamp(k,-28,28),d=length(x,y);
    if(d>=R+8)continue;
    if(d<.01){
     if(l>-32){x=1;y=0;d=l+8}else{x=0;y=k<0?-1:1;d=abs(k)-28}
    }else{x/=d;y/=d}
    const nx=x*u.nx-y*u.ny,ny=y*u.nx+x*u.ny;
    p.x+=(R+8-d)*nx;p.y+=(R+8-d)*ny;
    const v=clamp(u.speed,-170,215);bounce(nx,ny,v*u.nx,v*u.ny,.31,'clang');
    if(pass===0){
     if(u.cd<=0){u.cd=.87;s.heat+=.185;s.flash=.38;s.hits++;emit('hit',.83)}
     hit=true
    }
   }
   wall()
  }
  s.shove=clamp(s.shove+dt*(hit?1.78:-1.43));
  return hit
 }
 function roll(){
  const p=s.p,g=s.g,L=s.L;
  const fx=L.drift*sin(s.t*2.58)*.39,fy=L.drift*cos(s.t*2.16)*.25;
  s.wx+=dt*(289*(s.aimX+fx-s.tx)-26*s.wx);
  s.wy+=dt*(289*(s.aimY+fy-s.ty)-26*s.wy);
  s.tx+=s.wx*dt;s.ty+=s.wy*dt;
  if(p.z>0){
   p.vz-=789*dt;p.z+=p.vz*dt;
   p.vx+=dt*(215*s.tx-.53*p.vx);p.vy+=dt*(215*s.ty-.53*p.vy);
   if(p.z<=0){
    p.z=p.vz=0;s.land=1;
    quake(0,1,285);emit('land',.95)
   }
  }else{
   const drag=4.24*L.grip+.000014*(p.vx*p.vx+p.vy*p.vy);
   const x=p.x-g.x,y=p.y-g.y,d=max(1,length(x,y));
   // When the yolk pulls ahead, albumen stretches and then recoils.
   const tension=(.65+max(0,d-39)*.079);
   p.vx+=dt*(1600*s.tx-p.vx*drag-x*tension+.68*(g.vx-p.vx));
   p.vy+=dt*(1600*s.ty-p.vy*drag-y*tension+.68*(g.vy-p.vy))
  }
  const k=max(1,length(p.vx,p.vy)/299);p.vx/=k;p.vy/=k;
  p.x+=dt*p.vx;p.y+=dt*p.vy;
  const contact=slide();
  const edge=min(W-R-abs(p.x),H-R-abs(p.y));
  const z=p.z>7?0:S(edge,12,1);
  const gain=.89*L.fire*z+(contact?.91:0);
  s.hot=z>.19;s.heat=clamp(s.heat+dt*(gain-(gain<.04?.116:0)));
  s.peak=max(s.heat,s.peak);s.danger=s.hot||s.flash>.02||s.shove>.25;
  p.rotation+=dt*(p.vx+p.vy*.31)/R;
  p.leanX+=(clamp((g.vx-p.vx)/500,-.35,.35)-p.leanX)*dt*11.4;
  p.leanY+=(clamp((g.vy-p.vy)/500,-.35,.35)-p.leanY)*dt*11.4
 }
 function white(){
  const g=s.g,p=s.p;
  const aloft=clamp(p.z/45);
  // Counterpressure from the pan wall holds the viscous white back as
  // the heavier yolk runs to a corner. Redirect the dammed film sideways.
  const wallLoad=max(0,length(g.x/73,g.y/76)-.53);
  const squeeze=111*wallLoad*wallLoad;
  g.vx+=dt*(511*s.tx+(p.x-g.x)*(65-51*aloft)-11*g.vx-squeeze*g.x);
  g.vy+=dt*(511*s.ty+(p.y-g.y)*(65-51*aloft)-11*g.vy-squeeze*g.y);
  g.x=clamp(g.x+dt*g.vx,-111,111);g.y=clamp(g.y+dt*g.vy,-116,116);
  if(g.x*g.vx>0&&abs(g.x)>110)g.vx*=-.34;
  if(g.y*g.vy>0&&abs(g.y)>115)g.vy*=-.34;
  const x=p.x-g.x,y=p.y-g.y;
  const a=atan2(p.vy,p.vx);
  const strain=clamp(length(p.vx,p.vy)/315)*.11;
  dx+=dt*(921*(cos(2*a)*strain-wobX)-17*dx);
  dy+=dt*(921*(sin(2*a)*strain-wobY)-17*dy);
  wobX+=dx*dt;wobY+=dy*dt;
  p.axis=atan2(wobY,wobX)*.5;p.stretch=1+min(.28,length(wobX,wobY));
  // A damped spring ring stores waves around the edge of the egg white.
  for(let i=0;i<n;i++){
   const a=TAU*i/n,ux=cos(a),uy=sin(a),drag=(x*ux+y*uy)*.42;
   const ripple=1.5*sin(i*.76-s.t*3)+1.4*cos(s.t*2.6-i*.9);
   const side=(g.x*ux+g.y*uy)/max(12,length(g.x,g.y));
   const spread=wallLoad*(29-44*side);
   const force=(s.tx*ux+s.ty*uy)*15+drag*(1-aloft)+ripple+spread;
   const deviation=amp[(i+n-1)%n]+amp[(i+1)%n]-2*amp[i];
   speed[i]+=dt*(125*(force-amp[i])+178*deviation-10.6*speed[i]);
  }
  for(let i=0;i<n;i++){
   amp[i]=clamp(amp[i]+dt*speed[i],-54,58);
   g.profile[i]=clamp(base[i]+amp[i],53,169)
  }
 }
 function finish(why){
  neutral();s.reason=why;s.danger=false;
  if(why==='safe'){
   s.stars=s.peak<.37&&s.remaining>=s.L.seconds*.31?3:s.peak<.82?2:1;
   s.perfect=s.stars===3;phase('win');emit('win')
  }else{phase('fry');emit('fry')}
 }
 function advance(){
  s.t+=dt;s.age+=dt;
  if(s.phase==='ready'){white();return}
  if(s.phase==='fry'&&s.age>.81){phase('lose');emit('lose')}
  if(s.phase!=='play'){
   s.p.vx*=.89;s.p.vy*=.89;s.p.z*=.895;s.tx*=.94;s.ty*=.94;
   s.lift*=.93;s.land*=.93;white();return
  }
  s.clock+=dt;s.remaining=max(0,s.L.seconds-s.clock);
  s.lift*=.895;s.land*=.92;s.cool=max(0,s.cool-dt);s.flash=max(0,s.flash-dt);
  s.bumpPower*=.91;
  poses();roll();white();
  if(s.heat>=1||s.shove>=1){finish(s.shove>=.95||s.flash>.01?'blade':'hot');return}
  for(const m of s.marks){
   if(!m.collected&&s.p.z<18&&length(m.x-s.p.x,m.y-s.p.y)<R+10.5){
    m.collected=true;m.when=s.t;s.count++;s.collectAt=s.t;s.heat=max(0,s.heat-.25);
    emit('chive',s.count/s.marks.length,m.x,m.y);
    if(s.count===s.marks.length){finish('safe');return}
   }
  }
  if(s.remaining<=1e-6)finish('time')
 }
 function tick(t){
  if(!Number.isFinite(t)||t<=0)return;
  time+=min(.25,t);
  while(time+1e-10>=dt){advance();time-=dt}
 }
 reset(1);
 return {s,reset,tilt,neutral,toss,tick}
}
root.YolkGame={create,nearest,clamp,smooth,R,W,H};
})(globalThis);
