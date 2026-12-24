from pathlib import Path
import sys,math,time
from playwright.sync_api import sync_playwright
from urllib.parse import urlparse
paths=[Path(v).resolve() for v in sys.argv[1:]]
with sync_playwright() as pw:
    chrome=pw.chromium.launch(channel='chrome',headless=True)
    for idx,src in enumerate(paths):
        mobile=idx!=0
        c=chrome.new_context(offline=True,viewport={'width':390 if mobile else 1240,'height':844 if mobile else 780},is_mobile=mobile,has_touch=mobile)
        p=c.new_page()
        err=[];external=[]
        p.on('pageerror',lambda e:err.append(str(e)))
        p.on('request',lambda r:external.append(r.url[:50]) if urlparse(r.url).scheme in ['http','https','ws','wss'] else None)
        if idx==2:p.add_init_script('Object.defineProperty(window, "localStorage", {get(){throw new Error("denied")}})')
        p.goto(src.as_uri())
        p.wait_for_function("window.workshop?.inspect()?.name==='open'")
        inspect=lambda:p.evaluate('window.workshop.inspect()')
        print('opened',src,inspect(),p.locator('#storeLabel').text_content(),flush=True)
        box=p.locator('#surface').bounding_box()
        if mobile:device=c.new_cdp_session(p)
        def line(x0,y0,x1,y1,n):
            for j in range(n+1):
                x=box['x']+(x0+(x1-x0)*j/n)*box['width']
                y=box['y']+(y0+(y1-y0)*j/n)*box['height']
                if mobile:
                    if j==0:device.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y,'id':7}]})
                    else:device.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x,'y':y,'id':7}]})
                else:
                    p.mouse.move(x,y)
                    if j==0:p.mouse.down()
            if mobile:
                p.wait_for_timeout(55)
                device.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
            else:p.mouse.up()
        def press(button):
            elm=p.locator('#'+button)
            if mobile:
                elm.tap(trial=True)
                b=elm.bounding_box()
                x=b['x']+b['width']/2
                y=b['y']+b['height']/2
                device.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y,'id':7,'radiusX':3,'radiusY':3,'force':.65}]})
                p.wait_for_timeout(65)
                device.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
            else:elm.click()
        for r in range(6):
            if r%2==0:
                if mobile:p.touchscreen.tap(box['x']+box['width']/2,box['y']+box['height']/2)
                else:p.mouse.click(box['x']+box['width']/2,box['y']+box['height']/2)
            else:line(.235,.475,.69,.475,20)
            p.wait_for_timeout(340)
            before=inspect()
            print(r, before['count'],'=>', end='',flush=True)
            press('undo')
            p.wait_for_function("workshop.inspect().count===0",timeout=2500)
            print(inspect()['count'],flush=True)
        line(.15,.45,.853,.51,4)
        p.wait_for_timeout(480)
        n=inspect()['count'];assert n>10
        press('wink')
        assert inspect()['name']=='wink' and inspect()['count']==0
        press('open')
        assert inspect()['count']==n
        press('reset')
        press('cancel')
        assert inspect()['count']==n
        press('reset')
        press('confirm')
        assert inspect()['count']==0
        print('OK',len(external),err,flush=True)
        assert not len(external) and not err
        c.close()
    chrome.close()