'use strict';
// Real-time, trusted touchscreen paths with user-interface save / recall.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),{plan}=require('./model.cjs');
const file=path.resolve(process.env.MOON_FILE||path.join(__dirname,'../dist/index.html'));
const out=path.resolve(process.argv[2]||'moon-live');fs.mkdirSync(out,{recursive:true});
const [width,height]=(process.env.MOON_VIEWPORT||'390x844').split('x').map(Number);
const res={width,height,errors:[],network:[],runs:[],hash:require('crypto').createHash('sha256').update(fs.readFileSync(file)).digest('hex')};
async function main(){
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{
 const p=await b.newPage({viewport:{width,height},deviceScaleFactor:2,isMobile:true,hasTouch:true,offline:true});
 p.setDefaultTimeout(9000);
 p.on('pageerror',e=>res.errors.push(e.message));p.on('request',r=>{if(/^https?:/.test(r.url()))res.network.push(r.url())});
 await p.addInitScript(()=>{
  window.__moonObserver=x=>window.watch=x;window.moves=0;window.snd=0;
  window.addEventListener('touchmove',e=>{if(e.isTrusted)moves++},{passive:true});
  const Native=window.AudioContext;
  window.AudioContext=class extends Native{
   createGain(){const g=super.createGain();if(!window.probe){window.probe=this.createAnalyser();probe.fftSize=1024;g.connect(probe)}return g}
  }
 });
 await p.addInitScript({content:'window.plan='+plan.toString()});
 const shot=n=>p.screenshot({path:path.join(out,n+'.png'),scale:'css'}),tap=sel=>p.locator(sel).tap();
 const ready=()=>p.waitForFunction(()=>window.watch&&watch.s.phase==='ready'&&watch.s.time>.1);
 const read=()=>p.evaluate(()=>{
  const s=watch.s;
  if(window.probe){const a=new Float32Array(probe.fftSize);probe.getFloatTimeDomainData(a);window.snd=Math.max(snd,...a.map(Math.abs))}
  return {n:s.level,spin:s.spin,tool:s.tool,phase:s.phase,progress:s.progress,stars:s.stars,dist:s.distance,score:s.grade}
 });
 const cdp=await p.context().newCDPSession(p);
 await p.goto(pathToFileURL(file).href);await ready();await shot('opening');
 const G=await p.evaluate(()=>watch.layout()),r=await p.locator('#play').boundingBox();
 const touch=(type,x,y,a)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{id:1,radiusX:4,radiusY:4,
 x:r.x+r.width*(210+(Math.cos(a)*x-Math.sin(a)*y)*G.scale)/420,
 y:r.y+r.height*(G.cy+(Math.sin(a)*x+Math.cos(a)*y)*G.scale)/G.H}]});
 await tap('#pause');assert(!/undefined/.test(await p.locator('#pausedText').innerText()));await tap('#resume');await tap('#mute');await tap('#mute');
 for(const n of [1,7,13,22,25,31,36]){
  if(n!==1){
   await tap('#choose');await tap('[data-chapter="'+Math.floor((n-1)/6)+'"]');await tap('[data-level="'+n+'"]');await ready()
  }
  let s=await read();const timing=Date.now();
  for(let k=0;k<9&&s.phase!=='win';k++){
   const strokes=await p.evaluate(()=>plan(watch.s)),start=s.tool;
   for(let path of strokes){
    s=await read();
    if(s.phase==='turn'||s.phase==='win'||s.tool!==start)break;
    const pts=path.filter((q,i)=>i===0||i%2===0||i===path.length-1);
    await touch('touchStart',...pts[0],s.spin);
    for(let j=1;j<pts.length;j++){
     if(j%7===0){s=await read();if(s.phase==='turn'||s.phase==='win'||s.tool!==start)break}
     await touch('touchMove',...pts[j],s.spin)
    }
    await touch('touchEnd')
   }
   await p.waitForTimeout(540);s=await read();
   if(n===1||n===36)await shot('step'+n+'-'+k);
  }
  s=await read();assert.equal(s.phase,'win',JSON.stringify(s));assert.equal(s.n,n);
  assert.equal(s.stars,3);await p.locator('#print').waitFor();
  res.runs.push({...s,ms:Date.now()-timing});console.log(n,s.stars,s.score);
 }
 await tap('#sky');await tap('#ink');await tap('#print');await p.locator('#canvasArt').evaluate(img=>img.decode());
 const d=p.waitForEvent('download');await tap('#download');await (await d).saveAs(path.join(out,'postcard.png'));
 await tap('#hideCard');assert.equal((await read()).phase,'win');
 const m=await p.evaluate(()=>[moves,snd,JSON.parse(localStorage.getItem('moon-mender.v1')).best.filter(Boolean).length]);
 assert(m[0]>70&&m[1]>.001&&m[1]<1&&m[2]===7,JSON.stringify(m));
 res.moves=m[0];res.audio=m[1];assert.deepEqual(res.network,[]);assert.deepEqual(res.errors,[]);
 fs.writeFileSync(path.join(out,'touch.json'),JSON.stringify(res,null,2));console.log(m)
 }finally{await b.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
