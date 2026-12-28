export const art={"cloth":"detail/assets/cloth.png","washer":"detail/assets/washer.jpg"};
export const sounds={"ambient":"detail/assets/ambient.mp3","brake":"detail/assets/brake.mp3","catch":"detail/assets/catch.mp3","dunk":"detail/assets/dunk.mp3","dye":"detail/assets/dye.mp3","grab":"detail/assets/grab.mp3","green":"detail/assets/green.mp3","lose":"detail/assets/lose.mp3","miss":"detail/assets/miss.mp3","short":"detail/assets/short.mp3","splash":"detail/assets/splash.mp3","start":"detail/assets/start.mp3","throw":"detail/assets/throw.mp3","win":"detail/assets/win.mp3"};
export function create(host){
const root={};const {canvas,ctx,W,H,dpr,images}=host;
(function(root){
'use strict';
const chapters=[
 ['抓紧啦','按住蓄力。指针进绿区就松手，毛衣会伸出袖口抓住下一处。'],
 ['掉色红袜','红袜子碰不得。轨迹变红时继续按，等下一次绿灯。'],
 ['泡沫派对','泡沫会挡住凸条，亮绿的提示灯仍然看得见。'],
 ['突然反转','听见两声短响，滚筒就要反转。看准绿灯再松手。'],
 ['极速脱水','甩干时滚筒加速，最后抓住牛仔裤腰上的铜扣。'],
 ['救救毛衣','红袜、泡沫和反转轮流来。抓好裤腰带，冲出滚筒！']
].map(([name,tip])=>({name,tip}));
const levels=[];
// Each digit is an authored route instruction, not a random difficulty seed.
// 1/2/3 move that many drum bars forward.  A/B move one/two bars back.
function level(name,hint,seconds,rails,route,speed,extras={}){
 const id=levels.length+1,chapter=Math.floor((id-1)/6);
 const steps=Array.from(route,x=>x==='A'?-1:x==='B'?-2:Number(x));
 levels.push({id,chapter,name,hint,seconds,rails,steps,speed,
  period:1.92-.0145*id,half:Math.max(.119,.201-.0023*id),start:-1.96+Math.sin(id*2.88)*.41,
  water:98,foam:.15,socks:0,turn:0,pulse:.08,belt:chapter>=4,current:0,...extras});
}
level('别开机呀','按住蓄力，指针进绿区就松手',14,4,'11',.69,{start:-1.98,period:2.25,half:.237});
level('挂稳一点','松手后等袖口抓稳，再按住',15,4,'111',.91,{period:2.12});
level('跨过一格','看准亮绿的凸条，跨过中间',16,5,'121',.96,{start:-1.37});
level('反手一抓','目标换边了，别急着松手',16,4,'1A21',-1.05);
level('长袖子','目标越远，袖子要拉得越长',17,6,'1321',1.11,{water:78,pulse:.31});
level('顺水推舟','水流加快，亮绿就跳',18,5,'12A12',1.15,{current:.39,pulse:.43,water:69});
level('谁的红袜','轨迹变红会染色，等下一次绿灯',19,4,'111',.83,{socks:1});
level('差点撞上','继续按住，等袜子游过去',20,5,'1121',1.05,{socks:1,water:77});
level('擦肩而过','短跳绕边，长跳穿过滚筒',20,6,'1131',1.2,{socks:1,pulse:.38});
level('红色旋风','注意逆着水流漂来的袜子',21,5,'12A21',-1.09,{socks:1,current:-.69});
level('找一双','两只袜子会交叉，轨迹变绿再跳',23,5,'211A',1.15,{socks:2,water:71});
level('别染成粉色','三次失手，毛衣就泡坏了',24,6,'12131',1.3,{socks:2,pulse:.29,current:.4});
level('泡泡浴','泡沫盖住凸条时看亮灯',19,4,'121A',1.14,{water:46,foam:.71});
level('水涨起来了','水位变高，泡泡会把目标遮住',20,6,'12112',1.18,{water:19,foam:.86,current:.58});
level('小小暗流','留心泡沫后面的红袜',21,5,'A212',-1.21,{water:35,foam:.74,socks:1,pulse:.51});
level('白浪翻滚','水面在晃，袖口要抓准',23,6,'13121',1.37,{water:24,foam:1,socks:1,current:.87});
level('水下接力','水下也能跳，看清绿灯就松手',23,5,'12A12',1.43,{water:12,foam:.93,socks:1,pulse:.51,current:-.48});
level('泡沫躲猫猫','两只红袜躲在泡泡里',25,6,'12121',-1.37,{water:26,foam:1,socks:2,pulse:.46});
level('电机换向','听到两声短响，滚筒要反转了',19,4,'112A',1.38,{turn:3.5});
level('反向弯道','抓住凸条，等亮绿再放手',20,5,'1A21B',1.58,{turn:2.74,water:59});
level('换个方向','逆着滚筒飞也能抓住',21,5,'21A21',-1.66,{turn:2.21,socks:1});
level('先慢后快','滚筒减速时，红袜还会漂',23,6,'12A21',1.79,{turn:2.69,socks:1,foam:.62,water:62});
level('来个回马枪','小心快要折回的红袜',23,6,'31A12',1.92,{turn:1.99,socks:2,pulse:.37});
level('忽左忽右','连续换向，看准袖口落点',25,5,'12A21B',-1.87,{turn:2.17,socks:2,foam:.63,water:41});
level('抓住裤腰带','最后一跳，抓住发亮的铜扣',20,5,'1121',1.98,{water:115,period:1.76});
level('快到起飞','裤腰带会随滚筒摆动',21,6,'12311',-2.15,{water:123,pulse:.26});
level('甩干模式','甩干很快，按稳再跳',22,6,'1A213',2.28,{water:115,socks:1,current:.9});
level('金色搭扣','铜扣亮绿，就是脱身的机会',23,5,'1212A1',2.42,{water:99,socks:1,pulse:.28});
level('衣角飞起来了','水还没干，先避开红袜',25,6,'2A1211',-2.45,{water:75,socks:2,foam:.47,current:.73});
level('急刹车','听见提示就准备转身',26,6,'1312A1',2.68,{water:107,socks:2,turn:3.11});
level('最后一桶','泡沫和裤腰带一起来了',23,6,'12A21',1.86,{socks:2,water:17,foam:.93,turn:3.15});
level('救命浪花','当心迎面漂来的那只红袜',25,5,'1B121A',-1.91,{socks:2,water:38,foam:.71,turn:2.42,current:-.94});
level('反复横跳','反转后还要连跳两格',26,6,'31A212',2.38,{socks:2,turn:2.17,water:66,foam:.65,pulse:.41});
level('洗衣大作战','把握短暂的绿灯，先避开袜子',27,5,'12AB112',2.41,{socks:2,turn:2.48,water:39,foam:.88,current:.64});
level('还有一只','三只红袜，耐心等安全轨迹',30,6,'112A21',-2.67,{socks:3,water:83,turn:3.55,pulse:.27});
level('终于能晒了','最后八跳，抓住铜扣就能晒太阳',32,6,'11213A21',2.72,{socks:2,turn:2.16,water:36,foam:.92,current:1,pulse:.55});
root.SpinLevels={levels,chapters};
})(root);

;
/* One-button sleeve launch. The trajectory shown to the player and the
   collision solver both integrate the same damped projectile, in drum units. */
(function(root){
'use strict';
const {levels}=root.SpinLevels;
const {cos,sin,exp,sqrt,abs,PI,min,max,atan2}=Math;
const TAU=2*PI,dt=1/120,R=102,DRUM=168,GRIP=145,N=49;
const clamp=(x,a=0,b=1)=>min(b,max(a,x)),ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
const length=(x,y)=>sqrt(x*x+y*y);
function rotor(L,t){
 const base=L.turn?L.turn/PI*sin(PI*t/L.turn):t;
 return L.start+L.speed*(base+L.pulse*.33*sin(2.86*t))
}
function rotation(L,t){
 return L.speed*((L.turn?cos(PI*t/L.turn):1)+L.pulse*.9438*cos(2.86*t))
}
function gripAngle(L,t,id,belt){
 return rotor(L,t)+TAU*id/L.rails+(belt?.125*sin(t*3.4+.32*L.id):0)
}
function sockAt(L,i,t,o){
 const side=(i&1)?-1:1;
 const k=side*(1.17+i*.29)-.21*L.speed+.17*L.current;
 const a=i*TAU/L.socks+.617*L.id+k*t+.19*sin(t*2.1+i);
 const r=48+19*i+16*sin(t*1.18+i*.78+.22*L.id);
 o.x=cos(a)*r;o.y=sin(a)*r+6*sin(2.02*t+L.id);
 o.z=4+4*cos(a*1.61+i);o.a=a*1.41+.6*sin(a*2.6);o.radius=13.5;
 return o
}
function create(on=()=>{}){
 const s={};let acc=0;
 const pos={},sample={},sock={},temp={},grip={};
 const flight={},preview={},n=20;
 const v=new Float64Array(N),h=new Float64Array(N),wave=new Float64Array(N);
 let sourceX=0,sourceY=0,endX=0,endY=0,submerged=false,dunked=0;
 function event(key,x=s.p.x,y=s.p.y,amplitude=1){on(key,x,y,clamp(amplitude))}
 function phase(next){s.phase=next;s.age=0}
 function mode(next){s.mode=next;s.modeAge=0}
 function locate(id,t,belt,o,r=R){
  const a=gripAngle(s.L,t,id,belt);
  o.a=a;o.x=cos(a)*r;o.y=sin(a)*r;return o
 }
 function next(){
  const L=s.L,k=L.steps[s.progress];
  s.target=(s.source+k+L.rails)%L.rails;
  s.belt=L.belt&&s.progress===L.steps.length-1;
  s.goal=clamp(.375+.097*abs(k)+.102*sin(1.91*L.id+2.03*s.progress),.37,.79);
  s.half=L.half;
  s.reach=31.5-(L.id-1)*.114+(s.belt?2.5:0);
  s.lock=0;s.charge=0;s.ready=false;s.clear=false;s.blocked=false;
  s.chargeClock=0;s.tension=0
 }
 function start(level=1){
  const L=levels[clamp(level|0,1,36)-1];
  const p={x:0,y:0,vx:0,vy:0,vz:0,z:0,angle:0,spin:0,stretch:0,stretchV:0};
  Object.assign(s,{level:L.id,L,p,phase:'ready',mode:'hang',age:0,modeAge:0,t:0,clock:0,
   spin:L.speed,theta:L.start,remaining:L.seconds,down:false,source:0,target:1,belt:false,
   progress:0,stars:0,stains:0,misses:0,perfect:0,chain:0,longest:0,reason:'',dyed:0,
   hit:false,reverse:false,flash:0,justCaught:false,alert:'',alertTime:0,
   lastCatch:-10,lastBad:-10,lastRelease:-10,warning:0,lastWarn:-9,velocity:0,
   bars:Array.from({length:L.rails},()=>({x:0,y:0,a:0})),
   socks:Array.from({length:L.socks},()=>({x:0,y:0,a:0,radius:0})),
   plan:Array.from({length:n+1},()=>({x:0,y:0})),water:wave,
   tosses:0,arcT:0,arcMax:1,greenAt:-10,collectGrade:'',powerDirection:1});
  v.fill(0);h.fill(0);wave.fill(L.water);submerged=false;dunked=0;acc=0;
  next();objects();
  locate(s.source,0,false,grip);
  p.x=grip.x;p.y=grip.y;p.angle=grip.a+PI/2;
  trace();return s
 }
 function status(text,duration=.75){s.alert=text;s.alertTime=duration}
 function down(){
  if(s.phase==='ready'){phase('play');event('start')}
  if(s.phase!=='play'||s.down)return false;
  s.down=true;
  if(s.mode==='hang'){s.chargeClock=0;event('grab')}
  return true
 }
 function cancel(){
  s.down=false;s.chargeClock=s.charge=0;s.clear=s.ready=false;
  if(s.mode==='hang')trace()
 }
 function up(){
  if(!s.down)return false;
  s.down=false;
  if(s.phase!=='play'||s.mode!=='hang')return false;
  if(s.chargeClock<.075){
   s.chargeClock=s.charge=0;status('按住一会儿，绿灯亮了再松手',1);
   event('short');trace();return false
  }
  trajectory(flight,s.charge);
  mode('fly');s.tosses++;s.hit=false;s.lastRelease=s.t;
  s.arcT=0;s.arcMax=flight.T;s.p.stretchV-=2.88;
  s.p.spin=s.spin*.86+Math.sign(flight.error)*.37;
  event('throw',s.p.x,s.p.y,.52+.48*s.charge);
  return true
 }
 function objects(){
  const L=s.L,t=s.clock;
  s.theta=rotor(L,t);s.spin=rotation(L,t);
  for(let i=0;i<L.rails;i++)locate(i,t,s.belt&&i===s.target,s.bars[i],GRIP);
  for(let i=0;i<s.socks.length;i++)sockAt(L,i,t,s.socks[i]);
  if(L.turn){
   const turnIn=(L.turn*.5+L.turn-t%L.turn)%L.turn;
   s.warning=turnIn<.63?1-turnIn/.63:0;
   if(s.phase==='play'&&s.warning>0&&t-s.lastWarn>.87){s.lastWarn=t;event('brake')}
  }
 }
 function trajectory(o,power){
  const L=s.L,p=s.p;
  const step=L.steps[s.progress],sign=Math.sign(step);
  const T=.397+.062*abs(step)+.107*power;
  const t=s.clock;
  const drag=.471+.048*L.foam;
  const target=gripAngle(L,t+T,s.target,s.belt);
  // Invert constant linear drag for a full extension to the future position
  // of the bar, then vary the launch angle by the actual sleeve tension.
  const angle=sign*2*Math.asin(s.reach/(R*2))*(power-s.goal)/s.half;
  const ax=58*L.current*cos(2*t)-s.spin*13,ay=298+L.foam*47;
  const dx=R*cos(target+angle)-p.x,dy=R*sin(target+angle)-p.y;
  const A=(1-exp(-drag*T))/drag,B=(T-A)/drag;
  o.x=p.x;o.y=p.y;o.vx=(dx-ax*B)/A;o.vy=(dy-ay*B)/A;
  o.ax=ax;o.ay=ay;o.drag=drag;o.T=T;o.error=angle;
  // A second pull stores enough elastic energy to clear most socks in depth.
  o.loft=25+55*ease((s.chargeClock/L.period-.73)/.39);
  o.rx=o.ry=0;o.hitTime=0;o.begin=s.clock
 }
 function arc(o,t,out){
  const q=exp(-o.drag*t),A=(1-q)/o.drag,B=(t-A)/o.drag;
  const k=max(0,t-o.hitTime);
  out.x=o.x+A*o.vx+o.ax*B+o.rx*k;
  out.y=o.y+A*o.vy+o.ay*B+o.ry*k;
  out.vx=q*o.vx+o.ax*A+o.rx;out.vy=q*o.vy+o.ay*A+o.ry
 }
 function intercept(x,y,z,t,extra){
  for(let i=0;i<s.socks.length;i++){
   const item=sockAt(s.L,i,t,sock);
   if((x-item.x)**2+(y-item.y)**2+(z-item.z)**2<(item.radius+15.5+extra)**2)return true
  }
  return false
 }
 function trace(){
  if(s.progress===s.L.steps.length)return;
  const valid=s.down&&s.mode==='hang',was=s.clear;
  trajectory(preview,valid?s.charge:s.goal);
  let danger=false;
  for(let i=0;i<=n;i++){
   const t=i*preview.T/n;
   arc(preview,t,s.plan[i]);
   if(i>=2&&i<=18&&intercept(s.plan[i].x,s.plan[i].y,preview.loft*sin(PI*i/n),s.clock+t,4))danger=true
  }
  s.predT=preview.T;s.boost=preview.loft>52;
  s.blocked=danger;
  s.ready=valid&&abs(s.charge-s.goal)<=s.half;
  s.clear=s.ready&&!danger;
  if(s.clear&&!was){s.greenAt=s.t;event('green',s.bars[s.target].x,s.bars[s.target].y)}
 }
 function finish(reason){
  s.down=false;s.reason=reason;
  if(reason==='dry'){
   s.stars=s.stains===0&&s.misses===0?3:s.stains+s.misses===1?2:1;
   phase('win');s.p.stretchV=-2.61;event('win')
  }else{
   phase('dunk');sourceX=s.p.x;sourceY=s.p.y;event('dunk')
  }
 }
 function hanger(lastX,lastY){
  const p=s.p,L=s.L;
  if(s.down){
   s.chargeClock+=dt*(s.clear?.68:1);
   const phase=(s.chargeClock/L.period)%1;
   s.charge=1-abs(2*phase-1);s.powerDirection=phase<.5?1:-1
  }else s.chargeClock=s.charge=0;
  s.tension+=(s.charge-s.tension)*dt*23;
  const a=gripAngle(L,s.clock,s.source,false);
  const load=gripAngle(L,s.clock,s.source,false)-.014*s.spin+.023*sin(s.t*2.61);
  const r=R-9*s.tension+1.34*sin(s.t*2.71)+s.lock;
  const x=cos(load)*r,y=sin(load)*r+1.5;
  // Spring restraint avoids snapping the cloth to its grip at landing.
  const follow=1-exp(-dt*30);
  p.x+=(x+sin(load)*r*s.spin*(-.027)-p.x)*follow;
  p.y+=(y+cos(load)*r*s.spin*(.027)-p.y)*follow;
  p.vx=(p.x-lastX)/dt;p.vy=(p.y-lastY)/dt;p.z*=.76;
  const desired=a+PI/2;
  const delta=atan2(sin(desired-p.angle),cos(desired-p.angle));
  p.spin+=dt*(223*delta+17*(s.spin-p.spin));
  p.angle+=p.spin*dt;s.lock*=.896;
  trace()
 }
 function failure(why){
  s.chain=0;s.lastBad=s.t;s.flash=1;
  if(s.misses+s.stains>=3){finish(why);return true}
  return false
 }
 function arrive(){
  const p=s.p;
  locate(s.target,s.clock,s.belt,grip);
  const gap=length(grip.x-p.x,grip.y-p.y);
  s.chargeClock=s.charge=0;
  if(gap>s.reach+.32){
   s.misses++;event('miss');
   if(failure('miss'))return;
   mode('rescue');sourceX=p.x;sourceY=p.y;
   status('没抓稳！等亮绿再松手',.82);
   p.stretchV=3.35;
   return
  }
  s.progress++;s.source=s.target;s.lastCatch=s.t;
  const excellent=gap<s.reach*.51&&!s.hit;
  if(excellent)s.perfect++;
  if(!s.hit)s.chain++;
  s.longest=max(s.longest,s.chain);
  s.collectGrade=s.hit?'染上了':excellent?'稳稳抓住':'抓住了';
  event('catch',grip.x,grip.y,excellent?1:.7);
  s.p.stretchV=4.4;s.justCaught=true;
  if(s.progress===s.L.steps.length){finish('dry');return}
  next();mode('hang');s.lock=5.8;
  if(s.down)event('grab')
 }
 function airborne(){
  const p=s.p;
  s.arcT=min(s.arcT+dt,flight.T);
  const f=s.arcT/flight.T;
  arc(flight,s.arcT,pos);
  p.x=pos.x;p.y=pos.y;p.vx=pos.vx;p.vy=pos.vy;
  p.z=flight.loft*sin(PI*f);
  const aim=gripAngle(s.L,s.clock+flight.T-s.arcT,s.target,s.belt)+PI/2;
  const delta=atan2(sin(aim-p.angle),cos(aim-p.angle));
  p.spin+=dt*(83*delta-12*p.spin);
  p.angle+=p.spin*dt;
  if(!s.hit&&f>.108&&f<.892&&intercept(p.x,p.y,p.z,s.clock,0)){
   s.hit=true;s.stains++;s.dyed=1;
   const d=max(1,length(p.x-sock.x,p.y-sock.y));
   flight.rx=(p.x-sock.x)/d*36;flight.ry=(p.y-sock.y)/d*36;flight.hitTime=s.arcT;
   event('dye');status('碰到红袜啦！轨迹变红别松手',1.1);
   p.stretchV=-2.87;p.spin+=5.8;
   if(failure('dye'))return
  }
  if(f>=1)arrive()
 }
 function rescue(lastX,lastY){
  const u=clamp(s.modeAge/.55),p=s.p,w=ease(u);
  const bar=locate(s.source,s.clock,false,pos);
  p.x=sourceX+(bar.x-sourceX)*w;
  p.y=sourceY+(bar.y-sourceY)*w+38*sin(PI*u);
  p.vx=(p.x-lastX)/dt;p.vy=(p.y-lastY)/dt;p.z=0;
  p.angle+=atan2(sin(bar.a+PI/2-p.angle),cos(bar.a+PI/2-p.angle))*dt*19;
  if(u>=1){mode('hang');s.lock=5;s.charge=s.chargeClock=0;p.stretchV=3.2}
 }
 function waterAt(x){
  const k=clamp((x/DRUM+1)*.5*(N-1),0,N-1.001),i=Math.floor(k);
  return s.water[i]+(s.water[i+1]-s.water[i])*(k-i)
 }
 function splash(x,power){
  for(let i=0;i<N;i++){
   const d=(x+DRUM-i*DRUM*2/(N-1))/16;
   v[i]+=power*(1-d*d)*exp(-d*d*.5)
  }
 }
 function wash(){
  const t=s.t,L=s.L,p=s.p;
  const sub=p.y+16>waterAt(p.x);
  if(sub!==submerged&&s.phase!=='ready'&&t-dunked>.13){
   const u=min(1,abs(p.vy)*.005);
   splash(p.x,(sub?1:-1)*(128+u*178));
   if(u>.24)event('splash',p.x,waterAt(p.x),u);
   dunked=t
  }
  submerged=sub;
  // A shallow surface strip carries impulses from the garment. The motor
  // biases it side to side, with a separate short capillary ripple.
  for(let i=0;i<N;i++){
   const x=i/(N-1)*2-1;
   const desired=s.spin*x*(-5.7)+5.4*sin(4*x-t*2.6)+L.foam*4*sin(9*x+t*4.1);
   const lap=h[i?i-1:1]+h[i<N-1?i+1:N-2]-2*h[i];
   v[i]+=dt*(813*lap+31*(desired-h[i])-4.8*v[i])
  }
  for(let i=0;i<N;i++){
   h[i]=clamp(h[i]+dt*v[i],-43,43);wave[i]=L.water+h[i]+1.54*sin(i*1.17+t*4.49)
  }
 }
 function frame(){
  s.t+=dt;s.age+=dt;s.modeAge+=dt;s.justCaught=false;
  const p=s.p,L=s.L;
  const prevX=p.x,prevY=p.y;
  s.flash*=.96;s.dyed*=.992;s.alertTime=max(0,s.alertTime-dt);
  if(s.phase==='ready'){
   const a=L.start+.014*sin(s.t*2);
   p.x=R*cos(a);p.y=R*sin(a)+1.47*sin(s.t*2.9);p.angle=a+PI/2+.044*sin(2.1*s.t);
   trace()
  }else if(s.phase==='play'){
   s.clock+=dt;s.remaining=max(0,L.seconds-s.clock);objects();
   if(s.mode==='hang')hanger(prevX,prevY);
   else if(s.mode==='fly')airborne();
   else rescue(prevX,prevY);
   if(s.phase==='play'&&s.remaining<=1e-6)finish('time')
  }else if(s.phase==='win'){
   p.z=max(0,p.z-dt*31);p.spin*=.91;p.angle+=dt*p.spin;
   p.vx*=.89;p.vy*=.89
  }else if(s.phase==='dunk'){
   const t=ease(s.age/.76);
   p.x=sourceX*(1-t);p.y=sourceY+(146-sourceY)*t;
   p.angle+=5.48*dt;p.z=0;
   if(s.age>.82){phase('lose');event('lose')}
  }
  const target=s.phase==='play'?(s.mode==='hang'?s.tension*.101:s.mode==='fly'?.055:0):0;
  p.stretchV+=dt*(627*(target-p.stretch)-18*p.stretchV);
  p.stretch=clamp(p.stretch+p.stretchV*dt,-.23,.26);
  wash()
 }
 function tick(delta){
  if(!Number.isFinite(delta)||delta<=0)return;
  acc+=min(delta,.25);
  while(acc>=dt-1e-10){frame();acc-=dt}
 }
 start(1);return {s,reset:start,down,up,cancel,tick,waterAt}
}
root.SpinGame={create,rotor,rotation,sockAt,clamp,ease,DRUM,GRIP,R};
})(root);

;
/* The torso has inertial strands and a curved cross-section. Each sleeve
   uses a two-bone chain from shoulder to cuff, with a knitted tube around
   its centre line. All three pieces share one wool texture and light. */
(function(root){
'use strict';
const {sin,cos,PI,max,min,sqrt,hypot,exp}=Math;
const {clamp,ease}=root.SpinGame;
const M=13;
function create(image,quality){
 const lag=new Float32Array(M+1),sv=new Float32Array(M+1);
 const ropes=[{x:0,y:0,mx:0,my:0},{x:0,y:0,mx:0,my:0}];
 let last=-1,vx=0,vy=0,turn=0,lead=0,accX=0,accY=0;
 const paint=texture(image,quality,M,ropes,lag);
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
  }
 function draw(c,s,wet){
  update(s);sleeve(s,0);sleeve(s,1);
  const dye=clamp(s.dyed+.16*s.stains);
  paint(c,s,dye,wet,accY);
  return {x:lag[6]+.08*accX,y:2*accY*.15}
 }
 return {draw,shaded:false}
}
function texture(image,quality,n,ropes,lag){
 const surface=document.createElement('canvas'),dim=Math.min(352,Math.ceil(176*quality));
 surface.width=surface.height=dim;
 const t=surface.getContext('2d');
 t.setTransform(dim/176,0,0,dim/176,dim*.5,dim*.5);
 function sleeve(x,y,m,p,a,b,j){
  const d=Math.hypot(m-x,p-y);
  t.save();t.translate(x,y);t.rotate(Math.atan2(p-y,m-x)-Math.PI/2);
  t.drawImage(image,j?978:713,a,260,b,-10,-4,20,d+8);t.restore()
 }
 function row(s,i,force){
  const f=i/n;
  return (f*2-1)*36*(1+s.p.stretch)+Math.max(0,f-.44)*1.78*(force+.89*Math.sin(f*4.5+s.t*5.17))
 }
 return function paint(c,s,dye,wet,force){
  t.clearRect(-88,-88,176,176);
  for(let i=0;i<2;i++){
   const u=ropes[i];sleeve(u.x,u.y,u.mx,u.my,19,402,i);sleeve(u.mx,u.my,u.kx,u.ky,416,314,i)
  }
  let y=row(s,0,force);
  for(let i=0;i<n;i++){
   const f=(i+.5)/n,next=row(s,i+1,force);
   const w=34.5*(1+.05*Math.cos(Math.PI*(f*2-1))-.53*s.p.stretch);
   t.drawImage(image,19,733*i/n,688,733/n,lag[i]-w,y-.32,2*w,next-y+.62);
   y=next
  }
  if(dye>.015||wet>.016){
   t.globalCompositeOperation='source-atop';
   if(wet>.016){t.fillStyle='rgba(21,66,94,'+(.28*wet)+')';t.fillRect(-88,-88,176,176)}
   if(dye>.015){t.fillStyle='rgba(240,31,57,'+(.55*dye)+')';t.fillRect(-88,-88,176,176)}
   t.globalCompositeOperation='source-over'
  }
  c.drawImage(surface,-88,-88,176,176)
 }
}
root.SpinKnit={create};
})(root);

;
(function(root){
'use strict';
const {clamp,ease,DRUM}=root.SpinGame;
const {cos,sin,max,min,PI,hypot,sqrt}=Math,TAU=PI*2;
const frac=x=>x-Math.floor(x);
const rand=i=>frac(sin(i*1.791+287.12)*16931.21);
function ellipse(c,x,y,w,h,k,a=0){
 c.beginPath();c.ellipse(x,y,w,h,a,0,TAU);c.fillStyle=k;c.fill()
}
function disc(c,x,y,w,k){ellipse(c,x,y,w,w,k)}
function arc(c,x,y,r,a,b,k,t){
 c.beginPath();c.arc(x,y,r,a,b);c.strokeStyle=k;c.lineWidth=t;c.stroke()
}
function curve(c,color,width,x,y,m,n,u,v){
 c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(m,n,u,v);c.stroke()
}
function path(c,x,y,w,h,r){
 c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);
 c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()
}
function round(c,x,y,w,h,r,k){path(c,x,y,w,h,r);c.fillStyle=k;c.fill()}
const gradients={};
function linear(c,x,y,u,v,list){
 const key=[x,y,u,v,list[0],list.length].join("/");if(gradients[key])return gradients[key];
 const g=c.createLinearGradient(x,y,u,v);
 list.forEach((k,i)=>g.addColorStop(i/(list.length-1),k));return gradients[key]=g
}
function radial(c,x,y,r,list){
 const key=[x,y,r,list[0],list.length].join(",");if(gradients[key])return gradients[key];
 const g=c.createRadialGradient(x,y,0,x,y,r);
 list.forEach((k,i)=>g.addColorStop(i/(list.length-1),k));return gradients[key]=g
}
function star(c,x,y,r,k){
 c.beginPath();c.moveTo(x,y-r);c.quadraticCurveTo(x+.13*r,y-.08*r,x+.85*r,y);
 c.quadraticCurveTo(x+.086*r,y+.13*r,x,y+r);c.quadraticCurveTo(x-.12*r,y+.1*r,x-.85*r,y);
 c.quadraticCurveTo(x-.13*r,y-.11*r,x,y-r);c.fillStyle=k;c.fill()
}
function bubbleSprite(foam){
 const b=document.createElement('canvas');b.width=b.height=64;
 const c=b.getContext('2d');c.translate(32,32);c.lineCap='round';
 disc(c,0,0,30,radial(c,0,0,30,foam?['#e9ffff','#cceff7','#8ecfd8']:['#08576f22','#11557422','#67add2aa','#d2fffdba']));
 arc(c,0,0,28,.2,2.4,'#ecfffeec',1.6);
 arc(c,0,0,28,3.42,4.92,'#fff',2);
 arc(c,0,0,25,5.3,6.1,'#ebcaffa3',2);
 ellipse(c,-11,-16,10,5,'#ffffffeb',-.52);disc(c,14,14,3,'#fffde8');return b
}
function face(c,s,lead){
 const p=s.p,eye='#371908',happy=s.phase==='win'||s.t-s.lastCatch<.39;
 const tired=s.t-s.lastBad<.57||s.phase==='dunk'||s.phase==='lose',jump=s.mode==='fly';
 const tense=s.down&&s.mode==='hang',blink=(s.t+.17)%3.37<.096;
 c.save();c.translate(lead.x,lead.y+5);c.scale(1-p.stretch*.36,1+p.stretch);
 c.lineCap='round';c.lineJoin='round';
 for(const side of [-1,1]){
  c.save();c.translate(side*11.6,0);
  if(tired){
   c.strokeStyle=eye;c.lineWidth=2.8;c.beginPath();c.moveTo(side*3.8,-6);c.lineTo(-side*3,-2);c.lineTo(side*3.5,2);c.stroke()
  }else if(happy||blink){
   curve(c,eye,3.2,-4.5,-1,0,happy?-9:1,4.5,-1)
  }else{
   ellipse(c,0,-1.6,4.21,jump?6.2:5.5,'#ffe68a');
   ellipse(c,.05,-2.35,3.9,jump?6.1:5.2,eye);
   ellipse(c,-1.3,-4.47,1.54,1.78,'#fffcec');
   disc(c,1.16,-.35,.65,'#fff');
   if(!tense)curve(c,eye,2.15,-3.3*side,-12.6,-.1,-10.5,4*side,-9.9);
   else curve(c,eye,2.35,-4*side,-9,-2*side,-8.6,3.5*side,-11.8)
  }
  ellipse(c,6*side,5,6.8,3.9,'#ff6644a9');
  curve(c,'#ffe5a8df',1.5,side*3,6,side*4,5,side*4.5,4.5);curve(c,'#ffe9b2ce',1.43,side*6.2,6,side*7.1,5,side*7.6,4.5);
  c.restore()
 }
 if(happy||tired||jump){
  ellipse(c,0,8,happy?6.47:4.8,tired?7.1:5.7,eye);
  ellipse(c,0,10.9,happy?3.94:2.41,2.1,'#ff998c')
 }else if(tense){
  curve(c,eye,2.79,-4.82,7,0,9,5,7)
 }else{
  ellipse(c,0,7.8,3.53,4.3,eye);ellipse(c,-.08,9.8,1.96,1.34,'#ff9780')
 }
 if(!happy&&!jump){
  c.translate(22,-6+1.9*sin(s.t*3));c.rotate(.27);
  c.fillStyle='#c5f8fa';c.beginPath();c.moveTo(0,-8);
  c.bezierCurveTo(-10,6,-1,8,3,4);c.bezierCurveTo(5,1,2,-3,0,-8);c.fill();
  c.lineWidth=1.12;c.strokeStyle='#28778a';c.stroke();disc(c,-1.3,.43,1.48,'#fff')
 }
 c.restore()
}
function create(canvas,img,dpr){
 let c=ctx;const cloth=img.cloth;
 const backdrop=document.createElement('canvas');
 const steel=document.createElement('canvas');
 const knit=root.SpinKnit.create(cloth,dpr);
 function rail(target){const tile=document.createElement("canvas");tile.width=164;tile.height=72;
 const c=tile.getContext("2d");c.setTransform(2,0,0,2,82,36);
const tint=target?['#edffd7','#9dffa6','#44e887','#16a86b','#198d61']:['#e8ffff','#d7ecf1','#92b2c5','#638196','#314f62'];
   round(c,-37,-13,74,28,9,'#112f3f');
   round(c,-35,-12,70,26,8,linear(c,0,-12,0,14,tint));
   round(c,-34,-10,68,16,7,linear(c,-22,-10,20,9,target?['#e1ffc8','#85fa79','#30d46d']:['#eef9ff','#c6dce7','#98b9c9']));
   for(const x of [-24,-16,-8,0,8,16,24]){
    const a=target?'#138453':'#527488';
    round(c,x-1.24,-6.82,3.73,10.94,1.83,'#ffffffde');
    round(c,x-2.1,-7.69,3.71,10.71,1.8,a)
   }
   return tile}
const rails=[rail(false),rail(true)];
 function lighting(){
 function tone(size,x,y,r,palette){
  const tile=document.createElement('canvas');
  tile.width=tile.height=size;
  const c=tile.getContext('2d');
  c.translate(size*.5,size*.5);
  disc(c,0,0,size*.5,radial(c,x,y,r,palette));
  return tile
 }
 return {
  drum:tone(340,-28,-15,205,['#2e59642c','#15445842','#12354570','#08161be5']),
  next:tone(112,0,0,48,['#b2ff6981','#90ff8549','#b4ff4c00']),
  sock:tone(68,0,0,34,['#e50036ad','#ff3a4840','#ff4a4600']),
  wool:tone(114,0,0,57,['#030b12ca','#02121c93','#071a2000']),
  stop:tone(48,0,0,24,['#fff1bf','#fd8d6d','#cf2430']),
  go:tone(48,0,0,24,['#f4ffbf','#9aff6d','#1abc70'])
 }
}
 const tintTiles=lighting();
 const foam=bubbleSprite(true),soap=bubbleSprite(false);
 let H=900,Y=450,S=1,rate=dpr,outer=239;
 function layers(){
 const drum=document.createElement('canvas'),rim=document.createElement('canvas');
 let brush;
 function allocate(radius){
  const n=Math.ceil(radius)*2;
  drum.width=drum.height=rim.width=rim.height=n;
  brush=drum.getContext('2d');const mask=rim.getContext('2d');
  mask.beginPath();mask.arc(n*.5,n*.5,radius,0,Math.PI*2);mask.fillStyle='#fff';mask.fill()
 }
 return {drum,rim,drawing:()=>brush,allocate}
}
 const {rim,drum,drawing,allocate}=layers();
 const effects=[];
 steel.width=steel.height=684;
 const metal=steel.getContext('2d');
 metal.drawImage(img.washer,132,528,676,684,0,0,684,684);
 function resize(h,cy,r,q){
  H=h;Y=cy;outer=r;rate=q;S=r*.676/DRUM;allocate(DRUM*S*q);
  backdrop.width=Math.ceil(420*q);
  backdrop.height=Math.ceil(H*q);
  const b=backdrop.getContext('2d');
  const x=210-r,w=2*r,top=cy-r,base=cy+r;
  b.setTransform(q,0,0,q,0,0);b.imageSmoothingQuality='high';
  b.drawImage(img.washer,0,0,941,370,x,0,w,top+.66);
  b.drawImage(img.washer,0,369,941,1004,x,top,w,w);
  b.drawImage(img.washer,0,1372,941,300,x,base-.77,w,H-base+2.1)
 }
 function reset(){effects.length=0}
 function event(key,x,y,volume,t){
  if(key==='start'){reset();return}
  const count={splash:14,dye:19,catch:15,throw:6,miss:11,dunk:19,win:59}[key]||0;
  if(!count)return;
  for(let i=0;i<count;i++){
   const a=i*2.411,velocity=(67+random(i+15)*105)*(key==='win'?1.38:1);
   effects.push({x,y,t,vx:velocity*cos(a),vy:velocity*sin(a)-24,
    hue:key==='dye'?'#ff4b5f':key==='win'?(i%2?'#ffe063':'#fffffb'):key==='catch'?'#b4ff84':'#d5ffff',
    w:1.24+random(i+8)*3.13,ttl:(.35+.36*random(i+22))*(key==='win'?1.6:1),spark:(key==='win'||key==='catch')&&i%3===0})
  }
  if(effects.length>130)effects.splice(0,effects.length-130)
 }
 const random=rand;
 function washer(s){
  c.save();
  c.rotate(s.theta-s.L.start);
  c.drawImage(steel,-170,-170,340,340);
  c.restore();
  c.drawImage(tintTiles.drum,-170,-170,340,340);
  for(let i=0;i<4;i++){
   const a=s.theta+i*PI*.5;
   arc(c,0,0,156,a,a+.67,'#c7efff29',2.7);
   arc(c,0,0,151,a+.1,a+.62,'#9ddcea19',.91)
  }
  const d=s.t*1.3;
  arc(c,0,0,164,-2.98+sin(d)*.08,-1.5,'#c4faff37',2.51);
  arc(c,0,0,128,.3,1.04,'#b3faff17',1.13)
 }
 function waterPath(s,k=0){
  const v=s.water,t=s.t;
  c.beginPath();c.moveTo(-169,176);c.lineTo(-169,v[0]+k);
  for(let i=0;i<v.length;i++){
   const x=-168+336*i/(v.length-1),y=v[i]+k;
   c.lineTo(x,y)
  }
  c.lineTo(169,178);c.closePath()
 }
 function surfaceAt(s,x){
  const v=s.water,k=clamp((x+168)/336*(v.length-1),0,v.length-1.001),i=k|0;
  return v[i]+(v[i+1]-v[i])*(k-i)
 }
 function water(s){
  const L=s.L;
  c.save();
  waterPath(s);
  c.fillStyle=linear(c,0,L.water-8,0,162,['#90eef9b8','#2188ac96','#0a4e7fa8','#3585aea2']);c.fill();
  c.strokeStyle='#f3ffffbd';c.lineWidth=2.49;c.stroke();
  const alpha=.37+.13*L.foam;
  for(let i=0;i<14;i++){
   const k=frac(i*.173+s.t*(.05+.019*rand(i*6))),y=L.water+k*(168-L.water);
   const x=-190+380*frac(rand(i)*1.37+s.theta*.128+i*.077);
   const w=13+rand(i+3)*91;if(y<surfaceAt(s,x)+9)continue;
   c.globalAlpha=alpha*(.51+.42*sin(s.t*2.29+i*2.4));
   curve(c,'#c5f3ff',.68+1.35*rand(i),x-w,y,x,y+sin(s.t*3+i)*21,x+w,y-3)
  }
  c.globalAlpha=1;
  for(let i=0;i<50;i++){
   const a=rand(i*.817),life=frac(.214*s.t+rand(i+41));
   const x=326*(frac(a+.151*s.theta)-.5)+6*sin(3*s.t+i),y=168-life*(194-L.water);
   const r=.83+3.72*rand(i*98+5);if(y-r<surfaceAt(s,x))continue;
   c.drawImage(soap,x-r,y-r,2*r,2*r)
  }
  c.restore()
 }
 function lather(s,front){
  const t=s.t,n=front?67:190;
  const strength=s.L.foam;
  c.save();
  if(front){
   waterPath(s,5);c.fillStyle='#57d8fc29';c.fill()
  }
  for(let i=0;i<n;i++){
   const a=i+(front?91:1);
   const x=341*(frac(rand(a*63)+s.theta*.109+.017*sin(1.7*t+a))-.5);
   const offset=surfaceAt(s,x);
   const billow=9.9*sin(x*.054+s.t*2.6)+7*cos(x*.031-.79*s.t);
   const y=offset+(front?4:1)+(.64-rand(a*26+176))*(10+42*strength)+billow*.45*strength;
   const r=(.74+rand(a*3+.74)**2*(front?8.4:10.7))*(.69+strength*.52);
   if(x*x+y*y>179**2)continue;
   c.globalAlpha=(front?.81:1)*(.56+.44*rand(a*8));
   c.drawImage((i%5===0||front&&i%3===0)?soap:foam,x-r,y-r,r*2,r*2)
  }
  c.restore()
 }
 function paddle(s,j){
  const bar=s.bars[j],source=j===s.source,target=j===s.target&&s.phase!=='win';
  c.save();c.translate(bar.x,bar.y);c.rotate(bar.a+PI/2);
  if(target){
   const k=1+.07*cos(s.t*5.13);
   c.save();c.scale(k,k);
   c.drawImage(tintTiles.next,-56,-39,112,78);
   c.restore()
  }
  c.save();
  round(c,-38,-7,76,27,10,'#021c2ab0');
  if(s.belt&&j===s.target){
   c.drawImage(cloth,3,1048,1248,203,-54,-11,108,22);
   if(target)round(c,-11,-10,22,20,5,'#ffc34843')
  }else{
   c.drawImage(rails[target?1:0],-41,-18,82,36);
   if(source)round(c,-25,9.1,50,2,1,'#ffce7b')
  }
  c.restore();
  if(target){
   const belt=s.belt&&j===s.target;
   path(c,belt?-54:-39,-15,belt?108:78,31,10);
   c.strokeStyle=s.blocked&&s.down?'#ff8975':'#ecffb2';c.lineWidth=2.17;c.stroke();
   c.strokeStyle='#c6ff72';c.lineWidth=3.8;c.beginPath();c.moveTo(-7,28+2.3*cos(6*s.t));c.lineTo(0,21+2.3*cos(6*s.t));c.lineTo(7,28+2.3*cos(6*s.t));c.stroke()
  }
  c.restore()
 }
 function socks(s){
  for(let i=0;i<s.socks.length;i++){
   const b=s.socks[i];
   c.save();c.translate(b.x,b.y);c.rotate(b.a);
   c.drawImage(tintTiles.sock,-34,-34,68,68);
   
   c.drawImage(cloth,i%2?653:96,738,495,304,-29,-17.82,58,35.64);c.restore()
  }
 }
 function route(s){
  if(s.phase==='dunk'||s.phase==='lose'||s.phase==='win')return;
  if(s.mode==='rescue'){
   const a=s.bars[s.source];
   curve(c,'#ffd169',2.28,s.p.x,s.p.y,(a.x+s.p.x)/2,(a.y+s.p.y)/2+22,a.x,a.y);return
  }
  if(s.mode!=='hang')return;
  const plan=s.plan;
  const color=s.down?(s.blocked?'#ff7d70':s.clear?'#b4ff6d':'#ffdd86'):'#fff8c7';
  const end=plan[plan.length-1],dest=s.bars[s.target],idle=s.phase==='ready';
  const dx=idle?dest.x*102/145-end.x:0,dy=idle?dest.y*102/145-end.y:0;
  c.save();
  for(let i=3;i<=20;i++){
   const a=plan[i],q=Math.max(0,1-Math.abs((s.t*1.42)%1-i/20)*10);
   const r=1.29+q*1.44;
   disc(c,a.x+dx*i/20,a.y+dy*i/20,r,color)
  }
  const x=end.x+dx,y=end.y+dy;
  arc(c,x,y,10.1+sin(5*s.t),0,TAU,color,2.14);
  if(!s.down||s.clear){disc(c,x,y,3.29,color);star(c,x+11,y-9,4.2,'#ffffff')}
  else if(s.blocked){
   c.strokeStyle=color;c.lineWidth=2.51;c.beginPath();c.moveTo(x-3,y-3);c.lineTo(x+3,y+3);c.moveTo(x+3,y-3);c.lineTo(x-3,y+3);c.stroke()
  }
  c.restore()
 }
 function sweater(s){
  const p=s.p,size=1+p.z*.0038;
  const wet=clamp((p.y+24-surfaceAt(s,p.x))/47);
  c.save();c.translate(p.x,p.y);c.rotate(p.angle);
  c.save();c.translate(1,7+p.z*.088);c.globalAlpha=1-p.z*.007;
  c.drawImage(tintTiles.wool,-57,-57,114,114);c.restore();
  c.scale(size,size);
  const pose=knit.draw(c,s,wet);
  face(c,s,pose);
  if(s.phase==='win'||s.t-s.lastCatch<.28){star(c,-38,-18,7.7,'#fff8b9');star(c,32,-29,6,'#fffef6')}
  c.restore()
 }
 function floatingBubbles(s){
  // Surface foam lets go in small clusters. The spinning air carries the
  // bubbles sideways as buoyancy pulls them up through the empty drum.
  c.save();
  for(let i=0;i<15;i++){
   const u=frac(rand(i*19+22)+s.t*(.071+.062*rand(i+58)));
   const x=(rand(i+5)-.5)*243+9*sin(s.t*1.43+i*16)+sin(s.theta+i)*14;
   const floor=surfaceAt(s,x),y=floor+6-u*174;
   if(y>floor+4)continue;
   const r=(1.57+rand(i*43+8)**2*7.84)*(.79+.22*sin(16*u+i));
   c.globalAlpha=sin(PI*u)*.64;
   c.drawImage(soap,x-r,y-r,2*r,2*r)
  }
  c.restore()
 }
 function glints(s){
  for(let i=0;i<15;i++){
   const a=TAU*rand(i+82),d=150+rand(i*13+3)*14;
   const r=1+rand(i+2)*3.34;
   const x=cos(a)*d,y=sin(a)*d;
   c.drawImage(soap,x-r,y-r,r*2,r*2)
  }
  if(s.warning>.03){
   const z=.54+.36*sin(24*s.t);
   c.globalAlpha=z;
   for(let i=0;i<8;i++)arc(c,0,0,164,i*TAU/8,i*TAU/8+.57,'#ffae47',4.19);
   c.globalAlpha=1
  }
  if(s.flash>.04){
   c.globalAlpha=s.flash*.87;arc(c,0,0,164,0,TAU,'#ff5757',7.4);c.globalAlpha=1
  }
 }
 function particles(s){
  c.save();
  for(let i=effects.length-1;i>=0;i--){
   const e=effects[i],a=s.t-e.t;
   if(a<0||a>e.ttl){effects.splice(i,1);continue}
   const x=e.x+a*e.vx,y=e.y+a*e.vy+160*a*a;
   c.globalAlpha=clamp((1-a/e.ttl)*1.56);
   if(e.spark)star(c,x,y,2*e.w,e.hue);
   else if(e.hue==='#d5ffff')c.drawImage(soap,x-e.w,y-e.w,e.w*2,e.w*2);
   else ellipse(c,x,y,e.w,e.w*.65,e.hue,i+14*a)
  }
  c.restore()
 }
 function frame(s){
  c.setTransform(1,0,0,1,0,0);host.drawWorld(c,backdrop,0,0);
  c=drawing();c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,drum.width,drum.height);
  c.save();c.setTransform(rate*S,0,0,rate*S,drum.width*.5,drum.height*.5);c.lineJoin="round";c.lineCap="round";
  washer(s);
  water(s);
  for(let j=0;j<s.bars.length;j++)paddle(s,j);
  lather(s,false);floatingBubbles(s);
  socks(s);route(s);sweater(s);
  if(s.p.z<17)lather(s,true);
  if(s.phase==='dunk'||s.phase==='lose'){
   c.globalAlpha=clamp(s.age*2);lather(s,false);
   waterPath(s,15);c.fillStyle='#399bbda9';c.fill();c.globalAlpha=1
  }
  glints(s);c.restore();c.globalCompositeOperation="destination-in";c.drawImage(rim,0,0);c.globalCompositeOperation="source-over";
  c=ctx;c.drawImage(drum,210*rate-drum.width*.5,Y*rate-drum.height*.5);c.setTransform(rate*S,0,0,rate*S,210*rate,Y*rate);
  const lamp=s.bars[s.target];
  if(s.phase==='ready'||s.phase==='play'){
   const r=s.clear?10.8:8.7+1.02*sin(s.t*5),x=lamp.x*1.161,y=lamp.y*1.161;
   disc(c,x,y,r+3,'#0b4653');disc(c,x,y,r+1.4,'#f4fff0');
   c.drawImage(s.blocked&&s.down?tintTiles.stop:tintTiles.go,x-r,y-r,r*2,r*2);disc(c,x-r*.27,y-r*.29,r*.22,'#fff')
  }
  particles(s)
 }
 return {frame,resize,event,reset,shaded:knit.shaded}
}
root.SpinScene={create};
})(root);

;return (function controls(host,root,canvas,c,W,H,dpr,images){
 const {levels,chapters}=root.SpinLevels,{clamp}=root.SpinGame;
 const {sin,cos,max,min,hypot,PI}=Math,TAU=PI*2;
 const r=clamp((H-374)/2,211,246),C=H*.5-13,top=C-r,base=C+r,rest=H-base;
 const dock=base+rest*.48,zoom=min(1.03,max(.77,(rest-16)/169));
 const scene=root.SpinScene.create(canvas,images,dpr);
 scene.resize(H,C,r,dpr);
 const game=root.SpinGame.create((name,x,y,strength)=>{
  scene.event(name,x,y,strength,s.t);host.fx(name,strength);
  if(name==='green'||name==='dye'||name==='dunk')host.buzz()
 }),s=game.s;
 let pointer=null,last=-1;
 const cream='#fffcee',teal='#0d4551';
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

 function heading(hint,low){
  const first=s.level===1,compact=top<186;
  const sub=first?'这件毛衣':chapters[s.L.chapter].name;
  const name=first?'不能洗！':s.L.name;
  const h=top<145?23:29;
  const y=61+(top-60)*.5;
  const ty=compact?top-h*.5+2:Math.min(top-h*.5+1,y+53);
  const cy=ty-h*.5-5;
  if(compact){
   const k=min(1.02,(cy-62)/47);
   const size=min(45,45*k),subSize=min(33,33*k);
   if(first){
    logo(sub,210-size*2,cy-size*.47,subSize,150,teal,cream,subSize*.18,'#91644d',-.032);
    logo(name,210+subSize*2+10,cy-size*.55,size,186,'#ea4932',cream,size*.14,'#934029',-.032)
   }else logo(name,210,cy-size*.56,size*.95,326,'#ea4932',cream,size*.14,'#934029',-.032)
  }else{
   const size=first?56:45,subSize=first?28:20;
   const sy=cy-size-subSize*.62-4;
   logo(sub,210,sy,subSize,316,teal,cream,subSize*.186,'#ab8d76',-.056);
   for(const d of [-1,1]){
    const x=210+d*(sub.length*subSize*.52+8);
    stroke([x,sy+2,x+14*d,sy-2],9,cream);
    stroke([x,sy+2,x+14*d,sy-2],5,teal)
   }
   logo(name,210+(first?8:0),cy-size*.56,size,325,'#ea4932',cream,size*.155,'#934029',-.056)
  }
  const font=top<145?14:15,w=min(390,hint.length*font+33);
  host.box(210-w*.5,ty-h*.5+2,w,h,h*.5,'rgba(90,39,16,.26)');
  host.box(210-w*.5,ty-h*.5,w,h,h*.5,cream);
  host.text(hint,210,ty,font,low?'#b9351c':teal,800,w-12)
 }
 function heart(x,y,life){
  c.save();c.translate(x,y);c.beginPath();c.moveTo(0,7);
  c.bezierCurveTo(-11,-3,-6,-10,0,-5);c.bezierCurveTo(6,-10,11,-3,0,7);
  c.fillStyle=life?'#ff775b':'#42757d';c.fill();c.restore()
 }
 function gauge(avoid,active){
  const color='#eefff4',score='#99efd9';
  host.box(-181,-84,362,83,23,'#1b4852','#b6e8d5',1.9);
  host.box(-178,-81,356,76,20,'#102f36','#0c343c',1.6);
  stroke([-145,-63,-136,-56,-154,-56,-145,-63],1.8,score);
  c.beginPath();c.arc(-145,-67,3.1,PI,TAU+.5*PI);c.lineWidth=2;c.strokeStyle=score;c.stroke();
  host.text(s.progress+' / '+s.L.steps.length,-106,-62,19,score,900,54);
  const alert=s.remaining<4.25,tint=alert?'#ff9374':color;
  circle(-27,-62,7.45,null,tint,1.9);
  stroke([-27,-66,-27,-62,-24,-60],1.8,tint);stroke([-29,-72,-25,-72],1.9,tint);
  host.text((Math.ceil(s.remaining*10)/10).toFixed(1),12,-61,20,tint,900,60);
  const hearts=3-s.stains-s.misses;
  for(let i=0;i<3;i++)heart(109+i*19,-62,i<hearts);
  const w=307,zoneW=s.half*2*w,left=-w*.5+(s.goal-s.half)*w,needle=-w*.5+w*s.charge;
  host.box(-w*.5-3,-41,w+6,21,9,'#081d22','#40636c',1.4);
  host.box(-w*.5,-38,w,16,7,'#13393d');
  host.box(left,-39,zoneW,18,5,avoid?'#da4d40':active?'#a2ff50':'#56cf60');
  host.box(left+1,-39,zoneW-2,6,4,avoid?'#ff907d':active?'#eeff9d':'#95fa85');
  for(let i=1;i<26;i++){
   const x=-w*.5+i*w/26;
   stroke([x,-38,x,-22],.86,'rgba(220,251,230,.41)')
  }
  host.box(needle-3.2,-43,6.4,25,3,'#ffebad','#fffcda',1.3)
 }
 function bar(label,active,holding,avoid,flying){
  const fill=active?'#27bd77':avoid?'#e64029':flying?'#3c8394':'#f45535';
  const edge=active?'#11673f':flying?'#22515d':'#ac2d11';
  const gloss=active?'#6ee68c':flying?'#599ea5':'#fc7952';
  c.save();c.translate(0,42+(holding?4:0));
  host.box(-138,-25,276,62,31,edge);
  host.box(-137,-31,274,61,30,fill,cream,3.5);
  host.box(-132,-28,264,26,22,gloss);
  host.box(-132,-15,264,15,6,gloss);
  logo(label,0,1,24,177,'#fffefa',edge,1.2,edge);
  for(const side of [-1,1]){
   const x=side*82,sign=active?-1:1;
   for(const y of [-3,3]){
    const z=y+sign*4*(holding?sin(9*s.t):0);
    stroke([x-7,z-2*sign,x,z+3.3*sign,x+7,z-2*sign],2.4,cream)
   }
  }
  c.restore()
 }
 function meter(){
  const flying=s.phase==='play'&&s.mode!=='hang';
  const holding=s.phase==='play'&&s.down&&!flying;
  const active=holding&&s.clear,avoid=holding&&s.blocked&&!s.clear;
  const warn=s.warning>.15&&s.phase==='play';
  let hint=s.L.hint;
  if(s.phase==='play'){
   if(s.alertTime>0)hint=s.alert;
   else if(avoid)hint='红袜挡路，继续按住能跳更高';
   else if(warn)hint='滚筒要反转了，看准绿灯';
   else if(s.belt)hint='最后一跳，抓住裤腰上的铜扣';
   else if(s.boost&&holding)hint='袖子拉长了，准备跳高！';
   else if(s.t-s.lastCatch<.56&&s.chain>1)hint='连续抓住 '+s.chain+' 次！'
  }
  heading(hint,warn||s.alertTime>0||avoid);
  let label='按住蓄力';
  if(flying)label=s.mode==='rescue'?'抓紧袖子':'飞过去啦';
  if(holding)label=active?'快松手！':avoid?'避开红袜':s.powerDirection<0?'等回弹':'继续按住';
  if(s.phase==='win')label='抓住了！';
  if(s.phase==='dunk'||s.phase==='lose')label='咕噜咕噜';
  c.save();c.translate(210,dock);c.scale(zoom,zoom);
  gauge(avoid,active);bar(label,active,holding,avoid,flying);c.restore()
 }
 function input(type,x,y,key){
  if(type==='down'&&pointer===null){
   if(game.down())pointer=key
  }else if(pointer===key&&(type==='up'||type==='cancel')){
   pointer=null;
   if(type==='up')game.up();else game.cancel()
  }
 }
 function stop(){host.loop('ambient',0);pointer=null;last=-1;game.cancel()}
 return {
  reset(n){pointer=null;last=-1;game.reset(n);scene.reset()},
  tick(dt){
   game.tick(dt);
   if(s.t-last>.1){
    const spin=s.phase==='play'?min(1,Math.abs(s.spin)/2.4):.12;
    const turn=(1+sin(s.theta*3.6))*.5;
    host.loop('ambient',.16+.33*spin+.051*turn+.05*s.charge,.86+.31*spin);last=s.t
   }
  },
  draw(){c.save();scene.frame(s);c.restore();c.save();meter();c.restore()},
  input,suspend:stop,resume(){last=-1},
  phase(){return s.phase==='dunk'?'play':s.phase},
  stars(){return s.stars||0},
  summary(){
   return s.phase==='win'?'抓稳 '+s.progress+' 次　正中 '+s.perfect+' 次　'+s.clock.toFixed(1)+' 秒':
    s.reason==='time'?'泡太久了！亮绿灯就松手':s.reason==='dye'?'染色啦！再蓄一圈就能跳过红袜':'袖子打滑！指针进绿区再松手'
  },
  levelName(n){return levels[n-1].name},chapterName(i){return chapters[i].name}
 }
})(host,root,canvas,ctx,W,H,dpr,images);
}
