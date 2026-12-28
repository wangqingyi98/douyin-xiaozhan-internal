export const art={"atlas":"detail/assets/atlas.png","table":"detail/assets/table.jpg"};
export const sounds={"boil":"detail/assets/boil.mp3","broth":"detail/assets/broth.mp3","bump":"detail/assets/bump.mp3","caught":"detail/assets/caught.mp3","click":"detail/assets/click.mp3","cool":"detail/assets/cool.mp3","escape":"detail/assets/escape.mp3","frost":"detail/assets/frost.mp3","ladle":"detail/assets/ladle.mp3","lock":"detail/assets/lock.mp3","lose":"detail/assets/lose.mp3","scoop":"detail/assets/scoop.mp3","start":"detail/assets/start.mp3","warn":"detail/assets/warn.mp3","warning":"detail/assets/warning.mp3","win":"detail/assets/win.mp3","wrong":"detail/assets/wrong.mp3"};
export function create(host){
const root={};const {canvas,ctx,W,H,dpr,images}=host;
/* Hand-authored broths, cooling routes, crossings, boil patterns and utensil sequences.
   Coordinates are in 356 table units, with the origin at the centre of the pan. */
(function(root){
'use strict';
const chapters=[
 ['虾滑入锅','靠近冻豆腐，蓝圈转满就降温。'],
 ['麻辣沸点','看红圈预警，避开翻涌的滚油。'],
 ['鸳鸯过桥','从缺口换锅。白汤升温慢，水流反着转。'],
 ['筷下留虾','筷尖会追你，红圈锁定后往外滑。'],
 ['冰火接力','按数字顺序降温。先认准亮着的那块。'],
 ['漏勺来了','躲开漏勺，最后一块降温后还要逃过一捞。']
].map(([name,hint])=>({name,hint}));
const anchors={
 a:[-94,-91],b:[1,-126],c:[94,-91],d:[-126,-4],e:[-60,-40],f:[60,-40],
 g:[126,-4],h:[-102,78],i:[0,117],j:[102,78],k:[-62,54],l:[64,56],m:[0,0]
};
const bridges={mid:[0],top:[-65],low:[65],both:[-71,71]};
const levels=[];
// A cube letter is a seat. Later seats surface as earlier cubes dissolve.
// f = a feint, x = a committed chopstick pinch, o = a lifting strainer.
function dish(name,hint,route,start,heat,spin,extra={}){
 const id=levels.length+1,chapter=Math.floor((id-1)/6);
 const L={id,chapter,name,hint,route,start,heat,spin,visible:3,charge:.82,
  bubbles:'',wave:0,reach:.36,ordered:false,drift:4,gate:'',pat:'',gap:3.6,grace:1.1,
  final:chapter===5,...extra};
 if(!route.length||[...route,start,...L.bubbles].some(k=>!anchors[k]))throw Error('Bad route '+id);
 L.gates=bridges[L.gate]||[];L.total=route.length;
 levels.push(Object.freeze(L))
}
// 1–6. Move, rest, read the ring and learn where another cube enters.
dish('火锅里别装熟','拖虾滑，贴住两块冻豆腐','ac','i',7,.08,{drift:2,charge:.72});
dish('来回冰一下','贴住豆腐，等蓝圈转满','dj','c',8,.17,{drift:7});
dish('三口冰镇','任选顺序，靠近三块豆腐','bgh','m',9,-.24);
dish('豆腐会漂','跟住正在漂动的冻豆腐','hcg','a',9,.28,{drift:14,wave:1});
dish('一块接一块','豆腐化掉后，新的会冒上来','ehcj','g',9.8,-.3,{visible:2,drift:9});
dish('翻滚的红汤','借回流穿过四块冻豆腐','adgj','i',10,.47,{wave:2,drift:12});
// 7–12. Pulsing heat pockets and nonuniform currents.
dish('滚油冒泡','绕开沸腾的红圈','cgah','i',10,.12,{bubbles:'m',visible:2});
dish('小火快跑','小火山快喷时，先绕开','hdjb','f',10.4,-.32,{bubbles:'ek',wave:1});
dish('辣浪来回','留意回头浪，别被冲进滚油','bjhcg','m',10.5,.25,{bubbles:'fl',wave:3});
dish('大火收汁','等油花散开，抄近路降温','cjak','d',11,-.34,{bubbles:'mf',drift:14,charge:1});
dish('豆腐接龙','看新豆腐从哪边冒出来','fhdaj','j',10.6,.42,{visible:2,bubbles:'bc',wave:2});
dish('麻辣漩涡','看准空档穿过三处沸点','abjgh','m',11.8,-.53,{bubbles:'efk',drift:13,wave:1});
// 13–18. The curved divider collides with the player except at the marked cuts.
dish('鸳鸯开锅','从中间的缺口游到白汤','acg','h',9.6,.31,{gate:'mid',drift:3});
dish('从上面走','从上边的缺口换锅','dcjh','a',10,.32,{gate:'top',visible:2});
dish('小桥在下','先找下边的缺口，白汤升温慢','hgfk','d',10.8,-.31,{gate:'low',bubbles:'e'});
dish('双桥会','上下两个缺口，挑近的走','acjgk','h',11,-.45,{gate:'both',drift:10,wave:1});
dish('海底热浪','避开红圈，别被回流推走','kgahc','j',11.7,.42,{gate:'mid',bubbles:'ej',visible:2,wave:3});
dish('白汤也会烫','白汤降速，红汤穿桥','ajgchd','k',12.2,-.47,{gate:'both',bubbles:'ef',drift:11,wave:2});
// 19–24. An incoming pair follows briefly, then commits to the marked patch.
dish('试试熟没熟','红圈一停，马上游出去','dgac','i',9.4,.18,{pat:'x',gap:4.4,grace:1.05});
dish('虚晃一筷','虚线是假动作，实线才会夹','bjhdg','c',10.5,-.23,{pat:'fx',gap:3.1,grace:.65});
dish('别等夹紧','锁定之后，再从侧面溜走','hjcad','e',10.7,.39,{pat:'xx',gap:3.05,drift:10,wave:1});
dish('隔锅偷夹','筷子会越过隔板，走桥换边','dgjac','h',10,.25,{gate:'mid',pat:'xfx',gap:3.25});
dish('油上加筷','躲筷尖时绕开红油沸点','ahbcjg','m',11.3,-.39,{pat:'fx',gap:2.85,bubbles:'fl',wave:2});
dish('两双筷子','两边轮着夹你，别停在原地','achjgd','k',11.4,.4,{pat:'xxf',gap:2.72,gate:'both',bubbles:'e',drift:12});
// 25–30. Ordered targets create a different route-planning problem.
dish('按号降温','先贴 1 号，再找亮起的下一块','adgj','i',9,.21,{ordered:true});
dish('冰火之字路','按数字走，别撞上辣油','hgcda','k',10.2,-.34,{ordered:true,bubbles:'m',drift:8});
dish('上桥下桥','换锅时从最近的缺口钻过','acjhd','k',10,.32,{ordered:true,gate:'both',wave:1});
dish('借我一块冰','筷子锁定，先躲开再回去','jakgb','e',10.8,-.3,{ordered:true,pat:'xfx',gap:3.42});
dish('绕个回字','找上方缺口，按顺序走完两锅','dacjgh','k',10.7,.34,{ordered:true,gate:'top',bubbles:'ef',wave:1});
dish('大厨催单','一边认数字，一边防真夹','agdhjc','k',10.9,-.38,{ordered:true,gate:'both',pat:'fxx',gap:3.35,bubbles:'l'});
// 31–36. A final lift is always telegraphed after the last cube.
dish('漏勺探底','吸完冷气，再躲开最后一捞','acj','h',9,.22,{pat:'o',gap:5,grace:.64});
dish('大圈别停','漏勺落下前，离开大圈','agdhc','j',10.2,-.26,{pat:'o',gap:3.75,wave:3,bubbles:'m'});
dish('先夹再捞','小圈是筷子，大圈是漏勺','jacdh','g',10.6,.39,{pat:'xo',gap:3.46,drift:13});
dish('鸳鸯大捞','借白汤绕开漏勺，从桥下过','cjhadg','k',10.7,-.33,{gate:'low',pat:'ofo',gap:3.36,bubbles:'e'});
dish('有序逃离','按号降温，躲过假夹与真捞','dachjg','k',10.3,.38,{gate:'both',pat:'fox',gap:3.34,ordered:true,wave:2});
dish('压锅的虾滑','六次接力，最后一捞先离开红圈','aghdcj','k',10.9,-.43,{gate:'both',pat:'xofxo',gap:3.03,ordered:true,bubbles:'ef',wave:1,drift:8});
root.HotpotDishes={levels,chapters,anchors}
})(root);
const HotpotDishes=root.HotpotDishes;

;
/* Hotpot escape. A fixed 1/120 s step resolves steam, heat, spring steering,
   sliding contacts with square food, and stateful cooks' attacks. */
(function(root){
'use strict';
const {levels,anchors}=HotpotDishes;
const {sin,cos,hypot,max,min,abs,atan2,PI}=Math;
const TAU=2*PI,R=178,step=1/120;
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x;
const smooth=t=>(t=clamp(t),t*t*(3-2*t));
const wall=y=>24*sin(y/55);
const passage=(L,y)=>!L.gate||L.gates.some(k=>abs(k-y)<=28.5);
function white(L,x,y){return !!L.gate&&x>wall(y)}
function bearing(L,x,y){return L.gate?Math.sign(x-wall(y))||1:0}
function create(onEvent=()=>{}){
 const s={};
 let accum=0,bumpAt=0;
 function emit(k,force=1){onEvent(k,clamp(force))}
 function phase(to){s.phase=to;s.phaseTime=0}
 function reset(n=1){
  const id=clamp(n|0,1,36),L=levels[id-1],[x,y]=anchors[L.start];
  Object.assign(s,{L,level:id,phase:'ready',phaseTime:0,time:0,elapsed:0,stars:0,score:0,
   count:0,target:{x,y,on:false},down:false,heat:42,peak:42,hot:0,risk:0,
   body:{x,y,vx:0,vy:0,r:23,angle:0,stretch:1,wobble:0,squish:0,err:0},
   cold:null,lastCold:null,lastColdAge:4,wrong:0,stuck:false,white:white(L,x,y),lastHit:9,shield:0,
   gust:0,attack:null,attackId:0,next:L.grace,final:false,finalTime:0,reason:'',caught:null,
   position:0,pads:[],vents:[],cools:0,lastNotice:'',notice:0});
  s.pads=[...L.route].map((loc,i)=>{
   const [u,v]=anchors[loc];
   return {x:u,y:v,ox:u,oy:v,side:bearing(L,u,v),id:i+1,key:loc,r:22.5,charge:0,unlocked:i<L.visible,weight:0,
    done:false,open:i<L.visible?1:0,faded:0,angle:i*1.53-.34,vx:0,vy:0,pushX:0,pushY:0}
  });
  s.vents=[...L.bubbles].map((loc,i)=>({x:anchors[loc][0],y:anchors[loc][1],r:32,hot:0,warning:0,offset:i*.318}));
  accum=0;bumpAt=0;return s
 }
 function move(x,y){
  if(s.phase!=='play'||!Number.isFinite(x)||!Number.isFinite(y))return;
  const z=min(1,169/max(1,hypot(x,y)));
  s.target.x=x*z;s.target.y=y*z;s.target.on=true
 }
 function press(x,y){
  if(s.phase!=='ready'&&s.phase!=='play'||!Number.isFinite(x)||!Number.isFinite(y))return false;
  if(s.phase==='ready'){phase('play');emit('start')}
  s.down=true;move(x,y);return true
 }
 function lift(cancel=false){s.down=false;if(cancel)s.target.on=false}
 // Opposing laminar rolls in the two broths. The red base has the stronger
 // circulation. Short localized jets cap each boil pocket.
 function flow(x,y,out={}){
  const t=s.time,L=s.L,z=white(L,x,y),side=z?1:-1;
  const dx=L.gate?(x-side*75)*1.3:x;
  const omega=L.spin*(z?-.71:1)*(s.phase==='ready'?.24:1);
  const amp=1+.15*sin(t*2.7+x*.018+y*.011);
  let u=-y*omega*amp,v=dx*omega*amp;
  u+=6*sin(.017*y+1.23*t);v+=5.5*cos(t*1.57+x*.02);
  if(L.wave===1)u+=29*sin(t*2.34);
  if(L.wave===2){u+=33*sin(t*2.14);v+=19*cos(t*3.06)}
  if(L.wave===3){u+=52*sin(t*2.47)*cos(t*.69);v-=38*cos(t*2.11)}
  for(const b of s.vents)if(b.hot>.04){
   const x0=x-b.x,y0=y-b.y,h=max(0,1-(x0*x0+y0*y0)/3900)*b.hot;
   u+=x0*3.9*h;v+=y0*3.9*h
  }
  const rr=x*x+y*y;
  if(rr>134*134){
   const damp=clamp((rr-134*134)/13400)*(x*u+y*v)/rr;
   u-=x*damp;v-=y*damp
  }
  if(L.gate&&!passage(L,y)){
   const f=clamp(1-abs(wall(y)-x)/30);
   u=u*(1-f)+v*.436*cos(y/55)*f
  }
  out.x=u;out.y=v;return out
 }
 function ventStep(){
  let prev=0;
  for(const b of s.vents){
   const q=(s.elapsed/(3.27-(s.level%3)*.11)+b.offset)%1;
   b.warning=clamp((q-.19)*11)*clamp((.55-q)*15);
   prev=b.hot;b.hot=smooth((q-.46)/.13)*smooth((.96-q)/.18);
   if(b.hot>.2&&prev<=.2)emit('boil',.66)
  }
 }
 function seat(f){
  if(f.done){f.faded+=step;return}
  f.unlocked=f.id<=s.count+s.L.visible;
  if(!f.unlocked)return;
  f.open=min(1,f.open+step*2.5);
  const a=s.time*(.7+.055*(f.id%3))+f.id*2.4,z=s.L.drift;
  const px=f.x,py=f.y;
  f.x=f.ox+sin(a*1.37)*z+f.pushX;f.y=f.oy+cos(a)*z+f.pushY;
  f.pushX*=.974;f.pushY*=.974;
  if(f.side){
   const dist=f.side*(f.x-wall(f.y));
   if(dist<31)f.x=wall(f.y)+31*f.side;
  }
  const rad=hypot(f.x,f.y);if(rad>144){f.x*=144/rad;f.y*=144/rad}
  f.vx=clamp((f.x-px)/step,-120,120);f.vy=clamp((f.y-py)/step,-120,120);
  f.angle=.26*sin(a*.94)+.23*cos(f.id*4.37)
 }
 function hit(b,nx,ny,speed){
  if(speed<58||s.time-bumpAt<.16)return;
  b.squish=clamp(speed/224);
  b.angle=atan2(ny,nx)+PI/2;
  bumpAt=s.time;s.lastHit=0;emit('bump',speed/218)
 }
 function floatWall(b){
  const d=hypot(b.x,b.y);
  if(d>R-b.r){
   const nx=b.x/d,ny=b.y/d,vd=max(0,nx*b.vx+ny*b.vy);
   b.x=nx*(R-b.r);b.y=ny*(R-b.r);
   b.vx-=vd*1.39*nx;b.vy-=vd*1.39*ny;
   hit(b,nx,ny,vd)
  }
  if(!s.L.gate||passage(s.L,b.y))return;
  // The nearest tangent of x=24sin(y/55) provides a stable sliding normal.
  const dx=b.x-wall(b.y),sign=dx>0?1:-1,dv=.43636*cos(b.y/55),l=hypot(1,dv);
  const nx=sign/l,ny=-dv*sign/l,pen=b.r+2.4-abs(dx)/l;
  if(pen>0){
   b.x+=pen*nx;b.y+=pen*ny;
   const vd=min(0,nx*b.vx+ny*b.vy);
   b.vx-=1.16*vd*nx;b.vy-=1.16*vd*ny;hit(b,nx,ny,-vd)
  }
 }
 function collide(b,f){
  const q=f.angle,c=cos(q),d=sin(q);
  const ax=b.x-f.x,ay=b.y-f.y;
  if(ax*ax+ay*ay>58*58)return;
  const x=ax*c+ay*d,y=ay*c-ax*d,hw=15*f.open;
  let u=x-clamp(x,-hw,hw),v=y-clamp(y,-hw,hw),l=hypot(u,v);
  if(l<.001){
   // A new cube surfacing directly under the player pushes it to the nearer edge.
   if(abs(x)>abs(y))u=x>0?1:-1;else v=y>0?1:-1;
   l=1
  }
  const pen=b.r-1+6.2*f.open-l;
  if(pen<=0)return;
  const nx=(u*c-v*d)/l,ny=(u*d+v*c)/l;
  b.x+=nx*pen*.87;b.y+=ny*pen*.87;
  const impulse=max(0,(f.vx-b.vx)*nx+(f.vy-b.vy)*ny);
  b.vx+=impulse*nx*.85;b.vy+=impulse*ny*.85;
  f.pushX=clamp(f.pushX-nx*impulse*.009,-8,8);f.pushY=clamp(f.pushY-ny*impulse*.009,-8,8);
  hit(b,nx,ny,impulse)
 }
 const fluid={};
 function swim(){
  const b=s.body,t=s.target;
  flow(b.x,b.y,fluid);
  let rx=t.x-b.x,ry=t.y-b.y;
  if(t.on){
   // Soft contact assistance keeps a thumb resting on a moving cube useful.
   for(const f of s.pads){
    if(!f.unlocked||f.done||f.open<.4||s.L.ordered&&f.id!==s.count+1)continue;
    if((t.x-f.x)**2+(t.y-f.y)**2<33*33){
     rx=f.x-b.x;ry=f.y-b.y;break
    }
   }
  }
  const reach=hypot(rx,ry),r=t.on?min(7.6,188/max(1,reach)):0;
  const stick=t.on?.44:1;
  const vx=r*rx+fluid.x*stick,vy=r*ry+fluid.y*stick;
  const ax=(vx-b.vx)*15,ay=(vy-b.vy)*15,cap=min(1,2090/max(1,hypot(ax,ay)));
  b.vx+=ax*cap*step;b.vy+=ay*cap*step;
  b.x+=b.vx*step;b.y+=b.vy*step;
  if(t.on&&!s.down&&reach<4)t.on=false;
  for(const f of s.pads)if(f.unlocked&&!f.done&&f.open>.4)collide(b,f);
  floatWall(b);
  const speed=hypot(b.vx,b.vy);
  b.squish=max(0,b.squish-step*4.2);
  if(speed>20&&b.squish<.08)b.angle=atan2(b.vy,b.vx);
  b.stretch=1+.055*clamp(speed/150)+.14*b.squish;
  b.wobble+=speed*.0014*step;
  s.white=white(s.L,b.x,b.y);
  s.stuck=!!s.L.gate&&!passage(s.L,b.y)&&abs(b.x-wall(b.y))<32&&t.on&&reach>21&&white(s.L,t.x,t.y)!==s.white;
 }
 function win(){
  s.stars=s.peak<68?3:s.peak<90?2:1;
  s.score=Math.round(100-s.peak);
  phase('escaped');s.target.on=false;s.down=false;s.attack=null;
  emit('escape')
 }
 function catchIt(reason){
  s.reason=reason;s.target.on=false;s.down=false;
  const b=s.body;
  s.caught={x:b.x,y:b.y,side:b.x>=0?1:-1};
  if(reason==='boil')s.attack=null;
  phase('caught');emit('caught')
 }
 function complete(f){
  f.done=true;f.faded=0;s.lastCold=f;s.lastColdAge=0;s.count++;
  s.heat=max(7,s.heat-(s.L.chapter===0?10:6));s.cold=null;s.shield=.34;
  emit('frost');
  if(s.count===s.L.total){
   if(s.L.final){s.final=true;s.finalTime=0;s.next=s.elapsed+.44;s.attack=null}
   else win()
  }
 }
 function heatStep(){
  const b=s.body;let rate=s.L.heat*(s.white?.52:1);
  for(const a of s.vents){
   const d=hypot(a.x-b.x,a.y-b.y),q=clamp((a.r+17-d)/22);
   rate+=a.hot*37*q
  }
  let near=null,nearest=54.4,wrong=false;
  for(const f of s.pads){
   if(!f.unlocked||f.done||f.open<.56)continue;
   const d=hypot(f.x-b.x,f.y-b.y);
   if(s.L.ordered&&f.id!==s.count+1){if(d<52)wrong=true;continue}
   if(d<nearest){nearest=d;near=f}
  }
  if(near&&near!==s.cold)emit('cool');
  s.cold=near;
  if(wrong&&!near&&s.wrong<=0){s.wrong=1.15;emit('wrong')}
  if(near){
   near.charge=min(1,near.charge+step/s.L.charge);
   rate=-(s.L.chapter===0?29:s.white?26:21)/s.L.charge;
  }
  const old=s.heat;
  s.heat=clamp(s.heat+rate*step,6,100);s.peak=max(s.peak,s.heat);
  if(old<82&&s.heat>=82)emit('warn');
  s.hot=clamp(s.hot+(s.heat>=99.98?step:-step*4),0,1.24);
  if(s.hot>=1.21){catchIt('boil');return}
  if(near&&near.charge>=1)complete(near)
 }
 function spawn(){
  const L=s.L,tag=s.final?'o':L.pat[s.attackId%L.pat.length];
  const ladle=tag==='o',dir=(s.attackId+s.level)%2?1:-1;
  s.attack={tag,ladle,fake:tag==='f',x:s.body.x,y:s.body.y,dir,r:ladle?53:36,age:0,
   follow:.39,delay:ladle?1.43:1.27,lift:0,lock:false,active:false,done:false,final:s.final};
  s.next=s.elapsed+L.gap;s.attackId++;emit(ladle?'ladle':'warning')
 }
 function kitchen(){
  if(!s.attack&&(s.final||s.L.pat)&&s.elapsed>=s.next)spawn();
  const a=s.attack;
  if(!a)return;
  const b=s.body;
  a.age+=step;
  if(a.age<a.follow){a.x=b.x;a.y=b.y}
  else if(!a.lock){a.lock=true;emit('lock',a.fake?.27:.65)}
  const d=hypot(a.x-b.x,a.y-b.y);
  if(!a.done&&a.age>=a.delay){
   a.done=true;a.active=true;emit(a.ladle?'scoop':'click');
   if(!a.fake&&d<a.r){catchIt(a.ladle?'net':'pinch');return}
  }
  if(a.age>a.delay+.56){
   s.attack=null;
   if(a.final)win()
  }
 }
 function substep(){
  s.time+=step;s.phaseTime+=step;s.lastColdAge+=step;
  s.shield=max(0,s.shield-step);s.wrong=max(0,s.wrong-step);s.lastHit+=step;
  if(s.phase==='ready'||s.phase==='play')for(const f of s.pads)seat(f);
  if(s.phase==='ready')return;
  if(s.phase==='caught'){
   if(s.phaseTime>1.06){phase('lose');emit('lose')}
   return
  }
  if(s.phase==='escaped'){
   if(s.phaseTime>.74){phase('win');emit('win')}
   return
  }
  if(s.phase!=='play')return;
  s.elapsed+=step;if(s.final)s.finalTime+=step;
  ventStep();swim();
  // A closing pair always resolves at the painted centre. Leaving the marker
  // at the last moment is valid. There is no random chance of being caught.
  kitchen();if(s.phase!=='play')return;
  if(!s.final)heatStep()
 }
 function tick(dt){
  if(!(dt>0&&Number.isFinite(dt)))return;
  accum+=min(.2,dt);
  while(accum>=step-1e-9){accum-=step;substep()}
 }
 reset();
 return {s,reset,tick,press,move,lift,flow}
}
root.Hotpot={create,clamp,smooth,wall,passage,white,R};
})(root);
const Hotpot=root.Hotpot;

;
/* The copper pot and the garnish are original still-life textures. The soup
   itself is live: back-trace the oil film in the physical current, integrate
   surface waves, then shade both from a moving light-space surface normal. */
(function(root){
'use strict';
const {sin,cos,hypot,min,max,abs,PI,exp,floor}=Math;
const {clamp,smooth,R,white,wall}=Hotpot;
const TAU=2*PI, side=R*2;
const cuts=[[36,35,369,374],[453,50,335,349],[833,132,403,173],
 [26,437,385,385],[426,432,394,394],[833,424,409,403],[31,845,380,379],[411,833,405,405],[870,861,323,358]];
function layer(w,h=w){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
function disk(c,x,y,r,color){
 c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()
}
function arc(c,x,y,r,from,to,color,width){
 c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.arc(x,y,r,from,to);c.stroke()
}
function grad(g,...colors){
 for(let i=0;i<colors.length;i++)g.addColorStop(i/(colors.length-1),colors[i]);return g
}
function light(color){
 const a=layer(96),c=a.getContext('2d');
 disk(c,48,48,48,grad(c.createRadialGradient(48,48,0,48,48,48),color+'ff',color+'ba',color+'52',color+'0e',color+'00'));
 return a
}
function bubble(cream){
 const a=layer(64),c=a.getContext('2d');
 disk(c,32,32,29,grad(c.createRadialGradient(31,32,1,32,32,29),
  cream?'#fff3c570':'#ff9a3018','#ffc66013',cream?'#b7601744':'#32030070',cream?'#d69a598c':'#4d0a00c9','#fff8d985'));
 c.lineCap='round';
 arc(c,32,32,24,3.17,4.96,'#fffeeeec',4.7);
 arc(c,32,32,22,.06,1.6,cream?'#fffde8':'#ffb25bcc',2.5);
 arc(c,32,32,21,3.57,4.25,'#fffefe8c',5.3);
 disk(c,24,20,4.5,'#fffdda');disk(c,34,16,1.7,'#ffffffeb');
 return a
}
function sprite(c,atlas,id,x,y,w,h=w,angle=0,alpha=1){
 const t=cuts[id];
 c.save();c.translate(x,y);if(angle)c.rotate(angle);c.globalAlpha*=alpha;
 c.drawImage(atlas,t[0],t[1],t[2],t[3],-w/2,-h/2,w,h);c.restore()
}
function flash(c,texture,x,y,w,h,alpha=1){
 const old=c.globalAlpha;c.globalAlpha=old*alpha;c.drawImage(texture,x-w/2,y-h/2,w,h);c.globalAlpha=old
}
function seed(k){let n=k|0;return ()=>((n=(Math.imul(1664525,n)+1013904223)|0)>>>0)/4294967296}
function surface(){
 const canvas=layer(144),N=canvas.width,W=N-1,count=N*N,dx=side/W,inv=1/dx;
 const ctx=canvas.getContext('2d');
 const field=()=>new Float32Array(count);
 let h=field(),old=field(),next=field(),oil=field(),adv=field(),vx=field(),vy=field(),seedOil=field(),milk=field(),sky=field();
 const rows=[],rnd=seed(13532);
 for(let y=1;y<W;y++){
  const yn=(y-W/2)/(W/2),w=Math.sqrt(1-yn*yn)*W/2;
  const start=max(1,floor(W/2-w)-2),end=min(W,Math.ceil(W/2+w)+2);
  rows.push([y,y*N+start,y*N+end]);
  for(let x=start;x<end;x++){
   const i=y*N+x;
   const a=sin(x*.122+y*.07+2.6*sin(y*.13))+cos(y*.168-x*.118+sin(x*.097)*2)+.5*sin(y*.45+x*.23)+.3*sin(x*.84-y*.35);
   seedOil[i]=a*.29+(rnd()-.5)*.29;
   sky[i]=.2+.8*exp(-.00035*((x-34)**2+(y-28)**2))
  }
 }
 let since=0,clock=0;
 function reset(L){
  since=.2;clock=wait=0;first=true;h.fill(0);old.fill(0);next.fill(0);oil.set(seedOil);
  for(let y=1;y<W;y++)for(let x=1;x<W;x++)milk[y*N+x]=L.gate?smooth(.5+((x-W/2)*dx-wall((y-W/2)*dx))*.118):0
 }
 function pulse(x,y,strength,width=2){
  const px=x*inv+W/2,py=y*inv+W/2,i0=floor(px),j0=floor(py),w=1/(width*width),n=Math.ceil(width);
  for(let j=max(2,j0-n);j<=min(W-2,j0+n);j++){
   for(let i=max(2,i0-n);i<=min(W-2,i0+n);i++){
    const q=1-((i-px)**2+(j-py)**2)*w;
    if(q>0)h[j*N+i]+=strength*q*q
   }
  }
 }
 // Sample the same flow used by swimming physics on a coarse lattice.
 const tmp={},q=6,stride=25,uu=new Float32Array(stride*stride),vv=uu.slice();
 function refresh(play){
  for(let y=0;y<stride;y++)for(let x=0;x<stride;x++){
   const n=y*stride+x;
   play.flow(x*q*dx-R,y*q*dx-R,tmp);
   const b=play.s.body,ax=x*q*dx-R-b.x,ay=y*q*dx-R-b.y,m=max(0,1-(ax*ax+ay*ay)/2704);
   uu[n]=(tmp.x+m*b.vx*.7)*inv;vv[n]=(tmp.y+m*b.vy*.7)*inv
  }
  for(let j=0;j<rows.length;j++){
   const [y,start,end]=rows[j],yo=y*N,a=y/q|0,fy=y/q-a,o=a*stride;
   for(let i=start;i<end;i++){
    const xp=(i-yo)/q,b=xp|0,fx=xp-b,n=o+b,m=n+stride;
    vx[i]=(1-fy)*(uu[n]*(1-fx)+uu[n+1]*fx)+fy*(uu[m]*(1-fx)+uu[m+1]*fx);
    vy[i]=(1-fy)*(vv[n]*(1-fx)+vv[n+1]*fx)+fy*(vv[m]*(1-fx)+vv[m+1]*fx)
   }
  }
 }
 let wait=0,first=true;
 function update(play,dt){
  wait+=dt;if(!first&&wait<1/32)return;
  first=false;dt=wait;wait=0;
  const img=ctx.createImageData(N,N),px=img.data;
  since+=dt;if(since>=.055){refresh(play);since=0}
  // CFL-stable fixed-step ripple propagation, independent of display rate.
  clock+=dt;
  while(clock>=1/60){
   for(let j=0;j<rows.length;j++){
    const row=rows[j];
    for(let i=row[1];i<row[2];i++)next[i]=(1.916*h[i]-.923*old[i])+.347*(h[i-1]+h[i+1]+h[i-N]+h[i+N]-4*h[i])
   }
   let t=old;old=h;h=next;next=t;clock-=1/60
  }
  const inject=dt*.72;
  for(let j=0;j<rows.length;j++){
   const [y,start,end]=rows[j],yo=y*N;
   for(let i=start;i<end;i++){
    const sx=clamp((i-yo)-vx[i]*dt,1,W-1),sy=clamp(y-vy[i]*dt,1,W-1),u=sx|0,v=sy|0,fx=sx-u,fy=sy-v,k=v*N+u;
    const orig=(oil[k]*(1-fx)+oil[k+1]*fx)*(1-fy)+(oil[k+N]*(1-fx)+oil[k+N+1]*fx)*fy;
    adv[i]=orig+(seedOil[i]-orig)*inject;
    const nx=h[i-1]-h[i+1],ny=h[i-N]-h[i+N],slope=nx+ny;
    const g=max(0,1.0-abs(slope-.24)*5.9-abs(nx-ny)*1.31);
    const spec=g*g*sky[i],edge=max(0,1-abs(orig-.122)*10);
    const sh=clamp(slope*1.65,-1,1),tone=clamp(.42+orig*.6),p=i*4,m=milk[i];
    const red=127+tone*118+edge*70+spec*138+sh*58;
    const green=11+tone*51+edge*66+spec*191+sh*31;
    const blue=1+tone*6+edge*23+spec*213;
    const warm=18*orig+edge*9+sh*13+spec*29;
    px[p]=red+m*(247+warm*.42-red);
    px[p+1]=green+m*(216+warm-green);
    px[p+2]=blue+m*(162+warm*1.42-blue);
    px[p+3]=min(255,43+edge*35+abs(adv[i]) * 46+abs(sh)*78+spec*203+m*228)
   }
  }
  let t=oil;oil=adv;adv=t;ctx.putImageData(img,0,0)
 }
 return {canvas,reset,update,pulse}
}
function create(play,atlas){
 const s=play.s,liquid=surface(),bubs=[bubble(false),bubble(true)];
 const fog=light('#ffffff'),shade=light('#2c0702'),heat=light('#ff9700'),glow=light('#fff9d4');
 let garnish=[],foam=[],fat=[],steamBits=[],rnd,smoke=0,flow={},last=0,divider=null;
 function reset(){
  rnd=seed(251+s.level*113);liquid.reset(s.L);
  last=0;smoke=0;divider=null;
  const seats=[
   [5,3.23,140,58,.16],[3,2.58,137,50,-1.1],[4,.05,143,52,.5],[2,-.61,145,55,1.09],
   [2,1.06,139,57,-.16],[6,-1.61,144,39,.12],[7,-2.01,135,26,.47],[2,2.04,150,42,.11],
   [8,2.93,102,14,.67],[8,-2.33,122,9,-.64],[8,-1.17,136,11,-.75],[8,-1.09,109,15,.6],
   [8,.32,120,11,.21],[8,.45,123,8,.32],[7,.64,154,22,.1],[8,1.32,97,10,1.22],
   [8,2.43,97,10,.98],[7,-.32,88,18,.76]];
  garnish=seats.map(([id,a,r,w,rot],i)=>{
   const z=a+(s.level===1?0:sin(s.level)*.35);
   return {id,r,x:r*cos(z),y:r*sin(z),w,rot,vx:0,vy:0,rot0:rot,p:rnd()*TAU,rate:.58+rnd()*.46}
  });
  foam=Array.from({length:126},(_,i)=>{
   const a=rnd()*TAU,r=i<36?148+rnd()*29:Math.sqrt(rnd())*176;
   return {x:r*cos(a),y:r*sin(a),t:rnd(),life:.74+rnd()*2.65,r:i<20||i%7===0?3.8+rnd()*4:1.1+rnd()*2.3}
  });
  // Rendered butterfat rafts follow the slower reverse current on the stock
  // side. Smaller beads ride on the boundary of the larger golden pools.
  fat=s.L.gate?Array.from({length:32},(_,i)=>{
   const a=rnd()*TAU,r=Math.sqrt(rnd())*164;
   return {x:abs(r*cos(a)),y:r*sin(a),angle:rnd()*TAU,r:.72+3.3*rnd()**2}
  }):[];
  steamBits=Array.from({length:18},(_,i)=>({x:(rnd()-.5)*270,y:rnd()*190-95,v:.48+rnd()*.39,t:rnd(),r:67+rnd()*63,phase:rnd()*TAU}))
 }
 function dividerShape(){
  if(divider)return divider;
  const p=[];
  let active=false;
  for(let y=-R+1;y<=R-1;y++){
   if(s.L.gates.some(g=>abs(g-y)<48)){active=false;continue}
   p.push([wall(y),y,active]);active=true
  }
  return divider=p
 }
 function barrier(c){
  const p=dividerShape();c.save();c.lineCap='round';
  for(const [x,y,w,col] of [[2,4,15,'#4d0f0166'],[0,0,12,'#52210f'],[.3,.5,10,'#d28c50'],
   [1.2,1,7,'#804021'],[-1.1,-1,5,'#fbd7a2'],[-2.5,-1,1.4,'#fff7d6'],[1,0,1,'#e1ad7e']]){
   c.save();c.translate(x,y);c.lineWidth=w;c.strokeStyle=col;c.beginPath();for(const [px,py,join] of p){if(join)c.lineTo(px,py);else c.moveTo(px,py)}c.stroke();c.restore()
  }
  for(const y of s.L.gates){
   const x=wall(y);
   const alpha=.57+.26*sin(s.time*4.5),sign=s.white?-1:1;
   c.save();c.translate(x,y);c.scale(sign,1);
   for(let i=0;i<2;i++){
    c.strokeStyle='#88432d';c.lineWidth=4.7;c.beginPath();let a=(i-.5)*10+4*sin(s.time*5)-6;
    c.moveTo(a,-7);c.lineTo(a+6,0);c.lineTo(a,7);c.globalAlpha=alpha;c.stroke();
    c.strokeStyle='#fffecc';c.lineWidth=2.5;c.stroke()
   }
   c.restore()
  }
  c.restore()
 }
 function ingredients(c,dt){
  for(let i=0;i<garnish.length;i++){
   const p=garnish[i],x=p.x,y=p.y;
   play.flow(x,y,flow);
   const f=1-exp(-dt*3),d=max(1,hypot(x,y)),e=(p.r-d)*3.25;
   p.vx+=f*(flow.x*.28*p.rate+x/d*e-p.vx);p.vy+=f*(flow.y*.28*p.rate+y/d*e-p.vy);
   for(let j=0;j<i;j++){
    const q=garnish[j],u=x-q.x,v=y-q.y,h=.44*(p.w+q.w),dd=u*u+v*v;
    if(dd>h*h||dd<.001)continue;
    let impulse=dt*32*(h/Math.sqrt(dd)-1);
    p.vx+=u*impulse;p.vy+=v*impulse;q.vx-=u*impulse*.35;q.vy-=v*impulse*.35
   }
   p.x+=p.vx*dt;p.y+=p.vy*dt;
   p.rot+=dt*(.22*s.L.spin+.31*sin(s.time*2.14*p.rate+p.p));
   const b=.5+.5*cos(s.time*2.74*p.rate+p.p),w=p.w*(1+b*.022),h=w*(p.id===2?.432:p.id===5?1.02:.94);
   c.save();c.translate(p.x,p.y+1.6*b);c.rotate(p.rot);
   flash(c,shade,2,4,w*1.75,h*1.73,.88);
   sprite(c,atlas,p.id,0,0,w,h,0,.89+.09*b);
   flash(c,glow,-w*.15,-h*.24,w*.48,h*.23,b*.24);
   c.restore()
  }
 }
 function butterfat(c,dt){
  for(const b of fat){
   play.flow(b.x,b.y,flow);
   b.x+=flow.x*dt*.56;b.y+=flow.y*dt*.56;b.angle+=dt*.28;
   if(b.x<wall(b.y)+6)b.x=wall(b.y)+6;
   const z=min(1,173/max(1,hypot(b.x,b.y)));
   b.x*=z;b.y*=z;
   const r=b.r*(1.04+.13*sin(b.angle*5));
   disk(c,b.x,b.y,r,'#dfa02759');
   arc(c,b.x,b.y,r,3.66,5.24,'#fffce5c9',.62);
   disk(c,b.x+cos(b.angle)*r*1.76,b.y+sin(b.angle)*r*1.76,r*.4,'#c5811a66')
  }
 }
 function boiling(c,dt){
  for(let i=0;i<foam.length;i++){
   const b=foam[i];play.flow(b.x,b.y,flow);
   b.x+=flow.x*.72*dt;b.y+=flow.y*.72*dt;b.t+=dt/b.life;
   if(b.t>=1||b.x*b.x+b.y*b.y>R*R){
    if(b.r>4)liquid.pulse(b.x,b.y,-.095*b.r,1.7);
    const a=rnd()*TAU,r=i<36?147+rnd()*28:Math.sqrt(rnd())*171;
    b.x=r*cos(a);b.y=r*sin(a);b.t=0;continue
   }
   const f=smooth(b.t*4),z=b.r*2*f*(.86+b.t*.3);
   if(b.t>.89){
    const h=(b.t-.89)/.11;
    arc(c,b.x,b.y,z*(.42+.58*h),.32,5.4,'rgba(255,248,203,'+(.48-.47*h)+')',.47)
   }else flash(c,bubs[white(s.L,b.x,b.y)?1:0],b.x,b.y,z,z*(.98+.07*cos(b.t*21)),.92)
  }
 }
 function vents(c,dt){
  for(const b of s.vents){
   const t=s.time,u=b.hot,v=b.warning,p=max(v*.5,u);
   if(p<.01)continue;
   c.save();c.translate(b.x,b.y);c.globalAlpha=p;
   flash(c,heat,0,0,107,107,.93);
   disk(c,0,0,b.r,'#ff300347');
   c.setLineDash([4.5,3]);
   arc(c,0,0,b.r,0,TAU,'#a71700',4);arc(c,0,0,b.r,0,TAU,'#fff4aa',1.45);c.setLineDash([]);
   if(u>.045){
    for(let i=0;i<16;i++){
     const a=i*2.399+t*.92,r=(i%5)*5.2,v=(t*2.5+i*.422)%1,sz=(6+i%4*3.4)*sin(v*PI);
     flash(c,bubs[0],r*cos(a),r*sin(a),sz,sz*(1-v*.24),.92)
    }
    if(rnd()<dt*19)liquid.pulse(b.x+rnd()*22-11,b.y+rnd()*22-11,.82,2.4)
   }
   c.lineCap='round';
   for(let i=-1;i<=1;i++){
    const x=i*5.5,y=2*abs(i)+2*sin(t*5);
    c.beginPath();c.moveTo(x,y+6);c.bezierCurveTo(x+5,y,x-5,y-1,x,y-8);
    c.strokeStyle='#a22100';c.lineWidth=4.6;c.stroke();
    c.strokeStyle='#fff7b0';c.lineWidth=2.25;c.stroke()
   }
   c.restore()
  }
 }
 
 const res=Math.ceil(side*Math.min(1.5,dpr)),scale=res/side;
 const liquidFrame=layer(res),bg=liquidFrame.getContext('2d'),mask=layer(res);
 disk(mask.getContext('2d'),res/2,res/2,res/2,'#fff');
 const edgeLight=layer(res),edgePen=edgeLight.getContext('2d');
 edgePen.setTransform(scale,0,0,scale,res/2,res/2);
 const shadeRing=edgePen.createRadialGradient(0,0,155,0,0,R);
 shadeRing.addColorStop(0,'#40110200');shadeRing.addColorStop(.72,'#40110222');shadeRing.addColorStop(1,'#240800c6');
 disk(edgePen,0,0,R,shadeRing);
 function paint(dest,dt){
  const c=bg;c.setTransform(scale,0,0,scale,res/2,res/2);
  c.clearRect(-R,-R,side,side);c.lineCap=c.lineJoin='round';
  
  dt=min(.08,max(dt,0));
  const b=s.body,t=s.time;
  if(t-last>.038&&s.phase==='play'){
   const v=hypot(b.vx,b.vy),fx=b.vx/max(v,1),fy=b.vy/max(v,1);
   if(v>13){
    liquid.pulse(b.x+fx*19,b.y+fy*19,v*.0045,3.6);
    liquid.pulse(b.x-fx*16,b.y-fy*16,-v*.0031,3.15)
   }
   last=t
  }
  liquid.update(play,dt);
  c.save();
  c.drawImage(liquid.canvas,-R,-R,side,side);
  if(s.L.gate)butterfat(c,dt);ingredients(c,dt);boiling(c,dt);
  c.drawImage(edgeLight,-R,-R,side,side);arc(c,0,0,176.5,1.21,3.93,'#fffbc642',.82);
  vents(c,dt);if(s.L.gate)barrier(c);
  c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='destination-in';c.drawImage(mask,0,0);c.globalCompositeOperation='source-over';
  c.restore();dest.drawImage(liquidFrame,-R,-R,side,side)
 }
 function steam(c,dt){
  smoke+=dt;
  for(const p of steamBits){
   const t=(p.t+smoke*p.v*.42)%1,x=p.x+sin(t*4.6+p.phase+smoke*.73)*(13+19*t),
    y=p.y-128*t,w=p.r*(.49+t*.63),al=.12*sin(PI*t);
   flash(c,fog,x,y,w,w*1.49,al);flash(c,fog,x+10*cos(t*11+p.phase),y-18,w*.51,w*.93,al*.53)
  }
 }
 reset();
 return {reset,paint,steam,pulse:liquid.pulse,shade,glow,fog,heat,bubs}
}
root.HotpotBroth={create,sprite,layer,light,flash,grad,disk,arc}
})(root);
const HotpotBroth=root.HotpotBroth;

;
/* Tangible food, ice crystals, shadows and utensils in pan coordinates. */
(function(root){
'use strict';
const {sin,cos,hypot,atan2,min,max,abs,PI,pow}=Math;
const {clamp,smooth,R}=Hotpot;
const {layer,light,flash,grad,disk,arc,sprite}=HotpotBroth;
const TAU=2*PI;
function line(c,x,y,u,v,color,w){
 c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=w;c.strokeStyle=color;c.stroke()
}
function star(c,x,y,r,color){
 c.beginPath();c.moveTo(x,y-r);c.quadraticCurveTo(x+r*.08,y-r*.08,x+r*.77,y);
 c.quadraticCurveTo(x+r*.08,y+r*.08,x,y+r);
 c.quadraticCurveTo(x-r*.08,y+r*.08,x-r*.77,y);
 c.quadraticCurveTo(x-r*.08,y-r*.08,x,y-r);c.fillStyle=color;c.fill()
}
function snow(c,x,y,r,color){
 c.save();c.translate(x,y);c.scale(r/10,r/10);
 c.strokeStyle=color;c.lineWidth=1.8;c.beginPath();
 for(let i=0;i<6;i++){
  c.moveTo(0,0);c.lineTo(0,-10);
  c.moveTo(-2.7,-7.75);c.lineTo(0,-5.27);c.lineTo(2.7,-7.75);c.rotate(PI/3)
 }
 c.stroke();c.restore()
}
function arrow(c,x,y,a,k=1){
 c.save();c.translate(x,y);c.rotate(a);c.scale(k,k);
 c.strokeStyle='#5d1b0b';c.lineWidth=5;c.beginPath();c.moveTo(-4,-6);c.lineTo(3,0);c.lineTo(-4,6);c.stroke();
 c.strokeStyle='#fff7db';c.lineWidth=2.6;c.stroke();c.restore()
}
function create(play,images,canvas){
 const s=play.s,{table,atlas}=images,c=ctx;
 const scene=layer(1),broth=HotpotBroth.create(play,atlas),blue=light('#6bf5ff'),pink=light('#ff2400'),cheek=light('#ed4532');
 const metrics={w:420,h:864,x:210,y:420,z:1,top:0,bottom:0,dpr:2};
 const particles=[];
 let wake=0,shake=0;
 function resize(h,top,bottom,d){
  const u=h-top-bottom,z=clamp((u-266)/423,.82,1),y=Math.round(top+u*.492);
  const w=420,dp=min(2,max(1,d));
  Object.assign(metrics,{w,h,x:210,y,z,top,bottom,dpr:dp});
  scene.width=Math.round(w*dp);scene.height=Math.round(h*dp);
  const g=scene.getContext('2d',{alpha:false});g.scale(dp,dp);
  const sc=R*z/449.5,sx=210-501*sc,sy=y-730*sc;
  g.fillStyle='#240702';g.fillRect(0,0,w+1,h+1);
  // Stretch only the empty wood outside the photographed copper rim.
  const hi=sy+213*sc,lo=sy+1268*sc,dx=1024*sc;
  const strips=[[0,214,0,hi+1],[213,1055,hi,lo-hi],[1267,269,lo-1,h-lo+3]];
  for(const [a,n,t,q] of strips){
   g.drawImage(table,0,a,1024,n,-2,t,w+4,q);
   g.drawImage(table,0,a,1024,n,sx,t,dx,q)
  }
  let dim=g.createLinearGradient(0,0,0,h);
  dim.addColorStop(0,'#130301c7');dim.addColorStop(max(.01,(y-208*z)/h),'#2a050119');
  dim.addColorStop((y-155*z)/h,'#28040000');dim.addColorStop((y+169*z)/h,'#25030000');
  dim.addColorStop((y+218*z)/h,'#21050065');dim.addColorStop(1,'#120300cf');
  g.fillStyle=dim;g.fillRect(0,0,w,h);
  dim=g.createRadialGradient(210,y,164*z,210,y,270*z);
  dim.addColorStop(0,'#12020000');dim.addColorStop(.56,'#1601000f');dim.addColorStop(1,'#17010052');
  g.fillStyle=dim;g.fillRect(0,0,w,h);
  return metrics
 }
 function scatter(x,y,n,kind,strength=1){
  for(let i=0;i<n;i++){
   const a=i*2.39996+s.time*1.8,v=(30+Math.random()*80)*strength;
   particles.push({x,y,vx:cos(a)*v,vy:sin(a)*v-(kind===1?61:37),z:Math.random()*3+2,t:0,
    life:.36+Math.random()*.44,kind,seed:Math.random()})
  }
 }
 function onEvent(key,strength=1){
  const b=s.body;
  if(key==='bump'){broth.pulse(b.x,b.y,.9*strength,6);scatter(b.x,b.y,5,0,strength)}
  if(key==='cool'||key==='start'){broth.pulse(b.x,b.y,.52,5)}
  if(key==='frost'){
   const f=s.lastCold;broth.pulse(f.x,f.y,-.81,6);scatter(f.x,f.y,18,1)
  }
  if(key==='scoop'||key==='click'){
   const a=s.attack;broth.pulse(a.x,a.y,1.56,a.ladle?14:8);scatter(a.x,a.y,a.ladle?23:12,0,1.56)
  }
  if(key==='caught'){shake=1;scatter(b.x,b.y,20,0,1.59)}
  if(key==='escape')scatter(b.x,b.y,24,2,1.29)
 }
 function effects(dt){
  for(let i=particles.length-1;i>=0;i--){
   const p=particles[i];p.t+=dt;
   if(p.t>p.life){particles.splice(i,1);continue}
   p.x+=dt*p.vx;p.y+=dt*p.vy;p.vy+=(p.kind===1?89:269)*dt;
   const k=1-p.t/p.life,r=p.z*(.65+.6*k);c.globalAlpha=min(1,k*3);
   if(p.kind===1||p.kind===2)star(c,p.x,p.y,r,p.kind===1?'#d2feff':'#fff298');
   else{
    disk(c,p.x+.4,p.y+.7,r*.81,s.white?'#f0d2a4bd':'#d83909c9');
    disk(c,p.x-r*.15,p.y-r*.27,r*.29,'#ffeccf')
   }
  }
  c.globalAlpha=1
 }
 function tofu(f){
  if(!f.unlocked||f.open<.001)return;
  const x=f.x,y=f.y,t=s.time;
  if(f.done){
   if(f.faded<.75){
    const z=f.faded/.75;
    c.save();c.globalAlpha=(1-z)**2;
    arc(c,x,y,24+42*z,0,TAU,'#bafaff',3.8-3.5*z);
    flash(c,blue,x,y,115,115,.9);
    if(f.faded<.28){
     const w=43*(1-f.faded/.28);
     sprite(c,atlas,1,x,y,w,w,f.angle+z*.3,.81)
    }
    c.restore()
   }
   return
  }
  const active=!s.L.ordered||f.id===s.count+1,touch=f===s.cold;
  const wave=.5+.5*sin(t*3.45+f.id),a=f.open;
  c.save();c.translate(x,y);c.scale(a,a);
  flash(c,broth.shade,1,5,80,73,.93);
  if(active){
   flash(c,blue,0,0,112,112,touch?.96:.63+wave*.18);
   const r=31+wave*1.4;
   arc(c,0,0,r,0,TAU,'#04475780',3.4);
   arc(c,0,0,r,0,TAU,'#b8f8ffd1',1.38);
   if(f.charge>.005){
    arc(c,0,0,r,-PI/2,TAU*f.charge-PI/2,'#02779b',6);
    arc(c,0,0,r,-PI/2,TAU*f.charge-PI/2,'#67f8ff',4.5);
    disk(c,r*sin(TAU*f.charge),-r*cos(TAU*f.charge),3.3,'#f1feff')
   }
  }else c.globalAlpha=.66;
  c.save();c.rotate(f.angle);c.translate(0,wave*1.33);
  sprite(c,atlas,1,0,0,43.5,45);
  if(active){
   for(let j=0;j<4;j++){
    const u=t*1.69+j*1.67+f.id,r=20+j%2*3;
    star(c,sin(u*.58)*r,cos(u*.58)*r,2.4+1.3*sin(u*3),'#ffffff')
   }
  }else{
   c.fillStyle='#6337107f';c.beginPath();c.roundRect(-19,-20,38,40,5);c.fill()
  }
  c.restore();
  if(active||s.L.ordered){
   const z=s.L.ordered,bx=z?0:19,by=z?0:-20,r=z?12:10;
   disk(c,bx,by+.7,r+1.9,'#34220783');disk(c,bx,by,r+1.25,z&&!active?'#eedfc9':'#d2fdff');
   disk(c,bx,by,r,z&&!active?'#5d392a':'#017d9f');
   if(z){
    c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff';c.font='bold 16px '+host.sans;c.fillText(String(f.id),bx,by+.65)
   }else snow(c,bx,by,7.15,'#ebffff')
  }
  c.restore()
 }
 function trail(){
  const b=s.body,t=s.time;
  let dx=0,dy=0;
  if(s.phase==='ready'&&s.level===1){
   const f=s.pads[0];
   dx=f.x-b.x;dy=f.y-b.y;
   const d=hypot(dx,dy),theta=atan2(dy,dx);
   c.save();c.translate(b.x,b.y);c.rotate(theta);
   const j=(t*.77)%1;
   for(let i=0;i<8;i++){
    const v=(i+j)/8,x=36+v*(d-81),y=16*sin(v*PI);
    disk(c,x,y,2.4,'#3c10069b');disk(c,x,y-.45,1.67,'#fff6cdde')
   }
   arrow(c,d-47+2.7*sin(t*5),3,-.28,1.07);c.restore()
  }
  if(s.phase==='play'&&s.target.on){
   const p=s.target,dd=hypot(p.x-b.x,p.y-b.y);
   if(dd>46){
    c.save();c.globalAlpha=.78;c.translate(p.x,p.y);arc(c,0,0,9,0,TAU,'#fff6db',1.5);
    disk(c,0,0,2.5,'#fff6db');c.restore()
   }
  }
 }
 function wakeBehind(dt){
  const b=s.body,t=s.time,v=hypot(b.vx,b.vy),q=clamp(v/169),r=24.6;
  if(s.phase==='play'&&q>.08){
   wake+=dt;if(wake>.083){wake=0;const k=17/v;scatter(b.x-k*b.vx,b.y-k*b.vy,2,0,.23)}
   c.save();c.translate(b.x,b.y);c.rotate(atan2(b.vy,b.vx));c.globalAlpha=q*.68;
   for(const sign of [-1,1]){
    c.save();c.scale(1,sign);c.beginPath();c.moveTo(13,20);
    c.bezierCurveTo(-11,25,-24,25,-42-q*6,34+2*sin(t*10));
    c.lineWidth=1.8;c.strokeStyle=grad(c.createLinearGradient(12,0,-46,0),'#fff5bf00','#fff0c6cf','#fff5bf03');c.stroke();
    c.restore()
   }
   arc(c,0,0,r+1,-.85,.73,'#fff6d8d7',1.5);c.restore()
  }
 }
 function heroPose(){
  const b=s.body,fall=s.phase==='caught'||s.phase==='lose',won=s.phase==='escaped'||s.phase==='win';
  const q=s.phase==='lose'||s.phase==='win'?1:clamp(s.phaseTime/(fall?1.06:.74));
  const rise=fall?smooth((q-.16)/.84):0,hop=won?sin(q*PI):0;
  const high=smooth((s.heat-72)/28);
  return {x:b.x*(1-rise*.28)+sin(q*PI*5)*rise*3,
   y:b.y+1.38*sin(s.time*3.9)-min(82,b.y+178)*rise-19*hop-3*high,
   scale:1.055+.1*high+rise*.38+.24*hop,fall,won,rise,q,high}
 }
 function face(f){
  const b=s.body,t=s.time,cooled=(s.cold||s.lastColdAge<.47)&&!s.attack;
  const scared=f.fall||s.attack&&!s.attack.done||s.heat>=80;
  const blink=(t+.61)%3.65<.104,black='#2a100f',joy=f.won||cooled&&!f.fall;
  c.save();c.rotate(.072*sin(t*3.4)*.55+clamp(b.vx*.00085,-.13,.13));
  c.translate(clamp(b.vx*.016,-3,3),clamp(b.vy*.013,-2,2)+.3);
  for(let k of [-1,1]){
   flash(c,cheek,k*13.2,5.8,12,7,.64);
   if(joy||blink){
    c.beginPath();c.moveTo(k*8.4-3.5,.2);c.quadraticCurveTo(k*8.4,joy?-5.5:-.05,k*8.4+3.5,.2);
    c.strokeStyle=black;c.lineWidth=2.45;c.stroke()
   }else{
    const ex=k*8.5,ey=-1.7;
    c.save();c.translate(ex,ey);c.scale(scared?1.11:.94,scared?1.19:1.09);
    disk(c,0,.16,4.22,'#fff0d9');
    disk(c,0,0,3.81,black);disk(c,-1.12,-1.56,1.28,'#fffefd');disk(c,1.24,1.44,.56,'#fffbdd');c.restore();
    c.strokeStyle=black;c.lineWidth=1.75;
    c.beginPath();c.moveTo(ex-k*2.2,-9.25-(scared?1.68:0));c.quadraticCurveTo(ex,-9.65,ex+k*3.23,-7.82);c.stroke()
   }
  }
  if(scared||f.won){
   c.fillStyle=black;c.beginPath();c.ellipse(0,5.62,f.won?4.5:3.3,f.won?4.01:4.49,0,0,TAU);c.fill();
   c.fillStyle='#f07765';c.beginPath();c.ellipse(0,7.78,2.24,1.3,0,0,TAU);c.fill()
  }else{
   c.beginPath();c.moveTo(-3.5,4.5);c.quadraticCurveTo(0,joy?10:1.8,3.5,4.5);
   c.strokeStyle=black;c.lineWidth=1.97;c.stroke()
  }
  if(!joy){
   c.translate(16.8,-10+1.8*sin(t*4));c.rotate(-.33);
   c.beginPath();c.moveTo(0,-4.5);c.bezierCurveTo(1.5,-1.5,5,3.7,0,4);
   c.bezierCurveTo(-4.6,3.9,-2.4,-1.1,0,-4.5);
   c.fillStyle='#5cc5ed';c.fill();c.strokeStyle='#fffceb';c.lineWidth=1;c.stroke();disk(c,-.8,1.5,.8,'#fff')
  }
  c.restore()
 }
 const pearlLight=layer(96),pearlPen=pearlLight.getContext('2d');
 pearlPen.setTransform(2,0,0,2,48,48);
 disk(pearlPen,0,0,22.36,grad(pearlPen.createRadialGradient(-4,-4,2,0,0,23),'#fff0d8a6','#ffead08e','#ffb39622'));
 function shrimp(p){
  const b=s.body,t=s.time,cooled=s.cold||s.shield>0;
  flash(c,broth.shade,p.x+4,p.y+7+p.rise*24,82+28*p.rise,76,.97-p.rise*.3);
  if(cooled)flash(c,blue,p.x,p.y,111,100,.73);
  else if(p.high>.01)flash(c,pink,p.x,p.y,107,107,p.high);
  c.save();c.translate(p.x,p.y);c.scale(p.scale,p.scale);
  const scale=b.stretch;
  c.rotate(b.angle);c.scale(scale,1/scale);c.rotate(-b.angle);
  disk(c,.7,1.7,23.5,'#862e1bd3');disk(c,0,0,23.31,'#fff3dc');
  sprite(c,atlas,0,0,0,47.7,47.9,sin(t*2.95)*.065+b.wobble);
  c.drawImage(pearlLight,-24,-24,48,48);
  if(p.high>0){c.globalAlpha=p.high*.29;disk(c,0,0,22.6,'#ff3800');c.globalAlpha=1}
  arc(c,-.5,-.5,21.76,3.54,4.96,'#fff7d89a',1.19);
  face(p);
  if(s.phase==='ready'&&s.level===1){
   for(let side of [-1,1])line(c,-19*side,-19,-(22+(side===1?1.1:0))*side,-24-2*sin(t*6),'#fff2b9',2.38)
  }
  c.restore();
  if(s.hot>0&&s.phase==='play'){
   arc(c,p.x,p.y,30,0,TAU,'#651411ec',5.3);
   arc(c,p.x,p.y,30,-PI*.5,TAU*(1-clamp(s.hot/1.21))-PI*.5,'#ffd54b',4)
  }
 }
 function marker(a){
  if(a.done)return;
  const t=clamp((a.age-a.follow)/(a.delay-a.follow)),u=a.age/a.delay,locked=a.lock;
  c.save();c.translate(a.x,a.y);c.globalAlpha=min(1,a.age*7);
  const col=a.fake?'#ffcb70':locked?'#ff372c':'#fff1b4';
  disk(c,0,0,a.r,locked&&!a.fake?'#d2020e51':'#ffc06328');
  if(a.fake)c.setLineDash([6,6]);
  arc(c,0,0,a.r,0,TAU,'#680000bd',4.6);arc(c,0,0,a.r,0,TAU,col,2.5);c.setLineDash([]);
  if(locked)arc(c,0,0,a.r,-.5*PI,TAU*t-.5*PI,'#fff9d5',2.5);
  for(let k=0;k<4;k++){
   const r=a.r+5+4*cos(u*15);
   c.beginPath();c.moveTo(r+4,-3.5);c.lineTo(r,0);c.lineTo(r+4,3.5);
   c.lineWidth=4.5;c.strokeStyle='#6e0700ad';c.stroke();
   c.lineWidth=2.24;c.strokeStyle='#fff0bf';c.stroke();c.rotate(PI/2)
  }
  c.restore()
 }
 function stick(x,tip,w,shadow){
  c.save();c.translate(x,0);c.rotate(tip);
  const edge=grad(c.createLinearGradient(-w,0,w,0),'#421001','#aa4723','#f6b871','#a94011','#571404','#330900');
  c.beginPath();c.moveTo(-w,-570);c.lineTo(-w*.62,-3);c.quadraticCurveTo(0,4,w*.62,-3);c.lineTo(w,-570);c.closePath();
  c.fillStyle=shadow?'#33100569':edge;c.fill();
  if(!shadow){
   line(c,-w*.16,-2,-w*.34,-490,'#fff0ba96',.95);
   for(let j=0;j<5;j++)line(c,-w*.61,-17-j*3.3,w*.61,-17-j*3.3,'#5a210f88',.85);
   c.fillStyle='#8a160c';c.beginPath();c.moveTo(-.96*w,-530);c.lineTo(-.7*w,-137);c.lineTo(.7*w,-137);c.lineTo(.96*w,-530);c.closePath();c.fill();
   for(let j=0;j<3;j++){
    c.fillStyle=grad(c.createLinearGradient(-w,0,w,0),'#854800','#ffefb5','#b06a03');
    c.fillRect(-w*.71,-137-j*7,1.42*w,j===1?2.1:4)
   }
   line(c,-w*.35,-142,-w*.41,-520,'#ffda8e93',1.43)
  }
  c.restore()
 }
 function sieve(shadow){
  const edge=shadow?'#19050078':grad(c.createLinearGradient(-46,-46,46,46),'#80604e','#fffbe2','#947254','#f8f4e4','#785749');
  line(c,0,-51,0,-547,shadow?'#23080173':'#584637',12.2);
  line(c,0,-51,0,-547,shadow?'#0000':grad(c.createLinearGradient(-5,0,5,0),'#d09d65','#fffdf6','#675143'),10.4);
  if(!shadow){
   line(c,0,-133,0,-522,grad(c.createLinearGradient(-8,0,8,0),'#340e06','#d97e44','#95380a','#370d02'),16.74);
   line(c,-8,-136,8,-136,'#e4a75a',3)
  }
  disk(c,0,0,52,shadow?'#1e060348':'#ac754223');
  if(!shadow){
   for(let k=0;k<10;k++){
    const a=k*PI/10;
    line(c,-52*sin(a),-52*cos(a),52*sin(a),52*cos(a),'#73614fc9',1.9);
    line(c,-52*sin(a),-52*cos(a),52*sin(a),52*cos(a),'#fff4d1d5',.86)
   }
   for(let i=5;i<52;i+=5){
    arc(c,0,.7,i,0,TAU,'#59341acc',1.58);arc(c,0,0,i,0,TAU,edge,1.17)
   }
  }
  arc(c,0,1,53,0,TAU,shadow?'#30120650':'#4a2c1c',5.9);
  arc(c,0,0,53,0,TAU,edge,4.8)
 }
 function utensil(p,front){
  const a=s.attack;
  if(!a&&!p.fall||!p.fall&&s.phase!=='play')return;
  const ladle=!!a?.ladle;
  if(ladle===front)return;
  const dir=a?.dir||s.caught?.side||1,ang=dir*(ladle?.53:.46);
  const q=p.fall?p.q:0,age=a?a.age:0;
  const u=p.fall?1:clamp(age/a.delay);
  const entry=p.fall?(s.reason==='boil'?smooth(q/.33):1):smooth((u-.16)/.65);
  const retract=p.fall?0:smooth((age-a.delay)/.56);
  const k=1-entry+retract,clasp=p.fall?smooth(q/.235):smooth((u-.79)/.21);
  const xa=(p.fall?p.x:a.x)+k*dir*(ladle?127:82),ya=(p.fall?p.y:a.y)-k*(ladle?220:154);
  const stretch=p.fall?p.scale:1+.13*k;
  const gap=(37-((p.fall?16:33)*clasp))*stretch;
  for(let j=1;j>=0;j--){
   c.save();const dz=j*(6+14*k+p.rise*21);
   c.translate(xa+dz*.52,ya+dz);c.rotate(ang-.12*k);c.globalAlpha=clamp(1-k*.91)*(j?.62:a?.fake?.64:ladle&&!p.fall?.85:1);
   if(ladle){c.scale(stretch,stretch);sieve(!!j)}
   else{
    stick(-gap,-.055-.069*clasp,6.43*stretch,!!j);
    stick(gap,.055+.069*clasp,6.43*stretch,!!j)
   }
   c.restore()
  }
 }
 function reset(){
  particles.length=0;shake=0;wake=0;broth.reset()
 }
 function paint(dt){
  const {x,y,z,dpr}=metrics;
  c.setTransform(1,0,0,1,0,0);host.drawWorld(c,scene,0,0);
  c.save();c.scale(dpr,dpr);c.lineCap=c.lineJoin='round';
  shake=max(0,shake-dt*4.1);
  c.translate(x+2.75*shake*sin(s.time*113),y+shake*2.3*sin(s.time*74));c.scale(z,z);
  broth.paint(c,dt);trail();
  for(const f of s.pads)tofu(f);
  wakeBehind(dt);const pose=heroPose();
  utensil(pose,false);shrimp(pose);
  if(s.attack&&!pose.fall)marker(s.attack);
  utensil(pose,true);effects(dt);broth.steam(c,dt);c.restore()
 }
 return {metrics,resize,reset,paint,onEvent}
}
root.HotpotView={create}
})(root);
const HotpotView=root.HotpotView;


const {chapters,levels}=HotpotDishes,{clamp}=Hotpot;
const {abs,min,max,hypot,PI,floor,sin,cos}=Math;
const {disk,arc,grad}=HotpotBroth;
const c=ctx;
let held=null,delta=0,view=null;
const game=Hotpot.create((key,amount)=>{
 host.fx(key,amount);
 if(view)view.onEvent(key,amount);
 if(key==='frost'||key==='caught')host.buzz()
});
const s=game.s;
view=HotpotView.create(game,images,canvas);
const b=view.resize(H,0,0,dpr);
const ceiling=b.y-198*b.z,room=ceiling-58;
const titleSize=clamp(room*.423,34,53),titleY=(58+ceiling)*.5-15;
const hintY=titleY+.64*titleSize+clamp(room*.112,10,22);
const deck=b.y+209*b.z,available=H-13-deck;
const padSize=clamp((available-44)*.64,54,80);
const gap=max(3,(available-43-padSize)/3);
const padY=H-13-gap-padSize*.5,meterY=deck+gap+13,half=W*.5;
const span=178;
function hint(){
  const a=s.attack;

  let msg=s.L.hint,tone='';
  if(s.phase==='play'){
   if(s.hot>.01){msg='要浮起来了，快贴冻豆腐！';tone='alarm'}
   else if(a&&!a.done&&!a.fake){
    msg=(a.ladle?'漏勺':'筷子')+(a.lock?'锁定！快游出红圈':'在追你，等红圈锁定');
    if(a.lock)tone='alarm'
   }else if(a&&!a.done&&a.fake)msg='虚线是假动作，继续游';
   else if(s.final){msg=a?.done?'躲过去了！':'最后一捞，先别停！';tone='alarm'}
   else if(s.stuck)msg='隔板挡住了，从箭头缺口穿过';
   else if(s.wrong>.01&&!s.cold){msg='先贴亮着的 '+(s.count+1)+' 号豆腐';tone='cool'}
   else if(s.cold){msg='贴住别动，等蓝圈转满';tone='cool'}
   else if(s.heat>=82){msg='太烫了！快贴冻豆腐';tone='alarm'}
   else if(s.lastColdAge<.94){msg=s.L.ordered?'下一块是 '+(s.count+1)+' 号豆腐':'冰镇成功，再找下一块';tone='cool'}
   else if(s.L.ordered)msg='先贴 '+(s.count+1)+' 号豆腐，按数字顺序降温';
   else if(s.L.gate&&s.white){msg='白汤升温慢，从箭头处换锅';tone='cool'}
   else if(s.level===1)msg='贴近豆腐，等蓝圈转满'
  }else if(s.phase==='caught'||s.phase==='lose')msg=s.reason==='net'?'这一捞没躲掉':s.reason==='boil'?'熟透了，浮起来啦':'被筷子夹住了';
  else if(s.phase==='escaped'||s.phase==='win'){msg='全身而退！';tone='cool'}

  return {msg,tone}
}
function text(v,x,y,size,col,w,align='center',font=host.sans,bold=650){
 host.text(String(v),x,y,size,col,bold,w,align,font)
}
function segment(x,y,u,v,color,width){
 c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=color;c.lineWidth=width;c.stroke()
}
function snow(x,y,rad){
 c.save();c.translate(x,y);c.strokeStyle='#b2faff';c.lineWidth=1.82;c.beginPath();
 for(let i=0;i<6;i++){
  c.moveTo(0,0);c.lineTo(0,-rad);
  c.moveTo(-rad*.25,-rad*.76);c.lineTo(0,-rad*.49);c.lineTo(rad*.25,-rad*.76);c.rotate(PI/3)
 }
 c.stroke();c.restore()
}
const ember=grad(c.createLinearGradient(37,0,187,0),'#ffca64','#ff7b30','#fe4425');
const chill=grad(c.createLinearGradient(232,0,382,0),'#4fbed3','#b8fcff');
const lacquer=grad(c.createLinearGradient(0,padY-padSize*.45,0,padY+padSize*.45),'#290702ed','#411107bd');
const knobR=padSize*.389;
const brass=grad(c.createRadialGradient(-knobR*.35,-knobR*.49,0,0,0,knobR*1.15),'#ffefc9','#ffd88e','#f2a44d');
function headline(){
 const title=s.L.name,width=min(322,title.length*titleSize);
 c.save();c.translate(half-14,titleY);c.rotate(-.036);
 text(title,0,3,titleSize,'#661000',332,'center',host.font,400);
 text(title,0,0,titleSize,'#ffe9ae',332,'center',host.font,400);c.restore();
 c.save();c.translate(half+width*.5+6,titleY-3);c.rotate(.092);
 const stamp=s.L.gate?'鸳鸯':s.L.chapter===5?'大捞':'开涮';
 host.box(-12,-21,24,42,4,'#c7341c','#ff895a',1);
 host.box(-9.5,-18.5,19,37,2,'#b6220f','#ffc180',.7);
 text(stamp[0],0,-8.5,15.6,'#ffedbd',17,'center',host.font,400);
 text(stamp[1],0,8.2,15.6,'#ffedbd',17,'center',host.font,400);c.restore();
 const notice=hint();
 if(notice.tone==='alarm'){
  const w=clamp(notice.msg.length*17+32,128,370);
  host.box(half-w*.5,hintY-14,w,28,14,'#ad210fdc')
 }
 text(notice.msg,half,hintY+1.6,16.8,'#310601',378);
 text(notice.msg,half,hintY,16.8,notice.tone==='cool'?'#b8fbff':'#fff3dc',378)
}
function gauges(){
 const y=meterY,full=150,l=37,r=232,hot=s.heat>=82;
 c.save();c.translate(l+10,y);
 c.beginPath();c.moveTo(0,-11);c.bezierCurveTo(-3,-4,-10,1,-7,7);
 c.bezierCurveTo(-2,14,9,10,9,3);c.lineTo(5,-4);
 c.lineTo(3,-.4);c.quadraticCurveTo(1,-9,0,-11);c.fillStyle='#ff763d';c.fill();
 disk(c,.1,5,4.2,'#ffde88');c.restore();
 text('熟度',l+27,y,17,'#ffe1bb',62,'left');
 text(floor(s.heat)+'%',l+full,y,21,hot?'#ff9070':'#ffe0a4',70,'right');
 snow(r+11,y,10.4);
 text('冻豆腐',r+27,y,17,'#ffe1bb',61,'left');
 text(s.count+' / '+s.L.total,r+full,y,20,'#a8f7ff',58,'right');
 const by=y+20;
 host.box(l,by,full,9,4.5,'#210702dd',hot?'#ff9877':'#a45e3b',.87);
 host.box(l,by,max(3,s.heat*1.5),9,4.5,ember);
 segment(l+123,by+.65,l+123,by+8.4,'#ffeacfcc',1.72);
 let partial=0;
 for(const f of s.pads)if(!f.done)partial=max(partial,f.charge);
 const w=(full-4*(s.L.total-1))/s.L.total;
 for(let i=0;i<s.L.total;i++){
  const x=r+i*(w+4),progress=i<s.count?1:i===s.count?partial:0;
  host.box(x,by,w,9,4.5,'#210702dd','#aa6b43',.81);
  if(progress>.01)host.box(x,by,w*progress,9,min(4.5,w*progress*.49),chill)
 }
}
function joystick(){
 const y=padY,shift=held?.pad?held:null;
 host.box(half-span,y-padSize*.38,2*span,padSize*.76,padSize*.38,lacquer,'#98522c',1);
 text('按住滑动',half-117,y,16,'#ffe5bb',82);
 text('控制虾滑',half+117,y,16,'#ffe5bb',82);
 for(let side of [-1,1]){
  for(let k=0;k<2;k++){
   const x=half+side*(59+k*9),col=k?'#c08249a0':'#f2b474';
   segment(x-5*side,y-5,x,y,col,2.2);segment(x-5*side,y+5,x,y,col,2.2)
  }
 }
 disk(c,half,y,padSize/2,'#381008');arc(c,half,y,padSize/2,0,PI*2,'#a45d35',1.2);
 c.save();c.translate(half+(shift?shift.dx*.81:0),y+(shift?shift.dy*.81:0));
 disk(c,0,3,knobR,'#a54b17');disk(c,0,0,knobR,brass);arc(c,0,0,knobR,0,PI*2,'#ffedb5',1.15);
 const r=knobR*.5;
 for(let k=0;k<4;k++){
  segment(-r*.31,-r*.62,0,-r,'#87370d',2.65);segment(r*.31,-r*.62,0,-r,'#87370d',2.65);c.rotate(PI/2)
 }
 disk(c,0,0,r*.2,'#87370d');c.restore()
}
function cancel(){
 held=null;game.lift(true)
}
function updateTarget(x,y,down){
 let tx=(x-b.x)/b.z,ty=(y-b.y)/b.z;
 if(held.pad){
  const dx=x-held.x,dy=y-held.y,k=min(1,44/max(1,hypot(dx,dy)));
  held.dx=dx*k;held.dy=dy*k;tx=s.body.x+held.dx*1.58;ty=s.body.y+held.dy*1.58
 }
 if(down)game.press(tx,ty);else game.move(tx,ty)
}
return {
 reset(n){cancel();game.reset(n);view.reset();delta=0},
 tick(dt){
  if(held?.pad)game.move(s.body.x+held.dx*1.58,s.body.y+held.dy*1.58);
  game.tick(dt);host.loop('broth',s.phase==='play'?Math.min(1,(.035+.032*s.heat/100)/.05):0);delta=min(.084,delta+max(0,dt));
  if(held&&s.phase!=='play')cancel()
 },
 draw(){
  c.save();view.paint(delta);delta=0;
  c.setTransform(dpr,0,0,dpr,0,0);c.lineCap='round';c.lineJoin='round';
  headline();gauges();joystick();c.restore()
 },
 input(type,x,y,key){
  if(type==='cancel'){cancel();return}
  if(type==='down'){
   if(held||!['ready','play'].includes(s.phase))return;
   const pad=abs(x-half)<188&&abs(y-padY)<padSize*.5+7;
   if(!pad&&hypot(x-b.x,y-b.y)>199*b.z)return;
   held={key,x,y,dx:0,dy:0,pad};updateTarget(x,y,true);return
  }
  if(!held||held.key!==key)return;
  if(Number.isFinite(x+y))updateTarget(x,y,false);
  if(type==='up'){game.lift(held.pad);held=null}
 },
 phase(){return s.phase==='ready'||s.phase==='win'||s.phase==='lose'?s.phase:'play'},
 stars(){return s.stars||0},
 summary(){
  if(s.phase==='win')return '降温 '+s.count+' 次，最高熟度 '+floor(s.peak)+'%';
  return s.reason==='boil'?'浮起来了！贴住豆腐降温':s.reason==='net'?'漏勺停下就游出大圈':'等筷子锁定后游出红圈'
 },
 levelName(n){return levels[n-1].name},
 chapterName(i){return chapters[i].name},
 suspend(){cancel();host.loop('broth',0)},dispose(){cancel();host.loop('broth',0)}
}

}
