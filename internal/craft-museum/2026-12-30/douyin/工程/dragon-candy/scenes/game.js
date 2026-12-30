export function createGame(api){
 const {ctx:c,images:I,W,H,box:B,text:T,disc:D,sfx:fx,buzz}=api;
 const P=Math.PI,A=P*2,{sin,cos,hypot,abs,min,max,sqrt,round,floor,pow,atan2,exp}=Math;
 const clamp=(n,a=0,b=1)=>max(a,min(b,n)),lerp=(a,b,t)=>a+(b-a)*t;
 function grad(g,st){st.forEach((s,i)=>typeof s==='string'?g.addColorStop(i/(st.length-1),s):g.addColorStop(s[0],s[1]));return g}
 const linear=(x,y,u,v,...st)=>grad(c.createLinearGradient(x,y,u,v),st);
 const radial=(x,y,r,...st)=>grad(c.createRadialGradient(x,y,0,x,y,r),st);
 function line(a,color,w=2){c.beginPath();for(let j=0;j<a.length;j++){let [x,y]=a[j];if(j)c.lineTo(x,y);else c.moveTo(x,y)}c.strokeStyle=color;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.stroke()}
 function oval(x,y,w,h,fill,stroke,l=1){if(w<=0||h<=0)return;c.save();c.translate(x,y);c.scale(1,h/w);D(0,0,w,fill,stroke,l);c.restore()}
 function shadow(x,y,w,h,opacity=.4){if(w<=0||h<=0)return;c.save();c.translate(x,y);c.scale(1,h/w);D(0,0,w,radial(0,0,w,'rgba(20,9,6,'+opacity+')',[.63,'rgba(32,19,8,'+opacity*.67+')'],'rgba(30,14,6,0)'));c.restore()}
 function img(im,x,y,w,h=w,a=0){if(!im)return;c.save();c.translate(x,y);if(a)c.rotate(a);c.drawImage(im,-w/2,-h/2,w,h);c.restore()}
 function bg(){if(I.scene)c.drawImage(I.scene,0,0,W,H);else{c.fillStyle='#c49473';c.fillRect(0,0,W,H)}}
 function rng(s){return ()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)}
 function flash(x,y,r,color='#ffffff'){c.beginPath();c.moveTo(x-r,y);c.quadraticCurveTo(x,y-.08*r,x,y-r*1.35);c.quadraticCurveTo(x,y-.08*r,x+r,y);c.quadraticCurveTo(x,y+.08*r,x,y+r*1.35);c.quadraticCurveTo(x,y+.08*r,x-r,y);c.fillStyle=color;c.fill()}
 function arrow(x,y,a,s=1,color='#fff9d1'){c.save();c.translate(x,y);c.scale(s,s);c.rotate(a);for(let i=0;i<2;i++){let u=i*12;line([[u-6,-8],[u+2,0],[u-6,8]],'#171a2470',6);line([[u-6,-9],[u+2,-1],[u-6,7]],color,3.4)}c.restore()}
 const ink='#321f18',gold='#ffe1a2',paper='#fff9dc';
 const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)),smoo=t=>t*t*(3-2*t),dist=(p,q)=>hypot(p[0]-q[0],p[1]-q[1]);
 function tint(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
 function edge(top,small,low){
  tint(0,56,W,128,linear(0,56,0,184,'#170d09c7','#22120e91','#190d0800'));tint(0,637,W,123,linear(0,637,0,760,'#26120c00','#160b09d1','#180909ec'));
  T(top,210,89,20,paper,760,376);T(small,210,122,14.5,gold,650,376);
  if(low)T(low,210,713,16.5,paper,620,378)
 }
 function chip(x,y,w,caption,on=false,h=50){
  B(x-w/2,y-h/2+3,w,h,13,'#21100a9e');
  B(x-w/2,y-h/2,w,h,13,on?linear(x,y-h/2,x,y+h/2,'#ffebbd','#eab265'):'#311c17ec',on?'#fff3cd':'#c69862',1.15);
  T(caption,x,y+.5,16,on?ink:paper,700,w-12)
 }
 function ring(x,y,r,t,color=gold){
  let a=r+3+sin(t*5)*2.3;D(x,y,a,'#fff1af1e','#29120f90',4);D(x,y,a,'#fff9ad15',color,2.2)
 }
 function ease(v,target,s,dt){return v+(target-v)*(1-exp(-s*dt))}
 function arc(x,y,r,a,b,color,w){c.beginPath();c.arc(x,y,r,a,b);c.lineCap='round';c.lineWidth=w;c.strokeStyle=color;c.stroke()}
 function polygon(points,fill,border,w){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill();if(border){c.strokeStyle=border;c.lineWidth=w;c.stroke()}}
const cx=210,cy=353,flour=[107,601],nuts=[315,601];
let time,n,rank,phase,count,need,errors,held,motes,pulse,msg,dir,span,speed,swing,tilt,damp,fat,timer,end,filling,target,gate,part,ideal,rev,grain,marks,shine,layout;
function reset(level){
 n=level;rank=floor((level-1)/6);need=2+floor(rank*.7)+(n-1)%2;
 time=count=errors=pulse=timer=span=speed=swing=tilt=filling=part=0;msg='';held=null;motes=[];end=false;marks=0;grain=rng(n*7);layout=rng(n*7+903);
 phase='dust';newLoop()
}
function newLoop(){
 dir=(count+n)%2===1?1:-1;target=67+roundInt(layout()*35);gate=31-rank*2.9;ideal=dir*(target+38);rev=(count+n)%3===0?-1:1
}
const roundInt=Math.round;
const tip=()=>phase==='dust'?flour:phase==='stretch'?[cx+dir*48,cy]:phase==='fold'?[cx+dir*(48+target),cy]:phase==='fill'?nuts:phase==='roll'?[210,445]:[210,353];
const aim=()=>phase==='dust'?[cx,cy]:phase==='stretch'?[cx+dir*(target+48),cy]:phase==='fold'?[cx-dir*73,cy-36*rev]:phase==='fill'?[210,353]:[210,252];
function dust(x,y,k){
 for(let j=0;j<k&&motes.length<108;j++){
  let a=grain()*A,r=grain()*80+19;
  motes.push({x,y,dx:r*cos(a),dy:-35+r*sin(a),r:grain()*1.65+.55,t:0,a:grain()})
 }
}
function wrong(m){errors++;pulse=1.22;msg=m;fx('bad',.45)}
function input(type,x,y,k){
 if(end)return;
 let p=[x,y],a=tip(),b=aim();
 if(type==='down'&&!held){
  if(dist(a,p)>(phase==='dust'||phase==='fill'?63:40)){pulse=.91;msg=phase==='dust'?'从左下的粉碟取粉':phase==='fill'?'把右下的果仁送到中间':'从发亮的糖圈起手';return}
  held={k,x,y,u:x,v:y,high:0,age:0};fx(phase==='stretch'?'purr':'slide',.56);pulse=0;return
 }
 if(held?.k!==k)return;
 if(type==='cancel'){held=null;part=0;return}
 let g=held;
 if(phase==='stretch'){
  let d=(x-cx)*dir-48;g.high=max(d,g.high);
  if(d>target+gate+17){held=null;dust(x,y,31);wrong('糖丝绷紧了，拉到金色区就停');fx('pop',.72);return}
 }else if(phase==='fold'){
  if(abs(x-cx)<62){let prev=g.y;g.high=max(g.high,(cy-y)*rev)}
 }else if(phase==='roll')part=clamp((445-y)/193);
 if((phase==='stretch'||phase==='dust')&&abs(x-g.x)>4&&grain()<.43)dust(x,y,1);
 g.x=x;g.y=y;
 if(type!=='up')return;
 held=null;
 if(phase==='dust'){
   if(dist(p,[cx,cy])<91){
    dust(210,340,92);fx('hiss',.52);phase='stretch';timer=0;marks++
   }else wrong('把粉撒到中间的糖圈上')
 }else if(phase==='stretch'){
   if(abs(y-cy)<73&&abs(x-b[0])<=gate){phase='fold';fx('zip',.66);buzz();timer=0;span=target;speed=0}
   else wrong('让糖圈停在金色的亮带上')
 }else if(phase==='fold'){
   if((x-cx)*dir<-32&&abs(y-b[1])<=67){
    count++;dust(cx,cy,25);phase=count===need?'fill':count%2===0?'dust':'stretch';newLoop();fx('pop',.75);buzz();timer=0;
    span=20;speed=-122;tilt=0;part=0
   }else wrong('把这一头绕过中线，折回另一侧')
 }else if(phase==='fill'){
  if(dist(p,[cx,cy])<77){phase='roll';fx('drop');filling=1;timer=0;part=0}
  else wrong('把果仁放在中间，留出两头')
 }else if(phase==='roll'){
  if(part>.8&&abs(x-cx)<85){
   end=true;phase='done';fx('bell');api.finish(errors===0?3:errors<4?2:1,'对折 '+count+' 次 · '+(2**count)+' 股糖丝')
  }else{part=0;wrong('从下往上，卷过整颗果仁')}
 }
}
function step(dt){
 time+=dt;timer+=dt;pulse=max(0,pulse-dt);
 let v=phase==='fold'?target:phase==='stretch'&&held?clamp(dir*(held.x-cx)-48,0,115):0;
 speed+=((v-span)*340-25*speed)*dt;span=clamp(span+speed*dt,-10,118);
 let d=held&&(phase==='fold'||phase==='stretch')?clamp((held.y-cy)*.34,-35,35):sin(time*2.1)*1.6;
 tilt=ease(tilt,d,16,dt);
 let rot=phase==='fold'?held?clamp(.43+((cx-held.x)*dir+65)/252,.4,1):.46:0;
 swing=ease(swing,rot,14,dt);
 motes=motes.filter(o=>{o.t+=dt;o.dy+=192*dt;o.x+=o.dx*dt;o.y+=o.dy*dt;return o.t<.78})
}
function loop(){
 let z=clamp((count+marks*.24)/(need+.23)),p=phase==='fold'?swing:min(.36,swing),k=phase==='roll'||phase==='fill';
 let radius=k?90:48+span*.5,offset=k?0:dir*span*.5;
 let height=k?109:max(28,74+abs(speed)*.013-.31*span),width=(k?17:22-z*7)*clamp(1-span*.004,.58,1);
 let q=rng(485),M=56;
 function strand(delta,bias){
  return times(M+1,i=>{
   let a=A*i/M,s=sin(a),v=cos(a),hot=cos(a*3+delta)*1.85;
   let x=cx+offset+(radius+delta)*v,y=cy+s*((height+delta)*(1-p*1.56)+height*p*1.72*v)+tilt*(.5+.5*v*dir)+hot*bias;
   if(held&&phase==='fold'){
    const w=pow(clamp((v*dir+1)*.5),2.4),cx1=clamp(held.x,cx-156,cx+156),cy1=clamp(held.y,cy-132,cy+132);
    x+=w*(cx1-(cx+offset+radius*dir));y+=w*(cy1-cy-tilt);
    y+=rev*sin(w*P)*s*(22+abs(speed)*.024)
   }
   if(k){y=lerp(y,cy-36+(height+delta)*s*.4,part*.9);x=lerp(x,cx+v*(71+delta),part)}
   return [x,y]
  })
 }
 let pts=strand(0,0);
 line(pts.map(([x,y])=>[x,y+6]),'#571e125d',width*2.17+3.2);
 let body=linear(cx-radius,cy-height,cx+radius,cy+height,'#854119','#fbb85b','#ffdd8b','#d67f2b','#8a390e');
 let coat=linear(cx-radius,cy-height,cx+radius,cy+height,'#d3be95','#fff9db','#fffcf1','#d8c7a7','#fdf9e8');
 line(pts,body,width*2.12);c.save();c.globalAlpha=z;line(pts,coat,width*2.07);c.restore();
 let qty=min(76,4+2**(count+2));for(let i=0;i<qty;i++){
  let a=(i+.5)/qty*2-1,j=abs(a);
  let delta=a*width*.93;let lines=strand(delta,.4+q()*.53);
  let col=i%4===0?z<.6?'#703a0c38':'#9366327a':z<.35?'#fff3aa89':'#fffbefb8';
  line(lines,col,clamp((width*2/qty)*.76,.52,3.3))
 }
 line(strand(-width*.27,.72),'#ffffff7d',clamp(4-z*3,1,4));
 if(p>.48&&!held)for(let j=0;j<12;j++)line(strand((j-6)*width*.14,.7).slice(20,36),j%2?'#fff6cb8c':'#d8995697',.94);
}
function crumbs(x,y,k){
 let q=rng(554);
 for(let i=0;i<58;i++){let a=q()*A,r=q()*k,u=x+cos(a)*r,v=y+sin(a)*r*.71;oval(u,v,q()*5+1,q()*4+1,i%5===0?'#39221c':i%3===0?'#d58632':'#f0bc68','#804313',.56)}
}
function draw(){
 bg();tint(0,0,W,H,'#28140e28');
 const label={dust:'从左碟蘸粉，撒在糖圈上',stretch:'拉长糖圈，在金色区松手',fold:'把糖圈扭成八字，折回另一端',fill:'把果仁放进糖丝中间',roll:'从下往上卷起，裹住果仁',done:'糖丝成须，入口松化'}[phase];
 const sub={dust:'沾一层薄粉，糖丝才不容易粘住',stretch:'拉到金带内就松手，别让糖丝绷断',fold:'拖住亮圈，穿过中线到对面',fill:'右碟是花生和芝麻',roll:'将下沿送到上沿，包住馅料',done:'这一份糖卷做好了'}[phase];
 edge(label,'已对折 '+count+' / '+need+' 次　·　'+2**count+' 股糖丝',pulse>0?msg:sub);
 shadow(210,416,220,182,.6);
 D(210,359,190,'#592811');
 D(210,351,190,linear(76,181,365,509,'#f4c784','#7f3d1a','#efb972','#8b4217'),'#552611');
 D(210,351,181,radial(197,322,201,'#e6be86','#cba068','#aa7242','#643517'),'#5a270d',2);
 for(let j=0;j<4;j++)D(210,351,182+j*2,null,j%2?'#f6d7ac94':'#6029089e',1);
 let q=rng(3124);for(let j=0;j<79;j++){let x=q()*A;arc(209,353,14+q()*164,x,x+q()*1.51,j%2?'#61320e20':'#fce3b545',.8+q()*.6)}
 D(210,351,169,radial(210,351,169,'#fff6dbc2','#fff8df76','#fff2d500'));
 for(let i=0;i<310;i++){let a=q()*A,r=q()*167;D(cx+r*cos(a),cy+r*sin(a),q()*1.6+.23,'#fffce79d')}
 if(!end){
  loop();if(filling)crumbs(cx,cy,39*(1-.82*part));
  const a=tip(),b=aim();
  if(phase==='stretch'){
    let x=b[0];B(x-gate,cy-48,gate*2,96,11,'#94681369','#99540f',2);
    B(x-gate+2,cy-46,gate*2-4,92,9,linear(x-gate,cy,x+gate,cy,'#ffe86aaf','#fff5b498','#ffdf78bf'),paper,1.2);
    line([[x,cy-34],[x,cy+34]],'#80441b8c',1.6)
  }
  if(phase==='fold'||phase==='roll'||phase==='stretch'){
    let a1=atan2(b[1]-a[1],b[0]-a[0]);c.setLineDash([4,5]);line([a,b],'#704017cc',2.3);c.setLineDash([]);arrow((a[0]+b[0])/2,(a[1]+b[1])/2,a1,.77);
    if(phase!=='stretch')ring(...b,15,time);
  }
  shadow(107,637,69,32);shadow(315,637,68,34);img(I.treat1,...flour,124);img(I.treat2,...nuts,119);
  if(!held){ring(...a,phase==='dust'||phase==='fill'?56:18,time);if(phase==='dust'||phase==='fill')arrow(a[0]+(210-a[0])*.41,510,atan2(cy-a[1],cx-a[0]),.91)}
  else if(phase==='dust'){D(held.x,held.y,32,radial(held.x,held.y,32,'#fffff3','#fffcdaeb','#fff8de00'))}
  else if(phase==='fill')crumbs(held.x,held.y,33);
  else ring(held.x,held.y,12,time);
  if(part>.29){c.save();c.globalAlpha=clamp((part-.29)/.62);img(I.treat0,cx,cy,203);c.restore()}
 }else{img(I.treat3,210,350,363);chip(210,617,193,'手拉龙须糖',true)}
 for(let p of motes){c.save();c.globalAlpha=clamp(1-p.t);D(p.x,p.y,p.r,paper);c.restore()}
}
return {reset,input,step,draw,isActive:()=>held!==null||marks>0,inspect:()=>({n,rank,phase,held:!!held,count,need,marks,errors,tip:tip(),aim:aim(),gate,end})}
}