'use strict';
// Verify the two surface renderers against live game physics in a browser.
// No dependency is needed by the game itself.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const out=path.resolve(process.argv[2]||'tea-checks');fs.mkdirSync(out,{recursive:true});
const game=path.resolve(__dirname,'..'),read=n=>fs.readFileSync(path.join(game,'src',n+'.js'),'utf8');
const code=['levels','physics','tea'].map(read).join('\n');
const image=fs.readFileSync(path.join(game,'assets/tea.webp')).toString('base64');
async function check(useGL){
 const browser=await chromium.launch({channel:'chrome',headless:true,args:useGL?[]:['--disable-webgl']});
 const label=useGL?'gl':'2d',errors=[],requests=[];
 try{
  const p=await browser.newPage({viewport:{width:1080,height:720},offline:true});
  p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())});
  await p.setContent('<!doctype html><meta charset="utf-8"><style>body{margin:0;background:#512512}</style><canvas id="contact" width=1080 height=720></canvas><script>'+code+'</script>');
  const meta=await p.evaluate(async image=>{
   const picture=new Image();picture.src='data:image/webp;base64,'+image;await picture.decode();
   const sheet=document.getElementById('contact').getContext('2d');
   const c=document.createElement('canvas');c.width=c.height=540;
   const g=c.getContext('2d');g.translate(270,270);g.scale(1.5,1.5);
   let tea;
   const game=PearlPlay.create((...args)=>tea?.event(...args)),s=game.s;
   const before=performance.now();tea=PearlTea.create({picture,dpr:1.5,flow:game.flow});
   const startup=performance.now()-before;
   window.test=(stage,active)=>{
    const n=1+stage*6;
    let times=[],steps=0;
    game.reset(n);tea.reset(n);tea.render(g,s,0);
    if(active)game.press(0,98);
    const snap=()=>{
     const pix=document.createElement('canvas');pix.width=pix.height=128;
     const ctx=pix.getContext('2d',{willReadFrequently:true});ctx.drawImage(c,0,0,128,128);
     return ctx.getImageData(0,0,128,128).data
    };
    const base=snap();
    if(active)for(let j=0;j<84;j++){
     const t=j/60;
     game.move(116*Math.sin(t*2.57),92*Math.cos(t*2.57));game.tick(1/60);
     const start=performance.now();tea.render(g,s,1/60);
     if(j>12)times.push(performance.now()-start);
     steps++
    }
    const pix=snap();let sum=0,total=0;
    for(let j=0;j<pix.length;j+=4){
     if(pix[j+3]<252)continue;
     sum+=Math.abs(pix[j+1]-base[j+1]);total++
    }
    sheet.drawImage(c,(stage%3)*360,Math.floor(stage/3)*360,360,360);
    return {n:s.level,steps,pixels:total,difference:+(sum/total).toFixed(3),meanMs:+(times.reduce((a,b)=>a+b,0)/(times.length||1)).toFixed(2),
      mode:tea.mode,blocked:s.straws.map(t=>t.blocked),phase:s.phase,frameOutside:pix[3]}
   };
   window.finish=()=>{
    tea.destroy();
    // Without art or an external flow function the pressure solver must still
    // react immediately to collision location, suction strength and ice cover.
    const simple=PearlTea.create(),u=game.reset(1);
    const cut=document.createElement('canvas');cut.width=cut.height=160;
    const cg=cut.getContext('2d',{willReadFrequently:true});
    const sample=(force,blocking,hit)=>{
     simple.reset(1);
     u.ice=[];u.straws=[{x:0,y:0,vx:0,vy:0,r:21,power:force,blocked:blocking}];
     if(hit)simple.event('ice',1,{x:0,y:0});
     for(let i=0;i<7;i++)simple.render(g,u,1/60);
     cg.drawImage(c,190,190,160,160,0,0,160,160);
     return cg.getImageData(0,0,160,160).data
    };
    const still=sample(0,0,false);
    const metric=(a,b)=>{let v=0;for(let i=1;i<a.length;i+=4)v+=Math.abs(a[i]-b[i]);return v/(a.length/4)};
    const report={impact:metric(still,sample(0,0,true)),unblocked:metric(still,sample(1,0,false)),blocked:metric(still,sample(1,1,false))};
    simple.destroy();return report
   };
   return {startup,mode:tea.mode,reason:tea.reason}
  },image);
  const data=[];
  for(let active of [false,true]){
   for(let i=0;i<6;i++){
    const r=await p.evaluate(([i,a])=>window.test(i,a),[i,active]);
    assert(r.pixels>12000&&r.frameOutside===0,'outside clip or missing liquid');
    if(active)assert(r.difference>3,'playing state produced no motion');
    assert.equal(r.mode,useGL?'webgl':'canvas');assert.equal(r.n,1+6*i);data.push(r)
   }
   await p.screenshot({path:path.join(out,label+(active?'-movement':'-opening')+'.png')})
  }
  const optics=await p.evaluate(()=>window.finish());
  assert(optics.impact>.1&&optics.unblocked>1&&optics.blocked<.7*optics.unblocked,JSON.stringify(optics));
  assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
  const result={meta,optics,errors,requests,data};
  fs.writeFileSync(path.join(out,label+'-surface.json'),JSON.stringify(result,null,2));
  console.log(label,optics,'startup',Math.round(meta.startup),'mean movement change and render ms',data.slice(-6).map(x=>[x.difference,x.meanMs]))
 }finally{await browser.close()}
}
(async()=>{await check(true);await check(false)})().catch(err=>{console.error(err);process.exitCode=1});
