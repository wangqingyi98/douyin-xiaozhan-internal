// All sources are bundled 44.1 kHz MP3 files. No oscillators or synthesized PCM at runtime.
let context;
function audioContext(){
 try{if(!context)context=dy.getAudioContext?.()}catch{}
 return context
}
const clamp=x=>Math.max(0,Math.min(1,x));
export function createAudioBank(files,isMuted){
 const ac=audioContext(),loops=new Map(),voices=new Map(),data=new Map(),last=new Map(),playing=new Set();
 let quiet=false,gone=false;
 const audible=()=>!gone&&!quiet&&!isMuted();
 const pool=Object.keys(files).sort((a,b)=>Number(b==='talk')-Number(a==='talk'));
 const pending=new Map();
 function preload(name){
  if(!ac||gone||data.has(name)||!files[name])return Promise.resolve();
  if(pending.has(name))return pending.get(name);
  const job=Promise.resolve().then(()=>fetch(files[name])).then(r=>r.arrayBuffer()).then(bytes=>ac.decodeAudioData(bytes)).then(buffer=>{
   if(!gone&&buffer)data.set(name,buffer)
  }).catch(()=>{}).finally(()=>pending.delete(name));
  pending.set(name,job);return job
 }
 function fill(){if(pool.length&&!gone)preload(pool.shift()).then(fill)}
 for(let i=0;i<3;i++)fill();
 function release(a,stop=true){
  if(!a||a.done)return;a.done=true;playing.delete(a);
  if(a.node){
   if(stop)try{a.node.stop()}catch{}
   try{a.node.disconnect();a.gain.disconnect()}catch{}
  }else{
   try{a.inner.stop();a.inner.destroy()}catch{}
  }
 }
 function change(a,v,k=1){
  if(!a||a.done)return;const volume=clamp(v||0),rate=Math.min(2,Math.max(.42,k||1));
  try{
   if(a.gain){
    if(Math.abs(volume-a.volume)>.001||(!volume&&a.volume)){
     a.gain.gain.value=volume;
     a.volume=volume
    }
    if(Math.abs(rate-a.rate)>.005){a.node.playbackRate.value=rate;a.rate=rate}
   }else if(Math.abs(volume-a.volume)>.004||(!volume&&a.volume)){a.inner.volume=volume;a.volume=volume}
  }catch{}
 }
 function send(name,v,k,repeat=false,start=0,len=0){
  if(!audible()||!files[name])return null;
  let a;
  if(data.has(name)){
   try{
    const node=ac.createBufferSource(),gain=ac.createGain();
    node.buffer=data.get(name);node.loop=repeat;node.playbackRate.value=k;gain.gain.value=clamp(v);
    node.connect(gain);gain.connect(ac.destination);
    a={node,gain,volume:v,rate:k};node.onended=()=>release(a,false);
    if(len>0)node.start(0,start,len);else node.start(0,start);
    playing.add(a);return a
   }catch{if(a)release(a)}
  }
  try{
   const inner=dy.createInnerAudioContext();a={inner,volume:v,rate:k};
   inner.loop=repeat;inner.volume=clamp(v);inner.autoplay=false;
   inner.onError(()=>release(a));inner.onEnded(()=>release(a,false));
   inner.src=files[name];playing.add(a);
   if(start>0)inner.seek(start);
   inner.play();return a
  }catch{if(a)release(a);return null}
 }
 function fx(name,v=1,k=1){
  if(!audible()||!files[name]||v<=0)return;
  const now=performance.now(),prior=last.get(name);
  if(prior&&now-prior<52)return;
  if(playing.size>=10&&!['win','lose','start','caught','block'].includes(name))return;
  last.set(name,now);send(name,clamp(v),k)
 }
 function loop(name,v,k=1){
  const a=loops.get(name);
  if(!audible()||!files[name])return;
  if(a&&!a.done){change(a,v,k);return}
  if(v>.001){const x=send(name,v,k,true);if(x)loops.set(name,x)}
 }
 function speak(s){
  if(!audible()||s.phase!=='play'){for(const a of voices.values())release(a);voices.clear();return}
  for(let lane=0;lane<2;lane++){
   const a=voices.get(lane),q=s.track.find(z=>z.lane===lane&&z.started&&!z.over&&z.end>s.elapsed);
   if(a&&a.q!==q){release(a);voices.delete(lane)}
   if(!q)continue;
   const v=s.buttons[lane]?0:.6972;
   if(a&&a.q===q){change(a,v,q.pitch);continue}
   const delta=Math.max(0,s.elapsed-q.at)*q.pitch;
   const h=send('talk',v,q.pitch,false,q.offset+delta,Math.max(.001,q.len-delta));
   if(h){h.q=q;voices.set(lane,h)}
  }
 }
 function stop(){for(const a of playing)release(a);loops.clear();voices.clear();last.clear()}
 return {fx,loop,speak,stop,suspend(){quiet=true;stop()},resume(){quiet=false},dispose(){gone=true;stop();data.clear()}}
}

