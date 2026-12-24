import {designs} from '../detail/patterns.js';
import {book as roles} from '../detail/book.js';
const book=roles.concat(designs);
const offset=roles.length;
import {labels} from '../detail/labels.js';
import {createCloudProgress} from '../cloud-progress.js';

const featured=[86,7,163,366,282,394].map(id=>book.findIndex(r=>r.id===id));
const palette={ink:'#69300f',latte:'#b56728',milk:'#fff9e4',pin:null};
const pens=Object.keys(palette);
const fresh=i=>({i,k:0,j:0,marks:[],free:false,done:false});
let state=fresh(offset),host=null,modified=false;
const cloud=createCloudProgress(()=>({v:33,state}),data=>{
  if(!modified&&data.v===33&&book[data.state?.i]&&Array.isArray(data.state.marks)){
    state=data.state;host?.invalidate();
  }
});
function save(){modified=true;cloud.changed()}
const dist=(x,y)=>Math.hypot(x,y);
const limit=(v,a,b)=>Math.min(b,Math.max(a,v));
const current=()=>book[state.i].lines[state.k];
const count=()=>book[state.i].lines.length;
const snapshot=()=>[state.k,state.j,state.free];
const restore=([k,j,free])=>{state.k=k;state.j=j;state.free=free;state.done=false};
const cache={};
function get(file){
 if(!cache[file]){
   const im=new Image();const item=cache[file]={im,ok:false};
   im.onload=()=>{item.ok=true;host?.invalidate()};
   im.src=file;
 }
 return cache[file].ok?cache[file].im:null;
}
export function createScene(){
 let app,g,ui,base,controls=[],grab=null,menu=false,group=0,page=0,ghost=true,zoom=false,pen=2,size=1;
 let redo=[],playing=false,elapsed=0,confirm=-1,empty=false,reference=false;
 let scale,cx,cy,fx=0,fy=0,mag=1;
 const layout=()=>{
   const b=app.box;
   cx=(b.left+b.right)/2;cy=(b.top+b.bottom)/2;
   scale=Math.min((b.right-b.left)/660,(b.bottom-b.top)/1160);
 };
 function text(id,x,y,h,w=600){
   if(id==='图案库'||id>=labels.length+offset){
     const n=id==='图案库'?15:id-labels.length-offset;
     const img=get('detail/assets/patterns.png');
     const width=Math.min(w*1.75,h*5.8);
     if(img)g.drawImage(img,n%4*256,1024+Math.floor(n/4)*64,256,64,x-width/2,y-width/8,width,width/4);
     return;
   }
   if(typeof id==='string')id=labels.indexOf(id);
   const n=id>=labels.length?book[id-labels.length].name.length:labels[id].length;
   const fs=Math.min(40,Math.floor(246/n)),s=Math.min(h/fs,w/Math.min(250,n*fs+8));
   const crop=Math.min(256,n*fs+10);
   g.drawImage(ui,id%8*256+(256-crop)/2,Math.floor(id/8)*64,crop,63,x-s*crop/2,y-s*31.5,crop*s,63*s);
 }
 function number(s,x,y,h){
   g.fillStyle='#ffe4ad';g.font='bold '+h+'px '+app.font;g.textAlign='center';g.textBaseline='middle';g.fillText(s,x,y);
 }
 function panel(x,y,w,h,color){
   const r=Math.min(23,h/2);
   g.beginPath();g.moveTo(x-w/2+r,y-h/2);
   g.arcTo(x+w/2,y-h/2,x+w/2,y+h/2,r);g.arcTo(x+w/2,y+h/2,x-w/2,y+h/2,r);
   g.arcTo(x-w/2,y+h/2,x-w/2,y-h/2,r);g.arcTo(x-w/2,y-h/2,x+w/2,y-h/2,r);g.closePath();
   g.fillStyle=color;g.fill();
 }
 function btn(id,x,y,w,fn,on=false,h=86){
   panel(x,y,w,h,on?'#97501f':'#482818');
   text(id,x,y,30,w-17);
   controls.push({x,y,w,h,fn});
 }
 function circle(x,y,r,color){g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=color;g.fill()}
 function portrait(i,x,y,w){
   if(i>=offset){
     const n=i-offset,img=get('detail/assets/patterns.png');
     if(img)g.drawImage(img,n%4*256,Math.floor(n/4)*256,256,256,x-w/2,y-w/2,w,w);
     return;
   }
   const im=get('detail/assets/r'+Math.floor(i/64)+'.jpg');
   if(im)g.drawImage(im,i%8*128,Math.floor(i%64/8)*128,128,128,x-w/2,y-w/2,w,w);
 }
 function pick(i){
   fall=null;state=fresh(i);redo=[];menu=zoom=reference=empty=false;confirm=-1;save();
 }
 function gallery(){
   if(menu==='shapes'){
     text('图案库',0,-522,44);
     designs.forEach((item,n)=>{
       const i=n+offset,x=(n%3-1)*212,y=-356+Math.floor(n/3)*179;
       panel(x,y,193,166,state.i===i?'#8b4820':'#3f2418');
       portrait(i,x,y-18,113);text(labels.length+i,x,y+59,31,179);
       controls.push({x,y,w:193,h:166,fn:()=>{if(state.i===i)menu=false;else if(state.marks.length)confirm=i;else pick(i)}});
     });
     btn(17,0,510,218,()=>menu=false,true);return;
   }
   text('拉花图册',0,-520,45);
   for(let j=0;j<6;j++)btn(22+j,(j%3-1)*215,-416+Math.floor(j/3)*96,202,()=>{group=j;page=0},j===group);
   const all=group?book.map((r,i)=>r.game===group-1?i:-1).filter(i=>i>=0):featured;
   const pages=Math.ceil(all.length/9);
   all.slice(page*9,page*9+9).forEach((i,n)=>{
     const x=(n%3-1)*215,y=-143+Math.floor(n/3)*207;
     panel(x,y,198,196,state.i===i?'#8b4820':'#3f2418');
     portrait(i,x,y-20,136);text(labels.length+i,x,y+66,26,184);
     controls.push({x,y,w:198,h:196,fn:()=>{if(i===state.i)menu=false;else if(state.marks.length)confirm=i;else pick(i)}});
   });
   number((page+1)+' / '+pages,0,415,29);
   btn('上一页',-212,496,196,()=>page=(page+pages-1)%pages);
   btn('返回',0,496,192,()=>menu=false,true);
   btn('下一页',212,496,196,()=>page=(page+1)%pages);
 }
 function setView(){
   mag=1;fx=fy=0;
   if(!zoom||state.done||playing||!current()||state.free)return;
   const pts=current()[2];let l=150,r=-150,t=150,b=-150;
   for(let i=0;i<pts.length;i+=2){l=Math.min(l,pts[i]);r=Math.max(r,pts[i]);t=Math.min(t,pts[i+1]);b=Math.max(b,pts[i+1])}
   mag=limit(210/Math.max(1,r-l,b-t),1,3.25);fx=(l+r)/2;fy=(t+b)/2;
 }
 const X=x=>(x-fx)*1.86*mag,Y=y=>(y-fy)*1.86*mag;
 function line(pts,width,color,end=pts.length,start=0){
   if(pts.length<2)return;
   g.lineCap='round';g.lineJoin='round';g.lineWidth=width*1.86*mag;g.strokeStyle=color;
   let active=false;g.beginPath();
   for(let i=start;i<end;i+=2){
     const x=X(pts[i]),y=Y(pts[i+1]);
     if(mag>1&&dist(x,y)>278){active=false;continue}
     if(!active)g.moveTo(x,y);else g.lineTo(x,y);active=true;
   }
   g.stroke();
   if(end-start<=2&&active)circle(X(pts[start]),Y(pts[start+1]),g.lineWidth/2,color);
 }
 // Store gestures, not flattened pixels. A needle can only displace existing
 // material. Each contact stretches a small neighborhood along the drag.
 function pull(layers,needle){
   const path=needle.p;
   if(path.length<4)return false;
   const travel=[0];
   for(let j=2;j<path.length;j+=2)travel.push(travel.at(-1)+dist(path[j]-path[j-2],path[j+1]-path[j-1]));
   const total=travel.at(-1);
   if(total<2)return false;
   let moved=false;
   for(const m of layers){
     let hit=-1,at=0;
     const radius=m.w*.55+needle.w*.55+1.7;
     for(let j=0;j<path.length&&hit<0;j+=2){
       let near=radius;
       for(let i=0;i<m.p.length;i+=2){
         const d=dist(m.p[i]-path[j],m.p[i+1]-path[j+1]);
         if(d<near){near=d;hit=i;at=j}
       }
     }
     if(hit<0)continue;
     const reach=Math.min(104, (total-travel[at/2])*.91);
     if(reach<2)continue;
     moved=true;
     const x=m.p[hit],y=m.p[hit+1],w=m.widths?.[hit/2]||m.w;
     const tail=[],widths=[];
     for(let j=at+2;j<path.length;j+=2){
       const d=travel[j/2]-travel[at/2];
       const t=Math.min(1,d/reach);
       const f=Math.min(1,(reach-(travel[j/2-1]-travel[at/2]))/Math.max(.01,travel[j/2]-travel[j/2-1]));
       const px=path[j-2]+f*(path[j]-path[j-2]),py=path[j-1]+f*(path[j+1]-path[j-1]);
       const blend=Math.max(0,1-d/12);
       tail.push(px+(x-path[at])*blend,py+(y-path[at+1])*blend);
       widths.push(.13+(1.12*w+.22*needle.w)*(1-t)**1.32);
       if(t===1)break;
     }
     if(!m.widths)m.widths=Array(m.p.length/2).fill(m.w);
     // Stretch the strand up to the tip and fold back to the original contour.
     const back=[],ww=[];
     for(let j=tail.length-4;j>=0;j-=2){back.push(tail[j],tail[j+1]);ww.push(widths[j/2])}
     m.p.splice(hit+2,0,...tail,...back,x,y);
     m.widths.splice(hit/2+1,0,...widths,...ww,w);
     for(let j=0;j<m.p.length;j+=2){
       const d=dist(m.p[j]-x,m.p[j+1]-y);
       if(d>radius*2.5)continue;
       const f=.48*(1-d/(radius*2.5))**2;
       const n=Math.min(10,tail.length-2);
       m.p[j]+=f*(tail[n]-x);m.p[j+1]+=f*(tail[n+1]-y);
     }
   }
   return moved;
 }
 let cached=null,history=null;
 function material(){
   if(!playing&&history===state.marks&&cached?.length===state.marks.length&&cached.last===state.marks.at(-1))return cached.layers;
   let time=elapsed;
   const layers=[];
   for(const m of state.marks){
     if(!m.p.length)continue;
     const duration=.16+m.p.length*.003;
     const end=playing?Math.min(m.p.length,Math.ceil(time/duration*m.p.length/2)*2):m.p.length;
     const stroke={pen:m.pen,w:m.w,p:m.p.slice(0,end),widths:m.widths?.slice(0,end/2)};
     if(m.pen==='pin')pull(layers,stroke);else if(end)layers.push(stroke);
     if(playing){time-=duration;if(time<=0)break}
   }
   if(!playing){history=state.marks;cached={layers,length:history.length,last:history.at(-1)}}
   return layers;
 }
 function paintMarks(){
   let layers=material();
   if(grab?.m?.pen==='pin'){
     layers=layers.map(m=>({...m,p:m.p.slice(),widths:m.widths?.slice()}));
     grab.pulled=pull(layers,grab.m);
   }
   for(const m of layers)ribbon(m);
   if(grab?.m&&grab.m.pen!=='pin')ribbon(grab.m);
 }
 // Width samples follow the falling stream. Draw a continuous ribbon instead
 // of overlapping opaque dabs, so the edges can feather into the crema.
 function ribbon(m){
   const p=m.p,ww=m.widths;
   if(!ww||p.length<4||mag>1){line(p,ww?.[0]||m.w,palette[m.pen]);return}
   const n=ww.length,edge=[];
   let nx=0,ny=1;
   for(let j=0;j<n;j++){
     const i=j*2,a=Math.max(0,i-2),b=Math.min(p.length-2,i+2);
     const dx=p[b]-p[a],dy=p[b+1]-p[a+1],len=dist(dx,dy);
     if(len>.1){nx=-dy/len;ny=dx/len}
     const r=ww[j]*.93;
     edge.push([X(p[i]),Y(p[i+1]),nx*r,ny*r,r]);
   }
   const col=palette[m.pen];
   function band(size,alpha){
     g.globalAlpha=alpha;g.fillStyle=col;g.beginPath();
     for(let i=0;i<n;i++){const [x,y,u,v]=edge[i];if(!i)g.moveTo(x+u*size,y+v*size);else g.lineTo(x+u*size,y+v*size)}
     for(let i=n-1;i>=0;i--){const [x,y,u,v]=edge[i];g.lineTo(x-u*size,y-v*size)}
     g.closePath();g.fill();
     for(const i of [0,n-1])circle(edge[i][0],edge[i][1],edge[i][4]*size,col);
   }
   band(2.05,.09);band(1.42,.23);band(1,.89);g.globalAlpha=1;
 }
 let height=0,clock=0,fall=null;
 function pourLabel(i,y,h){
   const atlas=get('detail/assets/pour.png');
   if(atlas)g.drawImage(atlas,0,i*64,660,64,-330*h/34,y-32*h/34,660*h/34,64*h/34);
 }
 function stream(){
   if(playing||state.done||reference||menu||mag>1&&!grab)return;
   const m=grab?.m,live=m&&m.pen!=='pin'&&!grab.finished&&m.p.length;
   if(m?.pen==='pin'){
     const a=X(grab.x),b=Y(grab.y);
     g.beginPath();g.moveTo(a,b);g.lineTo(a+115,b-144);g.strokeStyle='#643b20';g.lineWidth=6;g.stroke();
     g.strokeStyle='#f1ebde';g.lineWidth=3;g.stroke();circle(a+115,b-144,9,'#d7ae78');return;
   }
   const guide=!state.free&&current()&&!grab;
   if(!live&&!fall&&!guide)return;
   const data=live?{a:m.p.at(-2),b:m.p.at(-1),pen:m.pen,speed:grab.speed}:fall||{a:current()[2][state.j],b:current()[2][state.j+1],pen:'milk',speed:0};
   const x=X(data.a),y=Y(data.b),s=live?1:fall?fall.t/.2:0;
   const side=live?grab.side:fall?fall.side:x>88?-1:1;
   const tilt=side*(.77+.037*Math.sin(clock*3)+.14*data.speed);
   const gap=69+height*39+(1-s)*15;
   const im=get('detail/assets/jug.png');
   g.save();g.translate(x,y);
   if(s>0){
     for(let i=0;i<2;i++){
       const t=(clock*1.65+.5*i)%1;
       g.globalAlpha=(1-t)*.46*s;
       g.beginPath();g.arc(0,0,8+t*(20+height*10),0,6.283);g.lineWidth=1.6;g.strokeStyle='#fff5d6';g.stroke();
     }
     g.globalAlpha=1;
   }
   g.rotate(tilt);
   if(im){
     const w=live||fall?159:103;
     g.globalAlpha=live||fall?1:.78;
     g.drawImage(im,-w/2,-gap-w*1.235,w,w*1.25);
     g.globalAlpha=1;
     if(data.pen!=='milk'){
       circle(0,-gap-w*.482,w*.385,data.pen==='ink'?'#502009':'#ba7840');
     }
   }
   if(s>0){
     const r=(6.7-1.42*height-2.4*data.speed)*s;
     const off=Math.sin(clock*9)*1.3;
     g.fillStyle=palette[data.pen];g.beginPath();g.moveTo(-r,-gap-5);
     g.bezierCurveTo(-r,-gap*.65,off-r*.6,-gap*.25,-r*.76,0);
     g.lineTo(r*.76,0);g.bezierCurveTo(off+r*.6,-gap*.25,r,-gap*.65,r,-gap-5);
     g.closePath();g.fill();
     g.strokeStyle='#ffffff76';g.lineWidth=1.3;g.beginPath();g.moveTo(-r*.5,-gap);g.lineTo(-r*.3,0);g.stroke();
     circle(0,0,r*1.15,palette[data.pen]);
   }
   g.restore();
 }
 function swell(dt){
   if(!grab?.m||grab.m.pen==='pin'||grab.finished)return;
   const m=grab.m,ww=m.widths;
   if(!ww.length)return;
   grab.speed*=Math.exp(-dt*10);
   const i=ww.length-1;
   const cap=(state.free?m.w*5.8:m.w*2.85)*(1-height*.27);
   ww[i]+=Math.max(0,cap-ww[i])*(1-Math.exp(-dt*2.25));
   for(let k=i-1;k>=Math.max(0,i-6);k--){
     const d=dist(m.p[k*2]-m.p[i*2],m.p[k*2+1]-m.p[i*2+1]);
     ww[k]=Math.max(ww[k],ww[i]*Math.max(0,1-d/Math.max(3,ww[i])));
   }
 }
 function addLiquid(m,x,y){
   m.p.push(Math.round(x),Math.round(y));
   if(m.pen!=='pin')m.widths.push(Math.round(10*m.w*(1-height*.26)*(1.57-.84*grab.speed))/10);
 }
 function cup(){
   g.drawImage(base,-493.3,-658,1033,1312);
   if(mag>1)circle(0,0,279,'#875332');
   if(!state.done&&!playing&&ghost&&!state.free){
     g.globalAlpha=.24;
     for(let k=state.k;k<count();k++)line(book[state.i].lines[k][2],1.45,'#fff5d9');
     g.globalAlpha=1;
   }
   paintMarks();stream();
   if(state.done||playing||state.free||!current()||grab?.finished)return;
   const pts=current()[2],j=state.j,n=pts.length;
   for(let i=j;i<n-2;i+=6)line(pts,1.55,'#fff3c2',Math.min(i+4,n),i);
   const x=X(pts[j]),y=Y(pts[j+1]);
   g.save();g.translate(X(pts[n-2]),Y(pts[n-1]));g.rotate(.785);g.fillStyle='#ffce69';g.fillRect(-7,-7,14,14);g.restore();
   circle(x,y,15,'#7d3e12');circle(x,y,12,'#ffcc59');circle(x,y,6,'#fff9dd');
 }
 function playback(){
   if(!state.marks.some(m=>m.p.length)){empty=true;return}
   playing=true;elapsed=0;reference=false;
 }
 function commit(m){
   m.after=snapshot();state.marks.push(m);redo=[];empty=false;save();
 }
 function next(){state.k++;state.j=0;if(!current())state.free=true}
 function lift(){
   if(grab?.m){
     if(grab.m.pen!=='pin'&&grab.m.p.length&&!grab.finished)fall={a:grab.m.p.at(-2),b:grab.m.p.at(-1),t:.2,pen:grab.m.pen,side:grab.side,speed:grab.speed};
     if(grab.finished)next();
     if(grab.m.widths)grab.m.widths=grab.m.widths.map(w=>Math.round(w*10)/10);
     if(grab.m.p.length){
       if(grab.m.pen!=='pin'||pull(material().map(m=>({...m,p:m.p.slice(),widths:m.widths?.slice()})),grab.m))commit(grab.m);
     }
   }
   grab=null;
 }
 function tools(){
   if(playing){panel(0,448,400,68,'#28150eef');text(34,0,448,34);return}
   if(state.done){
     panel(0,380,450,68,'#28150eef');text(32,0,380,34);
     btn('继续画',-212,498,196,()=>{state.done=false;save()});
     btn('回放',0,498,194,playback,true);btn('再来一杯',212,498,196,()=>menu=true);return;
   }
   const free=state.free;
   panel(0,344,424,61,'#28150eef');
   if(empty)text(46,0,344,30);
   else pourLabel(grab?.finished?2:free?(pen===3?5:4):state.j?3:current()[2].length<=8?1:0,344,29);
   if(free){
     for(let i=0;i<4;i++)btn(18+i,(i-1.5)*160,433,150,()=>pen=i,i===pen);
   }else{
     btn(zoom?2:1,-244,433,150,()=>zoom=!zoom,zoom);
     btn(ghost?3:4,-82,433,150,()=>ghost=!ghost,ghost);
     btn(7,80,433,150,()=>{const before=snapshot();next();commit({before,p:[]})});
     panel(242,433,150,86,'#482818');
     const atlas=get('detail/assets/pour.png');
     if(atlas)g.drawImage(atlas,245,576,170,64,167,405,150,56);
     controls.push({x:242,y:433,w:150,h:86,fn:()=>{state.free=true;zoom=false}});
   }
   btn(5,-260,530,115,()=>{const m=state.marks.pop();if(m){redo.push(m);restore(m.before);save()}});
   btn(6,-130,530,115,()=>{const m=redo.pop();if(m){state.marks.push(m);restore(m.after);save()}});
   btn(free&&current()?9:13,0,530,115,()=>{if(free&&current())state.free=false;else confirm=state.i});
   btn(10,130,530,115,playback);
   btn(11,260,530,115,()=>{if(state.marks.some(m=>m.p.length)){state.done=true;save()}else empty=true},true);
 }
 function board(){
   const i=state.i;
   portrait(i,-264,-500,117);
   controls.push({x:-264,y:-500,w:120,h:120,fn:()=>reference=!reference});
   text(labels.length+i,-89,-520,32,223);
   number(Math.min(count(),state.k+1)+' / '+count(),-89,-464,30);
   btn(0,254,-497,130,()=>{menu=true;reference=false},true);
   btn('图案库',109,-497,140,()=>{menu='shapes';reference=false},true);
   panel(0,-404,625,9,'#614025');const w=625*state.k/count();if(w>0)panel(-312.5+w/2,-404,w,9,'#ffce80');
   panel(-238,-345,136,63,'#086256');
   number('B04',-238,-345,34);
   if(reference){portrait(i,0,0,580);btn(17,0,420,224,()=>reference=false);return}
   if(!state.done&&!playing){
     panel(-87,-345,144,73,'#381e11ee');
     if(state.free)btn(47+size,-87,-345,144,()=>size=(size+1)%3,false,73);
     else text(current()[0]==='ink'?20:19,-87,-345,29);
     if(!state.free||pen!==3){panel(87,-345,144,73,'#381e11ee');pourHeight()}
   }
   tools();
 }
 function pourHeight(){
   const atlas=get('detail/assets/pour.png');
   if(atlas)g.drawImage(atlas,254,(6+height)*64,152,64,17,-375,140,60);
   controls.push({x:87,y:-345,w:144,h:83,fn:()=>height=(height+1)%3});
 }
 function move(x,y){
   const m=grab.m;
   if(grab.finished)return;
   if(state.free){
     if(dist(x,y)>145)return;
     const p=m.p;
     if(p.length&&dist(x-p.at(-2),y-p.at(-1))<1.3)return;
     addLiquid(m,x,y);return;
   }
   const pts=current()[2],j=state.j;
   let best=j,near=dist(x-pts[j],y-pts[j+1]);
   for(let i=j+2;i<Math.min(pts.length,j+34);i+=2){
     const d=dist(x-pts[i],y-pts[i+1]);if(d<near){best=i;near=d}
   }
   if(near>19/mag+5)return;
   if(pts.length<=8||best>=pts.length-6&&dist(x-pts.at(-2),y-pts.at(-1))<12)best=pts.length-2;
   for(let i=j+(m.p.length?2:0);i<=best;i+=2){
     addLiquid(m,pts[i]+limit(x-pts[best],-8,8)*.32,pts[i+1]+limit(y-pts[best+1],-8,8)*.32);
   }
   state.j=best;
   if(best===pts.length-2){grab.finished=true;app.vibrate()}
 }
 return {
   mount(a){app=host=a;cloud.start();get("detail/assets/jug.png");get("detail/assets/pour.png");get('detail/assets/crema.jpg');get('detail/assets/patterns.png');get('detail/assets/ui.png')},
   loaded(){return !!get('detail/assets/crema.jpg')&&!!get('detail/assets/ui.png')},
   unmount(){lift();host=null;app=null},
   cancelPress:lift,
   update(dt){
     clock+=dt;if(fall){fall.t-=dt;if(fall.t<=0)fall=null}
     if(grab?.m&&!grab.finished&&grab.m.pen!=='pin'){swell(dt);return true}
     if(fall)return true;
     if(playing){
       elapsed+=dt*1.6;
       if(elapsed>state.marks.reduce((s,m)=>s+(m.p.length ? .16+m.p.length*.003:0),0)+.4)playing=false;
       return playing;
     }
     return false;
   },
   onPointer(type,p,e){
     if(!app.box||!ui||!base)return;
     const x=(p.x-cx)/scale,y=(p.y-cy)/scale;
     const a=x/(1.86*mag)+fx,b=y/(1.86*mag)+fy;
     if(type==='pointerdown'){
       if(grab||!app.isPointInteractive(p))return;
       if(playing){playing=false;return}
       const btn=controls.find(c=>Math.abs(c.x-x)<c.w/2&&Math.abs(c.y-y)<c.h/2);
       if(btn){grab={btn,id:e.pointerId};return}
       if(menu||reference||confirm>=0||state.done||dist(x,y)>291)return;
       if(!state.free){
         const pts=current()[2];if(dist(a-pts[state.j],b-pts[state.j+1])>27/mag+4)return;
       }
       const ink=state.free?pens[pen]:(current()[0]==='ink'?'milk':'latte');
       const m={before:snapshot(),p:[],widths:ink==='pin'?undefined:[],pen:ink,w:state.free?[1.8,3.6,6][size]:current()[1]};
       fall=null;grab={m,id:e.pointerId,side:x>88?-1:1,speed:0,when:performance.now()};modified=true;move(a,b);
     }else if(grab&&grab.id===e.pointerId){
       if(type==='pointercancel'){lift();return}
       if(grab.m){
         const now=performance.now(),v=dist(a-grab.x,b-grab.y)/Math.max(8,now-grab.when);
         grab.speed=grab.speed*.54+.46*limit(v*2.65,0,1);grab.when=now;
         const n=Math.max(1,Math.ceil(dist(a-grab.x,b-grab.y)/3));
         for(let i=1;i<=n;i++)move(grab.x+(a-grab.x)*i/n,grab.y+(b-grab.y)*i/n);
       }
       if(type==='pointerup'){
         const c=grab.btn;lift();
         if(c&&Math.abs(c.x-x)<c.w/2&&Math.abs(c.y-y)<c.h/2)c.fn();
       }
     }
     if(grab){grab.x=a;grab.y=b}
     app.invalidate();
   },
   render(ctx){
     g=ctx;g.setTransform(1,0,0,1,0,0);g.fillStyle='#21110b';g.fillRect(0,0,app.canvas.width,app.canvas.height);
     ui=get('detail/assets/ui.png');base=get('detail/assets/crema.jpg');
     if(!app.box||!ui||!base)return;
     layout();setView();controls=[];app.applyDesignTransform(g);g.save();g.translate(cx,cy);g.scale(scale,scale);
     if(confirm>=0){
       text(confirm===state.i?36:35,0,-100,38);
       btn(37,-133,70,228,()=>confirm=-1);btn(38,133,70,228,()=>pick(confirm),true);
     }else if(menu)gallery();
     else {cup();board()}
     g.restore();
   }
 };
}
