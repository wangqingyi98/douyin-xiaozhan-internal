(function(){
'use strict';
const {clamp}=NoodleGame,{chapters,orders}=NoodleOrders;
const {min,max,hypot,floor,ceil,round}=Math;
const $=id=>document.getElementById(id),app=$('app'),canvas=$('pan');
const code=n=>String(n).padStart(2,'0'),saveKey='no-scallions.v1';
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
   if(r&&Number.isInteger(r.stars)&&r.stars>=1&&r.stars<=3&&Number.isFinite(r.time)&&r.time>0&&Number.isFinite(r.mistakes)&&r.mistakes>=0)
    records[i]={stars:r.stars,time:r.time,mistakes:r.mistakes}
  })
 }
 return {current:clamp(raw?.current|0,1,36),muted:raw?.muted===true,records}
}
function start([table,bowl,greens,hand]){
 const data=saved(),audio=NoodleAudio.create(data.muted);
 const play=NoodleGame.create((name,x,y,z)=>{audio.event(name,z);view.event(name,x,y,z)});
 const s=play.s,view=NoodleView.create(play,{table,bowl,greens,hand},canvas),scene=view.m;
 const put=(id,text)=>{const el=$(id);if(el.textContent!==String(text))el.textContent=text};
 let input=null,last=0,zoom=1,modal='',prev='',chapter=0,shown='';
 const storage=()=>{try{localStorage.setItem(saveKey,JSON.stringify(data))}catch{}};
 function closeTouch(cancel=true){
  const id=input;input=null;
  if(id!==null)try{canvas.releasePointerCapture(id)}catch{}
  play.release(cancel)
 }
 function layout(){
  const vw=window.innerWidth,vh=window.innerHeight,env=getComputedStyle($('insets'));
  zoom=min(vw/420,vh/674,1.216);
  const h=vh/zoom,top=parseFloat(env.paddingTop)/zoom||0,bottom=parseFloat(env.paddingBottom)/zoom||0;
  app.style.left=(vw-420*zoom)*.5+'px';app.style.height=h+'px';app.style.transform='scale('+zoom+')';
  const {y,z,dock}=view.resize(h,top,bottom,max(1,zoom*window.devicePixelRatio));
  const navTop=top+clamp(h*.022,10,23),navEnd=navTop+41,titleEnd=y-194*z;
  const titleRoom=titleEnd-navEnd;
  const size=min(s.L.name.length>6?49:54,clamp(titleRoom*.398,33,54));
  const dx=(s.L.split?141:132)*z;
  for(const [name,value] of Object.entries({top:navTop,title:(navEnd+titleEnd)*.5,size,
    gap:clamp((titleRoom-66)*.157,8,21),dock,tag:min(57*z,h-bottom-dock-24),left:210-dx,right:210+dx}))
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
  data.current=s.level;storage();put('counter',code(s.level));put('orderNum',code(s.level));put('name',s.L.name);
  const L=s.L;
  put('seal',L.split?'分碟':L.lid?'盖碗':L.push?'推碗':'忌口');
  put('request',L.split?'葱左 · 香菜右':L.avoid==='o'?'不要葱花':L.avoid==='h'?'不要香菜':'葱和香菜都不要');
  $('receipt').classList.toggle('split',L.split);$('rightTag').hidden=!L.split;
  $('leftTag').classList.toggle('lid',L.lid);put('leftTag',L.lid?'↑ 上划盖碗':L.avoid==='h'?'香菜碟':(L.split||L.avoid==='o')?'葱花碟':'配料碟');
  shown='';layout();status();view.paint(0);last=0
 }
 function finish(){
  const id=s.level-1,old=data.records[id];
  data.records[id]={stars:max(old?.stars||0,s.stars),
   time:min(old?.time||Infinity,round(s.elapsed*100)/100),mistakes:min(old?.mistakes??Infinity,s.mistakes)};
  storage()
 }
 function status(){
  const h=$('hint'),L=s.L,armed=s.hands.filter(h=>!h.done),chief=armed[0];
  let text=L.hint,tone='';
  if(s.phase==='play'){
   const m=s.move;
   if(s.lid.alpha>.64){text='小盘盖好了，等厨师收手';tone='cool'}
   else if(chief){
    tone='alarm';
    if(!L.defense)text=chief.side>0?'向右划，赶走这只手 →':'← 向左划，赶走这只手';
    else if(L.lid&&(!L.push||armed.length>1)&&s.lid.cool<=0)text='↑ 快上划小盘，挡住撒料！';
    else if(L.push)text=chief.side>0?'← 抓碗沿，往左推！':'抓碗沿，往右推！ →';
    else text='厨师又来了！'
   }else if(s.note>0){text=s.hint;tone=s.tone==='warn'?'alarm':'cool'}
   else if(m?.f){
    const f=m.f;
    text=!f.target?'这片留着，松手放回去':L.split?(f.type==='o'?'← 葱圈往左':'香菜往右 →'):'划到碗外再松手';
    tone=f.target?'cool':'alarm'
   }else if(!s.left&&s.next<L.drops.length)text='别急，厨师还会回来！';
   else if(L.defense)text=L.split?'葱圈往左划，香菜往右划':'快把葱和香菜都挑走';
   else if(L.avoid==='h')text='只挑香菜叶，葱圈要留下';
   else if(L.avoid==='o'&&L.herb)text='只夹葱圈，香菜叶要留下'
  }else if(s.phase==='served'||s.phase==='win')text='挑干净了，马上上菜！';
  else if(s.phase==='late'||s.phase==='lose'){text='客人等不及了';tone='alarm'}
  if(h.dataset.tone!==tone)h.dataset.tone=tone;put('hint',text);
  put('counterLeft',s.left);put('seconds',Math.ceil(s.timer));
  const q=round(s.timer/L.seconds*500);
  if($('progress').dataset.q!==String(q)){
   $('progress').dataset.q=q;$('progress').style.transform='scaleX('+q/500+')';
   $('receipt').classList.toggle('hot',s.timer<=5)
  }
  if(L.lid){
   put('leftTag',s.lid.cool>0?'冷却 '+s.lid.cool.toFixed(1)+'s':'↑ 上划盖碗');
   $('leftTag').classList.toggle('cool',s.lid.cool>0)
  }
  if(shown!==s.phase){
   shown=s.phase;app.dataset.phase=shown;
   if(shown==='served'){closeTouch();finish()}
   if(shown==='late')closeTouch();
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
  put('overline','第 '+code(s.level)+' 单 · '+chapters[s.L.chapter].title);
  put('dialogTitle',pause?'休息一下':win?(lastOne?'打烊啦':'上菜啦'):'超时了');
  $('medals').hidden=!win;
  if(win){
   $('medals').innerHTML=stars(s.stars);$('medals').setAttribute('aria-label',s.stars+' 星')
  }
  let text='还差 '+s.left+' 片。\n'+chapters[s.L.chapter].detail;
  if(pause)text=chapters[s.L.chapter].detail+'\n夹错或分错会扣 1.25 秒。';
  if(win)text=lastOne?'这碗可以端给客人啦。\n已完成 '+data.records.filter(Boolean).length+' / 36 单。':
   (s.stars===3?'没夹错，还留出了时间。':'零失误且剩时超过四分之一可得三星。')+'\n下一单 · '+orders[s.level].name;
  put('message',text);
  $('stats').innerHTML='<span>夹出<b>'+s.cleared+' 片</b></span><span>挡住<b>'+s.blocked+' 次</b></span><span>失误<b>'+s.mistakes+' 次</b></span>';
  put('primary',pause?'继续玩':win?(lastOne?'看看我的成绩':'接下一单'):'再试一次');
  $('again').hidden=!pause&&!win;put('again',pause?'重新开始':'再来一次');
  $('all').hidden=lastOne
 }
 function list(page){
  chapter=(page+6)%6;put('overline','已闯过 '+data.records.filter(Boolean).length+' / 36 单');
  put('dialogTitle','选关');put('chapter','第'+('一二三四五六'[chapter])+'章 · '+chapters[chapter].title);
  $('grid').innerHTML=orders.slice(chapter*6,chapter*6+6).map(L=>{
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
  if(!modal&&(s.phase==='late'||s.phase==='served')&&b.id!=='mute'&&b.id!=='retry')return;
  if(b.id!=='mute'){audio.unlock();audio.event('button')}
  if(b.dataset.level)go(+b.dataset.level);
  else if(b.dataset.page)list(+b.dataset.page);
  else actions[b.id]?.()
 });
 function position(e){
  const rect=canvas.getBoundingClientRect();
  return {x:((e.clientX-rect.x)/zoom-scene.x)/scene.z,y:((e.clientY-rect.y)/zoom-scene.y)/scene.z}
 }
 canvas.addEventListener('pointerdown',e=>{
  if(modal||input!==null||e.button!==0||!e.isPrimary||(s.phase!=='ready'&&s.phase!=='play'))return;
  const {x,y}=position(e);
  const lid=s.L.lid&&hypot(x+(s.L.split?141:132),y-scene.saucerY)<73;
  if(!lid&&hypot(x-s.pan.x,y)>211)return;
  e.preventDefault();audio.unlock();
  if(play.press(x,y,lid?'lid':'')){
   input=e.pointerId;try{canvas.setPointerCapture(input)}catch{}
  }
 });
 function follow(e){
  if(input!==e.pointerId||!s.move)return;
  const {x,y}=position(e);if(hypot(s.move.x-x,s.move.y-y)>.01)play.move(x,y)
 }
 window.addEventListener('pointermove',e=>{if(input===e.pointerId){e.preventDefault();follow(e)}},{passive:false});
 for(const kind of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(kind,e=>{
  if(input!==e.pointerId)return;
  if(kind==='pointerup')follow(e);
  closeTouch(kind!=='pointerup')
 });
 app.addEventListener('contextmenu',e=>e.preventDefault());
 window.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;
  const key=e.key.toLowerCase();
  if(e.key==='Escape'||key==='p')togglePause();
  else if(key==='m')toggleSound();
  else if(key==='r'&&modal!=='menu')go(s.level);
  else if(key==='l'&&!modal)menu();
  else if(e.key==='Enter'&&modal&&document.activeElement.tagName!=='BUTTON')primary()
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
    last=now;play.tick(dt);view.paint(dt);audio.update(s,dt);status()
   }
  }else last=0;
  requestAnimationFrame(frame)
 }
 soundUI();go(data.current);$('loading').hidden=true;requestAnimationFrame(frame)
}
Promise.all([image(assets.table),image(assets.bowl),image(assets.greens),image(assets.hand)]).then(start).catch(err=>{
 document.getElementById('loading').textContent='面还没好，请重新打开';console.error(err)
})
})();
