'use strict';
// Each stroke is stored in the original tile's 288 × 288 coordinate space.
let portraitPath=null, strokes=[], strokeIndex=0, traced=0, lostTrace=false, waitingLift=false;
function buildStrokes(record){
  const plan=portraitStrokes[record];
  return plan.map(([name,points],index)=>{
    if(plan.length===4)name=['左侧轮廓','顶部轮廓','侧缘','下缘'][index];
    const raw=points.map(([x,y])=>({x:(x-144)*C/144,y:(y-144)*C/144}));
    // Round sharp corners without rounding off the tips of the lashes.
    const curve=[raw[0]];
    for(let i=1;i<raw.length;i++){
      const a=raw[i-1],b=raw[i];
      for(const t of [.22,.78])curve.push({x:a.x+t*(b.x-a.x),y:a.y+t*(b.y-a.y)});
    }
    curve.push(raw.at(-1));
    const path=[raw[0]];
    let carry=0;
    for(let i=1;i<curve.length;i++){
      const a=curve[i-1],dx=curve[i].x-a.x,dy=curve[i].y-a.y,len=Math.hypot(dx,dy);
      let t=2-carry;
      for(;t<len;t+=2)path.push({x:a.x+dx*t/len,y:a.y+dy*t/len});
      carry=2+len-t;
    }
    path.push(raw.at(-1));
    return {name,path};
  });
}
function selectStroke(i){
  strokeIndex=i;traced=0;lostTrace=waitingLift=false;
  portraitPath=strokes[i].path;
}
function traceHint(){
  const eye=strokes[strokeIndex].name==='眼线';
  $('pour').textContent='第 '+(strokeIndex+1)+' / '+strokes.length+' 笔';
  note(designName+' · '+(waitingLift?'这一笔完成，松手换笔':lostTrace?'回到金环继续':strokes[strokeIndex].name+' · '+(eye?'从左向右轻划':'顺着虚线描画')));
  $('message').textContent=waitingLift?'抬手停奶，再从新的金环起笔':eye?'看左上角放大图 · 短划描出眼线':'金环起笔，菱形收笔 · 中途松手可续';
}
function traceCue(){
  const line=portraitPath,head=line[traced],end=line.at(-1);
  const eye=strokes[strokeIndex].name==='眼线';
  ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
  // The small view stays clear of the user's finger, even on short lashes.
  const xs=line.map(p=>p.x),ys=line.map(p=>p.y);
  const x0=Math.min(...xs),y0=Math.min(...ys),w=Math.max(...xs)-x0,h=Math.max(...ys)-y0;
  const scale=Math.min(99/Math.max(w,1),54/Math.max(h,1));
  const sx=p=>79+(p.x-x0-w/2)*scale,sy=p=>60+(p.y-y0-h/2)*scale;
  ctx.beginPath();ctx.roundRect(14,20,130,81,16);
  ctx.fillStyle='#25150eef';ctx.fill();ctx.strokeStyle='#e2b67988';ctx.lineWidth=1.5;ctx.stroke();
  for(const [a,b,color] of [[0,line.length-1,'#a3876a'],[0,traced,'#fff3d4']]){
    ctx.beginPath();ctx.moveTo(sx(line[a]),sy(line[a]));
    for(let i=a+1;i<=b;i++)ctx.lineTo(sx(line[i]),sy(line[i]));
    ctx.strokeStyle=color;ctx.lineWidth=4;ctx.stroke();
  }
  circle(ctx,sx(head),sy(head),6,'#ffd47e');
  ctx.translate(239,250);ctx.scale(R/C,R/C);
  ctx.beginPath();ctx.moveTo(head.x,head.y);
  for(let i=traced+1;i<line.length;i++)ctx.lineTo(line[i].x,line[i].y);
  ctx.setLineDash(eye?[3,3]:[5,5]);
  ctx.strokeStyle='#381907';ctx.lineWidth=5;ctx.stroke();
  ctx.strokeStyle='#fff2ce';ctx.lineWidth=2.5;ctx.stroke();ctx.setLineDash([]);
  ctx.save();ctx.translate(end.x,end.y);ctx.rotate(Math.PI/4);
  ctx.fillStyle='#ffda78';ctx.fillRect(-4,-4,8,8);ctx.restore();
  circle(ctx,head.x,head.y,eye?7:10,'#31160766');
  ctx.strokeStyle=lostTrace?'#ff976f':'#ffda78';ctx.lineWidth=3;ctx.stroke();
  circle(ctx,head.x,head.y,2,'#fffcef');
  ctx.restore();
}
function advanceTrace(from,to){
  if(waitingLift||reveal)return;
  const before=traced,wasLost=lostTrace;
  const line=portraitPath,dx=to.x-from.x,dy=to.y-from.y;
  const n=Math.ceil(Math.hypot(dx,dy)/2);
  for(let s=1;s<=n&&traced<line.length-1;s++){
    const x=from.x+dx*s/n,y=from.y+dy*s/n;
    const distance=i=>Math.hypot(x-line[i].x,y-line[i].y);
    if(distance(traced)>20){lostTrace=true;continue}
    lostTrace=false;
    let best=traced;
    for(let i=traced+1;i<=Math.min(traced+2,line.length-1);i++){
      if(distance(i)<distance(best)&&dx*(line[i].x-line[traced].x)+dy*(line[i].y-line[traced].y)>0)best=i;
    }
    traced=best;
    if(traced>=line.length-4&&traced/(line.length-1)>.72&&distance(line.length-1)<10)traced=line.length-1;
  }
  if(before===traced&&wasLost===lostTrace)return;
  progress((strokeIndex+traced/(line.length-1))/strokes.length);
  if(traced===line.length-1){
    if(strokeIndex===strokes.length-1)return finishStencil();
    waitingLift=true;sound(false);
  }
  traceHint();
}
function nextStroke(){
  selectStroke(strokeIndex+1);
  setHeight(strokes[strokeIndex].name==='眼线'?2.6:1.5);
  traceHint();
}
