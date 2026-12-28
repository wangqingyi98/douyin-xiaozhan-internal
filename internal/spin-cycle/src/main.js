(async function(root){
'use strict';
const el=id=>document.getElementById(id);
const {levels,chapters}=root.SpinLevels;
const {clamp}=root.SpinGame;
const app=el('app'),canvas=el('washer'),veil=el('veil');
const key='spin-cycle.v1',num=x=>String(x).padStart(2,'0');
let raw={};
try{raw=JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{}
const save={resume:clamp(raw.resume|0,1,36),best:levels.map((l,i)=>clamp((raw.best||[])[i]|0,0,3)),muted:raw.muted===true};
const commit=()=>{try{localStorage.setItem(key,JSON.stringify(save))}catch{}};
const foley=root.SpinAudio.create(save.muted),assets={};
let scene,game,s,scale=1,H=880,C=452,mode='',remember='',lastAt=0,sampledAt=0,busy=false;
let pointer=null,keyDown=false;
function layout(){
 const w=innerWidth,h=innerHeight;
 scale=Math.min(w/420,h/1.625/420,1.2);
 H=clamp(h/scale,682.5,1010);
 const r=clamp((H-374)/2,211,246);
 C=H*.5-13;
 const top=C-r,base=C+r,rest=H-base;
 const min=H<738?10:H<843?14:19;
 const css=(name,val)=>app.style.setProperty('--'+name,val+'px');
 app.style.height=H+'px';app.style.left=(w-420*scale)/2+'px';app.style.top=(h-H*scale)/2+'px';
 app.style.transform='scale('+scale+')';
 css('nav',min);css('head',(min+(H<738?41:44)+top)*.5+1.5);css('dock',base+rest*.48);
 app.style.setProperty('--zoom',Math.min(1.03,Math.max(.77,(rest-16)/169)));
 app.classList.toggle('short',H<738);app.classList.toggle('compact',top<186);
 if(scene)scene.resize(H,C,r,quality())
}
function quality(){return clamp((devicePixelRatio||1)*scale,1,2.3)}
layout();window.addEventListener('resize',layout);
async function load(){
 const list=Object.entries(root.SpinAssets);
 await Promise.all(list.map(([k,v])=>new Promise((a,b)=>{
  const img=assets[k]=new Image();img.onload=a;img.onerror=b;img.src='data:image/webp;base64,'+v
 })));
 if(document.fonts)await Promise.race([document.fonts.load('64px Breakfast'),new Promise(r=>setTimeout(r,430))]).catch(()=>{});
 delete root.SpinAssets
}
function reaction(name,x,y,strength){
 foley.event(name,x,y,strength);
 if(scene)scene.event(name,x,y,strength,s?s.t:0);
 if(name==='win'){
  save.best[s.level-1]=Math.max(save.best[s.level-1],s.stars);
  save.resume=s.level===36?36:s.level+1;
  commit()
 }
}
function write(id,value){
 const n=el(id);if(n.textContent!==value)n.textContent=value
}
function meter(){
 const flying=s.phase==='play'&&s.mode!=='hang';
 const holding=s.phase==='play'&&s.down&&!flying;
 const active=holding&&s.clear,avoid=holding&&s.blocked&&!s.clear;
 const warn=s.warning>.15&&s.phase==='play';
 let hint=s.L.hint;
 if(s.phase==='play'){
  if(s.alertTime>0)hint=s.alert;
  else if(avoid)hint='红袜挡路，继续按住能跳更高';
  else if(warn)hint='滚筒要反转了，看准绿灯';
  else if(s.belt)hint='最后一跳，抓住裤腰上的铜扣';
  else if(s.boost&&holding)hint='袖子拉长了，准备跳高！';
  else if(s.t-s.lastCatch<.56&&s.chain>1)hint='连续抓住 '+s.chain+' 次！'
 }
 write('hint',hint);
 write('count',s.progress+' / '+s.L.steps.length);
 write('time',(Math.ceil(s.remaining*10)/10).toFixed(1));
 el('timer').classList.toggle('low',s.remaining<4.25);
 const lives=3-s.stains-s.misses;
 [...el('life').children].forEach((n,i)=>n.classList.toggle('gone',i>=lives));
 el('zone').style.left=(s.goal-s.half)*100+'%';
 el('zone').style.width=s.half*200+'%';
 el('needle').style.left=s.charge*100+'%';
 app.classList.toggle('holding',holding);
 app.classList.toggle('green',active);
 app.classList.toggle('avoid',avoid);
 app.classList.toggle('flying',flying);
 app.classList.toggle('low',warn||s.alertTime>0||avoid);
 let label='按住蓄力';
 if(flying)label=s.mode==='rescue'?'抓紧袖子':'飞过去啦';
 if(holding)label=active?'快松手！':avoid?'避开红袜':s.powerDirection<0?'等回弹':'继续按住';
 if(s.phase==='win')label='抓住了！';
 if(s.phase==='dunk'||s.phase==='lose')label='咕噜咕噜';
 write('labelButton',label)
}
function title(){
 const first=s.level===1;
 el('title').classList.toggle('stage',!first);
 write('sub',first?'这件毛衣':chapters[s.L.chapter].name);
 write('name',first?'不能洗！':s.L.name);
 el('number').firstChild.nodeValue=num(s.level)
}
function clear(){pointer=null;keyDown=false;game.cancel()}
function close(){
 mode='';remember='';clear();busy=false;
 veil.hidden=true;el('app').querySelector('nav').inert=false;el('trigger').inert=false;
 lastAt=0;foley.pause(false)
}
function reset(l=s.level){
 close();game.reset(l);scene.reset();
 save.resume=s.level;commit();title();meter();scene.frame(s)
}
function soundIcon(){
 el('sound').setAttribute('aria-pressed',String(save.muted));
 el('sound').setAttribute('aria-label',save.muted?'打开声音':'静音')
}
function toggleMute(){
 save.muted=!save.muted;foley.mute(save.muted);commit();soundIcon();foley.event('ui')
}
function action(parent,label,fn,primary=false){
 const b=document.createElement('button');b.textContent=label;
 if(primary)b.classList.add('main');
 b.addEventListener('click',()=>{
  foley.unlock();foley.event('ui');fn()
 });
 el(parent).appendChild(b);return b
}
function stars(n,z){
 for(let i=0;i<3;i++){
  const b=document.createElement('i');b.textContent='★';if(i<z)b.className='on';n.appendChild(b)
 }
}
function back(){
 if(mode==='levels'&&remember)show(remember);
 else if(mode==='win'||mode==='lose')reset();
 else close()
}
function show(next,tab=s.L.chapter){
 if(next==='levels'&&mode!=='levels')remember=mode;
 mode=next;clear();foley.pause(next==='pause'||next==='levels');
 veil.hidden=false;el('app').querySelector('nav').inert=true;el('trigger').inert=true;
 for(const id of ['actions','progress','levels','stars'])el(id).replaceChildren();
 const button=(label,fn,primary)=>action('actions',label,fn,primary);
 const levelList=()=>show('levels');
 const count=save.best.filter(v=>v>0).length;
 write('capNo','第 '+num(s.level)+' 关　'+s.L.name);
 el('close').hidden=next==='win'||next==='lose';
 if(next==='pause'){
  write('caption','暂停');write('desc',s.L.hint+'\n按住蓄力，亮绿再松手。轨迹变红时继续按，毛衣就能跳得更高。');
  button('选关',levelList);button('重试',()=>reset());button('继续',close,true)
 }else if(next==='levels'){
  write('capNo','洗衣程序  ·  已过 '+count+' / 36 关');
  write('caption',chapters[tab].name);write('desc',chapters[tab].tip);
  for(let i=0;i<6;i++){
   const b=action('progress',String(i+1),()=>show('levels',i),i===tab);
   b.setAttribute('aria-label','第'+(i+1)+'章 '+chapters[i].name);
   b.setAttribute('aria-pressed',String(i===tab))
  }
  for(const l of levels.slice(tab*6,tab*6+6)){
   const b=action('levels','',()=>reset(l.id));
   b.dataset.level=l.id;b.classList.toggle('current',l.id===s.level);
   const numNode=document.createElement('strong'),label=document.createElement('small'),score=document.createElement('span');
   numNode.textContent=num(l.id);label.textContent=l.name;stars(score,save.best[l.id-1]);
   b.append(numNode,label,score);b.setAttribute('aria-label','第'+l.id+'关 '+l.name+' '+save.best[l.id-1]+'星')
  }
  button('返回',back);
  button('继续第 '+num(save.resume)+' 关',()=>reset(save.resume),true)
 }else if(next==='win'){
  const final=s.level===36,done=count===36;
  write('caption',final&&done?'终于晾上啦！':'脱身啦！');stars(el('stars'),s.stars);
  const detail='抓稳 '+s.progress+' 次　正中 '+s.perfect+' 次　用时 '+s.clock.toFixed(1)+' 秒';
  write('desc',detail+'\n'+(final&&done?'36 关全过了！今天的毛衣香喷喷。':s.stars===3?'一次都没失手，毛衣还是原来的颜色！':'没掉下去也没碰红袜，就能拿三星。'));
  button('选关',levelList);button('重玩',()=>reset());
  if(!final)button('下一关',()=>reset(s.level+1),true);
  else if(!done)button('去补关',()=>reset(save.best.indexOf(0)+1),true);
  else button('再来一轮',()=>reset(1),true)
 }else{
  const cause=s.reason==='time'?'泡太久了！':s.reason==='dye'?'染成粉色了！':'袖子打滑！';
  write('caption',cause);
  write('desc','还差 '+(s.L.steps.length-s.progress)+' 次抓取。\n'+(s.reason==='time'?'别等太久，按钮亮绿就松手。':s.reason==='dye'?'红袜挡路时再蓄一圈，可以跃过去。':'等指针进入绿区，松开手就能飞过去。'));
  button('选关',levelList);button('再试一次',()=>reset(),true)
 }
}
function frame(now){
 const dt=lastAt?clamp((now-lastAt)*.001,0,.15):0;
 lastAt=now;
 if(!mode&&!document.hidden){
  game.tick(dt);
  if(!busy&&s.phase==='win'&&s.age>.87){busy=true;show('win')}
  if(!busy&&s.phase==='lose'){busy=true;show('lose')}
  if(now-sampledAt>29||s.phase!=='ready'||dt===0){
   sampledAt=now;scene.frame(s);meter();foley.update(s)
  }
 }
 root.requestAnimationFrame(frame)
}
function bind(){
 function begin(e){
  if(mode||pointer!==null||keyDown||e.button>0||!['ready','play'].includes(s.phase))return;
  e.preventDefault();foley.unlock();
  pointer=e.pointerId;
  try{e.currentTarget.setPointerCapture(e.pointerId)}catch{}
  game.down();meter()
 }
 function end(e){
  if(e.pointerId!==pointer)return;
  pointer=null;
  if(e.type==='pointerup')game.up();else game.cancel();
  meter()
 }
 for(const n of [canvas,el('trigger')]){
  n.addEventListener('pointerdown',begin);
  for(const type of ['pointerup','pointercancel','lostpointercapture'])n.addEventListener(type,end);
  n.addEventListener('contextmenu',e=>e.preventDefault())
 }
 for(const [id,fn] of Object.entries({retry:()=>reset(),pause:()=>show('pause'),choose:()=>show('levels'),close:back,sound:toggleMute})){
  el(id).addEventListener('click',()=>{foley.unlock();if(id!=='sound')foley.event('ui');fn()})
 }
 window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return;
  const k=e.key.toLowerCase();
  if(![' ','escape','p','m','l','r'].includes(k)||k===' '&&mode)return;
  e.preventDefault();if(e.repeat)return;
  foley.unlock();
  if(k==='m'){toggleMute();return}
  if(mode){
   if(k==='escape'||k==='p'&&mode==='pause')back();
   if(k==='r')reset();
   return
  }
  if(k==='escape'||k==='p')show('pause');
  else if(k==='l')show('levels');
  else if(k==='r')reset();
  else if(k===' '&&!keyDown&&pointer===null){keyDown=true;game.down();meter()}
 });
 window.addEventListener('keyup',e=>{
  if(e.key===' '&&keyDown){keyDown=false;game.up();meter()}
 });
 const stop=()=>{
  clear();
  if(!mode&&s.phase==='play')show('pause');
  foley.pause(true);lastAt=0
 };
 window.addEventListener('blur',stop);
 window.addEventListener('focus',()=>foley.pause(!!mode));
 document.addEventListener('visibilitychange',()=>document.hidden?stop():foley.pause(!!mode));
 canvas.addEventListener('contextmenu',e=>e.preventDefault())
}
try{
 await load();
 scene=root.SpinScene.create(canvas,assets,quality());
 game=root.SpinGame.create(reaction);s=game.s;
 layout();reset(save.resume);soundIcon();bind();
 el('boot').hidden=true;
 root.requestAnimationFrame(frame)
}catch(error){
 console.error(error);el('boot').textContent='滚筒没启动，点这里重新打开';el('boot').onclick=()=>location.reload()
}
})(globalThis);
