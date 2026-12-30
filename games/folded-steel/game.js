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

  const cx=480,cy=273,w=636,h=204,cream='#fff6dc';
  let base,surfaces,folds,stepId,mode,progress,deviation,snap,align,hue,flash;
  function reset(n){
    init(n);base=null;surfaces=[];stepId=progress=deviation=flash=0;mode='fold';align=0;
    let count=1+(row>=2)+(ch>=2)+(ch>=4)+(ch===5);
    folds=Array.from({length:count},(_,i)=>{
      let direction=(row+i)%2?PI:0;
      let angle=direction+(ch===0?0:ch===1?PI*.5:ch===2?((row+i)%2?-.38:.38):[0,.35,PI*.5,-.38,.21][(row+i)%5]);
      let d=ch<3?(ch===0?220:ch===1?68:189):(abs(sin(angle))>.5?76:147+(row%3)*24);
      return {a:angle,d,start:{x:cx-d*cos(angle),y:cy-d*sin(angle)},goal:{x:cx+d*cos(angle),y:cy+d*sin(angle)}}
    });
    snap=(row%2?-1:1)*(52+5*(row%3));hue=row%3;
  }
  function current(){return folds[stepId]||folds.at(-1)}
  function input(type,x,y,k){
    if(done)return;
    let a=current(),ok=mode==='fold';
    if(type==='down'){
      if(owner!==null)return;
      if(ok?hypot(x-a.start.x,y-a.start.y)>46:hypot(x-571,y-cy-snap)>48)return;
      owner=k;active=true;notice=null;api.sfx('slide',.59);return
    }
    if(owner!==k)return;
    if(type==='cancel'){owner=null;progress=deviation=align=0;return}
    if(ok){
      let dx=x-a.start.x,dy=y-a.start.y;
      progress=clamp((dx*cos(a.a)+dy*sin(a.a))/(2*a.d),0,1);
      deviation=abs(dx*sin(a.a)-dy*cos(a.a));
    }else align=clamp(y-cy-snap,-110,110);
    if(type==='up'){
      owner=null;
      if(ok){
        if(hypot(x-a.goal.x,y-a.goal.y)<(ch<3?49:33)){
          flash=.35;api.sfx('stamp',.83);api.sfx('glass',.35);sparks(x,y,cream);stepId++;
          if(stepId===folds.length){if(ch>=3)mode='line';else finish(true,'叠出 '+stepId+' 重山水纹')}
        }else miss('对齐星光的圆心后松手');
        progress=deviation=0
      }else{
        if(abs(align+snap)<(ch===5?14:22)){align=-snap;sparks(571,cy);finish(true,'金云合缝，叠纹 '+stepId+' 重')}
        else{align=0;miss('两段金线还没接上，再挪一挪')}
      }
    }
  }
  function step(dt){tick(dt);flash=max(0,flash-dt)}
  function inspect(){let f=current();return {done,mode,stepId,start:{...f.start},goal:{...f.goal},progress,mark:{x:571,y:cy+snap},guide:{x:571,y:cy},errors}}
  function box(){
    return layer(W,H,()=>{
      cast(484,342,463,144);
      let r=seed(42);
      R(72,126,816,319,21,G(126,320,'#92552e','#3e1b0e','#612714','#28100b'),'#1c0d0a',3.3);
      R(72,113,816,312,19,G(113,312,'#c9844b','#753116','#994929','#55200f'),'#2a0e06',3);
      at(0,0);c.clip();for(let i=0;i<340;i++){
        let x=72+r()*776,y=112+r()*314;
        L(i%3?'#3c1d0d38':'#ffe4af30',.4+r()*1.5,x-110,y,[x,y+r()*5,x+53,y-r()*5,x+200,y+2])
      }end();
      R(81,121,798,294,15,null,'#edbc77',1.42);
      R(92,132,776,275,12,G(132,275,'#261211','#ad683d'),'#28160e',2);
      R(99,141,762,256,7,V(398,267,443,'#274343','#192e2e','#10191b'),'#b8844c',1.1);
      grain(101,141,755,255,8770,'#ffeaca13','#061c1921');
      for(let i of [-1,1])for(let j of [-1,1]){
        at(cx+i*378,269+j*123,i,0,j);L('#cfa571',1.35,-57,-5,[-5,-5],[-5,-52]);L('#cfa571',1.35,-35,-12,[-15,-12],[-15,-29],[-25,-29],[-25,-20]);end()
      }
      for(let x of [197,730]){
        R(x,113,42,22,2,silk(x,42),'#281912',1.2);for(let j of [7,35])D(x+j,123,2.8,'#563417','#f1df9b')
      }
      R(418,410,124,29,5,silk(418,124),'#382617',1.3);R(443,414,74,25,3,'#261718','#e3bd80',1.2);
      cast(cx,cy+19,385,122);R(162,180,w,h,23,steel(162,w),'#151519',2.2);R(161,170,w,h,23,steel(161,w),'#1c1514',2);
      L('#862316',7,775,253,[819,242,832,237,834,276]);L('#fa814d',1.6,785,250,[817,239,830,238,832,276]);
      L('#b53120',6,834,276,[834,306]);
      for(let j=0;j<21;j++){
        L(['#6f1614','#982415','#cb4824','#fb8052'][j%4],1.68,827+j*.68,304,[827+j*.72,327,819+j*1.6,345,818+j*1.65,363+sin(j)*5]);
      }
      R(823,292,23,16,4,silk(823,23),'#62381e',1.5);D(834,277,10,V(828,272,16,'#c7f7de','#287b66','#0c3a36'),'#ffda8c');
    })
  }
  function pattern(j){
    let canvas=layer(636,204,()=>{
      let r=seed(level*91+j),cols=[['#485158','#848f97','#d3d8d6','#68757e','#31383e'],['#393936','#9a978d','#f2ecd9','#959999','#3a3934'],['#182936','#395972','#bbcad0','#465c6e','#253846']][hue];
      R(1,1,634,202,21,X(0,636,...cols),'#c0bdab',2);
      at(0,0);c.clip();
      let n=23+5*row+j*9,b=22+j*2;
      for(let i=-6;i<n+7;i++){
        let y=i*204/n,points=[];
        for(let x=-6;x<=644;x+=4){
          let v=y+b*sin(x*.015+row*.7+y*.02)*.42+13*cos(.031*x+.25*j)*sin(y*.016+row);
          v+=sin(x*.055+sin(y*.06+sin(x*.018)*2))*4+sin(x*.012+y*.09)*3;
          for(let u of [124+24*row,422-9*row]){
            let d=hypot((x-u)*.77,y-(row%2?75:130));v+=9.5*sin(.12*d+i*.08+j)*max(0,1-d/93)
          }
          points.push([x,v])
        }
        let p=points.shift();
        L(i%3?'#0d171e72':'#f4ffff63',1.5+3*r(),...p,...points);L(i%2?'#dcebf873':'#050e154f',.76,p[0],p[1]-1,...points.map(v=>[v[0],v[1]-1]))
      }
      c.fillStyle=G(0,204,'#111c2582','#f2f8ed10','#fcf6e721','#11161d5c','#ffecd847');c.fillRect(0,0,w,h);
      grain(0,0,w,h,5591,'#fff7d522','#0a16212c');end();
      R(5,5,626,194,18,null,'#faf8e5a8',1.7);
      D(593,102,14,silk(579,28),'#181919',1.4);D(593,102,10,'#0d2026','#efc87a',1);
      L('#862316',4.6,594,104,[603,74,633,81]);L('#dd5336',1.5,593,101,[602,72,633,79]);
    });surfaces[j]=canvas;return canvas
  }
  function cloud(offset){
    let gold='#ffdb89',dark='#573f25';
    function segment(x,y,pts){L(dark,5,x,y,...pts);L(gold,2.6,x,y,...pts);L('#fff3c6',.74,x,y-1,...pts)}
    segment(212,281,[[244,250,276,330,351,279],[383,253,393,231,431,241],[496,253,493,296,555,274],[571,273]]);
    for(let i=0;i<3;i++){
      at(265+i*88,289+sin(i*3.8)*38,1,-i*.29);
      segment(0,0,[[37,-13,41,-41,15,-48],[4,-52,-14,-38,-2,-29],[11,-19,17,-37,9,-37]]);end()
    }
    at(0,offset);
    segment(571,273,[[608,273,614,248,649,247],[688,246,702,290,666,301],[649,308,631,287,651,274],[669,272,663,287,655,282]]);
    segment(601,263,[[648,234,686,239,720,262]]);end()
  }
  function draw(){
    bench();if(!base)base=box();c.drawImage(base,0,0,W,H);
    let a=current(),pic=surfaces[stepId]||pattern(stepId);
    at(cx,cy);c.drawImage(pic,-318,-102,w,h);
    if(mode==='fold'&&!done){
      at(0,0);R(-318,-102,w,h,21,null);c.clip();
      at(0,0,1,a.a);at(0,0);R(-486,-460,486,920,0,'#0b181f77');end();
      if(progress>.008){
        at(0,0);c.beginPath();c.rect(-561,-561,561,1122);c.clip();c.rotate(-a.a);c.drawImage(surfaces[stepId+1]||pattern(stepId+1),-318,-102,w,h);c.fillStyle='#09132298';c.fillRect(-318,-102,w,h);end();
        let ratio=cos(progress*PI);
        if(abs(ratio)>.01){
          at(0,0,ratio,0,1);c.beginPath();c.rect(-561,-561,561,1122);c.clip();
          c.rotate(-a.a);c.drawImage(pic,-318,-102,w,h);c.rotate(a.a);
          c.fillStyle=X(-340,340,'#091a2221','#f2fffb8a','#65718429');c.fillRect(-420,-419,420,838);end()
        }
      }
      L('#fee4b5',1.7,0,-420,[0,420]);end();end()
    }
    at(0,0);R(-318,-102,w,h,21,null);c.clip();
    let shine=(clock*147)%1270-635;c.fillStyle=X(shine-108,216,'#ffffff00','#fff5e23f','#ffffff00');c.fillRect(-316,-102,632,204);
    if(flash>0){c.globalAlpha=flash*1.7;c.fillStyle='#fff3d5';c.fillRect(-316,-102,632,204)}
    end();end();
    if(mode==='line'||done==='win'){
      cloud(done?0:snap+align);
      if(!done){
        pulse(571,cy+snap+align,21);D(571,cy+snap+align,8,'#f9cf71','#4b2b14',1.5);
        L('#fae7b794',2.5,571,187,[571,357]);star(571,cy,13,'#fff6bc','#59351b',1.4)
      }
    }else if(!done){
      let u=a.start,v=a.goal;
      at(0,0);c.setLineDash([5,8]);L('#182125',5,u.x,u.y,[v.x,v.y]);L('#ffebb6',2,u.x,u.y,[v.x,v.y]);end();
      let x=mix(u.x,v.x,progress),y=mix(u.y,v.y,progress);
      pulse(x,y,22,deviation>39?'#f48b76':'#ffe696');D(x,y,18,V(x-6,y-8,23,'#fffad4','#ce8942','#502e1a'),'#5b3b20',1.6);
      at(x,y,1,a.a);P('#60371d',null,0,-6,-9,[8,0],[-6,9]);end();
      D(v.x,v.y,24,'#162a2ce0','#fff0ba',1.65);star(v.x,v.y,15+sin(clock*6),'#ffeaa6')
    }
    T('镇 纸',480,426,15,cream);
    R(370,68,220,35,6,'#1d2528ea','#caa56a',1.2);T(mode==='fold'?'翻叠纹样   '+stepId+' / '+folds.length:'云纹镶线',480,85,17,cream);
    caption(done?'云随钢纹，镇纸落案':mode==='fold'?'从金色圆环拖到星光，翻叠这层钢纹':'上下拖动金环，把两侧云纹接成一线');dust()
  }
  return {reset,step,draw,input,inspect,isActive(){return active&&!done}}
}

