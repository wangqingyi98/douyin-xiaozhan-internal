/* Daylight salon, portrait photography and tool rendering. Photographs are
   composed directly from the finished style without UI or gesture overlays. */
(function(root){
'use strict';
const {cos,sin,hypot,abs,PI,max,min,round}=Math,tau=PI*2;
const {layer,disk,grad,rnd,clip}=SalonFur;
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
 g.beginPath();g.ellipse(0,6,145,27,0,0,tau);g.clip();
 const depth=g.createLinearGradient(0,-21,0,33);
 depth.addColorStop(0,col[0]);depth.addColorStop(.23,col[1]);depth.addColorStop(.38,col[2]);depth.addColorStop(.72,col[1]);depth.addColorStop(.95,col[0]);
 rect(g,-150,-25,300,66,0,depth);
 for(let j=-13;j<=13;j++){
  const a=j/13,outer=sin(a*1.55)*157,inner=sin(a*1.55)*119;
  const path=new Path2D();path.moveTo(inner,-25);path.bezierCurveTo(outer*.89,-11,outer+sin(j*2.13)*4,2,outer,31);
  for(const [col,w] of [['#4c1f1609',9],['#421b1211',6],['#4c1e1120',3],['#41130842',1]]){
   g.lineWidth=w;g.strokeStyle=col;g.stroke(path)
  }
  g.translate(2,0);g.lineWidth=1.3;g.strokeStyle='#fff4d638';g.stroke(path);g.translate(-2,0)
 }
 const side=grad(g.createLinearGradient(-145,0,145,0),'#40140859','#ffefda1b','#45160808','#471d0d20','#2105006b');
 rect(g,-149,-28,298,80,0,side);
 g.save();g.translate(1,-19);g.scale(1,.21);
 disk(g,0,0,147,grad(g.createRadialGradient(0,0,0,0,0,147),'#230600cc','#24040195','#360e0349','#2e170800'));g.restore();
 g.restore();
 const pixels=g.getImageData(0,0,tile.width,tile.height),rgba=pixels.data,toss=rnd(294+z);
 for(let i=0;i<rgba.length;i+=4)if(rgba[i+3]){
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
 const s=game.s,c=canvas.getContext('2d',{alpha:false}),scene=layer(1),fur=SalonFur.create(imgs);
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
  canvas.width=scene.width=round(m.dpr*420);canvas.height=scene.height=round(m.dpr*h);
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
  if(name==='clip')clip(g,imgs.clips,num??0,0,0,87,-.12);
  if(name==='photo'){g.scale(1.38,1.38);photoCamera(g)}
 }
 function portrait(cv,id,look,thumb=false){
  const L=clients[id-1],w=thumb?355:1080,h=thumb?355:1350;
  cv.width=w;cv.height=h;
  const g=cv.getContext('2d',{alpha:false}),W=420,H=420*h/w,scale=thumb?1.088:1.115;
  const y=thumb?247:311;
  g.scale(w/W,w/W);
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
    if(hand.moved>7||!hand.clipOrigin)clip(c,imgs.clips,s.pick,hand.x,hand.y,62,-.06)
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
  c.setTransform(1,0,0,1,0,0);c.drawImage(scene,0,0);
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
})(globalThis);
