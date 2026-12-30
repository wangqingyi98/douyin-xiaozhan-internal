function mountType(host,photo) {
  // A short, modern left-to-right proof. Both the type order and each glyph
  // are reflected on the block. The same relief raster is transferred to paper.
  const owner=host.ownerDocument,view=owner.defaultView
  const outer=owner.createElement('div')
  host.appendChild(outer)
  const ui=outer.attachShadow({mode:'open'})
  ui.innerHTML=`<style>
    :host{display:block;color:#472a20;font:15px/1.5 "Songti SC","SimSun",serif;--ox:#8a3927;--gold:#b88750;color-scheme:light}
    *,*::before,*::after{box-sizing:border-box}
    button{font:inherit;cursor:pointer;border:0;touch-action:manipulation;color:inherit;margin:0;appearance:none;-webkit-tap-highlight-color:transparent}
    .panel{max-width:620px;margin:0 auto}
    .top,.row,.actions,.old{display:flex;align-items:center;gap:8px}
    .top{justify-content:space-between;flex-wrap:wrap;row-gap:3px;border-bottom:1px solid #b08d6040;padding-bottom:6px}
    .stage{font-weight:700;font-size:clamp(16px,4.5vw,20px);color:#743324;white-space:nowrap}
    .draft{display:flex;align-items:center;gap:5px;font-size:12px;color:#77503a;white-space:nowrap}
    .draft strong{color:#3c251b;font-weight:700;font-size:clamp(18px,5vw,23px);letter-spacing:.1em}
    .cue{margin:7px 0 9px;min-height:2.85em;font:500 clamp(14px,3.65vw,16px)/1.47 "Microsoft YaHei","PingFang SC",sans-serif;color:#543322}
    .scene{position:relative;aspect-ratio:600/388;isolation:isolate;width:100%;border-radius:10px;overflow:hidden;box-shadow:0 4px 9px #5826072c;line-height:0;user-select:none}
    canvas{width:100%;height:auto;display:block}
    .hot{position:absolute;background:none;border-radius:7px;touch-action:manipulation}
    .hot:hover,.hot:focus-visible{outline:3px solid #ffd785;outline-offset:-4px;background:#fff3ae12}
    .hot:disabled{outline:none;cursor:default;background:none}
    button:focus-visible{outline:2px solid #983323;outline-offset:3px}
    .actions{margin:12px 0 3px;justify-content:space-between}
    .action{min-height:44px;padding:8px 11px;font:600 14px/1.2 "Microsoft YaHei","PingFang SC",sans-serif;box-shadow:0 2px 0 #6e48241c;border:1px solid #bc996d91;border-radius:8px;background:#fff6e5;color:#673e2c;white-space:nowrap}
    .action:active{transform:translateY(1px)}
    .action:disabled{opacity:.47;cursor:default}
    .main{flex:1;background:linear-gradient(#a04b34,#813421);border:1px solid #763122;color:#fff5df}
    .aux{flex:0 0 auto}
    .sound{min-width:42px;display:flex;align-items:center;justify-content:center;padding:6px}
    .small{margin:9px 1px 0;color:#79523b;font:12px/1.56 "Microsoft YaHei","PingFang SC",sans-serif}
    .proofs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;margin-top:7px}
    figure{margin:0;min-width:0}
    .mini{border:1px solid #b897655c;border-radius:4px;overflow:hidden;background:#fff7e4;box-shadow:0 2px 3px #6a421e17}
    figcaption{font:12px/1.4 "Microsoft YaHei","PingFang SC",sans-serif;color:#785037;margin:4px 1px}
    .at{font:600 13px/1.3 "Microsoft YaHei","PingFang SC",sans-serif;color:var(--ox)}
    .old{justify-content:space-between;padding:10px 0 0}
    [hidden]{display:none!important}
    .sr{position:absolute;clip-path:inset(100%);width:1px;height:1px;overflow:hidden}
    @media(prefers-reduced-motion:reduce){.action:active{transform:none}}
  </style>
  <section class="panel" aria-label="四字短笺印刷原理体验">
    <div class="top"><span class="stage"></span><span class="draft">样稿<strong></strong></span></div>
    <p class="cue" aria-live="polite" aria-atomic="true"></p>
    <div class="scene"><canvas aria-hidden="true"></canvas><div class="pads"></div></div>
    <span class="sr" role="status"></span>
    <div class="actions">
      <button type="button" class="action aux"></button>
      <button type="button" class="action main"></button>
      <button type="button" class="action sound" aria-label="关闭原声模拟" title="切换模拟音效"></button>
    </div>
    <div class="archive" hidden><div class="old"><span class="at">留样对照</span><span class="small" style="margin:0">本次最近两印</span></div><div class="proofs"></div></div>
    <p class="small">瑞安木活字印刷原理简化示意 · 练习笺采用现代横排常用字。实作还需制字、排版固定和校印等工序。</p>
  </section>`
  const get=q=>ui.querySelector(q)
  const scene=get('.scene'),screen=get('canvas'),main=get('.main'),aux=get('.aux'),sound=get('.sound')
  screen.width=1200;screen.height=776
  const c=screen.getContext('2d')
  c.scale(2,2);c.lineCap='round';c.lineJoin='round'
  const {PI,sin,cos,abs,floor,max,min,round}=Math
  const font='"Songti SC","STSong","SimSun","Noto Serif CJK SC",serif'
  const clamp=(v,a=0,b=1)=>max(a,min(v,b)),ease=v=>1-(1-clamp(v))**3
  const phrases=['江河湖海','春江花月','山清水秀','明月松间']
  const racks=['湖泉海江清河','月草江春风花','秀山江清水青','松晴明月山间']
  const S=['拣字排版','给字面上墨','刷印纸背','揭纸看印','核对印样']
  const stamp=['一','二','三','四','五']
  const ink='#3e2219',paper='#f5e4be',gold='#efbc6a'
  const reduced=view.matchMedia&&view.matchMedia('(prefers-reduced-motion: reduce)').matches
  function surface(w,h){let p=owner.createElement('canvas');p.width=w;p.height=h;return p}
  function rng(seed){let n=seed>>>0;return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296)}
  function rect(x,y,w,h,r,f,border,z=1){
    c.beginPath()
    if(r){
      c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()
    }else c.rect(x,y,w,h)
    if(f){c.fillStyle=f;c.fill()}
    if(border){c.strokeStyle=border;c.lineWidth=z;c.stroke()}
  }
  function grad(y,h,...colors){
    const g=c.createLinearGradient(0,y,0,y+h)
    colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col))
    return g
  }
  function stroke(x,y,X,Y,color,z=1){
    c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=color;c.lineWidth=z;c.stroke()
  }
  function label(word,x,y,size,f,weight=700){
    c.font=weight+' '+size+'px '+font;c.textAlign='center';c.textBaseline='middle';c.fillStyle=f;c.fillText(word,x,y)
  }
  function dot(x,y,r,col){
    c.beginPath();c.arc(x,y,r,0,2*PI);c.fillStyle=col;c.fill()
  }
  const back=new view.Image()
  const grain=surface(720,460)
  {
    const g=grain.getContext('2d'),r=rng(33679)
    for(let i=0;i<1400;i++){
      const x=r()*720,y=r()*460,w=r()*201+16,h=3*r()
      g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+w*.24,y+h,x+w*.65,y-h,x+w,y+1)
      g.strokeStyle=i%2?'#210e1450':'#ffce8643';g.lineWidth=.3+r()*1.6;g.stroke()
    }
    for(let i=0;i<18000;i++){
      g.fillStyle=i%2?'#fff2c331':'#2509103b'
      g.fillRect(r()*720,r()*460,1+r(),r())
    }
  }
  const fibers=surface(940,300)
  {
    const g=fibers.getContext('2d'),r=rng(1128)
    for(let i=0;i<9000;i++){
      const x=r()*940,y=r()*300
      g.beginPath();g.moveTo(x,y);g.lineTo(x+8*r()-3,y+(r()-.5)*3)
      g.strokeStyle=i%2?'#b3783023':'#fffdef78';g.lineWidth=.2+r();g.stroke()
    }
  }
  let index=0,stage=0,target,rack,slots=[],focus=0,marks=[],transfer=[],travel=null,direction=1
  let lastX=null,brush=null,progress=0,busy=false,pointer=null,frame=0,closed=false,errorText=''
  let history=[],muted=false,audio=null
  const sprites=new Map()
  function initAudio(){
    if(muted||closed)return
    try{
      const AC=view.AudioContext||view.webkitAudioContext
      if(!audio&&AC)audio=new AC()
      if(audio&&audio.state==='suspended')audio.resume().catch(()=>{})
    }catch{}
  }
  function noise(type){
    if(!audio||muted||closed)return
    try{
      const now=audio.currentTime,rate=audio.sampleRate
      const len=type==='tap'?.104:type==='peel'?.38:.088
      const buf=audio.createBuffer(1,floor(rate*len),rate),a=buf.getChannelData(0)
      let v=0,f=type==='tap'?261+focus*37:110
      for(let i=0;i<a.length;i++){
        let t=i/rate,k=i/a.length
        const r=Math.random()*2-1;v=.73*v+.27*r
        a[i]=type==='tap'?(.16*sin(t*PI*2*f)+.12*sin(t*PI*f*4.47)+.12*r)*Math.exp(-57*t)
          :(type==='peel'?.24*(r-v)*(.35+.65*sin(t*62)**2):v*.46)*sin(k*PI)**2
      }
      const n=audio.createBufferSource();n.buffer=buf;n.connect(audio.destination);n.start()
      n.onended=()=>{try{n.disconnect()}catch{}}
    }catch{}
  }
  function glyph(ch){
    if(sprites.has(ch))return sprites.get(ch)
    const plane=surface(220,220),g=plane.getContext('2d')
    // One raised, horizontally reversed impression. Do not reverse glyphs twice.
    g.translate(110,110);g.scale(-1,1)
    g.font='700 191px '+font;g.textAlign='center';g.textBaseline='middle'
    g.fillStyle='#fff';g.fillText(ch,0,8,210)
    const face=(color,worn)=>{
      let s=surface(220,220),u=s.getContext('2d')
      u.drawImage(plane,0,0);u.globalCompositeOperation='source-in';u.fillStyle=color;u.fillRect(0,0,220,220)
      if(worn){
        const r=rng(ch.charCodeAt(0))
        u.globalCompositeOperation='destination-out'
        for(let i=0;i<5500;i++){
          u.fillStyle=i%7?'rgba(0,0,0,.17)':'rgba(0,0,0,.64)'
          u.fillRect(r()*220,r()*220,.4+r()*1.86,.6+r()*1.76)
        }
      }
      return s
    }
    const a={wood:face('#d89c5f',true),dark:face('#1f0c09'),light:face('#ffe2ac'),wet:face('#1f1916',true)}
    sprites.set(ch,a);return a
  }
  function track(x,y,w,h,seed){
    c.save();rect(x,y,w,h,3);c.clip()
    c.globalAlpha=.81;c.drawImage(grain,-seed%4*100+x-4,y-39,630,295);c.restore()
  }
  function block(ch,x,y,w,on,slot=-1,used=false){
    const g=glyph(ch),h=w*.5,k=w/100
    c.save();c.translate(x,y);c.scale(k,k)
    if(used)c.globalAlpha=.27
    rect(-49,-44,102,105,7,'#190805a1')
    rect(-49,-50,98,105,6,grad(-51,108,'#a66635','#723b22','#462319'),'#271009',2)
    rect(-49,-51,98,97,5,grad(-51,97,'#cd8b4e','#96532a','#67331a','#9c5125'),'#da9456',1.4)
    track(-48,-50,96,95,ch.charCodeAt(0))
    rect(-44,-46,88,86,3,grad(-48,88,'#3b1c0e','#723820','#492315'),'#f4b67784',1.7)
    track(-43,-44,86,83,ch.charCodeAt(0)+1)
    c.drawImage(g.dark,-42,-42,88,90)
    c.drawImage(g.dark,-44,-44,88,88)
    c.drawImage(g.light,-45,-49,88,88)
    c.drawImage(g.wood,-44,-47,88,88)
    if(on||slot>=0){
      c.save()
      if(!on){
        c.beginPath()
        for(let j=0;j<12;j++)if(marks[slot*12+j])c.rect(-55+j*9.2,-51,10,99)
        c.clip()
      }
      c.drawImage(g.wet,-44,-47,88,88)
      c.restore()
    }
    c.restore()
  }
  function bench(){
    rect(0,0,600,388,0,'#4d281a')
    if(back.complete&&back.naturalWidth)c.drawImage(back,0,-115,600,600)
    rect(0,0,600,388,0,grad(0,388,'#1b0a0770','#3b180bb0','#18080674'))
    c.save();c.globalAlpha=.44;c.drawImage(grain,0,0,600,388);c.restore()
  }
  const pointX=i=>117+122*i,rackX=i=>65+94*i
  function forme(y,selecting=false){
    c.save();c.translate(0,y)
    rect(27,-81,550,174,11,'#180b07a1')
    rect(24,-87,552,169,9,grad(-88,174,'#c17b42','#7f4324','#643319','#a45a2b'),'#230f0b',3)
    rect(25,-84,550,159,8,null,'#ffc98a86',2)
    c.save();c.globalAlpha=.62;c.drawImage(grain,26,-82,548,152);c.restore()
    rect(45,-68,510,133,4,grad(-68,133,'#1f1009','#53311e','#281109'),'#e7ac6b',2)
    for(let i=0;i<4;i++){
      const x=pointX(i),active=selecting&&focus===i
      rect(x-56,-60,112,118,3,active?'#58371f':'#24140e',active?gold:'#71452a',active?3:1.2)
      if(active){rect(x-52,-56,104,110,3,null,'#ffda9560',1.7);dot(x,40,3.8,gold)}
      if(slots[i]&&(!travel||travel.to!==i))block(slots[i],x,-2,105,stage>1,stage===1?i:-1)
      else if(!slots[i]&&selecting)label(4-i,x,-3,38,active?'#ffd485':'#986843')
      if(i<3){
        rect(x+58,-65,6,125,1,'#b98248','#deae72',1)
        stroke(x+61,-57,x+61,50,'#6b3b21',.9)
      }
    }
    for(let x of [35,564])for(let h of [-74,68]){
      dot(x,h,5,'#3c1d11');dot(x-.8,h-1.3,3.8,'#d0a367');stroke(x-2,h+1,x+1,h-2,'#644327',1.4)
    }
    c.restore()
  }
  function inventory(){
    rect(14,226,572,140,10,'#221008','#be8657',2)
    rect(19,230,562,130,8,grad(230,130,'#562c19','#875433','#2a120b'))
    for(let i=0;i<6;i++){
      let x=rackX(i)
      rect(x-43,240,86,108,5,'#21120e','#a66b3e',1.5)
      if(!slots.includes(rack[i]))block(rack[i],x,293,76,false)
      else{
        const p=4-slots.indexOf(rack[i]);label('已排',x,281,22,'#b6885c');label(p,x,311,22,'#b6885c')
      }
    }
  }
  function coat(y,kind){
    // Each column remembers the brush contact. The imprint is taken from
    // the raised type face in situ, including any misplaced piece.
    c.save()
    if(kind==='back'){
      c.globalAlpha=.115
    }else if(kind==='pressed'){
      c.globalAlpha=.29;c.beginPath()
      for(let i=0;i<48;i++)if(transfer[i])c.rect(56+i*488/48,y-78,12,159)
      c.clip()
    }
    for(let i=0;i<4;i++){
      const x=pointX(i),ch=slots[i]
      if(!ch)continue
      c.drawImage(glyph(ch).wet,x-46.2,y-51.35,92.4,92.4)
    }
    c.restore()
  }
  function paperSheet(y,p=0,final=false){
    c.save()
    const r=cos(PI*p),flip=p>.5,k=sin(PI*p)
    c.translate(300,y-k*28);c.scale((abs(r)<.027?.027:r),1+.054*k);c.translate(-300,-y)
    rect(38+10*k,y-64+14*k,534,150,2,'#170a0a77')
    rect(33,y-75,534,150,2,grad(y-75,150,'#fdf5df','#f1dbaf','#fff0cd'),'#bc945d',1.5)
    c.drawImage(fibers,33,y-75,534,150)
    rect(45,y-65,510,130,1,null,'#9b462f7a',1.5)
    if(flip)coat(y,'front')
    else{coat(y,'back');coat(y,'pressed')}
    if(k>.015)rect(33,y-75,534,150,1,'rgba(76,38,17,'+(.28*k)+')')
    if(!flip&&stage===3){
      c.beginPath()
      if(direction>0){c.moveTo(532,y+75);c.lineTo(566,y+40);c.lineTo(532,y+40)}
      else{c.moveTo(68,y+75);c.lineTo(34,y+40);c.lineTo(68,y+40)}
      c.closePath();c.fillStyle='#d9b67d';c.fill()
    }
    c.restore()
    if(final){
      const proof=[...slots].reverse()
      for(let j=0;j<4;j++)if(target[j]!==proof[j]){
        c.save();c.translate(pointX(j),y-2);c.rotate(-.07-.016*j)
        c.beginPath();c.ellipse(0,0,53,55,0,.1,2*PI+.1)
        c.strokeStyle='#ac3627d9';c.lineWidth=3.8;c.stroke()
        c.beginPath();c.ellipse(-1.4,1.5,55,53,0,.4,4.9);c.lineWidth=1.3;c.stroke();c.restore()
      }
    }
  }
  function tool(){
    const printing=stage===2
    const x=brush==null?109:clamp(brush,28,572)
    c.save();c.translate(x,186)
    rect(-23,-52,78,145,8,'#35160e4f')
    const bristle=grad(-66,132,...(printing?['#956133','#e3bb79','#b68045','#7e4426']:['#241910','#4c3526','#261c1c','#180f0b']))
    rect(-33,-66,66,132,printing?24:6,bristle,'#452116',1.5)
    for(let j=0;j<28;j++){
      let y=-57+4.1*j,z=printing?25+7*sin(j*.12):33
      stroke(-z,y,z,y+.5,j%2?'#ffdfac3d':'#28110f69',1.5)
    }
    rect(-17,-69,34,138,8,grad(-65,130,'#ffcb7a','#a56436','#7a4020','#a26838'),'#563018',2.1)
    if(!printing){
      rect(-14,-25,149,46,9,grad(-25,46,'#d9914d','#884522','#4b2017'),'#391b12',2)
      rect(-13,-23,22,42,2,'#bc945c','#f2c585',2)
      stroke(17,-16,125,-16,'#e3ae6785',1.6)
    }else{
      for(let j of [-1,1])rect(-23,j*43-6,46,12,3,'#735337','#ffda96',1.4)
    }
    c.restore()
  }
  function draw(){
    if(closed)return
    bench()
    if(stage===0){
      forme(112,true);inventory()
      if(travel){
        const k=ease((performance.now()-travel.start)/168)
        block(travel.ch,travel.x+(pointX(travel.to)-travel.x)*k,293-182*k-42*sin(PI*k),76+29*k,false)
      }
    }else if(stage<4){
      forme(188)
      if(stage>=2)paperSheet(188,stage===3?progress:0)
      if(stage===1||stage===2)tool()
      if(stage===1||stage===2){
        const a=stage===1?marks:transfer
        for(let i=0;i<48;i++)rect(60+10*i,318,8,7,2,a[i]?'#ffd584':'#c99e6a45')
        label(stage===1?'墨刷 · 横扫字面':'棕刷 · 刷过纸背',300,54,27,'#ffe2a6')
        label(round(a.filter(Boolean).length/48*100)+'%',300,354,24,'#ffdfad')
      }else{
        label('墨在纸下，揭起来看看',300,49,25,'#ffe2a6')
        if(progress<.25){
          stroke(489,308,178,308,gold,3)
          stroke(177,308,198,299,gold,3);stroke(177,308,198,317,gold,3)
        }
      }
    }else{
      c.save();c.translate(300,82);c.scale(.73,.73);c.translate(-300,0);forme(0);c.restore()
      paperSheet(244,1,true)
      label(errorText?'朱圈处与样稿不同':'反字上版，正字成印',300,353,25,'#ffebc8')
    }
  }
  function cancelMotion(){
    if(frame)view.cancelAnimationFrame(frame)
    frame=0;travel=null;busy=false
  }
  function run(duration,step,end){
    cancelMotion();busy=true;main.disabled=aux.disabled=true
    const start=performance.now()
    function tick(ts){
      if(closed)return
      let k=reduced?1:clamp((ts-start)/duration)
      step(k);draw()
      if(k<1){frame=view.requestAnimationFrame(tick);return}
      frame=0;busy=false;end()
    }
    frame=view.requestAnimationFrame(tick)
  }
  function clickWood(i){
    if(stage||busy||focus<0||slots.includes(rack[i]))return
    initAudio()
    const to=focus,ch=rack[i]
    slots[to]=ch
    focus=slots.lastIndexOf('')
    const k={start:performance.now(),x:rackX(i),to,ch}
    noise('tap');travel=k
    run(170,()=>{travel=k},()=>{
      travel=null;update()
    })
  }
  function releaseWood(i){
    if(stage||busy)return
    initAudio()
    if(slots[i])slots[i]=''
    focus=i
    noise('tap');update()
  }
  function strokeAcross(x0,x1,animate=false){
    const list=stage===1?marks:transfer
    const from=clamp(min(x0,x1)-27,56,544),to=clamp(max(x0,x1)+27,56,544)
    const prior=list.filter(Boolean).length
    for(let j=0;j<48;j++){
      let middle=56+(j+.5)*488/48
      if(middle>=from&&middle<=to)list[j]=true
    }
    const count=list.filter(Boolean).length
    brush=x1
    if(floor(count/7)!==floor(prior/7))noise('brush')
    if(!animate&&count===48)finishStroke()
  }
  function finishStroke(){
    dropPointer()
    brush=null
    if(stage===1){
      noise('peel');stage=2
    }else if(stage===2){
      noise('tap');stage=3
    }
    update()
  }
  function lift(){
    dropPointer();noise('peel')
    const from=progress
    run(620*(1-from),k=>{progress=from+(1-from)*(.5-.5*cos(k*PI))},()=>{
      progress=1;stage=4
      const word=slots.slice().reverse().join('')
      const mistakes=Array.from(word,(ch,i)=>ch!==target[i]?i+1:null).filter(Boolean)
      errorText=mistakes.length?'第 '+mistakes.join('、')+' 字和样稿不同。':''
      history.unshift({word,target,mistakes})
      history=history.slice(0,2)
      archive()
      update()
    })
  }
  function archive(){
    const area=get('.proofs')
    area.replaceChildren()
    get('.archive').hidden=!history.length
    history.forEach(({word,target:sample,mistakes},k)=>{
      const figure=owner.createElement('figure'),mini=surface(536,152),g=mini.getContext('2d')
      mini.className='mini'
      mini.setAttribute('role','img')
      mini.setAttribute('aria-label','印样 '+word+(mistakes.length?'，与样稿不同':'，与样稿一致'))
      g.fillStyle='#f8e8c8';g.fillRect(0,0,536,152)
      g.drawImage(fibers,0,0,536,152)
      g.strokeStyle='#a2694f';g.lineWidth=2;g.strokeRect(9,10,518,132)
      Array.from(word).forEach((ch,i)=>{
        g.save();g.translate(85+122*i,76);g.scale(-1,1)
        g.drawImage(glyph(ch).wet,-46.2,-51.35,92.4,92.4)
        if(mistakes.includes(i+1)){
          g.beginPath();g.ellipse(0,0,56,59,.04,0,2*PI);g.lineWidth=4;g.strokeStyle='#a02d22';g.stroke()
        }
        g.restore()
      })
      const caption=owner.createElement('figcaption')
      caption.textContent=(k?'上次':'本次')+' · 稿「'+sample+'」'
      figure.append(mini,caption);area.appendChild(figure)
    })
  }
  function pads(){
    const box=get('.pads')
    if(!stage&&!box.children.length){
      function add(x,y,w,h,fn,i){
        const a=owner.createElement('button');a.type='button';a.className='hot'
        a.style.cssText='left:'+x/6+'%;top:'+y/3.88+'%;width:'+w/6+'%;height:'+h/3.88+'%'
        a.onclick=()=>fn(i);box.appendChild(a)
      }
      for(let i=0;i<4;i++)add(pointX(i)-57,48,114,127,releaseWood,i)
      for(let i=0;i<6;i++)add(rackX(i)-46,233,92,120,clickWood,i)
    }
    if(stage){box.replaceChildren();return}
    for(let i=0;i<10;i++){
      const a=box.children[i]
      const name=i<4?(slots[i]?'退回第'+(4-i)+'字 '+slots[i]:'选择第'+(4-i)+'个空位'):'拣取反字 '+rack[i-4]
      a.setAttribute('aria-label',name)
      a.disabled=i>=4&&(focus<0||slots.includes(rack[i-4]))
    }
  }
  function update(){
    const remaining=slots.filter(x=>!x).length
    get('.stage').textContent=stamp[stage]+' · '+S[stage]
    get('.draft strong').textContent=target
    const text=[
      remaining===0?'凸起的笔画叫阳文，字形左右反写。点框内的字可退回。':
      remaining===4?'照样稿点取下排反字，从右向左入框。留意三点水在哪一边。':
      '下一字入亮格。点框内的字可退回，也可点空格换位置。',
      '横扫版框，让墨刷碰到每个凸起的笔画。刷满后会自动铺纸。',
      '纸的正面贴着木字。横扫纸背，让墨色均匀转印到纸上。',
      '从纸角向另一边横拖，翻到印字面。猜猜纸上最左边是哪个字？',
      errorText?errorText+'点「回版换字」，退回朱圈对应的字再试。':'字序和样稿一致。上面的反字由右向左排，纸上从左向右读。'
    ]
    if(!stage&&remaining===4&&!target.includes('江'))text[0]='照样稿点取下排反字，从右向左入框。注意字面左右相反。'
    get('.cue').textContent=text[stage]
    get('.sr').textContent=!stage?'版框从右到左 '+slots.slice().reverse().map(q=>q||'空').join('，'):stage===4?'印出 '+slots.slice().reverse().join(''):''
    aux.textContent=stage===0?(remaining===4?'换一笺':'退回全部'):'回版换字'
    main.textContent=[remaining?'还差 '+remaining+' 字':'合版上墨','刷一遍墨','刷印纸背','揭开纸张',errorText?'再印一张':'换一笺'][stage]
    main.disabled=busy||stage===0&&remaining!==0
    aux.disabled=busy
    scene.style.touchAction=stage>0&&stage<4?'pan-y':'auto'
    scene.style.cursor=stage>0&&stage<4?'grab':'default'
    pads();draw()
  }
  function restart(next=false,keep=false){
    cancelMotion();dropPointer()
    if(next)index=(index+1)%phrases.length
    target=phrases[index];rack=Array.from(racks[index])
    if(!keep)slots=Array(4).fill('')
    focus=slots.lastIndexOf('');marks=Array(48).fill(false);transfer=Array(48).fill(false)
    stage=0;brush=null;progress=0;errorText='';update()
  }
  function dropPointer(){
    if(pointer!==null){
      try{scene.releasePointerCapture(pointer)}catch{}
    }
    pointer=null;lastX=null
  }
  function pointerX(e){
    const r=scene.getBoundingClientRect()
    return (e.clientX-r.left)*600/max(1,r.width)
  }
  function down(e){
    if(!stage||stage>=4||busy||pointer!==null||e.button!==0)return
    initAudio();pointer=e.pointerId;lastX=pointerX(e)
    try{scene.setPointerCapture(pointer)}catch{}
    if(stage===3)direction=lastX>=300?1:-1
    else strokeAcross(lastX,lastX)
    draw()
  }
  function move(e){
    if(pointer!==e.pointerId||busy)return
    const x=pointerX(e)
    if(stage===3){
      progress=clamp((lastX-x)*direction/410)
      if(progress>=.98)lift()
    }else if(stage===1||stage===2){
      const old=lastX;lastX=x;strokeAcross(old,x)
    }
    draw()
  }
  function up(e){
    if(pointer!==e.pointerId||busy)return
    dropPointer()
    if(stage===3&&progress>.24){lift();return}
    progress=0;draw()
  }
  function cancel(e){
    if(pointer!==e.pointerId)return
    dropPointer();progress=0;draw()
  }
  function next(){
    if(busy)return
    initAudio();dropPointer()
    if(stage===0&&slots.every(Boolean)){stage=1;noise('tap');update();return}
    if(stage===1||stage===2){
      const from=stage===1?30:570,to=600-from
      let prev=from
      run(700,k=>{
        let x=from+(to-from)*(.5-.5*cos(PI*k))
        strokeAcross(prev,x,true);prev=x
      },finishStroke)
    }else if(stage===3)lift()
    else if(stage===4){
      if(errorText){stage=1;marks.fill(false);transfer.fill(false);progress=0;brush=null;update()}
      else restart(true)
    }
  }
  function soundButton(){
    const txt=muted?'打开模拟音效':'关闭模拟音效'
    sound.setAttribute('aria-label',txt);sound.title=txt
    sound.innerHTML='<svg viewBox="0 0 24 24" height="20" width="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3Z"/>'+(muted?'<path d="m16 9 5 6m0-6-5 6"/>':'<path d="M16 9q3 3 0 6M19 6q6 6 0 12"/>')+'</svg>'
  }
  sound.onclick=()=>{muted=!muted;soundButton();if(!muted){initAudio();noise('tap')}}
  aux.onclick=()=>{if(!busy){initAudio();noise('tap');restart(!stage&&slots.every(q=>!q),stage!==0)}}
  main.onclick=next
  scene.addEventListener('pointerdown',down)
  scene.addEventListener('pointermove',move)
  scene.addEventListener('pointerup',up)
  scene.addEventListener('pointercancel',cancel)
  scene.addEventListener('lostpointercapture',cancel)
  soundButton();restart()
  back.onload=draw
  if(typeof photo==='string'&&photo.startsWith('data:image/'))back.src=photo
  return function clean(){
    if(closed)return
    closed=true;dropPointer();cancelMotion()
    scene.removeEventListener('pointerdown',down);scene.removeEventListener('pointermove',move)
    scene.removeEventListener('pointerup',up);scene.removeEventListener('pointercancel',cancel)
    scene.removeEventListener('lostpointercapture',cancel)
    main.onclick=aux.onclick=sound.onclick=null;back.onload=null
    if(audio){try{audio.close().catch(()=>{})}catch{}}
    sprites.clear();history=[];outer.remove()
  }
}
