'use strict';
// Real Chromium touch events. Only presentation time is stepped manually so
// a slow CI renderer sees the same 50 ms input samples as a fast phone.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const {attempt,pilot}=require('./model.cjs');
const pageURL=pathToFileURL(path.join(__dirname,'../dist/index.html')).href;
const output=process.env.YOLK_SHOTS;
if(output)fs.mkdirSync(output,{recursive:true});
const failures=[];
let page,cdp;
async function prepare(browser,width=390,height=844,fallback=false){
 page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1.5,isMobile:true,hasTouch:true});
 cdp=await page.context().newCDPSession(page);
 page.setDefaultTimeout(5000);
 page.on('pageerror',err=>failures.push(err.message));
 page.on('console',m=>{if(m.type()==='error')failures.push(m.text().slice(0,160))});
 page.on('request',req=>{if(/^https?:/.test(req.url()))failures.push('External request '+req.url())});
 await page.addInitScript(disable=>{
  if(disable){
   const native=HTMLCanvasElement.prototype.getContext;
   HTMLCanvasElement.prototype.getContext=function(kind,...rest){return kind==='webgl'?null:native.call(this,kind,...rest)};
   Object.defineProperty(window,'localStorage',{get(){throw new Error('disabled for test')}})
  }
  for(const key of ['YolkGame','YolkScene'])Object.defineProperty(window,key,{
   configurable:true,set(mod){
    const create=mod.create;
    mod.create=(...args)=>{
     const item=create(...args);
     if(key==='YolkGame')window.state=item.s;
     if(key==='YolkScene')window.hasShader=item.shaded;
     return item
    };
    Object.defineProperty(window,key,{value:mod,configurable:true})
   }
  });
  const nativeRAF=window.requestAnimationFrame.bind(window);
  let frame,t=1000;
  window.requestAnimationFrame=cb=>{
   if(cb.name!=='frame')return nativeRAF(cb);
   frame=cb;return 77
  };
  window.advance=(n=1,ms=50)=>{while(n-->0)frame(t+=ms)};
  const Base=window.AudioContext;
  if(Base)window.AudioContext=class extends Base{
   createGain(){
    const gain=super.createGain();
    if(!window.master){
     window.master=gain;window.meter=this.createAnalyser();gain.connect(window.meter)
    }
    return gain
   }
  }
 },fallback);
 await page.goto(pageURL);
 await page.locator('#boot').waitFor({state:'hidden'});
 await step();
 if(fallback)assert.equal(await page.evaluate(()=>hasShader),false);
 console.log('Loaded',width,height,await page.evaluate(()=>hasShader?'WebGL':'canvas'))
}
const step=(n=1)=>page.evaluate(n=>advance(n),n);
const read=()=>page.evaluate(()=>({phase:state.phase,count:state.count,stars:state.stars,level:state.level,heat:state.heat,clock:state.clock,tosses:state.tosses,reason:state.reason,hits:state.hits}));
const save=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('yolk-run.v1')));
const snap=async name=>{if(output)await page.screenshot({path:path.join(output,name+'.png'),scale:'css'})};
const tap=sel=>page.locator(sel).tap();
const pt=(x,y,id=1)=>({x,y,id,force:.77,radiusX:3,radiusY:3});
const touch=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints});
async function load(l){
 await tap('#choose');
 await page.locator('#progress button').nth(Math.floor((l-1)/6)).tap();
 await tap('[data-level="'+l+'"]');
 await step();
 const s=await read();assert.equal(s.level,l);assert.equal(s.phase,'ready')
}
async function play(level,id){
 const {s,steps}=attempt(level,id,20,0,true);assert.equal(s.phase,'win');
 const rect=await page.locator('#dial').boundingBox(),jump=await page.locator('#toss').boundingBox();
 const {width}=await page.locator('#app').boundingBox(),sc=width/420;
 const cx=rect.x+rect.width/2,cy=rect.y+rect.height/2;
 const b=pt(jump.x+jump.width/2,jump.y+jump.height/2,2);
 await touch('Start',[pt(cx,cy)]);
 const pathfinder=pilot(id);
 let retrace=false,overflight=false,swipe=false;
 for(let i=0;i<steps.length+90;i++){
  const sample=await page.evaluate(()=>{const {p,marks,tools,strips,L,cool,t,phase}=state;return {p,marks,tools,strips,L,cool,t,phase}});
  if(!['ready','play'].includes(sample.phase))break;
  const a=pathfinder(sample);
  const hand=pt(cx+a.x*54*sc,cy+a.y*54*sc);
  await touch('Move',[hand]);
  if(a.jump){
   await touch('Start',[hand,b]);await touch('End',[b])
  }
  await step();
  if(a.jump){const holding=await page.locator('#app').evaluate(n=>n.classList.contains('holding'));assert(holding,'The joystick should remain captured while tossing')}
  if(level===36||level===22){
   const img=await page.evaluate(()=>({flying:state.p.z>36,tool:state.tools.some(x=>x.active&&x.extend>135),warning:state.tools.some(x=>x.warn>.5)}));
   if(!retrace&&img.warning){await snap('warning'+level);retrace=true}
   if(!overflight&&img.flying){await snap('jump'+level);overflight=true}
   if(!swipe&&img.tool){await snap('sweep'+level);swipe=true}
  }
  if((i+1)%8===0&&(await read()).phase!=='play')break
 }
 await touch('End',[]);
 const current=await read();console.log('Touch',level,current);
 assert.equal(current.phase,'win');assert(current.stars>=1);
 if(level>=25)assert(current.tosses>0);
 await step(19);assert(await page.locator('#veil').isVisible());
 assert.equal((await save()).best[level-1],current.stars);
 await snap('win'+level)
}
async function fit(){
 const bad=await page.evaluate(()=>{
  const ids=['#choose','#pause','#retry','#sound','#toss','#pad','#hint','#name','#stats','#sheet'];
  const ret=ids.filter(id=>{
   const b=document.querySelector(id).getBoundingClientRect();
   return b.width&&(b.x<0||b.y<0||b.right>innerWidth+.1||b.bottom>innerHeight+.1)
  });
  const title=document.getElementById('title').getBoundingClientRect();
  if(title.bottom>document.getElementById('stats').getBoundingClientRect().top)ret.push('header');
  return ret
 });
 assert.deepEqual(bad,[])
}
async function checks(){
 await step(9);assert.equal((await read()).clock,0);
 await snap('opening390');await fit();
 await tap('#sound');assert.equal((await save()).muted,true);
 await tap('#sound');assert.equal((await save()).muted,false);
 await page.waitForTimeout(190);
 const sound=await page.evaluate(()=>{
  const b=new Float32Array(meter.fftSize);meter.getFloatTimeDomainData(b);
  return {state:master.context.state,volume:master.gain.value,peak:Math.max(...b.map(x=>Math.abs(x)))}
 });
 console.log('Audio',sound);assert.equal(sound.state,'running');assert(sound.volume>.5&&sound.peak>.0001);
 await tap('#sound');await page.waitForTimeout(200);assert((await page.evaluate(()=>master.gain.value))<.001);
 await page.reload();await page.locator('#boot').waitFor({state:'hidden'});await step();
 assert.equal(await page.locator('#sound').getAttribute('aria-pressed'),'true');
 await tap('#sound');await play(1,0);
 await tap('#actions .main');await step();
 assert.equal((await read()).level,2);
 await page.reload();await page.locator('#boot').waitFor({state:'hidden'});await step();
 assert.equal((await read()).level,2);assert.equal((await save()).best[0],3);
 await load(1);await page.keyboard.down('d');await step(4);await page.keyboard.up('d');
 await tap('#pause');const clock=(await read()).clock;await step(10);
 assert.equal((await read()).clock,clock);await snap('pause');
 await tap('#actions .main');await step(2);assert((await read()).clock>clock);
 await tap('#retry');await step();assert.equal((await read()).phase,'ready');
 await touch('Start',[pt(130,665)]);await touch('Move',[pt(195,665)]);await step(55);await touch('End',[]);
 const loss=await read();console.log('Hot edge',loss);assert.equal(loss.phase,'lose');assert.equal(loss.reason,'hot');
 await snap('failure');await tap('#actions .main');assert.equal((await read()).phase,'ready');
 await load(22);await play(22,3);await tap('#actions button:nth-child(2)');
 await load(25);await snap('level25');await play(25,0);await tap('#actions button:nth-child(2)');
 await load(36);await snap('level36');await play(36,1);
 await tap('#actions button:first-child');await snap('levels390');await fit();await tap('#close');assert(await page.locator('#veil').isVisible());
 await tap('#actions button:nth-child(2)');
 for(const [width,height] of [[320,568],[360,640],[430,932],[1280,820],[768,1024],[568,320]]){
  await page.setViewportSize({width,height});await page.waitForTimeout(70);await load(1);await fit();await snap('opening'+width);
  await tap('#choose');await fit();await snap('levels'+width);await tap('#close')
 }
 await page.close()
}
(async()=>{
 const browser=await chromium.launch({headless:true,channel:process.env.BROWSER_CHANNEL||'chrome',args:['--enable-unsafe-swiftshader']});
 try{
  await prepare(browser);await checks();
  await prepare(browser,390,844,true);await snap('fallback');
  await page.keyboard.down('ArrowRight');await step(4);await page.keyboard.up('ArrowRight');
  assert.equal((await read()).phase,'play');await page.keyboard.press('Space');assert.equal((await read()).tosses,1);
  assert.deepEqual(failures,[]);console.log('Offline touch, storage, menu, audio, layouts and no-WebGL fallback OK')
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
