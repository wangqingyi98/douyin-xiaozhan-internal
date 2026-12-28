(function(root){
'use strict';
let ac,master,tracks,muted=false,bus,running=false,buffer,job,blip,active=[],restart=true,stopped=false;
function link(input,to){input.connect(to);return input}
function gain(to,v=1){const g=link(ac.createGain(),to);g.gain.value=v;return g}
function change(g,v,t=.015){const u=ac.currentTime;g.gain.cancelScheduledValues(u);g.gain.setTargetAtTime(v,u,t)}
function click(a,b,v=.045,len=.1,offset=0,wave='sine'){
 if(!ac||muted||!running)return;
 const u=ac.currentTime+offset;const g=gain(master,0);
 const o=link(ac.createOscillator(),g);o.type=wave;o.frequency.setValueAtTime(a,u);
 o.frequency.exponentialRampToValueAtTime(b,u+len);
 g.gain.setValueAtTime(.0001,u);g.gain.exponentialRampToValueAtTime(v,u+.009);
 g.gain.exponentialRampToValueAtTime(.0001,u+len+.025);
 o.start(u);o.stop(u+len+.035);o.onended=()=>{o.disconnect();g.disconnect()}
}
function unlock(){
 if(muted)return;
 try{
 if(!ac){
  ac=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});
  master=gain(ac.destination,.83);bus=gain(master,.84);
  tracks=[0,1].map(()=>gain(bus));blip=[0,1].map(i=>{
   const volume=gain(master,0),o=link(ac.createOscillator(),volume);o.frequency.value=i?991:804;o.start();
   return volume
  });
  const b=atob(BLEEP_MP3),bytes=new Uint8Array(b.length);
  for(let i=0;i<b.length;i++)bytes[i]=b.charCodeAt(i);
  job=ac.decodeAudioData(bytes.buffer).then(track=>{buffer=track;restart=true}).catch(()=>{job=null})
 }
 if(ac.state==='suspended'||ac.state==='interrupted')ac.resume()?.catch(()=>{});
 if(!running){running=true;restart=true;change(master,.83,.006)}
 }catch{}
}
function halt(){
 if(!ac)return;
 for(const a of active){try{a.source.stop()}catch{}}
 active=[];
}
function suspend(){
 if(!ac||!master)return;
 change(master,0,.008);halt();running=false;restart=true;
 for(let i=0;i<2;i++)change(blip[i],0,.002)
}
function route(i,down){
 if(!running||muted||!ac||!tracks)return;
 change(tracks[i],down?0:1,.004);
 change(blip[i],down?.096:0,.006)
}
function on(name,lane=0){
 if(!running||muted||!ac)return;
 try{
  switch(name){
  case 'begin':halt();restart=true;for(let i of [0,1])route(i,false);click(350,640,.135,.12);click(800,996,.095,.11,.094);break;
  case 'cut':route(lane,true);click(260,79,.082,.061,0,'triangle');break;
  case 'open':route(lane,false);click(193,293,.065,.056,0,'triangle');break;
  case 'flip':click(398,850,.075,.094);click(752,1023,.043,.07,.09);break;
  case 'ok':click(lane?824:659,lane?988:831,.038,.105);break;
  case 'oops':click(298,135,.08,.181,.0,'triangle');break;
  case 'reset':halt();restart=true;for(let i of [0,1])route(i,false);click(240,400,.072,.085);break;
  case 'win':case 'lose':
   halt();for(let i of [0,1])route(i,false);
   (name==='win'?[440,554,659,880,1109]:[392,330,247]).forEach((v,i)=>{
    click(v,name==='win'?v*1.01:v*.94,.122,.39,.114*i);
    click(v*2,v*1.99,.035,.36,.114*i)
   });break;
  case 'tap':click(600,812,.08,.095);break;
  }
 }catch{}
}
function sync(dt,s){
 if(!running||muted||!buffer||s.phase!=='play')return;
 try{
  if(restart){
   halt();for(let i=0;i<2;i++)route(i,s.buttons[i]);restart=false;
  }
  const u=ac.currentTime;
  // Each clip is independently clocked. Resuming midway never replays a cut line.
  for(let i=active.length-1;i>=0;i--){
   const a=active[i];
   if(a.q.over||Math.abs(a.begins-u-(a.q.at-s.elapsed))>.115){
    try{a.source.stop()}catch{}active.splice(i,1)
   }
  }
  for(const q of s.track){
   if(q.over||q.at>s.elapsed+.097||q.end<=s.elapsed+.01||active.some(a=>a.q===q))continue;
   const offset=Math.max(0,s.elapsed-q.at)*q.pitch,begins=u+q.at-s.elapsed;
   const src=link(ac.createBufferSource(),tracks[q.lane]);src.buffer=buffer;src.playbackRate.value=q.pitch;
   src.start(Math.max(u,begins),q.offset+offset,Math.max(0,q.len-offset));
   src.onended=()=>src.disconnect();
   active.push({q,source:src,begins})
  }
 }catch{}
}
root.WeddingMixer={enable:v=>{muted=!v;if(muted)suspend()},unlock,suspend,tick:sync,event:on,decoded:()=>!!buffer};
})(globalThis);
