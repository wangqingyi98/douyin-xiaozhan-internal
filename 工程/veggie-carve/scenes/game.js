export function createGame(api){
  // The native Canvas surface exposes composition but no path clip().
  // Draw the opacity map over the entire layer so mobile and web agree at its edge.
  const patches=new Map();
  function layer(slot,x,y,w,h,mask,render,left=x,top=y,right=x+w,bottom=y+h){
    const scale=api.dpr>1?2:1;
    let state=patches.get(slot);
    if(!state){
      const base=api.surface(w*scale,h*scale),silhouette=mask?api.surface(w*scale,h*scale):null;
      state={base,silhouette,ctx:base.getContext('2d'),opacity:silhouette?silhouette.getContext('2d'):null};
      patches.set(slot,state)
    }
    const {base,silhouette,ctx,opacity}=state;
    function renderTo(target,work){
      const main=c;c=target;c.save();
      try{
        c.clearRect(0,0,w*scale,h*scale);c.scale(scale,scale);c.translate(-x,-y);
        c.lineCap=c.lineJoin='round';work()
      } finally {c.restore();c=main}
    }
    renderTo(ctx,render);
    if(mask){
      renderTo(opacity,mask);
      ctx.save();ctx.globalCompositeOperation='destination-in';
      ctx.drawImage(silhouette,0,0);ctx.restore()
    }
    const sx=Math.max(x,left),sy=Math.max(y,top),sw=Math.min(x+w,right)-sx,sh=Math.min(y+h,bottom)-sy;
    if(sw<=.0001||sh<=.0001)return;
    if(sx===x&&sy===y&&sw===w&&sh===h)c.drawImage(base,x,y,w,h);
    else c.drawImage(base,(sx-x)*scale,(sy-y)*scale,sw*scale,sh*scale,sx,sy,sw,sh);
  }
 let c=api.ctx;const {images:I,W,H,box:B,text:T,disc:D,sfx:fx,buzz}=api;
 const P=Math.PI,A=P*2,{sin,cos,hypot,abs,min,max,sqrt,round,floor,pow,atan2,exp}=Math;
 const clamp=(n,a=0,b=1)=>max(a,min(b,n)),lerp=(a,b,t)=>a+(b-a)*t;
 function grad(g,st){st.forEach((s,i)=>typeof s==='string'?g.addColorStop(i/(st.length-1),s):g.addColorStop(s[0],s[1]));return g}
 const linear=(x,y,u,v,...st)=>grad(c.createLinearGradient(x,y,u,v),st);
 const radial=(x,y,r,...st)=>grad(c.createRadialGradient(x,y,0,x,y,r),st);
 function line(a,color,w=2){c.beginPath();for(let j=0;j<a.length;j++){let [x,y]=a[j];if(j)c.lineTo(x,y);else c.moveTo(x,y)}c.strokeStyle=color;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.stroke()}
 function oval(x,y,w,h,fill,stroke,l=1){if(w<=0||h<=0)return;c.save();c.translate(x,y);c.scale(1,h/w);D(0,0,w,fill,stroke,l);c.restore()}
 function shadow(x,y,w,h,opacity=.4){if(w<=0||h<=0)return;c.save();c.translate(x,y);c.scale(1,h/w);D(0,0,w,radial(0,0,w,'rgba(20,9,6,'+opacity+')',[.63,'rgba(32,19,8,'+opacity*.67+')'],'rgba(30,14,6,0)'));c.restore()}
 function img(im,x,y,w,h=w,a=0){if(!im)return;c.save();c.translate(x,y);if(a)c.rotate(a);c.drawImage(im,-w/2,-h/2,w,h);c.restore()}
 function bg(){if(I.scene)c.drawImage(I.scene,0,0,W,H);else{c.fillStyle='#c49473';c.fillRect(0,0,W,H)}}
 function rng(s){return ()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)}
 function flash(x,y,r,color='#ffffff'){c.beginPath();c.moveTo(x-r,y);c.quadraticCurveTo(x,y-.08*r,x,y-r*1.35);c.quadraticCurveTo(x,y-.08*r,x+r,y);c.quadraticCurveTo(x,y+.08*r,x,y+r*1.35);c.quadraticCurveTo(x,y+.08*r,x-r,y);c.fillStyle=color;c.fill()}
 function arrow(x,y,a,s=1,color='#fff9d1'){c.save();c.translate(x,y);c.scale(s,s);c.rotate(a);for(let i=0;i<2;i++){let u=i*12;line([[u-6,-8],[u+2,0],[u-6,8]],'#171a2470',6);line([[u-6,-9],[u+2,-1],[u-6,7]],color,3.4)}c.restore()}
 const ink='#321f18',gold='#ffe1a2',paper='#fff9dc';
 const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)),smoo=t=>t*t*(3-2*t),dist=(p,q)=>hypot(p[0]-q[0],p[1]-q[1]);
 function tint(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
 function edge(top,small,low){
  tint(0,56,W,128,linear(0,56,0,184,'#170d09c7','#22120e91','#190d0800'));tint(0,637,W,123,linear(0,637,0,760,'#26120c00','#160b09d1','#180909ec'));
  T(top,210,89,20,paper,760,376);T(small,210,122,14.5,gold,650,376);
  if(low)T(low,210,713,16.5,paper,620,378)
 }
 function chip(x,y,w,caption,on=false,h=50){
  B(x-w/2,y-h/2+3,w,h,13,'#21100a9e');
  B(x-w/2,y-h/2,w,h,13,on?linear(x,y-h/2,x,y+h/2,'#ffebbd','#eab265'):'#311c17ec',on?'#fff3cd':'#c69862',1.15);
  T(caption,x,y+.5,16,on?ink:paper,700,w-12)
 }
 function ring(x,y,r,t,color=gold){
  let a=r+3+sin(t*5)*2.3;D(x,y,a,'#fff1af1e','#29120f90',4);D(x,y,a,'#fff9ad15',color,2.2)
 }
 function ease(v,target,s,dt){return v+(target-v)*(1-exp(-s*dt))}
 function arc(x,y,r,a,b,color,w){c.beginPath();c.arc(x,y,r,a,b);c.lineCap='round';c.lineWidth=w;c.strokeStyle=color;c.stroke()}
 function polygon(points,fill,border,w){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill();if(border){c.strokeStyle=border;c.lineWidth=w;c.stroke()}}
const baseNames=['胭脂萝卜','胡萝卜','西瓜','金瓜'],resultNames=['白芯月季','秋菊','水色牡丹','金莲花'];
const palette=[['#a3091b','#fee7cf','#e2324b'],['#ab3e06','#ffb64c','#ed660b'],['#1e532c','#f6f3cc','#d04b38'],['#bd5805','#ffdf78','#ed9700']];
const O=[210,365],top=-P/2;
let n,rank,style,count,ringCount,total,idx,phase,rot,t,hand,parts,dust,pen,overshoot,miss,text,notice,r,goalR,sliceStep,station,exit,fade,mode,spin,q,glints,momentum,vel;
const axis=(a,R)=>[O[0]+R*cos(a),O[1]+R*sin(a)],angle=v=>atan2(sin(v),cos(v));
function target(){let b=parts[idx];return b?angle(top-b.a):0}
function reset(level){
 n=level;rank=(n-1)/6|0;style=((n-1)%6+floor(rank*.8))%4;
 t=miss=idx=rot=notice=fade=vel=0;hand=null;text='';parts=[];dust=[];exit=false;
 ringCount=rank<2?1:rank<5?2:3;
 count=4+(n-1)%3+(rank>=3?1:0);
 const rand=rng(n*72+8);q=rng(n*194+6);
 for(let layer=0;layer<ringCount;layer++){
  let m=max(3,count-layer),angleOffset=top+(layer%2?P/m:0);
  for(let i=0;i<m;i++){
   let outer=150*(ringCount-layer)/ringCount,inner=150*(ringCount-layer-1)/ringCount;
   let j=(layer%2===1?m-i:i)%m;
   let dep=.58+rand()*.28,lean=rank>=1?((i+n)%2===0?1:-1)*(.1+rank*.029):0;
   parts.push({a:angleOffset+j*A/m,w:P/m,m,inner,outer,layer,lean,dep,done:false})
  }
 }
 total=parts.length;phase='cut';station=0;momentum=0
}
const snap=()=>min(.46-rank*.018,parts[idx].w*.8),tilt=()=>angle(target()-rot),cutTip=()=>[210,365-parts[idx].outer-12];
function cutEnd(){let p=parts[idx],reach=p.outer-(p.outer-p.inner)*p.dep;return [210+sin(p.lean)*p.outer*.81,365-reach]}
function fail(msg){text=msg;notice=1.16;miss++;fx('bad',.42)}
function peel(part){
 let tint=palette[style];
 for(let i=0;i<8;i++){
  let v=q()-.5;
  dust.push({age:0,hue:tint[i%3],x:210+v*17,y:365-part.outer+13,dx:(v<0?-1:1)*(72+q()*157),dy:-100+q()*65,spin:q()*11,r:1+q()*5})
 }
}
function input(type,x,y,k){
 if(exit)return;let z=[x,y],p=parts[idx];
 if(type==='down'&&!hand){
  if(phase==='turn'){
   if(dist(z,O)>204&&abs(y-615)>53){notice=.97;text='在转盘上左右滑动';return}
   hand={k,x,y,sx:x,sy:y,start:rot,mode:'turn'};fx('slide',.48);notice=0
  }else if(dist(z,cutTip())<37){
   hand={k,x,y,sx:x,sy:y,mode:'cut',progress:0,drift:0,max:0};notice=0;fx('tap',.52)
  }else{notice=.85;text='从上方刀口的亮圈起手'}
  return
 }
 if(hand?.k!==k)return;let g=hand;
 if(type==='cancel'){if(phase==='turn')rot=g.start;hand=null;return}
 g.x=x;g.y=y;
 if(phase==='turn'){
  rot=angle(g.start+(x-g.sx)/76);
  if(type==='up'){
    if(abs(tilt())<=snap()){
     rot=target();phase='cut';fx('tick');buzz();notice=0
    }else{
     const other=parts.findIndex((j,i)=>i>idx&&j.layer===p.layer&&abs(angle(j.a+rot-top))<.18);
     if(other>idx){
      [parts[other],parts[idx]]=[p,parts[other]];rot=target();phase='cut';fx('pop',.48)
     }else{notice=.98;text='继续转到两个金三角合上'}
    }
    hand=null
  }return
 }
 let a=cutTip(),b=cutEnd(),f=(y-a[1])/(b[1]-a[1]),u=lerp(a[0],b[0],clamp(f));
 g.progress=clamp(f);g.max=max(f,g.max);g.drift=max(g.drift,abs(x-u));
 if(type==='up'){
  hand=null;
  if(dist(z,b)>max(20,31-rank*1.9)||g.drift>32-rank*1.8||g.max>1+27/(b[1]-a[1])){fail('沿短线收刀，停在小金点');return}
  p.done=true;peel(p);idx++;fx('zip',.75);buzz();fade=.56;
  if(idx===total){exit=true;phase='done';fx('bell');api.finish(miss===0?3:miss<4?2:1,resultNames[style]+' · '+idx+' 瓣雕成')}
  else{phase=abs(tilt())<.23?'cut':'turn';if(phase==='cut')rot=target()}
 }
}
function step(dt){
 t+=dt;notice=max(0,notice-dt);fade=max(0,fade-dt);
 if(exit)rot=ease(rot,0,4,dt);
 dust=dust.filter(o=>{o.age+=dt;o.dy+=420*dt;o.x+=o.dx*dt;o.y+=o.dy*dt;return o.age<.84})
}
function table(){
 shadow(210,402,225,190,.78);
 for(let j=0;j<3;j++)D(210,373-j*3,190+j,'#5f3116','#e5a865',1.3);
 D(210,365,191,linear(82,189,329,539,'#613416','#c48649','#f2bf76','#a46a38','#87491b'),'#ffe3af',1.7);
 D(210,365,182,radial(212,353,193,'#b5753e','#e7bb7d','#814416','#d49356'),'#894219',1.3);
 let g=rng(881);
 for(let i=0;i<103;i++){let d=g()*155+24,a=g()*A;arc(210,365,d,a,a+g()*2.32,i%2?'#6537154d':'#fae6b94d',g()*2+.28)}
 for(let i=0;i<72;i++){let a=i*A/72+rot;line([axis(a,181),axis(a,i%6?186:190)],'#603411',i%6?1:2)}
}
function piece(p,i,a,b,part=1){
 let slice=p.w*1.015,edge=lerp(p.outer,p.inner,part);
 c.save();c.beginPath();
 c.arc(0,0,p.outer+3,p.a-slice,p.a+slice);
 if(edge>.1)c.arc(0,0,edge,p.a+slice,p.a-slice,true);else c.lineTo(0,0);
    c.closePath();c.fillStyle='#fff';c.fill();c.restore()
}
function food(){
 let [x,y]=O,p=parts[idx],mat=palette[style];
 shadow(x+3,y+24,174,152,.67);
 c.save();c.translate(x,y);c.rotate(rot);
 if(!exit){
  let size=[360,346,344,334][style];img(I['veg'+style],0,0,size);
      if(idx||hand?.mode==='cut'||parts.some(r=>r.done))layer('carve',-158,-158,316,316,()=>{for(let r of parts){if(r.done)piece(r);else if(r===p&&hand?.mode==='cut')piece(r,0,0,0,hand.progress*.92)}},()=>img(I['bloom'+style],0,0,315));
  for(let r of parts){
   if(r.layer!==p.layer||r.done)continue;
   c.save();c.rotate(r.a);let d=r.outer-4,w=r.w*.63;
   let a=[d*cos(w),-d*sin(w)],b=[d*cos(w),d*sin(w)];
   c.beginPath();c.moveTo(...a);c.quadraticCurveTo(r.inner*.6+r.outer*.14,0,...b);
   c.strokeStyle=r===p?'#fff6c1ae':'#ffe7a963';c.setLineDash([4,6]);c.lineWidth=1.6;c.stroke();c.setLineDash([]);c.restore()
  }
  if(phase==='turn'){
   c.save();c.rotate(p.a);
   polygon([[183,0],[165,-10],[165,10]],'#ffdc6c','#5a2c16',1.6);
   line([[p.outer-5,0],[165,0]],'#ffde97af',1.5);c.restore()
  }
 }else img(I['bloom'+style],0,0,315);
 c.restore()
}
function knife(x,y,lean){
 c.save();c.translate(x,y);c.rotate(.53+lean);c.fillStyle=linear(-10,-40,9,-40,'#3b3a37','#eee8da','#999490','#fdf5e7');c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-13,-36,-8,-58);c.lineTo(9,-60);c.lineTo(1,0);c.fill();c.strokeStyle='#4c3628';c.lineWidth=.87;c.stroke();
 B(-11,-105,22,53,5,linear(-11,-90,11,-90,'#20120e','#9e6638','#5e2a18','#2e140d'));B(-11,-62,22,9,1,linear(-11,-55,11,-55,'#8f5932','#fbe9a8','#725028'));c.restore()
}
function draw(){
 bg();tint(0,0,W,H,'#250e0e21');
 const p=parts[idx],turn=phase==='turn',d=turn?tilt():0;
 table();food();
 if(turn){
  polygon([[210,179],[198,158],[222,158]],'#fee7a2','#522917',1.7);
  ring(...axis(p.a+rot,174),9,t,abs(d)<=snap()?'#92ffda':paper);
  B(50,597,320,46,23,'#311d14df','#f9d39a',1.2);
  for(let i=0;i<25;i++){let x=70+i*11.67;line([[x,616],[x,i%4?625:629]],'#d1ad7d',1)}
  let x=clamp(210-d*54,77,343);D(x,620,11,gold,'#32150f',1.5);D(210,620,16,null,paper,1.5);
  if(abs(d)>.3)arrow((210+x)*.5,590,d>0?0:P,.87);
 }else if(!exit){
  let a=cutTip(),b=cutEnd();c.setLineDash([5,4]);line([a,b],'#2f170cce',5);line([a,b],paper,2.5);c.setLineDash([]);D(...b,7,gold,'#622610',2);
  let pos=hand?[hand.x,hand.y]:a;
  knife(...pos,p.lean);ring(...pos,12,t);if(dist(a,b)>58)arrow((a[0]+b[0])/2,(a[1]+b[1])/2,atan2(b[1]-a[1],b[0]-a[0]),.59);
  chip(210,620,193,'第 '+(p.layer+1)+' 圈  /  '+ringCount+' 圈')
 }else{chip(210,620,212,resultNames[style],true);for(let i=0;i<8;i++)flash(...axis(i*P/4,132),max(0,5*sin(t*7+i)))}
 for(let j of dust){c.save();c.translate(j.x,j.y);c.rotate(j.age*j.spin);c.globalAlpha=clamp(1-j.age);oval(0,0,j.r*1.7,j.r*.61,j.hue,paper,.6);c.restore()}
 edge(exit?'一刀一瓣，盘中花开':turn?abs(d)<=snap()?'标记已对齐，松开转盘':d>0?'向右滑动，让金三角对齐':'向左滑动，让金三角对齐':'按住刀尖，向下划到小金点',baseNames[style]+'　·　雕花 '+idx+' / '+total+' 瓣',notice?text:exit?'留下一朵盘中花':turn?'在转盘上横滑，让下方金珠进入白圈':'顺着短线下刀，停在小金点')
}
return {reset,input,draw,step,isActive:()=>idx>0||!!hand,inspect:()=>({style,n,rank,idx,phase,exit,miss,total,held:!!hand,angle:exit?0:tilt(),from:exit?null:phase==='turn'?[210,619]:cutTip(),to:exit?null:phase==='turn'?[210+clamp(tilt()*76,-161,161),619]:cutEnd()})}
}