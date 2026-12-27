"""Build one offline HTML. No server, packages, bundler or account needed."""
import base64,json,pathlib,re
base=pathlib.Path(__file__).resolve().parent
def binary(name):
    path=base/'art'/name
    return 'data:image/'+path.suffix[1:]+';base64,'+base64.b64encode(path.read_bytes()).decode()
def read(s):
    return (base/'src'/s).read_text(encoding='utf-8')
count=len(re.findall(r'\bspecies\s*:',read('animals.js').split('function ')[0]))
if count!=30:
    raise SystemExit(f'Expected 30 distinct pet records, found {count}.')
data={'room':binary('onsen.png'),'clay':binary('clay.webp'),
      'ears':[binary(f'coats/{i}_ear.png') for i in range(count)],
      'coats':[[binary(f'coats/{i}_{k}.webp') for k in (0,1)] for i in range(count)]}
raw=read('index.html')
code='\n;\n'.join(read(s+'.js') for s in ('draw','animals','utensils','foam','sound','wash','scene','book','game'))
# Runtime loads the artwork from decoded PNG, replacing the source-only fallback.
code=code[:code.index('function earArt(')]+code[code.index('const ears=[];'):]
code=code.replace('if(!ears[id])ears[id]=earArt(id);','')
assert '</script' not in code.lower()
doc=raw.replace('__BATH_DATA__',json.dumps(data,separators=(',',':'))).replace('/*__BATH_SOURCE__*/',code)
out=base/'dist'/'毛球澡堂-离线试玩.html'
out.parent.mkdir(exist_ok=True)
out.write_bytes(doc.replace('\n','\r\n').encode('utf8'))
print(f'{out} ({out.stat().st_size/1024**2:.2f} MiB)')
