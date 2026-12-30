export function createGame(api) {
  'use strict';
  const {W,H}=api;
  let c=api.ctx;
  const layers=new Map();
  function reuse(name,key,x,y,w,h,fn){
    if(!api.surface){fn();return}
    const scale=api.dpr>1?2:1;
    let layer=layers.get(name);
    if(!layer){
      const el=api.surface(w*scale,h*scale);
      layer={el,ctx:el.getContext('2d'),key:null};layers.set(name,layer);
    }
    if(layer.key!==key){
      const main=c;c=layer.ctx;c.save();
      c.clearRect(0,0,w*scale,h*scale);c.scale(scale,scale);c.translate(-x,-y);c.lineJoin=c.lineCap='round';
      try{fn();layer.key=key}finally{c.restore();c=main}
    }
    c.drawImage(layer.el,x,y,w,h);
  }
  const {PI,sin,cos,abs,max,min,hypot,sqrt,pow,atan2}=Math,T=2*PI;
  const cl=(v,a=0,b=1)=>max(a,min(v,b)),mix=(a,b,t)=>a+(b-a)*t;
  const ease=x=>{const v=cl(x);return v*v*(3-2*v)};
  const dist=(a,b)=>hypot(a.x-b.x,a.y-b.y);
  const pos=(x,y)=>({x,y});
  function rand(seed){let z=seed|0;return ()=>{z=(Math.imul(1664525,z)+1013904223)>>>0;return z/4294967296}}
  const sfx=(s,v=.6)=>api.sfx(s,v);
  let n,ch,k,t,live,done,miss,drag,toast,hold,seed,sparks,finalLabel,finishAt,failed;
  function tell(txt,dur=1.04){toast=txt;hold=dur}
  function bad(txt){
    if(done)return;
    miss++;tell(txt,1.05);sfx('bad',.57);api.buzz();
    if(miss>=4)end(0,'返工次数过多');
  }
  function end(stars,summary){
    if(done)return;
    done=true;failed=stars===0;finishAt=t;finalLabel=summary;drag=null;
    if(stars>0){sfx('bell',.67);api.buzz()}
    api.finish(stars,summary);
  }
  function win(label,penalty=0){
    const stars=max(1,3-miss-penalty);
    end(stars,label+' · 返工 '+miss+' 次');
  }
  function burst(x,y,col,num=8,v=60){
    for(let i=0;i<num&&sparks.length<100;i++){
      const a=seed()*T,b=v*(.3+seed()*.7);
      sparks.push({x,y,vx:cos(a)*b,vy:sin(a)*b-75,r:.7+seed()*2,t:.47+seed()*.33,col});
    }
  }
  function grad(x,y,X,Y,...colors){
    const g=c.createLinearGradient(x,y,X,Y);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
  }
  function glow(x,y,r,...colors){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
  }
  function paint(f,l,w=1){if(f){c.fillStyle=f;c.fill()}if(l){c.strokeStyle=l;c.lineWidth=w;c.stroke()}}
  function oval(x,y,rx,ry,f,l=null,w=1,a=0){
    c.beginPath();c.ellipse(x,y,max(.01,rx),max(.01,ry),a,0,T);paint(f,l,w);
  }
  function line(x,y,X,Y,l,w=1){
    c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);paint(null,l,w);
  }
  function insideContour(points){
    // Flatten short Bezier paths once, then test each tiny speck against that boundary.
    const edges=[];let [x,y]=points[0];
    for(let i=1;i<points.length;i++){
      const q=points[i],N=q.length===2?1:18,ax=x,ay=y;
      for(let j=1;j<=N;j++){
        const v=j/N,u=1-v;
        const f=(a,k)=>q.length===2?q[k]:q.length===4?u*u*a+2*u*v*q[k]+v*v*q[k+2]:u*u*u*a+3*u*u*v*q[k]+3*u*v*v*q[k+2]+v*v*v*q[k+4];
        const xx=f(ax,0),yy=f(ay,1);
        edges.push([x,y,xx,yy]);x=xx;y=yy
      }
    }
    edges.push([x,y,...points[0]]);
    return (px,py)=>{
      let inside=false;
      for(let j=0;j<edges.length;j++){
        const e=edges[j];
        if((e[1]>py)!==(e[3]>py)&&px<(e[2]-e[0])*(py-e[1])/(e[3]-e[1])+e[0])inside=!inside
      }
      return inside
    }
  }
  function path(points,f=null,l=null,w=1,closed=false){
    c.beginPath();c.moveTo(points[0][0],points[0][1]);
    for(let i=1;i<points.length;i++){
      const p=points[i];if(p.length===2)c.lineTo(...p);else if(p.length===4)c.quadraticCurveTo(...p);else c.bezierCurveTo(...p);
    }
    if(f||closed)c.closePath();paint(f,l,w);
  }
  function at(x,y,angle,fn,sx=1,sy=sx){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(sx,sy);fn();c.restore();
  }
  function wash(col,x=0,y=0,w=W,h=H){c.fillStyle=col;c.fillRect(x,y,w,h)}
  function shadow(x,y,w,h,alpha=.42){
    at(x,y,0,()=>oval(0,0,w,w,glow(0,0,w,'rgba(27,10,5,'+alpha+')','#2c160900')),1,h/w);
  }
  function bg(colors,darken=.08){
    const im=api.images&&api.images.scene;
    if(im){
      const scale=max(W/im.width,H/im.height),w=im.width*scale,h=im.height*scale;
      reuse('background',im,0,0,W,H,()=>{
        c.drawImage(im,(W-w)/2,(H-h)/2,w,h);wash('rgba(20,7,3,'+darken+')');
      });
    }else wash(grad(0,0,W,H,...colors));
  }
  function text(s,x,y,size=17,col='#ffefcd',maxW=376,weight=600,align='center'){
    api.text(s,x,y,size,col,weight,maxW,align);
  }
  function head(hint,status){
    if(failed)status='已返工 '+miss+' 次';
    wash(grad(0,50,0,176,'#1b0e09ee','#211309d9','#25150b00'),0,50,W,126);
    c.save();text(done?finalLabel:hold>0?toast:hint,210,87.5,21,'#180802cc',384,750);
    text(done?finalLabel:hold>0?toast:hint,210,86,21,hold>0&&!done?'#ffdb8a':'#fff8e9',384,750);
    text(status,210,118,14,'#f9dfa9',372);c.restore();
  }
  function ring(x,y,r,col='#ffedb5',pulse=true){
    const v=pulse?2.4*sin(t*4):0;
    c.save();oval(x,y+1.1,r+v,r+v,null,'#39200c94',4.2);
    oval(x,y,r+v,r+v,null,col,2.1);c.restore();
  }
  function dash(a,b,col='#fff1c8',w=2){
    c.save();c.setLineDash([5,6]);line(a.x,a.y,b.x,b.y,col,w);c.restore();
  }
  function arrow(a,b,col='#fff2bf'){
    const d=atan2(b.y-a.y,b.x-a.x);
    c.save();
    const border=col[1]==='f'?'#301705c9':'#fff6d9df';
    dash(a,b,border,4.75);dash(a,b,col,2.5);
    at(b.x,b.y,d,()=>{
      path([[-11,-6],[0,0],[-11,6]],null,border,5.4);
      path([[-11,-6],[0,0],[-11,6]],null,col,2.8);
    });c.restore();
  }
  function ribbon(txt,y=716){
    if(failed)txt='留意光圈和箭头，再来一次';
    wash(grad(0,y-52,0,y+45,'#20100900','#201009a8','#201009d5'),0,y-52,W,H-y+52);
    text(txt,210,y,16,'#fff3d4');
  }
  const names=['兔','猪','鼠','牛','虎','龙','蛇','马','羊','猴','鸡','狗'];
  let mode,animal,breathe,goal,mark,period,balloon,features,feature,extra,cuts,streak,progress,lastBeat,squeeze,tail,neck,accent,tip;
  function init(){
    animal=(n-1)%12;mode='breath';goal=1+Math.floor(k/2)+min(ch,2);
    breathe=0;period=1.12-.036*k-.045*ch;lastBeat=0;mark=0;
    balloon=.83;feature=cuts=progress=squeeze=extra=0;features=[];streak=[];neck=1;
    accent=['#feda79','#ffbd44','#ffcf84','#ffc845','#fab35e','#ffe699'][k];
    tail=Array.from({length:17},(_,i)=>pos(131+i*6.2,365+27*sin(i*PI/16)-i*.63));
    if(ch>=1){
      features.push({from:pos(275,267),to:pos(295+k*3,218-k*3),name:'顶鬃'});
      if(k>=2||ch>=3)features.push({from:pos(99,374),to:pos(58,331-k*4),name:'尾尖'});
    }
    tip=pos(210,541);
  }
  function spot(){return ch>=2&&breathe%2?pos(266,320):pos(182,404)}
  function next(){
    if(feature<features.length)mode='stretch';
    else if(ch>=3&&cuts<2)mode='snip';
    else if(ch>=4&&progress<tail.length)mode='paint';
    else mode='pinch';
  }
  function state(){
    return {animal,mode,breathe,goal,mark,period,spot:spot(),feature,need:features[feature],cuts,tail,squeeze,neck};
  }
  function begin(p){
    if(mode==='breath'){
      drag=null;
      if(dist(p,spot())>66){bad('轻点糖坯上的亮圈');return}
      if(breathe>0&&abs(mark-1)>.34-.013*k-.012*ch){bad('等收缩的光圈与金圈重合');return}
      breathe++;lastBeat=t;balloon+=.17/goal;extra=.11;sfx('pop');burst(p.x,p.y,accent,6,42);
      if(breathe>=goal)next();return;
    }
    if(mode==='stretch'){
      if(dist(p,features[feature].from)>35){drag=null;tell('从亮起来的位置捏起');return}
      sfx('slide');
    }else if(mode==='paint'){
      if(dist(p,tail[0])>31){drag=null;tell('从金线左端落笔');return}
      progress=1;streak=[p];sfx('drop');
    }else if(mode==='pinch'){
      if(p.y<490||p.y>600||p.x<225){drag=null;tell('从右侧的金珠向左划');return}
      neck=1;
    }else if(mode==='snip'){
      const x=140+cuts*92;if(abs(p.x-x)>41||p.y<441){drag=null;tell('从足底向上剪');return}
      sfx('tap');
    }
  }
  function motion(p,old){
    if(mode==='paint'){
      while(progress<tail.length&&dist(p,tail[progress])<22-k*.94)progress++;
      if(dist(streak.at(-1),p)>3&&streak.length<140)streak.push(p);
    }
    if(mode==='pinch')neck=cl(1-(drag.start.x-p.x)/132,.04,1);
  }
  function cancel(){
    if(mode==='paint'){streak=[];progress=0}
    if(mode==='pinch')neck=1;
  }
  function release(p){
    if(mode==='stretch'){
      const q=features[feature];
      if(dist(p,q.to)>24-k*1.2-ch*.7){bad('捏住糖尖，拉进光圈');return}
      q.end=p;feature++;sfx('tick');next();return;
    }
    if(mode==='paint'){
      if(progress<tail.length||dist(p,tail.at(-1))>26){cancel();bad('沿腹部整条线勾过去');return}
      sfx('stamp');next();return;
    }
    if(mode==='snip'){
      if(drag.start.y-p.y<40||abs(p.x-(140+cuts*92))>28||p.y>446){
        bad('从足底竖直向上剪开');return;
      }
      cuts++;sfx('zip');next();return;
    }
    if(mode==='pinch'){
      const v=t-drag.age;
      if(neck>.27||abs(p.y-541)>36){neck=1;bad('从右向左横划过整段糖颈');return}
      if(ch===5&&abs(v-.88)>.31-k*.024){neck=1;bad(v<.88?'慢一点，等圆环走满':'时间太久，及时收手');return}
      squeeze=cl(v);neck=0;burst(210,542,accent,11);win('糖'+names[animal]+'成形');
    }
  }
  function update(dt){
    mark=(t-lastBeat)%period/period*2;extra=max(0,extra-dt*.34);
  }
  function sugar(points,cx,cy,r,dark=false){
    const color=glow(cx-r*.27,cy-r*.46,r*1.57,dark?'#ffd373ef':'#fff1b3eb',accent+'ed','#e08217e6','#913009e6','#ffc758b3');
    path(points,color,'#6c200ada',3);path(points,null,'#fff6be95',1.54,true);
    const contain=insideContour(points);c.save();
    const rp=rand(Math.floor(cx*67+cy));
    for(let i=0;i<32;i++){
      const x=cx+(rp()-.5)*r*2.4,y=cy+(rp()-.5)*r*2.1,u=.35+rp()*1.23;
      if(contain(x,y))oval(x,y,u,u,'#7631012d','#fff4b587',.56);
    }
    c.restore();
  }
  function drop(x,y,w,h,a=0,dark=false){
    at(x,y,a,()=>{
      const s=[[-w,0],[-w,-h*1.3,w,-h*1.3,w,0],[w,h*1.33,-w,h*1.33,-w,0]];
      sugar(s,0,0,(w+h)*.48,dark);
      oval(-w*.38,-h*.49,w*.26,h*.08,'#fffbe2cc',null,1,-.51);
      oval(w*.54,h*.33,w*.09,h*.2,'#fff0c079',null,1,.44);
    });
  }
  function strand(points,w){
    path(points,null,'#762d09',w+2);path(points,null,'#e79330',w);path(points,null,'#ffe697',w*.39);path(points,null,'#fffbe0b3',max(1,w*.11));
  }
  function animalBody(){
    const b=animal,r=balloon+extra*.72;
    const eye=(x,y)=>{oval(x,y,6,7.4,'#371807','#9c4012',1.2);oval(x-1.8,y-2,1.8,1.8,'#fffce5')};
    c.save();c.translate(210,394);c.scale(r,r);c.translate(-210,-394);
    if(b===1||b===2||b===9||b===6)
      strand([[104,392],[7,417,44,264,101,304],[144,343,63,348,77,319]],b===2?5:b===6?23:9);
    else if(b===10)for(let j=0;j<4;j++)drop(100+j*6,323-j*13,15,65,-.76+j*.22,true);
    else if(b===0)drop(91,382,24,26,.25);
    else strand([[109,390],[51,359,106,291,50,304]],b===5?16:11);
    if(b!==6){
      for(let j=0;j<2;j++){
        const x=140+j*92;
        if(cuts>j||ch<3){
          drop(x+11,444,16,47,-.18,true);drop(x-8,452,17,42,.17);
          drop(x-2,490,20,8,-.2,true);
        }else drop(x,454,24,42,0,true);
      }
    }else{
      drop(170,456,91,29,0,true);
      for(let j=0;j<cuts;j++){
        const x=140+j*92;
        path([[x-8,473],[x-2,462,x+8,449]],null,'#783510',4);
        path([[x-6,473],[x,462,x+10,449]],null,'#ffc976',1.6);
      }
    }
    const body=[[88,382],[97,299,191,329,218,332],[242,329,248,308,258,290],[284,271,311,295,295,322],
       [279,373,294,426,237,443],[166,478,71,440,88,382]];
    sugar(body,184,385,101);
    path([[111,363],[132,336,171,341,194,346]],null,'#fffde4aa',6);
    path([[144,429],[164,441,206,439,224,428]],null,'#ffec9d9d',2.6);
    if(b===4||b===5||b===7)for(let i=0;i<5;i++)path([[125+i*22,346],[126+i*22,356,137+i*22,373]],null,'#a04e10ac',3.8);
    if(b===10)drop(175,381,53,28,-.3,true);
    if(b===0){
      drop(249,231,20,64,-.43,true);drop(286,221,22,67,.17);drop(287,215,7,44,.2,true);
    }else if(b===1||b===7||b===11){
      sugar([[240,288],[214,228],[270,249],[270,282]],248,265,42,true);
      sugar([[284,271],[318,233],[324,269,316,289]],304,266,32);
      if(b===11)drop(246,307,21,44,.48,true);
    }else if(b===2||b===4||b===9){
      drop(239,272,b===2?34:24,b===2?37:26,-.7,true);
      drop(311,267,b===2?29:21,b===2?33:22,.46);
    }else if(b===3||b===5||b===8){
      for(const d of [-1,1]){
        if(b===8)strand([[274+d*29,280],[274+d*83,268,274+d*49,213,274+d*25,240],[274+d*8,268,274+d*46,262,274+d*37,246]],11);
        else sugar([[274+d*12,278],[274+d*66,274,274+d*77,242,274+d*60,215],[274+d*53,258,274+d*23,248,274+d*15,253]],274+d*40,250,34);
      }
    }else if(b===10){
      for(let i=0;i<3;i++)drop(253+i*19,252-Math.sin(i*1.42)*8,14,26,(i-1)*.42,true);
    }
    drop(279,306,b===2?44:54,b===6?39:52,-.16);
    if(b===10){
      sugar([[310,302],[357,315],[318,329]],329,317,26,true);drop(317,340,9,17);
    }else if(b===1){
      drop(318,324,28,19,.08);
      oval(309,325,3,5,'#733309');oval(328,324,3,5,'#733309');
    }else if(b===9){
      drop(298,330,27,15,-.02);
    }else{
      drop(312,326,b===7||b===5?38:28,b===6?12:19,.18);
      oval(334+(b===7||b===5?8:0),321,5,3.6,'#542608');
      if(b===6)path([[333,331],[352,334],[358,328],[352,334],[359,338]],null,'#e05c26',2);
    }
    eye(288,293);oval(266,272,16,4.5,'#fff9dcc2',null,1,-.41);
    if(b===4||b===5){
      for(let i=0;i<3;i++)path([[254+i*5,278],[269+i*6,288]],null,'#6b2909',3);
    }
    for(let i=0;i<features.length;i++){
      const q=features[i],p=q.end||(mode==='stretch'&&drag&&feature===i?drag.last:null);
      if(p){
        const p0=q.from,mx=(p.x+p0.x)/2,my=(p.y+p0.y)/2;
        if(q.name==='尾尖')strand([[p0.x,p0.y],[mx-11,my-22,p.x,p.y]],7);
        else if(b===3||b===5||b===8)sugar([[p0.x-9,p0.y],[mx-25,my,p.x,p.y],[mx+3,my-5,p0.x+10,p0.y]],p0.x,p0.y,43);
        else{
          strand([[p0.x,p0.y],[mx-12,my,p.x,p.y],[p.x+12,p.y+13,mx+7,my+2]],5);
          drop(p0.x,p0.y,8,6,.22,true);
        }
      }
    }
    if(streak.length>1)strand(streak.map(p=>[p.x,p.y]),4);
    c.restore();
  }
  function scene(){
    bg(['#602b17','#94502e','#3b1c10'],.26);
    wash(grad(0,156,0,760,'#2c170b00','#2b0f0324','#210e09c9'),0,156,420,604);
    shadow(198,569,163,44,.86);
    const stick=grad(201,0,219,0,'#4a2c13','#bd7a3d','#ffdeb0','#90552a','#331b09');
    api.box(202,426,16,260,8,stick,'#5d321d',1.3);
    line(208,451,208,681,'#ffdda750',1.2);
    if(neck>0)at(210,541,0,()=>{
      const w=neck*14;
      sugar([[-18,-110],[18,-110],[w,-34,w,23,w,56],[0,68,-w,56],[-w,-5,-w,-95,-18,-110]],0,-29,71);
    });
    if(extra>0||drag&&(mode==='paint'||mode==='stretch'))animalBody();
    else reuse('candy',[n,breathe,feature,cuts,progress,mode,...features.map(q=>q.end?.x||0)].join('/'),21,133,355,386,animalBody);
    let hint='',info='糖'+names[animal],foot='';
    if(!done&&mode==='breath'){
      const p=spot(),allow=abs(mark-1)<.34-.013*k-.012*ch;
      ring(p.x,p.y,25,'#fff9dd',false);
      ring(p.x,p.y,breathe?max(5,49-24*mark):26,allow?'#8ffbce':'#ffdb70',!breathe);
      oval(p.x,p.y,5.7,5.7,'#fff7cb','#67330e',1.5);
      hint=breathe?allow?'现在点亮圈，继续鼓气':'两圈重合时，再点一次':'点糖坯上的金圈，鼓一口气';
      info+=' · 鼓气 '+breathe+' / '+goal;foot=breathe?'光圈会反复收缩，等它走到金圈':'点亮圈鼓气，再横划收口';
    }else if(!done&&mode==='stretch'){
      const q=features[feature];ring(q.from.x,q.from.y,13);ring(q.to.x,q.to.y,17);arrow(q.from,q.to);
      hint='从小圈捏出'+q.name+'，拉到大圈';foot='拉住还软的糖尖，向光圈延伸';
    }else if(!done&&mode==='snip'){
      const x=140+cuts*92;
      arrow(pos(x,497),pos(x,431));ring(x,497,17);
      hint=animal===6?'向上划，刻出蛇尾花纹':'由足底往上划，剪出前后脚';
      foot='沿箭头往上划';info+=(animal===6?' · 刻纹 ':' · 剪足 ')+(cuts+1)+' / 2';
    }else if(!done&&mode==='paint'){
      c.save();c.setLineDash([4,6]);path(tail.map(p=>[p.x,p.y]),null,'#793211',4);path(tail.map(p=>[p.x,p.y]),null,'#fffcc6',2);c.restore();
      ring(131,365,16);hint='顺着虚线给糖身勾花';foot='从左到右一气呵成';
    }else if(!done){
      const a=pos(279,541),b=pos(141,541);arrow(a,b);ring(a.x,a.y,17);
      if(ch===5&&drag){c.beginPath();c.arc(210,610,20,-PI/2,T*cl((t-drag.age)/.88)-PI/2);paint(null,'#ffe3a3',4)}
      hint='从右往左划，收紧糖颈';info+=' · 收口';foot=ch===5?'放慢手势，下方圆环走满松手':'沿箭头横划，封住气泡';
    }
    head(hint,done?'糖'+names[animal]+' · 定形':info);
    ribbon(done?'留住了糖里的空气':foot);
  }
  function reset(level){
    n=level;ch=Math.floor((n-1)/6);k=(n-1)%6;
    t=0;live=done=failed=false;miss=hold=0;toast=finalLabel='';drag=null;sparks=[];seed=rand(n*8927);
    for(const [key,value] of layers)if(key!=='background')value.key=null;
    init();
  }
  function step(dt){
    t+=dt;hold=max(0,hold-dt);
    if(!done)update(dt);
    for(let i=sparks.length-1;i>=0;i--){
      const p=sparks[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=240*dt;p.t-=dt;
      if(p.t<=0)sparks.splice(i,1);
    }
  }
  function input(type,x,y,id){
    if(done)return;
    const p={x:cl(x,0,W),y:cl(y,57,H)};
    if(type==='down'){
      if(drag)return;
      drag={id,start:p,last:p,age:t};live=true;hold=0;begin(p);
    }else if(drag&&drag.id===id){
      if(type==='cancel'){cancel();drag=null;return}
      if(type==='move'||type==='up'){
        motion(p,drag.last);
        if(!drag)return;
        drag.last=p;
        if(type==='up'){release(p);drag=null}
      }
    }
  }
  function draw(){
    c.save();c.lineJoin=c.lineCap='round';scene();
    for(const p of sparks){c.globalAlpha=cl(p.t*3);oval(p.x,p.y,p.r,p.r*.74,p.col)}
    c.restore();
  }
  return {reset,step,input,draw,isActive(){return live},inspect(){return JSON.parse(JSON.stringify({n,ch,k,t,done,miss,...state()}))}};
}
