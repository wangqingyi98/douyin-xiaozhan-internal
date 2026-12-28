/* Simulation coordinates use a 340-unit noodle surface. A pick follows a
   damped spring. Plates, herbs, hand attacks, timer and cooldowns all run at
   a fixed 120 Hz. No rendering code or browser state is needed here. */
(function(root){
'use strict';
const {orders,seats}=NoodleOrders;
const {sin,cos,abs,hypot,min,max,PI,atan2}=Math;
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x;
const smooth=x=>(x=clamp(x),x*x*(3-2*x));
const R=169,step=1/120,TAU=2*PI;
function create(event=()=>{}){
 const s={};
 let residue=0,serial=0;
 function ring(key,x=0,y=0,z=1){event(key,x,y,z)}
 function note(text,style='ok',time=.92){s.hint=text;s.tone=style;s.note=time}
 function phase(name){s.phase=name;s.phaseTime=0}
 function add(type,x,y){
  const id=++serial,rot=(1.691*id+s.level)%TAU;
  const r=type==='h'?21.9:type==='c'?19.8:16.9+sin(id*2.8)*1.85;
  const f={id,r,x,y,rot,type,target:s.L.avoid.includes(type),vx:0,vy:0,spin:.32*cos(id*2.42),mode:'soup',age:0,
   wiggle:0,seed:rot,sx:x,sy:y,scale:1,load:0,depth:0,phase:id*.61};
  s.food.push(f);if(f.target)s.left++;
  return f
 }
 function reset(n=1){
  const level=clamp(n|0,1,36),L=orders[level-1];
  Object.assign(s,{level,L,phase:'ready',phaseTime:0,time:0,script:0,elapsed:0,timer:L.seconds,penalty:0,
   stars:0,mistakes:0,cleared:0,blocked:0,left:0,move:null,food:[],hands:[],next:0,
   hint:'',tone:'',note:0,dishL:0,dishR:0,lastWarn:0,
   pan:{x:0,v:0,target:0,rest:0,slosh:0},
   lid:{age:9,cool:0,alpha:0},combo:0,lastPick:9});
  residue=serial=0;
  for(const [type,seat] of [['o',L.onion],['h',L.herb],['c',L.carrot]])
   for(const k of seat)add(type,...seats[k]);
  return s
 }
 function flow(x,y,out={}){
  const L=s.L,t=s.time*L.tempo,b=s.pan;
  let omega=L.swirl*(s.phase==='ready'?.24:1);
  const gust=sin(t*2.02);
  let u=sin(y*.037+t)*5.6,v=cos(x*.054+t*1.41)*4.1;
  if(L.wave===1){omega*=1+.44*gust;u+=27*sin(t*2.38)}
  if(L.wave===2)omega*=.18+1.052*cos(t*1.9);
  if(L.wave===3){u+=68*gust;v+=44*cos(t*2.49);omega*=.81}
  if(L.wave===4){
   const side=clamp(x/48,-1,1);
   u-=omega*side*y;v+=omega*side*(x-70*side)*1.45;omega*=.16
  }
  omega*=1.1-.26*(x*x+y*y)/(R*R);
  u-=omega*y;v+=omega*x;
  u+=clamp(b.slosh*1.12-b.v*.21,-105,105);
  const q=s.move;
  if(q?.kind==='pick'&&hypot(x-q.x+b.x,y-q.y)<56){
   const influence=clamp(1-hypot(x-q.x+b.x,y-q.y)/56);
   u+=q.vx*.19*influence;v+=q.vy*.19*influence
  }
  const rr=x*x+y*y;
  if(rr>110*110){
   const pressure=clamp((rr-12100)/10900)*(x*u+y*v)/rr;
   u-=pressure*x;v-=pressure*y
  }
  out.x=u;out.y=v;return out
 }
 const field={};
 function floating(f){
  flow(f.x,f.y,field);
  const response=step*(f.type==='c'?8.9:13);
  f.vx+=response*(field.x-f.vx);f.vy+=response*(field.y-f.vy);
  f.x+=f.vx*step;f.y+=f.vy*step;
  f.rot+=step*(s.L.swirl*.7+f.spin+.28*cos(s.time*1.56+f.seed));
  f.wiggle*=.96;f.scale=1+f.wiggle*.13+.022*sin(s.time*2.6+f.seed)
 }
 function edge(f){
  const r=hypot(f.x,f.y),d=R-f.r;
  if(r<d)return;
  const x=f.x/r,y=f.y/r,effort=max(0,x*f.vx+y*f.vy);
  f.x=d*x;f.y=d*y;
  f.vx-=1.38*effort*x;f.vy-=1.38*effort*y;
  f.wiggle=max(f.wiggle,clamp(effort*.01))
 }
 function collide(a,b){
  const dx=a.x-b.x,dy=a.y-b.y,dmin=(a.r+b.r)*1.015,dd=dx*dx+dy*dy;
  if(dd>=dmin*dmin)return;
  const d=Math.sqrt(dd),nx=d>.001?dx/d:1,ny=d>.001?dy/d:0;
  const penetration=(dmin-d)*.51;
  const impact=min(0,(a.vx-b.vx)*nx+(a.vy-b.vy)*ny)*-.68;
  a.x+=penetration*nx;a.y+=penetration*ny;
  b.x-=penetration*nx;b.y-=penetration*ny;
  a.vx+=impact*nx;a.vy+=impact*ny;
  b.vx-=impact*nx;b.vy-=impact*ny;
  if(impact>9){a.wiggle=b.wiggle=clamp(impact*.013)}
 }
 function animateFood(){
  const list=s.food;
  for(const f of list){
   f.age+=step;
   switch(f.mode){
    case 'soup':floating(f);break;
    case 'held':{
     const m=s.move;
     const goalX=m.x-s.pan.x,goalY=m.y;
     const k=1.0-Math.exp(-step*33);
     f.vx+=(clamp((goalX-f.x)*36,-1060,1060)-f.vx)*k;
     f.vy+=(clamp((goalY-f.y)*36,-1060,1060)-f.vy)*k;
     f.x+=f.vx*step;f.y+=f.vy*step;
     f.rot+=step*(f.vx*.008+f.vy*.004);
     f.scale=1+.29*smooth(f.age/.13)+.06*sin(f.age*23)*Math.exp(-f.age*2.4);
     break
    }
    case 'land':{
     const u=clamp(f.age/.43);
     f.x=f.sx+(f.tx-f.sx)*u;f.y=f.sy+(f.ty-f.sy)*u-44*sin(u*PI);
     f.rot+=step*f.spin*13;f.scale=.61+.39*u+.33*sin(u*PI);
     if(u>=1){
      f.mode='soup';f.age=0;f.wiggle=1;f.vx=(f.tx-f.sx)*.75;f.vy=(f.ty-f.sy)*.75;
      ring('splash',f.x,f.y,.8)
     }
     break
    }
    case 'fly':{
     f.rot+=step*4.67*f.dir;
     if(f.age>=.382){f.mode='dish';f.age=0}
     break
    }
   }
  }
  for(let i=0;i<list.length;i++){
   const f=list[i];if(f.mode!=='soup')continue;
   for(let j=i+1;j<list.length;j++)if(list[j].mode==='soup')collide(f,list[j]);
   edge(f)
  }
 }
 function nearest(x,y,pad=11){
  let best=Infinity,pick=null;
  for(const f of s.food){
   if(f.mode!=='soup')continue;
   const d=hypot(f.x+s.pan.x-x,f.y-y);
   if(d<f.r+pad&&d<best){best=d;pick=f}
  }
  return pick
 }
 function pinch(m,f){
  m.f=f;m.anchorX=m.x;m.anchorY=m.y;m.started=s.time;m.wide=0;
  f.mode='held';f.age=0;f.vx=f.vy=0;
  ring('pinch',f.x,f.y)
 }
 function start(){
  if(s.phase==='ready'){phase('play');ring('start')}
 }
 function placeCover(){
  if(!s.L.lid||s.lid.cool>.001)return false;
  s.lid.age=0;s.lid.cool=3.05;ring('cover',s.pan.x,0);
  note('盖住了！','ok',.83);return true
 }
 function press(x,y,control=''){
  if(!Number.isFinite(x+y)||s.move||(s.phase!=='play'&&s.phase!=='ready'))return false;
  const L=s.L,m={kind:'pick',x,y,ox:x,oy:y,anchorX:x,anchorY:y,started:s.time,updated:s.time,
   vx:0,vy:0,f:null,wide:0,hand:null,done:false,panStart:s.pan.x};
  if(control==='lid'){
   if(!L.lid)return false;
   if(s.lid.cool>.001){note('小盘还没拿回来','warn');return false}
   m.kind='lid'
  }else{
   const d=hypot(x-s.pan.x,y);
   const hand=!L.defense&&s.hands.find(h=>!h.done&&!h.blocked&&hypot(x-h.x-h.side*20,y-h.y+8)<57);
   if(hand){m.kind='hand';m.hand=hand}
   else if(L.push&&d>=161&&d<=210){m.kind='pan';s.pan.rest=0}
   else if(d>196||s.lid.alpha>.48)return false
  }
  start();s.move=m;
  if(m.kind==='pick'){
   const f=nearest(x,y);
   if(f)pinch(m,f);else ring('dip',x-s.pan.x,y,.49)
  }
  return true
 }
 function move(x,y){
  const m=s.move;if(!m||!Number.isFinite(x+y)||s.phase!=='play')return;
  const dt=max(1/120,s.time-m.updated);
  m.vx=clamp((x-m.x)/dt,-1200,1200);m.vy=clamp((y-m.y)/dt,-1200,1200);
  m.updated=s.time;m.x=x;m.y=y;
  if(m.kind==='lid'){
   if(!m.done&&m.oy-y>24)m.done=placeCover();return
  }
  if(m.kind==='hand'){
   if(!m.done&&!m.hand.done&&(x-m.ox)*m.hand.side>34){
    block(m.hand,'swat');m.done=true
   }
   return
  }
  if(m.kind==='pan'){
   s.pan.target=clamp(m.panStart+(x-m.ox)*1.54,-124,124);return
  }
  if(!m.f){
   const f=nearest(x,y,8);if(f)pinch(m,f)
  }
  if(m.f)m.wide=max(m.wide,hypot(x-m.anchorX,y-m.anchorY))
 }
 function release(cancel=false){
  const m=s.move;if(!m)return;
  s.move=null;
  if(m.kind==='pan'){
   if(cancel)s.pan.target=0;
   else{
    s.pan.rest=.88;
    if(abs(s.pan.target)>56)ring('push',s.pan.x,0)
   }
   return
  }
  if(m.kind==='lid'){
   if(!m.done&&!cancel)note('上划小盘，把面盖住','warn');return
  }
  if(m.kind==='hand'){
   if(!m.done&&!cancel)note('向厨师来的方向划走','warn');return
  }
  const f=m.f;
  if(!f){if(!cancel)note('对准葱圈或叶片再下筷','warn',.72);return}
  const x=m.x-s.pan.x,y=m.y,dx=m.x-m.anchorX,dy=y-m.anchorY;
  const d=hypot(dx,dy),direction=f.type==='h'?1:-1;
  const fling=d>=52&&hypot(m.vx,m.vy)>334&&(s.time-m.updated)<.105;
  const away=d>=22&&(hypot(x,y)>=R-4||fling||d>117);
  const sideOK=!s.L.split||dx*direction>27;
  if(!cancel&&away&&f.target&&sideOK){
   f.mode='fly';f.age=0;f.sx=m.x;f.sy=y;f.dir=direction;
   f.index=direction===1?s.dishR++:s.dishL++;
   s.cleared++;s.left--;s.combo=s.lastPick<1.21?s.combo+1:1;s.lastPick=0;
   ring('clear',f.x,f.y,min(1,.42+.1*s.combo));
   note(s.combo>1?s.combo+' 连夹！':'夹走一片','ok',.53)
  }else{
   f.mode='soup';f.age=0;f.vx=clamp(m.vx*.15,-126,126);f.vy=clamp(m.vy*.15,-126,126);f.wiggle=1;
   edge(f);ring('dip',f.x,f.y,.64);
   if(cancel)return;
   if(away&&(!f.target||!sideOK)){
    s.mistakes++;s.penalty+=1.25;ring('mistake',f.x,f.y);
    note(!f.target?(f.type==='c'?'胡萝卜花要留着':f.type==='o'?'这一单要留葱':'这单要留香菜'):
     (direction<0?'葱圈从左边划出':'香菜从右边划出'),'warn',1.16)
   }else note('夹住后，划到碗沿再松手','warn',1.04)
  }
 }
 function block(h,why){
  h.done=true;h.blocked=true;h.out=0;h.fromX=h.x;h.fromY=h.y;s.blocked++;
  ring('block',h.x,h.y);note(why==='swat'?'厨师收手了！':why==='lid'?'小盘接住了！':'这一把没撒进来！','ok',.9)
 }
 function pour(h){
  if(s.lid.alpha>.64){block(h,'lid');return}
  const x=h.x-s.pan.x;
  if(hypot(x,h.y)>R+2){block(h,'push');return}
  h.done=true;h.out=0;h.fromX=h.x;h.fromY=h.y;
  ring('pour',h.x,h.y);
  for(let j=0;j<h.n;j++){
   const a=j*2.39996+s.time*.51,t=40+13*(j%3);
   const tx=x*.58+t*cos(a),ty=h.y*.55+t*sin(a),r=min(1,140/max(1,hypot(tx,ty)));
   const f=add(h.type,x,h.y);f.mode='land';f.tx=tx*r;f.ty=ty*r;f.scale=.61;f.age=-j*.041
  }
  note(h.type==='h'?'又撒了香菜！':'又撒了一把葱！','warn',.87)
 }
 function chef(){
  const drops=s.L.drops;
  s.script+=step;
  // If the plate is already clean, call the next cook without a long wait.
  // Advance the entire script together to preserve rapid paired attacks.
  if(!s.left&&!s.hands.length&&s.next<drops.length){
   const rest=s.L.lid&&!s.L.push?max(0,s.lid.cool-.57):0;
   s.script=max(s.script,drops[s.next].at-.47-rest)
  }
  while(s.next<drops.length&&s.script>=drops[s.next].at){
   const d=drops[s.next++],from=d.side*365,ty=-52+((s.next*37+s.level*17)%81);
   s.hands.push({...d,x:from,y:ty-74,tx:d.side*(s.L.defense?91:69),ty,from,
    delay:1.55/d.turn,done:false,blocked:false,age:0,out:0});
   ring('hand',from,ty)
  }
  for(let i=s.hands.length-1;i>=0;i--){
   const h=s.hands[i];h.age+=step;
   if(h.done){
    h.out+=step;
    const q=smooth(h.out/(h.blocked?.31:.52));
    h.x=h.fromX+(h.from-h.fromX)*q;h.y=h.fromY-72*q;
    if(q>=1)s.hands.splice(i,1)
   }else{
    const q=smooth(h.age/(.55/h.turn));
    h.x=h.from+(h.tx-h.from)*q+sin(17*h.age)*2.7*q;
    h.y=h.ty-74*(1-q)+cos(19*h.age)*2.4*q;
    if(h.age>=h.delay)pour(h)
   }
  }
 }
 function pan(){
  const b=s.pan;b.rest=max(0,b.rest-step);
  if(s.move?.kind!=='pan'&&!b.rest)b.target=0;
  const prev=b.v;
  b.v+=((b.target-b.x)*171-b.v*19.2)*step;b.x+=b.v*step;
  b.slosh=clamp(b.slosh*.965+(prev-b.v)*.21,-120,120);
  s.lid.age+=step;s.lid.cool=max(0,s.lid.cool-step);
  s.lid.alpha=smooth(s.lid.age/.18)*smooth((1.99-s.lid.age)/.34)
 }
 function next(){
  s.time+=step;s.phaseTime+=step;s.lastPick+=step;s.note=max(0,s.note-step);
  if(s.phase==='ready'){animateFood();return}
  if(s.phase==='served'||s.phase==='late'){
   animateFood();pan();if(s.phaseTime>.65){phase(s.phase==='served'?'win':'lose');ring(s.phase)}
   return
  }
  if(s.phase!=='play')return;
  s.elapsed+=step;s.timer=max(0,s.L.seconds-s.elapsed-s.penalty);
  if(s.timer<5&&Math.ceil(s.timer)!==s.lastWarn){s.lastWarn=Math.ceil(s.timer);ring('tick')}
  pan();chef();animateFood();
  if(s.left===0&&s.next===s.L.drops.length&&s.hands.every(h=>h.done)){
   release(true);s.stars=!s.mistakes&&s.timer>s.L.seconds*.25?3:s.mistakes<3?2:1;
   phase('served');ring('serve')
  }else if(s.timer<=0){
   release(true);phase('late');ring('late')
  }
 }
 function tick(dt){
  if(!(dt>0&&Number.isFinite(dt)))return;
  residue+=min(.2,dt);
  while(residue>=step-1e-9){residue-=step;next()}
 }
 reset();
 return {s,reset,press,move,release,tick,flow}
}
root.NoodleGame={create,clamp,smooth,R}
})(globalThis);
