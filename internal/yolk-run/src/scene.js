(function(root){
'use strict';
const {sin,cos,PI,max,min,hypot}=Math,TAU=PI*2;
const {clamp,smooth}=root.YolkGame;
const frac=x=>x-Math.floor(x);
const random=i=>frac(sin(i*26.073+311.273)*5191.13799);
function ellipse(c,x,y,w,h,color,r=0){
 c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,r,0,TAU);c.fill()
}
function halo(c,x,y,r,a,b='rgba(0,0,0,0)'){
 const k=c.createRadialGradient(x,y,.01,x,y,r);
 k.addColorStop(0,a);k.addColorStop(1,b);return k
}
function sparkle(c,x,y,r,color){
 c.beginPath();c.moveTo(x,y-r);c.quadraticCurveTo(x+.09*r,y-.18*r,x+r*.8,y);
 c.quadraticCurveTo(x+.11*r,y+.11*r,x,y+r);
 c.quadraticCurveTo(x-.083*r,y+.11*r,x-.8*r,y);
 c.quadraticCurveTo(x-.081*r,y-.12*r,x,y-r);c.fillStyle=color;c.fill()
}
function panPath(c,x,y,w,h,r){
 c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);
 c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()
}
function line(c,color,width,x,y,dx,dy,tx,ty){
 c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);
 if(tx!=null)c.quadraticCurveTo(dx,dy,tx,ty);else c.lineTo(dx,dy);c.stroke()
}
function face(c,s,r){
 const p=s.p,t=s.t,sc=r/39;
 const burn=s.phase==='fry'||s.phase==='lose';
 const happy=s.phase==='win'||s.t-s.collectAt<.43;
 const strain=s.hot||s.flash>.04||s.shove>.01;
 const flying=p.z>10;
 const blink=(t+.36)%3.91<.122;
 const anxious=s.heat>.41||s.remaining<4.2||hypot(p.vx,p.vy)>196;
 const dark='#451909',deep='#341508';
 c.save();c.scale(sc,sc);c.lineCap='round';
 c.translate(p.leanX*15,p.leanY*13+2);
 c.rotate(clamp(p.vx*.00061+p.leanX*.36,-.16,.16));
 for(const side of [-1,1]){
  const x=side*12.4;
  c.save();c.translate(x,0);
  if(burn){
   line(c,deep,3.1,-4,-5,4,2);line(c,deep,3.1,4,-5,-4,2)
  }else if(strain){
   line(c,deep,2.9,4.2*side,-5.1,-3.5*side,-1.3);
   line(c,deep,2.9,-3.5*side,-1.3,4.2*side,2.6)
  }else if(happy||blink)line(c,deep,3,-4.6,1,0,happy?-8:3,4.6,1);
  else {
   const ey=flying?6.2:5.15;
   ellipse(c,0,-1,3.91,ey,deep);
   ellipse(c,-.93,-3.33,1.45,1.62,'#fff5e6');
   ellipse(c,1.6,.54,.67,.63,'#fee9bc')
  }
  if(!happy&&!burn&&!strain)
   line(c,dark,2.25,-side*3.8,-13.1-anxious*1.1,side*.5,-12.6,side*4.3,-10.2);
  const glow=halo(c,side*7.3,6,9.6,'rgba(255,81,38,.88)','rgba(255,88,10,0)');
  ellipse(c,side*7.3,6,11,6.1,glow);
  c.restore()
 }
 if(burn||strain||flying||happy){
  const a=happy?6.35:strain?5.74:4,b=happy?5.6:7.8;
  ellipse(c,0,8,a,b,deep);
  c.save();c.beginPath();c.ellipse(0,8,a,b,0,0,TAU);c.clip();
  ellipse(c,0,9+b*.77,a*.83,3.3,'#ff8980');c.restore()
 }else if(anxious)ellipse(c,0,8,3.35,4.8,deep);
 else {
  line(c,dark,2.65,-5,9,-2.2,5,-.3,7.8);
  line(c,dark,2.65,-.3,7.8,1.6,5.5,5,9)
 }
 if((!happy&&!flying&&(!burn&&(s.heat>.35||s.phase==='ready'||strain)))){
  c.translate(24,-10+2*sin(t*4));c.rotate(.22);
  c.beginPath();c.moveTo(0,-8);
  c.bezierCurveTo(-2,-3,-7,2,-2,5);c.bezierCurveTo(6,8,5,-1,0,-8);
  c.fillStyle='#c6f2ff';c.fill();c.strokeStyle='#63879b';c.lineWidth=.97;c.stroke();
  ellipse(c,-1,2,1,1.7,'#fff')
 }
 c.restore()
}
function create(canvas,img,rate){
 const c=canvas.getContext('2d',{alpha:false,desynchronized:false});
 const atlas=img.kitchen;
 const backdrop=document.createElement('canvas'),dc=backdrop.getContext('2d');
 let surface;
 try{surface=root.YolkSurface.create(img.silk,rate)}
 catch(error){console.warn('蛋白材质将使用画布绘制。',error)}
 let H=860,C=445,dpr=rate;
 const puffs=[],drop=[];
 function resize(h,y,res){
  H=h;C=y;dpr=res;
  canvas.width=Math.round(420*dpr);canvas.height=Math.round(H*dpr);
  backdrop.width=Math.ceil(432*dpr);backdrop.height=Math.ceil((H+16)*dpr);
  dc.setTransform(dpr,0,0,dpr,0,0);
  dc.imageSmoothingQuality='high';
  const m=428/941,top=C-472*m+8,bottom=C+468*m+8;
  dc.drawImage(img.pan,0,0,941,301,2,0,428,top+.77);
  dc.drawImage(img.pan,0,300,941,940,2,top,428,940*m);
  dc.drawImage(img.pan,0,1239,941,433,2,bottom-.72,428,H+18-bottom);
  // Mirror a sliver of tile beyond the two long edges for camera travel.
  dc.drawImage(img.pan,0,0,4,1672,0,0,2.1,H+17);
  dc.drawImage(img.pan,937,0,4,1672,429.8,0,2.2,H+17)
 }
 function event(key,strength,x,y,t){
  if(key==='start'){drop.length=puffs.length=0;return}
  const green=key==='chive';
  const bright=key==='hit'||key==='crisp'||key==='wall'||key==='land';
  if(green||bright||key==='win'){
   const n=green?18:key==='win'?42:7;
   for(let i=0;i<n;i++){
    const a=i*2.403,u=73+random(i+37)*143;
    const v=key==='win'?1.53:1;
    drop.push({x,y,t,vx:u*cos(a)*v,vy:u*sin(a)*v-29,color:green?['#fff9ca','#b8f120','#6db71a'][i%3]:['#ffb921','#ffe4a9','#fff7cb'][i%3],
      life:(.36+.35*random(i+32))*v,size:(green?4.33:3.5)*(.35+.65*random(i+71)),spark:!(i%3)})
   }
   if(drop.length>150)drop.splice(0,drop.length-150)
  }
 }
 function reset(){puffs.length=drop.length=0}
 function tracks(s){
  const t=s.t;
  for(let i=0;i<37;i++){
   const x=(random(3+i*3)-.5)*314,y=(random(17+i*8)-.5)*321;
   const r=.87+random(4+i)*2.1;
   const u=Math.pow(.5+.5*sin(t*(1.1+random(8+i)*2)+i*31.),5);
   ellipse(c,x+s.tx*r,y+s.ty*r,r*1.35,r,'rgba(26,11,1,.62)',i);
   ellipse(c,x+s.tx*r-r*.49,y+s.ty*r-r*.19,r*.49,r*.33,'rgba(255,248,222,'+(.31+.52*u)+')',i*.76)
  }
 }
 function garnish(s){
  for(let i=0;i<s.marks.length;i++){
   const m=s.marks[i],t=s.t;
   if(m.collected)continue;
   const q=t*3.6+2.16*i,r=21.2+sin(q)*.69;
   c.save();c.translate(m.x,m.y);c.rotate(.16*cos(q*.76)+m.a);
   ellipse(c,0,0,33,33,halo(c,0,0,33,'#eeff7960','#d8fb4000'));
   c.beginPath();c.arc(0,0,r+3.4,0,TAU);c.strokeStyle='rgba(253,255,178,'+(.48+.24*sin(q))+')';
   c.lineWidth=1.34;c.stroke();
   c.shadowColor='#1c2107c7';c.shadowOffsetY=3.1*dpr;c.shadowOffsetX=1.3*dpr;c.shadowBlur=3*dpr;
   c.drawImage(atlas,[25,437,854][i%3],842,373,386,-r,-r,r*2,r*2);
   c.restore();const a=t*1.55+m.a;
   const x=m.x+cos(a)*(r+.8),y=m.y+sin(a)*(r+.8);
   c.save();c.shadowColor='#bb9a0d';c.shadowBlur=3*dpr;
   sparkle(c,x,y,6.24+1.8*cos(q),'#fffec4');
   sparkle(c,m.x+cos(a+1.14)*r,m.y+sin(a+1.14)*r,2.93,'#fff');c.restore()
  }
 }
 function surfaceDetails(s){
  const g=s.g,p=s.p,t=s.t;
  // Pinprick steam blisters grow, burst and leave a small droplet ring.
  for(let i=0;i<82;i++){
   const j=(23*i)%52,a=TAU*j/52+.024*sin(t+i*37);
   const life=frac(t*(.49+random(i+17)*.41)+random(i*107));
   const reach=g.profile[j]*(.61+.41*random(i*11));
   const x=g.x+reach*cos(a),y=g.y+reach*sin(a);
   if(Math.abs(x)>163||Math.abs(y)>164)continue;
   const r=(.7+3.3*random(i+99)**2)*smooth(life*2.2);
   if(r<.3)continue;
   if(life<.83){
    ellipse(c,x+.57,y+.82,r,r*.98,'#a7844051');
    ellipse(c,x,y,r,r*.91,'#ffffefc2');
    ellipse(c,x-.24*r,y-.41*r,r*.58,r*.23,'#fff',-.48)
   }else{
    c.globalAlpha=(1-life)*4;
    c.strokeStyle='#fff';c.lineWidth=.81;c.beginPath();c.arc(x,y,r*(1+(life-.83)*8),0,TAU);c.stroke();c.globalAlpha=1
   }
  }
  for(let i=0;i<19;i++){
   const a=i*4.129+s.t*.015,r=g.profile[(i*34)%52]*(.48+.38*random(i));
   const x=g.x+r*cos(a),y=g.y+r*sin(a);
   if(Math.abs(x)>159||Math.abs(y)>159)continue;
   ellipse(c,x,y,.4+.97*random(i+87),.42+.35*random(i*43),'#643519aa',i*.83)
  }
  const strength=s.bumpPower+s.land;
  if(strength>.047){
   c.globalAlpha=strength*.61;c.lineWidth=2;c.strokeStyle='#fff';
   c.beginPath();c.ellipse(p.x,p.y,89-strength*45,75-strength*32,0,0,TAU);c.stroke();c.globalAlpha=1
  }
 }
 function warning(s,u){
  if(u.warn<=0)return;
  const d=u.reach;
  c.save();c.translate(u.x,u.y);c.rotate(u.angle+PI);c.globalAlpha=u.warn*(.76+.21*sin(22*s.t));
  c.beginPath();c.rect(0,-36,d,72);c.clip();
  c.fillStyle='rgba(244,83,12,.19)';c.fillRect(0,-36,d,72);
  for(let x=-106+(s.clock*65)%32;x<d;x+=32)line(c,'#ff83264d',11,x,-41,x+64,41);
  for(const k of [-1,1])line(c,'#f09624',2.5,0,k*35,d,k*35);
  for(let i=0;i<3;i++){
    const x=36+i*15;line(c,'#fff2d7',4,x,-13,x+11,0);line(c,'#fff2d7',4,x+11,0,x,13)
  }
  c.restore()
 }
 function tools(s,high){
  for(const u of s.tools){
   if(!u.active)continue;
   c.save();c.translate(u.x,u.y);c.rotate(u.angle);
   c.shadowColor='#1207008f';c.shadowOffsetX=4*dpr;c.shadowOffsetY=8*dpr;c.shadowBlur=10*dpr;
   c.drawImage(atlas,8,87,604,340,-3.4,-39.1,138.6,78.1);
   c.shadowOffsetY=10*dpr;c.drawImage(atlas,611,87,635,340,134.9,-39.1,270,78.1);
   c.shadowColor='transparent';
   line(c,'#ffffffb3',1.45,1,-31,1,30);
   c.restore()
  }
 }
 function strips(s){
  for(const b of s.strips){
   c.save();c.translate(b.x,b.y);c.rotate(b.angle);
   c.shadowColor='#461906aa';c.shadowOffsetX=2*dpr;c.shadowOffsetY=4*dpr;c.shadowBlur=5*dpr;
   c.drawImage(atlas,12,515,1235,245,-b.length*.508,-b.r*1.25,b.length*1.016,b.r*2.52);
   c.restore()
  }
 }
 function flare(s){
  if(s.heat<.04&&!s.danger)return;
  const q=clamp(s.heat+.12*sin(11*s.t)+.13);
  c.save();c.globalAlpha=.17+.8*q;
  panPath(c,-168,-171,336,342,36);c.strokeStyle='#ff5710';c.lineWidth=2.2+q*5;
  c.shadowColor='#ff4700';c.shadowBlur=23*dpr;c.stroke();c.restore()
 }
 function smoke(s){
  const p=s.p,g=s.g;
  for(let i=0;i<9;i++){
   const q=frac(s.t*(.361+.12*random(i+2))+random(i));
   const a=i*1.64,t=s.t*1.8;
   const x=g.x+g.profile[i*4]*cos(a)*.83+q*10*cos(t+a),y=g.y+g.profile[i*4]*sin(a)*.9-q*61;
   c.globalAlpha=(.041+s.heat*.092)*sin(q*PI);
   const r=16+28*q;
   ellipse(c,x,y,r,r,halo(c,x,y,r,'#fffcdd','#fffcec00'))
  }
  c.globalAlpha=1;
  for(let i=drop.length-1;i>=0;i--){
   const d=drop[i],t=s.t-d.t;
   if(t<0||t>=d.life){drop.splice(i,1);continue}
   const x=d.x+d.vx*t,y=d.y+d.vy*t+186*t*t;
   c.globalAlpha=min(1,2.3*(1-t/d.life));
   if(d.spark)sparkle(c,x,y,d.size*1.8,d.color);
   else ellipse(c,x,y,d.size,d.size*.65,d.color,t*24+i);
  }
  c.globalAlpha=1
 }
 function frame(s){
  const p=s.p,h=p.z/45;
  const cx=208+2.6*s.tx+.026*s.wx;
  const cy=C+2*s.ty-s.lift*5+2.2*s.land;
  const angle=s.tx*.0078;
  const r=39.8*(1+.009*sin(s.t*3.6)+.076*h+.063*s.land);
  c.setTransform(dpr,0,0,dpr,0,0);
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='medium';
  c.save();c.translate(cx,cy);c.rotate(angle);c.lineCap='round';
  c.drawImage(backdrop,-214,-C-8,backdrop.width/dpr,backdrop.height/dpr);
  tracks(s);
  c.save();panPath(c,-166,-169,332,338,36);c.clip();
  const shaded=surface&&surface.frame(s,r);
  if(shaded)surface.white(c);else root.YolkSurface.fallbackWhite(c,s.g,img.silk);
  surfaceDetails(s);strips(s);
  for(const u of s.tools)warning(s,u);
  garnish(s);
  c.restore();
  flare(s);
  c.save();c.translate(p.x+3+h*7,p.y+6+h*11);c.rotate(p.axis);
  c.scale(p.stretch,(1-.09*h)/p.stretch);
  const a=1-.54*h;c.globalAlpha=a;
  const shade=c.createRadialGradient(0,0,20,0,0,53+7*h);
  shade.addColorStop(0,'#793200c4');shade.addColorStop(.44,'#9c55018a');shade.addColorStop(1,'#a2590000');
  ellipse(c,0,0,61,61,shade);c.restore();
  if(p.z>16)tools(s,true);
  c.save();c.translate(p.x,p.y-p.z);
  if(shaded)surface.yolk(c);else root.YolkSurface.fallbackYolk(c,p,r);
  face(c,s,r);
  if(s.phase==='win'||s.t-s.collectAt<.42){
   sparkle(c,-31,-30,6.7+2*sin(s.t*21),'#fffdeb');sparkle(c,27,-33,4.7,'#fffbb8')
  }
  c.restore();
  if(p.z<=16)tools(s,false);
  smoke(s);c.restore();
  if(s.flash>.15){
   const grad=halo(c,210,C,289,'#ff3f0000','#ff3b0b4e');
   c.globalAlpha=clamp((s.flash-.15)/.23);c.fillStyle=grad;c.fillRect(0,0,420,H);c.globalAlpha=1
  }
 }
 return {frame,resize,event,reset,shaded:!!surface}
}
root.YolkScene={create};
})(globalThis);
