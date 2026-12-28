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
 const c=canvas.getContext('2d',{alpha:false}),s=g.s,scene=layer(1),soup=NoodleSoup.create(g,imgs.bowl);
 const green=imgs.greens,shadow=glow('#351c08'),ivory=glow('#fff8c4'),dish=makeDish(false),plate=makeDish(true);
 const m={w:420,h:800,x:210,y:380,z:1,dock:650,saucerY:268,dpr:2};
 const pops=[];
 function resize(h,top,bottom,dpr){
  const u=h-top-bottom,z=clamp((u-239)/458,.82,1),y=Math.round(top+u*.492),edge=y+194*z;
  const dock=edge+(h-bottom-edge)*.48;
  Object.assign(m,{h,top,bottom,z,y,dock,saucerY:(dock-y)/z,dpr:clamp(dpr,1,2.36)});
  canvas.width=scene.width=Math.round(m.dpr*420);canvas.height=scene.height=Math.round(m.dpr*h);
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
   c.clip();line(c,-1.07,2,-2.4,514,'#fff2beab',.98);
   for(let i=0;i<6;i++)line(c,-6,9+3.1*i,6,9+3.1*i,'#602408a1',.82);
   c.fillStyle=tint(c.createLinearGradient(-7,0,7,0),'#08251f','#207263','#104239','#021b18');
   c.fillRect(-9,102,18,455);
   for(let i=0;i<3;i++){
    c.fillStyle=tint(c.createLinearGradient(-5,0,5,0),'#6c4104','#ffedaf','#91561a');
    c.fillRect(-9,101+i*6,18,i===1?1.9:3.4)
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
  c.setTransform(1,0,0,1,0,0);c.drawImage(scene,0,0);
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
})(globalThis);
