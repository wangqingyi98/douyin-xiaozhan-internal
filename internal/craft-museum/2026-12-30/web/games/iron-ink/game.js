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

  const metal='#26221f',paper='#f4e9cf',gold='#ffdc82';
  let picture,iron,mode,piece,targets,points,index,count,held,position,hammer,force,need;
  function reset(n){
    init(n);picture=iron=null;piece=0;hammer=null;
    let s=[[341,202],[200,212],[397,288],[249,176],[333,324],[178,299]];
    targets=Array.from({length:1+(ch>=4)+(ch>=5)},(_,j)=>{
      let [x,y]=s[(row+j*2)%6],kind=ch<3?ch:(row+j)%3;
      return {x,y,kind,dir:x<275?-1:1,angle:(row%3-1)*.17}
    });begin()
  }
  function begin(){
    position={x:760,y:290};index=count=held=force=need=0;mode='forge';
    points=Array.from({length:2+(row>=2)+(row>=5)},(_,i,a)=>({x:0,y:290}));
    points.forEach((p,i)=>{p.x=690+140*i/(points.length-1);p.y+=row?sin((i+row)*2)*12:0});
    prepare()
  }
  function prepare(){
    need=(ch===1||ch===4)?2:1;
    force=ch===2||ch===3||ch===5?.31+.087*((index+row+piece)%4):0;held=0
  }
  function tip(){return targets[piece]||targets.at(-1)}
  function distance(){return hypot(position.x-tip().x,position.y-tip().y)}
  function strike(){
    let {x,y}=points[index];hammer={x,y,t:.26};sparks(x,y,'#ffb343',17);api.sfx('hit',.66);api.note(520+index*46,.29,.23,'triangle');
    held=0;if(++count<need)return;count=0;
    if(++index===points.length){mode='carry';notice=null;api.sfx('hiss',.52)}
    else prepare()
  }
  function input(type,x,y,k){
    if(done)return;
    if(type==='down'){
      if(owner!==null)return;let a=mode==='forge'?points[index]:position;
      if(mode==='forge'&&hypot(x-a.x,y-a.y)>33){if(abs(y-290)<55&&abs(x-760)<126)miss('顺着光圈敲，从亮起的位置开始');return}
      if(mode==='carry'&&(abs(x-760)>109||abs(y-290)>64))return;
      owner=k;active=true;held=0;notice=null;
      if(mode==='forge'&&!force){strike();owner=null}
      else if(mode==='carry'){mode='drag';position={x,y};api.sfx('slide',.55)}
      else api.sfx('tap');return
    }
    if(k!==owner)return;
    if(type==='cancel'){if(mode==='drag'){mode='carry';position={x:760,y:290}}owner=null;held=0;return}
    if(mode==='drag'){
      position={x,y};if(distance()>39)held=0;
      if(type==='up'){
        owner=null;if(distance()<=39&&(ch<4||held>=.28)){
          let p=tip();api.sfx('hiss',.5);api.sfx('glass',.55);sparks(p.x,p.y,'#ffb240',27);
          if(++piece===targets.length)finish(true,'焊合 '+piece+' 枝，铁墨成画');else begin()
        }else{miss(distance()>39?'金色圆心要对上画中的缺口':'多停一会儿，等金环焊满');position={x:760,y:290};mode='carry';held=0}
      }
    }else if(type==='up'){owner=null;if(held>=force&&(ch===2||held<=force+.46))strike();else{miss(held<force?'力道偏轻，再多按一会儿':'力道偏重，指针进金弧就松开');held=0}}
  }
  function step(dt){
    tick(dt);if(hammer&&(hammer.t-=dt)<=0)hammer=null;
    if(owner!==null&&(mode==='forge'||distance()<39))held+=dt
  }
  function inspect(){return {done,mode,piece,points:points.map(p=>({...p})),index,remaining:need-count,force,held,position:{...position},target:{...tip()},dwell:ch>=4?.28:0,errors}}
  function twig(kind,x,y,dir,angle,scale=1,ghost=false){
    at(x,y,dir*scale,angle,scale);
    let ink=ghost?'#8c6b3794':'#27221f',hi=ghost?'#e7c378':'#99978b';
    L(ink,5.4,-82,27,[-38,21,-28,-1,5,1],[31,4,42,-22,76,-25]);
    L(hi,.94,-82,25,[-38,20,-28,-2,5,-1],[31,2,42,-24,76,-27]);
    for(let j=0;j<5;j++){
      let xx=-37+j*23,yy=-.36*xx-3,d=j%2?1:-1;at(xx,yy,1,j*.13-.25,d);
      L(ink,2.8,-2,1,[11,-6,14,-25]);
      if(kind===0){
        for(let i=-1;i<=1;i++){
          at(14,-22,1,i*.79+.3);
          P(ink,null,0,0,0,[-10,-15,-1,-25,8,-35],[4,-24,8,-16,0,0]);L(hi,.8,0,-2,[-2,-14,5,-29]);end()
        }
      }else if(kind===1){
        at(14,-25,1,j);
        for(let i=0;i<5;i++){at(0,0,1,i*TAU/5);O(0,-8,6.75,8.6,ghost?null:paper,ink,2.6);L(ink,1,0,-2,[-1,-8]);end()}
        D(0,0,3.8,ink);D(1,-1,1,hi);D(-8,17,4.4,ink);end()
      }else{
        for(let i=0;i<24;i++){let a=i*.151-3.36,d=16+sin(22*i+j)*5.6;
          L(ink,1.5,14,-25,[14+d*cos(a),-25+d*sin(a)])}
        D(14,-26,5.4,ink);D(14,-28,1.5,hi)
      }end()
    }end()
  }
  function makePicture(){
    return layer(560,470,()=>{
      let r=seed(level+877);
      R(35,81,505,383,4,'#23110d79');R(28,75,505,383,3,G(75,383,'#ba7f44','#583224','#8b5731','#38221a'),'#371a10',3);
      R(36,83,489,367,1,G(75,363,'#fff9df','#e6cea9','#ae895b'),'#200f0d',2);
      R(42,89,477,355,1,V(232,202,336,'#fff9e5','#f4e8cc','#ceaf88'),'#593827',4);
      at(0,0);c.clip();D(394-row*34,168,53,'#c4805843');
      for(let i=0;i<4;i++){let pts=[];for(let x=30;x<545;x+=9){let y=290+i*31+sin(x*.021-2*i)*34+cos(x*.044+i)*10+r()*7;pts.push([x,y])}
        P(G(244+i*30,116,'#4e585652','#7381790d'),null,0,32,445,...pts,[544,450])}
      grain(40,89,480,358,4500,'#f5ddbe27','#8e74461e');
      for(let j=0;j<6;j++){
        let x=135+r()*203,y=117+r()*41;
        L('#504333a6',1.3,x-9,y-4,[x-4,y-5,x,y],[x+3,y-4,x+8,y-3])
      }
      c.shadowColor='#27160880';c.shadowOffsetY=4;c.shadowOffsetX=3;c.shadowBlur=3;
      let bamboo=targets[0].kind===0;
      if(bamboo){
        for(let j=0;j<3;j++){
          let x=137+j*30;
          for(let i=0;i<5;i++){
            let y=444-i*64,xx=x+i*(22+j*4);
            L(metal,10-j*2,xx,y,[xx+21+j*4,y-60]);L('#ada48a',1.3,xx-2,y,[xx+19+j*4,y-60]);
            L(metal,4,xx-6,y-1,[xx+6,y+1])
          }
        }
      }else{
        P(metal,null,0,115,455,[130,390,223,357,211,314],[182,262,275,262,265,210],[299,161,355,167],[294,181,285,226],[276,271,205,267,237,312],[250,360,166,401,160,460]);
        for(let i=0;i<3;i++)L('#a4977b',1.2,124+i*9,453,[156,389,246+i*6,350,212+i*5,316],[209,285,274,257,271+i*2,212]);
      }
      function connect(x,y,d,a,s){
        let U=x+s*(-82*d*cos(a)-27*sin(a)),V=y+s*(-82*d*sin(a)+27*cos(a)),ty=clamp(V+54,227,403);
        let tx=bamboo?142+(444-ty)*.365:ty>337?211-(ty-338)*.75:ty>270?218:270;
        P(metal,null,0,tx-4,ty,[mix(tx,U,.54),ty-46,U-21*d,V+19,U,V+2],
          [U+4*d,V-3],[U-31*d,V+18,mix(tx,U,.54),ty-63,tx+5,ty+3])
      }
      for(let p of targets)connect(p.x,p.y,p.dir,p.angle,1)
      for(let [x,y,d,angle] of [[145,349,-1,.29],[161,145,-1,.31],[392,149,1,-.1],[386,385,1,.1],[158,239,-1,.3],[334,255,1,.2]]){
        if(targets.some(p=>hypot((x-p.x)*.65,y-p.y)<84))continue;
        let k=targets[0].kind;connect(x,y,d,angle,.77);twig(k,x,y,d,angle,.77)
      }
      for(let i=0;i<12;i++){
        let x=60+i*17,y=424+r()*23;
        P(metal,null,0,x-24,y+20,[x-14,y-11,x+8,y-14],[x+25,y+14]);
        L('#92856d',1.2,x-16,y+8,[x-8,y-10,x+4,y-10])
      }
      end();R(465,376,30,38,2,'#a23925');R(468,379,24,32,1,null,paper,1.4)
    })
  }
  function makeIron(){
    return layer(390,430,()=>{
      cast(190,353,204,51);R(72,298,278,69,12,G(298,69,'#946337','#32170e','#764623'),'#260f09',3);
      P(steel(68,280),'#281e1d',3,74,333,[83,299],[128,286,121,209],[299,205],[284,273,333,296],[340,333]);
      R(72,313,275,34,5,G(313,34,'#78716a','#403835','#221f20'),'#171411',2);
      P(G(174,108,'#898581','#28292b','#413934'),'#23191a',3,10,177,[43,226,93,213],[98,271],[316,271],[355,224],[356,176]);
      P(G(139,92,'#554d46','#a29c91','#454648','#282323'),'#e0c69c',1.25,10,177,[92,128],[333,128],[356,176],[321,219],[85,219]);
      L('#f3d7b2',2,85,220,[319,220]);R(107,239,197,12,5,'#181618','#756658',1.5);
      let r=seed(444);for(let i=0;i<445;i++){let x=87+r()*224,y=137+r()*76;O(x,y,r()*4,.45,i%3?'#2c26224f':'#fff2cf70')}
      for(let x of [92,322]){D(x,330,8,V(x-2,327,10,'#ffecd4','#74665e','#211b19'),'#191516',1.5);L('#473424',2,x-4,328,[x+3,332])}
    })
  }
  function draw(){
    bench();if(!picture)picture=makePicture();if(!iron)iron=makeIron();c.drawImage(picture,0,0,560,470);c.drawImage(iron,565,112,390,430);
    for(let i=0;i<2;i++)T('芜湖'[i],480,388+i*15,14,paper);
    targets.forEach((p,i)=>{
      at(0,0);if(i<piece){c.shadowOffsetX=2;c.shadowOffsetY=3;c.shadowBlur=2;c.shadowColor='#50311ca0'}
      if(i>piece)c.globalAlpha=.32;
      twig(p.kind,p.x,p.y,p.dir,p.angle,1,i>=piece);end()
    });
    let f=mode==='forge',a=points[index],p=tip();
    if(!done&&f){
      at(760,290);cast(0,9,119,21);
      let path=points.map((v,i)=>[v.x-760,(i<index?-v.x*.35+266:v.y-290)]);
      for(let j=0;j<2;j++)
        L(j?'#ffe1a5':'#4d2520',j?3:14,-98,5,...path,[95,-5]);
      for(let [i,v] of points.entries()){
        if(i<index)continue;
        at(v.x-760,v.y-290);halo(0,0,40,'#ff731bb5');D(0,0,i===index?13:8,V(-3,-3,16,'#fffce0','#ffac29','#cc2511'));end()
      }end();
      pulse(a.x,a.y,23,gold);
      if(force){
        function arc(s,e,col,width){c.beginPath();c.arc(a.x,a.y,33,s*TAU-PI/2,e*TAU-PI/2);ink(null,col,width)}
        arc(0,1,'#311911c9',8);arc(force/1.2,min(.999,(force+(ch===2?1:.46))/1.2),gold,6);
        let b=min(.998,held/1.2)*TAU-PI/2;D(a.x+cos(b)*33,a.y+sin(b)*33,6,'white','#472519',1.6)
      }else if(need===2)T(String(need-count),a.x,a.y-1,17,'#652109')
    }else if(!done){
      pulse(p.x,p.y,22,'#b44e26');
      at(position.x,position.y);c.shadowColor='#150d0ada';c.shadowBlur=6;c.shadowOffsetY=6;c.shadowOffsetX=5;
      if(mode==='carry'){O(0,0,111,45,'#ffe6b9bd','#ffdb91',1.6)}
      twig(p.kind,0,0,p.dir,p.angle);end();pulse(position.x,position.y,18);D(position.x,position.y,4,gold,metal);
      if(ch>=4&&distance()<=39)bar(p.x-45,p.y+64,90,held/.28,'#ffc347')
    }
    if(f||hammer){
      let xx=hammer?hammer.x:a.x,yy=hammer?hammer.y:a.y;let lift=hammer?(1-hammer.t/.26)**2:owner!==null?1.12+.1*sin(held*20):.83+.055*cos(clock*3);
      at(xx,yy-lift*81,.82,-lift*.23);at(0,-19,1,.27);
      R(-16,-8,164,24,8,G(-8,24,'#5a301b','#daa56a','#7d4121','#452111'),'#38251b',2);
      L('#fdcf8f8a',1.3,16,0,[135,-2]);R(111,-8,11,24,3,silk(111,11));end();
      R(-27,-56,54,57,6,steel(-27,54),'#251f1c',2);R(-29,-12,58,14,3,steel(-29,58),'#27211d',1.6);
      L('#ffe7ba86',2,-22,-51,[21,-51]);end()
    }
    for(let i=0;i<points.length;i++)D(770+(i-(points.length-1)*.5)*31,357,4.2,i<index?gold:'#685747',i<index?'#fff5cf':'#3d332e',1);
    let label=done?(done==='win'?'铁墨成画':'重新锻打'):f?['点锤','复锤','压锤','蓄力','复锤','蓄力'][ch]+'   '+(index+1)+' / '+points.length:'焊合   '+(piece+1)+' / '+targets.length;
    R(679,76,162,39,6,'#30201bea','#cea779',1.3);T(label,760,95,19,paper);
    caption(done?'铁骨生花，落款芜湖':f?(force?(ch===2?'按住亮点，指针进入金弧后松开':'按住亮点，在金弧内松开'):(need===2?'每个亮点敲两锤，锻出枝节':'点砧上的发光圆圈，锻出铁枝')):(ch>=4?'拖起铁枝，对准画中圆心停一停再松手':'把砧上的铁枝拖到画中红圈，松手焊合'));dust()
  }
  return {reset,step,draw,input,inspect,isActive(){return active&&!done}}
}

