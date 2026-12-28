'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const assert=require('node:assert/strict'),{pilot}=require('./model.cjs');
const out=path.resolve(process.argv[2]||'wedding-live'),file=path.resolve(process.env.WEDDING_FILE||path.join(__dirname,'../dist/index.html'));
const [width,height]=(process.env.WEDDING_VIEWPORT||'390x844').split('x').map(Number);
const M={rounds:[],errors:[],network:[],width,height,hash:require('crypto').createHash('sha256').update(fs.readFileSync(file)).digest('hex')};
fs.mkdirSync(out,{recursive:true});
async function main(){
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{
 const p=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:2,offline:true});
 p.setDefaultTimeout(8000);
 await p.addInitScript(()=>{
  window.__weddingObserver=o=>window.watch=o;window.log={};
  window.signal={spoken:0,highest:0,lanes:[]};
  const Native=window.AudioContext;
  window.AudioContext=class extends Native{
   constructor(opts){super(opts);window.mixer=this}
   createGain(){
    const g=super.createGain(),index=signal.lanes.length;signal.lanes.push(g);
    if(index===0){window.probe=this.createAnalyser();probe.fftSize=1024;g.connect(probe)}
    return g
   }
   createBufferSource(){
    const a=super.createBufferSource(),start=a.start.bind(a);
    a.start=(...args)=>{signal.spoken++;return start(...args)};return a
   }
  };
  window.sample=()=>{if(!window.probe)return 0;const f=new Float32Array(probe.fftSize);probe.getFloatTimeDomainData(f);const peak=Math.max(...f.map(x=>Math.abs(x)));signal.highest=Math.max(peak,signal.highest);return peak};
  for(const type of ['touchstart','touchmove','touchend','pointerdown','pointermove','pointerup'])addEventListener(type,e=>{if(e.isTrusted)log[type]=(log[type]||0)+1},{capture:true,passive:true});
 });
 await p.addInitScript({content:'window.pilot='+pilot.toString()});
 p.on('pageerror',e=>M.errors.push(String(e)));
 p.on('request',r=>{if(/^https?:/.test(r.url()))M.network.push(r.url())});
 const ready=()=>p.waitForFunction(()=>window.watch?.s.phase==='ready'&&watch.s.time>.075&&!watch.mode());
 const shot=name=>p.screenshot({path:path.join(out,name+'.png'),scale:'css'});
 const tap=s=>p.locator(s).tap();
 const store=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wedding-bleep.v1')));
 const read=()=>p.evaluate(()=>{let s=watch.s;return {id:s.level,phase:s.phase,elapsed:s.elapsed,lane:pilot(s,.028).findIndex(Boolean),stars:s.stars,grade:s.ratio}});
 await p.goto(pathToFileURL(file).href);await ready();await shot('opening');
 const cdp=await p.context().newCDPSession(p),r=await p.locator('#play').boundingBox();
 const touch=(type,x)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{id:1,x:r.x+r.width*x/420,y:r.y+r.height*.81,radiusX:4,radiusY:4}]:[]});
 await tap('#mute');assert((await store()).muted);await tap('#mute');assert(!(await store()).muted);
 await p.touchscreen.tap(width/2,height*.5);await tap('#pause');let e=await read();await p.waitForTimeout(230);assert.equal((await read()).elapsed,e.elapsed);await tap('#resume');
 await p.locator('#advance').waitFor({state:'visible'});assert.equal((await read()).phase,'lose');await shot('out');await tap('#advance');await ready();
 for(let n of [1,7,13,19,25,31,36]){
  if(n!==1){
   await tap('#choose');await tap('[data-chapter="'+Math.floor((n-1)/6)+'"]');await tap('[data-level="'+n+'"]');await ready();
  }
  await shot('ready'+n);
  let cur=-1,s;
  await touch('touchStart',210);await touch('touchEnd');
  await p.waitForFunction(()=>watch.s.phase==='play'&&watch.decoded());
  const t=Date.now();let photo=false,checked=false;
  while((s=await read()).phase==='play'){
   if(s.lane!==cur){
    if(s.lane>=0)await touch(cur<0?'touchStart':'touchMove',s.lane===1?316:105);
    else await touch('touchEnd');
    cur=s.lane
   }
   await p.evaluate(()=>sample());
   if(!photo&&cur>=0){
    if(n===1||n===25||n===36){await shot('playing'+n)}
    photo=true
   }else if(cur>=0&&!checked&&n===25){
    const a=await p.evaluate(()=>[signal.lanes[2].gain.value,signal.lanes[3].gain.value]);
    if(a[cur]<.02&&a[1-cur]>.98){M.independentChannels=a;checked=true}
   }
   assert(Date.now()-t<55000,'timeout '+n);
   await p.waitForTimeout(33)
  }
  if(cur>=0)await touch('touchEnd');await p.locator('#advance').waitFor({state:'visible'});
  console.log(n,s.phase,s.stars);assert.equal(s.phase,'win');assert.equal(s.id,n);assert.equal((await store()).best[n-1],s.stars);
  M.rounds.push(s);if(n===36)await shot('win')
 }
 M.events=await p.evaluate(()=>log);assert(M.events.pointerdown>20);M.audio=await p.evaluate(()=>[signal.spoken,signal.highest]);assert(M.audio[0]>=50&&M.audio[1]>.015&&M.audio[1]<1,'invalid signal '+M.audio);assert(M.independentChannels);
 await tap('#mute');await p.waitForTimeout(250);assert(await p.evaluate(()=>sample())<.001);
 const held=await store();await p.reload();await ready();assert.deepEqual(await store(),held);
 assert.deepEqual(M.network,[]);assert.deepEqual(M.errors,[]);
 fs.writeFileSync(path.join(out,'touch.json'),JSON.stringify(M,null,2));console.log(M.events);
 }finally{await b.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
