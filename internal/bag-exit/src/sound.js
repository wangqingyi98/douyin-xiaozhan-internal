(function(root){
'use strict';
// Every sample is synthesized locally. Nothing is started until a gesture.
function create(){
 let ac,bus,hiss,wing,flutter,masterEnabled=true,blocked=false;
 const gently=(a,v,t=.02)=>a.setTargetAtTime(v,ac.currentTime,t);
 function unlock(){
  if(!masterEnabled||blocked)return;
  try{
   if(!ac){
    const Context=root.AudioContext||root.webkitAudioContext;
    if(!Context){blocked=true;return}
    ac=new Context({latencyHint:'interactive'});
    bus=ac.createGain();bus.gain.value=.52;bus.connect(ac.destination);
    hiss=ac.createBuffer(1,Math.ceil(ac.sampleRate*.48),ac.sampleRate);
    const a=hiss.getChannelData(0);let b=0;
    for(let i=0;i<a.length;i++){b=.81*b+(Math.random()-.5)*.4;a[i]=b}
    wing=ac.createOscillator();wing.type='triangle';wing.frequency.value=198;
    flutter=ac.createGain();flutter.gain.value=0;wing.connect(flutter);flutter.connect(bus);wing.start();
   }
   if(ac.state!=='running'){const p=ac.resume();if(p)p.catch(()=>{})}
   gently(bus.gain,.52,.012);
  }catch(_){blocked=true}
 }
 function tick(s){
  if(!ready())return;
  const t=ac.currentTime;
  if(t-(tick.last||-.06)<.031)return;
  tick.last=t;
  gently(wing.frequency,78+Math.min(135,s.speed*.32),.05);
  gently(flutter.gain,s.down&&s.phase==='play'?Math.min(.025,s.speed*.000056):0,.028);
 }
 function quiet(){
  if(ac&&bus){gently(bus.gain,0,.01);if(flutter)gently(flutter.gain,0,.01)}
 }
 function suspend(){
  quiet();
  if(ac&&ac.suspend){try{const p=ac.suspend();if(p)p.catch(()=>{})}catch(_){}}
 }
 function enable(on){masterEnabled=on;if(!on)quiet()}
 function ready(){return ac&&bus&&!blocked&&masterEnabled}
 function pip(hz,to,d,peak,delay=0,wave='sine',attack=.009){
  const a=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+delay;
  a.type=wave;a.frequency.setValueAtTime(hz,t);a.frequency.exponentialRampToValueAtTime(to,t+d*.83);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(peak,t+attack);
  g.gain.exponentialRampToValueAtTime(.0001,t+d);
  a.connect(g);g.connect(bus);a.start(t);a.stop(t+d+.015);
 }
 function air(d,hz,peak,attack=.03){
  const a=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime;
  a.buffer=hiss;f.type='bandpass';f.frequency.value=hz;f.Q.value=.9;
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(peak,t+attack);
  g.gain.exponentialRampToValueAtTime(.0001,t+d);
  a.connect(f);f.connect(g);g.connect(bus);a.start(t);a.stop(t+d+.015);
 }
 function bell(f,t=0,p=.14){pip(f,f*1.003,.43,p,t);pip(f*2.01,f*2,.28,p*.24,t)}
 function event(name,v){
  if(!ready())return;
  try{switch(name){
   case 'tap':pip(535,855,.095,.103);break;
   case 'grip':air(.092,1730,.24,.012);pip(362,240,.076,.08);break;
   case 'start':bell(988,0,.087);bell(784,.145,.093);break;
   case 'bump':pip(190+91*v,99,.162,.128+v*.065,0,'sine',.004);air(.087,615,.35,.007);break;
   case 'snag':air(.18,1730,.63,.012);pip(1084,511,.28,.12,0,'triangle');bell(1180,.05,.075);break;
   case 'free':pip(550,1276,.112,.135);bell(1109,.06,.098);break;
   case 'box':air(.32,1387,.58,.074);pip(273,146,.21,.125);bell(527,.22,.062);break;
   case 'woof':for(const t of [0,.183]){pip(425,295,.147,.168,t,'triangle');air(.145,708,.39)}break;
   case 'leash':pip(363,909,.15,.115);bell(1046,.13,.089);break;
   case 'rush':pip(522,833,.162,.126,0,'triangle');pip(810,506,.135,.114,.104,'triangle');break;
   case 'clear':bell(784);bell(988,.11,.157);bell(1318,.22,.143);break;
   case 'tick':pip(776,773,.086,.137);break;
   case 'shut':air(.427,697,.713,.247);pip(225,67,.18,.33,.388);break;
   case 'win':[659,784,988,1319].forEach((f,i)=>bell(f,i*.083,.112));break;
   case 'lose':[392,330,247].forEach((f,i)=>pip(f,f*.87,.312,.134,i*.118,'triangle'));break;
  }}catch(_){blocked=true;quiet()}
 }
 return {enable,unlock,suspend,event,tick};
}
root.BagSound={create};
})(globalThis);
