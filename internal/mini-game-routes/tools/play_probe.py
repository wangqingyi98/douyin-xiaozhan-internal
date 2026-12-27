"""Exercise only the packaged local files in an offline Chrome profile.
Send the browser through FluffBath's existing real-input regression suite.
An in-memory route maps a nested path to zip entries; no HTTP service is started.
"""
from pathlib import Path
import argparse, json, sys, zipfile, os
from types import SimpleNamespace
from build_probe import here, dest, bath, hashof
on_demand=os.environ.get('BATH_LAB')=='on-demand'
if on_demand:
    dest=here/'毛球澡堂-按需加载验证包.zip'
    here=here/'对照试验'
sys.dont_write_bytecode=True
sys.path.insert(0,str(bath/'qa'))
import flow, flow30
from playwright.sync_api import sync_playwright
base='https://test.invalid/toy/bath-lab/'
mime={'.png':'image/png','.webp':'image/webp','.js':'application/javascript; charset=utf-8','.html':'text/html; charset=utf-8'}
class Lab(flow30.Collection):
    def __init__(self,browser,mode,args,files):
        self.files=files
        self.calls=set()
        super().__init__(browser,mode,args)
        self.context.route('**/*',self.serve)
    def serve(self,route):
        url=route.request.url
        if url.startswith(base) and url[len(base):] in self.files:
            key=url[len(base):]
            self.calls.add(key)
            route.fulfill(status=200,body=self.files[key],content_type=mime[Path(key).suffix])
        else:
            self.record['network'].append(url[:120])
            route.abort()
    def audit_request(self, request):
        if not request.url.startswith(base):
            super().audit_request(request)
    def play(self):
        super().play()
        self.record['ok']=False
        self.record['served']=len(self.calls)
        if not on_demand or self.rounds==30:
            flow.require(self.calls==set(self.files),list(set(self.files)-self.calls)[:5])
        else:
            flow.require(self.calls.issubset(set(self.files)) and len(self.calls)>=7,self.calls)
        self.record['ok']=True
def run():
    p=argparse.ArgumentParser()
    p.add_argument('--mode',choices=['both','phone','desktop'],default='both')
    p.add_argument('--rounds',type=int,choices=range(1,31),default=2)
    args=p.parse_args()
    args.game=SimpleNamespace(as_uri=lambda:base+'index.html')
    args.legacy=None
    args.capture_all=True
    args.cycle=0
    stats=json.loads((here/'体积核验.json').read_text(encoding='utf8'))['sample']
    assert stats['sha']==hashof(dest.read_bytes())
    flow.OUT=here/'validation'
    temp=flow.OUT/'runtime'
    temp.mkdir(exist_ok=True,parents=True)
    with zipfile.ZipFile(dest) as z:
        files={k:z.read(k) for k in z.namelist()}
    report=dict(sha=stats['sha'],prefix=base,networkMode='offline / zip entries fulfilled locally',runs={})
    with sync_playwright() as pw:
        browser=pw.chromium.launch(channel='chrome',headless=True,downloads_path=str(temp))
        report.update(chrome=browser.version)
        try:
            for mode in (['phone','desktop'] if args.mode=='both' else [args.mode]):
                test=Lab(browser,mode,args,files)
                ok=test.run()
                r=test.record
                report['runs'][mode]=dict(passAll=ok,rounds=args.rounds,guests=r['guests'],reviewed=r['reviewed'],photos=len(r['photos']),stages=len(r['stages']),externals=r['network'],errors=r['errors'],served=r.get('served',len(test.calls)))
                print(report['runs'][mode],flush=True)
        finally:
            browser.close()
    assert stats['sha']==hashof(dest.read_bytes())
    output=here/f'游玩核验-{args.mode}-{args.rounds}.json'
    output.write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8')
    if not all(r['passAll'] for r in report['runs'].values()): raise SystemExit(1)
if __name__=='__main__':
    run()
