import {createAudioBank} from './sound.js';
import {create,art,sounds} from './game.js';
const cfg={"id":"wedding-bleep","title":"婚礼直播消音师","tips":["点开始直播，按住拦下红色台词","绿句及时放手，双麦时可左右滑动"]};
const clamp=(x,l,h)=>Math.min(h,Math.max(l,x)),number=n=>String(n).padStart(2,'0');
const cocoa='#432319',paper='#fff8e8',red='#c8391c',yellow='#ffd34b',gold='#ed9b17';
function count(v){return v.best.reduce((a,b)=>a+(b>0),0)}
function star(c,x,y,r,on){
 c.save();c.translate(x,y);c.beginPath();
 for(let j=0;j<10;j++){
  const a=j*Math.PI/5-Math.PI*.5,R=j%2?.52*r:r;
  if(!j)c.moveTo(R*Math.cos(a),R*Math.sin(a));else c.lineTo(R*Math.cos(a),R*Math.sin(a))
 }
 c.closePath();c.lineJoin='round';c.fillStyle=on?yellow:'#ded1b2';c.fill();
 c.lineWidth=1.4;c.strokeStyle=on?'#b96b15':'#c6b596';c.stroke();c.restore()
}
export function createDetail(app){
 const {ctx:c,rect,text,thumb,book}=app;
 let font=app.face,sans=app.sans;
 let pane='loading',chapter=0,busy=false,warning='',helpBack='board';
 let top=0,sy=1,H=815,bank=null,game=null,background=false,picture=null;
 let timer=0,endAt=0,lastState='',previous='',photoBack='board',loadToken=0,buttons=[],pressed=null;
 let canvas=null,board=null,waiting=0,activeAsset=null;
 const fingers=new Map();
 const ink=(s,x,y,n,k=cocoa,limit=390,weight=700,align='center',face=sans)=>text(c,s,x,y,n,k,weight,limit,align,face);
 const invalidate=app.invalidate;
 const box=(...args)=>rect(c,...args);
 function hero(s,y,n,k=cocoa,limit=382){ink(s,210,y+2,n,'#fcdda1',limit,400,'center',font);ink(s,210,y,n,k,limit,400,'center',font)}
 function tag(x,y,w,h,action,label){buttons.push({x,y,w,h,action,label})}
 function hit(x,y){
  for(let i=buttons.length-1;i>=0;i--){const a=buttons[i];if(x>=a.x&&x<=a.x+a.w&&y>=a.y&&y<=a.y+a.h)return a}
  return null
 }
 function button(t,x,y,w,h,act,bg=paper,fg=cocoa,n=18){
  const down=pressed?.label===t&&pressed?.x0===x,dy=down?2:0;
  box(x,y+2.7,w,h,h*.46,'#a5693675');box(x,y+dy,w,h,h*.46,bg,'#72452365',1.3);
  ink(t,x+w/2,y+h*.52+dy,n,fg,w-14);tag(x,y,w,h+2,act,t)
 }
 function backdrop(){
  const bg=c.createLinearGradient(0,-top/sy,0,H+65);
  bg.addColorStop(0,'#ffc752');bg.addColorStop(.26,'#ffedbd');bg.addColorStop(.65,'#fff2d7');bg.addColorStop(1,'#ffcf70');
  c.fillStyle=bg;c.fillRect(-460,-800,1340,H+1600);
  c.fillStyle='#db871737';c.beginPath();
  for(let x=-28;x<480;x+=21)for(let y=-87;y<H+95;y+=21){c.moveTo(x+1,y);c.arc(x,y,1,0,Math.PI*2)}
  c.fill()
 }
 function cancel(){
  pressed=null;
  if(game)for(const [k,v] of fingers)game.input('cancel',v.x,v.y,k);
  fingers.clear()
 }
 function help(){
  helpBack=pane;pause(false);pane='help';invalidate()
 }
 function howTo(){
  backdrop();
  const y=H*.49-201;
  box(21,y+5,378,402,28,'#99472145');
  box(21,y,378,402,28,paper,'#bd7439',2.3);
  hero(cfg.title,y+48,32,cocoa,339);
  ink('怎么玩',210,y+98,22,red,300);
  cfg.tips.forEach((s,i)=>{
   const t=y+162+i*63;
   box(43,t-16,32,32,16,i?yellow:cocoa);
   ink(String(i+1),59,t+1,18,i?cocoa:paper,25);
   ink(s,87,t,17.5,cocoa,287,650,'left')
  });
  ink('6 章  ·  36 关  ·  随时可以选关',210,y+281,16,'#85401a',320);
  button('知道了',65,y+320,290,55,()=>{if(helpBack==='board')resumeBoard();else{pane=helpBack;invalidate()}},yellow,cocoa,22)
 }
 function pause(show=true){
  cancel();game?.suspend?.();bank?.suspend();if(show){pane='paused';picture=null}invalidate()
 }
 function resumeBoard(){
  pressed=null;picture=null;pane='board';bank?.resume();game?.resume?.();invalidate()
 }
 function present(im,title){
  if(!im)return;cancel();photoBack=pane;picture={im,title};pane='photo';bank?.suspend();invalidate()
 }
 function createHost(images,audio){
  const w=420,D=Math.min(2,Math.max(1,Math.round(app.pixel*sy*4)/4));
  canvas=document.createElement('canvas');canvas.width=Math.round(w*D);canvas.height=Math.round(H*D);
  board=canvas.getContext('2d');board.setTransform(D,0,0,D,0,0);
  const host={
   W:w,H,dpr:D,ctx:board,canvas,images,data:book.p,font,sans,buzz:app.buzz,commit(){app.save()},present,showBoard:resumeBoard,
   // Split the static tabletop/ceiling from the playable surface. The full field
   // is drawn exactly once. Even the area above the game retains original scenery.
   drawWorld(g,im,x=0,y=0,width=im.width,height=im.height){
    const u=Math.max(0,top/sy),v=Math.max(0,(app.H-top)/sy-H);
    const a=Math.min(H*.24,182),b=Math.min(H*.17,143),K=im.height/H;
    const sky=K*a*u/(u+a),floor=K*b*v/(v+b);
    const t=height/im.height;
    const line=(s0,s1,d0,d1)=>g.drawImage(im,0,s0,im.width,s1-s0,x,y+d0*t,width,(d1-d0)*t+.45);
    line(sky,a*K,0,a*K);
    line(a*K,(H-b)*K,a*K,(H-b)*K);
    line((H-b)*K,im.height-floor,(H-b)*K,im.height);
    host.world={im,u,v,a,b,sky,floor}
   },
   fx:audio.fx,loop:audio.loop,speak:audio.speak,
   text(str,x,y,n,k,b=700,max=400,align='center',family=sans){text(board,str,x,y,n,k,b,max,align,family)},
   box(...args){rect(board,...args)},
   button(label,x,y,w,h,bg=paper,fg=cocoa,n=17){rect(board,x,y+3,w,h,h*.46,'#39231055');rect(board,x,y,w,h,h*.46,bg);text(board,label,x+w/2,y+h/2,n,fg,700,w-9,'center',sans)}
  };
  return host
 }
 function reset(n,persist=true){
  cancel();bank.stop();game.reset(n);lastState=game.phase();endAt=0;timer=0;
  book.p.level=n;if(persist)app.save();resumeBoard()
 }
 function start(){
  if(busy)return;
  pane='loading';warning='';waiting=0;busy=true;
  const id=++loadToken;
  const fallback=e=>{
   if(id!==loadToken)return;
   console.warn('加载失败',cfg.title,e);game?.dispose?.();bank?.dispose();
   game=bank=activeAsset=null;board=canvas=null;warning='重新加载';busy=false;invalidate()
  };
  const pics={};
  Promise.all([fonts,...Object.keys(art).map(async k=>{pics[k]=await app.image(art[k])})]).then(()=>{
   if(id!==loadToken)return;
   bounds();bank=createAudioBank(sounds,()=>book.mute);
   activeAsset=createHost(pics,bank);game=create(activeAsset);
   reset(book.p.level,false);busy=false;
   if(background)pause()
  }).catch(fallback);invalidate()
 }
 function loading(){
  backdrop();const m=H*.445;
  if(app.hero)c.drawImage(app.hero,98,m-142,224,224);
  hero(cfg.title,m+110,30,cocoa,346);
  if(!warning){
   const v=Math.floor(waiting*3)%4;ink('正在准备'+'.'.repeat(v),210,m+165,18,red,320);
   if(waiting>16){warning='重新加载';busy=false;++loadToken;invalidate()}
  }else button('重新加载',125,m+144,170,52,start,yellow)
 }
 function levels(){
  const p=book.p;backdrop();
  hero(cfg.title,36,34);
  ink('已过 '+count(p)+' / 36 关   ·   '+p.best.reduce((a,b)=>a+b,0)+' 星',210,79,17,'#824019');
  const topLine=H<730?103:113;
  for(let i=0;i<6;i++){
   const x=18+i*64.6,y=topLine;
   button((i+1)+'',x,y,58,43,()=>{chapter=i},chapter===i?cocoa:paper,chapter===i?paper:cocoa,20)
  }
  const start=topLine+113,h=Math.min(93,(H-start-83)/6);
  ink('第 '+(chapter+1)+' 章  ·  '+game.chapterName(chapter),210,topLine+84,23,cocoa,365,400,'center',font);
  for(let j=0;j<6;j++){
   const l=chapter*6+j+1,stars=p.best[l-1],y=start+j*h,active=p.level===l,album=stars&&game.collection;
   box(16,y+3,388,h-10,14,'#8a562137');box(16,y,388,h-10,14,active?'#fff2ac':paper,active?'#d67920':'#d7af74',1.5);
   tag(16,y,388,h-9,()=>reset(l),'第'+l+'关');const cy=y+(h-10)/2;
   ink(number(l),46,cy,22,active?red:'#8b532b');
   ink(game.levelName(l),77,cy,18,cocoa,album?159:199,700,'left');
   for(let k=0;k<3;k++)star(c,(album?260:297)+k*22,cy,9.9,k<stars);
   if(album)button('查看',332,cy-21,60,42,()=>{game.collection(l)},yellow,cocoa,15);
   else ink('›',382,cy,27,'#ae5e20')
  }
  button('玩法说明',47,H-64,151,51,help);button('返回本局',222,H-64,151,51,()=>{if(previous==='result')pane='result';else resumeBoard()},yellow)
 }
 function hud(){
  const p=book.p,y=5;
  const room=Math.min(1,(app.band(top,top+55*sy)-3)/(402*sy));
  const small=(t,x,w,act,label=t)=>{
   x=210+(x-210)*room;w*=room;
   box(x,y,w,44,21,'#27140cec','#fff4d39e',1);
   ink(t,x+w/2,y+22,16.4,'#fff6e0',w-7);tag(x-1,y-4,w+2,53,act,label)
  };
  small('玩法',9,75,help);
  small('选关 '+number(p.level)+'/36',89,119,()=>{pause(false);previous='board';pane='levels';chapter=Math.floor((p.level-1)/6)});
  small('重试',214,57,()=>reset(p.level));small('暂停',276,57,()=>pause());
  small(book.mute?'已静音':'音效开',338,73,()=>{book.mute=!book.mute;bank.stop();app.save('mute');if(!book.mute)bank.fx('start',.35)},'静音')
 }
 function modal(){
  if(pane==='board')return;
  const p=book.p,done=pane==='result',win=game.phase()==='win',extras=done&&win&&game.extra?game.extra():[];
  const rows=Math.ceil(extras.length/2),height=done?356+rows*58:290,y=H*.49-height/2;
  c.fillStyle='#24150b90';c.fillRect(-600,-800,1620,H+1600);
  box(24,y+7,372,height,30,'#49211488');
  box(24,y,372,height,30,paper,'#fffdf3',3);
  ink('第 '+p.level+' 关  ·  '+game.levelName(p.level),210,y+38,16,'#885330',320);
  hero(done?(win?p.level===36&&count(p)===36?'全部过关！':'挑战成功！':'差一点！'):'先歇一歇',y+88,39,done&&!win?red:cocoa,319);
  if(done){
   if(win)for(let i=0;i<3;i++)star(c,160+50*i,y+144,i===1?26:21,i<game.stars());
   ink(game.summary?.()||'',210,y+(win?189:164),17,'#743a20',329);
   extras.forEach((b,i)=>button(b.label,47+i%2*166,y+216+Math.floor(i/2)*58,158,47,()=>b.act(),'#ffe7bc',cocoa,16))
  }else ink('进度会停在这里',210,y+135,17,'#805936');
  const cy=y+height-125;
  button(done?(win?(p.level<36?'下一关':'查看关卡'):'再来一次'):'继续挑战',47,cy,326,52,()=>{
   if(!done)resumeBoard();else if(win&&p.level===36){chapter=5;previous='result';pane='levels'}
   else reset(win?p.level+1:p.level)
  },yellow,cocoa,21);
  button('玩法',47,cy+65,97,42,help,'#f4e3c3',cocoa,16);
  button('选关',161,cy+65,97,42,()=>{previous=done?'result':'board';chapter=Math.floor((p.level-1)/6);pane='levels'},'#f4e3c3',cocoa,16);
  button('重试',277,cy+65,96,42,()=>reset(p.level),'#f4e3c3',cocoa,16)
 }
 function photo(){
  c.fillStyle='#20140f';c.fillRect(-600,-900,1620,H+1800);
  const im=picture.im,w=Math.min(410,(H-126)*im.width/im.height),h=w*im.height/im.width,mid=H/2;
  ink(picture.title||'我的作品',210,(mid-h/2)*.5,22,paper,368);
  c.drawImage(im,210-w/2,mid-h/2,w,h);
  ink('截图保存   ·   轻点返回',210,H-(mid-h/2)*.45,16,'#ffe3a0',350);
  tag(0,0,420,H,()=>{picture=null;pane=photoBack;if(pane==='board')resumeBoard()},'返回作品')
 }
 function run(dt){
  if(pane==='board'&&game){
   timer+=dt;
   game.tick(dt);
   const state=game.phase(),done=state==='win'||state==='lose';
   if(state!==lastState){
    lastState=state;
    if(done){
     cancel();endAt=timer+1.06;
     const p=book.p,n=p.level-1;
     if(state==='win')p.best[n]=Math.max(p.best[n],clamp(game.stars()|0,1,3));
     app.save()
    }
   }
   if(done&&endAt&&timer>=endAt){pane='result';endAt=0;game.suspend?.();bank.suspend()}
   board.save();board.setTransform(activeAsset.dpr,0,0,activeAsset.dpr,0,0);game.draw();board.restore()
  }
  if(!canvas)return;
  const world=activeAsset.world;
  if(world){
   const {im,u,v,a,b,sky,floor}=world,sw=im.width,sh=im.height;
   const side=Math.min(420,Math.max(0,210/sy-210));
   function spans(x,w,mirror){
    if(w<.05)return;
    const inset=cfg.id==='yolk-run'?sw*18/456:0;
    const cut=(sw-2*inset)*w/420,srcX=x>210?sw-inset-cut:inset;
    c.save();c.translate(x,0);if(mirror)c.scale(-1,1);
    const pad=cfg.id==='yolk-run'?sh*8/(H+16):0;
    if(u>.02)c.drawImage(im,srcX,0,cut,sky+pad*a/(u+a),0,-u,w,u+.7);
    if(v>.02){
     if(cfg.id==='wedding-bleep'&&!x){
      c.fillStyle='#240f23';c.fillRect(0,H-.7,w,v+.7);
      c.fillStyle='#ffe6c237';c.fillRect(7.4,H,1.2,v);c.fillRect(411.4,H,1.2,v)
     }else {const drop=floor+pad*b/(v+b);c.drawImage(im,srcX,sh-drop,cut,drop,0,H-.7,w,v+.7)}
    }
    if(x!==0){
     const l=sh*a/H,r=sh*(H-b)/H;
     c.drawImage(im,srcX,sky,cut,l-sky,0,0,w,a+.51);
     c.drawImage(im,srcX,l,cut,r-l,0,a,w,H-a-b+.51);
     c.drawImage(im,srcX,r,cut,sh-floor-r,0,H-b,w,b+.51)
    }
    c.restore()
   }
   spans(0,420,false);
   if(side>.01){spans(.55,side+.6,true);spans(419.45,side+.6,false)}
  }
  c.drawImage(canvas,0,0,420,H);
  if(pane==='board')hud();else modal()
 }
 function bounds(){
  const r=app.safe;
  const t=Math.max(9,r.top+6),b=Math.min(app.H-9,r.bottom-6);
  const border=Math.max(0,Math.max(r.left,420-r.right));
  const playing=pane==='loading'||pane==='board'||pane==='paused'||pane==='result';
  const outer=playing?1:Math.min(1,(420-2*Math.max(0,border-9))/420);
  if(!game)H=clamp(Math.round((b-t)/outer),700,960);
  sy=Math.max(.4,Math.min(outer,(b-t)/H));
  top=t+(b-t-H*sy)/2
 }
 function draw(dt){
  buttons=[];waiting+=dt;bounds();c.save();
  c.translate(210,top);c.scale(sy,sy);c.translate(-210,0);
  if(pane==='help')howTo();
  else if(pane==='levels')levels();
  else if(pane==='photo')photo();
  else if(pane==='loading')loading();
  else if(game)run(dt);
  c.restore();return pane==='board'||pane==='loading'&&!warning
 }
 function input(type,x,y,k){
  if(background)return;
  const X=(x-210)/sy+210,Y=(y-top)/sy;
  if(type==='down'){
   if(pane!=='loading')app.touch();
   const b=hit(X,Y);
   if(b){if(!pressed)pressed={...b,k,x0:b.x,px:X,py:Y};invalidate();return}
   if(!pressed&&game&&pane==='board'&&X>=0&&X<=420&&Y>=54&&Y<=H){fingers.set(k,{x:X,y:Y});game.input(type,X,Y,k);invalidate()}
  }else if(pressed?.k===k){
   const b=pressed;
   if(type==='cancel'||Math.hypot(X-b.px,Y-b.py)>26)pressed=null;
   else if(type==='up'){
    pressed=null;
    if(hit(X,Y)?.label===b.label){app.buzz();b.action()}
   }
   invalidate()
  }else if(fingers.has(k)&&game&&pane==='board'){
   const v={x:clamp(X,0,420),y:clamp(Y,0,H)};
   if(type==='up'||type==='cancel')fingers.delete(k);else fingers.set(k,v);
   game.input(type,v.x,v.y,k);invalidate()
  }
 }
 const fonts=Promise.all([app.font('detail/assets/sans.ttf','SoloSans').then(v=>sans=v),app.font('detail/assets/pop.ttf','SoloPop').then(v=>font=v)]).then(invalidate);
 start();
 function restored(untouched){
  if(untouched&&pane==='board'&&game&&!background)reset(book.p.level,false);
  invalidate()
 }
 return {draw,input,restored,suspend(){background=true;cancel();if(game&&pane==='board'&&game.phase()==='play')pause();else{bank?.suspend();game?.suspend?.()}},resume(){background=false;if(pane==='board'){bank?.resume();game?.resume?.()}invalidate()}}
}

