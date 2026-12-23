"""Offline touch test for V3.3. Drive one independent finger gesture per stroke.

Usage: python tests/offset_touch.py game.html output_directory
No game callback or mutation is used to advance the portrait.
"""
from pathlib import Path
import sys

from playwright.sync_api import sync_playwright


HTML = Path(sys.argv[1]).resolve(strict=True)
DEST = Path(sys.argv[2] if len(sys.argv)>2 else 'offset-frames')
DEST.mkdir(parents=True, exist_ok=True)
STRIDE = 6

PROBE = """() => {
  const events=[];
  for(const type of ['pointerdown','pointermove','pointerup','pointercancel']){
    canvas.addEventListener(type,e=>{
      const r=canvas.getBoundingClientRect();
      const x=((e.clientX-r.left)*500/r.width-239)*C/R;
      const y=((e.clientY-r.top)*620/r.height-370)*C/R;
      events.push({type,x,y,id:e.pointerId,ok:e.pointerType==='touch'&&e.isTrusted&&!reveal});
    },true);
  }
  window.offsetQA={
    events:()=>events.splice(0),
    state:()=>({
      i:strokeIndex, name:strokes[strokeIndex].name,
      n:traced,last:portraitPath.length-1,lost:lostTrace,waiting:waitingLift,
      lifted:pointer===null,finished:portraitDesk.guidedCount,skipped:portraitDesk.skipped,
      ink:foamPaper.count,done,reveal,role:isRole(),manual:portraitDesk.manual,
      served:!$('results').hidden
    }),
    // Compare the actual deposited milk before and after the last lift. Keep
    // this separate from the guide and cursor, both of which disappear on lift.
    pigment:()=>{
      const tmp=document.createElement('canvas');tmp.width=tmp.height=600;
      const g=tmp.getContext('2d');g.translate(300,300);g.scale(2,2);
      foamPaper.draw(g);
      let hash=0;
      for(const x of g.getImageData(0,0,600,600).data)hash=(Math.imul(hash,31)+x)|0;
      return hash;
    }
  };
}"""


def run_role(page, cdp, record, initial_offset):
    js=page.evaluate
    if record == 7:
        page.locator('#roles').tap()
        page.fill('#roleQuery','105325')
        page.locator('#roleGrid button').first.tap()
        page.locator('#roleMenu').wait_for(state='hidden')
    page.wait_for_function("isRole() && !reveal && !done && strokeIndex===0 && portraitPath")
    assert js('Number(portraitDesk.record.record_no)') == record
    assert js("station===4 && kind==='portrait' && portraitDesk.zoom===1 && !portraitDesk.manual")
    name=js('designName')
    box=page.locator('#cup').bounding_box()
    strokes=js('strokes.map(({name,path,dot})=>({name,path,dot}))')
    total=len(strokes)
    assert 32<=total<=40,(name,total)
    print(f'{name}: {total} strokes, start offset +{initial_offset}, stride {STRIDE}', flush=True)

    def touch(action, point=None, offset=0):
        touches=[]
        if point is not None:
            x=box['x']+(239+.9*(point['x']+offset))*box['width']/500
            y=box['y']+(370+.9*point['y'])*box['height']/620
            touches=[dict(x=x,y=y,id=1,radiusX=5,radiusY=5,force=.6)]
        cdp.send('Input.dispatchTouchEvent',dict(type='touch'+action,touchPoints=touches))

    js('offsetQA.events()')
    for i,stroke in enumerate(strokes):
        label=f"{name} {i+1}/{total} {stroke['name']}"
        path=stroke['path']
        end=len(path)-1
        final=(i+1==total)
        try:
            touch('Start',path[0],initial_offset)
            steps=[*range(STRIDE,end,STRIDE),end]
            for number,j in enumerate(steps,1):
                # Furina maintains a fixed grip. Mika returns gradually to
                # the screen guide, reaching zero offset at the diamond.
                offset=initial_offset if record==86 else initial_offset*(1-j/end)
                touch('Move',path[j],offset)
                if number%3==0:
                    page.clock.fast_forward(40)
            page.clock.fast_forward(34)
            before=js('offsetQA.state()')
            assert before['i']==i and before['finished']==i, before
            assert before['waiting'] and not before['lost'] and not before['lifted'],before
            assert before['n']==before['last']==end, before
            assert not (before['skipped'] or before['manual'] or before['reveal']
                        or before['done'] or before['served']), before
            if i+1==total//2:
                page.screenshot(path=DEST/f'half-{name}.png')
            if final:
                mark=js('offsetQA.pigment()')
            touch('End')
            after,events=js('[offsetQA.state(),offsetQA.events()]')
            kinds=[event['type'] for event in events]
            assert kinds==['pointerdown']+['pointermove']*(len(events)-2)+['pointerup'],kinds
            assert len(kinds)>=3 and all(e['ok'] for e in events),events
            assert len({e['id'] for e in events})==1,events
            assert abs(events[0]['x']-path[0]['x']-initial_offset)<.25,events[0]
            assert abs(events[0]['y']-path[0]['y'])<.25,events[0]
            assert abs(events[-1]['x']-path[-1]['x']-offset)<.25,events[-1]
            assert abs(events[-1]['y']-path[-1]['y'])<.25,events[-1]
            assert after['lifted'] and after['finished']==i+1 and after['role'],after
            assert not (after['reveal'] or after['skipped'] or after['waiting'] or after['lost']),after
            if final:
                assert after['done'] and after['served'] and after['ink']>0,after
                page.clock.run_for(1150)
                assert js('done && !reveal && !bloomReady && !$("results").hidden')
                assert js('offsetQA.pigment()')==mark,'the physical ink changed on serving'
            else:
                assert after['i']==i+1 and not after['n'] and not after['done'] and not after['served'],after
            print(label,'OK',len(events)-2,'moves',flush=True)
        except Exception:
            print(label,'FAILED',js('offsetQA.state()'),flush=True)
            page.screenshot(path=DEST/f'failed-{name}-{i+1}.png')
            raise
    page.wait_for_function("document.querySelector('#save').href.startsWith('blob:')",polling=50)
    page.screenshot(path=DEST/f'offset-{name}.png')
    print(f'{name} served. {total} trusted gestures, no skip, no reveal, identical milk.',flush=True)


def main():
    with sync_playwright() as pw:
        browser=pw.chromium.launch(channel='chrome')
        page=browser.new_page(viewport=dict(width=390,height=844),offline=True,is_mobile=True,has_touch=True)
        page.set_default_timeout(16000)
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.on('request',lambda q:errors.append(q.url[:80]) if q.url.startswith(('http:','https:')) else None)
        page.clock.install()
        page.goto(HTML.as_uri())
        page.wait_for_function("ready && station===4 && kind==='portrait' && !!portraitPath")
        page.clock.pause_at(page.evaluate('new Date(Date.now()+500).toISOString()'))
        cdp=page.context.new_cdp_session(page)
        page.evaluate(PROBE)
        for role,offset in [(86,8),(7,4)]:
            run_role(page,cdp,role,offset)
            assert not errors,errors
        browser.close()


if __name__=='__main__':
    main()
