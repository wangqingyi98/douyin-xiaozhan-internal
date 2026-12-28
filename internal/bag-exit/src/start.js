(function(){
'use strict';
const $=id=>document.getElementById(id),key='bag-exit-v1';
const game=$('game'),field=$('field'),audio=BagSound.create();
const {levels,chapters}=BagBook;
const num=v=>String(v).padStart(2,'0'),bound=(x,a,b)=>Math.max(a,Math.min(b,x));
const int=(value,a,b)=>Number.isInteger(value)?bound(value,a,b):a;
const paint=BagArt.create($('art'),/*SCENES*/);
let memory=true,data={};
try{data=JSON.parse(localStorage.getItem(key))||{}}catch(_){memory=false}
const best=levels.map((_,i)=>int(data.best&&data.best[i],0,3));
const records=levels.map((L,i)=>int(data.records&&data.records[i],0,L.seconds*1000));
let muted=data.muted===true;
const play=BagGame.create((name,value)=>{
 audio.event(name,value);
 if(name==='clear'){records[s.level-1]=Math.max(s.score,records[s.level-1]);best[s.level-1]=Math.max(s.stars,best[s.level-1]);save()}
});
const s=play.s;
let panel='',prior='',pointer=null,keys=false,frameTick=0,tab=0,uiKey='',showTitle=false,hints=false;
let cursorX=0,cursorY=0;
const arrows=new Set();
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
 const width=Math.min(innerWidth,innerHeight*420/686,545),r=width/420;
 const h=Math.min(innerHeight/r,1000),safe=innerHeight/r-h;
 document.documentElement.style.fontSize=r+'px';game.style.height=h+'rem';
 game.style.setProperty('--safeT',safe>18?'0px':'min(env(safe-area-inset-top,0px),25rem)');
 game.style.setProperty('--safeB',safe>18?'0px':'min(env(safe-area-inset-bottom,0px),24rem)');
 paint.resize(h,bound(r*(devicePixelRatio||1),1,2));
 const {top,z}=paint.layout();
 game.style.setProperty('--upper',(top-35*z)+'rem');
 game.style.setProperty('--bottom',(top+467*z)+'rem');
 game.style.setProperty('--f',bound((top-118)/105,.68,1.08));
 game.style.setProperty('--font-size',bound(h/880,.83,1.07));
 game.classList.toggle('short',h<811);
 paint.draw(s,hints);
}
function clearInput(){pointer=null;keys=false;arrows.clear();play.interrupt()}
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
 text('chapterTitle',chapters[s.L.chapter].name+'  ·  第 '+num(s.level)+' 关');
 hints=false;$('hint').setAttribute('aria-pressed','false');$('hint').setAttribute('aria-label','显示推荐路线');
 save();paint.draw(s,hints);render();
}
function pause(){
 if(panel||['win','lose'].includes(s.phase))return;
 text('pauseNote','第 '+num(s.level)+' 关 · 剩余 '+s.remaining.toFixed(1)+' 秒。'+s.L.hint);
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
 text('finish',won?(s.level===36?'全员下楼！':'包也到了！'):'门关上了');
 $('earned').innerHTML=won?letters(s.stars):'';
 text('report',won?'用时 '+s.elapsed.toFixed(1)+' 秒 · 最好 '+(s.L.seconds-records[s.level-1]/1000).toFixed(1)+' 秒':s.snag?'肩带勾住了。朝箭头方向回拉一小段。':s.L.hint);
 text('next',won?(s.level===36?'选择关卡':'下一关'):'再试一次');
 text('again',won?'再玩一次':'看看路线');
 panelTo('result','next');
}
function proceed(){if(s.phase==='win'&&s.level===36)menu();else start(s.phase==='win'?s.level+1:s.level)}
function route(){
 hints=!hints;$('hint').setAttribute('aria-pressed',String(hints));
 $('hint').setAttribute('aria-label',hints?'收起推荐路线':'显示推荐路线');
 uiKey='';
}
function render(){
 const phase=s.phase,playing=phase==='play',ready=phase==='ready',won=phase==='win';
 if(!panel&&(won||phase==='lose')){result();return}
 if(!ready)showTitle=false;
 const dog=s.items.find(q=>q.near),rush=s.items.some(q=>q.kind==='rush'&&q.clock>=0&&!q.spent);
 const late=playing&&s.remaining<3.5;
 const hash=[s.level,phase,!!s.snag,s.down,!!dog,rush,late,hints,s.noteFor>0?s.note:''].join('.');
 const read=(Math.ceil(s.remaining*10)/10).toFixed(1).padStart(4,'0');
 text('readout',read);
 $('meter').style.transform='scaleX('+(s.remaining/s.L.seconds)+')';
 if(hash===uiKey)return;
 uiKey=hash;
 game.classList.toggle('urgent',late);
 game.classList.toggle('caught',!!s.snag);
 $('readout').classList.toggle('alert',late);
 $('cover').hidden=!showTitle;$('ribbon').hidden=showTitle;
 let title=ready?'拖住小橙包':s.down?'朝门口走！':'继续拖背包',tip=s.L.hint;
 if(showTitle)tip='从下方亮着的门出去，拖动才计时。';
 if(s.noteFor>0)title=s.note;
 if(hints&&!s.down){title='跟着虚线走';tip='从背包开始拖，沿路线穿过人群。'}
 if(late)title='电梯要关门啦！';
 if(rush){title='有人也要下！';tip='给他让个位置，等他出去再走。'}
 if(dog){title=s.down?'松手半秒！':'等小狗回去';tip='收起牵引绳后，再拖动橙色背包。'}
 if(s.snag){title='挂住了，往回拉！';tip='按住背包，顺着黄箭头收回一点。'}
 if(phase==='leaving'){title='包也到了！';tip='还剩 '+s.remaining.toFixed(1)+' 秒。'}
 if(phase==='closing'){title='没赶上！';tip='下一趟电梯马上到。'}
 text('status',title);text('tip',tip);
}
function world(e){
 const box=game.getBoundingClientRect(),{H,top,z}=paint.layout();
 return {x:((e.clientX-box.left)*420/box.width-210)/z+210,y:((e.clientY-box.top)*H/box.height-top)/z};
}
let gameplayTouch=false;
window.addEventListener('pointerdown',()=>{gameplayTouch=false},true);
window.addEventListener('click',e=>{
 if(gameplayTouch&&e.detail>0){e.preventDefault();e.stopImmediatePropagation();gameplayTouch=false}
},true);
field.addEventListener('pointerdown',e=>{
 if(panel||e.button!==0||pointer!==null||keys||!e.isPrimary||e.target.closest('button'))return;
 gameplayTouch=true;e.preventDefault();unlock();
 const p=world(e);
 if(p.y< -30||p.y>510)return;
 cursorX=bound(s.x-p.x,-26,26);cursorY=bound(s.y-p.y,-26,26);
 if(play.press(p.x,p.y)){
  pointer=e.pointerId;play.move(p.x+cursorX,p.y+cursorY);
  try{field.setPointerCapture(e.pointerId)}catch(_){}
 }
 render();
});
field.addEventListener('pointermove',e=>{
 if(pointer===e.pointerId){const p=world(e);play.move(p.x+cursorX,p.y+cursorY)}
});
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
click('again',()=>{const lost=s.phase==='lose';start(s.level);if(lost)route()});
click('hint',route);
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
 if(code==='KeyH'){route();return}
 if(pointer!==null||!code.startsWith('Arrow'))return;
 e.preventDefault();unlock();
 if(!keys)keys=play.press(s.x,s.y);
 if(keys)arrows.add(code);
});
window.addEventListener('keyup',e=>{
 arrows.delete(e.code);if(keys&&!arrows.size){keys=false;play.lift()}
});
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
   if(keys){
    const dx=Number(arrows.has('ArrowRight'))-Number(arrows.has('ArrowLeft'));
    const dy=Number(arrows.has('ArrowDown'))-Number(arrows.has('ArrowUp'));
    play.move(s.x+dx*16,s.y+dy*16);
   }
   play.tick(dt);audio.tick(s);
   if(!panel)render();
   if(!panel||now-(loop.last||0)>42){paint.draw(s,hints);loop.last=now}
  }
 }
 requestAnimationFrame(loop);
}
mute(muted);place();start(int(data.level,1,36));
if(typeof window.__bagObserver==='function')window.__bagObserver({s,layout:paint.layout});
requestAnimationFrame(loop);
})();
