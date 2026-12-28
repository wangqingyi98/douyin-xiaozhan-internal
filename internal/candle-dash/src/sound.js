/* Quiet wax noises, breath and musical wick tones. No timers or sound files. */
(function(root){
'use strict';
let ac,bus,noise,air,heat,gust,muted=false,stopped=true,last={},nodes=new Set(),seed=4117;
const pi=Math.PI;
function rng(){return (seed=Math.imul(1664525,seed)+1013904223|0)/2147483648}
function amp(to,val){const a=ac.createGain();a.gain.value=val;a.connect(to);return a}
function wind(freq,type,q){
 const source=ac.createBufferSource();source.buffer=noise;source.loop=true;
 const f=ac.createBiquadFilter();f.frequency.value=freq;f.type=type;f.Q.value=q;
 const g=amp(bus,0);f.connect(g);source.connect(f);source.start();return {source,g,f}
}
function build(){
 const Context=window.AudioContext||window.webkitAudioContext;if(!Context)return;
 ac=new Context();bus=amp(ac.destination,0);
 noise=ac.createBuffer(1,ac.sampleRate*1.4|0,ac.sampleRate);const buf=noise.getChannelData(0);
 let a=0;for(let i=0;i<buf.length;i++){a+=(rng()-a)*.63;buf[i]=a}
 air=wind(550,'bandpass',1.1);heat=wind(2400,'highpass',.74);gust=wind(190,'lowpass',.67);
}
function unlock(){
 if(muted)return;
 try{
  if(!ac)build();
  if(!ac)return;
  if(ac.state!=='running')ac.resume()?.catch(()=>{});
  if(stopped){stopped=false;bus.gain.setTargetAtTime(.73,ac.currentTime,.016)}
 }catch{}
}
function suspend(){
 if(!ac||stopped)return;stopped=true;
 try{
  for(const n of nodes){try{n.stop()}catch{}}nodes.clear();last={};
  [bus,air.g,heat.g,gust.g].forEach(g=>{g.gain.cancelScheduledValues(ac.currentTime);g.gain.setTargetAtTime(0,ac.currentTime,.009)});
  setTimeout(()=>{if(stopped&&ac.state==='running')ac.suspend()?.catch(()=>{})},60)
 }catch{}
}
function note(hz,end,length,level,delay=0,shape='sine'){
 const t=ac.currentTime+delay,a=amp(bus,0),o=ac.createOscillator();o.type=shape;o.frequency.setValueAtTime(hz,t);
 o.frequency.exponentialRampToValueAtTime(end,t+length*.75);
 a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(level,t+.011);a.gain.exponentialRampToValueAtTime(.00008,t+length);
 o.connect(a);o.start(t);o.stop(t+length+.03);nodes.add(o);o.onended=()=>{nodes.delete(o);a.disconnect();o.disconnect()}
}
function rustle(freq,len,vol){
 const t=ac.currentTime,src=ac.createBufferSource(),g=amp(bus,0),f=ac.createBiquadFilter();
 src.buffer=noise;f.type='bandpass';f.frequency.value=freq;f.Q.value=1.3;
 f.frequency.exponentialRampToValueAtTime(freq*.39,t+len);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.03);
 g.gain.exponentialRampToValueAtTime(.0002,t+len);src.connect(f);f.connect(g);src.start(t,Math.abs(rng())*.23);src.stop(t+len+.01);nodes.add(src);
 src.onended=()=>{nodes.delete(src);src.disconnect();f.disconnect();g.disconnect()}
}
function event(id,n=1){
 if(stopped||!ac||muted)return;
 const t=ac.currentTime;if(t-(last[id]??-1)<.048)return;last[id]=t;
 try{
 switch(id){
 case 'wind':rustle(1090,.56,.36);break;
 case 'inhale':rustle(1470,.34,.14);break;
 case 'feint':rustle(2750,.29,.082);break;
 case 'pass':rustle(900,.14,.087);break;
 case 'out':rustle(2490,.21,.204);note(184,75,.16,.045);break;
 case 'light':{const hz=[522,659,784,878,1046][n]||785;note(hz*.73,hz,.17,.15);note(hz*2,hz*2,.24,.041,.03);rustle(2700,.2,.084);break}
 case 'endWind':note(1160,1200,.37,.069);note(1568,1568,.37,.075,.13);break;
 case 'save':note(567,286,.14,.16);note(290,771,.28,.17,.1);break;
 case 'win':for(const [i,v] of [523,659,784,1047,1320,1568].entries()){note(v,v,.54,.135,.084*i);note(2*v,v*2,.35,.033,.084*i)}break;
 case 'lose':for(const [i,v] of [440,330,261].entries())note(v,v*.89,.42,.134,i*.139);break;
 default:note(648,468,.16,.092)
 }
 }catch{}
}
function tick(dt,s){
 if(!ac||stopped||muted)return;
 const t=ac.currentTime;if(t-(last.t??-1)<.039)return;last.t=t;
 const playing=s.phase==='play';
 const v=playing?Math.max(0,...s.lamps.map(q=>q.gust))+.16*Math.abs(s.breeze):0;
 air.g.gain.setTargetAtTime(v*.27,t,.053);air.f.frequency.setTargetAtTime(620+980*v,t,.08);
 heat.g.gain.setTargetAtTime(s.phase==='lose'?0:.0025*(s.lit+1),t,.06);gust.g.gain.setTargetAtTime(v*.46,t,.09);
}
root.WishSound={event,tick,enable:on=>{muted=!on;if(muted)suspend()},unlock,suspend}
})(globalThis);
