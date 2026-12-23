'use strict';
// Playback uses a second bowl and the exact deposited segments. It cannot
// mutate the player's medium, undo stack, or the downloadable picture.
const strokeMovie=(()=>{
  const dialog=$('replayMenu'),stage=$('replayScene'),g=stage.getContext('2d');
  const toggle=$('playControl'),seek=$('seek');
  let paper=null,steps=[],fractions=[],lengths=[],cursor=0,sub=0,elapsed=0,prev=0,raf=0,play=false;
  function refresh(point=null){
    g.save();g.imageSmoothingQuality='high';
    g.clearRect(0,0,stage.width,stage.height);
    const k=stage.width/310;
    g.translate(stage.width/2,stage.height/2);g.scale(k,k);
    g.translate(-239,-250);g.drawImage(wood,0,221,1024,1024,0,0,500,500);
    g.translate(239,250);g.scale(R/C,R/C);
    g.beginPath();g.arc(0,0,C,0,TAU);g.clip();paper.flush();paper.draw(g);
    if(point){
      circle(g,point.x,point.y,4.7,'#4f210de3');
      g.strokeStyle='#ffda79';g.lineWidth=1.5;g.stroke();
      circle(g,point.x,point.y,1.5,'#fffdf3');
    }
    g.restore();
    const active=cursor+(sub>0?1:0);
    $('replayIndex').textContent=active+' / '+steps.length+' 笔';
    $('prevMark').disabled=!active;
    $('nextMark').disabled=cursor===steps.length;
    seek.value=active;
  }
  function pause(){
    if(raf)cancelAnimationFrame(raf);
    raf=0;play=false;toggle.textContent=cursor===steps.length?'再看一次':'播放';
  }
  function frame(t){
    if(!play||!dialog.open||!paper){pause();return}
    if(prev)elapsed+=Math.max(0,Math.min(t-prev,80));
    prev=t;
    const list=steps[cursor],pct=Math.min(1,elapsed/lengths[cursor]);
    let tip=sub&&elapsed<=lengths[cursor]?list[sub-1][1]:null;
    while(sub<list.length&&fractions[cursor][sub]<=pct){
      const item=list[sub++];paper.mark(...item);tip=item[1];
    }
    if(elapsed>=lengths[cursor]+95){
      cursor++;sub=0;elapsed=0;tip=null;
    }
    refresh(tip);
    if(cursor>=steps.length){pause();return}
    raf=requestAnimationFrame(frame);
  }
  function jump(index){
    pause();
    const n=Math.max(0,Math.min(steps.length,index|0));
    if(cursor>n||sub>0){paper.reset();cursor=0;sub=0}
    while(cursor<n){
      for(const item of steps[cursor++])paper.mark(...item);
    }
    elapsed=prev=0;refresh();pause();
  }
  function run(){
    if(play){pause();return}
    if(cursor===steps.length)jump(0);
    play=true;toggle.textContent='暂停';prev=0;
    raf=requestAnimationFrame(frame);
  }
  $('watch').onclick=()=>{
    if(!done||!isRole()||!foamPaper.count)return;
    pause();
    const src=foamPaper.replay();paper=src.paper;steps=src.archive;fractions=[];lengths=[];
    for(const list of steps){
      let d=0;const times=[];
      for(const [a,b] of list){d+=lineSize(a,b);times.push(d)}
      lengths.push(Math.max(175,Math.min(1150,d*3.95)));
      fractions.push(times.map(v=>v/(d||1)));
    }
    cursor=sub=elapsed=prev=0;seek.max=steps.length;
    $('replayTitle').textContent=designName+' · 笔迹回放';
    refresh();dialog.showModal();run();
  };
  toggle.onclick=run;
  $('prevMark').onclick=()=>jump(cursor-(sub>0?0:1));
  $('nextMark').onclick=()=>jump(cursor+1);
  seek.oninput=()=>jump(Number(seek.value));
  $('replayClose').onclick=()=>dialog.close();
  dialog.onclose=()=>{
    pause();paper=null;steps=[];fractions=[];lengths=[];
    g.clearRect(0,0,stage.width,stage.height);
  };
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&dialog.open)pause()});
  return {get open(){return dialog.open},get index(){return cursor}};
})();
