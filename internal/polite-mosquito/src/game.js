/* Shared fixed-step model for the phone, desktop and deterministic play tests.
   Coordinates are measured from the cuff. y is altitude above the arm. */
(function(root){
'use strict';
const columns=[94,210,326],clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
const mix=(a,b,k)=>a+(b-a)*k,dt=1/120;
function create(emit=()=>{}){
 const s={};
 let carry=0;
 function reset(level=1){
  const L=SipBook.levels[clamp(Math.floor(Number(level)||1),1,36)-1];
  Object.assign(s,{level:L.id,L,t:0,turn:0,stars:0,clean:0,miss:0,down:false,
   note:'',noteTime:0,x:columns[L.steps[0].from],y:127,lag:0,last:0,fill:0,fromX:0,fromY:0});
  carry=0;arm(true);
 }
 function phase(p){s.phase=p;s.pt=0}
 function feedback(text,d=1){s.note=text;s.noteTime=d}
 function arm(initial){
  const a=s.L.steps[s.turn],mass=s.turn/s.L.total;
  // The fingers must clear the insect's inflated belly before impact.
  const lift=.138+.101*mass+.035*Math.abs(a.wind)+.011*(a.duo?1:0);
  const edge=a.need+a.reaction+a.slide+Math.max(.272,a.windowTime-.062*mass);
  Object.assign(s,{a,mass,step:s.turn+1,goal:a.from,landing:.235+.105*mass+.062*Math.abs(a.wind),
   lift,edge,deadline:edge+lift,clock:0,work:0,ratio:0,warning:0,shadow:0,slam:0,full:false,
   finishTime:0,slid:false,sliding:false,asking:false,glide:0,fill:mass,clear:false,
   origin:s.x,altitude:s.y,hand:false,missed:false,down:false,finger:-1,
   wind:a.wind,knock:0,held:false,rumble:0,initial,tooLate:false,tapAt:0});
  phase('ready');
 }
 function canAct(){return !s.down&&s.phase==='ready'}
 function press(i){
  if(!canAct())return false;
  s.down=true;s.finger=i;
  if(s.level===1||i===s.goal)begin();
  else{feedback('按住发光的露珠',.95);emit('wrong')}
  return true;
 }
 function begin(){
  s.origin=s.x;s.altitude=s.y;s.noteTime=0;
  phase('land');emit('land',s.wind);
 }
 function move(i){
  if(!s.down)return;
  s.finger=i;
  if(s.phase==='ready'&&i===s.goal)begin();
  if(s.asking&&i===s.goal)glide();
 }
 function glide(){
  s.asking=false;s.sliding=true;s.glide=0;
  emit('move',s.wind);
 }
 function lift(){
  if(!s.down)return;
  s.down=false;s.finger=-1;
  if(s.phase!=='land'&&s.phase!=='sip')return;
  s.fromX=s.x;s.fromY=s.y;
  if(!s.full&&s.clock<s.edge){
   phase('return');s.miss++;
   s.missed=true;
   feedback(s.asking||s.sliding?'别松手，沿箭头滑':'还差一点，等变绿',1.26);
   emit('early');return;
  }
  s.tooLate=s.clock>s.edge+1e-6||!s.full;
  s.lag=s.clock-s.finishTime;
  phase('fly');emit('lift');
 }
 function interrupt(){
  if(s.phase==='land'||s.phase==='sip'||s.phase==='ready'&&s.down){
   s.down=false;s.noteTime=0;arm(false);
  }
 }
 function aim(){
  const d=s.a;
  return columns[s.goal]+d.wind*clamp((s.y-4)/115)*22;
 }
 function ghost(){
  const a=s.a,span=(a.paw?.74:a.duo?.84:1.05)+.07*s.mass;
  // A feint makes a real-looking shadow, but the green light waits for the last sip.
  const fake=a.fake?.68*Math.sin(Math.PI*clamp(s.clock/.67)):0;
  const u=clamp(1-(s.deadline-s.clock)/span),w=Math.max(fake,u);
  if(!s.hand&&u>.20){s.hand=true;emit(a.paw?'paw':a.duo?'both':'hand')}
  s.warning=u;s.shadow=w;s.slam=ease((w-.23)/.77);
 }
 function sip(){
  const a=s.a;
  if(s.sliding){
   s.glide=Math.min(1,s.glide+dt/a.slide);
   s.y=Math.sin(s.glide*Math.PI)*(34+7*Math.abs(a.to-a.from));
   s.x=mix(columns[a.from],columns[a.to],ease(s.glide))+Math.sin(s.glide*Math.PI)*10*a.wind;
   if(s.glide===1){
    s.sliding=false;s.slid=true;
    emit('land',0);
   }
  }else if(!s.asking&&!s.full){
   s.work=Math.min(a.need,s.work+dt);
   if(a.slide&&!s.slid&&s.work>=a.at){
    s.work=a.at;s.asking=true;s.goal=a.to;
    emit('arrow');
    if(s.finger===s.goal)glide();
   }else if(s.work>=a.need){
    s.finishTime=s.clock;s.full=true;emit('full');
   }else if(s.work>=s.tapAt){
    s.tapAt=s.work+.182-.052*s.work/a.need;
    emit('bubble',s.work/a.need);
   }
   s.ratio=s.work/a.need;s.fill=(s.turn+s.ratio)/s.L.total;
  }
 }
 function impact(){
  s.down=false;s.knock=1;s.slam=1;s.warning=1;s.shadow=1;
  s.missed=s.asking||s.sliding||!s.full;
  s.clear=!s.missed&&s.y>=66.999&&!s.tooLate;
  s.rumble=1;emit('smack',s.clear);
  if(!s.clear){phase('hit');s.y=0;s.fill=s.mass;return}
  if(s.lag<.238)s.clean++;
  s.turn++;s.fill=s.turn/s.L.total;s.last=s.x;
  phase('away');emit('safe',s.turn);
 }
 function advance(){
  s.t+=dt;s.pt+=dt;s.noteTime=Math.max(0,s.noteTime-dt);
  s.rumble=Math.max(0,s.rumble-dt*4.7);
  const a=s.a;
  if(s.phase==='ready'){
   const u=s.initial?1:ease(s.pt/.335);
   s.y=mix(s.altitude,124-9*s.mass+Math.sin(s.t*3.6)*6,u);
   s.x=mix(s.origin,aim()+Math.sin(s.t*2)*4,u);
  }else if(s.phase==='land'){
   const t=clamp(s.pt/s.landing);
   s.y=s.altitude*(1-ease(t));
   s.x=mix(s.origin,columns[a.from],ease(t))+Math.sin(t*Math.PI)*a.wind*(26+6*s.mass);
   if(t>=1){s.y=0;s.x=columns[a.from];phase('sip')}
  }else if(s.phase==='sip'||s.phase==='fly'){
   s.clock+=dt;
   if(s.phase==='sip')sip();
   else{
    const t=s.pt/s.lift;
    // Constant initial acceleration. The extra lift time for a full abdomen matters.
    s.y=t<1?67*t*t:67+83*(1-Math.exp(-(t-1)*1.81));
    s.x=clamp(s.fromX+clamp(t/2.35)*(a.wind*78-a.side*35),60,360);
   }
   ghost();
   if(s.clock>=s.deadline)impact();
  }else if(s.phase==='return'){
   const u=ease(s.pt/.34);
   s.y=mix(s.fromY,126,u);s.x=mix(s.fromX,columns[a.from],u);
   s.ratio*=.942;s.fill=s.mass+s.ratio/s.L.total;
   s.slam*=.91;s.warning*=.91;s.shadow*=.91;
   if(u>=1)arm(false);
  }else if(s.phase==='hit'||s.phase==='away'){
   const failed=s.phase==='hit';
   const u=ease((s.pt-(failed?.226:.106))/.298);
   s.slam=s.shadow=1-u;s.knock=1-u;
   if(failed){
    s.y=7*Math.max(0,Math.sin((s.pt-.412)*14))*(s.pt>.412?1:0);
    if(s.pt>.995){phase('lose');emit('lose')}
   }else{
    s.y=mix(s.y,145,1-Math.exp(-dt*8))+Math.sin(s.pt*16)*.21;
    s.x=mix(s.last,clamp(s.last+a.wind*25,78,342),ease(s.pt/.45));
    if(s.pt>.425){
     if(s.turn===s.L.total){
      s.stars=s.miss?1+(s.miss<=Math.ceil(s.L.total/3)?1:0)
       :s.clean>=Math.ceil(s.L.total*.6)?3:2;
      phase('win');emit('win',s.stars);
     }else arm(false);
    }
   }
  }else if(s.phase==='win'){
   s.x=mix(s.x,210,1-Math.exp(-dt*6.7));
   s.y=138+8*Math.sin(s.t*4);
  }
 }
 function tick(sec){
  carry+=Math.max(0,Math.min(.1,sec||0));
  while(carry>=dt-1e-8){advance();carry-=dt}
 }
 reset(1);
 return {s,reset,canAct,press,move,lift,interrupt,tick};
}
root.SipPlay={columns,create};
})(globalThis);
