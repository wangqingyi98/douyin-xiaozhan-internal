'use strict';
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright'),catalog=require('../games.json');
const dir=path.resolve(process.argv[2]||path.join(__dirname,'../../play')),width=Number(process.argv[3])||390,height=Number(process.argv[4])||844;
const name='十二款小游戏随身版.html',url=pathToFileURL(path.join(dir,name)).href;
const out=path.join(__dirname,'../qa/phone'+width);fs.mkdirSync(out,{recursive:true});
const progress=[],errors=[],network=[];
const log=(...e)=>console.log(...e);
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:process.env.CANVAS?['--disable-webgl']:[]});
 const p=await b.newPage({viewport:{width,height},deviceScaleFactor:1,hasTouch:true,isMobile:width<=480,offline:true,acceptDownloads:true});
 p.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url())});
 p.on('pageerror',e=>errors.push(e.message));p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,300))});
 p.setDefaultTimeout(5500);
 const shot=name=>p.screenshot({path:path.join(out,name+'.png'),scale:'css'}),tap=s=>p.locator(s).tap();
 const home=async()=>{await p.locator('#shelf').waitFor();assert.equal(p.frames().length,1)};
 const stage=async i=>{
  await p.waitForFunction(i=>!document.querySelector('#stage').hidden&&document.querySelector('#wait').hidden&&document.title.startsWith(i),catalog[i].title);
  const f=p.frames()[1];assert(f);assert.equal(await p.locator('#current').innerText(),catalog[i].title);
  assert(p.url().endsWith('#'+catalog[i].id));
  await f.locator('canvas').first().waitFor({state:'attached'});await f.evaluate(()=>document.fonts.ready);
  const over=await p.evaluate(()=>['current','home','stats'].filter(id=>{const t=document.getElementById(id),r=t.getBoundingClientRect();return t.scrollWidth>t.clientWidth+1||r.left<0||r.right>innerWidth+1}));
  assert.deepEqual(over,[]);return f
 };
 try{
  await p.goto(url);await home();
  for(let i=0;i<5;i++){
   await tap('[data-filter="'+i+'"]');assert.equal(await p.locator('.game:visible').count(),[12,6,3,2,1][i]);
  }
  await tap('#draw');await stage(11);await tap('#home');await home();
  await tap('#favs');assert(await p.locator('#empty').isVisible());assert(await p.locator('#draw').isDisabled());
  await tap('#empty button');await p.locator('.save').first().tap();await p.reload();await home();await tap('#favs');
  assert.equal(await p.locator('.game:visible').count(),1);await tap('#draw');await stage(0);await p.goBack();await home();
  await p.goForward();await stage(0);await tap('#home');await home();
  await p.locator('.save').first().tap();assert(await p.locator('#empty').isVisible());await tap('#empty button');
  assert.equal(await p.locator('.game:visible').count(),12);log('Filter, favorite, random, back, forward passed',width);
  for(let [i,g] of catalog.entries()){
   const a=p.locator('#games a').nth(i),before=Date.now();await a.tap();const f=await stage(i);
   const alt=[3,5,11].includes(i),side=[2,8].includes(i),page=[1,6,9].includes(i),mute=alt?'#sound':'#mute';
   const read=()=>f.evaluate(k=>JSON.parse(localStorage.getItem(k)),g.storage);
   await f.locator(mute).waitFor();const time=Date.now()-before;
   await p.waitForTimeout(240);await shot(g.id+'-opening');
   await f.tap(mute);await p.waitForTimeout(80);assert((await read())?.muted,g.id+' mute');
   await f.tap(side?'#levels':'#choose');
   await f.tap(alt?'#progress button:nth-child(6)':page?'[data-page="5"]':'[data-chapter="5"]');
   await f.locator('[data-level="36"]').waitFor();
   await p.waitForTimeout(110);await shot(g.id+'-select');
   await f.tap('[data-level="36"]');await p.waitForTimeout(210);
   const q=await read();assert.equal(q.level||q.current||q.resume,36,g.id+' save '+JSON.stringify(q).slice(0,110));
   await shot(g.id+'-36');await tap('#home');await home();
   const label=await p.locator('#resume span').innerText();assert(label.includes(g.title)&&label.includes('36'),g.id+label);
   await tap('#resume');const sf=await stage(i);await sf.locator(mute).waitFor();await p.waitForTimeout(90);
   const q2=await sf.evaluate(k=>JSON.parse(localStorage.getItem(k)),g.storage);
   assert(q2.muted);assert.equal(q2.level||q2.current||q2.resume,36);await tap('#home');await home();
   progress.push({id:g.id,time,level:36});log(g.id,'OK',time+'ms');assert.deepEqual(errors,[])
  }
  await p.goto(url+'#moon-mender');await stage(10);await p.reload();await stage(10);await tap('#home');await home();
  await shot('returned');assert.deepEqual(network,[]);assert.deepEqual(errors,[]);
  log('All pocket tests passed',width);
 }catch(e){await shot('failure').catch(()=>{});console.error('url',p.url().slice(-64),errors.slice(0,3));throw e}
 finally{fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({width,height,progress,errors,network},null,2));await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
