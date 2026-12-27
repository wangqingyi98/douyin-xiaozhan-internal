"""Compare a local five-image launch against build_probe. No platform dependencies."""
import re, zipfile, json
from pathlib import Path
from build_probe import dest as original,here,hashof
out=here/'对照试验'
out.mkdir(exist_ok=True)
dest=here/'毛球澡堂-按需加载验证包.zip'
with zipfile.ZipFile(original) as z:
    entries={n:z.read(n) for n in z.namelist()}
key=next(k for k in entries if k.endswith('.js'))
js=entries.pop(key).decode('utf8')
def replace(a,b):
    global js
    assert a in js,a
    js=js.replace(a,b)
# Compatibility without installing a transpiler or embedding a framework.
for a,b in [
    ('record.found?.[k]','(record.found&&record.found[k])'),
    ('b?.hidden','(b&&b.hidden)'),('tap?.id','(tap&&tap.id)'),
    ('(last[key] ?? -1)','(last[key]==null?-1:last[key])'),
    ('sy ?? sx','sy==null?sx:sy'),
    ('window.document?.hidden','(window.document&&window.document.hidden)'),
    ('this.ctx.suspend()?.catch(() => {})','Promise.resolve(this.ctx.suspend()).catch(() => {})'),
    ('this.ctx.resume()?.catch(() => {})','Promise.resolve(this.ctx.resume()).catch(() => {})')]:
    replace(a,b)
js=re.sub(r'\bcatch\s*\{','catch(ignored){',js)
assert not re.search(r'\?\.[^\d]|\?\?',js)
replace('g.roundRect(x,y,w,h,r);',"""if(typeof g.roundRect==='function'){g.roundRect(x,y,w,h,r)}
else{
 const rr=Math.max(0,Math.min(Number(r)||0,w/2,h/2));
 if(!rr)g.rect(x,y,w,h);
 else{
  g.moveTo(x+rr,y);g.arcTo(x+w,y,x+w,y+h,rr);g.arcTo(x+w,y+h,x,y+h,rr);
  g.arcTo(x,y+h,x,y,rr);g.arcTo(x,y,x+w,y,rr);g.closePath()
 }
}""")
replace('function newGuest(){\n stop();\n const next=nextGuest();','function newGuest(next){\n stop();')
replace("record.last=z.id;save();layout();","record.last=z.id;save();layout();reserveGuest();")
replace("audio.event('start',.9);newGuest();render()", "audio.event('start',.9);goNext()")
replace("function announcePage(){","function announcePage(){\n warmBook();")
replace("const slot=slots[z.bookID%ALBUM_PAGE_SIZE];","const slot=slots[z.bookID%ALBUM_PAGE_SIZE];warmBook();")
replace("z.bookID=id;\n audio.event('pet',id);","""z.bookID=id;
 if(!assets.coats[id])getArt(id).catch(()=>{if(z.book&&z.bookID===id){backToGrid();notify('照片还没准备好，请再点一次')}});
 audio.event('pet',id);""")
replace("function takePicture(id){","""function takePicture(id){
 if(!assets.coats[id]){notify('正在准备照片，请稍后再试');return}""")
replace("if(found){\n   const size=","if(found&&assets.coats[id]){\n   const size=")
replace("portrait(g,bookID,t,assets.coats,s);g.restore();","if(assets.coats[bookID])portrait(g,bookID,t,assets.coats,s);else label(g,'照片准备中…',0,0,22,'#784927',700);g.restore();")
start=js.index('async function loadImg(src){')
finish=js.index(' window.fluff=Object.freeze({',start)
init=(Path(__file__).parent/'startup.js').read_text(encoding='utf8').replace('turning=false,albumChoice=0','turning=false')
js=js[:start]+init+'\n'+js[finish:]
newKey='game.'+hashof(js.encode())[:12]+'.js'
entries[newKey]=js.encode()
entries['index.html']=entries['index.html'].replace(key.encode(),newKey.encode())
with zipfile.ZipFile(dest,'w') as z:
    for name,b in sorted(entries.items(),key=lambda e:(e[0]!='index.html',e[0])):
        en=zipfile.ZipInfo(name,(2026,12,27,0,0,0));en.create_system=3;en.external_attr=0o100644<<16
        z.writestr(en,b,compress_type=zipfile.ZIP_DEFLATED,compresslevel=9)
with zipfile.ZipFile(dest) as z, zipfile.ZipFile(original) as ref:
    assert z.testzip() is None and len(z.namelist())==94
    assert all(z.read(k)==ref.read(k) for k in ref.namelist() if k.startswith('assets/'))
    assert b'<script src="./'+newKey.encode()+b'"></script>' in z.read('index.html')
    stats={'name':dest.name,'sha':hashof(dest.read_bytes()),'zipBytes':dest.stat().st_size,'extractedBytes':sum(i.file_size for i in z.infolist()),'entries':len(z.namelist()),'indexBytes':len(entries['index.html']),'codeBytes':len(entries[newKey]),'assetsUnchanged':True,'crcOK':True}
    assert stats['indexBytes']<=1000000 and stats['zipBytes']<=10*1024**2 and stats['extractedBytes']<=30*1024**2 and stats['entries']<=2000
(out/'体积核验.json').write_text(json.dumps(dict(sample=stats),ensure_ascii=False,indent=2),encoding='utf-8')
print(stats)
