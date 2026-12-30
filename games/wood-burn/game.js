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

  const cx=373,cy=272,coal='#431f12',warm='#ffdb83',wood='#eed197',temper=[.66,1,1.49],limit=[.79,.65,.58,.56,.47,.42],names=['低','中','高'];
  let panel,index,power,trails,setup,t,tHalf,q,atX,scorch,marks,cooling,last;
  function reset(n){
    init(n);panel=null;index=0;power=1;marks=[];cooling=0;last=0;
    let count=1+(ch>=1)+(ch>=4);
    setup=Array.from({length:count},(_,i)=>{
      let a=(i+row+ch)%3,l=ch<1?1:a,r=ch>=3?(a+1+(row%2))%3:a;
      if(ch===0)r=1;
      let x=[252,245,271][i],y=[374,194,404][i],w=[242,256,204][i];
      let b=ch<2?1:ch===2?l:(ch+row+i)%3;
      return {x,y,w,tone:[l,r],heat:b,amp:[5,22,7][i]+row*.8}
    });restart()
  }
  function restart(){last=q=t=atX=scorch=0;tHalf=null;trails=[]}
  function part(){return setup[index]||setup.at(-1)}
  function curve(p,a){return p.y+p.amp*sin(a*PI)*(cos(a*PI*1.8+row*.6)*.4+(p.y===194?-1:.75))}
  function target(p,i){return (.74*p.w/242)*temper[p.tone[i]]/temper[power]}
  function pace(p){
    return t<target(p,0)?.5*t/target(p,0):min(1,.5+.5*(t-target(p,0))/target(p,1))
  }
  function stop(msg){owner=null;cooling=.4;miss(msg,6);restart()}
  function input(type,x,y,k){
    if(done)return;let p=part();
    if(type==='down'){
      if(owner!==null)return;
      let i=names.findIndex((v,i)=>abs(x-664-89*i)<39&&abs(y-371)<34);
      if(i>=0){power=i;active=true;api.sfx('tick');notice=null;return}
      if(hypot(x-p.x,y-p.y)>49)return;
      active=true;owner=k;notice=null;cooling=0;restart();api.sfx('hiss',.44);return
    }
    if(k!==owner)return;
    if(type==='cancel'){restart();owner=null;return}
    let d=clamp((x-p.x)/p.w,0,1);
    if(d>=.5&&tHalf===null)tHalf=t;
    if(d>q+.006){
      let burned=(t-last)*temper[power]/max(.006,d-q)/1.48;
      scorch=mix(scorch,clamp(burned,.15,2.06),.27);
      trails.push({a:q,b:d,depth:scorch});q=d;last=t
    }
    if(type==='up'){
      if(d<.85||tHalf===null){stop('这笔短了，向右拖到末端再松手');return}
      let a=tHalf/target(p,0),b=(t-tHalf)/target(p,1);
      if(min(a,b)<1-limit[ch]||max(a,b)>1+limit[ch]*1.42){
        stop(min(a,b)<1-limit[ch]?'烙色偏浅，慢些走或调高笔温':'烙色偏深，走快些或调低笔温');return
      }
      marks.push({p,trails});owner=null;api.sfx('stamp',.44);sparks(p.x+p.w,p.y,'#f9cd78',10);index++;restart();
      if(index===setup.length)finish(true,'深浅合意，烙成 '+index+' 道纹')
    }
  }
  function step(dt){
    tick(dt);cooling=max(0,cooling-dt);
    if(done||owner===null)return;
    t+=dt;
    if(t>target(part(),0)+target(part(),1)+1.53)stop('停笔过久，移快些再试')
  }
  function inspect(){let p=part();return {done,index,power,heat:p.heat,start:{x:p.x,y:p.y},span:p.w,seconds:[target(p,0),target(p,1)],progress:q,errors}}
  function plaque(){
    return layer(655,494,()=>{
      let r=seed(level*67);
      cast(cx+13,cy+35,248,198);
      at(cx,cy);
      function ring(d,f,s,l){
        let a=[];for(let j=0;j<180;j++){
          let t=j*TAU/180,v=d*(1+sin(t*8)*.012+cos(13*t)*.009+sin(3*t)*.016)+sin(t*11+row)*1.2;
          a.push([v*cos(t)*1.12,v*sin(t)])
        }
        P(f,s,l,...a[0],...a.slice(1),a[0])
      }
      at(0,10);ring(196,G(-167,354,'#794320','#3a180c','#703c1b'),'#291407',2);end();
      ring(196,X(-217,400,'#44250f','#995e2c','#2f190d','#75411c','#281109'),'#381d0b',2);
      for(let i=0;i<390;i++){
        let a=r()*TAU,u=181+r()*11;
        L(i%2?'#1f0e09a9':'#df944d6b',.4+r()*2.4,u*cos(a)*1.12,u*sin(a),[(u+4)*cos(a-.025)*1.12,(u+4)*sin(a-.025)])
      }
      ring(184,V(-67,-72,275,'#f8d99c','#e7b775','#c18346'),'#e8b870',2.66);
      at(0,0);c.clip();
      for(let i=0;i<86;i++){
        at(-23+sin(i*.133)*4,8,.92+i*.003,.01,.96);
        ring(2.5*i,'#ffeca303',i%3?'#99481c21':'#ffe8a832',.5+r()*1.6);end()
      }
      grain(-206,-183,412,363,13068,'#fff5b62b','#7c33152c');
      for(let i=0;i<85;i++){
        let x=r()*386-193,y=r()*346-173;L('#7435171a',.6,x,y,[x+20,y-1.7,x+38,y+.9,x+56,y])
      }
      D(79,-82,55,'#fff0b458','#974e284f',1.6);
      for(let i=0;i<46;i++){
        let a=r()*TAU,d=117+53*r();star(cos(a)*d,sin(a)*d,r()*3.5+1,'#88411e88')
      }
      for(let j of [-1,1]){
        at(j*147,97,j,0,1);L(coal,6,-33,8,[3,-4,3,-38,49,-62]);L('#874522',2,-33,7,[3,-7,3,-40,49,-63]);
        for(let i=0;i<11;i++){
          at(3+i*4,-15-i*4,1,i%2?-1.2:.45);P('#673115',null,0,0,0,[-8,-13,-3,-23,3,-29],[9,-9,6,-8,0,0]);L('#d49552',.73,1,-3,[2,-21]);end()
        }end()
      }
      let scale=1-row*.022;
      at((row%3-1)*18,7+row*2,scale,.027*(row-2));
      O(0,32,63,72,V(-23,8,117,'#f1c485','#c28342','#69300e'),coal,3);
      for(let j of [-1,1]){
        at(j*49,47,1,.21*j);O(0,0,25,52,G(-45,99,'#7b3f1d','#431e0b','#a86832'),coal,2);
        for(let k=0;k<8;k++)L('#d89954',.86,-18+k*4,-32,[2+k,4,6,43]);end()
      }
      for(let i=0;i<6;i++)for(let j=-2;j<=2;j++){
        let x=13*j+(i%2?4:-3),y=19+i*12-sin(j*1.95)*3;
        L('#643213',2,x-5,y,[x,y+11,x+5,y]);L('#f4c997',1.2,x-5,y+3,[x,y+15,x+5,y+3])
      }
      P(G(-88,123,'#4a2411','#8e4b20','#45210d'),coal,3,-61,-101,[-35,-81,0,-88,20,-80],[67,-105],[58,-61],[92,-3,46,23,6,25],[-55,27,-86,-21,-57,-60]);
      for(let j of [-1,1]){
        at(30*j,-30,j,0,1);
        O(0,0,38,42,V(-4,-8,45,'#f8d593','#f1bc76','#894d20'),coal,1.7,-.32);
        for(let i=0;i<60;i++){
          let a=i*.105,k=31+r()*7;L(i%3?'#673511ce':'#ffe7acbc',1,24*cos(a),24*sin(a),[k*cos(a),k*sin(a)])
        }
        D(0,0,22,coal);D(0,0,17,V(-6,-10,25,'#fff0af','#e59033','#753615'));D(-1,1,13,'#25150c');
        D(-7,-7,4.7,'#fff3d5');D(6,4,1.8,'#ffd787');
        L('#401e0c',3.6,-32,-11,[-11,-51,31,-37]);end()
      }
      P('#bd742f',coal,2,0,-3,[-10,-16],[0,-25],[10,-16]);L('#ffc164',1.3,0,-19,[0,-8]);
      if(row%2)for(let j of [-1,1]){at(30*j,-30,j,0,1);L('#613716',5,-25,-11,[6,-31,32,-27]);L('#e3b671',1.4,-24,-13,[2,-32,31,-28]);end()}
      for(let j=0;j<2;j++)for(let k=0;k<3;k++)O((j?16:-27)+6*k,95,3.6,9,'#c68747',coal,1.5,.18);end();
      end();end()
    })
  }
  function trace(p,trail){
    for(let mark of trail){
      let x=p.x+p.w*mark.a,u=p.x+p.w*mark.b,d=mark.depth,y=curve(p,mark.a),v=curve(p,mark.b);
      L('#74391235',10,x,y,[u,v]);L(d<.8?'#925223':d<1.26?'#692e12':'#381609',3.6+d*1.61,x,y,[u,v]);L('#e6a75b99',.72,x,y+2,[u,v+2])
    }
  }
  function draw(){
    bench();if(!panel)panel=plaque();c.drawImage(panel,0,0,655,494);
    for(let {p,trails} of marks){
      trace(p,trails);
      if(p.y!==374)for(let j=0;j<8;j++){
        let a=.08+j*.12,b=curve(p,a);at(p.x+a*p.w,b,.88,.66+sin(j+level)*.29,j%2?-.71:.71);
        P('#743512',null,0,0,0,[-8,-13,-5,-26,2,-31],[10,-16,5,-7,0,0]);L('#ce934f',.91,0,-2,[1,-27]);end()
      }
    }
    let p=part(),a=pace(p),x=p.x+p.w*q,y=curve(p,q),d=target(p,0)+target(p,1),i=q<.5?0:1;
    if(!done){
      for(let j=0;j<28;j++){
        let a=j/28,b=(j+.55)/28;L('#fff2bb',3,p.x+p.w*a,curve(p,a),[p.x+p.w*b,curve(p,b)])
      }
      trace(p,trails);
      if(owner===null)pulse(x,y,25);
      let targetX=p.x+p.w*a,targetY=curve(p,a);D(targetX,targetY,11,warm,coal,1.4);star(targetX,targetY,8,'#fff9db');
      if(owner===null)star(p.x+p.w,p.y,12,'#fff4cb',coal,1.1);
      if(owner!==null){
        P('#ffda54','#502413',1.3,targetX,targetY+14,[targetX-8,targetY+26],[targetX+8,targetY+26]);
        halo(x,y,23,'#ff732bd4');for(let j=0;j<6;j++){
          let b=(clock*1.23+j*.17)%1;O(x+sin(j+b*8)*11,y-b*69,b*9,4+b*7,'#fff9e52b',null,0,.52)
        }
      }
      at(x,y,.95,q>.65?-.59:-2.53);
      P(G(-7,14,'#342215','#f3af50','#c44a22','#3f160c'),'#4e220d',1.3,0,0,[29,-6],[41,-6],[41,6],[25,6]);
      R(29,-10,54,20,4,G(-10,20,'#402918','#dad6ce','#756e67','#27252b'),'#33211a',1.45);
      R(65,-16,104,32,13,G(-16,32,'#311711','#ce7b3b','#7c421e','#3a1e11'),'#331509',1.5);
      for(let i=0;i<6;i++)R(60+i*6,-17,5,34,2,G(-17,34,'#1a1110','#716353','#2a1b12','#4a3727'),'#221610',1);end()
    }
    cast(751,345,180,143);R(610,120,290,318,23,G(120,318,'#63361c','#342316','#211711'),'#2a190e',2);
    R(619,128,272,299,17,null,'#cba169',1.5);
    T('烙色参考   '+min(index+1,setup.length)+' / '+setup.length,755,159,19,'#fff2d1');
    R(642,185,223,63,12,G(185,63,'#f7cf8e','#d99149'),'#392116',2);
    for(let j=0;j<2;j++){
      let u=651+105*j,b=p.tone[j];L(['#99531d','#703012','#401803'][b],6.2+b*2,u,202,[u+96,202]);T(['浅色','中色','深色'][b],u+49,225,16,coal)
    }
    let tag=done?'烙色完成':owner===null?'建议用'+names[p.heat]+'温，约 '+d.toFixed(1)+' 秒':abs(a-q)<.13?'保持这个速度':a>q?'跟上金点':'放慢一点';
    T(tag,754,277,17,'#f8d894');T('笔 温',754,319,18,'#ffeed0');
    for(let j=0;j<3;j++){
      let selected=power===j,x=664+j*89;R(x-38,343,76,57,13,selected?G(343,57,'#ffeea5','#d68936'):G(343,57,'#6b4a31','#3d291b'),selected?'#ffdb88':'#a57b4d',1.7);
      T(names[j],x,372,21,selected?coal:wood)
    }
    caption(done?'木纹留影，一只小鸮栖在枝头':'从左端亮环开始，跟金点向右拖，走慢颜色深');dust()
  }
  return {reset,step,draw,input,inspect,isActive(){return active&&!done}}
}

