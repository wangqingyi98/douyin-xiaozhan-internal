'use strict';
// Five measured pours, five inward pulls, one centre. There is no stencil:
// the same coffee, milk and needle as free play remain in the cup at serving.
const flower=(()=>{
  const count=5,total=2*count+1,from=102,to=12,reach=from-to;
  const history=[];
  let i=0,f=0,held=false,full=false,miss=false,paused=false;
  let lastRaw=null,tip=null,side=0;
  const pin=()=>i>=count&&i<2*count;
  const heart=()=>i===2*count;
  const angle=()=>TAU*(i%count)/count-TAU/4;
  function at(r,w=0){
    const a=angle(),c=Math.cos(a),s=Math.sin(a);
    return {x:c*r-s*w,y:s*r+c*w};
  }
  function aim(){
    return pin()?at(from-f*reach,side):at(heart()?0:67);
  }
  const dist=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y);
  function text(){
    const n=(i%count)+1;
    tool=pin()?'pin':'pour';manualHeight=1.4;
    $('pour').disabled=true;
    $('undo').disabled=!history.length||held;
    $('pour').textContent=heart()?'点花心 · 最后一步':(pin()?'挑花瓣':'倒奶泡')+'  '+n+' / '+count;
    const primary=heart()?'按住中央金环，点出花心':pin()?'从金环向花心划一针':'按住金环，倒一团奶泡';
    note(full?(heart()?'松手，看看你的樱花':'这一笔好了，松手继续'):miss?'请从金环起笔':paused?'回到金环，接着画':primary);
    $('message').textContent=full?(i===count-1?'接下来用针尖拉出花瓣':i===2*count-1?'还差最后一滴奶泡':heart()?'每一瓣都来自你的奶纹':'已停手，松开后换到下一处'):
      pin()?'顺着虚线划到菱形 · 中途可松手':'白环走满会自动停奶 · 松手换下一处';
    progress((i+f)/total);
  }
  function reset(){
    history.length=0;i=f=side=0;held=full=paused=miss=false;
    tip=lastRaw=null;
    text();
  }
  function down(p){
    if(done||i>=total||full)return false;
    miss=dist(p,aim())>(pin()?30:29);paused=false;
    held=!miss;lastRaw=p;
    if(held){
      tip=aim();
      pos=tip;pourSpeed=0;
    }
    text();
    return held;
  }
  function checkpoint(){
    if(history.length&&history[history.length-1].i===i)return;
    history.push({i,state:flow.save()});
  }
  function undo(){
    if(!history.length||done||station!==4||kind!=='flower'||pointer!==null)return;
    const back=history.pop();
    i=back.i;f=side=pourSpeed=0;tip=lastRaw=null;
    held=full=paused=miss=false;
    samples.length=0;sound(false);
    flow.restore(back.state);
    text();shade();paint();chime(527,.13,.03);
  }
  function wet(dt){
    const center=aim();
    // The ring meters the dose. A slight offset of the hand still matters.
    const inside=dist(center,lastRaw)<=34;
    if(!inside)return false;
    const q={x:center.x+(lastRaw.x-center.x)*.22,y:center.y+(lastRaw.y-center.y)*.22};
    const limit=heart()?.16:.365;
    const span=Math.min((1-f)*limit,dt);
    checkpoint();
    flow.wetSegment(tip,q,span,.15,0,'pour');
    pos=tip=q;
    f=Math.min(1,f+span/limit);
    amount+=span*30;step=amount*1.9;
    return true;
  }
  function pull(q,dt){
    const a=angle(),c=Math.cos(a),s=Math.sin(a);
    const radial=q.x*c+q.y*s,offset=q.y*c-q.x*s;
    // Only the inward part of a drag can advance the guide, so a tablet's
    // coalesced events and a backtracking finger never cut a petal twice.
    if(Math.abs(offset)>32||radial>from-f*reach+33)return false;
    let nextF=sat((from-radial)/reach);
    if(radial<=to+8)nextF=1;
    if(nextF<=f+.0001)return true;
    const newSide=offset*.36;
    const end=at(from-nextF*reach,newSide);
    const length=dist(tip,end),parts=Math.ceil(length/12);
    const start=tip,speed=sat(length/(dt*390));
    checkpoint();
    for(let j=1;j<=parts;j++){
      const t=j/parts;
      const b=j===parts?end:{x:start.x+(end.x-start.x)*t,y:start.y+(end.y-start.y)*t};
      flow.wetSegment(tip,b,dt/parts,.15,speed,'pin');
      tip=b;
    }
    pos=tip;f=nextF;side=newSide;
    pourSpeed+=.45*(speed-pourSpeed);
    return true;
  }
  function frame(dt){
    if(held&&!full){
      let active=!paused;
      if(pin()){
        if(!samples.length)pourSpeed*=Math.exp(-dt*16);
        for(const q of samples){
          if(f>=1)break;
          lastRaw=q;
          if(!active&&dist(q,aim())>28)continue;
          active=pull(q,dt/samples.length);
        }
      }else{
        if(samples.length)lastRaw=samples[samples.length-1];
        active=wet(dt);
      }
      if(f>=.99999){
        f=1;full=true;paused=false;
        sound(false);chime([523,587,659,784,880][i%count]*(heart()?2:1),.24,.045);
        text();
      }else if(paused===active){
        paused=!active;sound(active);text();
      }
      if(!paused&&!full)pourSound();
      progress((i+f)/total);
    }
    samples.length=0;
    if(flow.tail>0){flow.transport(dt);shade()}
    paint();
  }
  function up(){
    held=false;paused=false;samples.length=0;
    if(full){
      full=miss=false;i++;f=side=0;
      if(i===total){
        sound(false);progress(1);serve();return;
      }
    }
    text();
  }
  function draw(){
    if(done||i===total)return;
    const q=full?tip:aim();
    ctx.save();ctx.translate(239,250);ctx.scale(R/C,R/C);
    ctx.lineJoin=ctx.lineCap='round';
    const gold=miss||paused?'#ffac75':'#ffda76';
    if(pin()&&!full){
      const end=at(to);
      ctx.beginPath();ctx.moveTo(q.x,q.y);ctx.lineTo(end.x,end.y);
      ctx.setLineDash([4.5,5.5]);ctx.strokeStyle='#451a0bba';ctx.lineWidth=4.8;ctx.stroke();
      ctx.strokeStyle='#fff7d9';ctx.lineWidth=2.2;ctx.stroke();ctx.setLineDash([]);
      ctx.save();ctx.translate(end.x,end.y);ctx.rotate(Math.PI/4);
      ctx.fillStyle='#ffdf81';ctx.fillRect(-5,-5,10,10);
      ctx.strokeStyle='#63350f';ctx.lineWidth=1.25;ctx.strokeRect(-5,-5,10,10);ctx.restore();
    }
    const r=full?12:pin()?11:19;
    ctx.translate(q.x,q.y);
    circle(ctx,0,0,r,full?'#572907cb':held&&!paused?'#3f160c18':'#35140980');
    ctx.lineWidth=4;ctx.strokeStyle='#3c1908ab';ctx.stroke();
    ctx.strokeStyle=gold;ctx.lineWidth=2.25;ctx.stroke();
    if(full){
      ctx.beginPath();ctx.moveTo(-5,0);ctx.lineTo(-1,4);ctx.lineTo(6,-4);
      ctx.lineWidth=2.6;ctx.strokeStyle='#fff8e1';ctx.stroke();
    }else if(!pin()){
      if(f>0){
        ctx.beginPath();ctx.arc(0,0,r+4,-TAU/4,TAU*(f-.25));
        ctx.lineWidth=3.3;ctx.strokeStyle='#fffdf3';ctx.stroke();
      }
      if(!held||paused){
        ctx.font='bold 17px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
        ctx.fillStyle='#fff8e1';ctx.fillText(heart()?'✦':String(i+1),0,.5);
      }
    }else circle(ctx,0,0,2.2,'#fff9de');
    ctx.restore();
  }
  return {reset,down,frame,up,draw,undo,
    get index(){return i},get fraction(){return f},
    get blocked(){return !held||full||paused},
    get canUndo(){return !held&&history.length>0}};
})();

