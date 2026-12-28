/* Synthesised station chimes, passing tyres and signal relays. Start only after a real gesture. */
(function(root){
'use strict';
function create(initialMute){
 let ac,master,noise,hood,traffic,muted=initialMute,quiet=false,nextPop=0,last=0,loops=[];
 function generateNoise(){
  const size=ac.sampleRate*2,buffer=ac.createBuffer(1,size,ac.sampleRate),a=buffer.getChannelData(0);
  for(let i=0;i<size;i++)a[i]=Math.random()*2-1;
  return buffer
 }
 function texture(type,center,q,amount){
  const src=ac.createBufferSource(),f=ac.createBiquadFilter(),v=ac.createGain();
  src.buffer=noise;src.loop=true;f.type=type;f.frequency.value=center;f.Q.value=q;
  src.connect(f);f.connect(v);v.connect(master);v.gain.value=amount;src.start(0,Math.random());
  loops.push(src);return v.gain
 }
 function gain(){
  if(!ac)return;
  const t=ac.currentTime;master.gain.cancelScheduledValues(t);
  master.gain.setTargetAtTime(quiet||muted?0:.74,t,.019)
 }
 function unlock(){
  if(muted)return;
  try{
   if(!ac){
    const Audio=root.AudioContext||root.webkitAudioContext;if(!Audio)return;
    ac=new Audio();master=ac.createGain();master.gain.value=0;master.connect(ac.destination);
    noise=generateNoise();
    hood=texture('bandpass',380,.48,.018);
    traffic=texture('lowpass',740,.94,.01);
    gain()
   }
   if(ac.state==='suspended')ac.resume().catch(()=>{})
  }catch{ac=null}
 }
 function sound(f,end,dur,volume,type='sine',delay=0,pan=0){
  if(!ac||muted||quiet)return;
  const t=ac.currentTime+delay;
  let source,signal,fr;
  if(type==='air'){
   source=ac.createBufferSource();source.buffer=noise;
   const filter=ac.createBiquadFilter();filter.type='bandpass';filter.Q.value=.9;
   signal=filter;source.connect(filter);fr=filter.frequency
  }else{
   signal=source=ac.createOscillator();source.type=type;fr=source.frequency
  }
  fr.setValueAtTime(f,t);fr.exponentialRampToValueAtTime(Math.max(45,end),t+dur);
  const v=ac.createGain();v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(volume,t+Math.min(.01,dur*.22));
  v.gain.exponentialRampToValueAtTime(.0001,t+dur);signal.connect(v);
  if(pan&&ac.createStereoPanner){
   const stereo=ac.createStereoPanner();stereo.pan.value=pan*.55;v.connect(stereo);stereo.connect(master)
  }else v.connect(master);
  if(type==='air')source.start(t,Math.random());else source.start(t);
  source.stop(t+dur+.008)
 }
 function event(key,n=0){
  const side=n===0?-.74:.74;
  if(key==='start'){sound(518,658,.124,.07);sound(779,800,.158,.043,'sine',.094)}
  else if(key==='lightOn'||key==='lightOff'){
   sound(2793,793,.087,.127,'air',0,side);sound(343,178,.099,.061,'triangle',0,side);
   if(key==='lightOn')sound(901,915,.26,.036,'sine',.07,side)
  }else if(key==='lock'){
   sound(716,413,.074,.056);sound(3447,122,.115,.11,'air');sound(914,904,.23,.061,'sine',.104)
  }else if(key==='hint')sound(487,759,.18,.066);
  else if(key==='win'){
   [523,659,784,988,1046].forEach((f,i)=>sound(f,f*1.012,.396,.085,'sine',i*.101));
   sound(2200,1591,.43,.025,'air',.36)
  }else if(key==='review'){
   sound(466,273,.271,.092);sound(303,213,.44,.085,'triangle',.234)
  }else if(key==='wrong'){
   sound(322,219,.15,.083,'triangle');sound(245,188,.19,.073,'triangle',.084)
  }else if(key==='tick')sound(966,619,.046,.015,'sine');
  else{sound(622,408,.071,.063);sound(1469,704,.055,.026,'air')}
 }
 function update(s){
  if(!ac||muted||quiet)return;
  const t=ac.currentTime;
  if(t-last<.039)return;
  last=t;
  const cars=s.L.light==='car'&&s.auto;
  const weight=cars?1-Math.min(1,Math.abs(.5-s.angle)*1.85):.041;
  hood.setTargetAtTime(.012+.009*weight,t,.26);
  traffic.setTargetAtTime(.009+.057*weight,t,.124);
  if(t>nextPop){
   nextPop=t+2.5+Math.random()*7.48;
   if(s.L.day!=='evening'){
    const pan=Math.random()*1.36-.68;
    sound(1395,2135,.112,.015,'sine',0,pan);sound(1827,1607,.083,.013,'sine',.124,pan)
   }
  }
 }
 function pause(flag){quiet=flag;gain()}
 function mute(flag){muted=flag;if(!flag)unlock();gain()}
 return {event,unlock,update,pause,mute}
}
root.ShiftAudio={create};
})(globalThis);
