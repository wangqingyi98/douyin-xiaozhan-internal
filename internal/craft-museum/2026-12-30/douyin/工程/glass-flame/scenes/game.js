export function createGame(api) {
  // The native Canvas surface exposes composition but no path clip().
  // Draw the opacity map over the entire layer so mobile and web agree at its edge.
  const patches=new Map();
  function layer(slot,x,y,w,h,mask,render,left=x,top=y,right=x+w,bottom=y+h){
    const scale=api.dpr>1?2:1;
    let state=patches.get(slot);
    if(!state){
      const base=api.surface(w*scale,h*scale),silhouette=mask?api.surface(w*scale,h*scale):null;
      state={base,silhouette,ctx:base.getContext('2d'),opacity:silhouette?silhouette.getContext('2d'):null};
      patches.set(slot,state)
    }
    const {base,silhouette,ctx,opacity}=state;
    function renderTo(target,work){
      const main=c;c=target;c.save();
      try{
        c.clearRect(0,0,w*scale,h*scale);c.scale(scale,scale);c.translate(-x,-y);
        c.lineCap=c.lineJoin='round';work()
      } finally {c.restore();c=main}
    }
    renderTo(ctx,render);
    if(mask){
      renderTo(opacity,mask);
      ctx.save();ctx.globalCompositeOperation='destination-in';
      ctx.drawImage(silhouette,0,0);ctx.restore()
    }
    const sx=Math.max(x,left),sy=Math.max(y,top),sw=Math.min(x+w,right)-sx,sh=Math.min(y+h,bottom)-sy;
    if(sw<=.0001||sh<=.0001)return;
    if(sx===x&&sy===y&&sw===w&&sh===h)c.drawImage(base,x,y,w,h);
    else c.drawImage(base,(sx-x)*scale,(sy-y)*scale,sw*scale,sh*scale,sx,sy,sw,sh);
  }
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
  const center=pos(210,365),R=122;
  let mode,inflation,speed,heat,rotation,ribs,pulls,idx,task,palette,twist,thread,finishColor;
  const colors=[
    ['#652214','#e8500e','#ffc853','#fff3a8','#992611'],
    ['#1a3f4b','#0e8983','#65e5d3','#d3fff5','#0d463c'],
    ['#4e1733','#cd3651','#ff9d76','#ffe4c0','#9c2023'],
    ['#331135','#772c84','#dfa5fa','#ffe2ff','#611348'],
    ['#122851','#255790','#5eddfa','#eefefe','#1b3968'],
    ['#552409','#d78416','#ffe685','#fff7cf','#bc4a0f']
  ];
  const polar=(a,r)=>pos(210+cos(a)*r,365+sin(a)*r);
  function init(){
    mode='blow';task=null;inflation=.55;speed=.45+k*.023+ch*.018;
    heat=0;rotation=.14;twist=0;thread=0;ribs=7+k;palette=colors[(k+ch)%6];finishColor=palette[2];
    const a=[.2,PI-.18,1.8,2.4,.74,1.55][k];
    let angles=ch<2?[a]:ch===2?[.16+k*.04,PI-.16-k*.04]:ch===3?[0,PI,PI*.5]:ch===4?[.45,PI-.45,PI/2]:[.16,PI-.16,.94,PI-.94];
    pulls=angles.map((angle,i)=>{
      const size=(i<2&&ch===3)||(ch===5&&i>1)?-38-k*1.6:37+(k*7+i*5)%20;
      return {angle,size,start:polar(angle,R-4),to:polar(angle,R-4+size),value:0,offset:0};
    });idx=0;
  }
  function state(){
    return {mode,idx,pulls,inflation,speed,twist,thread,heat,dir:k%2?-1:1,req:118+k*8,arc:3.6+k*.26};
  }
  function begin(p){
    if(mode==='blow'||mode==='reheat'){sfx('hiss');return}
    if(mode==='rotate'){task=rotation;sfx('slide');return}
    if(mode==='spin'){task={a:atan2(p.y-365,p.x-210),v:thread};sfx('zip');return}
    if(dist(p,pulls[idx].start)>44){drag=null;tell('从发亮的铜钳尖开始拖');return}
    task={...pulls[idx]};sfx('tap');
  }
  function motion(p,old){
    if(mode==='rotate'){
      twist=(p.x-drag.start.x)*(k%2?-1:1);rotation=task+twist*.014;
    }else if(mode==='spin'){
      const a=atan2(p.y-365,p.x-210),delta=a-task.a;
      if(dist(p,center)>42)thread=cl(thread+atan2(sin(delta),cos(delta)),0,T);
      task.a=a;
    }else if(mode==='shape'){
      const q=pulls[idx],dx=p.x-drag.start.x,dy=p.y-drag.start.y;
      q.value=cl(dx*cos(q.angle)+dy*sin(q.angle),-60,64);
      q.offset=cl(dy*cos(q.angle)-dx*sin(q.angle),-26,26);
    }
  }
  function cancel(){
    if(mode==='shape'&&task)pulls[idx]=task;
    if(mode==='rotate'){rotation=task;twist=0}
    if(mode==='spin')thread=task.v;
    if(mode==='blow')inflation=.55;
    if(mode==='reheat')heat=0;
  }
  function release(){
    if(mode==='blow'){
      const diff=inflation-1;
      if(abs(diff)>.152-.006*k-.009*ch){inflation=.55;bad(diff<0?'再多吹一会儿':'吹得太大，提早松手');return}
      mode=ch===0?'shape':'rotate';sfx('pop');inflation=1+diff*.52;
    }else if(mode==='rotate'){
      if(abs(twist-(118+k*8))>30-k*1.5){cancel();bad('沿箭头方向转到金线');return}
      mode='shape';sfx('glass');
    }else if(mode==='spin'){
      if(thread<3.6+k*.26){cancel();bad('顺时针再多绕一圈');return}
      sfx('glass');mode='shape';
    }else if(mode==='reheat'){
      if(abs(heat-1)>.23-.012*k){heat=0;bad('火候指针进绿区再松开');return}
      sfx('good');mode='spin';
    }else if(mode==='shape'){
      const q=pulls[idx];
      if(hypot(q.value-q.size,q.offset)>26-k*1.25-ch*.5){cancel();bad('钳尖移到光圈里再松开');return}
      burst(q.to.x,q.to.y,'#ffe39b',10);sfx('glass',.58);
      idx++;
      if(idx===pulls.length){win('成形 '+idx+' 处');return}
      if(idx===1&&ch>=4)mode=ch===5?'reheat':'spin';
    }
    task=null;
  }
  function update(dt){
    if(!drag)return;
    if(mode==='blow')inflation=min(1.4,inflation+speed*dt);
    if(mode==='reheat')heat=min(1.45,heat+dt*(.78+k*.03));
  }
  function outline(){
    const list=[];
    for(let i=0;i<180;i++){
      const a=T*i/180;
      let r=R*inflation*(1+.019*sin(a*ribs+rotation*1.3)),side=0;
      for(const q of pulls){
        const d=atan2(sin(a-q.angle),cos(a-q.angle));
        const v=Math.exp(-d*d/(q.value>0?.032:.084));r+=v*q.value;side+=q.offset*v;
      }
      list.push([cos(a)*r-side*sin(a),sin(a)*r+side*cos(a)]);
    }
    return list;
  }
  function heatFlame(){
    const rp=rand(120);
    at(210,571,0,()=>{
      oval(0,-45,172,167,glow(0,-17,151,'#ffa21686','#ff4d061f','#ee420000'));
      for(let i=0;i<24;i++){
        const x=(rp()-.5)*180,h=30+rp()*61+20*sin(t*4+i),d=11+rp()*21;
        path([[x-d,0],[x-15,-h*.7,x+14,-h*.71,x+11*sin(t*4+i),-h],[x+25,-h*.51,x+d,0]],
          grad(0,3,0,-h,'#b6e8ff9c','#ff980658','#ff460000'));
      }
      for(let i=0;i<20;i++){
        const p=(t*(.15+rp()*.4)+rp())%1;
        oval((rp()-.5)*280+10*sin(t+i),-p*173,1.12,1+p*2,'rgba(255,191,84,'+(1-p)+')');
      }
      oval(0,16,130,24,'#301706');
      path([[-124,-1],[-122,23],[-92,37,92,37,122,23],[124,-1]],grad(-124,0,124,0,'#181516','#684733','#b47841','#191413','#57402c','#20130e'));
      oval(0,0,124,17,'#34313a','#b98549',2);oval(0,0,101,12,'#0e1119');
      for(let i=-7;i<=7;i++){
        const x=i*13;
        oval(x,3-x*x*.00035,3.4,2.1,'#b0e9fa');oval(x,0,7,9+2*sin(i+t*6),'#5fb3ff55');
      }
    });
  }
  function renderGlass(){
    const [a,b,d,e,f]=palette,r=inflation*R;
    const phase=rotation+.07*sin(t*1.57);
    const body=outline();
    shadow(212,554,r,20);
    at(210,365,0,()=>{
      if(!done)oval(0,25,r*2.06,r*2.06,glow(0,18,r*2.02,'#ff8c28bc','#ff6e1622','#ff540300'));
      const top=-r+3;
      path([[-12,-168],[12,-168],[11,top-13,33,top+6,52,top+16],[-52,top+16],[-25,top+8,-11,top-16,-12,-168]],
       grad(-28,top,29,top,a,b,e,b,a),'#ffa855',1.2);
      for(let j=0;j<5;j++)oval(0,-151+j*5,16+j*1.5,5,null,j%2?'#9b5934':'#ffd593',1.4);
      c.save();
      path(body,glow(-r*.43,-r*.45,r*1.86,e,d,b,a,f),'#ffc488',2.8);
      layer('glass',-196,-196,392,392,()=>path(body,'#fff'),()=>{
      for(let i=0;i<ribs;i++){
        const theta=phase+i*T/ribs;
        let p=[];
        for(let j=0;j<=48;j++){
          const v=j/24-1,h=r*1.26*v,x=sin(theta+.83*v)*sqrt(max(.01,1-v*v*.74))*r;
          p.push([x,h]);
        }
        path(p,null,i%2?'#fff0c21e':'#44130e28',16);
        path(p,null,i%3===0?'#fffbd555':'#31141434',3);
      }
      const rp=rand(204);
      for(let i=0;i<72;i++){
        const x=(rp()-.5)*r*1.84,y=(rp()-.5)*r*1.84,s=rp()*1.65+.45;
        oval(x,y,s,s,'#6f240d27','#ffebba64',.62);oval(x-.51,y-.45,s*.33,s*.33,'#fffef0be');
      }
      oval(0,8,r*1.44,r*1.5,glow(0,r*.87,1.4*r,'#fff8aeae','#ffac1e3b','#5b120000'));
      if(thread>0){
        c.beginPath();c.ellipse(0,0,r*.79,r*.82,0,-PI/2,thread-PI/2);paint(null,'#773720',7);paint(null,'#fcd67d',4);paint(null,'#fff2bb',1);
      }
      path([[-r*.79,-r*.29],[-r*.72,-r*.75,-r*.31,-r*.87,-r*.22,-r*.79],[-r*.25,-r*.59,-r*.56,-r*.54,-r*.69,-r*.2]],
       grad(-r*.71,-r*.8,-r*.41,-r*.17,'#ffffffed','#fff9d139'));
      oval(-r*.32,-r*.78,.04*r,.12*r,'#fff7da96',null,1,.9);
      oval(r*.77,r*.04,r*.033,r*.27,'#fff3bf8a',null,1,.16);
      oval(r*.09,r*.74,r*.43,r*.07,'#fff1b76b',null,1,-.15);
      });c.restore();
      c.save();c.scale(.957,.957);path(body,null,e+'83',2.15,true);c.restore();
    });
  }
  function tongs(q){
    const x=q.start.x+q.value*cos(q.angle)-q.offset*sin(q.angle),y=q.start.y+q.value*sin(q.angle)+q.offset*cos(q.angle);
    const a=q.angle+(cos(q.angle)<-.48?-2.35:cos(q.angle)>.48?2.35:1.1);
    at(x,y,a,()=>{
      for(const j of [-1,1]){
        const p=[[0,0],[4,j*9,35,j*12,49,0],[58,-j*12,95,-j*16,113,-j*9]];
        path(p,null,'#381c0d',10);path(p,null,grad(0,0,80,0,'#fff0b6','#9e5d28','#fde6ab','#9c7956','#684629'),7);
        path(p,null,'#f2c881',1.2);
      }
      oval(47,0,6,6,'#392515','#ecbe86',1);oval(47,-1,3,3,'#d9c29a');
    });
  }
  function meter(v,width){
    const x=60,l=300,h=648,marker=x+cl(v/1.44)*l;
    api.box(x,h,l,13,6,'#2d1714','#bc9158',1.5);
    api.box(x+(1-width)*l/1.44,h,2*width*l/1.44,13,5,'#8ad99d');
    oval(marker,h+6.5,9,13,grad(marker-8,0,marker+8,0,'#f7b842','#fffbe2','#ce813f'),'#562815',1.5);
  }
  function scene(){
    bg(['#2b1813','#784731','#211817'],.32);
    wash(grad(0,0,0,H,'#160b0c1a','#2b0b0b33','#150a08ac'));
    const metal=grad(195,0,225,0,'#161616','#646368','#d6ccc1','#6f625a','#131014');
    api.box(197,125,26,103,7,metal,'#2c170b',1.4);
    for(let i=0;i<6;i++)line(198,152+i*5,222,153+i*5,'#19171885',1.5);
    heatFlame();renderGlass();
    const q=pulls[idx];
    let hint='',caption='',info='火候稳定';
    if(done){info='吹制完成';caption='玻璃珠 · '+ribs+' 道旋纹'}
    else if(mode==='blow'||mode==='reheat'){
      const blowing=mode==='blow',v=blowing?inflation:heat;
      const tol=blowing?.152-.006*k-.009*ch:.23-.012*k;
      hint=blowing?'按住吹气，指针进绿区松手':'按住回火，指针进绿区松手';
      info=blowing?'让琉璃鼓到金色虚线圈':'让琉璃软化，准备缠丝';
      caption=abs(v-1)<=tol?'松开手指':v>1+tol?'火候过头，松手重试':'按住画面，观察下方指针';
      if(blowing){
        c.save();c.setLineDash([7,8]);oval(210,365,R,R,null,'#ffdc91ea',2.1);c.restore();
      }
      meter(v,tol);
    }else if(mode==='rotate'){
      const dir=k%2?-1:1,req=118+k*8;
      const x=210-dir*req/2;
      hint='沿箭头横滑，转动吹管';info='转到金线处收手';caption='让铜珠停在光圈里';
      arrow(pos(x,655),pos(x+dir*req,655));ring(x+dir*req,655,22,'#fdd285');
      oval(x+dir*cl(twist,-65,190),655,13,13,glow(x+dir*cl(twist,-65,190)-4,650,16,'#fffed1','#b36c23'));
    }else if(mode==='spin'){
      hint='从顶点顺时针绕圈缠丝';info='走过金弧，给珠子缠上金线';caption='沿珠面绕，实线覆盖虚线再松手';
      c.save();c.setLineDash([5,5]);c.beginPath();c.arc(210,365,R*.8,-PI/2,3.6+k*.26-PI/2);paint(null,'#54270d',4.5);paint(null,'#fff3c7',2);c.restore();
      const tip=polar(thread-PI/2,R*.8);
      ring(tip.x,tip.y,15);oval(tip.x,tip.y,5,5,'#f7cc7e','#692d0b',1.5);
    }else{
      hint=q.size>0?'拖着钳尖向外拉到光圈':'用钳尖向内推到光圈';
      info='塑形 '+(idx+1)+' / '+pulls.length;caption='钳尖落在光圈里，松手定形';
      tongs(q);arrow(q.start,q.to);ring(q.to.x,q.to.y,18,'#fff7b2');
      oval(q.start.x,q.start.y,5,5,'#fff3c1','#6a4222',2);
    }
    head(hint,info);ribbon(caption);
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
