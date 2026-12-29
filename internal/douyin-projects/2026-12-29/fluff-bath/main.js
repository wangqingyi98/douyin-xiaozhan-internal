import { pointerToCanvasUV } from './pointer-coordinates.js';
import { createCloudProgress } from './cloud-progress.js';
import { makeFeed } from './scenes/feed.js';
import { assets, loadRoom, readPng, friends, poster, label, sat, min, max, lim, round, cap, logo, bubble } from './bath.js';

const announceReady=dy.deferFeedReady();
const canvas=document.createElement('canvas');
document.body.appendChild(canvas);
const g=canvas.getContext('2d');
const view={h:800,w:420,screenWidth:0,screenHeight:0,top:0,k:1,offX:0,offY:0,stamp:0};
let snapshot=null, visible=false, scene='feed', current=null, detail=null, feed=null, startDetail=null;
let raf=null, then=0, ready=false, resuming=false, issue='', lastTry=0, stopped=false;
let mainReady=false, pendingBase=null;
const progress={found:friends.map(()=>false),last:-1};
const archive=createCloudProgress(()=>({v:1,found:progress.found.slice(),last:progress.last}),record=>{
 if(!record||!Array.isArray(record.found))return;
 for(let i=0;i<friends.length;i++)if(record.found[i]===true)progress.found[i]=true;
 if(progress.last<0&&Number.isInteger(record.last)&&friends[record.last])progress.last=record.last;
 if(detail)detail.onRestore();
});
const api={view,canvas,g,progress,archive,invalidate,enter,preload,
 vibrate(){if(typeof dy.vibrateShort==='function')dy.vibrateShort({})}};
const safeAreaSub=dy.watchSafeArea(next=>{snapshot=next;layout();});
function layout(){
 const d=Math.min(window.devicePixelRatio||1,2);
 const w=max(1,window.innerWidth),h=max(1,window.innerHeight);
 const W=round(w*d),H=round(h*d);
 if(W!==canvas.width)canvas.width=W;
 if(H!==canvas.height)canvas.height=H;
 const inGame=scene==='detail',span=inGame?.12:.2;
 const fallback={left:w*span,right:w*(1-span),top:h*.15,bottom:h*(inGame?.9:.75)};
 const safe=snapshot?.safeArea||fallback;
 const scale=W/420;
 const scaled=(x)=>x*d/scale;
 const fullHeight=H/scale;
 const bounds={top:scaled(safe.top),bottom:scaled(safe.bottom),left:scaled(safe.left),right:scaled(safe.right)};
 const avoid=(snapshot?.avoidAreas||[]).map(a=>({top:scaled(a.top),bottom:scaled(a.bottom),left:scaled(a.left),right:scaled(a.right)}));
 function band(t,b){
   let half=min(210-bounds.left,bounds.right-210);
   for(const a of avoid){
     if(a.bottom+5<t||a.top-5>b)continue;
     if(a.right<=210)half=min(half,210-a.right-5);
     if(a.left>=210)half=min(half,a.left-215);
   }
   return max(0,half)
 }
 // All controls stay inside the safe bands. The bath extends into the margins.
 let top=0,zoom=1,hgame=fullHeight;
 if(inGame){
   top=max(0,bounds.top-9);
   for(const a of avoid)if(a.top<bounds.top+52&&a.bottom<fullHeight*.30)top=max(top,a.bottom+2);
   const bot=min(fullHeight,bounds.bottom+8);
   const freeH=max(330,bot-top);
   const sw=band(top+12,bot-10);
   zoom=min(1,freeH/706,max(.62,sw/200));
   hgame=lim(freeH/zoom,706,993);
   top+=max(0,(freeH-hgame*zoom)*.5);
 }
 const k=scale*zoom;
 Object.assign(view,{h:hgame,fullHeight,screenWidth:W,screenHeight:H,k,offX:(W-420*k)/2,offY:top*scale,top,
  bounds,band,avoid,zoom,scale});
 view.stamp++;
 if(current)current.resize();
 invalidate()
}
function transform(){
 g.setTransform(view.k,0,0,view.k,view.offX,view.offY);
 g.lineJoin=g.lineCap='round';g.imageSmoothingEnabled=true;
}
function display(){
 transform();
 if(mainReady&&current&&current.ready()){
   current.paint();
   if(!ready){
     ready=true;announceReady();
     setTimeout(()=>{void archive.start();preload()},0)
   }
 }else{
   poster(g,view,issue);
 }
}
function invalidate(){
 if(visible&&!stopped&&raf===null)raf=requestAnimationFrame(frame)
}
function frame(ms){
 raf=null;
 if(!visible||stopped)return;
 const dt=then?lim((ms-then)/1000,.001,.067):1/60;then=ms;
 if(current&&current.ready())current.tick(dt);
 display();
 invalidate()
}
function preload(){
 if(!mainReady||detail||startDetail)return;
 startDetail=import('./scenes/detail.js').then(mod=>mod.makeDetail(api)).then(obj=>{
    detail=obj;startDetail=null;
    if(scene==='detail'&&visible){current=detail;detail.resize();detail.resume();invalidate()}
 }).catch(err=>{
    startDetail=null;
    if(scene==='detail')issue='点一下，重新接洗澡水';
    console.warn('[毛球澡堂] 详情加载失败',err)
 })
}
function activate(which){
 if(scene!==which&&current)current.pause();
 scene=which;issue='';current=which==='feed'?feed:detail;
 layout();
 if(!mainReady){load();return}
 if(current)current.resume();
 if(which==='detail')preload();
 invalidate()
}
function load(){
 if(pendingBase)return;
 pendingBase=loadRoom().then(()=>{
  mainReady=true;feed=makeFeed(api);pendingBase=null;
  activate(scene)
 }).catch(error=>{
  pendingBase=null;issue='点一下，重新打开澡堂';
  console.warn('[毛球澡堂] 浴室素材读取失败',error);invalidate()
 })
}
function enter(){
 if(resuming||!visible||scene!=='feed')return;
 resuming=true;
 dy.enterDetail().catch(err=>{console.warn('[毛球澡堂] 打开失败',err);if(feed)feed.error()})
   .finally(()=>{resuming=false})
}
for(const kind of ['pointerdown','pointermove','pointerup','pointercancel']){
 canvas.addEventListener(kind,e=>{
  if(!visible)return;
  const p=pointerToCanvasUV(e,canvas);
  if(!p)return;
  const x=(p.x*canvas.width-view.offX)/view.k,y=(p.y*canvas.height-view.offY)/view.k;
  if(issue&&kind==='pointerup'&&performance.now()-lastTry>350){
    lastTry=performance.now();issue='';if(!mainReady)load();else preload();return
  }
  if(current)current.input(kind,{x,y,id:e.pointerId??1});
  if(kind!=='pointermove')invalidate()
 })
}
window.addEventListener('resize',()=>{if(!safeAreaSub?.supportsChanges)snapshot=dy.refreshSafeArea();layout()});
window.addEventListener('pagehide',event=>{
 if(event&&event.persisted)return;
 stopped=true;safeAreaSub?.unsubscribe();if(current)current.pause();
 if(raf!==null)cancelAnimationFrame(raf);raf=null
});
if(typeof dy.setPreferredFramesPerSecond==='function')dy.setPreferredFramesPerSecond(60);
dy.onLifecycleChange(state=>{
 visible=!!state.visible;
 if(!visible){
   if(current)current.pause();
   then=0;if(raf!==null)cancelAnimationFrame(raf);raf=null;return
 }
 if(state.type==='show'&&ready)void archive.start();
 activate(state.scene==='detail'?'detail':'feed')
});
