/* Installed Chrome, trusted CDP touch events, real animation clock. No state writes. */
'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const entry=pathToFileURL(path.resolve(__dirname,'../dist/index.html')).href;
const prefix=process.env.MOSQUITO_SHOTS,key='polite-mosquito-v1',errors=[];
if(prefix)fs.mkdirSync(prefix,{recursive:true});
async function check(browser){
 const p=await browser.newPage({hasTouch:true,isMobile:true,viewport:{width:390,height:844},deviceScaleFactor:1});
 p.on('pageerror',e=>errors.push(e.message));
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
 await p.addInitScript(()=>{
  window.__mosquitoObserver=o=>window.watch=o;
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
 const state=()=>p.evaluate(()=>{const s=watch.s;return {level:s.level,phase:s.phase,t:s.t,turn:s.turn,down:s.down,goal:s.goal,total:s.L.total,asking:s.asking,full:s.full,stars:s.stars,miss:s.miss}});
 const until=async(fn,arg)=>{try{await p.waitForFunction(fn,arg,{timeout:11000})}catch(e){throw Error(String(fn)+' '+arg+' '+JSON.stringify(await state())+' '+e.message)}};
 const visible=id=>until(id=>!document.getElementById(id).hidden,id);
 const lane=i=>at('[data-lane="'+i+'"]');
 async function choose(level,from='#levels'){
  await tap(from);await visible('menu');
  await tap('[data-chapter="'+Math.floor((level-1)/6)+'"]');
  await tap('[data-level="'+level+'"]');
  await until(n=>watch.s.level===n&&watch.s.phase==='ready',level);
 }
 async function solve(L){
  const t=Date.now(),total=(await state()).total;
  for(let i=0;i<total;i++){
   await until(i=>watch.s.phase==='ready'&&watch.s.turn===i&&watch.s.pt>.14,i);
   const s=await state();
   const xy=L===1?await at('#action'):await lane(s.goal);
   await finger('touchStart',...xy);
   await until(()=>{const s=watch.s;return s.asking||s.full||s.phase==='hit'});
   let u=await state();
   if(u.asking){
    await finger('touchMove',...await lane(u.goal));
    await until(()=>watch.s.full||watch.s.phase==='hit');
    u=await state();
   }
   assert.ok(u.full,JSON.stringify(u));
   await finger('touchEnd');
   await until(i=>watch.s.turn>i||watch.s.phase==='hit',i);
   const v=await state();
   assert.equal(v.turn,i+1,JSON.stringify(v));
  }
  await visible('result');
  const s=await state(),data=await saved();
  assert.equal(s.phase,'win');assert.equal(data.level,L);
  assert.equal(data.best[L-1],s.stars);assert.equal(data.records[L-1],total);
  console.log('Level',L,total,'sips',s.stars,'stars,',((Date.now()-t)/1000).toFixed(1),'s');
 }
 await p.waitForTimeout(560);await shot('opening390');
 await tap('#mute');assert.equal((await saved()).muted,true);
 await p.waitForTimeout(210);assert.ok((await p.evaluate(()=>probe.rms))<.003);
 await tap('#mute');assert.equal((await saved()).muted,false);
 await tap('#pause');await visible('paused');
 const frozen=(await state()).t;await p.waitForTimeout(240);assert.equal((await state()).t,frozen);
 await tap('#pauseLevels');await visible('menu');await tap('#menuClose');await visible('paused');
 await tap('#resume');await finger('touchStart',...await at('#action'));
 await until(()=>watch.s.phase==='sip');await finger('touchCancel');
 await until(()=>watch.s.phase==='ready'&&!watch.s.down);assert.equal((await state()).miss,0);
 await finger('touchStart',...await at('#action'));await until(()=>watch.s.phase==='sip');
 await finger('touchEnd');await until(()=>watch.s.phase==='ready');assert.equal((await state()).miss,1);
 await tap('#retry');assert.equal((await state()).miss,0);
 // Keep holding until the result opens. Lifting must not trigger the retry button.
 await finger('touchStart',...await at('#action'));await visible('result');
 await finger('touchEnd');await p.waitForTimeout(130);
 assert.equal((await state()).phase,'lose');await shot('lose390');
 await tap('#next');await solve(1);await shot('win390');
 await tap('#next');assert.equal((await state()).level,2);await solve(2);
 for(const L of [7,13,19,25,31,36]){
  await choose(L,'#resultLevels');await p.waitForTimeout(300);await shot('level'+L+'-390');
  if(L===7){
   await finger('touchStart',...await lane(0));await until(()=>watch.s.asking);
   await shot('slide390');await finger('touchEnd');await until(()=>watch.s.phase==='ready');
   await tap('#retry');
  }
  await solve(L);
 }
 const data=await saved(),probe=await p.evaluate(()=>window.probe);
 assert.equal(data.best.filter(Boolean).length,8);
 assert.ok(probe.trusted>36);assert.ok(probe.peak>.01&&probe.peak<.91,JSON.stringify(probe));
 console.log('trusted touches',probe.trusted,'audio peak',probe.peak.toFixed(3),'mean fps',(probe.frames*1000/probe.space).toFixed(1));
 await tap('#again');assert.equal((await state()).phase,'ready');
 await tap('#mute');await p.reload();await until(()=>watch.s.level===36);
 assert.equal(await p.getAttribute('#mute','aria-pressed'),'true');
 assert.deepEqual((await saved()).best,data.best);
 await tap('#levels');await visible('menu');await shot('menu390');await tap('#menuClose');
 await p.close();
}
async function fallback(browser){
 const p=await browser.newPage({viewport:{width:320,height:568},deviceScaleFactor:1,hasTouch:true,isMobile:true});
 p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{
  Object.defineProperty(window,'localStorage',{get(){throw Error('blocked')}});
  window.AudioContext=undefined;window.webkitAudioContext=undefined;
  window.__mosquitoObserver=o=>window.watch=o;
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
