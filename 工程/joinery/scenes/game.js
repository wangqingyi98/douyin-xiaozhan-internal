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
 // Each position stores left, top and piece length. Codes 4-5 are vertical.
 const maps=[["022325",2],["022524452",2],["222424344024",2],["022324032202414",3],["022515424",3],["022224034405452002",4],["022505144414353",4],["122514442102405432",5],["122324514344415452",6],["222405244304342524",6],["022524314344004203135",6],["122415244342202534232",7],["022215343515053402",8],["022205353033505404",8],["222415203044142334442",8],["022215253525314342012102",8],["022215053302344414004505",9],["022205233505302032143",9],["022215434525143314",10],["122324505234344452134442",11],["022415003352402044234442524",11],["122324035415342005134203544",11],["022415052514102305134442004",11],["022224415342134505315",12],["022414315242134224034444",13],["022524404442003012134452224244",13],["022305352144535004332224",14],["122315524204134242152504444002",15],["022214332102514144234342405544",15],["022215425303514242034102544",16],["122324035343402132012003304432414",16],["022215524435034052134242504305",16],["022324044004534404202215142104344",17],["222514234134034113253442405004432",17],["022525342314003244224134414352044",17],["222515253234144034405002012332342124",20]];
 const cell=54,X=48,Y=213;
 let board,frames,active,over,tip,level,t,best,moves,used,gesture,error,history,wonAt;
 const center=i=>{let [x,y,w,h]=board[i];return [X+(x+w/2)*cell,Y+(y+h/2)*cell]};
 function reset(n){
  level=n;t=moves=used=error=0;active=over=false;gesture=null;history=[];
  let [str,optimal]=maps[n-1];best=optimal;wonAt=0;
  board=str.match(/.../g).map(s=>{let [x,y,v]=s.split('').map(Number);return [x,y,v<4?v:1,v<4?1:v-2]});
  frames=board.map(([x,y,w])=>w>1?x:y);tip=n<4?solution(board)[0]:null
 }
 function solution(g){let rows=[g.map(a=>a[0]+a[1]*6)],parent=[null],seen=new Set([String(rows[0])]);
 let steps=g.map(a=>a[2]>1?1:6),len=g.map(a=>Math.max(a[2],a[3]));
 for(let i=0;i<rows.length&&rows.length<35000;i++){
  let row=rows[i];if(row[0]===16){
   let res=[];for(let m=i;m>0;m=parent[m][0])res.unshift(parent[m].slice(1));return res
  }
  let used=new Int8Array(36);
  row.forEach((v,k)=>{for(let b=0;b<len[k];b++)used[v+steps[k]*b]=1});
  for(let k=0;k<row.length;k++){
   let s=steps[k],u=row[k],l=len[k],a=s===1?u%6:Math.floor(u/6);
   for(let dir of [-1,1])for(let d=dir;d>=-a&&d<=6-a-l;d+=dir){
    if(used[u+s*(d+(dir>0?l-1:0))])break;
    let t=row.slice();t[k]+=s*d;let h=String(t);if(seen.has(h))continue;
    seen.add(h);rows.push(t);parent.push([i,k,d])
   }
  }
 }return null
}
 function allowed(i){
  const [x,y,w,h]=board[i],axis=w>1,at=axis?x:y,sz=axis?w:h;
  let a=0,b=6-sz;
  board.forEach(([u,v,p,q],j)=>{
   if(i===j)return;
   if(axis&&y>=v&&y<v+q){if(u<x)a=max(a,u+p);else b=min(b,u-w)}
   if(!axis&&x>=u&&x<u+p){if(v<y)a=max(a,v+q);else b=min(b,v-h)}
  });
  return {axis,at,a,b}
 }
 function hint(){
  let path=solution(board);
  if(path&&path.length){tip=path[0];fx('bell',.55);used++;error=0}
 }
 function input(type,x,y,k){
  if(over)return;
  if(type==='down'&&!gesture){
   if(abs(y-622)<30&&abs(x-283)<67){hint();return}
   if(abs(y-622)<30&&abs(x-137)<67){
    if(!history.length){fx('bad',.34);return}
    let [i,z,v]=history.pop();board[i][z]=v;tip=null;error=0;fx('slide');return
   }
   const u=(x-X)/cell,v=(y-Y)/cell,i=board.findIndex(([a,b,p,q])=>u>=a&&u<a+p&&v>=b&&v<b+q);
   if(i<0)return;
   let s=allowed(i);gesture={i,k,...s,start:s.axis?x:y,pos:s.at,clack:false};error=0;active=true;fx('tap',.52);return
  }
  let g=gesture;if(!g||g.k!==k)return;
  let {axis,at,a,b,i}=g;
  if(type==='cancel'){gesture=null;return}
  const v=at+((axis?x:y)-g.start)/cell;
  g.pos=clamp(v,a,b);
  if(abs(v-g.pos)>.14&&!g.clack){g.clack=true;fx('hit',.5);buzz()}
  if(type==='up'){
   gesture=null;let next=round(g.pos);if(next===at){error=.95;return}
   history.push([i,axis?0:1,at]);board[i][axis?0:1]=next;moves++;tip=null;fx('drop',.74);buzz();
   if(i===0&&next===4){
    over=true;wonAt=t;fx('zip');
    const d=moves-best+max(0,used-1);
    api.finish(d<2?3:d<5?2:1,moves+' 步抽出木芯，最少 '+best+' 步')
   }else if(level<=2)tip=solution(board)?.[0];
  }
 }
 function step(dt){
  t+=dt;error=max(0,error-dt);
  for(let i=0;i<board.length;i++){
   const goal=gesture?.i===i?gesture.pos:over&&i===0?4+2.57*smoo(clamp((t-wonAt-.14)*1.85)):board[i][board[i][2]>1?0:1];
   frames[i]=ease(frames[i],goal,gesture?.i===i?62:26,dt)
  }
 }
 const swatches=[['#ffe4a2','#ce8140','#874324','#562509'],['#dfaa6e','#af6331','#662f1c','#3d1609'],['#efc790','#b88358','#70401e','#532f18'],['#faa668','#c53d22','#882014','#58110b']];
 function grain(x,y,w,h,seed,n){
   let q=rng(seed);for(let i=0;i<n;i++){
    let a=q()*h,b=q()*w*.38,d=(q()-.5)*3.5;
    c.beginPath();c.moveTo(x+b,y+a);c.bezierCurveTo(x+b+w*.17,y+a+d,x+w*.65,y+a-d*1.6,x+w-q()*w*.25,y+a+d);
    c.lineWidth=q()*1.25+.18;c.strokeStyle=q()<.43?'#260d0528':'#ffeaac33';c.stroke()
   }
 }
 function beam(i){
   let [x,y,w,h]=board[i],hor=w>1,grab=gesture?.i===i;
   let width=cell*max(w,h)-6,height=cell-7,xx=hor?frames[i]:x,yy=hor?y:frames[i];
   const colors=swatches[i===0?3:(i*3+round(i/2)+level)%3],r=6;
   c.save();c.translate(X+(xx+w/2)*cell,Y+(yy+h/2)*cell-3-(grab?2:0));
   B(-w*cell/2+2,-h*cell/2+4,w*cell-3,h*cell-1,8,'#160b08a6');
   B(-cell*w/2+3,-cell*h/2+6,w*cell-6,h*cell-3,7,linear(-20,-15,2,40,colors[2],colors[3]),'#220f05',1.2);
   if(!hor)c.rotate(-P/2);c.translate(-width/2,-height/2);
   B(0,0,width,height,r,linear(0,0,hor?2:8,height,colors[0],colors[1],colors[1],colors[2]),'#ffe7ac88',1);
   B(2,2,width-4,height-5,4,linear(0,0,width,height,colors[1],colors[0],colors[1]),'#fdd19e66');
   grain(3,3,width-6,height-6,i*97+level,36);
   for(let s of [8,width-8]){
    B(s-4,7,8,height-14,3,colors[3]+'a0',colors[0],.6);
    line([[s-1.2,9],[s-1.2,height-11]],colors[3],1.6)
   }
   let u=width*.5,v=height*.5;
   if(!i){
    B(17,5,width-34,height-11,3,linear(19,12,width-19,height,'#8d1a11','#be3320','#8d1a11'),'#ffd77c',1);
    T('出',u-6,v,17,'#ffedb9',750);arrow(u+13,v,.0,.58)
   }else{
    D(u,v,10,colors[2]+'52',colors[3]+'60');D(u,v-.8,8,linear(u,v-8,u,v+8,colors[0],colors[2]),colors[3],.8);
    for(let d of [-1,1])line([[u+d*15,v-4],[u+d*19,v],[u+d*15,v+4]],colors[3],1.85)
   }
   if(grab||tip?.[0]===i)B(.4,.4,width-.8,height-.8,r,'#fff2b00b',paper,2);
   c.restore()
 }
 function draw(){
  bg();tint(0,0,W,H,'#31130418');
  edge(over?'木芯脱出，机关解开':error?'木块被卡住了，先让开旁边的榫':level<=2&&moves===0?'沿亮箭头推开挡路的木榫':'把红木芯推到右侧出口','已走 '+moves+' 步　 · 　巧解 '+best+' 步　 · 　借看 '+used+' 次',over?'机关已解 · '+moves+' 步':tip?'拖动亮起的木条，沿箭头滑到圈内':'横榫左右移，竖榫上下移');
  shadow(210,422,235,245,.75);
  B(25,195,370,376,23,'#361606','#1f1007',2);
  B(25,188,370,375,22,linear(26,195,398,563,'#ffd693','#bd793e','#6a2e17','#cf8844','#753b22'),'#ffdfa0',1.4);
  B(32,195,356,361,16,'#712c1321','#51240cbb',1);
  B(42,205,336,339,9,linear(210,205,210,542,'#201006','#573221','#33190f'),'#f5ba77',2);
  for(let i=0;i<6;i++){grain(49,215+i*cell,318,47,i+111,25);for(let j=0;j<6;j++)B(X+j*cell+.8,Y+i*cell+.7,cell-1.5,cell-1.6,4,'#ffba7511','#dfb67b2c',.8)}
  B(370,Y+cell*2+1,35,cell-3,5,linear(370,322,370,374,'#4d2113','#f9b849','#7a2c10'));arrow(383,Y+cell*2.5,0,.69);
  for(let u of [38,382])for(let v of [201,550]){D(u,v,4,radial(u-1,v-1,5,'#fff2b4','#ae6427','#4c2209'));line([[u-1.5,v+1.5],[u+1.5,v-1.5]],'#562409',1)}
  for(let i=board.length-1;i>=0;i--)if(i!==gesture?.i)beam(i);if(gesture)beam(gesture.i);
  if(over&&t-wonAt>.6){
   let s=smoo(clamp((t-wonAt-.6)/.27)),x=lerp(482,210,s);
   c.save();c.translate(x,615);c.rotate((1-s)*.6-.045);
   c.translate(-(X+(frames[0]+1)*cell),-(Y+cell*2.5));beam(0);c.restore();
   flash(x+70,615,s*6);flash(x-68,615,s*5)
  }
  if(tip&&!gesture&&!over){
   let [i,d]=tip,[x,y]=center(i),hor=board[i][2]>1,dx=hor?d*cell:0,dy=hor?0:d*cell;
   ring(x+dx,y+dy,11,t);c.setLineDash([3,5]);line([[x,y],[x+dx,y+dy]],paper,2.4);c.setLineDash([]);
   arrow(x+dx*.48,y+dy*.48,atan2(dy,dx),.85)
  }
  if(!over){chip(137,622,127,'退一步');chip(283,622,127,tip?'看箭头':'借看一步',true)}
 }
 return {reset,draw,step,input,isActive:()=>active,inspect:()=>({moves,best,used,over,board:board.map(a=>a.slice()),tip:tip?.slice(),held:!!gesture})}
}