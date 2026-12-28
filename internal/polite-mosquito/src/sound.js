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
  const t=ac.currentTime,flying=['fly','land','away','return'].includes(s.phase)||s.sliding;
  if(t-(tick.last||-.1)<.033)return;
  tick.last=t;
  gently(wing.frequency,(flying?265:191)-s.fill*43+Math.sin(s.t*49)*10,.025);
  gently(flutter.gain,flying?.043:s.phase==='ready'&&s.pt<.57?.016:0,.026);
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
   case 'tap':pip(600,940,.095,.107);break;
   case 'wrong':pip(288,225,.145,.12);break;
   case 'land':air(.22,1400,.29);pip(460,183,.154,.098);break;
   case 'bubble':{const f=285+v*176;pip(f,f*2.24,.106,.132);pip(f*.88,f*1.38,.089,.06,.045);break}
   case 'hand':air(.41,625,.64,.135);break;
   case 'both':air(.41,450,.79,.108);pip(260,137,.25,.07);break;
   case 'paw':pip(670,911,.13,.1,0,'triangle');pip(840,494,.228,.121,.086,'triangle');break;
   case 'arrow':bell(659,0,.106);bell(784,.076,.103);break;
   case 'move':air(.2,2200,.49);break;
   case 'full':bell(988);bell(1319,.056,.116);break;
   case 'early':pip(498,214,.29,.143,0,'triangle');pip(263,168,.179,.09,.105);break;
   case 'lift':pip(330,1067,.192,.095);air(.236,1600,.52);break;
   case 'smack':air(.169,1630,v?.82:1.3,.005);pip(274,63,.236,v?.27:.42,0,'sine',.004);pip(378,142,.104,.17,0,'triangle',.002);break;
   case 'safe':bell(554+v*56,.098,.105);break;
   case 'win':[523,659,784,1046,1319].forEach((f,i)=>bell(f,i*.084));pip(261,262,.6,.12);break;
   case 'lose':[392,330,247].forEach((f,i)=>pip(f,f*.87,.312,.134,i*.118,'triangle'));break;
  }}catch(_){blocked=true;quiet()}
 }
 return {enable,unlock,suspend,event,tick};
}
root.SipSound={create};
})(globalThis);
