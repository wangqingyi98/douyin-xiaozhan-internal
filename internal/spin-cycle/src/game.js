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
})(globalThis);
