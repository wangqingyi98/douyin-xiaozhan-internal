"""Offline bath and gallery acceptance through a fresh, headless Chrome profile.

python -B qa/flow30.py --mode phone --rounds 30
python -B qa/flow30.py --mode desktop --rounds 1 --legacy path/to/old-five.html

The optional legacy run completes five actual baths in a sandboxed copy, then
replaces only that copy at the same file URL to verify migration. No save data
is injected. Browser input, network isolation and canvas checks use qa/flow.py.
"""
import argparse
import hashlib
import json
import os
from pathlib import Path
import shutil
import sys
import tempfile

sys.dont_write_bytecode = True
import flow
from flow import PHASES, Image, dimensions, require, sync_playwright

OUT = Path(tempfile.gettempdir()) / 'fluff-bath-checks' / 'flow30'
TOTAL = 30
PAGE = 6
PAGES = (TOTAL + PAGE - 1) // PAGE


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


class Collection(flow.Session):
    def __init__(self, browser, mode, args):
        self.new_export = args.game
        self.old_export = args.legacy
        self.legacy = bool(args.legacy)
        self.expected = set()
        self.capture_all = args.capture_all
        self.cycle = args.cycle
        super().__init__(browser, mode, args.rounds)
        if self.legacy:
            flow.GAME = self.out / 'upgrade.html'
            shutil.copyfile(self.old_export, flow.GAME)
        else:
            flow.GAME = self.new_export
        self.slots = self.page.locator('#play button:visible:not([id])')
        self.record.update(guests=[], reviewed=[], pages=[], returning=[])

    def state(self):
        s = self.page.evaluate('window.fluff.inspect()')
        total = 5 if self.legacy else TOTAL
        require(s['stage'] in PHASES and 0 <= s['id'] < total, s)
        require(0 <= s['count'] <= total and 0 <= s['progress'] <= 1.0001, s)
        if not self.legacy:
            require(s['total'] == TOTAL and s['albumPages'] == PAGES, s)
            require(0 <= s['albumPage'] < PAGES and s['storage'], s)
        return s

    def expect(self, **values):
        s = self.state()
        require(all(s[k] == v for k, v in values.items()), (values, s))
        return s

    def expect_grid(self, index):
        self.expect(album=True, albumPage=index, albumId=-1)
        labels = self.slots.evaluate_all("bs=>bs.map(b=>b.getAttribute('aria-label'))")
        ids = range(index*PAGE, min(TOTAL, (index+1)*PAGE))
        require(len(labels) == len(ids), labels)
        for pet, label in zip(ids, labels):
            require(label.startswith(f'{pet+1:02}号，'), (pet, label))
            require(('查看照片' in label) == (pet in self.expected), (pet, label))
        self.record['pages'].append(index)
        return labels

    def resize_to(self, width, height):
        self.page.set_viewport_size(dimensions((width, height)))
        self.layout()
        in_bounds = self.page.evaluate('''() => [...document.querySelectorAll(
          '#play button:not([hidden])')].every(b => {
            const r=b.getBoundingClientRect();
            return r.width>0 && r.height>0 && r.x>=0 && r.y>=0 &&
              r.right<=innerWidth+1 && r.bottom<=innerHeight+1
          })''')
        require(in_bounds, ('Button outside viewport', width, height))

    def swipe(self, direction):
        # Begin over a card, so an accidental tap would open its detail.
        r = self.surface.bounding_box()
        y = r['y'] + r['height']*.48
        for step in range(5):
            x = r['x'] + r['width']*(.5 + (.2 - .1*step)*direction)
            self.contact('down' if not step else 'move', (x, y), absolute=True)
        self.release()

    def check_swipes(self):
        start = self.state()['albumPage']
        self.click('album')
        self.expect_grid(start)
        self.page.keyboard.press('End')
        self.expect_grid(PAGES-1)
        self.swipe(1)
        self.expect_grid(0)
        self.swipe(-1)
        self.expect_grid(PAGES-1)
        self.click('nextPage')
        self.expect_grid(0)
        self.click('prevPage')
        self.expect_grid(PAGES-1)
        self.page.keyboard.press('PageDown')
        self.expect_grid(0)
        self.page.keyboard.press('ArrowLeft')
        self.expect_grid(PAGES-1)
        if TOTAL-1 not in self.expected:
            self.click(self.slots.last)
            self.expect_grid(PAGES-1)
        self.page.keyboard.press('Home')
        self.expect_grid(0)
        self.page.keyboard.press('Escape')
        self.expect(album=False)

    def check_album(self, label):
        # Called by the shared stationary-hold and diagonal-swipe preflight.
        before = self.state()
        self.click('album')
        self.expect_grid(before['albumPage'])
        self.snapshot(label)
        self.click('closeBook')
        self.expect(album=False, **{k:before[k] for k in (
            'stage', 'id', 'count', 'progress', 'sound')})

    def save_png(self, key, tag, pet):
        with self.page.expect_download(timeout=10000) as event:
            self.click(key)
        item = event.value
        path = self.out / f'{tag}-{pet+1:02}.png'
        item.save_as(path)
        with Image.open(path) as im:
            require(im.format == 'PNG' and im.size == (1200, 1500), (im.format, im.size))
            lo, hi = im.convert('L').getextrema()
            require(hi-lo > 50, (lo, hi))
        self.record['photos'].append(dict(file=path.name, id=pet, name=item.suggested_filename,
                                            bytes=path.stat().st_size, sha256=digest(path)))
        return item.suggested_filename

    def inspect_details(self, index, pet, label):
        self.click(self.slots.nth(pet % PAGE))
        self.expect(album=True, albumPage=index, albumId=pet)
        self.record['reviewed'].append(pet)
        if self.capture_all or pet in {0, 9, TOTAL-1}:
            self.snapshot(f'detail-{pet+1:02}')
        if pet in {0, 9, TOTAL-1}:
            name = self.save_png('albumPhoto', 'album-photo', pet)
            clean = name.removeprefix('毛球澡堂-').removesuffix('.png').replace('-', '')
            require(clean and clean in label, (name, label))
            if not self.old_export:
                with Image.open(self.out / f'fresh-photo-{pet+1:02}.png') as a, \
                     Image.open(self.out / f'album-photo-{pet+1:02}.png') as b:
                    require(a.convert('RGB').tobytes() == b.convert('RGB').tobytes(),
                            ('album portrait changed after restart', pet))
            if self.old_export and pet == 0:
                require(name == self.record['legacy_photo'], name)
            self.expect(album=True, albumId=pet)
        if pet == 0 and len(self.expected) > 1:
            self.swipe(-1)
            last = max(self.expected)
            self.expect(albumId=last, albumPage=last//PAGE)
            self.page.keyboard.press('ArrowRight')
            self.expect(albumId=0, albumPage=0)
        if pet == TOTAL-1:
            self.page.keyboard.press('Escape')
        else:
            self.click('backBook')
        self.expect_grid(index)

    def inspect_all(self):
        self.click('album')
        self.page.keyboard.press('Home')
        for index in range(PAGES):
            if self.mobile:
                self.resize_to(*[(320, 520), (375, 667), (412, 915),
                                 (390, 844), (320, 568)][index % 5])
            labels = self.expect_grid(index)
            self.snapshot(f'page-{index+1}')
            for slot, label in enumerate(labels):
                pet = index*PAGE + slot
                if pet in self.expected:
                    self.inspect_details(index, pet, label)
            self.click('nextPage')
        self.expect_grid(0)
        require(self.record['reviewed'] == sorted(self.expected), self.record['reviewed'])
        self.click('closeBook')
        self.expect(album=False)

    def bath(self, returning=False):
        self.layout()
        pet = self.expect(stage='mud', count=len(self.expected), album=False)['id']
        require((pet in self.expected) == returning, ('unexpected guest', pet, self.expected))
        for n, stage in enumerate(PHASES[:4]):
            self.expect(stage=stage, id=pet)
            pts = [(-95,-64), (95,-64), (95,-20), (-95,-20),
                   (-95,26), (95,26), (95,68), (-95,68)]
            for attempt in range(3):
                self.contact('down', pts[0])
                for pt in pts[1:]:
                    self.contact('move', pt)
                self.release()
                s = self.state()
                if s['stage'] != stage or s['progress'] >= 1:
                    break
                pts.reverse()
            self.record['stages'].append(dict(pet=pet, stage=stage, passes=attempt+1,
                                               legacy=self.legacy))
            require(s['progress'] >= 1 or s['stage'] != stage, s)
            self.until("s.stage === '" + PHASES[n+1] + "'")
        self.expected.add(pet)
        self.until("s.stage === 'done'")
        self.expect(id=pet, count=len(self.expected), album=False)
        self.record['guests' if not returning else 'returning'].append(pet)
        require(not self.record['errors'], self.record['errors'])
        print(self.mode, 'legacy' if self.legacy else 'current',
              'return' if returning else 'guest', pet, 'collected', len(self.expected), flush=True)
        return pet

    def again(self):
        last = self.state()['id']
        self.click('again')
        s = self.expect(stage='mud', count=len(self.expected), album=False, progress=0)
        require(s['id'] != last, ('immediate repeat', s))
        if len(self.expected) < (5 if self.legacy else TOTAL):
            require(s['id'] not in self.expected, ('missed new guest', s))
        return s

    def upgrade(self):
        self.toggle_sound()
        self.expect(sound=False)
        for number in range(5):
            pet = self.bath()
            if number == 0:
                self.record['legacy_photo'] = self.save_png('photo', 'legacy-photo', pet)
            if number < 4:
                self.again()
        self.page.goto('about:blank')
        shutil.copyfile(self.new_export, flow.GAME)
        self.legacy = False
        self.page.goto(flow.GAME.as_uri())
        self.ready()
        s = self.expect(count=5, sound=False)
        require(s['id'] >= 5 and self.expected == set(range(5)), s)
        self.snapshot('migrated')
        self.click('album')
        self.expect_grid(0)
        self.snapshot('old-five')
        self.click('closeBook')
        self.toggle_sound()
        self.expect(sound=True)

    def play(self):
        if self.legacy:
            self.page.goto(flow.GAME.as_uri())
            self.ready()
            self.expect(id=0, count=0, stage='mud')
            self.upgrade()
        else:
            self.preflight()
        self.check_swipes()
        for number in range(self.rounds):
            pet = self.bath()
            if self.capture_all:
                self.page.wait_for_timeout(415)
                self.snapshot(f'done-{pet+1:02}')
            if not self.old_export and pet in {0, 9, TOTAL-1}:
                self.save_png('photo', 'fresh-photo', pet)
            if number in (0, self.rounds-1):
                self.click('album')
                self.expect_grid(pet // PAGE)
                self.snapshot(f'unlock-{len(self.expected):02}')
                self.click('closeBook')
            self.again()
        for n in range(self.cycle):
            self.bath(returning=True)
            self.again()
        require(len(set(self.record['returning'])) == self.cycle, self.record['returning'])
        require(len(set(self.record['guests'])) == len(self.expected), self.record['guests'])
        self.toggle_sound()
        self.expect(sound=False)
        self.page.reload(wait_until='load')
        self.ready()
        s = self.expect(count=len(self.expected), sound=False, album=False)
        if len(self.expected) < TOTAL:
            require(s['id'] not in self.expected, ('reloaded to known guest', s))
        self.snapshot('persisted')
        self.toggle_sound()
        self.check_swipes()
        self.inspect_all()
        require(not self.record['errors'], self.record['errors'])
        require(not self.record['network'], self.record['network'])
        require(not self.record['extra_files'], self.record['extra_files'])
        self.record['ok'] = True


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--game', type=Path, default=flow.GAME)
    parser.add_argument('--legacy', type=Path, help='Optional five-pet game for migration test')
    parser.add_argument('--rounds', type=int, help='New baths in the current export')
    parser.add_argument('--cycle', type=int, choices=range(TOTAL+1), default=0,
                        help='Additional baths after the album is full')
    parser.add_argument('--capture-all', action='store_true',
                        help='Save a screenshot for every finish and gallery detail')
    parser.add_argument('--mode', choices=('phone', 'desktop', 'both'), default='phone')
    args = parser.parse_args()
    args.game = args.game.resolve()
    if not args.game.is_file() or (args.legacy and not args.legacy.is_file()):
        parser.error('Missing offline export')
    maximum = TOTAL - (5 if args.legacy else 0)
    if args.rounds is None:
        args.rounds = maximum
    if not 1 <= args.rounds <= maximum or args.cycle and args.rounds != maximum:
        parser.error('Invalid round count or returning cycle before album completion')
    stem = args.game.stem + ('-upgrade' if args.legacy else '-fresh')
    flow.OUT = OUT / stem
    temp = flow.OUT / 'runtime'
    temp.mkdir(parents=True, exist_ok=True)
    os.environ['TEMP'] = os.environ['TMP'] = os.environ['TMPDIR'] = str(temp)
    tempfile.tempdir = str(temp)
    report = dict(game=args.game.name, sha256=digest(args.game), results={})
    modes = ('phone', 'desktop') if args.mode == 'both' else (args.mode,)
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='chrome', headless=True, downloads_path=str(temp))
        try:
            for mode in modes:
                run = Collection(browser, mode, args)
                report['results'][mode] = run.run()
        finally:
            browser.close()
    report['unchanged'] = digest(args.game) == report['sha256']
    (run.out.parent / f'report-{args.mode}.json').write_text(
        json.dumps(report, ensure_ascii=False, indent=2), encoding='utf-8')
    print(report, flush=True)
    return int(not report['unchanged'] or not all(report['results'].values()))


if __name__ == '__main__':
    raise SystemExit(main())
