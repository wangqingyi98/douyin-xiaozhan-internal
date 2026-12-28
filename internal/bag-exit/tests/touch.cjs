/* Installed Chrome, trusted CDP touch events, real animation clock. No state writes. */
'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const entry=pathToFileURL(path.resolve(__dirname,'../dist/index.html')).href;
const prefix=process.env.BAG_SHOTS,key='bag-exit-v1',errors=[];
if(prefix)fs.mkdirSync(prefix,{recursive:true});
async function check(browser){
 const p=await browser.newPage({hasTouch:true,isMobile:true,viewport:{width:390,height:844},deviceScaleFactor:1});
 p.on('pageerror',e=>errors.push(e.message));
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
 await p.addInitScript(()=>{
  window.__bagObserver=o=>window.watch=o;
  window.probe={peak:0,frames:0,last:0,samples:0,rms:0,active:false,trusted:0,space:0};
  window.addEventListener('pointerdown',e=>{if(e.isTrusted&&e.pointerType==='touch')probe.trusted++});
  function raf(now){if(probe.last){probe.space+=now-probe.last;probe.frames++}probe.last=now;requestAnimationFrame(raf)}
  requestAnimationFrame(raf);
  // A parallel analyzer taps the output without changing the graph sent to the speakers.
  const old=AudioContext.prototype.createGain;
  AudioContext.prototype.createGain=function(){
   const gain=old.call(this);
   if(!probe.active){
    probe.active=true;
    const meter=this.createAnalyser();meter.fftSize=2048;
    gain.connect(meter);
    const v=new Float32Array(2048);
    setInterval(()=>{
     meter.getFloatTimeDomainData(v);let z=0;
     for(const val of v){probe.peak=Math.max(probe.peak,Math.abs(val));z+=val*val}
     probe.samples++;probe.rms=Math.sqrt(z/v.length);
    },28);
   }
   return gain;
  };
 });
 await p.goto(entry);await p.evaluate(()=>document.fonts.ready);
 const cd=await p.context().newCDPSession(p);
 async function finger(type,x,y){
  await cd.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'||type==='touchCancel'?[]:[{x,y,id:1,force:.6}]});
 }
 const at=async selector=>p.$eval(selector,el=>{
  const b=el.getBoundingClientRect();
  if(b.width<1||b.height<1||b.x<-.5||b.y<-.5||b.bottom>innerHeight+.5||b.right>innerWidth+.5)throw Error(el.id+' out of view: '+JSON.stringify(b));
  return [b.x+b.width/2,b.y+b.height/2];
 });
 const tap=async selector=>{await finger('touchStart',...await at(selector));await finger('touchEnd')};
 const shot=async name=>{if(prefix)await p.screenshot({path:path.join(prefix,name+'.png')})};
 const saved=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
 const state=()=>p.evaluate(()=>{const s=watch.s;return {level:s.level,phase:s.phase,t:s.t,down:s.down,x:s.x,y:s.y,snag:s.snag&&{dx:s.snag.dx,dy:s.snag.dy},dog:s.items.some(q=>q.near),stars:s.stars,score:s.score,hooks:s.hooks,escaped:s.escaped}});
 const until=async(fn,arg)=>{try{await p.waitForFunction(fn,arg,{timeout:11000})}catch(e){throw Error(String(fn)+' '+arg+' '+JSON.stringify(await state())+' '+e.message)}};
 const visible=id=>until(id=>!document.getElementById(id).hidden,id);
 async function choose(level,from='#levels'){
  await tap(from);await visible('menu');
  await tap('[data-chapter="'+Math.floor((level-1)/6)+'"]');
  await tap('[data-level="'+level+'"]');
  await until(n=>watch.s.level===n&&watch.s.phase==='ready',level);
 }
 const xy=async(x,y)=>p.evaluate(([x,y])=>{
  const b=document.getElementById('game').getBoundingClientRect(),{H,top,z}=watch.layout();
  return [b.x+(210+(x-210)*z)*b.width/420,b.y+(top+y*z)*b.height/H];
 },[x,y]);
 const down=async()=>{const s=await state();await finger('touchStart',...await xy(s.x,s.y))};
 const drag=async(x,y)=>finger('touchMove',...await xy(x,y));
 async function solve(L){
  const time=Date.now(),steps=await p.evaluate(()=>watch.s.L.path);
  const targets=[];
  let captured=false,letGo=false;
  for(let i=1;i<steps.length;i++){
   const a=steps[i-1],b=steps[i];
   if(a.x!==b.x)targets.push({x:a.x,y:b.y});
   targets.push(b);
  }
  await down();
  for(const t of targets){
   for(let j=0;j<8;j++){
    if((await state()).phase!=='play')break;
    await drag(t.x,t.y);
    await until(t=>{
     const s=watch.s;
     return s.phase!=='play'||s.snag||s.items.some(q=>q.near)||Math.hypot(s.x-t.x,s.y-t.y)<8.1;
    },t);
    const s=await state();
    if(s.phase!=='play')break;
    if(s.snag){
     if(!captured&&L===7){await shot('caught390');captured=true}
     await p.waitForTimeout(120);
     await drag(s.x-s.snag.dx*39,s.y-s.snag.dy*39);
     await until(()=>!watch.s.snag);
     await p.waitForTimeout(100);
    }else if(s.dog){
     if(!letGo&&L===25){await shot('dog390');letGo=true}
     await finger('touchEnd');
     await until(()=>!watch.s.items.some(q=>q.near));
     await p.waitForTimeout(290);await down();
    }else break;
   }
  }
  await finger('touchEnd');await visible('result');
  const s=await state(),data=await saved();
  assert.equal(s.phase,'win',JSON.stringify(s));assert.equal(data.level,L);
  assert.equal(s.hooks,s.escaped);assert.equal(data.best[L-1],s.stars);assert.equal(data.records[L-1],s.score);
  console.log('Level',L,s.hooks,'hooks',s.stars,'stars,',((Date.now()-time)/1000).toFixed(1),'s');
 }
 await p.waitForTimeout(560);await shot('opening390');
 await tap('#mute');assert.equal((await saved()).muted,true);
 await p.waitForTimeout(210);assert.ok((await p.evaluate(()=>probe.rms))<.003);
 await tap('#mute');assert.equal((await saved()).muted,false);
 await tap('#pause');await visible('paused');
 const frozen=(await state()).t;await p.waitForTimeout(240);assert.equal((await state()).t,frozen);
 await tap('#pauseLevels');await visible('menu');await tap('#menuClose');await visible('paused');
 await tap('#resume');await down();await drag(210,121);await until(()=>watch.s.y>80);
 await finger('touchCancel');await until(()=>!watch.s.down);
 await tap('#retry');assert.equal((await state()).phase,'ready');
 await tap('#hint');assert.equal(await p.getAttribute('#hint','aria-pressed'),'true');
 await tap('#hint');
 await solve(1);await p.waitForTimeout(250);await shot('win390');await tap('#next');assert.equal((await state()).level,2);await solve(2);
 const series=process.env.BAG_FULL==='1'?Array.from({length:34},(_,i)=>i+3):[7,13,19,25,31,36];
 for(const L of series){
  await choose(L,'#resultLevels');await p.waitForTimeout(280);await shot('level'+L+'-390');
  await solve(L);
 }
 const data=await saved(),probe=await p.evaluate(()=>window.probe);
 assert.equal(data.best.filter(Boolean).length,2+series.length);
 assert.ok(probe.trusted>26);assert.ok(probe.peak>.01&&probe.peak<.91,JSON.stringify(probe));
 console.log('trusted touches',probe.trusted,'audio peak',probe.peak.toFixed(3),'mean fps',(probe.frames*1000/probe.space).toFixed(1));
 await tap('#again');assert.equal((await state()).phase,'ready');
 await tap('#mute');await p.reload();await until(()=>watch.s.level===36);
 assert.equal(await p.getAttribute('#mute','aria-pressed'),'true');
 assert.deepEqual((await saved()).best,data.best);
 await tap('#levels');await visible('menu');await shot('menu390');await tap('#menuClose');
 await choose(1);
 await down();
 await p.waitForFunction(()=>watch.s.phase==='lose',undefined,{timeout:36000});
 await finger('touchEnd');await p.waitForTimeout(150);assert.equal((await state()).phase,'lose');
 await shot('lose390');await tap('#next');assert.equal((await state()).phase,'ready');
 await p.close();
}
async function fallback(browser){
 const p=await browser.newPage({viewport:{width:320,height:568},deviceScaleFactor:1,hasTouch:true,isMobile:true});
 p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{
  Object.defineProperty(window,'localStorage',{get(){throw Error('blocked')}});
  window.AudioContext=undefined;window.webkitAudioContext=undefined;
  window.__bagObserver=o=>window.watch=o;
 });
 await p.goto(entry);await p.evaluate(()=>document.fonts.ready);
 for(const [width,height] of [[320,568],[360,640],[375,812],[430,932],[1280,800]]){
  await p.setViewportSize({width,height});await p.waitForTimeout(260);
  if(prefix)await p.screenshot({path:path.join(prefix,'opening'+width+'.png')});
  await p.tap('#levels');
  const out=await p.evaluate(()=>[...document.querySelectorAll('#menu,#menu button')].find(e=>{
   const b=e.getBoundingClientRect();return b.left<0||b.right>innerWidth+.5||b.top<0||b.bottom>innerHeight+.5;
  })?.outerHTML);
  assert.equal(out,undefined);assert.match(await p.innerText('#memory'),/禁用/);
  await p.tap('#menuClose');
 }
 await p.close();
}
(async()=>{
 const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome',headless:true});
 try{await fallback(browser);await check(browser);assert.deepEqual(errors,[]);console.log('PASS: offline, five sizes, modal navigation, pause, mute, touch, retry, persistence, audio fallback.')}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
