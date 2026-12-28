(async function(root){
'use strict';
const el=id=>document.getElementById(id);
const {levels,chapters}=root.YolkLevels;
const {clamp}=root.YolkGame;
const app=el('app'),canvas=el('kitchen'),veil=el('veil');
const key='yolk-run.v1',num=x=>String(x).padStart(2,'0');
let raw={};
try{raw=JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{}
const save={resume:clamp(raw.resume|0,1,36),best:levels.map((l,i)=>clamp((raw.best||[])[i]|0,0,3)),muted:raw.muted===true};
const commit=()=>{try{localStorage.setItem(key,JSON.stringify(save))}catch{}};
const foley=root.YolkAudio.create(save.muted),assets={};
let scene,game,s,scale=1,H=880,C=452,mode='',remember='',lastAt=0,sampledAt=0,busy=false;
let drag=null;
const keys=new Set();
function layout(){
 const w=window.innerWidth,h=window.innerHeight;
 scale=Math.min(w/420,h/1.625/420,1.2);
 H=clamp(h/scale,682.5,1010);C=H*.5+10;
 const top=C-215,rest=H-C-214,min=H<766?12:H<828?17:23;
 const css=(name,val)=>app.style.setProperty('--'+name,val+'px');
 app.style.height=H+'px';app.style.left=(w-420*scale)/2+'px';app.style.top=(h-H*scale)/2+'px';
 app.style.transform='scale('+scale+')';
 css('nav',min);css('title',(min+47+top)*.5+1.5);css('stats',top+13);
 css('controls',C+214+rest*.485);
 app.style.setProperty('--zoom',Math.min(1.07,Math.max(.78,(rest-12)/135)));
 app.classList.toggle('tiny',H<748);app.classList.toggle('compact',H<835);
 if(scene)scene.resize(H,C,quality())
}
function quality(){return clamp((devicePixelRatio||1)*scale,1,2.3)}
layout();window.addEventListener('resize',layout);
async function load(){
 const list=Object.entries(root.YolkAssets);
 await Promise.all(list.map(([k,v])=>new Promise((a,b)=>{
  const img=assets[k]=new Image();img.onload=a;img.onerror=b;img.src='data:image/webp;base64,'+v
 })));
 if(document.fonts)await Promise.race([document.fonts.load('64px Breakfast'),new Promise(r=>setTimeout(r,430))]).catch(()=>{});
 delete root.YolkAssets
}
function reaction(name,strength,x,y){
 foley.event(name,strength,x);
 if(scene)scene.event(name,strength,x,y,s?s.t:0);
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
 const high=s.phase==='play'&&s.heat>.67;
 const message=high?'太烫了！快离开锅边和铲子':s.phase==='play'&&s.flash>.18?'被锅铲挤了！快颠锅':s.L.hint;
 write('hint',message);app.classList.toggle('urgent',high||s.flash>.18);
 const bell=s.remaining<4;
 write('count',s.count+' / '+s.marks.length);
 el('onion').classList.toggle('pop',s.t-s.collectAt<.36);
 write('time',(Math.ceil(s.remaining*10)/10).toFixed(1));
 el('timer').classList.toggle('low',bell);
 el('heat').style.transform='scaleX('+(.079+s.heat*.921)+')';
 const dx=s.tx*23,dy=s.ty*23;
 el('stick').style.transform='translate('+dx.toFixed(2)+'px,'+dy.toFixed(2)+'px)';
 el('toss').classList.toggle('wait',s.cool>.02);
 const label=el('toss').querySelector('strong'),a=s.cool>.02?(Math.ceil(s.cool*10)/10).toFixed(1)+'s':'颠锅';
 if(label.textContent!==a)label.textContent=a;
 app.classList.toggle('raised',s.lift>.25)
}
function title(){
 const first=s.level===1;
 el('title').classList.toggle('stage',!first);
 write('sub',first?'我不想变成':chapters[s.L.chapter].name);
 write('name',first?'荷包蛋！':s.L.name);
 el('number').firstChild.nodeValue=num(s.level)
}
function clear(){
 drag=null;keys.clear();game.neutral();
 el('dragDot').style.display='none';app.classList.remove('holding')
}
function close(){
 mode='';remember='';clear();busy=false;
 veil.hidden=true;el('app').querySelector('nav').inert=false;el('toss').inert=false;
 lastAt=0;foley.pause(false)
}
function reset(l=s.level){
 close();game.reset(l);scene.reset();
 save.resume=s.level;commit();title();meter();scene.frame(s)
}
function ctl(){
 if(!game||mode)return;
 const up=keys.has('arrowup')||keys.has('w'),down=keys.has('arrowdown')||keys.has('s');
 const left=keys.has('arrowleft')||keys.has('a'),right=keys.has('arrowright')||keys.has('d');
 if(up||down||right||left)game.tilt(right-left,down-up);
 else if(drag)game.tilt(drag.u,drag.v);
 else game.neutral()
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
 veil.hidden=false;el('app').querySelector('nav').inert=true;el('toss').inert=true;
 for(const id of ['actions','progress','levels','stars'])el(id).replaceChildren();
 const button=(label,fn,primary)=>action('actions',label,fn,primary);
 const levelList=()=>show('levels');
 const count=save.best.filter(v=>v>0).length;
 write('capNo','第 '+num(s.level)+' 关　'+s.L.name);
 el('close').hidden=next==='win'||next==='lose';
 if(next==='pause'){
  write('caption','休息一下');write('desc',s.L.hint+'\n拖动倾锅，松手放平。点颠锅跳过障碍。');
  button('选关',levelList);button('重试',()=>reset());button('继续',close,true)
 }else if(next==='levels'){
  write('capNo','早餐厨房  ·  已过 '+count+' / 36 关');
  write('caption',chapters[tab].name);write('desc',chapters[tab].description);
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
  write('caption',final&&done?'早餐自由！':'逃出来啦！');stars(el('stars'),s.stars);
  const detail='葱圈 '+s.count+' / '+s.marks.length+'　用时 '+s.clock.toFixed(1)+' 秒';
  write('desc',detail+'\n'+(final&&done?'36 关都过了，看看哪关还能补星。':s.stars===3?'火候刚好，这颗蛋黄溜得真快！':'少碰锅边和铲子，留足三成时间拿三星。'));
  button('选关',levelList);button('重玩',()=>reset());
  if(!final)button('下一关',()=>reset(s.level+1),true);
  else if(!done)button('去补关',()=>reset(save.best.indexOf(0)+1),true);
  else button('再来一轮',()=>reset(1),true)
 }else{
  const cause=s.reason==='time'?'手慢一步':s.reason==='hot'?'烫熟了！':'被铲走了！';
  write('caption',cause);
  write('desc','还差 '+(s.marks.length-s.count)+' 枚葱圈。\n'+(s.reason==='time'?s.L.hint:s.reason==='hot'?'提前松手减速，滚过葱圈也能降温。':'先让开斜线区域，被挤住就快颠锅。'));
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
function point(e){
 const box=canvas.getBoundingClientRect();
 return [(e.clientX-box.left)/scale,(e.clientY-box.top)/scale]
}
function bind(){
 canvas.addEventListener('pointerdown',e=>{
  if(mode||drag||e.button>0||!['ready','play'].includes(s.phase))return;
  e.preventDefault();foley.unlock();
  const [x,y]=point(e);
  drag={x,y,id:e.pointerId,u:0,v:0};app.classList.add('holding');
  try{canvas.setPointerCapture(e.pointerId)}catch{}
  const pad=el('dial').getBoundingClientRect(),inPad=Math.hypot(e.clientX-pad.x-pad.width/2,e.clientY-pad.y-pad.height/2)<pad.width*.69;
  const dot=el('dragDot');
  if(!inPad){
   dot.style.left=x+'px';dot.style.top=y+'px';dot.style.display='block';dot.firstElementChild.style.transform='none'
  }
 });
 canvas.addEventListener('pointermove',e=>{
  if(!drag||mode||drag.id!==e.pointerId)return;
  e.preventDefault();const [x,y]=point(e);
  const u=(x-drag.x)/54,v=(y-drag.y)/54,z=Math.max(1,Math.hypot(u,v));
  drag.u=u/z;drag.v=v/z;
  el('dragDot').firstElementChild.style.transform='translate('+drag.u*30+'px,'+drag.v*30+'px)';
  ctl()
 });
 function release(e){
  if(!drag||drag.id!==e.pointerId)return;
  drag=null;el('dragDot').style.display='none';app.classList.remove('holding');ctl()
 }
 for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,release);
 el('toss').addEventListener('pointerdown',e=>{if(!mode){e.preventDefault();foley.unlock();game.toss()}});
 el('toss').addEventListener('click',e=>{if(!mode&&!e.detail){foley.unlock();game.toss()}});
 for(const [id,fn] of Object.entries({retry:()=>reset(),pause:()=>show('pause'),choose:()=>show('levels'),close:back,sound:toggleMute})){
  el(id).addEventListener('click',()=>{foley.unlock();if(id!=='sound')foley.event('ui');fn()})
 }
 window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return;
  const k=e.key.toLowerCase();
  if(!['arrowleft','arrowright','arrowdown','arrowup','a','d','w','s',' ','escape','p','m','l','r'].includes(k))return;
  if(k===' '&&mode)return;
  e.preventDefault();if(e.repeat)return;foley.unlock();
  if(k==='m'){toggleMute();return}
  if(mode){
   if(k==='escape'||k==='p'&&mode==='pause')back();
   if(k==='r')reset();
   return
  }
  if(k==='escape'||k==='p')show('pause');
  else if(k==='l')show('levels');
  else if(k==='r')reset();
  else if(k===' ')game.toss();
  else{keys.add(k);ctl()}
 });
 window.addEventListener('keyup',e=>{if(keys.delete(e.key.toLowerCase()))ctl()});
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
 scene=root.YolkScene.create(canvas,assets,quality());
 game=root.YolkGame.create(reaction);s=game.s;
 layout();reset(save.resume);soundIcon();bind();
 el('boot').hidden=true;
 root.requestAnimationFrame(frame)
}catch(error){
 console.error(error);el('boot').textContent='锅没热好，点这里重新打开';el('boot').onclick=()=>location.reload()
}
})(globalThis);
