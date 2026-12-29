/// <reference path="./.dy/dy.d.ts" />
import {pointerToCanvasUV} from './pointer-coordinates.js';
import {centeredBand,isPointInteractive,resolveSafeRegions} from './safe-layout.js';
import {createScene as createFeed} from './scenes/feed.js';
import {loadPicture,loadFonts,layout,begin,txt,panel} from './core/ui.js';
import {profile} from './core/profile.js';
import {makeAudio} from './core/sfx.js';
const ready=dy.deferFeedReady();
const canvas=document.createElement('canvas');
document.body.appendChild(canvas);
let name='feed',scene=null,visible=false,swapping=false,marked=false;
let snapshot=null,safeSub=null,raf=null,last=0,failed=false,requested=false,starting=null;
let detail=null,preloaded=false;
const app={
 canvas,w:720,h:1560,scale:1,scene:'feed',safe:null,regions:null,hits:[],press:null,uiTime:0,
 band(a,b,f=0){
   const r=centeredBand(a,b,this.regions,null,this.scene,{gap:6});
   // The detail player's own volume control can float over its bottom right
   // corner even when the SDK has no explicit avoidAreas for that scene.
   const limit=this.scene==='detail'&&b>this.h*.914?262:360;
   const half=Math.max(0,Math.min(360-r.left,r.right-360,limit)-f);
   return {x:360-half,w:half*2,left:360-half,right:360+half};
 },
 invalidate,
 session:{page:'home',previous:'',game:null,points:null,infoPage:0,selected:false},
 vibrate(){
   if(typeof dy.vibrateShort==='function')dy.vibrateShort({});
 }
};
const cloud=profile(()=>{app.sfx.sync();scene?.restore?.();invalidate()});
app.user=cloud.user;app.save=cloud.save;
app.sfx=makeAudio(app.user);
function size(){
 const dpr=Math.min(window.devicePixelRatio||1,2);
 const cw=Math.max(1,Math.round(window.innerWidth*dpr)),ch=Math.max(1,Math.round(window.innerHeight*dpr));
 const changed=canvas.width!==cw||canvas.height!==ch;
 if(canvas.width!==cw)canvas.width=cw;
 if(canvas.height!==ch)canvas.height=ch;
 app.scale=cw/app.w;app.h=ch/app.scale;app.dpr=dpr;
 const unit=dpr/app.scale;
 const tr=rect=>({left:rect.left*unit,right:rect.right*unit,top:rect.top*unit,bottom:rect.bottom*unit});
 const bounds={left:0,top:0,right:app.w,bottom:app.h};
 app.regions=resolveSafeRegions(bounds,snapshot,name,{transformRect:tr,fallbackBounds:bounds});
 app.safe=app.regions.safe;
 app.layout=layout(app);
 app.press=null;
 return changed;
}
size();
const ctx=canvas.getContext('2d');
function invalidate(){
 if(raf!==null||!visible||!app.cover)return;
 last=performance.now();raf=requestAnimationFrame(frame);
}
function frame(now){
 raf=null;if(!visible)return;
 const dt=Math.min(.09,Math.max(0,(now-last)/1000));last=now;app.uiTime+=dt;
 const moving=scene?.update(dt);
 draw();
 if(moving && visible && raf===null)raf=requestAnimationFrame(frame);
}
function preload(){
 if(preloaded||!visible||app.scene!=='feed')return;
 preloaded=true;
 getDetail().catch(err=>{preloaded=false;console.warn('[detail preload]',String(err))});
}
function draw(){
 if(!visible||!app.cover)return;
 begin(app,ctx);
 if(scene&&app.scene===name&&!failed)scene.render(ctx);
 else{
   const top=app.layout.top;
   const s=Math.min(720,app.layout.span*.75);
   ctx.drawImage(app.cover,(720-s)/2,top,s,s);
   const yy=top+s+14;
   const b=app.band(yy,yy+90,8);
   panel(ctx,b.x,yy,b.w,88,true);txt(ctx,failed?'载入失败，点此重试':'正在进入球场',360,yy+44,31,'#071531');
 }
 if(!marked&&scene&&app.scene===name&&app.hits.length>0&& !failed){
   marked=true;ready();void cloud.load();setTimeout(preload,0);
 }
}
function getDetail(){
 if(!detail)detail=import('./scenes/detail.js').catch(error=>{detail=null;throw error});
 return detail;
}
function switchScene(next){
 if(name!==next){
  scene?.unmount();scene=null;failed=false;app.press=null;app.hits=[];name=next;
 }
 app.scene=next;
 size();
 if(scene||swapping||!app.cover||!visible)return;
 if(name==='feed'){
    scene=createFeed(app);
    scene.mount();draw();invalidate();
    if(marked)setTimeout(preload,0);
    return;
 }
 swapping=true;
 getDetail().then(async mod=>{
   await mod.prepareScene();
   if(name!=='detail')return;
   scene=mod.createScene(app);scene.mount();failed=false;
 }).catch(err=>{console.warn('[进入球场]',String(err));failed=true})
 .finally(()=>{
    swapping=false;
    if(name==='feed'&&!scene)switchScene('feed');
    draw();invalidate();
 });
}
function relayout(){
 const changed=size();
 scene?.onLayout?.(changed);
 if(visible){draw();invalidate()}
}
function point(event){
 const uv=pointerToCanvasUV(event,canvas);
 if(!uv)return null;
 const p={x:uv.x*app.w,y:uv.y*app.h};
 return isPointInteractive(p,app.regions,null,name,{avoidGap:1})?p:null;
}
function hit(p){
 if(p)for(const h of app.hits){
   if(p.x>=h.x&&p.x<h.x+h.w&&p.y>=h.y&&p.y<h.y+h.h)return h;
 }
 return null;
}
function input(e){
 if(!visible||e.isPrimary===false)return;
 const p=point(e);
 if(failed&&p&&e.type==='pointerup'){
   failed=false;
   if(!app.cover)boot();else switchScene(name);
   return;
 }
 if(!scene||scene.blocked?.()||swapping||requested)return;
 if(e.type==='pointerdown'){
   const h=hit(p);
   app.press=h?{id:h.id,n:h.n,p,t:performance.now(),pointer:e.pointerId}:null;
   if(app.press)invalidate();
   return;
 }
 const down=app.press;
 if(!down||e.pointerId!==down.pointer)return;
 if(!p||e.type==='pointercancel'||Math.hypot(p.x-down.p.x,p.y-down.p.y)>24){
    app.press=null;invalidate();return;
 }
 if(e.type!=='pointerup')return;
 app.press=null;invalidate();
 const h=hit(p);
 if(!h||h.id!==down.id||h.n!==down.n||performance.now()-down.t>650)return;
 const result=scene.action(h.id,h.n);
 if(name==='feed'&&result==='detail'){
    requested=true;app.fromFeed=true;
    dy.enterDetail().catch(err=>{app.fromFeed=false;console.warn('[enter detail]',String(err))}).finally(()=>{requested=false});
 }
 draw();
}
for(const type of ['pointerdown','pointermove','pointerup','pointercancel'])canvas.addEventListener(type,input);
window.addEventListener('resize',()=>{if(!safeSub?.supportsChanges)snapshot=dy.refreshSafeArea();relayout()});
window.addEventListener('pagehide',e=>{if(!e.persisted)safeSub?.unsubscribe()});
async function boot(){
 if(starting)return;
 starting=Promise.all([loadPicture('assets/duel.png'),loadFonts()]);
 try{
    const [cover]=await starting;app.cover=cover;
    switchScene(name);draw();invalidate();
 }catch(err){
    failed=true;console.warn('[court resources]',String(err));begin(app,ctx);
    txt(ctx,'点此重新加载球场',360,app.h*.5,34,'#ffdf46');
 }finally{starting=null}
}
if(typeof dy.setPreferredFramesPerSecond==='function')dy.setPreferredFramesPerSecond(60);
safeSub=dy.watchSafeArea(s=>{snapshot=s;relayout()});
dy.onLifecycleChange(state=>{
  const before=visible;
  visible=state.visible;
  app.press=null;
  app.sfx.show(visible);
  if(!visible){
    if(raf!==null)cancelAnimationFrame(raf);
    raf=null;
    scene?.sleep?.();return;
  }
  const next=state.scene??'feed';
  if(next!==name)requested=false;
  switchScene(next);
  if(!before)last=performance.now();
  if(marked){void cloud.load();preload()}
  invalidate();
});
void boot();
