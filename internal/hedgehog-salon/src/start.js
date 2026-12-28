(function(){
'use strict';
const {clients,chapters,slots,accessories}=SalonClients;
const {max,min,abs,hypot,ceil}=Math;
const {clamp}=SalonGame;
const $=id=>document.getElementById(id),app=$('app'),surface=$('stage');
const key='hedgehog-salon.v1',num=n=>String(n).padStart(2,'0');
const put=(id,text)=>{if($(id).textContent!==String(text))$(id).textContent=text};
function read(){
 let x=null;
 try{x=JSON.parse(localStorage.getItem(key))}catch{}
 const records=clients.map((L,i)=>{
  const r=x?.records?.[i];
  if(!r||!Number.isInteger(r.stars)||r.stars<1||r.stars>3||!Number.isFinite(r.score)||r.score<0||r.score>100||
   !Number.isFinite(r.time)||r.time<0||r.time>1e7)return null;
  const bends=Array.isArray(r.bends)&&r.bends.length===L.pattern.length&&r.bends.every(x=>Number.isFinite(x)&&abs(x)<=1.1)?r.bends:L.target;
  const pins=Array.isArray(r.pins)&&r.pins.length===3&&r.pins.every(x=>Number.isInteger(x)&&x>=-1&&x<9)?r.pins:L.pins;
  return {stars:r.stars,score:r.score,time:r.time,bends,pins}
 });
 return {current:clamp(x?.current|0,1,36),muted:x?.muted===true,records}
}
async function getImages(){
 const imgs={};
 await Promise.all(Object.keys(assets).map(k=>new Promise((resolve,reject)=>{
  const img=imgs[k]=new Image();img.onload=resolve;img.onerror=reject;img.src=assets[k]
 })));
 return imgs
}
function start(imgs){
 const data=read(),audio=SalonAudio.create(data.muted);
 const game=SalonGame.create((key,x,y,v)=>{audio.event(key,v);view.event(key,x,y)});
 const view=SalonView.create(game,imgs,surface),s=game.s,scene=view.m;
 const buttons=Array.from(document.querySelectorAll('[data-tool]'));
 let modal='',previous='',page=0,photoId=1,photoType='',touch=null,zoom=1,last=0,shown='',noStorage=false;
 const stars=n=>'★'.repeat(n)+'<span class="dim">'+'★'.repeat(3-n)+'</span>';
 const count=()=>data.records.filter(Boolean).length;
 function store(){try{localStorage.setItem(key,JSON.stringify(data));noStorage=false}catch{noStorage=true}}
 function remember(){
  const i=s.level-1,r=game.result(),prior=data.records[i];
  if(!r)return;
  data.records[i]={...r,time:min(r.time,prior?.time||Infinity),score:max(r.score,prior?.score||0),stars:max(r.stars,prior?.stars||0)};
  store()
 }
 function layout(){
  const vw=window.innerWidth,vh=window.innerHeight,insets=getComputedStyle($('insets'));
  zoom=min(vw/420,vh/678,1.22);
  const h=vh/zoom,top=parseFloat(insets.paddingTop)/zoom||0,bottom=parseFloat(insets.paddingBottom)/zoom||0;
  app.style.left=(vw-420*zoom)*.5+'px';app.style.height=h+'px';app.style.transform='scale('+zoom+')';
  const {z,y,base}=view.resize(h,top,bottom,max(1,window.devicePixelRatio*zoom));
  const nav=top+clamp(h*.02,11,23),end=nav+41,space=y-210*z-end;
  const offset=bottom+clamp(.021*h,11,23),deck=base+18*z,room=h-deck-offset;
  const tool=clamp(room*.56,62,91),sample=clamp(space-52,58,106);
  for(const [name,v] of Object.entries({nav,head:end+space*.5+9,sample,title:clamp(space*.36,31,39),
   deck,base:offset,tool,icon:tool-27,tray:h-deck+9,picture:clamp((h-275)*.79,226,299)}))app.style.setProperty('--'+name,v+'px');
  view.paint(0)
 }
 function sound(){
  $('audioIcon').setAttribute('href',data.muted?'#audioOff':'#audioOn');
  $('mute').setAttribute('aria-label',data.muted?'开启声音':'静音');
  $('mute').setAttribute('aria-pressed',String(data.muted))
 }
 function toggleAudio(){data.muted=!data.muted;audio.mute(data.muted);sound();store()}
 function end(cancel=true){
  const t=touch;touch=null;
  if(t)try{t.el.releasePointerCapture(t.id)}catch{}
  game.release(cancel)
 }
 function restore(){
  modal='';$('veil').hidden=true;last=0;
  if(!document.hidden)audio.suspend(false)
 }
 function prep(){
  const L=s.L;
  $('spray').hidden=!L.fixed;$('clip').hidden=!L.dress;
  $('controls').classList.toggle('compact',L.fixed||L.dress);
  $('pins').replaceChildren();
  for(const id of L.tray){
   const button=document.createElement('button'),cv=document.createElement('canvas');
   button.dataset.pin=String(id);button.setAttribute('aria-label',accessories[id]);
   view.icon(cv,'clip',id);button.appendChild(cv);$('pins').appendChild(button)
  }
  view.portrait($('sample'),s.level,null,true);put('counter',num(s.level));put('order',L.name+' · '+L.title)
 }
 function go(n){
  end();game.reset(n);view.reset();restore();data.current=s.level;store();prep();shown='';status();view.paint(0);last=0
 }
 function nextTool(kind,which){
  if(game.tool(kind,which)){status();return true}
  return false
 }
 function status(){
  const m=s.hand,L=s.L,h=$('hint'),q=m?.q||s.current;
  let text='',tone='';
  if(s.shootable){text='做好啦，拍张发型照！';tone='good'}
  else if(s.warning){text='要打喷嚏了，快定型！ '+Math.max(.1,s.clock).toFixed(1)+'s';tone='warn'}
  else if(m?.q&&m.moved>9){
   if(game.styled(q,m.value)){text='卷度刚好，现在松手';tone='good'}
   else if(q.goal===0)text='向上梳直这一撮';
   else if(Math.sign(m.value)!==Math.sign(q.goal))text='换个方向，往'+(q.goal>0?'右':'左')+'卷';
   else text=abs(q.goal)>.75?'再拉远一点':'往回收一点'
  }else if(s.notice>0){text=s.note;tone=s.tone}
  else if(s.tool==='clip')text=s.slot>=0?accessories[L.pins[s.slot]]+'放在'+slots[s.slot].name:'饰品戴好啦，换卷发棒继续';
  else if(s.tool==='spray')text=s.untreated?'喷雾扫过绿色亮圈，锁住卷度':s.miss?'换卷发棒，接着烫下一撮':'定型好了，换发饰吧';
  else if(!s.miss&&s.damp)text='换定型喷雾，扫过卷好的刺';
  else if(!s.miss&&s.pinLeft)text='打开“发饰”，照照片戴好';
  else if(s.tool==='comb')text='沿着这撮刺向上梳直';
  else if(q){
   const side=q.goal>0?'右':'左';
   text=q.goal===0?'按住亮点向上梳直':L.chapter<=1?'按住亮点，往'+side+'拖再松手':abs(q.goal)>.75?'按住向'+side+'长拖，做个大卷':'向'+side+'短拖，卷个小弯'
  }
  put('hint',text);put('progress',s.done+' / '+s.total);
  if(h.dataset.tone!==tone)h.dataset.tone=tone;
  for(const b of buttons){
   const on=s.tool===b.dataset.tool;
   if(b.classList.contains('on')!==on){b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on))}
  }
  $('shutter').classList.toggle('ok',s.shootable);
  const choice=s.tool==='clip'&&!s.shootable&&s.pinLeft>0;
  if($('tray').hidden===choice)$('tray').hidden=!choice;
  if(choice)for(const b of $('pins').children)b.classList.toggle('on',Number(b.dataset.pin)===s.pick);
  if(shown!==s.phase){
   app.dataset.phase=shown=s.phase;
   if(shown==='flash')remember();
   if(shown==='win')photo('win',s.level)
  }
 }
 function dialog(type,over,title){
  end();modal=type;last=0;
  $('veil').hidden=false;$('pages').hidden=type!=='menu';
  $('photos').hidden=!['target','win','album'].includes(type);
  $('info').hidden=type!=='pause'&&type!=='empty';
  $('dismiss').hidden=type==='win';
  put('overline',over);put('dialogTitle',title);
  if(type!=='win')audio.suspend(true)
 }
 function help(empty=false){
  if(empty)previous=modal;
  dialog(empty?'empty':'pause',empty?'我的相册':'第 '+num(s.level)+' 位 · '+s.L.name,empty?'还没有照片':'休息一下');
  put('message',empty?'做好第一位小客人的发型，按下拍照。\n照片会留在这个浏览器里。':
   chapters[s.L.chapter].hint+'\n点右上角的小照片可放大查看。');
  $('again').parentElement.hidden=empty;put('resume',empty?'回去做发型':'继续造型')
 }
 function photo(type,id){
  if(type==='album'&&modal!=='album')previous=modal;
  if(type==='album'&&!count()){help(true);return}
  if(type==='album'&&!data.records[id-1])id=data.records.findIndex(Boolean)+1;
  const target=type==='target',win=type==='win',album=type==='album';
  photoId=id;photoType=type;
  const L=clients[id-1],record=win?game.result():data.records[id-1];
  dialog(type,target?'顾客带来的照片':win?'第 '+num(id)+' 位 · '+L.name:'我的相册 · '+count()+' / 36',
   target?L.title:win?'拍好啦！':L.name+' · '+L.title);
  view.portrait($('print'),id,target?null:record,false);
  $('prevPhoto').hidden=$('nextPhoto').hidden=!album||count()<=1;
  $('save').hidden=target;$('redo').hidden=target;$('seeAlbum').hidden=!win;
  $('redo').parentElement.hidden=target;
  put('primary',target?'照着做':win?(id===36?'回到选关':'下一位'):'返回');
  if(target){
   const pin=L.pins.map((idx,i)=>idx<0?'':slots[i].name+'戴'+accessories[idx]).filter(Boolean).join('，');
   put('caption',pin||(L.fixed?'卷好后记得喷雾定型':'看好每一撮的弯曲方向'))
  }else{
   $('caption').innerHTML='<b>'+stars(record.stars)+'</b>　'+(album?'最佳 ':'')+record.score+' 分'+
    (noStorage?'　仅本次可回看':'')
  }
 }
 function flipPhoto(n){
  for(let k=1;k<=36;k++){
   const i=(photoId-1+n*k+36)%36;
   if(data.records[i]){photo('album',i+1);return}
  }
 }
 function download(){
  if(photoType==='target')return;
  const cv=$('print'),filename='刺猬造型-'+num(photoId)+'-'+clients[photoId-1].name+'.png';
  try{
   const a=document.createElement('a');a.href=cv.toDataURL('image/png');a.download=filename;
   document.body.appendChild(a);a.click();a.remove();
   put('caption','已请求保存 PNG · 1080 × 1350')
  }catch(e){put('caption','此浏览器不支持保存，请用系统浏览器打开')}
 }
 function list(n){
  page=(n+6)%6;put('chapter','第'+'一二三四五六'[page]+'章 · '+chapters[page].name);
  $('grid').innerHTML=clients.slice(6*page,6*page+6).map(L=>{
   const st=data.records[L.id-1]?.stars||0;
   return '<button data-level="'+L.id+'" aria-label="第'+L.id+'位 '+L.name+' '+st+'星" class="'+(s.level===L.id?'here':'')+'"><strong>'+num(L.id)+'</strong><span>'+L.name+'</span><small>'+stars(st)+'</small></button>'
  }).join('');
  $('jump').innerHTML=chapters.map((z,i)=>'<button aria-label="第'+(i+1)+'章" class="'+(i===page?'on':'')+'" data-page="'+i+'">'+(i+1)+'</button>').join('')
 }
 function menu(){
  previous=modal;dialog('menu','已完成 '+count()+' / 36 位','选客人');list(s.L.chapter)
 }
 function dismiss(){
  if(modal==='win')return;
  if((modal==='album'||modal==='menu')&&previous==='win'){previous='';photo('win',s.level);return}
  if(modal==='menu'&&previous==='pause'){previous='';help();return}
  restore()
 }
 function pause(){if(modal)dismiss();else if(s.phase!=='flash')help()}
 function primary(){
  if(modal==='win'){if(s.level===36)menu();else go(s.level+1)}
  else dismiss()
 }
 const actions={choose:menu,album:()=>photo('album',s.level),pause,retry:()=>go(s.level),mute:toggleAudio,
  reference:()=>photo('target',s.level),dismiss,back:()=>list(page-1),forward:()=>list(page+1),primary,
  prevPhoto:()=>flipPhoto(-1),nextPhoto:()=>flipPhoto(1),save:download,again:()=>go(s.level),redo:()=>go(photoId),
  all:menu,resume:dismiss,seeAlbum:()=>photo('album',s.level),
  shutter:()=>{game.shoot();status()}};
 app.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b||b.closest('[hidden]')||b.dataset.pin!=null||touch)return;
  if(modal&&!$('veil').contains(b)||!modal&&s.phase==='flash')return;
  if(b.id!=='mute'){audio.unlock();audio.event('button')}
  if(b.dataset.level)go(+b.dataset.level);
  else if(b.dataset.page)list(+b.dataset.page);
  else if(b.dataset.tool)nextTool(b.dataset.tool);
  else actions[b.id]?.()
 });
 function world(e){
  const r=surface.getBoundingClientRect();
  return {x:((e.clientX-r.x)/zoom-scene.x)/scene.z,y:((e.clientY-r.y)/zoom-scene.y)/scene.z}
 }
 function begin(e){
  if(touch||modal||!e.isPrimary||e.button!==0||!['play','ready'].includes(s.phase))return;
  const clip=e.target.closest('[data-pin]'),el=clip||surface;
  if(!clip&&e.target!==surface)return;
  const p=world(e);
  if(!clip&&(p.y>31||p.y< -248))return;
  e.preventDefault();audio.unlock();
  if(clip)nextTool('clip',+clip.dataset.pin);
  if(!game.press(p.x,p.y,!!clip))return;
  touch={id:e.pointerId,el};try{el.setPointerCapture(touch.id)}catch{}
 }
 function move(e){
  if(touch?.id!==e.pointerId||!s.hand)return;
  if(e.cancelable)e.preventDefault();const p=world(e);
  if(hypot(p.x-s.hand.x,p.y-s.hand.y)>.05)game.move(p.x,p.y)
 }
 app.addEventListener('pointerdown',begin);
 window.addEventListener('pointermove',move,{passive:false});
 for(const ev of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(ev,e=>{
  if(touch?.id!==e.pointerId)return;
  if(ev==='pointerup')move(e);end(ev!=='pointerup');status()
 });
 app.addEventListener('contextmenu',e=>e.preventDefault());
 window.addEventListener('keydown',e=>{
  if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;
  const k=e.key.toLowerCase();
  if(e.key==='Escape'||k==='p')pause();
  else if(k==='m')toggleAudio();
  else if(k==='r'&&!modal)go(s.level);
  else if(k==='l'&&!modal)menu();
  else if(k==='a'&&!modal)photo('album',s.level);
  else if(e.key==='Enter'&&modal&&document.activeElement.tagName!=='BUTTON')primary()
 });
 function hidden(){
  if(!modal&&s.phase==='play')help();
  end();audio.suspend(true);last=0
 }
 function visible(){if(!document.hidden&&!modal){audio.suspend(false);last=0}}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)hidden();else visible()});
 window.addEventListener('pagehide',hidden);window.addEventListener('blur',hidden);
 window.addEventListener('pageshow',visible);window.addEventListener('focus',visible);
 window.addEventListener('resize',layout);
 function frame(now){
  if(!modal&&!document.hidden){
   const wait=last?now-last:0,dt=clamp(wait*.001,0,.096);
   if(wait===0||wait>=1000/(s.phase==='ready'?36:96)-.85){
    last=now;game.tick(dt);view.paint(dt);audio.update(s,dt);status()
   }
  }else last=0;
  requestAnimationFrame(frame)
 }
 for(const b of buttons)view.icon(b.querySelector('canvas'),b.dataset.tool);
 view.icon($('shutter').querySelector('canvas'),'photo');
 sound();layout();go(data.current);$('loading').hidden=true;requestAnimationFrame(frame)
}
getImages().then(start).catch(e=>{put('loading','暂时无法打开，请重新加载');console.error(e)})
})();
