'use strict';
const $=id=>document.getElementById(id);
const canvas=$('cup');
let ctx=canvas.getContext('2d');
canvas.width=1000;canvas.height=1240;ctx.scale(2,2);ctx.translate(0,120);
const options=[...document.querySelectorAll('nav button')];
const TAU=2*Math.PI,N=300,C=N/2,R=135;
const sat=t=>Math.min(1,Math.max(0,t));
function layer(n){
  const a=document.createElement('canvas');a.width=a.height=n;return a.getContext('2d');
}
const liquid=layer(N), topcoat=layer(720);
const pixels=liquid.createImageData(N,N);
let color=new Float32Array(N*N), next=color.slice();
const grain=new Float32Array(N*N), border=new Float32Array(N*N);
let oil=new Float32Array(N*N),oilNext=oil.slice();
const mist=new Float32Array(N*N);
let prevPos={x:0,y:0},target={x:0,y:0}, manualHeight=7, artRAF=0, pourSpeed=0;
let exportId=0;
let rect, kind='manual', autoHeight=7;
const baseColor=color.slice(),baseOil=oil.slice();
let cached=false;
let pattern=0, step=0, running=false, done=false, pointer=null;
let pos={x:0,y:0}, lastFrame=0, acc=0, amount=0, stage='', ready=false;
const mixSteps=100,drawSteps=135,cutSteps=30,end=mixSteps+drawSteps+cutSteps;
const jug=new Image(),wood=new Image();
jug.src='milk.png';wood.src='bar.png';
wood.alt='';wood.draggable=false;$('board').prepend(wood);
const rand=(lo,hi)=>lo+Math.random()*(hi-lo);
function grad(c,x,y,u,v,colors){
  const g=c.createLinearGradient(x,y,u,v);
  colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));return g;
}
function circle(c,x,y,r,fill){
  c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();
}
function crema(){
  if(cached){color.set(baseColor);oil.set(baseOil);return}
  // A repeatable coffee base keeps an offline draft pixel-stable after reload.
  let seed=250319;
  const textureRand=(lo,hi)=>{
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    return lo+(hi-lo)*(seed/4294967296);
  };
  const b=topcoat;
  b.clearRect(0,0,720,720);
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){
    const x=i-C,y=j-C,k=j*N+i;
    const r=Math.hypot(x,y),a=Math.atan2(y,x);
    const v=r+5*Math.sin(a*3+r*.044)+3*Math.sin(x*.11+y*.04);
    color[k]=.085+.034*Math.cos(v*.17)+.023*Math.sin(v*.34)+.015*Math.cos(v*1.33)+.105*Math.sin(a*4+v*.07)**2+.052*Math.sin(v*.07)+textureRand(-.037,.037);
    oil[k]=.48*Math.sin(v*.21+a*2)+.24*Math.sin(v*.52+a*3)+.25*Math.sin(x*.27-y*.172+Math.sin(y*.13)*2.5)+textureRand(-.12,.12);
    mist[k]=Math.sin(x*.072+Math.sin(y*.089))*Math.sin(y*.095+x*.025);
    border[k]=sat((C-r)*.067);
    grain[k]=textureRand(-1,1);
  }
  baseColor.set(color);baseOil.set(oil);cached=true;
  for(let i=0;i<22000;i++){
    const a=Math.random()*TAU,r=Math.random()**.46*359;
    circle(b,360+Math.cos(a)*r,360+Math.sin(a)*r,rand(.25,1.5),i%2?'#fff7da28':'#642b0215');
  }
  for(let i=0;i<320;i++){
    const a=Math.random()*TAU,r=357-60*Math.random()**3;
    const x=360+r*Math.cos(a),y=360+r*Math.sin(a),s=rand(.25,2.6)*(i%13===0?2.1:1);
    circle(b,x,y,s,'#5b270573');circle(b,x+.16*s,y+.13*s,.8*s,'#efbe7766');
    circle(b,x-s*.32,y-s*.32,s*.28,'#ffffe3e6');
  }
  const shadow=b.createRadialGradient(360,360,283,360,360,360);
  shadow.addColorStop(0,'#53280d00');shadow.addColorStop(.79,'#48130028');shadow.addColorStop(1,'#270d00a3');
  circle(b,360,360,360,shadow);
}
// Inverse-map a radial source with local entrainment and a stationary cup wall.
// Tall pours fold milk under the crema. Low pours spread a bright film on top.
function advect(x,y,rate,mode,dx,dy){
  const mix=mode==='mix',cut=mode==='cut';
  const rad=cut?3.4:5.2;
  const angle=step*.077, tx=27*Math.cos(angle), ty=27*Math.sin(angle);
  const angular=.155*Math.cos(step*.082)+.048;
  const pulse=mode==='foam'&&pattern===0&&[4,13,23,35].includes(step-mixSteps);
  for(let j=1;j<N-1;j++)for(let i=1;i<N-1;i++){
    const k=j*N+i;
    if(border[k]===0)continue;
    const u=i-C-x,v=j-C-y,d=u*u+v*v;
    const spin=mix?angular/(1+d/1350):.001*mist[k];
    const push=rate/(d+rate*1.12+7);
    const drag=cut?Math.exp(-d/880)*(pattern===2 ? .28 : .59):mix ? .48/(1+d/830):.035/(1+d/350);
    let ax=i-border[k]*(push*u-spin*v+drag*dx);
    let ay=j-border[k]*(push*v+spin*u+drag*dy);
    if(mix){
      // A pair of counter-rotating eddies entrains thin streaks of crema.
      const left=.29/(1+((u-tx)**2+(v-ty)**2)/410);
      const right=.24/(1+((u+tx)**2+(v+ty)**2)/360);
      ax+=border[k]*(left*(v-ty)-right*(v+ty));
      ay-=border[k]*(left*(u-tx)-right*(u+tx));
    }
    if(cut&&pattern!==3){
      // The raised thin stream pulls the entire central fold down, not just the tip.
      const z=i-C;
      ay-=dy*(pattern===0 ? .41 : pattern===2 ? .067 : .27)/(1+z*z/580)*border[k]*sat((182-j)/60);
    }
    ax=Math.min(N-1.01,Math.max(0,ax));ay=Math.min(N-1.01,Math.max(0,ay));
    const ix=ax|0,iy=ay|0,a=ax-ix,b=ay-iy,l=ix+iy*N;
    let f=(1-b)*((1-a)*color[l]+a*color[l+1])+b*((1-a)*color[l+N]+a*color[l+N+1]);
    const marble=(1-b)*((1-a)*oil[l]+a*oil[l+1])+b*((1-a)*oil[l+N]+a*oil[l+N+1]);
    oilNext[k]=marble+(mix ? .002 : 0)*mist[k];
    if(mix){
      f+=.019*(.31-f)/(1+d/145)+.0012*(.23-f);
      if(d<53)f+=.25*(.62+.24*Math.sin(step*.29)-f);
    }else if(rate>0){
      if(pulse){
        f+=(.42-f)*sat((275-d)/145);
      }else if(mode==='foam'&&pattern===1&&(step-mixSteps)%34<3){
        f+=(.36-f)*sat((335-d)/150);
      }else if(!cut||pattern===3||pattern===2||y>66){
        const density=(pattern===2&&!cut&&Math.abs(dx)>14) ? .83 : .994;
        f+=(density-f)*sat((rad*rad*1.6-d)/(rad*rad));
      }
    }
    next[k]=f;
  }
  [color,next]=[next,color];[oil,oilNext]=[oilNext,oil];
}
function isRole(){return kind==='portrait'}
function shade(){
  if(isRole())return;
  if(kind!=='guided')return flow.shadeSurface();

  const p=pixels.data;
  for(let k=0;k<N*N;k++){
    const foam=sat((color[k]-.7)*3.33);
    const f=sat(color[k]+(.09*oil[k]+.013*mist[k]-.055)*(1-foam));
    const l=grain[k]*(13-8*f)+mist[k]*2.5;
    const i=k*4;
    p[i]=78+f*(280-104*f)+l;
    p[i+1]=23+f*(157+66*f)+l;
    p[i+2]=7+f*(22+196*f)+l;
    const opacity=sat(step/36);
    p[i+3]=255*sat(border[k]*.96)*opacity*(.91+.09*foam);
  }
  liquid.putImageData(pixels,0,0);
}
function pitcher(x,y,height,speed){
  const tall=height>4;
  ctx.save();ctx.translate(x,y);
  const clock=performance.now()*.001;
  ctx.rotate(.82+.04*Math.sin(clock*3.1));
  const h=(isRole()?25:31)+height*6.7+1.3*Math.sin(clock*4);
  const tip=isRole()&&strokes[strokeIndex].name==='眼线';
  const w=(tip ? .56 : isRole() ? .82 : 1)*(2.4+(1-height/10)*(5-speed*3.3)+.16*Math.sin(clock*15));
  ctx.shadowColor='#30150565';ctx.shadowBlur=0;ctx.shadowOffsetX=8;ctx.shadowOffsetY=9;
  const size=isRole()?.42:.61;
  ctx.save();ctx.translate(0,-h);ctx.scale(size,size);
  ctx.drawImage(jug,-128,-318,260,325);ctx.restore();
  ctx.shadowColor='transparent';
  // Taper the stream from the metal lip to the point of impact.
  const lip=(tall?5:8)*size;
  const offset=Math.sin(clock*7)*.85;
  const stream=new Path2D();
  stream.moveTo(-lip,-h-12);
  stream.bezierCurveTo(-w-1,-h*.76,offset-w,-h*.2,-w,0);
  stream.lineTo(w,0);
  stream.bezierCurveTo(w+offset,-h*.28,w+1,-h*.8,lip,-h-12);
  stream.closePath();
  ctx.fillStyle=grad(ctx,-w-1,0,w+1,0,['#cab79a','#fffbea','#fffef7','#e1d7c0']);
  ctx.fill(stream);
  circle(ctx,0,0,w*1.1,'#fff9eb');
  if(tall){
    ctx.strokeStyle='#fff8ea70';ctx.lineWidth=.8;
    ctx.beginPath();ctx.ellipse(0,0,6+step%7,5+step%7,.23,0,4.1);ctx.stroke();
  }
  ctx.restore();
}
function paint(finished=true){
  ctx.clearRect(0,-120,500,620);
  if(isRole())return portraitDesk.draw(ctx,finished);
  if(kind!=='guided')flow.drawSurface();
  else{
  ctx.save();ctx.translate(239,250);
  ctx.beginPath();ctx.arc(0,0,R,0,TAU);ctx.clip();
  ctx.drawImage(liquid.canvas,-R,-R,2*R,2*R);
  ctx.globalAlpha=sat(step/38);
  ctx.drawImage(topcoat.canvas,-R,-R,2*R,2*R);
  ctx.restore();
  }
  if(finished&&kind==='stencil'&&reveal>0)showStencil();
  if(running||(pointer!==null&&!(isRole()&&(waitingLift||lostTrace))&&!(kind==='flower'&&flower.blocked))){
    const f=running?sat(acc):1;
    const x=prevPos.x*(1-f)+pos.x*f,y=prevPos.y*(1-f)+pos.y*f;
    if(tool==='pin'&&(kind==='manual'||kind==='flower'))stylus(239+x*R/C,250+y*R/C,pourSpeed);
    else pitcher(239+x*R/C,250+y*R/C,running?autoHeight:manualHeight,pourSpeed);
  }
  if(kind==='stencil'&&!done&&reveal===0)drawCue();
  if(kind==='flower'&&!done)flower.draw();
}
function note(text){
  if(stage!==text){stage=text;$('hint').textContent=text}
}
function progress(f){
  $('level').firstElementChild.style.transform='scaleX('+sat(f)+')';
  $('level').setAttribute('aria-valuenow',Math.round(100*sat(f)));
}
let audio=null,enabled=false;
function sound(on){
  if(!audio)return;
  audio.filter.frequency.value=station<4?[460,180,1240,3600][station]:step<mixSteps?1800:950;
  audio.gain.gain.setTargetAtTime(on&&enabled ? .13 : 0,audio.ctx.currentTime,.065);
}
$('audio').onclick=()=>{
  if(!audio){
    try{
      const ac=new AudioContext(),source=ac.createBufferSource(),gain=ac.createGain(),filter=ac.createBiquadFilter();
      const buf=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate);
      const data=buf.getChannelData(0);
      for(let i=0;i<data.length;i++)data[i]=rand(-1,1)*(.62+.22*Math.cos(i*.0013)+.16*Math.sin(i*.0007));
      source.buffer=buf;source.loop=true;filter.type='bandpass';gain.gain.value=0;
      source.connect(filter).connect(gain).connect(ac.destination);source.start();audio={ctx:ac,gain,filter};
    }catch{note('当前设备不支持音效，仍可制作咖啡');return}
  }
  enabled=!enabled;audio.ctx.resume();sound(active||running||(pointer!==null&&!(isRole()&&(waitingLift||lostTrace))));
  $('audio').setAttribute('aria-pressed',enabled);
  $('wave').setAttribute('d',enabled?'M17 8Q21 12 17 16M20 5Q27 12 20 19':'M17 10L22 15M22 10L17 15');
};
function setHeight(h){
  manualHeight=Math.max(.5,Math.min(10,Number(h)));
  $('height').value=manualHeight;
  $('status').textContent=manualHeight.toFixed(1)+' cm';
  if(kind==='stencil'&&(portraitPath||route.length)&&!done&&reveal===0){cueText();if(pointer===null)paint()}
  toolLabels();
}
$('height').oninput=e=>setHeight(e.target.value);
canvas.addEventListener('wheel',e=>{
  if((kind!=='manual'&&kind!=='stencil')||done||tool==='pin')return;
  e.preventDefault();setHeight(manualHeight-Math.sign(e.deltaY)*.5);
},{passive:false});
function enterArt(id=3){
  clearBloom();freshHistory();
  samples.length=0;reveal=0;waitingLift=lostTrace=false;
  cancelAnimationFrame(artRAF);artRAF=0;
  pattern=id;kind=id===3?'manual':id===4?'stencil':id===5?'flower':id===6?'portrait':'guided';
  step=0;running=false;done=false;pointer=null;amount=0;acc=0;pourSpeed=0;
  pos={x:0,y:0};prevPos=target=pos;autoHeight=7;
  options.forEach((o,i)=>o.setAttribute('aria-pressed',i===pattern));
  $('pour').disabled=false;
  $('message').textContent='';
  $('pour').textContent=kind==='guided'?'开始注奶':'出杯';
  sound(false);progress(0);crema();
  if(kind!=='guided')flow.reset();
  if(isRole())portraitDesk.reset();
  if(kind!=='stencil'&&kind!=='flower'&&!isRole())setHeight(kind==='manual'&&batch[3]==null?1.4:7);
  if(kind==='guided')note('轻点杯面开始演示 · 再点暂停');
  if(kind==='stencil')startStencil();
  if(kind==='flower')flower.reset();
  syncStudio();shade();paint();
}
function serve(){
  done=true;running=false;pointer=null;progress(1);sound(false);
  $('artControls').hidden=true;$('results').hidden=false;
  if($('save').href)URL.revokeObjectURL($('save').href);
  const job=++exportId;
  $('save').removeAttribute('href');
  $('save').textContent='生成中…';
  $('save').setAttribute('aria-disabled','true');
  $('pour').disabled=false;$('pour').textContent='再来一杯';note(kind==='flower'?'樱花开了 · 五瓣都是你画的':kind==='stencil'?designName+' · 拉花完成':'阿姨，您的卡布奇诺好啦！');
  $('inspect').hidden=false;
  $('inspectCup').querySelector('.switch').hidden=kind!=='stencil'&&!isRole();
  $('rawCup').textContent=isRole()?'角色原图':'我的奶迹';
  $('finishedCup').textContent=isRole()?'我的手绘':'完成图案';
  $('again').textContent=isRole()?'继续画':'再画一次';
  $('watch').hidden=!isRole();$('review').hidden=isRole();
  if(isRole())$('watch').lastElementChild.textContent='回放 '+foamPaper.count+' 笔';
  syncStudio();chime(622,.34);chime(932,.48,.043,.108);
  $('review').textContent=kind==='flower'?'樱花拉花':kind==='stencil'?designName:batch[3]==null?'拉花练习完成':batch[2].toFixed(1)+' g 浓缩 · '+Math.round(batch.temp)+' °C 奶泡';
  $('message').textContent=kind==='stencil'?'点「放大看」对照奶迹和成品':kind==='flower'?'五滴奶泡，五次挑花，最后点上花心':'';
  if(isRole()){
    note(designName+' · 这一杯画好了');
    $('review').textContent='手绘 '+foamPaper.count+' 笔';
    $('message').textContent=portraitDesk.guidedCount===strokes.length?
      '点「放大看」对照原图，也可以继续补画':'保留了你的笔迹，没画的地方留空';
    $('pour').textContent='重新画';
  }
  shade();paint();
  const card=layer(1000);
  const looseFiles=location.protocol==='file:'&&!wood.src.startsWith('data:');
  const view=ctx;
  try{
    ctx=card;
    ctx.save();
    if(looseFiles){
      ctx.translate(500,500);ctx.scale(3.2,3.2);ctx.translate(-239,-250);
    }else ctx.scale(2,2);
    paint();ctx.restore();
  }finally{ctx=view}
  card.globalCompositeOperation='destination-over';
  if(!looseFiles){
    card.drawImage(wood,0,221,1024,1024,0,0,1000,1000);
  }else{
    circle(card,500,500,435,'#995126');
    circle(card,500,500,474,grad(card,20,35,860,890,['#fffbed','#cdbaa1','#fffff8']));
    card.fillStyle='#352217';card.fillRect(0,0,1000,1000);
  }
  card.canvas.toBlob(blob=>{
    if(job!==exportId||!done||station!==4)return;
    if(!blob){$('save').textContent='生成失败';return}
    $('save').textContent='保存杯面';
    $('save').removeAttribute('aria-disabled');
    if($('save').href)URL.revokeObjectURL($('save').href);
    $('save').href=URL.createObjectURL(blob);
  });
}
function inspectSurface(finished){
  const panel=$('closeView'),g=panel.getContext('2d');
  $('rawCup').setAttribute('aria-pressed',!finished);
  $('finishedCup').setAttribute('aria-pressed',finished);
  $('previewTitle').textContent=isRole()?designName+(finished?' · 我的拉花':' · 角色原图'):kind==='stencil'?designName+(finished?' · 成品':' · 手绘奶迹'):'杯面细节';
  const view=ctx;
  // Both views use exactly the same cup, projection and milk grid.
  g.save();
  try{
    ctx=g;
    const zoom=panel.width/310;
    g.translate(panel.width/2,panel.height/2);g.scale(zoom,zoom);g.translate(-239,-250);
    g.imageSmoothingQuality='high';
    paint(finished);
    g.globalCompositeOperation='destination-over';
    g.drawImage(wood,0,221,1024,1024,0,0,500,500);
  }finally{ctx=view;g.restore()}
}
$('inspect').onclick=()=>{if(done){inspectSurface(true);$('inspectCup').showModal()}};
$('closeCup').onclick=()=>$('inspectCup').close();
$('rawCup').onclick=()=>inspectSurface(false);
$('finishedCup').onclick=()=>inspectSurface(true);
function tick(){
  let x=0,y=0,rate=0,mode='mix';
  if(step<mixSteps){
    const t=step/mixSteps,a=t*TAU*2.21;
    const r=15+45*Math.sin(t*Math.PI);
    x=Math.sin(a)*r;y=Math.cos(a)*r;rate=61;
    note('高位注奶 · 让牛奶卷进咖啡油脂');
  }else if(step<mixSteps+drawSteps){
    const t=(step-mixSteps)/drawSteps;
    mode='foam';
    if(pattern===0){
      x=19*Math.sin(t*TAU*7)*Math.sin(t*Math.PI);
      y=-2-54*t;rate=33;
    }else if(pattern===1){
      const p=t*4,f=p%1;
      y=39-Math.floor(p)*36-9*Math.min(1,f*1.19);
      rate=f<.82?40-5*Math.floor(p):0;
      if(!rate)y-=7*(f-.82)/.18;
    }else{
      x=Math.sin(t*TAU*8)*(52-24*t);
      y=64-t*142;rate=19;
    }
    note('贴近杯面 · 推开奶泡，左右摆动');
  }else{
    const t=(step-mixSteps-drawSteps)/cutSteps;
    mode='cut';x=0;y=-103+225*t;rate=1.1;
    note('提壶收线 · 一笔穿过奶泡');
  }
  advect(x,y,rate,mode,x-pos.x,y-pos.y);
  pos={x,y};step++;
  if(step===mixSteps)sound(true);
  progress(step/end);
  if(step>=end)serve();
}
function toggle(){
  if(!ready||station!==4)return;
  if(done){if(isRole())enterArt(6);else go(batch[3]==null?4:0);return}
  if(isRole())return portraitDesk.finish();
  if(kind==='flower'||kind==='stencil'&&reveal<1)return;
  if(kind!=='guided'){
    if(!amount){note('先在杯面按住并移动，倒入牛奶');return}
    serve();return;
  }
  running=!running;lastFrame=performance.now();sound(running);
  $('pour').textContent=running?'暂停注奶':'继续注奶';
  if(!running){note('已停壶 · 点一下继续');paint()}
  else wake();
}
options.forEach((o,i)=>o.onclick=()=>{$('menu').close();if(station!==4)go(4);enterArt(i)});
$('reset').onclick=()=>{if(station===4)enterArt(pattern);else go(station)};

// Preserve each sub-segment, then transport the whole surface only once.
function pourFrame(dt){
  if(kind==='flower')return flower.frame(dt);
  if(isRole())return portraitDesk.frame(dt);
  const high=sat((manualHeight-.5)/6),needle=tool==='pin';
  let total=0,from=pos;
  for(const b of samples){total+=Math.hypot(b.x-from.x,b.y-from.y);from=b}
  const speed=sat(total/(dt*390));
  pourSpeed+=(speed-pourSpeed)*(1-Math.exp(-dt*30));
  if(!samples.length&&!needle){
    commitUndo();flow.wetSegment(pos,pos,dt,high,pourSpeed,tool);
  }
  for(const b of samples){
    const dist=Math.hypot(b.x-pos.x,b.y-pos.y);
    const span=dt*dist/Math.max(total,.001);
    commitUndo();
    flow.wetSegment(pos,b,span,high,.68*speed+.32*pourSpeed,tool);
    if(needle)pinCount+=dist;
    pos=b;
  }
  samples.length=0;
  target=pos;
  if(!needle)amount+=dt*30;
  step=amount*1.9;
  if(flow.tail>0)flow.transport(dt);
  if(kind==='stencil')follow(dt);
  if(pointer!==null)pourSound();
  shade();paint();
}
function point(e,initial=false){
  const x=((e.clientX-rect.left)*500/rect.width-239)*C/R;
  const y=((e.clientY-rect.top)*620/rect.height-370)*C/R;
  const r=Math.hypot(x,y);
  if(initial&&r>C+5)return null;
  const scale=Math.max(1,r/144);
  const q={x:x/scale,y:y/scale};
  return isRole()?portraitDesk.fromScreen(q):q;
}
// Consume the touch gesture at the cup. Otherwise mobile Chrome may
// suppress the next button's native click after a fast drag.
canvas.addEventListener('touchstart',e=>{if(e.cancelable)e.preventDefault()},{passive:false});
let hasPoured=false;
canvas.onpointerdown=e=>{
  if(e.button!==0||pointer!==null||!ready||station!==4||done||(kind==='stencil'&&reveal>0))return;
  rect=canvas.getBoundingClientRect();
  const start=point(e,true);if(!start)return;
  if(kind==='guided'){toggle();return}
  pointer=e.pointerId;canvas.setPointerCapture(pointer);
  pos=target=start;pourSpeed=0;lastFrame=performance.now();hasPoured=false;
  samples.length=0;
  if(isRole()){
    const valid=portraitDesk.down(e);
    sound(valid);return;
  }
  armUndo();
  const valid=kind==='flower'?flower.down(start):!isRole()||!lostTrace;
  if(flow.alive&&valid)flow.ripple(pos,tool==='pin'?.29:.68);
  sound(valid);wake();
};
canvas.onpointermove=e=>{
  if(e.pointerId!==pointer)return;
  collectLine(e);
  if(isRole()&&samples.length&&!waitingLift)wake();
};
function lift(){
  if(pointer===null)return;
  if(isRole()){
    if(samples.length&&!waitingLift)portraitDesk.frame(1/60);
    pointer=null;sound(false);portraitDesk.up();return;
  }
  if(!done&&!reveal&&(samples.length||!hasPoured)&&(!isRole()||!waitingLift))pourFrame(1/60);
  pointer=null;sound(false);pendingStroke=null;
  if(flow.tail>0&&!reveal&&(!isRole()||!lostTrace)&&(kind!=='flower'||!flower.blocked))flow.ripple(pos,tool==='pin'?.28:.58);
  if(kind==='flower')flower.up();
  if(kind==='manual')toolLabels();
  if(ready)paint();
  if(!done&&(reveal||flow.tail>0))wake();
}
canvas.onpointerup=e=>{
  if(e.pointerId!==pointer)return;
  collectLine(e);lift();
};
canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(e.pointerId===pointer)lift()};
window.addEventListener('resize',()=>{if(pointer!==null)lift()});
document.addEventListener('visibilitychange',()=>{
  if(!document.hidden&&station===4&&!done&&(reveal||flow.tail>0)){
    lastFrame=performance.now();wake();
  }
});
function wake(){if(!artRAF)artRAF=requestAnimationFrame(frame)}
function frame(t){
  artRAF=0;
  if(station!==4||document.hidden||done)return;
  const dt=Math.max(.001,Math.min(.05,(t-lastFrame)/1000));lastFrame=t;
  if(isRole()){
    if(pointer!==null&&samples.length)portraitDesk.frame(dt);
    return;
  }
  if(kind==='stencil'&&reveal>0){
    reveal=Math.min(1,reveal+dt*1.28);
    if(reveal===1){serve();return}
    paint();wake();return;
  }
  if(kind!=='guided'){
    if(pointer!==null&&(!isRole()||!waitingLift)){
      pourFrame(dt);hasPoured=true;
    }else if(flow.tail>0){
      flow.transport(dt);shade();paint();
    }
  }
  if(running){
    acc+=dt*30;
    if(acc>=1){prevPos=pos;tick();acc=Math.min(.99,acc-1);shade()}
    autoHeight+=((step<mixSteps||step>mixSteps+drawSteps?8:1)-autoHeight)*.21;
    paint();
  }
  if(!done&&(running||reveal>0||pointer!==null&&!(isRole()&&waitingLift)||kind!=='guided'&&flow.tail>0))wake();
}
