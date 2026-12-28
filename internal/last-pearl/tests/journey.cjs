/* Offline Chrome journey: control timestamps and dispatch normal pointer paths
 * without assigning to the physics model or editing the stored score. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright'),assert=require('node:assert/strict');
const {aim,best}=require('./model.cjs');
const out=path.resolve(process.argv[2]||'pearl-run'),file=process.env.PEARL_FILE||path.join(__dirname,'../dist/index.html');
fs.mkdirSync(out,{recursive:true});const url=pathToFileURL(path.resolve(file)).href;
const gl=process.argv.includes('--gl');
function install(){
 window.__pearlObserver=o=>window.watch=o;
 let id=0,ms=125;const frames=new Map();
 window.requestAnimationFrame=f=>(frames.set(++id,f),id);
 window.cancelAnimationFrame=id=>frames.delete(id);
 window.step=(dt=50)=>{
  ms+=dt;const batch=[...frames.values()];frames.clear();for(let f of batch)f(ms)
 };
 window.runPart=(info)=>{
  const {s,layout}=watch,G=layout(),c=document.getElementById('play'),b=c.getBoundingClientRect();
  function fire(type,x,y){
   c.dispatchEvent(new PointerEvent('pointer'+type,{bubbles:true,cancelable:true,pointerType:'touch',pointerId:163,isPrimary:true,button:0,buttons:type==='up'?0:1,clientX:b.left+(210+G.scale*x)*b.width/420,clientY:b.top+(G.cy+G.scale*y)*b.height/G.H}))
  }
  if(s.phase==='ready'){
   step();fire('down',...bot(s,info.variant))
  }
  for(let n=0;n<info.frames&&s.phase==='play';n++){
   fire('move',...bot(s,info.variant));step()
  }
  if(s.phase!=='play'){fire('up',0,0);for(let i=0;i<18;i++)step()}
  return {level:s.level,phase:s.phase,stars:s.stars,blocks:s.blocks,time:s.elapsed,rim:!!s.rim,mode:watch.renderer(),name:s.L.name};
 }
}
async function main(){
 const b=await chromium.launch({channel:'chrome',headless:true,args:gl?[]:['--disable-webgl']});
 const failures=[],external=[],runs=[];
 try{
 const p=await b.newPage({viewport:{width:360,height:736},deviceScaleFactor:1,isMobile:true,hasTouch:true,offline:true});
 p.on('pageerror',e=>failures.push(e.message));p.on('request',r=>{if(/^https?:/.test(r.url()))external.push(r.url())});
 p.setDefaultTimeout(9000);
 await p.addInitScript(install);
 await p.addInitScript({content:'window.bot='+aim.toString()});
 const shot=name=>p.screenshot({path:path.join(out,name+'.png')});
 const ready=()=>p.waitForFunction(()=>window.watch,null,{polling:22});
 const click=async selector=>{const r=await p.locator(selector).boundingBox();assert(r&&r.width,selector);await p.touchscreen.tap(r.x+r.width/2,r.y+r.height/2)};
 await p.goto(url);await ready();await click('#mute');await p.evaluate(()=>step());await shot('start');
 for(let n=1;n<=36;n++){
  assert.equal(await p.evaluate(()=>watch.s.level),n);
  let last;
  const ideal=best(n,{fps:20,idle:0}).variant;
  for(const variant of [ideal,0,1,2,3,4,7,9,10,11]){
   let stage=0;
   for(let guard=0;guard<20;guard++){
    last=await p.evaluate(info=>runPart(info),{variant,frames:42});
    if(last.phase!=='play')break;
    if([1,7,13,19,25,31,36].includes(n)&&stage++===0)await shot('stage'+n);
    if(n===36&&last.rim&&stage===7)await shot('rim')
   }
   if(last.phase==='win')break;
   await click('#advance')
  }
  assert.equal(last.phase,'win',JSON.stringify(last));runs.push(last);
  if(n%6===0){console.log('done',n,last.mode,last.stars);await shot('win'+n)}
  await click('#advance')
 }
 const total=await p.locator('#total').innerText();assert(total.includes('36/36'));await shot('ledger');
 await click('#tabs [data-chapter="1"]');await click('[data-level="8"]');await p.reload();await ready();
 assert.equal(await p.evaluate(()=>watch.s.level),8);
 await click('#choose');assert.equal(await p.locator('#total').innerText(),total);
 assert.deepEqual(failures,[]);assert.deepEqual(external,[]);
 const res={sha256:require('crypto').createHash('sha256').update(fs.readFileSync(file)).digest('hex'),total,failures,external,runs};
 console.log(total,res.sha256);fs.writeFileSync(path.join(out,'journey.json'),JSON.stringify(res,null,2));
 }finally{await b.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
