/* The copper pot and the garnish are original still-life textures. The soup
   itself is live: back-trace the oil film in the physical current, integrate
   surface waves, then shade both from a moving light-space surface normal. */
(function(root){
'use strict';
const {sin,cos,hypot,min,max,abs,PI,exp,floor}=Math;
const {clamp,smooth,R,white,wall}=Hotpot;
const TAU=2*PI, side=R*2;
const cuts=[[36,35,369,374],[453,50,335,349],[833,132,403,173],
 [26,437,385,385],[426,432,394,394],[833,424,409,403],[31,845,380,379],[411,833,405,405],[870,861,323,358]];
function layer(w,h=w){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
function disk(c,x,y,r,color){
 c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()
}
function arc(c,x,y,r,from,to,color,width){
 c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.arc(x,y,r,from,to);c.stroke()
}
function grad(g,...colors){
 for(let i=0;i<colors.length;i++)g.addColorStop(i/(colors.length-1),colors[i]);return g
}
function light(color){
 const a=layer(96),c=a.getContext('2d');
 disk(c,48,48,48,grad(c.createRadialGradient(48,48,0,48,48,48),color+'ff',color+'ba',color+'52',color+'0e',color+'00'));
 return a
}
function bubble(cream){
 const a=layer(64),c=a.getContext('2d');
 disk(c,32,32,29,grad(c.createRadialGradient(31,32,1,32,32,29),
  cream?'#fff3c570':'#ff9a3018','#ffc66013',cream?'#b7601744':'#32030070',cream?'#d69a598c':'#4d0a00c9','#fff8d985'));
 c.lineCap='round';
 arc(c,32,32,24,3.17,4.96,'#fffeeeec',4.7);
 arc(c,32,32,22,.06,1.6,cream?'#fffde8':'#ffb25bcc',2.5);
 arc(c,32,32,21,3.57,4.25,'#fffefe8c',5.3);
 disk(c,24,20,4.5,'#fffdda');disk(c,34,16,1.7,'#ffffffeb');
 return a
}
function sprite(c,atlas,id,x,y,w,h=w,angle=0,alpha=1){
 const t=cuts[id];
 c.save();c.translate(x,y);if(angle)c.rotate(angle);c.globalAlpha*=alpha;
 c.drawImage(atlas,t[0],t[1],t[2],t[3],-w/2,-h/2,w,h);c.restore()
}
function flash(c,texture,x,y,w,h,alpha=1){
 const old=c.globalAlpha;c.globalAlpha=old*alpha;c.drawImage(texture,x-w/2,y-h/2,w,h);c.globalAlpha=old
}
function seed(k){let n=k|0;return ()=>((n=(Math.imul(1664525,n)+1013904223)|0)>>>0)/4294967296}
function surface(){
 const canvas=layer(144),N=canvas.width,W=N-1,count=N*N,dx=side/W,inv=1/dx;
 const ctx=canvas.getContext('2d'),img=ctx.createImageData(N,N),px=img.data;
 const field=()=>new Float32Array(count);
 let h=field(),old=field(),next=field(),oil=field(),adv=field(),vx=field(),vy=field(),seedOil=field(),milk=field(),sky=field();
 const rows=[],rnd=seed(13532);
 for(let y=1;y<W;y++){
  const yn=(y-W/2)/(W/2),w=Math.sqrt(1-yn*yn)*W/2;
  const start=max(1,floor(W/2-w)-2),end=min(W,Math.ceil(W/2+w)+2);
  rows.push([y,y*N+start,y*N+end]);
  for(let x=start;x<end;x++){
   const i=y*N+x;
   const a=sin(x*.122+y*.07+2.6*sin(y*.13))+cos(y*.168-x*.118+sin(x*.097)*2)+.5*sin(y*.45+x*.23)+.3*sin(x*.84-y*.35);
   seedOil[i]=a*.29+(rnd()-.5)*.29;
   sky[i]=.2+.8*exp(-.00035*((x-34)**2+(y-28)**2))
  }
 }
 let since=0,clock=0;
 function reset(L){
  since=.2;clock=0;h.fill(0);old.fill(0);next.fill(0);oil.set(seedOil);
  for(let y=1;y<W;y++)for(let x=1;x<W;x++)milk[y*N+x]=L.gate?smooth(.5+((x-W/2)*dx-wall((y-W/2)*dx))*.118):0
 }
 function pulse(x,y,strength,width=2){
  const px=x*inv+W/2,py=y*inv+W/2,i0=floor(px),j0=floor(py),w=1/(width*width),n=Math.ceil(width);
  for(let j=max(2,j0-n);j<=min(W-2,j0+n);j++){
   for(let i=max(2,i0-n);i<=min(W-2,i0+n);i++){
    const q=1-((i-px)**2+(j-py)**2)*w;
    if(q>0)h[j*N+i]+=strength*q*q
   }
  }
 }
 // Sample the same flow used by swimming physics on a coarse lattice.
 const tmp={},q=6,stride=25,uu=new Float32Array(stride*stride),vv=uu.slice();
 function refresh(play){
  for(let y=0;y<stride;y++)for(let x=0;x<stride;x++){
   const n=y*stride+x;
   play.flow(x*q*dx-R,y*q*dx-R,tmp);
   const b=play.s.body,ax=x*q*dx-R-b.x,ay=y*q*dx-R-b.y,m=max(0,1-(ax*ax+ay*ay)/2704);
   uu[n]=(tmp.x+m*b.vx*.7)*inv;vv[n]=(tmp.y+m*b.vy*.7)*inv
  }
  for(let j=0;j<rows.length;j++){
   const [y,start,end]=rows[j],yo=y*N,a=y/q|0,fy=y/q-a,o=a*stride;
   for(let i=start;i<end;i++){
    const xp=(i-yo)/q,b=xp|0,fx=xp-b,n=o+b,m=n+stride;
    vx[i]=(1-fy)*(uu[n]*(1-fx)+uu[n+1]*fx)+fy*(uu[m]*(1-fx)+uu[m+1]*fx);
    vy[i]=(1-fy)*(vv[n]*(1-fx)+vv[n+1]*fx)+fy*(vv[m]*(1-fx)+vv[m+1]*fx)
   }
  }
 }
 function update(play,dt){
  since+=dt;if(since>=.055){refresh(play);since=0}
  // CFL-stable fixed-step ripple propagation, independent of display rate.
  clock+=dt;
  while(clock>=1/60){
   for(let j=0;j<rows.length;j++){
    const row=rows[j];
    for(let i=row[1];i<row[2];i++)next[i]=(1.916*h[i]-.923*old[i])+.347*(h[i-1]+h[i+1]+h[i-N]+h[i+N]-4*h[i])
   }
   let t=old;old=h;h=next;next=t;clock-=1/60
  }
  const inject=dt*.72;
  for(let j=0;j<rows.length;j++){
   const [y,start,end]=rows[j],yo=y*N;
   for(let i=start;i<end;i++){
    const sx=clamp((i-yo)-vx[i]*dt,1,W-1),sy=clamp(y-vy[i]*dt,1,W-1),u=sx|0,v=sy|0,fx=sx-u,fy=sy-v,k=v*N+u;
    const orig=(oil[k]*(1-fx)+oil[k+1]*fx)*(1-fy)+(oil[k+N]*(1-fx)+oil[k+N+1]*fx)*fy;
    adv[i]=orig+(seedOil[i]-orig)*inject;
    const nx=h[i-1]-h[i+1],ny=h[i-N]-h[i+N],slope=nx+ny;
    const g=max(0,1.0-abs(slope-.24)*5.9-abs(nx-ny)*1.31);
    const spec=g*g*sky[i],edge=max(0,1-abs(orig-.122)*10);
    const sh=clamp(slope*1.65,-1,1),tone=clamp(.42+orig*.6),p=i*4,m=milk[i];
    const red=127+tone*118+edge*70+spec*138+sh*58;
    const green=11+tone*51+edge*66+spec*191+sh*31;
    const blue=1+tone*6+edge*23+spec*213;
    const warm=18*orig+edge*9+sh*13+spec*29;
    px[p]=red+m*(247+warm*.42-red);
    px[p+1]=green+m*(216+warm-green);
    px[p+2]=blue+m*(162+warm*1.42-blue);
    px[p+3]=min(255,43+edge*35+abs(adv[i]) * 46+abs(sh)*78+spec*203+m*228)
   }
  }
  let t=oil;oil=adv;adv=t;ctx.putImageData(img,0,0)
 }
 return {canvas,reset,update,pulse}
}
function create(play,atlas){
 const s=play.s,liquid=surface(),bubs=[bubble(false),bubble(true)];
 const fog=light('#ffffff'),shade=light('#2c0702'),heat=light('#ff9700'),glow=light('#fff9d4');
 let garnish=[],foam=[],fat=[],steamBits=[],rnd,smoke=0,flow={},last=0,divider=null;
 function reset(){
  rnd=seed(251+s.level*113);liquid.reset(s.L);
  last=0;smoke=0;divider=null;
  const seats=[
   [5,3.23,140,58,.16],[3,2.58,137,50,-1.1],[4,.05,143,52,.5],[2,-.61,145,55,1.09],
   [2,1.06,139,57,-.16],[6,-1.61,144,39,.12],[7,-2.01,135,26,.47],[2,2.04,150,42,.11],
   [8,2.93,102,14,.67],[8,-2.33,122,9,-.64],[8,-1.17,136,11,-.75],[8,-1.09,109,15,.6],
   [8,.32,120,11,.21],[8,.45,123,8,.32],[7,.64,154,22,.1],[8,1.32,97,10,1.22],
   [8,2.43,97,10,.98],[7,-.32,88,18,.76]];
  garnish=seats.map(([id,a,r,w,rot],i)=>{
   const z=a+(s.level===1?0:sin(s.level)*.35);
   return {id,r,x:r*cos(z),y:r*sin(z),w,rot,vx:0,vy:0,rot0:rot,p:rnd()*TAU,rate:.58+rnd()*.46}
  });
  foam=Array.from({length:126},(_,i)=>{
   const a=rnd()*TAU,r=i<36?148+rnd()*29:Math.sqrt(rnd())*176;
   return {x:r*cos(a),y:r*sin(a),t:rnd(),life:.74+rnd()*2.65,r:i<20||i%7===0?3.8+rnd()*4:1.1+rnd()*2.3}
  });
  // Rendered butterfat rafts follow the slower reverse current on the stock
  // side. Smaller beads ride on the boundary of the larger golden pools.
  fat=s.L.gate?Array.from({length:32},(_,i)=>{
   const a=rnd()*TAU,r=Math.sqrt(rnd())*164;
   return {x:abs(r*cos(a)),y:r*sin(a),angle:rnd()*TAU,r:.72+3.3*rnd()**2}
  }):[];
  steamBits=Array.from({length:18},(_,i)=>({x:(rnd()-.5)*270,y:rnd()*190-95,v:.48+rnd()*.39,t:rnd(),r:67+rnd()*63,phase:rnd()*TAU}))
 }
 function dividerShape(){
  if(divider)return divider;
  const p=new Path2D();
  let active=false;
  for(let y=-R+1;y<=R-1;y++){
   if(s.L.gates.some(g=>abs(g-y)<48)){active=false;continue}
   if(active)p.lineTo(wall(y),y);
   else{p.moveTo(wall(y),y);active=true}
  }
  return divider=p
 }
 function barrier(c){
  const p=dividerShape();c.save();c.lineCap='round';
  for(const [x,y,w,col] of [[2,4,15,'#4d0f0166'],[0,0,12,'#52210f'],[.3,.5,10,'#d28c50'],
   [1.2,1,7,'#804021'],[-1.1,-1,5,'#fbd7a2'],[-2.5,-1,1.4,'#fff7d6'],[1,0,1,'#e1ad7e']]){
   c.save();c.translate(x,y);c.lineWidth=w;c.strokeStyle=col;c.stroke(p);c.restore()
  }
  for(const y of s.L.gates){
   const x=wall(y);
   const alpha=.57+.26*sin(s.time*4.5),sign=s.white?-1:1;
   c.save();c.translate(x,y);c.scale(sign,1);
   for(let i=0;i<2;i++){
    c.strokeStyle='#88432d';c.lineWidth=4.7;c.beginPath();let a=(i-.5)*10+4*sin(s.time*5)-6;
    c.moveTo(a,-7);c.lineTo(a+6,0);c.lineTo(a,7);c.globalAlpha=alpha;c.stroke();
    c.strokeStyle='#fffecc';c.lineWidth=2.5;c.stroke()
   }
   c.restore()
  }
  c.restore()
 }
 function ingredients(c,dt){
  for(let i=0;i<garnish.length;i++){
   const p=garnish[i],x=p.x,y=p.y;
   play.flow(x,y,flow);
   const f=1-exp(-dt*3),d=max(1,hypot(x,y)),e=(p.r-d)*3.25;
   p.vx+=f*(flow.x*.28*p.rate+x/d*e-p.vx);p.vy+=f*(flow.y*.28*p.rate+y/d*e-p.vy);
   for(let j=0;j<i;j++){
    const q=garnish[j],u=x-q.x,v=y-q.y,h=.44*(p.w+q.w),dd=u*u+v*v;
    if(dd>h*h||dd<.001)continue;
    let impulse=dt*32*(h/Math.sqrt(dd)-1);
    p.vx+=u*impulse;p.vy+=v*impulse;q.vx-=u*impulse*.35;q.vy-=v*impulse*.35
   }
   p.x+=p.vx*dt;p.y+=p.vy*dt;
   p.rot+=dt*(.22*s.L.spin+.31*sin(s.time*2.14*p.rate+p.p));
   const b=.5+.5*cos(s.time*2.74*p.rate+p.p),w=p.w*(1+b*.022),h=w*(p.id===2?.432:p.id===5?1.02:.94);
   c.save();c.translate(p.x,p.y+1.6*b);c.rotate(p.rot);
   flash(c,shade,2,4,w*1.75,h*1.73,.88);
   sprite(c,atlas,p.id,0,0,w,h,0,.89+.09*b);
   flash(c,glow,-w*.15,-h*.24,w*.48,h*.23,b*.24);
   c.restore()
  }
 }
 function butterfat(c,dt){
  for(const b of fat){
   play.flow(b.x,b.y,flow);
   b.x+=flow.x*dt*.56;b.y+=flow.y*dt*.56;b.angle+=dt*.28;
   if(b.x<wall(b.y)+6)b.x=wall(b.y)+6;
   const z=min(1,173/max(1,hypot(b.x,b.y)));
   b.x*=z;b.y*=z;
   const r=b.r*(1.04+.13*sin(b.angle*5));
   disk(c,b.x,b.y,r,'#dfa02759');
   arc(c,b.x,b.y,r,3.66,5.24,'#fffce5c9',.62);
   disk(c,b.x+cos(b.angle)*r*1.76,b.y+sin(b.angle)*r*1.76,r*.4,'#c5811a66')
  }
 }
 function boiling(c,dt){
  for(let i=0;i<foam.length;i++){
   const b=foam[i];play.flow(b.x,b.y,flow);
   b.x+=flow.x*.72*dt;b.y+=flow.y*.72*dt;b.t+=dt/b.life;
   if(b.t>=1||b.x*b.x+b.y*b.y>R*R){
    if(b.r>4)liquid.pulse(b.x,b.y,-.095*b.r,1.7);
    const a=rnd()*TAU,r=i<36?147+rnd()*28:Math.sqrt(rnd())*171;
    b.x=r*cos(a);b.y=r*sin(a);b.t=0;continue
   }
   const f=smooth(b.t*4),z=b.r*2*f*(.86+b.t*.3);
   if(b.t>.89){
    const h=(b.t-.89)/.11;
    arc(c,b.x,b.y,z*(.42+.58*h),.32,5.4,'rgba(255,248,203,'+(.48-.47*h)+')',.47)
   }else flash(c,bubs[white(s.L,b.x,b.y)?1:0],b.x,b.y,z,z*(.98+.07*cos(b.t*21)),.92)
  }
 }
 function vents(c,dt){
  for(const b of s.vents){
   const t=s.time,u=b.hot,v=b.warning,p=max(v*.5,u);
   if(p<.01)continue;
   c.save();c.translate(b.x,b.y);c.globalAlpha=p;
   flash(c,heat,0,0,107,107,.93);
   disk(c,0,0,b.r,'#ff300347');
   c.setLineDash([4.5,3]);c.lineDashOffset=-s.time*16;
   arc(c,0,0,b.r,0,TAU,'#a71700',4);arc(c,0,0,b.r,0,TAU,'#fff4aa',1.45);c.setLineDash([]);
   if(u>.045){
    for(let i=0;i<16;i++){
     const a=i*2.399+t*.92,r=(i%5)*5.2,v=(t*2.5+i*.422)%1,sz=(6+i%4*3.4)*sin(v*PI);
     flash(c,bubs[0],r*cos(a),r*sin(a),sz,sz*(1-v*.24),.92)
    }
    if(rnd()<dt*19)liquid.pulse(b.x+rnd()*22-11,b.y+rnd()*22-11,.82,2.4)
   }
   c.lineCap='round';
   for(let i=-1;i<=1;i++){
    const x=i*5.5,y=2*abs(i)+2*sin(t*5);
    c.beginPath();c.moveTo(x,y+6);c.bezierCurveTo(x+5,y,x-5,y-1,x,y-8);
    c.strokeStyle='#a22100';c.lineWidth=4.6;c.stroke();
    c.strokeStyle='#fff7b0';c.lineWidth=2.25;c.stroke()
   }
   c.restore()
  }
 }
 function paint(c,dt){
  dt=min(.08,max(dt,0));
  const b=s.body,t=s.time;
  if(t-last>.038&&s.phase==='play'){
   const v=hypot(b.vx,b.vy),fx=b.vx/max(v,1),fy=b.vy/max(v,1);
   if(v>13){
    liquid.pulse(b.x+fx*19,b.y+fy*19,v*.0045,3.6);
    liquid.pulse(b.x-fx*16,b.y-fy*16,-v*.0031,3.15)
   }
   last=t
  }
  liquid.update(play,dt);
  c.save();c.beginPath();c.arc(0,0,R,0,TAU);c.clip();
  c.drawImage(liquid.canvas,-R,-R,side,side);
  if(s.L.gate)butterfat(c,dt);ingredients(c,dt);boiling(c,dt);
  const shadeRing=c.createRadialGradient(0,0,155,0,0,178);
  shadeRing.addColorStop(0,'#40110200');shadeRing.addColorStop(.72,'#40110222');shadeRing.addColorStop(1,'#240800c6');
  disk(c,0,0,178,shadeRing);arc(c,0,0,176.5,1.21,3.93,'#fffbc642',.82);
  vents(c,dt);if(s.L.gate)barrier(c);c.restore()
 }
 function steam(c,dt){
  smoke+=dt;
  for(const p of steamBits){
   const t=(p.t+smoke*p.v*.42)%1,x=p.x+sin(t*4.6+p.phase+smoke*.73)*(13+19*t),
    y=p.y-128*t,w=p.r*(.49+t*.63),al=.12*sin(PI*t);
   flash(c,fog,x,y,w,w*1.49,al);flash(c,fog,x+10*cos(t*11+p.phase),y-18,w*.51,w*.93,al*.53)
  }
 }
 reset();
 return {reset,paint,steam,pulse:liquid.pulse,shade,glow,fog,heat,bubs}
}
root.HotpotBroth={create,sprite,layer,light,flash,grad,disk,arc}
})(globalThis);
