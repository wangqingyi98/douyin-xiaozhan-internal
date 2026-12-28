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
 const s=play.s,{table,atlas}=images,c=canvas.getContext('2d',{alpha:false});
 const scene=layer(1),broth=HotpotBroth.create(play,atlas),blue=light('#6bf5ff'),pink=light('#ff2400'),cheek=light('#ed4532');
 const metrics={w:420,h:864,x:210,y:420,z:1,top:0,bottom:0,dpr:2};
 const particles=[];
 let wake=0,shake=0;
 function resize(h,top,bottom,d){
  const u=h-top-bottom,z=clamp((u-266)/423,.82,1),y=Math.round(top+u*.492);
  const w=420,dp=min(2.5,max(1,d));
  Object.assign(metrics,{w,h,x:210,y,z,top,bottom,dpr:dp});
  canvas.width=scene.width=Math.round(w*dp);canvas.height=scene.height=Math.round(h*dp);
  const g=scene.getContext('2d',{alpha:false});g.scale(dp,dp);
  const sc=R*z/449.5,sx=210-501*sc,sy=y-730*sc;
  g.fillStyle='#240702';g.fillRect(0,0,w+1,h+1);
  // Stretch only the empty wood outside the photographed copper rim.
  const hi=sy+213*sc,lo=sy+1268*sc,dx=1024*sc;
  const strips=[[0,214,0,hi+1],[213,1055,hi,lo-hi],[1267,269,lo-1,h-lo+3]];
  for(const [a,n,t,q] of strips){
   g.drawImage(table,0,a,1024,n,sx,t,dx,q);
   g.drawImage(table,0,a,18,n,0,t,sx+.2,q);
   g.drawImage(table,1007,a,17,n,sx+dx-.2,t,w-sx-dx+1,q)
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
    c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff';c.font='bold 16px Arial';c.fillText(String(f.id),bx,by+.65)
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
  const bloom=grad(c.createRadialGradient(-4,-4,2,0,0,23),'#fff0d8a6','#ffead08e','#ffb39622');
  disk(c,0,0,22.36,bloom);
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
   c.clip();line(c,-w*.16,-2,-w*.34,-490,'#fff0ba96',.95);
   for(let j=0;j<5;j++)line(c,-w,-17-j*3.3,w,-17-j*3.3,'#5a210f88',.85);
   c.fillStyle='#8a160c';c.fillRect(-w,-530,2*w,393);
   for(let j=0;j<3;j++){
    c.fillStyle=grad(c.createLinearGradient(-w,0,w,0),'#854800','#ffefb5','#b06a03');
    c.fillRect(-w,-137-j*7,2*w,j===1?2.1:4)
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
  c.setTransform(1,0,0,1,0,0);c.drawImage(scene,0,0);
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
})(globalThis);
