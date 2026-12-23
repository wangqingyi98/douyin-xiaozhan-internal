"""Offline pointer and reveal regression test for the private build."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import sys
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome')
 p=b.new_page(viewport=dict(width=390,height=844),offline=True)
 errors=[]
 p.on('pageerror',lambda e: (print(e),errors.append(e)))
 p.clock.install()
 p.goto(Path(sys.argv[1] if len(sys.argv)>1 else 'games/cappuccino/index.html').resolve().as_uri())
 p.wait_for_function("ready && station===4 && kind==='portrait'")
 p.clock.pause_at(p.evaluate('new Date(Date.now()+400).toISOString()'))
 assert p.evaluate('station===4')
 p.locator('#patterns').click()
 p.locator('#gallery button').first.click()
 assert p.evaluate('step===0 && reveal===0 && !done && waypoint===0')
 r=p.locator('#cup').bounding_box()
 def to(x,y):
  p.mouse.move(r['x']+(239+x*.9)/500*r['width'],r['y']+(370+y*.9)/620*r['height'])
 def shot(name):
  if len(sys.argv)>2:p.screenshot(path='../'+name+'.png')
 shot('start-pour')
 to(105,0);p.mouse.down();p.clock.fast_forward(80)
 assert p.evaluate('dwell===0 && !done')
 to(0,0);p.evaluate('setHeight(1)');p.clock.fast_forward(80)
 assert p.evaluate('dwell===0 && !done')
 p.mouse.up();p.evaluate('setHeight(7)')
 p.mouse.down()
 for i,pt in enumerate(p.evaluate('route')):
  to(pt['x'],pt['y'])
  assert p.evaluate('reveal===0 && !done')
  for j in range(16):
   p.clock.fast_forward(50)
   if p.evaluate('waypoint')>i:break
  assert p.evaluate('waypoint')==i+1
  if i==2:
   shot('guide-pour')
   p.mouse.up()
   p.clock.fast_forward(950)
   assert p.evaluate('!done && reveal===0 && waypoint===3')
   p.mouse.down()
 p.mouse.up()
 for i in range(18):p.clock.fast_forward(50)
 assert p.evaluate('done && reveal===1 && !action.disabled')
 shot('final-pour')
 p.locator('#reset').click()
 assert p.evaluate('!done&&reveal===0&&step===0')
 p.locator('#patterns').click()
 p.locator('#file').set_input_files(str(Path('games/cappuccino/bar.png').resolve()))
 p.locator('#apply').wait_for()
 p.locator('#apply').click()
 assert p.evaluate('reveal===0 && !done && designName==="自选图片"')
 p.evaluate('''() => {for(const pt of route){pos=pt;follow(pt.time+.01)}}''')
 p.clock.run_for(1020)
 assert p.evaluate('done && reveal===1 && !action.disabled')
 print("15 built-in routes and local image")
 p.locator('#patterns').click()
 for i in range(p.locator('#gallery button').count()):
  p.locator('#gallery button').nth(i).click()
  assert p.evaluate('route.every(pt=>Number.isFinite(pt.x)&&Number.isFinite(pt.y))&&reveal===0&&!done')
  p.locator('#patterns').click()
 assert not errors
 print('OK')
 b.close()
