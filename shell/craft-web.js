(function(){
 'use strict';
 const {wide,meta,pics,clips,space}=@@WEB@@;
 const W=wide?960:420,H=wide?540:760,key='indie-play.'+space+'.'+meta.id+'.v1';
 const surface=(w,h)=>{const q=document.createElement('canvas');q.width=w;q.height=h;return q};
 const fallback=()=>({p:{level:1,best:Array(36).fill(0)},mute:false});
 const book=fallback();
 try{
  const b=JSON.parse(localStorage.getItem(key));
  if(b?.p&&Array.isArray(b.p.best)&&b.p.best.length===36){
   book.p.level=Math.max(1,Math.min(36,b.p.level|0));
   book.p.best=b.p.best.map(x=>Math.max(0,Math.min(3,x|0)));book.mute=!!b.mute
  }
 }catch{}
 function save(){try{localStorage.setItem(key,JSON.stringify(book))}catch{}}
 const canvas=document.querySelector('canvas'),wait=document.getElementById('wait'),bg=document.getElementById('light');
 let stage,rot=false,scale=1,prev=-1,screenFrame=null,active=true,ac=null,ctx,soundData={},voices=new Set(),last={};
 const images={},fingers=new Set();

 function printWork(level,stars){
  try{
   const w=wide?1728:920,h=wide?1090:1432,print=surface(w,h),g=print.getContext('2d'),[top,middle,accent,ink,cream]=meta.colors;
   const inset=wide?40:38,sw=w-inset*2,dy=wide?118:143,dh=wide?831:1108;
   const picY=wide?59:153,srcH=W*dh/sw;
   let wash=g.createLinearGradient(0,0,w,h);wash.addColorStop(0,cream);wash.addColorStop(1,'#f4ead4');
   g.fillStyle=wash;g.fillRect(0,0,w,h);
   function write(text,x,y,size,color,maxWidth,align='left',family='PlayBody'){
    g.textAlign=align;g.textBaseline='middle';g.font='700 '+size+'px '+family+',system-ui,sans-serif';g.fillStyle=color;g.fillText(text,x,y,maxWidth)
   }
   g.drawImage(canvas,0,picY/H*canvas.height,canvas.width,(srcH/H)*canvas.height,inset,dy,sw,dh);
   g.strokeStyle=ink+'aa';g.lineWidth=1.5;g.strokeRect(inset-7,dy-7,sw+14,dh+14);
   write(meta.title,inset,dy*.49,wide?53:56,ink,w*.65,'left','PlayFace');
   write('第 '+String(level).padStart(2,'0')+' 关',w-inset,dy*.49,wide?35:32,ink,230,'right');
   let y=dy+dh+(h-dy-dh)*.51;
   write(meta.chapters[(level-1)/6|0]+'   /   '+meta.levels[level-1],inset,y,38,ink,sw*.62);
   for(let i=0;i<3;i++){
    let x=w-inset-26-(2-i)*58;
    g.beginPath();for(let j=0;j<10;j++){let a=j*Math.PI*.2-Math.PI/2,r=j%2?11:24;g[j?'lineTo':'moveTo'](x+Math.cos(a)*r,y+Math.sin(a)*r)}
    g.closePath();g.fillStyle=i<stars?'#b5711d':'#d1c7b1';g.fill()
   }
   const name=meta.title+'-'+String(level).padStart(2,'0')+'-'+meta.levels[level-1]+'.png';
   const download=href=>{const a=document.createElement('a');a.href=href;a.download=name;document.body.append(a);a.click();a.remove()};
   if(print.toBlob){
    print.toBlob(blob=>{
     if(!blob){download(print.toDataURL('image/png'));return}
     const link=URL.createObjectURL(blob);download(link);setTimeout(()=>URL.revokeObjectURL(link),45000)
    },'image/png')
   }else download(print.toDataURL('image/png'));
   return true
  }catch(e){return false}
 }
 function readyAudio(){
  if(book.mute&&ac)return;
  if(ac){if(ac.state==='suspended')ac.resume().catch(()=>{});return}
  const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
  try{
   ac=new C({latencyHint:'interactive'});
   if(ac.state==='suspended')ac.resume().catch(()=>{});
   for(const [key,data] of Object.entries(clips)){
    const a=Uint8Array.from(atob(data),x=>x.charCodeAt(0));
    soundData[key]=ac.decodeAudioData(a.buffer).catch(()=>null)
   }
  }catch{}
 }
 let epoch=0;
 function stop(){
  epoch++;for(const v of voices){try{v.stop()}catch{}}
  voices.clear();last={}
 }
 function connect(n,gain,v){
  gain.gain.value=Math.max(.0001,Math.min(.96,v));n.connect(gain);gain.connect(ac.destination);
  voices.add(n);n.onended=()=>{voices.delete(n);try{n.disconnect();gain.disconnect()}catch{}}
 }
 function sfx(name,v=1,k=1){
  if(!ac||!active||book.mute||!soundData[name]||v<=0)return;
  const t=performance.now(),mark=epoch;if(t-(last[name]??-1000)<(name==='hat'?24:40))return;last[name]=t;
  soundData[name].then(data=>{
   if(!data||epoch!==mark||!active||book.mute||voices.size>=18)return;
   const player=ac.createBufferSource();player.buffer=data;player.playbackRate.value=Math.max(.34,Math.min(2.6,k));
   connect(player,ac.createGain(),v*.88);player.start()
  }).catch(()=>{})
 }
 function note(hz,seconds=.14,v=.5,type='sine'){
  if(!ac||book.mute||!active||v<=0||voices.size>14)return;
  try{
   const n=ac.createOscillator(),g=ac.createGain(),time=ac.currentTime,len=Math.max(.035,seconds);
   n.type=type;n.frequency.value=Math.max(32,Math.min(hz,7900));
   connect(n,g,.0001);g.gain.setValueAtTime(.0001,time);
   g.gain.exponentialRampToValueAtTime(Math.max(.001,.32*v),time+.006);
   g.gain.exponentialRampToValueAtTime(.0001,time+len);n.start();n.stop(time+len+.004)
  }catch{}
 }
 let haptic=-1e4;
 function buzz(){
  const t=performance.now();
  if(t-haptic>95&&navigator.maxTouchPoints>0){haptic=t;try{navigator.vibrate?.(10)}catch{}}
 }
 function fit(){
  let w=Math.max(1,innerWidth),h=Math.max(1,innerHeight);rot=wide&&w<h;
  const mult=Math.min((rot?h:w)/W,(rot?w:h)/H);
  const cw=mult*W,ch=mult*H;
  const dpr=Math.min(2.4,Math.max(1,window.devicePixelRatio||1));
  scale=Math.max(1,Math.min(wide?2:2.4,dpr*mult));
  const nw=Math.round(W*scale),nh=Math.round(H*scale);
  if(canvas.width!==nw)canvas.width=nw;
  if(canvas.height!==nh)canvas.height=nh;
  canvas.style.width=cw+'px';canvas.style.height=ch+'px';
  canvas.style.transform='translate(-50%,-50%)'+(rot?' rotate(90deg)':'');
  prev=-1;invalidate()
 }
 function render(t){
  screenFrame=null;if(!stage||!active)return;
  const dt=prev<0?0:Math.max(0,Math.min(.083,(t-prev)/1000));prev=t;
  ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
  ctx.save();const more=stage.draw(dt);ctx.restore();if(more)invalidate();else prev=-1
 }
 function invalidate(){if(stage&&active&&screenFrame===null)screenFrame=requestAnimationFrame(render)}
 function pointer(e){
  if(!active||!stage)return;
  if(e.cancelable)e.preventDefault();
  const k=e.pointerId??1,type=e.type.slice(7);
  if(type==='down'){
   readyAudio();fingers.add(k);
   try{canvas.setPointerCapture(k)}catch{}
  }else if(!fingers.has(k))return;
  if(type==='up'||type==='cancel')fingers.delete(k);
  const r=canvas.getBoundingClientRect(),u=(e.clientX-r.left)/r.width,v=(e.clientY-r.top)/r.height;
  stage.input(type,(rot?v:u)*W,(rot?1-u:v)*H,k);invalidate()
 }
 for(const name of ['down','up','move','cancel'])canvas.addEventListener('pointer'+name,pointer,{passive:false});
 canvas.addEventListener('lostpointercapture',e=>{
  if(fingers.delete(e.pointerId))stage?.input('cancel',0,0,e.pointerId);invalidate()
 });
 canvas.addEventListener('contextmenu',e=>e.preventDefault());
 for(const type of ['down','up'])window.addEventListener('key'+type,e=>{
  if(!stage||!active||e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;
  if(e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault();
  if(type==='down')readyAudio();stage.key(type,e.code);invalidate()
 });
 function visible(now){
  if(active===now)return;active=now;prev=-1;
  if(!active){
   if(screenFrame!==null)cancelAnimationFrame(screenFrame);screenFrame=null;
   fingers.clear();stage?.suspend();stop()
  }else{stage?.resume();invalidate()}
 }
 document.addEventListener('visibilitychange',()=>visible(!document.hidden));
 window.addEventListener('pagehide',()=>visible(false));window.addEventListener('pageshow',()=>visible(true));
 window.addEventListener('blur',()=>{if(fingers.size||wide)visible(false)});
 window.addEventListener('focus',()=>visible(!document.hidden));
 window.addEventListener('resize',fit);
 fit();ctx=canvas.getContext('2d',{alpha:false});
 const jobs=Object.entries(pics).map(([key,url])=>new Promise((resolve,reject)=>{
  const pic=new Image();
  pic.onload=()=>{images[key]=pic;if(key==='scene')bg.style.backgroundImage='url("'+url+'")';resolve()};
  pic.onerror=()=>reject(new Error('无法读取 '+key));pic.src=url
 }));
 if(document.fonts)jobs.push(...['PlayBody','PlayFace'].map(f=>document.fonts.load('700 20px '+f).catch(()=>null)));
 Promise.all(jobs).then(()=>{
  stage=createStage({ctx,W,H,images,dpr:scale,font:'PlayFace,PlayBody,sans-serif',sans:'PlayBody,system-ui,sans-serif',surface,sfx,note,save,stop,buzz,printWork,book,touch(){}},meta,createGame);
  if(new URLSearchParams(location.search).get('test')==='1')window.__gameView=()=>JSON.parse(JSON.stringify({...stage.inspect(),progress:book.p,mute:book.mute}));
  wait.remove();invalidate()
 }).catch(error=>{
  wait.querySelector('p').textContent='加载没有完成，点这里重试';
  wait.addEventListener('click',()=>location.reload(),{once:true});console.error(error)
 })
})();