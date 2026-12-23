"""A reopened local game must restore exact ink, including a partial line."""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
file=Path(sys.argv[1]).resolve(strict=True)
dest=Path(sys.argv[2]);dest.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='chrome')
    for block in [False,True]:
        ctx=b.new_context(offline=True,has_touch=True,is_mobile=True,viewport={'width':390,'height':844})
        if block:
            ctx.add_init_script("Object.defineProperty(window,'localStorage',{get:()=>{throw new Error('unavailable')}})")
        errors=[]
        def new():
            global p,js,box
            p=ctx.new_page();js=p.evaluate
            p.set_default_timeout(11000)
            p.on('pageerror',lambda e:(errors.append(str(e)),print('ERROR',e,flush=True)))
            p.on('request',lambda r:errors.append(r.url[:80]) if r.url.startswith(('http:','https:')) else None)
            p.clock.install()
            p.goto(file.as_uri())
            p.wait_for_function('ready&&isRole()')
            p.clock.pause_at(js('new Date(Date.now()+450).toISOString()'))
            box=p.locator('#cup').bounding_box()
        def tap(k):p.locator('#'+k).tap()
        def line(points):
            for i,(x,y) in enumerate(points):
                p.mouse.move(box['x']+(239+x*.9)*box['width']/500,box['y']+(370+y*.9)*box['height']/620)
                if not i:p.mouse.down()
                if i%3==0:p.clock.fast_forward(17)
            p.mouse.up();p.clock.fast_forward(17)
        def stats():
            return js("""()=>{
                let k=3423;
                for(const v of new Uint32Array(color.buffer))k=Math.imul(k^v,16777619);
                let delta=1;
                for(const v of new Uint32Array(trail.buffer))delta=Math.imul(delta^v,16777619);
                return [designName,k,delta,strokeIndex,traced,foamPaper.count,portraitDesk.skipped,portraitDesk.guidedCount,portraitDesk.manual,portraitDesk.zoom,$('ghostBtn').getAttribute('aria-pressed')]
            }""")
        def plan():return js("portraitPath.map(q=>{const a=portraitDesk.toScreen(q);return [a.x,a.y]})")
        def current():
            path=plan();return path[js("traced")::4]+[path[-1]]
        def drawresume():
            tap('roles')
            p.screenshot(path=dest/f'menu-{block}.png')
            assert js("!$('resumeDraft').hidden")
            tap('resumeDraft');p.clock.run_for(60)
        new()
        tap('roles');assert js("$('resumeDraft').hidden")
        p.locator("#handpicked button").nth(1).tap()
        p.wait_for_function("!$('roleMenu').open")
        tap('ghostBtn')
        line(current())
        tap('skipNext')
        tap('magnify')
        v=plan();line(v[:len(v)//2:3])
        assert js('traced>0 && strokeIndex===2 && foamPaper.count===2')
        before=stats()
        tap('freedraw')
        tap('nibInk')
        line([(-88,22),(-64,33),(-16,44),(39,24)])
        tap('nibPin');line([(0,40),(0,18),(0,-37)])
        saved=stats()
        if not block:
            assert js("localStorage.getItem('coffee.v33.draft.2').length>100")
            p.close();new()
        else:tap('reset')
        assert js("!foamPaper.count")
        drawresume();assert stats()==saved,(stats(),saved)
        tap('undo');tap('undo')
        # The stroke was removed. The tool stays on the pen that drew it.
        assert stats()[:8]==before[:8]
        tap('redo');tap('redo')
        assert stats()==saved
        tap('backToTrace');line(current())
        assert js("strokeIndex===3 && !traced")
        check=stats()
        tap('blossom');assert js("!isRole()")
        drawresume()
        assert stats()==check,(stats(),check)
        tap('pour');assert js("done")
        tap('watch')
        p.locator('#seek').focus();p.keyboard.press('End')
        assert js("strokeMovie.index===5")
        tap('replayClose');tap('again')
        assert stats()==check
        print('PASS',('storage denied, in-session draft' if block else 'offline localStorage, page closed and reopened'), 'partial line, skip, undo, redo, mode switch, serve, replay',check,flush=True)
        assert not errors,errors
        ctx.close()
    b.close()
