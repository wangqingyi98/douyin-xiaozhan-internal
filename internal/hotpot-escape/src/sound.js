/* A small procedural score: bubbling water, a resonant wok, ceramic clinks
   and paired dry clicks. Every source comes from the Web Audio graph. */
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
    air=ctx.createGain();air.gain.value=.018;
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
   case 'button':note(592,874,.081,.11);break;
   case 'start':pop(273,.21);pop(346,.14,.069);break;
   case 'bump':pop(154+Math.random()*54,.071*k);hiss(464,.162,.14*k);break;
   case 'boil':hiss(681,.57,.18);pop(226,.07,.04);pop(340,.068,.22);break;
   case 'cool':note(493,740,.24,.073);hiss(4561,.39,.073);break;
   case 'wrong':note(274,174,.18,.12,0,'triangle');break;
   case 'frost':clink(896,.153);clink(1344,.096,.084);hiss(4154,.19,.09);break;
   case 'warning':note(394,307,.13,.14,0,'triangle');note(394,307,.13,.11,.14,'triangle');break;
   case 'lock':note(919,1174,.145,.18*k);break;
   case 'ladle':clink(484,.137);clink(706,.102,.09);break;
   case 'warn':note(368,241,.35,.16,0,'triangle');note(329,226,.31,.139,.24,'triangle');break;
   case 'click':hiss(1950,.074,.37);note(692,350,.074,.152);hiss(1312,.045,.33,.057);note(614,352,.047,.14,.057);break;
   case 'scoop':hiss(734,.51,.39);clink(437,.131,.028);pop(311,.156,.12);break;
   case 'caught':note(413,106,.62,.22,0,'triangle');hiss(1610,.46,.176);break;
   case 'lose':[294,247,196].forEach((v,i)=>note(v,v*.92,.45,.124,i*.155,'triangle'));break;
   case 'escape':pop(314,.13);hiss(1120,.38,.24);break;
   case 'win':[587.33,739.99,880,1174.66].forEach((v,i)=>clink(v,.151,i*.116));break
  }
 }
 function update(s,dt){
  if(!ctx||muted||paused||!air||s.phase!=='play')return;
  since-=dt;clock+=dt;
  if(since<=0){
   const q=s.heat/100;
   since=.094+Math.random()*.24-.044*q;
   air.gain.setTargetAtTime(.035+.032*q+.006*Math.sin(clock*1.92),ctx.currentTime,.14);
   pop(138+Math.random()*195,.018+q*.022+Math.random()*.014)
  }
 }
 return {unlock,mute,suspend,event,update,get muted(){return muted}}
}
root.HotpotAudio={create}
})(globalThis);
