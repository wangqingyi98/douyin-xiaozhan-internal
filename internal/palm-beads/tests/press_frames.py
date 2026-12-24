"""Check the physical press and peel on the existing offline cast."""
from pathlib import Path
import argparse, base64
from playwright.sync_api import sync_playwright
from PIL import Image
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('output',type=Path)
args=parser.parse_args()
out=args.output.resolve();out.mkdir(parents=True,exist_ok=True)
src=Path(__file__).resolve().parents[1]
def data(path):
    mime='image/png' if path.suffix=='.png' else 'image/webp'
    return 'data:'+mime+';base64,'+base64.b64encode(path.read_bytes()).decode('ascii')
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome')
    p=browser.new_page(viewport=dict(width=640,height=640),offline=True)
    p.on('pageerror',lambda e:print(e,flush=True))
    p.set_content('<style>*{margin:0}</style><canvas width="1000" height="1000" style="width:640px;height:640px"></canvas>')
    assets={n:data(src/'art'/f'{n}.webp') for n in ['paper','linen','openCast','openBoard','winkBoard','winkCast']}
    assets['iron']=data(src/'art/iron.png')
    p.add_script_tag(content=(src/'src/press.js').read_text(encoding='utf8'))
    p.evaluate("""async assets=>{
        window.BeadImages={};
        for(const [k,v] of Object.entries(assets)){
            const a=new Image();a.src=v;await a.decode();BeadImages[k]=a
        }
        const c=document.querySelector('canvas'),g=c.getContext('2d');
        window.draw=([peel,iron,x,y,a,lift,time,variant])=>{
            g.setTransform(1,0,0,1,0,0);
            for(const name of ['linen',variant+'Board',variant+'Cast'])g.drawImage(BeadImages[name],0,0,1000,1000);
            PressArt.drawPaper(g,peel,time);
            if(iron)PressArt.drawIron(g,x,y,a,lift,time);
            return PressArt.getHandle(peel);
        }
    }""",assets)
    handles=[]
    shots=[]
    for i,t in enumerate([0,.01,.04,.08,.12,.18,.24,.32,.40,.50,.58,.68,.78,.84,.90,.94,.98,1.]):
        info=p.evaluate("a=>draw(a)",[t,False,0,0,0,0,2*t,'wink'])
        handles.append((t,info['x'],info['y']))
        shots.append(out/f'progress-{i:02}.png')
        p.screenshot(path=shots[-1])
    for i,t in enumerate([0,.25,.5,.75,1.]):
        p.evaluate("a=>draw(a)",[0,True,700-550*t,720-430*t,-.28-.4*t,t,2*t,'open'])
        shots.append(out/f'iron-{i:02}.png')
        p.screenshot(path=shots[-1])
    monotone=all(a[1]>=b[1] and a[2]>=b[2] for a,b in zip(handles,handles[1:]))
    print('Handle',[(t,round(x),round(y)) for t,x,y in handles],'monotone',monotone,flush=True)
    perf=p.evaluate("""()=>{
        const t=performance.now();
        for(let i=0;i<85;i++)draw([i/85,false,0,0,0,0,2*i/85,'open']);
        return (performance.now()-t)/85
    }""")
    print('Canvas command submission ms per frame at 1000px',perf,flush=True)
    browser.close()
    # Contact sheet assembled only from screenshots of the executable.
    sheet=Image.new('RGB',(4*280,6*280))
    for i,f in enumerate(shots):
        im=Image.open(f).resize((280,280),Image.Resampling.LANCZOS)
        sheet.paste(im,((i%4)*280,(i//4)*280))
    sheet.save(out/'frames.jpg',quality=95)
    assert monotone

