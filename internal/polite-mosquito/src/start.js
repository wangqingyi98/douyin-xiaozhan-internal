(function(){
'use strict';
const $=id=>document.getElementById(id),key='polite-mosquito-v1';
const game=$('game'),field=$('field'),lanes=[...$('lanes').children],audio=SipSound.create();
const {levels,chapters,stations}=SipBook;
const num=v=>String(v).padStart(2,'0'),bound=(x,a,b)=>Math.max(a,Math.min(b,x));
const int=(value,a,b)=>Number.isInteger(value)?bound(value,a,b):a;
const paint=SipPaint.create($('art'),/*SCENES*/);
let memory=true,data={};
try{data=JSON.parse(localStorage.getItem(key))||{}}catch(_){memory=false}
const best=levels.map((_,i)=>int(data.best&&data.best[i],0,3));
const records=levels.map((L,i)=>int(data.records&&data.records[i],0,L.total));
let muted=data.muted===true;
const play=SipPlay.create((name,value)=>{
 audio.event(name,value);
 if(name==='safe'){records[s.level-1]=Math.max(s.turn,records[s.level-1]);save()}
 if(name==='win'){best[s.level-1]=Math.max(s.stars,best[s.level-1]);save()}
});
const s=play.s;
let panel='',prior='',pointer=null,keys=false,frameTick=0,tab=0,uiKey='',showTitle=false;
function save(){try{localStorage.setItem(key,JSON.stringify({level:s.level,muted,best,records}))}catch(_){memory=false}}
function mute(value){
 muted=value;audio.enable(!muted);
 $('mute').classList.toggle('off',muted);$('mute').setAttribute('aria-label',muted?'开启音效':'关闭音效');
 $('mute').setAttribute('aria-pressed',String(muted));
}
function unlock(){if(!muted)audio.unlock()}
function text(id,t){if($(id).textContent!==t)$(id).textContent=t}
function letters(n){return [1,2,3].map(i=>'<b class="'+(i<=n?'hit':'')+'">★</b>').join('')}
function place(){
 const width=Math.min(innerWidth,innerHeight*420/682,540),r=width/420;
 const h=Math.min(innerHeight/r,1010),safe=innerHeight/r-h;
 document.documentElement.style.fontSize=r+'px';game.style.height=h+'rem';
 game.style.setProperty('--f',bound(h/868,.81,1.1));
 game.style.setProperty('--safeT',safe>18?'0px':'min(env(safe-area-inset-top,0px),30rem)');
 game.style.setProperty('--safeB',safe>18?'0px':'min(env(safe-area-inset-bottom,0px),26rem)');
 game.classList.toggle('short',h<775);
 paint.size(h,bound(r*(devicePixelRatio||1),1,2));
 paint.draw(s);
}
function clearInput(){pointer=null;keys=false;play.interrupt()}
function panelTo(name,focus){
 clearInput();panel=name;frameTick=0;
 $('shade').hidden=!name;$('shade').classList.toggle('end',name==='result');
 for(const id of ['paused','result','menu'])$(id).hidden=id!==name;
 field.inert=!!name;field.hidden=name==='result';
 if(name&&focus)$(focus).focus({preventScroll:true});
 if(!name&&document.activeElement!==document.body)document.activeElement.blur();
}
function start(level){
 panelTo('');play.reset(level);
 showTitle=s.level===1;uiKey='';
 text('levelNum',num(s.level));text('levelName',s.L.name);
 $('beads').innerHTML='<i></i>'.repeat(s.L.total);
 save();paint.draw(s);render();
}
function pause(){
 if(panel||['win','lose'].includes(s.phase))return;
 text('pauseNote','第 '+num(s.level)+' 关 · 已喝 '+s.turn+' / '+s.L.total+' 口。继续时从这一口出发。');
 panelTo('paused','resume');audio.suspend();
}
function resume(){unlock();panelTo('');render()}
function chapter(i){
 tab=i;
 Array.from($('chapters').children).forEach((b,k)=>b.setAttribute('aria-current',String(k===i)));
 text('chapter',chapters[i].name);text('chapterHint',chapters[i].hint);
 $('cards').innerHTML=levels.slice(i*6,i*6+6).map(l=>'<button data-level="'+l.id+'" aria-current="'+(l.id===s.level)+'" aria-label="第 '+l.id+' 关 '+l.name+'，'+best[l.id-1]+' 星"><i>'+num(l.id)+'</i>'+l.name+'<span class="stars">'+letters(best[l.id-1])+'</span></button>').join('');
}
function menu(){
 prior=panel;panelTo('menu','menuClose');
 const n=best.filter(Boolean).length,sum=best.reduce((a,b)=>a+b,0);
 text('totalStars','已过 '+n+' / 36　★ '+sum+' / 108');
 text('memory',memory?'全部关卡都能玩，进度保存在本机':'浏览器禁用存储，本次进度仅在页面内有效');
 chapter(s.L.chapter);
}
function leaveMenu(){
 panelTo(prior,prior==='paused'?'resume':prior==='result'?'next':'');
 if(!panel)unlock();else if(panel==='paused')audio.suspend();
}
function result(){
 const won=s.phase==='win';
 text('finish',won?(s.level===36?'谢谢款待！':'溜走啦！'):s.a.paw?'猫爪太快了':'啪，扁了！');
 $('earned').innerHTML=won?letters(s.stars):'';
 text('report',won?'喝完 '+s.turn+' 口 · '+s.clean+' 次漂亮起飞':s.missed?'按住不放，跟着箭头换一颗露珠。':'已喝 '+s.turn+' / '+s.L.total+' 口，变绿马上松手。');
 text('next',won?(s.level===36?'选择关卡':'下一关'):'再试一次');
 text('again',won?'再玩一次':'先看提示');
 panelTo('result','next');
}
function proceed(){
 if(s.phase==='win'&&s.level===36)menu();
 else start(s.phase==='win'?s.level+1:s.level);
}
function render(){
 const state=s.phase,ready=state==='ready',sip=state==='sip',won=state==='win',lost=state==='lose';
 if(!panel&&((won&&s.pt>.54)||lost)){result();return}
 if(!ready)showTitle=false;
 const late=sip&&s.clock>s.edge,first=s.level===1,full=sip&&s.full&&!late,hot=s.goal,wind=s.wind>0?'风向右':s.wind<0?'风向左':'';
 const hash=[state,s.down,s.level,hot,s.turn,s.asking,s.sliding,full,late,s.noteTime>0?s.note:'',s.shadow>.52,s.warning>.5,s.knock>0].join('.');
 if(sip||hash!==uiKey){
  const q=Math.round(100*s.ratio);
  $('power').style.transform='scaleX('+(q/100)+')';
  $('meter').setAttribute('aria-valuenow',String(q));
 }
 if(hash===uiKey)return;
 uiKey=hash;
 game.dataset.hold=s.down?'1':'0';game.dataset.full=full?'1':'0';game.dataset.ask=s.asking?'1':'0';
 $('cover').hidden=!showTitle;$('ribbon').hidden=showTitle;
 $('action').hidden=!first;$('lanes').hidden=first;
 [...$('beads').children].forEach((el,i)=>{el.className=i<s.turn?'done':i===s.turn?'current':''});
 lanes.forEach((el,i)=>{el.className=i===hot?'hot':'';el.children[1].textContent=i===hot&&full?'松手':['左','中','右'][i]});
 const wait=ready||state==='land';let status=first?'变绿就松手':'按住'+stations[hot]+'的露珠';
 let tip=first?'小心手掌，喝完快溜！':s.L.hint;
 let big='按住喝一口',say='',haz=[wind,s.a.hand+' · '+(s.a.duo?'左右':s.a.side<0?'左边':'右边')].filter(Boolean).join('　');
 if(state==='land'){status='马上落脚';big='按住别松'}
 if(sip){
  status='咕嘟，咕嘟…';tip='喝够一口，变绿就松手';big='继续按住';
  if(s.asking){status='按住，滑到'+stations[hot];tip='手指别离开，朝亮起的露珠滑';haz=hot>s.a.from?'向右滑  →':'←  向左滑'}
  else if(s.sliding){status='别松手';tip='还差半口…'}
  else if(full){status='快松手！';big='松手起飞';tip='现在松手，躲开'+(s.a.paw?'猫爪':s.a.duo?'双掌':'手掌')}
  if(late){status='来不及啦！';big='哎呀';tip='下次看到绿光就松手'}
  if(s.warning>.5&&!s.asking)haz=s.a.paw?'猫爪来了！':s.a.duo?'两边都来了！':'手掌来了！';
 }
 if(state==='return'||ready&&s.noteTime>0){status=s.note;tip=s.L.hint}
 if(state==='fly'){status='起飞！';big='飞呀飞';tip='肚子越圆，起飞越慢'}
 if(state==='hit'||lost){status=s.a.paw?'被猫抓住了':'被拍扁了';big='哎呀';tip='变绿时就要松手';say='啪！'}
 if(state==='away'||won){status=won?'谢谢款待！':s.lag<.238?'漂亮起飞！':'差一点！';big='溜走啦';tip=won?'':'下一颗露珠就要亮了'}
 if(!wait&&!sip)haz='';
 text('status',status);text('tip',tip);text('bigText',big);text('speech',say);text('hazard',haz);
 $('hazard').classList.toggle('warn',s.warning>.5);
 $('meter').hidden=!sip&&state!=='land';
}
function lane(e){
 const rect=game.getBoundingClientRect(),x=(e.clientX-rect.left)*420/rect.width;
 return x<152?0:x<268?1:2;
}
// If the slap ends a round while a finger is still down, browsers can retarget
// that finger's synthetic click to "Retry" underneath. Require a fresh press.
let gameplayTouch=false;
window.addEventListener('pointerdown',()=>{gameplayTouch=false},true);
window.addEventListener('click',e=>{
 if(gameplayTouch&&e.detail>0){e.preventDefault();e.stopImmediatePropagation();gameplayTouch=false}
},true);
field.addEventListener('pointerdown',e=>{
 if(panel||e.button!==0||pointer!==null||keys||!e.isPrimary||e.target.closest('button'))return;
 gameplayTouch=true;e.preventDefault();unlock();
 if(play.press(lane(e))){
  pointer=e.pointerId;
  try{field.setPointerCapture(e.pointerId)}catch(_){}
  render();
 }
});
field.addEventListener('pointermove',e=>{if(pointer===e.pointerId)play.move(lane(e))});
function release(e){
 if(pointer!==e.pointerId)return;
 pointer=null;
 if(e.type==='pointerup'){play.lift();render()}
 else play.interrupt();
}
for(const kind of ['pointerup','pointercancel','lostpointercapture'])field.addEventListener(kind,release);
function click(id,fn){$(id).addEventListener('click',e=>{e.preventDefault();unlock();audio.event('tap');fn()})}
function toggle(){mute(!muted);if(!muted){unlock();audio.event('tap')}save()}
click('mute',toggle);click('levels',menu);click('pause',pause);click('resume',resume);
for(const name of ['retry','pauseRetry'])click(name,()=>start(s.level));
for(const name of ['pauseLevels','resultLevels'])click(name,menu);
click('menuClose',leaveMenu);click('next',proceed);
click('again',()=>{const hint=s.phase==='lose';start(s.level);if(hint){text('pauseNote',s.L.hint+' 变绿立即松手！');panelTo('paused','resume')}});
$('chapters').innerHTML=chapters.map((_,i)=>'<button data-chapter="'+i+'" aria-label="第 '+(i+1)+' 章">'+(i+1)+'</button>').join('');
$('chapters').addEventListener('click',e=>{const b=e.target.closest('button');if(b){unlock();audio.event('tap');chapter(+b.dataset.chapter)}});
$('cards').addEventListener('click',e=>{const b=e.target.closest('button');if(b){unlock();audio.event('tap');start(+b.dataset.level)}});
window.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;
 const code=e.code;
 if(code==='Escape'||code==='KeyP'){
  if(panel==='menu')leaveMenu();else if(panel==='paused')resume();else pause();
  return;
 }
 if(panel)return;
 if(code==='KeyM'){toggle();return}
 if(code==='KeyL'){menu();return}
 if(code==='KeyR'){unlock();start(s.level);return}
 if(pointer!==null||e.target.closest('button')&&(code==='Space'||code==='Enter'))return;
 const laneIndex={ArrowLeft:0,ArrowDown:1,ArrowRight:2,Digit1:0,Digit2:1,Digit3:2}[code];
 if(code==='Space'||laneIndex!==undefined){
  e.preventDefault();unlock();
  const active=e.target.closest('[data-lane]');
  const n=laneIndex??(active?Number(active.dataset.lane):s.goal);
  if(!keys){if(play.press(n))keys=code}else play.move(n);
 }
});
window.addEventListener('keyup',e=>{if(e.code===keys){keys=false;play.lift()}});
window.addEventListener('resize',()=>{if(pointer!==null||keys)clearInput();place()});
window.addEventListener('blur',()=>{if(pointer!==null||keys)pause()});
document.addEventListener('visibilitychange',()=>{
 frameTick=0;if(document.hidden){pause();audio.suspend()}
});
game.addEventListener('contextmenu',e=>e.preventDefault());
function loop(now){
 const dt=frameTick?bound((now-frameTick)/1000,0,.076):0;frameTick=now;
 if(!document.hidden){
  if(!panel||panel==='result'){
   play.tick(dt);audio.tick(s);
   if(!panel)render();
   if(!panel||now-(loop.last||0)>42){paint.draw(s);loop.last=now}
  }
 }
 requestAnimationFrame(loop);
}
mute(muted);place();start(int(data.level,1,36));
if(typeof window.__mosquitoObserver==='function')window.__mosquitoObserver({s,layout:paint.layout});
requestAnimationFrame(loop);
})();
