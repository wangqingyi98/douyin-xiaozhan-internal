from pathlib import Path
ROOT=Path(__file__).resolve().parent
import threading
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*args,**kw):super().__init__(*args,directory=str(ROOT/'release-003'),**kw)
 def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome')
 p=b.new_page(viewport={'width':390,'height':844},has_touch=True)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(f'http://127.0.0.1:{server.server_port}/openplay.json')
 p.set_content('<canvas width="720" height="1560" style="width:360px"></canvas>')
 p.evaluate("""async ()=>{
 const canvas=document.querySelector('canvas'),g=canvas.getContext('2d');
 const app={canvas,store:{},box:{left:30,right:690,top:200,bottom:1360},applyDesignTransform(){},invalidate(){},isPointInteractive(){return true},font:'sans-serif',vibrate(){}};
 window.dy={loadArchive:async()=>({ok:true,exist:false}),saveArchive:async data=>{window.draft=JSON.parse(data);return {ok:true}}};
 const feed=(await import('/scenes/feed.js')).createScene();
 feed.mount(app);while(!feed.loaded())await new Promise(r=>setTimeout(r,20));feed.render(g);
 function tap(x,y){feed.onPointer('pointerdown',{x,y});return feed.onPointer('pointerup',{x,y})}
 tap(360,766);if(app.store.hearts.length!==1||tap(360,1236)!=='enter-detail')throw Error('entry');feed.unmount();
 const mod=await import('/scenes/detail.js');
 const detail=mod.createScene();detail.mount(app);while(!detail.loaded())await new Promise(r=>setTimeout(r,20));
 window.draw=()=>detail.render(g);draw();
 window.input=(t,x,y)=>detail.onPointer('pointer'+t,{x:360+x,y:780+y},{pointerId:1});
 window.clickAt=(x,y)=>{input('down',x,y);input('up',x,y);draw()};
 window.book=(await import('/detail/book.js')).book;
 window.trace=(k)=>{const pts=book.find(r=>r.id===86).lines[k][2];for(let j=0;j<pts.length;j+=2)input(j?'move':'down',pts[j]*1.86,pts[j+1]*1.86);input('up',pts.at(-2)*1.86,pts.at(-1)*1.86);draw()};
 window.detail=detail;
 }""")
 p.evaluate('trace(0)');p.wait_for_function('window.draft?.state.k===1',timeout=5000)
 p.evaluate("""()=>{clickAt(-260,530);clickAt(-130,530);for(let i=1;i<38;i++)trace(i);clickAt(260,530)}""")
 p.wait_for_function('window.draft?.state.done && draft.state.k===38',timeout=7000)

 p.evaluate("""()=>{clickAt(0,498);detail.update(.1);draw();clickAt(0,0);clickAt(234,-497);clickAt(0,-416)}""")
 p.wait_for_timeout(200);p.evaluate('draw()')

 print(p.evaluate('[draft.state.k,draft.state.marks.length,book.length]'),errors)
 assert p.evaluate('draft.state.marks.length===38 && book.length===433')
 assert not errors
 b.close()
server.shutdown()
server.server_close()
