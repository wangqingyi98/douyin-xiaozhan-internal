function createGame(api){
  let c=api.ctx;
  const {W,H}=api, PI=Math.PI,TAU=2*PI, {cos,sin,hypot,abs,min,max,floor}=Math;
  const clamp=(v,a,b)=>max(a,min(v,b)),T=(...args)=>api.text(...args);
  function seed(s){return ()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)}
  function at(x,y,s=1,a=0,sy=s){c.save();c.translate(x,y);if(a)c.rotate(a);c.scale(s,sy)}
  function end(){c.restore()}
  function ink(f,s,l=1){if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=l;c.stroke()}}
  function P(f,s,l,x,y,...v){
    c.beginPath();c.moveTo(x,y);
    for(const q of v){
      if(q.length===2)c.lineTo(...q);
      else if(q.length===4)c.quadraticCurveTo(...q);
      else c.bezierCurveTo(...q);
    }
    if(f)c.closePath();ink(f,s,l)
  }
  function L(s,l,x,y,...v){P(null,s,l,x,y,...v)}
  function O(x,y,rx,ry,f,s,l=1,a=0){c.beginPath();c.ellipse(x,y,rx,ry,a,0,TAU);ink(f,s,l)}
  function D(x,y,r,f,s,l=1){O(x,y,r,r,f,s,l)}
  function R(x,y,w,h,r,f,s,l=1){
    r=min(r,w*.5,h*.5);c.beginPath();c.moveTo(x+r,y);c.lineTo(x+w-r,y);c.quadraticCurveTo(x+w,y,x+w,y+r);
    c.lineTo(x+w,y+h-r);c.quadraticCurveTo(x+w,y+h,x+w-r,y+h);c.lineTo(x+r,y+h);
    c.quadraticCurveTo(x,y+h,x,y+h-r);c.lineTo(x,y+r);c.quadraticCurveTo(x,y,x+r,y);c.closePath();ink(f,s,l)
  }
  function G(y,h,...cols){let g=c.createLinearGradient(0,y,0,y+h);cols.forEach((col,i)=>g.addColorStop(i/(cols.length-1),col));return g}
  function halo(x,y,r,col){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'rgba(255,252,220,0)');D(x,y,r,g)}
  function star(x,y,r,f,s,l=1,n=4,q=.35,a=0){c.beginPath();for(let i=0;i<n*2;i++){let b=i*PI/n-PI*.5+a,d=i%2?r*q:r;c.lineTo(x+d*cos(b),y+d*sin(b))}c.closePath();ink(f,s,l)}
  function layer(w,h,draw){let scale=min(2,api.dpr||1),canvas=api.surface(Math.round(w*scale),Math.round(h*scale)),main=c;
    c=canvas.getContext('2d');c.scale(scale,scale);c.lineCap='round';c.lineJoin='round';draw();c=main;return canvas}
  const mix=(a,b,t)=>a+(b-a)*t;
  function X(x,w,...colors){let g=c.createLinearGradient(x,0,x+w,0);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
  function V(x,y,r,...colors){let g=c.createRadialGradient(x,y,0,x,y,r);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
  function grain(x,y,w,h,n,light='#fffbde21',ink='#5d392515'){
    const r=seed(847);for(let i=0;i<n;i++){c.fillStyle=i%2?ink:light;c.fillRect(x+w*r(),y+h*r(),.3+r()*2.3,.35+r()*.76)}
  }
  function cast(x,y,w,h,alpha=1){at(x,y,1,0,h/w);c.globalAlpha*=alpha;D(0,0,w,V(0,0,w,'#190b05bb','#13080490','#10070000'));end()}
  function silk(x,w){return X(x,w,'#271c20','#957052','#ffecbe','#dfb87a','#876039','#ffd590','#3e2b21')}
  function steel(x,w){return X(x,w,'#19171a','#787071','#fff2cf','#8e8d88','#3e454d','#71777c','#211b21')}
  let workshop;
  function bench(){
    c.save();c.lineJoin='round';c.lineCap='round';
    if(api.images?.scene)c.drawImage(api.images.scene,0,0,W,H);
    else{
      if(!workshop)workshop=layer(W,H,()=>{
        const r=seed(348);c.fillStyle=G(0,H,'#331c17','#925c35','#7c4125','#431f19');c.fillRect(0,0,W,H);
        for(let i=0;i<870;i++){let x=r()*W,y=r()*H,dy=r()*7-3;
          L(i%3?'#27140f20':'#ffc16819',.4+r()*2,x-273,y,[x,y+dy,x+142,y-dy,x+409,y+dy*.37])}
        for(let i=0;i<5;i++){let y=35+i*112;L('#2a0e0abf',3,0,y,[W,y]);L('#f1c07f53',1.2,0,y+2,[W,y+2])}
        grain(0,0,W,H,5700)
      });
      c.drawImage(workshop,0,0,W,H)
    }
    c.fillStyle=G(50,490,'#1d100b26','#190f0800','#11080560');c.fillRect(0,50,W,490)
  }
  let clock,level,ch,row,active,done,errors,owner,notice,particles,finishAge,tapTime;
  function init(n){clock=finishAge=tapTime=0;level=n;ch=floor((n-1)/6);row=(n-1)%6;active=done=false;errors=0;owner=null;notice=null;particles=[]}
  function say(s,t=1.45){notice={s,until:clock+t}}
  function sparks(x,y,color='#ffd16c',count=14){
    const r=seed(Math.round(clock*1000)+level);
    for(let i=0;i<count;i++){let a=r()*TAU,b=r()*158+43;particles.push({x,y,vx:b*cos(a),vy:b*sin(a)-99,life:1,r:r()*4+1,color,i})}
  }
  function tick(dt){clock+=dt;tapTime=max(0,tapTime-dt);if(done)finishAge+=dt;
    if(notice&&notice.until<=clock)notice=null;
    for(let p of particles){p.life-=dt*1.75;p.x+=dt*p.vx;p.y+=dt*p.vy;p.vy+=dt*318}
    particles=particles.filter(p=>p.life>0)
  }
  function finish(ok,summary){
    if(done)return;
    done=ok?'win':'loss';owner=null;notice=null;api.sfx(ok?'good':'bad');if(ok)api.buzz();
    api.finish(ok?max(1,3-errors):0,summary)
  }
  function miss(why,limit=5){
    if(done)return;api.sfx('bad',.48);errors++;say(why);if(errors>=limit)finish(false,why)
  }
  function pulse(x,y,r=22,col='#ffe384'){
    D(x,y,r+4+2*sin(clock*4),null,'#321e138a',2);D(x,y,r+3+2*sin(clock*4),null,col,2.2);
    D(x,y,r-2,null,'#fff8dcb0',1.15)
  }
  function bar(x,y,w,v,color){R(x,y,w,7,3.5,'#2e201abe','#e8c18c91',1);if(v>0)R(x+1,y+1,max(2,(w-2)*min(1,v)),5,2.5,color)}
  function caption(text,base='#281d17ed',ink='#fff3d5',accent='#e3b56b',x=480,y=503){
    let str=done?(done==='win'?text:'再试一次'):notice?notice.s:text;
    const w=min(782,25+str.length*18);
    R(x-w*.5,y-18,w,37,11,base,accent,1.15);T(str,x,y,17.2,ink,700,w-15);
  }
  function dust(){for(let p of particles){
      c.globalAlpha=min(1,p.life*1.9);
      if(p.i%3)star(p.x,p.y,p.r,p.color,null,0,4,.27,clock*3);
      else L(p.color,1.8,p.x,p.y,[p.x+p.vx*.037,p.y+p.vy*.037])
    }c.globalAlpha=1;c.restore()}

  const cream='#ffefc9',clay='#72371f',gold='#ffcf73',audio=[261.63,293.66,329.63,392,440];
  let texture,rest,restId,xun,mode,table,body,stages,stage,holes,hole,song,index,part,amt,blew,demo,next,glow,beat,sounding,paint;
  function reset(n){
    init(n);xun=ch>=3;mode='clay';rest=texture=table=body=null;restId=-1;
    stage=hole=index=part=amt=blew=next=beat=paint=0;demo=-1;glow=null;sounding=null;
    let v=row*4;
    stages=xun?[[343,211,343,125+v],[447,345,484,302-v]]:[[464,296,566,222-v],[206,218,133,208+v]];
    if(ch===0||ch===3)stages.length=1;
    holes=xun?[[288,263],[395,263],[342,335],[431,344],[251,344]].slice(0,ch):[[511,244-v],[549,215-v]];
    let count=xun?ch+(row>=3):ch+1+(row>=3);
    song=Array.from({length:count},(_,i)=>xun?(row+i+(i===2?2:0))%ch:(ch===0||((i+row+ch)%3===0)?1:0));
  }
  function handle(){let [x,y,u,v]=stages[stage]||stages.at(-1);return {x,y,u,v}}
  function play(i,demo=false){
    let freq=xun?audio[i]:543+row*11;
    api.note(freq,xun?.48:i?.52:.16,.51,'sine');api.note(freq*2.014,xun?.21:.13,.13,'triangle');
    if(xun)api.sfx('hat',.065);glow={i,t:.37};beat=.5;
    if(!xun&&i)blew=.195
  }
  function replay(){
    demo=0;next=.15;sounding=null;owner=null;notice=null;index=0
  }
  function correct(){
    index++;owner=null;notice=null;sounding=null;
    if(index===song.length)finish(true,(xun?'陶埙':'泥咕咕')+'奏响 '+index+' 音')
  }
  function input(type,x,y,k){
    if(done)return;
    let h=handle();
    if(type==='down'){
      if(owner!==null)return;
      if(mode==='clay'){
        if(hypot(x-h.x,y-h.y)>43)return;
        owner=k;active=true;notice=null;api.sfx('pop',.51);return
      }
      if(mode==='hole'){
        let [u,v]=holes[hole];
        if(hypot(x-u,y-v)>32){if(holes.some(q=>hypot(x-q[0],y-q[1])<32))miss('先点亮圈里的小孔',7);return}
        sparks(u,v,cream,8);api.sfx('pop',.6);hole++;notice=null;
        if(hole===holes.length){mode='music';if(level>1)replay()}
        return
      }
      if(demo===song.length&&next<.14)demo=-1;
      if(demo>=0)return;
      if(abs(x-777)<80&&abs(y-415)<23){replay();return}
      if(xun){
        let i=holes.findIndex(q=>hypot(x-q[0],y-q[1])<31);
        if(i<0)return;
        play(i);
        if(i===song[index])correct();else miss('看看音序，换一个孔试试',7)
      }else{
        if(abs(x-777)>104||abs(y-345)>34)return;
        owner=k;amt=0;notice=null;sounding=0;play(0)
      }return
    }
    if(owner!==k)return;
    if(type==='cancel'){owner=null;part=amt=0;sounding=null;return}
    if(mode==='clay'){
      let dx=h.u-h.x,dy=h.v-h.y;
      part=clamp(((x-h.x)*dx+(y-h.y)*dy)/(dx*dx+dy*dy),0,1.2);
      if(type==='up'){
        owner=null;
        if(hypot(x-h.u,y-h.v)<39){
          stage++;api.sfx('stamp',.45);sparks(h.u,h.v,gold,8);part=0;beat=.24;
          if(stage===stages.length)mode='hole'
        }else{part=0;miss('捏到星光所在的位置再松开',7)}
      }
    }else if(type==='up'){
      owner=null;
      if((amt>=.33?1:0)===song[index])correct();else miss(song[index]?'长音要按到金条满':'短音轻点一下即可',7);
      soundedOff()
    }
  }
  function soundedOff(){sounding=null;amt=0}
  function step(dt){
    tick(dt);beat=max(0,beat-dt);paint=mode==='clay'?0:min(1,paint+dt*3.2);
    if(glow&&(glow.t-=dt)<=0)glow=null;
    if(blew>0&&(blew-=dt)<=0)api.note(473+row*10,.23,.37);
    if(done)return;
    if(demo>=0&&(next-=dt)<=0){if(demo===song.length){demo=-1;return}play(song[demo],true);next+=xun?.61:song[demo]?.76:.47;demo++;return}
    if(sounding!==null){
      amt+=dt;
      if(amt>=.33&&!sounding){sounding=1;play(1)}
    }
  }
  function inspect(){return {done,mode,stage,handle:handle(),holes:holes.map(q=>q.slice()),hole,song:song.slice(),demo,index,xun,errors}}
  function base(){
    return layer(W,H,()=>{
      cast(345,425,301,55);O(346,425,240,44,G(384,86,'#a56132','#452514','#6e391b','#2c190f'),'#30170e',2);
      O(346,413,240,43,V(290,413,260,'#633219','#8f542e','#542716'),'#d09256',2.4);
      for(let j=0;j<5;j++)O(346,413,226-j*7,40-j*2.7,null,'#d198654d',1.1);
      cast(346,409,186,31);
      R(632,97,289,354,21,G(97,354,'#844423','#421d14','#562b1a'),'#2e1a12',2.4);
      R(641,106,271,336,19,G(106,336,'#fff0ce','#f1dca9','#d7ae73'),'#b58a4d',1.1);grain(652,120,253,307,4071);
    })
  }
  function bird(a,b){
    let r=seed(level),t=222-row*4,tailX=mix(464,566,a),tailY=mix(296,t,a);
    let bright=['#da3d25','#ffd551','#359365','#3f91b4','#e05c2a','#eeb741'],red=bright[row],dark='#211914';
    at(0,0);
    P(V(267,202,288,'#5c5142','#272321','#171413','#0c0e0c'),dark,3,205,346,
      [170,307,191,253,163,219],[128,142,234,98,287,154],
      [321,183,287,229,352,230],[429,240,tailX-117,tailY+49,tailX-31,tailY-29],
      [tailX+17,tailY-58,tailX+26,tailY-8,tailX,tailY+19],
      [tailX-60,tailY+81,498,339,442,382],[401,417,267,428,205,346]);
    at(0,0);c.clip();
    for(let j=0;j<21;j++){
      let x=240+j*14;
      L('#ffebce0a',2,x,155,[x-45,245,x+40,323,x-13,409])
    }
    if(!texture)texture=layer(434,282,()=>grain(0,0,434,282,6702,'#fff3c012','#120b0826'));c.drawImage(texture,161,130,434,282);
    for(let i=0;i<3;i++){
      L([red,'#f7cd4c','#378a64'][i],7,384,336+i*13,[450,323+i*11,tailX-72,tailY+26+i*14,tailX-18,tailY-4+i*15]);
      L('#f9e4a775',1.1,384,334+i*13,[450,321+i*11,tailX-72,tailY+24+i*14,tailX-18,tailY-6+i*15])
    }
    L('#d63c25',13,175,235,[211,267,274,245,298,207]);L('#f8cf5c',4.8,181,250,[219,277,280,251,299,225]);
    for(let j=0;j<12;j++){let u=187+j*9,v=254-(j-4)**2*.45;D(u,v,2.95,cream)}
    L('#d45a28',6.5,203,326,[259,394,354,407,459,351]);L('#eece63',4.2,204,337,[267,412,359,413,452,364]);
    end();
    let beak=mix(141,114,b);P(G(190,45,'#ffd16d','#c13b20','#632013'),'#341812',2.2,171,186,[beak,209+row*3],[175,221]);
    L('#692612',2,beak+1,209+row*3,[166,206]);
    for(let j=0;j<4;j++){let x=191+j*24,y=139+abs(j-1.45)*9;O(x,y,17,28+j%2*6,V(x-4,y-19,39,'#f39750','#c2301c','#641710'),'#671a13',1.6,.18*j-.39)}
    D(207,191,28,'#d04120');D(207,191,23,'#ffeab2');D(207,191,16,'#281816');D(202,185,6,'#ffffea');D(214,198,2,'#f5cb7a');
    for(let i=0;i<9;i++){let a=i*.49-1.74;D(206+cos(a)*32,191+sin(a)*32,2.3,cream)}
    P(G(252,106,'#47694e','#205a44','#162f25'),'#dca447',4,265,328,[218,245,324,229,422,291],[391,351,302,377,265,328]);
    for(let j=0;j<5;j++){
      let v=270+j*14;L(j%2?'#f9b834':'#e34929',6.2,325,v,[365,v+13,380,v,403,291]);D(351,v+3,2.6,cream)
    }
    for(let j=0;j<8;j++){let a=j*PI/4;O(302+26*cos(a),299+26*sin(a),9.4,16,bright[(j+row)%2],cream,1.6,a+PI*.5)}
    D(302,299,16,'#f3d766','#8f3015',3);D(302,299,8,'#e34923');
    R(266,395,148,24,11,G(395,24,'#392116','#17120e','#080706'),'#2e1a12',1.7);L('#edaf31',3.5,271,411,[405,411]);
    end()
  }
  function vessel(a,b){
    let h=211-(86-row*4)*a,w=113+31*b,u=343;
    P(V(276,202,286,'#ecac72','#bf693e','#733319','#321711'),'#421e10',2.6,u-43,h,[u-89,h+18,u-w,245,u-w,316],
      [u-w,400,257,426,343,426],[432,426,u+w,397,u+w,312],[u+w,235,u+75,h+9,u+43,h]);
    at(0,0);c.clip();if(!texture)texture=layer(305,345,()=>grain(0,0,305,345,19069,'#ffcb8624','#3b190934'));c.drawImage(texture,193,102,305,345);
    for(let j=0;j<72;j++){let y=128+j*4.2;L(j%3?'#4022131c':'#ffc68f26',.9,185,y,[301,y+12,411,y+6,507,y])}
    for(let y of [197,381]){
      for(let j=0;j<4;j++)L(j%2?'#e49867':'#4d2012',2.3,188,y+j*6,[272,y+12+j*6,390,y+12+j*6,499,y+j*6]);
      for(let j=0;j<12;j++){
        let x=199+j*26;P(null,'#652b16',2,x,y+14,[x+12,y+24],[x+24,y+13]);D(x+12,y+16,2,'#59230f')
      }
    }
    for(let i=0;i<10;i++){let x=218+i*25,y=293+sin(i*2.5)*3;
      L('#512412',2.5,x,y,[x-11,y-14,x+14,y-20,x+10,y-8],[x+7,y+3,x+20,y+9,x+27,y-1]);
      L('#ffbd81',.76,x,y+2,[x-11,y-12,x+14,y-18,x+10,y-6])}
    end();
    O(u,h,43,13,G(h-13,26,'#844120','#efb383','#7c391e'),'#572811',1.6);O(u,h,28,7.7,'#2c130e','#f3b584',1)
  }
  function draw(){
    bench();if(!table)table=base();c.drawImage(table,0,0,W,H);
    let h=handle(),a=stage===0?part:1,b=stage===1?part:stage>1?1:0;
    if(!body)body=layer(620,455,()=>xun?vessel(1,stages.length>1?1:0):bird(1,stages.length>1?1:0));
    if(mode==='clay'){
      if(owner===null){if(!rest||restId!==stage){restId=stage;rest=layer(620,455,()=>xun?vessel(a,b):bird(a,b))}c.drawImage(rest,0,0,620,455)}else if(xun)vessel(a,b);else bird(a,b)
    }else c.drawImage(body,0,0,620,455);
    if(mode==='clay'){
      at(0,0);c.setLineDash([4,7]);L('#38190e',5,h.x,h.y,[h.u,h.v]);L(cream,2.1,h.x,h.y,[h.u,h.v]);end();
      let x=mix(h.x,h.u,part),y=mix(h.y,h.v,part);
      pulse(x,y,22);D(x,y,13,'#ad582b',gold,1.7);D(h.u,h.v,21,'#543423df','#ffdda5',1.7);star(h.u,h.v,14,cream)
    }else for(let i=0;i<holes.length;i++){
      let [x,y]=holes[i];
      if(i<hole){
        D(x,y,xun?21:13,V(x+3,y+5,22,'#130d09','#331708','#b87447'),'#ca8b56',2);
        if(xun&&mode==='music')T(String(i+1),x,y,19,cream);
        if(glow&&glow.i===i)halo(x,y,36,'#ffed81c0');
        if(!done&&mode==='music'&&xun&&demo<0&&song[index]===i&&ch<5)pulse(x,y,24)
      }else if(i===hole){pulse(x,y,19);D(x,y,9,'#f2b34e','#411b10',1.4)}
      else D(x,y,8,'#fad89855',cream,1.4)
    }
    if(beat>0&&mode==='music'){
      let x=xun?343:553,y=xun?125+row*4:213-row*4;
      at(x,y,1,xun?-PI*.5:-.5);for(let j=0;j<3;j++){
        c.beginPath();c.arc(0,0,31+j*12+(.5-beat)*33,-.51,.51);ink(null,'#ffe29d',3.1-j*.41)
      }end()
    }
    T(xun?'陶 埙':'浚县泥咕咕',777,146,26,'#512719');
    L('#91623b',1.2,666,174,[891,174]);
    T(mode==='clay'?'捏坯   '+(stage+1)+' / '+stages.length:mode==='hole'?'点孔   '+hole+' / '+holes.length:demo>=0?'先听一遍':done?'乐句完成':'试吹   '+index+' / '+song.length,777,205,20,clay);
    let wid=min(52,219/song.length);
    for(let i=0;i<song.length;i++){
      let x=777+wid*(i-(song.length-1)*.5),lit=mode==='music'&&(demo>=0?i===demo-1:i===index);
      R(x-wid*.41,240,wid*.82,47,8,lit?'#a6341f':i<index?'#49643b':'#e7c383','#996636',1.3);
      T(xun?String(song[i]+1):song[i]?'长':'短',x,263,20,lit||i<index?cream:clay)
    }
    if(mode==='music'&&!done){
      if(!xun){
        R(677,312,200,62,16,G(312,62,'#ae5327','#702616'),'#451b0b',2);
        T(sounding===null?'吹 响':amt>.33?'长 音':'短 音',777,337,20,cream);bar(697,356,160,amt/.33,gold)
      }else T('点有数字的音孔',777,343,18,clay);
      T(demo>=0?'示范中':'重新示范',777,413,17,'#683117')
    }else{
      T(xun?'陶土捏出卵形音腔':'黑底彩绘，尾部双孔',777,346,18,clay);T('合成音色示意',777,395,16,'#734327')
    }
    caption(done?'泥土有声，一曲成章':mode==='clay'?'拖动亮圈到星光处，把泥坯捏出形状':mode==='hole'?'轻点亮圈，依次压出小孔':demo>=0?'听完示范，再跟着右边的顺序试吹':xun?'按音序点击陶埙上的数字孔':'按节奏点吹响，短音轻点，长音按到金条满');dust()
  }
  return {reset,step,draw,input,inspect,isActive(){return active&&!done}}
}

