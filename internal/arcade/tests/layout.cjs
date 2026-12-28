'use strict';
const path=require('path'),fs=require('fs'),assert=require('assert/strict'),{pathToFileURL}=require('url');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const out=path.resolve(__dirname,'../qa');fs.mkdirSync(out,{recursive:true});
const basedir=path.resolve(process.argv[2]||path.resolve(__dirname,'../../play'));
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true});
try{
 const p=await b.newPage({offline:true,deviceScaleFactor:1,hasTouch:true});let problems=[];
 p.on('pageerror',e=>problems.push(e.message));p.on('console',e=>{if(e.type()==='error')problems.push(e.text().slice(0,180))});
 await p.goto(pathToFileURL(path.join(basedir,'十二款小游戏随身版.html')).href);
 await p.evaluate(()=>Promise.all([document.fonts.ready,...[...document.images].map(i=>i.decode())]));
 for(let width of [1440,1120,900,745,535,415,390,360,320]){
  const height=width<500?844:900;await p.setViewportSize({width,height});
  const layout=await p.evaluate(()=>{
   const $=x=>Array.from(document.querySelectorAll(x)),box=x=>x.getBoundingClientRect();
   return [document.body.scrollWidth,Math.round(document.querySelector('main').offsetHeight),
    $('.title, .details,button,h1,.mark p').filter(el=>el.scrollWidth>el.clientWidth+1).map(e=>[e.innerText,e.scrollWidth,e.clientWidth]),
    $('.title').map(e=>Math.round(e.offsetHeight/parseFloat(getComputedStyle(e).lineHeight))).join(''),
    $('.cover').map(e=>Math.round(box(e).width)+'x'+Math.round(box(e).height)).slice(0,1)]
  });
  console.log(width,JSON.stringify(layout));if(layout[0]>width||layout[2].length)problems.push([width,layout]);
  if([1440,320,390,1120].includes(width))await p.screenshot({path:path.join(out,'desk'+width+'.png'),fullPage:width!==1120,scale:'css'})
 }
 assert.deepEqual(problems,[]);
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
