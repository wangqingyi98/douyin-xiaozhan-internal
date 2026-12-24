"""Pack the game as a single file. The baked art in art/ is the only dependency."""
from pathlib import Path
import argparse,base64,hashlib,json,re

root=Path(__file__).resolve().parents[1]
s=root/'src'
art=root/'art'
p=argparse.ArgumentParser()
p.add_argument("target",type=Path,nargs="?",default=root/"dist"/"掌心拼豆-昔涟-轻松版-离线试玩.html")
args=p.parse_args()
target=args.target.resolve()
target.parent.mkdir(exist_ok=True,parents=True)
chart=json.loads((art/'chart.json').read_text(encoding="utf8"))
sources={}
for name in ('beads.png','linen.webp','openBoard.webp','winkBoard.webp','openCast.webp','winkCast.webp','paper.webp','iron.png'):
    a=art/name
    sources[a.stem]=f'data:image/{a.suffix[1:]};base64,'+base64.b64encode(a.read_bytes()).decode('ascii')
for key,t in chart['plans'].items():
    assert len(t['lines'])==t['rows'] and all(len(l)==t['cols'] for l in t['lines'])
    assert all(t['lines'][y][x]!='.' for x,y in t['dots'])
    print(key, sum(x!='.' for l in t['lines'] for x in l),t['dots'])
scripts=['bead.js','press.js','audio.js','zoom.js','field.js','game.js']
code='\n;\n'.join((s/f).read_text(encoding='utf8') for f in scripts)
assert '</script' not in code
html=(s/'index.html').read_text(encoding='utf8')
html=html.replace('@@CSS@@',(s/'style.css').read_text(encoding='utf8'))
html=html.replace('@@DATA@@',f'window.BeadData={json.dumps(chart,ensure_ascii=False)};\nwindow.BeadSources={json.dumps(sources)};')
html=html.replace('@@SCRIPTS@@',code)
assert not re.search(r'@@[A-Z]+@@',html)
output=html.encode('utf8')
target.write_bytes(output)
print(target, len(output),hashlib.sha256(output).hexdigest())
