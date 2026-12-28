(function(root){
'use strict';
const {W,H,U,V,clamp,project}=root.ShiftSpace;
const {paintPoly}=root.ShiftActors;
const {cos,sin,max,min,PI,hypot}=Math,TAU=PI*2;
const cuts={morning:[485,1434],evening:[462,1460],glass:[459,1393]};
function disc(c,x,y,r,color){
 c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=color;c.fill()
}
function ellipse(c,x,y,w,h,color){
 c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);c.fillStyle=color;c.fill()
}
function round(c,x,y,w,h,r,k){
 c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);
 c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();c.fillStyle=k;c.fill()
}
function radial(c,x,y,r,a,b){
 const g=c.createRadialGradient(x,y,.01,x,y,r);g.addColorStop(0,a);g.addColorStop(1,b);return g
}
function arc(c,x,y,r,t,color,width){
 c.beginPath();c.arc(x,y,r,-PI/2,t*TAU-PI/2);
 c.strokeStyle=color;c.lineWidth=width;c.stroke()
}
function line(c,x,y,a,b,color,width){
 c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()
}
function glow(c,x,y,r,color){disc(c,x,y,r,radial(c,x,y,r,color,color.slice(0,7)+'00'))}
function poly(c,group){for(const h of group.shapes)paintPoly(c,h.poly)}
function create(canvas,img,dpr){
 const c=canvas.getContext('2d',{alpha:false});
 const bg=document.createElement('canvas'),back=bg.getContext('2d');
 const actors=root.ShiftActors.create(dpr);
 const shadows=document.createElement('canvas'),shade=shadows.getContext('2d');
 let h=890,y=209,k=dpr,key='',passKey=-1;
 function resize(height,top,ratio){
  h=height;y=top;k=ratio;
  canvas.width=bg.width=shadows.width=Math.ceil(k*W);
  canvas.height=bg.height=Math.ceil(k*h);shadows.height=Math.ceil(k*H);
  key='';passKey=-1
 }
 function backdrop(s){
  const id=s.L.day,im=img[id],[sy,by]=cuts[id];
  back.setTransform(k,0,0,k,0,0);back.imageSmoothingQuality='high';
  back.drawImage(im,0,0,941,sy+1,0,0,W,y+1);
  back.drawImage(im,0,sy,941,by-sy,0,y,W,H+.55);
  back.drawImage(im,0,by-1,941,1673-by,0,y+H-.36,W,h-y-H+2);
  const dark=back.createLinearGradient(0,0,0,y);
  dark.addColorStop(0,'#1e223b63');dark.addColorStop(.69,'#25203325');dark.addColorStop(1,'#16152a00');
  back.fillStyle=dark;back.fillRect(0,0,W,y);
  key=id
 }
 function lightmap(s){
  if(s.revision===passKey)return;
  passKey=s.revision;
  shade.setTransform(k,0,0,k,0,0);shade.clearRect(0,0,W,H);
  const night=s.L.day==='evening',many=s.passes.length>1;
  if(night){
   shade.fillStyle=s.lights.length?'#202a6247':'#15214d91';shade.fillRect(0,0,W,H)
  }
  for(const pass of s.passes){
   const l=pass.light;
   shade.save();
   if(l.beam){shade.beginPath();paintPoly(shade,l.beam.poly);shade.clip()}
   if(l.kind==='sun'){
    const x=s.angle*W;
    shade.fillStyle=radial(shade,x,-25,474,'#fff9cb47','#ffcf6000');
    shade.fillRect(0,0,W,H)
   }else if(l.kind==='lamp'){
    const x=l.id?391:29;
    shade.fillStyle=radial(shade,x,51,360+s.angle*235,l.color+'95',l.color+'13');
    shade.fillRect(0,0,W,H)
   }else if(l.kind==='car'){
    const g=shade.createLinearGradient(l.id?W:0,0,l.id?0:W,0);
    g.addColorStop(0,l.color+'ed');g.addColorStop(.2,l.color+'a1');g.addColorStop(1,l.color+'5d');
    shade.fillStyle=g;shade.fillRect(0,0,W,H)
   }else{
    const x=l.reflected?l.wall:l.at[0],y=l.at[1]*V;
    shade.fillStyle=radial(shade,x,y,621,l.color+'74',l.color+'0d');shade.fillRect(0,0,W,H)
   }
   // A single mask per light produces a union. Two silhouettes crossing
   // under the same light do not darken each other artificially.
   shade.beginPath();
   for(const q of pass.shadows)poly(shade,q.region);
   for(const q of pass.obstacles)poly(shade,q);
   shade.fillStyle=l.tint;
   shade.globalAlpha=night?(many?.62:.79):many?.55:.7;
   shade.shadowBlur=night?2.2*k:1.32*k;shade.shadowColor='#27192a8f';
   shade.fill();shade.restore()
  }
  for(const a of s.actors){
   const {x,y,k:r}=a.person;
   shade.save();shade.translate(x,y+1);shade.scale(1,.39);
   ellipse(shade,0,0,26*r,26*r,radial(shade,0,0,26*r,'#4224218a','#41202000'));
   shade.restore()
  }
  for(const a of s.props){
   const {x,y}=a.item;
   shade.save();shade.translate(x,y);shade.scale(1,.38);
   ellipse(shade,0,0,31,31,radial(shade,0,0,31,'#2b1a2595','#42212200'));
   shade.restore()
  }
 }
 function hardware(s){
  const L=s.L;
  if(L.light==='lamp'){
   for(let i=0;i<2;i++){
    const x=i?394:26,y=16,lit=s.mask&(1<<i),k=i?'#81e5ff':'#ffcf61';
    if(lit)glow(c,x,y,59,k+'af');
    round(c,x-4,-3,8,21,4,'#263c52');round(c,x-11,y-6,22,21,6,'#17374d');
    round(c,x-8,y-3,16,15,4,lit?'#fffeca':'#71808e');
    round(c,x-14,y-7,28,8,4,'#294359');
    if(lit)glow(c,x,y+5,24,k+'cc')
   }
  }
  if(L.light==='car'){
   for(const lamp of s.lights){
    const [x,y]=lamp.marker;
    c.save();c.translate(x,y);if(lamp.id)c.scale(-1,1);
    round(c,-24,-19,43,39,10,'#34253c55');round(c,-25,-21,43,38,10,lamp.id?'#4475b2':'#f6b841');
    round(c,-15,-18,17,31,6,'#173857');round(c,5,-16,10,28,5,lamp.id?'#5586bf':'#ffd461');
    for(const u of [-13,10]){
     glow(c,17,u,26,lamp.color+'bc');ellipse(c,16,u,3,5,'#fffad8')
    }
    c.restore()
   }
  }
  if(L.light==='mirror'){
   const x=L.side>0?398:22,lit=s.mask&2;
   c.save();c.translate(x,0);c.scale(L.side,1);
   round(c,-2,3,21,H-22,8,'#244358');round(c,.5,6,15.5,H-28,6,lit?'#75cde2':'#5d8088');
   c.save();c.clip();
   for(let j=0;j<10;j++){
    const y=61*j-34+31*s.angle;line(c,0,y+31,20,y,'#efffffaf',6);line(c,0,y+38,20,y+7,'#fffef978',1.9)
   }
   c.restore();
   if(lit){
    for(let j=0;j<3;j++){
     const y=(j+.5)*128-21+s.angle*54;
     glow(c,1,y,34,'#ceffffa2');line(c,0,y-5,-7,y,'#eeffff',2);line(c,-7,y,0,y+5,'#eeffff',2)
    }
   }
   c.restore()
  }
 }
 function marker(x,y,r,color){
  c.save();c.lineWidth=5;c.strokeStyle='#19264996';
  c.beginPath();c.arc(x,y,r,0,TAU);c.stroke();
  arc(c,x,y,r,1,color,3.1);c.restore()
 }
 function evidence(s){
  const L=s.L;
  if(s.goal){
   const [x,y]=s.goal;
   c.save();c.setLineDash([5,4]);arc(c,x,y,23,1,'#23304d9c',5.7);arc(c,x,y,23,1,'#ffffff',3.1);
   c.setLineDash([]);arc(c,x,y,24,clamp(s.goalTime/.37),'#64e7b7',5);
   if(s.goalTime>0)glow(c,x,y,21,'#a6ffd779');c.restore()
  }
  if(s.locked&&s.lockPoint&&s.phase==='play'){
   const [x,y]=s.lockPoint;marker(x,y,14+sin(s.time*3),'#ffef93');disc(c,x,y,3,'#ffd149')
  }
  if(s.flashes>0&&s.wrong>=0&&s.phase!=='review'){
   const a=s.actors[s.wrong],p=a.face;
   c.save();c.globalAlpha=min(1,s.flashes*1.6);
   marker(p[0],p[1],25*a.person.k,'#f2624f');
   for(const pass of s.passes){
    const q=pass.shadows[s.wrong];
    if(!root.ShiftLights.lit(pass.light,...q.head))continue;
    c.setLineDash([3,4]);
    line(c,...q.foot,...q.head,'#b03037',1.89)
   }
   c.restore()
  }
  if(s.phase==='win'||s.phase==='review'||s.phase==='lose'){
   const a=s.actors[L.target],who=a.face;
   const pass=s.answer||s.evidence[0]?.q;
   const k=s.phase==='win'?'#90ffac':'#fff078';
   marker(who[0],who[1],25*a.person.k,k);
   if(pass){
    c.save();c.setLineDash([4,4]);
    line(c,a.person.x,a.person.y,...pass.hip,k,2.1);line(c,...pass.hip,...pass.head,k,2.1);
    c.restore();marker(pass.head[0],pass.head[1],18,k)
   }
  }
 }
 function confetti(s){
  if(s.phase!=='win')return;
  const t=s.age,x=s.actors[s.L.target].person.x,y=s.actors[s.L.target].face[1];
  for(let i=0;i<37;i++){
   const a=i*2.4,u=(73+31*cos(i*8))*t,k=min(1,2-t);
   if(k<=0)return;
   c.save();c.globalAlpha=k;c.translate(x+u*cos(a),y+u*sin(a)-82*t+94*t*t);
   c.rotate(i+8*t);round(c,-2,-4,4,8,1,['#ff755c','#ffd059','#fffee8','#72caca'][i%4]);c.restore()
  }
 }
 function frame(s){
  if(key!==s.L.day)backdrop(s);
  c.setTransform(1,0,0,1,0,0);c.drawImage(bg,0,0);
  c.setTransform(k,0,0,k,0,k*y);
  c.save();c.lineJoin='round';c.lineCap='round';
  c.beginPath();c.rect(0,-1,W,H+1);c.clip();
  if(s.shake>.16)c.translate(2.25*sin(s.shake*66)*s.shake,0);
  lightmap(s);c.drawImage(shadows,0,0,W,H);
  hardware(s);actors.frame(c,s);evidence(s);confetti(s);c.restore()
 }
 return {resize,frame,hardware:!actors.lost()}
}
root.ShiftScene={create};
})(globalThis);
