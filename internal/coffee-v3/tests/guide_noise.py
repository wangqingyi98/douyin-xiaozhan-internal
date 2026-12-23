"""Model hand placement errors independently of pointer dispatch."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as pw:
    b=pw.chromium.launch(channel="chrome")
    p=b.new_page(offline=True,viewport=dict(width=390,height=844))
    p.goto(Path(sys.argv[1]).resolve(strict=True).as_uri())
    p.wait_for_function('ready&&isRole()',timeout=40000)
    stats=p.evaluate("""()=>{
      const plans=portraits.map((x,i)=>[x.record_no,buildStrokes(x.record_no)]);
      const output=[];
      for(const test of ['exact','parallel','correct','wobble','uneven','stop-short']){
        const stats={test,n:0,stalled:0,early:0,movement:0,miss:0,short:0,examples:[]};
        for(const [id,parts] of plans){
          strokes=parts;
          for(let j=0;j<parts.length;j++){
            const s=parts[j];if(s.dot)continue;
            selectStroke(j);
            const line=s.path,last=line.length-1;
            const a=id*.13+j*3.17;
            const rad=test==='correct'||test==='parallel'?8:test==='uneven'?4:test==='wobble'?2:0;
            const wiggle=test==='wobble'?3.2:test==='uneven'?4.2:0;
            const start={x:rad*Math.cos(a),y:rad*Math.sin(a)};
            let prev=line[0],seen=0;
            for(let i=0;i<last&&!waitingLift;){
              const stride=test==='uneven'?Math.round(4+3*Math.sin(a+i*.7)):4;
              i=Math.min(i+stride,last);
              const t=i/last;
              const drop=test==='parallel'?0:Math.min(1,t*2);
              const h=Math.sin(t*6.283)*wiggle;
              const raw={x:line[i].x+start.x*(1-drop)+h*Math.cos(a+t*7),y:line[i].y+start.y*(1-drop)+h*Math.sin(a+t*7)};
              const projected={x:raw.x-start.x,y:raw.y-start.y};
              if(test==='stop-short'&&t>.53)break;
              if(typeof guideProjection==='function'){
                const q=guideProjection(raw,start,s,traced,1,prev);
                advanceTrace(prev,q);prev=q;
              }else{advanceTrace(prev,projected);prev=projected}
              seen=i;
              if(waitingLift&&t<.63){stats.early++;if(stats.examples.length<5)stats.examples.push(['early',id,j,s.name,+s.span.toFixed(1),seen,last,t])}
            }
            stats.n++;
            if(test==='stop-short'){if(waitingLift)stats.miss++;continue}
            if(traced<last){
              stats.stalled++;
              if(s.span<34)stats.short++;
              if(lostTrace)stats.miss++;
              if(stats.examples.length<12)stats.examples.push(['stuck',id,j,s.name,traced,last,+s.span.toFixed(1)]);
            }
          }
        }
        output.push(stats);
      }
      return output;
    }""")
    for r in stats:print(r,flush=True)
    b.close()
