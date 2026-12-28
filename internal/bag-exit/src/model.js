/* All motion is in cabin coordinates. Bag and bystanders use 120 Hz steps.
   The strap is a Verlet chain with two moving buckles and optional hook pin. */
(function(root){
'use strict';
const {sin,cos,PI,hypot}=Math,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(x,b));
const N=16,h=1/120,curve=x=>{x=clamp(x);return x*x*(3-2*x)};
const kinematics=Array.from({length:N+1},(_,i)=>{
 const u=PI*i/N;return {x:-20*cos(u),y:-8-48*sin(u)};
});
const lengths=kinematics.map((v,i)=>i?hypot(v.x-kinematics[i-1].x,v.y-kinematics[i-1].y)*1.025:0);
function create(send=()=>{}){
 const s={};
 let accumulator=0;
 function say(message,span=1.1){s.note=message;s.noteFor=span}
 function reset(level=1){
  const L=BagBook.levels[clamp(Math.floor(Number(level)||1),1,36)-1];
  const {x,y}=L.path[0];
  const items=L.items.map(o=>({...o,baseX:o.x,baseY:o.y,spent:false,pop:0,clock:-1,
   quiet:0,walk:0,squish:0,tilt:0,ex:o.x+o.dir*60,ey:o.y,
   hookX:o.x+o.dir*53,hookY:o.y+4}));
  const strap=kinematics.map(v=>({x:x+v.x,y:y+v.y,px:x+v.x,py:y+v.y}));
  Object.assign(s,{level:L.id,L,x,y,items,strap,tx:x,ty:y,down:false,phase:'ready',t:0,pt:0,elapsed:0,
   vx:0,vy:0,roll:0,speed:0,remaining:L.seconds,impact:0,snag:null,hooks:0,
   escaped:0,stars:0,note:'',noteFor:0,score:0,alarm:4,gate:0,lastHit:-1,
   grounded:0,trace:[],particles:[],hints:0});
  accumulator=0;people(0);
 }
 function phase(k){s.phase=k;s.pt=0}
 function press(x,y){
  if(s.down||!['ready','play'].includes(s.phase)||!Number.isFinite(x+y))return false;
  if(hypot(x-s.x,y-s.y)>79&&!s.snag){say('按住橙色背包再拖',1.3);send('bump',.3);return false}
  if(s.phase==='ready'){phase('play');send('start')}
  s.down=true;s.tx=x;s.ty=y;
  if(s.snag)s.snag.back=0;
  send('grip');return true;
 }
 function move(x,y){
  if(!s.down||!Number.isFinite(x+y))return;
  if(s.snag){
   const a=s.snag;
   a.back=clamp(a.back+(s.tx-x)*a.dx+(s.ty-y)*a.dy,0,76);
  }
  s.tx=x;s.ty=y;
 }
 function lift(){s.down=false;s.tx=s.x;s.ty=s.y}
 function interrupt(){lift();s.vx=s.vy=0}
 function effect(q,color,n=7){
  for(let i=0;i<n;i++){
   const t=i*PI*2/n,T=48+(i*61)%136;
   s.particles.push({x:q.x,y:q.y,vx:cos(t)*T,vy:sin(t)*T-26,u:0,c:color});
  }
 }
 function people(dt){
  for(const q of s.items){
   q.pop=Math.max(0,q.pop-dt*2.5);
   q.squish=Math.max(0,q.squish-dt*4.4);
   if(q.clock>=0)q.clock+=dt;
   if(q.kind==='box'&&q.clock>=0){
    q.x=q.baseX+q.dir*71*curve(q.clock/.32);
    q.tilt=q.dir*.12*sin(PI*clamp(q.clock/.32));
   }else if(q.kind==='mat'){
    const a=curve(.5-.5*cos(s.t*2.24+q.id*.64))*1.55;
    q.tilt=a;q.ex=q.x+q.dir*cos(a)*76;q.ey=q.y-sin(a)*65;
   }else if(q.kind==='leash'){
    const near=Math.abs(s.x-q.ex)<59&&hypot(s.x-q.ex,s.y-q.ey)<104;
    q.near=near&&q.clock<0;
    if(q.clock<0&&s.phase==='play'){
     if(near&&!q.barked){q.barked=true;q.pop=1;send('woof')}
     q.quiet=near&&!s.down&&s.speed<53?q.quiet+dt:Math.max(0,q.quiet-dt*.8);
     if(q.quiet>.423){q.clock=0;send('leash');say('谢谢让路！',.7)}
    }
    const u=curve(q.clock/.325);
    q.ex=q.x+q.dir*(72-58*u+3*sin(s.t*4)*(1-u));
    q.ey=q.y+4+18*u+4*sin(s.t*4.2)*(1-u);
   }else if(q.kind==='rush'){
    if(q.clock<0&&s.phase==='play'&&s.y>q.baseY-154){
     q.clock=0;send('rush');say('等他先下！',1.25);
    }
    q.walk=curve((q.clock-.42)/.47);
    q.x=q.baseX+(s.L.exit-q.baseX)*q.walk;
    q.y=q.baseY+144*curve((q.clock-.81)/.7);
    q.spent=q.clock>1.53;
   }
  }
 }
 function rope(){
  const {x,y,roll,strap:p,snag:a}=s,ct=cos(roll),st=sin(roll);
  const pin=a?a.pin:-1;
  for(let i=0;i<=N;i++){
   const u=p[i],k=kinematics[i];
   const gx=x+k.x*ct-k.y*st,gy=y+k.x*st+k.y*ct;
   const vx=(u.x-u.px)*.934,vy=(u.y-u.py)*.934;
   u.px=u.x;u.py=u.y;
   if(i===pin){u.x=a.x;u.y=a.y}
   else if(i===0||i===N){u.x=gx;u.y=gy}
   else{
    u.x+=vx+(gx-u.x)*.012;
    u.y+=vy+(gy-u.y)*.012-.007;
   }
  }
  for(let pass=0;pass<6;pass++)for(let j=1;j<=N;j++){
   const i=pass%2?N+1-j:j,U=p[i-1],V=p[i],dx=V.x-U.x,dy=V.y-U.y;
   const fixedA=i===1||i-1===pin,fixedB=i===N||i===pin;
   const f=(1-lengths[i]/(hypot(dx,dy)||.01))*(fixedA||fixedB?1:.5);
   if(!fixedA){U.x+=dx*f;U.y+=dy*f}
   if(!fixedB){V.x-=dx*f;V.y-=dy*f}
  }
  if(a||s.phase!=='play'||!s.down)return;
  for(const q of s.items){
   if(q.kind!=='hook'||q.spent||y<q.hookY+14||Math.abs(x-q.hookX)>50)continue;
   for(let i=2;i<N-1;i++){
    if(hypot(p[i].x-q.hookX,p[i].y-q.hookY)>12.6)continue;
    const d=hypot(x-q.hookX,y-q.hookY);
    s.snag={q,x:q.hookX,y:q.hookY,pin:i,dx:(x-q.hookX)/d,dy:(y-q.hookY)/d,
     limit:Math.max(d+17,41),peak:d,back:0,time:0,taut:0};
    s.hooks++;q.pop=1;send('snag');effect({x:q.hookX,y:q.hookY},'#ffad38');return;
   }
  }
 }
 function tension(){
  const a=s.snag;if(!a)return;
  a.time+=h*.5;
  const x=s.x-a.x,y=s.y-a.y,d=hypot(x,y)||.1;
  a.peak=Math.max(a.peak,Math.min(a.limit,d));a.taut=clamp((d-a.limit+12)/12);
  if(a.time>.057&&s.down&&(a.back>28||d<a.peak-16)){
   a.q.spent=true;a.q.clock=0;a.q.pop=1;
   s.snag=null;s.escaped++;say('解开了，继续走！',.9);
   effect(a,'#afffe7');send('free');return;
  }
  if(d>a.limit){
   s.x=a.x+x*a.limit/d;s.y=a.y+y*a.limit/d;
   const v=Math.max(0,(s.vx*x+s.vy*y)/d);
   s.vx-=v*x/d;s.vy-=v*y/d;
  }
 }
 function bump(q,x,y,r,active=true){
  const dx=s.x-x,dy=s.y-y,dd=dx*dx+dy*dy;
  if(dd>=r*r)return false;
  const d=Math.sqrt(dd)||.001,nx=dx/d,ny=dd?dy/d:-1;
  s.x+=nx*(r-d);s.y+=ny*(r-d);
  const impact=s.vx*nx+s.vy*ny;
  if(impact<0){s.vx-=nx*impact*1.09;s.vy-=ny*impact*1.09}
  if(active&&impact< -91&&s.t-s.lastHit>.174){
   s.lastHit=s.t;s.impact=clamp(-impact/450);q.squish=s.impact;q.pop=.85;send('bump',s.impact);
  }
  return true;
 }
 function rail(q,r){
  const u=q.ex-q.x,v=q.ey-q.y;
  const k=clamp(((s.x-q.x)*u+(s.y-q.y)*v)/(u*u+v*v||.001));
  bump(q,q.x+u*k,q.y+v*k,r);
 }
 function collide(){
  for(const q of s.items){
   if(q.kind==='rush'&&q.spent)continue;
   const radius=q.kind==='case'||q.kind==='box'?51:q.kind==='rush'?48:49;
   const contact=bump(q,q.x,q.y,radius);
   if(contact&&q.kind==='box'&&q.clock<0&&s.down){
    if(hypot(s.tx-s.x,s.ty-s.y)>134){say('靠近箱子，轻轻推',.42);continue}
    q.clock=0;send('box');effect(q,'#ffeac2',5);say('外卖借过！',.65);
   }
   if(q.kind==='mat')rail(q,33);
   if(q.kind==='leash'&&q.clock<.25){rail(q,23);bump(q,q.ex,q.ey,39)}
  }
  if(s.x<53||s.x>367){s.vx=0;s.x=clamp(s.x,53,367)}
  if(s.y<36){s.vy=0;s.y=36}
  const center=s.L.exit;
  if(s.y>395){
   if(Math.abs(s.x-center)>33||s.snag||s.items.some(q=>q.kind==='rush'&&!q.spent)){s.y=395;s.vy=Math.min(0,s.vy)}
   else s.x=clamp(s.x,center-31,center+31);
  }
 }
 function play(){
  s.elapsed+=h;s.remaining=Math.max(0,s.L.seconds-s.elapsed);
  if(s.remaining<s.alarm){s.alarm--;send('tick')}
  if(!s.remaining){interrupt();phase('closing');send('shut');return}
  if(s.down){
   const dx=s.tx-s.x,dy=s.ty-s.y,d=hypot(dx,dy)||1;
   const max=clamp(384/d,0,18),t=.202;
   s.vx+=(dx*max-s.vx)*t;s.vy+=(dy*max-s.vy)*t;
  }else{s.vx*=.716;s.vy*=.716}
  const ox=s.x,oy=s.y;
  s.x+=s.vx*h;s.y+=s.vy*h;
  tension();collide();if(s.snag){tension();collide()}
  s.speed=hypot(s.x-ox,s.y-oy)/h;
  if(s.speed>45&&s.t-s.grounded>.04){
   s.grounded=s.t;s.trace.push({x:s.x,y:s.y,u:0});if(s.trace.length>12)s.trace.shift();
  }
  if(!s.snag&&s.y>=449){
   interrupt();s.score=Math.max(1,Math.round(s.remaining*1000));
   const left=s.remaining/s.L.seconds;
   s.stars=left>=.52?3:left>=.24?2:1;
   phase('leaving');send('clear',s.stars);
   effect(s,'#fff190',14);
  }
 }
 function advance(){
  s.t+=h;s.pt+=h;s.noteFor=Math.max(0,s.noteFor-h);s.impact=Math.max(0,s.impact-h*4.8);
  people(h);
  if(s.phase==='play')play();
  else if(s.phase==='closing'){
   s.gate=curve(s.pt/.52);
   if(s.pt>.79){phase('lose');send('lose')}
  }else if(s.phase==='leaving'){
   s.y=449+50*curve(s.pt/.49);
   if(s.pt>.51){phase('win');send('win')}
  }
  s.roll+=((s.vx*.00057+s.impact*.114*sin(s.t*50))-s.roll)*.14;
  rope();
  for(const p of s.trace)p.u+=h;
  if(s.trace.length&&s.trace[0].u>.46)s.trace.shift();
  for(const p of s.particles){p.u+=h;p.x+=p.vx*h;p.y+=p.vy*h;p.vy+=h*346}
  if(s.particles.length&&s.particles[0].u>.49)s.particles=s.particles.filter(p=>p.u<=.49);
 }
 function tick(t){
  accumulator+=Math.max(0,Math.min(.117,t||0));
  while(accumulator>=h-1e-8){advance();accumulator-=h}
 }
 reset();return {s,reset,press,move,lift,interrupt,tick};
}
root.BagGame={create};
})(globalThis);
