from pathlib import Path
from playwright.sync_api import sync_playwright
import json,sys
src=Path(sys.argv[1]).resolve()
out=Path(sys.argv[2]).resolve()
out.mkdir(exist_ok=True,parents=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome',headless=True)
    ctx=browser.new_context(offline=True, viewport={'width':390,'height':844},device_scale_factor=1)
    pg=ctx.new_page()
    pg.on('pageerror',lambda e:print('ERROR',e,flush=True))
    pg.on('console',lambda e: print(e.type,e.text[:140],flush=True) if e.type=='error' else 0)
    pg.goto(src.as_uri())
    pg.wait_for_function('()=>window.workshop?.inspect()?.phase==="lay"',timeout=5500)
    sizes=[(390,844),(1366,768),(1536,864),(320,568),(375,667),(414,736),(430,932),(820,1180),(768,1024),(844,390),(1024,600),(360,720),(390,700),(375,812),(412,915),(800,600),(740,360),(980,690),(448,780),(650,729),(600,480),(1920,1080),(428,810),(460,850),(367,600)]
    for w,h in sizes:
        pg.set_viewport_size(dict(width=w,height=h))
        pg.wait_for_timeout(100)
        info=pg.evaluate("""()=>{let rec=el=>{let a=el.getBoundingClientRect();return [a.x,a.y,a.width,a.height].map(Math.round)}, ex=document.documentElement;return [ex.scrollWidth,ex.scrollHeight,...['surface','app','bench','goal','buttons','open'].map(id=>rec(document.getElementById(id))),Array.from(document.querySelectorAll('button')).filter(e=>e.clientWidth>0&&e.scrollWidth>e.clientWidth+3).map(e=>e.id)]}""")
        print(f'{w}x{h}', info[:3], 'overflows',info[-1], 'too tall' if info[1]>h else '',flush=True)
        if (w,h) in sizes[:11] or info[1]>h:
            pg.screenshot(path=out/f'{w}x{h}.png',full_page=True)
    print(pg.evaluate('window.workshop.inspect()'))
    browser.close()