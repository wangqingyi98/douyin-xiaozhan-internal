'use strict';
// The drawing desk only receives point lists for the guides. The original
// portrait image belongs in the reference popover and is never read by a brush.
const portraitDesk=(()=>{
  const el=key=>document.getElementById(key);
  const penNames={ink:'咖啡',latte:'焦糖',milk:'奶泡',pin:'挑花针'};
  const palette={ink:'#54210c',latte:'#b5682e',milk:'#fffef1',pin:'#666459'};
  const trailGuide=layer(600),reference=el('refSketch').getContext('2d');
  const history=[],future=[];
  let record=null,free=false,guides=true,zoomed=false,completeArt=false,skipped=0,finishedLines=0;
  let freePen='ink',freeWidth=3,held=null,wetTip=null,tipWidth=0;
  let anchor={x:0,y:0},speed=0,dirtyPath=-1,zoom=1,focus={x:0,y:0};
  let penTime=0,projectedTip=null;
  const current=()=>strokes[strokeIndex];
  const head=()=>portraitPath[traced];
  const nib=()=>free?freePen:current().pen;

  function select(r){
    record=r;
    designName=r.label.slice(0,10);
    el('refFace').src=r.image;el('refOriginal').src=r.image;
    if(station!==4)go(4);
    enterArt(6);
  }
  function reset(){
    strokes=buildStrokes(record.record_no);
    if(!strokes.length)throw Error('Empty character plan');
    selectStroke(0);
    free=false;guides=true;zoomed=false;completeArt=false;
    history.length=future.length=0;skipped=finishedLines=0;
    held=wetTip=null;dirtyPath=-1;
    freePen='ink';freeWidth=3;
    foamPaper.reset();setView();
    el('refLabel').textContent=designName+' · '+strokes.length+' 笔';
    el('refOriginal').alt=designName+'的角色参考图';
  }
  function setView(){
    zoom=1;focus={x:0,y:0};
    if(zoomed&&!free&&!completeArt){
      const s=current();
      zoom=Math.min(3.6,Math.max(1.06,117/s.radius));
      focus={...s.center};
      // Keep the endpoints in the magnifier, including edge strokes.
      const d=Math.hypot(focus.x,focus.y),cap=Math.max(0,147-132/zoom);
      if(d>cap&&d>0){const k=cap/d;focus={x:focus.x*k,y:focus.y*k}}
      const reach=Math.max(...s.path.map(p=>lineSize(p,focus)));
      zoom=Math.max(1,Math.min(zoom,132/Math.max(1,reach)));
    }
  }
  function fromScreen(p){
    return {x:p.x/zoom+focus.x,y:p.y/zoom+focus.y};
  }
  function toScreen(p){
    return {x:(p.x-focus.x)*zoom,y:(p.y-focus.y)*zoom};
  }
  function describe(){
    if(!isRole()||done)return;
    const s=current(),ix=strokeIndex+1;
    const num=ix+' / '+strokes.length;
    const targetName=designName.length>6?designName.slice(0,6)+'…':designName;
    const caption=targetName+' · '+s.name;
    let hint=caption,explain='';
    if(free){
      hint=targetName+' · 自由补画';
      explain=freePen==='pin'?'从已有线条向外挑，拉出细尾':penNames[freePen]+'笔 · 直接在杯面落笔';
    }else if(waitingLift){
      hint=s.name+'画好了';
      explain=ix===strokes.length?'松手出杯，保留你的每一笔':'松手换到下一笔';
    }else if(lostTrace){
      hint=held?'回到金环，接着画':'请抬手，从金环起笔';
      explain=num+' · '+s.name+' · 已画的线会保留';
    }else{
      explain=(s.dot?'轻点金环':traced?'从金环接着画到菱形':'从金环画到菱形')+' · '+penNames[s.pen]+'笔';
    }
    note(hint);el('message').textContent=explain;
    el('stepRead').textContent=free?'补画':num;
    el('stepRead').setAttribute('aria-label',free?'自由补画':'第'+ix+'笔，共'+strokes.length+'笔');
  }
  function position(){
    const fraction=completeArt?1:(strokeIndex+traced/Math.max(1,portraitPath.length-1))/strokes.length;
    progress(fraction);
    el('pour').disabled=foamPaper.count===0||pointer!==null;
  }
  function sync(){
    const painting=station===4&&isRole()&&!done;
    for(const id of ['roleBar','redo','refBtn','stepRead'])el(id).hidden=!painting;
    el('magnify').hidden=!painting||free;
    el('widthCtrl').hidden=!painting||!free;
    el('directions').classList.toggle('forRole',painting);
    if(!painting)return;
    el('level').hidden=free;
    el('traceTools').hidden=free;el('nibs').hidden=!free;
    el('skipNext').disabled=!!traced||completeArt;
    el('undo').disabled=!history.length||pointer!==null;
    el('redo').disabled=!future.length||pointer!==null;
    el('pour').textContent='出杯';
    el('backToTrace').textContent=completeArt?'看原图':'回跟画';
    el('nibWidth').value=freeWidth;
    el('nibReading').textContent=freeWidth.toFixed(1);
    el('ghostBtn').lastElementChild.textContent=guides?'底稿开':'底稿关';
    el('hideSlash').setAttribute('d',guides?'':'M3 3L21 21');
    pressed('ghostBtn',guides);
    el('magnify').lastElementChild.textContent=zoomed?'全杯':'放大';
    el('lensIcon').setAttribute('d',zoomed?'M15 15L22 22M6 10H14':'M15 15L22 22M6 10H14M10 6V14');
    pressed('magnify',zoomed);
    for(const b of el('nibs').querySelectorAll('[data-pen]'))pressed(b.id,b.dataset.pen===freePen);
    position();describe();
  }
  // A history entry owns only the changed tiles, plus the guide state.
  function state(){
    return {i:strokeIndex,traced,free,completeArt,skipped,finishedLines,freePen,freeWidth,zoomed,tip:wetTip&&{...wetTip},tipWidth};
  }
  function memorize(before,tiles){
    history.push({before,after:state(),tiles});
    if(history.length>88)history.shift();
    future.length=0;keepDraft();
  }
  function keepDraft(){
    lastDrawing.keep(record,state(),history,guides);
  }
  function applyState(s){
    selectStroke(s.i);traced=s.traced;
    completeArt=s.completeArt;skipped=s.skipped;finishedLines=s.finishedLines;
    free=s.free||completeArt;freePen=s.freePen;freeWidth=s.freeWidth;zoomed=s.zoomed;
    wetTip=s.tip;tipWidth=s.tipWidth;dirtyPath=-1;amount=foamPaper.count;
  }
  function restore(r,v){
    select(r);
    guides=v.guides!==false;
    function ink(list){
      foamPaper.startTouch();
      for(const mark of list)foamPaper.mark(...mark);
      return foamPaper.finishTouch();
    }
    const prefix=v.ink.length-v.history.filter(h=>h.hasInk).length;
    let i=0;
    while(i<prefix)ink(v.ink[i++]);
    for(const {before,after,hasInk} of v.history){
      const tiles=hasInk?ink(v.ink[i++]):new Map();
      history.push({before,after,tiles});
    }
    foamPaper.flush();applyState(v.state);step=amount;
    setView();syncStudio();paint();
  }
  function revisit(backwards){
    if(done||pointer!==null||!isRole())return;
    const src=backwards?history:future,entry=src.pop();if(!entry)return;
    const s=backwards?entry.before:entry.after;
    foamPaper.swap(entry.tiles,backwards?-1:1);
    (backwards?future:history).push(entry);
    applyState(s);keepDraft();
    setView();sync();paint();chime(backwards?475:608,.093,.023);
  }
  function skip(){
    if(!isRole()||done||pointer!==null||free||traced)return;
    const before=state();skipped++;
    moveNext();
    if(completeArt){free=true;zoomed=false}
    memorize(before,new Map());
    setView();sync();paint();
  }
  function moveNext(){
    if(strokeIndex>=strokes.length-1){
      completeArt=true;waitingLift=lostTrace=false;
    }else selectStroke(strokeIndex+1);
    wetTip=null;tipWidth=0;dirtyPath=-1;
  }
  function switchMode(manual){
    if(!isRole()||done||pointer!==null)return;
    if(completeArt&&!manual){openReference();return}
    free=manual;zoomed=false;waitingLift=lostTrace=false;
    setView();sync();paint();
  }
  function resume(){
    if(!done||!isRole())return;
    done=false;free=completeArt;waitingLift=lostTrace=false;
    zoomed=false;setView();syncStudio();paint();
  }
  // Progress comes from the player's drag. A small amount of stabilization
  // is applied only within the current segment. Freehand stays one-to-one.
  function nibSize(line,at){
    if(line.dot)return line.width;
    const u=at/(line.path.length-1);
    const volume=Math.pow(Math.sin(Math.PI*sat(u)),.55);
    const stem=line.width>5?.40:.23;
    return line.width*(stem+(1-stem)*volume)*(.98-.11*speed);
  }
  function nearGuide(q,p){
    const dx=p.x-q.x,dy=p.y-q.y;
    const f=Math.min(.31,3.4/Math.max(.01,Math.hypot(dx,dy)));
    return {x:q.x+dx*f,y:q.y+dy*f};
  }
  function drawSection(a,b,start,end){
    const s=current();
    for(let i=start+1;i<=end;i++){
      const t=(i-start)/(end-start);
      const actual=lineBlend(a,b,t);
      const q=nearGuide(s.path[i],actual);
      const w=nibSize(s,i);
      if(!wetTip){wetTip=nearGuide(s.path[start],actual);tipWidth=nibSize(s,start)}
      foamPaper.mark(wetTip,q,s.pen,tipWidth,w);
      wetTip=q;tipWidth=w;
    }
  }
  function down(e){
    const s=current(),first=head();
    speed=0;penTime=e.timeStamp;projectedTip=first;
    samples.length=0;
    const d=lineSize(pos,first);
    lostTrace=!free&&d>Math.max(6.5,22/zoom);
    if(lostTrace){held=null;describe();paint();return false}
    held=state();foamPaper.startTouch();
    el('undo').disabled=el('redo').disabled=el('pour').disabled=true;
    const factor=Math.min(1,14/Math.max(.001,d));
    anchor={x:(pos.x-first.x)*factor,y:(pos.y-first.y)*factor};

    if(free){
      wetTip=pos;tipWidth=freeWidth*.78;
      if(nib()!=='pin')foamPaper.mark(pos,pos,nib(),tipWidth,tipWidth,.92);
    }else{
      const q=nearGuide(s.dot?s.center:first,pos);
      if(!traced||!wetTip){wetTip=q;tipWidth=nibSize(s,traced)}
      foamPaper.mark(wetTip,wetTip,s.pen,tipWidth,tipWidth,s.dot?1:.88);
      if(s.dot){
        traced=s.path.length-1;waitingLift=true;
        chime(845,.15,.032);position();
      }
    }
    foamPaper.flush();describe();paint();
    return !waitingLift;
  }
  function frame(dt){
    if(!held||waitingLift){samples.length=0;return}
    const wasLost=lostTrace;
    if(!samples.length) speed*=Math.exp(-dt*16);
    for(const b of samples){
      if(waitingLift)break;
      const gap=Math.max(1/240,Math.min(.066,(b.time-penTime)/1000||dt/samples.length));
      speed+=.45*(sat(lineSize(pos,b)/(gap*425))-speed);
      if(free){
        const penGain=b.pressure==null?1:.44+.93*sat(b.pressure);
        const w=freeWidth*(1.06-.31*speed)*penGain;
        foamPaper.mark(wetTip,b,freePen,tipWidth,w);
        wetTip=b;tipWidth=w;
      }else{
        const z=guideProjection(b,anchor,current(),traced,zoom,projectedTip);
        advanceTrace(projectedTip,z,(_from,_to,start,end,lo,hi)=>{
          drawSection(lineBlend(pos,b,lo),lineBlend(pos,b,hi),start,end);
        },zoom);
        projectedTip=z;
      }
      pos=b;penTime=b.time;
    }
    samples.length=0;target=pos;pourSpeed=speed;
    if(waitingLift){sound(false);chime(631+strokeIndex%5*35,.13,.03)}
    else if(lostTrace&&!wasLost)sound(false);
    else if(!lostTrace&&wasLost)sound(true);
    if(!waitingLift&&!lostTrace&&enabled&&audio){
      const t=audio.ctx.currentTime;
      audio.filter.frequency.setTargetAtTime(490+speed*590,t,.042);
      audio.gain.gain.setTargetAtTime(.012+speed*.055,t,.034);
    }
    if(wasLost!==lostTrace||waitingLift)describe();
    foamPaper.flush();position();paint();
  }
  function up(){
    samples.length=0;
    if(!held){lostTrace=false;sync();paint();return}
    const before=held;held=null;
    const changes=foamPaper.finishTouch();
    amount=foamPaper.count;step=amount;
    const completed=waitingLift&&!free;
    if(completed){finishedLines++;moveNext()}
    else if(free){
      // A freehand addition doesn't discard an unfinished guided line.
      wetTip=before.tip;tipWidth=before.tipWidth;
    }
    waitingLift=lostTrace=false;
    if(changes.size)memorize(before,changes);
    if(completed&&completeArt){finish();return}
    setView();sync();paint();
  }
  function finish(){
    if(!isRole()||done||pointer!==null||!foamPaper.count)return;
    held=null;zoomed=false;setView();foamPaper.flush();
    serve();
  }
  function bindReference(){
    el('refClose').onclick=()=>el('portraitRef').close();
    el('refBtn').onclick=openReference;
    el('seeOriginal').onclick=()=>showRef(true);
    el('seeSketch').onclick=()=>showRef(false);
  }
  function showRef(original){
    el('refOriginal').hidden=!original;el('refSketch').hidden=original;
    pressed('seeOriginal',original);pressed('seeSketch',!original);
  }
  function openReference(){
    if(!isRole()||pointer!==null)return;
    reference.save();reference.fillStyle='#f8e0b5';reference.fillRect(0,0,600,600);
    reference.translate(300,300);reference.scale(2,2);
    reference.lineJoin=reference.lineCap='round';
    for(const s of strokes){
      reference.strokeStyle=palette[s.pen];reference.fillStyle=palette[s.pen];
      if(s.dot){circle(reference,s.center.x,s.center.y,s.width*.5,palette[s.pen]);continue}
      for(let j=1;j<s.path.length;j++){
        const a=s.path[j-1],b=s.path[j];
        reference.lineWidth=s.width*(.27+.73*Math.pow(Math.sin(Math.PI*j/s.path.length),.57));
        reference.beginPath();reference.moveTo(a.x,a.y);reference.lineTo(b.x,b.y);reference.stroke();
      }
    }
    reference.restore();showRef(true);el('portraitRef').showModal();
  }
  function linePath(g,s,start){
    const line=s.path;
    g.beginPath();g.moveTo(line[start].x,line[start].y);
    for(let i=start+1;i<line.length;i++)g.lineTo(line[i].x,line[i].y);
  }
  function prepGhost(){
    if(dirtyPath===strokeIndex)return;
    const g=trailGuide;
    g.clearRect(0,0,600,600);
    g.save();g.translate(300,300);g.scale(2,2);
    g.lineJoin=g.lineCap='round';
    for(let i=strokeIndex+1;i<strokes.length;i++){
      const s=strokes[i];
      g.lineWidth=Math.min(1.8,.9+s.width*.10);
      g.strokeStyle=s.pen==='milk'?'#fff8e495':'#60311249';
      linePath(g,s,0);g.stroke();
    }
    g.restore();dirtyPath=strokeIndex;
  }
  function cue(g){
    const s=current(),end=s.path.at(-1),start=head();
    g.save();g.lineCap=g.lineJoin='round';
    if(!waitingLift&&!s.dot){
      linePath(g,s,traced);
      g.lineWidth=3.1/zoom;g.strokeStyle='#fff7e2bf';g.stroke();
      g.setLineDash([4/zoom,3.2/zoom]);g.strokeStyle='#603513ea';g.lineWidth=1.8/zoom;g.stroke();
      g.setLineDash([]);
      g.save();g.translate(end.x,end.y);g.scale(1/zoom,1/zoom);g.rotate(Math.PI*.25);
      g.fillStyle='#5c280c';g.fillRect(-4.3,-4.3,8.6,8.6);
      g.fillStyle='#ffdc77';g.fillRect(-2.95,-2.95,5.9,5.9);g.restore();
    }
    const point=s.dot?s.center:start;
    g.translate(point.x,point.y);g.scale(1/zoom,1/zoom);
    const dist=s.dot?25:lineSize(point,end)*zoom;
    const r=waitingLift?8.5:s.dot?10.5:Math.min(10.4,Math.max(4,dist*.37));
    circle(g,0,0,r,waitingLift?'#4d3318':lostTrace?'#95371799':'#5a270b9b');
    g.strokeStyle='#502106';g.lineWidth=4;g.stroke();g.lineWidth=2.45;
    g.strokeStyle=lostTrace?'#ff9951':'#ffda71';g.stroke();
    if(waitingLift){
      g.beginPath();g.moveTo(-3.5,0);g.lineTo(-.7,3);g.lineTo(4,-3);g.strokeStyle='#fff9e8';g.lineWidth=1.9;g.stroke();
    }else circle(g,0,0,Math.min(2.35,r*.38),'#fffae6');
    g.restore();
  }
  function brush(g){
    if(!held||pointer===null||lostTrace||waitingLift||!wetTip)return;
    const pt=toScreen(wetTip),pen=nib();
    const x=239+pt.x*R/C,y=250+pt.y*R/C;
    if(pen==='pin'){stylus(x,y,speed);return}
    // A narrow copper-handled etching stylus; keep contact visible.
    g.save();g.translate(x,y);
    g.rotate(.77+speed*.035);
    g.shadowColor='#33190958';g.shadowBlur=3;g.shadowOffsetX=3;g.shadowOffsetY=4;
    const end=pen==='milk'?'#ffedd2':pen==='ink'?'#5f2c14':'#bc692f';
    g.fillStyle=grad(g,-3,0,3,0,['#483d34','#bcaa93','#fff2d1','#aea398','#47382c']);
    g.beginPath();g.moveTo(-.6,0);g.lineTo(-3,-24);g.lineTo(3,-24);g.lineTo(.6,0);g.fill();
    g.fillStyle=grad(g,-5,0,5,0,['#542a16','#9b582b','#f5c582','#bf7642','#4d2a15']);
    g.beginPath();g.roundRect(-4.6,-108,9.2,86,4);g.fill();
    g.shadowColor='transparent';g.fillStyle=end;g.fillRect(-4.7,-34,9.4,6);
    for(const off of [-36,-27,-98]){
      g.fillStyle='#fce7addb';g.fillRect(-4.5,off,9,1.1);
    }
    circle(g,0,0,Math.max(1,tipWidth*.48*zoom),palette[pen]);g.restore();
  }
  function draw(g,player=true){
    if(!player){
      g.save();g.translate(239,250);
      g.beginPath();g.arc(0,0,R,0,TAU);g.clip();
      g.drawImage(el('refOriginal'),-R,-R,2*R,2*R);g.restore();
      return;
    }
    const playing=!done;
    g.save();g.translate(239,250);g.scale(R/C,R/C);
    g.beginPath();g.arc(0,0,C,0,TAU);g.clip();
    if(playing&&zoom>1){g.scale(zoom,zoom);g.translate(-focus.x,-focus.y)}
    foamPaper.draw(g);
    if(playing&&!free){
      if(guides){prepGhost();g.drawImage(trailGuide.canvas,-C,-C,N,N)}
      cue(g);
    }
    g.restore();
    if(playing)brush(g);
  }
  bindReference();
  el('magnify').onclick=()=>{
    if(pointer!==null||done||free)return;
    zoomed=!zoomed;setView();sync();paint();
  };
  el('ghostBtn').onclick=()=>{guides=!guides;sync();paint()};
  el('freedraw').onclick=()=>switchMode(true);
  el('backToTrace').onclick=()=>switchMode(false);
  el('skipNext').onclick=skip;
  el('redo').onclick=()=>revisit(false);
  for(const b of el('nibs').querySelectorAll('[data-pen]'))b.onclick=()=>{
    if(pointer!==null)return;
    freePen=b.dataset.pen;sync();chime(525,.09,.022);
  };
  el('nibWidth').oninput=e=>{
    freeWidth=Number(e.target.value);el('nibReading').textContent=freeWidth.toFixed(1);
  };
  window.addEventListener('keydown',e=>{
    if(!isRole()||done||station!==4||document.querySelector('dialog[open]'))return;
    if((e.ctrlKey||e.metaKey)&&(e.code==='KeyY'||e.shiftKey&&e.code==='KeyZ')){
      e.preventDefault();revisit(false);
    }
  });
  return {select,restore,reset,sync,draw,position,fromScreen,toScreen,down,up,frame,finish,resume,
    undo:()=>revisit(true),get zoom(){return zoom},get manual(){return free},
    get guidedCount(){return finishedLines},get skipped(){return skipped},get record(){return record}};
})();

