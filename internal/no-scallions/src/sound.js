/* A small procedural score: bubbling water, a porcelain saucer, ceramic clinks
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
   case 'button':note(746,968,.073,.102);break;
   case 'start':clink(820,.098);break;
   case 'pinch':hiss(2609,.054,.29);note(813,519,.083,.162,0,'triangle');note(997,633,.067,.12,.041);break;
   case 'dip':pop(258,.11);break;
   case 'splash':pop(268+130*Math.random(),.092);hiss(1300,.21,.13);break;
   case 'clear':note(642,1439,.14,.095);clink(894+k*417,.127,.23);hiss(2274,.103,.064,.23);break;
   case 'hand':note(446,333,.13,.14,0,'triangle');note(523,396,.17,.12,.16,'triangle');hiss(631,.34,.16);break;
   case 'pour':hiss(2257,.34,.25);note(512,172,.21,.09);break;
   case 'push':hiss(386,.411,.46,0,.66);break;
   case 'cover':clink(621,.163,.092);hiss(782,.14,.17,.064);break;
   case 'block':clink(731,.144);clink(1097,.136,.057);note(341,833,.17,.12);break;
   case 'mistake':note(394,247,.19,.17,0,'triangle');note(294,196,.21,.12,.133,'triangle');break;
   case 'tick':note(752,728,.084,.12);break;
   case 'late':note(551,219,.49,.12,0,'triangle');break;
   case 'lose':[330,277.18,220].forEach((v,i)=>note(v,v*.94,.398,.133,i*.133,'triangle'));break;
   case 'serve':hiss(1613,.43,.11);clink(660,.14,.32);break;
   case 'win':[659.26,783.99,987.77,1318.52].forEach((v,i)=>clink(v,.154,i*.106));break
  }
 }
 function update(s,dt){
  if(!ctx||muted||paused||!air||s.phase!=='play')return;
  since-=dt;clock+=dt;
  if(since<=0){
   since=.34+Math.random()*.49;
   air.gain.setTargetAtTime(.009+.004*Math.sin(clock*1.53),ctx.currentTime,.1);
   pop(145+Math.random()*127,.014)
  }
 }
 return {unlock,mute,suspend,event,update,get muted(){return muted}}
}
root.NoodleAudio={create}
})(globalThis);
