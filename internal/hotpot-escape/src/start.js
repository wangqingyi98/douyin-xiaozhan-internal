(function(){
'use strict';
const {clamp}=Hotpot,{chapters,levels}=HotpotDishes;
const {min,max,hypot,floor,ceil,round}=Math;
const $=id=>document.getElementById(id),app=$('app'),canvas=$('pan'),pad=$('pad'),knob=$('knob');
const code=n=>String(n).padStart(2,'0'),saveKey='hotpot-escape.v1';
function image(src){
 return new Promise((resolve,reject)=>{
  const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src=src
 })
}
function saved(){
 let raw=null,records=Array(36).fill(null);
 try{raw=JSON.parse(localStorage.getItem(saveKey))}catch{}
 if(raw&&Array.isArray(raw.records)){
  raw.records.slice(0,36).forEach((r,i)=>{
   if(r&&Number.isInteger(r.stars)&&r.stars>=1&&r.stars<=3&&Number.isFinite(r.time)&&r.time>0&&Number.isFinite(r.peak)&&r.peak>=0&&r.peak<=100)
    records[i]={stars:r.stars,time:r.time,peak:r.peak}
  })
 }
 return {current:clamp(raw?.current|0,1,36),muted:raw?.muted===true,records}
}
function start([table,atlas]){
 const data=saved(),audio=HotpotAudio.create(data.muted),keys=new Set();
 const play=Hotpot.create((name,strength)=>{audio.event(name,strength);view.onEvent(name,strength)});
 const s=play.s,view=HotpotView.create(play,{table,atlas},canvas),scene=view.metrics;
 const put=(id,text)=>{const el=$(id);if(el.textContent!==text)el.textContent=text};
 let input=null,last=0,zoom=1,pips=[],modal='',prev='',chapter=0,shown='';
 const storage=()=>{try{localStorage.setItem(saveKey,JSON.stringify(data))}catch{}};
 function closeTouch(cancel=true){
  if(input)try{input.el.releasePointerCapture(input.id)}catch{}
  input=null;keys.clear();play.lift(cancel);
  pad.classList.remove('active');knob.style.transform=''
 }
 function layout(){
  const vw=window.innerWidth,vh=window.innerHeight,env=getComputedStyle($('insets'));
  zoom=min(vw/420,vh/670,1.216);
  const h=vh/zoom,top=parseFloat(env.paddingTop)/zoom||0,bottom=parseFloat(env.paddingBottom)/zoom||0;
  app.style.left=(vw-420*zoom)*.5+'px';app.style.height=h+'px';
  app.style.transform='scale('+zoom+')';
  const {y,z}=view.resize(h,top,bottom,max(1,zoom*window.devicePixelRatio));
  const navTop=top+clamp(h*.022,11,23),navEnd=navTop+41,titleEnd=y-198*z;
  const titleRoom=titleEnd-navEnd;
  const deck=y+213*z,foot=bottom+clamp(h*.016,8,21),room=h-deck-foot;
  for(const [name,value] of Object.entries({top:navTop,title:(navEnd+titleEnd)*.5,size:clamp(titleRoom*.42,35,54),
    gap:clamp((titleRoom-83)*.18,5,19),deck,base:foot,pad:clamp((room-45)*.59,53,80)}))
   app.style.setProperty('--'+name,value+'px');
  if(modal)view.paint(0)
 }
 function soundUI(){
  $('audioIcon').setAttribute('href',data.muted?'#audioOff':'#audioOn');
  $('mute').setAttribute('aria-label',data.muted?'开启声音':'静音');
  $('mute').setAttribute('aria-pressed',String(data.muted))
 }
 function toggleSound(){data.muted=!data.muted;audio.mute(data.muted);soundUI();storage()}
 function stars(n){return '★'.repeat(n)+'<span class="dim">'+'★'.repeat(3-n)+'</span>'}
 function restore(){
  $('veil').hidden=true;modal='';last=0;
  if(!document.hidden&&s.phase==='play')audio.suspend(false)
 }
 function go(n){
  closeTouch();play.reset(n);view.reset();restore();audio.suspend(false);
  data.current=s.level;storage();put('counter',code(s.level));put('name',s.L.name);
  put('seal',s.L.gate?'鸳鸯':s.L.chapter===5?'大捞':'开涮');
  $('pips').innerHTML='<i><b></b></i>'.repeat(s.L.total);pips=Array.from($('pips').querySelectorAll('b'));
  shown='';status();view.paint(0);last=0
 }
 function finish(){
  const id=s.level-1,old=data.records[id];
  data.records[id]={stars:max(old?.stars||0,s.stars),
   time:min(old?.time||Infinity,round(s.elapsed*100)/100),peak:min(old?.peak||Infinity,round(s.peak*10)/10)};
  storage()
 }
 function status(){
  const h=$('hint'),a=s.attack;
  let msg=s.L.hint,tone='';
  if(s.phase==='play'){
   if(s.hot>.01){msg='要浮起来了，快贴冻豆腐！';tone='alarm'}
   else if(a&&!a.done&&!a.fake){
    msg=(a.ladle?'漏勺':'筷子')+(a.lock?'锁定！快游出红圈':'在追你，等红圈锁定');
    if(a.lock)tone='alarm'
   }else if(a&&!a.done&&a.fake)msg='虚线是假动作，继续游';
   else if(s.final){msg=a?.done?'躲过去了！':'最后一捞，先别停！';tone='alarm'}
   else if(s.stuck)msg='隔板挡住了，从箭头缺口穿过';
   else if(s.wrong>.01&&!s.cold){msg='先贴亮着的 '+(s.count+1)+' 号豆腐';tone='cool'}
   else if(s.cold){msg='贴住别动，等蓝圈转满';tone='cool'}
   else if(s.heat>=82){msg='太烫了！快贴冻豆腐';tone='alarm'}
   else if(s.lastColdAge<.94){msg=s.L.ordered?'下一块是 '+(s.count+1)+' 号豆腐':'冰镇成功，再找下一块';tone='cool'}
   else if(s.L.ordered)msg='先贴 '+(s.count+1)+' 号豆腐，按数字顺序降温';
   else if(s.L.gate&&s.white){msg='白汤升温慢，从箭头处换锅';tone='cool'}
   else if(s.level===1)msg='贴近豆腐，等蓝圈转满'
  }else if(s.phase==='caught'||s.phase==='lose')msg=s.reason==='net'?'这一捞没躲掉':s.reason==='boil'?'熟透了，浮起来啦':'被筷子夹住了';
  else if(s.phase==='escaped'||s.phase==='win'){msg='全身而退！';tone='cool'}
  if(h.dataset.tone!==tone)h.dataset.tone=tone;
  put('hint',msg);put('temp',floor(s.heat)+'%');put('chilled',s.count+' / '+s.L.total);
  const q=round(s.heat*5);
  if($('fill').dataset.q!==String(q)){
   $('fill').dataset.q=q;$('fill').style.transform='scaleX('+q/500+')';
   $('meters').classList.toggle('hot',q>=410)
  }
  for(let i=0;i<pips.length;i++){
   const v=i<s.count?1:i===s.count?max(...s.pads.map(f=>f.done?0:f.charge)):0;
   if(pips[i].value!==v){pips[i].value=v;pips[i].style.transform='scaleX('+v+')'}
  }
  if(shown!==s.phase){
   shown=s.phase;app.dataset.phase=shown;
   if(shown==='escaped'){closeTouch();finish()}
   if(shown==='caught')closeTouch();
   if(shown==='lose'||shown==='win')show(shown)
  }
 }
 function dialog(kind){
  closeTouch();modal=kind;const menu=kind==='menu';
  $('veil').hidden=false;$('pages').hidden=!menu;$('result').hidden=menu;
  $('dismiss').hidden=kind==='win'||kind==='lose';
  if(kind==='pause'||menu)audio.suspend(true);
  last=0
 }
 function show(kind){
  dialog(kind);
  const pause=kind==='pause',win=kind==='win',lastOne=win&&s.level===36;
  put('overline','第 '+code(s.level)+' 锅  ·  '+chapters[s.L.chapter].name);
  put('dialogTitle',pause?'休息一下':win?(lastOne?'恭喜闯关':'全身而退'):s.reason==='boil'?'煮熟啦':s.reason==='net'?'被捞走了':'被夹住了');
  $('medals').hidden=!win;
  if(win){
   $('medals').innerHTML=stars(s.stars);$('medals').setAttribute('aria-label',s.stars+' 星')
  }
  const fail=s.reason==='boil'?'熟度到 100% 会浮起。\n跟紧发蓝光的豆腐，把熟度降下来。':s.reason==='net'?
   '漏勺圈大，红圈一停就往外游。\n最后一块凉了也别停！':'筷尖会追一小段。\n等红圈停下，再滑出去。';
  const tips=pause?chapters[s.L.chapter].hint+'\n拖虾滑或摇动下方摇杆，贴豆腐降温。':
   win?(lastOne?'最后一捞也躲过了！\n已闯过 '+data.records.filter(Boolean).length+' / 36 锅。':
    (s.stars===3?'够凉快，拿下三星。':'最高熟度低于 68% 可得三星。')+'\n下一锅 · '+levels[s.level].name):fail;
  put('message',tips);
  $('stats').innerHTML='<span>已降温<b>'+s.count+' / '+s.L.total+'</b></span><span>最高熟度<b>'+floor(s.peak)+'%</b></span><span>用时<b>'+s.elapsed.toFixed(1)+'s</b></span>';
  put('primary',pause?'继续玩':win?(lastOne?'看看我的成绩':'下一锅'):'再试一次');
  $('again').hidden=!pause&&!win;put('again',pause?'重新开始':'再来一次');
  if(lastOne){$('all').hidden=true}else $('all').hidden=false
 }
 function list(page){
  chapter=(page+6)%6;put('overline','已闯过 '+data.records.filter(Boolean).length+' / 36 锅');
  put('dialogTitle','选关');put('chapter','第'+('一二三四五六'[chapter])+'章 · '+chapters[chapter].name);
  $('grid').innerHTML=levels.slice(chapter*6,chapter*6+6).map(L=>{
   const rating=data.records[L.id-1]?.stars||0;
   return '<button data-level="'+L.id+'" aria-label="第'+L.id+'关 '+L.name+' '+rating+'星" class="'+(s.level===L.id?'here':'')+'"><strong>'+code(L.id)+'</strong><span>'+L.name+'</span><small>'+stars(rating)+'</small></button>'
  }).join('');
  $('jump').innerHTML=chapters.map((l,i)=>'<button aria-label="第'+(i+1)+'章" class="'+(chapter===i?'on':'')+'" data-page="'+i+'">'+(i+1)+'</button>').join('')
 }
 function menu(){
  prev=modal;dialog('menu');list(s.L.chapter)
 }
 function dismiss(){
  if(modal==='menu'&&prev){show(prev);prev='';return}
  if(modal==='pause'||modal==='menu'){restore();if(!document.hidden)audio.suspend(false)}
 }
 function togglePause(){
  if(modal){dismiss();return}
  if(s.phase==='ready'||s.phase==='play')show('pause')
 }
 function primary(){
  if(modal==='pause')dismiss();
  else if(modal==='win'&&s.level===36)menu();
  else if(modal==='win')go(s.level+1);
  else if(modal==='lose')go(s.level)
 }
 const actions={choose:menu,pause:togglePause,mute:toggleSound,retry:()=>go(s.level),dismiss,
  primary,again:()=>go(s.level),all:menu,back:()=>list(chapter-1),forward:()=>list(chapter+1)};
 app.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b||b.hidden||b.closest('[hidden]'))return;
  if(modal&&!$('veil').contains(b))return;
  if(!modal&&(s.phase==='caught'||s.phase==='escaped')&&b.id!=='mute'&&b.id!=='retry')return;
  if(b.id!=='mute'){audio.unlock();audio.event('button')}
  if(b.dataset.level)go(+b.dataset.level);
  else if(b.dataset.page)list(+b.dataset.page);
  else actions[b.id]?.()
 });
 function sendPointer(e,begin=false){
  const c=canvas.getBoundingClientRect();
  let x=(e.clientX-c.left)/zoom,y=(e.clientY-c.top)/zoom;
  if(input.el===pad){
   const u=(e.clientX-input.ox)/zoom,v=(e.clientY-input.oy)/zoom,r=hypot(u,v);
   input.dx=u*min(1,44/max(1,r));input.dy=v*min(1,44/max(1,r));
   knob.style.transform='translate('+input.dx*.81+'px,'+input.dy*.81+'px)';
   x=s.body.x+input.dx*1.58;y=s.body.y+input.dy*1.58
  }else{
   x=(x-scene.x)/scene.z;y=(y-scene.y)/scene.z
  }
  if(begin)play.press(x,y);else play.move(x,y)
 }
 function touch(e){
  if(modal||input||e.button!==0||!e.isPrimary||(s.phase!=='ready'&&s.phase!=='play'))return;
  const el=e.currentTarget,r=canvas.getBoundingClientRect();
  if(el===canvas&&hypot((e.clientX-r.left)/zoom-scene.x,(e.clientY-r.top)/zoom-scene.y)>199*scene.z)return;
  e.preventDefault();audio.unlock();keys.clear();
  input={id:e.pointerId,el,ox:e.clientX,oy:e.clientY,dx:0,dy:0};
  try{el.setPointerCapture(e.pointerId)}catch{}
  if(el===pad)pad.classList.add('active');sendPointer(e,true)
 }
 for(const el of [canvas,pad])el.addEventListener('pointerdown',touch);
 window.addEventListener('pointermove',e=>{
  if(!input||input.id!==e.pointerId)return;
  e.preventDefault();sendPointer(e)
 },{passive:false});
 function release(e){
  if(!input||e.pointerId!==input.id)return;
  if(e.type==='pointerup')sendPointer(e);
  closeTouch(e.type!=='pointerup'||input.el===pad)
 }
 for(const ev of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(ev,release);
 app.addEventListener('contextmenu',e=>e.preventDefault());
 function drive(){
  if(keys.size){
   let x=(keys.has('ArrowRight')?1:0)-(keys.has('ArrowLeft')?1:0),y=(keys.has('ArrowDown')?1:0)-(keys.has('ArrowUp')?1:0);
   if(!s.down)play.press(s.body.x,s.body.y);
   play.move(s.body.x+x*59,s.body.y+y*59)
  }else if(input?.el===pad)play.move(s.body.x+input.dx*1.58,s.body.y+input.dy*1.58)
 }
 window.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return;
  const key=e.key.toLowerCase();
  if(e.key.startsWith('Arrow')&&!input&&!modal){
   e.preventDefault();audio.unlock();keys.add(e.key);drive();return
  }
  if(e.repeat)return;
  if(e.key==='Escape'||key==='p')togglePause();
  else if(key==='m')toggleSound();
  else if(key==='r'&&modal!=='menu')go(s.level);
  else if(key==='l'&&!modal)menu();
  else if(e.key==='Enter'&&modal&&document.activeElement.tagName!=='BUTTON')primary()
 });
 window.addEventListener('keyup',e=>{
  if(keys.delete(e.key)&&keys.size===0)play.lift(true)
 });
 function hidden(){
  if(!modal&&s.phase==='play')show('pause');
  closeTouch();audio.suspend(true);last=0
 }
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden)hidden();
  else if(!modal){last=0;audio.suspend(false)}
 });
 window.addEventListener('pagehide',hidden);
 window.addEventListener('pageshow',()=>{if(!document.hidden&&!modal)audio.suspend(false)});
 window.addEventListener('blur',hidden);
 window.addEventListener('focus',()=>{if(!modal&&!document.hidden)audio.suspend(false)});
 window.addEventListener('resize',layout);
 function frame(now){
  if(!modal&&!document.hidden){
   const wait=last?now-last:0;
   const dt=clamp(wait*.001,0,.09);
   if(wait===0||wait>=(s.phase==='ready'?1000/40:1000/95)-.8){
    last=now;drive();play.tick(dt);view.paint(dt);audio.update(s,dt);status()
   }
  }else last=0;
  requestAnimationFrame(frame)
 }
 layout();soundUI();go(data.current);$('loading').hidden=true;requestAnimationFrame(frame)
}
Promise.all([image(assets.table),image(assets.atlas)]).then(start).catch(err=>{
 document.getElementById('loading').textContent='开锅失败，请重新打开';console.error(err)
})
})();
