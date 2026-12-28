(function(){
'use strict';
const $=id=>document.getElementById(id),cvs=$('play'),screen=$('screen'),ui=$('ui'),ctx=cvs.getContext('2d',{alpha:false});
const {levels,chapters}=MoonBook,sound=MoonAudio,fg=$('finish'),modal=$('sheet'),stash='moon-mender.v1';
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b)),fmt=n=>String(n).padStart(2,'0');
const names=chapters.map((x,i)=>'第 '+(i+1)+' 章'),flavors=chapters.map(ch=>ch.color);
const read=()=>{try{return JSON.parse(localStorage.getItem(stash))||{}}catch{return {}}};
const old=read();
const keep={level:clamp(Number(old.level)|0,1,36),muted:old.muted===true,inks:levels.map((l,i)=>clamp((old.inks?.[i]??l.ink)|0,0,2)),skies:levels.map((l,i)=>clamp((old.skies?.[i]??l.sky)|0,0,6)),best:levels.map((_,i)=>clamp(old.best?.[i]|0,0,3)),records:levels.map((_,i)=>clamp(old.records?.[i]|0,0,10000))};
const save=()=>{try{localStorage.setItem(stash,JSON.stringify(keep))}catch{}};
let shelf=false,art,G,mode='',chapter=0,gesture=null,prev=0,raf=0,hidden=false,focusBack,liveNotice='',meterAt=0;

function say(msg){if(msg!==liveNotice){$('say').textContent=msg;liveNotice=msg}}
function event(name,strength=1,detail){
 sound.event(name,strength,detail);
 if(name==='tool')say(Kintsugi.phases[s.tool]+'，'+Kintsugi.how[s.tool]);
 else if(name==='win'){
  keep.best[s.level-1]=Math.max(keep.best[s.level-1],s.stars);
  keep.records[s.level-1]=Math.max(keep.records[s.level-1],s.grade);
  keep.inks[s.level-1]=s.ink;keep.skies[s.level-1]=s.sky;
  keep.level=s.level===36?(keep.best.findIndex(b=>!b)+1||1):s.level+1;save();
  say('第'+s.level+'关修好了，获得'+s.stars+'颗星。可以保存明信片。')
 }
}
const play=Kintsugi.studio(event),s=play.s;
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
 G=MoonPaint.layout(H,dpr,t,b);
 screen.style.width=w+'px';screen.style.height=h+'px';ui.style.height=H+'px';ui.style.transform='scale('+zoom+')';
 ui.style.setProperty('--top',G.top+'px');ui.style.setProperty('--bottom',G.bottom+'px');ui.classList.toggle('compact',G.short);
 cvs.width=Math.round(420*dpr);cvs.height=Math.round(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
 if(art)art.render(ctx,s,G,0)
}
function endGesture(){
 const prevPt=gesture;gesture=null;play.lift();keys.clear();keyboard=null;
 if(prevPt&&cvs.hasPointerCapture?.(prevPt.id))try{cvs.releasePointerCapture(prevPt.id)}catch{}
}
function reset(n,click=true,view=false){
 endGesture();
 if(view&&keep.best[n-1])play.archive(n,keep.inks[n-1],keep.skies[n-1],keep.best[n-1]);
 else play.reset(n,keep.inks[n-1],keep.skies[n-1]);
 meterAt=0;prev=0;fg.hidden=true;$('pause').hidden=false;
 $('counter').textContent=fmt(s.level)+' / 36';
 if(!view){keep.level=s.level;save()}
 if(click)sound.event('reset');
 say('第'+s.level+'关，'+s.L.name+'。'+s.L.hint);
 if(art){art.render(ctx,s,G,0);if(click)cvs.focus({preventScroll:true});resumeLoop()}
}
function stars(q){
 return [1,2,3].map(i=>'<svg class="'+(i>q?'empty':'')+'" viewBox="0 0 24 24" aria-hidden="true"><use href="#star"/></svg>').join('')
}
function wantNext(){
 if(s.phase!=='win')return;
 if(s.level===36)sheet('book');
 else reset(s.level+1)
}
function finish(){
 if(!fg.hidden)return;
 $('pause').hidden=true;
 $('advance').innerHTML=(s.level===36?'查看月册':'下一关')+'<svg><use href="#go"/></svg>';
 $('aux').textContent='重新修补';
 $('outcome').textContent=Kintsugi.inks[s.ink][0]+'  ·  '+keep.best.filter(Boolean).length+' / 36 幅';
 $('medals').innerHTML=stars(s.stars);$('medals').setAttribute('aria-label',s.stars+' 星');fg.hidden=false
}
function recolor(){
 play.changeInk(s.ink+1);
 if(s.phase==='win'){
  keep.inks[s.level-1]=s.ink;save();fg.hidden=true;finish()
 }
 art.render(ctx,s,G,0)
}
$('ink').onclick=()=>{unlock();recolor()};
$('sky').onclick=()=>{unlock();play.sky();keep.skies[s.level-1]=s.sky;save();art.render(ctx,s,G,0)};
$('print').onclick=()=>{
 if(s.phase!=='win')return;
 const png=art.card(s).toDataURL('image/png');
 $('canvasArt').src=png;
 $('download').href=png;$('download').download='给月亮补个洞-'+fmt(s.level)+'-'+s.L.name+'.png';
 sheet('post')
};
$('hideCard').onclick=()=>close();
$('list').onclick=()=>{shelf=false;showBook(chapter)};
$('album').onclick=()=>{shelf=true;showBook(chapter)};
function showBook(k){
 $('list').setAttribute('aria-pressed',String(!shelf));$('album').setAttribute('aria-pressed',String(shelf));
 chapter=(k+6)%6;
 $('total').textContent='已过 '+keep.best.filter(Boolean).length+'/36 · '+keep.best.reduce((a,b)=>a+b,0)+' 星';
 $('course').textContent=names[chapter]+' · '+chapters[chapter].name;
 $('desc').textContent=shelf?'点开修好的月亮，换线色、换夜景和存图。':chapters[chapter].help;
 [...$('tabs').children].forEach((el,i)=>el.setAttribute('aria-pressed',String(i===chapter)));
 $('rows').innerHTML=levels.filter(l=>l.chapter===chapter).map(l=>{
  const q=keep.best[l.id-1],r=keep.records[l.id-1];
  const info=shelf?(q?'打开明信片':'未修补'):(q?'已修好 · '+Kintsugi.inks[keep.inks[l.id-1]][0]:(l.frost?'扫霜 · 4 道工序':'3 道工序'));
  return '<button '+(shelf&&!q?'disabled ':'')+'data-level="'+l.id+'" aria-current="'+(l.id===s.level)+'" aria-label="第'+l.id+'关，'+l.name+'，'+q+'星"><span class="num">'+fmt(l.id)+'</span><span class="stars">'+stars(q)+'</span><span class="name">'+l.name+'</span><span class="time">'+info+'</span></button>'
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
 $('receipt').hidden=mode!=='book';$('pauseCard').hidden=mode!=='pause';$('souvenir').hidden=mode!=='post';
 ui.querySelector('header').inert=true;fg.inert=true;cvs.tabIndex=-1;
 if(which==='book'){shelf=s.phase==='win'&&s.level===36;showBook(s.L.chapter);$('close').focus({preventScroll:true})}
 else if(which==='post')$('hideCard').focus({preventScroll:true});
 else{
  $('pausedText').textContent='第 '+s.level+' 关 · '+s.L.name+'\n'+s.L.hint;
  $('resume').focus({preventScroll:true})
 }
}
function close(n,view=false){
 if(!mode)return;
 mode='';modal.hidden=true;
 ui.querySelector('header').inert=false;fg.inert=false;cvs.tabIndex=0;
 unlock();if(n)reset(n,true,view);
 const el=!n&&focusBack?.tagName==='BUTTON'&&!focusBack.hidden&&focusBack.offsetWidth?focusBack:cvs;
 el.focus({preventScroll:true});resumeLoop()
}
function openPause(){if(!mode&&s.phase!=='win')sheet('pause')}
$('tabs').innerHTML=chapters.map((ch,i)=>'<button data-chapter="'+i+'" aria-label="'+names[i]+' '+ch.name+'" style="--flavor:'+flavors[i]+'"><b></b>'+(i+1)+'</button>').join('');
$('tabs').onclick=e=>{const t=e.target.closest('[data-chapter]');if(t)showBook(+t.dataset.chapter)};
$('rows').onclick=e=>{const t=e.target.closest('[data-level]');if(t)close(+t.dataset.level,shelf)};
$('choose').onclick=()=>sheet('book');$('pause').onclick=openPause;
$('retry').onclick=()=>{if(art){unlock();reset(s.level)}};
$('mute').onclick=toggle;
$('close').onclick=$('resume').onclick=()=>close();
$('pauseAgain').onclick=()=>close(s.level);$('pausePick').onclick=()=>sheet('book');
$('advance').onclick=()=>{unlock();wantNext()};
$('aux').onclick=()=>{unlock();reset(s.level)};
modal.onclick=e=>{if(e.target===modal)close()};
function pos(e){
 const b=cvs.getBoundingClientRect(),X=(e.clientX-b.left)*420/b.width,Y=(e.clientY-b.top)*G.H/b.height;
 return {x:(X-210)/G.scale,y:(Y-G.cy)/G.scale,X,Y}
}
function valid(){return s.phase!=='win'}
const keys=new Set();let keyboard=null;
function down(e){
 if(mode||hidden||!art||gesture||!valid()||e.isPrimary===false||e.button!==0)return;
 e.preventDefault();unlock();
 const {x,y,X,Y}=pos(e),mid=Math.max(G.cy+G.R+43,G.caption);
 if(Math.abs(Y-mid)<24&&Math.abs(X-210)<118){
  if(s.phase==='ready'){
   const q=play.tip();play.press(...Kintsugi.turn(s,q.x,q.y));play.lift()
  }else if(s.tool===2)recolor();else play.hint();
  return
 }
 if(Y>G.lower-38||Math.hypot(x,y)>187){play.hint();return}
 keyboard=null;keys.clear();gesture={id:e.pointerId};
 try{cvs.setPointerCapture(e.pointerId)}catch{}
 play.press(x,y)
}
function move(e){
 if(!gesture||gesture.id!==e.pointerId||!valid())return;
 e.preventDefault();const packets=e.getCoalescedEvents?.();
 if(packets?.length)for(let p of packets){const {x,y}=pos(p);play.move(x,y)}
 const {x,y}=pos(e);play.move(x,y)
}
function up(e){
 if(gesture&&gesture.id===e.pointerId){
  if(e.type==='pointerup')move(e);
  gesture=null;play.lift()
 }
}
const directions={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
function kd(e){
 if(e.metaKey||e.ctrlKey||e.altKey||!art)return;
 const k=e.code;
 if(mode){
  if(['Escape','KeyL','KeyP'].includes(k)){e.preventDefault();if(!e.repeat)close()}
  else if((k==='ArrowLeft'||k==='ArrowRight')&&mode==='book'){e.preventDefault();showBook(chapter+(k==='ArrowLeft'?-1:1))}
  else if(k==='Tab'){
   const v=[...modal.querySelectorAll('button:enabled,a[href]')].filter(x=>x.offsetWidth>0),first=v[0],last=v.at(-1);
   if(document.activeElement===first&&e.shiftKey){e.preventDefault();last.focus()}
   else if(document.activeElement===last&&!e.shiftKey){e.preventDefault();first.focus()}
  }
  return
 }
 if(!directions[k]&&!['KeyL','KeyR','KeyM','KeyP','Space','Enter','Escape','KeyC','KeyH'].includes(k))return;
 if((k==='Enter'||k==='Space')&&e.target instanceof HTMLButtonElement&&e.target.matches(':focus-visible'))return;
 e.preventDefault();if(e.repeat)return;
 if(k==='KeyL'){sheet('book');return}
 if(k==='Escape'||k==='KeyP'){openPause();return}
 if(k==='KeyM'){toggle();return}
 unlock();
 if(k==='KeyR'){reset(s.level);return}
 if(gesture)return;
 if(k==='KeyC'){recolor();return}
 if(!valid()){if(k==='Enter'||k==='Space')wantNext();return}
 if(k==='KeyH'||!keyboard){
  const a=play.tip();keyboard=Kintsugi.turn(s,a.x,a.y);
  if(k==='KeyH'){play.hint();return}
 }
 if(k==='Space'||k==='Enter'){play.press(...keyboard);return}
 if(directions[k])keys.add(k)
}
function ku(e){
 keys.delete(e.code);
 if(!gesture&&['Space','Enter'].includes(e.code))play.lift()
}
function frame(t){
 raf=0;if(mode||hidden)return;
 const dt=prev?clamp((t-prev)/1000,0,.09):0;prev=t;
 if(keyboard&&keys.size&&valid()&&!gesture){
  let dx=0,dy=0;
  for(const k of keys){const d=directions[k];dx+=d[0];dy+=d[1]}
  keyboard[0]=clamp(keyboard[0]+dx*dt*145,-161,161);keyboard[1]=clamp(keyboard[1]+dy*dt*145,-161,161);
  if(s.held)play.move(...keyboard);
 }
 play.tick(dt);sound.tick(dt,s);
 if(!valid()&&gesture)endGesture();
 if(s.phase==='win'&&s.phaseTime>.19)finish();

 art.render(ctx,s,G,dt);
 if(keyboard&&valid()&&!s.held){
  ctx.save();ctx.lineWidth=2;ctx.beginPath();ctx.arc(210+G.scale*keyboard[0],G.cy+G.scale*keyboard[1],10,0,Math.PI*2);ctx.strokeStyle='#bc411b';ctx.stroke();ctx.restore()
 }
 if(s.phase==='win'&&s.phaseTime>3.2){sound.suspend();return}
 raf=requestAnimationFrame(frame)
}
function disappear(){
 if(hidden)return;hidden=true;
 if(art&&(s.phase==='play'||s.phase==='turn')&&!mode)sheet('pause');
 pauseLoop()
}
function appear(){if(document.hidden)return;hidden=false;resumeLoop()}
function pic(src){
 return new Promise((ok,bad)=>{const image=new Image();image.onload=()=>ok(image);image.onerror=bad;image.src=src})
}
async function init(){
 size();speaker();sound.enable(!keep.muted);
 try{
  const font=document.fonts?.load('43px Jade','给月亮补个洞').catch(()=>{});
  const [luna,lake,seasons]=await Promise.all([pic(MOON_IMG.luna),pic(MOON_IMG.lake),pic(MOON_IMG.seasons),font]);
  art=MoonPaint.create({luna,lake,seasons});
  reset(keep.level,false);
  cvs.addEventListener('pointerdown',down);cvs.addEventListener('pointermove',move,{passive:false});
  for(const e of ['pointerup','pointercancel','lostpointercapture'])cvs.addEventListener(e,up);
  cvs.addEventListener('contextmenu',e=>e.preventDefault());
  addEventListener('resize',()=>{endGesture();size()});addEventListener('keydown',kd);addEventListener('keyup',ku);
  addEventListener('blur',disappear);addEventListener('focus',appear);addEventListener('pagehide',disappear);addEventListener('pageshow',appear);
  document.addEventListener('visibilitychange',()=>document.hidden?disappear():appear());
  $('loading').hidden=true;
  resumeLoop();
  if(window.__moonObserver)window.__moonObserver({s,layout:()=>G,mode:()=>mode});
 }catch(e){console.error(e);$('loading').innerText='点这里重新打开';$('loading').onclick=()=>location.reload()}
}
init()
})();
