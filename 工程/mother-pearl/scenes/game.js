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
const names=['蝶恋花','映日荷','云中鹤','金尾鱼'],CX=210,CY=343,R=149;
let n,kind,count,tiles,slots,held,ready,errors,polish,turn,end,t,next,prompt,focus,shards,gleam,overlay,phase,shout,recent;
let settled,laidCount;
const centers=[[[265,288],[267,380],[141,334]],[[235,282],[273,394],[193,404],[143,304]],[[257,302],[275,376],[203,378],[151,380],[167,268]],[[285,344],[171,382],[163,290]],[[157,278],[287,310],[241,402],[141,352]],[[209,272],[269,328],[263,408],[179,396],[137,310]],[[245,304],[273,376],[151,388],[163,274]],[[277,294],[283,390],[193,384],[127,342],[179,272]],[[291,294],[271,388],[193,394],[149,380],[135,288],[217,298]],[[201,274],[279,356],[231,414],[137,326]],[[173,264],[265,312],[273,382],[151,392],[161,326]],[[215,266],[285,304],[283,396],[207,392],[135,362],[145,298]],[[285,284],[277,370],[197,398],[145,368],[139,282]],[[259,302],[283,390],[225,418],[161,374],[135,310],[197,270]],[[161,264],[217,294],[267,308],[279,380],[223,376],[145,396],[169,344]],[[201,268],[283,308],[277,398],[169,388],[129,322]],[[253,282],[293,304],[267,394],[169,406],[145,362],[137,284]],[[245,286],[271,338],[275,406],[205,416],[155,366],[131,312],[185,270]],[[263,304],[277,380],[215,372],[147,386],[155,282],[187,266]],[[175,270],[245,276],[287,312],[287,396],[217,396],[157,382],[123,328]],[[195,302],[285,274],[287,324],[271,392],[229,386],[159,402],[143,352],[133,284]],[[233,276],[271,338],[269,408],[195,410],[137,342],[157,282]],[[261,300],[279,360],[263,388],[185,382],[145,386],[155,292],[177,260]],[[271,284],[287,332],[285,400],[219,394],[169,388],[121,344],[151,292],[197,262]],[[137,278],[235,296],[293,292],[275,380],[245,400],[159,400],[139,340]],[[183,270],[239,280],[265,320],[287,388],[241,418],[189,408],[147,358],[133,308]],[[197,272],[269,296],[259,338],[283,382],[233,382],[183,386],[143,390],[171,338],[157,266]],[[255,280],[287,318],[285,398],[209,394],[151,378],[125,324],[181,268]],[[289,280],[283,344],[265,400],[197,386],[153,396],[139,334],[137,278],[213,302]],[[157,280],[209,268],[253,290],[267,330],[285,394],[239,418],[189,410],[155,366],[129,324]],[[177,260],[261,300],[259,332],[281,382],[225,378],[153,400],[149,370],[153,286]],[[211,264],[277,286],[285,334],[291,398],[229,396],[177,396],[139,368],[123,320],[169,276]],[[261,278],[297,292],[279,356],[267,402],[217,382],[163,408],[147,376],[137,324],[135,276],[205,304]],[[263,304],[283,370],[265,412],[201,414],[157,370],[131,324],[161,278],[219,270]],[[161,260],[211,290],[267,298],[271,352],[277,386],[221,374],[167,398],[143,378],[171,326]],[[193,260],[249,280],[289,298],[285,358],[285,404],[225,394],[177,396],[145,374],[119,330],[155,290]]];
function reset(level){
 n=level;kind=(n-1)%4;t=ready=errors=polish=turn=shout=recent=0;end=false;focus=0;phase='set';held=null;
 let rank=floor((n-1)/6);count=3+rank+((n-1)%3);const q=rng(n*191);
 let start=-P*.87+q()*.32+(n%5)*.37,pieces=[];
 tiles=times(count,i=>{
  let a=start+A*i/count,b=start+A*(i+1)/count,mid=(a+b)*.5;
  let d=kind===3&&sin(mid)<-.6?62:82;
  let [x,y]=centers[n-1][i];
  let spin=rank<2?0:(q()<.38+rank*.07?1+floor(q()*3):0);
  return {i,a,b,x,y,spin,laid:false}
 });
 const ids=times(count,i=>i);for(let j=ids.length-1;j>0;j--){let a=floor(q()*(j+1));[ids[a],ids[j]]=[ids[j],ids[a]]}
 slots=ids.slice(0,3);next=ids.slice(3);shards=null;gleam=null;overlay=null;laidCount=-1;settled=null;prompt=''
}
// Share one 3-cell atlas for loose shells. A separate brush handles masking and sheen.
let holder;
function cache(){
 const N=480;
 if(!holder)holder={base:api.surface(N,N),scratch:api.surface(N,N),visible:api.surface(N*3,N)};
 settled=holder.base;gleam=holder.scratch;shards=[];laidCount=-1
}
function stencil(p,target){
 const z=target.getContext('2d');
 z.globalAlpha=1;z.globalCompositeOperation='source-over';z.clearRect(0,0,480,480);
 z.beginPath();z.moveTo(240,240);z.arc(240,240,480,p.a-.001,p.b+.001);z.closePath();z.fillStyle='#fff';z.fill();
 z.globalCompositeOperation='source-in';z.drawImage(I['shell'+kind],0,0,480,480);z.globalCompositeOperation='source-over';
 return target
}
function arrange(){
 const z=settled.getContext('2d');z.clearRect(0,0,480,480);z.globalAlpha=1;z.globalCompositeOperation='source-over';
 z.drawImage(I['shell'+kind],0,0,480,480);z.globalCompositeOperation='source-atop';z.fillStyle='#20151ed9';z.fillRect(0,0,480,480);z.globalCompositeOperation='source-over';
 const icons=holder.visible.getContext('2d');icons.clearRect(0,0,1440,480);
 for(const p of tiles){
   const slot=slots.indexOf(p.i),art=stencil(p,holder.scratch);
   if(slot>=0)icons.drawImage(art,slot*480,0,480,480);shards[p.i]=slot;
   z.globalAlpha=p.laid?1:.23;z.drawImage(art,0,0,480,480)
 }
 z.globalAlpha=1;laidCount=ready
}
const tray=i=>[83+127*i,598];
function correct(p){
 let [x,y]=p,v=tiles[held.id],da=atan2(y-CY,x-CX)-v.a,an=(da+A*5)%A,r=hypot(x-CX,y-CY);
 return dist(p,[v.x,v.y])<34||an<A/count&&r>=32&&r<=154
}
function fail(msg){errors++;shout=1.14;prompt=msg;fx('bad',.38)}
function input(type,x,y,k){
 if(end)return;
 if(type==='down'&&!held){
  if(phase==='sheen'){
   if(y>=167&&y<657){held={k,x,y};fx('slide',.37)}
   return
  }
  const i=slots.findIndex((id,j)=>id>=0&&dist([x,y],tray(j))<65);
  if(i===-1)return;
  held={k,x,y,i,id:slots[i],ox:x,oy:y};focus=i;shout=0;fx('glass',.31);return
 }
 if(held?.k!==k)return;
 if(type==='cancel'){held=null;return}
 if(phase==='sheen'){
   let dx=x-held.x;polish+=min(abs(dx),55);turn=clamp((x-CX)/140,-1,1);held.x=x;
   if(polish>=170+count*17){end=true;held=null;fx('bell');api.finish(errors<1?3:errors<4?2:1,names[kind]+' · '+count+' 片贝光入漆');return}
   if(type==='up')held=null;return
 }
 held.x=x;held.y=y;
 if(type==='up'){
  let {i,id,ox,oy}=held,p=tiles[id];
  if(hypot(x-ox,y-oy)<16){
   if(n>=13){p.spin=(p.spin+1)%4;fx('tick');buzz()}else{shout=.95;prompt='拖住贝片送到亮圈里'}
  }else if(p.spin)fail('先轻点贝片，转正上边的金记号');
  else if(!correct([x,y]))fail('对准漆面上的小金圈');
  else{
   p.laid=true;slots[i]=next.length?next.shift():-1;ready++;recent=.38;focus=slots.findIndex(v=>v>=0);shout=0;fx('glass',.78);buzz();
   if(ready===count){phase='sheen';fx('bell',.56)}
  }
  held=null
 }
}
function step(dt){t+=dt;shout=max(0,shout-dt);recent=max(0,recent-dt);if(!held||end)turn=ease(turn,.64*sin(t*1.52),4,dt)}
function sheen(){
 const z=gleam.getContext('2d'),N=gleam.width,h=N*(.5+turn*.66);
 z.clearRect(0,0,N,N);z.globalCompositeOperation='source-over';z.drawImage(I['shell'+kind],0,0,N,N);
 z.globalCompositeOperation='source-atop';
 let wash=z.createLinearGradient(h-N*.48,N*.46,h+N*.48,N*.65);
 for(let [p,col] of [[0,'#18e5f200'],[.29,'#2ed8f270'],[.46,'#efffff96'],[.53,'#fff9caa1'],[.6,'#f769d864'],[.88,'#8967f000']])wash.addColorStop(p,col);
 z.fillStyle=wash;z.fillRect(0,0,N,N);z.globalCompositeOperation='source-over';
 img(gleam,CX,CY,R*2)
}
function plate(){
 shadow(CX+6,CY+36,212,190,.78);
 let p=linear(58,180,356,480,'#130e16','#4d2925','#080e13','#533125','#130a11');
 B(31,170,358,370,44,p,'#2c0f0a',2);
 B(31,164,358,358,44,linear(46,179,362,505,'#75453a','#1d1013','#70392e','#170f15'),'#f6c783',1.5);
 B(37,170,346,346,39,linear(70,174,351,485,'#2e2f33','#0b151b','#0d151d','#241925'),'#a9653e',1.9);
 B(42,175,336,336,35,null,'#dcb879ab',1.1);
 for(let a of [0,P/2,P,1.5*P]){
  c.save();c.translate(CX,CY);c.rotate(a);c.translate(-143,-141);line([[3,21],[3,-1],[21,-1]],'#efc179',1.4);
  for(let j=0;j<3;j++){c.save();c.translate(10,9);c.rotate(j*P/4);oval(11,0,10,2.7,linear(0,-2,20,4,'#a86229','#ffdfa1','#ae7044'));c.restore()}
  c.restore()
 }
 D(CX,CY,154,radial(176,282,221,'#293038','#12121a','#100e13'),'#ae834e',1);
 D(CX,CY,151,null,'#ba995256',1);
 for(let j=0;j<64;j++){let a=A*j/64;D(CX+157*cos(a),CY+157*sin(a),j%4===0?1.7:.72,j%4===0?'#eab86c':'#fddb90ac')}
 B(188,519,44,18,3,linear(188,519,229,534,'#82603c','#fcd97f','#935c32'));D(210,528,4,'#391c10')
}
function showShard(slot,x,y,w){
 if(slot>=0)c.drawImage(holder.visible,slot*480,0,480,480,x-w*.5,y-w*.5,w,w)
}
function drawPiece(p,x,y,sz,angle){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(sz,sz);showShard(shards[p.i],CX-p.x,CY-p.y,2*R);c.restore()
}
function draw(){
 bg();if(!shards)cache();
 let laying=phase==='set',goal=170+count*17;
 edge(end?'珠光流转，入匣生辉':laying?'把贝片拖进对应的漆槽':'在匣面左右轻扫，磨出虹光',names[kind]+'　·　'+(laying?'点螺 '+ready+' / '+count:'磨显 '+min(100,round(polish/goal*100))+'%'),shout>0?prompt:laying?n>=13?'轻点贝片旋转，金三角朝上再镶':'按住贝片，金圈会提示落点':'左右移动，贝色会随光线改变');
 c.save();c.translate(CX,CY);c.transform(1,turn*.015,-turn*.035,1,0,0);c.translate(-CX,-CY);
 plate();
 if(laying){
  if(laidCount!==ready)arrange();
  img(settled,CX,CY,R*2);
  let id=held?.id??slots[focus],cur=tiles[id];
  if(cur){
   c.save();c.globalAlpha=.3+.14*sin(t*5);showShard(shards[id],CX,CY,R*2);c.restore();
   ring(cur.x,cur.y,14,t,held&&correct([held.x,held.y])?'#9fffe5':gold);flash(cur.x,cur.y,4.7)
  }
 }else{
  sheen();for(let i=0;i<5;i++){let a=A*i/5+.11,r=100+15*cos(i*3);flash(CX+r*cos(a),CY+r*sin(a),max(0,sin(t*5+i))*6)}
 }
 c.restore();
 if(laying){
  for(let i=0;i<3;i++){
   let [x,y]=tray(i),id=slots[i];
   shadow(x,y+12,65,54,.67);D(x,y+4,52,'#251515');D(x,y,52,radial(x,y-19,66,'#51403e','#201617','#422724'),'#d2a664',1.5);D(x,y,49,null,'#ffebc344');
   if(id<0){T('已嵌',x,y,13,'#b09673');continue}
   if(held?.id!==id){
    let p=tiles[id];
    if(i===focus)D(x,y,53,null,'#fff5c2',2);
    if(n>=13){c.save();c.translate(x,y);c.rotate(p.spin*P/2);polygon([[-6,-42],[6,-42],[0,-51]],p.spin?'#ff946b':gold);c.restore()}
    drawPiece(p,x,y,.31,p.spin*P/2)
   }
  }
  if(held){
   let p=tiles[held.id];shadow(held.x,held.y+7,64,43);
   let near=correct([held.x,held.y]);drawPiece(p,near?p.x:held.x,near?p.y:held.y,near?1:.62,p.spin*P/2)
  }
 }else if(!end){
  B(91,601,238,12,6,'#170f12ce','#a98558',1);B(92,602,236*min(polish/goal,1),10,5,linear(90,600,328,602,'#7fd5dd','#fefabb','#f3aabd'));
  arrow(72,607,P,.72);arrow(348,607,0,.72)
 }
}
return {reset,step,input,draw,isActive:()=>ready>0||!!held,inspect:()=>({n,ready,end,errors,held:!!held,phase,polish,tiles:tiles.map(v=>({...v})),slots:slots.slice(),count})}
}