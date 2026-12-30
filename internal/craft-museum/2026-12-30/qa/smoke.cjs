'use strict';
// Offline web only. Exercise real touch targets in all forty exported single-file games.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const root=path.resolve(process.argv[2]||path.resolve(__dirname,'..','play'));
async function check(browser,file,wide){
 const width=wide?852:393,height=wide?393:852,W=wide?960:420,H=wide?540:760;
 const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,hasTouch:true,isMobile:true,offline:true,locale:'zh-CN',serviceWorkers:'block'});
 let errors=[];
 try{
  const page=await context.newPage();
  page.setDefaultTimeout(8500);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{if(/^https?:/i.test(r.url()))errors.push('external request')});
  await page.goto(pathToFileURL(file).href+'?test=1');
  async function state(phase,level){
   await page.waitForFunction(([phase,n])=>{const v=window.__gameView?.();return v?.phase===phase&&v.level===n},[phase,level]);
   const s=await page.evaluate(()=>window.__gameView());
   assert.equal(s.progress.best.length,36);
   return s
  }
  await state('play',1);
  const b=await page.locator('canvas').boundingBox();
  assert(b&&b.width>150&&b.height>245&&Math.abs(b.width/b.height-W/H)<.009);
  const tap=(x,y)=>page.touchscreen.tap(b.x+x*b.width/W,b.y+y*b.height/H);
  await tap(46,26);await state('levels',1);
  await tap(wide?816:365,wide?462:680);await state('play',36);
  await page.reload();assert.equal((await state('play',36)).progress.level,36);
  await tap(46,26);await state('levels',36);
  await tap(wide?256:55,wide?122:140);await state('play',1);
  assert.deepEqual(errors,[]);
  return path.basename(file,'.html')
 }finally{await context.close()}
}
async function main(){
 const queue=[],complete=[],failed=[];
 for(const wide of [false,true]){
  const dir=path.join(root,wide?'横屏手艺':'竖屏手艺','试玩');
  const files=fs.readdirSync(dir).filter(f=>f.endsWith('.html'));
  assert.equal(files.length,20);
  for(const f of files)queue.push([path.join(dir,f),wide])
 }
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-networking','--disable-component-update','--no-first-run','--mute-audio']});
 try{
  async function worker(){
   while(queue.length){
    const [file,wide]=queue.shift();
    try{complete.push(await check(browser,file,wide))}catch(e){failed.push([path.basename(file),e.message.slice(0,150)])}
   }
  }
  await Promise.all([worker(),worker(),worker()])
 }finally{await browser.close()}
 console.log(JSON.stringify({tested:complete.length+failed.length,passed:complete.sort(),failed},null,1));
 assert.equal(failed.length,0);assert.equal(new Set(complete).size,40)
}
main().catch(e=>{console.error(e);process.exitCode=1})