'use strict';
// The role contains open drawing paths, never a colour layer for the cup.
// Samples belong to a single pointer and are consumed in chronological order.
let portraitPath=null,strokes=[],strokeIndex=0,traced=0,lostTrace=false,waitingLift=false;
const samples=[];
const specialScores=new Map();
if(typeof furinaScore!=='undefined')specialScores.set(furinaScore.record,furinaScore.lines);
if(typeof marchScore!=='undefined')specialScores.set(marchScore.record,marchScore.lines);
if(typeof mikaScore!=='undefined')specialScores.set(mikaScore.record,mikaScore.lines);
if(typeof herrscherScore!=='undefined')specialScores.set(herrscherScore.record,herrscherScore.lines);
if(typeof anbyScore!=='undefined')specialScores.set(anbyScore.record,anbyScore.lines);
if(typeof jinxiScore!=='undefined')specialScores.set(jinxiScore.record,jinxiScore.lines);
const lineSize=(a,b)=>Math.hypot(b.x-a.x,b.y-a.y);
const lineBlend=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});
function buildStrokes(record){
  const score=specialScores.get(Number(record))||characterScores[record];
  const scale=C/144;
  const project=(x,y)=>({x:(x-144)*scale,y:(y-144)*scale});
  return score.map(([name,ink,width,coords],index)=>{
    let path=[],span;
    if(typeof coords==='string'){
      const svg=document.createElementNS('http://www.w3.org/2000/svg','path');
      svg.setAttribute('d',coords);const length=svg.getTotalLength();
      span=scale*length;
      const steps=Math.max(5,Math.ceil(span/1.65));
      for(let n=0;n<=steps;n++){
        const q=svg.getPointAtLength(length*n/steps);path.push(project(q.x,q.y));
      }
    }else{
      // Round corners very slightly, retaining the ends of individual locks.
      const raw=coords.map(p=>project(...p));
      const curve=[raw[0]];
      for(let i=1;i<raw.length;i++){
        let a=raw[i-1],b=raw[i];
        if(lineSize(a,b)<.01)continue;
        const t=Math.min(.26,4/lineSize(a,b));
        curve.push(lineBlend(a,b,t),lineBlend(a,b,1-t));
      }
      curve.push(raw.at(-1));
      const distances=[0];
      for(let i=1;i<curve.length;i++)distances.push(distances[i-1]+lineSize(curve[i-1],curve[i]));
      span=distances.at(-1);
      const steps=Math.max(5,Math.ceil(span/1.65));
      for(let n=0,j=1;n<=steps;n++){
        const t=n*span/steps;
        while(j+1<curve.length&&t>distances[j])j++;
        path.push(lineBlend(curve[j-1],curve[j],sat((t-distances[j-1])/(distances[j]-distances[j-1]||1))));
      }
    }
    const dot=span<7;
    const xs=path.map(q=>q.x),ys=path.map(q=>q.y);
    const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
    const center={x:(x0+x1)/2,y:(y0+y1)/2};
    const radius=Math.max(1,...path.map(p=>lineSize(p,center)));
    return {index,name,pen:ink,width:width*scale,path,span,dot,center,radius,spacing:span/(path.length-1)};
  });
}
function selectStroke(i){
  strokeIndex=i;traced=0;lostTrace=waitingLift=false;
  portraitPath=strokes[i].path;
}
function collectLine(e){
  if(isRole()&&waitingLift)return;
  const add=event=>{
    const p=point(event);
    if(Math.hypot(p.x-target.x,p.y-target.y)<.035)return;
    p.time=event.timeStamp;p.pressure=event.pointerType==='pen'?event.pressure:null;
    samples.push(p);target=p;
  };
  if(e.type==='pointermove'&&e.getCoalescedEvents){
    for(const sub of e.getCoalescedEvents())add(sub);
  }
  add(e);
}
// Follow only a nearby forward chord. This avoids jumping to the other
// side of a loop, while maintaining contact on sparse phone events.
// Fingers often start beside the small ring and gradually return to the
// visible line. Estimate the remaining part of this bias locally. Never use
// the bias correction to change the pigment position.
function guideProjection(raw,offset,stroke,index,zoom,previous){
  const vx=offset.x,vy=offset.y,d=vx*vx+vy*vy;
  if(d<.16)return raw;
  const pts=stroke.path,last=pts.length-1;
  const aligned={x:raw.x-vx,y:raw.y-vy};
  const jump=lineSize(aligned,previous),bias=Math.sqrt(d);
  const reach=Math.ceil((jump*1.48+bias+6)/stroke.spacing);
  const cap=Math.min(last,index+Math.max(9,reach));
  if(cap===last){
    const end=pts[last];
    // A pen ending right on the mark can be calibrated in either frame.
    if(lineSize(aligned,end)<.75)return aligned;
    const remaining=lineSize(raw,end);
    if(remaining<1.2){
      // A constant grip can put the finger itself over the end marker
      // while the nib is still moving toward it. Choose the closer match.
      for(let j=index+1;j<last;j++){
        if(lineSize(aligned,pts[j])+.08<remaining)return aligned;
      }
      return raw;
    }
  }
  let k=1,score=1e6;
  for(let i=Math.max(0,index-2);i<=cap;i++){
    const dx=raw.x-pts[i].x,dy=raw.y-pts[i].y;
    const share=sat((dx*vx+dy*vy)/d);
    const cost=(dx-share*vx)**2+(dy-share*vy)**2+(1-share)**2*.5;
    if(cost<score){k=share;score=cost}
  }
  return {x:raw.x-k*vx,y:raw.y-k*vy};
}
function trackPiece(line,from,to,at,tolerance){
  const last=line.path.length-1;
  if(at>=last)return last;
  const source=line.path[at];
  const vx=to.x-from.x,vy=to.y-from.y,len=Math.hypot(vx,vy);
  if(len<.025)return at;
  const inv=1/(len*len);
  const top=Math.min(last,at+Math.max(9,Math.ceil((len*1.42+5.25)/line.spacing)));
  let best=at,score=(to.x-source.x)**2+(to.y-source.y)**2;
  for(let i=at+1;i<=top;i++){
    const v=line.path[i],u=v.x-from.x,w=v.y-from.y,r=sat((u*vx+w*vy)*inv);
    const d2=(v.x-to.x)**2+(v.y-to.y)**2;
    if((u-r*vx)**2+(w-r*vy)**2>tolerance*tolerance)break;
    if(d2<score&&((v.x-source.x)*vx+(v.y-source.y)*vy>0||d2<1.8)){
      best=i;score=d2;
      if(score<.008)break;
    }
  }
  // At a returning tip the next arc may run back beside the previous
  // lock. Require a real turn and an aligned tangent inside the nib's reach.
  if(best<=at+1&&len>.5&&score>2&&at>=2){
    const before=line.path[at-2];
    if((source.x-before.x)*vx+(source.y-before.y)*vy<-.25*len){
      let bestTurn=score+12;
      for(let i=at+2;i<=Math.min(last,top+3);i++){
        const v=line.path[i],w=line.path[i-2];
        const along=(v.x-w.x)*vx+(v.y-w.y)*vy;
        const near=(v.x-to.x)**2+(v.y-to.y)**2;
        if(along<=len||near>49||near>=bestTurn)continue;
        let valid=true;
        for(let k=at+1;k<i;k++){
          if(lineSize(line.path[k],to)>Math.min(tolerance,7+len)){valid=false;break}
        }
        if(valid){best=i;bestTurn=near;score=near}
      }
    }
  }
  if(score>tolerance*tolerance)return -1;
  if(best===at||best===last)return best;
  const short=Math.min(5.4,Math.max(2.7,line.span*.17));
  if(best>=last-2&&best/last>=.75&&lineSize(to,line.path[last])<=short)return last;
  return best;
}
function advanceTrace(from,to,deposit,zoom=1){
  if(waitingLift)return;
  const line=strokes[strokeIndex],last=line.path.length-1;
  if(line.dot)return;
  const length=lineSize(from,to);
  if(length<.035)return;
  const tolerance=Math.max(6,Math.min(21,19/zoom+.6));
  const n=Math.max(1,Math.ceil(length/13));
  let a=from;
  for(let j=1;j<=n&&traced<last;j++){
    const b=j===n?to:lineBlend(from,to,j/n);
    const h=line.path[traced];
    if(lostTrace){
      if(lineSize(b,h)<tolerance*.87)lostTrace=false;
      a=b;continue;
    }
    const prior=traced,next=trackPiece(line,a,b,prior,tolerance);
    if(next<0){lostTrace=true;a=b;continue}
    if(next>prior){
      traced=next;
      if(deposit)deposit(a,b,prior,traced,(j-1)/n,j/n);
    }
    a=b;
  }
  if(traced===last)waitingLift=true;
}

