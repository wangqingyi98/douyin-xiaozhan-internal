(function(){
'use strict';
const $=id=>document.getElementById(id),cvs=$('play'),screen=$('screen'),ui=$('ui'),ctx=cvs.getContext('2d',{alpha:false});
const {levels,chapters}=PearlLevels,sound=PearlSound,fg=$('finish'),modal=$('sheet'),stash='pearl36.v1';
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b)),fmt=n=>String(n).padStart(2,'0');
const names=['原味奶茶','黑糖鲜奶','炭焙乌龙','芋泥鲜奶','抹茶拿铁','焦糖红茶'],flavors=['#e6b07a','#a56844','#cf9568','#d4a8ce','#99ac70','#ee8c38'];
const read=()=>{try{return JSON.parse(localStorage.getItem(stash))||{}}catch{return {}}};
const old=read();
const keep={level:clamp(Number(old.level)|0,1,36),muted:old.muted===true,best:levels.map((_,i)=>clamp(old.best?.[i]|0,0,3)),records:levels.map((_,i)=>clamp(old.records?.[i]|0,0,10000))};
const save=()=>{try{localStorage.setItem(stash,JSON.stringify(keep))}catch{}};
let art,tea,G,mode='',chapter=0,gesture=null,prev=0,raf=0,hidden=false,focusBack,liveNotice='',meterAt=0;
const keys=new Set();let keyX=0,keyY=0;
function say(msg){if(msg!==liveNotice){$('say').textContent=msg;liveNotice=msg}}
function event(name,strength=1,detail){
 sound.event(name,strength,detail);
 tea?.event?.(name,strength,detail);
 if(name==='warn')say('吸管准备吸了，往旁边躲');
 else if(name==='block')say(s.straws.length>1?'冰块挡住了吸管，留意另一根':'冰块暂时堵住了吸管');
 else if(name==='gulp')say('现在直接喝了，远离亮边');
 else if(name==='win'){
  keep.best[s.level-1]=Math.max(keep.best[s.level-1],s.stars);
  keep.level=s.level===36?(keep.best.findIndex(b=>!b)+1||1):s.level+1;save();
  say('第'+s.level+'关通过，获得'+s.stars+'颗星')
 }else if(name==='lose'){
  keep.records[s.level-1]=Math.max(keep.records[s.level-1],Math.round(s.elapsed*10));save();
  say(s.loss==='rim'?'从杯口喝走了':'被吸进去了')
 }
}
const play=PearlPlay.create(event),s=play.s;
const unlock=()=>{sound.enable(!keep.muted);if(!keep.muted)sound.unlock()};
function speaker(){
 $('mute').setAttribute('aria-label',keep.muted?'开声音':'关声音');
 $('loudIcon').setAttribute('href',keep.muted?'#mutedI':'#loud')
}
function toggle(){
 keep.muted=!keep.muted;save();unlock();speaker();if(!keep.muted)sound.event('tap')
}
function size(){
 const ww=innerWidth,hh=innerHeight;if(!ww||!hh)return;
 const desk=ww>=640&&hh>=620,h0=hh-(desk?26:0),w=Math.min(ww,h0/1.61,desk?490:620);
 const h=Math.min(h0,w*2.41),zoom=w/420,H=Math.round(h/zoom);
 const dpr=clamp(Math.ceil((window.devicePixelRatio||1)*zoom),1,2.5);
 const pad=getComputedStyle($('safe'));
 const t=desk?0:clamp((parseFloat(pad.paddingTop)||0)/zoom,0,53),b=desk?0:clamp((parseFloat(pad.paddingBottom)||0)/zoom,0,38);
 G=PearlArt.layout(H,dpr,t,b);
 screen.style.width=w+'px';screen.style.height=h+'px';ui.style.height=H+'px';ui.style.transform='scale('+zoom+')';
 ui.style.setProperty('--top',G.top+'px');ui.style.setProperty('--bottom',G.bottom+'px');ui.classList.toggle('compact',G.short);
 cvs.width=Math.round(420*dpr);cvs.height=Math.round(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
 if(art)art.render(ctx,s,G,0)
}
function endGesture(){
 const prevPt=gesture;gesture=null;play.lift();keys.clear();
 if(prevPt&&cvs.hasPointerCapture?.(prevPt.id))try{cvs.releasePointerCapture(prevPt.id)}catch{}
}
function reset(n,click=true){
 endGesture();play.reset(n);meterAt=0;prev=0;tea?.reset(s.level);fg.hidden=true;$('pause').hidden=false;
 $('counter').textContent=fmt(s.level)+' / 36';
 keep.level=s.level;save();
 if(click)sound.event('reset');
 say('第'+s.level+'关，'+s.L.name+'。'+s.L.hint+'，坚持'+s.L.duration+'秒。');
 if(art){art.render(ctx,s,G,0);if(click)cvs.focus({preventScroll:true});resumeLoop()}
}
function stars(q){
 return [1,2,3].map(i=>'<svg class="'+(i>q?'empty':'')+'" viewBox="0 0 24 24" aria-hidden="true"><use href="#star"/></svg>').join('')
}
function wantNext(){
 if(s.phase==='win'){
  if(s.level===36)sheet('book');
  else reset(s.level+1)
 }else if(s.phase==='lose')reset(s.level)
}
function finish(){
 if(!fg.hidden)return;
 const win=s.phase==='win';
 $('pause').hidden=true;
 $('advance').innerHTML=(win?(s.level===36?'查看成绩':'下一杯'):'再来一次')+'<svg><use href="#go"/></svg>';
 $('aux').textContent=win?'重玩本关':'选关';
 const txt=win?(s.level===36?'已过 '+keep.best.filter(Boolean).length+' / 36 关':s.closeCalls?'惊险脱身 '+s.closeCalls+' 次':s.blocks?'冰块救了我 '+s.blocks+' 次':'一次都没被吸住！'):s.loss==='rim'?'瞄准亮边的反方向逃':'别跟它比力气，往侧面躲';
 $('outcome').textContent=txt;$('medals').hidden=!win;$('medals').innerHTML=stars(s.stars);
 $('medals').setAttribute('aria-label',s.stars+' 星');fg.hidden=false;
}
function showBook(k){
 chapter=(k+6)%6;
 $('total').textContent='已过 '+keep.best.filter(Boolean).length+'/36 · '+keep.best.reduce((a,b)=>a+b,0)+' 星';
 $('course').textContent=names[chapter]+' · '+chapters[chapter].name;
 $('desc').textContent=chapters[chapter].description;
 [...$('tabs').children].forEach((el,i)=>el.setAttribute('aria-pressed',String(i===chapter)));
 $('rows').innerHTML=levels.filter(l=>l.chapter===chapter).map(l=>{
  const q=keep.best[l.id-1],r=keep.records[l.id-1];
  const info=q?'过关 · '+l.duration+' 秒':r?'坚持 '+(r/10).toFixed(1)+' / '+l.duration+' 秒':'躲过 '+l.duration+' 秒';
  return '<button data-level="'+l.id+'" aria-current="'+(l.id===s.level)+'" aria-label="第'+l.id+'关，'+l.name+'，'+q+'星"><span class="num">'+fmt(l.id)+'</span><span class="stars">'+stars(q)+'</span><span class="name">'+l.name+'</span><span class="time">'+info+'</span></button>'
 }).join('')
}
function pauseLoop(){
 cancelAnimationFrame(raf);raf=0;prev=0;endGesture();sound.suspend()
}
function resumeLoop(){
 if(!art||hidden||document.hidden||mode||raf)return;
 prev=0;raf=requestAnimationFrame(frame)
}
function sheet(which){
 if(!art)return;
 if(!mode)focusBack=document.activeElement;
 pauseLoop();mode=which;modal.hidden=false;
 $('receipt').hidden=mode!=='book';$('pauseCard').hidden=mode!=='pause';
 ui.querySelector('header').inert=true;fg.inert=true;cvs.tabIndex=-1;
 if(which==='book'){showBook(s.L.chapter);$('close').focus({preventScroll:true})}
 else{
  $('pausedText').textContent='第 '+s.level+' 关 · '+s.L.name+'\n'+s.L.hint;
  $('resume').focus({preventScroll:true})
 }
}
function close(n){
 if(!mode)return;
 mode='';modal.hidden=true;
 ui.querySelector('header').inert=false;fg.inert=false;cvs.tabIndex=0;
 unlock();if(n)reset(n);
 const el=!n&&focusBack?.tagName==='BUTTON'&&!focusBack.hidden&&focusBack.offsetWidth?focusBack:cvs;
 el.focus({preventScroll:true});resumeLoop()
}
function openPause(){if(!mode&&(s.phase==='ready'||s.phase==='play'))sheet('pause')}
$('tabs').innerHTML=chapters.map((ch,i)=>'<button data-chapter="'+i+'" aria-label="'+names[i]+' '+ch.name+'" style="--flavor:'+flavors[i]+'"><b></b>'+(i+1)+'</button>').join('');
$('tabs').onclick=e=>{const t=e.target.closest('[data-chapter]');if(t)showBook(+t.dataset.chapter)};
$('rows').onclick=e=>{const t=e.target.closest('[data-level]');if(t)close(+t.dataset.level)};
$('choose').onclick=()=>sheet('book');$('pause').onclick=openPause;
$('retry').onclick=()=>{if(art){unlock();reset(s.level)}};
$('mute').onclick=toggle;
$('close').onclick=$('resume').onclick=()=>close();
$('pauseAgain').onclick=()=>close(s.level);$('pausePick').onclick=()=>sheet('book');
$('advance').onclick=()=>{unlock();wantNext()};
$('aux').onclick=()=>{unlock();if(s.phase==='win')reset(s.level);else sheet('book')};
modal.onclick=e=>{if(e.target===modal)close()};
function pos(e){
 const b=cvs.getBoundingClientRect();
 return {x:((e.clientX-b.left)*420/b.width-210)/G.scale,y:((e.clientY-b.top)*G.H/b.height-G.cy)/G.scale}
}
function valid(){return s.phase==='ready'||s.phase==='play'}
function down(e){
 if(mode||hidden||!art||gesture||!valid()||e.isPrimary===false||e.button!==0)return;
 e.preventDefault();unlock();keys.clear();const a=pos(e),p=s.pearl;
 const direct=Math.hypot(a.x,a.y)<184,grab=Math.hypot(a.x-p.x,a.y-p.y)<p.r+13;
 const gain=direct?1:1.65;
 gesture={id:e.pointerId,x:a.x,y:a.y,dx:direct&&!grab?a.x:p.x,dy:direct&&!grab?a.y:p.y,gain,direct:direct&&!grab};
 try{cvs.setPointerCapture(e.pointerId)}catch{}
 play.press(gesture.dx,gesture.dy)
}
function move(e){
 if(!gesture||gesture.id!==e.pointerId||!valid())return;
 e.preventDefault();const a=pos(e),g=gesture;
 g.dx+=g.gain*(a.x-g.x);g.dy+=g.gain*(a.y-g.y);g.x=a.x;g.y=a.y;
 if(g.direct){g.dx=a.x;g.dy=a.y}
 else{const factor=Math.min(1,183/Math.max(1,Math.hypot(g.dx,g.dy)));g.dx*=factor;g.dy*=factor}
 play.move(g.dx,g.dy)
}
function up(e){
 if(gesture&&gesture.id===e.pointerId){
  if(e.type==='pointerup')move(e);
  gesture=null;play.lift()
 }
}
const directions={ArrowLeft:[-1,0],ArrowUp:[0,-1],ArrowRight:[1,0],ArrowDown:[0,1],KeyA:[-1,0],KeyW:[0,-1],KeyD:[1,0],KeyS:[0,1]};
function kd(e){
 if(e.metaKey||e.ctrlKey||e.altKey||!art)return;
 const k=e.code;
 if(mode){
  if(['Escape','KeyL','KeyP'].includes(k)){e.preventDefault();if(!e.repeat)close()}
  else if((k==='ArrowLeft'||k==='ArrowRight')&&mode==='book'){e.preventDefault();showBook(chapter+(k==='ArrowLeft'?-1:1))}
  else if(k==='Tab'){
   const v=[...modal.querySelectorAll('button')].filter(x=>x.offsetWidth>0),first=v[0],last=v.at(-1);
   if(document.activeElement===first&&e.shiftKey){e.preventDefault();last.focus()}
   else if(document.activeElement===last&&!e.shiftKey){e.preventDefault();first.focus()}
  }
  return
 }
 if(!directions[k]&&!['KeyL','KeyR','KeyM','KeyP','Space','Enter','Escape'].includes(k))return;
 if((k==='Enter'||k==='Space')&&e.target instanceof HTMLButtonElement&&e.target.matches(':focus-visible'))return;
 e.preventDefault();if(e.repeat)return;
 if(k==='KeyL'){sheet('book');return}
 if(k==='Escape'||k==='KeyP'){openPause();return}
 if(k==='KeyM'){toggle();return}
 unlock();
 if(k==='KeyR'){reset(s.level);return}
 if(gesture)return;
 if(k==='Space'||k==='Enter'){
  if(!valid())wantNext();
  else if(s.phase==='play')openPause();
  else{play.press(s.pearl.x,s.pearl.y);play.lift()}
  return;
 }
 if(valid()){
  if(!keys.size){keyX=s.pearl.x;keyY=s.pearl.y;play.press(keyX,keyY)}
  keys.add(k)
 }
}
function ku(e){if(keys.delete(e.code)&&!keys.size&&!gesture)play.lift()}
function frame(t){
 raf=0;if(mode||hidden)return;
 const dt=prev?clamp((t-prev)/1000,0,.09):0;prev=t;
 if(keys.size&&valid()){
  let x=0,y=0;for(const k of keys){x+=directions[k][0];y+=directions[k][1]}
  const v=335*dt/Math.max(1,Math.hypot(x,y));
  keyX+=v*x;keyY+=v*y;const scale=Math.min(1,174/Math.max(1,Math.hypot(keyX,keyY)));
  keyX*=scale;keyY*=scale;play.move(keyX,keyY)
 }
 play.tick(dt);sound.tick(dt,s);
 if(!valid()&&(gesture||keys.size))endGesture();
 if((s.phase==='win'&&s.phaseTime>.37)||(s.phase==='lose'&&s.phaseTime>.075))finish();
 if(s.phase==='play'&&s.time-meterAt>.6){meterAt=s.time;if(s.remaining<3)say('还有'+Math.ceil(s.remaining)+'秒')}
 art.render(ctx,s,G,dt);
 if((s.phase==='lose'||s.phase==='win')&&s.phaseTime>2.4){sound.suspend();return}
 raf=requestAnimationFrame(frame)
}
function disappear(){
 if(hidden)return;hidden=true;
 if(art&&s.phase==='play'&&!mode)sheet('pause');
 pauseLoop()
}
function appear(){if(document.hidden)return;hidden=false;resumeLoop()}
function pic(src){
 return new Promise((ok,bad)=>{const image=new Image();image.onload=()=>ok(image);image.onerror=bad;image.src=src})
}
async function init(){
 size();speaker();sound.enable(!keep.muted);
 try{
  const font=document.fonts?.load('43px PearlPop','救命我是最后一颗珍珠').catch(()=>{});
  const [glass,ice,liquid]=await Promise.all([pic(PEARL_ART.glass),pic(PEARL_ART.ice),pic(PEARL_ART.tea),font]);
  tea=PearlTea.create({picture:liquid,dpr:G.dpr,flow:play.flow});art=PearlArt.create({glass,ice},tea);
  reset(keep.level,false);
  cvs.addEventListener('pointerdown',down);cvs.addEventListener('pointermove',move,{passive:false});
  for(const e of ['pointerup','pointercancel','lostpointercapture'])cvs.addEventListener(e,up);
  cvs.addEventListener('contextmenu',e=>e.preventDefault());
  addEventListener('resize',()=>{endGesture();size()});addEventListener('keydown',kd);addEventListener('keyup',ku);
  addEventListener('blur',disappear);addEventListener('focus',appear);addEventListener('pagehide',disappear);addEventListener('pageshow',appear);
  document.addEventListener('visibilitychange',()=>document.hidden?disappear():appear());
  $('loading').hidden=true;
  resumeLoop();
  if(window.__pearlObserver)window.__pearlObserver({s,layout:()=>G,mode:()=>mode,renderer:()=>tea.mode,reason:()=>tea.reason});
 }catch(e){console.error(e);$('loading').innerText='点这里重新打开';$('loading').onclick=()=>location.reload()}
}
init()
})();
