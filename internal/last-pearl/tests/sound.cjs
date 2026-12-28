'use strict';
// Run from this game's directory with Playwright + Chrome installed.
// node tests/sound.cjs [optional-directory-for-wav-and-report]
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../src/sound.js'),'utf8');
const out=process.argv[2]?path.resolve(process.argv[2]):null;
const events=['tap','start','warn','slurp','ice','glass','bump','block','release','tilt','shake','gulp','caught','lose','reset','win'];
async function check(b) {
  const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,offline:true}),errors=[],requests=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())});
  try {
    await p.setContent('<button type="button">touch</button>');
    await p.evaluate(()=>{
      const Native=window.AudioContext;
      window.nctx=0;window.nodes=[];window.shots=[];
      window.AudioContext=function(){
        window.nctx++;const ctx=window.ctx=new Native();
        const create=ctx.createBufferSource.bind(ctx);
        ctx.createBufferSource=()=>{
          const node=create(),start=node.start.bind(node);
          node.start=(...args)=>{
            if(!node.loop)shots.push(node.buffer.duration);
            start(...args);
          };
          nodes.push(node);
          node.addEventListener('ended',()=>{const i=nodes.indexOf(node);if(i>=0)nodes.splice(i,1)});
          return node
        };
        return ctx;
      }
    });
    await p.addScriptTag({content:source});
    assert.equal(await p.evaluate(()=>{
      const a=PearlSound;
      a.enable(true);a.tick(.016,{phase:'ready'});a.event('tap');a.suspend();
      a.enable(false);a.unlock();a.suspend();a.enable(true);
      document.querySelector('button').onclick=()=>{a.unlock();a.event('tap')};
      return nctx;
    }),0);
    const until=fn=>p.waitForFunction(fn,null,{timeout:5200});
    await p.tap('button');await until(()=>ctx.state==='running'&&nodes.filter(n=>n.loop).length===2&&!nodes.some(n=>!n.loop));
    assert.equal(await p.evaluate(()=>nctx),1);
    const burst=await p.evaluate(()=>{
      const t0=performance.now();
      for(let i=0;i<160;i++){
        PearlSound.event('ice',.56,{kind:i%2?'ice':'rim',x:122});
        PearlSound.event('bump',.92,{x:-92});
        PearlSound.event('block');
        PearlSound.event('invalid');
      }
      return {ms:performance.now()-t0,voices:nodes.filter(n=>!n.loop).length}
    });
    assert.ok(burst.voices>=3&&burst.voices<=8);
    await p.evaluate(()=>{PearlSound.enable(false);PearlSound.unlock()});
    await until(()=>ctx.state==='suspended');
    await p.evaluate(()=>PearlSound.enable(true));await until(()=>ctx.state==='running');
    await p.evaluate(()=>PearlSound.suspend());await until(()=>ctx.state==='suspended');
    await p.tap('button');await until(()=>ctx.state==='running');
    await p.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pagehide')));
    await until(()=>ctx.state==='suspended');
    await p.tap('button');await until(()=>ctx.state==='running'&&nodes.length===2);
    await p.evaluate(()=>{window.lazy=setInterval(()=>PearlSound.tick(.045,{phase:'ready'}),45)});
    await until(()=>ctx.state==='suspended');await p.evaluate(()=>clearInterval(window.lazy));
    await p.tap('button');await until(()=>ctx.state==='running'&&nodes.length===2);
    assert.equal(await p.evaluate(()=>nctx),1);
    await p.evaluate(()=>ctx.close());
    await p.goto('about:blank');
    await p.evaluate(()=>{window.AudioContext=undefined;window.webkitAudioContext=undefined});
    await p.addScriptTag({content:source});
    await p.evaluate(()=>{PearlSound.enable(true);PearlSound.unlock();PearlSound.tick(.1,{phase:'play'});PearlSound.event('bump');PearlSound.suspend()});
    await p.goto('about:blank');
    await p.evaluate(()=>{
      const sampleRate=24000;
      const o=window.offline=new OfflineAudioContext(1,sampleRate*18,sampleRate);
      window.idles=[];window.requestIdleCallback=fn=>idles.push(fn);
      window.AudioContext=function(){
        // A virtual clock lets the ordinary realtime calls schedule offline.
        return window.wrap={
          currentTime:0,state:'running',destination:o.destination,
          createBuffer:o.createBuffer.bind(o),createGain:o.createGain.bind(o),
          createBufferSource:o.createBufferSource.bind(o),
          close(){this.state='closed'},suspend(){this.state='suspended'},resume(){this.state='running'}
        }
      };
    });
    await p.addScriptTag({content:source});
    const {pcm,report}=await p.evaluate(async names=>{
      const a=PearlSound,rate=24000;
      const started=performance.now();let runs=0;
      while(idles.length && runs++<2000)idles.shift()({timeRemaining:()=>8});
      const warmMs=performance.now()-started;
      a.unlock();
      // test every event, both collision materials and natural cooldowns
      names.forEach((name,i)=>{
        wrap.currentTime=i*.76;
        if(name==='glass')a.event('ice',1,{kind:'rim',x:88});
        else a.event(name,1,{kind:name==='ice'?'ice':'straw',x:-120});
      });
      for(let i=0;i<=5.8*60;i++){
        const t=i/60;
        wrap.currentTime=12.18+t;
        const s={
          phase:t<5.1?'play':'win',down:t<1.2,
          pearl:{x:0,y:0,vx:t<1.2?290:0,vy:0,trap:t>=3.9&&t<4.38?.61:0},
          straws:[{x:t<2.1?192:31,y:0,power:t>=1.26&&t<4.3?1:0,blocked:t>=3&&t<3.8?1:0}],
          tilt:{x:0,y:0},danger:0,ice:[]
        };
        a.tick(1/60,s)
      }
      const buffer=await offline.startRendering(),ch=buffer.getChannelData(0);
      function meter(lo,hi){
        let sum=0,peak=0,n=0;
        for(let i=Math.round(lo*rate);i<Math.round(hi*rate);i++){
          peak=Math.max(peak,Math.abs(ch[i]));sum+=ch[i]*ch[i];n++;
        }
        return {peak:+peak.toFixed(4),rms:+Math.sqrt(sum/n).toFixed(5)}
      }
      const cues={};
      for(let i=0;i<names.length;i++)cues[names[i]]=meter(i*.76,i*.76+.38);
      const segments={};
      for(const [name,l,r] of [['moving',.25,1.1],['far',1.55,2.01],['close',2.33,2.95],['blocked',3.22,3.74],['escaped',4.38,4.65],['silent',5.41,5.78]])segments[name]=meter(12.18+l,12.18+r);
      const raw=new Int16Array(ch.length);
      for(let i=0;i<ch.length;i++)raw[i]=Math.round(ch[i]*32767);
      const bytes=new Uint8Array(raw.buffer);let text='';
      for(let i=0;i<bytes.length;i+=16384)text+=String.fromCharCode(...bytes.subarray(i,i+16384));
      return {pcm:btoa(text),report:{warmMs,runs,cues,segments,output:meter(0,18)}}
    },events);
    report.burst=burst;
    console.log(JSON.stringify(report,null,2));
    if(out){
      fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'sound.json'),JSON.stringify(report,null,2));
      const raw=Buffer.from(pcm,'base64'),h=Buffer.alloc(44);
      h.write('RIFF');h.writeUInt32LE(36+raw.length,4);h.write('WAVEfmt ',8);
      h.writeUInt32LE(16,16);h.writeUInt16LE(1,20);h.writeUInt16LE(1,22);
      h.writeUInt32LE(24000,24);h.writeUInt32LE(48000,28);h.writeUInt16LE(2,32);
      h.writeUInt16LE(16,34);h.write('data',36);h.writeUInt32LE(raw.length,40);
      fs.writeFileSync(path.join(out,'sound.wav'),Buffer.concat([h,raw]));
    }
    for(const name of events)assert(report.cues[name].peak>.065,name);
    const m=report.segments;
    assert(m.moving.rms>.003);assert(m.close.rms>m.far.rms*2.9);
    assert(m.blocked.rms<m.close.rms*.4);assert(m.escaped.rms>.003);assert(m.silent.peak<.00015);
    assert(report.output.peak<.85);assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
    console.log('PASS offline samples, event cooldowns, muting, visibility, resume and low power idle');
  } finally {await p.close()}
}
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{await check(b)} finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
