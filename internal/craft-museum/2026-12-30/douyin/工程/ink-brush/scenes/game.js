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
const names={pound:'捶墨',press:'压模',gold:'描金',pick:'择毫',comb:'理毫',tie:'结头',grind:'研墨',write:'试笔',done:'留墨'};
let rank,n,queue,stepNo,task,t,local,rounds,need,held,bad,shout,msg,depth,soft,trace,juice,finish,angle,mark,inkState,hit,beats,stroke,sparks,rich;
const cx=210,cy=365;
function start(){
 task=queue[stepNo]||'done';held=null;local=rounds=depth=angle=0;trace=[];
 const extra=(n-1)%6;
 need={pound:2+extra%3+floor(rank/2),press:1,gold:2+extra%3,pick:2+(extra+rank)%3,comb:2+extra%3,tie:1,grind:1+(extra%3)*.5+rank*.15,write:1}[task]||1;
 if(task==='grind')juice=0;
 if(task==='write'){let q=rng(n*21);stroke=times(7,i=>[82+i*43,370+sin(i*.83+n*2)*35+q()*25-12]);rich=0}
 if(task==='done'&&!finish){
  finish=true;fx('bell');api.finish(bad===0?3:bad<4?2:1,'笔墨相逢 · '+queue.length+' 道工序')
 }
}
function reset(level){
 n=level;rank=floor((n-1)/6);bad=stepNo=t=shout=soft=hit=beats=juice=0;
 msg='';finish=false;sparks=[];stroke=[];mark=0;rich=0;
 let ink=['pound','press','gold'],pen=['pick','comb','tie'];
 queue=[ink,pen,[...ink,'grind'],[...pen,'write'],[...ink,...pen,'grind'],[...ink,...pen,'grind','write']][rank].slice();
 start()
}
function next(){stepNo++;fx('good',.44);buzz();start()}
function error(s){bad++;shout=1;msg=s;fx('bad',.45);held=null}
function tip(){
 let a=(n*1.19+rounds*2.4)%(2*P),b=(rounds%2?1:-1),base=210+(rounds-(need-1)/2)*65;
 switch(task){
  case 'pound':return [210+58*cos(a),369+77*sin(a)];
  case 'pick':return [base,242+13*sin(n+rounds*3)];
  case 'comb':return [base,268];
  case 'tie':return [82,348];
  case 'gold':return [210,219+(rounds+.08)*(298/need)];
  case 'press':return [210,370];
  case 'grind':return [210+81*cos(angle),370+69*sin(angle)];
  case 'write':return stroke[min(6,rounds)];
 }
}
function goal(){
 let p=tip();if(!p)return p;
 switch(task){
  case 'pick':return [p[0],p[1]-76];
  case 'comb':return [p[0],496];
  case 'tie':return [338,348];
  case 'gold':return [210,219+(rounds+1)*(298/need)];
  case 'write':return stroke[min(6,rounds+1)]
 }
 return p
}
function input(type,x,y,k){
 if(finish)return;
 const p=[x,y],a=tip(),b=goal();
 if(type==='down'&&!held){
  let rad=task==='press'?101:task==='pound'?44:task==='grind'?54:34;
  if(dist(p,a)>rad){shout=.86;msg='从金圈提示的地方开始';return}
  shout=0;
  if(task==='pound'){
   hit=.85;fx('hit',.8);buzz();let q=rng(120+rounds*31);
   for(let i=0;i<14;i++)sparks.push({x:a[0],y:a[1],dx:q()*164-82,dy:-q()*104,r:q()*3+1,t:0});
   rounds++;beats++;if(rounds===need)next();return
  }
  held={k,x,y,u:x,v:y,rotation:atan2((y-370)/69,(x-210)/81)};
  if(task==='press'){depth=0;fx('tap')}
  else if(task==='grind')fx('purr',.46);
  else if(task==='write'){trace.push([x,y,1]);fx('slide',.38)}
  else fx('slide',.47);return
 }
 if(!held||held.k!==k)return;
 if(type==='cancel'){held=null;depth=0;return}
 if(task==='grind'){
  let d=hypot((x-210)/81,(y-370)/69),phi=atan2((y-370)/69,(x-210)/81);
  if(d<.47||d>1.66){error('让墨锭在砚池里沿金线绕圈');return}
  let delta=atan2(sin(phi-held.rotation),cos(phi-held.rotation));
  held.rotation=phi;angle=phi;
  if(abs(delta)<.76){let old=floor(juice*8);juice=min(1,juice+abs(delta)/(A*need));if(old!==floor(juice*8))fx('purr',.36)}
  if(juice>.997||(type==='up'&&juice>.975)){juice=1;next();return}
 }else if(task==='write'){
  let dx=hypot(x-held.x,y-held.y);if(dx>1)trace.push([x,y,clamp(12/(dx+1),.46,1.76)]);
  if(abs(y-b[1])<36&&x>=b[0]-11&&x<b[0]+37){
   rounds++;rich=rounds/6;fx('tick',.31);
   if(rounds>=6){let saved=trace;next();trace=saved;return}
  }
 }
 held.x=x;held.y=y;
 if(type==='up'){
  held=null;
  if(task==='press'){
   if(depth>=.62&&depth<=.97)next();else{error('等指针进入金色区再松手');depth=0}return
  }
  if(task==='grind'||task==='write')return;
  if(dist(p,b)>38){error(task==='pick'?'将杂毫向上抽出':'沿亮线拉到末端再松手');return}
  rounds++;fx(task==='gold'?'coin':'zip',.59);buzz();if(rounds===need)next()
 }
}
function step(dt){
 t+=dt;local+=dt;shout=max(0,shout-dt);hit=max(0,hit-dt*3.4);
 soft=ease(soft,task==='press'?depth:0,12,dt);
 if(held&&task==='press'){depth=clamp(depth+dt*(.63+.055*rank));if(depth>=1){error('压过头了，等金色区再松');depth=0}}
 sparks=sparks.filter(d=>{d.t+=dt;d.dy+=180*dt;d.x+=d.dx*dt;d.y+=d.dy*dt;return d.t<.6})
}
function print(){
 let r=rng(25);shadow(210,434,211,199);
 B(46,164,328,395,20,linear(54,187,324,536,'#bf7846','#814b23','#df9752','#784124'),'#482212',3);
 for(let i=0;i<72;i++){let x=61+r()*295;line([[x,176],[x+2*sin(i),358],[x,547]],i%2?'#34130426':'#ffd68a20',r()*1.5)}
 B(61,183,298,357,14,'#36190057','#e6a369',1.3);
 if(task==='pound'){
  let u=rounds/max(1,need),w=107-25*u+hit*6,h=112+16*u;
  shadow(212,428,137,116,.81);
  let contour=times(52,i=>{let a=i*A/52;return [210+(w+(r()-.5)*10)*cos(a),369+(h+(r()-.5)*12)*sin(a)]});
  polygon(contour,radial(174,311,171,'#545154','#22232a','#0d0d13','#050405'),'#100905',1.3);
  for(let i=0;i<320;i++){let q=sqrt(r())*.96,a=r()*A,x=210+w*q*cos(a),y=369+h*q*sin(a);oval(x,y,1+r()*5,r()*2+.3,i%2?'#dcdcca20':'#0504094d')}
  let [x,y]=tip();
  c.save();c.translate(x+34+hit*15,y-56-hit*17);c.rotate(.51);
  B(-12,-92,24,116,6,linear(-13,0,13,0,'#48250f','#fab667','#9d5630','#582818'));
  B(-54,-9,108,46,11,linear(0,-7,0,38,'#70401d','#edb274','#b66f35','#592b10'),'#582c13',1.6);
  for(let j of [-45,40])B(j,-9,6,46,2,linear(0,-9,0,38,'#462218','#fece79','#643d22'));c.restore();
  for(let z of sparks)D(z.x,z.y,z.r,'#171019')
 }else{
  B(122,194,176,345,9,'#31170e','#fcd585',1.3);B(144,199,132,327,7,linear(144,202,266,521,'#333439','#090912','#494341','#120b0a'),'#110b09',3);
  if(task==='press'){
   B(120+soft*10,223,180-20*soft,293,12,linear(129,226,294,552,'#fac88a','#90502a','#bf7b41','#6d3616'),'#f5d496',1.8);
   for(let j=0;j<120;j++){let x=141+139*r();line([[x,235],[x+2*r(),501]],'#381e133f',1)}
   T('墨',210,369,52,'#552316');
   B(64,605,292,15,8,'#2a130f','#c39a70');B(64+.62*292,606,292*.35,13,6,linear(66,605,343,605,'#da8b32','#f9d77a'));D(64+292*depth,613,11,paper,'#b47336',2)
  }else{
   c.save();c.globalAlpha=.23;img(I.stick,210,365,378);c.restore();
   let sz=378,rgn=219+298*rounds/need;if(held)rgn=max(rgn,min(goal()[1],held.y));
   let sw=I.stick.width,f=clamp((rgn-176)/378);
   if(f>.05)c.drawImage(I.stick,0,0,sw,I.stick.height*f,21,176,sz,sz*f)
  }
 }
}
function hairs(){
 shadow(213,418,205,185,.77);
 D(210,379,173,radial(180,336,211,'#5e8a88','#335153','#203f45','#eee9d1'),'#ebd4af',5);
 D(210,379,163,null,'#d5eff568',1);
 let q=rng(147);
 for(let j=0;j<69;j++){let a=A*q(),r=38+q()*115;arc(210,379,r,a,a+q()*.64,'#eeefe340',.9)}
 for(let j=0;j<274;j++){
  let f=q(),x=87+246*f,z=task==='pick'?0:task==='comb'?clamp(rounds/need-f+.34):1;
  let x2=lerp(x+(q()-.5)*45,210+(x-210)*.43,z);
  let y=239+q()*31+abs(f-.5)*61;
  if(task==='tie'){x2=209+(x-210)*.5;y=213+abs(f-.5)*148}
  c.beginPath();c.moveTo(x2,502+q()*7);c.bezierCurveTo(x2+q()*5,447,x+(x2-x)*z,333,x+(x2-x)*z,y);
  c.strokeStyle=linear(0,y,0,503,'#603c27','#b89168',['#f4e4be','#d0ad73','#ffefd0','#ffffff'][j%4]);c.lineWidth=.8+q()*1.25;c.stroke();
 }
 if(task==='pick'){
  let a=tip(),q=held?held.y:a[1];line([[a[0],q+115],[a[0]+2,q+37],[a[0],q]],'#291410',4.1)
 }
 if(task==='comb'){
  let a=tip(),y=held?clamp(held.y,251,501):a[1];
  for(let j=0;j<12;j++)B(a[0]-32+j*5.8,y,3,24,2,'#76421a','#f9ca82',.7);
  B(a[0]-43,y-15,86,21,6,linear(0,y-14,0,y+5,'#83482d','#f5b763','#4f270f'))
 }
 if(task==='tie'){for(let i=0;i<6;i++)line([[82,350+i*2],[held?held.x:128,350+i*2]],i%2?'#8b2219':'#f5be64',2)}
}
function markPaper(){
 B(35,189,350,354,8,linear(36,189,368,541,'#fff9df','#e3d2a8','#fff3cb'),'#ba966a');
 let q=rng(310);for(let k=0;k<145;k++){let x=47+q()*308,y=200+q()*330;line([[x,y],[x+q()*10,y+1]],'#83542122',.78)}
 if(!finish){c.setLineDash([4,6]);line(stroke,'#7653307f',2.6);c.setLineDash([])}
 for(let i=1;i<trace.length;i++){
  let a=trace[i-1],b=trace[i];if(dist(a,b)>80)continue;
  line([a,b],'#201f2180',b[2]*13);line([a,b],'#141311',b[2]*9)
 }
 if(held){let x=held.x,y=held.y;c.save();c.translate(x,y);c.rotate(.48);img(I.brush,0,-101,219);c.restore()}
}
function draw(){
 bg();tint(0,0,W,H,'#180f0b21');
 let title={pound:'点亮圈，把墨团捶匀',press:'按住木模，指针到金区松手',gold:'向下描金，让龙纹亮起来',pick:'捏住杂毫，向上抽出',comb:'沿毫毛向下梳理',tie:'从左往右绕线结头',grind:'拖住墨锭，沿砚池绕圈',write:'从左往右运笔，沿曲线试锋',done:'笔墨落成'}[task];
 let rem={pound:'换个位置，墨团会越捶越实',press:'在金色区松手，稳稳压出墨形',gold:'从亮圈向下拖到小金点',pick:'深色的长杂毛需要挑出来',comb:'按住小梳子，往下梳到末端',tie:'将红线拉到对面的亮点',grind:'转动一圈，砚池里墨色就浓一层',write:'跟着亮点走，运笔越快，笔画越细',done:'一道工序，留下一件文房雅器'}[task];
 let info=task==='grind'?round(juice*100)+'%':task==='write'?round(100*rich)+'%':finish?'完成':(rounds+' / '+need);
 edge(title,names[task]+'　·　'+info+'　　工序 '+min(stepNo+1,queue.length)+' / '+queue.length,shout?msg:rem);
 if(['pound','gold','press'].includes(task))print();
 else if(['pick','comb','tie'].includes(task))hairs();
 else if(task==='grind'){
  img(I.stone,210,370,392);
  oval(210,370,124,109,'rgba(3,3,7,'+(.16+.66*juice)+')');
  c.save();c.setLineDash([4,7]);oval(210,370,81,69,null,'#fff1bfaa',2);c.restore();
  let [x,y]=tip();arc(x,y,22,t,t+P,'#ffffff55',1);img(I.stick,x+21,y-70,160,160,.31);arrow(210,301,P,.84);
  B(80,609,260,11,5,'#1d1214','#9d734d');B(80,609,260*juice,11,5,gold)
 }else if(task==='write'||finish&&stroke.length)markPaper();
 else{img(I.stone,190,385,343);img(I.stick,270,373,311,311,.44);img(I.brush,129,367,401,401,-.32)}
 if(!finish){
  let p=tip(),g=goal();
  if(task!=='press'&&task!=='grind'&&task!=='pound'){
   let d=dist(p,g);if(task!=='write'){c.setLineDash([5,6]);line([p,g],'#361912bd',4);line([p,g],gold,2.8);c.setLineDash([])}
   if(d>58)arrow((p[0]+g[0])/2,(p[1]+g[1])/2,atan2(g[1]-p[1],g[0]-p[0]),.7);
   D(...g,6,'#9b6326',paper,1.7)
  }
  ring(...p,task==='pound'?23:15,t);
  if(!['press','grind'].includes(task))chip(210,619,202,'下一步 · '+(names[queue[stepNo+1]]||'收工'))
 }else chip(210,618,162,'文房落成',true)
}
return {reset,input,step,draw,isActive:()=>!!held||stepNo>0||rounds>0,inspect:()=>({n,rank,task,rounds,need,tip:tip(),goal:goal(),depth,stepNo,held:!!held,bad,juice,angle,finish,combo:queue.slice(),trace:trace.length})}
}