"""Pure geometry and reachability, separate from the touch device tests."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='chrome')
    p=b.new_page(viewport=dict(width=390,height=844),offline=True)
    p.on('pageerror',lambda e:print('ERROR',e,flush=True))
    p.goto(Path(sys.argv[1]).resolve(strict=True).as_uri())
    p.wait_for_function("ready&&isRole()",timeout=30000)
    out=p.evaluate("""()=>{
        const records=portraits.map(x=>[x.record_no,buildStrokes(x.record_no)]);
        const summary={all:records.length,count:new Set(records.map(([n])=>n)).size,crafted:[...specialScores.keys()],dropped:[],strides:[],min:Infinity,max:0,maxr:0};
        for(const [id,parts] of records){
          summary.min=Math.min(summary.min,parts.length);
          summary.max=Math.max(summary.max,parts.length);
          for(const part of parts){
             for(const v of part.path){
               const r=Math.hypot(v.x,v.y);
               if(!Number.isFinite(r)||r>=144||part.span<.05||!part.pen)summary.dropped.push([id,part.index]);
               summary.maxr=Math.max(summary.maxr,r);
             }
          }
        }
        for(const stride of [1,2,3,4,6,8]){
          const group={stride,n:0,stroke:0,dots:0,early:0,stalled:0,problems:[]};
          for(const [id,parts] of records){
            strokes=parts;
            for(let j=0;j<strokes.length;j++){
              const s=strokes[j],line=s.path,last=line.length-1;
              group.n++;
              if(s.dot){group.dots++;continue}
              group.stroke++;
              selectStroke(j);
              for(let a=0;a<last;a+=stride){
                const end=Math.min(last,a+stride);
                advanceTrace(line[a],line[end]);
                if(waitingLift&&end<last-2)group.early++;
              }
              if(traced!==last||!waitingLift){
                if(group.problems.length<9||specialScores.has(Number(id)))group.problems.push([id,j,s.name,traced,last]);
                group.stalled++;
              }
            }
          }
          summary.strides.push(group);
        }
        return summary;
    }""")
    for k,v in out.items():
        if k!='strides':print(k,v if type(v)!=list else v[:15])
    for row in out['strides']: print(row,flush=True)
    assert out['all']==433 and out['count']==433 and not out['dropped']
    assert all(not a['early'] and not a['stalled'] for a in out['strides'])
    b.close()
