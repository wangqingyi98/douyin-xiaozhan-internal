// Real main.js + real pointer dispatch. Only the host API and local file delivery are simulated.
const fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright');
const R=__dirname,T=path.join(R,'test-009'),U=path.join(R,'test-008');
const assert=require('node:assert/strict');
const out=path.join(R,'ignored-results'); fs.mkdirSync(out,{recursive:true});
const old=process.argv[2]==='old', dir=old?U:T;
const log=[];
async function one(browser,test,detail=false){
 const p=await browser.newPage({viewport:{width:390,height:845},deviceScaleFactor:2});
 const faults=[],requests=[],warnings=[],label=(old?'old-':'new-')+test+(detail?'-direct':'');
 const isHeld=s=>test==='cloud'?false:test==='glyph'?s.includes('glyph'):test==='pack'?(old?['/scenes/detail.js']:['/scenes/kit.js','/scenes/prints.js']).includes(s):
   test==='offline'?/\/(detail|candy|craft|dream|memo|inkset|prints)\/|scenes\/(kit|prints|dream|craft|inkset|memo|candy)\.js/.test(s):false;
 let unblock;const hold=new Promise(r=>unblock=r);
 p.on('pageerror',e=>faults.push(e.message));
 p.on('console',m=>{if(['warning','error'].includes(m.type()))warnings.push(m.text().slice(0,140))});
 await p.route('**/*',async r=>{
  const u=new URL(r.request().url()),s=u.pathname;
  if(u.hostname!=='game.local')return r.abort();
  if(s==='/')return r.fulfill({contentType:'text/html; charset=utf-8',body:'<!doctype html><meta charset=utf-8><style>body{margin:0;overflow:hidden}canvas{display:block;width:100vw;height:100vh;touch-action:none}</style><body></body>'});
  const f=path.resolve(dir,'.'+s);
  if(!f.startsWith(dir+path.sep)||!fs.existsSync(f)){faults.push('missing '+s);return r.abort()}
  requests.push(s);
  if(isHeld(s))await hold;
  if(p.isClosed())return;
  if(s==='/main.js')return r.fulfill({contentType:'application/javascript; charset=utf-8',body:fs.readFileSync(f,'utf8')+'\nwindow.probe=()=>({scene:activeName,state:active?.inspect?.(),live:wanted});'});
  return r.fulfill({path:f})
 });
 try{
 await p.goto('http://game.local/');
 await p.evaluate(async ({detail,test})=>{
  window.boot=performance.now();window.times={};window.hostState=detail?'detail':'feed';
  window.emit=(scene,visible=true)=>{window.hostState=scene;life({scene,visible,type:visible?'show':'hide'})};
  window.writes=[];
  const readGate=new Promise(ok=>window.releaseCloud=ok);
  window.dy={
    deferFeedReady(){return ()=>times.ready=performance.now()-boot},
    enterDetail(){window.begin=performance.now();emit('detail');return Promise.resolve()},
    watchSafeArea(fn){fn({safeArea:{left:11,top:52,right:379,bottom:807},avoidAreas:[]});return {supportsChanges:true,unsubscribe(){}}},
    onLifecycleChange(fn){window.life=fn;window.begin=performance.now();emit(hostState)},
    loadArchive:()=>['cloud','offline'].includes(test)?readGate:Promise.resolve({ok:true,exist:false}),
    saveArchive:async s=>{writes.push(JSON.parse(s));return {ok:true}}
  };
  await import('/main.js');
  window.obs=()=>{if(!window.probe)return;const s=probe().state;if(s&&s.modal==='gallery'&&s.buttons?.length>10)times.gallery??=performance.now()-begin;else if(!s)requestAnimationFrame(obs)};
  window.tapAt=(x,y)=>{for(const type of ['pointerdown','pointerup'])document.querySelector('canvas').dispatchEvent(new PointerEvent(type,{clientX:x*390/720,clientY:y*845/1560,pointerId:1,bubbles:true}))};
  window.tapKey=k=>{let b=probe().state.buttons.find(b=>b[0]===k);if(!b)throw Error('button lost: '+k);tapAt(b[1],b[2]);return probe().state.modal};
  if(detail)obs()
 },{detail,test});
 if(!detail){await p.waitForFunction(()=>times.ready!=null,null,{timeout:3000});await p.evaluate(()=>{tapAt(360,775);obs()})}
 if(old&&test!=='normal'){
  await p.waitForTimeout(2200);
  assert.equal(await p.evaluate(()=>probe().scene),'');
 }else{
  await p.waitForFunction(()=>times.gallery!=null,null,{timeout:2300});await p.waitForTimeout(580)
 }
 await p.screenshot({path:path.join(out,label+'.png')});
 const row={label,...await p.evaluate(()=>({times,scene:probe().scene,writes:writes.length,buttons:probe().state?.buttons.length||0})),held:requests.filter(isHeld)};
 if(!old){
  assert.equal(row.scene,'detail');assert.ok(row.buttons>=20);assert.equal(row.writes,0);
  if(test!=='normal')assert.ok(row.times.gallery<800);
  await p.evaluate(()=>tapKey('立绘'));
  await p.waitForFunction(()=>probe().state.pg===3);
  await p.waitForTimeout(350);
  await p.screenshot({path:path.join(out,label+'-portraits.png')});
  await p.evaluate(()=>tapKey('自由拼  +'));await p.waitForFunction(()=>probe().state.buttons.some(x=>x[0]==='free16'));
  await p.evaluate(()=>tapKey('free16'));
  await p.waitForFunction(()=>probe().state.phase==='edit'&&probe().state.modal==='',null,{timeout:8500});
  await p.waitForTimeout(90);
  await p.evaluate(()=>tapKey('填色'));await p.waitForTimeout(65);await p.evaluate(()=>tapAt(360,780));
  await p.waitForFunction(()=>probe().state.count===256&&probe().state.buttons.some(b=>b[0]==='拼好了'));row.free16=256;
  await p.evaluate(()=>tapKey('拼好了'));await p.waitForFunction(()=>probe().state.buttons.some(b=>b[0]==='铺上熨烫纸'));
  await p.evaluate(()=>tapKey('铺上熨烫纸'));await p.waitForTimeout(100);
  await p.mouse.move(130,407);await p.mouse.down();await p.mouse.move(310,407,{steps:18});await p.mouse.up();
  await p.waitForTimeout(330);
  row.heat=await p.evaluate(()=>probe().state.heat);assert.ok(row.heat>.2);
  await p.screenshot({path:path.join(out,label+'-iron.png')});
  await p.evaluate(()=>{emit('detail',false);emit('detail');emit('feed')});
  await p.waitForFunction(()=>probe().scene==='feed');
  await p.evaluate(()=>emit('detail'));
  await p.waitForFunction(()=>probe().state?.phase==='iron');row.reenter=true;
  if(['cloud','offline'].includes(test))assert.equal(await p.evaluate(()=>writes.length),0);
 }
 assert.deepEqual(faults,[]);row.warnings=warnings;log.push(row);
 console.log(JSON.stringify(row));fs.writeFileSync(path.join(out,(old?'before':'after')+'.json'),JSON.stringify(log,null,2));
 }catch(e){console.log(label,'errors',faults,warnings,'state',await p.evaluate(()=>[window.times,window.probe?.().scene,window.probe?.().state?.modal,window.probe?.().state?.phase,window.probe?.().state?.buttons?.map(b=>b[0])]));throw e}
 finally{unblock();await p.close()}
}
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{
  const names=process.argv.slice(3);const cases=names.length?names:old?['normal','cloud','glyph','pack']:['normal','cloud','glyph','offline','pack','offline-direct','normal-direct'];
  for(let i=0;i<cases.length;i+=3)await Promise.all(cases.slice(i,i+3).map(v=>one(b,v.split('-')[0],v.includes('-direct'))))
 }finally{await b.close()}
 console.log('PASS',log.length)
})().catch(e=>{console.error(String(e).slice(0,500));process.exitCode=1})
