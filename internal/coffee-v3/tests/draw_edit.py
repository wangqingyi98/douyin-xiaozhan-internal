"""User-level tests for the freehand tools, edit history, magnifier and early serve."""
from pathlib import Path
import sys,json
from playwright.sync_api import sync_playwright

source=Path(sys.argv[1]).resolve(strict=True)
dest=Path(sys.argv[2])
dest.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome')
    cases=[(390,844),(320,568),(1280,720),(412,915)]
    for w,h in cases:
        p=browser.new_page(viewport={'width':w,'height':h},offline=True,has_touch=True,is_mobile=w<600)
        p.set_default_timeout(18000)
        errors=[]
        p.on('pageerror',lambda e:(errors.append(str(e)),print('ERROR',e,flush=True)))
        p.on('request',lambda r:errors.append('network') if r.url.startswith(('http:','https:')) else None)
        p.clock.install()
        p.goto(source.as_uri())
        p.wait_for_function("ready && isRole() && !!portraitPath")
        js=p.evaluate
        p.clock.pause_at(js('new Date(Date.now()+500).toISOString()'))
        def shot(k):
            p.screenshot(path=dest/f'{w}-{k}.png')
        def tap(k):
            p.locator('#'+k).tap()
        def check_screen():
            zones=js("""()=>[...document.querySelectorAll('main button, main input')].filter(b=>b.offsetHeight>0).flatMap(b=>{
              let r=b.getBoundingClientRect();
              return r.left<-.1||r.right>innerWidth+.1||r.top<-.1||r.bottom>innerHeight+.1||b.scrollWidth>b.clientWidth+2?[b.id]:[];
            })""")
            assert not zones,(w,zones)
            assert js("document.documentElement.scrollHeight<=innerHeight+1")
        js("""()=>{window.checkpoints={};window.checkInk=key=>{
            if(!checkpoints[key]){checkpoints[key]=color.slice();return -1}
            let n=0;for(let i=0;i<90000;i++)if(Math.abs(checkpoints[key][i]-color[i])>1e-6)n++;
            return n;
          }
        }""")
        def ink(k):return js('k=>checkInk(k)',k)
        def box():return p.locator('#cup').bounding_box()
        def real(pnt):
            b=box()
            return b['x']+b['width']*(239+.9*pnt[0])/500,b['y']+b['height']*(370+.9*pnt[1])/620
        def draw(pts):
            b=box()
            project=lambda a:(b['x']+b['width']*(239+.9*a[0])/500,b['y']+b['height']*(370+.9*a[1])/620)
            p.mouse.move(*project(pts[0]));p.mouse.down()
            for n,pt in enumerate(pts[1:]):
                p.mouse.move(*project(pt))
                if n%4==0:p.clock.fast_forward(17)
            p.mouse.up()
            p.clock.fast_forward(17)
        def current():return js('portraitPath.map(q=>{const a=portraitDesk.toScreen(q);return [a.x,a.y]})')
        check_screen()
        shot('start')
        assert js("designName==='芙宁娜'&&isRole()&&foamPaper.count===0")
        ink('blank')
        tap('ghostBtn');shot('guides-off')
        assert not ink('blank')
        tap('refBtn');shot('photo')
        tap('seeSketch');shot('sketch')
        tap('refClose')
        assert not ink('blank')
        tap('skipNext')
        assert js("strokeIndex===1&&foamPaper.count===0") and not ink('blank')
        tap('undo');assert js('strokeIndex===0')
        tap('redo');assert js('strokeIndex===1')
        tap('magnify');shot('zoom')
        assert js('portraitDesk.zoom>1')
        line=current()
        mid=len(line)//2
        draw(line[:mid+1:2]+[line[mid]])
        assert js('traced>0&&traced<portraitPath.length-1')
        ink('partial')
        skip=js('traced')
        tap('freedraw')
        assert js('portraitDesk.manual')
        shot('free');check_screen()
        for name,y in [('nibInk',-90),('nibLatte',-55),('nibMilk',-20)]:
            tap(name);ink(name)
            draw([(-80+j*10,y+j*.6) for j in range(17)])
            assert ink(name)>25,(w,name,ink(name))
        ink('beforeNeedle');tap('nibPin')
        draw([(-28,-120+j*5) for j in range(26)])
        shot('ink');assert ink('beforeNeedle')>50
        ink('pulled')
        tap('undo');assert not ink('beforeNeedle')
        tap('redo');assert not ink('pulled')
        for _ in range(4):tap('undo')
        assert not ink('partial')
        tap('backToTrace');assert js("traced") == skip
        line=current()
        draw(line[skip::3]+[line[-1]])
        assert js('strokeIndex===2&&!traced&&!done')
        assert js('foamPaper.count===2')
        shot('one-stroke')
        ink('one')
        order=js('strokes[0].path.slice(0,-6)')
        untouched=js("""q=>q.filter(a=>{const k=(150+Math.round(a.y))*300+150+Math.round(a.x);return Math.abs(checkpoints.blank[k]-color[k])>.0001}).length""",order)
        assert untouched==0,(w,'skipped ink',untouched)
        tap('pour')
        assert js("done && !$('results').hidden") and not ink('one')
        p.clock.run_for(1500)
        assert not ink('one')
        shot('early')
        tap('again')
        assert not ink('one') and js("!done && strokeIndex===2 && !traced")
        tap('freedraw');tap('nibLatte')
        p.locator('#nibWidth').focus()
        p.keyboard.press('End')
        assert js("Number($('nibWidth').value)===14")
        draw([(-80,-52),(-55,-52),(-35,-47),(-15,-29),(8,22)])
        assert ink('one')>350
        tap('pour');shot('modified')
        assert js('done')
        tap('pour')
        assert not ink('blank') and js("!done&&!strokeIndex&&!traced")
        tap('roles');shot('choose')
        assert p.locator('#handpicked button').count()==6
        p.locator('#handpicked button').nth(4).tap()
        p.wait_for_function("!$('roleMenu').open")
        assert js('Number(portraitDesk.record.record_no)===282')
        p.clock.run_for(40)
        shot('anby')
        assert not errors,errors
        print('PASS',w,'skip blank, zoom, paused stroke, 4 tools, undo/redo, early serve, resume, picker',flush=True)
        p.close()
    browser.close()
