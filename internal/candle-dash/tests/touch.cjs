'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const assert=require('node:assert/strict'),{route}=require('./model.cjs');
const out=path.resolve(process.argv[2]||'wish-live'),file=path.resolve(process.env.WISH_FILE||path.join(__dirname,'../dist/index.html'));
const [width,height]=(process.env.WISH_VIEWPORT||'390x844').split('x').map(Number);
const M={rounds:[],errors:[],network:[],width,height,hash:require('crypto').createHash('sha256').update(fs.readFileSync(file)).digest('hex')};
fs.mkdirSync(out,{recursive:true});
async function main(){
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{
 const p=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:2,offline:true});
 p.setDefaultTimeout(8000);
 await p.addInitScript(()=>{
  window.__wishObserver=o=>window.watch=o;window.log={};
  for(const type of ['touchstart','touchmove','touchend','pointerdown','pointermove','pointerup'])addEventListener(type,e=>{if(e.isTrusted)log[type]=(log[type]||0)+1},{capture:true,passive:true});
 });
 await p.addInitScript({content:'window.route='+route.toString()});
 p.on('pageerror',e=>M.errors.push(String(e)));
 p.on('request',r=>{if(/^https?:/.test(r.url()))M.network.push(r.url())});
 const ready=()=>p.waitForFunction(()=>window.watch?.s.phase==='ready'&&watch.s.time>.075&&!watch.mode());
 const shot=name=>p.screenshot({path:path.join(out,name+'.png'),scale:'css'});
 const tap=s=>p.locator(s).tap();
 const store=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wish36.v1')));
 const read=()=>p.evaluate(()=>{let s=watch.s;return {id:s.level,phase:s.phase,elapsed:s.elapsed,x:route(s),lit:s.lit,stars:s.stars,beaten:s.saves}});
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
  let cur=210,s;
  await touch('touchStart',cur);
  await p.waitForFunction(()=>watch.s.down&&watch.s.phase==='play');
  const t=Date.now();
  while((s=await read()).phase==='play'){
   if(s.x!==cur){cur=s.x;await touch('touchMove',cur)}
   assert(Date.now()-t<55000,'timeout '+n);
   await p.waitForTimeout(33)
  }
  await touch('touchEnd');await p.locator('#advance').waitFor({state:'visible'});
  console.log(n,s.phase,s.stars);assert.equal(s.phase,'win');assert.equal(s.id,n);assert.equal((await store()).best[n-1],s.stars);
  M.rounds.push(s);if(n===36)await shot('win')
 }
 M.events=await p.evaluate(()=>log);assert(M.events.touchmove>10&&M.events.pointerdown>10);
 const held=await store();await p.reload();await ready();assert.deepEqual(await store(),held);
 assert.deepEqual(M.network,[]);assert.deepEqual(M.errors,[]);
 fs.writeFileSync(path.join(out,'touch.json'),JSON.stringify(M,null,2));console.log(M.events);
 }finally{await b.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
