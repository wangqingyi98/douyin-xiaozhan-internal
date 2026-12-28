/* Optional browser acceptance run. Set PLAYWRIGHT_PATH if Playwright is not
   in the local module path. No automation hook ships in the game itself. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const pilot=require('./pilot.cjs');
const url=pathToFileURL(path.join(__dirname,'../dist/index.html')).href,key='no-scallions.v1';
const output=process.env.NOODLE_SHOTS;
if(output)fs.mkdirSync(output,{recursive:true});
async function run(){
 const browser=await chromium.launch({headless:true,channel:process.env.CHROME_CHANNEL||'chrome'});
 const problems=[];
 try{
  const context=await browser.newContext({hasTouch:true,isMobile:true,deviceScaleFactor:2,viewport:{width:390,height:844},locale:'zh-CN'});
  await context.addInitScript(()=>{
   const probe={notes:0,starts:0,frames:[],sounds:[],touches:0};
   window.probe=probe;
   // Observe the exported factories from outside. No player positions, order
   // data or clocks are modified. Game input comes through Chrome's touch API.
   for(const name of ['NoodleGame','NoodleView','NoodleAudio']){
    Object.defineProperty(window,name,{configurable:true,set(lib){
     const orig=lib.create;
     lib.create=function(...args){
      const instance=orig(...args);
      if(name==='NoodleGame')probe.state=instance.s;
      if(name==='NoodleView'){
       probe.layout=instance.m;const paint=instance.paint;
       instance.paint=dt=>{
        const before=performance.now();paint(dt);
        probe.frames.push(performance.now()-before)
       }
      }
      if(name==='NoodleAudio'){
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
     potTop:(m.y-193*m.z)*scale,potEnd:(m.y+196*m.z)*scale,meter:r('receipt').top,
     foot:r('leftTag').bottom,width:innerWidth,height:innerHeight,overflow:document.body.scrollWidth-innerWidth,
     button:r('pause').width,
     faces:document.fonts.check('30px Brush','葱')}
   });
   assert(boxes.faces);assert(boxes.overflow<=0);assert(boxes.top>=0);
   assert(boxes.nav<boxes.title&&boxes.hint<=boxes.potTop+3,JSON.stringify(boxes));
   assert(boxes.meter>boxes.potEnd-2&&boxes.foot<=height);
   assert(boxes.button>30,JSON.stringify(boxes));
   if(width===320||width===430)await shot('opening-'+width);
  }
  await shot('opening');console.log('PASS layouts and offline font.');
  const cd=await context.newCDPSession(page);
  const dispatch=(type,p)=>cd.send('Input.dispatchTouchEvent',{type,touchPoints:p?[{x:p.x,y:p.y,radiusX:3,radiusY:3,force:.7,id:1}]:[]});
  const pos=await coord();
  const touch=async v=>{const p=pos({x:v[0],y:v[1]});await page.touchscreen.tap(p.x,p.y)};
  async function swipe(d,pic=''){
   const s=await read(),p=d.tag==='lid'?[-(s.L.split?141:132),await page.evaluate(()=>probe.layout.saucerY)]:d.a;
   const [x,y]=p,[u,v]=d.b;
   await dispatch('touchStart',pos({x,y}));await sleep(38);
   for(let j=1;j<=4;j++){
    await dispatch('touchMove',pos({x:x+(u-x)*j/4,y:y+(v-y)*j/4}));
    await sleep(21);
    if(j===2&&pic)await shot(pic)
   }
   await dispatch('touchEnd');await sleep(55)
  }
  let first=await read();await touch([first.food[0].x,first.food[0].y]);await sleep(122);
  assert.equal((await read()).left,3,'single tap must not clear');await swipe(pilot(await read()),'drag');
  assert.equal((await read()).left,2);assert.equal((await read()).move,null);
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
  console.log('PASS pinch and swipe, pause, restart, mute persistence, live AudioContext',audible);
  const taken=new Set();
  async function complete(id,block=true){
   for(let attempt=0;attempt<2;attempt++){
    const begin=Date.now();
    for(;;){
     const state=await read();if(['win','lose','late','served'].includes(state.phase))break;
     if(Date.now()-begin>50000)throw Error('timeout '+id+' '+state.phase+' '+state.left);
     const d=pilot(state,block);
     if(!d){await sleep(45);continue}
     await swipe(d);
     if(d.tag==='lid'&&!taken.has('cover')){
      await sleep(143);await shot('cover');taken.add('cover')
     }
     if(d.tag==='push'&&!taken.has('move-bowl')){
      await sleep(113);await shot('move-bowl');taken.add('move-bowl')
     }
    }
    const after=await read();
    if(after.phase==='served'||after.phase==='win'){
     await phase('win');assert.equal(after.left,0);assert(after.cleared>0);
     console.log('PASS real-time touch order',id,'picked',after.cleared,'blocked',after.blocked,'mistakes',after.mistakes,'seconds',after.elapsed.toFixed(2));
     return after
    }
    await phase('lose');await tap('#primary')
   }
   throw Error('order '+id+' not completed')
  }
  await complete(1);await sleep(231);await shot('win');assert.equal((await saved()).records[0].stars,3);
  await tap('#primary');assert.equal((await read()).level,2);await load();
  assert.equal((await read()).level,2);assert((await saved()).records[0].stars>0);
  await tap('#choose');await sleep(211);await shot('chapters');await tap('#forward');await tap('#back');await tap('#dismiss');
  await goto(13);
  const extra=await complete(13,false);assert.equal(extra.cleared,6);assert.equal(extra.blocked,0);
  await tap('#primary');await goto(19);await shot('cilantro');
  const mixed=await complete(19,true);assert(mixed.blocked>=1);await tap('#primary');
  await goto(25);await shot('sorting');
  const wrong=(await read()).food.find(f=>f.type==='h');await swipe({a:[wrong.x,wrong.y],b:[-190,0]});
  assert.equal((await read()).mistakes,1);await complete(25);await tap('#primary');
  await goto(31);const p=await complete(31);assert(p.blocked>0);await tap('#primary');
  await goto(36);await shot('final');
  await touch([0,20]);await page.waitForFunction(()=>probe.state.hands.some(h=>!h.done&&h.age>.62));await shot('chef');
  const last=await complete(36);assert(last.blocked>0);await sleep(235);await shot('final-win');
  assert(taken.has('cover')&&taken.has('move-bowl'));
  const data=await saved();assert.equal(data.records.length,36);
  for(const n of [1,13,19,25,31,36])assert(data.records[n-1].stars>0);
  const test=await page.evaluate(()=>{
   const frames=probe.frames.slice(8).sort((a,b)=>a-b);
   return {n:frames.length,p50:frames[frames.length>>1],p95:frames[Math.floor(.95*frames.length)],touches:probe.touches}
  });assert(test.touches>=25);
  await page.addInitScript(()=>{Object.defineProperty(window,'localStorage',{configurable:true,get(){throw Error('denied')}})});
  await load();assert.equal((await read()).phase,'ready');await tap('#mute');await tap('#choose');await tap('[data-level="3"]');
  assert.equal((await read()).level,3);assert.deepEqual(problems,[]);
  console.log('PASS storage denial, no external requests, no JS errors. Render ms',test)
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
