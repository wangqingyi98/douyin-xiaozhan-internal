// Shared controls. Each game receives its own storage, context, input state and assets.
function createStage(env,meta,createGame){
 const {ctx:c,images,font,sans,W,H,book}=env,wide=W>600;
 const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),pad=x=>String(x).padStart(2,'0');
 const [top,mid,accent,ink,paper]=meta.colors,white='#fffdf7',honey='#ffcf60';
 const progress=book.p;
 const buttons=[],pointers=new Map(),holding=new Set();
 let phase='play',prev='play',elapsed=0,level=1,result=null,resultAge=0,game,paused=false,clock=0;
 const text=(str,x,y,px,color,weight=700,max=920,align='center',family=sans)=>{
  str=String(str);c.save();c.font=weight+' '+px+'px '+family;
  if(str.length*px>max*.93){const n=c.measureText(str).width;if(n>max)c.font=weight+' '+Math.max(7,px*(max/n))+'px '+family}
  c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';c.fillText(str,x,y);c.restore()
 };
 function box(x,y,w,h,r,fill,stroke=null,l=1){
  if(!(w>0&&h>0))return;r=clamp(r||0,0,Math.min(w,h)/2);
  c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();
  if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.lineWidth=l;c.strokeStyle=stroke;c.stroke()}
 }
 function disc(x,y,r,fill,stroke=null,l=1){
  if(!(r>0))return;c.beginPath();c.arc(x,y,r,0,Math.PI*2);
  if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=l;c.stroke()}
 }
 function line(points,color,l=2){
  c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
  c.lineWidth=l;c.strokeStyle=color;c.lineJoin=c.lineCap='round';c.stroke()
 }
 function rgba(hex,opacity){
  if(!/^#[a-fA-F0-9]{6}$/.test(hex))return hex;
  let n=parseInt(hex.slice(1),16);return 'rgba('+(n>>16)+','+(n>>8&255)+','+(n&255)+','+opacity+')'
 }
 function gradient(y,h,a,b){const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g}
 const sound=(id,v=1,k=1)=>{if(!book.mute&&!paused)env.sfx?.(id,v,k)};
 function finish(stars,summary){
  if(result)return;
  stars=clamp(stars|0,0,3);
  result={stars,summary:String(summary||''),best:progress.best[level-1]||0};resultAge=0;
  if(stars>0){
   progress.best[level-1]=Math.max(progress.best[level-1]||0,stars);
   progress.level=level<36?level+1:(progress.best.findIndex(n=>!n)+1||36);
   env.save();env.buzz?.()
  }
 }
 game=createGame({ctx:c,images,font,sans,W,H,dpr:env.dpr||1,text,box,disc,surface:env.surface,sfx:sound,buzz:env.buzz,finish,
  note:(...a)=>{if(!book.mute&&!paused)env.note?.(...a)}});
 function clearPointers(){
  for(const [k,p] of pointers)if(p.game&&!result)game.input('cancel',p.x,p.y,k);
  pointers.clear();
  if(!result)for(const code of holding)game.key?.('up',code);
  holding.clear()
 }
 function reset(n,local=true){
  clearPointers();buttons.length=0;phase=prev='play';result=null;resultAge=elapsed=0;
  level=clamp(n|0,1,36);progress.level=level;
  game.reset(level);game.step(0);
  if(local){env.save();env.stop?.();sound('start',.66)}
 }
 reset(progress.level,false);
 function change(to){
  clearPointers();buttons.length=0;phase=to
 }
 function run(id){
  if(!id)return;
  if(id==='photo'&&result?.stars&&env.printWork){
   c.save();game.draw();c.restore();
   const ok=env.printWork(level,result.stars);
   sound(ok?'bell':'bad',.59);result.lastAction=ok?'已请求保存':'请截图保存';return
  }
  if(id==='retry'||id==='next'||id.startsWith('choose')){
   reset(id==='retry'?level:id==='next'?level+1:+id.slice(6));return
  }
  if(id==='mute'){book.mute=!book.mute;env.save('mute');if(book.mute)env.stop?.()}
  else if(id==='levels'||id==='tips'||id==='pause'){prev=phase;change(id)}
  else if(id==='back'){change(prev==='play'&&result?'result':prev)}
  else if(id==='go')change('play');
  sound('tap',.66)
 }
 function hit(x,y){
  for(let n=buttons.length-1;n>=0;n--){
   const r=buttons[n];if(x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h)return r.id
  }
 }
 function add(id,x,y,w,h){
  buttons.push({id,x,y,w,h});
  for(const p of pointers.values())if(p.id===id&&p.x>=x&&p.x<=x+w&&p.y>=y&&p.y<=y+h)return true;
  return false
 }
 function input(type,x,y,k){
  if(paused||!Number.isFinite(x)||!Number.isFinite(y))return;
  let p=pointers.get(k);
  if(type==='down'){
   if(p||phase==='play'&&result)return;
   const id=hit(x,y),play=!id&&phase==='play'&&y>=55;
   if(!play&&!id)return;
   p={id,x,y,game:play};pointers.set(k,p);env.touch()
  }
  if(!p)return;
  p.x=x;p.y=y;
  if(type==='cancel'||type==='up')pointers.delete(k);
  if(p.game){if(phase==='play'&&!result)game.input(type,x,y,k);return}
  if(type==='up'&&p.id===hit(x,y))run(p.id)
 }
 function key(type,key){
  if(paused)return;
  if(type==='down'){
   if(holding.has(key)||phase==='play'&&result)return;
   if(key==='Escape'||key==='KeyP'){
    if(phase==='play')run('pause');else if(phase!=='result')run(phase==='pause'?'go':'back');return
   }
   if(phase==='result'&&(key==='Enter'||key==='Space')){run(result.stars?(level===36?'levels':'next'):'retry');return}
   if(phase!=='play')return;
   env.touch();holding.add(key)
  }else if(!holding.delete(key))return;
  if(phase==='play'&&!result)game.key?.(type,key)
 }
 function star(x,y,r,earned){
  if(!(r>0))return;
  const color=earned?gradient(y-r,2*r,'#fff1a4','#ffab19'):'rgba(255,255,255,0.16)';
  c.beginPath();for(let j=0;j<10;j++){
   let a=Math.PI*(j*.2-.5),d=r*(j%2?.53:1);let u=x+Math.cos(a)*d,v=y+Math.sin(a)*d;
   if(!j)c.moveTo(u,v);else c.lineTo(u,v)
  }c.closePath();c.fillStyle=color;c.fill();
  if(earned&&r>9){c.lineJoin='round';c.strokeStyle='#fff2b9';c.lineWidth=1.7;c.stroke()}
 }
 function icon(id,x,y){
  c.save();c.translate(x,y);c.lineWidth=2.35;c.strokeStyle=c.fillStyle=white;c.lineJoin=c.lineCap='round';
  if(id==='levels'){for(const i of [-1,1])for(const j of [-1,1])box(i*5.5-4,j*5.5-4,8,8,2.2,white)}
  if(id==='tips'){
   disc(0,0,10.2,null,white,2);c.beginPath();c.moveTo(-3.3,-3);
   c.bezierCurveTo(-3,-7.9,5.4,-6.3,3.1,-1.8);c.bezierCurveTo(2.5,-.7,.1,-.6,.1,1.7);c.stroke();disc(.1,5.6,1.2,white)
  }
  if(id==='pause'){box(-7,-9,5,18,2,white);box(2,-9,5,18,2,white)}
  if(id==='retry'){c.beginPath();c.arc(0,.7,8.8,-2.12,Math.PI*1.08);c.stroke();line([[-4,-11],[-5,-5],[1,-5]],white,2.25)}
  if(id==='mute'){
   c.beginPath();c.moveTo(-10,-4);c.lineTo(-6,-4);c.lineTo(-.9,-9);c.lineTo(-.9,9);c.lineTo(-6,4);c.lineTo(-10,4);c.closePath();c.fill();
   if(book.mute){line([[4,-3],[10,3]],white,2);line([[4,3],[10,-3]],white,2)}
   else for(let i=0;i<2;i++){c.beginPath();c.arc(-.7,0,6+i*4.2,-.78,.78);c.stroke()}
  }
  if(id==='back'){line([[-6,-6],[6,6]],white,2.4);line([[-6,6],[6,-6]],white,2.4)}
  c.restore()
 }
 function header(){
  const padX=wide?18:11;
  box(0,0,W,55,0,gradient(0,56,rgba(ink,.97),rgba(ink,.90)));box(0,54,W,1,0,'rgba(255,255,255,.24)');
  const hitLevel=add('levels',2,1,wide?134:92,53);
  box(padX,9,wide?111:79,37,13,hitLevel?'#ffffff48':'rgba(255,255,255,.13)','rgba(255,255,255,.18)');
  icon('levels',padX+19,27);
  text(wide?'第 '+pad(level)+' 关':pad(level),padX+(wide?70:55),28,wide?18:20,white);
  const titleX=wide?153:101;
  text(meta.title,titleX,28,wide?26:19,white,700,wide?235:134,'left',font);
  if(wide){
   const j=(level-1)/6|0;
   text(meta.chapters[j]+'    /    '+meta.levels[level-1],W*.55,28,17,paper,600,260);
   star(W-267,26,11,true);text(progress.best.reduce((a,b)=>a+b,0)+'/108',W-225,28,16,white,700,60)
  }
  for(const [i,name] of ['pause','retry','mute','tips'].entries()){
   const x=W-(wide?34:29)-i*(wide?46:44);
   if(add(name,x-22,2,44,51))disc(x,27,19,'rgba(255,255,255,.24)');
   icon(name,x,27)
  }
 }
 function button(id,str,x,y,w,primary=true,h=50){
  const press=add(id,x-w/2,y-h/2,w,h);y+=press?3:0;
  const l=x-w/2,t=y-h/2;
  if(primary){
   box(l,t+(press?1:4),w,h,h/2,'#b56619');box(l,t,w,h,h/2,gradient(t,h,'#fff1b0','#ffc454'),'#fff6cd',1.4)
  }else box(l,t,w,h,h/2,press?'#ffffff50':'rgba(255,255,255,.12)','rgba(255,255,255,.3)',1.2);
  text(str,x,y+1,primary?21:18,primary?'#48230f':white,700,w-22)
 }
 function overlayFrame(w,h){
  const x=(W-w)*.5,y=(H-h)*.5;
  c.fillStyle='rgba(3,7,16,.57)';c.fillRect(0,0,W,H);
  box(x,y+8,w,h,28,'rgba(0,0,0,.20)');
  box(x,y,w,h,28,gradient(y,h,rgba(ink,.99),'#151821'),'rgba(255,255,255,.32)',1.3);
  return {x,y}
 }
 function close(x,y){
  const press=add('back',x-24,y-24,48,48);disc(x,y,17,press?'#ffffff44':'rgba(255,255,255,.12)');icon('back',x,y)
 }
 function select(){
  const w=wide?828:396,h=wide?488:723,{x,y}=overlayFrame(w,h),cx=W*.5;
  close(x+w-30,y+30);
  text('选择关卡',x+21,y+32,26,white,700,162,'left',font);
  const total=progress.best.reduce((a,b)=>a+b,0);
  const end=x+w-68;
  star(end-78,y+31,12,true);text(total+' / 108',end,y+33,17,honey,700,62,'right');
  for(let j=0;j<6;j++){
   const row=y+(wide?68:61)+j*(wide?68:108);
   text(meta.chapters[j],x+(wide?74:18),row+(wide?27:9),wide?17:16,paper,600,wide?107:240,wide?'center':'left');
   for(let i=0;i<6;i++){
    const n=j*6+i+1,best=progress.best[n-1]||0;
    const cw=wide?102:54,ch=wide?56:68,bx=x+(wide?139:16)+i*(wide?112:62),by=row+(wide?0:26);
    const down=add('choose'+n,bx-2,by-2,cw+4,ch+4);
    box(bx,by,cw,ch,13,down?'#ffffff50':best?'rgba(249,201,104,.16)':'rgba(255,255,255,.08)',n===level?honey:'rgba(255,255,255,.10)',n===level?2.3:1);
    const xc=bx+cw/2;
    if(wide){text(pad(n)+' '+meta.levels[n-1],xc,by+18,15,white,700,cw-10)}
    else{text(pad(n),xc,by+16,17,white);text(meta.levels[n-1],xc,by+35,12.3,paper,600,cw-5)}
    for(let k=0;k<3;k++)star(xc+(k-1)*13,by+ch-12,6.2,k<best)
   }
  }
 }
 function rest(){
  const pause=phase==='pause',w=wide?530:372,h=pause?337:414,{x,y}=overlayFrame(w,h),cx=W*.5;
  text('第 '+pad(level)+' 关  ·  '+meta.levels[level-1],cx,y+39,16,honey,700,w-95);
  text(pause?'休息一下':'怎么玩',cx,y+90,37,white,700,w-50,'center',font);
  if(pause){
   button('go','继续游戏',cx,y+161,w-70);
   button('levels','选关',cx-(w-54)*.25,y+236,(w-54)*.47,false);button('retry','重新来过',cx+(w-54)*.25,y+236,(w-54)*.47,false);
   button('tips','查看玩法',cx,y+295,w-64,false,43)
  }else{
   close(x+w-32,y+32);
   for(let i=0;i<3;i++){
    const yy=y+152+i*58;
    disc(x+38,yy,14,'rgba(255,255,255,.15)');text(i+1,x+38,yy,15,honey);
    text(meta.tips[i]||'',x+64,yy,wide?19:16,white,600,w-85,'left')
   }
   if(wide&&meta.keys)text(meta.keys,cx,y+311,16,honey,600,w-48);
   button('go','回到游戏',cx,y+361,w-70)
  }
 }
 function resultPanel(){
  const w=wide?496:372,h=wide?421:433,{x,y}=overlayFrame(w,h);
  const {stars,summary}=result,cx=W*.5,won=stars>0;
  text('第 '+pad(level)+' 关  ·  '+meta.levels[level-1],cx,y+36,17,paper,700,w-60);
  for(let i=0;i<3;i++){
   const v=clamp((resultAge-.94-i*.103)*5.2,0,1),r=i===1?40:31;
   star(cx+(i-1)*79,y+(i===1?97:111),r*(.58+.42*v+.24*Math.sin(v*Math.PI)),i<stars)
  }
  const total=progress.best.filter(n=>n>0).length;
  text(won?total===36?'全关达成！':stars===3?'满星过关！':'过关啦！':'再试一次',cx,y+180,37,white,700,w-55,'center',font);
  text(summary,cx,y+226,19,paper,600,w-41);
  text('已完成 '+total+' / 36 关   ·   本关最高 '+(progress.best[level-1]||0)+' 星',cx,y+261,15,honey,600,w-42);
  button(!won?'retry':level===36?'levels':'next',!won?'再来一次':level===36?'回到选关':'下一关',cx,y+316,w-64);
  if(won&&env.printWork){
   const step=(w-46)/3;
   button('levels','选关',cx-step,y+383,step-9,false);
   button('photo',result.lastAction||'保存留影',cx,y+383,step-9,false);
   button('retry','重玩',cx+step,y+383,step-9,false)
  }else{
   button('levels','选关',cx-(w-56)*.25,y+383,(w-56)*.47,false);
   button(won?'retry':'tips',won?'重新挑战':'看看玩法',cx+(w-56)*.25,y+383,(w-56)*.47,false)
  }
 }
 function draw(dt){
  dt=clamp(dt||0,0,.084);
  buttons.length=0;
  if(!paused){
   clock+=dt;
   if(phase==='play'){
    let count=Math.max(1,Math.ceil(dt*60));
    for(let i=0;i<count;i++){game.step(dt/count);elapsed+=dt/count;if(result)resultAge+=dt/count}
    if(result&&resultAge>=.95){
     change('result');sound(result.stars?'win':'lose',.68)
    }
   }else if(phase==='result')resultAge+=dt
  }
  c.save();game.draw();c.restore();
  c.save();
  if(phase==='play')header();
  else if(phase==='levels')select();
  else if(phase==='result')resultPanel();
  else rest();
  c.restore();return !paused&&(phase==='play'||phase==='result'&&resultAge<1.6)
 }
 function suspend(){
  paused=true;clearPointers();env.stop?.();
  if(!result&&phase==='play'&&game.isActive?.()){prev='play';change('pause')}
 }
 function resume(){paused=false}
 return {draw,input,key,suspend,resume,restore(fresh){if(fresh&&!result&&phase==='play')reset(progress.level,false)},
  inspect(){return {phase,level,elapsed,stars:result?.stars,summary:result?.summary,game:game.inspect?.()}}}
}
;
// Silent, independent replay. Public pointer gestures only. No progress writes.
function recordScreen(env,meta,makeGame,track){
 const {ctx:c,W,H}=env;
 let game,won=0,judge='',time=0,at=0,elapsed=0,marks=new Map(),lastInput=0,begin=-1,duration=0,finishedAt=-1;
 for(let e of track){if(typeof e==='number')duration+=e;else{lastInput=duration;if(begin<0)begin=duration}}
 const clock0=Math.max(0,begin),length=Math.max(duration,lastInput+.96)-clock0;
 const stage=createStage({...env,save(){},touch(){},stop(){},sfx(){},note(){},buzz(){},book:{p:{level:1,best:Array(36).fill(0)},mute:true}},meta,api=>{
  game=makeGame({...api,finish(stars,summary){if(finishedAt<0){won=stars;judge=summary;finishedAt=time}}});
  return {reset:n=>game.reset(n),step:dt=>{},input(){},draw:()=>game.draw()}
 });
 function reset(){game.reset(1);time=0;at=0;marks.clear();won=0;finishedAt=-1;judge='';elapsed=0}
 function feed(e){
   let [type,x,y,k=1]=e;
   game.input(type,x,y,k);
   if(type==='cancel'){marks.delete(k);return}
   if(type==='down')marks.set(k,{x,y,born:time,up:-1});
   let dot=marks.get(k);if(dot){dot.x=x;dot.y=y;if(type==='up')dot.up=time}
 }
 function advance(t){
  if(t<time-.045)reset();
  while(at<track.length){
   let e=track[at];
   if(typeof e==='number'){
    if(time+e>t+.000001)break;
    if(finishedAt<0||time-finishedAt<.925)game.step(e);
    time+=e
   }else{if(time>t+.000001)break;feed(e)}
   at++
  }
  if(at===track.length)while(t-time>.0001&&time<duration+1.4){
   const dt=Math.min(1/60,t-time);if(finishedAt<0||time-finishedAt<.925)game.step(dt);time+=dt
  }
 }
 function draw(p){
  const v=Math.min(1,Math.max(0,p));
  const t=clock0+length*v;
  if(v<elapsed-.01)reset();
  elapsed=v;advance(t);
  c.save();stage.draw(0);
  for(let m of marks.values()){
   let age=time-m.born,gone=m.up===-1?0:Math.min(1,Math.max(0,time-m.up)/.21);
   let r=(W>500?14:11)*(1+.48*gone+.29*Math.exp(-age*16));
   if(gone>.999||age<-.002)continue;
   c.save();c.globalAlpha=(1-gone)*.92;
   c.beginPath();c.arc(m.x,m.y,r,0,Math.PI*2);c.lineWidth=4.4;c.strokeStyle='#44281084';c.stroke();
   c.strokeStyle='#fff0b5';c.lineWidth=2.3;c.fillStyle='#ffefab39';c.fill();c.stroke();
   c.beginPath();c.arc(m.x,m.y,2,0,Math.PI*2);c.fillStyle='#fffde7';c.fill();c.restore()
  }
  c.restore();return {won,judge,time,at}
 }
 return {draw,length,reset,meta,check:()=>({won,judge,time,at,finishedAt,length})}
}