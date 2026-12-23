"""Exercise the embedded portrait edition entirely offline."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    b = pw.chromium.launch(channel='chrome')
    p = b.new_page(viewport=dict(width=390,height=844), offline=True)
    errors = []
    p.on('pageerror', lambda e: (print(e), errors.append(e)))
    if len(sys.argv)>2:Path(sys.argv[2]).mkdir(parents=True,exist_ok=True)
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
    p.wait_for_function("station===4 && !done && !reveal && designName==='芙宁娜'")
    p.wait_for_function("!$('roleMenu').open && isRole()")
    assert p.evaluate('strokes.length===38 && !foamPaper.count')
    shot('开始跟画')
    p.click('#patterns')
    p.click('#roleEntry')
    p.fill('#roleQuery','')
    p.locator('#roleTabs button',has_text='星穹铁道').click()
    p.fill('#roleQuery','三月七')
    assert p.locator('#roleGrid button').count()>=2
    p.locator('#roleGrid button').first.click()
    p.wait_for_function("!$('roleMenu').open && isRole() && designName.startsWith('三月七')")
    assert p.evaluate('!reveal && !done && !strokeIndex && !traced')
    p.click('#patterns')
    p.locator('#gallery button').first.click()
    assert p.evaluate("kind==='stencil' && route.length===9")
    assert not errors,errors
    print('433 embedded portraits, five games, search and mode switching OK')
    b.close()
