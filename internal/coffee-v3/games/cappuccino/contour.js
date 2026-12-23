'use strict';
// Detect edges BEFORE applying the circular cup mask. Search in polar
// coordinates so the selected contour is a single loop with no pen lifts.
let portraitPath=null, traced=0, lostTrace=false;
function portraitContour(d){
  const angles=144, bins=61, score=[], back=[];
  for(let a=0;a<angles;a++){
    const theta=TAU*a/angles-Math.PI/2, x=Math.cos(theta), y=Math.sin(theta);
    const row=new Float32Array(bins);
    for(let j=0;j<bins;j++){
      const r=57+2*j;
      let edge=0;
      // Compare short strips on either side of the candidate edge.
      for(const shift of [-3,0,3]){
        const at=t=>4*(Math.round(200+y*t+x*shift)*400+Math.round(200+x*t-y*shift));
        const left=at(r-4),right=at(r+4);
        const delta=Math.abs(d[left+3]-d[right+3]);
        let rgb=0;
        for(let k=0;k<3;k++)rgb+=Math.abs(d[left+k]-d[right+k]);
        edge+=Math.min(155,delta+rgb/3*Math.min(d[left+3],d[right+3])/255);
      }
      // Favor the transition out of the lit face toward hair and jaw
      // over isolated high-contrast accessories at the edge of the crop.
      const light=t=>{
        const i=4*(Math.round(200+y*t)*400+Math.round(200+x*t));
        return (.45*d[i]+.4*d[i+1]+.15*d[i+2])*d[i+3]/255;
      };
      const drop=(light(r-10)+light(r-18)-light(r+10)-light(r+18))/2;
      row[j]=edge/3+.47*drop-.011*(r-105)**2;
    }
    score.push(row);
  }
  // A second pass around the seam lets the first samples use the last
  // samples as neighbors. Backtrack the middle turn of three.
  let cost=new Float32Array(bins);
  for(let a=0;a<3*angles;a++){
    const prev=new Uint8Array(bins),next=new Float32Array(bins);
    for(let j=0;j<bins;j++){
      let best=-Infinity;
      for(let k=Math.max(0,j-6);k<=Math.min(bins-1,j+6);k++){
        const v=cost[k]-1.4*(j-k)**2;
        if(v>best){best=v;prev[j]=k}
      }
      next[j]=best+score[a%angles][j];
    }
    cost=next;back.push(prev);
  }
  const radii=[];
  let j=cost.indexOf(Math.max(...cost));
  for(let a=back.length-1;a>=angles;a--){
    if(a<2*angles)radii[a-angles]=57+2*j;
    j=back[a][j];
  }
  const points=[];
  for(let a=0;a<=angles;a++){
    const angle=TAU*(a%angles)/angles-Math.PI/2;
    let r=0;
    for(let k=-3;k<=3;k++)r+=(4-Math.abs(k))*radii[(a+k+angles)%angles]/16;
    points.push({x:.75*r*Math.cos(angle),y:.75*r*Math.sin(angle)});
  }
  // Equal spacing keeps the progress indicator proportional to distance.
  const path=[points[0]];
  let carry=0;
  for(let i=1;i<points.length;i++){
    const p=points[i-1],dx=points[i].x-p.x,dy=points[i].y-p.y,len=Math.hypot(dx,dy);
    let t=4-carry;
    for(;t<len;t+=4)path.push({x:p.x+dx*t/len,y:p.y+dy*t/len});
    carry=4+len-t;
  }
  path.push(points[0]);
  return path;
}
function traceHint(){
  const percent=Math.floor(100*traced/(portraitPath.length-1));
  $('pour').textContent='描线 '+percent+'%';
  note(designName+' · '+(lostTrace?'回到圆环继续':'从金环沿箭头注奶'));
  $('message').textContent='顺时针描完虚线即出杯 · 松手可续';
}
function traceCue(){
  const line=portraitPath,head=line[traced];
  ctx.save();ctx.translate(239,250);ctx.scale(R/C,R/C);
  ctx.lineCap='round';ctx.lineJoin='round';
  ctx.beginPath();ctx.moveTo(head.x,head.y);
  for(let i=traced+1;i<line.length;i++)ctx.lineTo(line[i].x,line[i].y);
  ctx.setLineDash([5,7]);
  ctx.strokeStyle='#36180499';ctx.lineWidth=4;ctx.stroke();
  ctx.strokeStyle='#ffe9b8';ctx.lineWidth=2;ctx.stroke();ctx.setLineDash([]);
  const arrow=line[Math.min(traced+9,line.length-1)];
  const before=line[Math.max(0,Math.min(traced+9,line.length-1)-3)];
  if(traced+5<line.length){
    ctx.save();ctx.translate(arrow.x,arrow.y);
    ctx.rotate(Math.atan2(arrow.y-before.y,arrow.x-before.x));
    ctx.beginPath();ctx.moveTo(-5,-6);ctx.lineTo(2,0);ctx.lineTo(-5,6);
    ctx.strokeStyle='#542605';ctx.lineWidth=6;ctx.stroke();
    ctx.strokeStyle='#ffda78';ctx.lineWidth=3;ctx.stroke();ctx.restore();
  }
  circle(ctx,head.x,head.y,12,'#31160766');
  ctx.strokeStyle=lostTrace?'#ff976f':'#ffda78';ctx.lineWidth=3;ctx.stroke();
  circle(ctx,head.x,head.y,3,'#fffcef');
  ctx.restore();
}
function advanceTrace(from,to){
  const before=traced,wasLost=lostTrace;
  const line=portraitPath,dx=to.x-from.x,dy=to.y-from.y;
  const n=Math.ceil(Math.hypot(dx,dy)/4);
  // Sweep the actual segment. Neither waiting nor tapping distant parts
  // of the loop can consume the untraced path.
  for(let s=1;s<=n&&traced<line.length-1;s++){
    const x=from.x+dx*s/n,y=from.y+dy*s/n;
    const distance=i=>Math.hypot(x-line[i].x,y-line[i].y);
    if(distance(traced)>25){lostTrace=true;continue}
    lostTrace=false;
    let best=traced;
    for(let i=traced+1;i<=Math.min(traced+3,line.length-1);i++){
      if(distance(i)<distance(best)&&dx*(line[i].x-line[traced].x)+dy*(line[i].y-line[traced].y)>0)best=i;
    }
    traced=best;
    if(traced>=line.length-3&&distance(line.length-1)<10)traced=line.length-1;
  }
  if(before===traced&&wasLost===lostTrace)return;
  progress(traced/(line.length-1));traceHint();
  if(traced===line.length-1)finishStencil();
}
