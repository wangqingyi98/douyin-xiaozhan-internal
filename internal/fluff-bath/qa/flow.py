"""Regression test the exported, single-file bath game with real browser input.

Usage: python -B qa/flow.py [--mode phone|desktop|both] [--rounds 1..5]
Requires Python Playwright, Pillow and an installed Chrome. A separate ephemeral
offline browser opens the HTML by file URL. No desktop Chrome profile is used.
The game is only observed via fluff.inspect(), never driven by changing state.
"""
import argparse
import hashlib
import json
import math
import os
from pathlib import Path
import tempfile
import traceback
from urllib.parse import urlsplit

from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
GAME = ROOT / 'dist' / '毛球澡堂-离线试玩.html'
OUT = Path(tempfile.gettempdir()) / 'fluff-bath-checks' / 'flow'
PHASES = ('mud', 'soap', 'rinse', 'dry', 'burst', 'done')
VIEWPORTS = {
    'phone': [(390, 844), (320, 568), (412, 915), (375, 667), (320, 520)],
    'desktop': [(1366, 768), (1024, 640), (1440, 900), (1280, 720)]
}


def require(ok, detail):
    if not ok:
        raise AssertionError(detail)


def dimensions(dim):
    return dict(width=dim[0], height=dim[1])


class Session:
    def __init__(self, browser, mode, rounds):
        self.mode = mode
        self.mobile = mode == 'phone'
        self.rounds = rounds
        self.out = (OUT / mode if rounds == 1 else OUT / f'rounds-{rounds}' / mode)
        self.out.mkdir(parents=True, exist_ok=True)
        self.record = dict(mode=mode, rounds=rounds, ok=False, snapshots=[],
                           stages=[], photos=[], errors=[], network=[], extra_files=[])
        self.context = browser.new_context(
            offline=True, locale='zh-CN', viewport=dimensions(VIEWPORTS[mode][0]),
            is_mobile=self.mobile, has_touch=self.mobile,
            device_scale_factor=2 if self.mobile else 1, accept_downloads=True,
            service_workers='block')
        self.context.on('request', self.audit_request)
        self.page = self.context.new_page()
        self.page.set_default_timeout(7500)
        self.page.on('pageerror', lambda e: self.record['errors'].append(str(e)))
        self.page.on('console', self.audit_console)
        self.page.on('websocket', lambda ws: self.record['network'].append(ws.url[:200]))
        self.surface = self.page.locator('#field')
        self.cdp = None
        if self.mobile:
            self.cdp = self.context.new_cdp_session(self.page)
            # The second protocol session used for touch must be offline too.
            self.cdp.send('Network.enable')
            self.cdp.send('Network.emulateNetworkConditions', {
                'offline': True, 'latency': 0, 'downloadThroughput': 0,
                'uploadThroughput': 0, 'connectionType': 'none'})
        self.held = False
        self.serial = 0

    def audit_request(self, request):
        url = request.url
        if url.startswith(('http:', 'https:', 'ws:', 'wss:')):
            self.record['network'].append(url[:240])
        elif url.startswith('file:') and urlsplit(url).path.lower() != urlsplit(GAME.as_uri()).path.lower():
            self.record['extra_files'].append(url[:240])

    def audit_console(self, message):
        if message.type == 'error':
            self.record['errors'].append(message.text[:500])

    def state(self):
        value = self.page.evaluate('() => window.fluff.inspect()')
        require(value['stage'] in PHASES and 0 <= value['id'] <= 4, value)
        require(0 <= value['count'] <= 5 and 0 <= value['progress'] <= 1.00001, value)
        require(value['width'] > 0 and value['height'] > 0, value)
        return value

    def until(self, condition, timeout=7500):
        self.page.wait_for_function(
            '() => window.fluff?.inspect && ((s) => (' + condition +
            '))(window.fluff.inspect())', timeout=timeout)
        return self.state()

    def snapshot(self, label, screenshot=True, **extra):
        self.serial += 1
        entry = dict(label=label, viewport=self.page.viewport_size, state=self.state(), **extra)
        self.record['snapshots'].append(entry)
        if screenshot:
            entry['screenshot'] = f'{self.serial:02d}-{label}.png'
            shot = self.out / entry['screenshot']
            self.page.screenshot(path=shot, scale='css')
            with Image.open(shot) as image:
                # A lost canvas transform can leave most pixels black even
                # though the game still accepts input and reports progress.
                h = image.convert('L').histogram()
                black = sum(h[:4]) / (image.width * image.height)
                entry['black_fraction'] = round(black, 6)
                if black > .05:
                    self.record['errors'].append(f'{shot.name} has {black:.1%} black pixels')
                if max(h) > image.width * image.height * .9:
                    self.record['errors'].append(f'{shot.name} appears blank')
        s = entry['state']
        print(self.mode, label, s['stage'], s['id'], round(s['progress'], 3),
              'album', s['count'], flush=True)
        return s

    def ready(self):
        self.surface.wait_for(state='visible', timeout=15000)
        self.until("s.stage === 'mud'", timeout=15000)
        require(self.page.evaluate('() => navigator.onLine === false'),
                'Context is not offline')
        self.layout()

    def layout(self):
        # Re-measure after every resize or restart; contact locations follow
        # the rendered field rather than assuming a viewport-wide canvas.
        self.page.evaluate('''() => new Promise(ok =>
          requestAnimationFrame(() => requestAnimationFrame(() => ok(true))))''')
        state = self.state()
        box = self.surface.bounding_box()
        require(box and box['width'] > 0 and box['height'] > 0, box)
        sx, sy = box['width']/state['width'], box['height']/state['height']
        self.origin = (box['x'] + state['cx']*sx, box['y'] + state['cy']*sy)
        self.scale = (sx, sy)
        for p in [(-95, -78), (95, 78)]:
            self.point(p)
        require(self.page.evaluate('() => document.documentElement.scrollWidth <= innerWidth+2'),
                'Unexpected horizontal overflow')

    def point(self, offset):
        x = self.origin[0] + offset[0]*self.scale[0]
        y = self.origin[1] + offset[1]*self.scale[1]
        vp = self.page.viewport_size
        require(math.isfinite(x+y) and 0 < x < vp['width'] and 0 < y < vp['height'],
                f'Contact outside viewport: {(x, y)} / {vp}')
        return x, y

    def contact(self, event, pt=(0, 0), absolute=False):
        x, y = pt if absolute else self.point(pt)
        if self.mobile:
            typ = {'down':'touchStart', 'move':'touchMove',
                   'up':'touchEnd', 'cancel':'touchCancel'}[event]
            points = [] if event in ('up', 'cancel') else [
                dict(id=1, x=x, y=y, radiusX=4, radiusY=4, force=.67)]
            self.cdp.send('Input.dispatchTouchEvent', {'type':typ, 'touchPoints':points})
        elif event in ('down', 'move'):
            self.page.mouse.move(x, y)
            if event == 'down':
                self.page.mouse.down()
        else:
            self.page.mouse.up()
        self.held = event in ('down', 'move')

    def release(self):
        if self.held:
            self.contact('up')

    def click(self, name):
        btn = self.page.locator('#' + name) if isinstance(name, str) else name
        btn.wait_for(state='visible')
        if self.mobile:
            btn.tap(trial=True)
            r = btn.bounding_box()
            p = (r['x'] + r['width']/2, r['y'] + r['height']/2)
            self.contact('down', p, absolute=True)
            self.page.wait_for_timeout(73)  # Model an ordinary fingertip tap.
            self.contact('up', p, absolute=True)
        else:
            btn.click()

    def toggle_sound(self):
        before = self.state()['sound']
        self.click('sound')
        return self.until('s.sound === ' + json.dumps(not before))['sound']

    def check_album(self, label):
        before = self.state()
        self.click('album')
        self.until('s.album === true')
        self.page.locator('#closeBook').wait_for(state='visible')
        self.snapshot(label)
        slots = self.page.locator('#play button:visible:not([id])')
        locked = self.page.locator('button[aria-label="未遇见的毛球"]:visible')
        require(slots.count() == 5 and locked.count() == 5-before['count'],
                ('unexpected album slots', slots.count(), locked.count(), before))
        if label == 'empty-album':
            self.click(locked.first)
            require(self.state()['albumId'] == -1, 'Opening a locked slot revealed a pet')
        if label == 'persisted-album':
            self.click(slots.first)
            self.until('s.albumId === 0')
            self.snapshot('album-detail')
            with self.page.expect_download(timeout=7500) as event:
                self.click('albumPhoto')
            path = self.out / 'album-cat.png'
            event.value.save_as(path)
            with Image.open(path) as pic, Image.open(self.out / 'pet-1.png') as ref:
                require(pic.format == 'PNG' and pic.size == ref.size and
                        pic.convert('RGB').tobytes() == ref.convert('RGB').tobytes(),
                        'Album photo does not match the original cat portrait')
            self.click('backBook')
            self.until('s.albumId === -1 && s.album')
        self.click('closeBook')
        after = self.until('s.album === false')
        for name in ('stage', 'id', 'count', 'sound'):
            require(before[name] == after[name], (label, name, before, after))

    def resize(self, idx):
        dim = VIEWPORTS[self.mode][idx]
        before = self.state()
        self.page.set_viewport_size(dimensions(dim))
        self.layout()
        after = self.snapshot(f'viewport-{dim[0]}x{dim[1]}')
        for key in ('id', 'count', 'stage', 'sound'):
            require(after[key] == before[key], ('resize', key, before, after))
        require(after['progress'] + .012 >= before['progress'], ('resize', before, after))

    def drag_active_tool(self):
        self.layout()
        button = self.page.get_by_role('button', name='冲泥，查看操作提示', exact=True)
        box = button.bounding_box()
        x, y = box['x'] + box['width']/2, box['y'] + box['height']/2
        tx, ty = self.point((18, -15))
        self.contact('down', (x, y), absolute=True)
        try:
            for k in range(1, 13):
                self.contact('move', (x+(tx-x)*k/12, y+(ty-y)*k/12), absolute=True)
        finally:
            self.release()
        self.until("s.stage === 'mud' && s.progress > .02")
        self.click('album')
        self.until('s.album === true')
        self.click('closeBook')
        self.until('s.album === false')
        self.snapshot('drag-active-tool')
        self.page.reload(wait_until='load')
        self.ready()

    def preflight(self):
        self.page.goto(GAME.as_uri(), wait_until='load', timeout=20000)
        self.ready()
        initial = self.snapshot('entry')
        require(initial['id'] == 0 and initial['count'] == 0, initial)
        self.original_sound = initial['sound']
        self.toggle_sound()
        require(self.toggle_sound() == self.original_sound, 'Sound switch did not restore state')
        self.check_album('empty-album')
        self.drag_active_tool()
        self.layout()
        self.contact('down', (-49, -46))
        try:
            self.page.wait_for_timeout(1350)
            held = self.snapshot('stationary')
            require(held['stage'] == 'mud' and held['progress'] < .98, held)
        finally:
            self.contact('cancel' if self.mobile else 'up')
        self.resize(1)
        self.contact('down', (-82, -75))
        try:
            for k in range(1, 4):
                self.contact('move', (-82 + 164*k/3, -75 + 150*k/3))
        finally:
            self.release()
        self.until("s.stage !== 'mud' || s.progress > " + str(held['progress']+.001))
        fast = self.snapshot('quick-diagonal')
        require(fast['stage'] == 'mud', fast)
        self.resize(2)
        self.check_album('mid-game-album')
        self.resize(0)

    def sweep(self, stage, number, across):
        self.layout()
        start = self.state()
        require(start['stage'] == stage, ('unexpected stage', stage, start))
        path = []
        self.contact('down', (-95, -64))
        try:
            for repeat in range(4):
                n = (11, 13, 16, 9)[repeat]
                for r, y in enumerate([(-64, -20, 26, 68), (69, 24, -24, -69)][repeat % 2]):
                    direction = -1 if r % 2 else 1
                    for k in range(n + 1):
                        self.contact('move', (direction * (190*k/n - 95), y))
                    now = self.state()
                    path.append((now['stage'], round(now['progress'], 4)))
                    if number == 1 and repeat == 0 and r == 1 and now['stage'] == stage:
                        self.snapshot('contact-' + stage)
                    if now['stage'] != stage or now['progress'] >= 1:
                        break
                if now['stage'] != stage or now['progress'] >= 1:
                    break
                # Some versions animate the final few percent before the stage changes.
                if now['progress'] > .93:
                    self.page.wait_for_timeout(390)
                    now = self.state()
                    if now['stage'] != stage:
                        break
            if across:
                # Keep contact alive through the automatic handover. A fresh row
                # should never jump over the entire following stage.
                self.page.wait_for_timeout(600)
                for k in range(9):
                    self.contact('move', (-80+20*k, -65))
                s = self.snapshot(f'{number}-held-handover')
                require(s['stage'] in (stage, PHASES[PHASES.index(stage)+1]), s)
        finally:
            self.release()
            self.record['stages'].append(dict(round=number, stage=stage, rows=path))
        reached = self.until('s.stage !== ' + json.dumps(stage), timeout=4800)
        targets = ('burst','done') if stage == 'dry' else (PHASES[PHASES.index(stage)+1],)
        require(reached['stage'] in targets, (stage, reached))
        require(reached['id'] == start['id'], ('unexpected pet change', start, reached))
        if reached['stage'] == 'burst':
            self.snapshot(f'{number}-burst')
            self.until("s.stage === 'done'")
        if stage == 'dry':
            self.page.wait_for_timeout(550)  # Let the name badge settle into the shot.
        self.snapshot(f"{number}-after-{stage}", screenshot=number == 1 or stage == 'dry')

    def photo(self, number):
        with self.page.expect_download(timeout=7500) as event:
            self.click('photo')
        image = event.value
        path = self.out / f'pet-{number}.png'
        image.save_as(path)
        with Image.open(path) as file:
            require(file.format == 'PNG', (file.format, image.suggested_filename))
            require(min(file.size) > 100, ('thumbnail sized only', file.size))
            file.load()
            if 'A' in file.getbands():
                require(file.getchannel('A').getextrema()[1] > 0, 'Fully transparent photo')
            low, high = file.convert('L').getextrema()
            require(high-low >= 32, ('blank photo', low, high))
            self.record['photos'].append(dict(file=path.name, size=file.size,
                suggested=image.suggested_filename, bytes=path.stat().st_size))
        require(self.state()['stage'] == 'done', 'Saving changed the round')

    def play(self):
        self.preflight()
        seen = set()
        for number in range(1, self.rounds+1):
            pet = self.state()['id']
            require(pet not in seen, ('repeated a pet before finishing the album', pet, seen))
            seen.add(pet)
            if self.mobile and pet == 2:
                self.resize(4)  # Capture the longest ears at the shortest logical height.
            for stage in PHASES[:4]:
                self.sweep(stage, number, across=(number == 1 and stage == 'mud'))
                if number == 1 and stage == 'soap':
                    self.resize(3)
            self.page.locator('#again').wait_for(state='visible')
            completed = self.until(f"s.stage === 'done' && s.count === {number}")
            require(completed['id'] == pet, completed)
            self.photo(number)
            if number in (1, self.rounds):
                self.check_album(f'{number}-album')
            self.click('again')
            following = self.until("s.stage === 'mud'")
            require(following['count'] == number and following['progress'] < .02,
                    ('unclean restart', following))
            if number < 5:
                require(following['id'] not in seen, ('new pet expected', following))
            self.snapshot(f'{number}-again', screenshot=(number == 1))
            if self.mobile and pet == 2:
                self.resize(3)
        if self.state()['sound']:
            self.toggle_sound()
        self.page.reload(wait_until='load')
        self.ready()
        saved = self.snapshot('reloaded')
        require(not saved['sound'] and saved['count'] == self.rounds,
                ('mute or album not saved', saved))
        self.check_album('persisted-album')
        if self.original_sound:
            self.toggle_sound()
        require(not self.record['errors'], self.record['errors'])
        require(not self.record['network'], self.record['network'])
        require(not self.record['extra_files'], self.record['extra_files'])
        self.record['ok'] = True

    def run(self):
        try:
            self.play()
        except Exception:
            self.record['failure'] = traceback.format_exc()
            print(self.record['failure'], flush=True)
            try:
                self.snapshot('failure')
            except Exception:
                pass
        finally:
            self.context.close()
            (self.out / 'flow.json').write_text(
                json.dumps(self.record, indent=2, ensure_ascii=False), encoding='utf-8')
        return self.record['ok']


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--mode', choices=('phone', 'desktop', 'both'), default='both')
    parser.add_argument('--rounds', type=int, choices=range(1, 6), default=1)
    args = parser.parse_args()
    if not GAME.is_file():
        parser.error(f'Export not found: {GAME}')
    OUT.mkdir(parents=True, exist_ok=True)
    temp = OUT / 'runtime'
    temp.mkdir(exist_ok=True)
    os.environ['TEMP'] = os.environ['TMP'] = os.environ['TMPDIR'] = str(temp)
    tempfile.tempdir = str(temp)
    digest = hashlib.sha256(GAME.read_bytes()).hexdigest()
    summary = dict(game=GAME.name, sha256=digest, results={})
    modes = ('phone', 'desktop') if args.mode == 'both' else (args.mode,)
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='chrome', headless=True, downloads_path=str(temp))
        try:
            for mode in modes:
                run = Session(browser, mode, args.rounds)
                summary['results'][mode] = run.run()
        finally:
            browser.close()
    summary['unchanged'] = hashlib.sha256(GAME.read_bytes()).hexdigest() == digest
    folder = OUT if args.rounds == 1 else OUT / f'rounds-{args.rounds}'
    (folder / 'result.json').write_text(json.dumps(summary, indent=2, ensure_ascii=False),
                                        encoding='utf-8')
    print(summary, flush=True)
    return int(not summary['unchanged'] or not all(summary['results'].values()))


if __name__ == '__main__':
    raise SystemExit(main())
