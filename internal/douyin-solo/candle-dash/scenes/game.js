export const art={"berry":"detail/assets/berry.jpg","seasons":"detail/assets/seasons.jpg","strawberry":"detail/assets/strawberry.jpg"};
export const sounds={"begin":"detail/assets/begin.mp3","endWind":"detail/assets/endWind.mp3","feint":"detail/assets/feint.mp3","gust":"detail/assets/gust.mp3","heat":"detail/assets/heat.mp3","inhale":"detail/assets/inhale.mp3","light":"detail/assets/light.mp3","lose":"detail/assets/lose.mp3","out":"detail/assets/out.mp3","pass":"detail/assets/pass.mp3","save":"detail/assets/save.mp3","win":"detail/assets/win.mp3","wind":"detail/assets/wind.mp3"};
export function create(host){
const root={};const {canvas,ctx,W,H,dpr,images}=host;
(function(root){
'use strict';
const chapters=[
 ['草莓初愿','躲开蓝色风带，留住最后一团火。','#ec647b'],
 ['青柠抹茶','滑到冷掉的灯芯，停一停，等它复燃。','#609c68'],
 ['黑森林','五根蜡烛，还有人偷偷换了吹气的位置。','#a45354'],
 ['芒果派对','浅色虚线是假动作，看清蓝色风带。','#ed9b28'],
 ['海盐奶油','金星灯芯也要点亮，侧风会把火吹偏。','#36a3bd'],
 ['星空许愿','连着吹、转向吹，一起守到许愿结束。','#8a57aa']
].map(([name,help,color])=>({name,help,color}));
// Each group is a separate breath. Digits are the threatened wicks, starting
// at the left. @ locks on at inhale, ? is a feint, / a moving sweep.
const levels=[];
function cake(name,n,need,pace,pattern,extra={}){
 const id=levels.length+1,chapter=(id-1)/6|0;
 const pause=extra.fuse??(chapter===1?.24:chapter>=4?.16:.12);
 const xs=n===3?[88,210,332]:[65,137,210,283,355];
 const wind=[];let t=1.79;
 const score=pattern.split(' ');
 score.forEach((row,beat)=>{
  const fake=row[0]==='?',echo=row[0]==='+';
  if(fake||echo)row=row.substring(1);
  const columns=row.split('/');
  const dir=extra.direction||((beat+id)%2?1:-1);
  columns.forEach((mask,k)=>{
   const step=chapter<3?.49:chapter===3?.45:.41;
   const hold=echo?.48:columns.length>1?.4:extra.long?.91:.69;
   const at=t+k*step;
   const warn=Math.min(pace-.16,columns.length>1?1.05:1.28);
   wind.push({at,until:at+hold,warn:at-warn,mask,fake,dir,beat,k,echo});
  });
  t+=pace+(columns.length-1)*(chapter<3?.49:chapter===3?.45:.41)+(fake?-.51:0)
 });
 const stop=wind[wind.length-1].until+.16;
 const L={id,name,chapter,n,need,xs,wind,stop,pause,gold:extra.gold||0,
  breeze:extra.breeze||0,grace:extra.grace||clamp(1.33+need*(pause+.6),2.95,5.6),
  pace,beats:score.length,help:extra.help||chapters[chapter].help};
 levels.push(L)
}
function clamp(x,a,b){return Math.max(a,Math.min(x,b))}
// 1. Learn to dodge on a strawberry cake.
cake('第一口风',3,1,2.79,'2 1 @',{help:'看到蓝风，滑到另一根蜡烛上'});
cake('哥哥吹左边',3,1,2.5,'12 3 1 2',{direction:1,help:'风从左边来，第一口先往右跳'});
cake('留一手',3,2,2.43,'2 13 @ 2',{help:'滑过灯芯借火，最后要亮两根'});
cake('两边夹击',3,1,2.34,'13 23 12 13 2',{help:'两边吹来时，回中间'});
cake('会转弯的风',3,2,2.19,'@ 1/2 3 @ 12');
cake('全家一起吹',3,3,2.21,'2 13 @ 3/2 1 23',{help:'最后一口过后，补亮三根'});
// 2. Sharing light. A cold wick needs a little extra time.
cake('借你一点光',3,2,2.41,'2 @ 13 3',{help:'在灯芯上停一下，才能把火留下'});
cake('刚才谁灭了',3,3,2.34,'1 3 @ 2 1/2',{help:'小火苗可以把你救回来'});
cake('冰凉的灯芯',3,2,2.32,'@ 12 @ 23 2',{fuse:.36,help:'这杯奶油很凉，停久一点再走'});
cake('排队许愿',3,3,2.16,'1/2 3/2 @ 1 3',{fuse:.27});
cake('滑到另一头',3,2,2.04,'12 23 12 23 13 @',{long:true,help:'长风要吹完，才能回去补火'});
cake('薄荷气泡',3,3,1.98,'@ 13 1/2 3/2 13 @ 23',{fuse:.34});
// 3. Five different wicks and targeted gusts.
cake('多了两根',5,3,2.5,'23 45 12 34 135',{help:'现在有五根，分一点火给旁边'});
cake('左邻右舍',5,3,2.19,'123 345 24 135 23/45');
cake('他在追我',5,3,2.09,'@ @ 135 @ 24 @',{help:'风会瞄准你，吸气后再换位置'});
cake('回旋气流',5,4,2.13,'12/23/34 45/34/23 15 234 13',{help:'看风扫过来，提前跨过去'});
cake('过生日的人呢',5,3,1.97,'234 125 345 1245 @ 1234',{long:true});
cake('黑森林接力',5,5,2.08,'@ 24 15 45/34 123 24 @',{help:'五根一起亮，才算许愿成功'});
// 4. Bluffing, reversals and the second breath.
cake('假装深呼吸',5,3,2.21,'?23 45 ?45 12 @ 35',{help:'虚线风是装的，实线才会吹灭'});
cake('先别跳',5,3,2.02,'?135 24 @ ?24 135 12/34');
cake('再补一口',5,4,2.02,'@ +34 ?12 23 +45 14 234',{help:'小心短风，连着来了两口'});
cake('风向反了',5,3,1.97,'12/34 5/3 ?24 135 @ 45/23 1');
cake('谁抢了蜡烛',5,4,1.93,'?345 12 @ 1234 2345 ?23 24 @',{fuse:.22});
cake('真假许愿',5,5,1.88,'@ ?13 245 15/24 3 ?5 234 135 @');
// 5. The golden wick and the side wind.
cake('主角是金星',5,3,2.2,'3 12 45 @ 24 15',{gold:3,breeze:1,help:'结束时，带星星的蜡烛必须亮着'});
cake('海边有风',5,3,2.12,'123 345 135 24 @ 1234',{gold:5,breeze:2});
cake('只差一根',5,4,2.05,'15 234 345 12 45/23 124',{gold:1,breeze:1});
cake('向右倒',5,4,2.01,'@ 34 12/34 135 1/3/5 24',{gold:4,direction:1,breeze:3});
cake('风车转起来',5,4,1.95,'2/3/4 15 @ 345 ?23 12 24 135',{gold:2,breeze:4});
cake('海盐龙卷风',5,5,1.94,'?15 234 23/45 @ 13/25 1245 3 @',{gold:3,breeze:3,fuse:.22});
// 6. Finale.
cake('今晚有烟花',5,4,2.06,'123 @ +45 135 24 1/2/3 @ 145',{breeze:2,gold:2});
cake('别抢着吹',5,5,1.92,'@ 2345 ?34 1234 35/24 @ 234 15 24',{breeze:1});
cake('连吹不换气',5,4,1.85,'134 +25 +345 13 @ 12/34 235 +14 345',{gold:4,long:true,breeze:3});
cake('星星排好队',5,5,1.88,'1/2/3/4 5/4/3/2 ?24 135 @ 23/45 134',{breeze:4,fuse:.28});
cake('谁吹灭了月亮',5,5,1.82,'?123 345 1245 @ 1/3/5 24 @ 345 123 135',{gold:1,breeze:4,long:true});
cake('再许一个愿',5,5,1.82,'3 15 234 @ 12/34 135 ?45 1234 2345 45/23 @ 1245',{gold:3,breeze:4,fuse:.24,help:'十余次吹气之后，让五根烛光一起亮'});
root.Wishes={levels,chapters}
})(root);

;
/* Deterministic 120 Hz ember / wick heat solver. */
(function(root){
'use strict';
const clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n));
const {levels}=root.Wishes;
function nearest(xs,x){return xs.reduce((a,q,i)=>Math.abs(q-x)<Math.abs(xs[a]-x)?i:a,0)}
function create(emit=()=>{}){
 const s={};const dt=1/120;let acc=0;
 function reset(id){
  const L=levels[clamp(Math.round(id)||1,1,levels.length)-1],n=L.n;
  const lamps=L.xs.map((x,i)=>({x,i,lit:i===n>>1,charge:0,fire:i===n>>1?1:0,hot:.8,
    gust:0,wind:0,warning:0,bluff:0,smoke:7,flash:7,ember:0,age:0}));
  Object.assign(s,{L,level:L.id,n,lamps,phase:'ready',time:0,elapsed:0,phaseTime:0,age:0,
   x:210,vx:0,desired:210,lane:n>>1,hop:0,glow:1,tilt:0,exposure:0,
   lit:1,stars:0,burns:0,saves:0,streak:0,lights:0,beat:0,blastCount:0,breeze:0,down:false,
   wind:L.wind.map(g=>({...g,ids:null,started:false,ended:false})),message:'',messageAge:9,
   settled:0,reason:'',chill:0,lastSafe:n>>1,flash:0,remaining:L.stop,finishReady:false});
  acc=0;return s
 }
 function phase(v){s.phase=v;s.phaseTime=0}
 const active=()=>s.phase==='ready'||s.phase==='play';
 function note(text){s.message=text;s.messageAge=0}
 function move(x){
  if(!active()||!Number.isFinite(x))return false;
  if(s.phase==='ready'){phase('play');emit('begin')}
  const X=s.L.xs;s.down=true;s.desired=clamp(x,X[0],X[X.length-1]);
  const near=nearest(X,s.desired);if(Math.abs(X[near]-s.desired)<23)s.desired=X[near];
  return true
 }
 function lift(){
  if(!active())return;
  s.down=false;const xs=s.L.xs;s.desired=xs[nearest(xs,s.desired)]
 }
 function lose(reason){
  s.reason=reason;phase('lose');s.down=false;s.vx=0;emit('lose')
 }
 function victory(){
  const t=s.elapsed-s.L.stop;
  s.stars=s.saves===0&&s.burns===0&&t<s.L.grace*.88?3:s.saves<=2&&s.burns<4?2:1;
  phase('win');s.down=false;s.vx=0;s.exposure=0;emit('win',s.stars)
 }
 function winds(){
  const {L,lamps,elapsed:t}=s;
  for(const q of lamps){q.gust=q.wind=q.bluff=q.warning=0}
  const breeze=[0,.52*Math.sin(t*2.1),.58*Math.sin(t*1.97+1.5),.67*Math.cos(t*2.12),.49*Math.sin(t*3)+.23*Math.sin(t*3.7)][L.breeze];
  s.breeze=breeze;
  for(const w of s.wind){
   if(w.ended||t<w.warn)continue;
   if(!w.ids){
    w.ids=w.mask==='@'?[s.lane]:[...w.mask].map(a=>Number(a)-1);
    if(!w.k){s.beat=1+w.beat;emit(w.fake?'feint':'inhale',w.dir)}
   }
   if(t>=w.until){
    if(!w.ended&&!w.fake){s.blastCount++;s.streak++}
    w.ended=true;continue
   }
   if(!w.started&&t>=w.at){w.started=true;if(!w.fake)emit('wind',w.dir)}
   const v=clamp((t-w.warn)/(w.at-w.warn));
   for(const j of w.ids){
    const q=lamps[j];
    if(w.fake){q.bluff=Math.max(q.bluff,v*clamp(1-(t-w.at)*5));continue}
    q.wind+=w.dir*v*.16;
    if(!w.started){q.warning=Math.max(q.warning,v);continue}
    const strength=clamp((t-w.at)*16)*clamp((w.until-t)*11);
    q.gust=Math.max(q.gust,strength);q.wind+=w.dir*strength*.93
   }
  }
  for(const q of lamps)q.wind+=s.breeze*.54
 }
 function goOut(q){
  if(q.lit){
   q.smoke=0;q.flash=7;emit('out',q.i)
  }
  q.charge=0;q.hot=0;q.lit=false;
 }
 function fly(){
  const {L,lamps}=s;
  const prev=s.lane;
  const push=lamps[prev].wind;
  const target=s.desired+push*14.5;
  // Drag a buoyant point source. Speed is bounded even when tapping far away.
  s.vx=clamp(s.vx+((target-s.x)*360-s.vx*34)*dt,-800,800);
  s.x=clamp(s.x+s.vx*dt,34,386);s.lane=nearest(L.xs,s.x);
  const current=lamps[s.lane];
  s.tilt+=(s.vx*-.00074+current.wind*.68-s.tilt)*.155;
  const gap=Math.abs(current.x-s.x);
  const hop=clamp(Math.max((gap-3)/35,Math.abs(s.vx)/680));
  s.hop+=(hop-s.hop)*.217;
  if(s.lane!==prev)emit('pass',s.lane);
  const dose=current.gust;
  s.chill=Math.max(0,s.chill-dt);
  if(s.chill<=0)s.exposure=clamp(s.exposure+(dose*.98-(1-dose)*.86)*dt/(L.chapter<1?.385:.285));
  s.glow+=(clamp(1-.69*s.exposure-.17*dose,.24,1)-s.glow)*.1;
  for(const q of lamps){
   const contact=q.i===s.lane&&gap<22&&Math.abs(s.vx)<480;
   if(q.gust>.13){
    // A cold wick cannot be reignited until the air has passed.
    q.charge=0;if(q.lit)q.hot=Math.max(0,q.hot-dt*q.gust/.146);
    if(q.hot<.01&&q.lit)goOut(q)
   }else{
    q.hot=clamp(q.hot+dt*4);
    if(contact&&s.chill<.15){
     q.charge=clamp(q.charge+dt/L.pause);
     if(!q.lit&&q.charge>=.99){
      q.lit=true;q.hot=1;q.flash=0;q.smoke=8;s.lights++;
      emit('light',q.i);if(q.i+1===L.gold)note('金星亮了！')
     }
    }else if(!q.lit)q.charge=clamp(q.charge-dt*2.2)
   }
   q.fire+=((q.lit?Math.max(.2,q.hot):0)-q.fire)*.195;
  }
  if(s.exposure>=.99&&s.chill<=0){
   s.burns++;goOut(current);
   const spare=lamps.filter(q=>q.lit&&q.gust<.1).sort((a,b)=>Math.abs(a.x-s.x)-Math.abs(b.x-s.x))[0];
   if(!spare){lose('out');s.lit=0;return}
   s.saves++;s.streak=0;s.lane=spare.i;s.vx=0;s.x=spare.x;s.desired=s.x;s.exposure=0;
   s.chill=.54;s.glow=.15;emit('save');note('借火回来啦！')
  }
  s.lit=lamps.filter(q=>q.lit).length;
 }
 function step(){
  s.time+=dt;s.phaseTime+=dt;s.messageAge+=dt;
  for(const q of s.lamps){q.smoke+=dt;q.flash+=dt}
  if(s.phase!=='play')return;
  s.elapsed+=dt;s.remaining=Math.max(0,s.L.stop-s.elapsed);
  winds();fly();if(s.phase!=='play')return;
  const L=s.L;if(s.elapsed<L.stop)return;
  if(!s.finishReady){s.finishReady=true;emit('endWind')}
  const required=!L.gold||s.lamps[L.gold-1].lit;
  s.settled=(s.lit>=L.need&&required)?s.settled+dt:0;
  if(s.settled>.13)victory();
  else if(s.elapsed>L.stop+L.grace)lose(required?'short':'star')
 }
 function tick(amount){
  if(!Number.isFinite(amount)||amount<=0)return;
  acc+=Math.min(amount,.25);
  while(acc>=dt-1e-9){step();acc-=dt}
 }
 reset(1);return {s,reset,move,lift,active,tick}
}
root.WickRun={create,clamp,nearest}
})(root);

;
const shapes=[c=>{c.moveTo(0,13);c.bezierCurveTo(1,7,-6,6,-2,-1)},c=>{c.moveTo(-.9,12);c.bezierCurveTo(0,7,-7,6,-3,-1)},c=>{c.moveTo(-5,5);c.quadraticCurveTo(0,16,5,5);c.closePath()},c=>{c.moveTo(-4,4);c.quadraticCurveTo(0,9,4,4)},c=>{c.moveTo(-10,-6);c.lineTo(0,1);c.lineTo(10,-6)},c=>{c.moveTo(-6,-3);c.quadraticCurveTo(0,-5,5,-2);c.moveTo(-6,2);c.quadraticCurveTo(0,1,6,3)},c=>{c.moveTo(-10,0);c.lineTo(11,0);c.moveTo(3,-9);c.lineTo(12,0);c.lineTo(3,9)}];
;
(function(root){
'use strict';
const {clamp}=root.WickRun,PI=Math.PI,TAU=PI*2,{sin,cos,abs,round:floor}=Math;
const col={cream:'#fff6d9',pink:'#ffa6a4',gold:'#ffcd6c',night:'#2b1434',berry:'#84243e',wind:'#98efff'};
function tile(w,h){const can=document.createElement('canvas');can.width=Math.round(w);can.height=Math.round(h);return can}
function layout(H,D,padTop,padBottom){
 const top=17+padTop,bottom=19+padBottom,span=H-top-bottom,short=span<725;
 const base=top+Math.round(span*.674),wick=top+Math.round(span*.464);
 return {H,dpr:D,top,bottom,span,short,base,wick,bar:top+42,lower:H-bottom-56,scale:clamp(span/820,.77,1.08)}
}
function ramp(g,colors){colors.forEach((x,j)=>g.addColorStop(j/(colors.length-1),x));return g}
function disk(c,x,y,r,color){c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=color;c.fill()}
function egg(c,x,y,w,h,color,rot=0){c.beginPath();c.ellipse(x,y,w,h,rot,0,TAU);c.fillStyle=color;c.fill()}
function glow(c,x,y,w,h,color){
 if(w<.05||h<.05)return;
 c.save();c.translate(x,y);c.scale(w,h);
 disk(c,0,0,1,ramp(c.createRadialGradient(0,0,0,0,0,1),[color,color.slice(0,7)+'00']));
 c.restore()
}
function ring(c,x,y,r,f,l,d,k){c.beginPath();c.arc(x,y,r,f,l);c.strokeStyle=k;c.lineWidth=d;c.stroke()}
function rect(c,x,y,w,h,r,fill,edge,d=1){
 c.beginPath();const p=c;r=Math.min(r,h/2,w/2);
 p.moveTo(x+r,y);p.arcTo(x+w,y,x+w,y+h,r);p.arcTo(x+w,y+h,x,y+h,r);p.arcTo(x,y+h,x,y,r);p.arcTo(x,y,x+w,y,r);p.closePath();
 if(fill){c.fillStyle=fill;c.fill()}if(edge){c.lineWidth=d;c.strokeStyle=edge;c.stroke()}return p
}
function path(c,d,paint,edge=0){if(d!==c){c.beginPath();d(c)}
 if(edge){c.lineWidth=edge;c.strokeStyle=paint;c.stroke()}
 else{c.fillStyle=paint;c.fill()}
}
function text(c,label,x,y,size,ink,bold=700,shadow){
 c.font=bold==='banner'?'400 '+size+'px '+host.font:bold+' '+size+'px '+host.sans;
 c.textAlign='center';c.textBaseline='middle';
 if(shadow){c.strokeStyle=shadow[0];c.lineWidth=shadow[1];c.strokeText(label,x,y)}
 c.fillStyle=ink;c.fillText(label,x,y)
}
function sparkle(c,x,y,r,ink,a=0,five=false){
 c.save();c.translate(x,y);c.rotate(a);
 c.beginPath();const p=c,n=five?5:4;
 for(let i=0;i<2*n;i++){
  const q=PI*i/n-PI/2,rad=r*(i%2?(five?.54:.25):1);
  if(!i)p.moveTo(cos(q)*rad,sin(q)*rad);else p.lineTo(cos(q)*rad,sin(q)*rad)
 }
 p.closePath();if(five)path(c,p,'#b06b24',2);path(c,p,ink);c.restore()
}
function backdrop(pics,G,chapter){
 const {H,dpr:D}=G;
 const a=tile(420*D,H*D),c=a.getContext('2d');c.scale(D,D);
 const whole=!chapter||chapter===5,img=chapter===0?pics.strawberry:chapter===5?pics.berry:pics.seasons;
 const index=chapter-1;
 const xl=whole?0:index%2*512+2,yl=whole?0:Math.floor(index/2)*768+2,sw=whole?1024:508,sh=whole?1536:764;
 const cut=whole?802:363,ground=whole?969:441;
 const fx=whole?1.072:1.015,s=420*fx/sw;
 const split=G.base+(cut-ground)*s;
 const to=Math.max(H,G.base+(sh-ground)*s);
 c.fillStyle='#381123';c.fillRect(0,0,420,H);
 const draw=(from,fromH,ty,th)=>c.drawImage(img,xl,yl+from,sw,fromH,210-210*fx,ty,420*fx,th);
 draw(0,cut,0,split+.75);
 draw(cut,sh-cut,split,to-split+.5);
 
 c.fillStyle=ramp(c.createLinearGradient(0,H-148,0,H),['#21091400','#390b173a','#240915ad']);c.fillRect(0,H-148,420,148);
 c.fillStyle=ramp(c.createLinearGradient(0,0,0,205),['#1207185e','#14062400']);c.fillRect(0,0,420,205);
 return a
}
function pose(G,s,i){
 const m=i-(s.n-1)/2,side=Math.abs(m);
 return {x:s.L.xs[i],y:G.wick+side*(s.n===3?30:17)+Math.sin(i*2.8+s.level*.22)*6,base:G.base-side*6,r:s.n===3?(side?15:19):13}
}
const sticks=[['#ff6976','#fff4d4','#bf2c46'],['#6ddac1','#fff5d0','#167b94'],['#ffcf5b','#fff9df','#db7237'],['#a593fd','#fff1d7','#7c56b6'],['#72c9ff','#fffeef','#477acc']];
function waxImage(G,f,s,i){
 const {r}=f,h=f.base-f.y,ux=(s.L.chapter+i+1)%5;
 const [fill,stripe,dark]=sticks[s.n===3&&i===1?0:ux===0&&s.n===3?3:ux];
 const D=G.dpr,w=86,H=h+52;
 const can=tile(w*D,H*D),c=can.getContext('2d');c.scale(D,D);
 c.translate(w/2,24);c.lineCap='round';c.lineJoin='round';
 const z=14;
 rect(c,-r,z,2*r,h-z+2,4,fill);c.save();
 c.fillStyle=stripe;
 for(let j=-1;j<=h/(r*1.87)+1;j++){
  let y=z+j*r*1.87;
  c.beginPath();c.moveTo(-r,y+1.05*r);c.bezierCurveTo(-r*.86,y+.5*r,r*.65,y+.33*r,r,y-.19*r);
  c.lineTo(r,y+.33*r);c.bezierCurveTo(.63*r,y+.85*r,-.82*r,y+1.05*r,-r,y+1.49*r);c.closePath();c.fill()
 }
 c.fillStyle=ramp(c.createLinearGradient(-r,0,r,0),['#882b4064','#ffedc767','#fff9e417','#4d1b4b14','#360c4176',dark+'bc']);c.fillRect(-r,0,r*2,h+3);
 c.fillStyle=ramp(c.createLinearGradient(0,z,0,h),['#fff8cb94','#c03a3300','#c00e1600','#4e122639']);c.fillRect(-r,0,r*2,h+4);
 c.fillStyle='#fffbea65';c.fillRect(-r*.65,z,r*.092,h);
 c.fillStyle='#ffedd22b';c.fillRect(r*.48,z,r*.13,h);c.restore();c.clearRect(-43,-24,86,z+24);c.clearRect(-43,h+2,86,36);
 // Hand-painted wax drips. Their vertical highlights catch the candle glow.
 for(let j=0;j<3;j++){
  const x=r*(.06+.55*cos(i+4*j)),d=(.52+1.15*Math.abs(sin(i*3+j*4.3)))*r;
  rect(c,x-r*.13,z,r*.31,d,3,dark+'60');
  rect(c,x-r*.17,z-1,r*.31,d,3,'#ffe6c8df');egg(c,x-r*.058,z+d-5,1.17,2.1,'#fffdf9d7')
 }
 egg(c,0,z,r*1.02,4.3,'#fff2d6');egg(c,.9,z-1,r*.76,2.75,fill+'b0');
 egg(c,0,z-1,r*.53,1.95,'#682c224f');
 path(c,shapes[0],'#432520',3.5);
 path(c,shapes[1],'#846255',1);
 return {can,w,H}
}
function candle(c,s,f,g,q){
 const {x,y,base,r}=f;
 glow(c,x+7,base+1,r*2.04,r*.72,'#5e0f2779');
 egg(c,x,base+2,r*1.16,3.2,'#a950395f');
 c.drawImage(g.can,x-43,y-24,g.w,g.H);
 egg(c,x,base+3,r*1.05,2.65,s.L.chapter===2?'#ae7662a5':'#fff0cf9a');
 const f0=q.fire;
 if(f0>.01){
  c.save();c.globalCompositeOperation='source-over';c.globalAlpha=f0;
  glow(c,x,y+18,r*1.7,45,'#ffc759b0');glow(c,x,y-5,65,112,'#ffaf4460');
  disk(c,x-2,y+1,2,'#ed7636');c.restore()
 }
 if(q.smoke<1.2){
  c.save();const u=q.smoke;
  for(let i=0;i<5;i++){
   const f=u-i*.08;if(f<0)continue;c.globalAlpha=.44*clamp((1.25-f)*.88);
   const X=x-2+q.wind*23+sin(f*11)*f*16,Y=y-53*f-6;
   glow(c,X,Y,3+12*f,9+17*f,'#d9efffc0')
  }
  c.restore()
 }
 if(s.L.gold===q.i+1){sparkle(c,x,base-31,r*.78,'#ffcc37',-.16,true);sparkle(c,x-4,base-34,3.4,'#ffffeb')}
 if(q.charge>0&&!q.lit&&q.charge<1)ring(c,x-2,y,13,-PI/2,TAU*q.charge-PI/2,2.8,col.gold);
 if(q.flash<.45){
  const f=q.flash/.45;
  for(let j=0;j<6;j++)sparkle(c,x+cos(j*1.047)*f*46,y-21+sin(j*1.047)*f*35,6*(1-f),'#fff3a4',f*3)
 }
}
// Two cubic envelopes build each jet. Only hot gas above the wick follows the breeze.
function fire(c,x,y,a,t,d,actor,s){
 if(a<.02)return;
 c.save();c.translate(x,y);c.scale(a,a);
 const turn=clamp(d,-1,1),tip=sin(t*4.7)*5+sin(t*13.5)*2+turn*34;
 const h=96+sin(t*8.3)*3+cos(t*15)*1.6-abs(turn)*12;
 const w=30+sin(t*7)*1.5;
 c.globalCompositeOperation='source-over';
 glow(c,0,-39,127,146,'#ff93283d');glow(c,tip*.45,-37,78,82,'#ffca437e');
 c.globalCompositeOperation='source-over';
 c.transform(1,0,-turn*.26,1,0,0);
 c.beginPath();const flame=c;
 flame.moveTo(-1,3);
 flame.bezierCurveTo(-w*.6,2,-w*1.32,-14,-w,-42);
 flame.quadraticCurveTo(-w+3,-51,-w*.66,-62+sin(t*3)*3);
 flame.quadraticCurveTo(-w*.82,-47,-w*.46,-44);
 flame.bezierCurveTo(-w*.47,-61,tip-6,-h+17,tip,-h);
 flame.bezierCurveTo(tip+22,-h+25,w*.33,-55,w*.78,-49);
 flame.quadraticCurveTo(w*.92,-52,w*.91,-59);
 flame.bezierCurveTo(w*1.5,-36,w*1.29,-1,0,3);flame.closePath();
 path(c,flame,'#ff6c16ba',3.2);
 path(c,flame,ramp(c.createLinearGradient(0,-h,0,5),['#ff5527','#ff8b24','#ffc630','#fff073','#ff9977']));
 c.save();
 path(c,flame,ramp(c.createRadialGradient(3,-22,0,3,-22,36),['#ffffbdff','#ffffbd00']));
 path(c,flame,ramp(c.createRadialGradient(-3,-8,0,-3,-8,20),['#ffd1a883','#ffd1a800']));
 c.beginPath();const inner=c;inner.moveTo(-1,1);inner.bezierCurveTo(-25,0,-29,-33,-15,-46);
 inner.quadraticCurveTo(-13,-37,-4,-38);inner.quadraticCurveTo(-10,-52,tip*.43,-h*.72);
 inner.bezierCurveTo(tip*.38,-45,18,-49,21,-29);inner.quadraticCurveTo(22,-3,-1,1);
 path(c,inner,ramp(c.createLinearGradient(0,-73,0,1),['#ffbc2180','#fff6a2b7','#fff2bbec']));
 c.restore();
 egg(c,-21,-35,2.6,6.5,'#fffbd6c7',.24);
 if(actor){
  const eyes=s.exposure>.3||s.chill>.12;
  c.save();c.translate(clamp((s.desired-s.x)*.052,-4,4),-26.5+sin(t*5)*.75);
  const ink='#692522';
  for(const sign of [-1,1]){
   egg(c,sign*17,4.4,5.5,3,'#ff7d5ba4',.11*sign);
   if(s.phase==='win')path(c,c=>{c.moveTo(sign*11-3.4,1);c.quadraticCurveTo(sign*11,-6,sign*11+3.6,1)},ink,2.88);
   else if(eyes||sin(t*1.64+4.5)>.993)path(c,c=>{c.moveTo(sign*14,-4);c.lineTo(sign*9,-1);c.lineTo(sign*14,2)},ink,2.4);
   else{
    egg(c,sign*10.5,-1,3.5,5.25,ink);
    disk(c,sign*10.5-1,-3.4,1.22,'#fff8d8')
   }
  }
  if(s.phase==='win')path(c,shapes[2],ink);
  else if(s.phase==='ready'||eyes||s.lamps[s.lane].warning>.08)egg(c,0,5.6,3.19,3.83,ink);
  else path(c,shapes[3],ink,2.1);
  c.restore()
 }
 for(let j=0;j<(actor?6:3);j++){
  const f=(t*.88+.211*j)%1;
  const dx=(24+9*j%17)*sin(f*1.6+j*3.5)+turn*f*26;
  egg(c,dx,-48-f*85,(1-f)*2.5,(1-f)*6,'#ffbe4b',.33*sin(t+j))
 }
 c.restore()
}

function wind(c,G,s,q,f){
 const {x,y}=f,force=q.gust,w=q.warning,b=q.bluff;
 if(w+b+force<=0)return;
 const fake=!force&&!w,ink=fake?'#ebb8ef':'#96f6ff',z=force>0?1:fake?b:w;
 const top=G.bar+104,last=y+9,width=s.n===3?82:57;
 c.save();c.globalAlpha=clamp((fake?.6:.78)+force*.22);
 const p=rect(c,x-width/2,top,width,last-top,20,ramp(c.createLinearGradient(0,top,0,last),[
  ink+'00',fake?'#eca6ff27':force?'#08b0eead':'#18b3f446',fake?'#fce6ff11':force?'#a4fcfff0':'#2fa7ff6d']));
 if(fake)c.setLineDash([3,8]);
 c.lineWidth=fake?1.8:2.15;c.strokeStyle=ramp(c.createLinearGradient(0,top,0,last),[ink+'00',ink+'bb',ink]);c.stroke();
 if(!fake){
  c.save();
  const n=force?16:6;
  for(let i=0;i<n;i++){
   const len=last-top+36,dy=((s.time*(force?740:169)+i*81)%len),py=top+dy-30,px=x+sin(i*4.42)*width*.42;
   c.globalAlpha=clamp((force?.91:.39)*clamp(dy/len)*1.18);
   const a=force?30+cos(i)*12:15;
   const lo=clamp((top-py)/(a*1.56)),hi=clamp((last-py)/(a*1.56));
   if(hi<=lo)continue;
   const bx=x-width*.5+4,ex=x+width*.5-4;
   const start=clamp(px+q.wind*17*lo,bx,ex),end=clamp(px+q.wind*17*hi,bx,ex);
   const sy=py+lo*a*1.56,ey=py+hi*a*1.56;
   c.beginPath();c.moveTo(start,sy);c.quadraticCurveTo(.65*start+.35*end,.36*sy+.64*ey,end,ey);
   c.strokeStyle='#e5ffff';c.lineWidth=i%2+1.1;c.stroke()
  }
  c.restore()
 }
 c.setLineDash([]);
 const a=top+47+((last-top)*(force?.30:z*.17));
 if(fake)text(c,'?',x,a,24,ink);
 else{
  for(let i=0;i<2;i++){
   c.save();c.translate(x,a+i*11);
   path(c,shapes[4],'#135196ad',6.5);path(c,shapes[4],'#d6ffff',3.7);c.restore();
  }
  const X=x,Y=top+15;
  c.translate(X,Y);disk(c,0,0,13,'#1c5d9b');ring(c,0,0,12.7,-PI/2,-PI/2+z*TAU,2.6,ink);
  if(force)path(c,shapes[5],'#e2ffff',2.4);
  else text(c,'!',0,1,19,'#d2ffff',900)
 }
 c.restore()
}
function jumpline(c,s,G,fs){
 for(const f of fs){
  if(f.x===210)continue;
  const d=f.x<210?-1:1;
  const active=Math.abs(f.x-210)<132;
  if(!active)continue;
  c.save();
  const y=f.y-16;
  ring(c,f.x,y,17+4*sin(s.time*3),0,TAU,1.6,'#ffeea2b4');
  glow(c,f.x,y,29,28,'#ffca796e');
  disk(c,f.x,y,4,'#fffbd7');
  for(let j=0;j<7;j++){
   const a=.28+.6*(j/7);
   const x=210+(f.x-210)*a;
   const rad=1.75+.84*cos(5*s.time-j);
   if(Math.abs(x-210)>37)disk(c,x,G.wick-3+(y-G.wick+3)*a-24*sin(a*PI),rad,'#ffeec3');
  }
  c.restore()
 }
}
function headline(c,label,x,y,h,t,lime=false){
 c.save();c.translate(x,y);c.rotate(-.032);let size=Math.min(67,h,367/Math.max(1,label.length));
 c.font='400 '+size+'px '+host.font;
 size=Math.min(size,size*354/(c.measureText(label).width||1));
 const shadow=lime?'#3c236d':'#912b3e';
 text(c,label,0,5,size,shadow,'banner',['#401638',11]);
 text(c,label,0,4,size,shadow,'banner',[shadow,7]);
 const paint=ramp(c.createLinearGradient(0,-size*.47,0,size*.5),lime?['#fffddd','#fffbf1','#b7d8ff']:['#ffffef','#ffe9a7','#ffae53']);
 text(c,label,0,0,size,paint,'banner',['#fff4bd',1.5]);
 const dx=clamp(size*label.length*.5+12,101,191);
 for(const d of [-1,1]){
  sparkle(c,d*dx,d*10-13,7+sin(t*2+d)*2,'#ffe282',.19);
  sparkle(c,d*(dx-9),d*10,3.7,'#ffbe76',.19)
 }
 c.restore()
}
function letters(c,G,s){
 const {L,phase:p,time:t}=s,x=210;
 const headY=G.bar+G.span*.104;
 if(p==='ready'){
  const main=s.level===1?'求你别吹了！':L.name;
  const small=s.level===1?'点按或左右滑动，躲开蓝风':L.help.replace('。','');
  headline(c,main,x,headY,G.short?53:63,t);
  text(c,small,x,headY+(G.short?48:56),Math.min(18,360/small.length),col.cream,800,['#311531a9',4]);
  const y=G.lower-10;
  const fill=ramp(c.createLinearGradient(0,y-30,0,y+33),['#fff6c7','#ffda87','#ffb44d']);
  c.save();
  rect(c,63,y-24,294,64,34,'#9b303e');
  rect(c,63,y-30,294,64,34,fill,'#fffbda',2.1);
  rect(c,78,y-22,264,47,25,null,'#fffeeda8',1);
  for(const d of [-1,1]){
   c.save();c.translate(x+d*(107+4*sin(t*3)),y+2);c.scale(d,1);
   path(c,shapes[6],'#a03c39',3.45);c.restore()
  }
  text(c,'滑动小火苗',x,y+3,25,'#86273c',900);c.restore();
  const sub=(L.gold?'含金星 · ':'')+L.beats+' 轮风后，留住 '+L.need+' 束火';
  const w=Math.max(208,sub.length*16+26);
  rect(c,(420-w)/2,y-87,w,37,19,'#351024dc','#ffdbac5c',1.2);
  text(c,sub,x,y-68,16,col.cream);
  return
 }
 if(p==='play'){
  const tail=s.finishReady,fake=s.lamps.some(q=>q.bluff>.001);
  rect(c,23,G.bar+19,374,65,24,'#1c0c30a3','#ffe4c733',1.2);
  const needGold=L.gold&&!s.lamps[L.gold-1].lit;
  text(c,'已亮 '+s.lit+' 根 · 至少 '+L.need+' 根',109,G.bar+43,17,col.gold,800);
  const timeLeft=Math.max(0,L.stop+L.grace-s.elapsed);
  text(c,tail?'补火  '+timeLeft.toFixed(1)+' 秒':'第 '+Math.max(1,s.beat)+' / '+L.beats+' 轮风',288,G.bar+43,19,tail?'#ffdf9e':'#fff4de');
  const f=tail?timeLeft/L.grace:s.elapsed/L.stop;
  rect(c,46,G.bar+63,328,7,4,'#ecd7ec3b');
  rect(c,46,G.bar+63,Math.max(3,328*f),7,4,tail?'#fc918f':'#ffce65');
  const risk=s.lamps[s.lane].warning+s.lamps[s.lane].gust>0;
  const msg=tail?(needGold?'快去点亮金星！':s.lit>=L.need?'都亮了！':'快把烛芯补亮！'):
   s.messageAge<.89?s.message:risk?'风来了，快跳！':fake?'虚线是假动作':needGold?'还要点亮金星蜡烛':s.lit<L.need?'停在烛芯上，分一点火':'躲开蓝风，守住小火苗';
  const y=G.lower-32;
  const w=Math.max(180,msg.length*19+35);
  rect(c,(420-w)/2,y-21,w,42,22,risk?'#19517ce7':'#2b112be8',risk?'#a3f2ff':'#fff2d970',1.1);
  text(c,msg,x,y+1,18,risk?'#dcffff':col.cream);
  const rx=48,dx=324/(s.n-1);
  const ty=G.lower+22;
  rect(c,20,ty-23,380,46,23,'#210f2ace','#fff2cf64');
  rect(c,rx,ty-1.5,324,3,1.5,'#ffeabc57');
  for(let i=0;i<s.n;i++){
   const xx=rx+i*dx,light=s.lamps[i].lit;
   disk(c,xx,ty,light?8:6,light?'#ffd764':'#ad879a');
   if(i+1===L.gold)sparkle(c,xx,ty,10,'#fff4a3',-.14,true)
  }
  const px=rx+(s.x-L.xs[0])*324/(L.xs[L.xs.length-1]-L.xs[0]);
  ring(c,px,ty,14,0,TAU,2.55,'#fff7d9');disk(c,px,ty,5,'#fffcea')
 }else{
  const good=p==='win';
  headline(c,good?(s.level===36?'生日快乐！':'守住啦！'):s.reason==='out'?'呼，灭了…':'来不及了',210,headY,62,t,!good);
  text(c,good?('点亮 '+s.lit+' 根蜡烛 · 挡过 '+L.beats+' 轮风'):s.reason==='out'?'最后一团小火苗被吹跑了':s.reason==='star'?'别忘了带金星的蜡烛':'还有烛芯没点亮',210,headY+55,18,col.cream,800,['#30172e9c',4]);
 }
}
function create(pics){
 let fg,bg,fs,cake,cacheG;
 function render(c,s,G){
  const t=s.time,n=s.n,x=s.x;
  if(!fg||cacheG!==G||cake!==s.L){
   cake=s.L;cacheG=G;bg=backdrop(pics,G,cake.chapter);
   fs=s.lamps.map((q,i)=>pose(G,s,i));fg=fs.map((p,i)=>waxImage(G,p,s,i));
  }
  c.save();c.lineJoin='round';c.lineCap='round';
  host.drawWorld(c,bg,0,0,420,G.H);
  for(let j=0;j<26;j++){
   const y=(G.H-((t*(7+j%4)+47*j)%G.H)),x=210+202*sin(4*j+5)+sin(j+t*.72)*8;
   c.globalAlpha=.49+.39*sin(t*1.31+j*5);
   sparkle(c,x,y,1.7+j%5*.7,j%3?'#ffcd7b':'#fff8d6',sin(t+j));
  }
  c.globalAlpha=1;
  const on=s.phase!=='lose'||s.reason!=='out';
  if(s.phase==='play')for(const q of s.lamps)wind(c,G,s,q,fs[q.i]);
  if(s.phase==='ready')jumpline(c,s,G,fs);
  for(const q of s.lamps){
   const f=fs[q.i];
   candle(c,s,f,fg[q.i],q);
   const f0=q.fire*clamp((abs(f.x-s.x)-9)/27);
   if(f0>.01)fire(c,f.x-2,f.y,.53*f0,t+q.i*3,q.wind,false,s)
  }
  let y=fs[0].y;
  for(let i=1;i<n;i++)y+=(fs[i].y-fs[i-1].y)*clamp((x-fs[i-1].x)/(fs[i].x-fs[i-1].x));
  if(on){
   const sz=s.phase==='ready'?1.23:s.phase==='win'?1.13:n===5?.81:.92;
   fire(c,x-2,y-2-44*s.hop,sz*s.glow,t,s.tilt,true,s)
  }else if(s.phaseTime<2.1){
   const u=s.phaseTime;c.save();c.globalAlpha=clamp(1-u/2.1);
   glow(c,x+20*sin(u*7),y-16-u*68,10+u*22,12+u*25,'#f7ffedcc');c.restore()
  }
  if(s.phase==='win'){
   for(let i=0;i<52;i++){
    const u=s.phaseTime,py=-80+(u-.027*(i%22))*(275+i%7*23);
    c.save();c.translate(210+sin(i*9.3)*205+sin(i+u*4)*27,py);c.rotate(i+u*6);
    c.fillStyle=['#ff7b8e','#ffdc56','#91ece8','#df91ff','#fff7d4'][i%5];c.fillRect(-3,-4,6,10);c.restore()
   }
  }
  letters(c,G,s);c.restore()
 }
 return {render}
}
root.WishScene={layout,create}
})(root);

;

 const {levels,chapters}=root.Wishes;
 const paint=root.WishScene.create(images),layout=root.WishScene.layout(H,dpr,4,0);
 const play=root.WickRun.create((name,v)=>{
  host.fx(name,1,name==='light'?[.796,1,1.19,1.33,1.59][v]:1);
  if(name==='save'||name==='out')host.buzz()
 });
 const s=play.s;
 let finger=null;
 function stop(){
  finger=null;play.lift();host.loop('gust',0);host.loop('heat',0)
 }
 return {
  reset(n){stop();play.reset(n)},
  tick(dt){
   play.tick(dt);
   let v=0;
   if(s.phase==='play'){
    for(const q of s.lamps)v=Math.max(v,q.gust);
    v=Math.min(1,v+.16*Math.abs(s.breeze))
   }
   host.loop('gust',v*.153,.81+.19*v);
   host.loop('heat',s.phase==='lose'?0:.00232*(s.lit+1))
  },
  draw(){paint.render(ctx,s,layout)},
  input(type,x,y,key){
   if(type==='cancel'){if(key==null||finger===key)stop();return}
   if(type==='down'){
    if(finger===null&&play.active()&&play.move(x))finger=key
   }else if(finger===key){
    if((type==='move'||type==='up')&&play.active())play.move(x);
    if(type==='up'){play.lift();finger=null}
   }
  },
  phase(){return s.phase},
  stars(){return s.stars||0},
  summary(){return s.phase==='win'?'点亮 '+s.lit+' 根蜡烛，挡过 '+s.L.beats+' 轮风':s.reason==='out'?'最后一团小火苗被吹跑了':s.reason==='star'?'别忘了带金星的蜡烛':'还有烛芯没点亮'},
  levelName(n){return levels[n-1].name},
  chapterName(i){return chapters[i].name},
  suspend:stop,dispose:stop
 }

}
