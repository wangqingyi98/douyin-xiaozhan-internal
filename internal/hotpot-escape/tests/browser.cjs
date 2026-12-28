/* Optional browser acceptance run. Set PLAYWRIGHT_PATH if Playwright is not
   in the local module path. No automation hook ships in the game itself. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const pilot=require('./pilot.cjs');
const url=pathToFileURL(path.join(__dirname,'../dist/index.html')).href,key='hotpot-escape.v1';
const output=process.env.HOTPOT_SHOTS;
if(output)fs.mkdirSync(output,{recursive:true});
async function run(){
 const browser=await chromium.launch({headless:true,channel:process.env.CHROME_CHANNEL||'chrome'});
 const problems=[];
 try{
  const context=await browser.newContext({hasTouch:true,isMobile:true,deviceScaleFactor:2,viewport:{width:390,height:844},locale:'zh-CN'});
  await context.addInitScript(()=>{
   const probe={notes:0,starts:0,frames:[],sounds:[],touches:0};
   window.probe=probe;
   // Observe the exported factories from outside. No player positions, health
   // data or clocks are modified. Game input comes through Chrome's touch API.
   for(const name of ['Hotpot','HotpotView','HotpotAudio']){
    Object.defineProperty(window,name,{configurable:true,set(lib){
     const orig=lib.create;
     lib.create=function(...args){
      const instance=orig(...args);
      if(name==='Hotpot')probe.state=instance.s;
      if(name==='HotpotView'){
       probe.layout=instance.metrics;const paint=instance.paint;
       instance.paint=dt=>{
        const before=performance.now();paint(dt);
        probe.frames.push(performance.now()-before)
       }
      }
      if(name==='HotpotAudio'){
       const ev=instance.event;instance.event=(name,k)=>{probe.sounds.push(name);ev(name,k)};
      }
      return instance
     };
     Object.defineProperty(window,name,{value:lib,writable:true,configurable:true});
    }})
   }
   const Audio=window.AudioContext;
   if(Audio)window.AudioContext=class extends Audio{
    constructor(){super();probe.ctx=this;probe.check=this.createAnalyser();probe.check.fftSize=2048}
    createGain(){
     const g=super.createGain(),connect=g.connect.bind(g);
     g.connect=(node,...args)=>{
      if(node===this.destination)connect(probe.check);
      return connect(node,...args)
     };return g
    }
    createOscillator(){probe.notes++;return super.createOscillator()}
    createBufferSource(){probe.starts++;return super.createBufferSource()}
   };
   document.addEventListener('pointerdown',ev=>{if(ev.pointerType==='touch'&&ev.isTrusted)probe.touches++},true);
  });
  const page=await context.newPage();page.setDefaultTimeout(5500);
  page.on('pageerror',e=>problems.push(e.message));
  page.on('request',r=>{if(!/^(file:|data:|blob:)/.test(r.url()))problems.push(r.url())});
  page.on('console',x=>{if(x.type()==='error')problems.push(x.text().slice(0,160))});
  const sleep=t=>page.waitForTimeout(t);
  const tap=id=>page.locator(id).tap();
  const load=async()=>{
   await page.goto(url);await page.waitForSelector('#loading[hidden]',{state:'attached'});
   await page.evaluate(()=>document.fonts.ready)
  };
  const shot=async name=>{if(output)await page.screenshot({path:path.join(output,name+'.png'),scale:'css'})};
  const read=()=>page.evaluate(()=>JSON.parse(JSON.stringify(window.probe.state)));
  const saved=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
  const phase=name=>page.waitForFunction(name=>window.probe.state.phase===name,name,{timeout:8000});
  const goto=async id=>{
   await tap('#choose');await tap('[data-page="'+Math.floor((id-1)/6)+'"]');
   await tap('[data-level="'+id+'"]');await sleep(120);assert.equal((await read()).level,id);
  };
  async function coord(){
   const [x,y,z]=await page.evaluate(()=>{
    const m=probe.layout,r=document.querySelector('#pan').getBoundingClientRect(),k=r.width/420;
    return [r.x+m.x*k,r.y+m.y*k,k*m.z]
   });
   return p=>({x:x+p.x*z,y:y+p.y*z})
  }
  await load();
  for(const [width,height] of [[320,568],[375,667],[430,932],[980,760],[390,844]]){
   await page.setViewportSize({width,height});await sleep(235);
   const boxes=await page.evaluate(()=>{
    const r=id=>document.getElementById(id).getBoundingClientRect(),scale=r('pan').width/420,m=probe.layout;
    return {top:r('tools').top,nav:r('tools').bottom,title:r('headline').top,hint:r('hint').bottom,
     potTop:(m.y-193*m.z)*scale,potEnd:(m.y+204*m.z)*scale,meter:r('meters').top,
     foot:r('pad').bottom,width:innerWidth,height:innerHeight,overflow:document.body.scrollWidth-innerWidth,
     knob:[r('knob').width,r('knob').height],button:r('pause').width,
     faces:document.fonts.check('30px Brush','火锅')}
   });
   assert(boxes.faces);assert(boxes.overflow<=0);assert(boxes.top>=0);
   assert(boxes.nav<boxes.title&&boxes.hint<=boxes.potTop+3,JSON.stringify(boxes));
   assert(boxes.meter>boxes.potEnd-2&&boxes.foot<=height);
   assert(Math.abs(boxes.knob[0]-boxes.knob[1])<1&&boxes.button>30,JSON.stringify(boxes));
   if(width===320||width===430)await shot('opening-'+width);
  }
  await shot('opening');console.log('PASS layouts and offline font.');
  const cd=await context.newCDPSession(page);
  const dispatch=(type,p)=>cd.send('Input.dispatchTouchEvent',{type,touchPoints:p?[{x:p.x,y:p.y,radiusX:3,radiusY:3,force:.7,id:1}]:[]});
  const drag=async x=>{
   const p=await page.locator('#pad').boundingBox(),mid={x:p.x+p.width/2,y:p.y+p.height/2};
   await dispatch('touchStart',mid);await sleep(60);await dispatch('touchMove',{x:mid.x+x,y:mid.y-25});
   await sleep(575);await dispatch('touchEnd')
  };
  await drag(40);assert((await read()).body.x>20);assert.equal((await read()).down,false);
  const audible=await page.evaluate(async()=>{
   let a=0;const z=new Float32Array(2048);
   for(let i=0;i<12;i++){probe.check.getFloatTimeDomainData(z);for(const v of z)a=Math.max(a,Math.abs(v));await new Promise(r=>setTimeout(r,16))}
   return [probe.ctx.state,probe.notes,probe.starts,a]
  });
  assert.equal(audible[0],'running');assert(audible[1]>0&&audible[2]>0&&audible[3]>.0001);
  await tap('#pause');const now=(await read()).elapsed;await sleep(310);
  assert.equal((await read()).elapsed,now);await tap('#primary');await sleep(180);assert((await read()).elapsed>now);
  await tap('#retry');assert.equal((await read()).phase,'ready');
  await tap('#mute');assert((await saved()).muted);await load();assert((await saved()).muted);
  assert.equal(await page.locator('#mute').getAttribute('aria-label'),'开启声音');await tap('#mute');
  console.log('PASS joystick, pause, restart, mute persistence, live AudioContext',audible);
  const pos=await coord();
  for(let i=0;i<2;i++){
   const target=pos((await read()).pads[i]);await page.touchscreen.tap(target.x,target.y);
   await page.waitForFunction(i=>probe.state.count>i,i)
  }
  await phase('win');await sleep(230);await shot('win');
  assert.equal((await saved()).records[0].stars,3);
  await tap('#primary');assert.equal((await read()).level,2);
  await load();assert.equal((await read()).level,2);assert((await saved()).records[0].stars>0);
  await tap('#choose');await sleep(200);await shot('chapters');await tap('#forward');await tap('#back');await tap('#dismiss');
  await goto(19);
  const seat=pos((await read()).body);await page.touchscreen.tap(seat.x,seat.y);
  await page.waitForFunction(()=>probe.state.attack?.age>.91);await shot('chopsticks');
  await phase('caught');await sleep(410);await shot('pinched');await phase('lose');await sleep(215);await shot('lost');
  assert.equal((await read()).reason,'pinch');await tap('#primary');assert.equal((await read()).phase,'ready');
  console.log('PASS direct taps, first win, next/restart, free selection, pinch and recovery.');
  await goto(31);const p31=pos((await read()).body);await page.touchscreen.tap(p31.x,p31.y);
  await page.waitForFunction(()=>probe.state.attack?.age>1.1);await shot('ladle');
  await phase('caught');await sleep(330);await shot('scooped');
  await phase('lose');assert.equal((await read()).reason,'net');await tap('#primary');
  await goto(13);await shot('split');
  async function gesture(id){
   for(let attempt=0;attempt<3;attempt++){
    const steer=pilot(),point=await coord();
    let current=await read(),j=0;
    const start=Date.now();await dispatch('touchStart',point(current.body));
    while(Date.now()-start<47000){
     current=await read();
     if(['escaped','caught','win','lose'].includes(current.phase))break;
     await dispatch('touchMove',point(steer(current)));j++;await sleep(22)
    }
    await dispatch('touchEnd');
    if(current.phase==='escaped'||current.phase==='win'){
     await phase('win');assert.equal((await read()).count,current.L.total);
     console.log('PASS level',id,'touch drag',j,'samples,',current.elapsed.toFixed(2),'s',current.stars,'stars.');
     return
    }
    if(current.phase==='caught')await phase('lose');
    if(attempt===2)throw Error('No route '+id+', '+current.reason+' '+current.count);
    if(current.phase==='play')await tap('#retry');else await tap('#primary')
   }
  }
  await gesture(13);await tap('#primary');await goto(36);await shot('final');
  await gesture(36);await sleep(225);await shot('final-win');
  const data=await saved();
  assert.equal(data.records.length,36);for(const n of [1,13,36])assert(data.records[n-1].stars>0);
  const test=await page.evaluate(()=>{
   const frames=probe.frames.slice(8).sort((a,b)=>a-b);
   return {n:frames.length,p50:frames[frames.length>>1],p95:frames[Math.floor(.95*frames.length)],touches:probe.touches}
  });assert(test.touches>=10);
  await page.addInitScript(()=>{Object.defineProperty(window,'localStorage',{configurable:true,get(){throw Error('denied')}})});
  await load();assert.equal((await read()).phase,'ready');await tap('#mute');await tap('#choose');await tap('[data-level="3"]');
  assert.equal((await read()).level,3);assert.deepEqual(problems,[]);
  console.log('PASS storage denial, no external requests, no JS errors. Render ms',test)
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
