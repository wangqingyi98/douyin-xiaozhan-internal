'use strict';
// A separate wall-clock run. RAF, Date.now(), performance.now() and game
// inputs remain native. The harness only observes state and moves fingers.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const {pilot}=require('./model.cjs');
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
   Object.defineProperty(window,'YolkGame',{configurable:true,set(mod){
    const original=mod.create;
    mod.create=(...args)=>{
     const g=original(...args);window.observe=()=>{
      const {p,marks,tools,strips,L,cool,t,level,phase,clock,heat,count,tosses}=g.s;
      return {p,marks,tools,strips,L,cool,t,level,phase,clock,heat,count,tosses}
     };
     return g
    };
    Object.defineProperty(window,'YolkGame',{value:mod})
   }});
  });
  await page.goto(url);await page.waitForSelector('#boot',{state:'hidden'});
  const session=await page.context().newCDPSession(page);
  const point=(x,y,id=1)=>({x,y,id,force:1,radiusX:3,radiusY:3});
  const touch=(kind,...touchPoints)=>session.send('Input.dispatchTouchEvent',{type:'touch'+kind,touchPoints});
  const dial=await page.locator('#dial').boundingBox(),b=await page.locator('#toss').boundingBox();
  const x=dial.x+dial.width/2,y=dial.y+dial.height/2,jump=point(b.x+b.width/2,b.y+b.height/2,2);
  for(const level of [1,25]){
   if(level!==1){
    await page.tap('#choose');await page.locator('#progress button').nth(4).tap();await page.tap('[data-level="25"]')
   }
   const bot=pilot(0);
   await touch('Start',point(x,y));
   const start=Date.now();let s,inputs=0;
   do{
    s=await page.evaluate(()=>observe());
    if(s.phase!=='ready'&&s.phase!=='play')break;
    const a=bot(s),finger=point(x+50*a.x,y+50*a.y);
    await touch('Move',finger);inputs++;
    if(a.jump){await touch('Start',finger,jump);await touch('End',jump)}
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>resolve())))
   }while(Date.now()-start<20000);
   await touch('End');
   console.log({level:s.level,phase:s.phase,inputs,wallSeconds:(Date.now()-start)/1000,gameSeconds:s.clock,tosses:s.tosses,count:s.count});
   assert.equal(s.level,level);assert.equal(s.phase,'win');if(level>1)assert(s.tosses>=1);
   await page.waitForSelector('#veil',{state:'visible'});await page.locator('#actions button:nth-child(2)').tap()
  }
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
