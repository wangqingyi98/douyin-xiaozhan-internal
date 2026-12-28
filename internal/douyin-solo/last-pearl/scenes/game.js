export const art={"glass":"detail/assets/glass.jpg","ice":"detail/assets/ice.png","tea":"detail/assets/tea.jpg"};
export const sounds={"block":"detail/assets/block.mp3","bump":"detail/assets/bump.mp3","caught":"detail/assets/caught.mp3","eddy":"detail/assets/eddy.mp3","glass":"detail/assets/glass.mp3","gulp":"detail/assets/gulp.mp3","ice":"detail/assets/ice.mp3","lose":"detail/assets/lose.mp3","release":"detail/assets/release.mp3","reset":"detail/assets/reset.mp3","shake":"detail/assets/shake.mp3","slurp":"detail/assets/slurp.mp3","start":"detail/assets/start.mp3","tap":"detail/assets/tap.mp3","tilt":"detail/assets/tilt.mp3","tube":"detail/assets/tube.mp3","warn":"detail/assets/warn.mp3","win":"detail/assets/win.mp3"};
export function create(host){
const root={};const {canvas,ctx,W,H,dpr,images}=host;
/* Angles increase clockwise. All authored courses use the same 180-unit glass. */
(function(root){
'use strict';
const chapters=[
 ['第一口','吸管一靠近，就往侧面闪。'],
 ['借冰藏身','把方冰隔在中间，堵住吸管口。'],
 ['谁在摇杯','跟着水流拐弯，避开回来的浪。'],
 ['双管夹击','看准哪根先吸，从另一头溜走。'],
 ['杯底失衡','杯子要歪了，提前往高处游。'],
 ['拔管直喝','吸管拔走后，躲开亮起的杯沿。']
].map(([name,description])=>({name,description}));
// x, y, half-side, angle. Distinct gaps, masses and lines of sight around the player.
const beds={
 gate:[[-97,-4,35,.37],[103,31,30,-.5],[-64,-109,29,-.27]],
 coast:[[-108,44,31,.16],[77,-25,33,-.39],[-57,-77,31,.35]],
 hook:[[-95,3,32,.37],[96,72,30,.27],[87,-49,33,-.49]],
 bridge:[[-107,-50,29,-.19],[-24,5,35,.25],[102,12,37,-.56]],
 raft:[[-105,55,32,.37],[107,40,34,-.58],[-16,-6,37,.24],[-75,-99,29,.16]],
 loose:[[-118,4,31,-.27],[115,7,29,.22],[-51,-92,32,.64],[83,89,29,-.62]],
 creek:[[-88,80,32,.34],[88,75,31,-.35],[-95,-44,33,-.36],[86,-52,31,.29]],
 bar:[[-98,8,32,.32],[-9,13,35,-.19],[86,17,34,.27],[85,-93,27,-.44]],
 eye:[[-92,68,32,.17],[84,79,31,.28],[2,-1,30,-.43],[-98,-34,32,.48],[107,-46,29,.2]],
 pair:[[-113,24,33,-.58],[103,34,33,.39],[0,-15,29,-.12]],
 cape:[[-89,77,31,.22],[103,66,32,-.41],[-94,-9,30,-.51],[62,-5,31,.23]],
 isle:[[-100,31,33,-.47],[98,39,33,.24],[-7,3,34,.23],[6,-103,27,-.48]],
 bay:[[-92,73,32,.3],[90,80,31,-.43],[-115,-28,29,-.32],[104,-19,30,.42],[3,4,32,.34]],
 arch:[[-117,-27,30,.23],[0,-8,37,.18],[110,-4,33,-.49]]
};
// Each route changes how the moving tip seeks the player, not just its speed.
// Name, hint, duration, ice bed, route, sip period, tracking speed, optional modifiers.
const levels=[];
function cup(name,hint,duration,bed,route,period,speed,extras={}){
 const id=levels.length+1,chapter=Math.floor((id-1)/6);
 levels.push({id,chapter,name,hint,duration,bed,route,period,speed,layout:beds[bed],
  suction:1,thirst:.54,shake:0,tilt:0,duo:'',drink:0,withdraw:1,spin:0,offset:0,
  ...extras});
}
cup('别吸我呀','拖着珍珠跑，别贴着管口',9,'gate','follow',3.25,104,{suction:.78,thirst:.49});
cup('绕个弯','横着躲，别顺着吸管逃',10,'coast','hook',3.05,117,{suction:.83});
cup('等它换气','趁吸力变弱钻过空隙',10,'hook','follow',2.7,122,{suction:1.08,thirst:.42});
cup('吸管扫过来','吸管走弧线，往反方向绕',11,'bridge','arc',3.3,132,{spin:.38});
cup('回马枪','当心吸管回头，再闪一次',11,'gate','zig',2.55,138,{offset:.22});
cup('一大口','长吸开始前就要动起来',12,'loose','follow',3.45,139,{thirst:.69,suction:1.08});
cup('挡箭冰','让大冰块挡住管口',11,'bridge','follow',3.2,140,{thirst:.63,suction:1.15});
cup('浮冰筏','推着方冰一起走',12,'raft','hook',3.1,148,{suction:1.1});
cup('沿岸漂移','绕过两侧的浮冰，别挤在杯壁',12,'loose','coast',2.9,149,{spin:.5});
cup('一线生机','冰缝太窄，就从旁边绕',13,'creek','lead',3.1,153,{suction:1.14});
cup('拆冰墙','慢推冰角，给自己开条路',13,'bar','zig',2.8,158,{thirst:.61});
cup('碎冰满杯','趁冰堵住吸管，赶快换位置',14,'eye','arc',2.8,166,{suction:1.21,spin:-.47});
cup('左右晃晃','跟着浪头，往旁边闪',12,'gate','follow',3.15,147,{shake:1});
cup('打个旋儿','沿着漩涡转，少走直线',13,'raft','arc',3,154,{shake:2,spin:.86});
cup('风向变了','水流会掉头，留出回旋余地',13,'hook','zig',2.9,164,{shake:3});
cup('浪过冰桥','趁涌浪推开冰块，穿过中央',14,'bar','lead',2.95,165,{shake:4,thirst:.57});
cup('反着搅','绕开冰块，小心第二股浪',14,'creek','hook',2.8,171,{shake:2,spin:-1.04,suction:1.14});
cup('摇匀再喝','摇杯时小心冰，停下来防吸管',15,'eye','coast',2.64,178,{shake:5,thirst:.59,suction:1.18});
cup('来分一口','两根吸管会轮流吸',13,'pair','follow',3.3,133,{duo:'relay',thirst:.43,suction:.94});
cup('双人舞','先避开靠近你的那根',14,'cape','arc',3.25,143,{duo:'tango',spin:.42});
cup('十字交叉','两根吸管交叉时从侧边跑',15,'isle','zig',3.1,148,{duo:'cross',thirst:.53});
cup('一快一慢','快管停下，还有慢管在吸',15,'pair','hook',2.87,154,{duo:'drift',shake:1});
cup('守株待兔','一根守在外围，另一根会追你',16,'bay','coast',2.87,161,{duo:'sentry',suction:1.16});
cup('干杯','两根一起吸，先找冰掩护',16,'isle','lead',3.03,155,{duo:'sync',shake:3,thirst:.57});
cup('杯子歪了','看倾斜方向，提前往高处游',14,'bridge','follow',3,155,{tilt:1,thirst:.58});
cup('杯底绕圈','低处在变，沿着杯底横移',15,'gate','coast',3,167,{tilt:2,spin:.48});
cup('逆流而上','别让浪把你送到吸管边',15,'loose','zig',2.91,174,{tilt:3,shake:4});
cup('一边倒','杯底一倾斜，朝斜上方躲',16,'eye','arc',3.15,181,{tilt:4,suction:1.23,thirst:.61});
cup('冰山滑下来','避开滑来的冰和另一根吸管',17,'bay','hook',3.05,149,{tilt:1,duo:'relay',shake:1});
cup('天旋地转','绕开吸管，跟着斜面转弯',18,'isle','lead',2.86,156,{tilt:2,duo:'drift',spin:-.78});
cup('拔管了','吸管拔走后，远离发亮的杯沿',15,'gate','follow',2.9,165,{drink:1,withdraw:.46});
cup('换个方向喝','亮边会换位置，提前回到杯心',16,'loose','lead',2.83,167,{drink:2,withdraw:.41,shake:1});
cup('杯沿追来啦','亮边会追你，别贴边不动',17,'creek','arc',2.76,181,{drink:3,withdraw:.4,spin:.6});
cup('倒着也能喝','杯子一歪就往另一边躲',18,'bar','zig',2.95,172,{tilt:3,drink:4,withdraw:.43,shake:3});
cup('你一口我一口','两根吸管拔起后，留意两侧',20,'bay','hook',2.89,173,{duo:'tango',drink:5,withdraw:.49,shake:2});
cup('最后一滴','先躲双管，再逃出大口吞咽',22,'isle','lead',2.84,158,{duo:'cross',drink:6,withdraw:.47,shake:4,tilt:2,suction:1.02,thirst:.51});
root.PearlLevels={chapters,levels};
})(root);

;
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
})(root);

;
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
function shade2d(){
 const c=canvas(N),g=c.getContext('2d'),image=g.createImageData(N,N),pixels=image.data;
 const mask=new Uint8ClampedArray(N*N),light=flat(N),refl=flat(N),noise=flat(N),random=rng(2709);
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
  const x=i/80-1,y=j/80-1,k=j*N+i;
  mask[k]=255*clamp((1.0005-Math.hypot(x,y))*81);light[k]=.994-.038*(x+y)-.11*satHermite(clamp((Math.hypot(x,y)-.80)/.2));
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
    pixels[i+3]=mask[k]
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
 renderer=shade2d()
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
  ctx.save();
  try{renderer.draw(ctx,pixels,palette,s)}catch(e){
   fallback(e);renderer.draw(ctx,pixels,palette,s)
  }
  foam.draw(ctx,s,dt);
  ctx.restore()
 }
 return {render,reset,event,get mode(){return renderer.mode},get reason(){return reason},destroy(){renderer.destroy()}}
}
scope.PearlTea={create};
})(root);

;
/* Canvas art is expressed in cup units. The shader and the collision model share
   the same origin, radius and clockwise angles. Photo atlases supply material only. */
(function(root){
'use strict';
const PI=Math.PI,TAU=PI*2,cos=Math.cos,sin=Math.sin,clamp=(x,min=0,max=1)=>Math.max(min,Math.min(max,x)),ease=u=>(u=clamp(u),u*u*(3-2*u));
const bean='#482417',red='#bf311c',paper='#fff8dc',sea='#006555';
function color(g,stops){stops.forEach((k,i)=>Array.isArray(k)?g.addColorStop(...k):g.addColorStop(i/(stops.length-1),k));return g}
function disk(c,x,y,r,paint){c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=paint;c.fill()}
function egg(c,x,y,w,h,paint,a=0){c.beginPath();c.ellipse(x,y,w,h,a,0,TAU);c.fillStyle=paint;c.fill()}
function haze(c,x,y,w,h,col,rot=0){
 c.save();c.translate(x,y);c.rotate(rot);c.scale(w,h);
 disk(c,0,0,1,color(c.createRadialGradient(0,0,0,0,0,1),[col,col.slice(0,7)+'00']));c.restore()
}
function round(c,x,y,w,h,r,bg,line,d=1){
 const p=new Path2D();r=Math.min(w/2,h/2,r);
 p.moveTo(x+r,y);p.arcTo(x+w,y,x+w,y+h,r);p.arcTo(x+w,y+h,x,y+h,r);p.arcTo(x,y+h,x,y,r);p.arcTo(x,y,x+w,y,r);p.closePath();
 if(bg){c.fillStyle=bg;c.fill(p)}
 if(line){c.strokeStyle=line;c.lineWidth=d;c.stroke(p)}
 return p
}
function stroke(c,p,col,w){c.strokeStyle=col;c.lineWidth=w;c.stroke(typeof p==='string'?new Path2D(p):p)}
function ring(c,x,y,r,a,b,col,w){
 c.beginPath();c.arc(x,y,r,a,b);c.strokeStyle=col;c.lineWidth=w;c.stroke()
}
function glyph(c,text,x,y,size,ink,weight=700,edge,style='normal'){
 c.font=style==='pop'?'400 '+size+'px '+host.font:weight+' '+size+'px '+host.sans;
 c.textAlign='center';c.textBaseline='middle';
 if(edge){c.lineWidth=edge[1];c.strokeStyle=edge[0];c.strokeText(text,x,y)}
 c.fillStyle=ink;c.fillText(text,x,y)
}
function tile(w,h){const can=document.createElement('canvas');can.width=Math.round(w);can.height=Math.round(h);return can}
function layout(H,dpr,padTop,padBottom){
 const top=padTop+17,bottom=padBottom+19;
 const span=H-top-bottom,short=span<728;
 const scale=clamp((span-229)/425,.79,.945);
 const cy=Math.round(top+span*.505+5);
 const R=180*scale,lip=211*scale,left=210;
 return {H,dpr,top,bottom,span,short,scale,cy,R,lip,left,lipTop:cy-lip,lipBottom:cy+lip,
  lowerY:Math.round((cy+lip+H-bottom)*.5-5)}
}
function glassImage(pictures,G){
 const {H,dpr,scale,cy}=G;
 const canvas=tile(420*dpr,H*dpr),c=canvas.getContext('2d',{alpha:false});
 c.scale(dpr,dpr);const w=scale*1024*211/462,sx=210-498*w/1024,sy=211/475*scale;
 const upper=cy-(716-218)*sy,lower=cy+(1230-716)*sy,img=pictures.glass;
 c.fillStyle='#ffe1a1';c.fillRect(0,0,420,H);
 function strip(x,y,width,height){
  c.drawImage(img,0,x,1024,width,sx,y,w,height);
  if(sx>0)c.drawImage(img,0,x,14,width,0,y,sx+1,height);
  if(sx+w<420)c.drawImage(img,1010,x,14,width,sx+w-.5,y,421-sx-w,height)
 }
 strip(0,0,218,upper+.7);strip(218,upper,1012,lower-upper+.5);strip(1230,lower,306,H-lower);
 const wash=color(c.createLinearGradient(0,0,0,H),['#fff8d745',[.23,'#fff6df00'],[.77,'#ffeaac00'],'#ffebbb5c']);
 c.fillStyle=wash;c.fillRect(0,0,420,H);
 return canvas
}
function sprites(source){
 const cells=[[51,53,520,523],[662,60,542,510],[49,667,531,542],[659,670,543,536]];
 return cells.map(([x,y,w,h])=>({source,x,y,w,h}))
}
function splash(c,x,y,r,alpha){
 c.save();c.globalAlpha*=alpha;c.translate(x,y);
 const g=color(c.createRadialGradient(-r*.2,-r*.28,0,0,0,r),['#fff3d242','#fcdda266','#bc622165','#ffe9b5']);
 disk(c,0,0,r,g);egg(c,-r*.33,-r*.36,r*.3,r*.15,'#fffdf2f4',-.7);c.restore();
}
function edge(c,s,t){
 c.save();
 const filter=color(c.createRadialGradient(0,0,133,0,0,183),['#9a4c1800',[.53,'#83360300'],[.86,'#72330f1c'],'#5f1c035e']);
 disk(c,0,0,182,filter);
 ring(c,0,0,178,-2.82,-.45,'#70250336',5.5);
 ring(c,0,0,179,.09,2.25,'#fff3d48c',2.7);
 for(let i=0;i<4;i++){
   const a=1.127+i*.073+.018*sin(t+i);
   ring(c,0,0,176-i%2,a,a+.036,'#fffaddad',1.1)
 }
 const h=s.tilt||{x:0,y:0},u=Math.hypot(h.x,h.y);
 if(u>.025&&s.phase==='play'){
  c.globalAlpha=clamp(u*.89);
  const k=Math.atan2(h.y,h.x);c.rotate(k);
  disk(c,0,0,180,color(c.createLinearGradient(-180,0,180,0),['#fff7de87','#fff3d000','#77320765']));
  ring(c,0,0,172,-.59,.59,'#fff8d575',3.5);
  for(let j=-1;j<=1;j++)stroke(c,'M'+(131+j*13)+' -8 l8 8 -8 8','#fffddd',2.9);
 }
 c.restore();
 if(s.rim&&s.phase!=='win'){
  const r=s.rim,angle=r.angle,w=r.half,p=r.power,a=clamp(r.warning+.34+p);
  c.save();c.rotate(angle);c.globalAlpha=a;
  const pulse=1+sin(t*14)*.08;
  ring(c,0,0,173,-w,w,p>.1?'#9e1a12ea':'#75300eca',8*pulse);
  ring(c,0,0,173,-w,w,p>.1?'#ff6c36':'#ffd054',5*pulse);
  ring(c,0,0,170,-w,w,'#ffffe7',1.6);
  if(p>.02){
   const path=new Path2D();path.arc(0,0,180,-w,w);path.lineTo(0,0);path.closePath();
   c.fillStyle=color(c.createRadialGradient(0,0,70,0,0,178),['#d6421b00','#c5370f25','#a42e14aa']);c.fill(path)
  }
  for(let j=-2;j<=2;j++){
   c.save();c.rotate(j*w/2.7);
   const v=(t*(1+p)+.09*j+1)%1;
   c.globalAlpha=a*(.52+.48*sin(PI*v));
   c.translate(137+19*v,0);
   for(const [col,b] of [['#8a230e',6.7],['#fff5bc',3.6]])stroke(c,'M-6 -7L2 0 -6 7',col,b);c.restore()
  }
  c.restore();
 }
}
function ice(c,img,b,t,i){
 const r=b.r,z=b.angle,shift=Math.sin(i*4+t*1.65),m=clamp(Math.hypot(b.vx,b.vy)/270);
 c.save();c.translate(b.x,b.y);c.rotate(z);
 const dx=cos(.93-z)*(4.2+m*2),dy=sin(.93-z)*(4.2+m*2);
 haze(c,dx,dy,r*1.78,r*1.64,'#562908a3');
 round(c,-r+dx,-r+dy,2*r,2*r,r*.38,'#753c181e');
 round(c,-r*1.03,-r*.986,2.06*r,2.06*r,r*.38,'#ffe3b24a','#fff5db70',1.6);
 const d=1+.012*shift;
 c.scale(d,2-d);c.globalAlpha=.935;
 c.drawImage(img.source,img.x,img.y,img.w,img.h,-r*1.067,-r*1.057,r*2.134,r*2.114);
 c.globalAlpha=1;
 // Fixed world-space sun on the turning facets.
 const light=Math.cos(z*4+t*.16+i*2);
 c.save();
 const face=round(c,-r,-r,2*r,2*r,r*.36);
 let g=color(c.createLinearGradient(-r*cos(z-.7),r*sin(z-.7),r*cos(z-.7),-r*sin(z-.7)),['#fffffdaa','#bcfdff20','#bdfaff0e','#d4ebff62']);
 c.fillStyle=g;c.fill(face);
 const px=.18*r+light*r*.88;
 c.globalAlpha=.71*Math.max(.11,1-Math.abs(light));
 const rad=.4-z*.23,v=r*.34;
 c.fillStyle=color(c.createLinearGradient((px-v)*cos(rad),(px-v)*sin(rad),(px+v)*cos(rad),(px+v)*sin(rad)),['#ffffff00','#faffff9c','#ffffff00']);c.fill(face);c.restore();
 c.rotate(-z);
 const a=.52+.47*sin(2.6*t+i*3.15+z*7);
 c.globalAlpha=a*a;
 c.translate(-.43*r,-.79*r);
 if(a>.08){
  const d=2+5*a;
  c.fillStyle='#fffdf5';
  c.beginPath();c.moveTo(-d,0);c.quadraticCurveTo(0,-.4,0,-d*1.48);c.quadraticCurveTo(.4,0,d,0);c.quadraticCurveTo(0,.32,0,d*1.48);c.quadraticCurveTo(-.42,0,-d,0);c.fill()
 }
 c.restore()
}
function stripeTexture(other){
 const can=tile(990,162),c=can.getContext('2d');
 c.scale(2.7,2.7);c.translate(0,30);
 c.fillStyle=other?'#168a81':'#ee4c49';c.fillRect(-2,-30,383,60);
 c.fillStyle='#fff9df';
 for(let j=-2;j<14;j++){
  c.beginPath();const x=j*36+3;
  c.moveTo(x+17,-30);c.bezierCurveTo(x+23,-12,x+9,15,x-10,30);
  c.lineTo(x+5,30);c.bezierCurveTo(x+24,15,x+38,-12,x+32,-30);c.closePath();c.fill()
 }
 c.fillStyle=color(c.createLinearGradient(0,-30,0,30),['#80140079',[.087,'#fffdf894'],[.22,'#ffffff40'],[.38,'#ffffff00'],[.65,'#670b100d'],[.895,'#430d1682'],'#4b0b1661']);
 c.fillRect(0,-30,370,60);
 c.fillStyle='#ffffff60';c.fillRect(0,-19.2,370,2.1);
 c.fillStyle='#ffedd24f';c.fillRect(0,26.2,370,1.2);
 return can
}
function angleOf(q,s,i){return q.angle+(i?-1:1)*.277*(1-ease(s.elapsed/.78))}
function mouth(c,q,s,idx,rod){
 const f=q.lift||0;
 if(f>.998)return;
 const active=s.phase==='play'||s.phase==='caught',t=s.time;
 const p=active?q.power:0,block=q.blocked||0,warning=active?q.warning:0,k=p*(1-block);
 const ang=angleOf(q,s,idx),r=q.r*(1+.027*sin(t*28)*k),jitter=p*block;
 const ax=q.x+cos(ang)*f*308+sin(t*75)*jitter,ay=q.y+sin(ang)*f*308+cos(t*74)*jitter;
 c.save();c.translate(ax,ay);
 const range=1-clamp(f*5);
 if(active&&range>0&&(k>.02||warning>.02)){
  c.save();c.globalAlpha=range*clamp(.22+k+warning*.66);
  const col=warning>p?'#e9671b':'#d22a15';
  haze(c,0,0,72,71,col+'6b');
  for(let j=0;j<7;j++){
    const a=j*TAU/7+t*(.53+k);
    let w=(t*(.85+1.3*k)+.347*j)%1;
    c.save();c.rotate(a);c.translate(r+4+(1-w)*32,0);c.globalAlpha*=sin(w*PI);
    if(warning>.25&&k<.12){
     stroke(c,'M5 -4L0 0 5 4','#933400b9',4.3);stroke(c,'M5 -4L0 0 5 4','#fffcee',2.3)
    }else{
     stroke(c,'M0 0Q9 -3 14 -9','#fff4cdb7',.85+1.75*k);
     disk(c,0,0,1.8,'#fffbe1')
    }
    c.restore()
  }
  ring(c,0,0,r+7+4*warning,0,TAU,warning>k?'#f6ab28a1':'#c22e174a',2.6);c.restore()
 }
 c.globalAlpha=1-clamp((f-.56)/.43);
 c.rotate(ang);
 const d=Math.max(55,500),r0=r*1.02;
 haze(c,4,6,r*1.89,r*1.9,'#552711ac');
 // Soft shadow under the submerged end, disappearing as the straw lifts.
 c.save();c.globalAlpha*=.45*(1-f);
 c.translate(4,5);c.rotate(.027);
 const shade=color(c.createLinearGradient(0,-r*1.22,0,r*1.93),['#43110500','#65240fb4','#47130700']);
 c.fillStyle=shade;c.fillRect(0,-r*1.22,d,r*3.15);c.restore();
 c.save();c.globalAlpha*=s.phase==='play'?.93:.98;
 const grad=color(c.createLinearGradient(0,0,186,0),['#ece4ce80','#ece4ce16','#fff9d600']);
 c.drawImage(rod,0,-r0*1.02,d,r0*2.04);c.fillStyle=grad;c.fillRect(0,-r0*1.02,d,2.04*r0);
 c.restore();
 stroke(c,'M1 '+(-r0+2)+'l297 -3','#fffaf390',1.5);
 const rx=r0*.79,ry=r0*1.06;
 egg(c,.25,.6,rx+1.4,ry+1.1,idx?'#194a45':'#983529');
 egg(c,0,0,rx,ry,color(c.createLinearGradient(-rx,-ry,rx,ry),[idx?'#5aaba8':'#ec644b','#fffbde',idx?'#addfce':'#ffc0a3']));
 const inside=idx?['#001d1a','#0b4643','#4c9d92']:['#340c0a','#801a1b','#eb7756'];
 egg(c,0,0,rx*.829,ry*.879,color(c.createRadialGradient(r*.39,r*.07,0,0,0,r),inside));
 egg(c,r*.2,-r*.02,rx*.48,ry*.69,idx?'#031d1ce0':'#3b0809d4');
 c.beginPath();c.ellipse(0,0,rx-.85,ry-.85,0,PI*.94,PI*1.88);c.strokeStyle='#fffdf1';c.lineWidth=2;c.stroke();
 if(p>0&&block<.94){
  for(let i=0;i<4;i++){
   const u=(s.time*(1.9+p)+i/4)%1;let a=TAU*(i/4+u*.39);
   splash(c,rx*.67*(1-u)*cos(a),ry*.75*(1-u)*sin(a),2.8-2.15*u,k*.83)
  }
 }
 // Broken meniscus around the lower lip and tiny drops along the cold plastic.
 if(f<.17){
  c.save();c.globalAlpha*=1-5*f;
  c.beginPath();c.ellipse(.8,0,rx+3.4,ry+2.4,0,.87,4.99);
  c.strokeStyle='#fff2c98d';c.lineWidth=1.8;c.stroke();
  for(const [d,h,size] of [[1.52,.46,1.8],[2.7,-.65,1.4],[2.57,-.58,.83],[4,.25,2],[4.16,.37,.8],[6.4,.72,2.2]])splash(c,d*r,h*r,size,.68);
  c.restore()
 }
 if(block>.3){
  c.globalAlpha*=block;
  egg(c,0,1,rx*.76,ry*.84,'#fcfcf0ab');
  stroke(c,'M-6 -6L6 6M-6 6L6 -6','#59352d',3.3)
 }
 c.restore()
}
// Separate the shallow mouth from the elevated shaft: a pearl passing
// underneath stays readable through a short, translucent section of plastic.
function shaftGloss(c,s,rods){
 if(s.phase!=='play')return;
 const p=s.pearl;
 for(let i=0;i<s.straws.length;i++){
  const q=s.straws[i],ang=angleOf(q,s,i),v=cos(ang),w=sin(ang);
  const d=(p.x-q.x)*v+(p.y-q.y)*w-(q.lift||0)*308,b=(p.y-q.y)*v-(p.x-q.x)*w;
  if(d<7||Math.abs(b)>q.r+p.r*1.38)continue;
  const r=q.r*1.02,wr=r*(1+d/2500),k=clamp((d-7)/22);
  c.save();c.translate(p.x,p.y);c.rotate(ang);
  const lo=Math.max(0,d-p.r*1.16),hi=Math.min(500,d+p.r*1.16),top=Math.max(-wr,b-p.r*1.16),bot=Math.min(wr,b+p.r*1.16);
  c.translate(-d,-b);if(hi>lo&&bot>top){const im=rods[i];c.globalAlpha=.33*k;c.drawImage(im,lo/500*im.width,(top+wr)/(2*wr)*im.height,(hi-lo)/500*im.width,(bot-top)/(2*wr)*im.height,lo,top,hi-lo,bot-top)}
  c.restore()
 }
}
// Keep the thumb location legible when an ice edge stops the pearl.
// The guide stays inside the water and fades as soon as the pearl catches up.
function dragGuide(c,s){
 if(!s.down||s.phase!=='play')return;
 const {x,y}=s.target,p=s.pearl,dx=x-p.x,dy=y-p.y,d=Math.hypot(dx,dy);
 if(d<51)return;
 const a=clamp((d-51)/38);
 c.save();c.globalAlpha=.85*a;
 const lim=Math.min(1,168/Math.max(1,Math.hypot(x,y)));c.translate(x*lim,y*lim);c.rotate(Math.atan2(dy,dx));
 const j=Math.min(6,Math.floor((d-31)/10));
 for(let i=1;i<=j;i++){
  c.globalAlpha=a*(.79-.086*i);
  disk(c,-7-i*9,0,2.15,'#703414be');disk(c,-7-i*9,0,1.3,'#fff9d3')
 }
 c.globalAlpha=.83*a;
 ring(c,0,0,7.1,0,TAU,'#633719a9',3.2);
 ring(c,0,0,7.1,0,TAU,'#fffadc',1.7);disk(c,0,0,2.24,'#fffce0');
 c.restore()
}
function player(c,s,sprite,t){
 const p=s.pearl,win=s.phase==='win',lose=s.phase==='lose',caught=s.phase==='caught',idle=s.phase==='ready';
 const z=1-p.capture*.97,stretch=p.stretch||1;
 if(lose||z<.035)return;
 const speed=clamp(Math.hypot(p.vx,p.vy)/410);
 const a=idle?.075*sin(4*t):clamp(p.vx/900,-.28,.28);
 const r=p.r*z*(win?1+.135*Math.sin(9*s.phaseTime)*Math.exp(-1.7*s.phaseTime):idle?1+.032*sin(3.5*t):1);
 const danger=s.danger;
 c.save();c.translate(p.x,p.y);
 if(!caught){
  if(idle){
   for(let i=0;i<2;i++){
    const v=(t*.68+i*.5)%1;
    ring(c,0,0,r+5+18*v,0,TAU,'rgba(255,249,204,'+.7*(1-v)+')',1.9*(1-v)+.5)
   }
  }else if(danger>.24){
   ring(c,0,0,r+6+2*sin(t*20),0,TAU,'#fff9ca',3);
   ring(c,0,0,r+6+2*sin(t*20),-PI/2,-PI/2+TAU*danger,'#e2311c',3.5)
  }
 }
 // The same deformation is passed through to the face and the wet rim.
 c.rotate(p.angle);c.scale(stretch,1/stretch);c.rotate(-p.angle);
 haze(c,3,5,r*1.62,r*1.62,'#532211c5');
 disk(c,1,1,r*1.06,'#62381f70');
 ring(c,0,1,r*.995,0,PI*.91,'#fff6d1db',2);
 c.rotate(a);c.drawImage(sprite.source,sprite.x,sprite.y,sprite.w,sprite.h,-1.04*r,-1.042*r,2.08*r,2.084*r);
 c.scale(r/22,r/22);
 const blink=sin(2*t-1.2)>.994;
 const worry=idle||danger>.45||caught;
 const roll=idle?Math.sin(t*2):Math.min(1,Math.abs(p.vx)*.004)*Math.sign(p.vx);
 c.translate(.6+roll*1.5,2.1-speed*2);
 egg(c,-12,4,3.9,2.2,'#ff927bbf',.12);
 egg(c,12,4,3.9,2.2,'#ff927bbf',-.12);
 if(win){
  stroke(c,'M-12 0q4-6 8 0M4 0q4-6 8 0M-4 4q4 7 8 0','#fff6d9',2.4)
 }else if(danger>.75||caught){
  stroke(c,'M-11 -6l6 4-6 3M11 -6l-6 4 6 3','#fff5dc',2.3);
  egg(c,0,6,3.25,4,'#ffc9a4')
 }else{
  for(let d of [-1,1]){
   if(blink)stroke(c,'M'+(d*8-2.2)+' -1h4.4',paper,1.9);
   else egg(c,d*7.6,-1,2.35,worry?3.35:2.75,paper);
  }
  if(worry){
   egg(c,0,5,2.3,2.75,'#ffdfc2');
   if(!blink)stroke(c,'M-10 -7l4 -2M6 -9l4 2','#fff9e9',1.48)
  }else stroke(c,'M-3 4Q0 7 3 4','#ffe3c2',1.74)
 }
 if((worry||speed>.8)&&!caught){
  c.save();c.translate(16,-10+1.5*sin(t*4));c.rotate(.34);
  c.fillStyle='#aae8fc';c.fill(new Path2D('M0 -5C9 5 -8 6 0 -5'));egg(c,-.6,-1,1,1.65,'#fff');c.restore()
 }
 c.restore();
 if(idle&&s.level===1){
  c.save();c.translate(p.x+27,p.y-25+3.3*sin(t*3.12));c.rotate(.21);
  for(let [ink,wide] of [[paper,7],['#cd3c1a',3.6]])stroke(c,'M-2 -4L-1 -14M5 -1L11 -8M9 5L15 4',ink,wide);
  c.restore()
 }
}
function headline(canvas,text,sz,ink,dpr,accent){
 const c=canvas.getContext('2d');c.scale(dpr,dpr);c.lineJoin='round';c.lineCap='round';
 const sizes=Array.from(text).map(l=>l==='！'||l==='？'?sz*.59:sz*.998);
 const w=sizes.reduce((a,b)=>a+b,0),ratio=Math.min(1,380/w);
 c.translate(210,0);c.scale(ratio,1);
 for(let pass=0;pass<3;pass++){
  let at=-w/2;
  Array.from(text).forEach((t,i)=>{
   const x=at+sizes[i]/2;at+=sizes[i];
   const color=pass===0?'#81401990':pass===1?paper:(i>=accent?red:ink);
   const q=x*2/w;
   c.save();c.translate(x+(t==='！'?4:0),46+q*q*5+(pass===0?3:0));c.rotate(.07*q+sin(i*7.68)*.029);
   glyph(c,t,0,0,sz,color,400,[color,pass===0?9.8:pass===1?9:1.3],'pop');c.restore()
  })
 }
}
function badge(c,x,y,w,h,text,fill,ink,weight=800){
 round(c,x-w/2,y-h/2+2,w,h,h/2,'#833c182f');
 round(c,x-w/2,y-h/2,w,h,h/2,fill,'#fff8d9f8',1.7);
 glyph(c,text,x,y+1,h*.49,ink,weight)
}
function arrows(c,x,y,t,d){
 c.save();c.translate(x+d*4*cos(4*t),y);c.scale(d,1);
 stroke(c,'M-5 -7L2 0 -5 7M-14 -7L-7 0 -14 7','#ffe4a8',2.6);c.restore()
}
function hand(c,x,y,angle){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(.93,.93);
 const p=new Path2D('M-10 -3L-10 -15C-10 -20 -4 -20 -4 -15L-4 -6Q-1 -10 2 -6Q6 -8 8 -4Q13 -6 13 1L12 8Q10 15 4 15H-4C-8 15 -11 11 -15 6L-19 1Q-22 -5 -16 -4L-10 1Z');
 c.fillStyle='#ffdd9d';c.fill(p);stroke(c,p,'#573321',1.6);
 stroke(c,'M-4 -6V-2M2 -6V-2M8 -4V-1','#9d5d2a',1.35);c.restore()
}
function paintPad(c,s,G,t){
 const y=G.lowerY,h=G.short?51:59,w=G.short?238:264;
 const x=210-w/2;
 if(s.phase==='ready'){
  round(c,x-1,y-h/2+5,w+2,h+1,h*.5,'#62330f61');
  round(c,x,y-h*.5+3,w,h,h*.5,'#251108',paper,3.4);
  round(c,x,y-h*.5,w,h,h*.5,color(c.createLinearGradient(0,y-30,0,y+30),['#76402d','#3e2116']),paper,2.2);
  hand(c,151+3*sin(t*3),y+.5,-.28+.15*sin(t*3));
  glyph(c,'滑动救珍珠',228,y+1,22,'#fff6d5',800);
  arrows(c,x+17,y,t,-1);arrows(c,420-x-17,y,t,1);
  if(G.span>682)glyph(c,'也可以在杯子下方滑动',210,y+h/2+24,15,bean,700,['#ffebbeb5',4])
 }else if(s.phase==='play'){
  const mx=210+s.pearl.x*.61,dy=y+s.pearl.y*.082;
  if(G.span>645){
   round(c,70,y-25,280,50,25,'#fff5d9a6','#fff0c6ce',1.4);
   stroke(c,'M91 '+y+'H329','#8b48142c',2);
   let fill=s.danger>.42?'#af391c':bean;
   disk(c,mx,dy,10,fill);ring(c,mx,dy,12.6,0,TAU,paper,2);
   ring(c,mx,dy,17+1.7*sin(t*5),0,TAU,fill+'66',1.4);
   if(G.span>709)glyph(c,s.down?'松手会随奶茶漂流':'滑动控制 · 躲开吸管',210,y+48,15,bean,750,['#fff4d6cc',4])
  }else badge(c,210,y,205,34,s.down?'松手会随奶茶漂流':'往旁边滑，躲开吸管',paper,bean)
 }
}
function showNotice(s){
 if(s.pearl.trap>.05)return ['快挣脱！',red];
 if(s.rim&&(s.rim.power>.04||s.rim.warning>.01))return ['躲开亮边！',red];
 if(s.danger>.48)return ['快躲开！',red];
 if(s.straws.some(q=>q.warning>.49&&q.blocked<.55))return ['要吸了！',red];
 const plugs=s.straws.filter(q=>q.blocked>.55&&q.power>.07).length;
 if(plugs)return [plugs===s.straws.length?'冰块挡住了':'挡住一根',sea];
 if(s.straws.some(q=>q.lift>.12&&q.lift<.96))return ['拔管了！',red];
 if(Math.hypot(s.tilt.x,s.tilt.y)>.54)return ['杯子歪了',bean];
 if(s.shake>.53)return ['谁在摇杯',bean];
 return [s.L.name,bean]
}
function decorate(c,s,G,title){
 const {H,top,lipTop,lipBottom,short}=G;
 const t=s.time,X=210,ay=top+42,free=lipTop-ay;
 if(s.phase==='ready'){
  if(!short&&free>=150&&s.level===1){
   title('救命！',ay+free*.214,Math.min(56,free*.287),red);
   title('我是最后一颗珍珠',ay+free*.53,Math.min(43,free*.254),bean,6)
  }else if(s.level===1){
   title('救命！我是最后一颗珍珠',ay+free*.36,Math.min(36,free*.37),bean,8)
  }else{
   title(s.L.name,ay+free*.36,Math.min(52,free*.4),bean);
  }
  const msg=s.level===1?'躲开吸管，坚持 '+s.L.duration+' 秒':s.L.hint+'  ·  '+s.L.duration+' 秒';
  badge(c,X,ay+free*(s.level===1&&!short&&free>=150?.84:.77),Math.min(387,32+msg.length*15.65),short?30:34,msg,'#fff8deed',bean)
 }else if(s.phase==='play'){
  const [text,ink]=showNotice(s);
  title(text,ay+free*.32,Math.min(46,free*.43),ink);
  const cx=210,cy=ay+free*.732,p=clamp(s.remaining/s.L.duration);
  round(c,71,cy-18,278,38,19,'#331a11e8','#fff6da',2);
  const warn=s.remaining<3;
  glyph(c,s.remaining.toFixed(1)+' 秒',116,cy+2,18,warn?'#ffcd8f':paper,800);
  round(c,158,cy-5,173,11,5.5,'#ffffff40');
  if(p>.002)round(c,158,cy-5,173*p,11,5.5,warn?'#ff7949':'#ffcc65');
  disk(c,158+173*p,cy+.5,5.8,paper)
 }else{
  const win=s.phase==='win',tip=win?(s.level===36?'最后一颗守住了！':'我还在杯里！'):(s.loss==='rim'?'被喝掉啦！':'被吸走了！');
  title(tip,ay+free*.39,Math.min(51,free*.4),win?sea:red);
  const note=win?'第 '+s.level+' 关  ·  躲过 '+s.L.duration+' 秒':'坚持了 '+s.elapsed.toFixed(1)+' 秒  ·  还差 '+s.remaining.toFixed(1)+' 秒';
  badge(c,X,ay+free*.8,Math.min(357,168+(win?20:70)),short?29:33,note,'#fff8dfed',bean);
  if(win&&s.phaseTime<1.8){
   c.save();
   for(let j=0;j<28;j++){
    const q=clamp((s.phaseTime-j*.009)/1.5),a=j*2.4;const x=210+sin(a)*q*(270+j%3*85),y=G.cy+.33*G.R-(.8+.32*cos(a))*1180*q+1310*q*q;
    c.save();c.translate(x,y);c.rotate(q*12+j);c.globalAlpha=Math.sin(PI*q)**.4;round(c,-4,-6,8,12,2,['#fff4bf','#e94c31','#ffbe42','#049b82'][j%4]);c.restore()
   }
   c.restore()
  }
 }
 paintPad(c,s,G,t);
}
function create(pictures,tea){
 const chunks=sprites(pictures.ice),rods=[stripeTexture(false),stripeTexture(true)];
 const stamps=new Map();let table,signature='';
 function render(c,s,G,dt){
  const sig=G.H+'-'+G.dpr+'-'+G.cy+'-'+G.scale;
  if(signature!==sig){table=glassImage(pictures,G);signature=sig;stamps.clear()}
  c.save();c.lineCap='round';c.lineJoin='round';host.drawWorld(c,table,0,0,420,G.H);
  c.save();c.translate(210,G.cy);c.scale(G.scale,G.scale);
  const t=s.time;
  tea.render(c,s,dt,G.dpr);
  edge(c,s,t);
  for(let i=0;i<s.ice.length;i++)ice(c,chunks[i%3],s.ice[i],t,i);
  for(let i=s.straws.length-1;i>=0;i--)mouth(c,s.straws[i],s,i,rods[i]);
  dragGuide(c,s);player(c,s,chunks[3],t);shaftGloss(c,s,rods);c.restore();
  decorate(c,s,G,(text,y,size,col,accent=100)=>{
   size=Math.round(size);const key=[text,size,col,accent].join(',');
   if(!stamps.has(key)){
    if(stamps.size>18)stamps.clear();
    const a=tile(420*G.dpr,98*G.dpr);headline(a,text,size,col,G.dpr,accent);stamps.set(key,a)
   }
   c.drawImage(stamps.get(key),0,y-47,420,98)
  });
  c.restore()
 }
 return {render,flush:()=>stamps.clear()}
}
root.PearlArt={create,layout,showNotice};
})(root);

;
const effects = {
  tap: [.103,.123,.055,.07], start: [.239,.198,.14,.04], reset: [.214,.156,.12,.07],
  ice: [.169,.221,.056,.124], glass: [.398,.236,.081,.035],
  bump: [.154,.238,.081,.104], release: [.198,.217,.38,.055],
  warn: [.258,.183,.21,.071], slurp: [.312,.196,.146,.092],
  block: [.232,.276,.155,.052], shake: [.473,.182,.23,.049],
  tilt: [.486,.17,.39,.072], gulp: [.567,.319,.26,.074],
  caught: [.497,.328,.32,.047], lose: [.352,.155,.27,.0], win: [.895,.197,.33,.0],
  eddy: [1.153], tube: [1.429]
};
;function assemble(host,root){
 const {ctx,H,dpr,images}=host,{levels,chapters}=root.PearlLevels,G=root.PearlArt.layout(H,dpr,0,0);
 const unit=x=>Math.min(1,Math.max(0,x));
 let grip=null,tea=null,step=0,trapped=false,clock=0;
 const last=new Map();
 const fire=(name,strength=1,detail={})=>{
  tea?.event(name,strength,detail);
  const hit=name==='ice'||name==='bump',force=unit(strength);
  if(hit&&force<.055)return;
  if(name==='ice'&&detail.kind==='rim')name='glass';
  const spec=effects[name];if(!spec||clock-(last.get(name)??-100)<spec[2])return;
  last.set(name,clock);
  const surface=name==='bump'&&detail.kind==='rim'?.89:1;
  host.fx(name,surface*(hit?Math.pow(force,.69):.34+.66*Math.sqrt(force)),surface*(1+spec[3]*(2*Math.random()-1)+(hit?.06*(.5-force):0)));
  if(name==='caught'||name==='block'||name==='win'||(hit&&force>.8))host.buzz()
 };
 const play=root.PearlPlay.create(fire),s=play.s;
 tea=root.PearlTea.create({picture:images.tea,dpr,flow:play.flow});
 const art=root.PearlArt.create(images,tea);
 function mixes(){
  if(s.phase!=='play'){host.loop('eddy',0);host.loop('tube',0);trapped=false;return}
  const q=s.pearl,danger=unit(s.danger),trap=unit(q.trap);
  if(trapped&&trap<.056){trapped=false;fire('release',.78,q)}
  if(trap>.45)trapped=true;
  const v=unit((Math.hypot(q.vx,q.vy)-16)/312);
  let ice=0;
  for(const f of s.ice)ice=Math.max(ice,unit((Math.hypot(f.vx,f.vy)-27)/247));
  const tilt=s.tilt?unit(Math.hypot(s.tilt.x,s.tilt.y)):0;
  const wake=unit((s.down?1:.67)*Math.sqrt(v)+.27*ice+.28*tilt);
  let draw=0,pitch=1;
  for(const straw of s.straws){
   const near=unit(1-(Math.hypot(straw.x-q.x,straw.y-q.y)-26)/144),pressure=unit(straw.power),seal=unit(straw.blocked);
   const pull=pressure*(.15+.78*near+.13*danger)*(1-.91*seal)+unit(straw.warning)*.058;
   if(pull>draw){draw=pull;pitch=.82+.15*pressure+.25*near+.12*trap-.35*seal}
  }
  if(s.rim&&unit(s.rim.power)*(.48+.42*danger)>draw){
   draw=unit(s.rim.power)*(.48+.42*danger);pitch=.68+.12*danger
  }
  host.loop('eddy',.92*.119*wake,.69+.46*v+.15*ice);host.loop('tube',.92*.198*unit(draw),pitch)
 }
 function lift(){grip=null;play.lift()}
 function input(type,X,Y,key){
  const x=(X-210)/G.scale,y=(Y-G.cy)/G.scale;
  if(type==='down'){
   if(grip||(s.phase!=='ready'&&s.phase!=='play'))return;
   const p=s.pearl,inside=Math.hypot(x,y)<184,direct=inside&&Math.hypot(x-p.x,y-p.y)>=p.r+13;
   grip={key,x,y,dx:direct?x:p.x,dy:direct?y:p.y,gain:inside?1:1.65,direct};
   play.press(grip.dx,grip.dy);return
  }
  if(!grip||grip.key!==key)return;
  if(type==='cancel'){lift();return}
  const g=grip;
  if(g.direct){g.dx=x;g.dy=y}
  else{
   g.dx+=g.gain*(x-g.x);g.dy+=g.gain*(y-g.y);
   const f=Math.min(1,183/Math.max(1,Math.hypot(g.dx,g.dy)));g.dx*=f;g.dy*=f
  }
  g.x=x;g.y=y;
  play.move(g.dx,g.dy);
  if(type==='up')lift()
 }
 return {
  reset(n){grip=null;trapped=false;step=clock=0;last.clear();play.reset(n);tea.reset(n)},
  tick(dt){step=dt;clock+=dt;play.tick(dt);mixes()},
  draw(){art.render(ctx,s,G,step);step=0},
  input,phase(){return s.phase==='caught'?'play':s.phase},stars(){return s.stars||0},
  levelName:n=>levels[n-1].name,chapterName:i=>chapters[i].name,
  summary(){return s.phase==='win'?'坚持了 '+s.L.duration+' 秒，险些被吸走 '+s.closeCalls+' 次':s.loss==='rim'?'杯沿亮了，往反方向滑！':'别和吸管较劲，往侧面闪。'},
  suspend:lift,dispose(){lift();tea.destroy();art.flush()}
 }
}
return assemble(host,root)
}
