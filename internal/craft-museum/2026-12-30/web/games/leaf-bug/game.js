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

  const cy=273,ivory='#fff1bd';
  let body,bodyVersion,wings,mat,cols,index,tip,ports,mode,position,twitch,wobble,force,stamp,bodyEnd,note;
  function reset(n){
    init(n);mat=body=null;wings={};bodyVersion=-1;index=twitch=wobble=force=stamp=0;tip={x:252,y:cy};position={...tip};mode='thread';
    cols=ch<3?['#313c13','#5d7023','#acb94e','#dee382','#f5f5ae']:['#4a310e','#976526','#dbac47','#f4d381','#ffefb7'];
    let count=3+(row>=2)+(ch>=2)+(ch>=4),spacing=246/(count-0.0);
    ports=Array.from({length:count},(_,i)=>{
      let bit=(row+i+(ch>=2&&i%3===1?1:0)+(ch>=4?floor(i/2):0))%2;
      let x=256+(i+1)*spacing;return {x,y:cy+(bit?38:-38),bit}
    });
    bodyEnd=ports.at(-1).x+46;note=0
  }
  function steer(x,y){
    position={x,y};let p=ports[index];
    if(mode==='finish'){force=clamp((x-tip.x)/112,0,1.33);return}
    if(hypot(x-p.x,y-p.y)<25){
      tip={x:p.x,y:p.y};index++;api.sfx('slide',.48);api.note(349+index*43,.12,.24,'triangle');sparks(p.x,p.y,ivory,7);twitch=1;note=.32;
      if(index===ports.length){owner=null;position={...tip};if(ch>=1)mode='finish';else finish(true,'穿过 '+index+' 孔，草蜢成形')}
    }else if(hypot(p.x-x,cy*2-p.y-y)<21||x>p.x+43||abs(y-cy)>102){
      owner=null;position={...tip};twitch=1;miss('偏离了这一步，从金圈处重新穿',7)
    }
  }
  function input(type,x,y,k){
    if(done)return;
    if(type==='down'){
      if(owner!==null||hypot(x-tip.x,y-tip.y)>37)return;
      active=true;owner=k;position={...tip};notice=null;api.sfx('tick',.6);return
    }
    if(k!==owner)return;
    if(type==='cancel'){owner=null;force=0;position={...tip};return}
    steer(x,y);
    if(type==='up'&&owner!==null){
      if(mode==='finish'){
        if(force>=.67&&force<=1.15&&abs(y-tip.y)<41){
          twitch=1;sparks(tip.x,tip.y);api.sfx('zip',.48);finish(true,'穿过 '+index+' 孔，收紧叶结')
        }else{miss(force>1.15?'拉得太紧，叶尖要停在金区':'把叶尖拉到右边的金区',7);force=0}
      }
      owner=null;position={...tip}
    }
  }
  function step(dt){tick(dt);twitch*=Math.exp(-dt*4.2);wobble+=dt*(2.32+twitch*17);note=max(0,note-dt)}
  function inspect(){return {done,mode,tip:{...tip},ports:ports.map(p=>({...p})),index,goal:{x:tip.x+99,y:tip.y},errors}}
  function stalk(x,y,u,v,w=11,shade=0){
    let d=hypot(u-x,v-y),b=shade?['#47310f','#835a23','#c19145','#e5bf67','#f7e4a6']:cols;
    at(x,y,1,Math.atan2(v-y,u-x));R(-1,-w/2,d+2,w,w*.24,G(-w/2,w,...b),'#2f2c0b',1.1);
    for(let j=-1;j<=1;j++)L(j===1?'#ffffb788':'#5c5a294a',.77,0,j*w*.26,[d,j*w*.26]);
    P('#f8eba840',null,0,1,-w*.43,[13,-w*.37],[6,w*.3]);end()
  }
  function wing(x,y,a,d,kind){
    if(!wings[kind])wings[kind]=layer(256,202,()=>artWing(3,146,0,1,kind));
    at(x,y,1,a,d);c.drawImage(wings[kind],-3,-146,256,202);end()
  }
  function artWing(x,y,a,d,kind){
    at(x,y,1,a,d);
    let fill=kind===2?X(0,221,'#8a5225','#e6a753','#ffda6c','#88611b'):X(0,257,cols[1],cols[4],cols[2],cols[0]);
    if(kind===2)P(fill,cols[0],2,0,0,[55,-48,63,-138,170,-111],[242,-89,197,-41,184,1],[111,35,51,-14,0,0]);
    else P(fill,cols[0],2,0,0,[68,-52,163,-52,248,-9],[183,26,45,21,0,0]);
    c.clip();
    for(let j=0;j<38;j++){
      let v=(j-11)*5;
      L(j%2?'#fff8be9c':'#4e400f80',1.2,3,0,[69,-v*.91,146,-v*1.25,249,-v*.9]);
      L('#432f1071',1,j*10,-119,[112+j*10,33])
    }
    for(let i=0;i<9;i++)L(cols[0]+'86',1.5,3,0,[170,-15*i,251,-9*i]);
    if(kind===2)for(let i=0;i<6;i++){let x=114+12*i,y=-103+i*6;
      O(x,y,7.5,11,'#86551b','#f9dda7',1,.48);D(x,y,4,cols[4])}
    end()
  }
  function base(){
    return layer(690,473,()=>{
      let r=seed(level+823);cast(356,341,333,134);
      O(343,281,304,190,G(82,394,'#663a17','#b16e31','#774718'),'#542d10',3);
      O(343,270,304,189,V(307,237,313,'#fcdf9e','#e2b467','#b57d3c'),'#c99149',4);
      at(0,0);c.clip();
      for(let i=0;i<185;i++){
        let y=i*2.2+77;
        L(i%3?'#8c542142':'#fff6ae71',.65,36,y,[207,y+sin(i*.32)*8,440,y+cos(i*.29)*9,661,y-1.5])
      }
      grain(30,73,616,398,5910);end();
      for(let j=0;j<4;j++)O(343,271,302-j*3,187-j*3,null,j%2?'#7b451c':'#e7c383',1.3);
      for(let i=0;i<24;i++){
        let x=119+r()*438,y=380+r()*32;
        if(i%3===0)P(cols[1]+'ad',null,0,x,y,[x+20,y-7,x+39,y-1],[x+21,y-2,x+4,y+3])
      }
    })
  }
  function animal(){
    let a=sin(wobble)*(.023+twitch*.1);
    cast(365,294,265,64,.78);
    for(let dir of [-1,1]){
      let x=219,y=cy+dir*27;
      for(let j=0;j<3;j++){
        let u=x+j*57,v=y,b=u+(j===2?96:-52)+dir*6,z=v+dir*(j===2?88:69)+8*a;
        if(ch===2&&j===0){
          stalk(u,v,u-95,v+dir*72,12);stalk(u-95,v+dir*72,u-135,v+dir*14,23);stalk(u-135,v+dir*14,u-95,v+dir*36,5);continue
        }
        let w=j===2&&ch===0?21:9;
        stalk(u,v,b,z,w);stalk(b,z,b+(j===2?94:33),z+dir*24,7);D(b,z,w*.59,V(b-3,z-3,w,cols[3],cols[1],cols[0]));
        stalk(b+(j===2?94:33),z+dir*24,b+(j===2?112:48),z+dir*24,4.4)
      }
      if(ch===1){wing(235,cy-.5*dir,-.78*dir+a,dir,.5);wing(258,cy,-.48*dir-a,dir,.5)}
      if(ch===4)wing(247,cy,-.19*dir+a,dir,2);
      if(ch===3||ch===5)wing(281,cy,-.32*dir+a,dir,1);
      let m=.6+sin(wobble*1.9+dir)*(.14+twitch*.61);
      L(cols[0],3.7,187,cy+dir*12,[156,cy+dir*66,74,cy+dir*64,61,cy+dir*(84+24*m)]);
      L(cols[3],1.2,187,cy+dir*12-1,[156,cy+dir*66-1,74,cy+dir*64-1,61,cy+dir*(84+24*m)-1]);
      D(61,cy+dir*(84+24*m),3.2,cols[0])
    }
    if(ch===5){halo(529,cy,72,'#f9ff65c7');D(531,cy,31,V(532,cy,35,'#fffec1','#c0d82b','#596524'))}
    if(!body||index!==bodyVersion){
      bodyVersion=index;body=layer(433,140,()=>{at(-132,-203);weaveBody();end()})
    }
    c.drawImage(body,132,203,433,140)
  }
  function weaveBody(){
    at(0,0);O(363,cy,192,61,G(cy-64,125,cols[0],cols[2],cols[3],cols[1],cols[0]),'#383916',2);c.clip();
    for(let j=-5;j<=6;j++)stalk(149,cy+j*13,572,cy+j*13,13,ch>=3&&j%2);
    for(let i=0;i<21;i++){let u=147+i*21;stalk(u,cy-58,u+26,cy+59,18,i%3===0)}
    let prevX=252,prevY=cy;
    for(let j=0;j<ports.length;j++){
      let p=ports[j],u=p.x;
      if(j<index)stalk(prevX,prevY,u,p.y,20,ch<3);
      if(j>=index||p.bit)stalk(u-19,cy-60,u+15,cy+58,17);
      prevX=u;prevY=p.y
    }
    c.fillStyle=G(cy-61,122,'#2d260d73','#fffab83d','#0a190a11','#22160970');c.fillRect(153,cy-62,410,126);end();
    O(193,cy,54,47,V(181,cy-22,78,cols[4],cols[2],cols[0]),cols[0],2);
    for(let j=0;j<5;j++)L(cols[1]+'99',1.3,173+j*8,cy-37,[150+j*8,cy-8,153+j*8,cy+21,179+j*8,cy+42]);
    for(let dir of [-1,1]){
      let x=167,y=cy+dir*23;D(x,y,21,V(x-5,y-5,31,cols[3],cols[0]),cols[0],1.5);D(x,y,16,V(x-7,y-5,21,'#644626','#22201a','#12110c'));
      D(x-6,y-6,4.9,'#fff4cf');D(x+6,y+4,2.1,'#ffe9b89f')
    }
    stalk(239,cy-38,244,cy+38,14);stalk(250,cy-39,255,cy+39,11,1)
  }
  function draw(){
    bench();if(!mat)mat=base();c.drawImage(mat,0,0,690,473);animal();
    if(!done){
      if(mode==='thread'){
        let p=ports[index];
        for(let i=index;i<ports.length;i++){
          let v=ports[i];for(let dir of [-1,1]){
            let y=cy+dir*38;O(v.x,y,13,11,'#352604d9',ivory,1.2,.13);
            if(i===index&&p.y===y&&ch<3){D(v.x,y,6,'#fff5a0');pulse(v.x,y,17)}
          }
        }
        if(ch>=3){L('#fff3aa',3,p.x-6,cy,[p.x+6,cy]);D(p.x,cy,6,'#f8ca4f',cols[0])}
      }else{
        R(tip.x+75,tip.y-18,54,36,15,'#ffc949a9','#fff1ae',2);star(tip.x+102,tip.y,11,ivory);L('#fff3c4',2,tip.x,tip.y,[tip.x+70,tip.y])
      }
      if(owner!==null)stalk(tip.x,tip.y,position.x,position.y,16,ch<3);
      pulse(position.x,position.y,20);D(position.x,position.y,14,'#82411c','#fff5be',1.6);star(position.x,position.y,9,ivory)
    }
    cast(795,368,146,89);
    R(674,125,242,299,21,G(125,299,'#774a26','#342315','#4c321e'),'#2a1609',2.2);R(682,132,226,282,16,null,'#f5ce89',1.4);
    T(ch<3?'棕 叶':'草 叶',795,161,22,ivory);
    let w=30,x=795-(ports.length-1)*w/2;
    for(let j=0;j<ports.length;j++){
      let v=ports[j],u=x+j*w,col=j===index?'#ffce5e':j<index?'#756745':'#e1bc77';
      R(u-13,197,26,77,6,X(u-13,26,col,'#ffdf99',col),'#362516',1.1);
      T(v.bit?'下':'上',u,235,20,j<index?'#8b7855':'#3e2512');
      if(j===index)star(u,186,8,'#ffe178');if(j<index)D(u,289,4,'#c7de88')
    }
    T(mode==='thread'?'穿孔   '+index+' / '+ports.length:'收 紧',795,335,20,ivory);
    bar(711,367,169,mode==='finish'?force:index/ports.length,'#d7cf76');
    caption(done?'叶虫编好了，看触角轻轻颤动':mode==='finish'?'向右拉紧叶尖，停在金色区域再松手':ch<3?'从金圈拖叶尖，依次穿进亮起的孔':'照右边的上下顺序，从金圈拖进下一列的孔');dust()
  }
  return {reset,step,draw,input,inspect,isActive(){return active&&!done}}
}

