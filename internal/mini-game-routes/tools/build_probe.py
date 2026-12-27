"""Offline HTML -> isolated static package. No uploads and no user files modified."""
from pathlib import Path
import base64, hashlib, json, argparse, re, zipfile, zlib
from collections import Counter
project = Path(__file__).resolve().parents[1]
here = project / '.work'
here.mkdir(exist_ok=True)
dest = here / '毛球澡堂-网页可行性测试包.zip'
bath = project.parent / 'fluff-bath'
dl = bath / 'dist'
src = bath / 'src'
names = ['毛球澡堂-离线试玩.html','掌心拼豆-惊喜工坊-离线试玩.html','你防詹姆斯-离线试玩.html','咖啡拉花-V3.3-一笔一画-离线试玩.html']
def hashof(b):
    return hashlib.sha256(b).hexdigest()
def parse_others(name, folder):
    b = (folder / name).read_bytes()
    blobs = {}
    kinds = Counter()
    def inspect(m):
        raw = base64.b64decode(m[2],validate=True)
        typ = m[1].decode()
        kinds[typ] += 1
        h = hashof(raw)
        blobs[h] = raw
        return ('./assets/'+h[:12]+'.bin').encode()
    rest = re.sub(rb'data:([a-zA-Z0-9.+/-]+);base64,([A-Za-z0-9+/]+=*)',inspect,b)
    text = rest.decode('utf8')
    return dict(name=name, sha=hashof(b),bytes=len(b), inlineData=kinds, unique=len(blobs), uniqueBytes=sum(map(len,blobs.values())), remaining=len(rest), roughDeflatedBytes=len(zlib.compress(rest,9))+sum(len(zlib.compress(x,9)) for x in blobs.values()), keywords={k:text.count(k) for k in ['昔涟','詹姆斯','自由拼','画板','上传图片','自由模式','米哈游','星穹','原神','AI生成','肖像','localStorage','toDataURL','download=','new Audio','WebGL','canvas','示意','虚构'] if k in text})
def build():
    of = (dl / names[0]).read_text(encoding='utf8')
    expected = json.loads((project/'checks'/'体积核验.json').read_text(encoding='utf8'))['games'][0]
    assert hashof((dl/names[0]).read_bytes())==expected['sha'], 'Build the archived FluffBath version first'
    raw = (src/'index.html').read_text(encoding='utf8')
    code = '\n;\n'.join((src/(s+'.js')).read_text(encoding='utf8') for s in ('draw','animals','utensils','foam','sound','wash','scene','book','game'))
    code=code[:code.index('function earArt(')]+code[code.index('const ears=[];'):]
    code=code.replace('if(!ears[id])ears[id]=earArt(id);','')
    packed = {}
    def data(binary):
        return {'room':binary('onsen.png'),'clay':binary('clay.webp'),
          'ears':[binary(f'coats/{i}_ear.png') for i in range(30)],
          'coats':[[binary(f'coats/{i}_{k}.webp') for k in (0,1)] for i in range(30)]}
    def uri(name):
        p = bath/'art'/name
        return 'data:image/'+p.suffix[1:]+';base64,'+base64.b64encode(p.read_bytes()).decode()
    def add(name):
        p=bath/'art'/name
        b = p.read_bytes()
        rel = 'assets/'+p.stem+'.'+hashof(b)[:12]+p.suffix
        assert rel not in packed
        packed[rel]=b
        return './'+rel
    def generate(binary):
        return raw.replace('__BATH_DATA__',json.dumps(data(binary),separators=(',',':'))).replace('/*__BATH_SOURCE__*/',code)
    assert generate(uri)==of, 'Source differs from offline release'
    html=generate(add)
    assert len(packed)==92
    script=re.search('<script>(.*?)</script>',html,re.S)
    js=script[1].replace('All art and sounds embedded here, no external requests.','Local art files and synthesized sounds.').encode('utf8')
    assert code.encode('utf8') in js
    key='game.'+hashof(js)[:12]+'.js'
    packed[key]=js
    html=html[:script.start()]+f'<script src="./{key}"></script>'+html[script.end():]
    html=html.replace("script-src 'unsafe-inline'", "script-src 'self'").replace("img-src data: blob:", "img-src 'self' data: blob:")
    html=html.replace('<title>毛球澡堂 · 离线试玩</title>','<title>毛球澡堂</title>')
    html=re.sub('<link rel="icon".*?>','<link rel="icon" href="data:,">',html)
    packed['index.html']=html.encode('utf8')
    assert not re.search(r'<base\b|<script(?! src="\./)|\son[a-z]+\s*=|(?:href|src)\s*=\s*["\x27]/|https?://',html,re.I)
    assert not re.search(rb'https?://|sourceMappingURL=',js)
    assert all(('./'+p).encode() in js for p in packed if p.startswith('assets/'))
    with zipfile.ZipFile(dest,'w') as z:
        for name,b in sorted(packed.items(),key=lambda e:(e[0]!='index.html',e[0])):
            entry=zipfile.ZipInfo(name,(2026,12,27,0,0,0))
            entry.create_system=3
            entry.external_attr=0o100644<<16
            z.writestr(entry,b,compress_type=zipfile.ZIP_DEFLATED,compresslevel=9)
    with zipfile.ZipFile(dest) as z:
        assert z.testzip() is None
        assert z.namelist()[0]=='index.html'
        assert len(z.namelist())==len(packed)
        assert all(z.read(k)==v for k,v in packed.items())
        stats=dict(name=dest.name,sha=hashof(dest.read_bytes()),zipBytes=dest.stat().st_size,
        extractedBytes=sum(i.file_size for i in z.infolist()),entries=len(z.namelist()),indexBytes=len(packed['index.html']),codeBytes=len(js),
        assets=sum(k.startswith('assets/') for k in packed),matchesSource=True, originalMatchesRelease=True,assetsUnchanged=True,crcOK=True)
    assert stats['indexBytes']<=1000000 and stats['zipBytes']<=10*1024**2 and stats['extractedBytes']<=30*1024**2 and stats['entries']<=2000
    return stats
if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--other-games',type=Path,help='Optional directory with three other offline HTML exports')
    args=parser.parse_args()
    report={'sample':build(),'games':[parse_others(names[0],dl)]}
    if args.other_games:
        report['games'].extend(parse_others(name,args.other_games) for name in names[1:])
    print(json.dumps(report['sample'],ensure_ascii=False))
    (here/'体积核验.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8')
