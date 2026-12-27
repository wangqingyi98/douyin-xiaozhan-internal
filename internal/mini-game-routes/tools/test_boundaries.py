"""Local tests for known host capability risks. Uses a fresh offline context per case."""
from pathlib import Path
from zipfile import ZipFile
from PIL import Image
from io import BytesIO
import json, os, re
from play_probe import base, mime, sync_playwright, here, dest, on_demand
from build_probe import hashof
with ZipFile(dest) as z:
    files={k:z.read(k) for k in z.namelist()}
js=next(b.decode() for k,b in files.items() if k.endswith('.js'))
data=json.loads(re.search(r'const DATA=(.*?);\n',js)[1])
first={s[2:] for s in [data['room'],data['clay'],data['ears'][0],*data['coats'][0]]}
def image_size(key):
    w,h=Image.open(BytesIO(files[key])).size
    return w*h*4
allkeys=[k for k in files if k.startswith('assets/')]
report=dict(sha=hashof(dest.read_bytes()),imagesOnly={s:dict(count=len(keys),rawBytes=sum(len(files[k]) for k in keys),oneRGBAcopy=sum(image_size(k) for k in keys)) for s,keys in [('all',allkeys),('first',first)]},cases={})
script_sound="""(()=>{
 const raw=AudioNode.prototype.connect;
 let probe=null;
 window.measureBath=()=>({active:!!probe&&probe.context.state==='running', peak:window.mixPeak||0});
 AudioNode.prototype.connect=function(out,...args){
   const result=raw.call(this,out,...args);
   if (!probe && out===this.context.destination) {
     probe=this.context.createAnalyser();
     probe.fftSize=2048;raw.call(this,probe);
     const s=new Float32Array(probe.fftSize);
     setInterval(()=>{probe.getFloatTimeDomainData(s); for (const v of s) window.mixPeak=Math.max(window.mixPeak||0,Math.abs(v));},18);
   }
   return result;
 };
})();"""
tests={
    'ordinary':script_sound,
    'noImageDecode':'Object.defineProperty(HTMLImageElement.prototype,"decode",{value:undefined})',
    'noRoundRect':'Object.defineProperty(CanvasRenderingContext2D.prototype,"roundRect",{value:undefined})',
    'noLocalStorage':'Object.defineProperty(window,"localStorage",{get:()=>{throw Error("unavailable")}})',
    'missingLastEar':'',
}
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='chrome',headless=True)
    try:
        for name,script in tests.items():
            ctx=b.new_context(offline=True,viewport=dict(width=390,height=844),is_mobile=True,has_touch=True,device_scale_factor=2,service_workers='block')
            seen=set()
            caught=[]
            def route(r):
                if not r.request.url.startswith(base):
                    return r.abort()
                key=r.request.url[len(base):]
                if key not in files:
                    return r.abort()
                seen.add(key)
                if key==data['ears'][-1][2:] and name=='missingLastEar':
                    return r.fulfill(status=404,body='missing')
                r.fulfill(status=200,body=files[key],content_type=mime[Path(key).suffix])
            ctx.route('**/*',route)
            if script:ctx.add_init_script(script)
            page=ctx.new_page()
            page.on('console',lambda m: caught.append(m.text[:118]) if m.type=='error' else None)
            page.on('pageerror',lambda e:caught.append(str(e)[:118]))
            page.goto(base+'index.html')
            page.wait_for_function('()=>window.fluff||document.getElementById("load").innerText.includes("没能打开")',timeout=8500)
            ready=page.evaluate('()=>Boolean(window.fluff)')
            result=dict(ready=ready,requestedImages=len(seen.intersection(allkeys)),console=caught[:3])
            if ready:
                result.update(storage=page.evaluate('()=>window.fluff.inspect().storage'))
            else:
                result.update(visibleError=page.locator('#load').inner_text())
            if name=='ordinary':
                page.locator('#album').tap()
                page.wait_for_function('()=>window.measureBath().peak>0.00001',timeout=4000)
                result.update(webaudio=page.evaluate('()=>window.measureBath()'))
            ctx.close()
            report['cases'][name]=result
            print(name,result)
    finally:
        b.close()
print(report['imagesOnly'])
(here/'运行边界.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8')
assert report['cases']['ordinary']['ready'] and report['cases']['ordinary']['webaudio']['peak']>0
assert report['cases']['ordinary']['requestedImages']==(5 if on_demand else 92)
assert not report['cases']['noLocalStorage']['storage']
for name in ['noImageDecode','noRoundRect','missingLastEar']:
    assert report['cases'][name]['ready']==on_demand, name
