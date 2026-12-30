function mountBell(host,photo) {
  // 位置用原图的 506 × 506 坐标。术语参考湖北省文化和旅游厅《曾侯乙编钟》。
  const doc=host.ownerDocument,win=doc.defaultView,root=doc.createElement('div');
  root.className='cz-bell-demo';
  root.innerHTML=`
  <style>
    .cz-bell-demo{--tea:#522e1d;--rust:#87412a;--cream:#fff8e8;--rim:#cda87a;--front:#ffc975;--side:#a8ebd4;
      width:100%;max-width:620px;margin:0 auto;color:var(--tea);font:inherit;line-height:1.5;letter-spacing:normal;isolation:isolate;container-type:inline-size}
    .cz-bell-demo *{box-sizing:border-box}
    .cz-bell-demo button{appearance:none;-webkit-appearance:none;position:relative;display:flex;align-items:center;justify-content:center;
      width:auto;height:auto;padding:0;border:0;margin:0;background:none;box-shadow:none;text-shadow:none;
      font:inherit;font-size:15px;font-weight:650;color:inherit;letter-spacing:.01em;line-height:1.3;white-space:nowrap;cursor:pointer;
      user-select:none;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
    .cz-bell-demo button:focus-visible{outline:3px solid #aa5629;outline-offset:3px}
    .cz-bell-demo .cb-photo{position:relative;width:100%;aspect-ratio:1.47;overflow:hidden;border-radius:13px;background:#291b11;isolation:isolate}
    .cz-bell-demo .cb-plane{position:absolute;top:50%;left:0;width:100%;aspect-ratio:1;transform:translateY(-54.5%)}
    .cz-bell-demo .cb-plane img,.cz-bell-demo .cb-plane canvas{position:absolute;inset:0;display:block;width:100%;height:100%;object-fit:fill;
      pointer-events:none;user-select:none;border:0;border-radius:0;max-width:none}
    .cz-bell-demo .cb-plane:after{position:absolute;content:"";inset:0;pointer-events:none;
      background:linear-gradient(90deg,#1c100940,transparent 32%,transparent 65%,#170b0745)}
    .cz-bell-demo .cb-point{position:absolute;top:66.8%;transform:translateY(-50%);height:54px;min-height:48px;z-index:2;gap:0;
      border-radius:9px;font-size:16px;outline-color:#fff4bf;--glint:var(--front)}
    .cz-bell-demo .cb-point:focus-visible{outline-color:var(--cream)}
    .cz-bell-demo .cb-front{left:5%;right:calc(52.2% - 15px)}
    .cz-bell-demo .cb-side{left:calc(69.2% - 15px);right:4%;--glint:var(--side)}
    .cz-bell-demo .cb-point b{display:block;flex:none;border:1px solid var(--glint);border-radius:6px;background:#211508df;
      color:var(--glint);font-weight:650;line-height:1.1;padding:7px 9px}
    .cz-bell-demo .cb-point i{height:1px;flex:1;background:var(--glint);box-shadow:0 1px 2px #311807}
    .cz-bell-demo .cb-dot{position:relative;flex:none;width:30px;height:30px;border-radius:50%;border:1.5px solid var(--glint);
      background:#21160665;box-shadow:inset 0 0 0 3px #35210aaa,0 0 0 3px #271a0944,0 0 12px #35241680}
    .cz-bell-demo .cb-dot:after{position:absolute;content:"";inset:7px;border-radius:50%;background:var(--glint);box-shadow:0 0 12px var(--glint)}
    .cz-bell-demo .cb-side .cb-dot:after{inset:8px;border-radius:2px;transform:rotate(45deg)}
    .cz-bell-demo .cb-point[data-ring] .cb-dot{background:#fff2d6;box-shadow:0 0 22px var(--glint)}
    .cz-bell-demo .cb-point[data-ring] b{background:var(--glint);color:#382312}
    .cz-bell-demo .cb-score{position:relative;display:flex;justify-content:space-between;align-items:center;max-width:348px;margin:16px auto 0;
      padding:0 4%;list-style:none;font-size:16px;line-height:1;isolation:isolate}
    .cz-bell-demo .cb-score:before{content:"";position:absolute;z-index:-1;left:8%;right:8%;height:1px;background:#ac875780}
    .cz-bell-demo .cb-score li{display:grid;place-items:center;position:relative;flex:none;padding:0;margin:0;list-style:none;
      width:35px;height:35px;border-radius:50%;color:#794024;background:#ffefcf;border:1px solid #b78546;font-weight:700}
    .cz-bell-demo .cb-score li[data-part="1"]{color:#245444;background:#ddebdf;border-color:#6b9181}
    .cz-bell-demo .cb-score li[data-current]{outline-offset:2px;outline:2px solid #914821}
    .cz-bell-demo .cb-score li[data-hit]{background:#8a452a;border-color:#8a452a;color:#fff7df}
    .cz-bell-demo .cb-score li[data-hit][data-part="1"]{background:#356754;border-color:#356754;color:#fffdf5}
    .cz-bell-demo .cb-status,.cz-bell-demo .cb-info,.cz-bell-demo .cb-audio{display:block;margin:0;padding:0;text-align:center;letter-spacing:normal}
    .cz-bell-demo .cb-status{font-size:15px;line-height:1.45;margin:12px 0 11px;font-weight:600;color:#583324}
    .cz-bell-demo .cb-actions{display:flex;gap:8px;max-width:407px;margin:0 auto;justify-content:center}
    .cz-bell-demo .cb-actions button{border-radius:9px;border:1px solid #b6966d;min-height:45px;min-width:0;flex:1;
      color:#67391f;background:#fffcf091;gap:6px;font-size:15px}
    .cz-bell-demo .cb-actions button:first-child{background:#783b24;color:#fff7df;border-color:#783b24;flex:1.17}
    .cz-bell-demo .cb-actions button:disabled{opacity:.53;cursor:default}
    .cz-bell-demo .cb-actions button:active:not(:disabled){box-shadow:inset 0 2px 7px #3817054f}
    .cz-bell-demo .cb-actions [data-play]:before{content:"";border-top:6px solid transparent;border-bottom:6px solid transparent;border-left:9px solid}
    .cz-bell-demo .cb-actions [data-playing]:before{content:"";width:10px;height:10px;border:0;background:currentColor;border-radius:1px}
    .cz-bell-demo .cb-info{margin-top:12px;color:#705340;font-size:13px;line-height:1.65;text-wrap:balance}
    .cz-bell-demo .cb-audio{margin-top:6px;color:#7b3421;font-size:13px}
    .cz-bell-demo .cb-audio:empty{display:none}
    @container (max-width:340px){
      .cz-bell-demo .cb-point{font-size:14px}
      .cz-bell-demo .cb-point b{padding:6px 7px}
      .cz-bell-demo .cb-status{font-size:14px}
      .cz-bell-demo .cb-actions button{font-size:14px;gap:4px}
      .cz-bell-demo .cb-score{padding:0 3%;margin-top:13px}
      .cz-bell-demo .cb-score li{width:32px;height:32px}
    }
    @container (min-width:500px){
      .cz-bell-demo .cb-photo{aspect-ratio:1.68}
      .cz-bell-demo .cb-point{font-size:17px}
      .cz-bell-demo .cb-score li{width:39px;height:39px}
    }
  </style>
  <div class="cb-photo">
    <div class="cb-plane">
      <img alt="中央这口青铜钟的鼓部标出了正面与侧面两个敲击区" draggable="false">
      <canvas width="1012" height="1012" aria-hidden="true"></canvas>
      <button type="button" class="cb-point cb-front" aria-label="敲鼓部正面"><b>正面</b><i></i><span class="cb-dot"></span></button>
      <button type="button" class="cb-point cb-side" aria-label="敲鼓部侧面"><span class="cb-dot"></span><i></i><b>侧面</b></button>
    </div>
  </div>
  <ol class="cb-score" aria-label="五音短句"></ol>
  <p class="cb-status" role="status" aria-live="polite"></p>
  <div class="cb-actions">
    <button type="button" data-play>听示范</button>
    <button type="button" disabled>听回放</button>
    <button type="button">换一段</button>
  </div>
  <p class="cb-audio" role="status"></p>
  <p class="cb-info">钟身像两片瓦相扣，鼓部正面和侧面各发一音。<br>合成音非出土文物实录，不推定具体音高。</p>`;
  host.append(root);
  const one=selector=>root.querySelector(selector);
  one('img').src=photo;
  const pads=[...root.querySelectorAll('.cb-point')],score=one('.cb-score');
  const [listen,again,next]=root.querySelectorAll('.cb-actions button');
  const status=one('.cb-status'),audioInfo=one('.cb-audio');
  const drawing=one('canvas').getContext('2d'),soft=win.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  drawing.scale(2,2);
  const patterns=[
    [[0,1,0,0,1],[0,.65,1.3,1.63,2.31]],
    [[1,0,1,1,0],[0,.45,1.25,1.65,2.43]],
    [[0,0,1,0,1],[0,.35,1,1.67,2.34]],
    [[1,1,0,1,0],[0,.63,.97,1.62,2.46]]
  ];
  const label=['正面','侧面'],dots=[[242,338],[350,338]];
  let ac=null,output=null,body=null,noise=null,disposed=false,raf=0;
  let which=0,record=[],take=null,playing=null,events=[],voices=[],ripples=[],hitAt=[-10,-10];
  const now=()=>win.performance.now()/1000;
  const tune=()=>patterns[which][0];

  function openAudio() {
    if(disposed)return false;
    try{
      if(!ac){
        const Audio=win.AudioContext||win.webkitAudioContext;
        if(!Audio)throw Error();
        ac=new Audio({latencyHint:'interactive'});
        output=ac.createDynamicsCompressor();
        output.threshold.value=-14;output.knee.value=8;output.ratio.value=5;
        output.attack.value=.002;output.release.value=.16;output.connect(ac.destination);
        body=ac.createGain();body.gain.value=.79;body.connect(output);
        // 弱的早期反射给余音留出空间，不使用录音或外接音源。
        for(const [time,level] of [[.037,.094],[.069,.047]]){
          const delay=ac.createDelay(.12),attenuate=ac.createGain(),lp=ac.createBiquadFilter();
          delay.delayTime.value=time;attenuate.gain.value=level;lp.frequency.value=2150;
          body.connect(delay);delay.connect(lp);lp.connect(attenuate);attenuate.connect(output)
        }
        noise=ac.createBuffer(1,Math.round(ac.sampleRate*.026),ac.sampleRate);
        const v=noise.getChannelData(0);
        let last=0;
        for(let j=0;j<v.length;j++){
          last=.67*last+.33*(Math.random()*2-1);v[j]=last*Math.exp(-j*6.2/v.length)
        }
      }
      if(ac.state!=='running')ac.resume().then(()=>{
        if(!disposed&&ac.state==='running')audioInfo.textContent=''
      }).catch(()=>{if(!disposed)audioInfo.textContent='声音尚未开启，可先看亮点跟敲。'});
      return true
    }catch{
      audioInfo.textContent='当前浏览器无法发声，可先看亮点跟敲。';
      return false
    }
  }
  function silence() {
    if(ac){
      const t=ac.currentTime;
      for(const v of voices){
        if(v.end<t)continue;
        v.mix.gain.cancelScheduledValues(t);v.mix.gain.setTargetAtTime(.00001,t,.009);
        for(const osc of v.sources)try{osc.stop(t+.045)}catch{}
      }
    }
    voices=[]
  }
  // 两个位置激励同一组非整数倍分音，权重和衰减速度不同。数值仅为本练习的听觉设计。
  const partials=[
    [255,1,.105,2.8],[256.3,.19,.029,2.04],[335,.095,1,2.55],[336.8,.021,.18,2.1],
    [495.7,.25,.10,1.36],[638.3,.15,.30,1.20],[824.6,.135,.18,1.04],
    [1156,.116,.125,.73],[1324.8,.043,.103,.63],[1753,.055,.081,.47],
    [2328,.029,.074,.31],[3088,.023,.044,.18],[4120,.012,.022,.11]
  ];
  function sound(side,at) {
    if(!ac||!body||!noise)return;
    voices=voices.filter(v=>v.end>ac.currentTime);
    if(voices.length>=9){
      const old=voices.shift();old.mix.gain.setTargetAtTime(.00001,ac.currentTime,.013)
    }
    const mix=ac.createGain(),sources=[];
    mix.gain.value=.182;mix.connect(body);
    const click=ac.createBufferSource(),g=ac.createGain();
    click.buffer=noise;g.gain.value=side?.77:.54;click.connect(g);g.connect(mix);click.start(at);sources.push(click);
    for(const p of partials){
      const tone=ac.createOscillator(),gain=ac.createGain(),amp=p[side+1];
      const start=at+(p[0]<500?.0015:0),attack=p[0]<500?.006:.0018;
      tone.frequency.value=p[0];
      gain.gain.setValueAtTime(0,start);
      gain.gain.linearRampToValueAtTime(amp,start+attack);
      gain.gain.exponentialRampToValueAtTime(amp*.001,start+p[3]);
      tone.connect(gain);gain.connect(mix);tone.start(start);tone.stop(start+p[3]+.008);sources.push(tone)
    }
    voices.push({mix,sources,end:at+2.85})
  }
  function show(position=-1){
    [...score.children].forEach((el,j)=>{
      const current=playing?j===position:j===record.length;
      el.toggleAttribute('data-current',current);
      el.toggleAttribute('data-hit',playing?j<position:j<record.length);
      el.setAttribute('aria-current',current?'step':'false')
    });
    listen.toggleAttribute('data-playing',playing==='model');
    again.toggleAttribute('data-playing',playing==='self');
    listen.textContent=playing==='model'?'停止':'听示范';
    again.textContent=playing==='self'?'停止':'听回放';
    again.disabled=!take;
  }
  function clearPlaying(){
    if(playing){silence();playing=null}
    events=[];ripples=[];hitAt=[-10,-10];
    for(const pad of pads)pad.removeAttribute('data-ring');
    drawing.clearRect(0,0,506,506)
  }
  function reset(){
    clearPlaying();silence();record=[];take=null;score.replaceChildren();
    for(let i of tune()){
      const item=doc.createElement('li');item.textContent=label[i][0];item.dataset.part=String(i);
      item.setAttribute('aria-label',label[i]);score.appendChild(item)
    }
    show();status.textContent='试敲两个亮点，再跟着短谱敲一遍。'
  }
  function pulse(side){
    const t=now();
    hitAt[side]=t;pads[side].setAttribute('data-ring','');
    ripples.push({t,side});if(ripples.length>8)ripples.shift();
    if(!raf)raf=win.requestAnimationFrame(frame)
  }
  function paint(t) {
    drawing.clearRect(0,0,506,506);
    pads.forEach((el,i)=>{if(t-hitAt[i]>.225)el.removeAttribute('data-ring')});
    ripples=ripples.filter(p=>t-p.t<(soft?.25:1.65));
    if(soft||!ripples.length)return;
    const c=drawing;c.save();
    // 原图钟口弧线。波纹仅落在中央这一口钟的铜面。
    c.beginPath();c.moveTo(164,167);c.quadraticCurveTo(264,132,343,167);
    c.lineTo(373,414);c.bezierCurveTo(362,356,216,404,143,445);c.closePath();c.clip();
    for(const p of ripples){
      const [x,y]=dots[p.side],age=t-p.t;
      const col=p.side?'165,255,222':'255,211,120';
      c.save();c.translate(x,y);c.scale(p.side?.68:1,.92);
      const g=c.createRadialGradient(0,0,0,0,0,84);
      g.addColorStop(0,'rgba('+col+','+.58*Math.exp(-3.7*age)+')');
      g.addColorStop(1,'rgba('+col+',0)');c.fillStyle=g;c.fillRect(-84,-84,168,168);
      for(let j=0;j<4;j++){
        const a=age-j*.105;if(a<0)break;
        const gain=Math.exp(-3*a)*(.86-j*.12);
        c.strokeStyle='rgba('+col+','+gain+')';c.lineWidth=1.3+1.35*gain;
        c.beginPath();c.arc(0,0,13+(p.side?175:145)*a,0,Math.PI*2);c.stroke()
      }
      c.restore()
    }
    c.restore()
  }
  function frame(){
    if(disposed)return;
    const t=now();raf=0;
    if(playing){
      const at=t;
      while(events.length&&events[0].at<=at){
        const e=events.shift();
        if(e.end){
          const demo=playing==='model';playing=null;show();
          status.textContent=demo?'轮到你了，先敲'+label[tune()[0]]+'。':'再敲第一音，或换一段试试。'
        }else{
          pulse(e.side);show(e.j)
        }
      }
    }
    paint(t);
    if(!raf&&(playing||ripples.length))raf=win.requestAnimationFrame(frame)
  }
  function play(kind){
    const same=playing===kind;
    clearPlaying();silence();
    if(same){show();status.textContent='已停止，点亮点可继续敲。';return}
    const notes=tune();
    if(kind==='model')record=[];
    const times=kind==='model'?patterns[which][1]:take;
    playing=kind;
    const audio=openAudio(),soundStart=audio?ac.currentTime+.07:0,start=now()+.07;
    for(let j=0;j<notes.length;j++){
      const when=start+times[j];
      if(audio)sound(notes[j],soundStart+times[j]);
      events.push({at:when,j,side:notes[j]})
    }
    events.push({at:start+times[times.length-1]+.56,end:true});
    status.textContent=kind==='model'?'听示范，看正面和侧面怎样交替。':'正在回放你敲出的节奏。';
    show();if(!raf)raf=win.requestAnimationFrame(frame)
  }
  function strike(k){
    if(playing)clearPlaying();
    if(record.length===tune().length)record=[];
    if(openAudio())sound(k,ac.currentTime+.003);
    pulse(k);
    const whichNote=record.length;
    if(k!==tune()[whichNote]){
      status.textContent='第 '+(whichNote+1)+' 音敲'+label[tune()[whichNote]]+'，再试一下。'
    }else{
      record.push(now());
      const j=record.length;
      if(j===tune().length)take=record.map(p=>p-record[0]);
      status.textContent=j===tune().length?'五音敲对了！听回放，比较两次节奏。':
        '已敲 '+j+' / '+tune().length+'，下一音敲'+label[tune()[j]]+'。'
    }
    show()
  }
  const off=[];
  function on(el,type,handler){el.addEventListener(type,handler);off.push(()=>el.removeEventListener(type,handler))}
  pads.forEach((el,i)=>{
    on(el,'pointerdown',e=>{
      if(e.button!==0)return;
      strike(i)
    });
    on(el,'click',e=>{if(!win.PointerEvent||e.detail===0)strike(i)})
  });
  on(listen,'click',()=>play('model'));
  on(again,'click',()=>play('self'));
  on(next,'click',()=>{which=(which+1)%patterns.length;reset()});
  function hide(){
    if(doc.hidden&&!disposed){
      clearPlaying();silence();record=[];show();
      status.textContent='已停下，点亮点可继续敲。'
    }
  }
  on(doc,'visibilitychange',hide);
  reset();
  return function disposeBell(){
    if(disposed)return;disposed=true;
    off.splice(0).forEach(remove=>remove());
    if(raf)win.cancelAnimationFrame(raf);
    clearPlaying();silence();
    if(ac){try{output?.disconnect();body?.disconnect();ac.close().catch(()=>{})}catch{}}
    root.remove();
  };
}

