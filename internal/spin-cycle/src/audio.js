/* Synchronous motor, cloth and water foley. Start only after a real gesture. */
(function(root){
'use strict';
function create(initialMute){
 let ac,master,noise,motor,whine,foam,motion,belt,rumble,muted=initialMute,quiet=false,nextPop=0,last=0,loops=[];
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
    motion=texture('lowpass',512,.77,.049);
    belt=texture('bandpass',230,.72,.033);foam=texture('bandpass',2763,.85,.012);
    motor=ac.createOscillator();rumble=ac.createGain();rumble.gain.value=.013;
    motor.type='sine';motor.frequency.value=79;motor.connect(rumble);rumble.connect(master);motor.start();
    whine=ac.createOscillator();whine.type='sine';whine.frequency.value=163;
    const sub=ac.createGain();sub.gain.value=.19;whine.connect(sub);sub.connect(rumble);whine.start();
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
 function event(k,x=0,y=0,p=1){
  const side=Math.max(-1,Math.min(1,x/168));
  switch(k){
   case 'ui':sound(650,432,.081,.077);break;
   case 'start':sound(361,378,.092,.073);sound(584,592,.114,.077,'sine',.091);break;
   case 'short':sound(223,143,.17,.051,'triangle');break;
   case 'brake':sound(416,392,.13,.058,'sine',0,-.4);sound(416,392,.136,.056,'sine',.14,.4);sound(1718,224,.4,.054,'air');break;
   case 'grab':sound(688,420,.09,.081,'air',0,side);sound(168,126,.121,.087,'triangle');break;
   case 'green':sound(810,978,.098,.046,'sine',0,side);sound(1209,1319,.133,.033,'sine',.039,side);break;
   case 'throw':sound(200,733,.132,.052*p,'triangle',0,side);sound(973,3244,.293,.073,'air',0,side);break;
   case 'splash':
    sound(1227,544,.26,.086*p,'air',0,side);sound(1211,573,.081,.031*p,'sine',.059,side);
    sound(784,1292,.082,.032*p,'sine',.126,side);break;
   case 'catch':
    sound(319,94,.15,.126,'triangle',0,side);sound(1810,127,.27,.11,'air',0,side);
    sound(480,625,.101,.06,'sine',.06,side);if(p>.85)sound(905,1015,.15,.059,'sine',.102,side);
    break;
   case 'dye':sound(446,177,.37,.11,'triangle',0,side);sound(2600,870,.43,.105,'air',0,side);break;
   case 'miss':sound(366,97,.28,.096,'triangle',0,side);break;
   case 'dunk':sound(426,60,.45,.155);sound(2452,474,.89,.199,'air');break;
   case 'lose':sound(395,309,.23,.103);sound(270,194,.51,.085,'triangle',.164);break;
   case 'win':[659,830,988,1318].forEach((n,i)=>sound(n,n*1.009,.37,.092,'sine',i*.093+.117));break
  }
 }
 function update(s){
  if(!ac||muted||quiet)return;
  const t=ac.currentTime;
  if(t-last<.043)return;
  last=t;
  const spin=s.phase==='play'?Math.min(1,Math.abs(s.spin)/2.4):.12;
  const turn=(1+Math.sin(s.theta*3.6))*.5;
  motor.frequency.setTargetAtTime(64+73*spin,t,.098);
  whine.frequency.setTargetAtTime(135+135*spin,t,.103);
  rumble.gain.setTargetAtTime((.004+.033*spin)*(.71+.28*turn),t,.09);
  motion.setTargetAtTime(.025+.054*spin+.019*turn,t,.106);
  belt.setTargetAtTime(.011+.047*spin+.019*s.charge,t,.09);
  foam.setTargetAtTime(.006+.008*turn+.012*s.L.foam,t,.077);
  if(t>nextPop){
   nextPop=t+(.12+.35*Math.random())/(.67+spin);
   sound(410+Math.random()*231,827+Math.random()*566,.049+.04*Math.random(),.009+.013*spin,'sine',0,Math.random()*2-1)
  }
 }
 function pause(flag){quiet=flag;gain()}
 function mute(flag){muted=flag;if(!flag)unlock();gain()}
 return {event,unlock,update,pause,mute}
}
root.SpinAudio={create};
})(globalThis);
