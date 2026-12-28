export const art={"items":"detail/assets/items.png","riders":"detail/assets/riders.png"};
export const sounds={"box":"detail/assets/box.mp3","bump":"detail/assets/bump.mp3","clear":"detail/assets/clear.mp3","free":"detail/assets/free.mp3","grip":"detail/assets/grip.mp3","leash":"detail/assets/leash.mp3","lose":"detail/assets/lose.mp3","rush":"detail/assets/rush.mp3","shut":"detail/assets/shut.mp3","snag":"detail/assets/snag.mp3","start":"detail/assets/start.mp3","strap":"detail/assets/strap.mp3","tap":"detail/assets/tap.mp3","tick":"detail/assets/tick.mp3","win":"detail/assets/win.mp3","woof":"detail/assets/woof.mp3"};
export function create(host){
const root={};const {canvas,ctx,W,H,dpr,images}=host;
/* Five rows back to front. The five route digits describe one intended way
   through the crowd. Alternate routes are allowed. Each prop is authored. */
(function(root){
'use strict';
const chapters=[
 ['上班早高峰','按住橙色背包，穿过人群，拖到发光的门外。'],
 ['伞先生请让让','肩带挂上伞柄了？顺着箭头往回拖一点。'],
 ['外卖先到了','顶一下绿色外卖箱，箱子会往箭头方向滑。'],
 ['瑜伽课迟到','等瑜伽垫转开再过。松开手也能让包停住。'],
 ['小狗借个道','靠近小狗，松开手半秒。等主人把牵引绳收回。'],
 ['还有人要下','喊“我也下”的乘客会冲向门口，先让一让。']
].map(([name,hint],i)=>({name,hint,i}));
const raw=[
 ['包呢？',18,'33333','#.@.# .#..# #...s #..#. .#..#','拖住橙色背包，从亮着的门出去。'],
 ['靠边一点',17,'22244','.@s.# #.##. #.s## #...# .##.#','绕过箱子，走右边的门。'],
 ['逆向通勤',17,'44222','.#.@# s##.# #...# ..##. #..s#','前排有空位，往左拐。'],
 ['借过借过',16,'22443','s@..# #...# #...# .##.. .s..#','背包能拐弯，别着急。'],
 ['进来容易',17,'53331','#.#.@ #s... .#.#. ##.s# ...#.','在门口再往左拐。'],
 ['最后一班',16,'14332','@.#s. ....# #s..# ##..# #..#.','拐弯时先把包带到空位。'],
 ['伞柄打招呼',20,'33333','#.@.# .h.## ##..s ##.#. .#..#','肩带一旦挂住，往回拖一点。'],
 ['右边有勾',20,'22244','#@..# #.H.# #.s## #...# ..#.#','留意金色弯钩。'],
 ['回头是岸',20,'44422','.#.@# s##.H #s#.. #...# #..##','先回拉解开，再从左门走。'],
 ['左右为难',21,'23334','s@..# #..#. .h.#s ##.H. .#..#','两把伞，别把肩带绷得太紧。'],
 ['伞下绕行',20,'52223','#.#.@ #.... #.H## s..## #..#.','回拉后可以继续往前。'],
 ['下雨了吗',21,'32243','.#@.# #..s# h.#.. #...# #...H','从窄缝里转个弯。'],
 ['外卖到了',19,'33333','s.@.# #..## #.b.# ##..s .#..#','轻轻顶一下绿色外卖箱。'],
 ['鲜奶别洒',18,'24442','.@#.# #...# ##s.. #..B# #...#','箱子会沿白箭头滑开。'],
 ['先送哪家',19,'44433','.#s@# ###b. .##.H #...# #s..#','推开外卖箱，再躲开伞柄。'],
 ['两单顺路',21,'22224','s@..# #b..# #.s## #b.## #...#','给箱子留点空位。'],
 ['面要坨了',19,'13334','@.s## ...#. #.b.# .h.## .#..#','追上外卖，别勾着伞。'],
 ['全楼拼单',21,'52224','..#s@ #.... h..## #b..# #...#','挂住就回拉，箱子轻轻碰。'],
 ['瑜伽第一式',21,'33333','s.@.# ##..# #m.#. .#..# #..s#','等紫色瑜伽垫转开再走。'],
 ['再等一拍',21,'22244','.@.#s #.M## #.##. #...# #.s..','瑜伽垫会来回转。'],
 ['伸个懒腰',21,'14443','@.#s. ....# #sm.. .##.H .#..#','垫子抬起，趁现在！'],
 ['左右摇摆',23,'44333','.#.@# ##m.# #...# .#.M# #..s.','别挤，等两边都转开。'],
 ['教练点名',22,'33322','s#@.# ##b.# ##.M# #..## h.#s#','先推外卖，再等空档。'],
 ['最后一节课',22,'42223','.#.@# #...# m.##. ..H#s #..##','伞和垫子都别落下。'],
 ['谁家小狗',22,'33333','s.@.# #..## #d.## .#..s #...#','靠近小狗，松手半秒，等它回去。'],
 ['别追我呀',22,'44433','.#s@# ##..D .##.# #...# .#..s','看见“汪”就松手半秒。'],
 ['握手再走',22,'22224','.@#.# d..s# #...# #.H## #...#','先让小狗回去，再看金色弯钩。'],
 ['外卖很香',21,'53332','##..@ #.... #.b.# #d.## #..s#','闻到外卖，小狗也急着下楼。'],
 ['遛弯搭子',23,'14333','@.#s. ....# #...D #..D# #..##','两只小狗都想打个招呼。'],
 ['牵绳慢行',23,'43332','.s.@# #...# #d.## .#.M# #..s#','等狗绳收好，再等瑜伽垫转开。'],
 ['我也要下',21,'33333','#.@.# #..s# .h.#. #..## #a..#','听到有人喊，给门口留点空。'],
 ['抢先一步',21,'24444','.@#.# #...# #.m.. .##.. #s..a','把门口让给急着下楼的乘客。'],
 ['外卖别跑',22,'42222','#..@s #...# #b.## #.D.. #.as#','外卖箱、狗绳，还有个急性子。'],
 ['今天都迟到',23,'13333','@.##. ...s# #m..# ##.H. .a.##','伞柄挂住就先往回收。'],
 ['地下一层',23,'53333','##..@ .#... ##.D. #.b.# .#.a#','停一下等小狗，再把箱子推开。'],
 ['全员下楼',26,'33333','s.@.# #.b.# #d.#. .#.M# .a.H#','推箱、等狗、避开垫子和伞，再让人。']
];
const X=k=>68+(k-1)*71,Y=r=>59+r*77;
const kinds={h:'hook',b:'box',d:'leash',m:'mat',a:'rush',s:'case','#':'person'};
const riders=[[0,3,2,0,1],[1,2,0,1,3],[3,0,1,2,0],[2,1,3,0,2],[0,3,2,1,0]];
const levels=raw.map(([name,seconds,route,rows,hint],i)=>{
 const path=[...route].map((n,r)=>({x:X(+n),y:Y(r)}));
 const exit=path[4].x;
 path.push({x:exit,y:472});
 const chapter=Math.floor(i/6),map=rows.split(' '),items=[];
 map.forEach((row,r)=>[...row].forEach((ch,q)=>{
  if(ch==='.'||ch==='@')return;
  const kind=kinds[ch.toLowerCase()],dir=kind==='rush'?Math.sign(exit-X(q+1)):ch===ch.toLowerCase()?1:-1;
  const skin=kind==='mat'?1:kind==='rush'?2:kind==='leash'?3:kind==='hook'?0:(riders[r][q]+i)%4;
  items.push({id:items.length,x:X(q+1),y:Y(r),r,q,kind,dir,skin});
 }));
 return {id:i+1,name,chapter,seconds,route,rows,hint,path,exit,items};
});
root.BagBook={levels,chapters,X,Y};
})(root);

;
/* All motion is in cabin coordinates. Bag and bystanders use 120 Hz steps.
   The strap is a Verlet chain with two moving buckles and optional hook pin. */
(function(root){
'use strict';
const {sin,cos,PI,hypot}=Math,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(x,b));
const N=16,h=1/120,curve=x=>{x=clamp(x);return x*x*(3-2*x)};
const kinematics=Array.from({length:N+1},(_,i)=>{
 const u=PI*i/N;return {x:-20*cos(u),y:-8-48*sin(u)};
});
const lengths=kinematics.map((v,i)=>i?hypot(v.x-kinematics[i-1].x,v.y-kinematics[i-1].y)*1.025:0);
function create(send=()=>{}){
 const s={};
 let accumulator=0;
 function say(message,span=1.1){s.note=message;s.noteFor=span}
 function reset(level=1){
  const L=root.BagBook.levels[clamp(Math.floor(Number(level)||1),1,36)-1];
  const {x,y}=L.path[0];
  const items=L.items.map(o=>({...o,baseX:o.x,baseY:o.y,spent:false,pop:0,clock:-1,
   quiet:0,walk:0,squish:0,tilt:0,ex:o.x+o.dir*60,ey:o.y,
   hookX:o.x+o.dir*53,hookY:o.y+4}));
  const strap=kinematics.map(v=>({x:x+v.x,y:y+v.y,px:x+v.x,py:y+v.y}));
  Object.assign(s,{level:L.id,L,x,y,items,strap,tx:x,ty:y,down:false,phase:'ready',t:0,pt:0,elapsed:0,
   vx:0,vy:0,roll:0,speed:0,remaining:L.seconds,impact:0,snag:null,hooks:0,
   escaped:0,stars:0,note:'',noteFor:0,score:0,alarm:4,gate:0,lastHit:-1,
   grounded:0,trace:[],particles:[],hints:0});
  accumulator=0;people(0);
 }
 function phase(k){s.phase=k;s.pt=0}
 function press(x,y){
  if(s.down||!['ready','play'].includes(s.phase)||!Number.isFinite(x+y))return false;
  if(hypot(x-s.x,y-s.y)>79&&!s.snag){say('按住橙色背包再拖',1.3);send('bump',.3);return false}
  if(s.phase==='ready'){phase('play');send('start')}
  s.down=true;s.tx=x;s.ty=y;
  if(s.snag)s.snag.back=0;
  send('grip');return true;
 }
 function move(x,y){
  if(!s.down||!Number.isFinite(x+y))return;
  if(s.snag){
   const a=s.snag;
   a.back=clamp(a.back+(s.tx-x)*a.dx+(s.ty-y)*a.dy,0,76);
  }
  s.tx=x;s.ty=y;
 }
 function lift(){s.down=false;s.tx=s.x;s.ty=s.y}
 function interrupt(){lift();s.vx=s.vy=0}
 function effect(q,color,n=7){
  for(let i=0;i<n;i++){
   const t=i*PI*2/n,T=48+(i*61)%136;
   s.particles.push({x:q.x,y:q.y,vx:cos(t)*T,vy:sin(t)*T-26,u:0,c:color});
  }
 }
 function people(dt){
  for(const q of s.items){
   q.pop=Math.max(0,q.pop-dt*2.5);
   q.squish=Math.max(0,q.squish-dt*4.4);
   if(q.clock>=0)q.clock+=dt;
   if(q.kind==='box'&&q.clock>=0){
    q.x=q.baseX+q.dir*71*curve(q.clock/.32);
    q.tilt=q.dir*.12*sin(PI*clamp(q.clock/.32));
   }else if(q.kind==='mat'){
    const a=curve(.5-.5*cos(s.t*2.24+q.id*.64))*1.55;
    q.tilt=a;q.ex=q.x+q.dir*cos(a)*76;q.ey=q.y-sin(a)*65;
   }else if(q.kind==='leash'){
    const near=Math.abs(s.x-q.ex)<59&&hypot(s.x-q.ex,s.y-q.ey)<104;
    q.near=near&&q.clock<0;
    if(q.clock<0&&s.phase==='play'){
     if(near&&!q.barked){q.barked=true;q.pop=1;send('woof')}
     q.quiet=near&&!s.down&&s.speed<53?q.quiet+dt:Math.max(0,q.quiet-dt*.8);
     if(q.quiet>.423){q.clock=0;send('leash');say('谢谢让路！',.7)}
    }
    const u=curve(q.clock/.325);
    q.ex=q.x+q.dir*(72-58*u+3*sin(s.t*4)*(1-u));
    q.ey=q.y+4+18*u+4*sin(s.t*4.2)*(1-u);
   }else if(q.kind==='rush'){
    if(q.clock<0&&s.phase==='play'&&s.y>q.baseY-154){
     q.clock=0;send('rush');say('等他先下！',1.25);
    }
    q.walk=curve((q.clock-.42)/.47);
    q.x=q.baseX+(s.L.exit-q.baseX)*q.walk;
    q.y=q.baseY+144*curve((q.clock-.81)/.7);
    q.spent=q.clock>1.53;
   }
  }
 }
 function rope(){
  const {x,y,roll,strap:p,snag:a}=s,ct=cos(roll),st=sin(roll);
  const pin=a?a.pin:-1;
  for(let i=0;i<=N;i++){
   const u=p[i],k=kinematics[i];
   const gx=x+k.x*ct-k.y*st,gy=y+k.x*st+k.y*ct;
   const vx=(u.x-u.px)*.934,vy=(u.y-u.py)*.934;
   u.px=u.x;u.py=u.y;
   if(i===pin){u.x=a.x;u.y=a.y}
   else if(i===0||i===N){u.x=gx;u.y=gy}
   else{
    u.x+=vx+(gx-u.x)*.012;
    u.y+=vy+(gy-u.y)*.012-.007;
   }
  }
  for(let pass=0;pass<6;pass++)for(let j=1;j<=N;j++){
   const i=pass%2?N+1-j:j,U=p[i-1],V=p[i],dx=V.x-U.x,dy=V.y-U.y;
   const fixedA=i===1||i-1===pin,fixedB=i===N||i===pin;
   const f=(1-lengths[i]/(hypot(dx,dy)||.01))*(fixedA||fixedB?1:.5);
   if(!fixedA){U.x+=dx*f;U.y+=dy*f}
   if(!fixedB){V.x-=dx*f;V.y-=dy*f}
  }
  if(a||s.phase!=='play'||!s.down)return;
  for(const q of s.items){
   if(q.kind!=='hook'||q.spent||y<q.hookY+14||Math.abs(x-q.hookX)>50)continue;
   for(let i=2;i<N-1;i++){
    if(hypot(p[i].x-q.hookX,p[i].y-q.hookY)>12.6)continue;
    const d=hypot(x-q.hookX,y-q.hookY);
    s.snag={q,x:q.hookX,y:q.hookY,pin:i,dx:(x-q.hookX)/d,dy:(y-q.hookY)/d,
     limit:Math.max(d+17,41),peak:d,back:0,time:0,taut:0};
    s.hooks++;q.pop=1;send('snag');effect({x:q.hookX,y:q.hookY},'#ffad38');return;
   }
  }
 }
 function tension(){
  const a=s.snag;if(!a)return;
  a.time+=h*.5;
  const x=s.x-a.x,y=s.y-a.y,d=hypot(x,y)||.1;
  a.peak=Math.max(a.peak,Math.min(a.limit,d));a.taut=clamp((d-a.limit+12)/12);
  if(a.time>.057&&s.down&&(a.back>28||d<a.peak-16)){
   a.q.spent=true;a.q.clock=0;a.q.pop=1;
   s.snag=null;s.escaped++;say('解开了，继续走！',.9);
   effect(a,'#afffe7');send('free');return;
  }
  if(d>a.limit){
   s.x=a.x+x*a.limit/d;s.y=a.y+y*a.limit/d;
   const v=Math.max(0,(s.vx*x+s.vy*y)/d);
   s.vx-=v*x/d;s.vy-=v*y/d;
  }
 }
 function bump(q,x,y,r,active=true){
  const dx=s.x-x,dy=s.y-y,dd=dx*dx+dy*dy;
  if(dd>=r*r)return false;
  const d=Math.sqrt(dd)||.001,nx=dx/d,ny=dd?dy/d:-1;
  s.x+=nx*(r-d);s.y+=ny*(r-d);
  const impact=s.vx*nx+s.vy*ny;
  if(impact<0){s.vx-=nx*impact*1.09;s.vy-=ny*impact*1.09}
  if(active&&impact< -91&&s.t-s.lastHit>.174){
   s.lastHit=s.t;s.impact=clamp(-impact/450);q.squish=s.impact;q.pop=.85;send('bump',s.impact);
  }
  return true;
 }
 function rail(q,r){
  const u=q.ex-q.x,v=q.ey-q.y;
  const k=clamp(((s.x-q.x)*u+(s.y-q.y)*v)/(u*u+v*v||.001));
  bump(q,q.x+u*k,q.y+v*k,r);
 }
 function collide(){
  for(const q of s.items){
   if(q.kind==='rush'&&q.spent)continue;
   const radius=q.kind==='case'||q.kind==='box'?51:q.kind==='rush'?48:49;
   const contact=bump(q,q.x,q.y,radius);
   if(contact&&q.kind==='box'&&q.clock<0&&s.down){
    if(hypot(s.tx-s.x,s.ty-s.y)>134){say('靠近箱子，轻轻推',.42);continue}
    q.clock=0;send('box');effect(q,'#ffeac2',5);say('外卖借过！',.65);
   }
   if(q.kind==='mat')rail(q,33);
   if(q.kind==='leash'&&q.clock<.25){rail(q,23);bump(q,q.ex,q.ey,39)}
  }
  if(s.x<53||s.x>367){s.vx=0;s.x=clamp(s.x,53,367)}
  if(s.y<36){s.vy=0;s.y=36}
  const center=s.L.exit;
  if(s.y>395){
   if(Math.abs(s.x-center)>33||s.snag||s.items.some(q=>q.kind==='rush'&&!q.spent)){s.y=395;s.vy=Math.min(0,s.vy)}
   else s.x=clamp(s.x,center-31,center+31);
  }
 }
 function play(){
  s.elapsed+=h;s.remaining=Math.max(0,s.L.seconds-s.elapsed);
  if(s.remaining<s.alarm){s.alarm--;send('tick')}
  if(!s.remaining){interrupt();phase('closing');send('shut');return}
  if(s.down){
   const dx=s.tx-s.x,dy=s.ty-s.y,d=hypot(dx,dy)||1;
   const max=clamp(384/d,0,18),t=.202;
   s.vx+=(dx*max-s.vx)*t;s.vy+=(dy*max-s.vy)*t;
  }else{s.vx*=.716;s.vy*=.716}
  const ox=s.x,oy=s.y;
  s.x+=s.vx*h;s.y+=s.vy*h;
  tension();collide();if(s.snag){tension();collide()}
  s.speed=hypot(s.x-ox,s.y-oy)/h;
  if(s.speed>45&&s.t-s.grounded>.04){
   s.grounded=s.t;s.trace.push({x:s.x,y:s.y,u:0});if(s.trace.length>12)s.trace.shift();
  }
  if(!s.snag&&s.y>=449){
   interrupt();s.score=Math.max(1,Math.round(s.remaining*1000));
   const left=s.remaining/s.L.seconds;
   s.stars=left>=.52?3:left>=.24?2:1;
   phase('leaving');send('clear',s.stars);
   effect(s,'#fff190',14);
  }
 }
 function advance(){
  s.t+=h;s.pt+=h;s.noteFor=Math.max(0,s.noteFor-h);s.impact=Math.max(0,s.impact-h*4.8);
  people(h);
  if(s.phase==='play')play();
  else if(s.phase==='closing'){
   s.gate=curve(s.pt/.52);
   if(s.pt>.79){phase('lose');send('lose')}
  }else if(s.phase==='leaving'){
   s.y=449+50*curve(s.pt/.49);
   if(s.pt>.51){phase('win');send('win')}
  }
  s.roll+=((s.vx*.00057+s.impact*.114*sin(s.t*50))-s.roll)*.14;
  rope();
  for(const p of s.trace)p.u+=h;
  if(s.trace.length&&s.trace[0].u>.46)s.trace.shift();
  for(const p of s.particles){p.u+=h;p.x+=p.vx*h;p.y+=p.vy*h;p.vy+=h*346}
  if(s.particles.length&&s.particles[0].u>.49)s.particles=s.particles.filter(p=>p.u<=.49);
 }
 function tick(t){
  accumulator+=Math.max(0,Math.min(.117,t||0));
  while(accumulator>=h-1e-8){advance();accumulator-=h}
 }
 reset();return {s,reset,press,move,lift,interrupt,tick};
}
root.BagGame={create};
})(root);

;
/* Top-down miniature cabin. Sprites are separate transparent collectibles.
   The lift, doors, cast shadows, rolled mats, hooks, strap and leash are live. */
(function(root){
'use strict';
const {PI,sin,cos,abs,atan2}=Math,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const palette=[
 ['#397d89','#184355','#0c263d','#e4f1d9','#acd8ca','#73a99e'],
 ['#645699','#383369','#21203e','#f0e5fc','#d6c5ea','#afa4cb'],
 ['#9b5945','#673844','#391f36','#fff2c6','#ffe1a1','#dcac73'],
 ['#307b73','#165157','#153046','#e0f7ee','#b3e0d9','#74b5ba'],
 ['#4b7395','#244565','#1d244a','#fff3da','#f6d6bb','#d7a88c'],
 ['#9f5262','#603247','#321d3b','#f9e9ee','#e4c4ca','#c08997']
];
function kit(c){
 function colors(g,a){a.forEach((color,j)=>g.addColorStop(j/(a.length-1),color));return g}
 function grad(x,y,X,Y,...a){return colors(c.createLinearGradient(x,y,X,Y),a)}
 function glow(x,y,r,...a){return colors(c.createRadialGradient(x,y,.01,x,y,r),a)}
 function paint(fill,stroke,w=1){
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
 }
 function rect(x,y,w,h,r,fill,stroke,l){
  c.beginPath();
  if(c.roundRect)c.roundRect(x,y,w,h,r);
  else{
   c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);
   c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();
  }
  paint(fill,stroke,l);
 }
 function oval(x,y,w,h,fill,stroke,l,a=0){
  c.beginPath();c.ellipse(x,y,w,h,a,0,PI*2);paint(fill,stroke,l);
 }
 function poly(p,fill,stroke,l){
  c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();paint(fill,stroke,l);
 }
 function line(color,w,...p){
  c.beginPath();c.moveTo(p[0],p[1]);
  if(p.length===4)c.lineTo(p[2],p[3]);
  else if(p.length===6)c.quadraticCurveTo(p[2],p[3],p[4],p[5]);
  else c.bezierCurveTo(...p.slice(2));
  paint(null,color,w);
 }
 function label(t,x,y,font,color,align='center'){
  c.font=font.replace(/"PingFang SC".*$/,host.sans);c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;c.fillText(t,x,y);
 }
 return {grad,glow,rect,oval,poly,line,paint,label};
}
function create(canvas,files){
 const c=canvas,plate=document.createElement('canvas');
 const {grad,glow,rect,oval,poly,line,paint,label}=kit(c);
 const images=files;
 let H=850,top=210,z=1,dpr=1,last=-1;
 const brass=['#a96837','#ffd780','#fffcd7','#e3aa56','#8c472b'];
 function resize(h,d){
  H=h;z=clamp((H-235)/500,.887,1);top=(H-500*z)*.588+17;dpr=d;
  plate.width=Math.round(420*dpr);plate.height=Math.round(H*dpr);
  c.setTransform(dpr,0,0,dpr,0,0);c.lineCap=c.lineJoin='round';last=-1;
 }
 function scene(s){
  if(last===s.level)return;
  last=s.level;
  const q=plate.getContext('2d'),{grad,glow,rect,oval,line,poly,label}=kit(q);
  q.setTransform(dpr,0,0,dpr,0,0);q.lineCap=q.lineJoin='round';
  let state=8241;
  const rand=()=>{state=(state*1664525+1013904223)>>>0;return state/4294967296};
  const col=palette[s.L.chapter],rug=grad(0,0,0,H,col[0],col[1],col[2]);
  rect(0,0,420,H,0,rug);
  for(let i=0;i<5;i++){
   rect(8+i*7,-15,404-i*14,H+53,12,'#07172906',i%2?'#fff0aa36':'#1a182f3f',1);
  }
  for(let i=0;i<1500;i++){
   const x=rand()*420,y=rand()*H;
   if(y>top&&y<top+420)continue;
   oval(x,y,rand()*.85+.13,.53,'#ffecc81a');
  }
  for(const sign of [-1,1]){
   q.save();q.translate(210,top-25*z);q.scale(sign,1);
   for(let i=0;i<3;i++){
    line('#ffdb933d',1.15,65,-5,153,-33-i*6,162,-58-i*6,187,-top);
    line('#ffe2a43b',.78,70,-1,167,-37-i*6,176,-34-i*6,195,-top);
   }
   q.restore();
  }
  q.save();q.translate(210*(1-z),top);q.scale(z,z);
  const exit=s.L.exit;
  rect(exit-70,358,140,112,17,grad(exit-70,0,exit+70,0,'#0c2633','#183344','#0b222e'),'#102433',5);
  rect(exit-62,361,124,102,14,grad(0,361,0,464,'#171e35','#22c996','#098783'),'#75eac2',2);
  rect(9,-17,402,459,24,'#07132377');rect(12,-13,396,456,23,'#10182985');
  rect(10,-28,400,463,25,grad(0,-26,0,425,'#fff0b7','#df9657','#734635','#a8663d','#d6985c'),'#3e2330',3);
  rect(14,-24,392,454,22,grad(13,-22,380,415,'#753d2b','#f8c581','#8d583e','#5f3132'),'#ffebb2',1.8);
  rect(22,-17,376,432,15,'#654139','#6d3a31',4);
  // Marble cabin floor, laid in staggered tiles.
  q.save();rect(26,-6,368,420,12,grad(4,-8,360,430,col[3],col[4],col[3],col[4]));
  for(let r=0;r<6;r++)for(let j=-1;j<6;j++){
   const X=31+j*89+(r%2)*44.5,Y=-32+r*85;
   const x=Math.max(X,26),y=Math.max(Y,-6),w=Math.min(394,X+89)-x,h=Math.min(414,Y+85)-y;
   if(w<=0||h<=0){rand();continue}
   rect(x,y,w,h,0,rand()>.5?'#2b1e3006':'#fffee317','#57343825',1);
   line('#fffdeb6a',1.18,x+1,y+1,x+1,y+h-1);
   line('#fffdeb87',1.18,x+1,y+1,x+w-1,y+1);
  }
  for(let i=0;i<1560;i++){
   const x=26+rand()*366,y=rand()*416,r=rand()**3*1.6+.25;
   oval(x,y,r,r*.72,i%4?'#76605624':'#fffef696',null,1,rand()*PI);
  }
  poly([35,-10,128,-10,288,410,226,410],'#fffef024');
  poly([275,-10,303,-10,390,334,390,378],'#fffefd1e');
  rect(24,-4,372,422,0,grad(0,0,0,51,'#38213470','#3f212917','#3d203100'));
  rect(24,-4,36,422,0,grad(24,0,60,0,'#47253f5b','#45213200'));
  rect(361,-4,33,422,0,grad(394,0,361,0,'#47253f60','#48273300'));
  rect(39,14,342,384,16,null,'#75443240',1.4);
  rect(42,17,336,378,14,null,'#ffffed9f',1.3);
  q.restore();
  // Golden guard rails and steel corners.
  for(const sign of [-1,1]){
   q.save();q.translate(sign===1?0:420,0);q.scale(sign,1);
   rect(12,-3,19,416,8,grad(12,0,31,0,...brass),'#663730',1.5);
   rect(18,15,9,353,4.5,grad(18,0,27,0,'#8d4633','#ffdc9f','#fdfff5','#b56e48'));
   for(const y of [3,71,354,391]){
    oval(21,y,6,6,grad(14,y-4,27,y+4,'#834636','#ffd4a1','#fff5d2','#7e452b'),'#734934');
    line('#663327',1.5,18.3,y+1.4,23.7,y-1.4);
   }
   for(let i=0;i<5;i++){
    const y=122+i*26;
    rect(14,y,14,21,5,grad(14,y,24,y+18,'#e5a962','#ac5a29'),'#734131',.6);
    oval(21,y+10,4,5,i===s.level%5?'#fffc9d':'#724444','#fff7c7',1);
   }
   q.restore();
  }
  rect(13,-24,394,27,13,grad(0,-25,0,3,...brass),'#774134',1.2);
  rect(28,-18,364,13,6.5,grad(0,-18,0,-6,'#76412b','#b36c39','#82442a'));
  for(let k=0;k<2;k++){
   const x=43+k*215;
   rect(x,-15,119,6.5,3.2,'#fff7be','#fdd879',1.2);
   rect(x,-14,119,3,1.5,'#fffde8');
  }
  for(let j=0;j<9;j++)line('#321c27',2.5,189+5*j,-15,189+5*j,-9);
  // Threshold and protective yellow-black markings.
  for(const sign of [-1,1]){
   const left=sign<0?14:exit+54,right=sign<0?exit-54:406;
   if(right<=left)continue;
   rect(left,400,right-left,37,8,grad(0,399,0,439,'#fbe2a2','#986445','#703d36','#9a5b44'),'#421f2a',2);
   rect(left+3,406,right-left-6,9,2,'#422e37');
   q.save();
   for(let x=left+4;x<=right-17;x+=17)poly([x,415,x+6,406,x+14,406,x+8,415],'#ffc451');
   q.restore();
   line('#fdd185',2,left+6,423,right-5,423);
   line('#5a332c',2,left+7,427,right-6,427);
  }
  rect(exit-54,399,108,44,3,grad(0,400,0,443,'#20363e','#45d699','#0d896c'));
  for(let j=0;j<3;j++)line('#ceffd375',.9,exit-53,404+j*4,exit+53,404+j*4);
  rect(exit-59,396,8,44,4,grad(exit-59,0,exit-51,0,...brass),'#71372b',1);
  rect(exit+51,396,8,44,4,grad(exit+51,0,exit+59,0,...brass),'#71372b',1);
  q.restore();
 }
 function sprite(sheet,no,x,y,w,h=w,rotate=0){
  const im=images[sheet];
  
  const a=im.width/2,b=im.height/2;
  c.save();c.translate(x,y);c.rotate(rotate);
  c.drawImage(im,no%2*a+3,Math.floor(no/2)*b+3,a-6,b-6,-w/2,-h/2,w,h);
  c.restore();
 }
 function shade(x,y,w,h){
  c.save();c.translate(x+2,y+4);c.scale(1,h/w);
  oval(0,0,w,w,glow(0,0,w,'#40203c90','#3e232d65','#33283c00'));
  c.restore();
 }
 function arrow(x,y,angle,r,fill='#ffeba7',stroke='#55303a'){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(r,r);
  poly([0,1,.92,.03,.43,.03,.43,-.9,-.43,-.9,-.43,.03,-.92,.03],fill,stroke,.16);
  c.restore();
 }
 function bubble(t,x,y,color='#472e3d',fill='#fff3cf'){
  const w=t.length*15+19;
  x=clamp(x,w*.5+6,414-w*.5);y=Math.max(-16,y);
  poly([x-5,y+10,x,y+19,x+6,y+10],fill,color,1.45);
  rect(x-w/2,y-13,w,25,11,fill,color,1.55);
  label(t,x,y,'800 14px "PingFang SC","Microsoft YaHei",sans-serif',color);
 }
 function threshold(s){
  const x=s.L.exit,u=s.t;
  const hot=s.remaining<3.5&&s.phase==='play';
  for(let i=0;i<3;i++){
   const y=411+i*14+4*sin(u*4-i*.55);
   c.save();c.globalAlpha=.7+.29*sin(u*6-i*.65);
   poly([x-18,y-2,x,y+6,x+18,y-2,x+18,y+4,x,y+12,x-18,y+4],hot?'#ffd98d':'#ecffe0');
   c.restore();
  }
  for(const side of [-1,1]){
   const X=x+side*54;
   oval(X,416,18,25,glow(X,416,21,hot?'#ff684abf':'#6dffb2bf','#f7ffa600'));
   rect(X-2,401,4,31,2,hot?'#ff684a':'#f6ffbc');
  }
 }
 function closed(s){
  const x=s.L.exit;
  for(const i of [-1,1]){
   c.save();c.translate(x,0);c.scale(i,1);
   const f=56*(1-s.gate);
   rect(f,395,56-f+2,48,2,grad(0,395,0,443,...brass),'#633b37',1.34);
   line('#542e31',1.8,f+3,399,f+3,440);c.restore();
  }
 }
 function segment(nodes,color,w,y=0){
  c.beginPath();c.moveTo(nodes[0].x,nodes[0].y+y);
  for(let i=1;i<nodes.length-1;i++){
   const a=nodes[i],b=nodes[i+1];c.quadraticCurveTo(a.x,a.y+y,(a.x+b.x)*.5,(a.y+b.y)*.5+y);
  }
  c.lineTo(nodes[nodes.length-1].x,nodes[nodes.length-1].y+y);paint(null,color,w);
 }
 function bag(s){
  const {x,y,roll}=s,p=s.strap,a=s.snag;
  const idle=!s.down&&s.phase==='ready';
  const u=sin(s.t*4.8);
  if(idle){
   oval(x,y,58,58,glow(x,y,58,'#fff2ba','#ffce4990','#ffbf2900'));
   oval(x,y,40+2*u,40+2*u,null,'#fffce0ee',2.8);
  }
  shade(x,y+16,42,23);
  segment(p,'#61342463',9,3);
  segment(p,'#5e2d30',8.5);
  segment(p,a?'#ff6e4a':'#c95423',5.8);
  segment(p,'#ffbb72',1.7,-1.45);
  c.save();c.setLineDash([2.3,3]);segment(p,'#ffe296',.88,.8);c.restore();
  c.save();c.translate(x,y);c.rotate(roll);
  for(const i of [-1,1]){
   rect(17*i-4,-23,9,25,4,grad(0,-23,0,2,'#903024','#ff9d33','#a52f17'),'#6b3237',1);
  }
  const lift=idle?2+u*1.35:s.down?3:0;
  sprite(1,0,0,-1-lift,78,77,0);
  if(s.down){
   oval(-26,-18,6,4,'#fffddd6a',null,1,-1.25);
   oval(1,-28,18,2.1,'#fff4b855');
  }
  c.restore();
  if(a){
   const pulse=sin(s.t*8),cx=x-a.dx*(54+3*pulse),cy=y-a.dy*(54+3*pulse);
   const ad=atan2(a.dx,-a.dy);
   oval(a.x,a.y,15+2*pulse,15+2*pulse,null,'#ffeab6',2.5);
   arrow(cx,cy,ad,18,'#fffd8c','#8d3226');
   bubble('回拉！',x+48,y-43,'#8b2827','#fff2ba');
  }
 }
 function hook(s,q,front){
  const side=q.dir,spent=q.spent?clamp(q.clock*4):0;
  c.save();c.translate(q.x,q.y);c.scale(side,1);
  c.translate(20,1);c.rotate(-spent*1.61);
  if(!front){
   line('#6e3f36',6,3,37,26,12);
   poly([-5,42,3,13,26,4,35,11,17,34],grad(0,14,17,36,'#e63c42','#ff8268','#b11e3a'),'#93223d',1.5);
   line('#ffd3a2',1.3,-1,36,22,8);
   line('#7f2729',4,9,15,19,27);
   line('#ffbd84',2,9,14,19,26);
  }
  if(front){
   const active=s.snag&&s.snag.q===q;
   if(!spent)oval(33,3,25,25,glow(33,3,25,active?'#ff493ce1':'#fffeb9c2','#fff28200'));
   for(const [color,width] of [['#642834',9],['#f5982b',6.45],['#ffe897',3.4],['#fffadc',1.4]]){
    c.beginPath();c.moveTo(20,18);c.lineTo(33,-1);c.bezierCurveTo(40,-15,57,0,40,8);paint(null,color,width);
   }
   oval(40,8,3.44,3.4,'#fff0b4','#74402b',1);
  }
  c.restore();
 }
 function mat(q){
  c.save();c.translate(q.x,q.y);c.scale(q.dir,.89);c.rotate(-q.tilt);
  rect(17,-6,62,22,10,'#35274854');
  rect(16,-11,60,22,9,grad(0,-11,0,11,'#794aab','#f7cbff','#ae74e8','#673993'),'#57324c',1.52);
  for(const x of [21,51]){
   rect(x,-11,6,22,2,grad(x,-11,x,11,'#5e466e','#bab5e8','#52475e'),'#40263e');
   rect(x+1,-4,4,7,1,'#ffed9d');
  }
  oval(75,0,7.9,11.2,'#b388dc','#67357d',1.4);
  oval(76,0,5.6,8.2,'#653995','#f6c6ff',1.9);
  oval(77,0,2,4,'#ddb2ff');
  c.restore();
 }
 function leash(s,q){
  const safe=q.clock>=0,wiggle=sin(s.t*4.4);
  const nodes=[];
  for(let i=0;i<=9;i++){
   const a=i/9;nodes.push({x:q.x+(1-a)*q.dir*18+(q.ex-q.x)*a,y:q.y+(1-a)*12+(q.ey-q.y)*a+sin(a*PI)*(safe?12:8+wiggle*3)});
  }
  segment(nodes,'#612b33',5);segment(nodes,'#eb492f',3);
  shade(q.ex,q.ey+17,26,11);sprite(1,2,q.ex,q.ey-1,52,52,wiggle*.07);
  if(q.near){
   c.beginPath();c.arc(q.ex,q.ey,25,-PI*.5,PI*2*clamp(q.quiet/.423)-PI*.5);paint(null,'#3bb88c',4);
  }
 }
 function passenger(s,q){
  if(q.kind==='rush'&&q.spent)return;
  const t=s.t,box=q.kind==='box',carry=q.kind==='case',rush=q.kind==='rush'&&q.clock>0;
  const pace=rush?abs(sin(t*18))*6:0;
  const bob=(box||carry?0:sin(t*2.8+q.id*2)*1.1)+pace;
  const tilt=box?q.tilt:carry?sin(q.x)*.19:sin(q.id+.2)*.068+q.squish*.093*sin(t*27)+pace*sin(t*13)*.014;
  shade(q.x,q.y+17,40,21);sprite(box||carry?1:0,box?1:carry?3:q.skin,q.x,q.y-4-bob,box||carry?74:78,box||carry?75:78,tilt);
  if(box&&q.clock<0){
   arrow(q.x+q.dir*16,q.y+14,-q.dir*PI*.5,11,'#fffdd5','#185959');
  }
  if(q.kind==='hook')hook(s,q,false);
  if(q.kind==='leash')leash(s,q);
  if(q.kind==='mat')mat(q);
 }
 function arrival(s){
  const won=s.phase==='win',t=s.t,Y=H*.518;
  const f=clamp(H/700,.91,1.17);
  c.save();c.fillStyle='#1523358c';c.fillRect(0,0,420,H);c.restore();
  c.save();c.translate(210,Y);c.scale(f,f);
  if(won){
   oval(0,0,102,84,glow(0,0,99,'#fffeb4e8','#ffbd4d8d','#ffcf6600'));
   for(let i=0;i<12;i++){
    const a=t*.122+PI*i/6;
    line('#fff8c686',3,cos(a)*62,sin(a)*62,cos(a)*81,sin(a)*81);
   }
   for(let i=0;i<27;i++){
    const x=sin(i*16.14)*154,y=(t*36+i*97)%150-75;
    if(abs(x)>65)oval(x,y,1.7+i%3,3+i%2,['#ffe66e','#89f8db','#ff9068'][i%3],null,1,t*2.9+i);
   }
  }
  c.rotate(won?sin(t*5)*.09:-.22);
  const lift=won?sin(t*5.35)*2.8:0;
  c.translate(0,lift);
  line('#672e29',11,-27,-21,-30,-91,31,-91,27,-21);
  line('#ed8337',7,-27,-21,-30,-91,31,-91,27,-21);
  line('#fff3a4',2,-27,-22,-30,-92,31,-92,27,-22);
  sprite(1,0,0,5,127);
  if(!won)bubble('等下一趟…',72,-31);
  c.restore();
 }
 function draw(s,hints){
  scene(s);host.drawWorld(c,plate,0,0,420,H);
  c.save();c.translate(210*(1-z),top);c.scale(z,z);
  threshold(s);
  if(s.level===1&&s.phase==='ready'||hints){
   c.save();
   const route=s.L.path;
   let dx=route[0].x,dy=route[0].y,offset=(s.t*24)%14;
   function run(x,y){
    const length=Math.hypot(x-dx,y-dy);
    if(length>0){
     const ux=(x-dx)/length,uy=(y-dy)/length;
     for(;offset<length;offset+=14){
      const end=Math.min(offset+3,length);
      c.moveTo(dx+ux*offset,dy+uy*offset);c.lineTo(dx+ux*end,dy+uy*end)
     }
     offset-=length;
    }
    dx=x;dy=y
   }
   c.beginPath();
   for(let i=1;i<5;i++){run(route[i-1].x,route[i].y);run(route[i].x,route[i].y)}
   run(s.L.exit,400);paint(null,'#427f6794',5.75);paint(null,'#fffee1',3.8);c.restore();
   if(s.level===1&&s.phase==='ready'){
    const yy=132+sin(s.t*4)*4;
    arrow(s.x,yy,0,14,'#fff8ae','#71492f');
   }
  }
  for(const p of s.trace){
   const v=clamp(1-p.u/.46);
   oval(p.x,p.y,3*v,3*v,'#ffebb3b8');
  }
  for(const q of s.items)passenger(s,q);
  if(s.phase!=='win'&&s.phase!=='lose')bag(s);
  for(const q of s.items){
   if(q.kind==='hook')hook(s,q,true);
   if(q.kind==='rush'&&q.clock>=0&&q.clock<.98)bubble('我也下！',q.x,q.y-59,'#862d32','#fff5bf');
   if(q.kind==='leash'&&q.near)bubble('汪！',q.ex,q.ey-39,'#733b3e','#fff7c8');
  }
  if(s.gate>0)closed(s);
  for(const p of s.particles){const v=clamp(1-p.u/.49);oval(p.x,p.y,3*v,4*v,p.c,'#fff8d1',.64,p.u*5)}
  c.restore();
  if(s.phase==='win'||s.phase==='lose')arrival(s);
 }
 return {draw,resize,layout:()=>({H,top,z,dpr})};
}
root.BagArt={create};
})(root);

;

 const {levels,chapters}=root.BagBook;
 const paint=root.BagArt.create(ctx,[images.riders,images.items]);
 paint.resize(H,dpr);
 const {top,z}=paint.layout(),upper=top-34*z,foot=(H+top+470*z)/2;
 const highlight='#ffe188',cream='#fff5d5',ink='#391f32';
 const bound=(x,a,b)=>Math.max(a,Math.min(b,x));
 const play=root.BagGame.create((name,value)=>{
  host.fx(name,name==='bump'?.3+.7*value:1);
  if(name==='snag'||name==='shut')host.buzz()
 });
 const s=play.s;
 let finger=null,cursorX=0,cursorY=0,hints=false;
 function stop(){finger=null;play.interrupt();host.loop('strap',0)}
 function caption(t,x,y,size,color,tilt,w,depth){
  ctx.save();ctx.translate(x,y);ctx.rotate(tilt);
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
  ctx.font='900 '+Math.round(size)+'px '+host.font;
  const ratio=Math.min(1,w/Math.max(1,ctx.measureText(t).width));
  ctx.scale(ratio,ratio);
  const d=depth?size*.105:size*.05;
  ctx.strokeStyle=ink;ctx.lineWidth=Math.max(4,size*.18);
  ctx.strokeText(t,0,d);ctx.strokeText(t,0,0);
  ctx.fillStyle=depth?'#e67528':ink;ctx.fillText(t,0,d);
  ctx.fillStyle=color;ctx.fillText(t,0,0);ctx.restore()
 }
 function spark(x,y,r){
  ctx.save();ctx.translate(x,y);ctx.fillStyle=highlight;ctx.beginPath();
  for(let i=0;i<8;i++){
   const a=i*Math.PI*.25,k=i%2?r*.39:r;
   if(i===0)ctx.moveTo(k,0);else ctx.lineTo(k*Math.cos(a),k*Math.sin(a))
  }
  ctx.closePath();ctx.fill();ctx.restore()
 }
 function hud(){
  const phase=s.phase,playing=phase==='play',ready=phase==='ready';
  if(phase==='win'||phase==='lose')return;
  const showTitle=s.level===1&&ready;
  const dog=s.items.find(q=>q.near),rush=s.items.some(q=>q.kind==='rush'&&q.clock>=0&&!q.spent);
  const late=playing&&s.remaining<3.5;
  const room=upper-60,middle=60+room*.5,display=bound(room*.325,21,51);
  if(showTitle&&room<89){
   caption('电梯到了，我的包还没到',210,middle-13,bound(room*.59,25,31),'#ffedaa',-.013,358,true);
  }else if(showTitle){
   const y=middle-display*.57;
   caption('电梯到了',210,y,display*.86,cream,-.045,285,false);
   caption('我的包还没到',210,middle+display*.55,display,'#ffdd65',-.045,358,true);
   spark(210-display*2.51,y+4,display*.195);spark(210+display*2.51,y-5,display*.235)
  }else{
   const d=bound(room*.23,19,40);
   const short=room<93,y=middle+(short?-13:4);
   const cx=short?163:180;
   if(!short)host.text(chapters[s.L.chapter].name+'  ·  第 '+s.level+' 关',210,y-d*.99,15,cream,700,364);
   caption(s.L.name,cx,y,d,cream,-.026,short?207:236,false);
   host.box(304,y-16,83,32,12,'#14273b',late?'#ff8362':'#edc075',1.15);
   const read=(Math.ceil(s.remaining*10)/10).toFixed(1);
   host.text(read+' 秒',345.5,y,16,late?'#ff956f':highlight,850,75);
   const by=y+d*.81;
   host.box(79,by,262,8,4,'#221d34',cream,1);
   const w=258*s.remaining/s.L.seconds;
   if(w>.5)host.box(81,by+2,w,4,Math.min(2,w/2),late?'#ff7356':'#ffca54')
  }
 let title=ready?'拖住小橙包':s.down?'朝门口走！':'继续拖背包',tip=s.L.hint;
 if(showTitle)tip='从下方亮着的门出去，拖动才计时。';
 if(s.noteFor>0)title=s.note;
 if(hints&&!s.down){title='跟着虚线走';tip='从背包开始拖，沿路线穿过人群。'}
 if(late)title='电梯要关门啦！';
 if(rush){title='有人也要下！';tip='给他让个位置，等他出去再走。'}
 if(dog){title=s.down?'松手半秒！':'等小狗回去';tip='收起牵引绳后，再拖动橙色背包。'}
 if(s.snag){title='挂住了，往回拉！';tip='按住背包，顺着黄箭头收回一点。'}
 if(phase==='leaving'){title='包也到了！';tip='还剩 '+s.remaining.toFixed(1)+' 秒。'}
 if(phase==='closing'){title='没赶上！';tip='下一趟电梯马上到。'}

  caption(title,176,foot-13,27,late||s.snag?'#ffad77':highlight,-.012,290,false);
  host.text(tip,176,foot+17,15,cream,700,305);
  host.box(340,foot-29,61,60,19,'#071b2d');
  host.box(340,foot-31,61,60,19,hints?'#ffda77':'#20465a','#f9cf90',1.2);
  const color=hints?'#37252d':cream;
  ctx.save();ctx.strokeStyle=color;ctx.lineJoin='round';ctx.lineCap='round';ctx.lineWidth=2.7;ctx.beginPath();
  ctx.moveTo(359,foot-4);ctx.lineTo(378,foot-4);ctx.bezierCurveTo(385,foot-4,385,foot-12,378,foot-12);
  ctx.lineTo(364,foot-12);ctx.bezierCurveTo(357,foot-12,357,foot-20,364,foot-20);ctx.lineTo(376,foot-20);
  ctx.moveTo(372,foot-24);ctx.lineTo(376,foot-20);ctx.lineTo(372,foot-16);
  ctx.stroke();ctx.restore();
  host.text(hints?'收起':'路线',370.5,foot+12,15,color,800,54)
 }
 return {
  reset(n){stop();play.reset(n);hints=false},
  tick(dt){
   play.tick(dt);
   const drag=s.down&&s.phase==='play'?Math.min(.025,s.speed*.000056):0;
   host.loop('strap',drag*.518,(78+Math.min(135,s.speed*.32))/145)
  },
  draw(){ctx.save();ctx.lineCap=ctx.lineJoin='round';paint.draw(s,hints);hud();ctx.restore()},
  input(type,x,y,key){
   if(type==='cancel'){if(key==null||finger===key)stop();return}
   const u=(x-210)/z+210,v=(y-top)/z;
   if(type==='down'){
    if(finger!==null)return;
    if(x>=333&&x<=412&&Math.abs(y-foot)<=37){
     hints=!hints;host.fx('tap');return
    }
    if(v< -30||v>510)return;
    cursorX=bound(s.x-u,-26,26);cursorY=bound(s.y-v,-26,26);
    if(play.press(u,v)){finger=key;play.move(u+cursorX,v+cursorY)}
   }else if(finger===key){
    if(type==='move')play.move(u+cursorX,v+cursorY);
    if(type==='up'){finger=null;play.lift()}
   }
  },
  phase(){return s.phase==='leaving'||s.phase==='closing'?'play':s.phase},
  stars(){return s.stars||0},
  summary(){return s.phase==='win'?'包也到了！用时 '+s.elapsed.toFixed(1)+' 秒':s.snag?'顺着黄箭头往回拉一点，解开肩带。':s.L.hint},
  levelName(n){return levels[n-1].name},
  chapterName(i){return chapters[i].name},
  suspend:stop,dispose:stop
 }

}
