"""Check the archived deliverables against a fresh rebuild and the original records."""
from pathlib import Path
import hashlib
import json
import zipfile
import re
from collections import Counter

project = Path(__file__).resolve().parents[1]
checks = project / 'checks'
dist = project / 'dist'
rebuilt = project / '.work'


def read_json(path):
    return json.loads(path.read_text(encoding='utf-8'))


def sha(path):
    with path.open('rb') as f:
        return hashlib.file_digest(f, 'sha256').hexdigest()


def check(ok, message):
    if not ok:
        raise RuntimeError(message)


def verify_package(folder, first):
    sample = read_json(folder / '体积核验.json')['sample']
    recorded = sample['sha']
    archive = dist / sample['name']
    check(sha(archive) == recorded, 'Archive checksum mismatch')
    check(sha(rebuilt / archive.name) == recorded, 'Rebuild differs from archive. Check Python/zlib versions.')
    with zipfile.ZipFile(archive) as z:
        check(z.testzip() is None, 'ZIP integrity failure')
        names = z.namelist()
        check(len(set(names)) == len(names) == sample['entries'] == 94, 'ZIP file count')
        check(names[0] == 'index.html', 'Entry must be at the root')
        check(z.getinfo('index.html').file_size == sample['indexBytes'] == 3304, 'HTML size')
        check(archive.stat().st_size == sample['zipBytes'] < 10*1024**2, 'ZIP size')
        check(sum(i.file_size for i in z.infolist()) == sample['extractedBytes'] < 30*1024**2, 'Uncompressed size')
        html = z.read('index.html').decode('utf8')
        match = re.findall(r'<script src="\./(game\.[a-f0-9]{12}\.js)"></script>', html)
        check(len(match) == 1 and html.count('<script') == 1, 'Unexpected script tag')
        code = z.read(match[0])
        check(hashlib.sha256(code).hexdigest()[:12] in match[0], 'Script filename')
        images = [k for k in names if k.startswith('assets/')]
        check(len(images) == 92 and all(('./'+k).encode() in code for k in images), 'Image references')
        originals = project.parent / 'fluff-bath' / 'art'
        check(Counter(hashlib.sha256(z.read(k)).digest() for k in images) ==
              Counter(hashlib.sha256(p.read_bytes()).digest() for p in originals.rglob('*') if p.is_file()),
              'Images do not match original source')
    boundaries = read_json(folder / '运行边界.json')
    check(boundaries['sha'] == recorded and boundaries['cases']['ordinary']['requestedImages'] == first, 'Startup test')
    for file in folder.glob('游玩核验-*.json'):
        data = read_json(file)
        check(data['sha'] == recorded, 'Test target mismatch')
        for case in data['runs'].values():
            check(case['passAll'] and not case['externals'] and not case['errors'], file.name)
    run = read_json(folder / '游玩核验-phone-30.json')['runs']['phone']
    check(run['stages'] == 120 and run['photos'] == 6 and run['served'] == 94, 'Incomplete touch coverage')
    check(run['reviewed'] == sorted(run['guests']) == list(range(30)), 'Gallery incomplete')
    print('OK', archive.name, recorded)


if __name__ == '__main__':
    original = read_json(checks / '体积核验.json')['games'][0]
    check(sha(project.parent/'fluff-bath'/'dist'/original['name']) == original['sha'], 'Offline build mismatch')
    verify_package(checks, 92)
    verify_package(checks / '对照试验', 5)
    report = dist / '小游戏多平台发布调研-20261227.html'
    check(sha(report) == sha(rebuilt/report.name), 'Report mismatch')
    for item in read_json(checks/'files.json'):
        check(sha(project / item['path']) == item['sha256'], item['path'])
    print('OK', report.name, sha(report))
    print('OK - original game, both packages, 92 assets, report, video and archived results')
