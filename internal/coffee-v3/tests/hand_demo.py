"""A silent 30 fps recording of the real offline page. No alternate renderer."""
import base64, math, subprocess, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
from imageio_ffmpeg import get_ffmpeg_exe
file=Path(sys.argv[1]).resolve(strict=True)
out=Path(sys.argv[2]).resolve()
out.parent.mkdir(exist_ok=True,parents=True)
FPS=30
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='chrome')
    p=b.new_page(offline=True,is_mobile=True,has_touch=True,viewport=dict(width=360,height=780),device_scale_factor=2)
    p.set_default_timeout(15000)
    p.clock.install()
    errors=[]
    p.on('pageerror',lambda e:(errors.append(str(e)),print(e,flush=True)))
    p.on('request',lambda r:errors.append(r.url[:90]) if r.url.startswith(('http:','https:')) else None)
    p.goto(file.as_uri())
    p.wait_for_function('ready && station===4 && isRole() && !!portraitPath')
    js=p.evaluate
    p.clock.pause_at(js('new Date(Date.now()+380).toISOString()'))
    cdp=p.context.new_cdp_session(p)
    r=p.locator('#cup').bounding_box()
    def move(x,y):
        p.mouse.move(r['x']+(239+.9*x)*r['width']/500,r['y']+(370+.9*y)*r['height']/620)
    def tap(name):p.locator(name).first.tap()
    frame=0
    proc=subprocess.Popen([get_ffmpeg_exe(),'-loglevel','error','-f','image2pipe','-vcodec','mjpeg','-framerate',str(FPS),'-i','pipe:0','-an','-vf','scale=in_range=full:out_range=tv,format=yuv420p','-vcodec','libx264','-color_range','tv','-pix_fmt','yuv420p','-threads','3','-preset','fast','-crf','16','-movflags','+faststart','-metadata','title=咖啡拉花 V3.3 · 从第一笔到出杯','-y',str(out)],stdin=subprocess.PIPE)
    def capture(n=1,still=False):
        global frame
        for i in range(n):
            p.clock.run_for(34 if frame%3==0 else 33)
            if not still or i==0:
                jpg=p.screenshot(type='jpeg',quality=96,scale='device')
            proc.stdin.write(jpg);frame+=1
    def check(name):
        print(name,frame,flush=True)
        p.screenshot(path=out.parent/(name+'.png'))
    try:
        assert js("strokes.length===38 && designName==='芙宁娜'")
        capture(24,True)
        tap('#ghostBtn');capture(12,True)
        for n in range(38):
            assert not js("done") and js("strokeIndex") == n
            if n in (24,26):
                tap('#magnify');capture(10,True)
            path=js("portraitPath.map(q=>{const v=portraitDesk.toScreen(q);return [v.x,v.y]})")
            move(*path[0]);p.mouse.down();capture(2 if n<3 else 1)
            length=len(path)-1
            limit=3 if n<2 else 2 if n in [24,25] else 7
            steps=max(6 if n<4 or n in (24,25,36,37) else 4,math.ceil(length/limit))
            for j in range(1,steps+1):
                fraction=j/steps
                pt=path[round(length*fraction)]
                # Subtle human-scale drifts, with the same input surface as any user.
                wave=math.sin(fraction*math.pi)*.78
                move(pt[0]+wave*math.cos(n+j*.26),pt[1]+wave*math.sin(n+j*.36))
                capture()
                if j==steps//2 and n in (0,4,16,24,37):check(f'trace-{n+1}')
            assert js('waitingLift && !lostTrace'),(n,js('[traced,portraitPath.length,lostTrace]'))
            p.mouse.up();capture(4 if n<4 else 2,True)
            if n==1:
                tap('#undo');capture(10,True)
                tap('#redo');capture(10,True)
            if n==3:
                tap('#pour');p.wait_for_function("!!$('save').href",polling=45)
                capture(25,True);check('partial')
                tap('#again');capture(9,True)
                assert js("strokeIndex===4 && !done")
            if n in (11,21,29):check(f'step-{n+1}')
        assert js("done && reveal===0 && foamPaper.count===38 && portraitDesk.guidedCount===38 && !portraitDesk.skipped")
        p.wait_for_function("!!$('save').href",polling=45)
        check('served');capture(34,True)
        tap('#inspect');capture(12,True)
        tap('#rawCup');capture(25,True)
        tap('#finishedCup');check('detail');capture(46,True)
        assert not errors,errors
        print('Captured',frame,round(frame/FPS,2),'seconds',flush=True)
    finally:
        proc.stdin.close()
        rc=proc.wait()
        b.close()
        assert rc==0
