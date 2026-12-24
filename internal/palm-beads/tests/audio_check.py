"""Chrome checks for offline Web Audio, without recording the computer or microphone.
Usage: python tests/audio_check.py [scratch-folder] [bundled-game.html]
"""
import base64
import math
from pathlib import Path
import sys
import wave
import numpy as np
from playwright.sync_api import sync_playwright
src = Path(__file__).resolve().parents[1] / 'src' / 'audio.js'
scratch = Path(sys.argv[1]) if len(sys.argv)>1 else None
if scratch:
    scratch.mkdir(parents=True, exist_ok=True)
def db(v):
    return 20*math.log10(max(v,1e-8))
def unpack(payload):
    return np.frombuffer(base64.b64decode(payload),'<f4').reshape(-1,2)
def frames(t,n=48000): return round(t*n)
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome',args=['--mute-audio'])
    page=browser.new_page(offline=True)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('request',lambda r:errors.append(r.url[:42]) if r.url.startswith(('http:', 'https:')) else None)
    if len(sys.argv)>2:
        page.goto(Path(sys.argv[2]).resolve(strict=True).as_uri())
    else:
        page.set_content('<button id="demo">play</button>')
        page.add_script_tag(content=src.read_text('utf-8-sig'))
    info=page.evaluate("""() => {
      const b=window.BeadAudio;
      const calls=[];
      const event=(t,k,...args)=>calls.push([t,k,...args]);
      for(let i=0;i<7;i++)event(.28+.18*i,'drop',1,.12+.12*i);
      for(let i=0;i<385;i++)event(1.55+i/60,'drop',2+i%11,.5+.42*Math.cos(i/28));
      event(8.02,'stop');
      for(let i=0;i<4;i++)event(8.14+i*.16,'accent');
      event(9.35,'sheet');
      for(let i=0;i<131;i++)event(10+i/60,'rub',.15+.80*Math.abs(Math.cos(i*.14)),.5+.39*Math.sin(i/35));
      event(12.19,'stop');
      for(let i=0;i<66;i++)event(12.32+i/60,'peel',Math.sqrt(i/66),i/66);
      event(13.43,'stop'); event(13.51,'finish');
      window.foleyEvents=calls;
      window.downloadPCM=async (events,duration,rate=48000)=>{
        const out=await b.render(events,duration,rate);
        const s=new Float32Array(out.length*2);
        for(let ch=0;ch<2;ch++){
          const f=out.getChannelData(ch);
          for(let i=0;i<out.length;i++)s[i*2+ch]=f[i];
        }
        const bytes = new Uint8Array(s.buffer);
        let data='';
        for(let k=0;k<bytes.length;k+=16384)data+=String.fromCharCode(...bytes.subarray(k,k+16384));
        return btoa(data);
      };
      return [calls.length,Object.keys(b)];
    }""")
    print('API',info,flush=True)
    # In headless Chrome, the real-time mixer still runs with output suppressed.
    if len(sys.argv)<=2:
        page.evaluate("""()=>{document.getElementById('demo').onclick=()=>{
          const b=window.BeadAudio,t=performance.now();
          b.unlock(); b.drop(1,.43);
          window.startMs=performance.now()-t;
          b.unlock(); b.unlock();
        }}""")
        # Warm silently while the player looks at the initial screen.
        page.wait_for_function("BeadAudio.getContext()?.state === 'suspended'", timeout=6000)
        page.click('#demo')
        page.wait_for_function("BeadAudio.getContext()?.state==='running'")
        print('Live unlock + first bead (ms)',page.evaluate('startMs'),flush=True)
        print('Real-time cue scheduling',page.evaluate("""async()=>{
          const b=BeadAudio,ctx=b.getContext(), meter=ctx.createAnalyser();
          b.connect(meter);
          const times=[];
          for(let i=0;i<98;i++){
            await new Promise(requestAnimationFrame);
            const t=performance.now();
            if(i<20)b.drop(5,i/20);
            else if(i===20)b.accent();
            else if(i===25)b.sheet();
            else if(i>=37&&i<61)b.rub(.76,.52);
            else if(i===61)b.stop();
            else if(i>64&&i<83)b.peel(.88,i/98);
            else if(i===83)b.finish();
            else if(i===90)b.setEnabled(false);
            else if(i===95)b.setEnabled(true);
            times.push(performance.now()-t);
          }
          b.stop();b.output.disconnect(meter);
          return {meanMs:times.reduce((a,b)=>a+b)/times.length, maxMs:Math.max(...times),
             same:b.getContext()===ctx,enabled:b.enabled};
        }"""),flush=True)
    z=unpack(page.evaluate('downloadPCM(foleyEvents,16)'))
    assert z.shape==(16*48000,2) and np.isfinite(z).all()
    assert np.max(abs(z))<.81
    assert abs(z[:frames(.273)]).max()<1e-6
    assert abs(z[-frames(.18):]).max()<1e-6
    if scratch:
        with wave.open(str(scratch/'check.wav'),'wb') as f:
            f.setparams((2,2,48000,len(z),'NONE','none'))
            f.writeframes((z*32767).astype('<i2').tobytes())
    for label,a,b in [('single',.28,1.55),('stream',1.55,8.1),('eyes',8.14,8.88),('paper',9.35,9.98),
                      ('iron',10,12.18),('peel',12.32,13.43),('finish',13.5,14.6)]:
        seg=z[frames(a):frames(b)]
        peak=db(abs(seg).max()); rms=db((np.mean(seg**2))**.5)
        print(f'{label:<10} peak {peak:6.2f}   mean {rms:6.2f} dBFS',flush=True)
        assert peak < -1.75 and -41 < rms < -21, (label,peak,rms)
    assert np.mean(z[frames(.28):frames(.41),0]**2)>1.7*np.mean(z[frames(.28):frames(.41),1]**2)
    stress=unpack(page.evaluate("""downloadPCM([
       ...Array.from({length:1800},(_,i)=>[i/1800,'drop',550,i/1800]),
       [1,'setEnabled',false],[1.04,'drop',1,.5],[1.09,'accent'],[1.14,'finish'],[1.2,'sheet'],
       [1.26,'peel',1,.6],[1.3,'rub',1,.6],[1.6,'setEnabled',true],[1.66,'peel',.8,.5],
       [1.72,'stop'],[2.3,'rub',1,.5],[2.6,'stop'],[2.73,'drop',1,.9]],3,44100)"""))
    def segment(a,b):return stress[frames(a,44100):frames(b,44100)]
    print('1800 calls/sec',db(abs(segment(0,1)).max()),'peak',db(np.mean(segment(0,1)**2)**.5),'rms',flush=True)
    assert np.isfinite(stress).all() and abs(stress).max()<.81
    for t0,t1 in [(1.24,1.55),(1.88,2.28),(2.65,2.72)]:
        assert abs(segment(t0,t1)).max() < .0002
    assert abs(segment(2.73,2.9)).max()>.1
    assert not errors, errors
    page.close()
    p=browser.new_page(offline=True)
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.evaluate("()=>{window.AudioContext=window.webkitAudioContext=window.OfflineAudioContext=window.webkitOfflineAudioContext=null}")
    p.add_script_tag(content=src.read_text('utf-8-sig'))
    assert p.evaluate("""async()=>{const b=BeadAudio;b.unlock();b.drop(1,.5);b.ui();b.sheet();b.finish();b.stop();b.setEnabled(true);
                    return !b.unlock() && b.getContext()===null && (await b.render([],1))===null}""")
    assert not errors
    print('PASS 44.1/48 kHz, event storm, no network, panning, mute, missing release, no audio API.',flush=True)
    browser.close()

