export const art={"bowl":"detail/assets/bowl.png","greens":"detail/assets/greens.png","hand":"detail/assets/hand.png","table":"detail/assets/table.jpg"};
export const sounds={"block":"detail/assets/block.mp3","clear":"detail/assets/clear.mp3","cover":"detail/assets/cover.mp3","dip":"detail/assets/dip.mp3","hand":"detail/assets/hand.mp3","late":"detail/assets/late.mp3","lose":"detail/assets/lose.mp3","mistake":"detail/assets/mistake.mp3","pinch":"detail/assets/pinch.mp3","pour":"detail/assets/pour.mp3","push":"detail/assets/push.mp3","serve":"detail/assets/serve.mp3","soup":"detail/assets/soup.mp3","splash":"detail/assets/splash.mp3","start":"detail/assets/start.mp3","tick":"detail/assets/tick.mp3","win":"detail/assets/win.mp3"};
export function create(host){
const root={};const {canvas,ctx,W,H,dpr,images}=host;
/* Each receipt specifies individual garnish seats, a current profile, which
   ingredients to keep, and a timed script of incoming hands. Coordinates are
   local to the liquid, with the positive y axis toward the customer. */
(function(root){
'use strict';
const chapters=[
 ['一葱不留','按住葱圈往外划，越过碗沿松手。'],
 ['汤面打转','葱圈跟着汤转，筷子夹稳再划。胡萝卜花要留着。'],
 ['又撒一把','厨师会回来撒葱，照着手来的方向往外划，就能赶走他。'],
 ['香菜也挑','看清每单忌口。左手和右手会轮流往面里撒料。'],
 ['左右分碟','葱从左边划出，香菜从右边划出。划错了会掉回碗里。'],
 ['端走我的碗','端住碗边推向另一侧，或上划小盘盖碗。挡完最后一把再上菜。']
].map(([title,detail])=>({title,detail}));
const seats={
 a:[-99,-91],b:[-43,-122],c:[38,-119],d:[112,-79],
 e:[-126,-26],f:[-56,-44],g:[5,-66],h:[68,-33],i:[129,-8],
 j:[-122,46],k:[-64,27],l:[1,1],m:[57,27],n:[119,57],
 o:[-83,97],p:[-24,74],q:[35,86],r:[92,101],s:[-12,132]
};
const orders=[];
function add(name,hint,onion,seconds,swirl,opts={}){
 const id=orders.length+1,chapter=(id-1)/6|0;
 const item={id,chapter,name,hint,onion,seconds,swirl,herb:'',carrot:'',wave:0,tempo:1,avoid:'o',drops:[],split:false,defense:'',...opts};
 const letters=item.onion+item.herb+item.carrot;
 if(new Set(letters).size!==letters.length||[...letters].some(k=>!seats[k]))throw Error('Seat conflict in '+id);
 item.title=chapters[chapter].title;
 item.push=item.defense.includes('p');item.lid=item.defense.includes('l');
 item.drops=item.drops.map(([at,side,type,n,turn=1])=>({at,side,type,n,turn}));
 orders.push(Object.freeze(item))
}
// 1–6. Reading the edge and building a continuous pick-and-flick motion.
add('客人说了不要葱','按住葱圈，划出碗沿再松手','emr',24,.13);
add('清汤也有葱','从近的那边划出去','jhcq',24,-.24);
add('面里藏着呢','清掉全部葱圈，别动胡萝卜','dkps',25,.32,{carrot:'hm'});
add('绕到另一头','夹住转动的葱圈，顺势往外带','aifqo',26,-.44,{carrot:'l'});
add('别碰小花','只要葱圈，留下胡萝卜花','cempn',25,.38,{carrot:'fqr',wave:1});
add('这一碗真绿','快划也能甩出去，记得松手','aehkqs',25,-.52,{carrot:'dr',wave:1});
// 7–12. Different current reversals, small vortices and heavier obstacles.
add('逆时针开转','追着葱圈下筷，别碰小花','cfiop',23,-.82,{carrot:'admr'});
add('又转回去了','汤会回旋，夹稳再划','edkqgn',24,.66,{carrot:'hps',wave:2});
add('一圈接一圈','看准内圈，先挑中间的葱','cgljrm',24,.89,{carrot:'afn',wave:1});
add('大汤勺搅过','涌浪推着葱走，往空处下筷','abdmkoq',25,-.71,{carrot:'girs',wave:3});
add('双涡清汤','两股水流方向相反','ceifnps',24,.94,{carrot:'bglq',wave:4});
add('贴边快转','先夹贴边的大圈，留小花','acdfhilq',25,-1.14,{carrot:'epnr',wave:2,tempo:1.35});
// 13–18. Chef cycles. Fields are the arrival time, hand side, herb type,
// quantity and optional animation speed. An early clear calls the cook sooner.
add('还要撒葱','厨师来了，朝他来的方向划走','emn',24,.34,{drops:[[3,1,'o',3]]});
add('左手偷撒','朝左划走左手，别让他撒葱','bhkq',23,-.41,{carrot:'e',drops:[[2.3,-1,'o',3]]});
add('刚说完就撒','清完要等一等，厨师会再来','dgjos',26,.58,{carrot:'eq',wave:2,drops:[[2.2,1,'o',2],[6.8,1,'o',3]]});
add('一左一右','左右轮着来，手指往碗外推','bimp',25,.65,{carrot:'akr',wave:1,drops:[[1.8,-1,'o',3],[5.9,1,'o',3]]});
add('师傅手真快','先赶走厨师再慢慢夹','adhks',25,-.76,{carrot:'fqr',wave:3,drops:[[1.6,1,'o',3,1.25],[4.9,-1,'o',3,1.28]]});
add('加量不加价','数好三次加料，别漏掉最后一把','fgjpr',28,.84,{carrot:'ci',wave:4,drops:[[1.7,-1,'o',2],[5,1,'o',3],[8,-1,'o',3,1.32]]});
// 19–24. Read the order: o = spring onion, h = cilantro, oh = both.
add('也不要香菜','夹走香菜叶，葱圈留下','cgk',24,-.34,{herb:'eimr',avoid:'h',drops:[[3.5,-1,'h',3]]});
add('葱花可以留','只挑香菜，别夹葱花','afqs',24,.58,{herb:'djmh',avoid:'h',carrot:'l',wave:1,drops:[[2.4,1,'h',2],[6.3,-1,'h',2]]});
add('两样都不要','葱和香菜都挑走','dmq',27,.51,{herb:'egr',avoid:'oh',carrot:'ik',drops:[[2.8,-1,'h',3],[6.6,1,'o',2]]});
add('留点香菜','这单只去葱，香菜要留着','bgiop',24,-.71,{herb:'ahjr',avoid:'o',carrot:'m',wave:3,drops:[[2.1,1,'o',3],[5.9,-1,'o',2]]});
add('香菜接力','两只手轮流撒，夹走两种绿叶','cjk',26,.79,{herb:'eno',avoid:'oh',carrot:'fq',wave:2,drops:[[1.9,-1,'h',2],[4.8,1,'h',2],[7.6,-1,'h',2]]});
add('招牌双拼','两样都挑干净，小花留给客人','agim',27,-.86,{herb:'djp',avoid:'oh',carrot:'els',wave:4,drops:[[1.3,1,'o',2],[4.7,-1,'h',3],[7.4,1,'o',2,1.3]]});
// 25–30. Different outgoing edges. The direction check uses the gesture,
// so a piece on the far side can still be flicked to its own plate.
function sort(name,onion,herb,time,spin,opts={}){
 add(name,'葱圈往左划，香菜往右划',onion,time,spin,{herb,avoid:'oh',split:true,...opts})
}
sort('请分两个碟','ekp','dim',29,.26,{carrot:'r'});
sort('碟别放反','dgo','acf',28,-.42,{carrot:'in',wave:1});
sort('手忙筷乱','ajql','gns',29,.61,{carrot:'em',wave:2,drops:[[3.5,1,'o',2]]});
sort('换手加料','eirs','fko',31,-.69,{carrot:'bh',wave:3,drops:[[2,-1,'o',2],[5.7,1,'h',2]]});
sort('先左后右','bgkn','afms',31,.77,{carrot:'ijq',wave:4,drops:[[1.8,1,'h',3],[5.1,-1,'o',2,1.2]]});
sort('两碟爆满','afik','cgmr',32,-.86,{carrot:'eoq',wave:2,drops:[[1.2,-1,'h',2],[4.5,1,'o',2],[7.9,-1,'o',2,1.28]]});
// 31–36. Protect the whole bowl. Heavy pours cannot be swatted away.
function rush(name,hint,onion,herb,time,spin,defense,drops,opts={}){
 add(name,hint,onion,time,spin,{herb,avoid:'oh',defense,drops,...opts})
}
rush('端走就是了','抓碗沿，往厨师的反方向推','diq','e',27,.43,'p',[[2.2,1,'o',5]]);
rush('再往右推','厨师从左来，抓住碗沿往右推','eko','gn',29,-.59,'p',[[1.9,-1,'h',4],[6.1,1,'o',4]],{wave:2,carrot:'i'});
rush('拿小盘盖上','等手伸来，上划小盘盖住面','hr','efn',29,.56,'l',[[2.1,1,'o',5],[6.7,-1,'h',4]],{carrot:'qs'});
rush('这个盖得住','两只手一起撒，快上划小盘','agh','op',30,-.6,'l',[[2.5,-1,'h',3],[2.8,1,'o',3],[7.3,1,'h',4]],{wave:3,carrot:'ir'});
rush('推一把盖一下','推碗躲单手，上划小盘挡双手','ajm','dns',32,.66,'pl',[[1.8,1,'o',4],[4.9,-1,'h',3],[5.1,1,'o',3],[8.5,-1,'h',4]],{wave:4,carrot:'f'});
rush('拜托别撒了','葱左香菜右，推碗或上划小盘','dhp','ekn',36,-.78,'pl',[[1.5,-1,'h',4],[4.8,1,'o',3],[5,-1,'h',3],[7.8,1,'o',4,1.18],[11.3,-1,'h',3],[11.6,1,'o',3]],{wave:2,carrot:'bqm',split:true});
root.NoodleOrders={orders,chapters,seats};
})(root);
const NoodleOrders=root.NoodleOrders;

;
/* Simulation coordinates use a 340-unit noodle surface. A pick follows a
   damped spring. Plates, herbs, hand attacks, timer and cooldowns all run at
   a fixed 120 Hz. No rendering code or browser state is needed here. */
(function(root){
'use strict';
const {orders,seats}=NoodleOrders;
const {sin,cos,abs,hypot,min,max,PI,atan2}=Math;
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x;
const smooth=x=>(x=clamp(x),x*x*(3-2*x));
const R=169,step=1/120,TAU=2*PI;
function create(event=()=>{}){
 const s={};
 let residue=0,serial=0;
 function ring(key,x=0,y=0,z=1){event(key,x,y,z)}
 function note(text,style='ok',time=.92){s.hint=text;s.tone=style;s.note=time}
 function phase(name){s.phase=name;s.phaseTime=0}
 function add(type,x,y){
  const id=++serial,rot=(1.691*id+s.level)%TAU;
  const r=type==='h'?21.9:type==='c'?19.8:16.9+sin(id*2.8)*1.85;
  const f={id,r,x,y,rot,type,target:s.L.avoid.includes(type),vx:0,vy:0,spin:.32*cos(id*2.42),mode:'soup',age:0,
   wiggle:0,seed:rot,sx:x,sy:y,scale:1,load:0,depth:0,phase:id*.61};
  s.food.push(f);if(f.target)s.left++;
  return f
 }
 function reset(n=1){
  const level=clamp(n|0,1,36),L=orders[level-1];
  Object.assign(s,{level,L,phase:'ready',phaseTime:0,time:0,script:0,elapsed:0,timer:L.seconds,penalty:0,
   stars:0,mistakes:0,cleared:0,blocked:0,left:0,move:null,food:[],hands:[],next:0,
   hint:'',tone:'',note:0,dishL:0,dishR:0,lastWarn:0,
   pan:{x:0,v:0,target:0,rest:0,slosh:0},
   lid:{age:9,cool:0,alpha:0},combo:0,lastPick:9});
  residue=serial=0;
  for(const [type,seat] of [['o',L.onion],['h',L.herb],['c',L.carrot]])
   for(const k of seat)add(type,...seats[k]);
  return s
 }
 function flow(x,y,out={}){
  const L=s.L,t=s.time*L.tempo,b=s.pan;
  let omega=L.swirl*(s.phase==='ready'?.24:1);
  const gust=sin(t*2.02);
  let u=sin(y*.037+t)*5.6,v=cos(x*.054+t*1.41)*4.1;
  if(L.wave===1){omega*=1+.44*gust;u+=27*sin(t*2.38)}
  if(L.wave===2)omega*=.18+1.052*cos(t*1.9);
  if(L.wave===3){u+=68*gust;v+=44*cos(t*2.49);omega*=.81}
  if(L.wave===4){
   const side=clamp(x/48,-1,1);
   u-=omega*side*y;v+=omega*side*(x-70*side)*1.45;omega*=.16
  }
  omega*=1.1-.26*(x*x+y*y)/(R*R);
  u-=omega*y;v+=omega*x;
  u+=clamp(b.slosh*1.12-b.v*.21,-105,105);
  const q=s.move;
  if(q?.kind==='pick'&&hypot(x-q.x+b.x,y-q.y)<56){
   const influence=clamp(1-hypot(x-q.x+b.x,y-q.y)/56);
   u+=q.vx*.19*influence;v+=q.vy*.19*influence
  }
  const rr=x*x+y*y;
  if(rr>110*110){
   const pressure=clamp((rr-12100)/10900)*(x*u+y*v)/rr;
   u-=pressure*x;v-=pressure*y
  }
  out.x=u;out.y=v;return out
 }
 const field={};
 function floating(f){
  flow(f.x,f.y,field);
  const response=step*(f.type==='c'?8.9:13);
  f.vx+=response*(field.x-f.vx);f.vy+=response*(field.y-f.vy);
  f.x+=f.vx*step;f.y+=f.vy*step;
  f.rot+=step*(s.L.swirl*.7+f.spin+.28*cos(s.time*1.56+f.seed));
  f.wiggle*=.96;f.scale=1+f.wiggle*.13+.022*sin(s.time*2.6+f.seed)
 }
 function edge(f){
  const r=hypot(f.x,f.y),d=R-f.r;
  if(r<d)return;
  const x=f.x/r,y=f.y/r,effort=max(0,x*f.vx+y*f.vy);
  f.x=d*x;f.y=d*y;
  f.vx-=1.38*effort*x;f.vy-=1.38*effort*y;
  f.wiggle=max(f.wiggle,clamp(effort*.01))
 }
 function collide(a,b){
  const dx=a.x-b.x,dy=a.y-b.y,dmin=(a.r+b.r)*1.015,dd=dx*dx+dy*dy;
  if(dd>=dmin*dmin)return;
  const d=Math.sqrt(dd),nx=d>.001?dx/d:1,ny=d>.001?dy/d:0;
  const penetration=(dmin-d)*.51;
  const impact=min(0,(a.vx-b.vx)*nx+(a.vy-b.vy)*ny)*-.68;
  a.x+=penetration*nx;a.y+=penetration*ny;
  b.x-=penetration*nx;b.y-=penetration*ny;
  a.vx+=impact*nx;a.vy+=impact*ny;
  b.vx-=impact*nx;b.vy-=impact*ny;
  if(impact>9){a.wiggle=b.wiggle=clamp(impact*.013)}
 }
 function animateFood(){
  const list=s.food;
  for(const f of list){
   f.age+=step;
   switch(f.mode){
    case 'soup':floating(f);break;
    case 'held':{
     const m=s.move;
     const goalX=m.x-s.pan.x,goalY=m.y;
     const k=1.0-Math.exp(-step*33);
     f.vx+=(clamp((goalX-f.x)*36,-1060,1060)-f.vx)*k;
     f.vy+=(clamp((goalY-f.y)*36,-1060,1060)-f.vy)*k;
     f.x+=f.vx*step;f.y+=f.vy*step;
     f.rot+=step*(f.vx*.008+f.vy*.004);
     f.scale=1+.29*smooth(f.age/.13)+.06*sin(f.age*23)*Math.exp(-f.age*2.4);
     break
    }
    case 'land':{
     const u=clamp(f.age/.43);
     f.x=f.sx+(f.tx-f.sx)*u;f.y=f.sy+(f.ty-f.sy)*u-44*sin(u*PI);
     f.rot+=step*f.spin*13;f.scale=.61+.39*u+.33*sin(u*PI);
     if(u>=1){
      f.mode='soup';f.age=0;f.wiggle=1;f.vx=(f.tx-f.sx)*.75;f.vy=(f.ty-f.sy)*.75;
      ring('splash',f.x,f.y,.8)
     }
     break
    }
    case 'fly':{
     f.rot+=step*4.67*f.dir;
     if(f.age>=.382){f.mode='dish';f.age=0}
     break
    }
   }
  }
  for(let i=0;i<list.length;i++){
   const f=list[i];if(f.mode!=='soup')continue;
   for(let j=i+1;j<list.length;j++)if(list[j].mode==='soup')collide(f,list[j]);
   edge(f)
  }
 }
 function nearest(x,y,pad=11){
  let best=Infinity,pick=null;
  for(const f of s.food){
   if(f.mode!=='soup')continue;
   const d=hypot(f.x+s.pan.x-x,f.y-y);
   if(d<f.r+pad&&d<best){best=d;pick=f}
  }
  return pick
 }
 function pinch(m,f){
  m.f=f;m.anchorX=m.x;m.anchorY=m.y;m.started=s.time;m.wide=0;
  f.mode='held';f.age=0;f.vx=f.vy=0;
  ring('pinch',f.x,f.y)
 }
 function start(){
  if(s.phase==='ready'){phase('play');ring('start')}
 }
 function placeCover(){
  if(!s.L.lid||s.lid.cool>.001)return false;
  s.lid.age=0;s.lid.cool=3.05;ring('cover',s.pan.x,0);
  note('盖住了！','ok',.83);return true
 }
 function press(x,y,control=''){
  if(!Number.isFinite(x+y)||s.move||(s.phase!=='play'&&s.phase!=='ready'))return false;
  const L=s.L,m={kind:'pick',x,y,ox:x,oy:y,anchorX:x,anchorY:y,started:s.time,updated:s.time,
   vx:0,vy:0,f:null,wide:0,hand:null,done:false,panStart:s.pan.x};
  if(control==='lid'){
   if(!L.lid)return false;
   if(s.lid.cool>.001){note('小盘还没拿回来','warn');return false}
   m.kind='lid'
  }else{
   const d=hypot(x-s.pan.x,y);
   const hand=!L.defense&&s.hands.find(h=>!h.done&&!h.blocked&&hypot(x-h.x-h.side*20,y-h.y+8)<57);
   if(hand){m.kind='hand';m.hand=hand}
   else if(L.push&&d>=161&&d<=210){m.kind='pan';s.pan.rest=0}
   else if(d>196||s.lid.alpha>.48)return false
  }
  start();s.move=m;
  if(m.kind==='pick'){
   const f=nearest(x,y);
   if(f)pinch(m,f);else ring('dip',x-s.pan.x,y,.49)
  }
  return true
 }
 function move(x,y){
  const m=s.move;if(!m||!Number.isFinite(x+y)||s.phase!=='play')return;
  const dt=max(1/120,s.time-m.updated);
  m.vx=clamp((x-m.x)/dt,-1200,1200);m.vy=clamp((y-m.y)/dt,-1200,1200);
  m.updated=s.time;m.x=x;m.y=y;
  if(m.kind==='lid'){
   if(!m.done&&m.oy-y>24)m.done=placeCover();return
  }
  if(m.kind==='hand'){
   if(!m.done&&!m.hand.done&&(x-m.ox)*m.hand.side>34){
    block(m.hand,'swat');m.done=true
   }
   return
  }
  if(m.kind==='pan'){
   s.pan.target=clamp(m.panStart+(x-m.ox)*1.54,-124,124);return
  }
  if(!m.f){
   const f=nearest(x,y,8);if(f)pinch(m,f)
  }
  if(m.f)m.wide=max(m.wide,hypot(x-m.anchorX,y-m.anchorY))
 }
 function release(cancel=false){
  const m=s.move;if(!m)return;
  s.move=null;
  if(m.kind==='pan'){
   if(cancel)s.pan.target=0;
   else{
    s.pan.rest=.88;
    if(abs(s.pan.target)>56)ring('push',s.pan.x,0)
   }
   return
  }
  if(m.kind==='lid'){
   if(!m.done&&!cancel)note('上划小盘，把面盖住','warn');return
  }
  if(m.kind==='hand'){
   if(!m.done&&!cancel)note('向厨师来的方向划走','warn');return
  }
  const f=m.f;
  if(!f){if(!cancel)note('对准葱圈或叶片再下筷','warn',.72);return}
  const x=m.x-s.pan.x,y=m.y,dx=m.x-m.anchorX,dy=y-m.anchorY;
  const d=hypot(dx,dy),direction=f.type==='h'?1:-1;
  const fling=d>=52&&hypot(m.vx,m.vy)>334&&(s.time-m.updated)<.105;
  const away=d>=22&&(hypot(x,y)>=R-4||fling||d>117);
  const sideOK=!s.L.split||dx*direction>27;
  if(!cancel&&away&&f.target&&sideOK){
   f.mode='fly';f.age=0;f.sx=m.x;f.sy=y;f.dir=direction;
   f.index=direction===1?s.dishR++:s.dishL++;
   s.cleared++;s.left--;s.combo=s.lastPick<1.21?s.combo+1:1;s.lastPick=0;
   ring('clear',f.x,f.y,min(1,.42+.1*s.combo));
   note(s.combo>1?s.combo+' 连夹！':'夹走一片','ok',.53)
  }else{
   f.mode='soup';f.age=0;f.vx=clamp(m.vx*.15,-126,126);f.vy=clamp(m.vy*.15,-126,126);f.wiggle=1;
   edge(f);ring('dip',f.x,f.y,.64);
   if(cancel)return;
   if(away&&(!f.target||!sideOK)){
    s.mistakes++;s.penalty+=1.25;ring('mistake',f.x,f.y);
    note(!f.target?(f.type==='c'?'胡萝卜花要留着':f.type==='o'?'这一单要留葱':'这单要留香菜'):
     (direction<0?'葱圈从左边划出':'香菜从右边划出'),'warn',1.16)
   }else note('夹住后，划到碗沿再松手','warn',1.04)
  }
 }
 function block(h,why){
  h.done=true;h.blocked=true;h.out=0;h.fromX=h.x;h.fromY=h.y;s.blocked++;
  ring('block',h.x,h.y);note(why==='swat'?'厨师收手了！':why==='lid'?'小盘接住了！':'这一把没撒进来！','ok',.9)
 }
 function pour(h){
  if(s.lid.alpha>.64){block(h,'lid');return}
  const x=h.x-s.pan.x;
  if(hypot(x,h.y)>R+2){block(h,'push');return}
  h.done=true;h.out=0;h.fromX=h.x;h.fromY=h.y;
  ring('pour',h.x,h.y);
  for(let j=0;j<h.n;j++){
   const a=j*2.39996+s.time*.51,t=40+13*(j%3);
   const tx=x*.58+t*cos(a),ty=h.y*.55+t*sin(a),r=min(1,140/max(1,hypot(tx,ty)));
   const f=add(h.type,x,h.y);f.mode='land';f.tx=tx*r;f.ty=ty*r;f.scale=.61;f.age=-j*.041
  }
  note(h.type==='h'?'又撒了香菜！':'又撒了一把葱！','warn',.87)
 }
 function chef(){
  const drops=s.L.drops;
  s.script+=step;
  // If the plate is already clean, call the next cook without a long wait.
  // Advance the entire script together to preserve rapid paired attacks.
  if(!s.left&&!s.hands.length&&s.next<drops.length){
   const rest=s.L.lid&&!s.L.push?max(0,s.lid.cool-.57):0;
   s.script=max(s.script,drops[s.next].at-.47-rest)
  }
  while(s.next<drops.length&&s.script>=drops[s.next].at){
   const d=drops[s.next++],from=d.side*365,ty=-52+((s.next*37+s.level*17)%81);
   s.hands.push({...d,x:from,y:ty-74,tx:d.side*(s.L.defense?91:69),ty,from,
    delay:1.55/d.turn,done:false,blocked:false,age:0,out:0});
   ring('hand',from,ty)
  }
  for(let i=s.hands.length-1;i>=0;i--){
   const h=s.hands[i];h.age+=step;
   if(h.done){
    h.out+=step;
    const q=smooth(h.out/(h.blocked?.31:.52));
    h.x=h.fromX+(h.from-h.fromX)*q;h.y=h.fromY-72*q;
    if(q>=1)s.hands.splice(i,1)
   }else{
    const q=smooth(h.age/(.55/h.turn));
    h.x=h.from+(h.tx-h.from)*q+sin(17*h.age)*2.7*q;
    h.y=h.ty-74*(1-q)+cos(19*h.age)*2.4*q;
    if(h.age>=h.delay)pour(h)
   }
  }
 }
 function pan(){
  const b=s.pan;b.rest=max(0,b.rest-step);
  if(s.move?.kind!=='pan'&&!b.rest)b.target=0;
  const prev=b.v;
  b.v+=((b.target-b.x)*171-b.v*19.2)*step;b.x+=b.v*step;
  b.slosh=clamp(b.slosh*.965+(prev-b.v)*.21,-120,120);
  s.lid.age+=step;s.lid.cool=max(0,s.lid.cool-step);
  s.lid.alpha=smooth(s.lid.age/.18)*smooth((1.99-s.lid.age)/.34)
 }
 function next(){
  s.time+=step;s.phaseTime+=step;s.lastPick+=step;s.note=max(0,s.note-step);
  if(s.phase==='ready'){animateFood();return}
  if(s.phase==='served'||s.phase==='late'){
   animateFood();pan();if(s.phaseTime>.65){phase(s.phase==='served'?'win':'lose');ring(s.phase)}
   return
  }
  if(s.phase!=='play')return;
  s.elapsed+=step;s.timer=max(0,s.L.seconds-s.elapsed-s.penalty);
  if(s.timer<5&&Math.ceil(s.timer)!==s.lastWarn){s.lastWarn=Math.ceil(s.timer);ring('tick')}
  pan();chef();animateFood();
  if(s.left===0&&s.next===s.L.drops.length&&s.hands.every(h=>h.done)){
   release(true);s.stars=!s.mistakes&&s.timer>s.L.seconds*.25?3:s.mistakes<3?2:1;
   phase('served');ring('serve')
  }else if(s.timer<=0){
   release(true);phase('late');ring('late')
  }
 }
 function tick(dt){
  if(!(dt>0&&Number.isFinite(dt)))return;
  residue+=min(.2,dt);
  while(residue>=step-1e-9){residue-=step;next()}
 }
 reset();
 return {s,reset,press,move,release,tick,flow}
}
root.NoodleGame={create,clamp,smooth,R}
})(root);
const NoodleGame=root.NoodleGame;

;
/* Clear stock. A gravity-wave solver supplies normals to a refracted broth
   layer. Butterfat beads and thin reflected caustics advect in the exact same
   velocity field as the chives. Long noodle tips use constrained particles. */
(function(root){
'use strict';
const {sin,cos,min,max,hypot,abs,PI,sqrt,exp,floor}=Math;
const {R,clamp,smooth}=NoodleGame;
const tau=2*PI,scale=.316;
function layer(w,h=w){const el=document.createElement('canvas');el.width=w;el.height=h;return el}
function disk(c,x,y,r,fill){c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=fill;c.fill()}
function arc(c,x,y,r,a,b,color,w){c.beginPath();c.arc(x,y,r,a,b);c.lineWidth=w;c.strokeStyle=color;c.stroke()}
function line(c,x,y,u,v,color,w){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=color;c.lineWidth=w;c.stroke()}
function tint(g,...stops){stops.forEach((v,i)=>g.addColorStop(i/(stops.length-1),v));return g}
function glow(color){
 const cv=layer(112),c=cv.getContext('2d');
 disk(c,56,56,56,tint(c.createRadialGradient(56,56,0,56,56,56),color+'ff',color+'bc',color+'52',color+'08',color+'00'));
 return cv
}
function light(c,tex,x,y,w,h,opacity=1){
 const prior=c.globalAlpha;c.globalAlpha=prior*opacity;c.drawImage(tex,x-w/2,y-h/2,w,h);c.globalAlpha=prior
}
function random(k){return ()=>((k=(Math.imul(1664525,k)+1013904223)|0)>>>0)/4294967296}
function bowl(c,img){c.drawImage(img,-615*scale,-626*scale,1254*scale,1254*scale)}
function water(image){
 const n=146,w=n-1,point=w/(2*R),size=n*n,src=layer(n),overlay=layer(n);
 const base=src.getContext('2d'),g=overlay.getContext('2d');
 base.translate(n/2,n/2);base.scale(point,point);bowl(base,image);
 const tex=base.getImageData(0,0,n,n).data;
 const field=()=>new Float32Array(size);
 let pos=field(),prev=field(),buf=field(),accum=0,clock=0;
 const rows=[],glass=field();
 for(let y=1;y<w;y++){
  const span=sqrt(max(0,(w/2)**2-(y-w/2)**2)),a=max(1,floor(w/2-span)),b=min(w,n-a);
  rows.push([a+y*n,b+y*n,y]);
  for(let x=a;x<b;x++){
   const egg=clamp((hypot(x-39,(y-37)*.91)-19)/10),meat=clamp((hypot(x-107,(y-32)*1.37)-20)/10);
   glass[y*n+x]=(.42+.58*min(egg,meat))*clamp((w/2-hypot(x-w*.5,y-w*.5))/4);
  }
 }
 function pulse(x,y,z,r=2.25){
  x=x*point+w*.5;y=y*point+w*.5;
  const half=Math.ceil(r);
  for(let j=max(1,(y|0)-half);j<=min(w-1,(y|0)+half);j++)for(let i=max(1,(x|0)-half);i<=min(w-1,(x|0)+half);i++){
   const t=max(0,1-((i-x)**2+(j-y)**2)/(r*r));
   pos[i+n*j]+=z*t*t
  }
 }
 let wait=0,first=true;
 function update(dt,s){
  wait+=dt;if(!first&&wait<1/32)return;
  first=false;dt=wait;wait=0;
  const out=g.createImageData(n,n),dst=out.data;
  accum+=dt;clock+=dt;
  if(abs(s.pan.v)>50)pulse(-Math.sign(s.pan.v)*147,27*sin(clock*9),s.pan.v*.00081,8.5);
  while(accum>=1/60){
   for(let k=0;k<rows.length;k++){
    const row=rows[k];
    for(let i=row[0];i<row[1];i++){
     const lap=pos[i-n]+pos[i+n]+pos[i-1]+pos[i+1]-4*pos[i];
     buf[i]=1.916*pos[i]-.922*prev[i]+.391*lap
    }
   }
   const t=prev;prev=pos;pos=buf;buf=t;accum-=1/60
  }
  const u=sin(clock*1.63)*.052,v=cos(clock*1.91)*.061;
  for(let k=0;k<rows.length;k++){
   const row=rows[k],y=row[2],ym=y*n,slant=sin(y*.294+clock*2.63)*.011+u*.17;
   for(let i=row[0];i<row[1];i++){
    const x=i-ym,j=i*4;
    const dx=pos[i-1]-pos[i+1]+slant,dy=pos[i-n]-pos[i+n]+v*.17;
    const steep=abs(dx)+abs(dy),a=min(.65,steep*1.63)*glass[i];
    if(a<.028){dst[j+3]=0;continue}
    const xx=clamp(x+dx*3.9,.1,w-.1),yy=clamp(y+dy*3.9,.1,w-.1);
    const tx=xx|0,ty=yy|0,o=4*(ty*n+tx),p=o+4*n,fx=xx-tx,fy=yy-ty;
    const glint=pow4(max(0,1-abs(dx+dy-.2)*3.38-abs(dx-dy)*.81))*184+(dx+dy)*38;
    for(let ch=0;ch<3;ch++){
     const l=tex[o+ch]+(tex[o+4+ch]-tex[o+ch])*fx;
     const r=tex[p+ch]+(tex[p+4+ch]-tex[p+ch])*fx;
     dst[j+ch]=l+(r-l)*fy+glint
    }
    dst[j+3]=a*255
   }
  }
  g.putImageData(out,0,0)
 }
 function reset(){pos.fill(0);prev.fill(0);buf.fill(0);accum=clock=wait=0;first=true}
 return {pulse,update,reset,overlay}
}
function pow4(a){return a*a*a*a}
function create(service,img){
 const s=service.s,wave=water(img),foam=glow('#ffffff'),gold=glow('#ffffc1');
 let oils=[],steam=[],strands=[],rings=[],rand,lastDrop=0,flow={};
 function reset(){
  wave.reset();rand=random(1453+s.level);lastDrop=0;rings=[];
  oils=Array.from({length:118},(_,i)=>{
   const a=rand()*tau,r=i<18?153+rand()*14:sqrt(rand())*164;
   return {x:r*cos(a),y:r*sin(a),r:.6+rand()**2*3.99,angle:rand()*tau,rate:.49+rand()*.57}
  });
  steam=Array.from({length:13},()=>({x:rand()*262-131,y:rand()*153-91,v:.21+rand()*.18,p:rand(),w:57+rand()*58}));
  strands=Array.from({length:5},(_,i)=>{
   const x=[-149,-96,-148,56,136][i],y=[-26,84,36,126,18][i];
   return Array.from({length:12},(_,n)=>({x:x+(i>2?-1:1)*n*6.1,y:y+6*sin(n*.36),vx:0,vy:0}))
  })
 }
 function impulse(x,y,z,w=3.8){
  wave.pulse(x,y,z,w);if(rings.length<20)rings.push({x,y,t:0,z,angle:rand()*tau})
 }
 function droplets(c,dt){
  const t=s.time;
  for(const q of oils){
   service.flow(q.x,q.y,flow);
   q.x+=flow.x*dt*q.rate;q.y+=flow.y*dt*q.rate;
   const k=min(1,165/max(1,hypot(q.x,q.y)));q.x*=k;q.y*=k;
   const r=q.r*(1+.057*sin(t*4+q.angle));
   disk(c,q.x,q.y,r,'#d8951036');
   if(r>1.57){
    arc(c,q.x,q.y,r,-2.87,-1.22,'#fffbe9ae',.59);
    arc(c,q.x,q.y,r,.18,1.76,'#944a0848',.48)
   }
   if(r>3.4){
    disk(c,q.x-.41*r,q.y-.51*r,.61,'#fffef1d9');
    disk(c,q.x+r*1.39*cos(q.angle+t*.71),q.y+r*1.39*sin(q.angle+t*.71),r*.28,'#ffd77a87')
   }
  }
 }
 function noodles(c,dt){
  const t=s.time;
  for(const points of strands){
   for(let j=1;j<points.length;j++){
    const a=points[j-1],b=points[j];
    service.flow(b.x,b.y,flow);
    const gain=1-exp(-dt*5.2);
    b.vx+=(flow.x*.54-b.vx)*gain;b.vy+=(flow.y*.54-b.vy)*gain;
    b.x+=b.vx*dt;b.y+=b.vy*dt;
    const dx=b.x-a.x,dy=b.y-a.y,d=max(.01,hypot(dx,dy));
    b.x=a.x+dx*(6.3/d);b.y=a.y+dy*(6.3/d);
    b.y+=dt*sin(j*.64+t*2.83)*3.8
   }
   c.beginPath();c.moveTo(points[0].x,points[0].y);
   for(let j=1;j<points.length-1;j++){
    const a=points[j],b=points[j+1];
    c.quadraticCurveTo(a.x,a.y,(a.x+b.x)*.5,(a.y+b.y)*.5)
   }
   c.strokeStyle='#99521351';c.lineWidth=4.8;c.stroke();
   c.strokeStyle='#ffcd64ac';c.lineWidth=3.81;c.stroke();
   c.strokeStyle='#fff5ba6b';c.lineWidth=.83;c.stroke()
  }
 }
 
 const res=Math.ceil(2*R*Math.min(1.5,dpr)),factor=res/(2*R);
 const brothFrame=layer(res),bg=brothFrame.getContext('2d'),mask=layer(res);
 disk(mask.getContext('2d'),res/2,res/2,res/2-1.8*factor,'#fff');
 const rimLight=layer(res),rimPen=rimLight.getContext('2d');
 rimPen.setTransform(factor,0,0,factor,res/2,res/2);
 const band=rimPen.createRadialGradient(0,0,148,0,0,R);
 band.addColorStop(0,'#62300700');band.addColorStop(1,'#7b3c073c');
 disk(rimPen,0,0,R,band);
 function draw(dest,dt){
  const c=bg;
  c.setTransform(factor,0,0,factor,res/2,res/2);c.clearRect(-R,-R,2*R,2*R);
  c.lineJoin=c.lineCap='round';
  dt=clamp(dt,0,.08);bowl(dest,img);
  if(s.time-lastDrop>.164){
   const angle=rand()*tau,r=rand()*149;
   wave.pulse(r*cos(angle),r*sin(angle),.34+rand()*.44,2.7);lastDrop=s.time
  }
  if(s.move?.kind==='pick'&&s.move.f){
   const m=s.move;
   if(hypot(m.vx,m.vy)>61&&s.time-m.updated<.052)wave.pulse(m.x-s.pan.x,m.y,.29,3.35)
  }
  wave.update(dt,s);
  c.save();
  noodles(c,dt);
  c.drawImage(wave.overlay,-R,-R,R*2,R*2);
  droplets(c,dt);
  for(let i=rings.length-1;i>=0;i--){
   const q=rings[i],u=q.t/.68;q.t+=dt;
   if(u>=1){rings.splice(i,1);continue}
   const r=(9+46*u)*(q.z*.65+.45);
   c.globalAlpha=(1-u)**1.7;
   arc(c,q.x,q.y,r,0,tau,'#a8530566',1.42);
   arc(c,q.x,q.y-.5,r,q.angle,q.angle+3.7,'#ffffdadd',1.35);
   arc(c,q.x,q.y+.5,r*.71,q.angle+1.8,q.angle+5.2,'#ffef98a2',.83)
  }
  c.globalAlpha=1;
  c.drawImage(rimLight,-R,-R,R*2,R*2);
  light(c,gold,-89+sin(s.time)*11,-96,71,50,.09);
  c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='destination-in';
  c.drawImage(mask,0,0);c.globalCompositeOperation='source-over';c.restore();
  dest.drawImage(brothFrame,-R,-R,R*2,R*2)
 }
 function vapor(c){
  const t=s.time;
  for(const a of steam){
   const p=(a.p+t*a.v)%1,x=a.x+sin(p*4.53+t*.93)*27,y=a.y-p*119,w=a.w*(.51+.74*p);
   light(c,foam,x,y,w,w*1.45,.103*sin(p*PI));light(c,foam,x-13*sin(t*1.21+p*8),y-8,w*.43,w*1.08,.061*sin(p*PI))
  }
 }
 reset();
 return {reset,draw,vapor,impulse}
}
root.NoodleSoup={create,bowl,layer,disk,arc,line,light,tint,glow}
})(root);
const NoodleSoup=root.NoodleSoup;

;
/* Transparent photographic cutouts, complete porcelain, lacquer utensils and
   live sauces are layered independently. All distances are in service units. */
(function(root){
'use strict';
const {abs,min,max,sin,cos,hypot,atan2,PI}=Math;
const {clamp,smooth,R}=NoodleGame;
const {layer,disk,arc,line,light,tint,glow}=NoodleSoup;
const tau=PI*2;
const herbs=[[39,35,542,542],[663,73,556,473],[21,619,570,609],[607,629,628,589]];
function arrow(c,x,y,angle,w=1,col='#fff'){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(w,w);c.lineCap='round';c.lineJoin='round';
 c.beginPath();c.moveTo(-4,-6);c.lineTo(2,0);c.lineTo(-4,6);c.lineWidth=6;c.strokeStyle='#173b2fb5';c.stroke();
 c.lineWidth=3.3;c.strokeStyle=col;c.stroke();c.restore()
}
function shape(c,greens,f,x,y,size,rot,alpha=1){
 const i=f.type==='h'?2:f.type==='c'?3:f.id%2,q=herbs[i],h=size*q[3]/q[2];
 c.save();c.translate(x,y);c.rotate(rot);c.globalAlpha*=alpha;
 c.drawImage(greens,...q,-size*.5,-h*.5,size,h);c.restore()
}
function makeDish(cover){
 const cv=layer(500),c=cv.getContext('2d');c.scale(2.5,2.5);c.translate(100,100);
 const circles=(r,...cols)=>disk(c,0,0,r,tint(c.createLinearGradient(-.76*r,-.61*r,.6*r,.67*r),...cols));
 circles(98,'#fffdf5','#c3bba2','#a59375');circles(95,'#fffefa','#faf5ec','#ded7c1');
 for(const r of [94,89,72,69])arc(c,0,0,r,0,tau,'#173d6e',1.38);
 for(let i=0;i<32;i++){
  c.save();c.rotate(tau*i/32);
  arc(c,0,-79.5,6.4,.25,PI-.25,'#25456b',1.2);
  arc(c,0,-79.5,4.4,.25,PI-.25,'#25456b',1.05);
  if(i%4===0){
   c.translate(0,-83.5);
   for(let j=0;j<5;j++){disk(c,0,-2.46,1.55,'#c83f17');c.rotate(tau/5)}
  }else disk(c,0,-83.5,1.85,'#25456b');
  c.restore()
 }
 circles(67,...(cover?['#fffdf7','#fdf7e9','#cfcbbd']:['#c9c0a4','#f7f2e4','#fffdf3']));
 if(cover){
  arc(c,0,0,45,0,tau,'#28476b',1.3);arc(c,0,0,42,0,tau,'#28476b',.8);
  for(let i=0;i<8;i++){
   c.rotate(PI/4);c.fillStyle='#28557f';c.beginPath();c.ellipse(0,-31,3.9,8.5,0,0,tau);c.fill();
   c.fillStyle='#ea591e';c.beginPath();c.ellipse(9,-23,2.4,4.9,.42,0,tau);c.fill()
  }
  disk(c,1,4,20,'#7b4a2636');circles(18,'#f96429','#be3709','#6e1e09');arc(c,0,0,15,3.22,4.8,'#ffbb77',1.6)
 }else arc(c,0,0,54,0,tau,'#244a70aa',1.6);
 return cv
}
function create(g,imgs,canvas){
 const c=ctx,s=g.s,scene=layer(1),soup=NoodleSoup.create(g,imgs.bowl);
 const green=imgs.greens,shadow=glow('#351c08'),ivory=glow('#fff8c4'),dish=makeDish(false),plate=makeDish(true);
 const m={w:420,h:800,x:210,y:380,z:1,dock:650,saucerY:268,dpr:2};
 const pops=[];
 function resize(h,top,bottom,dpr){
  const u=h-top-bottom,z=clamp((u-239)/458,.82,1),y=Math.round(top+u*.492),edge=y+194*z;
  const dock=edge+(h-bottom-edge)*.48;
  Object.assign(m,{h,top,bottom,z,y,dock,saucerY:(dock-y)/z,dpr:clamp(dpr,1,2.36)});
  scene.width=Math.round(m.dpr*420);scene.height=Math.round(m.dpr*h);
  const bg=scene.getContext('2d',{alpha:false});
  bg.scale(m.dpr,m.dpr);bg.drawImage(imgs.table,0,0,420.5,h+.5);
  const grad=bg.createLinearGradient(0,0,0,h);
  grad.addColorStop(0,'#fffff127');grad.addColorStop(.53,'#ffe09900');grad.addColorStop(1,'#43867a18');
  bg.fillStyle=grad;bg.fillRect(0,0,420,h);
  return m
 }
 function event(k,x,y,z=1){
  if(['splash','dip','pinch'].includes(k))soup.impulse(x,y,z*.93,k==='pinch'?5:3.45);
  if(k==='push')soup.impulse(x<0?124:-124,0,1.23,8.77);
  if(['splash','pinch','clear','block','serve'].includes(k)){
   const n=k==='serve'?29:k==='block'?11:6;
   for(let i=0;i<n;i++){
    const a=i*2.4+s.time,v=(27+Math.random()*103)*(k==='serve'?1.4:1);
    pops.push({x:x+(k==='block'?0:s.pan.x),y,k,vx:cos(a)*v,vy:sin(a)*v-51,t:0,life:.31+Math.random()*.47,r:1.5+Math.random()*2})
   }
  }
 }
 function particles(dt){
  for(let j=pops.length-1;j>=0;j--){
   const p=pops[j];p.t+=dt;
   if(p.t>=p.life){pops.splice(j,1);continue}
   p.vy+=264*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
   const a=1-p.t/p.life,r=p.r*(.63+a*.51);
   c.globalAlpha=min(1,a*3);
   if(p.k==='serve'||p.k==='block'||p.k==='clear'){
    c.save();c.translate(p.x,p.y);c.rotate(p.t*8+p.r);
    c.fillStyle=j%2?'#f86839':'#ffef9a';c.fillRect(-r*.4,-r,r*.86,r*2);c.restore()
   }else{
    disk(c,p.x,p.y,r,'#db8d22aa');disk(c,p.x-r*.29,p.y-r*.37,r*.39,'#fffbc6')
   }
  }
  c.globalAlpha=1
 }
 function saucers(){
  const cover=s.lid.alpha,y=m.saucerY;
  for(const side of s.L.split?[-1,1]:[-1]){
   const x=side*(s.L.split?141:132);
   c.save();c.translate(x,y);
   if(side===-1&&s.L.lid)c.globalAlpha=1-cover;
   light(c,shadow,4,7,174,162,.72);
   c.drawImage(dish,-57,-57,114,114);
   for(const f of s.food){
    if(f.mode!=='dish'||(s.L.split&&f.dir!==side))continue;
    const j=f.index+.3*(f.type==='h'?1:0),a=j*2.39996,r=13+15*sin(j*1.15);
    const u=r*sin(a),v=r*cos(a),q=f.r*1.14;
    light(c,shadow,u+1,v+3,q*1.83,q*1.53,.57);shape(c,green,f,u,v,q,a)
   }
   c.restore()
  }
 }
 function flights(){
  for(const f of s.food)if(f.mode==='fly'){
   const t=clamp(f.age/.38),d=smooth(t),x=s.L.split?f.dir*141:-132,y=m.saucerY;
   const dx=f.sx+(x-f.sx)*d,dy=f.sy+(y-f.sy)*d-77*sin(PI*t);
   const size=f.r*(2.21-1.05*t+.19*sin(PI*t));
   light(c,shadow,dx+8,dy+10,size*1.78,size*1.61,.33);
   shape(c,green,f,dx,dy,size,f.rot)
  }
 }
 function lid(){
  const a=s.lid.alpha;if(a<=0)return;
  const x=s.L.split?-141:-132,sz=114+a*266;
  const p=x+(s.pan.x-x)*a,y=(1-a)*m.saucerY-59*sin(PI*a);
  c.save();c.translate(p,y);c.rotate(.57*(1-a));
  light(c,shadow,3,12,sz*1.61,sz*1.61,.78);
  c.drawImage(plate,-sz*.5,-sz*.5,sz,sz);c.restore()
 }
 function item(f,top=false){
  if(top!==(f.mode==='held'||f.mode==='land')||f.mode==='dish'||f.mode==='fly'||f.age<0)return;
  const x=f.x,y=f.y,z=f.r*2.1*f.scale,wet=f.mode==='soup';
  const t=s.time,wobble=sin(t*2.8+f.seed);
  const ghost=s.L.avoid.length===1&&!f.target&&f.type!=='c';
  if(wet){
   light(c,shadow,x+.8,y+3.5,z*1.81,z*1.51,.65);
   arc(c,x,y,z*.52,.27,2.13,'#7f380545',1.47);
   arc(c,x-.6,y,z*.51,3.13+f.seed*.08,4.62,'#fff9dcb0',1.14);
   if(ghost)light(c,ivory,x,y,z*2,z*1.88,.25)
  }else light(c,shadow,x+6,y+12,z*1.93,z*1.7,.61);
  shape(c,green,f,x,y+wobble*.65,z,f.rot,ghost?.83:1);
  if(f.type==='o'&&wet){
   const a=f.rot+.12*t,u=cos(a)*z*.38,v=sin(a)*z*.34;
   disk(c,x+u,y+v,1.31,'#fffde1ab');disk(c,x+u-1.17,y+v+2.5,.58,'#fff8e0')
  }
 }
 function lacquer(dx,direction,shadowed){
  c.save();c.translate(dx,0);c.rotate(direction*.064);
  const timber=tint(c.createLinearGradient(-6,0,6,0),'#4f210c','#995220','#ffcb80','#bf6628','#48210d');
  c.beginPath();c.moveTo(-2.85,1.9);c.quadraticCurveTo(0,-2,2.85,1.9);
  c.lineTo(7.4,513);c.lineTo(-7.4,513);c.closePath();
  c.fillStyle=shadowed?'#3e1a0694':timber;c.fill();
  if(!shadowed){
   line(c,-1.07,2,-2.4,514,'#fff2beab',.98);
   for(let i=0;i<6;i++)line(c,-2.75,9+3.1*i,2.75,9+3.1*i,'#602408a1',.82);
   c.fillStyle=tint(c.createLinearGradient(-7,0,7,0),'#08251f','#207263','#104239','#021b18');
   c.beginPath();c.moveTo(-3.7,102);c.lineTo(3.7,102);c.lineTo(7.32,513);c.lineTo(-7.32,513);c.closePath();c.fill();
   for(let i=0;i<3;i++){
    c.fillStyle=tint(c.createLinearGradient(-5,0,5,0),'#6c4104','#ffedaf','#91561a');
    c.fillRect(-3.78,101+i*6,7.56,i===1?1.9:3.4)
   }
   line(c,-2.22,115,-3,452,'#9bc0b188',1.1)
  }
  c.restore()
 }
 function chop(){
  const t=s.time,q=s.move,demo=s.phase==='ready'&&s.level===1;
  if(!demo&&(!q||q.kind!=='pick'))return;
  const f=demo?s.food[2]:q.f;
  const p=demo?(sin(t*3.86)+1)/2:f?smooth(f.age/.09):0;
  const x=f?f.x+s.pan.x:q.x,y=f?f.y:q.y;
  const a=x>38?-.72:x<-76?.61:-.53;
  const gap=f?f.r*(1.12-.31*p):20;
  for(let k=1;k>=0;k--){
   c.save();c.translate(x+k*4.1,y+k*7.1+2+(demo?5+5*(1-p):0));c.rotate(a);
   if(k)c.globalAlpha=.54;
   lacquer(-gap,1,k);lacquer(gap,-1,k);c.restore()
  }
  if(!demo&&f){
   const yes=f.target&&(!s.L.split||(q.x-q.anchorX)*(f.type==='h'?1:-1)>=27);
   const color=yes?'#d3ffac':'#ffd1b4';
   arc(c,x,y,f.r*1.63,-2.9,.1,color,2.6);
   if(s.L.split){
    const dir=f.type==='h'?1:-1;arrow(c,x+dir*(f.r+21),y,dir===1?0:PI,1.18)
   }
  }
  if(demo){
   const a=atan2(y,x),d=31+sin(t*3.27)*4;
   for(let j=0;j<2;j++)arrow(c,x+cos(a)*(d+j*12),y+sin(a)*(d+j*12),a,1.19,'#fff6c5')
  }
 }
 function chef(h){
  const z=.213,p=clamp(h.age/h.delay),alpha=h.done?1-clamp(h.out*1.96):1;
  if(alpha<=0)return;
  const x=h.x,y=h.y;
  c.save();c.globalAlpha=alpha;
  if(!h.done){
   disk(c,x,y,28,'#6b100d4f');
   arc(c,x,y,27,0,tau,'#721f1dbb',4.6);
   arc(c,x,y,27,-PI*.5,-PI*.5+p*tau,'#ffede1',3.6)
  }
  light(c,shadow,x+h.side*67,y-12,228,161,.72);
  c.save();c.translate(x,y);c.scale(h.side,1);c.rotate(1.18+.039*sin(h.age*14));
  c.drawImage(imgs.hand,-456*z,-1334*z,1024*z,1536*z);c.restore();
  if(h.type==='h'&&!h.done)shape(c,green,{type:'h'},x,y,26,-h.side*.66);
  if(!s.L.defense&&!h.done){
   arrow(c,x+h.side*22,y+27,h.side===1?0:PI,1.16);
   arrow(c,x+h.side*34,y+27,h.side===1?0:PI,1.16)
  }
  c.restore()
 }
 function guard(){
  if(!s.L.defense||!s.L.push)return;
  const danger=s.hands.find(h=>!h.done);
  if(!danger||s.lid.alpha>.3)return;
  const sign=danger.side;
  c.save();c.translate(s.pan.x,0);
  const angle=sign>0?.68:PI-.68,x=181*cos(angle),y=181*sin(angle);
  arc(c,0,0,181,angle-.24,angle+.24,'#114038b8',14);
  for(let k=0;k<3;k++)arrow(c,x-sign*(8+13*k+sin(s.time*5)*6),y,sign>0?PI:0,1.3,'#f9ff91');
  c.restore()
 }
 function paint(dt){
  const {x,y,dpr,z}=m;
  c.setTransform(1,0,0,1,0,0);host.drawWorld(c,scene,0,0);
  c.save();c.scale(dpr,dpr);c.translate(x,y);c.scale(z,z);
  c.lineJoin=c.lineCap='round';saucers();
  c.save();c.translate(s.pan.x,0);
  if(s.phase==='served'){
   const t=smooth(s.phaseTime/.65);c.translate(0,-19*sin(PI*t));c.scale(1+.04*sin(PI*t),1+.04*sin(PI*t))
  }
  light(c,shadow,7,25,596,553,.72);
  disk(c,4,12,190,'#4b48303b');disk(c,3,7,192,'#53432747');
  soup.draw(c,dt);
  for(const f of s.food)item(f);
  soup.vapor(c);
  for(const f of s.food)item(f,true);
  c.restore();
  guard();chop();flights();lid();
  for(const h of s.hands)chef(h);
  particles(dt);c.restore()
 }
 function reset(){pops.length=0;soup.reset()}
 return {resize,m,paint,event,reset}
}
root.NoodleView={create}
})(root);
const NoodleView=root.NoodleView;


const {orders,chapters}=NoodleOrders,{clamp}=NoodleGame,{tint,disk,line}=NoodleSoup;
const {abs,min,max,hypot,floor,ceil,sin,PI}=Math;
const c=ctx;
let held=null,delta=0,view=null;
const game=NoodleGame.create((name,x,y,z)=>{
 host.fx(name,z);
 if(view)view.event(name,x,y,z);
 if(name==='block'||name==='mistake')host.buzz()
});
const s=game.s;
view=NoodleView.create(game,images,canvas);
const m=view.resize(H,0,0,dpr);
const ceiling=m.y-194*m.z,room=ceiling-58;
const half=W*.5,titleY=(ceiling+58)*.5-14,dock=m.dock;
const tagY=min(dock+57*m.z,H-24);
const paper=tint(c.createLinearGradient(0,-59,187,59),'#fff9e8','#fffef9','#fbefd7');
const green='#164c3e',vermilion='#ad3218',cream='#fff6d9';
function label(str,x,y,size,color,w,align='center',font=host.sans,bold=660){
 host.text(String(str),x,y,size,color,bold,w,align,font)
}
function hint(){
  const L=s.L,armed=s.hands.filter(h=>!h.done),chief=armed[0];
  let text=L.hint,tone='';
  if(s.phase==='play'){
   const m=s.move;
   if(s.lid.alpha>.64){text='小盘盖好了，等厨师收手';tone='cool'}
   else if(chief){
    tone='alarm';
    if(!L.defense)text=chief.side>0?'向右划，赶走这只手 →':'← 向左划，赶走这只手';
    else if(L.lid&&(!L.push||armed.length>1)&&s.lid.cool<=0)text='↑ 快上划小盘，挡住撒料！';
    else if(L.push)text=chief.side>0?'← 抓碗沿，往左推！':'抓碗沿，往右推！ →';
    else text='厨师又来了！'
   }else if(s.note>0){text=s.hint;tone=s.tone==='warn'?'alarm':'cool'}
   else if(m?.f){
    const f=m.f;
    text=!f.target?'这片留着，松手放回去':L.split?(f.type==='o'?'← 葱圈往左':'香菜往右 →'):'划到碗外再松手';
    tone=f.target?'cool':'alarm'
   }else if(!s.left&&s.next<L.drops.length)text='别急，厨师还会回来！';
   else if(L.defense)text=L.split?'葱圈往左划，香菜往右划':'快把葱和香菜都挑走';
   else if(L.avoid==='h')text='只挑香菜叶，葱圈要留下';
   else if(L.avoid==='o'&&L.herb)text='只夹葱圈，香菜叶要留下'
  }else if(s.phase==='served'||s.phase==='win')text='挑干净了，马上上菜！';
  else if(s.phase==='late'||s.phase==='lose'){text='客人等不及了';tone='alarm'}

  return {text,tone}
}
function heading(){
 const L=s.L,size=min(L.name.length>6?49:54,clamp(room*.398,33,54));
 const width=min(336,L.name.length*size);
 c.save();c.translate(half-14,titleY);c.rotate(-.034);
 c.beginPath();c.moveTo(-width*.51,size*.51);
 c.quadraticCurveTo(-width*.14,size*.36,width*.5,size*.42);
 c.quadraticCurveTo(width*.12,size*.46,-width*.51,size*.61);
 c.fillStyle='#cd592959';c.fill();
 label(L.name,0,2,size,'#fff9dd',336,'center',host.font,400);
 label(L.name,0,0,size,green,336,'center',host.font,400);c.restore();
 c.save();c.translate(half+width*.5+5,titleY-4);c.rotate(.09);
 const stamp=L.split?'分碟':L.lid?'盖碗':L.push?'推碗':'忌口';
 host.box(-12,-21,24,42,4,vermilion,'#f8653c',.8);
 host.box(-9.5,-18.5,19,37,2,'#ba391c','#ffa77d',.78);
 label(stamp[0],0,-8.5,15.4,'#fff7da',17,'center',host.font,400);
 label(stamp[1],0,8.2,15.4,'#fff7da',17,'center',host.font,400);c.restore();
 const h=hint(),y=titleY+size*.65+clamp(room*.116,10,22);
 if(h.tone){
  const w=clamp(h.text.length*17.8+30,136,380);
  host.box(half-w*.5,y-14,w,28,14,h.tone==='alarm'?vermilion:green);
  label(h.text,half,y,17,'#fffbe5',w-18)
 }else{
  label(h.text,half,y+1.6,17,'#fffadf',380);
  label(h.text,half,y,17,'#2c483a',380)
 }
}
function dishLabels(){
 const L=s.L,dx=(L.split?141:132)*m.z;
 function name(text,x){
  label(text,x,tagY+1.45,15.7,'#fff9d6',100);label(text,x,tagY,15.7,green,100)
 }
 if(L.lid){
  const cool=s.lid.cool>0,x=half-dx;
  const text=cool?'冷却 '+s.lid.cool.toFixed(1)+'s':'↑ 上划盖碗';
  const y=tagY-2.8+(cool?0:1.65*sin(s.time*4));
  host.box(x-51,y-15,102,30,15,cool?'#32554f':vermilion,'#fff7ce',1.12);
  label(text,x,y,15.2,'#fff9ec',92)
 }else name(L.avoid==='h'?'香菜碟':L.split||L.avoid==='o'?'葱花碟':'配料碟',half-dx);
 if(L.split)name('香菜碟',half+dx)
}
function receipt(){
 const L=s.L,split=L.split,w=split?162:242,pad=split?13:18;
 const left=split?129:153,hot=s.timer<=5;
 const request=split?'葱左 · 香菜右':L.avoid==='o'?'不要葱花':L.avoid==='h'?'不要香菜':'葱和香菜都不要';
 c.save();c.translate(left,dock);c.rotate(-.0201);
 host.box(1,-55,w,116,4,'#332a1730');
 host.box(0,-59,w,116,4,paper,'#50341519',1);
 host.box(5,-54,w-10,106,3,'#ffffff05','#3175605e',.93);
 if(!split){
  host.box(pad,-43,31,21,3,'#aa401a');
  label(('0'+s.level).slice(-2),pad+15.5,-32.5,14.5,cream,26)
 }
 label(request,split?w*.5:pad+40,-32.5,17.5,green,w-pad*2-(split?0:40),split?'center':'left');
 const avail=w-2*pad;
 for(let i=0;i<avail-3;i+=6)line(c,pad+i,-13,pad+i+2,-13,'#669981ac',1.1);
 const x=pad+avail*.5;
 line(c,x,-3,x,23,'#51896963',1);
 label('还剩',pad+avail*.23,7.5,split?13:15,green,split?29:37,'right');
 label(s.left+' 片',pad+avail*.23+5,7.5,split?16:19,green,avail*.26-5,'left');
 label(ceil(s.timer)+' 秒',pad+avail*.75,7.5,split?18:21,hot?vermilion:green,avail*.45);
 const progress=clamp(s.timer/L.seconds),barWidth=progress*avail;
 host.box(pad,33,avail,8,4,'#e0e1c7');
 if(barWidth>1)host.box(pad,33,barWidth,8,min(4,barWidth*.5),hot?'#d0461d':'#18735d');
 if(!hot)for(let i=9;i<barWidth-2;i+=13){
  line(c,pad+i-2,39,pad+i+1,35,'#2e9277',2.6)
 }
 c.restore()
}
function cancel(){held=null;game.release(true)}
return {
 reset(n){cancel();game.reset(n);view.reset();delta=0},
 tick(dt){
  game.tick(dt);delta=min(.084,delta+max(0,dt));
  host.loop('soup',s.phase==='play'?1:0);
  if(held!==null&&s.phase!=='play')cancel()
 },
 draw(){
  c.save();view.paint(delta);delta=0;
  c.setTransform(dpr,0,0,dpr,0,0);c.lineCap='round';c.lineJoin='round';
  heading();dishLabels();receipt();c.restore()
 },
 input(type,px,py,key){
  if(type==='cancel'){cancel();return}
  const x=(px-m.x)/m.z,y=(py-m.y)/m.z;
  if(type==='down'){
   if(held!==null)return;
   const lid=s.L.lid&&hypot(x+(s.L.split?141:132),y-m.saucerY)<73;
   if(!lid&&hypot(x-s.pan.x,y)>211)return;
   if(game.press(x,y,lid?'lid':''))held=key;
   return
  }
  if(held===null||held!==key)return;
  if(s.move&&hypot(s.move.x-x,s.move.y-y)>.01)game.move(x,y);
  if(type==='up'){held=null;game.release(false)}
 },
 phase(){return s.phase==='ready'||s.phase==='win'||s.phase==='lose'?s.phase:'play'},
 stars(){return s.stars||0},
 summary(){return s.phase==='win'?'挑走 '+s.cleared+' 片，'+(s.blocked?'挡下 '+s.blocked+' 次撒料':s.mistakes?'失误 '+s.mistakes+' 次':'一片都没夹错'):s.left?'还差 '+s.left+' 片，试试往外快划':'拦住厨师的最后一把'},
 levelName(n){return orders[n-1].name},
 chapterName(i){return chapters[i].title},
 suspend(){cancel();host.loop('soup',0)},dispose(){cancel();host.loop('soup',0)}
}

}
