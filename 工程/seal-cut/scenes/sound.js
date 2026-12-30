// All sources are bundled 44.1 kHz MP3 files. No oscillators or synthesized PCM at runtime.
let context;
function audioContext(){
 try{if(!context)context=dy.getAudioContext?.()}catch{}
 return context
}
const clamp=x=>Math.max(0,Math.min(1,x));
export function createAudioBank(files,isMuted){
 const ac=audioContext(),data=new Map(),last=new Map(),playing=new Set();
 let quiet=false,gone=false;
 const audible=()=>!gone&&!quiet&&!isMuted();
 const pool=Object.keys(files);
 const pending=new Map();
 function preload(name){
  if(!ac||gone||data.has(name)||!files[name])return Promise.resolve();
  if(pending.has(name))return pending.get(name);
  const job=Promise.resolve().then(()=>fetch(files[name])).then(r=>r.arrayBuffer()).then(bytes=>ac.decodeAudioData(bytes)).then(buffer=>{
   if(!gone&&buffer)data.set(name,buffer)
  }).catch(err=>console.warn("音效读取失败",name,err)).finally(()=>pending.delete(name));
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
 function stop(){for(const a of playing)release(a);last.clear()}
 return {fx,stop,suspend(){quiet=true;stop()},resume(){quiet=false},dispose(){gone=true;stop();data.clear()}}
}
