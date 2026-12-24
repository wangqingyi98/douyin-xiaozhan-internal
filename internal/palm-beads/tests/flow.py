"""Exercise the self-contained game in offline Chrome using real input events.

    python tests/flow.py GAME.html SCREENSHOTS [--mode phone|desktop|both]

The app is read only via workshop.inspect(). All changes go through visible
controls and the canvas, using CDP touch contacts or the browser's mouse.
Requires Playwright for Python, Pillow and a locally installed Chrome.
"""
from pathlib import Path
import argparse
import json
import math
import sys
import traceback
from PIL import Image
from playwright.sync_api import sync_playwright


def line(start, end, spacing):
    steps = max(1, math.ceil(math.dist(start, end) / spacing))
    return [(start[0] + (end[0]-start[0])*i/steps,
             start[1] + (end[1]-start[1])*i/steps) for i in range(steps+1)]


class Player:
    def __init__(self, browser, mode, out, extended=False):
        self.extended = extended
        self.touch = mode == 'phone'
        self.mode, self.out = mode, out / mode
        self.out.mkdir(parents=True, exist_ok=True)
        width, height = (390, 844) if self.touch else (1280, 720)
        self.context = browser.new_context(
            viewport=dict(width=width, height=height), locale='zh-CN',
            is_mobile=self.touch, has_touch=self.touch,
            device_scale_factor=2 if self.touch else 1, offline=True,
            accept_downloads=True, service_workers='block')
        self.page = self.context.new_page()
        self.page.set_default_timeout(6500)
        self.cdp = self.context.new_cdp_session(self.page) if self.touch else None
        if self.cdp:
            # Mobile emulation may refresh network conditions when a CDP
            # session is attached. Pin this session to offline as well.
            self.cdp.send('Network.enable')
            self.cdp.send('Network.emulateNetworkConditions', {
                'offline': True, 'latency': 0, 'downloadThroughput': 0,
                'uploadThroughput': 0, 'connectionType': 'none'})
        self.errors, self.external, self.events = [], [], []
        self.page.on('pageerror', lambda err: self.errors.append(str(err)))
        self.page.on('request', lambda rq: self.external.append(rq.url)
                     if rq.url.startswith(('http:', 'https:')) else None)
        self.page.on('console', lambda msg: self.errors.append(msg.text)
                     if msg.type == 'error' else None)
        self.surface = self.page.locator('#surface')
        self.box = {}

    def close(self):
        self.context.close()
        (self.out / 'flow.json').write_text(json.dumps({
            'steps': self.events, 'errors': self.errors,
            'external': self.external}, ensure_ascii=False, indent=2),
            encoding='utf-8')

    def state(self):
        return self.page.evaluate('() => window.workshop.inspect()')

    def report(self, name, shot=True, **extra):
        s = self.state()
        self.events.append(dict(name=name, state=s, **extra))
        print(self.mode, name, s['phase'], s['name'], s['count'], '/',
              s['total'], 'heat', round(s['heat'], 4),
              'peel', round(s['peel'], 4), extra, flush=True)
        if shot:
            self.page.screenshot(path=self.out / f'{name}.png', scale='css')
        return s

    def until(self, *phases, timeout=8500):
        self.page.wait_for_function(
            'states => states.includes(window.workshop?.inspect?.()?.phase)',
            arg=list(phases), timeout=timeout)
        return self.state()

    def press(self, ident):
        btn = self.page.locator('#' + ident)
        if self.touch:
            # Chrome can suppress a zero-duration tap immediately after a
            # rapid swipe. Model one 65 ms fingertip contact on the button.
            btn.tap(trial=True)
            box = btn.bounding_box()
            x, y = box['x']+box['width']/2, box['y']+box['height']/2
            self.cdp.send('Input.dispatchTouchEvent', {
                'type': 'touchStart', 'touchPoints': [dict(
                    id=1, x=x, y=y, radiusX=3, radiusY=3, force=.65)]})
            self.page.wait_for_timeout(65)
            self.cdp.send('Input.dispatchTouchEvent', {
                'type': 'touchEnd', 'touchPoints': []})
        else:
            btn.click()

    def aim(self):
        self.surface.scroll_into_view_if_needed()
        self.box = self.surface.bounding_box()
        b = self.box
        assert b and abs(b['width'] - b['height']) <= 2, b
        assert b['x'] >= -1 and b['y'] >= -1, b
        for axis, dim in [('x', 'width'), ('y', 'height')]:
            assert b[axis] + b[dim] <= self.page.viewport_size[dim]+1, b

    def point(self, pos):
        b = self.box
        return b['x'] + b['width']*pos[0]/1000, b['y'] + b['height']*pos[1]/1000

    def contact(self, event, pos):
        x, y = self.point(pos)
        if self.touch:
            kind = {'down': 'touchStart', 'move': 'touchMove', 'up': 'touchEnd'}[event]
            self.cdp.send('Input.dispatchTouchEvent', {
                'type': kind,
                'touchPoints': [] if event == 'up' else
                [dict(id=1, x=x, y=y, radiusX=3, radiusY=3, force=.65)]})
        else:
            if event != 'up':
                self.page.mouse.move(x, y)
            if event == 'down':
                self.page.mouse.down()
            if event == 'up':
                self.page.mouse.up()

    def drag(self, path, delay=0, hold=0):
        self.aim()
        self.contact('down', path[0])
        try:
            if hold:
                self.page.wait_for_timeout(hold)
            for pos in path[1:]:
                if delay:
                    self.page.wait_for_timeout(delay)
                self.contact('move', pos)
        finally:
            if self.touch:
                self.page.wait_for_timeout(55)
            self.contact('up', path[-1])

    def controls(self):
        self.press('preview')
        self.page.locator('#viewer').wait_for(state='visible')
        self.press('plus')
        self.report('01-preview')
        self.press('back')
        self.page.locator('#viewer').wait_for(state='hidden')
        before = self.page.locator('#sound').get_attribute('aria-pressed')
        self.press('sound')
        assert self.page.locator('#sound').get_attribute('aria-pressed') != before
        self.press('sound')

    def resume(self, label):
        before = self.state()
        self.page.reload(wait_until='load', timeout=25000)
        self.until(before['phase'], timeout=18000)
        self.page.locator('#loading').wait_for(state='hidden')
        self.page.wait_for_timeout(320)
        after = self.report(label, False)
        for key in ('phase', 'name', 'count', 'total', 'remaining'):
            assert before[key] == after[key], (key, before, after)
        # Saved cell temperatures are quantized to 8 bits.
        assert abs(before['heat'] - after['heat']) < .002, (before, after)
        assert abs(before['peel'] - after['peel']) < .001, (before, after)
        assert not self.page.evaluate('navigator.onLine')

    def lay(self, pattern):
        self.drag(line((16, 14), (56, 19), 8))
        assert self.state()['count'] == 0, 'Off-pattern gesture dropped beads'
        if self.extended:
            self.drag([(500, 500)])
            self.page.wait_for_timeout(330)
            assert self.report('01-single', False)['count'] == 1
            self.press('undo')
            assert self.state()['count'] == 0
        self.drag(line((232, 475), (690, 475), 36))
        self.page.wait_for_timeout(320)
        n = self.report('02-stroke')['count']
        assert 0 < n < self.state()['total'], 'A stroke should partially fill the board'
        self.press('undo')
        self.page.wait_for_function('() => workshop.inspect().count === 0')
        self.report('03-undo', False)
        self.drag(line((270, 545), (720, 545), 38))
        self.page.wait_for_timeout(450)
        n = self.state()['count']
        other = 'wink' if pattern == 'open' else 'open'
        self.press(other)
        self.page.wait_for_function('n=>workshop.inspect().name===n', arg=other)
        assert self.state()['count'] == 0, 'Patterns share their board state'
        self.press(pattern)
        self.page.wait_for_function('n=>workshop.inspect().name===n', arg=pattern)
        assert self.state()['count'] == n > 0, 'Progress was lost after switching'
        self.press('reset')
        self.press('cancel')
        assert self.state()['count'] == n, 'Cancelling reset changed the board'
        self.report('04-resume', False)
        if self.extended:
            self.resume('04-reopened')
        # Leave a strip near the bottom for the suggested fill-in action.
        for i, y in enumerate([157, 286, 415, 545, 675, 743, 819, 894, 86]):
            row = line((98, y), (901, y), 45)
            self.drag(row[::-1] if i % 2 else row)
            self.page.wait_for_timeout(315)
            s = self.state()
            if s['phase'] != 'lay':
                break
            if self.page.locator('#action').is_visible():
                s = self.report('05-fill')
                assert .88 <= s['count']/s['total'] < 1, 'Unexpected fill threshold'
                self.press('action')
                break
        self.until('detail')
        self.page.wait_for_timeout(320)
        initial = self.report('06-detail')
        self.drag([(20, 18)])
        assert self.state()['count'] == initial['count'], 'Bad aim accepted a detail'
        for i in range(3):
            s = self.state()
            dot = s['dot']
            assert s['phase'] == 'detail' and dot, (i, s)
            self.drag([(dot['x'], dot['y'])])
            self.page.wait_for_function('n=>workshop.inspect().count>n', arg=s['count'])
            self.page.wait_for_timeout(175)
        self.until('ready')
        ready = self.report('07-ready')
        assert ready['count'] == ready['total'], ready

    def iron(self):
        self.press('action')
        self.page.wait_for_timeout(200)
        self.report('08-paper')
        self.until('iron')
        self.page.wait_for_timeout(150)
        assert self.report('09-iron')['heat'] < .001
        self.drag(line((273, 500), (713, 500), 29), 26)
        self.page.wait_for_timeout(370)
        first = self.report('10-heated')['heat']
        assert .001 < first < .95, 'Iron cannot be paused mid-pass'
        # Lift the finger, or glide the mouse over cold beads without pressing.
        if not self.touch:
            self.aim()
            for pos in line((812, 247), (125, 247), 39):
                self.page.mouse.move(*self.point(pos))
        self.page.wait_for_timeout(660)
        idle = self.report('11-idle', False)['heat']
        assert abs(idle - first) < .001, 'Heat changed with no contact'
        if self.extended:
            self.drag(line((228, 260), (737, 260), 32), 25)
            self.page.wait_for_timeout(410)
            second = self.report('11-next-pass')['heat']
            assert first < second < 1, 'Expected a separate iron pass'
            self.press('undo')
            self.page.wait_for_timeout(280)
            undone = self.report('11-undo-heat')['heat']
            assert abs(undone - first) < .005, (first, second, undone)
            self.resume('11-heat-reopened')
        for sweep in range(3):
            for i in range(6):
                y = (151, 291, 431, 571, 711, 851)[i if sweep%2 == 0 else 5-i]
                row = line((116, y), (884, y), 30)
                self.drag(row[::-1] if i % 2 else row, 25)
                s = self.state()
                if s['phase'] != 'iron':
                    break
                if self.page.locator('#action').is_visible():
                    self.press('action')
                    break
            self.page.wait_for_timeout(230)
            if self.report('12-sweep-' + str(sweep), False)['phase'] != 'iron':
                break
        self.until('peel')

    def peel(self):
        self.page.wait_for_timeout(490)
        s = self.report('13-peel')
        h = s['handle']
        assert h, s
        self.drag(line((h['x'], h['y']), (517, 520), 22), 12)
        self.page.wait_for_timeout(410)
        s = self.report('14-half')
        assert s['phase'] == 'peel' and .18 < s['peel'] < .80, s
        self.page.wait_for_timeout(420)
        s2 = self.state()
        assert abs(s['peel'] - s2['peel']) < .03, 'Fold slipped after release'
        if self.extended:
            self.resume('14-half-reopened')
            s2 = self.state()
        h = s2['handle']
        self.drag(line((h['x'], h['y']), (39, 36), 21), 11)
        self.until('finish', 'done')
        self.report('15-finish')
        self.until('done')
        self.page.wait_for_timeout(380)
        self.report('16-done')

    def save(self):
        target = self.out / 'artwork.png'
        with self.page.expect_download(timeout=12000) as pending:
            self.press('action')
        file = pending.value
        file.save_as(target)
        assert file.suggested_filename.lower().endswith('.png')
        with Image.open(target) as img:
            assert img.format == 'PNG' and img.size == (1600, 2000), img.size
            img.load()
            assert max(b-a for a, b in img.convert('RGB').getextrema()) > 80, 'Blank PNG'
            self.report('17-export', False, file=file.suggested_filename,
                        size=list(img.size), bytes=target.stat().st_size)

    def replay(self):
        self.resume('18-done-reopened')
        self.press('replay')
        self.until('lay')
        self.page.wait_for_timeout(870)
        short = self.report('19-brief')
        assert short['replay'] and 0 < short['count'] < short['total']
        self.press('action')
        assert not self.until('done')['replay'], 'Replay exit lost the finished work'
        self.press('replay')
        self.until('lay')
        for i, phase in enumerate(['detail', 'iron', 'peel'], 20):
            s = self.until(phase, timeout=16000)
            assert s['replay']
            self.page.wait_for_timeout(800)
            self.report(f'{i}-replay-{phase}')
        self.page.wait_for_function(
            '()=>{const s=workshop.inspect();return s.phase==="done"&&!s.replay}',
            timeout=12000)
        end = self.report('23-replayed')
        assert end['heat'] == 1 and end['peel'] == 1 and end['count'] == end['total']
        self.resume('24-replay-reopened')
        self.press('reset')
        self.press('confirm')
        clear = self.until('lay')
        assert clear['count'] == 0 and clear['heat'] == 0 and clear['peel'] == 0
        self.resume('25-new-game')

    def run(self, path):
        self.page.goto(path.as_uri(), wait_until='load', timeout=25000)
        self.until('lay', timeout=20000)
        self.page.locator('#loading').wait_for(state='hidden')
        self.page.wait_for_timeout(340)
        self.context.set_offline(True)
        self.page.wait_for_function('!navigator.onLine')
        pattern = 'open' if self.touch else 'wink'
        if self.state()['name'] != pattern:
            self.press(pattern)
            self.page.wait_for_function('n=>workshop.inspect().name===n', arg=pattern)
        self.report('00-start')
        self.controls()
        self.lay(pattern)
        self.iron()
        self.peel()
        self.save()
        if self.extended:
            self.replay()
        assert not self.errors, self.errors
        assert not self.external, self.external


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('game', type=Path)
    parser.add_argument('screenshots', type=Path)
    parser.add_argument('--mode', choices=['phone', 'desktop', 'both'], default='both')
    parser.add_argument('--extended', action='store_true',
                        help='Also check reloads, heat undo, replay, and reset.')
    args = parser.parse_args()
    game = args.game.resolve(strict=True)
    modes = ('phone', 'desktop') if args.mode == 'both' else [args.mode]
    failures = 0
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='chrome')
        for mode in modes:
            p = Player(browser, mode, args.screenshots.resolve(), args.extended)
            try:
                p.run(game)
                print(mode, 'PASS', flush=True)
            except Exception as err:
                failures += 1
                traceback.print_exc()
                p.errors.append(repr(err))
                try:
                    p.report('failed')
                except Exception:
                    p.page.screenshot(path=p.out / 'failed.png', scale='css')
            finally:
                p.close()
        browser.close()
    return int(bool(failures))


if __name__ == '__main__':
    sys.exit(main())

