"""Exercise the embedded portrait edition entirely offline."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    b = pw.chromium.launch(channel='chrome')
    p = b.new_page(viewport=dict(width=390,height=844), offline=True)
    errors = []
    p.on('pageerror', lambda e: (print(e), errors.append(e)))
    p.clock.install()
    p.goto(Path(sys.argv[1]).resolve().as_uri())
    p.wait_for_function('ready', timeout=5000)
    p.clock.pause_at(p.evaluate('new Date(Date.now()+400).toISOString()'))
    assert p.evaluate("""async ()=>{
      for(const r of portraits){
        const im=new Image();im.src=r.image;await im.decode();
        if(!r.source||!r.official_image||im.width!==288)return false;
      }
      return new Set(portraits.map(r=>r.record_no)).size===433
    }""")
    p.click('#roles')
    def shot(name):
        if len(sys.argv)>2:
            p.screenshot(path=Path(sys.argv[2])/(name+'.png'))
    for name,n in [('原神',124),('星穹铁道',91),('绝区零',67),('鸣潮',60),('崩坏3',91)]:
        p.locator('#roleTabs button',has_text=name).click(timeout=2000)
        assert p.inner_text('#roleCount').startswith(str(n))
    p.locator('#roleTabs button',has_text='原神').click()
    p.click('#roleNext')
    shot('角色选择')
    p.fill('#roleQuery','Furina')
    assert p.inner_text('#roleGrid')=='芙宁娜'
    p.fill('#roleQuery','芙宁娜')
    p.click('#roleGrid button')
    assert p.evaluate("station===4 && !done && !reveal && designName==='芙宁娜'")
    shot('开始注奶')
    path = p.evaluate('portraitPath')
    box = p.locator('#cup').bounding_box()
    def move(pt):
        p.mouse.move(box['x']+(239+.9*pt['x'])*box['width']/500,
                     box['y']+(370+.9*pt['y'])*box['height']/620)
        p.clock.fast_forward(34)
    move(path[0])
    p.mouse.down()
    p.clock.fast_forward(900)
    assert p.evaluate('!traced && !reveal')
    move(dict(x=0,y=0))
    assert p.evaluate('traced<8 && !reveal')
    p.mouse.up()
    p.click('#reset')
    move(path[0])
    p.mouse.down()
    for i in range(0,len(path)-1,3):
        move(path[i])
        if i==60:
            p.mouse.up()
            saved=p.evaluate('traced')
            p.clock.fast_forward(800)
            assert saved>55 and p.evaluate('traced')==saved
            shot('轮廓跟练')
            p.mouse.down()
        if i<len(path)-6:
            assert p.evaluate('!reveal && !done')
    move(path[-1])
    p.mouse.up()
    p.clock.run_for(1100)
    assert p.evaluate('done && reveal===1')
    shot('角色出杯')
    p.click('#patterns')
    p.click('#roleEntry')
    p.fill('#roleQuery','')
    p.locator('#roleTabs button',has_text='星穹铁道').click()
    p.fill('#roleQuery','三月七')
    assert p.locator('#roleGrid button').count()>=2
    p.locator('#roleGrid button').first.click()
    assert p.evaluate('!reveal && !done && waypoint===0')
    assert p.evaluate('portraitPath')!=path
    p.click('#reset')
    assert p.evaluate('traced===0 && !reveal')
    p.click('#patterns')
    p.locator('#gallery button').first.click()
    assert p.evaluate('!portraitPath && route.length===9')
    stats=p.evaluate('''async ()=>{
      const g=layer(400),paths=new Set(),sizes=[];
      for(const r of portraits){
        const im=new Image();im.src=r.image;await im.decode();
        g.clearRect(0,0,400,400);g.drawImage(im,0,0,400,400);
        const line=portraitContour(g.getImageData(0,0,400,400).data);
        if(!line.every(pt=>Math.hypot(pt.x,pt.y)<144)||line[0]!==line.at(-1))throw Error(r.name);
        portraitPath=line;traced=0;lostTrace=false;reveal=0;
        for(let i=0;i<line.length-1;i+=4){
          advanceTrace(line[i],line[Math.min(i+4,line.length-1)]);
          if(i+4<line.length-4&&reveal)throw Error('early '+r.name);
        }
        if(!reveal)throw Error('stuck '+r.name);
        cancelAnimationFrame(artRAF);artRAF=0;
        paths.add(JSON.stringify(line));sizes.push(line.length);
      }
      return [paths.size,Math.min(...sizes),Math.max(...sizes)];
    }''')
    print('unique curves and sample range',stats)
    assert stats[0]>400 and stats[1]>60
    assert not errors
    print('433 portraits, five games, search, reveal and replay OK')
    b.close()
