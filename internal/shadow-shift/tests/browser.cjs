'use strict';
// Real browser time and native CDP touch input; no game controls are mocked.
// Observation gives the automation the same 2-D positions used in hit tests.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const {solve}=require('./model.cjs');
const url=pathToFileURL(path.join(__dirname,'../dist/index.html')).href;
const output=process.env.SHIFT_SHOTS;
if(output)fs.mkdirSync(output,{recursive:true});
let page,cdp;
const errors=[];
const tap=selector=>page.locator(selector).tap();
const snap=async(name,scale='css')=>{
 if(output)await page.screenshot({path:path.join(output,name+'.png'),scale})
};
async function open(b,disable=false){
 page=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true,isMobile:true});
 page.setDefaultTimeout(7000);cdp=await page.context().newCDPSession(page);
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',v=>{if(v.type()==='error')errors.push(v.text().slice(0,150))});
 page.on('request',r=>{if(/^https?:/i.test(r.url()))errors.push('external request')});
 await page.addInitScript(disable=>{
  if(disable){
   const original=HTMLCanvasElement.prototype.getContext;
   HTMLCanvasElement.prototype.getContext=function(type,...rest){return type==='webgl'?null:original.call(this,type,...rest)};
   Object.defineProperty(window,'localStorage',{get(){throw new Error('off')}})
  }
  for(const k of ['ShiftGame','ShiftScene'])Object.defineProperty(window,k,{configurable:true,set(mod){
   const create=mod.create;
   mod.create=(...args)=>{
    const q=create(...args);
    if(k==='ShiftGame')window.state=q.s;else window.hardware=q.hardware;
    return q
   };
   Object.defineProperty(window,k,{value:mod,configurable:true})
  }});
  const A=window.AudioContext;
  window.AudioContext=class extends A{
   createGain(){const g=super.createGain();if(!window.mixer){window.mixer=g;window.monitor=this.createAnalyser();g.connect(window.monitor)}return g}
  }
 },disable);
 const before=Date.now();await page.goto(url);await page.locator('#boot').waitFor({state:'hidden'});
 console.log('boot',Date.now()-before,'ms WebGL',await page.evaluate(()=>hardware));
 if(disable)assert.equal(await page.evaluate(()=>hardware),false)
}
const read=()=>page.evaluate(()=>({
 id:state.level,angle:state.angle,mask:state.mask,phase:state.phase,seat:state.seat,
 proof:state.evidence[0]?.spot,actor:state.actors[state.L.target].face,
 wrong:state.actors.find(a=>a.i!==state.L.target).face,lock:state.locked,
 stars:state.stars,hints:state.hints,mistakes:state.mistakes,time:state.seconds
}));
const stored=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('shadow-shift.v1')));
async function tapPoint(p){
 const info=await page.evaluate(()=>{
  const app=document.getElementById('app'),r=app.getBoundingClientRect();
  return {x:r.x,y:r.y,scale:r.width/420,top:parseFloat(app.style.getPropertyValue('--head'))}
 });
 const logicalHeight=await page.evaluate(()=>parseFloat(document.getElementById('app').style.height));
 const offset=Math.max(106,Math.min(249,(logicalHeight-436)*.5-16));
 await page.touchscreen.tap(info.x+p[0]*info.scale,info.y+(offset+p[1])*info.scale)
}
async function load(id){
 await tap('#choose');await page.locator('#progress button').nth(Math.floor((id-1)/6)).tap();await tap('[data-level="'+id+'"]');
 assert.equal((await read()).id,id)
}
async function move(u){
 const m=await page.locator('#track').boundingBox();
 const fire=(type,q)=>cdp.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints:q===null?[]:[{x:m.x+q*m.width,y:m.y+m.height/2,id:1,radiusX:3,radiusY:3,force:.92}]});
 const old=(await read()).angle;await fire('Start',old);
 for(let i=1;i<=5;i++)await fire('Move',old+(u-old)*i/5);
 await fire('End',null);
 const a=(await read()).angle;
 assert(Math.abs(a-u)<.025,'touch slider '+a+' vs '+u)
}
async function switches(mask){
 for(let bit=0;bit<2;bit++)if(((await read()).mask^mask)&(1<<bit))await tap('#light'+bit);
 assert.equal((await read()).mask,mask)
}
async function solvePage(id){
 const plan=solve(id).p;
 await switches(plan.light);
 if(id===1){
  await move(.33);await page.waitForFunction(()=>state.seat>.97);await snap('sunrise','device');
  await move(.43);await page.waitForFunction(()=>state.seat>.97);await snap('morning390');await snap('morningHi','device')
 }
 await move(plan.angle);
 const type=await page.evaluate(()=>state.L.task);
 if(type!=='circle'){
  await page.waitForFunction(()=>state.seat>.97&&state.evidence.length&&(state.L.task!=='exit'||state.exit>.91));
  await snap('case'+id);
  if(['shadow','link'].includes(type)){
   const proof=(await read()).proof;await tapPoint(proof)
  }
  if(type==='link'){await page.waitForFunction(()=>state.locked);assert((await read()).lock);await snap('locked'+id)}
  if(type!=='shadow')await tapPoint((await read()).actor)
 }
 await page.waitForFunction(()=>state.phase==='win');
 const state=await read();console.log('Solved',id,type,state.stars);
 assert.equal(state.stars,3);await page.waitForTimeout(135);await snap('solved'+id);
 await page.locator('#veil').waitFor({state:'visible'});
 assert.equal((await stored()).best[id-1],3)
}
async function fit(){
 const bad=await page.evaluate(()=>{
  const ids=['#choose','#pause','#retry','#sound','#ticket','#slider','#message','#clue','#name','#sheet'];
  return ids.filter(id=>{
   const r=document.querySelector(id).getBoundingClientRect();
   return r.width&&(r.x<-.2||r.y<-.2||r.right>innerWidth+.2||r.bottom>innerHeight+.2)
  })
 });assert.deepEqual(bad,[])
}
(async()=>{
 const browser=await chromium.launch({headless:true,channel:process.env.BROWSER_CHANNEL||'chrome',args:['--enable-unsafe-swiftshader']});
 try{
  await open(browser);await fit();await snap('opening390');await snap('openingHi','device');
  await tap('#sound');assert((await stored()).muted);
  await page.reload();await page.locator('#boot').waitFor({state:'hidden'});
  assert.equal(await page.locator('#sound').getAttribute('aria-pressed'),'true');
  await tap('#sound');await page.waitForTimeout(195);
  const audio=await page.evaluate(()=>{const a=new Float32Array(monitor.fftSize);monitor.getFloatTimeDomainData(a);return {state:mixer.context.state,peak:Math.max(...a.map(x=>Math.abs(x)))}});
  console.log('audio',audio);assert(audio.peak>.0001&&audio.state==='running');
  await tap('#sound');await page.waitForTimeout(205);assert((await page.evaluate(()=>mixer.gain.value))<.001);await tap('#sound');
  await solvePage(1);await snap('win1');await tap('#actions .main');
  assert.equal((await read()).id,2);await page.reload();await page.locator('#boot').waitFor({state:'hidden'});
  assert.equal((await read()).id,2);assert.equal((await stored()).best[0],3);
  await load(1);await move(.58);await page.waitForFunction(()=>state.evidence.length);
  await tap('#pause');await page.locator('#veil').waitFor({state:'visible'});const t=(await read()).time;await page.waitForTimeout(210);assert.equal((await read()).time,t);await snap('pause');
  await tap('#actions .main');await page.waitForTimeout(160);assert((await read()).time>t);
  await tap('#clue');await page.waitForFunction(()=>state.hints>0);assert.equal((await read()).hints,1);
  await tap('#retry');await page.waitForFunction(()=>state.phase==='ready');assert.equal((await read()).phase,'ready');
  await move(.48);await page.waitForFunction(()=>state.evidence.length);
  for(let i=0;i<3;i++)await tapPoint((await read()).wrong);
  await page.waitForFunction(()=>state.phase==='lose');await page.locator('#veil').waitFor({state:'visible'});await snap('failure');
  await tap('#actions .main');assert.equal((await read()).phase,'ready');
  const route=process.argv.includes('--all')?Array.from({length:35},(_,i)=>i+2):[2,9,15,18,23,28,35,36];
  for(const id of route){
   await load(id);
   if(id===18){
    await tap('#move');assert.equal(await page.evaluate(()=>state.auto),false);
    await tap('#move');assert.equal(await page.evaluate(()=>state.auto),true)
   }
   await solvePage(id);
   if(id!==36)await tap('#actions button:nth-child(2)')
  }
  await tap('#actions button:first-child');await fit();await snap('levels390');await tap('#close');
  assert(await page.locator('#veil').isVisible());await tap('#actions button:nth-child(2)');
  for(const [width,height] of [[320,568],[360,640],[430,932],[1280,820],[768,1024],[568,320]]){
   await page.setViewportSize({width,height});await page.waitForTimeout(122);
   await load(1);await fit();await snap('opening'+width);await load(25);await fit();await snap('glass'+width);
   await tap('#choose');await fit();await snap('levels'+width);await tap('#close')
  }
  await page.close();await open(browser,true);await snap('fallback');
  await page.keyboard.press('ArrowRight');await page.waitForFunction(()=>state.evidence.length);await tapPoint((await read()).actor);
  assert.equal((await read()).phase,'win');assert.deepEqual(errors,[]);console.log('Native touch, storage, audio, pause, loss, breakpoints and software fallback pass')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
