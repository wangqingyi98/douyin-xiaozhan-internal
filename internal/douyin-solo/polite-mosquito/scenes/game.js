export const art={"bed":"detail/assets/bed.jpg","garden":"detail/assets/garden.jpg","loft":"detail/assets/loft.jpg"};
export const sounds={"arrow":"detail/assets/arrow.mp3","both":"detail/assets/both.mp3","bubble":"detail/assets/bubble.mp3","early":"detail/assets/early.mp3","full":"detail/assets/full.mp3","hand":"detail/assets/hand.mp3","land":"detail/assets/land.mp3","lift":"detail/assets/lift.mp3","lose":"detail/assets/lose.mp3","move":"detail/assets/move.mp3","paw":"detail/assets/paw.mp3","safe":"detail/assets/safe.mp3","smack":"detail/assets/smack.mp3","win":"detail/assets/win.mp3","wing":"detail/assets/wing.mp3","wrong":"detail/assets/wrong.mp3"};
export function create(host){
const root={};const {canvas,ctx,W,H,dpr,images}=host;
const outlines=[
c=>{c.moveTo(0,-1);c.quadraticCurveTo(0.1,-0.12,0.72,0);c.quadraticCurveTo(0.1,0.11,0,1);c.quadraticCurveTo(-0.1,0.11,-0.72,0);c.quadraticCurveTo(-0.1,-0.12,0,-1);c.closePath()},
c=>{c.moveTo(0,0);c.bezierCurveTo(3,-26,43,-104,71,-95);c.bezierCurveTo(102,-85,77,-39,23,-9);c.quadraticCurveTo(5,1,0,0);c.closePath()},
c=>{c.moveTo(0,0);c.quadraticCurveTo(13,-14,19,-11);c.quadraticCurveTo(24,-9,22,1);c.quadraticCurveTo(23,13,17,12);c.quadraticCurveTo(11,11,0,4);c.closePath()},
c=>{c.moveTo(31,-2);c.quadraticCurveTo(62,-10,57,-1);c.quadraticCurveTo(57,3,31,7);c.closePath()},
c=>{c.moveTo(-42,0);c.bezierCurveTo(-43,-51,26,-57,48,-10);c.quadraticCurveTo(56,5,40,21);c.bezierCurveTo(18,52,-42,44,-42,0);c.closePath()},
c=>{c.moveTo(-27,-30);c.quadraticCurveTo(-10,1,-22,28);c.quadraticCurveTo(-16,32,-9,33);c.quadraticCurveTo(3,1,-12,-38);c.quadraticCurveTo(-21,-36,-27,-30);c.closePath()},
c=>{c.moveTo(1,-39);c.quadraticCurveTo(22,-1,6,35);c.quadraticCurveTo(12,35,17,33);c.quadraticCurveTo(32,-1,12,-37);c.quadraticCurveTo(6,-39,1,-39);c.closePath()},
c=>{c.moveTo(12,-29);c.bezierCurveTo(30,-35,54,-3,37,18);c.quadraticCurveTo(20,38,6,30);c.quadraticCurveTo(38,0,12,-29);c.closePath()},
c=>{c.moveTo(-49,0);c.bezierCurveTo(-50,-30,-33,-48,-4,-49);c.bezierCurveTo(29,-50,47,-29,46,1);c.bezierCurveTo(45,27,29,39,-2,39);c.bezierCurveTo(-32,39,-49,26,-49,0);c.closePath()},
c=>{c.moveTo(0,-10);c.bezierCurveTo(-2,-6,-13,6,-3,9);c.bezierCurveTo(4,12,9,5,5,-1);c.closePath()},
c=>{c.moveTo(470,-47);c.quadraticCurveTo(262,-57,113,-62);c.quadraticCurveTo(78,-72,45,-65);c.bezierCurveTo(4,-73,-39,-80,-81,-69);c.bezierCurveTo(-98,-65,-94,-44,-78,-41);c.quadraticCurveTo(-90,-41,-99,-37);c.bezierCurveTo(-120,-27,-111,-3,-97,-2);c.quadraticCurveTo(-109,-1,-109,10);c.bezierCurveTo(-110,23,-98,30,-85,28);c.quadraticCurveTo(-100,32,-94,45);c.bezierCurveTo(-89,57,-62,55,-46,54);c.quadraticCurveTo(-4,51,42,61);c.quadraticCurveTo(80,69,111,52);c.lineTo(470,60);c.closePath()},
c=>{c.moveTo(116,-57);c.quadraticCurveTo(61,-94,-6,-105);c.quadraticCurveTo(-42,-109,-40,-92);c.bezierCurveTo(-38,-70,-14,-73,2,-62);c.lineTo(30,-41)},
c=>{c.moveTo(476,-63);c.quadraticCurveTo(338,-70,120,-58);c.quadraticCurveTo(90,-66,63,-69);c.quadraticCurveTo(46,-70,34,-64);c.quadraticCurveTo(28,-73,14,-71);c.quadraticCurveTo(-36,-76,-56,-44);c.quadraticCurveTo(-84,0,-55,41);c.quadraticCurveTo(-30,77,9,67);c.lineTo(18,75);c.quadraticCurveTo(28,72,43,63);c.quadraticCurveTo(78,62,106,52);c.lineTo(460,72);c.closePath()},
c=>{c.moveTo(476,-63);c.quadraticCurveTo(338,-70,120,-58);c.quadraticCurveTo(61,-70,3,-68);c.bezierCurveTo(-20,-86,-58,-87,-62,-51);c.bezierCurveTo(-94,-54,-109,-17,-81,-4);c.bezierCurveTo(-116,11,-88,45,-63,42);c.bezierCurveTo(-65,83,-7,82,2,65);c.quadraticCurveTo(31,76,106,52);c.lineTo(460,72);c.closePath()},
c=>{c.moveTo(-11,-59);c.quadraticCurveTo(-7,-28,17,-19);c.lineTo(11,-58);c.closePath();c.moveTo(-24,53);c.quadraticCurveTo(2,41,7,21);c.quadraticCurveTo(9,43,1,54);c.closePath()},
c=>{c.moveTo(0,-34);c.quadraticCurveTo(13,-51,26,-26);c.quadraticCurveTo(34,-10,46,1);c.quadraticCurveTo(57,21,32,25);c.quadraticCurveTo(16,25,0,18);c.quadraticCurveTo(-19,25,-31,26);c.quadraticCurveTo(-56,22,-42,-1);c.quadraticCurveTo(-34,-9,-25,-26);c.quadraticCurveTo(-13,-52,0,-34);c.closePath()},
c=>{c.moveTo(-8,2);c.bezierCurveTo(-54,-51,9,-84,28,-58);c.bezierCurveTo(46,-31,7,-36,7,0);c.closePath()},
c=>{c.moveTo(-90,-7);c.quadraticCurveTo(52,-24,195,-18);c.bezierCurveTo(294,-15,327,-22,452,-13);c.lineTo(483,81);c.bezierCurveTo(323,66,169,107,-69,106);c.closePath()},
c=>{c.moveTo(-75,-25);c.lineTo(20,-28);c.quadraticCurveTo(54,28,22,117);c.lineTo(-77,122);c.closePath()},
c=>{c.moveTo(0,-37);c.bezierCurveTo(-2,-30,-19,-18,-17,-7);c.bezierCurveTo(-15,10,15,10,17,-7);c.bezierCurveTo(19,-19,5,-27,0,-37);c.closePath()}];
/* The dew stations are ordered from the cuff to the wrist, left to right.
   A pair such as LC means "start at L, then slide to C without lifting".
   Digits select sip lengths, followed by l/r palm, p/q paw, x pincer or
   f/g decoy palm. The final sign is the direction of the fan. */
(function(root){
'use strict';
const chapters=[
 ['晚安，借一口','按住亮起的露珠，变绿就松手起飞。'],
 ['顺路再尝尝','看见箭头，按住滑到下一颗露珠。'],
 ['风扇开了','风会吹偏起飞方向，肚子越圆越要早松手。'],
 ['猫也没睡','猫爪会试探。看露珠的绿光再松手。'],
 ['左右夹击','双掌从两边合拢，喝够就要马上起飞。'],
 ['最后的夜宵','连换几处落脚点，躲过手掌和猫爪。']
].map(([name,hint],i)=>({name,hint,i}));
const stations=['左边','中间','右边'], letters='LCR';
const menu=[
 ['只尝一口','先按住，喝够一口再溜。','C2r'],
 ['左手的小秘密','挪个地方，来两口。','L1l R3r'],
 ['小口慢慢喝','第一个露珠要多喝一会。','R4r C1l'],
 ['别惊醒他','光点换了位置，手掌也换了方向。','C2l L3r C1r'],
 ['夜宵加一份','三颗露珠，有大有小。','L3l C1r R4l'],
 ['多谢款待','肚子越来越重，喝够就松。','R2l C3l L1r C2r'],
 ['沿着袖口','看到箭头，按住从左滑到中间。','LC4r R2l'],
 ['最后两厘米','这次从右边出发。','RC3l CL4r'],
 ['直达对面','沿箭头划到另一边，不必在中间停。','LR4l L2r RC3r'],
 ['往返两趟','一口向左，一口向右。','CL3r CR3l C1r'],
 ['忽大忽小','短的一口，也要看准绿灯。','R1l LC3l R2r CL4r'],
 ['枕边绕一圈','最后一口要横跨两边。','LC3r CR4l RC3r LR4l'],
 ['风从哪边来','风扇会把你吹向右边。','L2r+ C4l+ R2r+'],
 ['逆着风飞','逆风滑动要花更长时间。','CR3r- L2l- RL4l+'],
 ['忽左忽右','风向会随位置改变。','R3r- CL4l+ LC3l+ C1r-'],
 ['再蹭一点风','顶着风横滑，尽快跟上箭头。','LR3l- RL4r+ C2l+'],
 ['扇叶打个转','顺风飘到下一颗，别贪杯。','RC3r- R1r- CL4l+ CR2r+'],
 ['窗台上的风','越喝越沉。亮绿就飞，不要等风停。','C1l+ LC3r- RC4r+ LR3l- L2l+'],
 ['小猫醒了','毛茸茸的大爪子来了。','C3q L2p R4q'],
 ['假装没看见','第一次影子会缩回去，露珠变绿再飞。','L4f C2p R4g'],
 ['肉垫轻一点','猫从左右两边伸爪。','R1q CL4p R2p LC3q'],
 ['猫爪也会扑空','短的一口快松开。假动作要等绿光。','C4f RL3q L1p C3g'],
 ['借个顺风','这只猫会躲在风扇后面。','LC3p+ C4g- R2q+ CR3p-'],
 ['第二只爪子','看清哪颗露珠正在亮。','R4f+ CL3q+ RC3p- L2q C4g-'],
 ['两只手都来了','双手一起拍，喝够立刻飞。','C3x L1r R3x'],
 ['从指缝溜走','手掌合得很快，起飞别犹豫。','RC3x C2l L3x+ C2x-'],
 ['夹缝里的甜','听见风声也别松，等绿光。','R3x- LC3p+ C1l- RL4x+'],
 ['手忙脚乱','先骗过一只手，再骗过一双手。','C4g L1x RC3f R2x LR4x'],
 ['礼貌地拒绝','越靠后，躲开双掌的时间越短。','L3r- CL3x+ R4f+ RC3p C1x-'],
 ['夜间杂技','横滑穿过两只手，喝够就飞。','LC4x- C1x+ RL3x- L2q+ CR3x-'],
 ['就借一小会','先等试探的手缩回去。','R4g- L2x CL4p+ R3q-'],
 ['风里来客','带着越来越圆的肚子顶风飞。','CL3x+ R1l RC3q- L2x- CR4g+'],
 ['打个招呼','露珠够甜，猫爪够软，松手要快。','L4f RC3p C2x+ LR4q- R1x'],
 ['不是说好一口','左右都要喝，顺序也别忘了。','R2r- LC3x+ R4g+ CL3p- C1x+ LR4x-'],
 ['天快亮了','手掌、猫爪、风扇交替出现。','C4f+ R1x LC3q- L2p+ RC3x+ RL4g-'],
 ['谢谢，不续杯了','最后六口，喝饱后鞠个躬再走。','LC4p- R2x+ C4g- RL4q+ CR3x- C1x+']
];
const levels=menu.map(([name,hint,seq],i)=>{
 const chapter=Math.floor(i/6),id=i+1;
 const parsed=seq.split(' ').map((part,k)=>{
  const [,a,b,d,g,f]=/^([LCR])([LCR]?)([1-4])([lrpqxfg])([+-]?)$/.exec(part);
  const from=letters.indexOf(a),to=b?letters.indexOf(b):from;
  const wind=f==='+'?1:f==='-'?-1:0;
  const paw=g==='p'||g==='q',duo=g==='x',fake=g==='f'||g==='g';
  const side=g==='l'||g==='p'||g==='f'?-1:1;
  const need=[0,.52,.79,1.02,1.31][+d]+(id===1?.16:0);
  const windowTime=[.67,.57,.51,.47,.43,.389][chapter]-.017*(i%3)-(duo?.033:0);
  const slide=to===from?0:.136+.077*Math.abs(to-from)-.038*Math.sign(to-from)*wind;
  const reaction=b?.46-.02*chapter:0;
  const hand=duo?'双掌':paw?'猫爪':fake?'试探':'手掌';
  return {from,to,wind,paw,duo,fake,side,slide,need,windowTime,reaction,hand,
   at:need*.384,index:k,full:part};
 });
 return {id,name,hint,chapter,steps:parsed,total:parsed.length};
});
root.SipBook={chapters,stations,levels};
})(root);

;
/* Shared fixed-step model for the phone, desktop and deterministic play tests.
   Coordinates are measured from the cuff. y is altitude above the arm. */
(function(root){
'use strict';
const columns=[94,210,326],clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
const mix=(a,b,k)=>a+(b-a)*k,dt=1/120;
function create(emit=()=>{}){
 const s={};
 let carry=0;
 function reset(level=1){
  const L=root.SipBook.levels[clamp(Math.floor(Number(level)||1),1,36)-1];
  Object.assign(s,{level:L.id,L,t:0,turn:0,stars:0,clean:0,miss:0,down:false,
   note:'',noteTime:0,x:columns[L.steps[0].from],y:127,lag:0,last:0,fill:0,fromX:0,fromY:0});
  carry=0;arm(true);
 }
 function phase(p){s.phase=p;s.pt=0}
 function feedback(text,d=1){s.note=text;s.noteTime=d}
 function arm(initial){
  const a=s.L.steps[s.turn],mass=s.turn/s.L.total;
  // The fingers must clear the insect's inflated belly before impact.
  const lift=.138+.101*mass+.035*Math.abs(a.wind)+.011*(a.duo?1:0);
  const edge=a.need+a.reaction+a.slide+Math.max(.272,a.windowTime-.062*mass);
  Object.assign(s,{a,mass,step:s.turn+1,goal:a.from,landing:.235+.105*mass+.062*Math.abs(a.wind),
   lift,edge,deadline:edge+lift,clock:0,work:0,ratio:0,warning:0,shadow:0,slam:0,full:false,
   finishTime:0,slid:false,sliding:false,asking:false,glide:0,fill:mass,clear:false,
   origin:s.x,altitude:s.y,hand:false,missed:false,down:false,finger:-1,
   wind:a.wind,knock:0,held:false,rumble:0,initial,tooLate:false,tapAt:0});
  phase('ready');
 }
 function canAct(){return !s.down&&s.phase==='ready'}
 function press(i){
  if(!canAct())return false;
  s.down=true;s.finger=i;
  if(s.level===1||i===s.goal)begin();
  else{feedback('按住发光的露珠',.95);emit('wrong')}
  return true;
 }
 function begin(){
  s.origin=s.x;s.altitude=s.y;s.noteTime=0;
  phase('land');emit('land',s.wind);
 }
 function move(i){
  if(!s.down)return;
  s.finger=i;
  if(s.phase==='ready'&&i===s.goal)begin();
  if(s.asking&&i===s.goal)glide();
 }
 function glide(){
  s.asking=false;s.sliding=true;s.glide=0;
  emit('move',s.wind);
 }
 function lift(){
  if(!s.down)return;
  s.down=false;s.finger=-1;
  if(s.phase!=='land'&&s.phase!=='sip')return;
  s.fromX=s.x;s.fromY=s.y;
  if(!s.full&&s.clock<s.edge){
   phase('return');s.miss++;
   s.missed=true;
   feedback(s.asking||s.sliding?'别松手，沿箭头滑':'还差一点，等变绿',1.26);
   emit('early');return;
  }
  s.tooLate=s.clock>s.edge+1e-6||!s.full;
  s.lag=s.clock-s.finishTime;
  phase('fly');emit('lift');
 }
 function interrupt(){
  if(s.phase==='land'||s.phase==='sip'||s.phase==='ready'&&s.down){
   s.down=false;s.noteTime=0;arm(false);
  }
 }
 function aim(){
  const d=s.a;
  return columns[s.goal]+d.wind*clamp((s.y-4)/115)*22;
 }
 function ghost(){
  const a=s.a,span=(a.paw?.74:a.duo?.84:1.05)+.07*s.mass;
  // A feint makes a real-looking shadow, but the green light waits for the last sip.
  const fake=a.fake?.68*Math.sin(Math.PI*clamp(s.clock/.67)):0;
  const u=clamp(1-(s.deadline-s.clock)/span),w=Math.max(fake,u);
  if(!s.hand&&u>.20){s.hand=true;emit(a.paw?'paw':a.duo?'both':'hand')}
  s.warning=u;s.shadow=w;s.slam=ease((w-.23)/.77);
 }
 function sip(){
  const a=s.a;
  if(s.sliding){
   s.glide=Math.min(1,s.glide+dt/a.slide);
   s.y=Math.sin(s.glide*Math.PI)*(34+7*Math.abs(a.to-a.from));
   s.x=mix(columns[a.from],columns[a.to],ease(s.glide))+Math.sin(s.glide*Math.PI)*10*a.wind;
   if(s.glide===1){
    s.sliding=false;s.slid=true;
    emit('land',0);
   }
  }else if(!s.asking&&!s.full){
   s.work=Math.min(a.need,s.work+dt);
   if(a.slide&&!s.slid&&s.work>=a.at){
    s.work=a.at;s.asking=true;s.goal=a.to;
    emit('arrow');
    if(s.finger===s.goal)glide();
   }else if(s.work>=a.need){
    s.finishTime=s.clock;s.full=true;emit('full');
   }else if(s.work>=s.tapAt){
    s.tapAt=s.work+.182-.052*s.work/a.need;
    emit('bubble',s.work/a.need);
   }
   s.ratio=s.work/a.need;s.fill=(s.turn+s.ratio)/s.L.total;
  }
 }
 function impact(){
  s.down=false;s.knock=1;s.slam=1;s.warning=1;s.shadow=1;
  s.missed=s.asking||s.sliding||!s.full;
  s.clear=!s.missed&&s.y>=66.999&&!s.tooLate;
  s.rumble=1;emit('smack',s.clear);
  if(!s.clear){phase('hit');s.y=0;s.fill=s.mass;return}
  if(s.lag<.238)s.clean++;
  s.turn++;s.fill=s.turn/s.L.total;s.last=s.x;
  phase('away');emit('safe',s.turn);
 }
 function advance(){
  s.t+=dt;s.pt+=dt;s.noteTime=Math.max(0,s.noteTime-dt);
  s.rumble=Math.max(0,s.rumble-dt*4.7);
  const a=s.a;
  if(s.phase==='ready'){
   const u=s.initial?1:ease(s.pt/.335);
   s.y=mix(s.altitude,124-9*s.mass+Math.sin(s.t*3.6)*6,u);
   s.x=mix(s.origin,aim()+Math.sin(s.t*2)*4,u);
  }else if(s.phase==='land'){
   const t=clamp(s.pt/s.landing);
   s.y=s.altitude*(1-ease(t));
   s.x=mix(s.origin,columns[a.from],ease(t))+Math.sin(t*Math.PI)*a.wind*(26+6*s.mass);
   if(t>=1){s.y=0;s.x=columns[a.from];phase('sip')}
  }else if(s.phase==='sip'||s.phase==='fly'){
   s.clock+=dt;
   if(s.phase==='sip')sip();
   else{
    const t=s.pt/s.lift;
    // Constant initial acceleration. The extra lift time for a full abdomen matters.
    s.y=t<1?67*t*t:67+83*(1-Math.exp(-(t-1)*1.81));
    s.x=clamp(s.fromX+clamp(t/2.35)*(a.wind*78-a.side*35),60,360);
   }
   ghost();
   if(s.clock>=s.deadline)impact();
  }else if(s.phase==='return'){
   const u=ease(s.pt/.34);
   s.y=mix(s.fromY,126,u);s.x=mix(s.fromX,columns[a.from],u);
   s.ratio*=.942;s.fill=s.mass+s.ratio/s.L.total;
   s.slam*=.91;s.warning*=.91;s.shadow*=.91;
   if(u>=1)arm(false);
  }else if(s.phase==='hit'||s.phase==='away'){
   const failed=s.phase==='hit';
   const u=ease((s.pt-(failed?.226:.106))/.298);
   s.slam=s.shadow=1-u;s.knock=1-u;
   if(failed){
    s.y=7*Math.max(0,Math.sin((s.pt-.412)*14))*(s.pt>.412?1:0);
    if(s.pt>.995){phase('lose');emit('lose')}
   }else{
    s.y=mix(s.y,145,1-Math.exp(-dt*8))+Math.sin(s.pt*16)*.21;
    s.x=mix(s.last,clamp(s.last+a.wind*25,78,342),ease(s.pt/.45));
    if(s.pt>.425){
     if(s.turn===s.L.total){
      s.stars=s.miss?1+(s.miss<=Math.ceil(s.L.total/3)?1:0)
       :s.clean>=Math.ceil(s.L.total*.6)?3:2;
      phase('win');emit('win',s.stars);
     }else arm(false);
    }
   }
  }else if(s.phase==='win'){
   s.x=mix(s.x,210,1-Math.exp(-dt*6.7));
   s.y=138+8*Math.sin(s.t*4);
  }
 }
 function tick(sec){
  carry+=Math.max(0,Math.min(.1,sec||0));
  while(carry>=dt-1e-8){advance();carry-=dt}
 }
 reset(1);
 return {s,reset,canAct,press,move,lift,interrupt,tick};
}
root.SipPlay={columns,create};
})(root);

;
(function(root){
'use strict';
function tools(c){
 const {PI,sin,cos}=Math;
 function el(x,y,rx,ry=rx,fill,edge,w=1,angle=0){
  c.beginPath();c.ellipse(x,y,rx,ry,angle,0,PI*2);
  if(fill){c.fillStyle=fill;c.fill()}
  if(edge){c.lineWidth=w;c.strokeStyle=edge;c.stroke()}
 }
 function path(s,fill,edge,w=1){
  c.beginPath();s(c);
  if(fill){c.fillStyle=fill;c.fill()}
  if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}
  return s;
 }
 function line(col,w,...v){
  c.beginPath();c.moveTo(v[0],v[1]);
  if(v.length===8)c.bezierCurveTo(...v.slice(2));else if(v.length===6)c.quadraticCurveTo(...v.slice(2));
  else c.lineTo(v[2],v[3]);
  c.strokeStyle=col;c.lineWidth=w;c.stroke();
 }
 function stops(g,list){list.forEach((x,i)=>Array.isArray(x)?g.addColorStop(...x):g.addColorStop(i/(list.length-1),x));return g}
 function grad(x,y,X,Y,...colors){return stops(c.createLinearGradient(x,y,X,Y),colors)}
 function glow(x,y,r,...colors){return stops(c.createRadialGradient(x,y,.05,x,y,r),colors)}
 function ball(x,y,rx,ry,colors,edge,w=1){
  c.save();c.translate(x,y);c.scale(rx,ry);
  el(0,0,1,1,glow(-.31,-.46,1.56,...colors));
  c.restore();
  if(edge)el(x,y,rx,ry,null,edge,w);
 }
 function spark(x,y,r,col,angle=0){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(r,r);
  path(outlines[0],col);
  c.restore();
 }
 return {c,path,line,grad,glow,el,ball,PI,sin,cos,spark};
}
root.SipInk={tools};
})(root);

;
/* Fully articulated little gentleman. The mouth, straw, six feet, antennae
   and both wing joints move independently. The point of contact is (0,79). */
(function(root){
'use strict';
const coat=['#7986a9','#3f486b','#242646','#141633'],gold=['#fff7aa','#ffd451','#f49228','#bd481c'];
const velvet=['#fff2cf','#ff826b','#d83748','#861e37'];
function artist(ink){
 const {c,path,line,grad,glow,el,ball,PI,sin,cos,spark}=ink;
 const navy='#191c39',goldRim='#ffc869',snow='#fff9e8';
 const wingPath=outlines[1];
 function wing(a,scale,rear){
  c.save();c.rotate(a);c.scale(scale,scale);
  const shape=path(wingPath,grad(10,-84,7,0,'#fffdeb','#d4fbfff2','#92e5f6c4','#6db2e1a8'),rear?'#ffd6a0':'#fff6d4',2.6);
  c.save();
  for(let i=0;i<6;i++){
   const d=i/5;
   line('#e9ffffaf',1.16,3,-4,18+24*d,-30,42+34*d,-82+20*d);
   line('#8ab1d798',.7,3,-3,18+24*d,-28,42+34*d,-80+20*d);
  }
  line('#ffffff92',1.6,13,-38,33,-30,62,-48);
  line('#ffffff93',.9,30,-69,49,-54,78,-62);
  el(55,-76,18,5,'#ffffffa8',null,1,-.66);el(70,-87,5,3,'#fff');
  c.restore();
  c.restore();
 }
 function feeler(x,y,dx,dy,crushed){
  const peak=crushed?13:38;
  line(navy,4,x,y,x,y-peak,dx,dy-27,dx,dy);
  line('#a38c9c',1.05,x-1,y,x-1,y-peak,dx-1,dy-27,dx-1,dy);
  ball(dx,dy,6.5,7,gold,'#713530',1.6);el(dx-2,dy-2.4,2,1.52,snow);
 }
 function eye(x,y,k,happy,hurt,angry,drift){
  c.save();c.translate(x,y);
  if(hurt){
   line('#fbd68b',5.4,-8,-8,8,8);line('#fbd68b',5.4,8,-8,-8,8);
  }else if(k<.15||happy){
   line('#191329',6,-12,2,0,happy?-11:9,12,2);
   line('#ffe7bc',2.9,-12,1,0,happy?-12:8,12,1);
  }else{
   c.scale(1,k);
   ball(0,0,18.7,22.4,['#fffffa','#fffdeb','#ffebc6','#d99269'],'#272238',2);
   c.translate(drift,angry?-.8:2.3);
   ball(0,0,13.95,17.6,['#51496d','#34254b','#181829','#18142c']);
   el(.3,0,10.9,15,'#0b0d1f');
   line('#937390',1.42,-8,12,1,17,7,12);
   el(-4.2,-7,5.3,6.1,'white');el(5.1,-.2,2.34,2.4,'#fff');
   el(-6.7,6.3,1.4,1.5,'#a5f3ff');
  }
  c.restore();
 }
 function bow(t){
  c.save();c.translate(7,39);c.rotate(-.1+sin(t*6)*.053);
  for(const dir of [-1,1]){
   c.save();c.scale(dir,1);
   path(outlines[2],
    grad(14,-10,15,11,'#ffad83','#ff5652','#bb2044','#6b2546'),'#512338',1.8);
   line('#a01e40',1.9,6,2,12,0,16,1);line('#ffbd92',1.45,7,-3,14,-9,17,-8);
   c.restore();
  }
  ball(0,0,7.4,7.9,velvet,'#6b2635',1.2);
  c.restore();
 }
 function abdomen(t,fill,flight,hurt){
  c.save();c.translate(62+5*fill,-3-4*flight+sin(t*6)*2);c.rotate(-.26+.27*fill+.05*sin(t*4));
  c.scale(.82+.34*fill,.78+.43*fill+.014*sin(t*15));
  path(outlines[3],'#202239');
  c.save();
  const belly=path(outlines[4],
    glow(-8,-28,77,'#fffdaf','#ffcf4c','#ff8830','#c64c31','#692641'),'#341e37',2.8);
  
  path(outlines[5],grad(-20,-42,-12,45,'#827185','#4d3750','#382544','#49253a'));
  path(outlines[6],grad(0,-43,6,42,'#a87364','#924232','#97362b','#722833'));
  c.save();c.globalAlpha*=.45+fill*.4;
  path(outlines[7],glow(26,-20,51,'#fff3a6','#ffb33d','#e54930'));
  c.restore();
  line('#ffefb894',2,-4,-37,16,-42,40,-20,45,-11);
  el(19,-20,12,5.8,'#fff8c8ca',null,1,.43);el(34,-10,3,2.5,'#fff7e8e1');
  for(let i=0;i<8;i++)el(17+i*3%16,23-(i*7+t*19)%25,1+i%3*.38,1+i%3*.38,'#ffe7a994');
  c.restore();
  c.restore();
 }
 function limbs(t,fly,back,dead){
  for(let i=0;i<3;i++){
   const z=(i-1),x=18+27*z,y=14+4*inter(i),phase=t*8+i*2.5+(back?PI:0),q=(back?-1:1);
   const mx=x+z*22+q*12+sin(phase)*fly*8,my=40+cos(phase)*fly*11-9*inter(i);
   const tx=mx+z*16+q*12+(fly?sin(phase+1)*12*fly:0),ty=78-fly*(14+sin(phase)*8)-Math.abs(z)*3;
   const color=back?'#252038':'#24213b';
   line(color,back?4:4.5,x,y,mx+4,17,mx,my);
   line(color,3.7,mx,my,mx-3,ty-4,tx,ty);
   line('#b18680',1,mx-1,my,mx-4,ty-5,tx-1,ty-2);
   el(mx,my,3.08,3.05,color);el(tx,ty,5.9,3.3,color,null,1,.07);
   el(tx-1,ty-.85,3.1,1.3,goldRim);
  }
 }
 function inter(i){return i===1?1:0}
 return function hero(s,x,y,scale,dir,seat){
  const t=s.t,dead=s.phase==='hit'||s.phase==='lose',happy=s.phase==='away'||s.phase==='win';
  const sip=s.phase==='sip'&&!s.sliding,flight=Math.max(0,Math.min(1,s.y/72)),stress=s.warning>.5;
  const squish=dead?(s.phase==='hit'&&s.pt<.5?.12:.55+.028*sin(t*12)):1;
  const roll=happy?.105*sin(t*5):flight*(.053*sin(t*4)+s.wind*.067);
  const blink=Math.min(1,Math.abs((t+1.34)%3.47-1.73)*14),breath=sip?.012*sin(t*24):.012*sin(t*6);
  c.save();c.translate(x,y);c.scale(dir*scale,scale);c.scale(1-breath+(dead?.18:0),squish+breath);
  c.rotate(roll);c.translate(0,-79);
  const flap=sin(t*(flight?53:21));
  limbs(t,flight,true,dead);
  c.save();c.translate(19,-14);c.globalAlpha*=.81;
  wing(-1.29+flap*.19,.88,true);
  c.restore();
  abdomen(t,s.fill,flight,dead);
  ball(17,1,37,33,coat,navy,2.5);
  c.save();c.translate(24,-15);
  if(flight>.45){c.save();c.globalAlpha*=.19;wing(.19-flap*.26,.99);c.restore()}
  wing(.22+flap*(flight?.27:.061)+(flight?0:.3),1.01,false);
  c.restore();
  limbs(t,flight,false,dead);
  c.save();
  const nod=s.phase==='win'?.2*sin(Math.min(1,s.pt/.65)*PI):0;
  c.translate(-12,sip?sin(t*17)*1.07:0);c.rotate(nod);
  feeler(-24,-31,-53+sin(t*4)*3,-64+cos(t*7)*4,dead);
  feeler(7,-36,18+sin(t*4)*4,-75+sin(t*6)*5,dead);
  const head=path(outlines[8],
   glow(-23,-41,97,'#a8a1c0','#626c95','#414668','#242542','#14152e'),'#221d38',2.4);
  c.save();
  path(head,glow(-35,-33,30,'#ffd89791','#ffe1b200'));
  for(let i=0;i<38;i++){
   const a=i*.4,u=40*cos(a),v=38*sin(a)-6;
   line('#ebccff30',1.2,u,v,u-2.4,v+1);
  }
  c.restore();
  line('#ffe4aab8',1.65,-45,-18,-33,-49,-15,-46);
  for(const d of [-1,1]){
   const X=d*34-3,Y=15;
   el(X,Y,12,8,glow(X,Y,11,'#ff9199','#ee557933','#f6928100'));
   for(let j=-1;j<=1;j++)line('#ffbfa0',1.4,X+j*3,Y-1,X+j*3-1,Y+1);
  }
  const peek=sip?1.7:flight?2.3:1;
  eye(-23,-3,blink,happy,dead,stress,peek);eye(15,-3,blink,happy,dead,stress,peek);
  const brow=stress?4:0;
  line('#25213c',3.6,-36,-26-brow,-32,-33-brow,-24,-31-brow);
  line('#25213c',3.6,7,-32-brow,16,-35-brow,22,-28-brow);
  c.restore();
  bow(t);
  // The drinking tube ends exactly on the glowing bead when landed.
  const mouthX=-17,mouthY=17,kneeX=-20-12*flight,kneeY=43+sin(t*6)*1.34;
  const tipX=flight?-33+sin(t*5)*7:0,tipY=flight?60+cos(t*4)*3:79;
  line('#16182c',6.9,mouthX,mouthY,kneeX,kneeY,tipX,tipY);
  line('#62516c',3.6,mouthX-1,mouthY,kneeX-1,kneeY,tipX-1,tipY);
  line('#fff1ae',1.16,mouthX-2,mouthY+1,kneeX-2,kneeY,tipX-2,tipY);
  if(sip&&!s.full)for(let j=0;j<2;j++){
   const a=1-((t*2.8+j/2)%1),b=1-a;
   el(b*b*mouthX+2*b*a*kneeX+a*a*tipX,b*b*mouthY+2*b*a*kneeY+a*a*tipY,1.61,2.4,'#ffda5d');
  }
  ball(mouthX,mouthY,6.4,5.5,['#dccfff','#8c81a4','#39314e','#211b33'],navy,1.3);
  el(tipX,tipY,3.4,2.9,'#f0a15d','#412638',1);
  if(stress&&!dead&&!happy){
   const a=.78+.12*sin(t*21);
   c.save();c.translate(-68,-29);c.scale(a,a);c.rotate(-.43);
   path(outlines[9],'#8bebff','#164559',1.5);el(-3,4,1.5,2.6,'white');c.restore();
  }
  c.restore();
  if(dead){
   for(let i=0;i<4;i++){const a=t*4+i*PI*.5;spark(x+64*cos(a),y-76*scale+8*sin(a),8,'#fff4a3',a)}
  }
 };
}
root.SipHero={artist};
})(root);

;
(function(root){
'use strict';
const skin=['#fff1cc','#ffc595','#ec875d','#b45440'],fur=['#fffbea','#fff3ca','#f1c898','#ce875e'];
function artist(ink){
 const {c,path,line,grad,glow,el,ball,sin,cos,PI}=ink;
 function hand(shadow){
  const edge='#863e35',black='#391a3a';
  const outline=outlines[10];
  const thumb=outlines[11];
  path(thumb,shadow?black:grad(-4,-102,11,-48,...skin),shadow?null:edge,2);
  path(outline,shadow?black:grad(55,-67,52,58,...skin),shadow?null:edge,2);
  if(shadow)return;
  c.save();
  path(outline,glow(17,-29,92,'#ffe5b7','#ffb77f80','#ff937800'));
  for(const [x,y,r] of [[-91,-55,15],[-110,-20,18],[-108,12,16],[-94,42,13]]){
   el(x+21,y,18,r*.85,grad(x,y-r,x,y+r,'#fff0cf99','#fbb28460','#d06c51bb'));
   el(x+17,y-1,r*.78,r*.61,grad(x,y-r,x,y+r,'#fffdee','#ffc6ac','#f29a86'),'#c8695694',1.2);
   line('#fffef6d6',1.64,x+11,y-5,x+16,y-8,x+23,y-5);
   line('#ffedc9ac',3,x+30,y-7,x+70,y-9);
  }
  for(const [x,y] of [[-80,-41],[-97,-2],[-85,28]]){
   line('#ad5747',2.6,x,y,x+60,y-4,2,y+2);
   line('#ffdfb5',1.34,x+9,y+4,x+63,y-1,0,y+6);
  }
  for(const [x,y] of [[-41,-54],[-54,-21],[-52,11],[-41,39]]){
   line('#e79770',1.12,x,y-6,x+4,y,x+1,y+4);
   line('#df886d',.84,x-4,y-3,x-2,y+2);
  }
  line('#dd835c',1.52,97,-29,90,2,96,23);
  line('#edad7c',1.34,106,-26,102,-1,108,19);
  for(let i=0;i<4;i++)el(62+i*26,(i%2)*7-9,1.84,1.45,'#c2735577');
  c.restore();
 }
 function paw(shadow){
  const shade='#3e203d',edge='#9f613d';
  const foot=outlines[12];
  if(shadow){
   path(outlines[13],shade);
   return;
  }
  path(foot,grad(80,-66,80,62,'#fff5c8','#ffcd7a','#e08e3c','#bd603b'),edge,2);
  {
   for(let i=0;i<4;i++){
    const xx=89+i*39;
    c.save();c.translate(xx,0);
    path(outlines[14],'#b76236b8');
    c.restore();
   }
   ball(8,0,72,67,fur);
   c.save();c.translate(19,0);c.rotate(PI/2);
   path(outlines[15],glow(-20,-22,60,'#ffc2b9','#fe9988','#d86c64'),'#ca6e68',1.5);
   c.restore();
   line('#ffe6d1b6',2.7,28,-30,44,-19,38,-8);
  }
  for(const [x,y,a] of [[-30,-51,.49],[-60,-24,.16],[-60,20,-.13],[-34,48,-.52]]){
   c.save();c.translate(x,y);c.rotate(a);
   {
    ball(0,0,36,25,fur,'#dd9d684a');
    ball(0,1,17,13,['#ffd9c6','#ffaaa0','#ea786d','#be5758']);
    el(-8,-3,6,2.7,'#fff0dfac',null,1,-.54);
    line('#fff9eb',1.54,-30,-11,-22,-20,-7,-21);
   }
   c.restore();
  }
 }
 function drawHands(s,arm,zoom,shade){
  if(s.shadow<.015)return;
  const k=s.slam,a=s.a;
  const target=root.SipPlay.columns[a.to];
  for(const dir of a.duo?[1,-1]:[a.side]){
   const end=target+dir*(a.duo?83:0),edge=dir===1?568:-148;
   const m=shade?.10+.90*Math.pow(s.shadow,.84):Math.pow(k,1.26);
   const x=end+(edge-end)*(1-m),y=arm+(shade?22:-8)-((1-m)*(shade?39:176)+s.knock*4);
   if(!shade&&(x< -126||x>546))continue;
   c.save();c.translate(x,y);c.scale(dir*zoom,zoom);
   if(shade){c.globalAlpha*=Math.min(.43,.52*s.shadow);c.scale(1.22,.67)}
   c.rotate(-.1-.51*(1-m));
   if(a.paw)paw(shade);else hand(shade);
   c.restore();
  }
 }
 function fan(s,arm,zoom){
  if(!s.wind)return;
  const t=s.t,dir=s.wind,front='#b7e6dd',back='#366b6e';
  c.save();c.translate(dir===1?34:386,arm-158*zoom);c.scale(dir*zoom*.84,zoom*.84);
  c.rotate(.047*sin(t*20));
  line('#163c4f',21,-7,48,-11,158);line('#92d6c7',13,-6,53,-10,152);
  el(-13,2,72,79,grad(-83,0,33,0,back,front,back),'#0f3d49',2);
  c.scale(.78,1);
  ball(0,0,79,79,['#16404d','#356372','#57848b','#d2ebe3'],'#cefff1',2.3);
  c.save();c.rotate(t*14.5);
  for(let i=0;i<4;i++){
   path(outlines[16],grad(0,-60,17,5,'#ffe887','#ffb65caa','#fa935e'),'#ffef9977');
   c.rotate(PI*.5);
  }
  c.restore();
  for(let i=0;i<28;i++){const a=i*PI/14;line('#d4fcef96',1.28,9*sin(a),9*cos(a),75*sin(a),75*cos(a))}
  for(const r of [23,44,62,76])el(0,0,r,r,null,'#a7e4cf',1.3);
  ball(0,0,16,16,['#fff3bc','#76d2c6','#31888b']);
  c.restore();
  c.save();c.translate(dir===1?0:420,arm-120*zoom);c.scale(dir,1);
  for(let i=0;i<7;i++){
   const u=(t*.97+i*.414)%1,x=12+u*360,y=-69+i*19+sin(t*5+i*1.4)*6;
   c.save();c.globalAlpha*=sin(u*PI)*.67;
   line('#e2ffef',1.17+i%3*.61,x,y,x+22,y-8,x+62,y-3,x+93,y-11);
   c.restore();
  }
  c.restore();
 }
 return {fan,drawHands};
}
root.SipHazards={artist};
})(root);

;
(function(root){
'use strict';
const clip=(v,a=0,b=1)=>Math.max(a,Math.min(v,b));
function create(canvas,pictures){
 const c=canvas;
 const ink=root.SipInk.tools(c),{path,grad,glow,sin,cos,PI,el,line,spark,ball}=ink;
 const hero=root.SipHero.artist(ink),{fan,drawHands}=root.SipHazards.artist(ink);
 const plate=document.createElement('canvas');
 const imgs=pictures;
 let H=890,arm=560,zoom=1,R=1,lastKey='',dir=1;
 function size(h,r){
  H=h;arm=H*.631;zoom=clip(H/830,.815,1.13);R=r;
  plate.width=Math.round(420*r);plate.height=Math.round(H*r);
  c.setTransform(R,0,0,R,0,0);c.lineCap=c.lineJoin='round';lastKey='';
 }
 function bake(s){
  const chapter=s.L.chapter,scene=Math.floor(chapter/2),picture=imgs[scene];
  const loaded=!!picture;
  const key=chapter+'-'+loaded;
  if(key===lastKey)return;
  lastKey=key;
  const b=plate.getContext('2d'),{path,el,grad,line,glow}=root.SipInk.tools(b);
  b.setTransform(R,0,0,R,0,0);b.lineCap=b.lineJoin='round';
  b.fillStyle=['#173745','#32472b','#3c264d'][scene];b.fillRect(0,0,420,H);
  if(loaded)b.drawImage(picture,0,0,420,H);
  if(chapter%2){
   b.fillStyle=['#16287640','#892f3638','#1e194f42'][scene];b.fillRect(0,0,420,H);
  }
  b.fillStyle=grad(0,0,0,H,[0,'#0e10235c'],[.21,'#120e270c'],[.43,'#12102416'],[.7,'#0f142a13'],[.90,'#180f27b0'],[1,'#241629c9']);
  b.fillRect(0,0,420,H);
  b.save();b.translate(0,arm);b.scale(1,zoom);
  b.save();b.translate(210,76);b.scale(1,.20);el(0,0,413,413,glow(0,0,412,'#371329c4','#36122c94','#300f2700'));b.restore();
  // Rounded forearm, with a knitted cuff on the left and soft reflected light.
  const skin=path(outlines[17],
   grad(176,-19,183,99,[0,'#ffdfa8'],[.12,'#ffd092'],[.34,'#f6ac79'],[.63,'#e4805c'],[.85,'#b34e44'],[1,'#773144']),'#bc5f46',1.4);
  b.save();
  b.fillStyle=grad(0,0,425,0,'#52233b70','#ffcaa322','#ffcfa833','#eb9a5900','#973e4127');
  path(skin,b.fillStyle);
  path(skin,grad(0,-16,0,5,'#fffde280','#fff4c600'));
  for(let i=0;i<54;i++){
   const x=(37+i*146.25)%427,y=4+((19+i*14.5)%72)+sin(i*21)*4;
   el(x,y,Math.max(.62,1.16+sin(i*4)),.78+Math.abs(sin(i))*.65,i%6?'#a7452e32':'#fff2bf43');
  }
  for(let i=0;i<4;i++){
   const x=[67,142,285,388][i],y=[39,12,51,24][i];
   el(x,y,4.8,3.2,'#b3523349');el(x+7,y-6,2.23,2.17,'#b84e3246');
  }
  line('#cc6d525b',1.5,395,49,401,59,402,78);
  line('#df815f63',1.26,390,61,392,66,393,72);
  b.restore();
  b.save();b.translate(22,0);b.rotate(.015);
  path(outlines[18],grad(0,-28,0,120,'#fff1ca','#85d9c4','#388c90','#194364'),'#23435b',2);
  for(let i=-3;i<3;i++){
   const x=i*12;
   line('#23596863',3.4,x,-24,x+21,21,x,114);
   line('#e0fff993',1.9,x-4,-24,x+17,21,x-4,114);
   for(let j=0;j<14;j++){
    const xx=x+sin(j*PI/14)*9,yy=-18+j*9;
    line('#d9ffe06b',2.3,xx-2,yy-3,xx+2,yy+1);
   }
  }
  line('#1f57699c',5,23,-22,50,36,24,111);
  line('#ffeebc',2.4,16,-24,43,36,18,108);
  b.restore();b.restore();
 }
 function dew(x,y,r,color,lit,t){
  c.save();c.translate(x,y);c.scale(r,r);c.translate(0,-4);
  const hue=color?'#48f699':'#ffb42a';
  if(lit){
   c.save();c.scale(1,.55);
   el(0,0,74,74,glow(0,0,71,color?'#64ffbea3':'#fffcae99',color?'#56ff9400':'#fff98500'));
   el(0,0,39+5*sin(t*4),39+5*sin(t*4),null,color?'#82ffd7':'#fff6b7',2.25);
   el(0,0,32,32,null,color?'#11bc96':'#fff7e6',3);c.restore();
  }
  el(0,5,20,6,'#8f45254e');
  path(outlines[19],
   glow(-6,-24,33,'#fffde7',hue,color?'#02b694':'#ed6821',color?'#88ffdd':'#ffdb47'),lit?'#fff9d6':'#e19c5c',2);
  el(-7,-17,3.8,7,'#fffff2dd',null,1,.55);el(7,-4,3,2,'#ffffeb95');
  if(lit){spark(17,-29-sin(t*5)*3,5.3+sin(t*7)*1.7,'#fffddb');spark(-26,-13,4,'#fffeea')}
  c.restore();
 }
 function arrows(s){
  const x=root.SipPlay.columns[s.a.from],X=root.SipPlay.columns[s.a.to],dir=Math.sign(X-x);
  c.save();c.translate(x,arm+47*zoom);c.scale(dir,1);
  const l=Math.abs(X-x);c.lineCap='round';
  line('#78323291',10,0,1,l,1);
  for(let i=0;i<l/23;i++){
   const u=(i*23+s.t*72)%l;
   if(u<l-6){line('#fff9b2',3,u,-3,u+5,0);line('#fff9b2',3,u,3,u+5,0)}
  }
  c.restore();
 }
 function motes(s){
  const sky=arm-40;
  for(let i=0;i<28;i++){
   const t=s.t*(.46+i%3*.21)+i*3.78,x=14+i*191.77%390+sin(t)*8,y=93+(i*43.4)%(sky-110)+cos(t)*11;
   const a=.58+.4*sin(t*2.4),r=1+(i%6)*.28;
   c.save();c.globalAlpha=a*.72;
   el(x,y,r*3.15,r*3.15,glow(x,y,r*3.2,'#fffdd6','#ffcf7166','#ffc05200'));
   el(x,y,r*.7,r*.7,'#fff4ae');c.restore();
  }
 }
 function action(s){
  const xs=root.SipPlay.columns,u=s.t;
  const hover=s.phase==='ready',safe=['away','fly','win'].includes(s.phase);
  const dead=['hit','lose'].includes(s.phase);
  const y=arm+4*zoom;
  if(!safe&&!dead){
   xs.forEach((x,i)=>{
    if(s.level===1&&i!==1)return;
    if(s.level>1&&i!==s.goal){
     el(x,y+1,22*zoom,8*zoom,'#b9634052','#ffe2a28f',1.3);
     dew(x,y,.47*zoom,false,false,u);
    }
   });
  }
  drawHands(s,arm,zoom,true);
  const h=clip(s.y/126),X=s.x;
  const shade=.53-.27*h;
  c.save();c.translate(X+11,y+6);c.scale(1,.26);
  c.globalAlpha=shade;el(0,0,88,88,glow(0,0,88,'#470f35','#66192981','#60233200'));c.restore();
  const x=xs[s.goal];
  if(!dead&&!safe){
   const shrink=s.asking?0:s.ratio;
   dew(x,y,(1.12-.64*shrink)*zoom,s.full&&s.clock<=s.edge,true,u);
   if(s.asking||s.sliding)arrows(s);
  }
  if(hover||s.phase==='land'||s.sliding||s.phase==='win'){
   if(X<187)dir=1;else if(X>242)dir=-1;
   if(s.initial&&s.goal===1)dir=1;
  }
  const scoot=(X>135&&X<285?1:.28);
  const big=(s.initial&&s.level===1?1.085:1);
  const scale=zoom*(.93+.19*h)*big;
  const xpos=clip(X-dir*h*16*scoot,83*scale,420-83*scale);
  const ypos=y-s.y*zoom+(s.phase==='ready'||s.phase==='land'?(s.level===1?34:21)*h*zoom:0);
  hero(s,xpos,ypos,scale,dir);
  if(s.phase==='sip'&&!s.asking&&!s.sliding){
   const r=30*zoom;
   c.save();c.translate(x,y+2);
   c.scale(1,.47);
   c.beginPath();c.arc(0,0,r,0,PI*2);c.strokeStyle='#652b3755';c.lineWidth=8;c.stroke();
   c.beginPath();c.arc(0,0,r,PI,PI*(1+2*s.ratio));c.strokeStyle=s.clock>s.edge?'#fa6048':s.full?'#70ffad':'#fff9b6';c.lineWidth=6;c.stroke();c.restore();
  }
  drawHands(s,arm,zoom,false);
  if((s.phase==='away'||s.phase==='hit')&&s.pt<.324){
   const k=s.pt/.324;
   for(let j=0;j<12;j++){
    const a=j*PI/6,v=49+58*k;
    const xx=xs[s.goal]+cos(a)*v,yy=y+sin(a)*v*.65;
    line(j%2?'#ffefd1':'#ffd44a',3*(1-k),xx,yy,xx+cos(a)*19,yy+sin(a)*15);
   }
  }
  if(s.phase==='win'){
   const t=s.pt;
   for(let i=0;i<43;i++){
    const x=(i*77.43+18*sin(t*4+i))%440;
    const y=(t*145*(.75+.115*(i%6))+i*159.7)%H;
    spark(x,y,4+i%5,['#ffe496','#ffb369','#98ffc3','#ff936d'][i%4],t+i);
   }
  }
 }
 function draw(s){
  bake(s);
  c.save();host.drawWorld(c,plate,0,0,420,H);
  if(s.rumble)c.translate(sin(s.t*103)*4*s.rumble,cos(s.t*80)*6*s.rumble);
  motes(s);fan(s,arm,zoom);
  action(s);
  c.restore();
 }
 return {size,draw,layout:()=>({H,arm,zoom,R,columns:root.SipPlay.columns})};
}
root.SipPaint={create};
})(root);

;

 const {levels,chapters,stations}=root.SipBook;
 const paint=root.SipPaint.create(ctx,[images.bed,images.garden,images.loft]);
 paint.size(H,dpr);
 const {columns,arm,zoom}=paint.layout();
 const play=root.SipPlay.create((name,v)=>{
  const rate=name==='bubble'?(285+176*v)/461:name==='safe'?(554+v*56)/610:1;
  host.fx(name,name==='smack'&&v?.63:1,rate);
  if(name==='full'||name==='smack'&&!v)host.buzz();
 });
 const s=play.s;
 const ink='#411f39',gold='#ffe071',cream='#fff6d3',go='#95ffbf';
 const {path,glow,grad,spark,el}=root.SipInk.tools(ctx);
 let finger=null,showTitle=true;
 function stop(){finger=null;play.interrupt();host.loop('wing',0)}
 function words(t,x,y,size,color,w,angle=0,depth=false){
  if(!t)return;
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);
  ctx.font='900 '+Math.round(size)+'px '+host.font;ctx.textAlign='center';ctx.textBaseline='middle';
  const f=Math.min(1,w/Math.max(ctx.measureText(t).width,1));
  ctx.scale(f,f);ctx.lineJoin='round';
  const d=size*(depth?.115:.045);
  ctx.lineWidth=Math.max(3.4,size*.17);ctx.strokeStyle=ink;
  ctx.strokeText(t,0,d);ctx.strokeText(t,0,0);
  ctx.fillStyle=depth?'#e87531':ink;ctx.fillText(t,0,d);
  ctx.fillStyle=color;ctx.fillText(t,0,0);ctx.restore()
 }
 function drop(x,y,r,lit){
  ctx.save();ctx.translate(x,y);ctx.scale(r/10,r/10);ctx.rotate(-.13);
  ctx.beginPath();ctx.moveTo(0,-13);
  ctx.bezierCurveTo(-4,-8,-11,-4,-10,3);ctx.bezierCurveTo(-8,15,9,15,10,3);
  ctx.bezierCurveTo(11,-3,5,-8,0,-13);ctx.closePath();
  ctx.fillStyle=lit?glow(-3,-4,15,'#fff5a5','#ffb51e','#dc5c1b'):'#3325329a';ctx.fill();
  ctx.lineWidth=1.75;ctx.strokeStyle=lit?'#fff3a6':'#e1c58d';ctx.stroke();
  if(lit)el(-3,2,1.9,3.3,'#fffbea',null,1,-.48);
  ctx.restore()
 }
 function keycap(x,y,w,h,on,active,green,t){
  y+=active?4:0;
  const r=h/2,base=y-r;
  const color=green?'#138b71':on?'#bc5e26':'#1d1c36';
  const fill=green?['#b8ffbf','#2be1a2']:on?['#fff18a','#ffb426']:['#544a5f','#322e48'];
  host.box(x-w/2,base+(active?3:6),w,h,r,color,ink,1.8);
  host.box(x-w/2,base,w,h,r,grad(0,base,0,base+h,...fill),on?cream:'#ceb589',on?2:1.15);
  const off=w>150?84:t.length>1?28:19;
  drop(x-off,y,w>150?12:8,on);
  host.text(t,x+(w>150?15:12),y,w>150?28:t.length>1?21:24,green?'#164932':on?'#562531':cream,850,w-36,'center',host.font)
 }
 function hud(){
  const state=s.phase,ready=state==='ready',sip=state==='sip',won=state==='win',lost=state==='lose';
  const late=sip&&s.clock>s.edge,first=s.level===1,full=sip&&s.full&&!late,hot=s.goal,wind=s.wind>0?'风向右':s.wind<0?'风向左':'';
 const wait=ready||state==='land';let status=first?'变绿就松手':'按住'+stations[hot]+'的露珠';
 let tip=first?'小心手掌，喝完快溜！':s.L.hint;
 let big='按住喝一口',say='',haz=[wind,s.a.hand+' · '+(s.a.duo?'左右':s.a.side<0?'左边':'右边')].filter(Boolean).join('　');
 if(state==='land'){status='马上落脚';big='按住别松'}
 if(sip){
  status='咕嘟，咕嘟…';tip='喝够一口，变绿就松手';big='继续按住';
  if(s.asking){status='按住，滑到'+stations[hot];tip='手指别离开，朝亮起的露珠滑';haz=hot>s.a.from?'向右滑  →':'←  向左滑'}
  else if(s.sliding){status='别松手';tip='还差半口…'}
  else if(full){status='快松手！';big='松手起飞';tip='现在松手，躲开'+(s.a.paw?'猫爪':s.a.duo?'双掌':'手掌')}
  if(late){status='来不及啦！';big='哎呀';tip='下次看到绿光就松手'}
  if(s.warning>.5&&!s.asking)haz=s.a.paw?'猫爪来了！':s.a.duo?'两边都来了！':'手掌来了！';
 }
 if(state==='return'||ready&&s.noteTime>0){status=s.note;tip=s.L.hint}
 if(state==='fly'){status='起飞！';big='飞呀飞';tip='肚子越圆，起飞越慢'}
 if(state==='hit'||lost){status=s.a.paw?'被猫抓住了':'被拍扁了';big='哎呀';tip='变绿时就要松手';say='啪！'}
 if(state==='away'||won){status=won?'谢谢款待！':s.lag<.238?'漂亮起飞！':'差一点！';big='溜走啦';tip=won?'':'下一颗露珠就要亮了'}
 if(!wait&&!sip)haz='';

  if(showTitle){
   const size=Math.min(61,Math.max(35,(H*.235-66)*.425)),y=69+size*.47;
   words('这只蚊子',202,y,size*.77,cream,250,-.073);
   words('有点礼貌',214,y+size,size,gold,321,-.073,true);
   spark(204-size*2.16,y+size*.46,size*.17,'#fff3a9');
   spark(204+size*2.14,y-size*.3,size*.237,'#fff3a9')
  }else{
   const compact=H<793,head=compact?83:99;
   words(s.L.name,210,head,compact?26:32,cream,343,-.018);
   const y=head+(compact?29:37);
   for(let i=0;i<s.L.total;i++){
    const x=210+(i-(s.L.total-1)/2)*26;
    if(i===s.turn)el(x,y,18,18,glow(x,y,18,'#ffbb52','#ffe78000'));
    drop(x,y,i===s.turn?8:7,i<=s.turn)
   }
   const meter=sip||state==='land';
   if(meter){
    const k=194*Math.min(1,s.ratio);
    host.box(110,y+17,200,14,7,'#342037',cream,1.4);
    if(k>.5)host.box(113,y+20,k,8,Math.min(4,k/2),late?'#ff644d':full?'#63ffb2':'#ffd663')
   }
   if(haz){
    const Y=y+(meter?53:30),w=Math.max(90,haz.length*15+21);
    host.box(210-w/2,Y-13,w,26,13,s.warning>.5?'#ae343e':'#372337d9','#ffe6ab77',1);
    host.text(haz,210,Y,14,cream,800,w-12)
   }
   if(say)words(say,210,arm-155*zoom,45,gold,180,-.15,true)
  }
  const height=Math.min(73,H*.082),yc=H-40-height/2;
  const statusY=yc-height/2-Math.min(36,H*.037);
  words(status,210,statusY,Math.min(32,H*.039),full?go:late?'#ff8761':cream,369,-.014);
  if(first)keycap(210,yc,264,height,true,s.down,full,big);
  else columns.forEach((x,i)=>keycap(x,yc,105,height,i===hot,s.down&&s.finger===i,i===hot&&full,i===hot&&full?'松手':['左','中','右'][i]));
  if(tip)host.text(tip,210,H-16,15,cream,800,377)
 }
 return {
  reset(n){stop();play.reset(n);showTitle=s.level===1},
  tick(dt){
   play.tick(dt);if(s.phase!=='ready')showTitle=false;
   const flying=s.phase==='fly'||s.phase==='land'||s.phase==='away'||s.phase==='return'||s.sliding;
   host.loop('wing',flying?.0223:s.phase==='ready'&&s.pt<.57?.0083:0,((flying?265:191)-s.fill*43+Math.sin(s.t*49)*10)/230)
  },
  draw(){ctx.save();ctx.lineCap=ctx.lineJoin='round';paint.draw(s);hud();ctx.restore()},
  input(type,x,y,key){
   if(type==='cancel'){if(key==null||finger===key)stop();return}
   const lane=x<152?0:x<268?1:2;
   if(type==='down'){
    if(finger===null&&play.press(lane)){finger=key;if(s.phase!=='ready')showTitle=false}
   }else if(finger===key){
    if(type==='move')play.move(lane);
    if(type==='up'){finger=null;play.lift()}
   }
  },
  phase(){return s.phase==='win'||s.phase==='lose'?s.phase:s.phase==='ready'&&!s.turn?'ready':'play'},
  stars(){return s.stars||0},
  summary(){return s.phase==='win'?'喝完 '+s.turn+' 口，'+s.clean+' 次漂亮起飞':s.missed?'按住不放，跟着箭头换一颗露珠。':'已喝 '+s.turn+' / '+s.L.total+' 口，变绿马上松手。'},
  levelName(n){return levels[n-1].name},
  chapterName(i){return chapters[i].name},
  suspend:stop,dispose:stop
 }

}
