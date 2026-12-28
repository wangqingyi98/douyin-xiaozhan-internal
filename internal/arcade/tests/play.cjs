'use strict';
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const dir=path.resolve(process.argv[2]||path.join(__dirname,'../../play'));
const root=path.resolve(process.argv[3]||path.join(__dirname,'../..'));
const name='十二款小游戏随身版.html',url=pathToFileURL(path.join(dir,name)).href;
const out=path.join(__dirname,'../qa/results');fs.mkdirSync(out,{recursive:true});
const errors=[],network=[],results=[];
function setup(id){
 const pilot=path.join(root,id,'tests');
 const s=fs.readFileSync(path.join(pilot,'journey.cjs'),'utf8'),code=s.slice(s.indexOf('function install(){'),s.indexOf('async function main(){'));
 const mod=require(path.join(pilot,'model.cjs'));
 return '(()=>{if(window===top||!top.location.hash.endsWith("'+id+'"))return;'+code+';window.'+(id==='last-pearl'?'bot='+mod.aim.toString():'plan='+mod.plan.toString())+';install()})();'
}
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--disable-webgl']});
 const p=await b.newPage({viewport:{width:375,height:812},deviceScaleFactor:1,hasTouch:true,isMobile:true,offline:true,acceptDownloads:true});
 p.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url())});
 p.on('pageerror',e=>errors.push(e.message));p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,300))});
 p.setDefaultTimeout(7000);
 for(let id of ['last-pearl','moon-mender'])await p.addInitScript({content:setup(id)});
 const shot=name=>p.screenshot({path:path.join(out,name+'.png'),scale:'css'});
 async function start(id){
  await p.locator('a[href="#'+id+'"]').tap();
  await p.waitForFunction(()=>document.querySelector('#wait').hidden&&document.querySelector('iframe'));
  const f=p.frames()[1];await f.waitForFunction(()=>!!window.watch,null,{polling:45});return f
 }
 async function gameTap(f,id){
  const r=await f.locator(id).boundingBox();assert(r&&r.width,id);
  await p.touchscreen.tap(r.x+r.width/2,r.y+r.height/2);await f.evaluate(()=>step())
 }
 async function saved(n){
  await p.waitForFunction(()=>document.getElementById('stats').innerText.includes('1/36'));
  await shot('win'+n);await p.tap('#home');await p.locator('#shelf').waitFor();
  assert((await p.locator('#tally').innerText()).includes(n+'/432'));
  assert.equal((await p.locator('#sum').innerText()).trim(),''+n*3);
  await p.reload();await p.locator('#shelf').waitFor();assert((await p.locator('#tally').innerText()).includes(n+'/432'));
  assert.equal((await p.locator('#sum').innerText()).trim(),''+n*3);await shot('reload'+n)
 }
 try{
  await p.goto(url);
  let f=await start('last-pearl');
  let final=await f.evaluate(()=>runPart({variant:0,frames:300}));
  console.log('pearl',final);results.push(final);assert.equal(final.phase,'win');assert.equal(final.stars,3);
  await saved(1);f=await start('moon-mender');
  for(let k=0;k<7;k++){final=await f.evaluate(()=>draw());if(final.phase==='win')break}
  console.log('moon',final);results.push(final);assert.equal(final.phase,'win');assert.equal(final.stars,3);
  await gameTap(f,'#print');await f.locator('#canvasArt').evaluate(el=>el.decode());await shot('art');
  const pending=p.waitForEvent('download');await gameTap(f,'#download');const d=await pending;
  const to=path.join(out,'moongame.png');await d.saveAs(to);const raw=fs.readFileSync(to);
  assert(raw.length>180000);assert.equal(raw.readUInt32BE(16),1080);assert.equal(raw.readUInt32BE(20),1620);
  await gameTap(f,'#hideCard');await saved(2);
  await p.waitForTimeout(180);await shot('complete');
  assert.deepEqual(network,[]);assert.deepEqual(errors,[]);console.log('Pocket game score / reload / picture download passed');
 }catch(e){await shot('error').catch(()=>{});console.error(errors.slice(0,4));throw e}
 finally{fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({results,errors,network},null,2));await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
