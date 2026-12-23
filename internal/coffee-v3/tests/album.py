"""Exercise role tiles and all six featured plans using real pointer dispatch."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright
source=Path(sys.argv[1]).resolve(strict=True)
dest=Path(sys.argv[2]);dest.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='chrome')
    ctx=b.new_context(offline=True,has_touch=True,is_mobile=True,viewport=dict(width=390,height=844))
    errors=[]
    def new():
        global p,js,r
        p=ctx.new_page();p.set_default_timeout(18000);js=p.evaluate
        p.on('pageerror',lambda e:(errors.append(str(e)),print('ERROR',e,flush=True)))
        p.on("request",lambda r:errors.append(r.url[:70]) if r.url.startswith(("https:","http:")) else None)
        p.clock.install();p.goto(source.as_uri())
        p.wait_for_function('ready && isRole()')
        p.clock.pause_at(js('new Date(Date.now()+450).toISOString()'))
        r=p.locator('#cup').bounding_box()
    def tap(n):p.locator('#'+n).tap()
    def shot(n):p.screenshot(path=dest/(str(n)+'.png'))
    def move(a):p.mouse.move(r['x']+(239+a['x']*.9)*r['width']/500,r['y']+(370+a['y']*.9)*r['height']/620)
    new()
    count=js("""async()=>{
        let ok=0,groups=new Map();
        for(let j=0;j<portraits.length;j+=20){
            await Promise.all(portraits.slice(j,j+20).map(async r=>{
                const img=new Image();img.src=r.image;await img.decode();
                if(img.naturalWidth>=140 && img.naturalHeight>=140 && img.src.startsWith('data:image/'))ok++;
                groups.set(r.game,(groups.get(r.game)||0)+1);
            }))
        }
        return [ok,[...groups.entries()]];
    }""")
    print('Image decode',count,flush=True)
    assert count[0]==433 and len(count[1])==5
    for i in range(9):
        tap('roles')
        if i<6:
            p.locator('#handpicked button').nth(i).tap()
        else:
            q=js('j=>portraits[j].id',[1,99,282][i-6])
            p.fill('#roleQuery',str(q))
            p.locator('#roleGrid button').first.tap()
        p.wait_for_function("!$('roleMenu').open && isRole() && !done")
        role=js('designName');ident=js('Number(portraitDesk.record.record_no)')
        assert (i>=6) != js("specialScores.has(Number(portraitDesk.record.record_no))")
        parts=js("strokes.map(s=>[s.name,s.dot,s.path,s.center])")
        assert 32<=len(parts)<=40
        shot(f'{i}-start')
        for j,(name,dot,points,center) in enumerate(parts):
            assert js('strokeIndex')==j,(role,j)
            move(center if dot else points[0]);p.mouse.down()
            if not dot:
                for pt in points[7:-1:7]+[points[-1]]:move(pt)
            p.mouse.up()
            if js("portraitDesk.guidedCount")!=j+1:
                shot('problem')
                raise AssertionError((i,j,ident,name,js("[strokeIndex,traced,portraitPath.length,lostTrace]")))
        js("()=>{if(!done||reveal||portraitDesk.skipped||!$('results').offsetWidth)throw new Error('incomplete')}")
        p.wait_for_function("!!$('save').href",polling=50)
        shot(f'{i}-served')
        tap('watch')
        p.locator('#seek').focus();p.keyboard.press('End')
        assert js("strokeMovie.index") == len(parts)
        shot(f'{i}-end')
        tap('replayClose');tap('inspect');shot(f'{i}-drawing')
        tap('rawCup');shot(f'{i}-reference');tap('closeCup')
        if i==0:
            archive=js("JSON.stringify(foamPaper.strokes())")
            p.close();new();tap('roles');tap('resumeDraft')
            assert js("JSON.stringify(foamPaper.strokes())")==archive and js("portraitDesk.manual")
            tap('undo');assert js('strokeIndex===37&&!portraitDesk.manual')
            tap('redo');assert js("foamPaper.count===38&&portraitDesk.manual")
            tap('pour');p.wait_for_function("!!$('save').href",polling=50)
            shot('38-restored')
        print('PASS',i,ident,role,len(parts), 'dots',sum(v[1] for v in parts),flush=True)
    assert not errors,errors
    ctx.close();b.close()
