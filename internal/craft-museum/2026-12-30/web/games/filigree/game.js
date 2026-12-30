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

  const cx=406,cy=276,red=['#ffd7b9','#f73b37','#9a0c1a','#330418','#ff8160'],jade=['#dffff3','#10dda2','#006d51','#012f38','#73f0cf'],azure=['#e5feff','#27abd8','#2145a0','#151650','#67ceff'],gems=[red,jade,azure],yellow='#ffdb7a';
  const from=(a,r)=>({x:cx+cos(a)*r,y:cy+sin(a)*r});
  const tray=i=>({x:791,y:187+94*i});
  let panel,shape,mode,route,index,pin,count,pos,stones,knots,put,angle;
  function reset(n){
    init(n);panel=null;shape=[8,10,6,9,12,7][row];route=[];stones=[];knots=[];put=index=count=0;mode='wind';pin=null;
    angle=-PI/2+row*TAU/shape;
    let len=ch===0?3+floor(row/2):ch<3?4+row%3:ch<5?6+row%3:9+row%3;
    for(let j=0;j<=len;j++){
      let a=angle+j*(ch===0?PI/8:(ch===5?-.51:PI/shape)),r=ch===0?156:[149,81,142,95][j%4];
      if(ch===4&&j>=4){a=angle+(8-j)*PI/shape;r=j%2?130:61}
      route.push({...from(a,r),cross:(ch>=2&&j>0&&j<len&&j%3===1)?(j+row+ch)%2:null})
    }
    let amount=1+(ch>=3)+(ch>=5);
    for(let i=0;i<amount;i++){
      let p=i?from(-.5*PI+PI*2*(i-1)+PI*(i-1),96):from(0,0);
      stones.push({...p,id:(i+row+ch)%3})
    }
    pos={...route[0]}
  }
  function moveTo(x,y){
    let v=route[index+1],u=route[index];
    if(!v)return;
    let d=hypot(x-u.x,y-u.y),a=hypot(x-v.x,y-v.y),len=hypot(v.x-u.x,v.y-u.y);
    pos={x,y};
    if(a<24){
      index++;pos={...v};sparks(v.x,v.y,'#fff2b5',7);api.note(440*Math.pow(2,index/12),.22,.42,'triangle');
      if(v.cross!==null){owner=null;mode='weave';api.sfx('tick')}
      else if(index===route.length-1){owner=null;mode='inlay';api.sfx('coin')}
    }else if(d>len+65||d+a>len+104){owner=null;pos={...u};miss('金丝绷得太远，从亮环接回')}
  }
  function input(type,x,y,k){
    if(done)return;let r=route[index];
    if(type==='down'){
      if(owner!==null)return;
      if(mode==='weave'){
        if(abs(y-294)>31||abs(x-775)>101)return;
        if((x<775?0:1)!==r.cross){miss('再看一眼纹样，换个方向穿丝');return}
        knots.push({...r});sparks(r.x,r.y);mode='wind';notice=null;api.sfx('stamp',.49);return
      }
      if(mode==='wind'){
        if(hypot(x-r.x,y-r.y)>38)return;pos={...r}
      }else{
        let i=gems.findIndex((_,i)=>hypot(x-tray(i).x,y-tray(i).y)<37);
        if(i<0||stones.slice(0,put).some(q=>q.id===i))return;
        pin=i;pos={x,y}
      }
      active=true;owner=k;notice=null;api.sfx('slide',.46);return
    }
    if(owner!==k)return;
    if(type==='cancel'){pin=null;owner=null;pos={...r};return}
    if(mode==='wind'){
      moveTo(x,y);
      if(type==='up'){owner=null;pos={...route[index]}}
    }else if(mode==='inlay'){
      pos={x,y};
      if(type==='up'){
        let h=stones[put];
        if(hypot(x-h.x,y-h.y)<41&&pin===h.id){
          put++;api.sfx('glass');sparks(h.x,h.y,gems[h.id][4],24);
          if(put===stones.length)finish(true,'绕丝 '+index+' 处，嵌宝 '+put+' 颗')
        }else miss(pin!==h.id?'宝石的颜色要和座口相同':'宝石要对准闪光的座口');
        pin=null;owner=null
      }
    }
  }
  function inspect(){return {mode,done,route:route.map(v=>({...v})),index,put,gem:stones[put]?{...stones[put]}:null,trays:gems.map((_,i)=>tray(i)),errors}}
  function step(dt){tick(dt)}
  function gem(x,y,r,id,a=0){
    const palette=gems[id];at(x,y,r/24,a);cast(2,3,33,30);D(0,0,26,silk(-26,52),'#76411e',1);D(0,0,23.2,V(-8,-9,34,...palette));
    for(let i=0;i<12;i++){
      let a=TAU*i/12,b=a+PI/6,u=cos(a)*23,v=sin(a)*23;
      P(palette[(i*7+4)%5]+(i%3?'9f':'67'),'#fffab726',.4,u,v,[cos(b)*23,sin(b)*23],[cos(b-.25)*13,sin(b-.25)*13]);
      P(palette[(i+1)%5]+'58',null,0,u,v,[cos(b-.25)*13,sin(b-.25)*13],[cos(a-.25)*13,sin(a-.25)*13])
    }
    D(0,0,13,V(-5,-6,21,palette[4],palette[1],palette[2]),'#fffdd08c',.66);
    O(-7,-10,7,3,'#fff8dfdf',null,0,-.65);D(-13,-3,1.55,'#fffbed');
    L(palette[4],1.2,14,5,[11,11,5,14]);end()
  }
  function bezel(x,y,r){
    D(x,y,r+8,silk(x-r-7,r*2+14),'#432313',1.7);
    D(x,y,r+4,'#71441f','#fff2b1',1);D(x,y,r+1,'#321b14','#dfa450',2);
    for(let i=0;i<22;i++){let a=i*TAU/22,u=x+(r+6)*cos(a),v=y+(r+6)*sin(a);D(u,v,2.8,V(u-1,v-1,4,'#fff6c4','#c9842c','#6e421e'))}
  }
  function wire(path,w=3){
    for(let [t,h,s] of [[0,w+1.8,'#46280e'],[0,w,'#d79331'],[-.67,w*.45,'#ffefb3']]){
      at(0,t);L(s,h,...path);end()
    }
  }
  function makePanel(){
    return layer(W,H,()=>{
      cast(cx,cy+35,272,193);R(162,73,488,404,63,G(73,404,'#c19968','#4a2f22','#864f29','#46281e'),'#261713',2.8);
      R(169,80,474,388,60,V(373,232,319,'#214d49','#163734','#102525','#071416'),'#dcaf66',2.6);
      at(0,0);c.clip();grain(167,80,478,402,14048,'#ecfbf710','#06121129');end();
      for(let i of [-1,1])for(let j of [-1,1]){
        at(cx+i*192,cy+j*156,i,0,j);
        L('#e0b462',1.35,-59,24,[-12,24],[28,24,28,-14],[28,-40]);
        L('#9c7a43',1.3,-44,17,[7,17],[7,-11],[-8,-11],[-8,2],[18,2],[18,-20]);star(-19,-16,6,'#d29d5d');end()
      }
      cast(cx+5,cy+10,203,191);
      for(let a of [174,172,166,154,65,61,47,42]){
        D(cx,cy,a,null,'#442512',5);D(cx,cy,a,null,silk(cx-a,a*2),3.8);D(cx,cy,a-1.5,null,'#ffe29c',.6)
      }
      for(let i=0;i<144;i++){let a=TAU*i/144,r=160+sin(a*shape)*2,x=cx+r*cos(a),y=cy+r*sin(a);
        D(x,y,2.55,V(x-1,y-1,3.4,'#fffbcb','#e1a844','#65350e'))}
      for(let j=0;j<shape;j++){
        at(cx,cy,1,j*TAU/shape);let w=255/shape;
        for(let d of [-1,1]){
          at(0,0,d,0,1);
          for(let k=0;k<3;k++)wire([0,-34-k*7,[w*1.32-k*6,-69,w*.98-k*5,-119,0,-151+k*6]],3.7-k*.8);
          let line=[0,-111];for(let k=0;k<48;k++){let a=k*.225,r=(48-k)*.208;line.push([w*.32+r*sin(a),-91-r*cos(a)])}wire(line,1.95);
          for(let i=0;i<11;i++){let u=(1-i/14)*w*.74,v=-109-i*3.55;D(u,v,1.2,'#ffdf80')}
          end()
        }
        gem(0,-112,8.4,(j+row+ch)%3);
        for(let i=0;i<6;i++){let a=PI*i/6;D(10*cos(a),-81+10*sin(a),1.75,'#fff5c4')}
        at(0,0,1,PI/shape);wire([0,-54,[20,-77,12,-89,0,-141],[-12,-89,-20,-77,0,-54]],2.4);
        gem(0,-131,6,1);D(0,-148,3,'#f4d66e');end();end()
      }
      for(let i=0;i<30;i++){let p=from(TAU*i/30,53);D(p.x,p.y,3.1,V(p.x-1,p.y-1,4,'#fffcca','#b97820','#3f1e09'))}
      for(let s of stones)bezel(s.x,s.y,27);
      cast(791,294,99,181);R(727,116,128,322,49,G(116,322,'#c19359','#774520','#461e0c'),'#22150e',3);
      R(734,123,114,302,48,V(790,263,161,'#4b3124','#201614','#39251b'),'#f0c98e',1.8);
      for(let i=0;i<3;i++){let p=tray(i);bezel(p.x,p.y,29)}
    })
  }
  function draw(){
    bench();if(!panel)panel=makePanel();c.drawImage(panel,0,0,W,H);
    for(let i=0;i<3;i++){
      let p=tray(i);
      if(pin!==i&&!stones.slice(0,put).find(s=>s.id===i))gem(p.x,p.y,26,i)
    }
    for(let j=0;j<index;j++){let u=route[j],v=route[j+1];wire([u.x,u.y,[mix(u.x,v.x,.5)+9,mix(u.y,v.y,.5)-6,v.x,v.y]],4.4)}
    for(let p of knots){
      at(p.x,p.y,1,p.cross?.52:-.52);wire([-14,0,[0,-5,14,0]],4.5);end()
    }
    if(mode!=='inlay'){
      let r=route[index],v=route[index+1];
      for(let j=index+1;j<route.length;j++){
        let a=route[j-1],b=route[j];
        at(0,0);c.setLineDash([3,7]);L('#261914cc',5.4,a.x,a.y,[b.x,b.y]);L('#ffedbf',2,a.x,a.y,[b.x,b.y]);end();
        D(b.x,b.y,11,j===index+1?'#157f7f':'#4e3524',j===index+1?'#c5fff0':'#ffd274',2);D(b.x,b.y,5,j===index+1?'#fffce3':'#dfaa53');if(j===index+1)pulse(b.x,b.y,14,'#adfff0')
      }
      if(owner!==null)wire([r.x,r.y,[mix(r.x,pos.x,.5)+4,mix(r.y,pos.y,.5)+10,pos.x,pos.y]],4);
      let b=owner!==null?pos:r;
      halo(b.x,b.y,37,'#ffd744b6');D(b.x,b.y,14,'#673b1d','#fde787',2);pulse(b.x,b.y,18);star(b.x,b.y,10,'#fff5d2');
      let h=(clock*.85)%1;D(mix(r.x,v.x,h),mix(r.y,v.y,h),4.2,'#ffe263','#603314',1.4);
      if(mode==='weave'){
        R(660,199,231,147,15,'#382319f7','#ebca8c',1.5);T('这里要'+(r.cross?'下穿':'上压'),775,236,22,'#fff1bc');
        for(let i=0;i<2;i++){R(674+i*106,265,96,57,10,G(265,57,'#ffe4a2','#c48c3f'),'#5e3f24',2);T(i?'下穿':'上压',722+i*106,294,20,'#311d10')}
      }
    }
    for(let i=0;i<put;i++){let p=stones[i];gem(p.x,p.y,27,p.id);for(let j=0;j<4;j++){let a=PI*.5*j+.81,x=p.x+22*cos(a),y=p.y+22*sin(a);D(x,y,3.4,silk(x-3.4,6.8))}}
    if(!done&&mode==='inlay'){
      let t=stones[put],v=tray(t.id);pulse(t.x,t.y,29, gems[t.id][4]);D(t.x,t.y,17,gems[t.id][2],gems[t.id][4],2);
      star(t.x,t.y,11,gems[t.id][4]);if(ch<3&&pin===null)pulse(v.x,v.y,33);
      if(pin!==null)gem(pos.x,pos.y,29,pin,.1*sin(clock*7))
    }
    let glow=from(clock*.43,172);star(glow.x,glow.y,10,'#ffefad');
    let s=mode==='inlay'?'嵌宝  '+put+' / '+stones.length:'盘丝  '+index+' / '+(route.length-1);
    R(713,70,156,36,8,'#27180fdf','#e9bc78');T(s,791,88,18,'#ffebae');
    caption(done?'金丝成锦，珠光生辉':mode==='weave'?'看交叉处的提示，选择金丝从哪边穿过':mode==='inlay'?'把'+['红','绿','蓝'][stones[put].id]+'宝石拖到同色座口':'从亮环拖过闪光的点，可以停手接着绕');dust()
  }
  return {reset,step,draw,input,inspect,isActive(){return active&&!done}}
}

