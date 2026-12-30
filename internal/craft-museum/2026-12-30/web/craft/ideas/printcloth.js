function mountCloth(host, photo) {
  'use strict';
  const doc = host.ownerDocument, win = doc.defaultView;
  const panel = doc.createElement('section');
  const root = panel.attachShadow({mode:'open'});
  root.innerHTML = `
    <style>
      :host{display:block;max-width:100%;color:#443122;font:14px/1.55 system-ui,"PingFang SC","Microsoft YaHei",sans-serif}
      *{box-sizing:border-box}
      .stage{max-width:100%;width:min(100%,max(285px,calc((100dvh - 285px)*1.18)));margin:auto}
      nav,footer,.control{display:flex;align-items:center;gap:8px}
      nav{margin-bottom:6px;justify-content:space-between}
      .step{flex:1;border-bottom:2px solid #e2d5c4;padding:6px 0;text-align:center;color:#846f5e;white-space:nowrap;font-size:13px}
      .step b{margin-right:5px;font:italic 16px Georgia,serif}
      .step.on{color:#123e67;border-color:#174d79;font-weight:650}
      .step.done{color:#6c5437;border-color:#ba9865}
      .message{display:flex;align-items:center;justify-content:space-between;gap:6px;min-height:34px}
      strong{font-size:14px;font-weight:620}
      output{font:600 13px/1.4 system-ui;color:#164a73;font-variant-numeric:tabular-nums}
      .surface{position:relative;border-radius:10px;overflow:hidden;background:#b98052;isolation:isolate}
      canvas{display:block;width:100%;height:auto;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;cursor:grab;outline-offset:-4px}
      canvas:active{cursor:grabbing}
      canvas:focus-visible,button:focus-visible{outline:3px solid #5aabdf}
      .meter{height:4px;background:#e5d9c7}
      .meter div{height:100%;background:#20547d;transform-origin:left;transform:scaleX(0)}
      .fact{font-size:13px;color:#62472f;line-height:1.5;min-height:20px;margin:9px 0 6px}
      footer{justify-content:space-between;flex-wrap:wrap;gap:3px}
      small{font-size:11px;color:#795e48;max-width:calc(100% - 137px)}
      button{font:inherit;font-size:13px;min-height:40px;padding:0 9px;cursor:pointer;border-radius:7px;background:transparent;color:#534336;display:inline-flex;align-items:center;justify-content:center;gap:4px;touch-action:manipulation;border:1px solid #d7c6af}
      button:hover{background-color:#f5ebdc}
      .reset{background:#194c73;color:#fffdf5;border:1px solid #194c73}
      .reset:hover{background:#123b60}
      .control{gap:5px}
      .volume{min-width:46px;padding-inline:6px}
      .volume:disabled{opacity:.55;cursor:default}
      svg{width:15px;height:15px}
      .volume[aria-pressed=true] .off,.volume[aria-pressed=false] .on{display:none}
      @media(max-height:640px){.stage{width:min(100%,max(278px,calc((100dvh - 230px)*1.18)))}.step{padding:2px 0}.fact{margin:4px 0}}
    </style>
    <div class="stage">
      <nav aria-label="印花工序">
        <span class="step"><b>01</b>刮浆</span><span class="step"><b>02</b>入染</span><span class="step"><b>03</b>显花</span>
      </nav>
      <div class="message"><strong role="status"></strong><output aria-live="off"></output></div>
      <div class="surface">
        <canvas width="1040" height="880" tabindex="0" aria-describedby="nts-help" aria-label="刮印花布操作区，拖动或按空格键逐列刮浆"></canvas>
        <div class="meter"><div></div></div>
      </div>
      <p class="fact" id="nts-help"></p>
      <footer>
        <small>工艺简化示意，晾晒已加速</small>
        <div class="control">
          <button type="button" class="volume" aria-label="切换音效" aria-pressed="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
              <path d="M3 9h4l5-4v14l-5-4H3z"/><path class="on" d="M16 8q4 4 0 8m3-11q7 7 0 14"/><path class="off" d="m16 9 6 6m0-6-6 6"/>
            </svg><span>开</span>
          </button>
          <button type="button" class="reset">重来</button>
        </div>
      </footer>
    </div>`;
  host.appendChild(panel);
  const $ = sel => root.querySelector(sel);
  const canvas = $('canvas'), ctx = canvas.getContext('2d');
  const status = $('strong'), fact = $('.fact'), output = $('output'), bar = $('.meter div');
  const volume = $('.volume'), reset = $('.reset'), steps = root.querySelectorAll('.step');
  const W=520,H=440,X=56,Y=32,A=408,B=376,D=2,TAU=2*Math.PI;
  const clamp = (t,lo=0,hi=1)=>Math.max(lo,Math.min(hi,t));
  const ease = a=>{const t=clamp(a);return t*t*(3-2*t)};
  const reduction = win.matchMedia && win.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let seed=471165;
  function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  function layer(w=A,h=B){
    const el=doc.createElement('canvas'); el.width=w*D;el.height=h*D;
    const g=el.getContext('2d');g.scale(D,D);return g;
  }
  const put=(g,img,x=0,y=0)=>g.drawImage(img.canvas,x,y,img.canvas.width/D,img.canvas.height/D);
  function grad(g,x,y,xx,yy,colors){
    const fill=g.createLinearGradient(x,y,xx,yy);
    colors.forEach((col,i)=>fill.addColorStop(i/(colors.length-1),col));return fill;
  }
  function ellipse(g,x,y,w,h,color,angle=0){
    g.beginPath();g.ellipse(x,y,w,h,angle,0,TAU);g.fillStyle=color;g.fill();
  }
  function line(g,x,y,xx,yy,w,color){
    g.strokeStyle=color;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(xx,yy);g.stroke();
  }
  function wood(g,x,y,w,h,colors){
    g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();
    g.fillStyle=grad(g,0,0,0,h,colors);g.fillRect(0,0,w,h);
    for(let i=0;i<h*2;i++){
      const yy=rnd()*h,dx=rnd()*w*1.6-w*.6;
      g.strokeStyle=rnd()<.5?'rgba(42,13,3,.10)':'rgba(255,236,180,.12)';
      g.lineWidth=.15+rnd()*1.2;g.beginPath();g.moveTo(dx,yy);
      g.bezierCurveTo(dx+w*.17,yy+rnd()*4,dx+w*.4,yy-4,dx+w*.6,yy+rnd()*5);g.stroke();
    }
    g.restore();
  }
  // Broken petal shapes leave bridges for a single cut stencil.
  function flowerPlate(){
    const g=layer();
    g.fillStyle='#fff';
    const dot=(x,y,r)=>ellipse(g,x,y,r,r,'#fff');
    function turn(x,y,angle,scale,fn){
      g.save();g.translate(x,y);g.rotate(angle);g.scale(scale,scale);fn();g.restore();
    }
    function petal(){
      g.scale(.74,1);
      g.beginPath();g.moveTo(-3,-11);
      g.bezierCurveTo(-8,-19,-18,-25,-15,-36);
      g.bezierCurveTo(-14,-42,-10,-44,-6,-42);
      g.bezierCurveTo(-5,-51,7,-52,8,-43);
      g.bezierCurveTo(17,-46,18,-34,13,-26);
      g.quadraticCurveTo(12,-22,5,-15);g.lineTo(8,-33);g.lineTo(1,-14);
      g.lineTo(-3,-34);g.closePath();g.fill();
    }
    function bloom(x,y,scale,angle){
      turn(x,y,angle,scale,()=>{
        for(let i=0;i<8;i++) turn(0,0,i*TAU/8,1,petal);
        dot(0,0,4);
        for(let i=0;i<8;i++) dot(8*Math.cos(i*TAU/8),8*Math.sin(i*TAU/8),1.7);
      });
    }
    function leaf(){
      g.beginPath();g.moveTo(0,0);
      g.bezierCurveTo(-12,-7,-15,-24,-9,-32);g.lineTo(-6,-25);
      g.quadraticCurveTo(-8,-41,3,-51);g.quadraticCurveTo(1,-47,10,-38);g.lineTo(5,-31);
      g.bezierCurveTo(19,-42,14,-8,3,-3);g.lineTo(2,-22);g.lineTo(8,-29);g.lineTo(1,-25);
      g.lineTo(0,-39);g.lineTo(-2,-19);g.lineTo(-8,-24);g.lineTo(-2,-14);g.closePath();g.fill();
    }
    function sew(x,y,endX,endY,n){
      for(let i=0;i<n;i++){
        const t=(i+.5)/n, px=x+(endX-x)*t, py=y+(endY-y)*t;
        const v=(endX===x);
        turn(px,py,v?Math.PI/2:0,1,()=>{
          dot(0,0,2);
          ellipse(g,7.4,0,4.8,1.85,'#fff',i%2?.5:-.5);
        });
      }
    }
    sew(20,17,A-20,17,24);sew(20,B-17,A-20,B-17,24);
    sew(17,20,17,B-20,22);sew(A-17,20,A-17,B-20,22);
    for(const sx of [-1,1]) for(const sy of [-1,1]){
      g.save();g.translate(A/2,B/2);g.scale(sx,sy);
      // Corner sprig, short runs of stem, and small five-petal blossoms.
      bloom(132,119,.64,-.2);
      for(const [x,y,a,k] of [[93,117,-1.06,.93],[121,80,-.63,.9],[136,82,.27,1.02],[149,85,.87,.72],
        [103,142,-1.53,1.14],[106,134,-.91,.56],[162,94,.32,.65],[155,132,2.5,.6]])
        turn(x,y,a,k,leaf);
      for(let i=0;i<8;i++)dot(57+i*6,115+Math.sin(i*.66)*4,1.6);
      for(let i=0;i<5;i++)dot(73+i*6,74+i*3.2,1.6);
      for(let i=0;i<8;i++)dot(93+Math.cos(i*.27)*13,33+Math.sin(i*.27)*13,1.7);
      g.restore();
    }
    g.save();g.translate(A/2,B/2);
    bloom(0,0,1.22,.03);
    for(let i=0;i<8;i++){
      turn(0,0,(i+.5)*TAU/8,1,()=>{
        turn(0,-52,0,.72,leaf);
        for(let j=0;j<4;j++)dot(17+j*2.8,-57-j*5,2.6-.23*j);
      });
    }
    for(let a=0;a<4;a++)turn(0,0,a*Math.PI/2,1,()=>{
      bloom(0,-115,.56,.24);
      turn(-27,-106,-.76,.73,leaf);turn(27,-106,.76,.73,leaf);
      dot(0,-152,3);dot(-12,-147,2.1);dot(12,-147,2.1);
      for(const dir of [-1,1])for(let n=0;n<5;n++)dot(dir*(41+n*6),-84+Math.cos(n*.7)*4,1.8);
    });
    g.restore();return g;
  }
  const motif=flowerPlate(), back=layer(W,H), woodcut=layer(), cotton=layer(), final=layer();
  const wet=layer(), dry=layer(), film=layer(), trace=layer(), remaining=layer();
  function mask(g,op='destination-in',dx=0,dy=0){
    g.save();g.globalCompositeOperation=op;put(g,motif,dx,dy);g.restore();
  }
  // One layer of woven cotton shared across unprinted, blue and reserved areas.
  function textile(g,palette){
    g.fillStyle=grad(g,0,0,A,B,palette);g.fillRect(0,0,A,B);
    for(let i=0;i<23;i++){
      const x=rnd()*A,y=rnd()*B,r=7+rnd()*24;
      g.fillStyle=grad(g,x,y,x+r,y+r*.24,['#00000000','#0c050414','#fff3cc0a','#ffffff00']);
      g.fillRect(0,0,A,B);
    }
    const im=g.getImageData(0,0,A*D,B*D),px=im.data;
    const row=Array.from({length:B*D},()=>rnd()*8-4),col=Array.from({length:A*D},()=>rnd()*7-3.5);
    for(let y=0,i=0;y<B*D;y++)for(let x=0;x<A*D;x++,i+=4){
      const weave=((x>>1)+(y>>1))%2 ? (x%2?-7:7):(y%2?7:-7);
      const noise=(rnd()+rnd()-1)*19+weave+row[y]+col[x];
      px[i]+=noise;px[i+1]+=noise;px[i+2]+=noise;
    }
    g.putImageData(im,0,0);
  }
  textile(cotton,['#fdf5e2','#ebe0c8','#fff8e6','#e3d2b6']);
  textile(final,['#102344','#134270','#192f55','#123c66','#071935']);
  const white=layer();put(white,cotton);mask(white);
  // Short, irregular flecks soften the cut edges, keeping thin bridges legible.
  white.save();white.globalCompositeOperation='source-atop';
  for(let i=0;i<4500;i++){
    const x=rnd()*A,y=rnd()*B;
    line(white,x,y,x+.6,y+rnd()*2,.25+rnd(),'#1429524b');
  }
  white.restore();put(final,white);
  wood(woodcut,0,0,A,B,['#aa6940','#8c502e','#a55c36','#6b351d']);
  for(let i=0;i<24000;i++){
    woodcut.fillStyle=rnd()>.65?'#e5b77d36':'#30100b2b';
    woodcut.fillRect(rnd()*A,rnd()*B,rnd()*1.5,.75);
  }
  mask(woodcut,'destination-out');
  woodcut.save();woodcut.globalCompositeOperation='source-atop';
  woodcut.globalAlpha=.25;put(woodcut,motif,-.4,1);woodcut.restore();
  for(const m of [wet,dry]){
    const fresh=m===wet;
    m.fillStyle=grad(m,0,0,A*.45,B,fresh?['#ffdfa2','#dca55f','#f7c378','#c28b4d']:['#ccb68e','#b89a70','#b6a383','#aa9271']);
    m.fillRect(0,0,A,B);
    for(let i=0;i<(fresh?12500:21000);i++){
      m.fillStyle=rnd()<.42?'rgba(75,47,19,.19)':'rgba(255,243,193,.28)';
      m.fillRect(rnd()*A,rnd()*B,rnd()*1.8,fresh?rnd()*4:1.3);
    }
    mask(m);m.save();m.globalCompositeOperation='source-atop';
    m.fillStyle='#fff6cf';m.fillRect(0,0,A,.5);m.restore();
  }
  function backdrop(img){
    wood(back,0,0,W,H,['#c89868','#dcb48a','#ae7850','#d2a678']);
    if(img){
      back.save();back.shadowColor='#382412ab';back.shadowBlur=26;back.shadowOffsetY=12;
      back.translate(-74,14);back.rotate(-.12);back.drawImage(img,-215,0,465,465);
      back.restore();
      back.save();back.translate(398,274);back.rotate(.29);back.shadowColor='#25170787';back.shadowBlur=15;
      back.drawImage(img,0,0,226,226);back.restore();
    }
    for(let i=0;i<3;i++)line(back,497+i*4,143+i*3,479+i*6,266,1,'#fff2d9ac');
    for(let i=0;i<27;i++){
      back.strokeStyle=i%2?'#ebd7b4':'#b7986f';back.lineWidth=.85;
      back.beginPath();back.ellipse(494+rnd()*3,108+Math.sin(i)*3,13+rnd()*3,33+rnd()*7,.18,0,TAU);back.stroke();
    }
    for(let i=0;i<8;i++)line(back,477+i*.27,106+i*1.5,510,113+i*1.5,2,'#4f6483');
    back.fillStyle=grad(back,0,0,W,H,['#f4d7921f','#ffffff00','#301c1755']);back.fillRect(0,0,W,H);
  }
  backdrop();

  const points=[];
  const pixels=motif.getImageData(0,0,A*D,B*D).data;
  for(let y=2;y<B;y+=4)for(let x=2;x<A;x+=4){
    if(pixels[((y*D*A*D+x*D)<<2)+3]>112) points.push({x,y,hit:false});
  }
  const listeners=[], bits=[];
  let enabled=!!(win.AudioContext||win.webkitAudioContext), audio=null, noise, filter, gain;
  function soundUI(){
    volume.setAttribute('aria-pressed',String(enabled));
    $('.volume span').textContent=enabled?'开':'关';
  }
  volume.disabled=!enabled;soundUI();
  function unlock(){
    if(!enabled)return;
    try{
      if(!audio){
        audio=new (win.AudioContext||win.webkitAudioContext)();
        const n=audio.sampleRate*2,b=audio.createBuffer(1,n,audio.sampleRate),data=b.getChannelData(0);
        for(let i=0;i<n;i++)data[i]=Math.random()*2-1;
        noise=audio.createBufferSource();noise.loop=true;noise.buffer=b;
        filter=audio.createBiquadFilter();filter.type='bandpass';filter.Q.value=.65;
        gain=audio.createGain();gain.gain.value=0;
        noise.connect(filter);filter.connect(gain);gain.connect(audio.destination);noise.start();
      }
      if(audio.state==='suspended')audio.resume().catch(()=>{});
    }catch(e){enabled=false;volume.disabled=true;soundUI()}
  }
  function rustle(level,hz=800){
    if(!gain)return;
    const t=audio.currentTime;
    filter.frequency.setTargetAtTime(hz,t,.022);
    gain.gain.cancelScheduledValues(t);
    gain.gain.setTargetAtTime(enabled?level:0,t,.022);
    if(level)gain.gain.setTargetAtTime(0,t+.045,.065);
  }
  function note(hz,end,loud=.04,dur=.22){
    if(!enabled||!audio||!gain)return;
    const osc=audio.createOscillator(),env=audio.createGain(),t=audio.currentTime;
    osc.type='sine';osc.frequency.setValueAtTime(hz,t);osc.frequency.exponentialRampToValueAtTime(end,t+dur);
    env.gain.setValueAtTime(.001,t);env.gain.linearRampToValueAtTime(loud,t+.014);
    env.gain.exponentialRampToValueAtTime(.0001,t+dur);
    osc.connect(env);env.connect(audio.destination);osc.start(t);osc.stop(t+dur+.02);
  }
  let stage='paste',time=0, age=0, down=false,pid=null,moved=false,count=0;
  let px=65,py=41,angle=0,lastMove=0,depth=0,dye=0,ready=false,cue=null,keyboard=false,keyColumn=0;
  let paused=false,frame=0,lastTick=0,dirty=true;
  const scraping=()=>stage==='paste'||stage==='scrape';
  const R=55,thres=.92;
  function percent(){
    const p=scraping()?count/(points.length*thres):stage==='dip'?dye:1;
    const n=clamp(Math.floor(p*100),0,100);
    if(output.textContent!==n+'%'){output.textContent=n+'%';bar.style.transform='scaleX('+n/100+')'}
  }
  function describe(){
    const index=stage==='paste'||stage==='lift'?0:stage==='scrape'||stage==='finish'?2:1;
    steps.forEach((el,i)=>{
      el.className='step'+(i===index?' on':i<index?' done':'');
      if(i===index)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current');
    });
    const copy={
      paste:[ready?'松手，揭开花版':count>points.length*.65?'继续刮过浅色的花纹':'在花版上来回推刮，涂满花纹','石灰和黄豆粉调成的防染浆，透过镂空花版留在白布上。'],
      lift:['揭开花版，晾干防染浆','浆干了，花纹才能在染缸里保留下来。'],
      dip:[ready?'松手提布，晾干后显花':down?'继续按住，让布浸透':'按住布面，让棉布沉入染缸','防染浆盖住的地方不沾蓝，露出的棉布渐渐着色。'],
      air:['提布晾干，等靛蓝显色','出缸后晾干，防染浆在布面结成一层薄壳。'],
      scrape:[ready?'松手，抖落最后的浆屑':count>points.length*.65?'把余下的黄褐色干浆刮净':'来回刮去干浆，露出白花','沿着花纹刮去干浆，就能看见底下棉布原来的白色。'],
      finish:['蓝地白花，印好了','一张镂空花版，留出团花和四角的枝叶。这种印染手艺也叫灰缬。']
    }[stage];
    if(status.textContent!==copy[0])status.textContent=copy[0];
    if(fact.textContent!==copy[1])fact.textContent=copy[1];
    canvas.setAttribute('aria-label',copy[0]+(scraping()?'，可按空格键逐列刮印':stage==='dip'?'，可长按空格键':''));
    reset.textContent=stage==='finish'?'再印一次':'重来';
    canvas.style.cursor=stage==='finish'?'default':down?'grabbing':'grab';
    percent();
  }
  function change(next){
    stage=next;age=0;down=false;keyboard=false;ready=false;cue=null;
    if(scraping()){
      count=0;keyColumn=0;px=65;py=40;angle=0;moved=false;lastMove=time;
      trace.clearRect(0,0,A,B);remaining.clearRect(0,0,A,B);
      if(stage==='scrape')put(remaining,dry);
      points.forEach(p=>{p.hit=false});
      dirty=true;
    }
    if(next==='lift'){note(225,114,.042,.28);rustle(.15,580)}
    if(next==='air'){note(197,312,.043,.44);rustle(.22,320)}
    if(next==='finish'){note(587,587,.044,.78);note(880,880,.021,1.03)}
    describe();
  }
  function spray(x,y,dryBits,n){
    if(reduction)return;
    for(let i=0;i<n&&bits.length<95;i++){
      bits.push({x,y,vx:(rnd()-.5)*115,vy:-(20+rnd()*93),t:0,length:.34+rnd()*.55,
          angle:rnd()*TAU,r:rnd()*1.6+.64,c:dryBits?(rnd()>.38?'#d8bf96':'#ae956b'):'#255071'});
    }
  }
  function stroke(x,y){
    const dx=x-px,dy=y-py,len=Math.hypot(dx,dy),prev=count;
    let a=angle;
    if(len>1.5){
      let target=Math.atan2(-dx,dy);
      if(target>Math.PI/2)target-=Math.PI;
      if(target<-Math.PI/2)target+=Math.PI;
      while(target-angle>Math.PI/2)target-=Math.PI;
      while(target-angle<-Math.PI/2)target+=Math.PI;
      a=angle+(target-angle)*Math.min(.8,len*.052);
    }
    const ink=stage==='paste'?trace:remaining;
    ink.save();ink.lineCap='round';ink.lineWidth=31;
    ink.globalCompositeOperation=stage==='paste'?'source-over':'destination-out';
    ink.strokeStyle='#fff';
    const splits=Math.ceil(len/9+Math.abs(a-angle)*6)+1;
    for(let i=1;i<=splits;i++){
      const t=i/splits,u=px+dx*t,v=py+dy*t,r=angle+(a-angle)*t;
      const cs=Math.cos(r),sn=Math.sin(r);
      ink.beginPath();ink.moveTo(u-R*cs,v-R*sn);ink.lineTo(u+R*cs,v+R*sn);ink.stroke();
      for(const p of points){
        if(p.hit||Math.abs(p.x-u)>71||Math.abs(p.y-v)>71)continue;
        const xx=(p.x-u)*cs+(p.y-v)*sn,yy=(p.y-v)*cs-(p.x-u)*sn;
        if(Math.max(0,Math.abs(xx)-R)**2+yy*yy<=224){
          count++;p.hit=true;
          if(stage==='scrape'&&rnd()>.8)spray(p.x,p.y,true,1);
        }
      }
    }
    ink.restore();dirty=true;moved=true;cue=null;
    const speed=clamp(len/Math.max(.013,time-lastMove)/690);
    if(len>0)rustle(.027+speed*.099,stage==='paste'?490+speed*480:1420+speed*1300);
    px=x;py=y;angle=a;lastMove=time;
    if(!ready&&count>=points.length*thres){
      ready=true;note(525,695,.033,.19);describe();
    }else if(prev<=points.length*.65&&count>points.length*.65)describe();
    percent();
  }
  function start(x,y){
    if(down||!(scraping()||stage==='dip'))return;
    unlock();down=true;describe();
    if(scraping()){
      px=x;py=y;angle=0;stroke(x,y);note(stage==='paste'?155:252,88,.026,.095);
    }else note(154,82,.042,.24);
  }
  function stop(){
    if(!down)return;
    down=false;keyboard=false;rustle(0);lastMove=time;
    if(ready){
      change(stage==='paste'?'lift':stage==='dip'?'air':'finish');
    }else describe();
  }
  function release(){
    if(pid!==null&&canvas.hasPointerCapture(pid))canvas.releasePointerCapture(pid);
    pid=null;stop();
  }
  function replay(){
    release();unlock();bits.length=0;dye=0;depth=0;change('paste');note(274,345,.021,.16);
    if(!frame){lastTick=0;frame=win.requestAnimationFrame(tick)}
  }
  function input(e){
    const r=canvas.getBoundingClientRect();
    return [clamp((e.clientX-r.left)*W/r.width-X,-8,A+8),clamp((e.clientY-r.top)*H/r.height-Y,-8,B+8)];
  }
  function on(obj,type,fn){
    obj.addEventListener(type,fn);listeners.push(()=>obj.removeEventListener(type,fn));
  }
  on(canvas,'pointerdown',e=>{
    if(down||pid!==null||e.button!==0||!(scraping()||stage==='dip'))return;
    e.preventDefault();pid=e.pointerId;canvas.setPointerCapture(pid);start(...input(e));
  });
  on(canvas,'pointermove',e=>{
    if(e.pointerId!==pid||!down||!scraping())return;
    e.preventDefault();stroke(...input(e));
  });
  on(canvas,'pointerup',e=>{
    if(e.pointerId!==pid)return;
    if(scraping()&&down)stroke(...input(e));release();
  });
  for(const name of ['pointercancel','lostpointercapture'])on(canvas,name,e=>{if(e.pointerId===pid)release()});
  on(canvas,'keydown',e=>{
    if(e.key!==' '&&e.key!=='Enter')return;
    e.preventDefault();if(e.repeat||down)return;
    if(scraping()){
      const x=51+keyColumn*102;keyColumn=(keyColumn+1)%4;
      start(x,10);stroke(x,B-10);stop();
    }else if(stage==='dip'){keyboard=true;start(A/2,B/2)}
    else if(stage==='finish')replay();
  });
  on(canvas,'keyup',e=>{if(keyboard&&(e.key===' '||e.key==='Enter')){e.preventDefault();stop()}});
  on(canvas,'blur',()=>{if(keyboard)stop()});on(win,'blur',release);
  on(reset,'click',replay);
  on(volume,'click',()=>{
    enabled=!enabled;soundUI();
    if(enabled){unlock();note(330,440,.025,.2)}else rustle(0);
  });

  const brush=layer(148,94), blade=layer(148,94);
  function buildTool(g,steel){
    g.save();g.translate(74,82);
    g.shadowColor='rgba(34,18,11,.61)';g.shadowBlur=15;g.shadowOffsetY=9;g.shadowOffsetX=6;
    g.beginPath();g.moveTo(-59,0);g.lineTo(-54,-29);g.lineTo(-26,-43);
    g.lineTo(-23,-64);g.quadraticCurveTo(0,-77,23,-64);g.lineTo(26,-43);g.lineTo(54,-29);
    g.lineTo(59,0);g.closePath();g.fillStyle='#59361d';g.fill();
    g.clip();g.shadowColor='transparent';
    wood(g,-61,-73,122,57,['#4b2919','#ab6735','#824322','#df9d57','#93502e','#532b19']);
    g.fillStyle=grad(g,-55,-28,56,-5,steel?['#544e42','#dfddd1','#948f80','#fffef5','#6c6e69','#c6bca7']:['#875331','#f1bb72','#c08141','#f1bc6c','#aa642e']);
    g.fillRect(-60,-22,120,23);
    line(g,-60,-22,60,-22,2.5,'#3f210db8');line(g,-60,-20,60,-20,.8,'#fff1ca97');
    line(g,-60,-2,60,-2,2.3,steel?'#f7fbf4':'#6b3921');
    for(let i=0;i<55;i++){
      const x=rnd()*120-60;line(g,x,-20,x+2,-1,.4,'#ffffff41');
    }
    for(const x of [-37,37]){
      ellipse(g,x,-29,4.5,4.4,'#3c2215');
      ellipse(g,x,-30,3.8,3.7,grad(g,x-3,-33,x+3,-27,['#fff9ca','#cc8c3f','#7f4a1c']));
      line(g,x-2,-29,x+2,-31,1,'#542f18');
    }
    g.restore();
    if(!steel)for(let i=0;i<50;i++){
      const x=16+rnd()*116,y=80+rnd()*3;
      ellipse(g,x,y,2+rnd()*6,1.3+rnd()*2.6,'#f3c486');
      ellipse(g,x-1,y-1,2.8,1.2,'#ffdfa0');
    }
  }
  buildTool(brush,false);buildTool(blade,true);
  function shadow(g,x,y,w,h){
    g.save();g.shadowColor='#28160ebe';g.shadowBlur=24;g.shadowOffsetX=7;g.shadowOffsetY=10;
    g.fillStyle='#7b5a39';g.fillRect(x,y,w,h);g.restore();
  }
  function fabric(g,tex){
    shadow(g,-3,-4,A+6,B+8);
    g.fillStyle=tex===cotton?'#d4ba96':'#0d294b';
    g.fillRect(-4,-5,A+8,B+10);
    for(let i=0;i<A;i+=1.2){
      const h=6+Math.sin(i*.51+Math.sin(i*24))*2+Math.sin(i*7.8)*1.3;
      const col=tex===cotton?'#f2e7d2':'#1d4468';
      line(g,i,-h,i+.8,1,.84,col);line(g,i,B-1,i+.51,B+h,1.1,col);
    }
    put(g,tex);
  }
  function raised(g,img,strength=.85){
    g.save();g.shadowColor='rgba(52,22,5,'+strength+')';g.shadowBlur=2;g.shadowOffsetX=1;g.shadowOffsetY=2;
    put(g,img);g.restore();
  }
  function work(g){
    g.save();g.translate(X,Y);
    if(stage==='paste'||stage==='lift'){
      fabric(g,cotton);
      if(dirty){
        film.clearRect(0,0,A,B);put(film,wet);
        film.save();film.globalCompositeOperation='destination-in';put(film,trace);film.restore();dirty=false;
      }
      const t=stage==='lift'?ease(age/1.28):0;
      if(t>0)raised(g,wet,.52);
      g.save();g.globalAlpha=clamp(1-t*1.4);
      g.translate(-t*48,-t*350);g.rotate(-t*.16);
      g.shadowColor='#3a1a0ab3';g.shadowBlur=2+t*17;g.shadowOffsetY=2+5*t;g.shadowOffsetX=1+t*3;
      put(g,woodcut);g.restore();
      if(stage==='paste')raised(g,film,.36);
      else if(age>1.18){
        g.save();g.globalAlpha=clamp((age-1.18)*1.6);
        put(g,dry);g.restore();
      }
    }else{
      fabric(g,final);
      if(stage==='scrape')raised(g,remaining,.94);
      if(stage==='finish'){
        g.save();g.globalAlpha=clamp(1-age*1.9);put(g,remaining);g.restore();
        if(!reduction){
          const t=ease(age/2),x=t*700-180;
          g.fillStyle=grad(g,x,10,x+215,-65,['#fff5dc00','#ecfaff38','#fff5dc00']);g.fillRect(0,0,A,B);
        }
      }
    }
    if(scraping()){
      if(cue&&!down){
        const wave=reduction?.5:.5+.5*Math.sin(time*4);
        g.save();g.beginPath();g.arc(cue.x,cue.y,13+5*wave,0,TAU);
        g.lineWidth=2.25;g.strokeStyle='#fcda85';g.shadowColor='#481b04';g.shadowBlur=5;g.stroke();g.restore();
      }
      if(down||!moved||time-lastMove<.47){
        g.save();g.translate(px,py+(down||reduction?0:2.2*Math.sin(time*2.7)));
        g.rotate(angle);
        if(!down&&moved)g.globalAlpha=clamp(1-(time-lastMove)*2.2);
        if(!down&&!moved&&!reduction){
          g.save();g.globalAlpha=.7+.25*Math.sin(time*3);
          g.shadowColor='#191609';g.shadowBlur=3;
          const pos=15+(time*24)%46;
          line(g,-8,pos,0,pos+8,3,'#fff7dc');line(g,0,pos+8,8,pos,3,'#fff7dc');g.restore();
        }
        put(g,stage==='paste'?brush:blade,-74,-82);g.restore();
      }
    }
    g.restore();
  }
  const vat=layer(W,H);
  ellipse(vat,260,315,265,122,'#2f1b12');
  ellipse(vat,260,293,261,113,grad(vat,0,180,0,403,['#4d2819','#c29560','#82603f']));
  ellipse(vat,260,289,251,101,grad(vat,0,160,0,364,['#211b1b','#492a1d','#051d32']));
  ellipse(vat,260,302,248,89,grad(vat,0,218,0,365,['#0c2843','#1d5a78','#03192e']));
  function bath(g){
    const lifting=stage==='air', exit=lifting?ease((age-.76)/1.10):0;
    const d=lifting?1-ease(age/1.12):depth;
    const scale=.70+exit*.3, y=Y+224*d;
    g.save();g.globalAlpha=1-exit;put(g,vat);g.restore();
    g.save();g.translate(W/2-A*scale/2,y);g.scale(scale,scale);
    fabric(g,dye>.65?final:cotton);
    if(dye<=.65){
      g.save();g.globalAlpha=clamp(dye*1.6);put(g,final);g.restore();
    }
    const wetLimit=clamp((252-y)/scale,0,B);
    if(wetLimit<B){
      g.save();g.beginPath();g.rect(0,wetLimit,A,B-wetLimit);g.clip();
      put(g,final);g.fillStyle='#1532416b';g.fillRect(0,0,A,B);g.restore();
    }
    raised(g,dry,.38);
    g.save();g.globalAlpha=(1-exit)*clamp(dye*1.1);
    g.fillStyle=grad(g,0,10,A,170,['#14365222','#14445467','#13374f88','#0e303a33']);g.fillRect(0,0,A,B);
    g.restore();g.restore();
    g.save();g.globalAlpha=1-exit;
    // Near side of dye bath occludes the immersed fabric.
    g.beginPath();g.moveTo(13,303);g.bezierCurveTo(27,236,95,260,155,250);
    for(let i=156;i<=383;i+=3)g.lineTo(i,251+Math.sin(i*.088+time*3)*2+Math.sin(i*.21-time*2));
    g.bezierCurveTo(425,259,500,246,507,302);g.lineTo(539,453);g.lineTo(-19,453);g.closePath();
    g.fillStyle=grad(g,0,245,0,405,['#246584','#0d3655','#0d293f','#031126']);g.fill();
    g.save();g.clip();
    g.save();
    g.beginPath();g.ellipse(260,298,250,85,0,0,TAU);g.clip();
    for(let h=0;h<B;h+=9){
      const yy=y+scale*h;
      if(yy>386)break;
      if(yy<239)continue;
      const wobble=Math.cos(time*3.6+h*.06)*3.4;
      g.globalAlpha=.24*clamp(1-(yy-248)/131)*(1-exit);
      g.drawImage(final.canvas,0,h*D,A*D,18,W/2-A*scale/2+wobble,yy,A*scale,scale*9+.7);
    }
    g.restore();
    if(d>.46)for(let n=0;n<27;n++){
      const z=(time*(.41+(n%5)*.035)+n*.16)%1;
      const x=121+(n*51)%276+Math.sin(n+time*7)*3;
      const yy=247+(1-z)*83;
      ellipse(g,x,yy,1.2+(n%5)*.5,1+(n%5)*.4,'#79c8e14a');
      ellipse(g,x-.3,yy-1,.84,.54,'#bbe6f591');
    }
    for(let i=0;i<80;i++){
      const xx=28+((i*93.24)%460)+4*Math.sin(i+time),yy=252+(i*39%123)+2*Math.cos(time*1.4+i);
      const len=6+17*Math.cos(i*2.4)**2;
      g.beginPath();g.moveTo(xx,yy);g.quadraticCurveTo(xx+len/2,yy+4,xx+len,yy);
      g.lineWidth=.9+Math.cos(i*.7)**2*1.4;g.strokeStyle=i%3?'#72a8c035':'#0419305a';g.stroke();
    }
    for(let i=0;i<4;i++){
      const phase=(time*.51+i*.25)%1;
      g.beginPath();g.ellipse(260,252,151+phase*85,6+phase*46,0,0,Math.PI);
      g.strokeStyle='rgba(150,211,221,'+(1-phase)*(.17+d*.51)+')';g.lineWidth=1.4;g.stroke();
    }
    for(let j=0;j<40;j++){
      const x=102+(j*47.5)%320,y0=253+Math.sin(j*8.7+time*4)*3+Math.cos(j*3.7)**2*11;
      ellipse(g,x,y0,.8+(j%4),.5+(j%3)*.5,'#bfe9e372');
    }
    g.restore();
    g.beginPath();g.moveTo(0,303);g.bezierCurveTo(33,407,483,417,520,303);
    g.lineTo(W,H);g.lineTo(0,H);g.closePath();g.fillStyle=grad(g,0,320,0,440,['#422818','#794124','#ad754b','#53341e']);g.fill();
    g.lineWidth=9;g.strokeStyle='#452817';g.stroke();
    for(let i=0;i<2;i++){
      g.beginPath();g.moveTo(0,302+i*16);g.bezierCurveTo(33,406+i*16,483,416+i*16,520,302+i*16);
      g.strokeStyle=i?'#3f2116':'#dcad76';g.lineWidth=i?4:3;g.stroke();
    }
    for(let i=1;i<14;i++){
      const x=i*37.1,y0=315+88*Math.sin(Math.PI*x/520);
      line(g,x,y0,x+(260-x)*.06,440,2,'#351d13ba');
    }
    if(!down&&!lifting&&d<.2){
      const x=260,y0=153,k=reduction?0:(time*.7)%1;
      ellipse(g,x,y0,22,22,'#12436ec4');g.beginPath();g.arc(x,y0,24+k*14,0,TAU);
      g.strokeStyle='rgba(255,255,255,'+(1-k)+')';g.lineWidth=2.4;g.stroke();
      line(g,x,y0-10,x,y0+10,3,'#fff6dd');line(g,x-8,y0+2,x,y0+10,3,'#fff6dd');line(g,x+8,y0+2,x,y0+10,3,'#fff6dd');
    }
    g.restore();
  }
  function paint(){
    const g=ctx;g.save();g.scale(D,D);put(g,back);
    if(stage==='dip'||stage==='air')bath(g);else work(g);
    for(const p of bits){
      g.save();g.globalAlpha=clamp(2-2*p.t/p.length);g.translate(X+p.x,Y+p.y);
      g.rotate(p.angle+p.t*7);g.fillStyle='#40210f80';g.fillRect(0,3,p.r*1.7,p.r);
      g.fillStyle=p.c;g.fillRect(-p.r,-1,p.r*1.7,p.r);g.restore();
    }
    g.restore();
  }
  function tick(now){
    if(paused)return;
    const dt=lastTick?clamp((now-lastTick)/1000,0,.07):0;lastTick=now;age+=dt;time+=dt;
    if(stage==='lift'&&age>1.94)change('dip');
    else if(stage==='dip'){
      depth=clamp(depth+(down?1:-1.35)*dt);
      if(down&&!ready){
        if(depth>.60)dye=clamp(dye+dt/2.68);
        if(rnd()<dt*5)note(134+rnd()*108,310,.014,.18);
        rustle(.085+depth*.044,290+Math.sin(time*7)*90);percent();
        if(dye===1){
          ready=true;note(395,523,.042,.31);describe();
        }
      }
    }else if(stage==='air'){
      if(age<.65&&rnd()<.55)spray(rnd()*250+73,211,false,1);
      if(age>2.04)change('scrape');
    }else if(scraping()&&!down&&moved&&!cue&&time-lastMove>1.25){
      cue=points.find(p=>!p.hit);
    }
    for(let i=bits.length-1;i>=0;i--){
      const b=bits[i];b.t+=dt;b.vy+=324*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;
      if(b.t>=b.length)bits.splice(i,1);
    }
    paint();frame=stage==='finish'&&age>2.2?0:win.requestAnimationFrame(tick);
  }
  change('paste');paint();
  let imageRef=null;
  if(typeof photo==='string'&&/^data:image\//i.test(photo)){
    imageRef=new win.Image();
    imageRef.onload=()=>{if(!paused){backdrop(imageRef);paint()}};
    imageRef.src=photo;
  }
  frame=win.requestAnimationFrame(tick);
  return function unmountCloth(){
    if(paused)return;
    paused=true;win.cancelAnimationFrame(frame);
    listeners.forEach(off=>off());listeners.length=0;
    if(pid!==null&&canvas.hasPointerCapture(pid))canvas.releasePointerCapture(pid);
    if(imageRef)imageRef.onload=null;
    if(noise)try{noise.stop()}catch(e){}
    if(audio&&audio.state!=='closed')audio.close().catch(()=>{});
    for(const g of [motif,back,woodcut,cotton,final,wet,dry,film,trace,remaining,white,brush,blade,vat,ctx]){
      g.canvas.width=g.canvas.height=1;
    }
    panel.remove();
  };
}
