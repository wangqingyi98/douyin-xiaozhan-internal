(async function(root){
'use strict';
const el=id=>document.getElementById(id);
const {levels,chapters}=root.ShiftLevels;
const {clamp}=root.ShiftSpace;
const app=el('app'),canvas=el('plaza'),veil=el('veil');
const key='shadow-shift.v1',num=x=>String(x).padStart(2,'0');
let raw={};
try{raw=JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{}
const save={resume:clamp(raw.resume|0,1,36),best:levels.map((l,i)=>clamp((raw.best||[])[i]|0,0,3)),muted:raw.muted===true};
const commit=()=>{try{localStorage.setItem(key,JSON.stringify(save))}catch{}};
const foley=root.ShiftAudio.create(save.muted),assets={};
let scene,game,s,scale=1,H=880,C=452,mode='',remember='',lastAt=0,sampledAt=0,busy=false;
let drag=null,detent=-1;
function layout(){
 const w=innerWidth,h=innerHeight;
 scale=Math.min(w/420,h/1.625/420,1.22);
 H=clamp(h/scale,682.5,1010);
 const top=clamp((H-436)*.5-16,106,249);
 C=top;
 const min=H<732?10:H<825?15:20;
 const css=(name,val)=>app.style.setProperty('--'+name,val+'px');
 app.style.height=H+'px';app.style.left=(w-420*scale)/2+'px';app.style.top=(h-H*scale)/2+'px';
 app.style.transform='scale('+scale+')';
 css('nav',min);css('head',(min+45+top)*.5);
 app.classList.toggle('short',H<739);app.classList.toggle('compact',top<173);
 ticketLayout();if(scene)scene.resize(H,C,quality())
}
function ticketLayout(){
 const base=C+436,rest=H-base,short=rest<219,solar=!s||s.L.light==='sun';
 const height=short?(solar?148:178):(solar?197:219);
 app.classList.toggle('narrow',short);
 app.style.setProperty('--dock',base+rest*.48+'px');
 app.style.setProperty('--zoom',Math.min(1.024,(rest-8)/height))
}
function quality(){return clamp((devicePixelRatio||1)*scale,1,2.3)}
layout();window.addEventListener('resize',layout);
async function load(){
 const list=Object.entries(root.ShiftAssets);
 await Promise.all(list.map(([k,v])=>new Promise((a,b)=>{
  const img=assets[k]=new Image();img.onload=a;img.onerror=b;img.src='data:image/webp;base64,'+v
 })));
 if(document.fonts)await Promise.race([document.fonts.load('64px Breakfast'),new Promise(r=>setTimeout(r,430))]).catch(()=>{});
 delete root.ShiftAssets
}
function reaction(name,value){
 foley.event(name,value);
 if(name==='win'){
  save.best[s.level-1]=Math.max(save.best[s.level-1],s.stars);
  save.resume=s.level===36?36:s.level+1;commit()
 }
}
function write(id,value){const n=el(id);if(n.textContent!==value)n.textContent=value}
function meter(){
 const msg=game.instruction();
 write('message',msg);el('message').classList.toggle('long',msg.length>21);
 app.classList.toggle('wrong',s.flashes>0);
 [...el('lives').children].forEach((n,i)=>n.classList.toggle('gone',i>=3-s.mistakes));
 const source=s.L.light;
 const k=Math.round(s.angle*100);
 el('slider').setAttribute('aria-valuenow',String(k));
 el('slider').setAttribute('aria-disabled',String(s.locked));
 el('knob').style.left=(s.angle*100).toFixed(2)+'%';
 let label='';
 if(source==='sun'){
  const mins=Math.round(480+s.angle*600);
  label=num(Math.floor(mins/60))+':'+num(mins%60)
 }else{
  for(let i=0;i<2;i++)el('light'+i).setAttribute('aria-pressed',String(!!(s.mask&(1<<i))));
  if(source==='car')write('move',s.auto?'停车':'放行');
  label=s.locked?'现场已锁定':root.ShiftLights.rowTitle[source]
 }
 write('clock',label)
}
function title(){
 const first=s.level===1,source=s.L.light;
 app.dataset.source=source;
 el('title').classList.toggle('stage',!first);
 write('sub',first?'我的影子':chapters[s.L.chapter].name);
 write('name',first?'不想上班！':s.L.name);
 el('number').firstChild.nodeValue=num(s.level);
 el('move').hidden=source!=='car';
 if(source!=='sun'){
  for(let i=0;i<2;i++)el('light'+i).querySelector('span').textContent=root.ShiftLights.names[source][i]
 }
 const labels={sun:['早晨','傍晚'],lamp:['低','高'],car:['街头','街尾'],mirror:['近端','远端']};
 write('left',labels[source][0]);write('right',labels[source][1]);
 el('slider').setAttribute('aria-label',root.ShiftLights.rowTitle[source]);
 ticketLayout()
}
function clear(){drag=null;app.classList.remove('holding')}
function close(){
 mode='';remember='';clear();busy=false;
 veil.hidden=true;el('app').querySelector('nav').inert=false;el('ticket').inert=false;
 lastAt=0;foley.pause(false)
}
function reset(l=s.level){
 close();game.reset(l);
 save.resume=s.level;commit();title();meter();scene.frame(s)
}
function soundIcon(){
 el('sound').setAttribute('aria-pressed',String(save.muted));
 el('sound').setAttribute('aria-label',save.muted?'打开声音':'静音')
}
function toggleMute(){
 save.muted=!save.muted;foley.mute(save.muted);commit();soundIcon();foley.event('ui')
}
// Some mobile WebViews omit the first synthesized click after a drag.
 // Complete a button press on its own pointer-up, and reserve detail=0
 // clicks for keyboard and assistive technology activation.
function activate(node,handler){
 let id=null;
 node.addEventListener('pointerdown',e=>{
  if(e.button>0||id!==null)return;
  id=e.pointerId;foley.unlock();
  try{node.setPointerCapture(id)}catch{}
 });
 node.addEventListener('pointercancel',()=>{id=null});
 node.addEventListener('pointerup',e=>{
  if(id!==e.pointerId)return;
  id=null;
  const b=node.getBoundingClientRect();
  if(e.clientX>=b.left-4&&e.clientX<=b.right+4&&e.clientY>=b.top-4&&e.clientY<=b.bottom+4)handler()
 });
 node.addEventListener('click',e=>{if(e.detail===0)handler();else e.preventDefault()})
}
function action(parent,label,fn,primary=false){
 const b=document.createElement('button');b.textContent=label;
 if(primary)b.classList.add('main');
 activate(b,()=>{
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
 veil.hidden=false;el('app').querySelector('nav').inert=true;el('ticket').inert=true;
 for(const id of ['actions','progress','levels','stars'])el(id).replaceChildren();
 const button=(label,fn,primary)=>action('actions',label,fn,primary);
 const levelList=()=>show('levels');
 const count=save.best.filter(v=>v>0).length;
 write('capNo','第 '+num(s.level)+' 关　'+s.L.name);
 el('close').hidden=next==='win'||next==='lose';
 if(next==='pause'){
  write('caption','暂停');write('desc',chapters[tab].tip+'\n'+root.ShiftLevels.actions[s.L.task]+'。');
  button('选关',levelList);button('重试',()=>reset());button('继续',close,true)
 }else if(next==='levels'){
  write('capNo','通勤观察簿  ·  已过 '+count+' / 36 关');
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
  write('caption',final&&done?'全部结案！':'找到了！');stars(el('stars'),s.stars);
  const who=s.actors[s.L.target].who;
  const line=s.L.task==='exit'?who.name+'还没动，影子已经跑去赶车了。':who.name+'的影子'+root.ShiftLevels.poses[s.L.pose]+'。';
  write('desc',line+'\n用时 '+s.seconds.toFixed(1)+' 秒　误判 '+s.mistakes+' 次　提示 '+s.hints+' 次');
  button('选关',levelList);button('再看一次',()=>reset());
  if(!final)button('下一关',()=>reset(s.level+1),true);
  else if(!done)button('去补关',()=>reset(save.best.indexOf(0)+1),true);
  else button('从头调查',()=>reset(1),true)
 }else{
  const who=s.actors[s.L.target].who;
  write('caption','再看一眼');
  write('desc','线索在'+who.label+'的脚边。'+s.L.clue);
  button('选关',levelList);button('再试一次',()=>reset(),true)
 }
}
function frame(now){
 const dt=lastAt?clamp((now-lastAt)*.001,0,.15):0;lastAt=now;
 if(!mode&&!document.hidden){
  game.tick(dt);
  if(!busy&&s.phase==='win'&&s.age>1.52){busy=true;show('win')}
  if(!busy&&s.phase==='lose'){busy=true;show('lose')}
  if(now-sampledAt>44||s.revision!==frame.revision||dt===0||s.flashes>0||s.phase==='win'){
   sampledAt=now;frame.revision=s.revision;scene.frame(s);meter();foley.update(s)
  }
 }
 root.requestAnimationFrame(frame)
}
function point(e){
 const b=canvas.getBoundingClientRect();
 return [(e.clientX-b.left)/scale,(e.clientY-b.top)/scale-C]
}
function adjust(x){
 if(mode)return;
 game.adjust(x);
 const n=Math.floor(s.angle*14);
 if(detent!==-1&&n!==detent)foley.event('tick');
 detent=n;meter()
}
function fromSlider(e){
 const rect=el('track').getBoundingClientRect();
 adjust((e.clientX-rect.left)/rect.width)
}
function bind(){
 const slider=el('slider');
 function begin(e){
  if(mode||drag||e.button>0||!['ready','play'].includes(s.phase))return;
  e.preventDefault();foley.unlock();
  const [x,y]=point(e);
  drag={x,y,u:s.angle,id:e.pointerId,track:e.currentTarget===slider,moved:false};
  try{e.currentTarget.setPointerCapture(e.pointerId)}catch{}
  app.classList.add('holding');
  if(drag.track)fromSlider(e)
 }
 function move(e){
  if(!drag||drag.id!==e.pointerId||mode)return;
  e.preventDefault();
  if(drag.track){fromSlider(e);return}
  const [x,y]=point(e);
  if(Math.hypot(x-drag.x,y-drag.y)>8)drag.moved=true;
  if(drag.moved)adjust(drag.u+(x-drag.x)/293)
 }
 function end(e){
  if(!drag||drag.id!==e.pointerId)return;
  if(e.type==='pointerup'&&!mode){
   if(drag.track)fromSlider(e);
   else if(!drag.moved){
    const [x,y]=point(e);
    if(s.L.light==='lamp'&&y<44&&(x<57||x>363))game.toggle(x<210?0:1);
    else game.tap(x,y)
   }
  }
  clear()
 }
 for(const n of [canvas,slider]){
  n.addEventListener('pointerdown',begin);n.addEventListener('pointermove',move);
  for(const kind of ['pointerup','pointercancel','lostpointercapture'])n.addEventListener(kind,end);
  n.addEventListener('contextmenu',e=>e.preventDefault())
 }
 const cmd={retry:()=>reset(),pause:()=>show('pause'),choose:()=>show('levels'),close:back,sound:toggleMute,
  clue:()=>game.hint(),light0:()=>game.toggle(0),light1:()=>game.toggle(1),move:()=>game.traffic()};
 for(const [id,fn] of Object.entries(cmd)){
  activate(el(id),()=>{foley.unlock();if(!['sound','clue','light0','light1','move'].includes(id))foley.event('ui');fn();meter()})
 }
 window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return;
  const k=e.key.toLowerCase();
  if(!['escape','p','m','l','r','arrowleft','arrowright','1','2','h','f'].includes(k))return;
  e.preventDefault();foley.unlock();
  if(k==='m'){toggleMute();return}
  if(mode){
   if(k==='escape'||k==='p'&&mode==='pause')back();
   if(k==='r')reset();
   return
  }
  if(k==='arrowleft'||k==='arrowright')adjust(s.angle+(k==='arrowleft'?-.037:.037));
  else if(!e.repeat){
   if(k==='escape'||k==='p')show('pause');
   else if(k==='l')show('levels');
   else if(k==='r')reset();
   else if(k==='1'||k==='2')game.toggle(Number(k)-1);
   else if(k==='f')game.traffic();
   else if(k==='h')game.hint()
  }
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
 scene=root.ShiftScene.create(canvas,assets,quality());
 game=root.ShiftGame.create(reaction);s=game.s;
 layout();reset(save.resume);soundIcon();bind();
 el('boot').hidden=true;
 root.requestAnimationFrame(frame)
}catch(error){
 console.error(error);el('boot').textContent='广场暂时没打开，点这里重新打开';el('boot').onclick=()=>location.reload()
}
})(globalThis);
