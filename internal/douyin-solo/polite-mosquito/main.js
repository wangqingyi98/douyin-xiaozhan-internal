/// <reference path="./.dy/dy.d.ts"/>
import { createCloudProgress } from './cloud-progress.js';
import { pointerToCanvasUV } from './pointer-coordinates.js';
import { createFeed } from './scenes/feed.js';
const mark=dy.deferFeedReady();
const canvas=document.createElement('canvas');
document.body.appendChild(canvas);
let W=420,H=840,res=1,view=1,snapshot=null,safe=null,avoid=[];
const clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
function viewport(){
 const w=Math.max(window.innerWidth,1),h=Math.max(window.innerHeight,1);
 res=clamp(window.devicePixelRatio||1,1,2);view=w/W;H=h/view;
 const nw=Math.round(w*res),nh=Math.round(h*res);
 if(canvas.width!==nw)canvas.width=nw;
 if(canvas.height!==nh)canvas.height=nh;
 function box(r){return {left:r.left/view,top:r.top/view,right:r.right/view,bottom:r.bottom/view}}
 const feed=wanted==='feed';
 safe=snapshot?.safeArea?box(snapshot.safeArea):{left:feed?68:28,right:feed?352:392,top:H*.15,bottom:H*(feed?.75:.90)};
 avoid=(snapshot?.avoidAreas||[]).map(box)
}
let wanted='feed',frame=null,paused=false,now=0,notified=false,startBusy=false;
let room=null,err='',roomPromise=null,roomModule=null,feedReady=false;
const paper='#fff1ca',ink='#421d12';
viewport();
const ctx=canvas.getContext('2d');
// This reader only accepts progress made by the same independent game.
const id='polite-mosquito';
const book={p:{level:1,best:Array(36).fill(0)},mute:false};
let touched=false,dirty=false,prefs=false;
const cloud=createCloudProgress(()=>({v:1,id,p:book.p,mute:book.mute}),data=>{
 const p=book.p,old=data?.p;
 if(data?.v!==1||data.id!==id||!Array.isArray(old?.best)||old.best.length!==36)return;
 if(!prefs)book.mute=data.mute===true;
 if(!touched&&!dirty)p.level=clamp(old.level|0,1,36);
 if(!dirty&&Number.isInteger(old.recent))p.recent=clamp(old.recent,1,36);
 for(const key of ['styles','inks','skies','records']){
  if(!Array.isArray(old[key]))continue;
  if(!Array.isArray(p[key]))p[key]=[];
  for(let j=0;j<36;j++){
   if(old[key][j]==null)continue;
   if(!dirty||!p.best[j]&&old.best[j]>0)p[key][j]=old[key][j]
  }
 }
 for(let j=0;j<36;j++)p.best[j]=Math.max(p.best[j],clamp(old.best[j]|0,0,3));
 room?.restored?.(!touched&&!dirty);scheduleFrame()
});
function save(which){if(which==='mute')prefs=true;else dirty=true;cloud.changed()}
function touch(){touched=true}
function font(url,name){
 return Promise.resolve().then(async()=>{
  let family=dy.loadFont?.(url);
  if(!family&&typeof FontFace==='function'&&document.fonts){
   const face=await new FontFace(name,'url('+url+')').load();document.fonts.add(face);family=face.family
  }
  return family?JSON.stringify(family)+',sans-serif':'sans-serif'
 }).catch(()=>'sans-serif')
}
function image(source){
 return new Promise((resolve,reject)=>{
  const pic=new Image();let done=false;
  const end=(ok)=>{if(done)return;done=true;clearTimeout(timer);pic.onerror=pic.onload=null;if(ok)resolve(pic);else reject(new Error('图片未就绪 '+source))};
  const timer=setTimeout(()=>end(false),12500);pic.onload=()=>end(true);pic.onerror=()=>end(false);pic.src=source
 })
}
function rect(c,x,y,w,h,r,bg,border,lw=1){
 if(!(w>0&&h>0))return;r=Math.min(w/2,h/2,Math.max(0,r));
 c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);
 c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();
 if(bg){c.fillStyle=bg;c.fill()}if(border){c.lineWidth=lw;c.strokeStyle=border;c.stroke()}
}
function text(c,str,x,y,size,color,weight=700,maxWidth=400,align='center',family='sans-serif'){
 c.save();c.textAlign=align;c.textBaseline='middle';
 const label=String(str);c.font=weight+' '+size+'px '+family;
 const width=c.measureText(label).width;
 if(width>maxWidth)c.font=weight+' '+Math.max(7,size*maxWidth/width)+'px '+family;
 c.fillStyle=color;c.fillText(label,x,y);c.restore()
}
function thumb(c,pic,x,y,w,h,yFrac=.49){
 if(!pic||!pic.width||!pic.height||!w||!h)return;
 const a=Math.min(pic.width/w,pic.height/h),sw=w*a,sh=h*a;
 c.drawImage(pic,(pic.width-sw)*.5,(pic.height-sh)*yFrac,sw,sh,x,y,w,h)
}
function allowed(x,y){
 if(x<safe.left||x>safe.right||y<safe.top||y>safe.bottom)return false;
 return !avoid.some(r=>x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom)
}
function band(y0,y1,gap=4){
 let a=safe.left,b=safe.right;
 for(const r of avoid){
  if(r.top>y1+gap||r.bottom<y0-gap)continue;
  if(r.right<=210)a=Math.max(a,r.right+gap);
  else if(r.left>=210)b=Math.min(b,r.left-gap)
 }
 return Math.max(0,2*Math.min(210-a,b-210))
}
function enter(){
 if(startBusy||wanted!=='feed')return;
 startBusy=true;
 Promise.resolve(dy.enterDetail()).catch(()=>{startBusy=false;scheduleFrame()}).finally(()=>{startBusy=false})
}
let pulse=0;
const app={ctx,rect,text,thumb,allowed,band,image,font,enter,book,save,touch,invalidate:scheduleFrame,clamp,W,
 get H(){return H},get safe(){return safe},get avoid(){return avoid},get dpr(){return res},get pixel(){return res*view},
 hero:null,face:'sans-serif',sans:'sans-serif',
 buzz(){const t=performance.now();if(t-pulse>90){pulse=t;try{dy.vibrateShort?.({type:'light'})}catch{}}}
};
const feed=createFeed(app);
function requestRoom(){
 if(roomModule)return Promise.resolve(roomModule);
 if(!roomPromise)roomPromise=import('./scenes/detail.js').then(mod=>{roomModule=mod;return mod}).finally(()=>{roomPromise=null});
 return roomPromise
}
function openRoom(){
 if(room){room.resume();scheduleFrame();return}
 err='';
 requestRoom().then(m=>{
  if(!room)room=m.createDetail(app);
  if(wanted==='detail'&&!paused)room.resume();
  scheduleFrame()
 }).catch(e=>{console.warn('详情加载失败',e);err='再试一次';scheduleFrame()})
}
function scheduleFrame(){
 if(!paused&&frame===null)frame=requestAnimationFrame(draw)
}
function draw(t){
 frame=null;if(paused)return;
 const dt=now?clamp((t-now)/1000,0,.09):0;now=t;
 ctx.setTransform(view*res,0,0,view*res,0,0);
 ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.save();
 let animate=false,canShow=false;
 if(wanted==='feed'){
  animate=feed.draw(dt);canShow=feedReady;
 }else if(room){
  animate=room.draw(dt);canShow=true
 }else{
  ctx.fillStyle=paper;ctx.fillRect(0,0,420,H);
  text(ctx,err||'正在打开挑战…',210,H*.5,21,ink,700,260,'center',app.sans)
 }
 ctx.restore();
 if(canShow&&!notified){
  notified=true;mark();
  setTimeout(()=>{void cloud.start();if(wanted==='feed')requestRoom().catch(()=>{})},0)
 }
 if(animate)scheduleFrame();else now=0
}
function resize(){viewport();scheduleFrame()}
const sub=dy.watchSafeArea(v=>{snapshot=v;resize()});
window.addEventListener('resize',resize);
window.addEventListener('pagehide',e=>{if(!e?.persisted)sub?.unsubscribe()});
for(const ev of ['pointerdown','pointermove','pointerup','pointercancel']){
 canvas.addEventListener(ev,e=>{
  if(paused)return;
  const uv=pointerToCanvasUV(e,canvas);if(!uv)return;
  const x=uv.x*420,y=uv.y*H,k=e.pointerId??0,type=ev.slice(7);
  if(type==='down'&&!allowed(x,y))return;
  if(wanted==='feed'){if(feedReady)feed.input(type,x,y,k)}
  else if(room)room.input(type,x,y,k);
  else if(err&&type==='up')openRoom();
  if(type!=='move')scheduleFrame()
 })
}
if(typeof dy.setPreferredFramesPerSecond==='function')dy.setPreferredFramesPerSecond(60);
dy.onLifecycleChange(e=>{
 const next=e.scene||'feed',was=paused,changed=next!==wanted;paused=!e.visible;
 if(changed||paused){feed.cancel();if(wanted==='detail')room?.suspend()}
 wanted=next;now=0;viewport();
 if(paused){if(frame!==null)cancelAnimationFrame(frame);frame=null;return}
 if(e.type==='show'&&notified)void cloud.start();
 if(next==='detail'&&(changed||was||!room))openRoom();
 scheduleFrame()
});
Promise.all([
 font('fonts/heading.ttf','SoloTitle').then(v=>app.face=v),
 font('fonts/ui.ttf','SoloUI').then(v=>app.sans=v),
 image('faces/hero.png').then(pic=>app.hero=pic).catch(()=>{})
]).then(()=>{feedReady=true;scheduleFrame()});
scheduleFrame();

