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
})(globalThis);
