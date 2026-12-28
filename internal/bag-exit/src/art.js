/* Top-down miniature cabin. Sprites are separate transparent collectibles.
   The lift, doors, cast shadows, rolled mats, hooks, strap and leash are live. */
(function(root){
'use strict';
const {PI,sin,cos,abs,atan2}=Math,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const palette=[
 ['#397d89','#184355','#0c263d','#e4f1d9','#acd8ca','#73a99e'],
 ['#645699','#383369','#21203e','#f0e5fc','#d6c5ea','#afa4cb'],
 ['#9b5945','#673844','#391f36','#fff2c6','#ffe1a1','#dcac73'],
 ['#307b73','#165157','#153046','#e0f7ee','#b3e0d9','#74b5ba'],
 ['#4b7395','#244565','#1d244a','#fff3da','#f6d6bb','#d7a88c'],
 ['#9f5262','#603247','#321d3b','#f9e9ee','#e4c4ca','#c08997']
];
function kit(c){
 function colors(g,a){a.forEach((color,j)=>g.addColorStop(j/(a.length-1),color));return g}
 function grad(x,y,X,Y,...a){return colors(c.createLinearGradient(x,y,X,Y),a)}
 function glow(x,y,r,...a){return colors(c.createRadialGradient(x,y,.01,x,y,r),a)}
 function paint(fill,stroke,w=1){
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
 }
 function rect(x,y,w,h,r,fill,stroke,l){
  c.beginPath();
  if(c.roundRect)c.roundRect(x,y,w,h,r);
  else{
   c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);
   c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();
  }
  paint(fill,stroke,l);
 }
 function oval(x,y,w,h,fill,stroke,l,a=0){
  c.beginPath();c.ellipse(x,y,w,h,a,0,PI*2);paint(fill,stroke,l);
 }
 function poly(p,fill,stroke,l){
  c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();paint(fill,stroke,l);
 }
 function line(color,w,...p){
  c.beginPath();c.moveTo(p[0],p[1]);
  if(p.length===4)c.lineTo(p[2],p[3]);
  else if(p.length===6)c.quadraticCurveTo(p[2],p[3],p[4],p[5]);
  else c.bezierCurveTo(...p.slice(2));
  paint(null,color,w);
 }
 function label(t,x,y,font,color,align='center'){
  c.font=font;c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;c.fillText(t,x,y);
 }
 return {grad,glow,rect,oval,poly,line,paint,label};
}
function create(canvas,files){
 const c=canvas.getContext('2d',{alpha:false,desynchronized:true}),plate=document.createElement('canvas');
 const {grad,glow,rect,oval,poly,line,paint,label}=kit(c);
 const images=files.map(src=>{const i=new Image();i.src=src;return i});
 let H=850,top=210,z=1,dpr=1,last=-1;
 const brass=['#a96837','#ffd780','#fffcd7','#e3aa56','#8c472b'];
 function resize(h,d){
  H=h;z=clamp((H-235)/500,.887,1);top=(H-500*z)*.588+17;dpr=d;
  canvas.width=plate.width=Math.round(420*dpr);canvas.height=plate.height=Math.round(H*dpr);
  c.setTransform(dpr,0,0,dpr,0,0);c.lineCap=c.lineJoin='round';last=-1;
 }
 function scene(s){
  if(last===s.level)return;
  last=s.level;
  const q=plate.getContext('2d',{alpha:false}),{grad,glow,rect,oval,line,poly,label}=kit(q);
  q.setTransform(dpr,0,0,dpr,0,0);q.lineCap=q.lineJoin='round';
  let state=8241;
  const rand=()=>{state=(state*1664525+1013904223)>>>0;return state/4294967296};
  const col=palette[s.L.chapter],rug=grad(0,0,0,H,col[0],col[1],col[2]);
  rect(0,0,420,H,0,rug);
  for(let i=0;i<5;i++){
   rect(8+i*7,-15,404-i*14,H+53,12,'#07172906',i%2?'#fff0aa36':'#1a182f3f',1);
  }
  for(let i=0;i<1500;i++){
   const x=rand()*420,y=rand()*H;
   if(y>top&&y<top+420)continue;
   oval(x,y,rand()*.85+.13,.53,'#ffecc81a');
  }
  for(const sign of [-1,1]){
   q.save();q.translate(210,top-25*z);q.scale(sign,1);
   for(let i=0;i<3;i++){
    line('#ffdb933d',1.15,65,-5,153,-33-i*6,162,-58-i*6,187,-top);
    line('#ffe2a43b',.78,70,-1,167,-37-i*6,176,-34-i*6,195,-top);
   }
   q.restore();
  }
  q.save();q.translate(210*(1-z),top);q.scale(z,z);
  const exit=s.L.exit;
  rect(exit-70,358,140,112,17,grad(exit-70,0,exit+70,0,'#0c2633','#183344','#0b222e'),'#102433',5);
  rect(exit-62,361,124,102,14,grad(0,361,0,464,'#171e35','#22c996','#098783'),'#75eac2',2);
  rect(9,-17,402,459,24,'#07132377');rect(12,-13,396,456,23,'#10182985');
  rect(10,-28,400,463,25,grad(0,-26,0,425,'#fff0b7','#df9657','#734635','#a8663d','#d6985c'),'#3e2330',3);
  rect(14,-24,392,454,22,grad(13,-22,380,415,'#753d2b','#f8c581','#8d583e','#5f3132'),'#ffebb2',1.8);
  rect(22,-17,376,432,15,'#654139','#6d3a31',4);
  // Marble cabin floor, laid in staggered tiles.
  q.save();rect(26,-6,368,420,12,grad(4,-8,360,430,col[3],col[4],col[3],col[4]));q.clip();
  for(let r=0;r<6;r++)for(let j=-1;j<6;j++){
   const x=31+j*89+(r%2)*44.5,y=-32+r*85;
   rect(x,y,89,85,0,rand()>.5?'#2b1e3006':'#fffee317','#57343825',1);
   line('#fffdeb6a',1.18,x+1,y+1,x+1,y+84);
   line('#fffdeb87',1.18,x+1,y+1,x+88,y+1);
  }
  for(let i=0;i<1560;i++){
   const x=26+rand()*366,y=rand()*416,r=rand()**3*1.6+.25;
   oval(x,y,r,r*.72,i%4?'#76605624':'#fffef696',null,1,rand()*PI);
  }
  poly([35,-10,128,-10,288,410,226,410],'#fffef024');
  poly([275,-10,303,-10,390,334,390,378],'#fffefd1e');
  rect(24,-4,372,422,0,grad(0,0,0,51,'#38213470','#3f212917','#3d203100'));
  rect(24,-4,36,422,0,grad(24,0,60,0,'#47253f5b','#45213200'));
  rect(361,-4,33,422,0,grad(394,0,361,0,'#47253f60','#48273300'));
  rect(39,14,342,384,16,null,'#75443240',1.4);
  rect(42,17,336,378,14,null,'#ffffed9f',1.3);
  q.restore();
  // Golden guard rails and steel corners.
  for(const sign of [-1,1]){
   q.save();q.translate(sign===1?0:420,0);q.scale(sign,1);
   rect(12,-3,19,416,8,grad(12,0,31,0,...brass),'#663730',1.5);
   rect(18,15,9,353,4.5,grad(18,0,27,0,'#8d4633','#ffdc9f','#fdfff5','#b56e48'));
   for(const y of [3,71,354,391]){
    oval(21,y,6,6,grad(14,y-4,27,y+4,'#834636','#ffd4a1','#fff5d2','#7e452b'),'#734934');
    line('#663327',1.5,18.3,y+1.4,23.7,y-1.4);
   }
   for(let i=0;i<5;i++){
    const y=122+i*26;
    rect(14,y,14,21,5,grad(14,y,24,y+18,'#e5a962','#ac5a29'),'#734131',.6);
    oval(21,y+10,4,5,i===s.level%5?'#fffc9d':'#724444','#fff7c7',1);
   }
   q.restore();
  }
  rect(13,-24,394,27,13,grad(0,-25,0,3,...brass),'#774134',1.2);
  rect(28,-18,364,13,6.5,grad(0,-18,0,-6,'#76412b','#b36c39','#82442a'));
  for(let k=0;k<2;k++){
   const x=43+k*215;
   rect(x,-15,119,6.5,3.2,'#fff7be','#fdd879',1.2);
   rect(x,-14,119,3,1.5,'#fffde8');
  }
  for(let j=0;j<9;j++)line('#321c27',2.5,189+5*j,-15,189+5*j,-9);
  // Threshold and protective yellow-black markings.
  for(const sign of [-1,1]){
   const left=sign<0?14:exit+54,right=sign<0?exit-54:406;
   if(right<=left)continue;
   rect(left,400,right-left,37,8,grad(0,399,0,439,'#fbe2a2','#986445','#703d36','#9a5b44'),'#421f2a',2);
   rect(left+3,406,right-left-6,9,2,'#422e37');
   q.save();rect(left+3,406,right-left-6,9,2);q.clip();
   for(let x=left-4;x<right;x+=17)poly([x,415,x+6,406,x+14,406,x+8,415],'#ffc451');
   q.restore();
   line('#fdd185',2,left+6,423,right-5,423);
   line('#5a332c',2,left+7,427,right-6,427);
  }
  rect(exit-54,399,108,44,3,grad(0,400,0,443,'#20363e','#45d699','#0d896c'));
  for(let j=0;j<3;j++)line('#ceffd375',.9,exit-53,404+j*4,exit+53,404+j*4);
  rect(exit-59,396,8,44,4,grad(exit-59,0,exit-51,0,...brass),'#71372b',1);
  rect(exit+51,396,8,44,4,grad(exit+51,0,exit+59,0,...brass),'#71372b',1);
  q.restore();
 }
 function sprite(sheet,no,x,y,w,h=w,rotate=0){
  const im=images[sheet];
  if(!im.complete||!im.naturalWidth)return;
  const a=im.naturalWidth/2,b=im.naturalHeight/2;
  c.save();c.translate(x,y);c.rotate(rotate);
  c.drawImage(im,no%2*a+3,Math.floor(no/2)*b+3,a-6,b-6,-w/2,-h/2,w,h);
  c.restore();
 }
 function shade(x,y,w,h){
  c.save();c.translate(x+2,y+4);c.scale(1,h/w);
  oval(0,0,w,w,glow(0,0,w,'#40203c90','#3e232d65','#33283c00'));
  c.restore();
 }
 function arrow(x,y,angle,r,fill='#ffeba7',stroke='#55303a'){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(r,r);
  poly([0,1,.92,.03,.43,.03,.43,-.9,-.43,-.9,-.43,.03,-.92,.03],fill,stroke,.16);
  c.restore();
 }
 function bubble(t,x,y,color='#472e3d',fill='#fff3cf'){
  const w=t.length*15+19;
  x=clamp(x,w*.5+6,414-w*.5);y=Math.max(-16,y);
  poly([x-5,y+10,x,y+19,x+6,y+10],fill,color,1.45);
  rect(x-w/2,y-13,w,25,11,fill,color,1.55);
  label(t,x,y,'800 14px "PingFang SC","Microsoft YaHei",sans-serif',color);
 }
 function threshold(s){
  const x=s.L.exit,u=s.t;
  const hot=s.remaining<3.5&&s.phase==='play';
  for(let i=0;i<3;i++){
   const y=411+i*14+4*sin(u*4-i*.55);
   c.save();c.globalAlpha=.7+.29*sin(u*6-i*.65);
   poly([x-18,y-2,x,y+6,x+18,y-2,x+18,y+4,x,y+12,x-18,y+4],hot?'#ffd98d':'#ecffe0');
   c.restore();
  }
  for(const side of [-1,1]){
   const X=x+side*54;
   oval(X,416,18,25,glow(X,416,21,hot?'#ff684abf':'#6dffb2bf','#f7ffa600'));
   rect(X-2,401,4,31,2,hot?'#ff684a':'#f6ffbc');
  }
 }
 function closed(s){
  const x=s.L.exit;
  for(const i of [-1,1]){
   c.save();c.translate(x,0);c.scale(i,1);
   const f=56*(1-s.gate);
   rect(f,395,56-f+2,48,2,grad(0,395,0,443,...brass),'#633b37',1.34);
   line('#542e31',1.8,f+3,399,f+3,440);c.restore();
  }
 }
 function segment(nodes,color,w,y=0){
  c.beginPath();c.moveTo(nodes[0].x,nodes[0].y+y);
  for(let i=1;i<nodes.length-1;i++){
   const a=nodes[i],b=nodes[i+1];c.quadraticCurveTo(a.x,a.y+y,(a.x+b.x)*.5,(a.y+b.y)*.5+y);
  }
  c.lineTo(nodes.at(-1).x,nodes.at(-1).y+y);paint(null,color,w);
 }
 function bag(s){
  const {x,y,roll}=s,p=s.strap,a=s.snag;
  const idle=!s.down&&s.phase==='ready';
  const u=sin(s.t*4.8);
  if(idle){
   oval(x,y,58,58,glow(x,y,58,'#fff2ba','#ffce4990','#ffbf2900'));
   oval(x,y,40+2*u,40+2*u,null,'#fffce0ee',2.8);
  }
  shade(x,y+16,42,23);
  segment(p,'#61342463',9,3);
  segment(p,'#5e2d30',8.5);
  segment(p,a?'#ff6e4a':'#c95423',5.8);
  segment(p,'#ffbb72',1.7,-1.45);
  c.save();c.setLineDash([2.3,3]);segment(p,'#ffe296',.88,.8);c.restore();
  c.save();c.translate(x,y);c.rotate(roll);
  for(const i of [-1,1]){
   rect(17*i-4,-23,9,25,4,grad(0,-23,0,2,'#903024','#ff9d33','#a52f17'),'#6b3237',1);
  }
  const lift=idle?2+u*1.35:s.down?3:0;
  sprite(1,0,0,-1-lift,78,77,0);
  if(s.down){
   oval(-26,-18,6,4,'#fffddd6a',null,1,-1.25);
   oval(1,-28,18,2.1,'#fff4b855');
  }
  c.restore();
  if(a){
   const pulse=sin(s.t*8),cx=x-a.dx*(54+3*pulse),cy=y-a.dy*(54+3*pulse);
   const ad=atan2(a.dx,-a.dy);
   oval(a.x,a.y,15+2*pulse,15+2*pulse,null,'#ffeab6',2.5);
   arrow(cx,cy,ad,18,'#fffd8c','#8d3226');
   bubble('回拉！',x+48,y-43,'#8b2827','#fff2ba');
  }
 }
 function hook(s,q,front){
  const side=q.dir,spent=q.spent?clamp(q.clock*4):0;
  c.save();c.translate(q.x,q.y);c.scale(side,1);
  c.translate(20,1);c.rotate(-spent*1.61);
  if(!front){
   line('#6e3f36',6,3,37,26,12);
   poly([-5,42,3,13,26,4,35,11,17,34],grad(0,14,17,36,'#e63c42','#ff8268','#b11e3a'),'#93223d',1.5);
   line('#ffd3a2',1.3,-1,36,22,8);
   line('#7f2729',4,9,15,19,27);
   line('#ffbd84',2,9,14,19,26);
  }
  if(front){
   const active=s.snag&&s.snag.q===q;
   if(!spent)oval(33,3,25,25,glow(33,3,25,active?'#ff493ce1':'#fffeb9c2','#fff28200'));
   for(const [color,width] of [['#642834',9],['#f5982b',6.45],['#ffe897',3.4],['#fffadc',1.4]]){
    c.beginPath();c.moveTo(20,18);c.lineTo(33,-1);c.bezierCurveTo(40,-15,57,0,40,8);paint(null,color,width);
   }
   oval(40,8,3.44,3.4,'#fff0b4','#74402b',1);
  }
  c.restore();
 }
 function mat(q){
  c.save();c.translate(q.x,q.y);c.scale(q.dir,.89);c.rotate(-q.tilt);
  rect(17,-6,62,22,10,'#35274854');
  rect(16,-11,60,22,9,grad(0,-11,0,11,'#794aab','#f7cbff','#ae74e8','#673993'),'#57324c',1.52);
  for(const x of [21,51]){
   rect(x,-11,6,22,2,grad(x,-11,x,11,'#5e466e','#bab5e8','#52475e'),'#40263e');
   rect(x+1,-4,4,7,1,'#ffed9d');
  }
  oval(75,0,7.9,11.2,'#b388dc','#67357d',1.4);
  oval(76,0,5.6,8.2,'#653995','#f6c6ff',1.9);
  oval(77,0,2,4,'#ddb2ff');
  c.restore();
 }
 function leash(s,q){
  const safe=q.clock>=0,wiggle=sin(s.t*4.4);
  const nodes=[];
  for(let i=0;i<=9;i++){
   const a=i/9;nodes.push({x:q.x+(1-a)*q.dir*18+(q.ex-q.x)*a,y:q.y+(1-a)*12+(q.ey-q.y)*a+sin(a*PI)*(safe?12:8+wiggle*3)});
  }
  segment(nodes,'#612b33',5);segment(nodes,'#eb492f',3);
  shade(q.ex,q.ey+17,26,11);sprite(1,2,q.ex,q.ey-1,52,52,wiggle*.07);
  if(q.near){
   c.beginPath();c.arc(q.ex,q.ey,25,-PI*.5,PI*2*clamp(q.quiet/.423)-PI*.5);paint(null,'#3bb88c',4);
  }
 }
 function passenger(s,q){
  if(q.kind==='rush'&&q.spent)return;
  const t=s.t,box=q.kind==='box',carry=q.kind==='case',rush=q.kind==='rush'&&q.clock>0;
  const pace=rush?abs(sin(t*18))*6:0;
  const bob=(box||carry?0:sin(t*2.8+q.id*2)*1.1)+pace;
  const tilt=box?q.tilt:carry?sin(q.x)*.19:sin(q.id+.2)*.068+q.squish*.093*sin(t*27)+pace*sin(t*13)*.014;
  shade(q.x,q.y+17,40,21);sprite(box||carry?1:0,box?1:carry?3:q.skin,q.x,q.y-4-bob,box||carry?74:78,box||carry?75:78,tilt);
  if(box&&q.clock<0){
   arrow(q.x+q.dir*16,q.y+14,-q.dir*PI*.5,11,'#fffdd5','#185959');
  }
  if(q.kind==='hook')hook(s,q,false);
  if(q.kind==='leash')leash(s,q);
  if(q.kind==='mat')mat(q);
 }
 function arrival(s){
  const won=s.phase==='win',t=s.t,Y=top*.5+8;
  const f=clamp((top-42)/175,.56,1.29);
  c.save();c.translate(210,Y);c.scale(f,f);
  if(won){
   oval(0,0,102,84,glow(0,0,99,'#fffeb4e8','#ffbd4d8d','#ffcf6600'));
   for(let i=0;i<12;i++){
    const a=t*.122+PI*i/6;
    line('#fff8c686',3,cos(a)*62,sin(a)*62,cos(a)*81,sin(a)*81);
   }
   for(let i=0;i<27;i++){
    const x=sin(i*16.14)*154,y=(t*36+i*97)%150-75;
    if(abs(x)>65)oval(x,y,1.7+i%3,3+i%2,['#ffe66e','#89f8db','#ff9068'][i%3],null,1,t*2.9+i);
   }
  }
  c.rotate(won?sin(t*5)*.09:-.22);
  const lift=won?sin(t*5.35)*2.8:0;
  c.translate(0,lift);
  line('#672e29',11,-27,-21,-30,-91,31,-91,27,-21);
  line('#ed8337',7,-27,-21,-30,-91,31,-91,27,-21);
  line('#fff3a4',2,-27,-22,-30,-92,31,-92,27,-22);
  sprite(1,0,0,5,127);
  if(!won)bubble('等下一趟…',72,-31);
  c.restore();
 }
 function draw(s,hints){
  scene(s);c.drawImage(plate,0,0,420,H);
  c.save();c.translate(210*(1-z),top);c.scale(z,z);
  threshold(s);
  if(s.level===1&&s.phase==='ready'||hints){
   c.save();c.setLineDash([3,11]);c.lineDashOffset=-s.t*24;
   const route=s.L.path;
   c.beginPath();c.moveTo(route[0].x,route[0].y);
   for(let i=1;i<5;i++){c.lineTo(route[i-1].x,route[i].y);c.lineTo(route[i].x,route[i].y)}
   c.lineTo(s.L.exit,400);paint(null,'#427f6794',5.75);paint(null,'#fffee1',3.8);c.restore();
   if(s.level===1&&s.phase==='ready'){
    const yy=132+sin(s.t*4)*4;
    arrow(s.x,yy,0,14,'#fff8ae','#71492f');
   }
  }
  for(const p of s.trace){
   const v=clamp(1-p.u/.46);
   oval(p.x,p.y,3*v,3*v,'#ffebb3b8');
  }
  for(const q of s.items)passenger(s,q);
  bag(s);
  for(const q of s.items){
   if(q.kind==='hook')hook(s,q,true);
   if(q.kind==='rush'&&q.clock>=0&&q.clock<.98)bubble('我也下！',q.x,q.y-59,'#862d32','#fff5bf');
   if(q.kind==='leash'&&q.near)bubble('汪！',q.ex,q.ey-39,'#733b3e','#fff7c8');
  }
  if(s.gate>0)closed(s);
  for(const p of s.particles){const v=clamp(1-p.u/.49);oval(p.x,p.y,3*v,4*v,p.c,'#fff8d1',.64,p.u*5)}
  c.restore();
  if(s.phase==='win'||s.phase==='lose')arrival(s);
 }
 return {draw,resize,layout:()=>({H,top,z,dpr})};
}
root.BagArt={create};
})(globalThis);
