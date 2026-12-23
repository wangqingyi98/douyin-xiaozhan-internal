"""Play the five-petal lesson offline through real Chrome pointer events."""
from pathlib import Path
from math import sin,cos,tau
import sys,struct
from playwright.sync_api import sync_playwright

html=Path(sys.argv[1]).resolve(strict=True)
dest=Path(sys.argv[2])
dest.mkdir(exist_ok=True,parents=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome')
    touch='--touch' in sys.argv[3:]
    p=browser.new_page(offline=True,has_touch=True,viewport=dict(width=320,height=568) if touch else dict(width=390,height=844))
    cdp=p.context.new_cdp_session(p) if touch else None
    p.set_default_timeout(8000)
    errors,external=[],[]
    p.on('pageerror',lambda e: (errors.append(str(e)),print(e,flush=True)))
    p.on('request',lambda q: external.append(q.url[:100]) if q.url.startswith(('http:','https:')) else None)
    p.clock.install()
    p.goto(html.as_uri())
    p.wait_for_function("ready && station===4 && kind==='portrait'",timeout=15000)
    js=p.evaluate
    p.clock.pause_at(js("new Date(Date.now()+350).toISOString()"))
    p.locator('#blossom').tap()
    assert js("kind==='flower'&&!done&&!flower.index&&!flower.canUndo")
    r=p.locator('#cup').bounding_box()
    def shot(name):
        p.screenshot(path=dest/(name+'.png'))
    def at(i,radius,drift=0):
        a=tau*i/5
        x=radius*sin(a)+drift*cos(a)
        y=-radius*cos(a)+drift*sin(a)
        return (r['x']+(239+.9*x)*r['width']/500,r['y']+(370+.9*y)*r['height']/620)
    def finger(kind,pt=None):
        points=[] if pt is None else [dict(id=1,x=pt[0],y=pt[1],radiusX=2,radiusY=2,force=.65)]
        cdp.send('Input.dispatchTouchEvent',dict(type='touch'+kind,touchPoints=points))
    def down(i,radius,drift=0):
        pt=at(i,radius,drift)
        if touch:
            finger('Start',pt)
        else:
            p.mouse.move(*pt)
            p.mouse.down()
    def drag(i,radius,drift):
        pt=at(i,radius,drift)
        if touch:
            finger('Move',pt)
        else:
            p.mouse.move(*pt)
    def up():
        if touch:
            finger('End')
        else:
            p.mouse.up()
    run=p.clock.run_for
    shot('start')
    down(2,67);run(80);up()
    assert js('flower.index===0 && !flower.canUndo && amount===0')
    down(0,67);run(145);up()
    assert js('flower.index===0 && flower.canUndo && flower.fraction>0 && flower.fraction<1')
    p.locator('#undo').tap()
    assert js('!flower.index && !flower.fraction && !flower.canUndo && amount===0')
    print('Mis-tap and partial-pour undo OK',flush=True)
    for i in range(5):
        down(i,67,(i-2)*2)
        if i==0:
            run(130);up()
            assert js('flower.fraction>0 && flower.fraction<1')
            down(i,67)
        run(440)
        assert js('flower.blocked && flower.fraction===1') and js('flower.index')==i
        up();run(310)
        assert js('flower.index')==i+1
        if i==0:
            p.locator('#undo').tap()
            assert js('!flower.index && !amount && !flower.canUndo')
            down(i,67);run(420);up();run(300)
    shot('five-drops')
    print('Five measured pours, resume and full-step undo OK',flush=True)
    for i in range(5):
        down(i,102)
        for j in range(1,21):
            radius=102-j*4.5
            drift=sin(j/20*tau/2)*4
            drag(i,radius,drift);run(16)
            if i==1 and j==10:
                shot('needle')
                up()
                assert js('flower.index===6 && flower.fraction>.42 && flower.fraction<.6')
                down(i,radius,drift)
        run(32);up();run(320)
        assert js('flower.index')==i+6,js('[flower.index,flower.fraction]')
    shot('petals')
    down(0,0);run(240);up();run(540)
    assert js("done && kind==='flower' && flower.index===11 && color.every(Number.isFinite)")
    assert js('!reveal && color.filter(v=>v>.78).length>7000')
    p.wait_for_function("document.querySelector('#save').href.startsWith('blob:')",timeout=10000,polling=50)
    shot('done')
    print('Five needle pulls, resume and centre OK',flush=True)
    p.locator('#inspect').tap();shot('detail');p.locator('#closeCup').tap()
    p.clock.resume()
    with p.expect_download() as handle:
        p.locator('#save').click()
    png=handle.value.path().read_bytes()
    assert png[:8]==b'\x89PNG\r\n\x1a\n' and struct.unpack('>II',png[16:24])==(1000,1000)
    (dest/'flower-saved.png').write_bytes(png)
    p.locator('#reset').tap()
    assert js("kind==='flower' && !done && !flower.index && !flower.fraction && !flower.canUndo")
    assert not errors and not external,(errors,external)
    print('Flower offline PNG, inspector and reset OK',flush=True)
    browser.close()
