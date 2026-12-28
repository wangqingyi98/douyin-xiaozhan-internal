/* Clear stock. A gravity-wave solver supplies normals to a refracted broth
   layer. Butterfat beads and thin reflected caustics advect in the exact same
   velocity field as the chives. Long noodle tips use constrained particles. */
(function(root){
'use strict';
const {sin,cos,min,max,hypot,abs,PI,sqrt,exp,floor}=Math;
const {R,clamp,smooth}=NoodleGame;
const tau=2*PI,scale=.316;
function layer(w,h=w){const el=document.createElement('canvas');el.width=w;el.height=h;return el}
function disk(c,x,y,r,fill){c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=fill;c.fill()}
function arc(c,x,y,r,a,b,color,w){c.beginPath();c.arc(x,y,r,a,b);c.lineWidth=w;c.strokeStyle=color;c.stroke()}
function line(c,x,y,u,v,color,w){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=color;c.lineWidth=w;c.stroke()}
function tint(g,...stops){stops.forEach((v,i)=>g.addColorStop(i/(stops.length-1),v));return g}
function glow(color){
 const cv=layer(112),c=cv.getContext('2d');
 disk(c,56,56,56,tint(c.createRadialGradient(56,56,0,56,56,56),color+'ff',color+'bc',color+'52',color+'08',color+'00'));
 return cv
}
function light(c,tex,x,y,w,h,opacity=1){
 const prior=c.globalAlpha;c.globalAlpha=prior*opacity;c.drawImage(tex,x-w/2,y-h/2,w,h);c.globalAlpha=prior
}
function random(k){return ()=>((k=(Math.imul(1664525,k)+1013904223)|0)>>>0)/4294967296}
function bowl(c,img){c.drawImage(img,-615*scale,-626*scale,1254*scale,1254*scale)}
function water(image){
 const n=146,w=n-1,point=w/(2*R),size=n*n,src=layer(n),overlay=layer(n);
 const base=src.getContext('2d'),g=overlay.getContext('2d'),out=g.createImageData(n,n),dst=out.data;
 base.translate(n/2,n/2);base.scale(point,point);bowl(base,image);
 const tex=base.getImageData(0,0,n,n).data;
 const field=()=>new Float32Array(size);
 let pos=field(),prev=field(),buf=field(),accum=0,clock=0;
 const rows=[],glass=field();
 for(let y=1;y<w;y++){
  const span=sqrt(max(0,(w/2)**2-(y-w/2)**2)),a=max(1,floor(w/2-span)),b=min(w,n-a);
  rows.push([a+y*n,b+y*n,y]);
  for(let x=a;x<b;x++){
   const egg=clamp((hypot(x-39,(y-37)*.91)-19)/10),meat=clamp((hypot(x-107,(y-32)*1.37)-20)/10);
   glass[y*n+x]=(.42+.58*min(egg,meat))*clamp((w/2-hypot(x-w*.5,y-w*.5))/4);
  }
 }
 function pulse(x,y,z,r=2.25){
  x=x*point+w*.5;y=y*point+w*.5;
  const half=Math.ceil(r);
  for(let j=max(1,(y|0)-half);j<=min(w-1,(y|0)+half);j++)for(let i=max(1,(x|0)-half);i<=min(w-1,(x|0)+half);i++){
   const t=max(0,1-((i-x)**2+(j-y)**2)/(r*r));
   pos[i+n*j]+=z*t*t
  }
 }
 function update(dt,s){
  accum+=dt;clock+=dt;
  if(abs(s.pan.v)>50)pulse(-Math.sign(s.pan.v)*147,27*sin(clock*9),s.pan.v*.00081,8.5);
  while(accum>=1/60){
   for(let k=0;k<rows.length;k++){
    const row=rows[k];
    for(let i=row[0];i<row[1];i++){
     const lap=pos[i-n]+pos[i+n]+pos[i-1]+pos[i+1]-4*pos[i];
     buf[i]=1.916*pos[i]-.922*prev[i]+.391*lap
    }
   }
   const t=prev;prev=pos;pos=buf;buf=t;accum-=1/60
  }
  const u=sin(clock*1.63)*.052,v=cos(clock*1.91)*.061;
  for(let k=0;k<rows.length;k++){
   const row=rows[k],y=row[2],ym=y*n,slant=sin(y*.294+clock*2.63)*.011+u*.17;
   for(let i=row[0];i<row[1];i++){
    const x=i-ym,j=i*4;
    const dx=pos[i-1]-pos[i+1]+slant,dy=pos[i-n]-pos[i+n]+v*.17;
    const steep=abs(dx)+abs(dy),a=min(.65,steep*1.63)*glass[i];
    if(a<.028){dst[j+3]=0;continue}
    const xx=clamp(x+dx*3.9,.1,w-.1),yy=clamp(y+dy*3.9,.1,w-.1);
    const tx=xx|0,ty=yy|0,o=4*(ty*n+tx),p=o+4*n,fx=xx-tx,fy=yy-ty;
    const glint=pow4(max(0,1-abs(dx+dy-.2)*3.38-abs(dx-dy)*.81))*184+(dx+dy)*38;
    for(let ch=0;ch<3;ch++){
     const l=tex[o+ch]+(tex[o+4+ch]-tex[o+ch])*fx;
     const r=tex[p+ch]+(tex[p+4+ch]-tex[p+ch])*fx;
     dst[j+ch]=l+(r-l)*fy+glint
    }
    dst[j+3]=a*255
   }
  }
  g.putImageData(out,0,0)
 }
 function reset(){pos.fill(0);prev.fill(0);buf.fill(0);accum=clock=0}
 return {pulse,update,reset,overlay}
}
function pow4(a){return a*a*a*a}
function create(service,img){
 const s=service.s,wave=water(img),foam=glow('#ffffff'),gold=glow('#ffffc1');
 let oils=[],steam=[],strands=[],rings=[],rand,lastDrop=0,flow={};
 function reset(){
  wave.reset();rand=random(1453+s.level);lastDrop=0;rings=[];
  oils=Array.from({length:118},(_,i)=>{
   const a=rand()*tau,r=i<18?153+rand()*14:sqrt(rand())*164;
   return {x:r*cos(a),y:r*sin(a),r:.6+rand()**2*3.99,angle:rand()*tau,rate:.49+rand()*.57}
  });
  steam=Array.from({length:13},()=>({x:rand()*262-131,y:rand()*153-91,v:.21+rand()*.18,p:rand(),w:57+rand()*58}));
  strands=Array.from({length:5},(_,i)=>{
   const x=[-149,-96,-148,56,136][i],y=[-26,84,36,126,18][i];
   return Array.from({length:12},(_,n)=>({x:x+(i>2?-1:1)*n*6.1,y:y+6*sin(n*.36),vx:0,vy:0}))
  })
 }
 function impulse(x,y,z,w=3.8){
  wave.pulse(x,y,z,w);if(rings.length<20)rings.push({x,y,t:0,z,angle:rand()*tau})
 }
 function droplets(c,dt){
  const t=s.time;
  for(const q of oils){
   service.flow(q.x,q.y,flow);
   q.x+=flow.x*dt*q.rate;q.y+=flow.y*dt*q.rate;
   const k=min(1,165/max(1,hypot(q.x,q.y)));q.x*=k;q.y*=k;
   const r=q.r*(1+.057*sin(t*4+q.angle));
   disk(c,q.x,q.y,r,'#d8951036');
   if(r>1.57){
    arc(c,q.x,q.y,r,-2.87,-1.22,'#fffbe9ae',.59);
    arc(c,q.x,q.y,r,.18,1.76,'#944a0848',.48)
   }
   if(r>3.4){
    disk(c,q.x-.41*r,q.y-.51*r,.61,'#fffef1d9');
    disk(c,q.x+r*1.39*cos(q.angle+t*.71),q.y+r*1.39*sin(q.angle+t*.71),r*.28,'#ffd77a87')
   }
  }
 }
 function noodles(c,dt){
  const t=s.time;
  for(const points of strands){
   for(let j=1;j<points.length;j++){
    const a=points[j-1],b=points[j];
    service.flow(b.x,b.y,flow);
    const gain=1-exp(-dt*5.2);
    b.vx+=(flow.x*.54-b.vx)*gain;b.vy+=(flow.y*.54-b.vy)*gain;
    b.x+=b.vx*dt;b.y+=b.vy*dt;
    const dx=b.x-a.x,dy=b.y-a.y,d=max(.01,hypot(dx,dy));
    b.x=a.x+dx*(6.3/d);b.y=a.y+dy*(6.3/d);
    b.y+=dt*sin(j*.64+t*2.83)*3.8
   }
   c.beginPath();c.moveTo(points[0].x,points[0].y);
   for(let j=1;j<points.length-1;j++){
    const a=points[j],b=points[j+1];
    c.quadraticCurveTo(a.x,a.y,(a.x+b.x)*.5,(a.y+b.y)*.5)
   }
   c.strokeStyle='#99521351';c.lineWidth=4.8;c.stroke();
   c.strokeStyle='#ffcd64ac';c.lineWidth=3.81;c.stroke();
   c.strokeStyle='#fff5ba6b';c.lineWidth=.83;c.stroke()
  }
 }
 function draw(c,dt){
  dt=clamp(dt,0,.08);bowl(c,img);
  if(s.time-lastDrop>.164){
   const angle=rand()*tau,r=rand()*149;
   wave.pulse(r*cos(angle),r*sin(angle),.34+rand()*.44,2.7);lastDrop=s.time
  }
  if(s.move?.kind==='pick'&&s.move.f){
   const m=s.move;
   if(hypot(m.vx,m.vy)>61&&s.time-m.updated<.052)wave.pulse(m.x-s.pan.x,m.y,.29,3.35)
  }
  wave.update(dt,s);
  c.save();c.beginPath();c.arc(0,0,R-1.8,0,tau);c.clip();
  noodles(c,dt);
  c.drawImage(wave.overlay,-R,-R,R*2,R*2);
  droplets(c,dt);
  for(let i=rings.length-1;i>=0;i--){
   const q=rings[i],u=q.t/.68;q.t+=dt;
   if(u>=1){rings.splice(i,1);continue}
   const r=(9+46*u)*(q.z*.65+.45);
   c.globalAlpha=(1-u)**1.7;
   arc(c,q.x,q.y,r,0,tau,'#a8530566',1.42);
   arc(c,q.x,q.y-.5,r,q.angle,q.angle+3.7,'#ffffdadd',1.35);
   arc(c,q.x,q.y+.5,r*.71,q.angle+1.8,q.angle+5.2,'#ffef98a2',.83)
  }
  c.globalAlpha=1;
  const g=c.createRadialGradient(0,0,148,0,0,R);
  g.addColorStop(0,'#62300700');g.addColorStop(1,'#7b3c073c');
  disk(c,0,0,R,g);
  light(c,gold,-89+sin(s.time)*11,-96,71,50,.09);
  c.restore()
 }
 function vapor(c){
  const t=s.time;
  for(const a of steam){
   const p=(a.p+t*a.v)%1,x=a.x+sin(p*4.53+t*.93)*27,y=a.y-p*119,w=a.w*(.51+.74*p);
   light(c,foam,x,y,w,w*1.45,.103*sin(p*PI));light(c,foam,x-13*sin(t*1.21+p*8),y-8,w*.43,w*1.08,.061*sin(p*PI))
  }
 }
 reset();
 return {reset,draw,vapor,impulse}
}
root.NoodleSoup={create,bowl,layer,disk,arc,line,light,tint,glow}
})(globalThis);
