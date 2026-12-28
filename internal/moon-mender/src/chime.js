(function(root){
'use strict';
let ac,master,on=false,muted=false,grain,filter,air,osc,notes=[],count=0,last=-1;
const roots=[261.6256,293.6647,329.6276,391.9954,440,523.251,587.33,659.255,783.99,880];
// Short plucked-string impulse response, no streaming samples.
function string(hz){
 const rate=ac.sampleRate,N=Math.round(1.65*rate),n=Math.round(rate/hz-.52),b=ac.createBuffer(1,N,rate),v=b.getChannelData(0);
 let seed=529;
 for(let i=0;i<n;i++){seed=seed*16807%2147483647;v[i]=.74*(seed/1073741824-1)+.28*Math.sin(i*6.283/n)}
 for(let i=n;i<N;i++)v[i]=(v[i-n]+v[Math.max(0,i-n-1)])*.4986;
 for(let i=0;i<N;i++)v[i]*=Math.min(i/(rate*.004),1)*Math.exp(-i/rate*2.2);
 return b
}
function gain(target,val){const g=ac.createGain();g.gain.value=val;g.connect(target);return g}
function shift(g,v,t=.02){g.gain.setTargetAtTime(v,ac.currentTime,t)}
function pluck(i,vol=.26,delay=0){
 if(muted||!on||!ac||!notes[i])return;
 const node=ac.createBufferSource(),g=gain(master,vol);node.buffer=notes[i];node.connect(g);node.start(ac.currentTime+delay);
 node.onended=()=>{node.disconnect();g.disconnect()}
}
function unlock(){
 if(muted)return;
 try{
 if(!ac){
  ac=new (window.AudioContext||window.webkitAudioContext)();master=gain(ac.destination,.92);
  const len=ac.sampleRate*1.7|0,b=ac.createBuffer(1,len,ac.sampleRate),d=b.getChannelData(0);let r=1;
  for(let i=0;i<len;i++){r=(r*48271)%2147483647;d[i]=r/1073741824-1}
  filter=ac.createBiquadFilter();filter.type='bandpass';filter.Q.value=.72;
  grain=ac.createBufferSource();grain.loop=true;grain.buffer=b;grain.connect(filter);
  air=gain(master,0);filter.connect(air);grain.start();
  notes=roots.map(string)
 }
 if(ac.state!=='running')ac.resume()?.catch(()=>{});
 if(!on){on=true;shift(master,.9)}
 }catch{}
}
function suspend(){on=false;if(ac&&master){shift(master,0,.008);if(air)shift(air,0,.004)}}
function event(id,value){
 if(!on||muted||!ac)return;
 try{
  switch(id){
  case 'begin':count=0;pluck(0,.31);pluck(4,.15,.09);break;
  case 'touch':if(ac.currentTime-last>.25){pluck([0,1,4,6][value]+count++%3,.099);last=ac.currentTime}break;
  case 'beat':pluck((value+2)%9,.154);break;
  case 'win':[0,2,4,5,7,8,9].forEach((n,i)=>pluck(n,.36,.123*i));break;
  case 'done':pluck(3,.25);pluck(5,.23,.09);break;
  case 'tool':pluck(4+value,.3);break;
  case 'ink':pluck(6+value,.28);break;
  default:pluck(5,.22);break
  }
 }catch{}
}
function tick(dt,s){
 if(!on||!air||!filter)return;
 const f=s.tool===1?380:s.tool===2?2380:s.tool===3?3700:1050;
 filter.frequency.setTargetAtTime(f*(.81+.24*s.motion),ac.currentTime,.01);
 const g=(s.held&&s.phase==='play')?(.012+.073*s.motion)*(s.contact?1:.4):0;
 shift(air,g,.028);
}
root.MoonAudio={enable:k=>{muted=!k;if(muted)suspend()},unlock,suspend,event,tick}
})(globalThis);
