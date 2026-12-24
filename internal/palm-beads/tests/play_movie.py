"""Record the real offline game via its own inputs and sounds.

    python tests/play_movie.py GAME.html out.mp4
    python tests/play_movie.py GAME.html out.mp4 --check

Requires Chrome, Playwright, Pillow, NumPy and imageio-ffmpeg.
--check exercises the same
gestures and audio without creating a movie. --stills DIR saves checkpoints.
The browser is offline and muted. No screen, system audio, or microphone input.
"""
import argparse
import base64
from collections import Counter
from math import cos, sin, hypot, pi
from pathlib import Path
import shutil
import subprocess
import tempfile
from imageio_ffmpeg import get_ffmpeg_exe
from playwright.sync_api import sync_playwright
from movie_audit import MovieAudit

FPS = 30
RATE = 48000
VIEWPORT = dict(width=390, height=844)
FF = get_ffmpeg_exe()

# Preserve the game's live audio and event order. Re-synthesize the cues against
# the same virtual clock as the video, so a slow screenshot cannot cause drift.
LOG_CUES = """() => {
  const a=window.BeadAudio, cues=window.movieCues=[], start=performance.now();
  for (const key of ['setEnabled','drop','accent','sheet','rub','peel','stop','finish','ui']) {
    const play=a[key];
    a[key]=(...args)=>{
      cues.push([(performance.now()-start)/1000,key,...args]);
      return play.apply(a,args);
    };
  }
}"""
SOUND_TRACK = """async duration => {
  const b=await BeadAudio.render(window.movieCues,duration,48000);
  const n=b.length, s=new Int16Array(2*n);
  const left=b.getChannelData(0), right=b.getChannelData(1);
  let peak=0;
  for(let i=0;i<n;i++){
    peak=Math.max(peak,Math.abs(left[i]),Math.abs(right[i]));
    s[2*i]=Math.round(32767*left[i]);
    s[2*i+1]=Math.round(32767*right[i]);
  }
  const bytes=new Uint8Array(s.buffer);
  let data='';
  for(let i=0;i<bytes.length;i+=16384)data+=String.fromCharCode(...bytes.subarray(i,i+16384));
  return [peak,btoa(data)];
}"""


class Record:
    def __init__(self, browser, opts, work):
        p = self.p = browser.new_page(offline=True, is_mobile=True, has_touch=True,
                                      viewport=VIEWPORT, device_scale_factor=2)
        self.n = 0
        self.errors = []
        self.check = opts.check
        self.stills = opts.stills
        self.silent = work / 'screen.mp4'
        self.proc = None
        self.js = p.evaluate
        p.on('pageerror', lambda e: self.errors.append(str(e)))
        p.on('request', lambda r: self.errors.append(r.url[:96]) if r.url.startswith(('http:', 'https:')) else None)
        p.clock.install()
        p.goto(opts.game.resolve(strict=True).as_uri())
        p.wait_for_function("window.workshop?.inspect?.()?.phase==='lay' && window.BeadAudio", timeout=17000)
        p.evaluate('document.fonts.ready.then(()=>true)')
        p.clock.pause_at(self.js("new Date(Date.now()+350).toISOString()"))
        self.r = p.locator('#surface').bounding_box()
        self.state = self.js('workshop.inspect()')
        assert self.state['name']=='open' and self.state['count']==0, self.state
        if not self.check:
            # Do not resize the viewport to capture. The canvas can vanish
            # between clock ticks while the count and linen remain visible.
            self.audit=MovieAudit(VIEWPORT,FPS)
            self.cdp=p.context.new_cdp_session(p)
            self.shot=dict(format='jpeg',quality=97,fromSurface=True,captureBeyondViewport=False,
                           clip=dict(x=0,y=0,scale=2,**VIEWPORT))
            self.proc = subprocess.Popen([
                FF, '-loglevel','error', '-f','image2pipe', '-vcodec','mjpeg',
                '-framerate',str(FPS), '-i','pipe:0', '-an',
                '-vf','scale=in_range=full:out_range=tv,format=yuv420p',
                '-vcodec','libx264','-color_range','tv','-pix_fmt','yuv420p',
                '-threads','3','-preset','fast','-crf','15','-y', str(self.silent)
            ], stdin=subprocess.PIPE)
        self.js(LOG_CUES)

    def capture(self, count=1):
        for _ in range(count):
            t = self.n
            self.p.clock.run_for(round((t+1)*1000/FPS) - round(t*1000/FPS))
            if self.proc:
                jpg = self.audit.capture(self.js, lambda: base64.b64decode(
                    self.cdp.send('Page.captureScreenshot',self.shot)['data']))
                self.proc.stdin.write(jpg)
            self.n += 1
        self.state = self.js('workshop.inspect()')
        if self.errors:
            raise RuntimeError(self.errors)

    def mark(self, label):
        s=self.state
        print(f'{self.n/FPS:5.2f}s {label:13} {s["phase"]:7} {s["count"]:4}/{s["total"]}'
              f'  heat {s["heat"]:.2f}  peel {s["peel"]:.2f}',flush=True)
        if self.stills:
            self.stills.mkdir(exist_ok=True, parents=True)
            self.p.screenshot(path=self.stills/f'{self.n:04d}-{label}.png',scale='device')

    def until(self, predicate, limit, label):
        for _ in range(limit):
            if predicate(self.state):
                return
            self.capture()
        if not predicate(self.state):
            raise RuntimeError(f'{label} timed out: {self.state}')

    def move(self, x, y):
        r=self.r
        self.p.mouse.move(r['x']+r['width']*x/1000, r['y']+r['height']*y/1000)

    def click(self, selector):
        el=self.p.locator(selector)
        assert el.is_visible() and el.is_enabled(), (selector,self.state)
        r=el.bounding_box()
        self.p.mouse.move(r['x']+r['width']/2, r['y']+r['height']/2)
        self.p.mouse.down()
        self.capture(2)
        self.p.mouse.up()
        self.capture(2)

    def tap(self, x, y):
        self.move(x,y)
        self.p.mouse.down()
        self.capture(2)
        self.p.mouse.up()
        self.capture(2)

    def sweep(self, phase, rows, speed, breaks=()):
        """Freehand arcs joined with smooth U turns in 1000-square board space."""
        for i, (y,left,right) in enumerate(rows):
            if self.state['phase']!=phase:
                return
            direction=1 if i%2==0 else -1
            a,b=(left,right) if direction>0 else (right,left)
            if i==0 or i in breaks:
                self.move(a,y)
                self.p.mouse.down()
                self.capture(2)
            steps=round((right-left)/speed*(1+.07*sin(i*3.6+1)))
            dy=direction*(7+3*cos(i*1.6))
            for j in range(1,steps+1):
                if self.state['phase']!=phase:
                    self.p.mouse.up()
                    return
                u=j/steps
                f=u-.12*sin(2*pi*u)/(2*pi)
                self.move(a+(b-a)*f,y+dy*sin(pi*f)+3*sin(2*pi*f))
                self.capture()
            if phase=='iron' and i==2:
                self.mark('iron-middle')
            if i==len(rows)-1 or i+1 in breaks:
                self.p.mouse.up()
                self.capture(6)
                self.mark(f'{phase}-{i+1}')
                continue
            yn,ln,rn=rows[i+1]
            xn=rn if direction>0 else ln
            steps=max(5,round(hypot(xn-b,1.4*(yn-y))/speed))
            for j in range(1,steps+1):
                if self.state['phase']!=phase:
                    self.p.mouse.up()
                    return
                u=j/steps
                f=(1-cos(pi*u))/2
                self.move(b+(xn-b)*f+direction*42*sin(pi*u), y+(yn-y)*f)
                self.capture()

    def play(self):
        self.capture(17)
        self.mark('start')
        for x,y in [(317,165),(330,165)]:
            self.tap(x,y)
            self.capture(3)
        self.sweep('lay',[
            (166,317,742),(265,231,787),(363,193,815),
            (468,164,858),(578,146,875),(688,180,809),(793,148,846)
        ], 22, breaks=(3,5))
        self.capture(10)
        self.mark('last-beads')
        if self.state['phase']=='lay':
            self.until(lambda s:s['phase']!='lay' or self.p.locator('#action').is_visible(),40,'auto fill')
            if self.state['phase']=='lay':
                self.click('#action')
        self.until(lambda s:s['phase'] in ('detail','ready'),60,'detail')
        self.capture(8)
        self.mark('eye-target')
        for i in range(3):
            self.until(lambda s:s['dot'] or s['phase']=='ready',25,'highlight')
            if self.state['phase']=='ready':
                break
            point=self.state['dot']
            self.tap(point['x'],point['y'])
            self.capture(10)
        self.until(lambda s:s['phase']=='ready',40,'paper button')
        self.mark('sparkles')
        self.capture(11)
        self.click('#action')
        self.capture(12)
        self.mark('paper')
        self.until(lambda s:s['phase']=='iron',65,'iron')
        self.capture(8)
        self.sweep('iron',[
            (153,293,738),(286,202,819),(425,148,848),
            (554,127,879),(688,161,831),(824,163,825),(911,216,742)
        ],28)
        self.capture(9)
        if self.state['phase']=='iron':
            self.mark('iron-edges')
            self.sweep('iron',[(873,101,878),(549,110,893),(210,197,833)],29)
        self.until(lambda s:s['phase']=='peel' and s['handle'],55,'paper corner')
        self.capture(13)
        self.mark('corner')
        h=self.state['handle']
        self.move(h['x'],h['y'])
        self.p.mouse.down()
        self.capture(2)
        for i in range(1,57):
            u=i/56
            f=u*u*(3-2*u)
            self.move(h['x']*(1-f)+34*f+23*sin(pi*u),
                      h['y']*(1-f)+46*f-18*sin(pi*u))
            self.capture()
            if i==27:
                self.mark('peeling')
            if self.state['phase']!='peel':
                break
        self.p.mouse.up()
        self.until(lambda s:s['phase']=='done',95,'final reveal')
        self.capture(26)
        self.mark('done')
        zoom=self.p.locator('#zoom')
        if zoom.is_visible() and zoom.is_enabled():
            self.click('#zoom')
            self.capture(13)
            self.mark('print')
            frame = self.p.locator('#frame')
            if frame.is_visible():
                r = frame.bounding_box()
                self.p.mouse.move(r['x']+.575*r['width'], r['y']+.56*r['height'])
                # Use the player's own zoom gesture, centered over the eyes.
                for i in range(19):
                    self.p.mouse.wheel(0, -22*sin(pi*(i+.5)/19))
                    self.capture()
                self.capture(4)
                self.mark('closeup')
                self.capture(32)
            else:
                self.capture(38)
        else:
            self.capture(38)
        assert not self.errors, self.errors

    def close_screen(self):
        if self.proc:
            self.proc.stdin.close()
            ret=self.proc.wait()
            if ret:
                raise RuntimeError(f'ffmpeg screen encoding failed ({ret})')

    def audio(self, work, out):
        cues=self.js('window.movieCues.map(x=>x[1])')
        tally=Counter(cues)
        print('Audio',dict(tally),flush=True)
        assert all(tally[k] for k in ('drop','accent','sheet','rub','peel','finish')),tally
        peak,pcm=self.js(SOUND_TRACK,self.n/FPS)
        pcm=base64.b64decode(pcm)
        need=4*(self.n*RATE//FPS)
        assert need<=len(pcm)<=need+4 and .05<peak<.99,(len(pcm),need,peak)
        if self.check:
            return
        staged=work/'out.mp4'
        subprocess.run([
            FF,'-loglevel','error','-i',str(self.silent),'-f','s16le',
            '-ar',str(RATE),'-ac','2','-i','pipe:0','-map','0:v','-map','1:a',
            '-c:v','copy','-c:a','aac','-b:a','192k','-movflags','+faststart',
            '-metadata','title=掌心拼豆 · 双眼款 · 离线试玩实录','-y',str(staged)
        ],input=pcm[:need],check=True)
        subprocess.run([FF,'-v','error','-xerror','-threads','3','-i',str(staged),
                        '-map','0:v','-map','0:a','-f','null','-'],check=True)
        self.audit.verify(staged)
        out.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(staged,out)
        print(out, out.stat().st_size, 'bytes',flush=True)


def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('game',type=Path)
    ap.add_argument('out',type=Path)
    ap.add_argument('--check',action='store_true')
    ap.add_argument('--stills',type=Path)
    opts=ap.parse_args()
    if opts.out.suffix.lower()!='.mp4':
        ap.error('Choose an .mp4 path')
    with tempfile.TemporaryDirectory(prefix='beads-take-') as tmp, sync_playwright() as pw:
        work=Path(tmp)
        browser=pw.chromium.launch(channel='chrome',args=[
            '--mute-audio', '--disable-accelerated-2d-canvas', '--disable-gpu',
            '--disable-threaded-animation', '--disable-threaded-scrolling'])
        rec=Record(browser,opts,work)
        try:
            rec.play()
        except Exception:
            rec.mark('failure')
            raise
        finally:
            rec.close_screen()
        rec.audio(work,opts.out)
        browser.close()
        print('PASS',rec.n,'frames',round(rec.n/FPS,3),'seconds',flush=True)


if __name__=='__main__':
    main()
