/* Handheld dryers, mist, spring notes and shutter click. Local synthesis. */
(function(root){
'use strict';
function create(initial=false){
 let ctx=null,out=null,air=null,noise=null,muted=!!initial,paused=false;
 let since=.15,clock=0;
 function gain(v,t=.04){
  if(!out)return;
  const now=ctx.currentTime;out.gain.cancelScheduledValues(now);
  out.gain.setTargetAtTime(v,now,t)
 }
 function unlock(){
  if(muted||paused)return;
  try{
   if(!ctx){
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio)return;
    ctx=new Audio();out=ctx.createGain();out.gain.value=.64;out.connect(ctx.destination);
    const n=ctx.sampleRate*2;noise=ctx.createBuffer(1,n,ctx.sampleRate);
    const d=noise.getChannelData(0);let x=0;
    for(let i=0;i<n;i++){x=x*.8+(Math.random()-.5)*.52;d[i]=x}
    const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter();
    src.buffer=noise;src.loop=true;filter.type='bandpass';filter.frequency.value=920;filter.Q.value=.63;
    air=ctx.createGain();air.gain.value=0;
    src.connect(filter);filter.connect(air);air.connect(out);src.start()
   }
   gain(.64,.02);if(ctx.state==='suspended'||ctx.state==='interrupted')ctx.resume().catch(()=>{})
  }catch(e){ctx=null;out=null;air=null}
 }
 function mute(to){
  muted=!!to;
  if(muted)gain(0,.01);
  else{unlock();event('button')}
 }
 function suspend(to){
  paused=!!to;
  if(!ctx)return;
  if(to){gain(0,.012);if(ctx.state==='running')ctx.suspend().catch(()=>{})}
  else if(!muted)unlock()
 }
 function env(node,t,d,v){
  const g=ctx.createGain();
  g.gain.setValueAtTime(.00001,t);
  g.gain.exponentialRampToValueAtTime(v,t+Math.min(.009,d*.14));
  g.gain.exponentialRampToValueAtTime(.00001,t+d);
  node.connect(g);g.connect(out)
 }
 function note(f,z,d,v,dt=0,w='sine'){
  const t=ctx.currentTime+dt,o=ctx.createOscillator();o.type=w;
  o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(z,t+d);
  env(o,t,d,v);o.start(t);o.stop(t+d+.015)
 }
 function hiss(f,d,v,dt=0,q=1){
  const t=ctx.currentTime+dt,o=ctx.createBufferSource(),b=ctx.createBiquadFilter();
  o.buffer=noise;b.type='bandpass';b.frequency.value=f;b.Q.value=q;
  o.connect(b);env(b,t,d,v);o.start(t,Math.random()*.84);o.stop(t+d+.01)
 }
 function clink(f,v,t=0){note(f,f*.995,.38,v,t);note(f*2.51,f*2.5,.21,v*.35,t)}
 function pop(f,v,t=0){note(f,f*2.37,.092,v,t);hiss(f*1.8,.13,v*.65,t)}
 function event(key,k=1){
  if(!ctx||muted||paused||!out)return;
  switch(key){
   case 'button':note(626,754,.077,.074);break;
   case 'start':clink(1035,.076);break;
   case 'grab':hiss(1342,.137,.106);note(338,494,.084,.072);break;
   case 'curl':note(322,750+253*k,.14,.142,0,'triangle');clink(924+177*k,.103,.075);break;
   case 'boing':note(362,162,.17,.132,0,'triangle');note(157,293,.19,.12,.137);break;
   case 'comb':hiss(763,.31,.24);for(let i=0;i<4;i++)note(380+i*84,310+i*68,.07,.043,i*.044);break;
   case 'spray':hiss(3260,.62,.47,0,.55);hiss(1522,.55,.19,.07,.67);break;
   case 'seal':clink(1472,.066);break;
   case 'snap':hiss(1925,.05,.36);clink(1278,.116,.047);break;
   case 'warning':hiss(917,.43,.27);hiss(1237,.54,.39,.45);note(456,582,.2,.08,.26);break;
   case 'sneeze':hiss(1218,.49,.67,0,.61);hiss(3406,.28,.47,.036,.82);note(825,192,.32,.22,.014,'triangle');break;
   case 'camera':hiss(726,.068,.68);note(432,151,.058,.29);hiss(1662,.14,.47,.079);note(271,119,.083,.16,.073);break;
   case 'win':[659.25,830.61,987.77,1318.51].forEach((z,i)=>clink(z,.131,i*.12));break
  }
 }
 function update(s,dt){
  if(!ctx||muted||paused||!air)return;
  since-=dt;
  if(since<0){
   const on=s.hand?.kind==='spray';
   air.gain.setTargetAtTime(on?.16:s.hand?.kind==='iron'?.032:0,ctx.currentTime,.035);since=.052
  }
 }
 return {unlock,mute,suspend,event,update,get muted(){return muted}}
}
root.SalonAudio={create}
})(globalThis);
