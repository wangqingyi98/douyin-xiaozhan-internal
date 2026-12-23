from pathlib import Path
import sys
from playwright.sync_api import sync_playwright
file=Path(sys.argv[1]).resolve(strict=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome')
 for native in [True,False]:
  p=b.new_page(offline=True,is_mobile=True,has_touch=True,viewport={'width':390,'height':844})
  p.set_default_timeout(12000)
  if not native:p.add_init_script("Object.defineProperty(window,'WebAssembly',{value:undefined})")
  errs=[];p.on('pageerror',lambda e:errs.append(str(e)))
  p.on('request',lambda e:errs.append('network') if e.url.startswith(('http:','https:')) else None)
  p.clock.install();p.goto(file.as_uri());p.wait_for_function("ready && station===4 && kind==='portrait'")
  js=p.evaluate
  p.clock.pause_at(js("new Date(Date.now()+350).toISOString()"))
  assert js('flow.accelerated')==native
  p.locator('#free').tap()
  assert js("kind==='manual'&&station===4&&manualHeight===1.4")
  r=p.locator('#cup').bounding_box()
  def move(x,y):p.mouse.move(r['x']+(239+.9*x)*r['width']/500,r['y']+(370+.9*y)*r['height']/620)
  move(0,0);p.mouse.down();p.clock.run_for(540);p.mouse.up();p.clock.run_for(500)
  white=js('color.filter(x=>x>.76).length')
  assert 4000<white<7800,white
  p.locator("#pin").tap();move(0,-88);p.mouse.down()
  for i in range(1,27):move(0,-88+i*7);p.clock.run_for(17)
  p.mouse.up();p.clock.run_for(600)
  assert js('color.every(Number.isFinite)&&historyInk.length===2')
  p.locator('#pour').tap()
  assert js('done')
  p.clock.resume()
  p.wait_for_function("document.querySelector('#save').href.startsWith('blob:')")
  p.locator('#inspect').tap();p.locator('#closeCup').tap();p.locator('#pour').tap()
  assert js('station===4&&amount===0&&kind==="manual"&&!done') and not errs,errs
  print('PASS',native,white,'no network, pour, pin, snapshot, export, inspect, new cup',flush=True)
  p.close()
 b.close()
