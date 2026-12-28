/* Deterministic 120 Hz ember / wick heat solver. */
(function(root){
'use strict';
const clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n));
const {levels}=Wishes;
function nearest(xs,x){return xs.reduce((a,q,i)=>Math.abs(q-x)<Math.abs(xs[a]-x)?i:a,0)}
function create(emit=()=>{}){
 const s={};const dt=1/120;let acc=0;
 function reset(id){
  const L=levels[clamp(Math.round(id)||1,1,levels.length)-1],n=L.n;
  const lamps=L.xs.map((x,i)=>({x,i,lit:i===n>>1,charge:0,fire:i===n>>1?1:0,hot:.8,
    gust:0,wind:0,warning:0,bluff:0,smoke:7,flash:7,ember:0,age:0}));
  Object.assign(s,{L,level:L.id,n,lamps,phase:'ready',time:0,elapsed:0,phaseTime:0,age:0,
   x:210,vx:0,desired:210,lane:n>>1,hop:0,glow:1,tilt:0,exposure:0,
   lit:1,stars:0,burns:0,saves:0,streak:0,lights:0,beat:0,blastCount:0,breeze:0,down:false,
   wind:L.wind.map(g=>({...g,ids:null,started:false,ended:false})),message:'',messageAge:9,
   settled:0,reason:'',chill:0,lastSafe:n>>1,flash:0,remaining:L.stop,finishReady:false});
  acc=0;return s
 }
 function phase(v){s.phase=v;s.phaseTime=0}
 const active=()=>s.phase==='ready'||s.phase==='play';
 function note(text){s.message=text;s.messageAge=0}
 function move(x){
  if(!active()||!Number.isFinite(x))return false;
  if(s.phase==='ready'){phase('play');emit('begin')}
  const X=s.L.xs;s.down=true;s.desired=clamp(x,X[0],X.at(-1));
  const near=nearest(X,s.desired);if(Math.abs(X[near]-s.desired)<23)s.desired=X[near];
  return true
 }
 function lift(){
  if(!active())return;
  s.down=false;const xs=s.L.xs;s.desired=xs[nearest(xs,s.desired)]
 }
 function lose(reason){
  s.reason=reason;phase('lose');s.down=false;s.vx=0;emit('lose')
 }
 function victory(){
  const t=s.elapsed-s.L.stop;
  s.stars=s.saves===0&&s.burns===0&&t<s.L.grace*.88?3:s.saves<=2&&s.burns<4?2:1;
  phase('win');s.down=false;s.vx=0;s.exposure=0;emit('win',s.stars)
 }
 function winds(){
  const {L,lamps,elapsed:t}=s;
  for(const q of lamps){q.gust=q.wind=q.bluff=q.warning=0}
  const breeze=[0,.52*Math.sin(t*2.1),.58*Math.sin(t*1.97+1.5),.67*Math.cos(t*2.12),.49*Math.sin(t*3)+.23*Math.sin(t*3.7)][L.breeze];
  s.breeze=breeze;
  for(const w of s.wind){
   if(w.ended||t<w.warn)continue;
   if(!w.ids){
    w.ids=w.mask==='@'?[s.lane]:[...w.mask].map(a=>Number(a)-1);
    if(!w.k){s.beat=1+w.beat;emit(w.fake?'feint':'inhale',w.dir)}
   }
   if(t>=w.until){
    if(!w.ended&&!w.fake){s.blastCount++;s.streak++}
    w.ended=true;continue
   }
   if(!w.started&&t>=w.at){w.started=true;if(!w.fake)emit('wind',w.dir)}
   const v=clamp((t-w.warn)/(w.at-w.warn));
   for(const j of w.ids){
    const q=lamps[j];
    if(w.fake){q.bluff=Math.max(q.bluff,v*clamp(1-(t-w.at)*5));continue}
    q.wind+=w.dir*v*.16;
    if(!w.started){q.warning=Math.max(q.warning,v);continue}
    const strength=clamp((t-w.at)*16)*clamp((w.until-t)*11);
    q.gust=Math.max(q.gust,strength);q.wind+=w.dir*strength*.93
   }
  }
  for(const q of lamps)q.wind+=s.breeze*.54
 }
 function goOut(q){
  if(q.lit){
   q.smoke=0;q.flash=7;emit('out',q.i)
  }
  q.charge=0;q.hot=0;q.lit=false;
 }
 function fly(){
  const {L,lamps}=s;
  const prev=s.lane;
  const push=lamps[prev].wind;
  const target=s.desired+push*14.5;
  // Drag a buoyant point source. Speed is bounded even when tapping far away.
  s.vx=clamp(s.vx+((target-s.x)*360-s.vx*34)*dt,-800,800);
  s.x=clamp(s.x+s.vx*dt,34,386);s.lane=nearest(L.xs,s.x);
  const current=lamps[s.lane];
  s.tilt+=(s.vx*-.00074+current.wind*.68-s.tilt)*.155;
  const gap=Math.abs(current.x-s.x);
  const hop=clamp(Math.max((gap-3)/35,Math.abs(s.vx)/680));
  s.hop+=(hop-s.hop)*.217;
  if(s.lane!==prev)emit('pass',s.lane);
  const dose=current.gust;
  s.chill=Math.max(0,s.chill-dt);
  if(s.chill<=0)s.exposure=clamp(s.exposure+(dose*.98-(1-dose)*.86)*dt/(L.chapter<1?.385:.285));
  s.glow+=(clamp(1-.69*s.exposure-.17*dose,.24,1)-s.glow)*.1;
  for(const q of lamps){
   const contact=q.i===s.lane&&gap<22&&Math.abs(s.vx)<480;
   if(q.gust>.13){
    // A cold wick cannot be reignited until the air has passed.
    q.charge=0;if(q.lit)q.hot=Math.max(0,q.hot-dt*q.gust/.146);
    if(q.hot<.01&&q.lit)goOut(q)
   }else{
    q.hot=clamp(q.hot+dt*4);
    if(contact&&s.chill<.15){
     q.charge=clamp(q.charge+dt/L.pause);
     if(!q.lit&&q.charge>=.99){
      q.lit=true;q.hot=1;q.flash=0;q.smoke=8;s.lights++;
      emit('light',q.i);if(q.i+1===L.gold)note('金星亮了！')
     }
    }else if(!q.lit)q.charge=clamp(q.charge-dt*2.2)
   }
   q.fire+=((q.lit?Math.max(.2,q.hot):0)-q.fire)*.195;
  }
  if(s.exposure>=.99&&s.chill<=0){
   s.burns++;goOut(current);
   const spare=lamps.filter(q=>q.lit&&q.gust<.1).sort((a,b)=>Math.abs(a.x-s.x)-Math.abs(b.x-s.x))[0];
   if(!spare){lose('out');s.lit=0;return}
   s.saves++;s.streak=0;s.lane=spare.i;s.vx=0;s.x=spare.x;s.desired=s.x;s.exposure=0;
   s.chill=.54;s.glow=.15;emit('save');note('借火回来啦！')
  }
  s.lit=lamps.filter(q=>q.lit).length;
 }
 function step(){
  s.time+=dt;s.phaseTime+=dt;s.messageAge+=dt;
  for(const q of s.lamps){q.smoke+=dt;q.flash+=dt}
  if(s.phase!=='play')return;
  s.elapsed+=dt;s.remaining=Math.max(0,s.L.stop-s.elapsed);
  winds();fly();if(s.phase!=='play')return;
  const L=s.L;if(s.elapsed<L.stop)return;
  if(!s.finishReady){s.finishReady=true;emit('endWind')}
  const required=!L.gold||s.lamps[L.gold-1].lit;
  s.settled=(s.lit>=L.need&&required)?s.settled+dt:0;
  if(s.settled>.13)victory();
  else if(s.elapsed>L.stop+L.grace)lose(required?'short':'star')
 }
 function tick(amount){
  if(!Number.isFinite(amount)||amount<=0)return;
  acc+=Math.min(amount,.25);
  while(acc>=dt-1e-9){step();acc-=dt}
 }
 reset(1);return {s,reset,move,lift,active,tick}
}
root.WickRun={create,clamp,nearest}
})(globalThis);
