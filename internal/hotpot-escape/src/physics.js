/* Hotpot escape. A fixed 1/120 s step resolves steam, heat, spring steering,
   sliding contacts with square food, and stateful cooks' attacks. */
(function(root){
'use strict';
const {levels,anchors}=HotpotDishes;
const {sin,cos,hypot,max,min,abs,atan2,PI}=Math;
const TAU=2*PI,R=178,step=1/120;
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x;
const smooth=t=>(t=clamp(t),t*t*(3-2*t));
const wall=y=>24*sin(y/55);
const passage=(L,y)=>!L.gate||L.gates.some(k=>abs(k-y)<=28.5);
function white(L,x,y){return !!L.gate&&x>wall(y)}
function bearing(L,x,y){return L.gate?Math.sign(x-wall(y))||1:0}
function create(onEvent=()=>{}){
 const s={};
 let accum=0,bumpAt=0;
 function emit(k,force=1){onEvent(k,clamp(force))}
 function phase(to){s.phase=to;s.phaseTime=0}
 function reset(n=1){
  const id=clamp(n|0,1,36),L=levels[id-1],[x,y]=anchors[L.start];
  Object.assign(s,{L,level:id,phase:'ready',phaseTime:0,time:0,elapsed:0,stars:0,score:0,
   count:0,target:{x,y,on:false},down:false,heat:42,peak:42,hot:0,risk:0,
   body:{x,y,vx:0,vy:0,r:23,angle:0,stretch:1,wobble:0,squish:0,err:0},
   cold:null,lastCold:null,lastColdAge:4,wrong:0,stuck:false,white:white(L,x,y),lastHit:9,shield:0,
   gust:0,attack:null,attackId:0,next:L.grace,final:false,finalTime:0,reason:'',caught:null,
   position:0,pads:[],vents:[],cools:0,lastNotice:'',notice:0});
  s.pads=[...L.route].map((loc,i)=>{
   const [u,v]=anchors[loc];
   return {x:u,y:v,ox:u,oy:v,side:bearing(L,u,v),id:i+1,key:loc,r:22.5,charge:0,unlocked:i<L.visible,weight:0,
    done:false,open:i<L.visible?1:0,faded:0,angle:i*1.53-.34,vx:0,vy:0,pushX:0,pushY:0}
  });
  s.vents=[...L.bubbles].map((loc,i)=>({x:anchors[loc][0],y:anchors[loc][1],r:32,hot:0,warning:0,offset:i*.318}));
  accum=0;bumpAt=0;return s
 }
 function move(x,y){
  if(s.phase!=='play'||!Number.isFinite(x)||!Number.isFinite(y))return;
  const z=min(1,169/max(1,hypot(x,y)));
  s.target.x=x*z;s.target.y=y*z;s.target.on=true
 }
 function press(x,y){
  if(s.phase!=='ready'&&s.phase!=='play'||!Number.isFinite(x)||!Number.isFinite(y))return false;
  if(s.phase==='ready'){phase('play');emit('start')}
  s.down=true;move(x,y);return true
 }
 function lift(cancel=false){s.down=false;if(cancel)s.target.on=false}
 // Opposing laminar rolls in the two broths. The red base has the stronger
 // circulation. Short localized jets cap each boil pocket.
 function flow(x,y,out={}){
  const t=s.time,L=s.L,z=white(L,x,y),side=z?1:-1;
  const dx=L.gate?(x-side*75)*1.3:x;
  const omega=L.spin*(z?-.71:1)*(s.phase==='ready'?.24:1);
  const amp=1+.15*sin(t*2.7+x*.018+y*.011);
  let u=-y*omega*amp,v=dx*omega*amp;
  u+=6*sin(.017*y+1.23*t);v+=5.5*cos(t*1.57+x*.02);
  if(L.wave===1)u+=29*sin(t*2.34);
  if(L.wave===2){u+=33*sin(t*2.14);v+=19*cos(t*3.06)}
  if(L.wave===3){u+=52*sin(t*2.47)*cos(t*.69);v-=38*cos(t*2.11)}
  for(const b of s.vents)if(b.hot>.04){
   const x0=x-b.x,y0=y-b.y,h=max(0,1-(x0*x0+y0*y0)/3900)*b.hot;
   u+=x0*3.9*h;v+=y0*3.9*h
  }
  const rr=x*x+y*y;
  if(rr>134*134){
   const damp=clamp((rr-134*134)/13400)*(x*u+y*v)/rr;
   u-=x*damp;v-=y*damp
  }
  if(L.gate&&!passage(L,y)){
   const f=clamp(1-abs(wall(y)-x)/30);
   u=u*(1-f)+v*.436*cos(y/55)*f
  }
  out.x=u;out.y=v;return out
 }
 function ventStep(){
  let prev=0;
  for(const b of s.vents){
   const q=(s.elapsed/(3.27-(s.level%3)*.11)+b.offset)%1;
   b.warning=clamp((q-.19)*11)*clamp((.55-q)*15);
   prev=b.hot;b.hot=smooth((q-.46)/.13)*smooth((.96-q)/.18);
   if(b.hot>.2&&prev<=.2)emit('boil',.66)
  }
 }
 function seat(f){
  if(f.done){f.faded+=step;return}
  f.unlocked=f.id<=s.count+s.L.visible;
  if(!f.unlocked)return;
  f.open=min(1,f.open+step*2.5);
  const a=s.time*(.7+.055*(f.id%3))+f.id*2.4,z=s.L.drift;
  const px=f.x,py=f.y;
  f.x=f.ox+sin(a*1.37)*z+f.pushX;f.y=f.oy+cos(a)*z+f.pushY;
  f.pushX*=.974;f.pushY*=.974;
  if(f.side){
   const dist=f.side*(f.x-wall(f.y));
   if(dist<31)f.x=wall(f.y)+31*f.side;
  }
  const rad=hypot(f.x,f.y);if(rad>144){f.x*=144/rad;f.y*=144/rad}
  f.vx=clamp((f.x-px)/step,-120,120);f.vy=clamp((f.y-py)/step,-120,120);
  f.angle=.26*sin(a*.94)+.23*cos(f.id*4.37)
 }
 function hit(b,nx,ny,speed){
  if(speed<58||s.time-bumpAt<.16)return;
  b.squish=clamp(speed/224);
  b.angle=atan2(ny,nx)+PI/2;
  bumpAt=s.time;s.lastHit=0;emit('bump',speed/218)
 }
 function floatWall(b){
  const d=hypot(b.x,b.y);
  if(d>R-b.r){
   const nx=b.x/d,ny=b.y/d,vd=max(0,nx*b.vx+ny*b.vy);
   b.x=nx*(R-b.r);b.y=ny*(R-b.r);
   b.vx-=vd*1.39*nx;b.vy-=vd*1.39*ny;
   hit(b,nx,ny,vd)
  }
  if(!s.L.gate||passage(s.L,b.y))return;
  // The nearest tangent of x=24sin(y/55) provides a stable sliding normal.
  const dx=b.x-wall(b.y),sign=dx>0?1:-1,dv=.43636*cos(b.y/55),l=hypot(1,dv);
  const nx=sign/l,ny=-dv*sign/l,pen=b.r+2.4-abs(dx)/l;
  if(pen>0){
   b.x+=pen*nx;b.y+=pen*ny;
   const vd=min(0,nx*b.vx+ny*b.vy);
   b.vx-=1.16*vd*nx;b.vy-=1.16*vd*ny;hit(b,nx,ny,-vd)
  }
 }
 function collide(b,f){
  const q=f.angle,c=cos(q),d=sin(q);
  const ax=b.x-f.x,ay=b.y-f.y;
  if(ax*ax+ay*ay>58*58)return;
  const x=ax*c+ay*d,y=ay*c-ax*d,hw=15*f.open;
  let u=x-clamp(x,-hw,hw),v=y-clamp(y,-hw,hw),l=hypot(u,v);
  if(l<.001){
   // A new cube surfacing directly under the player pushes it to the nearer edge.
   if(abs(x)>abs(y))u=x>0?1:-1;else v=y>0?1:-1;
   l=1
  }
  const pen=b.r-1+6.2*f.open-l;
  if(pen<=0)return;
  const nx=(u*c-v*d)/l,ny=(u*d+v*c)/l;
  b.x+=nx*pen*.87;b.y+=ny*pen*.87;
  const impulse=max(0,(f.vx-b.vx)*nx+(f.vy-b.vy)*ny);
  b.vx+=impulse*nx*.85;b.vy+=impulse*ny*.85;
  f.pushX=clamp(f.pushX-nx*impulse*.009,-8,8);f.pushY=clamp(f.pushY-ny*impulse*.009,-8,8);
  hit(b,nx,ny,impulse)
 }
 const fluid={};
 function swim(){
  const b=s.body,t=s.target;
  flow(b.x,b.y,fluid);
  let rx=t.x-b.x,ry=t.y-b.y;
  if(t.on){
   // Soft contact assistance keeps a thumb resting on a moving cube useful.
   for(const f of s.pads){
    if(!f.unlocked||f.done||f.open<.4||s.L.ordered&&f.id!==s.count+1)continue;
    if((t.x-f.x)**2+(t.y-f.y)**2<33*33){
     rx=f.x-b.x;ry=f.y-b.y;break
    }
   }
  }
  const reach=hypot(rx,ry),r=t.on?min(7.6,188/max(1,reach)):0;
  const stick=t.on?.44:1;
  const vx=r*rx+fluid.x*stick,vy=r*ry+fluid.y*stick;
  const ax=(vx-b.vx)*15,ay=(vy-b.vy)*15,cap=min(1,2090/max(1,hypot(ax,ay)));
  b.vx+=ax*cap*step;b.vy+=ay*cap*step;
  b.x+=b.vx*step;b.y+=b.vy*step;
  if(t.on&&!s.down&&reach<4)t.on=false;
  for(const f of s.pads)if(f.unlocked&&!f.done&&f.open>.4)collide(b,f);
  floatWall(b);
  const speed=hypot(b.vx,b.vy);
  b.squish=max(0,b.squish-step*4.2);
  if(speed>20&&b.squish<.08)b.angle=atan2(b.vy,b.vx);
  b.stretch=1+.055*clamp(speed/150)+.14*b.squish;
  b.wobble+=speed*.0014*step;
  s.white=white(s.L,b.x,b.y);
  s.stuck=!!s.L.gate&&!passage(s.L,b.y)&&abs(b.x-wall(b.y))<32&&t.on&&reach>21&&white(s.L,t.x,t.y)!==s.white;
 }
 function win(){
  s.stars=s.peak<68?3:s.peak<90?2:1;
  s.score=Math.round(100-s.peak);
  phase('escaped');s.target.on=false;s.down=false;s.attack=null;
  emit('escape')
 }
 function catchIt(reason){
  s.reason=reason;s.target.on=false;s.down=false;
  const b=s.body;
  s.caught={x:b.x,y:b.y,side:b.x>=0?1:-1};
  if(reason==='boil')s.attack=null;
  phase('caught');emit('caught')
 }
 function complete(f){
  f.done=true;f.faded=0;s.lastCold=f;s.lastColdAge=0;s.count++;
  s.heat=max(7,s.heat-(s.L.chapter===0?10:6));s.cold=null;s.shield=.34;
  emit('frost');
  if(s.count===s.L.total){
   if(s.L.final){s.final=true;s.finalTime=0;s.next=s.elapsed+.44;s.attack=null}
   else win()
  }
 }
 function heatStep(){
  const b=s.body;let rate=s.L.heat*(s.white?.52:1);
  for(const a of s.vents){
   const d=hypot(a.x-b.x,a.y-b.y),q=clamp((a.r+17-d)/22);
   rate+=a.hot*37*q
  }
  let near=null,nearest=54.4,wrong=false;
  for(const f of s.pads){
   if(!f.unlocked||f.done||f.open<.56)continue;
   const d=hypot(f.x-b.x,f.y-b.y);
   if(s.L.ordered&&f.id!==s.count+1){if(d<52)wrong=true;continue}
   if(d<nearest){nearest=d;near=f}
  }
  if(near&&near!==s.cold)emit('cool');
  s.cold=near;
  if(wrong&&!near&&s.wrong<=0){s.wrong=1.15;emit('wrong')}
  if(near){
   near.charge=min(1,near.charge+step/s.L.charge);
   rate=-(s.L.chapter===0?29:s.white?26:21)/s.L.charge;
  }
  const old=s.heat;
  s.heat=clamp(s.heat+rate*step,6,100);s.peak=max(s.peak,s.heat);
  if(old<82&&s.heat>=82)emit('warn');
  s.hot=clamp(s.hot+(s.heat>=99.98?step:-step*4),0,1.24);
  if(s.hot>=1.21){catchIt('boil');return}
  if(near&&near.charge>=1)complete(near)
 }
 function spawn(){
  const L=s.L,tag=s.final?'o':L.pat[s.attackId%L.pat.length];
  const ladle=tag==='o',dir=(s.attackId+s.level)%2?1:-1;
  s.attack={tag,ladle,fake:tag==='f',x:s.body.x,y:s.body.y,dir,r:ladle?53:36,age:0,
   follow:.39,delay:ladle?1.43:1.27,lift:0,lock:false,active:false,done:false,final:s.final};
  s.next=s.elapsed+L.gap;s.attackId++;emit(ladle?'ladle':'warning')
 }
 function kitchen(){
  if(!s.attack&&(s.final||s.L.pat)&&s.elapsed>=s.next)spawn();
  const a=s.attack;
  if(!a)return;
  const b=s.body;
  a.age+=step;
  if(a.age<a.follow){a.x=b.x;a.y=b.y}
  else if(!a.lock){a.lock=true;emit('lock',a.fake?.27:.65)}
  const d=hypot(a.x-b.x,a.y-b.y);
  if(!a.done&&a.age>=a.delay){
   a.done=true;a.active=true;emit(a.ladle?'scoop':'click');
   if(!a.fake&&d<a.r){catchIt(a.ladle?'net':'pinch');return}
  }
  if(a.age>a.delay+.56){
   s.attack=null;
   if(a.final)win()
  }
 }
 function substep(){
  s.time+=step;s.phaseTime+=step;s.lastColdAge+=step;
  s.shield=max(0,s.shield-step);s.wrong=max(0,s.wrong-step);s.lastHit+=step;
  if(s.phase==='ready'||s.phase==='play')for(const f of s.pads)seat(f);
  if(s.phase==='ready')return;
  if(s.phase==='caught'){
   if(s.phaseTime>1.06){phase('lose');emit('lose')}
   return
  }
  if(s.phase==='escaped'){
   if(s.phaseTime>.74){phase('win');emit('win')}
   return
  }
  if(s.phase!=='play')return;
  s.elapsed+=step;if(s.final)s.finalTime+=step;
  ventStep();swim();
  // A closing pair always resolves at the painted centre. Leaving the marker
  // at the last moment is valid. There is no random chance of being caught.
  kitchen();if(s.phase!=='play')return;
  if(!s.final)heatStep()
 }
 function tick(dt){
  if(!(dt>0&&Number.isFinite(dt)))return;
  accum+=min(.2,dt);
  while(accum>=step-1e-9){accum-=step;substep()}
 }
 reset();
 return {s,reset,tick,press,move,lift,flow}
}
root.Hotpot={create,clamp,smooth,wall,passage,white,R};
})(globalThis);
