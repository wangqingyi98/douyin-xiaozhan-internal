export const art={"clips":"detail/assets/clips.png","cream":"detail/assets/cream.png","hazel":"detail/assets/hazel.png","pepper":"detail/assets/pepper.png","salon":"detail/assets/salon.jpg"};
export const sounds={"ambient":"detail/assets/ambient.mp3","boing":"detail/assets/boing.mp3","button":"detail/assets/button.mp3","camera":"detail/assets/camera.mp3","comb":"detail/assets/comb.mp3","curl":"detail/assets/curl.mp3","grab":"detail/assets/grab.mp3","seal":"detail/assets/seal.mp3","snap":"detail/assets/snap.mp3","sneeze":"detail/assets/sneeze.mp3","spray":"detail/assets/spray.mp3","start":"detail/assets/start.mp3","warning":"detail/assets/warning.mp3","win":"detail/assets/win.mp3"};
export function create(host){
const root={};const {canvas,ctx,W,H,dpr,images}=host;
/* Six collections and thirty-six individual appointments.
   l/r = soft left/right wave, L/R = tight curl, | = brush upright.
   A triplet of clips is ordered left, crest, right. Dots mean bare fur. */
(function(root){
'use strict';
const chapters=[
 ['第一次烫发','按住头顶的一撮刺，沿箭头拖动。看到金色提示就松手。'],
 ['分区造型','五撮刺各有方向。向上梳能把卷弯的刺理直。'],
 ['卷度练习','短拖做小弯，拖得更远会卷起来。放手时刺会回弹。'],
 ['喷嚏预警','沿做好的卷发刷一遍定型喷雾。没定型的卷遇到喷嚏会竖起来。'],
 ['戴上发饰','看清照片上的发饰，把它拖到左耳、头顶或右耳。'],
 ['星光造型','分区卷发、及时定型，再把两个发饰放到照片上相同的位置。']
].map(([name,hint])=>({name,hint}));
const accessories=['红蝴蝶结','雏菊','金星','樱桃','薄荷结','粉花','蝴蝶','小皇冠','弯月'];
const slots=[{x:-102,y:-61,name:'左耳'},{x:0,y:-78,name:'头顶'},{x:102,y:-61,name:'右耳'}];
const bends={l:-.52,r:.52,L:-1,R:1,'|':0};
const clients=[];
function book(name,title,coat,pattern,lengths,opts={}){
 const id=clients.length+1,chapter=(id-1)/6|0;
 if(pattern.length!==lengths.length||![3,5,7].includes(pattern.length)||[...pattern].some(x=>bends[x]==null))throw Error('Invalid cut '+name);
 const L={id,chapter,name,title,coat,pattern,lengths,initial:'|'.repeat(pattern.length),gust:0,clips:'...',accent:id%6,...opts};
 if(L.initial.length!==pattern.length)throw Error('Bad fringe '+id);
 L.target=[...pattern].map(k=>bends[k]);L.start=[...L.initial].map(k=>bends[k]);
 L.pins=[...L.clips].map(k=>k==='.'?-1:Number(k));
 const picks=[...new Set(L.pins.filter(n=>n>=0))];
 for(let j=0;picks.length<3;j++){const n=(id*7+j*5)%9;if(!picks.includes(n))picks.push(n)}
 L.tray=[0,1,2].map(n=>picks[(id+n)%3]);L.fixed=!!L.gust;L.dress=L.clips!=='...';
 clients.push(Object.freeze(L))
}
// A wider part and a short forelock give the first six customers quite
// different silhouettes even before tight rolls or accessories are introduced.
book('栗子','两边翘翘',0,'l|r','343');
book('奶糖','向右看齐',1,'rrr','432');
book('芝麻','左边的风',2,'lll','234');
book('桃酥','小小浪花',0,'lrl','453');
book('云朵','反手小卷',1,'rlr','344',{initial:'l|l'});
book('松露','留撮呆毛',2,'r|l','363',{initial:'lll'});
// Independent side locks, partings and mismatched starting directions.
book('琥珀','海鸥展翅',0,'ll|rr','23532');
book('米糕','斜分刘海',1,'lrrrr','25543',{initial:'||l||'});
book('乌龙','小狮子头',2,'lrlrl','35453');
book('团团','贝壳分线',1,'rr|ll','34443',{initial:'|lr|r'});
book('核桃','散步的风',0,'lllrr','43245',{initial:'r||l|'});
book('墨点','双层波纹',2,'rl|rl','54545',{initial:'llrrr'});
// Changing lengths mean a short side curl and a crest roll require a
// different radius at release. Uppercase requests are full tight curls.
book('可可','左旋蜗牛',0,'L|r','653');
book('泡芙','奶油卷卷',1,'lRR','365');
book('小满','两颗毛球',2,'LrR','646');
book('柚子','小羊刘海',1,'Ll|rR','44344',{initial:'||l||'});
book('焦糖','半边蛋卷',0,'LlrRR','64555');
book('炭烧','海浪拍岸',2,'rLRlr','35543',{initial:'l|l|l'});
// Sneeze clock begins after the first successful curl, not during reading.
book('花生','鼻子痒痒',0,'l|r','454',{gust:10.4});
book('雪球','蓬松雪球',1,'Rlr','653',{gust:9.3});
book('胡椒','一阵花粉',2,'Lr|lR','55655',{gust:8.5});
book('枫糖','午后微风',0,'rRllr','36554',{gust:8.1,initial:'l||r|'});
book('布丁','双卷奶霜',1,'LrRrL','54646',{gust:7.8});
book('月饼','夜风吹过',2,'RllRR','64356',{gust:7.3,initial:'||rll'});
// A second interaction: choose the right clip and place it, as pictured.
book('小莓','丝绒蝴蝶结',0,'lr|rr','34454',{clips:'0..'});
book('铃兰','雏菊晨光',1,'llRrl','34543',{clips:'..1'});
book('星星','亮晶晶',2,'rLLrr','35554',{clips:'.2.',initial:'l|||l'});
book('樱桃','两颗樱桃',0,'RLr|l','56543',{clips:'..3',gust:9.4});
book('抹茶','薄荷奶绿',1,'lRrlL','44354',{clips:'4..',gust:8.6});
book('蔷薇','花园舞会',2,'Lr|Rl','55354',{clips:'..5',gust:8.2,initial:'r|l||'});
// Seven-part finishes with two pins. The two outer tufts always fit a
// narrow phone, including outward gestures on the outermost curl.
book('蝴蝶','蓝蝶双飞',1,'llr|lrr','2346432',{clips:'6.6',gust:10.5});
book('蜂蜜','小小王子',0,'LllRrrR','4536544',{clips:'.72',gust:9.6});
book('晚安','星月相伴',2,'rLr|lRl','3546435',{clips:'8.2',gust:9.1});
book('软糖','樱花游园',1,'lRLrlRr','3653453',{clips:'5.3',gust:8.8,initial:'r|||l|l'});
book('榛果','红毯之夜',0,'LlRRlrL','5445545',{clips:'07.',gust:8.3,initial:'r|ll||r'});
book('银河','星光加冕',2,'LRlRrLR','4646544',{clips:'.78',gust:7.9,initial:'r|l|r|l'});
root.SalonClients={clients,chapters,slots,accessories}
})(root);
const SalonClients=root.SalonClients;

;
/* Bend an elastic bundle by a measured horizontal stroke. A second-order
   spring retains velocity at release, with weak moment transfer to nearby
   hair. The renderer, hit test and target photo share a single centreline. */
(function(root){
'use strict';
const {clients,slots,accessories}=SalonClients;
const {max,min,abs,cos,sin,hypot,round}=Math;
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x;
const smooth=x=>(x=clamp(x),x*x*(3-2*x));
const step=1/120;
function geometry(L,i){
 const count=L.pattern.length,wide=count===3?67:count===5?43:31.8;
 const x=(i-(count-1)/2)*wide,y=-100+.00331*x*x;
 return {id:i,x,y,ax:x+x*.073,ay:y-17,base:x*.00428,len:65+Number(L.lengths[i])*7.17,
  width:count===3?30:count===5?23.5:19.1,seed:i*3.77+L.id*.431,
  goal:L.target[i],rest:L.start[i],a:L.start[i],v:0,buzz:0,bv:0,
  set:false,wet:0,glow:0,flash:0}
}
function line(q,amount=q.a,N=16,out=[]){
 const d=q.len/N,turn=amount*(1.91+2.51*abs(amount)),base=q.base;
 let x=q.x,y=q.y;
 for(let i=0;i<=N;i++){
  const u=i/N,a=base+turn*Math.pow(clamp((u-.11)/.89),1.38)+q.buzz*u*u;
  const p=out[i]||(out[i]={});
  p.x=x;p.y=y;p.a=a;p.u=u;
  x+=d*sin(a);y-=d*cos(a)
 }
 return out
}
function chosen(locks,x,y){
 let best=null,dist=1e6;
 for(const q of locks){
  const d=hypot(q.ax-x,q.ay-y);
  if(d<min(q.width,19)&&d<dist){dist=d;best=q}
 }
 if(best)return best;
 const path=[];
 for(const q of locks){
  line(q,q.a,12,path);
  for(let j=0;j<path.length;j++){
   const d=hypot(path[j].x-x,path[j].y-y)+j*.36;
   if(d<min(35,q.width+8)&&d<dist){dist=d;best=q}
  }
 }
 return best
}
function stroke(x,dx){
 const span=clamp(194-(dx>0?x:-x),32,62);
 return clamp(dx/span,-1.12,1.12)
}
function correct(q){return abs(q.rest-q.goal)<.13}
function needs(q,L){return L.fixed&&q.goal!==0&&!q.set}
function create(event=()=>{}){
 const s={};let carry=0;
 function emit(key,x=0,y=0,v=1){event(key,x,y,v)}
 function say(text,style='good',duration=.98){s.note=text;s.tone=style;s.notice=duration}
 function stage(p){s.phase=p;s.phaseTime=0}
 function reset(id=1){
  const L=clients[clamp(id|0,1,36)-1];
  Object.assign(s,{L,level:L.id,phase:'ready',phaseTime:0,time:0,elapsed:0,tool:'iron',pick:L.tray[0],
   locks:L.target.map((v,i)=>geometry(L,i)),pins:[-1,-1,-1],hand:null,turns:0,mistakes:0,
   shootable:false,right:0,done:0,total:0,miss:0,damp:0,pinLeft:0,
   warning:false,clock:L.gust,sneeze:3,sneezes:0,joy:0,photos:0,score:0,stars:0,
   note:'',tone:'good',notice:0,current:null});
  carry=0;check();return s
 }
 function check(){
  const L=s.L;
  let total=s.locks.length,miss=0,damp=0,pinLeft=0,aim=null,untreated=null,slot=-1;
  for(const q of s.locks){
   if(!correct(q)){miss++;aim=aim||q}
   if(L.fixed&&q.goal!==0){
    total++;
    if(!q.set){damp++;if(correct(q))untreated=untreated||q}
   }
  }
  for(let i=0;i<3;i++)if(L.pins[i]>=0){
   total++;if(s.pins[i]!==L.pins[i]){pinLeft++;if(slot<0)slot=i}
  }
  s.total=total;s.done=total-miss-damp-pinLeft;s.right=s.locks.length-miss;
  s.miss=miss;s.damp=damp;s.pinLeft=pinLeft;s.slot=slot;
  s.current=aim;s.untreated=untreated;s.shootable=s.done===total;
  if(!untreated){s.clock=L.gust;s.warning=false}
 }
 function start(){
  if(s.phase==='ready'){stage('play');emit('start')}
 }
 function tool(kind,which){
  if(s.hand||!['play','ready'].includes(s.phase))return false;
  if(kind==='clip'&&(!s.L.dress||which!=null&&!s.L.tray.includes(which)))return false;
  if(kind!=='iron'&&kind!=='comb'&&kind!=='clip'&&kind!=='spray')return false;
  if(kind==='spray'&&!s.L.fixed)return false;
  if(which!=null)s.pick=which;
  s.tool=kind;s.notice=0;return true
 }
 function styled(q,v){
  if(q.goal===0)return abs(v)<.22;
  if(Math.sign(q.goal)!==Math.sign(v))return false;
  const t=abs(v);
  if(s.L.chapter<=1)return t>.17;
  return abs(q.goal)>.75?t>=.735:t>=.18&&t<.735
 }
 function apply(q,hand){
  const was=correct(q);
  const value=hand.value,match=styled(q,value);
  const next=match?clamp(q.goal+(value-q.goal)*.106,-1,1):
   (abs(value)<.19?0:Math.sign(value)*(abs(value)>.735?1:.52));
  q.rest=next;q.bv=clamp((value-hand.before)*21,-16,16);
  q.v=clamp(q.v,-8,8)+clamp(hand.speed*.009,-4.4,4.4);
  if(!match||abs(q.rest-hand.before)>.15)q.set=false;
  s.turns++;
  if(match){
   q.glow=1;s.joy=1;
   emit('curl',q.ax,q.ay,abs(value));
   say(was?'这撮也很漂亮':'卷度刚好！','good',.62)
  }else{
   q.flash=1;s.mistakes++;emit('boing',q.ax,q.ay);
   const strength=abs(q.goal)>.75;
   const side=q.goal>0?'右':'左';
   say(!q.goal?'这撮要向上梳直':Math.sign(q.goal)!==Math.sign(value)?
    '试试往'+side+'边卷':strength?'再往'+side+'拉远一点':'小弯只要短短一划','warn',1.3)
  }
  check();
  if(!s.miss&&s.damp&&s.L.fixed)say('换定型喷雾，扫过卷好的刺','good',1.04);
  if(s.shootable)say('和照片一样啦，拍张照吧！','good',1.15)
 }
 function mist(x,y){
  let n=0;
  for(const q of s.locks){
   if(!correct(q)||!needs(q,s.L))continue;
   const d=hypot(x-q.ax,y-q.ay);
   if(d>51){
    const path=line(q,q.a,7);
    if(!path.some(p=>hypot(p.x-x,p.y-y)<37))continue
   }
   q.set=true;q.glow=q.wet=1;q.bv=1.32;emit('seal',q.ax,q.ay);n++
  }
  if(n){s.hand.changes+=n;s.joy=1;check()}
 }
 function slotAt(x,y,limit=51){
  let best=-1,d=limit;
  for(let i=0;i<3;i++){
   const p=slots[i],t=hypot(p.x-x,p.y-y);
   if(t<d&&s.L.pins[i]>=0){best=i;d=t}
  }
  return best
 }
 function pin(x,y){
  const i=slotAt(x,y);
  if(i===-1){say('把发饰放到亮起的圆圈里','warn');return}
  const goal=s.L.pins[i],p=slots[i];s.pins[i]=s.pick;
  if(s.pick===goal){
   emit('snap',p.x,p.y);s.joy=1;say('戴好啦！','good',.64)
  }else{
   s.mistakes++;emit('boing',p.x,p.y);say('照片里这里是'+accessories[goal],'warn',1.23)
  }
  check();
  if(s.slot>=0&&s.pinLeft)s.pick=s.L.pins[s.slot]
 }
 function press(x,y,clipOrigin=false){
  if(!Number.isFinite(x+y)||s.hand||!['play','ready'].includes(s.phase))return false;
  const kind=s.tool,m={x,y,ox:x,oy:y,kind,q:null,age:0,before:0,value:0,speed:0,updated:s.time,
   moved:0,changes:0,clipOrigin};
  if(kind==='iron'||kind==='comb'){
   const q=chosen(s.locks,x,y);
   if(!q){say('捏住头顶的一撮刺，再左右拖','warn');return false}
   m.q=q;m.value=m.before=q.rest;
   emit('grab',q.ax,q.ay)
  }
  if(kind==='spray'&&y>15)return false;
  start();s.hand=m;s.notice=0;
  if(kind==='spray'){emit('spray',x,y);mist(x,y)}
  return true
 }
 function move(x,y){
  const m=s.hand;
  if(!m||!Number.isFinite(x+y))return;
  const dx=x-m.ox,dy=y-m.oy,dt=max(step,s.time-m.updated);
  m.speed=clamp((x-m.x)/dt,-1100,1100);
  m.moved=max(m.moved,hypot(dx,dy));
  if(m.kind==='iron'||m.kind==='comb'){
   if(m.moved>7)m.value=m.kind==='comb'?0:abs(dx)<10&&dy<-17?0:stroke(m.ox,dx)
  }else if(m.kind==='spray'){
   const count=min(15,max(1,Math.ceil(hypot(x-m.x,y-m.y)/20)));
   for(let i=1;i<=count;i++)mist(m.x+(x-m.x)*i/count,m.y+(y-m.y)*i/count)
  }
  m.x=x;m.y=y;m.updated=s.time
 }
 function release(cancel=false){
  const m=s.hand;if(!m)return;
  s.hand=null;
  if(cancel){if(m.q){m.q.rest=m.before;m.q.v=0}return}
  if(m.kind==='iron'||m.kind==='comb'){
   if(m.moved<10){say('抓好啦，再沿箭头拖一下','warn');return}
   if(m.kind==='comb'&&m.q.goal!==0){m.q.rest=0;m.q.set=false;m.q.bv=.92;check();emit('comb',m.q.ax,m.q.ay);say('梳直了，重新卷一卷')}
   else apply(m.q,m)
  }else if(m.kind==='spray'){
   if(m.changes)say(s.damp?'定型成功，继续下一撮':'卷发都定住了！','good',.87);
   else say('把喷雾扫过已卷好的刺','warn',.87)
  }else if(!m.clipOrigin||m.moved>17)pin(m.x,m.y)
 }
 function shoot(){
  if(!['ready','play'].includes(s.phase)||s.hand)return false;
  if(!s.shootable){
   if(s.miss){tool('iron');say('还有 '+s.miss+' 撮需要调整','warn')}
   else if(s.damp){tool('spray');say('先扫一遍定型喷雾','warn')}
   else{tool('clip');say('照照片戴上发饰','warn')}
   return false
  }
  const dev=s.locks.reduce((t,q)=>t+abs(q.rest-q.goal),0)/s.locks.length;
  s.score=clamp(round(100-dev*106-s.mistakes*3-s.sneezes*1.4),62,100);
  s.stars=s.score>=92?3:s.score>=80?2:1;
  s.joy=1;s.photos++;stage('flash');emit('camera');return true
 }
 function sneeze(){
  s.sneezes++;s.sneeze=0;s.warning=false;s.clock=s.L.gust;
  let disturbed=0;
  for(const q of s.locks){
   q.bv=q.a>0?-10:10;
   if(q.set||s.hand?.q===q)continue;
   if(abs(q.rest)>.13)disturbed++;
   q.v=-q.rest*13;q.rest=0
  }
  emit('sneeze',0,7);check();
  say(disturbed?'阿嚏！没定型的刺又竖起来啦':'阿嚏！还好定住了','warn',1.52)
 }
 function substep(){
  s.time+=step;s.phaseTime+=step;s.sneeze+=step;s.joy=max(0,s.joy-step*1.58);
  s.notice=max(0,s.notice-step);
  if(s.phase==='win')return;
  if(s.phase==='play'){
   s.elapsed+=step;
   if(s.L.gust&&s.untreated&&!s.shootable){
    s.clock-=step;
    if(!s.warning&&s.clock<2.15){s.warning=true;emit('warning')}
    if(s.clock<=0)sneeze()
   }
  }
  if(s.phase==='flash'&&s.phaseTime>.57){stage('win');emit('win')}
  if(s.hand)s.hand.age+=step;
  for(const q of s.locks){
   const held=s.hand?.q===q,m=s.hand;
   let desired=held?(m.moved>7?m.value*1.08:m.before):q.rest;
   let stiffness=held?695:q.set?311:197,drag=held?40:q.set?23:11.1;
   if(!held&&!q.set&&m?.q&&abs(m.q.id-q.id)===1)desired+=clamp(m.q.v*.012,-.14,.14);
   q.v+=((desired-q.a)*stiffness-q.v*drag)*step;
   q.a=clamp(q.a+q.v*step,-1.28,1.28);
   q.bv+=(-q.buzz*225-q.bv*12)*step;
   q.buzz=clamp(q.buzz+q.bv*step,-.68,.68);
   if(!held&&abs(q.v)<.0015&&abs(q.a-q.rest)<.00053){q.v=0;q.a=q.rest}
   if(abs(q.bv)<.001&&abs(q.buzz)<.001){q.buzz=0;q.bv=0}
   q.wet=max(0,q.wet-step*.96);q.glow=max(0,q.glow-step*1.42);q.flash=max(0,q.flash-step*2.04)
  }
 }
 function tick(dt){
  if(!(dt>0&&Number.isFinite(dt)))return;
  carry+=min(.2,dt);while(carry>=step-1e-9){carry-=step;substep()}
 }
 function result(){
  if(!s.shootable||!s.photos)return null;
  return {stars:s.stars,time:max(.01,round(s.elapsed*100)/100),score:s.score,
   bends:s.locks.map(q=>round(q.rest*1000)/1000),pins:[...s.pins]}
 }
 reset();
 return {s,reset,tick,tool,press,move,release,shoot,result,styled}
}
root.SalonGame={create,clamp,smooth,geometry,line,correct,needs,stroke,chosen}
})(root);
const SalonGame=root.SalonGame;

;
/* Fur is built from tapered quills around a curved centreline. Shaft widths,
   colour bands, polished sides, textured roots and tip lengths vary by seed.
   Stable tufts are cached separately so grooming one doesn't repaint the rest. */
(function(root){
'use strict';
const {abs,max,min,cos,sin,PI,round}=Math;
const {line,clamp,geometry}=SalonGame;
const {slots}=SalonClients;
function layer(w,h=w){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
function disk(c,x,y,r,color){c.beginPath();c.arc(x,y,r,0,PI*2);c.fillStyle=color;c.fill()}
function grad(g,...cols){cols.forEach((col,i)=>g.addColorStop(i/(cols.length-1),col));return g}
function rnd(n){return ()=>((n=(Math.imul(n,1664525)+1013904223)|0)>>>0)/4294967296}
const shades=[
 ['#411e0e','#6e3218','#884522','#ac572d','#be7140','#e18d5a','#f4ae70','#ffcf9d','#ffeed1'],
 ['#955126','#b47239','#cb8b4e','#dfa467','#ebb775','#f2c788','#fbd9a6','#fff2d1','#fff9ed'],
 ['#231713','#31211b','#41312a','#5c443a','#705346','#94715c','#c59370','#fad0aa','#fff2da']
];
const clips=[[12,85,389,291],[457,54,342,325],[866,93,372,232],[43,469,342,309],[427,461,399,337],[864,444,383,345],
 [15,892,379,295],[444,873,350,302],[890,883,302,307]];
function pinImage(c,atlas,i,x,y,w,a=0){
 const rect=clips[i];if(!rect)return;
 const h=w*rect[3]/rect[2];c.save();c.translate(x,y);c.rotate(a);
 const g=grad(c.createRadialGradient(1,4,0,1,4,w*.61),'#53240fb1','#57210944','#53240f00');
 disk(c,1,4,w*.61,g);c.drawImage(atlas,...rect,-w/2,-h/2,w,h);c.restore()
}
function makeQuills(q){
 const random=rnd(84+Math.floor(q.seed*4028)),strands=[];
 const n=round(1.38*q.width);
 for(let layer=0;layer<3;layer++){
  const count=layer===0?n:layer===1?round(n*.76):round(n*1.2);
  for(let i=0;i<count;i++){
   const shift=(i+.56+(random()-.5)*.44)/count*2-1;
   const z=abs(shift),frail=layer===2;
   const width=frail?.19+random()*.41:1.55+random()*2.45;
   const base=layer===0?random()*.11:layer===1?.022+.15*random():random()*.22;
   const height=layer===0?1.02:layer===1?.8+random()*.16:.35+random()*.62;
   const length=clamp(height*(1-z*z*.35)-random()*.085,.28,1);
   strands.push({shift,base,width,length,layer,skew:(random()-.5)*15,shine:random(),rough:random()*.082,
    dark:round(random()*2),highlight:round(random()*2.2)})
  }
 }
 return strands
}
function paintQuills(c,q,coat,fur){
 const pal=shades[coat],N=16,S=13,path=line(q,q.a,N);
 const left=[],right=[];
 for(let i=0;i<=S;i++){left[i]={};right[i]={}}
 function facet(a,b,fill,sliver=false){
  c.beginPath();c.moveTo(left[a].x,left[a].y);
  for(let j=a+1;j<=b;j++)c.lineTo(left[j].x,left[j].y);
  for(let j=b;j>=a;j--){
   const v=sliver?.34:1;
   c.lineTo(left[j].x+(right[j].x-left[j].x)*v,left[j].y+(right[j].y-left[j].y)*v)
  }
  c.closePath();c.fillStyle=fill;c.fill()
 }
 // Keep the root transparent so its filaments disappear into the natural coat.
 const mask=grad(c.createRadialGradient(q.x,q.y-6,1,q.x,q.y-6,q.width*1.35),
   coat===1?'#ad603d5b':'#381a1080','#7d3d231f','#63301900');disk(c,q.x,q.y-6,q.width*1.35,mask);
 for(const f of fur){
  for(let j=0;j<=S;j++){
   const t=j/S,v=clamp(f.base+(f.length-f.base)*t);
   const p=v*N,i=min(N-1,p|0),a=path[i],b=path[i+1],blend=p-i;
   const theta=a.a+(b.a-a.a)*blend,nx=cos(theta),ny=sin(theta);
   const spread=q.width*(.84+.2*sin(PI*v)-.6*v*v);
   const shift=f.shift*spread+f.skew*t*.88+sin(t*7+f.shine*5)*.63;
   const axisX=a.x+(b.x-a.x)*blend+shift*nx,axisY=a.y+(b.y-a.y)*blend+shift*ny;
   const w=f.width*(.23+.86*sin(PI*(t*.93+.07)))*(1-t**5);
   left[j].x=axisX-nx*w;left[j].y=axisY-ny*w;
   right[j].x=axisX+nx*w;right[j].y=axisY+ny*w
  }
  if(f.layer===2){
   c.globalAlpha=.21+f.shine*.29;
   facet(0,S,pal[2+f.highlight*2]);
   continue
  }
  const d=f.dark,hi=f.highlight;
  const a=left[0],b=left[7],e=left[S],z=left[10];
  const base=c.createLinearGradient(a.x,a.y,b.x,b.y);
  base.addColorStop(0,pal[d]+'00');base.addColorStop(.4,pal[d]+'b4');base.addColorStop(.84,pal[1+d]);base.addColorStop(1,pal[2+d]);
  c.globalAlpha=.96;facet(0,8,base);
  const point=c.createLinearGradient(left[7].x,left[7].y,e.x,e.y);
  point.addColorStop(0,pal[2+d]);point.addColorStop(.34+f.rough,pal[d+1]);point.addColorStop(.61+f.rough,pal[5+hi]);point.addColorStop(1,pal[7+(hi%2)]);
  facet(7,S,point);
  const streak=c.createLinearGradient(a.x,a.y,z.x,z.y);
  streak.addColorStop(0,pal[hi]+'00');streak.addColorStop(.63,pal[3+hi]);streak.addColorStop(1,pal[5+hi]);
  c.globalAlpha=.71;facet(0,10,streak,true);c.globalAlpha=.66;facet(10,S,pal[7],true)
 }
 c.globalAlpha=1
}
function create(imgs){
 const animals=[imgs.hazel,imgs.cream,imgs.pepper],cache=[];
 function reset(){
  for(const e of cache)if(e){e.v=e.b=6;e.fur=null}
 }
 function render(c,L,q,live=true){
  if(!live){c.save();paintQuills(c,q,L.coat,makeQuills(q));c.restore();return}
  let entry=cache[q.id];
  if(!entry){
   const cv=layer(502,366);
   entry=cache[q.id]={cv,brush:cv.getContext('2d'),v:6,b:6,fur:makeQuills(q)}
  }
  if(!entry.fur)entry.fur=makeQuills(q);
  if(abs(q.a-entry.v)>.003||abs(q.buzz-entry.b)>.005){
   const ctx=entry.brush;
   ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,502,366);
   ctx.setTransform(2,0,0,2,251-2*q.x,274-2*q.y);
   ctx.save();paintQuills(ctx,q,L.coat,entry.fur);ctx.restore();entry.v=q.a;entry.b=q.buzz
  }
  c.drawImage(entry.cv,q.x-125.5,q.y-137,251,183)
 }
 function face(c,L,t,joy,sneeze){
  if(joy>.02){
   c.save();c.globalAlpha=.54*joy;
   for(const k of [-1,1]){
    const g=grad(c.createRadialGradient(84*k,25,0,84*k,25,29),'#f25b48b3','#f8756148','#ff7d6000');
    disk(c,84*k,25,29,g)
   }
   c.restore()
  }
  if(sneeze<.28){
   c.save();c.globalAlpha=clamp(sin(sneeze/.28*PI)*2.1);
   for(const side of [-1,1]){
    c.save();c.translate(side*52,-3);c.rotate(-side*.095);
    const base=L.coat===2?'#d6b59e':L.coat===1?'#ffeacf':'#edb885';
    const lid=grad(c.createRadialGradient(0,4,5,0,0,35),'#ffe4cd',base,base+'fb',base+'00');
    c.scale(1.14,1);disk(c,0,0,36,lid);
    c.strokeStyle='#6d361d';c.lineCap='round';c.lineWidth=3.42;
    c.beginPath();c.moveTo(-16,4);c.quadraticCurveTo(0,-6,16,4);c.stroke();c.restore()
   }
   c.restore()
  }
 }
 function animal(c,L,locks,pins,live=false,time=0,joy=0,sneeze=4){
  c.save();
  const jitter=live&&sneeze<.54?sin(sneeze*14)*Math.exp(-sneeze*3):0;
  const dy=live?sin(time*2.79)*1.7-joy*1.36+9*jitter:0;
  c.translate(0,dy);
  c.drawImage(animals[L.coat],-150,-145,300,300);
  face(c,L,time,joy,sneeze);
  // Back-to-front separation preserves the central crest even in a deep curl.
  for(let i=0;i<locks.length;i++){
   const j=i%2===0?i/2:locks.length-1-(i>>1);
   render(c,L,locks[j],live)
  }
  for(let i=0;i<3;i++){
   const idx=pins[i];if(idx<0)continue;
   const p=slots[i],a=(i-1)*.28+(live?.023*sin(time*3+i*2):0);
   pinImage(c,imgs.clips,idx,p.x,p.y,idx===7||idx===0?67:55,a)
  }
  c.restore()
 }
 function still(c,L,look){
  const bends=look?.bends||L.target,locks=L.target.map((v,i)=>({...geometry(L,i),a:bends[i]}));
  animal(c,L,locks,look?.pins||L.pins,false,0,.5,9)
 }
 return {animal,reset,still}
}
root.SalonFur={create,layer,disk,grad,rnd,pinImage};
})(root);
const SalonFur=root.SalonFur;

;
/* Daylight salon, portrait photography and tool rendering. Photographs are
   composed directly from the finished style without UI or gesture overlays. */
(function(root){
'use strict';
const {cos,sin,hypot,abs,PI,max,min,round}=Math,tau=PI*2;
const {layer,disk,grad,rnd,pinImage}=SalonFur;
const {slots,clients}=SalonClients;
const {clamp,smooth,correct,line}=SalonGame;
function segment(c,x,y,u,v,col,w){
 c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=col;c.lineWidth=w;c.stroke()
}
function oval(c,x,y,a,b,col){
 c.beginPath();c.ellipse(x,y,a,b,0,0,tau);c.fillStyle=col;c.fill()
}
function rect(c,x,y,w,h,r,col){
 c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=col;c.fill()
}
function arc(c,x,y,r,a,b,col,w=1.6){
 c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(x,y,r,a,b);c.stroke()
}
function shine(c,x,y,w,col){
 c.beginPath();c.moveTo(x,y-w);c.quadraticCurveTo(x,y-w*.08,x+w*.77,y);
 c.quadraticCurveTo(x,y+w*.08,x,y+w);c.quadraticCurveTo(x,y+w*.08,x-w*.77,y);
 c.quadraticCurveTo(x,y-w*.08,x,y-w);c.fillStyle=col;c.fill()
}
function enamel(c,x,y,w,h,r,...cols){rect(c,x,y,w,h,r,grad(c.createLinearGradient(x,y,x+w,y),...cols))}
const gold=['#894019','#e79243','#fffad4','#df994d','#a15122'];
const coral=['#8c3431','#e58070','#ffbb9c','#ea8b7b','#933633'];
function iron(c,hot=false){
 c.save();c.lineCap='round';
 enamel(c,-6,-52,12,10,5,'#391a16','#b5795e','#552114');
 enamel(c,-8,-46,16,50,3,...gold);
 enamel(c,-9,2,18,46,6,...coral);
 enamel(c,-10,0,20,6,2,...gold);
 enamel(c,-6,46,12,5,2,...gold);
 rect(c,-6,11,12,16,4,'#803428');
 disk(c,0,18,3.1,hot?'#abffce':'#fff4be');
 segment(c,6,-38,7,-1,'#884628',4.8);segment(c,5,-38,6,-1,'#ffe9a8',2.2);
 segment(c,6,-4,13,10,'#8f4b29',5.1);segment(c,6,-4,13,10,'#ffe4b7',2.58);
 if(hot){
  disk(c,0,18,9,grad(c.createRadialGradient(0,18,0,0,18,9),'#bcfffdbc','#7bcda400'));
  for(let i=0;i<4;i++){
   segment(c,-6,-39+i*9,4,-36+i*9,'#ad520b66',1)
  }
 }
 c.restore()
}
function comb(c){
 c.save();c.lineCap='round';c.lineJoin='round';
 enamel(c,0,-49,9,98,4,...coral);
 for(let y=-46;y<=6;y+=5){segment(c,4,y,-18,y,'#953c25',3.83);segment(c,4,y-1,-17,y-1,'#fca279',2.64)}
 enamel(c,0,12,10,5,2,...gold);c.restore()
}
function spray(c){
 c.save();
 enamel(c,-16,-17,32,53,8,'#14595c','#a9f0db','#eaffde','#5dbea8','#227067');
 enamel(c,-12,-26,24,10,3,...gold);
 enamel(c,-7,-34,14,9,2,'#124438','#eaffdf','#256955');
 enamel(c,-18,-39,28,8,3,...gold);
 rect(c,-19,-38,6,6,2,'#195145');oval(c,0,6,12.5,15,'#fff7df');
 arc(c,0,6,10.8,0,tau,'#c49653',.89);shine(c,0,6,7.9,'#527163');
 enamel(c,-14,30,28,6,2,...gold);c.restore()
}
function photoCamera(c){
 c.save();rect(c,-10,-20,20,8,3,'#fffdea');rect(c,-26,-15,52,34,7,'#fffbe2');
 disk(c,0,2,11.3,'#8b4133');disk(c,0,2,7.7,'#fdf7dc');disk(c,0,2,5.8,'#8b4133');
 disk(c,-1,-1,1.58,'#fff');disk(c,17,-8,2.6,'#be653e');c.restore()
}
const cushions=[];
function cushionMaterial(z){
 const tile=layer(960,216),g=tile.getContext('2d');
 const col=[['#a84c45','#ec9184','#ffbf9f'],['#23655a','#62a492','#b3e4c2'],['#81517a','#b1739f','#f8c6d9'],
  ['#955c2e','#ca8955','#ffce88'],['#3d6688','#72a0b9','#bbe3e4'],['#9e5041','#d27f61','#ffb798']][z%6];
 g.save();g.scale(3,3);g.translate(160,31);
 
 const depth=g.createLinearGradient(0,-21,0,33);
 depth.addColorStop(0,col[0]);depth.addColorStop(.23,col[1]);depth.addColorStop(.38,col[2]);depth.addColorStop(.72,col[1]);depth.addColorStop(.95,col[0]);
 rect(g,-150,-25,300,66,0,depth);
 for(let j=-13;j<=13;j++){
  const a=j/13,outer=sin(a*1.55)*157,inner=sin(a*1.55)*119;
  const seam=()=>{g.beginPath();g.moveTo(inner,-25);g.bezierCurveTo(outer*.89,-11,outer+sin(j*2.13)*4,2,outer,31);g.stroke()};
  for(const [col,w] of [['#4c1f1609',9],['#421b1211',6],['#4c1e1120',3],['#41130842',1]]){
   g.lineWidth=w;g.strokeStyle=col;seam()
  }
  g.translate(2,0);g.lineWidth=1.3;g.strokeStyle='#fff4d638';seam();g.translate(-2,0)
 }
 const side=grad(g.createLinearGradient(-145,0,145,0),'#40140859','#ffefda1b','#45160808','#471d0d20','#2105006b');
 rect(g,-149,-28,298,80,0,side);
 g.save();g.translate(1,-19);g.scale(1,.21);
 disk(g,0,0,147,grad(g.createRadialGradient(0,0,0,0,0,147),'#230600cc','#24040195','#360e0349','#2e170800'));g.restore();
 g.restore();
 const pixels=g.getImageData(0,0,tile.width,tile.height),rgba=pixels.data,toss=rnd(294+z);
 for(let i=0;i<rgba.length;i+=4)if(rgba[i+3]){
  
  const pix=i>>2,ux=((pix%tile.width+.5)/3-160)/145,uy=(((pix/tile.width|0)+.5)/3-37)/27;
  rgba[i+3]=rgba[i+3]*clamp((1-ux*ux-uy*uy)*47+.5);
  if(!rgba[i+3])continue;
  const q=(toss()-.5)*23+sin(i*.75)*2.1;
  rgba[i]+=q;rgba[i+1]+=q;rgba[i+2]+=q
 }
 g.putImageData(pixels,0,0);
 g.scale(3,3);g.translate(160,31);
 for(const [y,col,w] of [[8,'#653915a3',2.71],[6.94,'#ebad64',1.94],[6.6,'#fff4bf',.77]]){
  g.beginPath();g.ellipse(0,y,144,19,0,.014,PI-.014);g.strokeStyle=col;g.lineWidth=w;g.stroke()
 }
 g.save();g.translate(0,12);g.scale(1.8,1);
 disk(g,0,0,24,grad(g.createRadialGradient(0,0,0,0,0,24),'#502311ac','#45120326','#39160900'));g.restore();
 disk(g,0,14,7,'#4e1b0a');disk(g,0,12.5,6.74,grad(g.createLinearGradient(-7,7,8,17),...gold));
 disk(g,0,12.5,4.8,grad(g.createRadialGradient(-1,10,0,0,13,5),'#fffae1','#ffd383','#a05023'));
 return tile
}
function puff(c,z){
 if(!cushions[z])cushions[z]=cushionMaterial(z);
 c.save();c.translate(0,122);
 c.scale(1,.16);
 disk(c,3,160,161,grad(c.createRadialGradient(3,160,76,3,160,161),'#451c1274','#47200d40','#49150800'));
 c.scale(1,6.25);c.drawImage(cushions[z],-160,-31,320,72);c.restore()
}
function create(game,imgs,canvas){
 const s=game.s,c=ctx,scene=layer(1),fur=SalonFur.create(imgs);
 const m={x:210,y:430,h:831,z:1,base:587,dpr:1};
 const sparks=[];
 let tick=0;
 function backdrop(g,w,h,base){
  const H=1253,gap=2;
  g.drawImage(imgs.salon,0,0,1024,H,w*-.006,-gap,w*1.012,base+gap+.7);
  g.drawImage(imgs.salon,0,H-1,1024,1537-H,w*-.006,base-.5,w*1.012,h-base+1.1)
 }
 function resize(h,top,bottom,pixel){
  const u=h-top-bottom,z=clamp((u-276)/451,.78,1.125),y=round(top+u*.524+5),base=y+z*139;
  Object.assign(m,{h,y,z,base,top,bottom,dpr:clamp(pixel,1,2.6)});
  scene.width=round(m.dpr*420);scene.height=round(m.dpr*h);
  const b=scene.getContext('2d',{alpha:false});b.scale(m.dpr,m.dpr);backdrop(b,420,h,base);
  const v=b.createLinearGradient(0,0,0,h);
  v.addColorStop(0,'#83392d42');v.addColorStop(.136,'#fff1d627');v.addColorStop(.45,'#fff0e400');
  v.addColorStop(.96,'#ffdfb82a');v.addColorStop(1,'#bf775749');
  b.fillStyle=v;b.fillRect(0,0,421,h+1);
  return m
 }
 function icon(cv,name,num){
  cv.width=cv.height=144;const g=cv.getContext('2d');g.translate(72,72);
  g.scale(1.4,1.4);
  if(name==='iron'){g.rotate(.68);iron(g)}
  if(name==='comb'){g.rotate(.73);comb(g)}
  if(name==='spray'){g.rotate(.22);g.scale(1.14,1.14);spray(g)}
  if(name==='clip')pinImage(g,imgs.clips,num??0,0,0,87,-.12);
  if(name==='photo'){g.scale(1.38,1.38);photoCamera(g)}
 }
 function portrait(cv,id,look,thumb=false){
  const L=clients[id-1],w=thumb?355:1080,h=thumb?355:1350;
  cv.width=w;cv.height=h;
  const g=cv.getContext('2d',{alpha:false}),W=420,H=420*h/w,scale=thumb?1.088:1.115;
  const y=thumb?247:311;
  g.setTransform(w/W,0,0,w/W,0,0);
  backdrop(g,W,H,y+139*scale);
  const t=rnd(id*125);
  for(let i=0;i<(thumb?8:29);i++){
   const x=t()*W,v=52+t()*(H-141),r=4+11*t();
   if(abs(x-210)<139&&abs(v-y)<158)continue;
   disk(g,x,v,r,grad(g.createRadialGradient(x,v,0,x,v,r),'#fff8cba8','#fff3bc7d','#fff7cb04'));
   if(i%3===0)shine(g,x,v,r*.74,'#fffeda')
  }
  g.save();g.translate(W*.5,y);g.scale(scale,scale);
  fur.still(g,L,look);puff(g,L.accent,0);
  for(const sign of [-1,1]){
   shine(g,sign*144,-98,6.9,'#fff8bd');shine(g,sign*153,-81,3.5,'#fffcde')
  }
  g.restore();
  return cv
 }
 function event(k,x,y){
  const count=k==='curl'?12:k==='snap'?16:k==='seal'?7:k==='sneeze'?28:k==='camera'?26:0;
  for(let i=0;i<count;i++){
   const a=i*2.399+Math.random()*.26,v=29+Math.random()*79;
   sparks.push({x,y,k,vx:cos(a)*v,vy:sin(a)*v+(k==='sneeze'?117:-53),t:0,l:.41+Math.random()*.41,r:1.6+Math.random()*4})
  }
 }
 function effects(dt){
  const hand=s.hand;
  if(hand?.kind==='spray'){
   tick+=dt;
   while(tick>.012){
    tick-=.012;
    sparks.push({x:hand.x+42,y:hand.y-22,k:'mist',vx:-126-Math.random()*95,vy:8+Math.random()*116,
     t:0,l:.32+Math.random()*.32,r:.8+Math.random()*2.22})
   }
  }
  for(let i=sparks.length-1;i>=0;i--){
   const p=sparks[i];p.t+=dt;
   if(p.t>=p.l){sparks.splice(i,1);continue}
   p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=dt*(p.k==='mist'?-147:132);
   const f=p.t/p.l;
   c.globalAlpha=min(1,(1-f)*2.47);
   if(p.k==='sneeze'||p.k==='mist'){
    disk(c,p.x,p.y,p.r,'#fff5e0ab');disk(c,p.x-.37,p.y-.67,p.r*.52,'#fff')
   }else shine(c,p.x,p.y,p.r*(1-f*.39),p.k==='seal'?'#b2ffef':i%2?'#fffbdc':'#ffdd77')
  }
  c.globalAlpha=1
 }
 function guide(q){
  const t=s.time,h=s.hand,g=q.goal,curl=abs(g)>.77;
  const x=q.ax,y=q.ay,aimX=g?(g>0?1:-1)*(curl?59:32):0,aimY=g?0:-42;
  const selected=h?.q===q;
  const ready=selected&&h.moved>9&&game.styled(q,h.value);
  const p=selected?1:.5+.5*sin(t*4.16);
  c.save();c.translate(x,y);
  if(!selected||!ready){
   c.save();c.rotate(atan(aimY,aimX));
   const d=hypot(aimX,aimY)+4*p;
   const col='#fffadb';
   for(const [w,v] of [[6,'#763015bd'],[3.2,col]]){
    segment(c,5,0,d,0,v,w);
    c.beginPath();c.moveTo(d-7,-6.6);c.lineTo(d,0);c.lineTo(d-7,6.6);c.lineJoin='round';c.lineWidth=w;c.strokeStyle=v;c.stroke()
   }
   if(curl){
    segment(c,d-13,-5,d-7,0,col,2.23);segment(c,d-7,0,d-13,5,col,2.23)
   }
   c.restore()
  }
  const radius=10.5+1.52*p;
  arc(c,0,0,radius+5.7*p,0,tau,'#fff7d084',1.36);
  disk(c,0,0,radius+1.54,'#81311ec9');disk(c,0,0,radius,ready?'#277654':'#c45d3e');
  arc(c,0,0,radius,0,tau,'#fff7c2',1.9);
  if(ready){
   c.beginPath();c.moveTo(-5,0);c.lineTo(-1,4);c.lineTo(6,-5);c.strokeStyle='#fff';c.lineWidth=2.64;c.stroke()
  }else disk(c,0,0,3.68,'#fff5d8');
  c.restore()
 }
 function atan(y,x){return Math.atan2(y,x)}
 function hints(){
  if(s.phase==='flash'||s.shootable)return;
  const hand=s.hand,t=s.time;
  for(const q of s.locks){
   if(q.glow>0){
    c.globalAlpha=q.glow;shine(c,q.ax,q.ay,11,'#fff3b7');c.globalAlpha=1
   }
   if(q.set&&s.tool==='spray'){
    disk(c,q.ax,q.ay,7.7,'#20594cd9');arc(c,q.ax,q.ay,7.7,0,tau,'#e7fff2');
    segment(c,q.ax-3,q.ay,q.ax,q.ay+3,'#fff',1.8);
    segment(c,q.ax,q.ay+3,q.ax+4.2,q.ay-3,'#fff',1.8)
   }
  }
  if(s.tool==='clip'){
   for(let i=0;i<3;i++){
    const a=slots[i],pin=s.L.pins[i];
    if(pin<0||pin===s.pins[i])continue;
    const r=26+2.3*sin(t*4);
    disk(c,a.x,a.y,r,'#f9e9ba46');c.setLineDash([3.5,3.5]);
    arc(c,a.x,a.y,r,0,tau,'#753515da',3.3);arc(c,a.x,a.y,r,0,tau,'#fff6bb',1.8);c.setLineDash([]);
    if(s.pins[i]<0)shine(c,a.x,a.y,8.4,'#fff8d1')
   }
  }else if(s.tool==='spray'){
   for(const q of s.locks)if(correct(q)&&!q.set&&q.goal!==0){
    arc(c,q.ax,q.ay,13.2+sin(t*4)*1.4,0,tau,'#60cbab',3);
    shine(c,q.ax,q.ay,7.8,'#eaffee')
   }
  }else if(hand?.q)guide(hand.q);
  else if(s.current)guide(s.current);
  if(hand){
   c.save();
   if(hand.kind==='clip'){
    if(hand.moved>7||!hand.clipOrigin)pinImage(c,imgs.clips,s.pick,hand.x,hand.y,62,-.06)
   }else if(hand.kind==='spray'){
    c.translate(hand.x+52,hand.y+7);c.rotate(.26);c.scale(.91,.91);spray(c)
   }else{
    const q=hand.q,path=line(q,q.a,12),k=path[9];
    c.translate(k.x,k.y);c.rotate(hand.kind==='iron'?1.07+hand.value*.81:.62);
    c.scale(.83,.83);if(hand.kind==='iron')iron(c,true);else comb(c)
   }
   c.restore()
  }
 }
 function paint(dt){
  c.setTransform(1,0,0,1,0,0);host.drawWorld(c,scene,0,0);
  c.save();c.scale(m.dpr,m.dpr);c.translate(m.x,m.y);c.scale(m.z,m.z);
  c.lineCap='round';c.lineJoin='round';
  const f=s.warning?sin(s.time*33)*clamp((2.15-s.clock)*.5):0;
  c.rotate(f*.015);
  fur.animal(c,s.L,s.locks,s.pins,true,s.time,s.joy,s.sneeze);
  puff(c,s.L.accent,0);
  if(s.warning&&s.sneeze>.39){
   for(let k=0;k<3;k++){
    const x=122+k*13,y=-61+k*14;
    segment(c,x,y,x+8,y-9+sin(s.time*11+k)*3,'#9a401976',4.63);
    segment(c,x,y,x+8,y-9+sin(s.time*11+k)*3,'#fff8be',2.46)
   }
  }
  if(s.shootable){
   for(let i=0;i<6;i++){
    const a=i*1.22,r=5+sin(s.time*3.8+i)*2.14;
    shine(c,(i%2?1:-1)*(136+13*(i%3)),(i%3)*64-103+5*sin(s.time*2+a),r,'#fff9c5')
   }
  }
  hints();effects(dt);c.restore();
  if(s.phase==='flash'){
   c.save();c.globalAlpha=clamp(1-s.phaseTime/.36);c.fillStyle='#fffef3';c.fillRect(0,0,canvas.width,canvas.height);c.restore()
  }
 }
 function reset(){sparks.length=tick=0;fur.reset()}
 return {m,reset,resize,portrait,icon,event,paint}
}
root.SalonView={create}
})(root);
const SalonView=root.SalonView;


const {clients,chapters,slots,accessories}=SalonClients;
const {clamp}=SalonGame,{layer,disk,grad}=SalonFur;
const {abs,min,max,floor,sin,PI,hypot,round}=Math;
const c=ctx;
let held=null,delta=0,view=null;
const game=SalonGame.create((name,x,y,v)=>{
 host.fx(name,v);
 if(view)view.event(name,x,y);
 if(name==='camera'||name==='sneeze'||name==='snap')host.buzz()
});
const s=game.s;
view=SalonView.create(game,images,canvas);
const m=view.resize(H,0,0,dpr);
const half=W*.5,space=m.y-210*m.z-58;
const deck=m.base+18*m.z,bottom=H-clamp(.021*H,13,23);
const toolH=clamp((bottom-deck)*.56,63,91),toolY=bottom-toolH,hintY=(deck+toolY)*.5;
const headY=58+space*.5+9,titleSize=clamp(space*.36,31,39);
const sample=clamp(space-52,58,106),photoX=340;
const preview=layer(1),icons={},items=[],barY=m.base-19;
const albumY=headY+25;
const frame=grad(c.createLinearGradient(0,-67,49,67),'#fffefb','#fff6df');
const chip=grad(c.createLinearGradient(0,0,0,toolH),'#fffdf7','#ffedcd');
const picked=grad(c.createLinearGradient(0,0,0,toolH),'#fff3d4','#ffc58c');
const closed=grad(c.createLinearGradient(0,0,0,toolH),'#db7966','#ad4038');
const opened=grad(c.createLinearGradient(0,0,0,toolH),'#4aa78b','#19644e');
const warm='#713724',green='#1b634f',danger='#a53519';
const names={iron:'卷发棒',comb:'梳直',spray:'定型喷雾',clip:'发饰',photo:'拍照'};
let picture=null,latest=0;
function icon(name,id){
 const key=name+(id==null?'':id);
 if(!icons[key]){const cv=layer(1);view.icon(cv,name,id);icons[key]=cv}
 return icons[key]
}
function label(str,x,y,size,color,w,align='center',font=host.sans,bold=660){
 host.text(String(str),x,y,size,color,bold,w,align,font)
}
function hint(){
  const m=s.hand,L=s.L,q=m?.q||s.current;
  let text='',tone='';
  if(s.shootable){text='做好啦，拍张发型照！';tone='good'}
  else if(s.warning){text='要打喷嚏了，快定型！ '+Math.max(.1,s.clock).toFixed(1)+'s';tone='warn'}
  else if(m?.q&&m.moved>9){
   if(game.styled(q,m.value)){text='卷度刚好，现在松手';tone='good'}
   else if(q.goal===0)text='向上梳直这一撮';
   else if(Math.sign(m.value)!==Math.sign(q.goal))text='换个方向，往'+(q.goal>0?'右':'左')+'卷';
   else text=abs(q.goal)>.75?'再拉远一点':'往回收一点'
  }else if(s.notice>0){text=s.note;tone=s.tone}
  else if(s.tool==='clip')text=s.slot>=0?accessories[L.pins[s.slot]]+'放在'+slots[s.slot].name:'饰品戴好啦，换卷发棒继续';
  else if(s.tool==='spray')text=s.untreated?'喷雾扫过绿色亮圈，锁住卷度':s.miss?'换卷发棒，接着烫下一撮':'定型好了，换发饰吧';
  else if(!s.miss&&s.damp)text='换定型喷雾，扫过卷好的刺';
  else if(!s.miss&&s.pinLeft)text='打开“发饰”，照照片戴好';
  else if(s.tool==='comb')text='沿着这撮刺向上梳直';
  else if(q){
   const side=q.goal>0?'右':'左';
   text=q.goal===0?'按住亮点向上梳直':L.chapter<=1?'按住亮点，往'+side+'拖再松手':abs(q.goal)>.75?'按住向'+side+'长拖，做个大卷':'向'+side+'短拖，卷个小弯'
  }

  return {text,tone}
}
function record(n){
 const L=clients[n-1],style=host.data.styles?.[n-1];
 if(!style||!L||!Array.isArray(style.bends)||style.bends.length!==L.target.length||
    style.bends.some((v,i)=>!Number.isFinite(v)||abs(v-L.target[i])>.131)||
    !Array.isArray(style.pins)||style.pins.length!==3||style.pins.some((v,i)=>v!==L.pins[i]))return null;
 return style
}
function recent(){
 const n=host.data.recent;
 if(record(n))return n;
 for(let i=36;i>0;i--)if(record(i))return i;
 return 0
}
function remember(){
 const result=game.result();
 if(!result)return;
 if(!Array.isArray(host.data.styles))host.data.styles=[];
 host.data.styles[s.level-1]=result;
 latest=host.data.recent=s.level;host.commit()
}
function showPhoto(n,reference=false){
 const L=clients[n-1];if(!L){host.showBoard();return}
 const look=reference?null:record(n);
 if(!reference&&!look&&!host.data.best?.[n-1]){host.showBoard();return}
 if(!picture)picture=layer(1);
 view.portrait(picture,n,look,false);
 host.present(picture,(reference?'目标造型':look?'我的作品':'造型图鉴')+' · '+L.name+'的'+L.title)
}
function prep(){
 latest=recent();
 view.portrait(preview,s.level,null,true);
 const tools=['iron','comb'];
 if(s.L.fixed)tools.push('spray');
 if(s.L.dress)tools.push('clip');
 tools.push('photo');
 const gap=8,w=min(106,(W-42-(tools.length-1)*gap)/tools.length);
 const left=(W-w*tools.length-(tools.length-1)*gap)*.5;
 items.length=0;
 for(const [i,name] of tools.entries()){
  items.push({name,x:left+i*(gap+w),w,src:icon(name)})
 }
 if(s.L.dress)for(const n of s.L.tray)icon('clip',n)
}
function heading(){
 c.save();c.translate(147,headY-14);c.rotate(-.031);
 label('给刺猬烫个头',0,2.5,titleSize,'#fff8dd',252,'center',host.font,400);
 label('给刺猬烫个头',0,0,titleSize,'#773924',252,'center',host.font,400);c.restore();
 const L=s.L,book=L.name+' · '+L.title;
 if(latest){
  label(book,106,albumY+1.4,16.8,'#fff8dd',157);label(book,106,albumY,16.8,warm,157);
  host.box(191,albumY-15.2,74,30.4,15,'#fff5e3e8','#ad704a94',1);
  label('看作品',228,albumY,14.8,'#8b432e',65)
 }else{
  label(book,146,albumY+1.4,17.6,'#fff8dd',210);label(book,146,albumY,17.6,warm,210)
 }
 c.save();c.translate(photoX,headY);c.rotate(.062);
 const left=-sample*.5,top=-sample*.5-9;
 host.box(left-5,top-2,sample+14,sample+34,4,'#79361b3b');
 host.box(left-7,top-7,sample+14,sample+34,4,frame,'#cd916688',.76);
 c.drawImage(preview,left,top,sample,sample);
 label('目标造型',0,top+sample+13,15.1,'#85422e',sample+3,'center',host.font,400);
 c.save();c.translate(0,top-6);c.rotate(-.136);c.fillStyle='#efb07ac9';c.fillRect(-24,-6,48,12);
 c.fillStyle='#ffd9b26b';for(let q=-23;q<24;q+=6)c.fillRect(q,-6,2,12);c.restore();
 c.restore()
}
function progress(){
 const h=hint(),col=h.tone==='warn'?danger:h.tone==='good'?green:warm;
 const length=min(295,h.text.length*17.4),x=(W-length-84)*.5;
 const y=hintY;
 label(h.text,x,y+1.48,17,'#fffce3',length,'left');
 label(h.text,x,y,17,col,length,'left');
 host.box(x+length+12,y-13,72,26,13,'#fff7e8d0','#ad71516c',1);
 label(s.done+' / '+s.total,x+length+48,y,16,'#7d4632',65)
}
function rack(){
 for(const a of items){
  const {x,w,name,src}=a,active=s.tool===name,isPhoto=name==='photo',ok=isPhoto&&s.shootable;
  const fg=isPhoto?'#fffbdd':warm,shadow=ok?'#0b493c':isPhoto?'#843125':active?'#b85832':'#c78e69';
  const border=ok?'#19694e':isPhoto?'#9e4236':active?'#b95738':'#c48a60ad';
  c.save();c.translate(x,toolY+(ok?-1.4+1.4*sin(s.time*4.2):0));
  host.box(0,4.6,w,toolH,20,'#84341024');
  host.box(0,3,w,toolH,19,shadow);
  host.box(0,0,w,toolH,19,ok?opened:isPhoto?closed:active?picked:chip,border,1.25);
  if(active){
   host.box(3,3,w-6,toolH-6,16,'#ffffff03','#fff0c5',1.5);
   c.beginPath();c.moveTo(w*.5-7,1);c.lineTo(w*.5,-6);c.lineTo(w*.5+7,1);
   c.fillStyle='#fff4d6';c.fill();c.strokeStyle=border;c.lineWidth=1.2;c.stroke()
  }
  const size=min(w-2,toolH-24);
  c.drawImage(src,(w-size)*.5,(toolH-20-size)*.5,size,size);
  label(names[name],w*.5,toolH-13.5,15.5,fg,w-8);
  c.restore()
 }
}
function trayVisible(){return s.tool==='clip'&&!s.shootable&&s.pinLeft>0}
function tray(){
 if(!trayVisible())return;
 c.save();c.translate(half,barY);
 if(s.hand?.kind==='clip'&&s.hand.moved>12)c.globalAlpha=.47;
 host.box(-112,-51,224,93,23,'#51200829');host.box(-112,-54,224,93,22,'#fff9eaf6','#af654866',1);
 label('选一件，拖到亮圈里',0,-35,14.4,warm,183);
 for(const [i,n] of s.L.tray.entries()){
  const x=(i-1)*68,chosen=s.pick===n;
  disk(c,x,6,28,chosen?'#aa5b39':'#edd4b7');
  disk(c,x,6,chosen?25.7:26.8,chosen?'#ffe2c2':'#fff2df');
  c.drawImage(icon('clip',n),x-25,-19,50,50)
 }
 c.restore()
}
function cancel(){held=null;game.release(true)}
return {
 reset(n){cancel();game.reset(n);view.reset();delta=0;prep()},
 tick(dt){
  game.tick(dt);delta=min(.084,delta+max(0,dt));
  host.loop('ambient',s.phase==='play'&&(s.hand?.kind==='iron'||s.hand?.kind==='spray')?1:0)
 },
 draw(){
  c.save();view.paint(delta);delta=0;
  c.setTransform(dpr,0,0,dpr,0,0);c.lineCap='round';c.lineJoin='round';
  if(s.phase!=='flash'){heading();progress();rack();tray()}
  c.restore()
 },
 input(type,px,py,key){
  if(type==='cancel'){cancel();return}
  const x=(px-m.x)/m.z,y=(py-m.y)/m.z;
  if(type==='down'){
   if(held!==null||!['ready','play'].includes(s.phase))return;
   if(abs(px-photoX)<sample*.5+13&&abs(py-headY)<sample*.5+22){
    host.fx('button');showPhoto(s.level,true);return
   }
   if(latest&&abs(px-228)<43&&abs(py-albumY)<19){
    host.fx('button');showPhoto(record(s.level)?s.level:latest);return
   }
   if(py>=toolY-6&&py<=toolY+toolH+6){
    const item=items.find(a=>px>=a.x-3&&px<=a.x+a.w+3);if(!item)return;
    if(item.name==='photo'){
     if(game.shoot())remember();else host.fx('button')
    }else if(game.tool(item.name))host.fx('button');
    return
   }
   if(trayVisible()&&abs(px-half)<114&&py>barY-55&&py<barY+42){
    for(let i=0;i<3;i++)if(hypot(px-half-(i-1)*68,py-barY-6)<32){
     if(game.tool('clip',s.L.tray[i])&&game.press(x,y,true)){held=key;host.fx('button')}
     return
    }
    return
   }
   if(y< -232||y>85)return;
   if(game.press(x,y))held=key;
   return
  }
  if(held===null||key!==held)return;
  if(s.hand&&hypot(x-s.hand.x,y-s.hand.y)>.05)game.move(x,y);
  if(type==='up'){held=null;game.release(false)}
 },
 phase(){return s.phase==='ready'||s.phase==='win'?s.phase:'play'},
 stars(){return s.stars||0},
 summary(){return s.L.name+'的'+s.L.title+' · '+s.score+' 分'},
 levelName(n){const L=clients[n-1];return L.name+' · '+L.title},
 chapterName(i){return chapters[i].name},
 extra(){return [{label:'查看发型照',act(){showPhoto(s.level)}}]},
 collection(n){showPhoto(n)},
 suspend(){cancel();host.loop('ambient',0)},
 dispose(){cancel();host.loop('ambient',0);picture=null}
}

}
