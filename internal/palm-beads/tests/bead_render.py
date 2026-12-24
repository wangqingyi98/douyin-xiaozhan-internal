"""Inspect offline bead material fidelity and drawing speed in Chromium.

Run with Python that has Playwright, PIL and numpy:
  python tests/bead_render.py <work directory> [reference dir]
An optional pair of 1550px reference renders blank.png / raw.png enables the
registered board comparison. Render using the source camera [0,0,77.5,.315,-.061].
"""
import argparse
import base64
import json
from pathlib import Path

import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
def data(img):
    return 'data:image/png;base64,'+base64.b64encode(img.read_bytes()).decode('ascii')

HTML=r'''<!doctype html><html lang="zh">
<meta charset="utf-8">
<style>body{margin:0;background:#f4ddcf;font:14px system-ui}canvas{display:block}</style>
<canvas id="scene" width="1550" height="1550"></canvas>
<script>
window.BeadImages={beads:new Image(),base:new Image()};
BeadImages.beads.src='__SRC__';
if('__HAS__'==='1')BeadImages.base.src='__BLANK__';
let pattern=__PATTERN__;
__CODE__
const canvas=document.querySelector('#scene'), g=canvas.getContext('2d');
const list=[];
for(let y=0;y<pattern.length;++y)for(let x=0;x<pattern[0].length;++x){
 let id=pattern[y][x];
 if(id<35)list.push([id,x+.5-pattern[0].length*.5,y+.5-pattern.length*.5,pattern[0].length*y+x])
}
function oneFrame(sz,q,heat=0){
 const k=sz/77.5;
 g.save();if(BeadImages.base.naturalWidth)g.drawImage(BeadImages.base,0,0,sz,sz);
 else {g.fillStyle="#f8e9de";g.fillRect(0,0,sz,sz)}
 g.translate(sz/2,sz/2);g.scale(k,k/Math.sqrt(1+.315*.315));g.rotate(-.061);
 g.imageSmoothingQuality=q;
 for(const [id,x,y,s] of list)BeadForm.shadow(g,x,y,0,heat);
 for(const [id,x,y,s] of list)BeadForm.draw(g,id,x,y,0,heat,s);
 g.restore();
}
async function init(){
 await BeadImages.beads.decode();
 if(BeadImages.base.src)await BeadImages.base.decode();
 oneFrame(1550,'low');
}
function detail(){
 g.save();g.fillStyle='#faece0';g.fillRect(0,0,1550,1550);
 g.translate(83,155);g.scale(108,108/Math.sqrt(1+.315*.315));
 for(let y=0;y<4;y++)for(let x=0;x<13;x++){
   const lift=y===0?(12-x)*.8:0,heat=y>0?x/12:0;
   const p=x*1.063,u=y===0?2.76:y*1.50+3;
   BeadForm.shadow(g,p,u,lift,heat);
 }
 for(let y=0;y<4;y++)for(let x=0;x<13;x++){
   const lift=y===0?(12-x)*.8:0,heat=y>0?x/12:0;
   const p=x*1.063,u=y===0?2.76:y*1.50+3;
   BeadForm.draw(g,[14,28,25,8][y],p,u,lift,heat);
 }
 g.restore();
}
function bench(){
 const results=[];
 for(const [sz,q] of [[850,'low'],[1150,'low'],[850,'high']]){
   const times=[];canvas.width=canvas.height=sz;
   for(let j=0;j<18;++j){
      const start=performance.now();oneFrame(sz,q,j/26);
      // Force a raster flush to include any cost hidden by the draw queue.
      g.getImageData(0,0,1,1);
      if(j>2)times.push(performance.now()-start);
   }
   times.sort((a,b)=>a-b);
   results.push([sz,q,times[7].toFixed(2),times[13].toFixed(2)])
 }
 return results;
}
</script></html>'''

def run(scratch,ref,art):
    scratch.mkdir(parents=True,exist_ok=True)
    blank=scratch/'blank.png'
    def render(name,img):
        img.save(scratch/(name+'.png'))
    html=HTML.replace('__CODE__',(ROOT/'src'/'bead.js').read_text(encoding='utf-8-sig'))
    html=html.replace('__PATTERN__',json.dumps(np.load(ref/'open.npy').tolist()))
    html=html.replace('__SRC__',data(art))
    html=html.replace('__HAS__',str(int(blank.exists())))
    html=html.replace('__BLANK__',data(blank) if blank.exists() else '')
    path=scratch/'beadtest.html';path.write_text(html,encoding='utf8')
    with sync_playwright() as pw:
        b=pw.chromium.launch(channel='chrome')
        p=b.new_page(offline=True,viewport=dict(width=1550,height=1550))
        fails=[]
        p.on('pageerror',lambda e:fails.append(str(e)))
        p.on('request',lambda r:fails.append(r.url[:48]) if r.url.startswith(('http:','https:')) else None)
        p.goto(path.as_uri())
        p.evaluate('init()')
        assert p.evaluate('list.length')==2717
        p.screenshot(path=scratch/'normal.png')
        p.evaluate("oneFrame(1550,'high')")
        p.screenshot(path=scratch/'high.png')
        p.evaluate('detail()')
        p.screenshot(path=scratch/'detail.png',clip=dict(x=0,y=0,width=1550,height=1020))
        print('frame dt (ms) [canvas width, smoothing, p50, p93]',p.evaluate('bench()'))
        assert not fails,fails
        b.close()
    if (scratch/'raw.png').exists():
        raw=Image.open(scratch/'raw.png').convert('RGB')
        pair=[]
        for a in ('raw','normal','high'):
            img=Image.open(scratch/(a+'.png')).convert('RGB')
            pair.append(img.crop((470,370,940,950)))
            if a=='raw':continue
            delta=np.asarray(img,dtype=np.float32)-np.asarray(raw,dtype=np.float32)
            m=np.abs(delta)
            print(a,'MAE',round(m.mean(),3),'rms',round(np.mean(m*m)**.5,3),'bias',delta.mean(axis=(0,1)).round(3))
            assert m.mean()<18
        out=Image.new('RGB',(1410,580))
        for i,im in enumerate(pair):out.paste(im,(i*470,0))
        render('compare',out)
        render('preview',Image.open(scratch/'normal.png').resize((590,590),Image.Resampling.LANCZOS))

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('out',type=Path)
    parser.add_argument('reference',type=Path,nargs='?',default=ROOT/'tools'/'reference')
    parser.add_argument('--art',type=Path,default=ROOT/'art'/'beads.png')
    args=parser.parse_args()
    run(args.out,args.reference,args.art)
