'use strict';
// Offline browser, controlled clock. No direct write to the save data or restoration model.
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright'),assert=require('node:assert/strict');
const {plan}=require('./model.cjs');
const out=path.resolve(process.argv[2]||'moon-run'),file=path.resolve(process.env.MOON_FILE||path.join(__dirname,'../dist/index.html'));
fs.mkdirSync(out,{recursive:true});
function install(){
 window.__moonObserver=x=>window.watch=x;
 let id=0,ms=50;const frames=new Map();
 window.requestAnimationFrame=f=>(frames.set(++id,f),id);
 window.cancelAnimationFrame=id=>frames.delete(id);
 window.step=(dt=50)=>{ms+=dt;const a=[...frames.values()];frames.clear();for(let fn of a)fn(ms)};
 window.draw=()=>{
  const {s,layout}=watch,G=layout(),c=document.getElementById('play'),b=c.getBoundingClientRect();
  const label=s.tool,course=s.level;
  function send(kind,x,y){
   const u=Math.cos(s.spin),v=Math.sin(s.spin),X=210+(u*x-v*y)*G.scale,Y=G.cy+(v*x+u*y)*G.scale;
   c.dispatchEvent(new PointerEvent('pointer'+kind,{bubbles:true,cancelable:true,pointerId:51,isPrimary:true,pointerType:'touch',button:0,buttons:kind==='up'?0:1,clientX:b.left+X*b.width/420,clientY:b.top+Y*b.height/G.H}))
  }
  step();let j=0;
  for(let points of plan(s)){
   if(s.phase==='turn'||s.phase==='win')break;
   send('down',...points[0]);
   for(let i=1;i<points.length&&s.phase!=='turn';i++){
    send('move',...points[i]);if(++j%7===0)step()
   }
   send('up',...points.at(-1));step()
  }
  for(let k=0;k<15;k++)step();
  return {phase:s.phase,tool:s.tool,progress:s.progress,level:s.level,stars:s.stars,score:s.grade,ink:s.ink,sky:s.sky}
 }
}
async function main(){
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{
 const p=await b.newPage({viewport:{width:360,height:736},deviceScaleFactor:1,offline:true,isMobile:true,hasTouch:true,acceptDownloads:true});
 const failures=[],network=[],runs=[];
 p.on('pageerror',e=>failures.push(e.message));p.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url())});
 p.setDefaultTimeout(12000);
 await p.addInitScript(install);await p.addInitScript({content:'window.plan='+plan.toString()});
 const shot=n=>p.screenshot({path:path.join(out,n+'.png'),scale:'css'});
 const ready=()=>p.waitForFunction(()=>window.watch,null,{polling:15});
 async function tap(selector){
  const r=await p.locator(selector).boundingBox();assert(r&&r.width,selector);
  await p.touchscreen.tap(r.x+r.width/2,r.y+r.height/2);await p.evaluate(()=>step())
 }
 async function postcard(name){
  await tap('#print');await p.locator('#canvasArt').evaluate(el=>el.decode());
  const measure=await p.locator('#canvasArt').evaluate(el=>[el.naturalWidth,el.naturalHeight]);assert.deepEqual(measure,[1080,1620]);
  await shot('preview-'+name);
  const login=p.waitForEvent('download');await tap('#download');const d=await login;
  const to=path.join(out,'card-'+name+'.png');await d.saveAs(to);
  const raw=fs.readFileSync(to);assert(raw.length>180000);assert.equal(raw.readUInt32BE(16),1080);
  assert.equal(raw.readUInt32BE(20),1620);await tap('#hideCard');
  return require('crypto').createHash('sha256').update(raw).digest('hex')
 }
 await p.goto(pathToFileURL(file).href);await ready();await tap('#mute');await shot('opening');
 let card;
 for(let n=1;n<=36;n++){
  let last;
  for(let k=0;k<7;k++){
   last=await p.evaluate(()=>draw());assert.equal(last.level,n);
   if(last.phase==='win')break;
   if(n===1||n===25||n===36)await shot('level'+n+'-tool'+last.tool)
  }
  assert.equal(last.phase,'win',JSON.stringify(last));assert.equal(last.stars,3,JSON.stringify(last));runs.push(last);
  if(n%6===0){console.log(n,last.score,last.stars);await shot('win'+n)}
  if(n===1||n===36){if(n===36){await tap('#sky');await tap('#ink')}card=await postcard(n)}
  await tap('#advance')
 }
 const total=await p.locator('#total').innerText();assert(total.includes('36/36'));await shot('album');
 await p.reload();await ready();await tap('#choose');await tap('[data-chapter="5"]');await tap('#album');await tap('[data-level="36"]');
 await p.evaluate(()=>{for(let i=0;i<7;i++)step()});
 assert.equal(await p.evaluate(()=>watch.s.phase),'win');assert.equal(await postcard('restore'),card);
 assert.deepEqual(failures,[]);assert.deepEqual(network,[]);
 const result={hash:require('crypto').createHash('sha256').update(fs.readFileSync(file)).digest('hex'),total,card,failures,network,runs};
 console.log(total,result.hash);fs.writeFileSync(path.join(out,'journey.json'),JSON.stringify(result,null,2))
 }finally{await b.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
