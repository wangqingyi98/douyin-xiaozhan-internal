(function(root){
'use strict';
const {levels}=MoonBook;
const {sin,cos,hypot,sqrt,PI,max,min,abs}=Math;
const clamp=(v,a=0,b=1)=>max(a,min(v,b));
const lerp=(a,b,t)=>a+(b-a)*t;
const phases=['填缝','磨平','描金','扫霜'];
const how=['沿深色缺口抹上瓷泥','在补好的地方来回轻擦','沿细线慢慢镶上金箔','把月面上的白霜拂开'];
const inks=[['鎏金','#874617','#e99319','#ffd659','#fffcdb'],['玫瑰金','#79221b','#c14f46','#f89266','#ffefc7'],['青金','#15385b','#157c8a','#47cbcf','#f4fff2']];
// Interpret the small absolute SVG vocabulary in patterns.js without relying on a DOM.
// Flatten each curve, then resample it by distance so pressure has uniform density.
function readPath(data){
 const a=data.match(/[A-Za-z]|-?\d*\.?\d+/g);let i=0,x=0,y=0,cx=0,cy=0,last='';
 const out=[];let p=null;
 function line(x1,y1){
  if(!Number.isFinite(x1+y1))throw Error('Bad coordinate in '+data);
  if(!p){p=[];out.push(p)}
  if(!p.length||x1!==x||y1!==y)p.push([x1,y1]);x=x1;y=y1
 }
 function num(){return +a[i++]}
 while(i<a.length){
  let verb=a[i++];
  if(verb==='M'){p=null;line(num(),num())}
  else if(verb==='L')line(num(),num());
  else if(verb==='Z')line(...p[0]);
  else if(verb==='Q'||verb==='T'||verb==='C'){
   const cubic=verb==='C',x0=x,y0=y;
   let u,v;
   if(verb==='T'){
    const prior=last==='Q'||last==='T';
    u=prior?2*x-cx:x;v=prior?2*y-cy:y
   }else{u=num();v=num()}
   cx=u;cy=v;
   const m=cubic?num():0,n=cubic?num():0,tx=num(),ty=num();
   const length=hypot(x-u,y-v)+(cubic?hypot(m-u,n-v)+hypot(tx-m,ty-n):hypot(tx-u,ty-v));
   const ns=clamp(Math.ceil(length/2),5,190);
   for(let j=1;j<=ns;j++){
    let k=j/ns,r=1-k;
    if(cubic)line(r*r*r*x0+3*r*r*k*u+3*r*k*k*m+k*k*k*tx,r*r*r*y0+3*r*r*k*v+3*r*k*k*n+k*k*k*ty);
    else line(r*r*x0+2*r*k*u+k*k*tx,r*r*y0+2*r*k*v+k*k*ty)
   }
  }else throw Error('Unknown path token '+verb);
  last=verb
 }
 return out
}
function flatten(path,dist=3.9){
 let points=[path[0]],pending=dist;
 for(let i=1;i<path.length;i++){
  let [x,y]=path[i-1],[u,v]=path[i],len=hypot(u-x,v-y);
  while(len>pending+.001){
   const t=pending/len;
   x=lerp(x,u,t);y=lerp(y,v,t);points.push([x,y]);
   len-=pending;pending=dist
  }
  pending-=len;
 }
 const end=path.at(-1);
 if(hypot(points.at(-1)[0]-end[0],points.at(-1)[1]-end[1])>1.2||points.length===1)points.push(end);
 else points[points.length-1]=end;
 return points
}
function model(L){
 let marks=[],lines=[];
 const raw=L.paths.flatMap(readPath);
 for(const [k,item] of raw.entries()){
  const knots=flatten(item);
  const line=[],closed=hypot(item[0][0]-item.at(-1)[0],item[0][1]-item.at(-1)[1])<.7;
  for(let j=0;j<knots.length;j++){
   const [x0,y0]=knots[j],i=marks.length,seed=j+L.id*11+k*91;
   const shift=L.rough*(j===0||j===knots.length-1?0:1);
   const x=x0-150+shift*(1.6*sin(seed*3.6)+1.25*cos(seed*.91));
   const y=y0-150+shift*(1.8*sin(seed*2.19)+1.04*cos(seed*.99));
   const factor=min(1,(L.id===1?152:144)/max(1,hypot(x,y)));
   const end=closed?1:.82+.18*clamp(min(j,knots.length-j-1)/3);
   const w=L.width*end*(.93+.127*sin(seed*.32)+.111*cos(seed*.63)+shift*.127*sin(j*2.4));
   const q={x:x*factor,y:y*factor,k,i,j,w,done:0,fill:0,smooth:0,gold:0,ice:L.frost?1:0,alive:-9};
   line.push(q);marks.push(q)
  }
  lines.push(line)
 }
 return {lines,marks}
}
function unturn(s,x,y){
 const c=cos(s.spin),v=sin(s.spin);
 return [c*x+v*y,-v*x+c*y]
}
function turn(s,x,y){
 const c=cos(s.spin),v=sin(s.spin);
 return [c*x-v*y,v*x+c*y]
}
function toolSize(s){
 const x=[23,32,17,35][s.tool];
 return x+max(0,2-s.L.chapter)*2+(s.assist?6:0)
}
function field(tool){return ['fill','smooth','gold','frost'][tool]}
function studio(emit=()=>{}){
 const s={};let nextGlint=0;
 function reset(id,ink,sky){
  const L=levels[clamp(Math.round(id)||1,1,36)-1],pattern=model(L);
  Object.assign(s,{...pattern,L,level:L.id,phase:'ready',ink:clamp((ink??L.ink)|0,0,2),sky:clamp((sky??L.sky)|0,0,6),
   modes:L.frost?[3,0,1,2]:[0,1,2],tool:L.frost?3:0,step:0,stars:0,elapsed:0,time:0,stageTime:0,phaseTime:0,
   progress:0,moved:0,valid:0,amount:0,held:false,spin:0,stamp:-1,change:0,still:0,motion:0,
   x:0,y:0,ang:.6,version:0,brushed:0,distance:0,precise:0,last:0,assist:false,helpAt:-8,
   contact:false,tip:null,confetti:[],sweep:null,historyAt:0,grade:0,bursts:0});
  nextGlint=0;return s
 }
 function lift(){s.held=false;s.contact=false;s.sweep=null}
 function changeInk(n){
  s.ink=(n+3)%3;s.version++;emit('ink',s.ink)
 }
 function sky(){s.sky=(s.sky+1)%7;s.version++;emit('sky',s.sky)}
 function archive(id,ink,sky,stars){
  reset(id,ink,sky);
  for(const q of s.marks){q.done=q.fill=q.smooth=q.gold=1;q.ice=0}
  s.phase='win';s.stars=clamp(stars,1,3);s.progress=1;s.step=s.modes.length-1;s.tool=2;s.version++;return s
 }
 function score(){
  const ratio=s.distance?clamp(s.precise/s.distance):1;
  return ratio>.68?3:ratio>.38?2:1
 }
 function complete(){
  const fieldName=field(s.tool);
  for(const q of s.marks){
   if(s.tool===3)q.ice=0;else q[fieldName]=1;
   q.done=1
  }
  s.progress=1;s.version++;s.change=.47;s.contact=false;s.phase='turn';s.phaseTime=0;emit('done',s.step)
 }
 function next(){
  s.phaseTime=0;s.stageTime=0;
  if(s.step===s.modes.length-1){
   s.phase='win';s.stars=score();s.held=false;s.spin=0;s.grade=Math.round(100*s.precise/max(1,s.distance));s.version++;
   emit('win',s.stars);return
  }
  s.tool=s.modes[++s.step];s.progress=0;s.phase='play';s.sweep=null;
  s.version++;s.still=0;s.last=0;
  for(const q of s.marks)q.done=0;
  emit('tool',s.tool)
 }
 function particle(q){
  if(s.confetti.length>=65)return;
  const ix=s.bursts++*13.41;
  const [x,y]=turn(s,q.x,q.y);
  s.confetti.push({x,y,t:s.time,u:sin(ix)*34,v:-18-cos(ix*.367)*24,tool:s.tool,ix});
 }
 function touch(x,y,d,angle,initial){
  if(s.phase!=='play')return;
  const [u,v]=unturn(s,x,y),r=toolSize(s),mode=s.tool,fieldName=field(mode);
  const action=mode===1?d/26:mode===3?d/12:mode===0?d/4:d/2.5;
  const use=initial?(mode===1?.05:mode===3?.1:.9):action;
  let changed=0,near=0,best=99,hit=null;
  for(const q of s.marks){
   let b=r+.19*q.w;
   const dx=q.x-u,dy=q.y-v;
   if(abs(dx)>b||abs(dy)>b)continue;
   const z=sqrt(dx*dx+dy*dy)/b;if(z>1)continue;
   near++;
   if(z<best){hit=q;best=z}
   if(q.done>=1)continue;
   const amount=clamp(q.done+use*(1-z*z)**1.25);
   const delta=amount-q.done;
   if(delta<=0)continue;
   changed+=delta;q.done=amount;
   if(mode===3)q.ice=1-amount;else q[fieldName]=amount;
   if(amount>=.995&&q.alive<0&&q.i%3===0){q.alive=s.time;particle(q)}
  }
  s.contact=near>0;
  s.x=x;s.y=y;s.ang=angle;
  if(d>0&&hypot(u,v)<175){
   s.distance+=d;
   if(near)s.precise+=d;
   s.motion=clamp(d/.68,0,1);s.moved+=d
  }
  if(changed>0){
   s.still=0;s.valid+=changed;s.brushed+=d;s.tip=hit;
   const before=s.progress;
   s.progress=clamp(s.progress+changed/s.marks.length);
   s.version++;s.last=s.time;
   if(nextGlint<s.time){nextGlint=s.time+.104;emit('touch',mode,clamp(best))}
   if(Math.floor(before*5)<Math.floor(s.progress*5))emit('beat',Math.floor(s.progress*5));
   if(s.progress>.893){
    let whole=0,longest=0;
    for(const line of s.lines){
     let gap=0,any=false;
     for(const q of line){
      if(q.done>.66){any=true;gap=0}
      else{gap++;longest=max(longest,gap)}
     }
     if(any)whole++
    }
    if(s.progress>.97||whole>=s.lines.length-1&&longest<7&&s.progress>.922)complete()
   }
  }
 }

 function press(x,y){
  if(s.phase==='win'||!Number.isFinite(x+y)||hypot(x,y)>190)return;
  if(s.phase==='ready'){s.phase='play';s.phaseTime=0;emit('begin')}
  s.x=x;s.y=y;s.held=true;s.motion=0;s.stamp=s.time;s.still=0;
  touch(x,y,0,s.ang,true)
 }
 function move(x,y){
  if(!s.held||s.phase==='win'||!Number.isFinite(x+y))return;
  if(s.phase==='turn'){s.x=x;s.y=y;return}
  x=clamp(x,-220,220);y=clamp(y,-230,230);
  const px=s.x,py=s.y,dx=x-px,dy=y-py,d=hypot(dx,dy);
  if(d<.12)return;
  const times=Math.ceil(d/4.2),dir=Math.atan2(dy,dx);
  for(let i=1;i<=times&&s.phase==='play';i++)
   touch(lerp(px,x,i/times),lerp(py,y,i/times),d/times,dir,false)
 }
 function tip(){
  const left=s.marks.filter(q=>q.done<.9);
  return left[0]||s.marks.at(-1)
 }
 function hint(){
  if(s.phase==='win')return;
  s.helpAt=s.time;s.assist=true;emit('hint',s.tool)
 }
 function tick(dt){
  if(!Number.isFinite(dt)||dt<=0)return;
  const h=clamp(dt,0,.11);s.time+=h;s.phaseTime+=h;s.stageTime+=h;s.motion*=Math.exp(-h*9);
  if(s.phase==='play'){
   s.elapsed+=h;s.still+=h;
   if(s.L.speed)s.spin+=s.L.speed*h*(s.held?.045:1);
  }else if(s.phase==='turn'){
   s.change-=h;
   if(s.change<=0)next()
  }
  if(s.confetti.length)s.confetti=s.confetti.filter(p=>s.time-p.t<.86)
 }
 reset(1);return {s,press,move,lift,hint,tip,reset,tick,archive,changeInk,sky}
}
root.Kintsugi={studio,phases,how,clamp,lerp,model,turn,unturn,readPath,toolSize,inks}
})(globalThis);
