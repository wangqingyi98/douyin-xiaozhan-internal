/* Optional browser acceptance run. Set PLAYWRIGHT_PATH if Playwright is not
   in the local module path. No automation hook ships in the game itself. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const crypto=require('node:crypto'),os=require('node:os');
const url=pathToFileURL(path.join(__dirname,'../dist/index.html')).href,key='hedgehog-salon.v1';
const output=process.env.SALON_SHOTS;
if(output)fs.mkdirSync(output,{recursive:true});
async function run(){
 const browser=await chromium.launch({headless:true,channel:process.env.CHROME_CHANNEL||'chrome'});
 const problems=[];
 try{
  const context=await browser.newContext({hasTouch:true,isMobile:true,deviceScaleFactor:2,acceptDownloads:true,viewport:{width:390,height:844},locale:'zh-CN'});
  await context.addInitScript(()=>{
   const probe={notes:0,starts:0,frames:[],sounds:[],touches:0};
   window.probe=probe;
   // Observe the exported factories from outside. No player positions, score
   // data or clocks are modified. Game input comes through Chrome's touch API.
   for(const name of ['SalonGame','SalonView','SalonAudio']){
    Object.defineProperty(window,name,{configurable:true,set(lib){
     const orig=lib.create;
     lib.create=function(...args){
      const instance=orig(...args);
      if(name==='SalonGame')probe.state=instance.s;
      if(name==='SalonView'){
       probe.layout=instance.m;const paint=instance.paint;
       instance.paint=dt=>{
        const before=performance.now();paint(dt);
        probe.frames.push(performance.now()-before)
       }
      }
      if(name==='SalonAudio'){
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
    const m=probe.layout,r=document.querySelector('#stage').getBoundingClientRect(),k=r.width/420;
    return [r.x+m.x*k,r.y+m.y*k,k*m.z]
   });
   return p=>({x:x+p.x*z,y:y+p.y*z})
  }
  await load();
  for(const [width,height] of [[320,568],[375,667],[430,932],[980,760],[390,844]]){
   await page.setViewportSize({width,height});await sleep(235);
   const boxes=await page.evaluate(()=>{
    const r=id=>document.getElementById(id).getBoundingClientRect(),scale=r('stage').width/420,m=probe.layout;
    return {top:r('tools').top,nav:r('tools').bottom,title:r('headline').top,hint:r('reference').bottom,
     potTop:(m.y-140*m.z)*scale,potEnd:(m.y+154*m.z)*scale,meter:r('hint').top,
     foot:r('controls').bottom,width:innerWidth,height:innerHeight,overflow:document.body.scrollWidth-innerWidth,
     button:r('pause').width,
     faces:document.fonts.check('30px Curls','刺')}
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
  const drag=async(a,b,pic='',raw=false)=>{
   const from=raw?a:pos({x:a[0],y:a[1]}),to=pos({x:b[0],y:b[1]});
   await dispatch('touchStart',from);await sleep(42);
   for(let j=1;j<=5;j++){
    await dispatch('touchMove',{x:from.x+(to.x-from.x)*j/5,y:from.y+(to.y-from.y)*j/5});
    await sleep(20);
    if(j===4&&pic)await shot(pic)
   }
   await dispatch('touchEnd');await sleep(78)
  };
  const curl=async(q,pic='')=>{
   await drag([q.ax,q.ay],[q.ax+q.goal*59,q.ay+(q.goal?0:-39)],pic);
   const actual=(await read()).locks[q.id];
   assert(Math.abs(actual.rest-actual.goal)<.13,'failed lock '+JSON.stringify(actual))
  };
  const first=await read();assert.equal(first.shootable,false);
  await tap('#shutter');assert.equal((await read()).phase,'ready');
  await tap('#reference');await sleep(160);await shot('requested');await tap('#primary');
  await curl(first.locks[0],'curling');
  assert.equal((await read()).miss,1);assert.equal((await read()).hand,null);
  const audible=await page.evaluate(async()=>{
   let a=0;const z=new Float32Array(2048);
   for(let i=0;i<12;i++){probe.check.getFloatTimeDomainData(z);for(const v of z)a=Math.max(a,Math.abs(v));await new Promise(r=>setTimeout(r,16))}
   return [probe.ctx.state,probe.notes,probe.starts,a]
  });
  assert.equal(audible[0],'running');assert(audible[1]>0&&audible[2]>0&&audible[3]>.0001);
  await tap('#pause');const now=(await read()).elapsed;await sleep(310);
  assert.equal((await read()).elapsed,now);await tap('#resume');await sleep(180);assert((await read()).elapsed>now);
  await tap('#retry');assert.equal((await read()).phase,'ready');
  await tap('#mute');assert((await saved()).muted);await load();assert((await saved()).muted);
  assert.equal(await page.locator('#mute').getAttribute('aria-label'),'开启声音');await tap('#mute');
  console.log('PASS elastic curl, pause, restart, mute persistence, live AudioContext',audible);
  const center=async selector=>{
   const box=await page.locator(selector).boundingBox();assert(box,selector);
   return {x:box.x+box.width/2,y:box.y+box.height/2}
  };
  const spray=async(pic='')=>{
   await tap('#spray');await drag([-135,-109],[130,-111],pic);
  };
  const finish=async(id)=>{
   const L=(await read()).L;
   if((await read()).tool!=='iron')await tap('#iron');
   for(let round=0;round<3;round++){
    const current=await read();
    for(const q of current.locks){
     if(Math.abs(q.goal-q.rest)>.129)await curl(q)
    }
    if(L.fixed)await spray(id===36&&round===0?'mist':'');
    const t=await read();if(!t.miss&&!t.damp)break;
    await tap('#iron')
   }
   if(L.dress){
    await tap('#clip');await sleep(142);if(id===36)await shot('accessories');
    for(let i=0;i<3;i++){
     if(L.pins[i]<0)continue;
     const a=await center('[data-pin="'+L.pins[i]+'"]');
     await drag(a,[i===1?0:i===0?-102:102,i===1?-78:-61],id===36&&i===1?'crown':'',true);
     assert.equal((await read()).pins[i],L.pins[i])
    }
   }
   const current=await read();
   assert(current.shootable,'missing '+JSON.stringify([current.miss,current.damp,current.pinLeft]));
   await sleep(250);await shot('styled-'+id);
   await tap('#shutter');await phase('win');await sleep(300);await shot('done-'+id);
   console.log('PASS real-time touch client',id,'stars',(await read()).stars,'turns',current.turns);
  };
  async function download(tag){
   const [file]=await Promise.all([page.waitForEvent('download'),tap('#save')]);
   const where=output?path.join(output,tag+'.png'):path.join(os.tmpdir(),'salon-'+process.pid+'-'+tag+'.png');
   await file.saveAs(where);
   const bytes=fs.readFileSync(where);assert(bytes.length>125000);assert.equal(bytes.readUInt32BE(0),0x89504e47);
   assert.equal(bytes.readUInt32BE(16),1080);assert.equal(bytes.readUInt32BE(20),1350);
   const expected=await page.evaluate(()=>document.querySelector('#print').toDataURL('image/png').split(',')[1]);
   assert(bytes.equals(Buffer.from(expected,'base64')));
   const digest=crypto.createHash('sha256').update(bytes).digest('hex');
   console.log('PASS PNG',tag,file.suggestedFilename(),'1080x1350',bytes.length,'bytes');return digest
  }
  await finish(1);
  const firstPrint=await download('portrait');
  assert((await saved()).records[0]?.bends.length===3);
  await tap('#primary');assert.equal((await read()).level,2);await load();
  assert.equal((await read()).level,2);
  await tap('#album');await sleep(142);await shot('album');
  assert.equal(await download('reopened'),firstPrint);await tap('#primary');
  await tap('#choose');await sleep(167);await shot('chapters');await tap('#forward');await tap('#back');await tap('#dismiss');
  await goto(15);await finish(15);await tap('#primary');
  await goto(19);
  const q=(await read()).locks;
  await curl(q[0]);await tap('#spray');await drag([q[0].ax,q[0].ay],[q[0].ax-7,q[0].ay]);
  await tap('#iron');await curl(q[2]);
  await page.waitForFunction(()=>probe.state.warning,undefined,{timeout:20000});
  await shot('warning');
  await page.waitForFunction(()=>probe.state.sneezes>0,undefined,{timeout:10000});await shot('sneeze');
  const after=await read();
  assert(after.locks[0].set);assert.equal(after.locks[2].rest,0);
  await finish(19);await tap('#primary');
  await goto(25);await finish(25);await tap('#primary');
  await goto(36);await shot('final');await finish(36);
  const portrait=await download('royal');assert.notEqual(portrait,firstPrint);
  await tap('#seeAlbum');await tap('#prevPhoto');await sleep(175);await shot('album-saved');
  await tap('#nextPhoto');assert.equal(await download('royal-reopened'),portrait);
  await tap('#primary');await tap('#primary');assert.equal(await page.locator('#grid').isVisible(),true);
  const data=await saved();assert.equal(data.records.length,36);
  for(const n of [1,15,19,25,36])assert(data.records[n-1].stars>0);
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
