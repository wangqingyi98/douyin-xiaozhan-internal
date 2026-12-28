'use strict';
// Real Chrome time and native touch input. The observer only reads physics and layout.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),{createHash}=require('node:crypto');
const file=path.resolve(process.env.PEARL_FILE||path.join(__dirname,'../dist/index.html'));
const out=process.argv[2]?path.resolve(process.argv[2]):null;
const size=(process.env.PEARL_VIEWPORT||'390x844').split('x').map(Number);
const cpu=process.argv.includes('--2d');
const levels=[1,7,13,19,25,31,36];
const report={sha256:createHash('sha256').update(fs.readFileSync(file)).digest('hex'),size,cpu,errors:[],network:[],events:{},rounds:[]};
if(out)fs.mkdirSync(out,{recursive:true});
const aim=(s,attempt)=>{
  let v=({17:-1.94,18:-1.94,23:-1.68,24:-1.94,28:-1.94,29:2.35,32:-1.53,33:-2.18,36:-1.94})[s.n]||1.94;
  if(attempt)v=[v,-2.17,2.5,-1.65][attempt];
  const a=s.rim!=null?s.rim+Math.PI:1.571+v*s.elapsed;
  const r=s.rim!=null?135:s.n===32?161:attempt?143:154;
  return [r*Math.cos(a),r*Math.sin(a)]
};
async function main(){
  const b=await chromium.launch({channel:'chrome',headless:true,args:cpu?['--disable-webgl']:[]});
  const p=await b.newPage({viewport:{width:size[0],height:size[1]},isMobile:true,hasTouch:true,deviceScaleFactor:2,offline:true});
  p.setDefaultTimeout(8500);
  p.on('pageerror',e=>report.errors.push(e.message));p.on('request',r=>{if(/^https?:/.test(r.url()))report.network.push(r.url())});
  await p.addInitScript(()=>{
    window.__pearlObserver=x=>window.watch=x;
    window.logInput={};
    for(const type of ['touchstart','touchmove','touchend','touchcancel','pointerdown','pointermove','pointerup','pointercancel']){
      addEventListener(type,e=>{
       const k=e.type+'.'+String(e.isTrusted);
       logInput[k]=(logInput[k]||0)+1;
      },{passive:true,capture:true})
    }
  });
  const cdp=await p.context().newCDPSession(p);
  const read=()=>p.evaluate(()=>{
    const s=watch.s;
    return {n:s.level,phase:s.phase,down:s.down,elapsed:s.elapsed,time:s.time,remaining:s.remaining,
      duration:s.L.duration,stars:s.stars,mode:watch.mode(),blocks:s.blocks,rim:s.rim?.angle,tilt:Math.hypot(s.tilt.x,s.tilt.y),
      x:s.pearl.x,y:s.pearl.y,danger:s.danger,straws:s.straws.map(u=>[u.x,u.y]),trap:s.pearl.trap}
  });
  const shot=name=>out?p.screenshot({path:path.join(out,name+'.png'),scale:'css'}):Promise.resolve();
  const tap=sel=>p.locator(sel).tap();
  const shown=sel=>p.locator(sel).waitFor({state:'visible'});
  const ready=n=>p.waitForFunction(n=>window.watch?.s.level===n&&watch.s.phase==='ready'&&!watch.mode()&&watch.s.time>.1,n);
  const storage=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('pearl36.v1')));
  async function counts(){
    const local=await p.evaluate(()=>logInput);
    for(const [k,num] of Object.entries(local))report.events[k]=(report.events[k]||0)+num;
  }
  async function choose(n){
    if(await p.isHidden('#receipt'))await tap('#choose');
    await shown('#receipt');await tap('#tabs button[data-chapter="'+Math.floor((n-1)/6)+'"]');
    assert.equal(await p.locator('#rows button').count(),6);
    await tap('#rows button[data-level="'+n+'"]');await ready(n);
    assert.equal((await storage()).level,n);
  }
  let box,G;
  async function geometry(){
    box=await p.locator('#play').boundingBox();
    G=await p.evaluate(()=>watch.layout());
    return {box,layout:G}
  }
  const at=(x,y)=>({x:box.x+box.width*(210+x*G.scale)/420,y:box.y+box.height*(G.cy+y*G.scale)/G.H});
  const touch=(type,pos)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pos?[{...pos,id:41,radiusX:4,radiusY:4,force:.62}]:[]});
  async function play(n,attempt=0,fail=false){
    await ready(n);
    let s=await read(),frames=0,peak=0,edge=false,duo=false,tilted=false,exposed=false;
    const started=Date.now();
    await touch('touchStart',at(...(fail?s.straws[0]:aim(s,attempt))));
    await p.waitForFunction(()=>watch.s.phase==='play'&&watch.s.down);
    s=await read();
    while(s.phase==='play'){
      if(Date.now()-started>Math.max(60000,s.duration*6500))throw Error('Round stalled '+JSON.stringify(s));
      peak=Math.max(peak,s.danger);edge||=s.rim!=null;duo||=s.straws.length===2;
      tilted||=s.tilt>.1;exposed||=s.trap>.01;
      const target=fail?s.straws[0]:aim(s,attempt);
      await touch('touchMove',at(...target));
      frames++;
      await p.waitForTimeout(5);s=await read();
    }
    await touch('touchEnd');await shown('#advance');s=await read();
    const result={n,attempt,fail,phase:s.phase,stars:s.stars,frames,wall:(Date.now()-started)/1000,seconds:+s.elapsed.toFixed(2),
      blocks:s.blocks,peak:+peak.toFixed(3),edge,duo,tilted,exposed};
    console.log(JSON.stringify(result));report.rounds.push(result);
    assert(!s.down);assert(frames>4);assert.equal(s.n,n);
    if(fail){assert.equal(s.phase,'lose');await shot('loss');return}
    if(s.phase==='lose'&&attempt<3){
      await shot('retry-'+n+'-'+attempt);await tap('#advance');return play(n,attempt+1)
    }
    assert.equal(s.phase,'win');assert(s.stars>=1&&s.stars<=3);assert.equal(s.remaining,0);
    if(n===19)assert(duo);if(n===25)assert(tilted);if(n>=31)assert(edge);
    const saved=await storage();
    assert.equal(saved.best[n-1],s.stars);if(n<36)assert.equal(saved.level,n+1);
    assert.equal(await p.locator('#medals svg:not(.empty)').count(),s.stars);
    await shot('win-'+n);
  }
  try{
    await p.goto(pathToFileURL(file).href);await ready(1);
    report.initial=await geometry();report.renderer=await p.evaluate(()=>watch.renderer());
    await shot('opening');
    await tap('#mute');assert.equal((await storage()).muted,true);
    await counts();await p.reload();await ready(1);await geometry();
    assert.equal(await p.locator('#loudIcon').getAttribute('href'),'#mutedI');
    await tap('#mute');assert.equal((await storage()).muted,false);
    await tap('#choose');
    for(let i=0;i<6;i++){
      await tap('#tabs [data-chapter="'+i+'"]');assert.equal(await p.locator('#rows button').count(),6);
      assert.equal(await p.locator('#rows button').last().getAttribute('data-level'),String((i+1)*6));
    }
    await shot('book');await tap('#close');await ready(1);
    const hand=at(0,209),target=at(63,180);
    await touch('touchStart',hand);await touch('touchMove',target);
    await p.waitForFunction(()=>watch.s.pearl.x>13&&watch.s.down);
    await touch('touchCancel');await p.waitForFunction(()=>!watch.s.down);
    await tap('#pause');await shown('#pauseCard');
    const paused=await read();await p.waitForTimeout(335);assert.deepEqual(await read(),paused);
    await shot('pause');await tap('#resume');await p.waitForFunction(t=>watch.s.time>t+.05,paused.time);
    await tap('#pause');await tap('#pauseAgain');await ready(1);
    await play(1,0,true);await tap('#advance');await ready(1);
    assert((await storage()).records[0]>0);
    for(const n of levels){
      if(n!==1)await choose(n);
      if(n===7||n===19||n===36)await shot('ready-'+n);
      await play(n);
      if(n===1){
        await tap('#advance');await ready(2);
        await tap('#pause');await tap('#pausePick');await shown('#receipt');
        assert.equal(await p.locator('#rows [data-level="1"] .stars svg:not(.empty)').count(),(await storage()).best[0]);
      }
    }
    await tap('#advance');await shown('#receipt');
    report.progress=await storage();
    const total=await p.locator('#total').textContent();
    assert.equal(report.progress.best.filter(Boolean).length,levels.length);
    assert(total.includes(levels.length+'/36')&&total.includes(report.progress.best.reduce((a,x)=>a+x,0)+' 星'));
    await shot('progress');await counts();await p.reload();await ready(report.progress.level);
    assert.deepEqual(await storage(),report.progress);
    await choose(36);await tap('#retry');await ready(36);await counts();
    assert(report.events['touchmove.true']>250);assert(report.events['pointercancel.true']>=1);
    assert(Object.keys(report.events).every(k=>k.endsWith('.true')));
    assert.deepEqual(report.errors,[]);assert.deepEqual(report.network,[]);
    report.passed=true;console.log('PASS',report.sha256,report.renderer,total,report.events);
  }catch(e){
    report.failure=e.message;
    try{report.stoppedAt=await read();console.error(report.stoppedAt);await shot('failed')}catch{}
    throw e;
  }finally{
    if(out)fs.writeFileSync(path.join(out,'touch.json'),JSON.stringify(report,null,2));
    await b.close()
  }
}
main().catch(e=>{console.error(e);process.exitCode=1});
