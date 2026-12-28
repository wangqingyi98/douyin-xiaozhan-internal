/* Procedural breakfast foley. Start only after a real gesture. */
(function(root){
'use strict';
function create(initialMute){
 let ac,master,noise,oil,metal,crackle,muted=initialMute,quiet=false,nextPop=0,last=0,loops=[];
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
    noise=generateNoise();oil=texture('highpass',3700,.34,.009);
    crackle=texture('bandpass',1450,.53,.013);metal=texture('lowpass',415,.74,0);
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
 function event(key,p=1,x=0){
  const side=Math.max(-1,Math.min(1,x/164));
  switch(key){
   case 'ui':sound(610,399,.075,.079);break;
   case 'start':sound(299,580,.118,.071);break;
   case 'chive':
    sound(485+p*415,710+p*560,.12,.117,'sine',0,side);
    sound(850+p*400,1185+p*555,.19,.043,'triangle',.045,side);break;
   case 'warn':sound(325,445,.134,.058,'triangle',0,side);sound(330,500,.153,.047,'triangle',.141,side);break;
   case 'steel':sound(632,3483,.59,.069,'air',0,side);sound(1005,992,.19,.011,'sine',.114,side);break;
   case 'hop':sound(188,778,.27,.089);sound(780,2265,.27,.074,'air');break;
   case 'land':sound(260,72,.169,.155);sound(3400,316,.23,.086,'air');break;
   case 'wall':sound(215,71,.133,.085*p,'sine',0,side);sound(6400,1000,.093,.029*p,'air',0,side);break;
   case 'crisp':sound(291,676,.108,.081*p,'triangle',0,side);sound(4692,600,.19,.135*p,'air',0,side);break;
   case 'clang':case 'hit':
    sound(1298,1198,.236,.034*p,'sine',0,side);sound(663,591,.24,.052*p,'triangle',0,side);
    sound(3270,674,.138,.097*p,'air',0,side);break;
   case 'win':[523,659,784,1046].forEach((v,i)=>sound(v,v*1.01,.36,.096,'sine',.09*i+.105));break;
   case 'fry':sound(776,85,.59,.119,'triangle');sound(2936,5809,.61,.144,'air');break;
   case 'lose':sound(303,210,.294,.116);sound(222,126,.38,.107,'triangle',.198);break
  }
 }
 function update(s){
  if(!ac||muted||quiet)return;
  const t=ac.currentTime;
  if(t-last<.034)return;
  last=t;
  const v=Math.min(1,Math.hypot(s.p.vx,s.p.vy)/260);
  const fire=s.phase==='fry'?1.2:s.phase==='play'?.42+s.heat*.67+v*.12:.14;
  oil.setTargetAtTime(.003+.018*fire,t,.073);
  crackle.setTargetAtTime(.006+.021*fire,t,.065);
  metal.setTargetAtTime(.035*v,t,.079);
  if(t>nextPop){
   nextPop=t+(.031+Math.random()*.165)/(.45+fire);
   const freq=2200+Math.random()*3400;
   sound(freq,freq*.45,.024+Math.random()*.058,.023+Math.random()*.027*fire,'air',0,Math.random()*2-1)
  }
 }
 function pause(flag){quiet=flag;gain()}
 function mute(flag){muted=flag;if(!flag)unlock();gain()}
 return {event,unlock,update,pause,mute}
}
root.YolkAudio={create};
})(globalThis);
