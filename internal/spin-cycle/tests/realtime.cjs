'use strict';
// A separate wall-clock run. RAF, Date.now(), performance.now() and game
// inputs remain native. The harness only observes state and moves fingers.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');

const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const url=pathToFileURL(path.join(__dirname,'../dist/index.html')).href;
(async()=>{
 const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
   Object.defineProperty(window,'SpinGame',{configurable:true,set(mod){
    const original=mod.create;
    mod.create=(...args)=>{
     const g=original(...args);window.observe=()=>{
      const {level,phase,clock,mode,charge,goal,half,down,clear,progress,stains,misses}=g.s;
      return {level,phase,clock,mode,charge,goal,half,down,clear,progress,stains,misses}
     };
     return g
    };
    Object.defineProperty(window,'SpinGame',{value:mod})
   }});
  });
  await page.goto(url);await page.waitForSelector('#boot',{state:'hidden'});
  const session=await page.context().newCDPSession(page);
  const point=(x,y,id=1)=>({x,y,id,force:1,radiusX:3,radiusY:3});
  const touch=(kind,...touchPoints)=>session.send('Input.dispatchTouchEvent',{type:'touch'+kind,touchPoints});
  const box=await page.locator('#trigger').boundingBox(),finger=point(box.x+box.width*.5,box.y+box.height*.5);
  for(const level of [1,12,25,36]){
   if(level!==1){
    await page.tap('#choose');await page.locator('#progress button').nth(Math.floor((level-1)/6)).tap();await page.tap('[data-level="'+level+'"]')
   }
   const start=Date.now();let s,inputs=0,held=false;
   do{
    s=await page.evaluate(()=>observe());
    if(s.phase!=='ready'&&s.phase!=='play')break;
    if(s.mode==='hang'){
     if(!held){
      await touch('Start',finger);held=true;inputs++
     }else if(s.clear&&Math.abs(s.charge-s.goal)<=s.half*.69){
      await touch('End');held=false
     }
    }
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>resolve())))
   }while(Date.now()-start<52000);
   if(held)await touch('End');
   console.log({level:s.level,phase:s.phase,inputs,wallSeconds:(Date.now()-start)/1000,gameSeconds:+s.clock.toFixed(2),catches:s.progress,stains:s.stains,miss:s.misses});
   assert.equal(s.level,level);assert.equal(s.phase,'win');
   await page.waitForSelector('#veil',{state:'visible'});await page.locator('#actions button:nth-child(2)').tap()
  }
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
