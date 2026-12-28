'use strict';
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright'),catalog=require('../games.json');
const dir=path.resolve(process.argv[2]||path.join(__dirname,'../../play')),errors=[],network=[];
const home=pathToFileURL(path.join(dir,'十二款小游戏试玩.html')).href;
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 const p=await b.newPage({viewport:{width:393,height:852},deviceScaleFactor:1,isMobile:true,hasTouch:true,offline:true});
 p.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url())});
 p.on('console',x=>{if(x.type()==='error')errors.push(x.text().slice(0,250))});
 p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(9000);
 try{
  await p.goto(home);assert.equal(await p.locator('a').count(),12);
  for(let [i,g] of catalog.entries()){
   const f=pathToFileURL(path.join(dir,g.file)).href;
   await p.locator('.game a').nth(i).tap();await p.waitForURL(f);
   await p.locator('canvas').first().waitFor({state:'attached'});
   await p.tap([2,8].includes(i)?'#levels':'#choose');
   const btn=p.locator('[data-level="1"]');await btn.waitFor();assert.equal(await p.locator('[data-level]:visible').count(),6);
   await btn.tap();console.log(g.id,await p.title());assert.equal(p.url(),f);
   await p.goBack();await p.waitForURL(home);await p.locator('#shelf').waitFor();
   assert((await p.locator('#resume span').innerText()).includes(g.title));assert.deepEqual(errors,[]);
  }
  await p.tap('#resume');await p.waitForURL(pathToFileURL(path.join(dir,catalog.at(-1).file)).href);
  assert.deepEqual(network,[]);assert.deepEqual(errors,[]);console.log('All 12 standalone links, level menus and browser back are OK');
 }catch(e){console.error(p.url().slice(-140),network,errors);throw e}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
