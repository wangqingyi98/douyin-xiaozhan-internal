(function(root){
'use strict';
const {clamp,lerp,turn,inks,phases,how}=Kintsugi,PI=Math.PI,TAU=2*PI,{sin,cos,abs,hypot}=Math;
const cream='#fff3ca',pale='#fdeab1',gold='#f6ce7d',blue='#0a1f3e';
function layout(H,dpr,t,b){
 const top=17+t,bottom=19+b,span=H-top-bottom,short=span<748;
 const R=clamp(span*.219,133,164),cy=Math.round(top+span*.47);
 return {H,dpr,top,bottom,span,R,cy,short,scale:R/150,title:top+span*.139,lower:H-bottom-69,caption:top+span*.767}
}
function tile(w,h){const can=document.createElement('canvas');can.width=Math.round(w);can.height=Math.round(h);return can}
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
 const p=new Path2D();r=Math.min(r,h/2,w/2);
 p.moveTo(x+r,y);p.arcTo(x+w,y,x+w,y+h,r);p.arcTo(x+w,y+h,x,y+h,r);p.arcTo(x,y+h,x,y,r);p.arcTo(x,y,x+w,y,r);p.closePath();
 if(fill){c.fillStyle=fill;c.fill(p)}if(edge){c.lineWidth=d;c.strokeStyle=edge;c.stroke(p)}return p
}
function path(c,d,paint,edge=0){const p=typeof d==='string'?new Path2D(d):d;
 if(edge){c.lineWidth=edge;c.strokeStyle=paint;c.stroke(p)}
 else{c.fillStyle=paint;c.fill(p)}
}
function text(c,label,x,y,size,ink,bold=700,shadow){
 c.font=bold==='banner'?'400 '+size+'px Jade,"Microsoft YaHei",sans-serif':bold+' '+size+'px "PingFang SC","Microsoft YaHei",sans-serif';
 c.textAlign='center';c.textBaseline='middle';
 if(shadow){c.strokeStyle=shadow[0];c.lineWidth=shadow[1];c.strokeText(label,x,y)}
 c.fillStyle=ink;c.fillText(label,x,y)
}
function sparkle(c,x,y,r,ink,a=0,five=false){
 c.save();c.translate(x,y);c.rotate(a);
 const p=new Path2D(),n=five?5:4;
 for(let i=0;i<2*n;i++){
  const q=PI*i/n-PI/2,rad=r*(i%2?(five?.54:.25):1);
  if(!i)p.moveTo(cos(q)*rad,sin(q)*rad);else p.lineTo(cos(q)*rad,sin(q)*rad)
 }
 p.closePath();if(five)path(c,p,'#b06b24',2);path(c,p,ink);c.restore()
}

function vgrad(c,y,h,colors){return ramp(c.createLinearGradient(0,y,0,y+h),colors)}

function sky(c,pics,v,H){
 c.fillStyle='#03112d';c.fillRect(0,0,420,H);
 const image=v===0?pics.lake:pics.seasons;
 if(v===0){
  const y=H*.404;
  c.drawImage(image,0,0,1024,591,0,0,420,y+1);
  c.drawImage(image,0,590,1024,946,0,y,420,H-y)
 }else{
  const x=((v-1)%2)*512+2,y=Math.floor((v-1)/2)*512+2;
  const z=H*.477;
  c.drawImage(image,x,y,508,172,0,0,420,z+1);
  c.drawImage(image,x,y+171,508,337,0,z,420,H-z)
 }
 c.fillStyle=vgrad(c,0,.23*H,['#030f2264','#03132500']);c.fillRect(0,0,420,H*.23)
}
function backdrop(pics,G,v){
 const b=tile(420*G.dpr,G.H*G.dpr),c=b.getContext('2d',{alpha:false});
 c.scale(G.dpr,G.dpr);sky(c,pics,v,G.H);
 c.fillStyle=vgrad(c,.74*G.H,.26*G.H,['#03122900','#03152952','#030f2ab5']);
 c.fillRect(0,.74*G.H,420,.26*G.H);
 return b
}
function disc(c,pics){
 c.save();disk(c,0,0,150.45,'#ffe5a0');c.clip();
 c.drawImage(pics.luna,32,39,1170,1170,-150.2,-150.2,300.4,300.4);
 c.restore();ring(c,0,0,149.82,0,TAU,.85,'#fff9e5')
}
function outline(s,yes=()=>true){
 const p=new Path2D();
 for(const a of s.lines){
  let before=null;
  for(let j=0;j<a.length;j++){
   const q=a[j];if(!yes(q)){before=null;continue}
   if(!before){p.moveTo(q.x,q.y);p.lineTo(q.x+.04,q.y+.04)}else p.lineTo(q.x,q.y);
   before=q
  }
 }
 return p
}
function ribbon(s,test,width){
 const p=new Path2D();
 for(const a of s.lines){
  const left=[],right=[];
  function finish(){
   if(!left.length)return;
   const first=left[0],last=left.at(-1);
   p.moveTo(first.x+first.dx,first.y+first.dy);
   for(const u of left)p.lineTo(u.x+u.dx,u.y+u.dy);
   p.quadraticCurveTo(last.x+last.dy*2,last.y-last.dx*2,last.x-last.dx,last.y-last.dy);
   for(let i=left.length-1;i>=0;i--){const u=left[i];p.lineTo(u.x-u.dx,u.y-u.dy)}
   p.quadraticCurveTo(first.x-first.dy*2,first.y+first.dx*2,first.x+first.dx,first.y+first.dy);p.closePath();
   left.length=0
  }
  for(let j=0;j<a.length;j++){
   const q=a[j];if(!test(q)){finish();continue}
   const u=a[Math.max(0,j-1)],v=a[Math.min(a.length-1,j+1)];
   const dx=v.x-u.x,dy=v.y-u.y,h=Math.max(.05,hypot(dx,dy));
   const w=q.w*width*.5;
   left.push({x:q.x,y:q.y,dx:-w*dy/h,dy:w*dx/h})
  }
  finish()
 }
 return p
}
function translatePath(c,p,x,y,k,w){
 c.save();c.translate(x,y);path(c,p,k,w);c.restore()
}
function crater(c,s){
 const p=ribbon(s,()=>true,1),q=outline(s),w=s.L.width;
 c.lineCap='round';c.lineJoin='round';
 translatePath(c,p,-1.2,2.5,'#fffdf3',4);
 path(c,p,'#9963439d',3);
 path(c,p,vgrad(c,-138,276,['#85593d','#754629','#331d2e']));
 path(c,q,'#633e32',w*.52);
 const q1=ribbon(s,()=>true,.73);
 translatePath(c,q1,0,1,vgrad(c,-138,276,['#41252c','#1e2031','#08182a','#0b2c4a']));
 path(c,q,'#030f2d',w*.34);
 for(const m of s.marks){
  const i=m.i;
  if(i%4===2)disk(c,m.x+sin(i)*m.w*.17,m.y+.13,1.03,'#fff3af9a');
  if(i%11===1)sparkle(c,m.x,m.y,Math.min(m.w*.19,2.9),'#fff2cd');
  if(i%5===1)disk(c,m.x+m.w*.4*cos(i),m.y+m.w*.39*sin(i),.89,'#ffde8369')
 }
}
function porcelain(c,s,pics,old){
 c.save();c.lineJoin='round';c.lineCap='round';
 if(old)c.drawImage(old,-160,-160,320,320);else disc(c,pics);
 const w=s.L.width,base=outline(s);
 disk(c,0,0,149.97,'#ffffff00');c.clip();
 if(!old&&(s.tool===0||s.tool===3))crater(c,s);
 if(s.tool===3){
  const p=outline(s,a=>a.ice>.08);
  path(c,p,'#f9fdffb0',w*2.27);
  translatePath(c,p,-.6,1,'#a8d4e6e6',w*1.59);
  path(c,p,'#d8f1fb',w*1.17);
  for(const q of s.marks){
   if(q.ice<=0)continue;
   c.globalAlpha=q.ice;
   const a=q.i*.89;
   for(let j=0;j<3;j++)disk(c,q.x+7*cos(a+j*1.9),q.y+7*sin(a+j*1.9),.75+.67*sin(q.i*2.67+j),j%2?'#8eb7db':'#fdffff');
   if(q.i%7===1)sparkle(c,q.x,q.y,6,'#fff',a)
  }
  c.globalAlpha=1;
 }else{
  if(s.tool===0){
   const p=outline(s,a=>a.fill>.18);
   const cover=ribbon(s,a=>a.fill>.32,1.24);
   path(c,cover,'#824931aa',3.7);
   path(c,cover,'#ba866d');
   translatePath(c,cover,-.6,-1,'#e4b792');
   path(c,p,'#ffd3ae',w*.5);
   translatePath(c,p,0,-2,'#fff5ce8c',w*.19);
   for(let m of s.marks)if(m.fill>.5&&m.i%2===1){
    const u=sin(m.i*2.05);
    egg(c,m.x+w*.3*u,m.y+w*.21*cos(m.i),1.8,.85,u<0?'#f1cc9b':'#fff6d0',m.i)
   }
  }else{
   // Raised clay, a matte sanded band and a thin ochre mordant.
   if(s.tool===1){
    const fill=outline(s,a=>a.smooth<.92);
    path(c,fill,'#b9885e',w*1.31);
    translatePath(c,fill,-.5,-1.25,'#e4b38b',w*1.19);
    translatePath(c,fill,-.5,-1.1,'#ffe5be',w*.65);
    for(const a of s.marks)if(a.smooth<.9&&a.i%2===0){
     const f=a.i*2.68;
     egg(c,a.x+sin(f)*w*.28,a.y+cos(f)*w*.25,1.7,.84,'#b58b6a9e',f)
    }
   }
   const flat=s.tool===1?outline(s,a=>a.smooth>.6):base;
   path(c,flat,'#fff2ce',w*1.07);
   path(c,flat,'#c9a779',Math.min(5.7,w*.52));
   translatePath(c,flat,-.35,.61,'#80522c',2);
   if(s.tool===2){
    if(s.phase!=='win'){
     c.setLineDash([1,8]);translatePath(c,base,0,-.2,'#fff4bd',2.2);c.setLineDash([])
    }
    const p=outline(s,a=>a.gold>.43);metal(c,s,p)
   }
  }
 }
 c.restore()
}
function metal(c,s,p){
 const [,edge,base,liquid,bright]=inks[s.ink],w=clamp(s.L.width*.47,4.25,6.8);
 const gleam=ramp(c.createLinearGradient(-120,-100,120,100),[liquid,base,bright,liquid,base,liquid,bright,base,liquid]);
 translatePath(c,p,.36,1.2,'#6d411d89',w+1.9);
 path(c,p,edge,w+1.1);path(c,p,base,w);translatePath(c,p,-.18,-.36,gleam,w*.72);
 translatePath(c,p,-.76,-.81,bright+'eb',w*.163);
 for(let m of s.marks){
  if(m.gold>.43&&m.i%3===0){
   disk(c,m.x+1.6*cos(m.i),m.y+sin(m.i),.43+.31*abs(sin(m.i*.317)),bright);
   if(m.i%6===0)disk(c,m.x+4.56*cos(m.i),m.y+4.7*sin(m.i),.47,base)
  }
 }
}
function bake(s,pics,d=2,init=false,old=null){
 const v=tile(320*d,320*d),c=v.getContext('2d');
 c.scale(d,d);c.translate(160,160);
 if(init){
  disc(c,pics);disk(c,0,0,150,'#fff0');c.clip();crater(c,s)
 }else porcelain(c,s,pics,old);
 return v
}

function brush(c,tool,scale=1,theta=0,ink=0){
 c.save();c.scale(scale,scale);c.rotate(theta);c.lineJoin='round';c.lineCap='round';
 const wooden=ramp(c.createLinearGradient(-7,0,7,0),['#351b28','#a45431','#faa857','#913d26','#431a1f']);
 const brass=ramp(c.createLinearGradient(-7,0,7,0),['#875124','#ffd36a','#fff1b4','#d79e4e','#613821']);
 const steel=ramp(c.createLinearGradient(-13,0,13,0),['#9a8993','#e8f3f6','#ffeecc','#b2bace','#6b6478']);
 c.shadowColor='#19122c44';c.shadowBlur=5;c.shadowOffsetX=2;c.shadowOffsetY=3;
 if(tool===1){
  egg(c,0,0,32,24,'#352b30a0');
  egg(c,0,-2,29.8,22,'#707486');egg(c,0,-4,29,21,'#66687b');egg(c,0,-7,28.4,19.9,vgrad(c,-26,34,['#ece3c6','#d9bb92','#827467']));
  c.shadowBlur=c.shadowOffsetX=c.shadowOffsetY=0;
  egg(c,0,-8,25,16,'#f3dfb4');
  for(let i=-3;i<=3;i++)rect(c,-17,-9+i*3,34,1.18,.51,'#b4875e8a');
  rect(c,-14,-23,28,23,8,vgrad(c,-23,23,['#f4dc8d','#e7b26d','#7e4026']),'#854421');
  rect(c,-12,-22,24,16,7,vgrad(c,-23,18,['#ffc06f','#bd6336']));rect(c,-7,-20,14,2,1,'#fff1c1af')
 }else{
  const top=tool===2?-124:-99;
  rect(c,-5.1,top,10.2,-top-17,4,wooden,'#57301f');
  c.shadowBlur=c.shadowOffsetX=c.shadowOffsetY=0;
  rect(c,-5.6,top+4,11.2,5,2,brass);
  rect(c,-5.65,top+11,11.3,2,1,brass);
  rect(c,-5.8,-44,11.6,15,1.6,brass);
  rect(c,-6,-50,12,3,1,brass);
  if(tool===0){
   path(c,'M-5 -35L5 -35L5 -24Q17 -21 15 -14L12 3L-12 3L-15 -15Q-16 -21 -5 -24Z',steel);
   path(c,'M-14 -10Q-4 -14 3 -9Q10 -10 14 -6L12 3L-12 3Z','#e4ae7d');
   path(c,'M-12 -9Q-7 -12 -1 -9L7 -9','#fff5bf',2)
  }else if(tool===2){
   path(c,'M-6 -31Q-12 -17 0 2Q11 -16 6 -31Z',vgrad(c,-32,33,['#d4c295','#fff6cc','#c3914e','#824328']));
   path(c,'M-6 -13Q-3 -3 0 2Q5 -5 6 -15Z',inks[ink][2]);path(c,'M-3 -12L0 1',inks[ink][4],1.4)
  }else{
   path(c,'M-6 -36Q-25 -11 -28 0Q-3 10 28 0Q23 -13 6 -36Z',vgrad(c,-33,35,['#c88d57','#f7d9a7','#fff9db']));
   for(let j=-5;j<=5;j++)path(c,'M'+(j*1.6)+' -29L'+(j*4.5)+' 1','#985c3157',1.25);
   rect(c,-10,-34,20,6,2,brass)
  }
 }
 c.restore()
}
function follower(c,s,G) {
 const z=G.scale,t=s.time;
 c.save();c.translate(210,G.cy);c.scale(z,z);
 const a=s.held&&s.phase==='play';
 if(a&&hypot(s.x,s.y)<189){
  const {x,y}=s;c.translate(x,y);
  const r=Kintsugi.toolSize(s);
  if(s.tool!==1){ring(c,0,0,r,0,TAU,.89,'#ae6d35a6');ring(c,0,0,r+1,0,TAU,.65,'#fff6c8aa')}
  if(s.contact)glow(c,0,0,32,32,'#fff4989c');
  brush(c,s.tool,.86+sin(t*14)*.012,s.tool===1?.24+.16*sin(t*7):x>73?-.52:.59,s.ink)
 }else if((s.phase==='ready'||s.still>2.1||s.time-s.helpAt<3)&&s.phase!=='turn'&&s.phase!=='win'){
  const mark=s.marks.find(m=>m.done<.78)||s.marks.at(-1);
  const p=s.lines[mark.k];
  const u=s.phase==='ready'?(1-cos(t*2.4))*.5:0;
  const m=p[Math.min(mark.j+Math.floor(u*10),p.length-1)];
  const [x,y]=turn(s,m.x,m.y);
  c.translate(x,y);glow(c,0,0,24,24,'#ffd05799');
  ring(c,0,0,14+3*sin(5*t),0,TAU,2.5,'#965622a8');
  ring(c,0,0,13+3*sin(5*t),0,TAU,1.8,'#fff7cf');
  disk(c,0,0,3.8,'#fffceb');
  if(s.phase==='ready'){
   c.translate(0,-3+2*sin(t*4));
   brush(c,s.tool,.85,x>32?-.67:.83,s.ink)
  }else sparkle(c,0,0,8,'#fff7d7',t*.7)
 }
 c.restore()
}
function dust(c,s,G){
 const t=s.time;
 for(const m of s.confetti){
  const f=t-m.t;
  if(f<0||f>.82)continue;
  c.save();c.globalAlpha=clamp(1-f*1.25);
  const d=G.scale,x=210+(m.x+f*m.u)*d,y=G.cy+(m.y+f*m.v+17*f*f)*d;
  const color=m.tool===2?inks[s.ink][3]:m.tool===3?'#c3fff9':'#fff1ad';
  if(m.ix%3>1.7)sparkle(c,x,y,(1-f)*5,color,f*3);
  else disk(c,x,y,1.65-.86*f,color);c.restore()
 }
}
function stamp(c,x,y,r,label){
 c.save();c.translate(x,y);c.rotate(.057);c.scale(r/28,r/28);
 rect(c,-13,-25,26,50,4,'#a52c21','#ffc877',1.3);rect(c,-10.5,-22.5,21,45,3,null,'#ffda95b2',.8);
 text(c,label[0],0,-9,18.6,'#ffdeb0','banner');
 text(c,label[1],0,11,18.6,'#ffdeb0','banner');c.restore()
}
function heading(c,label,y,size,seal='金缮'){
 const x=194;size=Math.min(332/label.length,size);
 c.shadowBlur=13;c.shadowColor='#020d24eb';
 const g=vgrad(c,y-size*.5,size,['#ffefc6','#fffce0','#f5c069']);
 text(c,label,x,y,size,g,'banner',['#1a24405e',2]);c.shadowBlur=0;
 stamp(c,Math.min(391,x+label.length*size/2+24),y,size*.51,seal)
}
function orbit(c,s,G){
 const t=s.time,w=G.R,x=210,y=G.cy;
 c.save();c.globalCompositeOperation='screen';
 glow(c,x,y,w*1.43,w*1.43,'#ffde8980');glow(c,x,y,w*1.2,w*1.2,'#ffda5fb6');
 ring(c,x,y,w+12,PI*.09,PI*.64,.82,'#f9ce79aa');
 ring(c,x,y,w+12,PI*.71,PI*1.31,.82,'#f9ce79aa');
 ring(c,x,y,w+12,PI*1.41,PI*1.99,.82,'#f9ce79aa');
 for(let i=0;i<5;i++){
  const u=TAU*i/5+t*.078;
  sparkle(c,x+cos(u)*(w+12),y+sin(u)*(w+12),i?4.2:7.7,'#ffea96',u);
 }
 c.restore()
}
function spark(c,s,G){
 const t=s.time;
 for(let i=0;i<42;i++){
  const x=210+sin(3+i*3.72)*203+sin(.3*t+i)*6,y=(i*131+810-t*4)%(G.H*.91);
  c.save();c.globalAlpha=.54+.32*sin(i*7+t*1.72);
  if(i%5)disk(c,x,y,1.06,'#ffe297');
  else sparkle(c,x,y,3.2+1.21*cos(i+3*t),'#fff2ba',.67*t);
  c.restore()
 }
}
function panel(c,s,G){
 const {L,phase,tool,progress,time}=s;
 const y=G.title,ready=phase==='ready',win=phase==='win';
 const y0=G.cy-G.R;
 const label=ready&&s.level===1?'给月亮补个洞':L.name;
 const titleY=Math.min(y+10,y0-64);
 const h=G.short?41:49;
 if(win||ready){
  heading(c,label,titleY,win?h+4:h,win?'圆满':'金缮');
  const sub=win?L.verse:ready&&L.frost?'月面结了霜，先拂去白霜':ready&&abs(L.speed)>.08?'按下手指，让月亮转慢些':how[tool];
  text(c,sub,210,titleY+(G.short?34:42),Math.min(17.2,348/sub.length),cream,600,['#07193599',4]);
 }else{
  const head=(s.step+1)+' / '+s.modes.length+'    '+phases[tool]+'    '+Math.floor(progress*100)+'%';
  const gap=G.short?33:41;
  text(c,head,210,titleY-7,G.short?21:23,pale,800,['#06142cab',3.3]);
  const ty=titleY+gap-12;
  const msg=phase==='turn'?(tool===2?'金线合拢了':'换下一件工具'):s.still>2.6?'顺着闪光处继续':how[tool];
  text(c,msg,210,ty,16,cream,600,['#12254199',3])
 }
 if(win)return;
 const arc=G.R+7;
 ring(c,210,G.cy,arc,-PI*.5,PI*1.5,1.25,'#9eacbb5c');
 if(progress>.001){
  ring(c,210,G.cy,arc,-PI*.5,progress*TAU-PI*.5,3.2,'#fdcb67');
  const a=progress*TAU-PI*.5;sparkle(c,210+arc*cos(a),G.cy+arc*sin(a),8,'#fffadc',0)
 }
 const mid=Math.max(G.cy+G.R+43,G.caption);
 if(ready){
  const cap=tool===3?'轻扫月面，拂去白霜':'按住缺口，滑动修补';
  rect(c,93,mid-20,234,41,23,'#071832de','#e2bd6fba',1.2);
  text(c,cap,210,mid+1,17,cream,700);
  for(let d of [-1,1])sparkle(c,210+d*100,mid,5.5,gold,.24)
 }
 const num=s.modes.length,wide=num===4?85:108;
 const ty=G.lower+11;
 rect(c,17,ty-47,386,101,24,'#061831cf','#e9bf715c',1.1);
 for(let i=0;i<num;i++){
  const x=210+wide*(i-(num-1)/2),a=s.modes[i],hot=a===tool;
  c.save();
  if(hot){
   glow(c,x,ty-6,52,52,'#e59f5c50');
   ring(c,x,ty-8,28,0,TAU,1.15,'#ffcb72');ring(c,x,ty-8,24.6,0,TAU,.86,'#ffce8639')
  }else c.globalAlpha=.79;
  c.save();c.translate(x-(a===1?0:10),ty+(a===1?-6:6));
  brush(c,a,a===1?.67:a===2?.33:.4,a===1?-.26:.58,s.ink);
  c.restore();text(c,phases[a],x,ty+33,15.3,hot?cream:'#e1dabf',600);
  if(i<s.step){disk(c,x+20,ty-23,8,'#ffd782');c.translate(x+20,ty-23);path(c,'M-3 0L-1 3L4 -3',blue,1.8)}
  c.restore();
  if(i<num-1){
   c.save();c.translate(x+wide/2,ty-7);path(c,'M-3 -5L3 0L-3 5','#f4cf917b',1.5);c.restore()
  }
 }
 if(!ready){
  const label=tool===2?'点这里换金色':s.assist?'已放宽笔触':'找不到缺口？';
  const width=tool===2?192:151;
  rect(c,210-width/2,mid-18,width,36,18,'#06182cdb','#f4d38b95');
  if(tool===2){
   disk(c,210-width/2+23,mid,7,inks[s.ink][3]);text(c,inks[s.ink][0]+' · 换色',224,mid+1,15.7,cream)
  }else text(c,label,210,mid+1,15.5,cream)
 }
}

function card(pics,s){
 const w=1080,h=1620,d=w/420,H=h/d;
 const a=tile(w,h),c=a.getContext('2d',{alpha:false});c.scale(d,d);c.lineJoin='round';c.lineCap='round';
 sky(c,pics,s.sky,H);
 const y=217,r=112;
 glow(c,210,y,r*1.5,r*1.5,'#ffd78396');glow(c,210,y,r*1.21,r*1.21,'#ffdb97ed');
 ring(c,210,y,r+10,.34,5.55,.57,'#ffe79ca9');
 for(let i=0;i<7;i++){
  const a=(i+.37)*.931;
  sparkle(c,210+(r+10)*cos(a),y+(r+10)*sin(a),i%3?2.6:4.5,cream,a)
 }
 c.save();c.translate(210,y);c.scale(r/150,r/150);
 disc(c,pics);metal(c,s,outline(s));c.restore();
 heading(c,s.L.name,55,32.5,'月出');
 c.fillStyle=vgrad(c,H-135,135,['#07142700','#071023b9']);c.fillRect(0,H-135,420,135);
 rect(c,10,10,400,H-20,1,null,'#ffe2a888',.74);
 text(c,s.L.verse,210,H-47,Math.min(20,343/s.L.verse.length),cream,'banner',['#07152a66',1.5]);
 for(let i=0;i<3;i++)sparkle(c,188+i*22,H-81,i===1?4.2:2.5,gold,0);
 return a
}
function create(pics){
 let cacheG,cacheSky=-1,cacheVersion=-1,cacheMarks,bg,moon,base,k,last=-1;
 function render(c,s,G){
  if(!bg||G!==cacheG||cacheSky!==s.sky){
   cacheSky=s.sky;cacheG=G;bg=backdrop(pics,G,s.sky)
  }
  const d=G.dpr<=1?1.65:2.12;
  if(!moon||cacheMarks!==s.marks||k!==d){
   cacheMarks=s.marks;k=d;cacheVersion=-1;base=bake(s,pics,d,true)
  }
  if(s.version!==cacheVersion){
   cacheVersion=s.version;moon=bake(s,pics,d,false,s.tool===3||s.tool===0?base:null)
  }
  c.save();c.lineCap='round';c.lineJoin='round';c.drawImage(bg,0,0,420,G.H);
  spark(c,s,G);orbit(c,s,G);
  c.save();c.translate(210,G.cy);c.scale(G.scale,G.scale);c.rotate(s.spin);
  c.drawImage(moon,-160,-160,320,320);
  if(s.phase==='win'||s.tool===2){
   for(let i=0;i<4;i++){
    const idx=(Math.round(46*s.time)+Math.round(s.marks.length*.23*i))%s.marks.length,a=s.marks[idx];
    if(a.gold>.6)sparkle(c,a.x,a.y,5.5+2.3*sin(i+s.time*5),inks[s.ink][4],s.time)
   }
  }
  c.restore();
  panel(c,s,G);follower(c,s,G);dust(c,s,G);c.restore()
 }
 return {render,card:s=>card(pics,s)}
}
root.MoonPaint={layout,create,card}
})(globalThis);
