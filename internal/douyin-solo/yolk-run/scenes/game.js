export const art={"kitchen":"detail/assets/kitchen.png","pan":"detail/assets/pan.jpg","silk":"detail/assets/silk.jpg"};
export const sounds={"ambient":"detail/assets/ambient.mp3","chive":"detail/assets/chive.mp3","clang":"detail/assets/clang.mp3","crisp":"detail/assets/crisp.mp3","fry":"detail/assets/fry.mp3","hit":"detail/assets/hit.mp3","hop":"detail/assets/hop.mp3","land":"detail/assets/land.mp3","lose":"detail/assets/lose.mp3","start":"detail/assets/start.mp3","steel":"detail/assets/steel.mp3","wall":"detail/assets/wall.mp3","warn":"detail/assets/warn.mp3","win":"detail/assets/win.mp3"};
export function create(host){
const root={};const {canvas,ctx,W,H,dpr,images}=host;
/* Orthographic pan coordinates, +Y towards the cook. The five-by-five anchors are:
   a b c d e   / f g h i j / k l m n o / p q r s t / u v w x y. */
(function(root){
'use strict';
const chapters=[
 ['试试火候','轻推锅柄，滚过葱圈。贴着锅边太久会烫熟。'],
 ['锅铲出动','看到橙色斜线就让开。碰到锅铲也有机会逃。'],
 ['培根弹床','碰到培根会弹开。借力转弯，绕到另一边。'],
 ['左右夹击','两把铲子轮流扫锅，留心它们停顿的间隙。'],
 ['颠锅练习','按右下角的颠锅键，跳过培根和锅铲。'],
 ['早餐高峰','葱圈会滑动。抓准时机颠锅，别让蛋黄熟透。']
].map(([name,description])=>({name,description}));
const levels=[];
const spot=code=>{
 const i=code.charCodeAt(0)-97;
 return {x:[-109,-62,0,62,109][i%5],y:[-116,-63,0,63,116][Math.floor(i/5)]}
};
function add(name,hint,seconds,start,picks,bacon=[],tools=[],o={}){
 const id=levels.length+1;
 levels.push({id,chapter:Math.floor((id-1)/6),name,hint,seconds,start:spot(start),
  targets:[...picks].map(spot),bacon:bacon.map(([x,y,length,deg=0])=>({x,y,length,angle:deg*Math.PI/180})),
  tools:tools.map(([side,lane,period,delay,reach])=>({side,lane,period,delay,reach})),
  grip:1,fire:1,glide:0,drift:0,...o});
}
// First steps: shortest routes, flowing arcs, slippery oil and a sloping pan.
add('别煎我呀','滚过两枚葱圈，别让自己煎熟',12,'m','fy');
add('兜个圈子','松手放平，留点距离减速',13,'u','ace');
add('三角早饭','沿着三角形收齐葱圈',13,'h','kwj');
add('多放了油','油越多，打滑越远',14,'p','beox',[],[],{grip:.61});
add('锅边烫烫','贴边会升温，回到中间能降温',14,'m','aeuy',[],[],{fire:1.4});
add('手抖一下','锅在轻轻晃，逆着坡度修正',15,'c','kjwox',[],[],{drift:.56});
// Side, lane, operation period, initial rest, maximum penetration.
add('师傅来了','看到斜线，先离开左侧',14,'w','bep',[],[['L',-25,4,.58,236]]);
add('横扫锅底','趁铲子收回，穿过中间',14,'a','oyc',[],[['R',34,3.7,.16,288]]);
add('从天而降','当心从上面落下的铲子',15,'p','cews',[],[['U',49,3.76,.51,252]]);
add('铲子回头了','停一下，让锅铲先走',15,'e','ukjs',[],[['L',58,3.08,.09,296]],{grip:.86});
add('多一勺油','油多路滑，小心下方的锅铲',16,'g','tacu',[],[['D',-52,3.22,.66,309]],{grip:.63,fire:1.2});
add('锅柄没握稳','锅会自己晃，先救近处的葱',16,'y','akcwq',[],[['U',0,3.54,.26,329]],{drift:.68});
// Short crispy strips act as elastic bumpers. A path around them remains open.
add('借个力','培根会反弹，绕过两头',16,'w','yac',[[0,0,145]]);
add('街角漂移','轻轻碰一下斜放的培根',16,'f','pyoe',[[0,6,146,54]],[],{grip:.77});
add('中间有条路','绕过中间的培根，别碰锅沿',17,'c','fabw',[[0,-10,130,90]]);
add('芭蕾转圈','跟着两片斜培根转弯',18,'a','ueym',[[-80,-18,96,57],[77,17,96,56]],[],{fire:1.15});
add('能屈能伸','擦着培根转向，躲过铲尖',17,'o','cbuy',[[0,5,135,-24]],[['L',-78,3.68,.68,263]]);
add('弯弯绕绕','别在铲子和培根之间停太久',19,'a','cpyoe',[[-66,-29,103,22],[66,31,103,22]],[['R',-65,3.6,.21,247]],{drift:.33});
// Crossing, relay, converging and alternating sweeps.
add('双铲开工','两边交替来，先往中间靠',16,'m','aeuy',[],[['L',-52,4.5,.49,274],['R',53,4.5,2.6,274]]);
add('十字路口','在十字交叉前通过',16,'u','feoxt',[],[['U',33,4.32,.4,276],['R',-10,4.32,2.5,302]]);
add('关门之前','两侧合拢时，从上方绕',17,'c','wakt',[],[['L',7,3.56,.46,191],['R',7,3.56,.46,191]]);
add('前后都烫','两边都来时，别慌着转向',18,'k','euyb',[[67,0,89,90]],[['U',-46,4,.18,208],['D',-46,4,1.61,215]]);
add('反手一铲','一快一慢，别跟错节奏',18,'w','jaukx',[[0,0,115,23]],[['R',74,3.33,.54,269],['L',-84,4.11,1.16,266]],{grip:.8});
add('厨房协奏曲','趁两把铲子都移开再出发',20,'b','eptwu',[[-67,1,99,55],[67,-1,99,55]],[['D',80,4.1,.21,278],['U',-81,3.39,1.3,265]],{drift:.47});
// Full-width strips need a toss. Tapping in front of a strip adds a normal impulse.
add('第一次颠锅','靠近培根，点右下角颠锅',15,'w','ac',[[0,0,328]]);
add('横着飞过去','贴近竖培根，颠到另一侧',15,'k','ey',[[0,0,333,90]]);
add('飞往下一站','先吃同侧的，少颠一次锅',18,'c','euyb',[[0,0,333,24]]);
add('飞过两条街','连续颠锅，别落在培根上',20,'c','kow',[[0,-57,325],[0,57,325]]);
add('半空中擦肩','跳过培根，别落在铲子上',19,'u','aey',[[0,0,325]],[['R',-85,3.89,.3,292]]);
add('双重保险','在两把锅铲之间起跳',22,'p','euyb',[[0,0,334,90]],[['U',-84,3.79,.1,258],['D',84,3.86,1.79,276]],{fire:1.22});
// Moving garnish and mixed techniques.
add('葱圈开溜','葱圈滑起来了，往前预判',17,'m','apeyc',[],[['R',9,3.83,.29,269]],{glide:15});
add('油多不怕','先减速，再借培根折返',19,'c','jyawk',[[0,0,146,48]],[['L',-65,3.73,.3,275]],{grip:.58,glide:11});
add('厨房地震','锅一直在动，找准倾斜方向',20,'t','acuoy',[],[['L',-61,3.72,.73,284],['D',49,3.79,.25,288]],{drift:.96,glide:13});
add('高空飞蛋','颠到对面，别沿着锅边停',21,'x','akcey',[[0,4,321,-21]],[['L',41,3.37,.6,279]],{glide:10,fire:1.2});
add('火上加油','先躲铲子，等培根口有空再颠',22,'m','aeuyk',[[0,-56,324],[0,56,324]],[['R',96,4,.33,273],['L',-100,4.33,1.39,292]],{glide:8,grip:.84});
add('今天不加蛋','六枚葱圈，晨间最后一次大逃亡',25,'c','aeyuwb',[[0,0,332]],[['L',-76,3.77,.58,290],['R',68,3.53,1.77,284]],{glide:15,drift:.55,fire:1.2});
root.YolkLevels={chapters,levels};
})(root);

;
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
})(root);

;
(function(root){const TAU=Math.PI*2;
function fallbackWhite(c,g,image){
 const v=g.profile,n=v.length;
 c.save();c.translate(g.x,g.y);
 c.beginPath();
 let x=v[0],y=0;
 c.moveTo((x+Math.cos(TAU/n)*v[1])*.5,Math.sin(TAU/n)*v[1]*.5);
 for(let i=1;i<=n;i++){
  x=v[i%n]*Math.cos(TAU*i/n);y=v[i%n]*Math.sin(TAU*i/n);
  const a=TAU*(i+1)/n,r=v[(i+1)%n];
  c.quadraticCurveTo(x,y,(x+r*Math.cos(a))*.5,(y+r*Math.sin(a))*.5)
 }
 c.closePath();
   // Fill the live outline with the egg-white photo. The isolated layer is
   // cleared on every frame, so source-in leaves the cooktop untouched.
   c.fillStyle='#fff';c.fill();
   c.globalCompositeOperation='source-in';
   c.drawImage(image,-193,-193,386,386);
   c.globalCompositeOperation='source-over';
   c.strokeStyle='#ad622e';c.lineWidth=6;c.stroke();
   c.strokeStyle='#edac46';c.lineWidth=3;c.stroke();
 c.lineWidth=11;c.strokeStyle='#ffbc5866';c.stroke();c.restore()
}
function fallbackYolk(c,p,r){
 c.save();c.rotate(p.axis);c.scale(p.stretch,1/p.stretch);c.rotate(-p.axis);
 const mix=c.createRadialGradient(-r*.21,-r*.24,0,0,0,r);
 for(const [d,k] of [[0,'#ffda27'],[.42,'#ffbc14'],[.74,'#ff9606'],[.92,'#ff9c0b'],[1,'#bc4e01']])mix.addColorStop(d,k);
 c.fillStyle=mix;c.beginPath();c.arc(0,0,r,0,TAU);c.fill();
 c.fillStyle='#fffcedd9';c.beginPath();c.ellipse(-.36*r,-.56*r,.25*r,.085*r,-.63,0,TAU);c.fill();
 c.beginPath();c.arc(-.66*r,-.24*r,.07*r,0,TAU);c.fill();
 c.strokeStyle='#ffeb9899';c.lineWidth=1.6;c.beginPath();c.arc(0,0,.91*r,.35,1.36);c.stroke();c.restore()
}

root.YolkSurface={fallbackWhite,fallbackYolk};})(root);
;
(function(root){
'use strict';
const {sin,cos,PI,max,min,hypot}=Math,TAU=PI*2;
const {clamp,smooth}=root.YolkGame;
const frac=x=>x-Math.floor(x);
const random=i=>frac(sin(i*26.073+311.273)*5191.13799);
function ellipse(c,x,y,w,h,color,r=0){
 c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,r,0,TAU);c.fill()
}
const halos={};
function glowSprite(c,x,y,r,a,b,squash=1){
 let tex=halos[a];
 if(!tex){
  tex=halos[a]=document.createElement('canvas');tex.width=tex.height=112;
  const g=tex.getContext('2d'),grad=g.createRadialGradient(56,56,.01,56,56,56);
  grad.addColorStop(0,a);grad.addColorStop(1,b);g.fillStyle=grad;g.fillRect(0,0,112,112);
 }
 c.drawImage(tex,x-r,y-r*squash,r*2,r*2*squash);
}
function sparkle(c,x,y,r,color){
 c.beginPath();c.moveTo(x,y-r);c.quadraticCurveTo(x+.09*r,y-.18*r,x+r*.8,y);
 c.quadraticCurveTo(x+.11*r,y+.11*r,x,y+r);
 c.quadraticCurveTo(x-.083*r,y+.11*r,x-.8*r,y);
 c.quadraticCurveTo(x-.081*r,y-.12*r,x,y-r);c.fillStyle=color;c.fill()
}
function panPath(c,x,y,w,h,r){
 c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);
 c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()
}
function line(c,color,width,x,y,dx,dy,tx,ty){
 c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);
 if(tx!=null)c.quadraticCurveTo(dx,dy,tx,ty);else c.lineTo(dx,dy);c.stroke()
}
function face(c,s,r){
 const p=s.p,t=s.t,sc=r/39;
 const burn=s.phase==='fry'||s.phase==='lose';
 const happy=s.phase==='win'||s.t-s.collectAt<.43;
 const strain=s.hot||s.flash>.04||s.shove>.01;
 const flying=p.z>10;
 const blink=(t+.36)%3.91<.122;
 const anxious=s.heat>.41||s.remaining<4.2||hypot(p.vx,p.vy)>196;
 const dark='#451909',deep='#341508';
 c.save();c.scale(sc,sc);c.lineCap='round';
 c.translate(p.leanX*15,p.leanY*13+2);
 c.rotate(clamp(p.vx*.00061+p.leanX*.36,-.16,.16));
 for(const side of [-1,1]){
  const x=side*12.4;
  c.save();c.translate(x,0);
  if(burn){
   line(c,deep,3.1,-4,-5,4,2);line(c,deep,3.1,4,-5,-4,2)
  }else if(strain){
   line(c,deep,2.9,4.2*side,-5.1,-3.5*side,-1.3);
   line(c,deep,2.9,-3.5*side,-1.3,4.2*side,2.6)
  }else if(happy||blink)line(c,deep,3,-4.6,1,0,happy?-8:3,4.6,1);
  else {
   const ey=flying?6.2:5.15;
   ellipse(c,0,-1,3.91,ey,deep);
   ellipse(c,-.93,-3.33,1.45,1.62,'#fff5e6');
   ellipse(c,1.6,.54,.67,.63,'#fee9bc')
  }
  if(!happy&&!burn&&!strain)
   line(c,dark,2.25,-side*3.8,-13.1-anxious*1.1,side*.5,-12.6,side*4.3,-10.2);
  glowSprite(c,side*7.3,6,9.6,'rgba(255,81,38,.88)','rgba(255,88,10,0)',.77);
  c.restore()
 }
 if(burn||strain||flying||happy){
  const a=happy?6.35:strain?5.74:4,b=happy?5.6:7.8;
  ellipse(c,0,8,a,b,deep);
  ellipse(c,0,8+b*.5,a*.68,b*.34,'#ff8980')
 }else if(anxious)ellipse(c,0,8,3.35,4.8,deep);
 else {
  line(c,dark,2.65,-5,9,-2.2,5,-.3,7.8);
  line(c,dark,2.65,-.3,7.8,1.6,5.5,5,9)
 }
 if((!happy&&!flying&&(!burn&&(s.heat>.35||s.phase==='ready'||strain)))){
  c.translate(24,-10+2*sin(t*4));c.rotate(.22);
  c.beginPath();c.moveTo(0,-8);
  c.bezierCurveTo(-2,-3,-7,2,-2,5);c.bezierCurveTo(6,8,5,-1,0,-8);
  c.fillStyle='#c6f2ff';c.fill();c.strokeStyle='#63879b';c.lineWidth=.97;c.stroke();
  ellipse(c,-1,2,1,1.7,'#fff')
 }
 c.restore()
}
function create(canvas,img,rate){
 let c=ctx;
 const atlas=img.kitchen;
 const yolkShadow=document.createElement('canvas');yolkShadow.width=yolkShadow.height=128;
 const ycShadow=yolkShadow.getContext('2d');
 const ys=ycShadow.createRadialGradient(64,64,23,64,64,64);
 ys.addColorStop(0,'#793200c4');ys.addColorStop(.44,'#9c55018a');ys.addColorStop(1,'#a2590000');
 ycShadow.fillStyle=ys;ycShadow.fillRect(0,0,128,128);
 const backdrop=document.createElement('canvas'),dc=backdrop.getContext('2d');
 let H=860,C=445,dpr=rate;
 const puffs=[],drop=[];
 const layer=(w,h)=>{const a=document.createElement('canvas');a.width=Math.ceil(w);a.height=Math.ceil(h);return a};
 const pan=layer(336*rate,342*rate),panContext=pan.getContext('2d');
 const mask=layer(pan.width,pan.height),m=mask.getContext('2d');
 m.setTransform(rate,0,0,rate,0,0);panPath(m,2,2,332,338,36);m.fillStyle='#fff';m.fill();
 const yolk=layer(160,160),yc=yolk.getContext('2d');
 yc.translate(80,80);root.YolkSurface.fallbackYolk(yc,{axis:0,stretch:1},80/1.04);
 function resize(h,y,res){
  H=h;C=y;dpr=res;
  
  backdrop.width=Math.ceil(456*dpr);backdrop.height=Math.ceil((H+16)*dpr);
  dc.setTransform(dpr,0,0,dpr,12*dpr,0);
  dc.imageSmoothingQuality='high';
  const m=428/941,top=C-472*m+8,bottom=C+468*m+8;
  dc.drawImage(img.pan,0,0,941,301,2,0,428,top+.77);
  dc.drawImage(img.pan,0,300,941,940,2,top,428,940*m);
  dc.drawImage(img.pan,0,1239,941,433,2,bottom-.72,428,H+18-bottom);
  // Extend the complete countertop past both sides for rotating overscan.
  // The original pan and its collision boundaries retain their exact size.
  const extra=12;
  dc.drawImage(img.pan,0,0,30,1672,-extra,0,extra+2.1,H+17);
  dc.drawImage(img.pan,911,0,30,1672,429.8,0,extra+2.2,H+17)
 }
 function event(key,strength,x,y,t){
  if(key==='start'){drop.length=puffs.length=0;return}
  const green=key==='chive';
  const bright=key==='hit'||key==='crisp'||key==='wall'||key==='land';
  if(green||bright||key==='win'){
   const n=green?18:key==='win'?42:7;
   for(let i=0;i<n;i++){
    const a=i*2.403,u=73+random(i+37)*143;
    const v=key==='win'?1.53:1;
    drop.push({x,y,t,vx:u*cos(a)*v,vy:u*sin(a)*v-29,color:green?['#fff9ca','#b8f120','#6db71a'][i%3]:['#ffb921','#ffe4a9','#fff7cb'][i%3],
      life:(.36+.35*random(i+32))*v,size:(green?4.33:3.5)*(.35+.65*random(i+71)),spark:!(i%3)})
   }
   if(drop.length>150)drop.splice(0,drop.length-150)
  }
 }
 function reset(){puffs.length=drop.length=0}
 function tracks(s){
  const t=s.t;
  for(let i=0;i<37;i++){
   const x=(random(3+i*3)-.5)*314,y=(random(17+i*8)-.5)*321;
   const r=.87+random(4+i)*2.1;
   const u=Math.pow(.5+.5*sin(t*(1.1+random(8+i)*2)+i*31.),5);
   ellipse(c,x+s.tx*r,y+s.ty*r,r*1.35,r,'rgba(26,11,1,.62)',i);
   ellipse(c,x+s.tx*r-r*.49,y+s.ty*r-r*.19,r*.49,r*.33,'rgba(255,248,222,'+(.31+.52*u)+')',i*.76)
  }
 }
 function garnish(s){
  for(let i=0;i<s.marks.length;i++){
   const m=s.marks[i],t=s.t;
   if(m.collected)continue;
   const q=t*3.6+2.16*i,r=21.2+sin(q)*.69;
   c.save();c.translate(m.x,m.y);c.rotate(.16*cos(q*.76)+m.a);
   glowSprite(c,0,0,33,'#eeff7960','#d8fb4000');
   c.beginPath();c.arc(0,0,r+3.4,0,TAU);c.strokeStyle='rgba(253,255,178,'+(.48+.24*sin(q))+')';
   c.lineWidth=1.34;c.stroke();
   
   c.drawImage(atlas,[25,437,854][i%3],842,373,386,-r,-r,r*2,r*2);
   c.restore();const a=t*1.55+m.a;
   const x=m.x+cos(a)*(r+.8),y=m.y+sin(a)*(r+.8);
   c.save();
   sparkle(c,x,y,6.24+1.8*cos(q),'#fffec4');
   sparkle(c,m.x+cos(a+1.14)*r,m.y+sin(a+1.14)*r,2.93,'#fff');c.restore()
  }
 }
 function surfaceDetails(s){
  const g=s.g,p=s.p,t=s.t;
  // Pinprick steam blisters grow, burst and leave a small droplet ring.
  for(let i=0;i<82;i++){
   const j=(23*i)%52,a=TAU*j/52+.024*sin(t+i*37);
   const life=frac(t*(.49+random(i+17)*.41)+random(i*107));
   const reach=g.profile[j]*(.61+.41*random(i*11));
   const x=g.x+reach*cos(a),y=g.y+reach*sin(a);
   if(Math.abs(x)>163||Math.abs(y)>164)continue;
   const r=(.7+3.3*random(i+99)**2)*smooth(life*2.2);
   if(r<.3)continue;
   if(life<.83){
    ellipse(c,x+.57,y+.82,r,r*.98,'#a7844051');
    ellipse(c,x,y,r,r*.91,'#ffffefc2');
    ellipse(c,x-.24*r,y-.41*r,r*.58,r*.23,'#fff',-.48)
   }else{
    c.globalAlpha=(1-life)*4;
    c.strokeStyle='#fff';c.lineWidth=.81;c.beginPath();c.arc(x,y,r*(1+(life-.83)*8),0,TAU);c.stroke();c.globalAlpha=1
   }
  }
  for(let i=0;i<19;i++){
   const a=i*4.129+s.t*.015,r=g.profile[(i*34)%52]*(.48+.38*random(i));
   const x=g.x+r*cos(a),y=g.y+r*sin(a);
   if(Math.abs(x)>159||Math.abs(y)>159)continue;
   ellipse(c,x,y,.4+.97*random(i+87),.42+.35*random(i*43),'#643519aa',i*.83)
  }
  const strength=s.bumpPower+s.land;
  if(strength>.047){
   c.globalAlpha=strength*.61;c.lineWidth=2;c.strokeStyle='#fff';
   c.beginPath();c.ellipse(p.x,p.y,89-strength*45,75-strength*32,0,0,TAU);c.stroke();c.globalAlpha=1
  }
 }
 function warning(s,u){
  if(u.warn<=0)return;
  const d=u.reach;
  c.save();c.translate(u.x,u.y);c.rotate(u.angle+PI);c.globalAlpha=u.warn*(.76+.21*sin(22*s.t));
  c.lineCap="butt";
  c.fillStyle='rgba(244,83,12,.19)';c.fillRect(0,-36,d,72);
  for(let x=-106+(s.clock*65)%32;x<d;x+=32){
   const a=max(3,x+7),b=min(d-3,x+57);
   if(b>a)line(c,'#ff83264d',10,a,(a-x)*82/64-41,b,(b-x)*82/64-41);
  }
  for(const k of [-1,1])line(c,'#f09624',2.5,0,k*35,d,k*35);
  for(let i=0;i<3;i++){
    const x=36+i*15;if(x+12>d)break;line(c,'#fff2d7',4,x,-13,x+11,0);line(c,'#fff2d7',4,x+11,0,x,13)
  }
  c.restore()
 }
 function tools(s,high){
  for(const u of s.tools){
   if(!u.active)continue;
   c.save();c.translate(u.x,u.y);c.rotate(u.angle);
   
   line(c,'rgba(28,13,7,.37)',64,6,9,154,9);c.drawImage(atlas,8,87,604,340,-3.4,-39.1,138.6,78.1);
   c.drawImage(atlas,611,87,635,340,134.9,-39.1,270,78.1);
   
   line(c,'#ffffffb3',1.45,1,-31,1,30);
   c.restore()
  }
 }
 function strips(s){
  for(const b of s.strips){
   c.save();c.translate(b.x,b.y);c.rotate(b.angle);
   
   line(c,'rgba(70,25,6,.35)',b.r*1.88,-b.length*.43,5,b.length*.43,5);c.drawImage(atlas,12,515,1235,245,-b.length*.508,-b.r*1.25,b.length*1.016,b.r*2.52);
   c.restore()
  }
 }
 function flare(s){
  if(s.heat<.04&&!s.danger)return;
  const q=clamp(s.heat+.12*sin(11*s.t)+.13);
  c.save();c.globalAlpha=.17+.8*q;
  panPath(c,-168,-171,336,342,36);c.strokeStyle='#ff5710';c.lineWidth=2.2+q*5;
  c.stroke();c.restore()
 }
 function smoke(s){
  const p=s.p,g=s.g;
  for(let i=0;i<9;i++){
   const q=frac(s.t*(.361+.12*random(i+2))+random(i));
   const a=i*1.64,t=s.t*1.8;
   const x=g.x+g.profile[i*4]*cos(a)*.83+q*10*cos(t+a),y=g.y+g.profile[i*4]*sin(a)*.9-q*61;
   c.globalAlpha=(.041+s.heat*.092)*sin(q*PI);
   const r=16+28*q;
   glowSprite(c,x,y,r,'#fffcdd','#fffcec00')
  }
  c.globalAlpha=1;
  for(let i=drop.length-1;i>=0;i--){
   const d=drop[i],t=s.t-d.t;
   if(t<0||t>=d.life){drop.splice(i,1);continue}
   const x=d.x+d.vx*t,y=d.y+d.vy*t+186*t*t;
   c.globalAlpha=min(1,2.3*(1-t/d.life));
   if(d.spark)sparkle(c,x,y,d.size*1.8,d.color);
   else ellipse(c,x,y,d.size,d.size*.65,d.color,t*24+i);
  }
  c.globalAlpha=1
 }
 function frame(s){
  const p=s.p,h=p.z/45;
  const cx=208+2.6*s.tx+.026*s.wx;
  const cy=C+2*s.ty-s.lift*5+2.2*s.land;
  const angle=s.tx*.0078;
  const r=39.8*(1+.009*sin(s.t*3.6)+.076*h+.063*s.land);
  c.setTransform(dpr,0,0,dpr,0,0);
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='medium';
  c.save();c.translate(cx,cy);c.rotate(angle);c.lineCap='round';
  host.drawWorld(c,backdrop,-226,-C-8,backdrop.width/dpr,backdrop.height/dpr);
  tracks(s);
  c=panContext;
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,pan.width,pan.height);
  c.save();c.setTransform(rate,0,0,rate,168*rate,171*rate);c.lineCap='round';
  root.YolkSurface.fallbackWhite(c,s.g,img.silk);
  surfaceDetails(s);strips(s);
  for(const u of s.tools)warning(s,u);
  garnish(s);
  c.restore();
  c.globalCompositeOperation='destination-in';
  c.drawImage(mask,0,0);
  c.globalCompositeOperation='source-over';c=ctx;
  c.drawImage(pan,-168,-171,pan.width/rate,pan.height/rate);
  flare(s);
  c.save();c.translate(p.x+3+h*7,p.y+6+h*11);c.rotate(p.axis);
  c.scale(p.stretch,(1-.09*h)/p.stretch);
  const a=1-.54*h;c.globalAlpha=a;
  const shadeR=53+7*h;
  c.drawImage(yolkShadow,-shadeR,-shadeR,2*shadeR,2*shadeR);c.restore();
  if(p.z>16)tools(s,true);
  c.save();c.translate(p.x,p.y-p.z);
  c.save();c.rotate(p.axis);c.scale(p.stretch,1/p.stretch);c.rotate(-p.axis);c.drawImage(yolk,-r*1.04,-r*1.04,r*2.08,r*2.08);c.restore();
  face(c,s,r);
  if(s.phase==='win'||s.t-s.collectAt<.42){
   sparkle(c,-31,-30,6.7+2*sin(s.t*21),'#fffdeb');sparkle(c,27,-33,4.7,'#fffbb8')
  }
  c.restore();
  if(p.z<=16)tools(s,false);
  smoke(s);c.restore();
  if(s.flash>.15){
   c.globalAlpha=clamp((s.flash-.15)/.23);glowSprite(c,210,C,289,'#ff3f0000','#ff3b0b4e');c.globalAlpha=1
  }
 }
 return {frame,resize,event,reset,shaded:false}
}
root.YolkScene={create};
})(root);

;return (function controls(host,root,canvas,c,W,H,dpr,images){
 const {levels,chapters}=root.YolkLevels,{clamp}=root.YolkGame;
 const {sin,cos,max,min,hypot,PI}=Math,TAU=PI*2;
 const C=H*.5+10,top=C-215,rest=H-C-214,bar=C+214+rest*.485;
 const scale=min(1.07,max(.78,(rest-12)/135)),padY=bar-14*scale;
 const scene=root.YolkScene.create(canvas,images,dpr);
 scene.resize(H,C,dpr);
 const game=root.YolkGame.create((name,strength,x,y)=>{
  scene.event(name,strength,x,y,s.t);
  host.fx(name,name==='chive'?1:strength,name==='chive'?.76+.42*strength:1);
  if(name==='chive'||name==='hit'||name==='fry'||name==='hop')host.buzz()
 }),s=game.s;
 let drag=null,loopAt=-1;
 const cream='#fff9df',brown='#64260d';
 function circle(x,y,r,fill,edge,line=1){
  c.beginPath();c.arc(x,y,r,0,TAU);
  if(fill){c.fillStyle=fill;c.fill()}
  if(edge){c.strokeStyle=edge;c.lineWidth=line;c.stroke()}
 }
 function stroke(path,width,color){
  c.lineCap='round';c.lineJoin='round';c.strokeStyle=color;c.lineWidth=width;
  c.beginPath();c.moveTo(path[0],path[1]);
  for(let i=2;i<path.length;i+=2)c.lineTo(path[i],path[i+1]);
  c.stroke()
 }
 function logo(name,x,y,size,width,color,border,strokeWidth,shadow,angle=0){
  c.save();c.translate(x,y);c.rotate(angle);
  size=min(size,width/name.length);
  c.font='bold '+size+'px '+host.font;c.textBaseline='middle';c.textAlign='center';c.lineJoin='round';
  c.strokeStyle=shadow;c.lineWidth=strokeWidth;c.strokeText(name,0,size*.068);
  c.strokeStyle=border;c.strokeText(name,0,0);c.fillStyle=color;c.fillText(name,0,0);c.restore()
 }
 function heading(){
  const first=s.level===1,short=H<748;
  const sub=first?'我不想变成':chapters[s.L.chapter].name;
  const name=first?'荷包蛋！':s.L.name;
  const high=s.phase==='play'&&s.heat>.67,stuck=s.phase==='play'&&s.flash>.18;
  const line=high?'太烫了！快离开锅边和铲子':stuck?'被锅铲挤了！快颠锅':s.L.hint;
  const capY=(top+61)*.5;
  const subSize=first?min(30,(top-62)*.197):min(19,(top-62)*.159);
  const size=min(first?67:50,(top-62)*.397);
  const h=short?22:29,space=short?4:10;
  const group=subSize+size+h+2*space;
  const y=capY-group/2;
  const cy=y+subSize*.52;
  if(!short||first){
   logo(sub,210,cy,subSize,300,brown,cream,subSize*.18,'#b77c47',-.052);
   for(const dir of [-1,1]){
    const x=210+dir*(subSize*sub.length*.524+7);
    const p=[x,cy+1,x+dir*subSize*.56,cy-4];
    stroke(p,6.1,cream);stroke(p,2.95,'#b84a19')
   }
  }
  logo(name,210+(first?7:0),y+subSize+space*.69+size*.5-(short&&!first?5:0),size,336,'#d64611','#fffceb',size*.145,'#96431b',-.045);
  const ty=y+group-h*.47;
  const font=short?14:15,w=min(385,line.length*font+30);
  host.box(210-w*.5,ty-h*.5+2,w,h,h*.5,'rgba(120,57,15,.36)');
  host.box(210-w*.5,ty-h*.5,w,h,h*.5,high||stuck?'#b12f10':cream);
  host.text(line,210,ty,font,high||stuck?cream:'#53250d',800,w-13)
 }
 function meter(){
  const y=top+27;
  c.save();c.translate(0,y);
  const r=s.t-s.collectAt<.36?10+2.8*sin((s.t-s.collectAt)*PI/.36):10;
  circle(73,0,r*.75,null,'#96c932',4.8);
  circle(73,0,r*.75,null,'#d0f154',2.3);
  host.text(s.count+' / '+s.marks.length,108,0,18,cream,900,51);
  const urgent=s.remaining<4,clock=urgent?'#ffb271':cream;
  stroke([184,-9,184,-7],2.2,clock);stroke([182,-9,186,-9],2,clock);
  circle(184,.8,6.1,null,clock,1.9);stroke([184,-2,184,1,187,3],1.7,clock);
  host.text((Math.ceil(s.remaining*10)*.1).toFixed(1),221,.3,19,clock,900,51);
  c.beginPath();c.moveTo(279,6);c.bezierCurveTo(272,0,282,-5,282,-11);c.bezierCurveTo(282,-7,288,-5,287,-1);
  c.quadraticCurveTo(291,-4,290,-8);c.bezierCurveTo(302,12,281,11,279,6);c.fillStyle='#ff791c';c.fill();
  circle(285,4,3.9,'#ffed84');circle(285,5.6,2.3,'#fff9de');
  host.box(301,-5,54,10,5,'#6f3b1c','#e4b790',.9);
  host.box(303,-3,4+46*clamp(s.heat),6,3,s.heat>.65?'#ff4520':'#ff9953');c.restore()
 }
 function buttons(){
  c.save();c.translate(93,padY);c.scale(scale,scale);
  circle(0,4,50,'rgba(77,37,7,.17)');circle(0,0,49.4,'rgba(255,230,179,.25)',cream,2.4);
  for(let i=0;i<4;i++){stroke([-5,-33,0,-38,5,-33],3,cream);c.rotate(PI*.5)}
  const a=23*s.tx,b=23*s.ty;
  circle(a,b+4,23,'#ae6936');circle(a,b+1,22.9,'#f9d09b',cream,2.3);
  circle(a,b-1,21.3,'#fff2d2');circle(a,b-1,12,'#ffe9bd','#db984f',1);
  logo('拖动倾锅',0,68,17,107,'#51220b',cream,3.7,'#9c5b2c');
  c.restore();
  c.save();c.translate(322,bar);c.scale(scale,scale);
  const wait=s.cool>.02;
  circle(0,7,48.5,'#84290d');
  circle(0,0,48,wait?'#9a6852':'#c43e0e',cream,3.6);
  circle(0,-2,44,wait?'#b68868':'#e85519');circle(0,-5,40,wait?'#b58867':'#f66b27');
  c.lineCap='round';
  if(wait){
   c.beginPath();c.arc(0,0,45,-PI*.5,TAU*(1-s.cool/1.08)-PI*.5);c.lineWidth=4.1;c.strokeStyle='#ffe790';c.stroke()
  }
  c.translate(0,-12-(s.lift>.25?4:0));
  stroke([-16,5,4,5,19,-5],4.5,cream);
  c.beginPath();c.moveTo(-17,5);c.quadraticCurveTo(-15,14,-7,14);c.lineTo(-3,14);c.quadraticCurveTo(4,13,5,5);c.fillStyle=cream;c.fill();
  circle(0,-6,5,cream);stroke([-9,-5,-12,-10],2.1,cream);stroke([-13,-2,-17,-4],2.1,cream);
  c.restore();
  logo(wait?(Math.ceil(s.cool*10)*.1).toFixed(1)+'s':'颠锅',322,bar+19*scale,21*scale,75*scale,cream,'#b63912',1.9,'#9e360f');
  if(drag&&drag.dot){
   circle(drag.x,drag.y,36,'rgba(110,62,28,.15)','rgba(255,255,235,.73)',1.6);
   circle(drag.x+30*drag.u,drag.y+30*drag.v,10,'rgba(255,247,209,.82)','#ae6128',1.5)
  }
 }
 function release(){drag=null;game.neutral()}
 function input(type,x,y,key){
  if(type==='cancel'||type==='up'){
   if(drag&&drag.id===key)release();return
  }
  if(s.phase!=='ready'&&s.phase!=='play')return;
  if(type==='down'){
   if(hypot(x-322,y-bar)<=52*scale){game.toss();return}
   if(!drag)drag={id:key,x,y,u:0,v:0,dot:hypot(x-93,y-padY)>69*scale};
  }else if(type==='move'&&drag&&drag.id===key){
   const u=(x-drag.x)/54,v=(y-drag.y)/54,k=max(1,hypot(u,v));
   drag.u=u/k;drag.v=v/k;game.tilt(drag.u,drag.v)
  }
 }
 return {
  reset(n){release();scene.reset();game.reset(n);loopAt=-1},
  tick(dt){
   game.tick(dt);
   if(s.t-loopAt>.095){
    const v=min(1,hypot(s.p.vx,s.p.vy)/260);
    const fire=s.phase==='fry'?1.2:s.phase==='play'?.42+s.heat*.67+v*.12:.14;
    host.loop('ambient',.1+.38*fire,.93+.13*fire);loopAt=s.t
   }
  },
  draw(){c.save();scene.frame(s);heading();meter();buttons();c.restore()},
  input,
  suspend(){host.loop('ambient',0);release();loopAt=-1},resume(){loopAt=-1},
  phase(){return s.phase==='fry'?'play':s.phase},
  stars(){return s.stars||0},
  summary(){
   return s.phase==='win'?'葱圈 '+s.count+' / '+s.marks.length+'　用时 '+s.clock.toFixed(1)+' 秒':
     s.reason==='time'?'时间到！还差 '+(s.marks.length-s.count)+' 枚葱圈':
     s.reason==='hot'?'烫熟了！吃到葱圈能降温':'被铲走了！试试颠锅跳过去'
  },
  levelName(n){return levels[n-1].name},chapterName(i){return chapters[i].name}
 }
})(host,root,canvas,ctx,W,H,dpr,images);
}
