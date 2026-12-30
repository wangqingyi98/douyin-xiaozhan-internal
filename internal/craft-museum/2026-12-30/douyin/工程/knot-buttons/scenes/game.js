export function createGame(api){
 const {ctx:c,images:I,W,H,box:B,text:T,disc:D,sfx:fx,buzz}=api;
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
const colors=[
 ['#572017','#b02b22','#fc6a4a','#ffd6a1'],['#492513','#a96325','#efb945','#fff3bf'],
 ['#073336','#087071','#2ab6a9','#cefff2'],['#49213d','#912f54','#e8648b','#ffddd1'],
 ['#17273a','#2c4c72','#4e95b8','#d3f1ff'],['#4a2232','#9e503d','#f29762','#ffffd0']
];
const motifs=['琵琶扣','双蝶扣','梅花扣','葫芦扣','如意扣','并蒂扣'],pads=['#753022','#1c4549','#381b38','#621321','#202e48','#7f2c19'];
const Y=371;let n,t,kind,color,rank,pegs,idx,task,held,failed,collide,feed,opened,button,buttonGoal,side,gauge,end,memo;
function reset(level){
 n=level;t=idx=failed=collide=feed=0;end=false;held=null;task=0;rank=floor((n-1)/6);kind=rank;color=colors[(n+rank)%6];memo='';
 const q=rng(83*n),variant=(n-1)%6;
 opened=50;button=opened;side=level%2===1?-1:1;
 const petals=[
 [[-.2,119,41],[.16,98,25],[-.16,75,22]],
 [[-1.21,108,36],[-.54,117,50],[.33,110,46],[1.15,86,33]],
 [[-1.35,112,36],[-.68,115,35],[0,124,38],[.69,113,35],[1.34,105,32]],
 [[-.86,115,48],[.8,111,48],[-.81,75,29],[.75,72,29],[0,107,33]],
 [[-1.42,117,36],[-.91,83,25],[-.46,122,46],[.24,105,33],[.87,103,32],[1.49,121,31]],
 [[-1.19,116,39],[-.52,120,44],[.38,118,43],[1.1,102,36],[-1.12,72,23],[-.46,72,25],[.45,68,24],[1.06,64,17]]
 ][kind];
 pegs=[];
 let order=rank<2?[side]:[side,-side];
 for(let d of order){
  let list=petals.map(([a,r,b],i)=>{
   let angle=a+(variant-2.5)*.031+(q()-.5)*.067;
   let l=r-((i+variant)%4)*4+q()*3,x=210+39*d,y=Y;
   let dir=d===1?angle:P-angle;
   return {x,y,d,dir,tip:[x+cos(dir)*l,y+sin(dir)*l],r:l,w:b,complete:false}
  });
  if(variant%2===1)list.reverse();if(rank>=2&&variant>=4)list=[...list.slice(1),list[0]];
  pegs.push(...list)
 }
 buttonGoal=[166,Y]
}
const mirror=p=>({...p,d:-p.d,x:420-p.x,dir:P-p.dir,tip:[420-p.tip[0],p.tip[1]]});
const start=p=>[p.x+cos(p.dir)*28,p.y+sin(p.dir)*28];
function wrong(v){memo=v;collide=1.06;failed++;fx('bad',.4)}
function input(type,x,y,k){
 if(end)return;
 let p=pegs[idx];
 if(type==='down'&&!held){
  if(!task){
   let a=start(p);
   if(dist([x,y],a)<37){held={k,u:x,v:y,x,y,s:0};fx('slide',.48);collide=0}
   else {memo='按住内侧布条上的亮珠';collide=1.1}
  }else if(dist([x,y],[210+button,Y])<49){held={k,x,y};fx('tap')}
  return
 }
 if(k!==held?.k)return;
 if(type==='cancel'){held=null;return}
 held.x=x;held.y=y;
 if(!task){
  let v=hypot(x-p.x,y-p.y)/p.r;
  held.s=max(v,held.s);
  if(type==='up'){
   let delta=dist([x,y],p.tip);
   if(delta<max(17,30-rank*1.75)&&held.s<1.4){
    p.complete=true;idx++;if(idx===pegs.length)task=1;
    buzz();fx('zip',.5);feed=1;collide=0
   }else{wrong(held.s>=1.4?'布条拉得太长，靠近小钉就停':'把这一瓣套在金钉上')}
  }
 }else if(type==='up'){
  if(x<=192&&abs(y-Y)<40){button=-43;task=2;end=true;fx('bell');buzz();api.finish(failed===0?3:failed<4?2:1,motifs[kind]+'系好了 · '+idx+' 个花瓣')}
  else wrong('穿过左扣眼再放手')
 }
 if(type==='up')held=null
}
function step(dt){
 t+=dt;collide=max(0,collide-dt);feed=max(0,feed-dt*3.7);
 if(task===1)button=ease(button,held?clamp(held.x-210,-54,62):50,32,dt);else if(task===2)button=ease(button,2,8,dt)
}
function path(p,goal){
 let [a,b]=goal,theta=atan2(b-p.y,a-p.x),r=hypot(a-p.x,b-p.y),w=clamp(r/p.r,.43,1.25)*p.w;
 let cosT=cos(theta),sinT=sin(theta);
 const point=(x,y)=>[p.x+x*cosT-y*sinT,p.y+x*sinT+y*cosT];
 let xy=(s1,s2)=>[...point(s1,s2)];
 let seq=[point(0,-2),point(.22*r,-1),point(.78*r,-w),point(r,0),point(.96*r,w*.69),point(.56*r,w*.5),point(0,3)];
 return function(delta){
  let q=seq.map(([x,y])=>[x,y+delta]);c.beginPath();c.moveTo(...q[0]);c.bezierCurveTo(...q[1],...q[2],...q[3]);c.bezierCurveTo(...q[4],...q[5],...q[6])
 }
}
function cord(make,col,thick=1){
 for(let [v,w,i] of [[3.6,14,-1],[1.1,12,0],[-.3,10.7,1],[-1,7.6,2],[-2.2,2.5,3],[-1,1,2]]){
  make(v*thick);c.strokeStyle=i<0?'#19040991':col[i];c.lineWidth=w*thick;c.lineCap=c.lineJoin='round';c.stroke()
 }
 c.setLineDash([.64,2.1]);make(0);c.strokeStyle='#32191750';c.lineWidth=7.9*thick;c.stroke();c.setLineDash([])
}
function blossom(p,done){
 const physical=path(p,p.tip);
 if(done){cord(physical,color);return}
 c.save();c.setLineDash([4,5]);physical(0);c.strokeStyle='#ffedba88';c.lineWidth=1.4;c.stroke();c.restore();
 D(...p.tip,3.3,'#4a180f','#e6c990')
}
function pearl(x,y,r){
 shadow(x,y+5,r*1.5,r*1.2);
 D(x,y,r,radial(x-r/3,y-r/3,r*1.4,'#fffeee','#efc073','#b76c28','#643410'),'#ffe4a7',1);
 D(x-r*.3,y-r*.4,r*.13,paper)
}
function boss(x,y,a){
 c.save();c.translate(x,y);c.rotate(a);D(0,0,19,radial(-6,-8,29,color[3],color[2],color[1],color[0]),color[0],1.4);
 for(let i=0;i<4;i++){
  c.rotate(P/2);for(let j of [-1,1])arc(1,1,13+j*2.4,-.3,1.2,j<0?color[0]:color[3],1.65)
 }
 pearl(0,0,7);c.restore()
}
function draw(){
 bg();let ang=(n%6-2.5)*.012;
 edge(end?'盘花合襟':task===1?'把右边的扣头穿过左扣眼':'拉出一瓣，套住亮起的金钉',motifs[kind]+'　·　'+(task?'合扣':'盘条 '+idx+' / '+pegs.length),collide?memo:task?'捏住圆扣向左拉':'按住内圈亮珠，往外拉到金钉');
 shadow(210,414,246,273,.75);
 const fabric=pads[(n+2)%6];
 for(let side of [-1,1]){
  let cut=side===1?213:16;
  B(cut,168,191,400,19,fabric,'#461c10',2);
  B(cut,168,191,400,19,linear(cut,168,cut+187,559,'#0f0a101f','#ffc9874a','#19091e25','#ffe4ad30','#190a1c93'));
  let q=rng(8581);
  for(let j=0;j<260;j++){
   let x=cut+5+q()*180,y=183+q()*360;
   line([[x,y],[x-3,y+7]],j%2?'#ffffff0f':'#00000011',1.15)
  }
  for(let x of [cut+12,cut+179])line([[x,187],[x,549]],'#facc8199',1.1);
  for(let y of [197,535]){
   let x=cut+92;for(let a=0;a<8;a++){
    c.save();c.translate(x,y);c.rotate(a*P/4);oval(10,0,10,3,'#e9aa4b9e','#ffeaad9a');c.restore()
   }
   for(let d of [-1,1]){line([[x+24*d,y],[x+65*d,y]],'#fada9796',1);pearl(x+64*d,y,2.8)}
  }
 }
 const auto=rank<2;
 for(let p of pegs){blossom(p,p.complete);if(auto)blossom(mirror(p),true)}
 let p=pegs[idx];
 if(p){
  if(held){
   let r=clamp(p.r*1.5/max(1,hypot(held.x-p.x,held.y-p.y))),u=clamp(lerp(p.x,held.x,r),21,399),v=clamp(lerp(p.y,held.y,r),168,563);
   cord(path(p,[u,v]),color)
  }else{
   cord(path(p,start(p)),color);let [x,y]=start(p);
   c.setLineDash([3,6]);line([[x,y],p.tip],gold,1.8);c.setLineDash([]);
   arrow(lerp(x,p.tip[0],.5),lerp(y,p.tip[1],.5),p.dir,.65);
  }
  ring(...p.tip,11,t);pearl(...p.tip,6)
 }
 for(let d of [-1,1]){let x=210+39*d;boss(x,Y,feed*P*.23)}
 if(!task){
  let u=held?[held.x,held.y]:start(p);ring(...u,10,t,'#b6fff2');pearl(...u,6.8)
 }else{
  cord(d=>{c.beginPath();c.moveTo(169,Y+d);c.bezierCurveTo(218,Y-51+d,231,Y+48+d,169,Y+d)},color,.74);
  for(let d of [-5,5])line([[249,Y+d],[210+button,Y+d]],color[2],7.1);
  boss(210+button,Y,button*.03);
  if(!end){ring(210+button,Y,21,t,'#ffebaa');arrow(200,422,P,.8)}
 }
 if(end){for(let j=0;j<8;j++){let u=j*P/4;flash(210+139*cos(u),Y+94*sin(u),max(0,4*sin(t*5+j)))}return}
 let y=622;
 B(66,y-22,288,44,21,'#2f170fce','#dbb474',1);
 for(let i=0;i<pegs.length;i++){let x=210+(i-(pegs.length-1)/2)*min(23,244/max(1,pegs.length-1));if(i<idx)pearl(x,y,5.5);else D(x,y,4.7,i===idx?paper:'#4d2a22','#c79a6d',1)}
}
return {reset,draw,step,input,isActive:()=>!!held||idx>0,inspect:()=>({n,rank,idx,count:pegs.length,task,held:!!held,failed,end,start:task?null:start(pegs[idx]),goal:task?null:pegs[idx].tip.slice()})}
}