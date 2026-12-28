(function(root){
'use strict';
const {clamp,ease,DRUM}=root.SpinGame;
const {cos,sin,max,min,PI,hypot,sqrt}=Math,TAU=PI*2;
const frac=x=>x-Math.floor(x);
const rand=i=>frac(sin(i*1.791+287.12)*16931.21);
function ellipse(c,x,y,w,h,k,a=0){
 c.beginPath();c.ellipse(x,y,w,h,a,0,TAU);c.fillStyle=k;c.fill()
}
function disc(c,x,y,w,k){ellipse(c,x,y,w,w,k)}
function arc(c,x,y,r,a,b,k,t){
 c.beginPath();c.arc(x,y,r,a,b);c.strokeStyle=k;c.lineWidth=t;c.stroke()
}
function curve(c,color,width,x,y,m,n,u,v){
 c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(m,n,u,v);c.stroke()
}
function path(c,x,y,w,h,r){
 c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);
 c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()
}
function round(c,x,y,w,h,r,k){path(c,x,y,w,h,r);c.fillStyle=k;c.fill()}
function linear(c,x,y,u,v,list){
 const g=c.createLinearGradient(x,y,u,v);
 list.forEach((k,i)=>g.addColorStop(i/(list.length-1),k));return g
}
function radial(c,x,y,r,list){
 const g=c.createRadialGradient(x,y,0,x,y,r);
 list.forEach((k,i)=>g.addColorStop(i/(list.length-1),k));return g
}
function star(c,x,y,r,k){
 c.beginPath();c.moveTo(x,y-r);c.quadraticCurveTo(x+.13*r,y-.08*r,x+.85*r,y);
 c.quadraticCurveTo(x+.086*r,y+.13*r,x,y+r);c.quadraticCurveTo(x-.12*r,y+.1*r,x-.85*r,y);
 c.quadraticCurveTo(x-.13*r,y-.11*r,x,y-r);c.fillStyle=k;c.fill()
}
function bubbleSprite(foam){
 const b=document.createElement('canvas');b.width=b.height=64;
 const c=b.getContext('2d');c.translate(32,32);c.lineCap='round';
 disc(c,0,0,30,radial(c,0,0,30,foam?['#e9ffff','#cceff7','#8ecfd8']:['#08576f22','#11557422','#67add2aa','#d2fffdba']));
 arc(c,0,0,28,.2,2.4,'#ecfffeec',1.6);
 arc(c,0,0,28,3.42,4.92,'#fff',2);
 arc(c,0,0,25,5.3,6.1,'#ebcaffa3',2);
 ellipse(c,-11,-16,10,5,'#ffffffeb',-.52);disc(c,14,14,3,'#fffde8');return b
}
function face(c,s,lead){
 const p=s.p,eye='#371908',happy=s.phase==='win'||s.t-s.lastCatch<.39;
 const tired=s.t-s.lastBad<.57||s.phase==='dunk'||s.phase==='lose',jump=s.mode==='fly';
 const tense=s.down&&s.mode==='hang',blink=(s.t+.17)%3.37<.096;
 c.save();c.translate(lead.x,lead.y+5);c.scale(1-p.stretch*.36,1+p.stretch);
 c.lineCap='round';c.lineJoin='round';
 for(const side of [-1,1]){
  c.save();c.translate(side*11.6,0);
  if(tired){
   c.strokeStyle=eye;c.lineWidth=2.8;c.beginPath();c.moveTo(side*3.8,-6);c.lineTo(-side*3,-2);c.lineTo(side*3.5,2);c.stroke()
  }else if(happy||blink){
   curve(c,eye,3.2,-4.5,-1,0,happy?-9:1,4.5,-1)
  }else{
   ellipse(c,0,-1.6,4.21,jump?6.2:5.5,'#ffe68a');
   ellipse(c,.05,-2.35,3.9,jump?6.1:5.2,eye);
   ellipse(c,-1.3,-4.47,1.54,1.78,'#fffcec');
   disc(c,1.16,-.35,.65,'#fff');
   if(!tense)curve(c,eye,2.15,-3.3*side,-12.6,-.1,-10.5,4*side,-9.9);
   else curve(c,eye,2.35,-4*side,-9,-2*side,-8.6,3.5*side,-11.8)
  }
  ellipse(c,6*side,5,6.8,3.9,'#ff6644a9');
  curve(c,'#ffe5a8df',1.5,side*3,6,side*4,5,side*4.5,4.5);curve(c,'#ffe9b2ce',1.43,side*6.2,6,side*7.1,5,side*7.6,4.5);
  c.restore()
 }
 if(happy||tired||jump){
  ellipse(c,0,8,happy?6.47:4.8,tired?7.1:5.7,eye);
  ellipse(c,0,10.9,happy?3.94:2.41,2.1,'#ff998c')
 }else if(tense){
  curve(c,eye,2.79,-4.82,7,0,9,5,7)
 }else{
  ellipse(c,0,7.8,3.53,4.3,eye);ellipse(c,-.08,9.8,1.96,1.34,'#ff9780')
 }
 if(!happy&&!jump){
  c.translate(22,-6+1.9*sin(s.t*3));c.rotate(.27);
  c.fillStyle='#c5f8fa';c.beginPath();c.moveTo(0,-8);
  c.bezierCurveTo(-10,6,-1,8,3,4);c.bezierCurveTo(5,1,2,-3,0,-8);c.fill();
  c.lineWidth=1.12;c.strokeStyle='#28778a';c.stroke();disc(c,-1.3,.43,1.48,'#fff')
 }
 c.restore()
}
function create(canvas,img,dpr){
 const c=canvas.getContext('2d',{alpha:false}),cloth=img.cloth;
 const backdrop=document.createElement('canvas'),b=backdrop.getContext('2d');
 const steel=document.createElement('canvas'),metal=steel.getContext('2d');
 const knit=root.SpinKnit.create(cloth,dpr);
 const foam=bubbleSprite(true),soap=bubbleSprite(false);
 let H=900,Y=450,S=1,rate=dpr,outer=239;
 const effects=[];
 steel.width=steel.height=684;
 metal.drawImage(img.washer,132,528,676,684,0,0,684,684);
 function resize(h,cy,r,q){
  H=h;Y=cy;outer=r;rate=q;S=r*.676/DRUM;
  canvas.width=backdrop.width=Math.ceil(420*q);
  canvas.height=backdrop.height=Math.ceil(H*q);
  const x=210-r,w=2*r,top=cy-r,base=cy+r;
  b.setTransform(q,0,0,q,0,0);b.imageSmoothingQuality='high';
  b.drawImage(img.washer,0,0,941,370,x,0,w,top+.66);
  b.drawImage(img.washer,0,369,941,1004,x,top,w,w);
  b.drawImage(img.washer,0,1372,941,300,x,base-.77,w,H-base+2.1)
 }
 function reset(){effects.length=0}
 function event(key,x,y,volume,t){
  if(key==='start'){reset();return}
  const count={splash:14,dye:19,catch:15,throw:6,miss:11,dunk:19,win:59}[key]||0;
  if(!count)return;
  for(let i=0;i<count;i++){
   const a=i*2.411,velocity=(67+random(i+15)*105)*(key==='win'?1.38:1);
   effects.push({x,y,t,vx:velocity*cos(a),vy:velocity*sin(a)-24,
    hue:key==='dye'?'#ff4b5f':key==='win'?(i%2?'#ffe063':'#fffffb'):key==='catch'?'#b4ff84':'#d5ffff',
    w:1.24+random(i+8)*3.13,ttl:(.35+.36*random(i+22))*(key==='win'?1.6:1),spark:(key==='win'||key==='catch')&&i%3===0})
  }
  if(effects.length>130)effects.splice(0,effects.length-130)
 }
 const random=rand;
 function washer(s){
  c.save();
  c.rotate(s.theta-s.L.start);
  c.drawImage(steel,-170,-170,340,340);
  c.restore();
  const g=radial(c,-28,-15,205,['#2e59642c','#15445842','#12354570','#08161be5']);
  disc(c,0,0,169,g);
  for(let i=0;i<4;i++){
   const a=s.theta+i*PI*.5;
   arc(c,0,0,156,a,a+.67,'#c7efff29',2.7);
   arc(c,0,0,151,a+.1,a+.62,'#9ddcea19',.91)
  }
  const d=s.t*1.3;
  arc(c,0,0,164,-2.98+sin(d)*.08,-1.5,'#c4faff37',2.51);
  arc(c,0,0,128,.3,1.04,'#b3faff17',1.13)
 }
 function waterPath(s,k=0){
  const v=s.water,t=s.t;
  c.beginPath();c.moveTo(-169,176);c.lineTo(-169,v[0]+k);
  for(let i=0;i<v.length;i++){
   const x=-168+336*i/(v.length-1),y=v[i]+k;
   c.lineTo(x,y)
  }
  c.lineTo(169,178);c.closePath()
 }
 function surfaceAt(s,x){
  const v=s.water,k=clamp((x+168)/336*(v.length-1),0,v.length-1.001),i=k|0;
  return v[i]+(v[i+1]-v[i])*(k-i)
 }
 function water(s){
  const L=s.L;
  c.save();
  waterPath(s);
  c.fillStyle=linear(c,0,L.water-8,0,162,['#90eef9b8','#2188ac96','#0a4e7fa8','#3585aea2']);c.fill();
  c.strokeStyle='#f3ffffbd';c.lineWidth=2.49;c.stroke();c.clip();
  const alpha=.37+.13*L.foam;
  for(let i=0;i<14;i++){
   const k=frac(i*.173+s.t*(.05+.019*rand(i*6))),y=L.water+k*(168-L.water);
   const x=-190+380*frac(rand(i)*1.37+s.theta*.128+i*.077);
   const w=13+rand(i+3)*91;
   c.globalAlpha=alpha*(.51+.42*sin(s.t*2.29+i*2.4));
   curve(c,'#c5f3ff',.68+1.35*rand(i),x-w,y,x,y+sin(s.t*3+i)*21,x+w,y-3)
  }
  c.globalAlpha=1;
  for(let i=0;i<50;i++){
   const a=rand(i*.817),life=frac(.214*s.t+rand(i+41));
   const x=326*(frac(a+.151*s.theta)-.5)+6*sin(3*s.t+i),y=168-life*(194-L.water);
   const r=.83+3.72*rand(i*98+5);
   c.drawImage(soap,x-r,y-r,2*r,2*r)
  }
  c.restore()
 }
 function lather(s,front){
  const t=s.t,n=front?67:190;
  const strength=s.L.foam;
  c.save();
  if(front){
   waterPath(s,5);c.fillStyle='#57d8fc29';c.fill()
  }
  for(let i=0;i<n;i++){
   const a=i+(front?91:1);
   const x=341*(frac(rand(a*63)+s.theta*.109+.017*sin(1.7*t+a))-.5);
   const offset=surfaceAt(s,x);
   const billow=9.9*sin(x*.054+s.t*2.6)+7*cos(x*.031-.79*s.t);
   const y=offset+(front?4:1)+(.64-rand(a*26+176))*(10+42*strength)+billow*.45*strength;
   const r=(.74+rand(a*3+.74)**2*(front?8.4:10.7))*(.69+strength*.52);
   if(x*x+y*y>179**2)continue;
   c.globalAlpha=(front?.81:1)*(.56+.44*rand(a*8));
   c.drawImage((i%5===0||front&&i%3===0)?soap:foam,x-r,y-r,r*2,r*2)
  }
  c.restore()
 }
 function paddle(s,j){
  const bar=s.bars[j],source=j===s.source,target=j===s.target&&s.phase!=='win';
  c.save();c.translate(bar.x,bar.y);c.rotate(bar.a+PI/2);
  if(target){
   const k=1+.07*cos(s.t*5.13);
   c.save();c.scale(k,k);
   ellipse(c,0,0,56,39,radial(c,0,0,48,['#b2ff6981','#90ff8549','#b4ff4c00']));
   c.restore()
  }
  c.save();
  round(c,-38,-7,76,27,10,'#021c2ab0');
  if(s.belt&&j===s.target){
   c.drawImage(cloth,3,1048,1248,203,-54,-11,108,22);
   if(target)round(c,-11,-10,22,20,5,'#ffc34843')
  }else{
   const tint=target?['#edffd7','#9dffa6','#44e887','#16a86b','#198d61']:['#e8ffff','#d7ecf1','#92b2c5','#638196','#314f62'];
   round(c,-37,-13,74,28,9,'#112f3f');
   round(c,-35,-12,70,26,8,linear(c,0,-12,0,14,tint));
   round(c,-34,-10,68,16,7,linear(c,-22,-10,20,9,target?['#e1ffc8','#85fa79','#30d46d']:['#eef9ff','#c6dce7','#98b9c9']));
   for(const x of [-24,-16,-8,0,8,16,24]){
    const a=target?'#138453':'#527488';
    round(c,x-1.24,-6.82,3.73,10.94,1.83,'#ffffffde');
    round(c,x-2.1,-7.69,3.71,10.71,1.8,a)
   }
   if(source)round(c,-25,9.1,50,2,1,'#ffce7b')
  }
  c.restore();
  if(target){
   const belt=s.belt&&j===s.target;
   path(c,belt?-54:-39,-15,belt?108:78,31,10);
   c.strokeStyle=s.blocked&&s.down?'#ff8975':'#ecffb2';c.lineWidth=2.17;c.stroke();
   c.strokeStyle='#c6ff72';c.lineWidth=3.8;c.beginPath();c.moveTo(-7,28+2.3*cos(6*s.t));c.lineTo(0,21+2.3*cos(6*s.t));c.lineTo(7,28+2.3*cos(6*s.t));c.stroke()
  }
  c.restore()
 }
 function socks(s){
  for(let i=0;i<s.socks.length;i++){
   const b=s.socks[i];
   c.save();c.translate(b.x,b.y);c.rotate(b.a);
   disc(c,0,0,34,radial(c,0,0,34,['#e50036ad','#ff3a4840','#ff4a4600']));
   c.shadowColor='#0c111585';c.shadowOffsetX=2;c.shadowOffsetY=3;c.shadowBlur=4;
   c.drawImage(cloth,i%2?653:96,738,495,304,-29,-17.82,58,35.64);c.restore()
  }
 }
 function route(s){
  if(s.phase==='dunk'||s.phase==='lose'||s.phase==='win')return;
  if(s.mode==='rescue'){
   const a=s.bars[s.source];
   curve(c,'#ffd169',2.28,s.p.x,s.p.y,(a.x+s.p.x)/2,(a.y+s.p.y)/2+22,a.x,a.y);return
  }
  if(s.mode!=='hang')return;
  const plan=s.plan;
  const color=s.down?(s.blocked?'#ff7d70':s.clear?'#b4ff6d':'#ffdd86'):'#fff8c7';
  const end=plan[plan.length-1],dest=s.bars[s.target],idle=s.phase==='ready';
  const dx=idle?dest.x*102/145-end.x:0,dy=idle?dest.y*102/145-end.y:0;
  c.save();
  for(let i=3;i<=20;i++){
   const a=plan[i],q=Math.max(0,1-Math.abs((s.t*1.42)%1-i/20)*10);
   const r=1.29+q*1.44;
   disc(c,a.x+dx*i/20,a.y+dy*i/20,r,color)
  }
  const x=end.x+dx,y=end.y+dy;
  arc(c,x,y,10.1+sin(5*s.t),0,TAU,color,2.14);
  if(!s.down||s.clear){disc(c,x,y,3.29,color);star(c,x+11,y-9,4.2,'#ffffff')}
  else if(s.blocked){
   c.strokeStyle=color;c.lineWidth=2.51;c.beginPath();c.moveTo(x-3,y-3);c.lineTo(x+3,y+3);c.moveTo(x+3,y-3);c.lineTo(x-3,y+3);c.stroke()
  }
  c.restore()
 }
 function sweater(s){
  const p=s.p,size=1+p.z*.0038;
  const wet=clamp((p.y+24-surfaceAt(s,p.x))/47);
  c.save();c.translate(p.x,p.y);c.rotate(p.angle);
  c.save();c.translate(1,7+p.z*.088);c.globalAlpha=1-p.z*.007;
  ellipse(c,0,0,57,57,radial(c,0,0,57,['#030b12ca','#02121c93','#071a2000']));c.restore();
  c.scale(size,size);
  const pose=knit.draw(c,s,wet);
  face(c,s,pose);
  if(s.phase==='win'||s.t-s.lastCatch<.28){star(c,-38,-18,7.7,'#fff8b9');star(c,32,-29,6,'#fffef6')}
  c.restore()
 }
 function floatingBubbles(s){
  // Surface foam lets go in small clusters. The spinning air carries the
  // bubbles sideways as buoyancy pulls them up through the empty drum.
  c.save();
  for(let i=0;i<15;i++){
   const u=frac(rand(i*19+22)+s.t*(.071+.062*rand(i+58)));
   const x=(rand(i+5)-.5)*243+9*sin(s.t*1.43+i*16)+sin(s.theta+i)*14;
   const floor=surfaceAt(s,x),y=floor+6-u*174;
   if(y>floor+4)continue;
   const r=(1.57+rand(i*43+8)**2*7.84)*(.79+.22*sin(16*u+i));
   c.globalAlpha=sin(PI*u)*.64;
   c.drawImage(soap,x-r,y-r,2*r,2*r)
  }
  c.restore()
 }
 function glints(s){
  for(let i=0;i<15;i++){
   const a=TAU*rand(i+82),d=150+rand(i*13+3)*14;
   const r=1+rand(i+2)*3.34;
   const x=cos(a)*d,y=sin(a)*d;
   c.drawImage(soap,x-r,y-r,r*2,r*2)
  }
  if(s.warning>.03){
   const z=.54+.36*sin(24*s.t);
   c.globalAlpha=z;
   for(let i=0;i<8;i++)arc(c,0,0,164,i*TAU/8,i*TAU/8+.57,'#ffae47',4.19);
   c.globalAlpha=1
  }
  if(s.flash>.04){
   c.globalAlpha=s.flash*.87;arc(c,0,0,164,0,TAU,'#ff5757',7.4);c.globalAlpha=1
  }
 }
 function particles(s){
  c.save();
  for(let i=effects.length-1;i>=0;i--){
   const e=effects[i],a=s.t-e.t;
   if(a<0||a>e.ttl){effects.splice(i,1);continue}
   const x=e.x+a*e.vx,y=e.y+a*e.vy+160*a*a;
   c.globalAlpha=clamp((1-a/e.ttl)*1.56);
   if(e.spark)star(c,x,y,2*e.w,e.hue);
   else if(e.hue==='#d5ffff')c.drawImage(soap,x-e.w,y-e.w,e.w*2,e.w*2);
   else ellipse(c,x,y,e.w,e.w*.65,e.hue,i+14*a)
  }
  c.restore()
 }
 function frame(s){
  c.setTransform(1,0,0,1,0,0);c.drawImage(backdrop,0,0);
  c.setTransform(rate*S,0,0,rate*S,210*rate,Y*rate);
  c.save();c.lineJoin='round';c.lineCap='round';
  c.beginPath();c.arc(0,0,DRUM,0,TAU);c.clip();
  washer(s);
  water(s);
  for(let j=0;j<s.bars.length;j++)paddle(s,j);
  lather(s,false);floatingBubbles(s);
  socks(s);route(s);sweater(s);
  if(s.p.z<17)lather(s,true);
  if(s.phase==='dunk'||s.phase==='lose'){
   c.globalAlpha=clamp(s.age*2);lather(s,false);
   waterPath(s,15);c.fillStyle='#399bbda9';c.fill();c.globalAlpha=1
  }
  glints(s);c.restore();
  const lamp=s.bars[s.target];
  if(s.phase==='ready'||s.phase==='play'){
   const r=s.clear?10.8:8.7+1.02*sin(s.t*5),x=lamp.x*1.161,y=lamp.y*1.161;
   disc(c,x,y,r+3,'#0b4653');disc(c,x,y,r+1.4,'#f4fff0');
   disc(c,x,y,r,radial(c,x,y,r,s.blocked&&s.down?['#fff1bf','#fd8d6d','#cf2430']:['#f4ffbf','#9aff6d','#1abc70']));
   disc(c,x-r*.27,y-r*.29,r*.22,'#fff')
  }
  particles(s)
 }
 return {frame,resize,event,reset,shaded:knit.shaded}
}
root.SpinScene={create};
})(globalThis);
