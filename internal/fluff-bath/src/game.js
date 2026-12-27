const byID=id=>document.getElementById(id);
const play=byID('play'),field=byID('field'),ctx=field.getContext('2d',{alpha:false});
const assets={},audio=new BathAudio();
const saveKey='fluffBath.collection.v1';
let record={};
try {
 const entry=JSON.parse(localStorage.getItem(saveKey));
 if(entry&&typeof entry==='object')record=entry
}catch{}
const z={h:800,t:0,water:467,cy:365,px:0,fluff:0,jump:0,id:-1,count:0,local:true,collected:friends.map((_,k)=>!!record.found?.[k]),
 sound:record.sound!==false,book:false,bookID:-1,bookPage:0,fx:[],power:0,emote:0,guide:null,toast:'',toastTime:0,
 life:0,pointer:null,keyBrush:false,kx:0,ky:0,focus:false,active:false,side:1,toolX:210,toolY:361,x:210,y:361,
 vx:0,vy:0,vel:0,lookX:0,lookY:0,turn:0,sway:0,stage:'mud',idx:0,age:0,spin:0,ready:false};
let wash=null,previous=null,lastFrame=0;
function save(){
 try{localStorage.setItem(saveKey,JSON.stringify({sound:z.sound,found:z.collected,last:record.last}));z.local=true}
 catch{z.local=false}
}
const chips=[],slots=[];
for(let i=0;i<4;i++){
 let q=document.createElement('button');q.hidden=true;q.setAttribute('aria-label',stepsCN[i]+'，查看操作提示');play.append(q);
 q.onclick=()=>{
   audio.unlock();audio.event('tap',.45);
   prompt(i===z.idx?helpful[i]:i<z.idx?'这一步洗好啦！':'先'+['冲掉泥巴吧','把泡泡搓出来吧','把泡泡冲干净吧','把毛毛吹干吧'][z.idx]);
   if(i===z.idx){z.idle=1.96;z.aimDelay=0}
 };chips.push(q)
}
// Resolve the pet ID at tap time so only one page needs hit areas.
for(let i=0;i<ALBUM_PAGE_SIZE;i++){
 const b=document.createElement('button');b.hidden=true;play.append(b);
 b.onclick=()=>showAlbumPet(z.bookPage*ALBUM_PAGE_SIZE+i);
 slots.push(b)
}
function speak(txt){byID('status').textContent=txt}
function notify(txt){z.toast=txt;z.toastTime=1.85;speak(txt)}
function prompt(txt){z.prompt=txt;z.promptTime=1.72;z.hinted=false;speak(txt)}
function place(b,x,y,w,h,visible) {
 if(typeof b==='string')b=byID(b);b.hidden=!visible;
 if(visible)Object.assign(b.style,{left:(x-w/2)/4.2+'%',top:(y-h/2)*100/z.h+'%',width:w/4.2+'%',height:h*100/z.h+'%'})
}
function layout(){
 const h=z.h,stay=!z.book,done=z.stage==='done';
 place('sound',40,43,50,48,stay);place('album',357,43,99,49,stay&&z.idx!==4);
 byID('sound').setAttribute('aria-label',z.sound?'关闭声音':'打开声音');byID('sound').setAttribute('aria-pressed',String(z.sound));
 byID('album').setAttribute('aria-label','毛球图鉴，已收集'+z.count+'只，共'+friends.length+'只');
 place('photo',94,finishY(h),137,63,stay&&done);place('again',287,finishY(h),216,64,stay&&done);
 place('closeBook',355,albumHeader(h)-2,50,50,!stay);
 place('backBook',118,h/2+246,137,56,!stay&&z.bookID>=0);place('albumPhoto',289,h/2+246,148,56,!stay&&z.bookID>=0);
 for(let i=0;i<4;i++)place(chips[i],60+i*100,h*.869,86,min(119,h*.147),stay&&z.idx<4);
 const grid=z.book&&z.bookID<0;
 place('prevPage',103,albumNavY(h),88,56,grid&&albumPages()>1);
 place('nextPage',317,albumNavY(h),88,56,grid&&albumPages()>1);
 for(let i=0;i<slots.length;i++){
    const id=z.bookPage*ALBUM_PAGE_SIZE+i,pt=albumPos(i,h,z.bookPage),p=friends[id];
    if(p)slots[i].setAttribute('aria-label',albumNumber(id)+'号，'+(z.collected[id]?p.species+p.name+'，查看照片':'未遇见的毛球'));
    place(slots[i],pt.x,pt.y,156,134,grid&&!!p)
 }
 field.tabIndex=stay?0:-1
}
function stop(){
 z.active=false;z.pointer=null;z.keyBrush=false;z.vel=z.vx=z.vy=0;previous=null;
 if(z.ready)audio.flow(false,0,0,z.progress||0)
}
function toggleBook(on){
 if(z.idx===4)return;
 stop();z.book=on;z.bookID=-1;z.toastTime=0;
 if(on&&z.stage==='done')z.bookPage=floor(z.id/ALBUM_PAGE_SIZE);
 audio.unlock();audio.event('switch',.7);layout();
 if(on)announcePage();
 if(on)byID('closeBook').focus({preventScroll:true});else byID('album').focus({preventScroll:true})
}
function announcePage(){
 speak('毛球图鉴，第'+(z.bookPage+1)+'页，共'+albumPages()+'页。已收集'+z.count+'只')
}
function turnPage(delta){
 if(!z.book||z.bookID>=0||albumPages()<=1)return;
 z.bookPage=(z.bookPage+delta+albumPages())%albumPages();
 z.toastTime=0;
 audio.unlock();audio.event('switch',.55);layout();announcePage()
}
function showAlbumPet(id){
 if(!z.book||!friends[id])return;
 audio.unlock();
 if(!z.collected[id]){notify('洗完新毛球，就能见到它啦');audio.event('tap',.35);return}
 z.toastTime=0;z.bookPage=floor(id/ALBUM_PAGE_SIZE);z.bookID=id;
 audio.event('pet',id);layout();
 speak(friends[id].species+friends[id].name+'。'+friends[id].line);
 byID('backBook').focus({preventScroll:true})
}
function backToGrid(){
 if(z.bookID<0)return;
 const slot=slots[z.bookID%ALBUM_PAGE_SIZE];
 audio.unlock();audio.event('tap',.5);z.bookID=-1;z.toastTime=0;
 layout();announcePage();slot.focus({preventScroll:true})
}
function browseBook(delta){
 if(z.bookID<0){turnPage(delta);return}
 if(z.count<2)return;
 for(let step=1;step<friends.length;step++){
   const id=(z.bookID+step*delta+friends.length)%friends.length;
   if(z.collected[id]){showAlbumPet(id);return}
 }
}
function takePicture(id){
 audio.unlock();audio.event('tap',.75);
 const shot=makePhoto(id);
 const link=document.createElement('a');
 link.href=shot.toDataURL('image/png');link.download='毛球澡堂-'+friends[id].species+'-'+friends[id].name+'.png';
 document.body.appendChild(link);link.click();link.remove();
 z.flash=.9;notify('咔嚓！照片已生成')
}
byID('photo').onclick=()=>takePicture(z.id);
byID('albumPhoto').onclick=()=>takePicture(z.bookID);
byID('album').onclick=()=>toggleBook(true);
byID('closeBook').onclick=()=>toggleBook(false);
byID('prevPage').onclick=()=>turnPage(-1);
byID('nextPage').onclick=()=>turnPage(1);
byID('backBook').onclick=backToGrid;
byID('again').onclick=()=>{audio.unlock();audio.event('start',.9);newGuest();render()};
byID('sound').onclick=()=>{
 z.sound=!z.sound;audio.setEnabled(z.sound);if(z.sound){audio.unlock();audio.event('switch',.8)}
 save();layout();notify(z.sound?'声音已开启':'已静音')
};
function fit(){
 const v=getComputedStyle(byID('room'));
 let wn=byID('room').clientWidth-parseFloat(v.paddingLeft)-parseFloat(v.paddingRight),
  hn=byID('room').clientHeight-parseFloat(v.paddingTop)-parseFloat(v.paddingBottom);
 wn=max(1,wn);hn=max(1,hn);
 const desktop=wn/hn>.85;
 z.h=desktop?782:lim(round(hn*420/wn),706,954);
 const k=min(wn/420,hn/z.h),d=lim((devicePixelRatio||1)*k,1.45,2.55);
 play.style.width=k*420+'px';play.style.height=k*z.h+'px';
 field.width=round(d*420);field.height=round(d*z.h);
 ctx.setTransform(field.width/420,0,0,field.height/z.h,0,0);
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
 z.water=z.h*.581;z.cy=z.water-97-z.fluff*26;
 stop();layout();if(z.ready)render()
}
// After the collection is full, each cycle still visits every pet once.
const returning=[];
function nextGuest(){
 if(!z.collected[0])return 0;
 const missing=friends.map((_,i)=>i).filter(i=>!z.collected[i]);
 if(missing.length)return missing[floor(Math.random()*missing.length)];
 if(!returning.length)for(let i=0;i<friends.length;i++)returning.push(i);
 let at=floor(Math.random()*returning.length);
 if(returning.length>1&&returning[at]===record.last)at=(at+1)%returning.length;
 return returning.splice(at,1)[0]
}
function newGuest(){
 stop();
 const next=nextGuest();
 z.id=next;z.count=z.collected.filter(Boolean).length;
 z.isNew=!z.collected[next];wash=new CoatWash(next);
 Object.assign(z,{life:0,bar:0,fx:[],power:0,turn:0,sway:0,vel:0,px:0,jump:0,fluff:0,emote:0,open:0,flash:0,x:210,y:z.water-97,toolX:210,toolY:z.water-97,cy:z.water-97,lookX:0,lookY:0,toastTime:0,focus:false,petted:0,puffed:false,duck:0});
 step(0)
}
function step(idx){
 z.idx=idx;z.stage=STEPS[idx];z.age=z.idle=z.aimDelay=z.finish=z.promptTime=0;z.hinted=false;z.progress=z.bar=idx>=4?1:0;z.missed=null;
 z.transition=1;z.hitClock=0;z.tone=0;z.power=0;previous=null;
 wash.start(z.stage);
 audio.setStage(z.stage);layout();
 if(idx<=3){
   speak(helpful[idx]);if(idx>0){audio.event('step',1);spark(210,z.cy-24,9,'twinkle',102)}
 }else if(idx===4){
   stop();z.focus=false;speak('毛球要炸毛啦！')
 }else{
   audio.event('collect',.8);
   speak('洗好啦，遇见了'+friends[z.id].species+friends[z.id].name);
   if(!z.local)notify('存储受限，图鉴仅本次可用')
 }
}
function spark(x,y,n,type,k=70){
 const cols=['#ffe168','#ff8f8c','#fffbe9','#70f7dd','#ffb154'];
 let R=Math.random;
 for(let i=0;i<n;i++){
  let a=(i+R())*TAU/n,d=k*(.42+.79*R()),l=.44+R()*.48;
  let px=x,py=y,vx=d*cos(a),vy=d*sin(a)-30,grav=120,
   color=cols[floor(R()*cols.length)],size=3+R()*5;
  if(type==='love'){px+=R()*28-14;vy=-74-R()*62;grav=26;size=7+R()*9;color=R()>.5?'#ff7375':'#ff9daa'}
  if(type==='twinkle'){px+=cos(a)*91;py+=sin(a)*94;size=5+R()*11;grav=33;vy-=25;color=R()<.66?'#ffcc43':'#fff9cf'}
  if(type==='blob'){vy-=120;l=.66+R()*.2;grav=630;size=2.2+R()*4}
  if(type==='confetti'){
    // Launch from the silhouette, keeping the expression readable.
    let side=cos(a)<0?-1:1;
    px+=side*(87+R()*39);py+=sin(a)*65-10;
    vx=side*(13+46*R());vy=-172-R()*185;size=4+R()*5;grav=518;l=1.07+R()*.48
  }
  if(type==='bubble'){px+=cos(a)*105;py+=sin(a)*101;size=3+R()*13;grav=-40;l=.94+R()*.61}
  z.fx.push({x:px,y:py,vx,vy,grav,rot:R()-.5,spin:R()*3-1.5,life:l,time:0,color,type,size})
 }
 if(z.fx.length>123)z.fx.splice(0,z.fx.length-123)
}
function puff(){
 z.puffed=true;z.collected[z.id]=true;z.count=z.collected.filter(Boolean).length;
 z.bookPage=floor(z.id/ALBUM_PAGE_SIZE);
 record.last=z.id;save();layout();
 spark(210,z.cy,32,'confetti',210);spark(210,z.cy,18,'twinkle',119);spark(210,z.cy,12,'bubble',137);
 audio.event('puff',z.id);
}
function pet(x,y){
 if(hypot(x-210,y-z.cy)>159)return;
 if(z.petted<=0){
  z.emote=1.15;z.petted=.32;
  audio.event('pet',z.id,(x-210)/210);spark(x,y-15,4,'love',58)
 }
}
function eachSample(x,y,k,vx,vy){
 if(z.idx>=4||z.finish>0)return;
 let dx=x-(210+z.px),dy=y-z.cy;
 if(hypot(dx,dy*1.09)>150)return;
 const n=wash.brush(dx,dy,k,vx,vy);
 z.progress=wash.progress;
 if(n>.0002) {z.aimDelay=0;z.hinted=false}
 if(n>.0005&&z.t-z.hitClock>.093){
   z.hitClock=z.t;
   if(z.idx===0){spark(x,y+2,2,'blob',65);audio.event('plop',.43+z.vel*.38,dx/185)}
   if(z.idx===1||z.idx===2)audio.event('bubble',.4+z.vel*.44,dx/190);
   if(z.idx===3&&z.progress-z.tone>.14){audio.event('tick',.43,dx/195);z.tone=z.progress}
 }
 if(z.progress>=1) {
    z.finish=.38;
    if(z.idx===1){
      for(let c of wash.foam.cells)c.fill=1
    }
    z.hinted=false
 }
}
function workAt(x,y,amount=1){
 if(z.book||!z.ready)return;
 if(z.idx===5){pet(x,y);return}
 if(z.idx===4||z.finish>0)return;
 let dx=previous?x-previous.x:0,dy=previous?y-previous.y:0,
   d=hypot(dx,dy),n=max(1,Math.ceil(d/7.25));
 let speed=previous?lim(d/max(.004,z.t-previous.t),0,1150):0;
 if(d>0){
  z.vx=dx*speed/d;z.vy=dy*speed/d;
  z.vel=lerp(z.vel,min(1,speed/700),.43)
 }
 for(let j=1;j<=n;j++){
   eachSample(x-dx*(1-j/n),y-dy*(1-j/n),max(.17,amount/n,d/7.25/n),z.vx,z.vy)
 }
 previous={x,y,t:z.t}
}
function posOf(e){
 const rect=field.getBoundingClientRect();
 return {x:lim((e.clientX-rect.left)*420/rect.width,-40,460),y:lim((e.clientY-rect.top)*z.h/rect.height,-15,z.h+15)}
}
function duckHit(p){
 if(hypot((p.x-390), (p.y-z.h*.508)*.83)>25)return false;
 z.duck=.74;spark(386,z.h*.492,3,'love',41);audio.event('duck');return true
}
function beginBrush(e,fromRack=false){
 if(!z.ready||z.pointer!==null||e.button!==0&&!fromRack)return;
 if(e.cancelable)e.preventDefault();
 audio.unlock();
 let p=posOf(e);
 if(z.book){if(p.x<20||p.x>400||abs(p.y-z.h/2)>327)toggleBook(false);return}
 if(z.idx===4||(!fromRack&&duckHit(p)))return;
 z.keyBrush=false;
 z.pointer=e.pointerId;try{field.setPointerCapture(e.pointerId)}catch{}
 z.focus=true;z.toolX=z.x=p.x;z.toolY=z.y=p.y;z.vel=0;z.active=true;z.side=p.x<228?1:-1;
 z.idle=z.promptTime=0;previous=null;
 if(z.idx<4&&z.progress<.0001)audio.event('start',.47);
 workAt(p.x,p.y,1.42);
}
field.addEventListener('pointerdown',e=>beginBrush(e));
// Touch releases can arrive without a following compatibility click directly
// after scrubbing. Complete a real tap on release exactly once, preserving
// ordinary mouse and keyboard clicks. The selected tool can be dragged out.
let tap=null,lastTap=null;
play.addEventListener('pointerdown',e=>{
 if(!e.isPrimary)return;
 tap=lastTap=null;
 const b=e.target.closest('button');
 const swipe=z.book&&(!b||slots.includes(b));
 if((!swipe&&!b)||b?.hidden||e.button!==0||z.pointer!==null)return;
 tap={b,id:e.pointerId,x:e.clientX,y:e.clientY,swipe,canDrag:!z.book&&chips.indexOf(b)===z.idx,ok:true};
 if(tap.canDrag||swipe)try{(b||field).setPointerCapture(e.pointerId)}catch{}
},true);
play.addEventListener('pointermove',e=>{
 if(!tap||tap.id!==e.pointerId)return;
 const x=e.clientX-tap.x,y=e.clientY-tap.y;
 if(hypot(x,y)>14)tap.ok=false;
 if(tap.canDrag&&y < -12) {
   tap=null;
   beginBrush(e,true)
 }
},true);
play.addEventListener('pointercancel',e=>{if(tap?.id===e.pointerId)tap=null},true);
play.addEventListener('pointerup',e=>{
 if(!tap||tap.id!==e.pointerId)return;
 const a=tap;tap=null;
 if(a.swipe&&z.book){
   let dx=e.clientX-a.x,dy=e.clientY-a.y;
   const turn=abs(dx)>field.getBoundingClientRect().width*.115&&abs(dx)>abs(dy)*1.25;
   if(turn||!a.ok){
     if(e.cancelable)e.preventDefault();
     lastTap={b:a.b,time:performance.now()};
     if(turn)browseBook(dx<0?1:-1);
     return
   }
 }
 if(!a.b||e.pointerType==='mouse'||!a.ok||a.b.hidden)return;
 const r=a.b.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)return;
 if(e.cancelable)e.preventDefault();
 lastTap={b:a.b,time:performance.now()};
 a.b.click()
},true);
play.addEventListener('click',e=>{
 if(lastTap&&e.isTrusted&&e.detail>0&&performance.now()-lastTap.time<760){
    e.preventDefault();e.stopImmediatePropagation();lastTap=null
 }
},true);
field.addEventListener('pointermove',e=>{
 if(!z.ready||z.book||z.pointer!==null&&e.pointerId!==z.pointer)return;
 const p=posOf(e);
 if(!z.active&&e.pointerType==='touch')return;
 z.x=p.x;z.y=p.y;z.focus=true;
 if(!z.active||z.pointer!==e.pointerId)return;
 e.preventDefault();z.idle=0;
 if(z.idx<4)workAt(p.x,p.y,.32);else if(z.idx===5)pet(p.x,p.y)
});
field.addEventListener('pointerleave',()=>{if(!z.active)z.focus=false});
function release(e){
 if(z.pointer!==e.pointerId)return;
 if(e.type==='pointerup'&&z.idx<4){
  const p=posOf(e);workAt(p.x,p.y,.44)
 }
 stop();z.idle=0;if(e.pointerType!=='mouse')z.focus=false
}
for(let key of ['pointerup','pointercancel','lostpointercapture'])field.addEventListener(key,release);
field.addEventListener('contextmenu',e=>e.preventDefault());
window.addEventListener('keydown',e=>{
 if(!z.ready)return;
 if(z.book){
   if(e.code==='Escape'){e.preventDefault();if(z.bookID>=0)backToGrid();else toggleBook(false);return}
   if(e.altKey||e.ctrlKey||e.metaKey)return;
   if(['ArrowLeft','ArrowRight','PageUp','PageDown'].includes(e.code)){
     e.preventDefault();browseBook(e.code==='ArrowLeft'||e.code==='PageUp'?-1:1)
   }else if(z.bookID<0&&(e.code==='Home'||e.code==='End')){
     e.preventDefault();turnPage((e.code==='Home'?0:albumPages()-1)-z.bookPage)
   }
   return
 }
 if(z.idx===4||e.target.tagName==='BUTTON'||z.pointer!==null)return;
 if(!['Space','ArrowUp','ArrowDown','ArrowRight','ArrowLeft'].includes(e.code))return;
 e.preventDefault();audio.unlock();
 if(z.idx===5){pet(205,z.cy-26);return}
 if(e.code==='ArrowLeft'||e.code==='ArrowRight')z.kx=lim(z.kx+(e.code==='ArrowLeft'?-17:17),-109,109);
 if(e.code==='ArrowUp'||e.code==='ArrowDown')z.ky=lim(z.ky+(e.code==='ArrowUp'?-17:17),-91,91);
 z.x=z.toolX=z.kx+210;z.y=z.toolY=z.ky+z.cy;z.side=z.kx>2?-1:1;
 z.keyBrush=z.active=true;z.idle=0;workAt(z.x,z.y,1)
});
window.addEventListener('keyup',e=>{if(z.keyBrush&&['Space','ArrowUp','ArrowDown','ArrowRight','ArrowLeft'].includes(e.code))stop()});
window.addEventListener('resize',fit);
field.addEventListener('contextlost',()=>{stop();lastFrame=0});
field.addEventListener('contextrestored',()=>{lastFrame=0;fit()});
window.addEventListener('blur',stop);
document.addEventListener('visibilitychange',()=>{
 lastFrame=0;stop();if(document.hidden)audio.suspend()
});
function tick(dt){
 z.t+=dt;z.toastTime-=dt;z.flash*=exp(-dt*10);
 if(z.book)return;
 z.age+=dt;z.life+=dt;z.promptTime-=dt;z.petted-=dt;z.emote=max(0,z.emote-dt);z.duck=max(0,z.duck-dt);
 if(z.active){
   if(z.idx<=3&&z.finish<=0){
     // Holding works locally, even when the browser stops sending moves.
     eachSample(z.x,z.y,min(2.4,dt*26),z.vx,z.vy);
   }
   z.toolX=lerp(z.toolX,z.x,1-exp(-dt*52));z.toolY=lerp(z.toolY,z.y,1-exp(-dt*52));
   if(z.toolX>333)z.side=-1;if(z.toolX<87)z.side=1
 }else z.idle+=dt;
 z.vel*=exp(-dt*6);z.vx*=exp(-dt*8);z.vy*=exp(-dt*8);
 z.transition=max(0,1-z.age*1.74);
 z.aimDelay+=dt;
 if(z.idx<4&&!z.hinted&&z.progress>.015&&z.aimDelay>(z.progress>.73?.85:2.65)&&z.finish===0){
    z.missed=wash.aim();z.hinted=true
 }
 z.power=lerp(z.power,z.active&&z.idx<4&&z.finish===0?1:0,1-exp(-dt*(z.active?21:12)));
 z.bar=lerp(z.bar,z.progress,1-exp(-dt*(z.finish>0?27:16)));
 if(z.finish>0){
  z.finish=max(0,z.finish-dt);
  if(z.finish===0)step(z.idx+1)
 }
 audio.flow(z.active&&z.idx<4&&!z.finish,z.vel,lim((z.x-210)/166,-1,1),z.progress);
 let t=z.t,idx=z.idx,
   sx=z.focus?lim((z.x-210)/92,-1,1):sin(t*1.7)*.19,sy=z.focus?lim((z.y-z.cy)/93,-1,1):sin(t*1.1)*.17;
 z.lookX=lerp(z.lookX,sx,1-exp(-dt*11));z.lookY=lerp(z.lookY,sy,1-exp(-dt*11));
 if(idx===4&&!z.puffed&&z.age>=.345)puff();
 if(idx===4&&z.age>=1.54){step(5);idx=5}
 let post=idx===4?max(0,z.age-.35):0,
  pet=z.emote>0?smooth(0,.13,1.15-z.emote)*smooth(0,.73,z.emote):0;
 z.fluff=idx===5?1:idx===4?smooth(0,.115,post):0;
 let jump=idx===4?max(0,sin(PI*post/.59))*smooth(.71,.6,post)*41:pet*9;
 z.jump=jump;
 z.open=lerp(z.open,idx===0?smooth(.32,.93,z.progress):1,1-exp(-dt*9));
 z.px=2.3*sin(t*1.81)+z.lookX*4+lim(z.vx*.003,-3,3)+pet*sin(t*22)*3;
 z.cy=z.water-97-z.fluff*26-jump+sin(t*2.52)*2.3+z.lookY*1.9+z.power*(idx===1?4.9:2);
 z.sway=.026*sin(t*2.21)+z.lookX*.056+pet*.075*sin(t*11)+z.power*lim(.000075*z.vx,-.071,.071);
 let burst=idx===4,charging=burst?smooth(0,.27,z.age)*(1-smooth(.34,.42,z.age)):0;
 let rebound=burst&&post>0?sin(21*post)*exp(-post*5.8):0;
 z.squash=charging*.22+pet*.065+sin(t*2.75)*.012+(idx===1?z.power*.042:0)+.033*rebound;
 // Let the high ears, quills and orange clear the speech bubble on short phones.
 const shortFit=z.id===29?.105:z.id===1||z.id===2?.088:
   z.id===3||z.id===21||z.id===25||z.id===26?.064:z.id===0||z.id===23?.044:.018;
 const compress=(1-smooth(706,797,z.h))*z.fluff*shortFit;
 z.lift=(1+rebound*(z.id===2||z.id===4?.18:.29))*(1-compress);
 z.cy+=compress*119;
 if(charging)z.cy+=charging*13;
 z.px+=charging*3.2*sin(t*47);
 let yawn=(!z.active&&z.idx===5)?smooth(.65,.95,sin(t*2.01))*.52:0;
 let grin=max(.05,yawn,pet,idx===1?z.power*(.28+.51*smooth(-.45,.61,sin(t*4.1))):0,idx<4&&z.finish?.81:0,burst?charging+.87*smooth(.28,.51,post)*smooth(1.1,.78,post):0);
 let dirty=idx===0?1-smooth(.17,.7,z.progress):0;
 z.pose={t,idle:!z.active,lookX:z.lookX,lookY:z.lookY,pet,grin,dirty,open:z.open,fluff:z.fluff,
  fold:compress*13+(burst?.79*smooth(.08,.33,z.age)*smooth(.88,.28,post):0),
  wind:idx===3?z.power*(.6+.37*sin(t*19)):0,blink:max(smooth(.982,1,cos(2.13*t+1.7)),charging,
   z.active&&idx!==3&&hypot(z.x-210,z.y+5-z.cy)<38?.99:0),surprise:burst?smooth(0,.12,post)*smooth(.52,.21,post):0,
  soak:idx===0?smooth(0,.38,z.progress):idx===1?.75:idx===2?1:idx===3?1-smooth(.71,1,z.progress):0};
 wash.update(dt);
 for(let p of z.fx) {
   p.time+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=p.grav*dt;
   if(p.type==='blob'&&p.y>z.water)p.time=p.life
 }
 z.fx=z.fx.filter(p=>p.time<p.life)
}

function render(){
 if(!z.ready||!z.pose)return;
 const g=ctx;
 // A restored 2D context starts at unit scale, including after GPU eviction.
 // Reconstruct all non-default view state every frame.
 g.setTransform(field.width/420,0,0,field.height/z.h,0,0);
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
 g.save();g.lineCap=g.lineJoin='round';
 scenery(g,z);
 g.save();g.translate(210+z.px,z.cy);g.rotate(z.sway);
 const birth=.965+.035*smooth(0,.45,z.life);
 g.scale((1+z.squash*.49)*z.lift*birth,(1-z.squash)*z.lift*birth);
 wash.body(g,z.pose);g.restore();
 waterLine(g,z);
 if(z.stage!=='done'&&z.idx<4)waitingMark(g,z);
 drawEffects(g,z);
 if(z.duck>0)fade(g,sat(z.duck*3),()=>{glint(g,376,z.h*.471,10,'#fffeea',z.t);glint(g,397,z.h*.465,7,'white')});
 if(z.idx<=3&&z.power>.02){
   fade(g,sat(z.power*1.6),()=>{
     BathTools.draw(g,z.stage,z.toolX,z.toolY,z.idx===1?1:z.side,z.t,z.power,lim(z.vx/730,-1,1))
   })
 }
 if(z.stage!=='done'){
  if(z.idx<4||z.age<.39)talk(g,z);
  progressStrip(g,z);toolRack(g,z);
 }else showFinish(g,z);
 header(g,z);
 if(z.book)drawAlbum(g,z);
 if(z.toastTime>0)fade(g,min(1,4*z.toastTime),()=>{
    let y=z.book?z.h*.52:z.h*.39;
    const w=28+z.toast.length*15.4;
    rect(g,210-w/2,y-20,w,40,20,'#343d32dc');
    label(g,z.toast,210,y+1,15,'#fffef0',750)
 });
 if(z.flash>.01)fade(g,z.flash,()=>rect(g,0,0,420,z.h,0,'#fff'));
 g.restore()
}
function frame(ms) {
 let dt=lastFrame?lim((ms-lastFrame)/1000,.0002,.069):1/60;lastFrame=ms;
 if(!document.hidden){tick(dt);render()}
 requestAnimationFrame(frame)
}
async function loadImg(src){
 const i=new Image();i.src=src;await i.decode();return i
}
async function init(){
 audio.setEnabled(z.sound);
 const [room,clay,coats,headgear]=await Promise.all([
    loadImg(DATA.room),loadImg(DATA.clay),Promise.all(DATA.coats.map(row=>Promise.all(row.map(loadImg)))),Promise.all(DATA.ears.map(loadImg))]);
 Object.assign(assets,{room,clay,coats});ears.push(...headgear);
 document.documentElement.style.setProperty('--bg','url("'+DATA.room+'")');
 save();fit();newGuest();z.ready=true;tick(.001);render();byID('load').hidden=true;
 window.fluff=Object.freeze({
   inspect:()=>Object.freeze({id:z.id,stage:z.stage,progress:z.progress,album:z.book,count:z.count,sound:z.sound,cx:210,cy:z.cy,width:420,height:z.h,albumId:z.bookID,albumPage:z.bookPage,albumPages:albumPages(),total:friends.length,storage:z.local}),
   frame:()=>field
 });
 requestAnimationFrame(frame)
}
init().catch(e=>{console.error(e);byID('load').textContent='浴室没能打开，请用新版浏览器重试'});


