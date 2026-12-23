"""Play, seek, undo and replay with an isolated cup; verify the actual pixels."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright
src=Path(sys.argv[1]).resolve(strict=True)
dst=Path(sys.argv[2]);dst.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='chrome')
    for width,height in [(320,568),(390,844),(1280,720)]:
        p=b.new_page(offline=True,has_touch=True,is_mobile=width<600,viewport=dict(width=width,height=height))
        p.set_default_timeout(8000)
        errors=[]
        p.on("pageerror",lambda e:(errors.append(str(e)),print(str(e),flush=True)))
        p.on("request",lambda r:errors.append(r.url[:80]) if r.url.startswith(('http:','https:')) else None)
        p.clock.install()
        p.goto(src.as_uri());p.wait_for_function('ready && isRole()')
        js=p.evaluate
        p.clock.pause_at(js('new Date(Date.now()+500).toISOString()'))
        r=p.locator('#cup').bounding_box()
        def tap(k):p.locator('#'+k).tap()
        def shot(k):p.screenshot(path=dst/f'{width}-{k}.png')
        def draw(pts):
            for i,(x,y) in enumerate(pts):
                p.mouse.move(r['x']+(239+x*.9)*r['width']/500,r['y']+(370+.9*y)*r['height']/620)
                if not i:p.mouse.down()
                if i%3==0:p.clock.fast_forward(17)
            p.mouse.up();p.clock.fast_forward(17)
        tap('skipNext')
        for _ in range(2):
            path=js("portraitPath.map(q=>[q.x,q.y])")
            draw(path[::5]+[path[-1]])
        assert js('strokeIndex===3 && foamPaper.count===2')
        tap('undo');tap('redo')
        tap('freedraw')
        for k,y in [('Ink',-15),('Latte',8),('Milk',31)]:
            tap('nib'+k);draw([(-80+8*i,y-10*(i%3==0)) for i in range(20)])
        tap('nibPin');draw([(-21,-54+i*4) for i in range(29)])
        tap('undo');tap('redo');tap('nibInk');draw([(84,8),(76,16),(69,10)])
        tap('undo')
        assert js("foamPaper.count===6")
        tap('pour')
        p.wait_for_function("!!$('save').href",polling=40)
        js("""()=>{window.saved=$('save').href;window.c=color.slice();window.i0=trail.slice();
            window.identical=()=>color.every((v,j)=>c[j]===v&&trail[j]===i0[j])&&$('save').href===saved;
            window.diff=()=>{
              const pixels=id=>{const s=$(id),g=layer(300);g.drawImage(s,0,0,300,300);return g.getImageData(0,0,300,300).data};
              const u=pixels('closeView'),v=pixels('replayScene');
              let sum=0,n=0,m=0;
              for(let x=0;x<300;x++)for(let y=0;y<300;y++){
                if(Math.hypot(x-150,y-150)>129)continue;
                let k=4*(300*y+x);
                for(let j=0;j<3;j++){const l=Math.abs(u[k+j]-v[k+j]);sum+=l;m=Math.max(m,l);n++}
              }return {mean:sum/n,max:m}
            }}""")
        tap('inspect');tap('closeCup')
        shot('served')
        tap('watch');p.clock.run_for(145)
        assert js("strokeMovie.open&&$('seek').max==='6' && $('playControl').textContent==='暂停'")
        tap('playControl')
        idx=js("strokeMovie.index")
        p.clock.run_for(600)
        assert js('strokeMovie.index')==idx
        assert js("identical()")
        shot('paused')
        tap('prevMark')
        assert js("Number($('seek').value)===0")
        tap('nextMark')
        assert js("Number($('seek').value)===1")
        p.locator('#seek').focus()
        p.keyboard.press('End')
        assert js("strokeMovie.index===6 && $('nextMark').disabled")
        d=js('diff()')
        assert d['mean']<1.5,d
        shot('end')
        assert js("identical()")
        tap('playControl')
        p.clock.run_for(6500)
        assert js("strokeMovie.index===6 && $('playControl').textContent==='再看一次'")
        assert js("identical()") and js("diff().mean")<1.5
        tap('replayClose')
        p.clock.run_for(80)
        tap('watch');p.clock.run_for(140)
        tap('replayClose');p.clock.run_for(500)
        assert js("!strokeMovie.open && identical()")
        tap('again');assert js("!done && strokeIndex===3 && foamPaper.count===6")
        tap('undo');assert js("foamPaper.count===5")
        tap('redo');assert js("foamPaper.count===6")
        assert not errors,errors
        print('PASS',width,'skip, undo, redo, four pens, rewind, play, seek, resume. Mean and max absolute pixel errors',d,flush=True)
        p.close()
    b.close()
