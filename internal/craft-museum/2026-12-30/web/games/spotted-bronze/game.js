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

  const cx=396,cy=275,white='#fff3cf';
  let tin,disc,bright,mode,tempo,angle,targets,point,number,windowSize,hitAge,shake,strokes,index,hand,polish,linger;
  function reset(n){
    init(n);tin=ch%2===1;disc=bright=null;mode='hammer';point=angle=number=index=polish=shake=linger=0;hitAge=1;hand=null;
    let count=level===1?1:2+(row%3)+(row>=3)+(ch>=2);
    targets=Array.from({length:count},(_,i)=>({a:-TAU*i/count,r:ch>=4&&i%2?82:119,double:ch===3||ch===5&&i%2}));
    tempo=1.16+.108*ch+row*.071;windowSize=.43-.026*ch-.008*row;
    strokes=Array.from({length:1+(ch>=1)+(ch>=4)},(_,i)=>{
      let a=row===0&&i===0?0:TAU*(row+i*2)/10,u=cos(a)*111,v=sin(a)*111;return [{x:cx-u,y:cy-v},{x:cx+u,y:cy+v}]
    })
  }
  function aim(){return targets[point]||targets[targets.length-1]}
  function delta(){return Math.atan2(sin(angle+aim().a),cos(angle+aim().a))}
  function input(type,x,y,k){
    if(done)return;
    if(type==='down'){
      if(owner!==null)return;
      if(mode==='hammer'){
        if(!((abs(x-768)<93&&abs(y-351)<40)||hypot(x-cx-aim().r,y-cy)<53))return;
        if(hitAge<.12)return;active=true;hitAge=0;
        if(abs(delta())>windowSize){shake=.25;miss('再等一等，亮圈转到右侧再敲');return}
        let a=aim();notice=null;
        api.sfx('hit',tin?.43:.69);api.note(tin?720:326,tin?.28:.46,.56,'triangle');sparks(cx+a.r,cy,tin?'#d0eeee':'#ffd778',13);
        angle=-a.a;linger=.17;
        if(a.double&&number===0){number++;linger=.78;return}
        number=0;
        if(++point===targets.length){mode='polish';api.sfx('slide');return}
      }else{
        let p=strokes[index][0];if(hypot(x-p.x,y-p.y)>44)return;
        notice=null;owner=k;hand={x,y};polish=0;api.sfx('slide',.58)
      }return
    }
    if(owner!==k)return;
    if(type==='cancel'){owner=null;hand=null;polish=0;return}
    hand={x,y};let [a,b]=strokes[index],u=(x-a.x)/222,v=(y-a.y)/222,dx=b.x-a.x,dy=b.y-a.y;
    if(abs(u*dy-v*dx)<43)polish=max(polish,(u*dx+v*dy)/222);
    if(type==='up'){
      owner=hand=null;
      if(hypot(x-b.x,y-b.y)<39&&polish>.78){
        sparks(x,y,tin?'#e6ffff':'#ffe29f');api.sfx('glass',.52);
        if(++index===strokes.length)finish(true,(tin?'锡面留锤纹':'铜盘显晶斑')+'，敲准 '+point+' 处')
      }else miss('一路擦到另一端的星光再放手');
      polish=0
    }
  }
  function step(dt){
    tick(dt);shake=max(0,shake-dt);hitAge+=dt;linger=max(0,linger-dt);
    if(active&&mode==='hammer'&&!done&&linger<=0){
      let dir=ch>=2&&(point+row)%2?-1:1;
      angle+=dt*tempo*dir*(ch>=4?1+.29*sin(4*clock):1)
    }
  }
  function inspect(){return {done,mode,point,delta:delta(),windowSize,number,stroke:strokes[index]?.map(p=>({...p})),errors}}
  function indent(x,y,r,ratio){
    at(x,y,1,0,ratio);
    D(0,0,r,V(-r*.36,-r*.35,r*1.56,'#35383dcf','#71767b92','#bcc8d5aa','#fffefa8a'),'#49555b8a',.7);
    L('#fffdd883',.75,-r*.68,r*.51,[-r*.15,r*1.13,r*.6,r*.63]);end()
  }
  function material(light){
    return layer(420,420,()=>{
      let rnd=seed(level*71),dark=tin?'#252636':'#4f160d',shiny=tin?'#fffdec':'#ffe5a4';
      let cols=tin?['#4f5865','#ccd6d9','#f9f6f2','#898e92','#414346','#b6b6ae','#ece9dd','#585f6a']:['#5f2316','#d47a3f','#ffdda0','#b25c2c','#72321b','#d68b44','#f0a05e','#582314'];
      at(210,210);
      D(0,0,196,X(-196,392,...cols),dark,4);D(0,0,184,null,dark,2.3);
      for(let r of [192,187,171,165,160,154,55,51])D(0,0,r,null,X(-r,2*r,...cols.slice().reverse()),2.8);
      for(let i=0;i<64;i++){
        at(0,0,1,i*TAU/64);L(dark,1.7,-6,-175,[0,-182],[6,-175]);L(shiny,.84,-6,-173.4,[0,-180.4],[6,-173.4]);end()
      }
      D(0,0,153,V(54,36,211,...cols.slice(1,6)),dark,2);
      at(0,0);c.clip();
      if(!tin){
        for(let i=0;i<552;i++){
          let x=rnd()*320-160,y=rnd()*320-160,r=2+rnd()**2*16;
          let points=[];for(let j=1;j<7;j++){let a=j*TAU/7,d=r*(.45+rnd()*.73);points.push([x+cos(a)*d,y+sin(a)*d])}
          let c0=['#712311','#f3a560','#ab471d','#ec8031','#ffd98b','#7e341d'][floor(rnd()*6)];
          P(c0+(light?'be':'52'),'#fed09828',.5,x+r,y,...points);
          if(light&&i%4===0)P('#fff9c640',null,0,x,y,points[3],points[4],points[5])
        }
      }else{
        for(let r=18;r<=155;r+=14){
          let m=floor(TAU*r/16);
          for(let i=0;i<m;i++){
            let a=(i+r*.18)*TAU/m;at(cos(a)*r,sin(a)*r,1,a+.5*PI);
            indent(0,0,6.8+rnd()*2,.86+rnd()*.16);end()
          }
        }
      }
      if(tin&&light){c.fillStyle=X(-161,325,'#def8ff42','#f2ffff9a','#f8f3eb28','#d5fffa8a','#efffff23');c.fillRect(-160,-160,320,320)}
      grain(-149,-149,299,299,3960,'#fff2d323','#231d1826');
      c.fillStyle=X(-159,318,'#1a080729','#fff1c53c','#21180d15','#08051141','#fff7d139','#33181022');c.fillRect(-160,-160,320,320);
      end();
      for(let r of [153,159,49,47,38]){
        D(0,0,r,null,dark,2.8);D(0,0,r+.96,null,shiny,1)
      }
      D(0,0,45,X(-45,90,...cols),dark,1.55);
      let m=[8,7,6,10,9,12][row];
      for(let j=0;j<m;j++){
        at(0,0,1,j*TAU/m);
        P(X(-8,16,...cols.slice(1,5)),dark,1.2,0,-8,[-11,-19,-7,-29,0,-39],[8,-26,10,-18,0,-8]);
        L(shiny,1.1,0,-11,[0,-34]);end()
      }
      D(0,0,10,V(-4,-4,15,shiny,cols[3],dark),dark,1.4);end()
    })
  }
  function draw(){
    bench();if(!disc){disc=material(false);bright=material(true)}
    let hammer=mode==='hammer',match=abs(delta())<=windowSize,f=clamp((index+polish)/strokes.length,0,1);
    cast(cx+12,cy+34,245,202);at(cx+shake*19*sin(140*clock),cy+max(0,.16-hitAge)*18,1,angle);
    c.drawImage(disc,-210,-210,420,420);
    if(!hammer){c.globalAlpha=f;c.drawImage(bright,-210,-210,420,420);c.globalAlpha=1}
    for(let j=0;j<targets.length;j++){
      let a=targets[j],x=a.r*cos(a.a),y=a.r*sin(a.a);
      at(x,y,1,a.a);
      if(j<point||j===point&&number){
        if(tin){for(let i=-1;i<2;i++)indent(0,i*13,9,.8)}
        else for(let i=0;i<5;i++){
          at(0,0,1,i*TAU/5);P(G(-22,23,'#ffe389','#c95c30','#8e321b'),'#ffe8ac',.64,0,0,[-9,-13],[-3,-23],[6,-16],[4,-6]);end()
        }
      }
      if(j===point&&hammer&&!done){
        halo(0,0,53,'#ffe69ad4');pulse(0,0,24,'#fff3b0');D(0,0,18,'#702f16','#ffc451',2);star(0,0,12,'#ffe991')
      }else if(j>point){D(0,0,9,null,'#fff5bc9f',2);D(0,0,4,'#3d2618b5')}
      end()
    }end();
    at(0,0);D(cx,cy,191,null);c.clip();let s=cx+234*sin(clock*.94);
    c.fillStyle=X(s-64,128,'#fff9d600',tin?'#fffdf35c':'#fff4c848','#fffffa00');c.fillRect(s-64,70,128,415);end();
    R(48,117,83,312,11,G(117,312,'#2f2019','#553421','#261914'),'#af7845',2);
    for(let [i,v] of [...(tin?'锡器':'云南斑铜')].entries())T(v,89,162+i*36+(tin?36:0),28,white);
    L('#c39763',1.5,65,299,[113,299]);for(let [i,v] of [...(tin?'锤纹':'晶斑')].entries())T(v,89,334+i*31,22,tin?'#b4e4e7':'#ffb060');
    if(hammer){
      let a=aim(),x=cx+a.r;
      L('#321c13',4,x+33,cy,[636,cy]);L('#ffe9a6',2,x+33,cy,[636,cy]);
      for(let j of [-1,1])P(match?'#9defc6':'#ffdb7c','#502b19',1.4,x,cy+29*j,[x-12,cy+46*j],[x+12,cy+46*j]);
      let lift=clamp(hitAge*3.3,0,1);
      at(x+lift*158,cy-75*lift,1,.03-lift*.34);
      R(-4,-51,206,29,8,G(-51,29,'#522819','#dda366','#894621','#592711'),'#211109',2);
      for(let i=0;i<10;i++)L('#3a170db0',2,101+i*7,-50,[97+i*7,-23]);
      R(-28,-84,56,82,9,steel(-28,56),'#231918',2);R(-32,-17,64,19,6,steel(-32,64),'#1e1716',2);
      R(-25,-88,50,14,5,steel(-25,50),'#2f231c',1.4);end();
      R(677,321,182,68,18,'#331b10','#b58b56',2);
      R(677,315,182,68,18,match?G(315,68,'#fff2b7','#e5ac4e'):G(315,68,'#6b4935','#392318'),'#f6c981',2);
      T(match?(number?'再敲一次':'落 锤'):'等亮圈对齐',768,350,24,match?'#4c2616':white);
      R(691,407,154,36,9,'#281a13e8','#a77b4a');T((a.double?'双锤  ':'单锤  ')+point+' / '+targets.length,768,425,17,white)
    }else if(!done){
      let [a,b]=strokes[index];at(0,0);c.setLineDash([4,9]);L('#361e19',5,a.x,a.y,[b.x,b.y]);L(white,2.2,a.x,a.y,[b.x,b.y]);end();
      pulse(a.x,a.y,25);D(b.x,b.y,22,'#2a221bc9','#f2da9b',2);star(b.x,b.y,15,'#fff4ac');
      let pos=hand||a;at(pos.x,pos.y,1,-.37);cast(4,9,49,26);R(-35,-17,70,41,9,G(-17,41,'#fffdf1','#ead4aa','#a18466'),'#563925',1.4);
      for(let i=0;i<4;i++)L('#835f4077',1,-31,5+i*4,[21,12+i*3,33,6+i*4]);end();
      R(660,226,226,88,14,'#321e17e8','#c2a072');T(tin?'擦亮锡面':'磨显铜斑',773,252,22,white);bar(695,285,156,f,'#ffca7c')
    }else{R(666,229,222,85,10,'#302118e1','#cd9c68');T(tin?'银白锤纹':'橘红晶斑',777,272,22,white)}
    caption(done?(tin?'锡面留下细密的锤纹':'斑铜泛起橘红色的晶斑'):hammer?(number?'继续点击，再敲一锤':'亮圈转到右边的双箭头时，点落锤'):'拖动擦布，顺虚线擦到星光处再松开');dust()
  }
  return {reset,step,draw,input,inspect,isActive(){return active&&!done}}
}

