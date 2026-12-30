function createGame(api) {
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
    c.save();c.shadowBlur=5;c.shadowColor='#1a0a03';
    text(done?finalLabel:hold>0?toast:hint,210,86,21,hold>0&&!done?'#ffdb8a':'#fff8e9',384,750);
    text(status,210,118,14,'#f9dfa9',372);c.restore();
  }
  function ring(x,y,r,col='#ffedb5',pulse=true){
    const v=pulse?2.4*sin(t*4):0;
    c.save();c.shadowColor='#39200c';c.shadowBlur=4;
    oval(x,y,r+v,r+v,null,col,2.1);c.restore();
  }
  function dash(a,b,col='#fff1c8',w=2){
    c.save();c.setLineDash([5,6]);line(a.x,a.y,b.x,b.y,col,w);c.restore();
  }
  function arrow(a,b,col='#fff2bf'){
    const d=atan2(b.y-a.y,b.x-a.x);
    c.save();c.shadowBlur=4;c.shadowColor='#2a120b';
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
  const petalPal=[
    ['#ffe3b2','#e99a70','#a6412c'],['#eecfb7','#b86884','#71283c'],['#fff4ac','#dbad3c','#95651f'],
    ['#f5def1','#bc91c3','#643e61'],['#ffedbb','#f1cf94','#b58a63'],['#edb194','#cd6552','#6f2926']
  ];
  const midY=403;
  let hands,baseL,baseR,left,right,phase,goal,used,touched,lean,wooble,swings,shift,flow,density,marks,idx,drain,dew,veil,press,peel,herbs,rest,paper,vat,pulp,roll,petal;
  function init(){
    hands=new Map();used=[false,false];phase='lift';left=baseL=ch>=1?(k%2?12:-9):0;right=baseR=ch>=1?-baseL:0;
    goal=94+k*4;lean=swings=shift=drain=dew=veil=press=peel=idx=wooble=roll=0;
    flow=ch>=1?(k%2?1:-1)*(.46+.08*k):0;
    density=Array.from({length:12},(_,i)=>.86+(i-5.5)*flow*.082+seed()*.08);
    const count=1+(k>=2?1:0)+(ch>=2?1:0)+(ch>=4&&k>=3?1:0);
    const spots=count===1?[[210,316]]:count===2?[[171,346],[245,261]]:count===3?[[143,343],[250,258],[278,355]]:[[148,351],[250,260],[276,364],[136,251]];
    herbs=spots.map(([x,y],i)=>({id:i,from:pos(count===1?210:74+272*i/(count-1),636),to:pos(x,y+94-goal),fixed:false,tilt:0,shade:(i+k)%6}));
    paper=vat=null;rest=0;
  }
  function state(){return {phase,left,right,baseL,baseR,goal,used,swings,idx,herbs,drain,dew,veil,press,peel,hands:hands.size,flow}}
  function liftInput(type,x,y,id){
    if(type==='down'){
      if(hands.has(id)||hands.size>1)return;
      const side=x<106?0:x>314?1:2;
      if(Array.from(hands.values()).some(h=>h.side===side||h.side===2||side===2))return;
      live=true;hold=0;hands.set(id,{x,y,side,left,right});sfx('splash',.3);return;
    }
    const h=hands.get(id);if(!h)return;
    if(type==='cancel'){
      hands.clear();left=baseL;right=baseR;used=[false,false];return;
    }
    const delta=h.y-y;
    const tilt=h.side===2?(x-h.x)*.25+baseL*ease(delta/goal)*.45:0;
    if(h.side!==1){left=cl(h.left+delta-tilt,-18,144);used[0]=true}
    if(h.side!==0){right=cl(h.right+delta+tilt,-18,144);used[1]=true}
    if(type!=='up')return;
    hands.delete(id);
    if(hands.size)return;
    if(!used.every(Boolean)){tell('再抬另一边，让两端对齐');return}
    const l=abs(left-goal),r=abs(right-goal);
    const tol=ch===0?31-k*2:26-k*1.8-.8*ch;
    if(max(l,r)>tol||abs(left-right)>tol*1.36){
      left=baseL;right=baseR;used=[false,false];bad('两边对齐金色刻度再放手');return;
    }
    lean=(left-right)/20;left=right=goal;
    for(let i=0;i<density.length;i++)density[i]+=lean*(i-5.5)*.018;
    sfx('splash');phase=ch>=1?'sway':'flowers';
  }
  function begin(p){
    if(phase==='sway'){shift=0;sfx('splash',.33);return}
    if(phase==='drain'){drain=0;sfx('drop');return}
    if(phase==='flowers'){
      if(dist(p,herbs[idx].from)>51){drag=null;tell('从底部有光圈的花叶拖起');return}
      sfx('tap');return;
    }
    if(phase==='veil'||phase==='press'||phase==='peel')sfx('slide');
  }
  function motion(p,old){
    if(phase==='sway')shift=cl((p.x-drag.start.x)*.19,-26,26);
    if(phase==='veil')veil=cl((p.y-drag.start.y)/201);
    if(phase==='press')press=cl((p.x-drag.start.x)/232);
    if(phase==='peel')peel=cl((drag.start.y-p.y+p.x-drag.start.x)/334);
  }
  function cancel(){
    shift=0;
    if(phase==='peel')peel=0;
    if(phase==='veil')veil=0;
    if(phase==='press')press=0;
    if(phase==='drain')drain=0;
  }
  function release(p){
    if(phase==='sway'){
      const dir=swings%2?-1:1;shift=0;
      if((p.x-drag.start.x)*dir<111+k*7){bad('沿箭头把浆摇向另一边');return}
      swings++;flow*=-.44;wooble=1;
      for(let i=0;i<12;i++)density[i]=mix(.9,density[i],.48)+flow*(i-5.5)*.011;
      sfx('splash');
      if(swings>=2+(k>2?1:0))phase=ch>=2?'drain':'flowers';
      return;
    }
    if(phase==='drain'){
      if(abs(drain-1)>.28-.021*k){drain=0;bad('到黄线处松开，别滤过头');return}
      dew=drain;phase='flowers';sfx('drop');return;
    }
    if(phase==='flowers'){
      const q=herbs[idx];
      if(dist(p,q.to)>41-k*1.8-ch*1.25){bad('花心要落在纸上的光圈里');return}
      q.fixed=true;q.x=p.x;q.y=p.y;q.tilt=(p.x-q.to.x)*.021;
      burst(q.x,q.y,'#e9c589',6,30);sfx('pop');idx++;
      if(idx===herbs.length){if(ch>=3)phase='veil';else win('抄纸留花 '+idx+' 枝')}
    }else if(phase==='veil'){
      if(veil<.76){veil=0;bad('从上到下盖一层薄浆');return}
      veil=1;sfx('splash');if(ch>=4)phase='press';else win('封纸 '+idx+' 枝');
    }else if(phase==='press'){
      if(press<.8){press=0;bad('把滚筒推到纸的右侧');return}
      press=1;sfx('slide');if(ch===5)phase='peel';else win('压平 '+idx+' 枝');
    }else if(phase==='peel'){
      if(peel<.76){peel=0;bad('由左下角向右上揭纸');return}
      peel=1;win('揭纸留花 '+idx+' 枝');
    }
  }
  function update(dt){
    wooble=max(0,wooble-dt*1.2);
    if(phase==='drain'&&drag)drain=min(1.52,drain+dt*(.71+k*.073));
  }
  function fibers(){
    const w=572,h=448,el=api.surface(w,h),g=el.getContext('2d'),rp=rand(2932);
    g.fillStyle='#f7efd8';g.fillRect(0,0,w,h);
    g.lineCap='round';
    for(let pass=0;pass<12;pass++){
      g.beginPath();
      for(let j=0;j<290;j++){
        const x=rp()*w,y=rp()*h,a=rp()*T,l=rp()*24;
        g.moveTo(x,y);g.quadraticCurveTo(x+cos(a)*l*.4+2,y+sin(a)*l*.5,x+cos(a)*l,y+sin(a)*l);
      }
      g.lineWidth=.4+(pass%5)*.26;g.strokeStyle=pass%3?'#ab915327':'#ffffffa0';g.stroke();
    }
    return el;
  }
  function trough(){
    shadow(210,415,226,310,.69);
    api.box(9,148,402,451,26,grad(14,0,403,0,'#714926','#cc9a5d','#875027','#e1b77d','#8f542a'),'#623718',2);
    api.box(22,162,376,422,20,'#714627','#f0c58a',2);
    api.box(26,170,368,410,18,grad(20,169,374,580,'#6f7562','#a6ab91','#809381','#adb6a7','#687562'));
    const rp=rand(561);
    for(let i=0;i<410;i++){
      const x=35+rp()*347,y=182+rp()*385,w=4+rp()*12;
      line(x,y,x+w*rp(),y+(rp()-.5)*w,i%3?'#fff9d771':'#404b3431',.4+rp()*1.1);
    }
    for(let i=0;i<12;i++){
      const p=(t*.33+i/12)%1;
      oval(49+i*29,534+sin(i)*28,5+p*34,3+p*14,null,'rgba(248,244,209,'+(1-p)*.69+')',1.13);
    }
  }
  function mesh(){
    const delta=(left+right)*.5;
    const a=atan2(left-right,336)+.019*wooble*sin(t*12);
    at(210+shift,midY-delta,a,()=>{
      shadow(1,21,188,174,.62);
      api.box(-163,-131,326,273,10,'#51391f','#42220e',1.2);
      api.box(-163,-139,326,272,10,grad(-160,-102,150,110,'#c58a4c','#f2cc86','#b37940','#e6bb73','#9e6332'),'#885024',1.6);
      api.box(-145,-121,290,238,3,'#977445','#784628',3);
      for(let j=0;j<98;j++){
        line(-142+j*2.93,-118,-142+j*2.93,114,j%2?'#ddd6b1':'#bea36f',1.45);
      }
      for(let i=-115;i<114;i+=3.35)line(-141,i,141,i,'#52391655',.8);
      for(const d of [-1,1]){
        api.box(d*175-12,-40,24,80,8,grad(d*175-13,0,d*175+12,0,'#774621','#f8ca7a','#ac7139','#673c19'),'#653818',1.25);
        for(let j=-28;j<30;j+=5)line(d*175-9,j,d*175+9,j+3,'#75431c75',1.25);
        oval(d*173,0,5.4,5.4,'#d4a15e','#79502c');
        for(let i=0;i<4;i++){
          const x=d*152;
          line(x-6,-109+i*65,x+6,-103+i*65,'#7855336a',1.16);
        }
      }
      const alpha=phase==='lift'?.53+.37*cl(delta/goal):.96;
      c.save();c.globalAlpha=alpha;c.drawImage(paper,-142,-117,284,230);c.restore();
      if(phase==='lift'||phase==='sway'){
        const g=c.createLinearGradient(-142,0,142,0);
        for(let i=0;i<12;i++)g.addColorStop(i/11,'rgba(91,106,80,'+cl(1.03-density[i],0,.45)+')');
        wash(g,-142,-117,284,230);
        const rp=rand(24);
        for(let j=0;j<98;j++){
          const x=-136+rp()*263,y=-115+rp()*220;
          line(x,y,x+rp()*10+shift*.18,y+rp()*5,'#fffee1bf',1.21);
        }
      }
      if(phase==='drain'){
        for(let i=0;i<9;i++){
          const rel=(t*1.7+i*.36)%1;
          if(drain<.94)oval(-120+30*i,130+rel*79,2,5,'#c6dde2bd');
        }
      }
    });
  }
  function herb(o,x,y,scale=1){
    const shade=petalPal[o.shade],r=rand(o.id*45+n);
    at(x,y,o.tilt,()=>{
      const leaf=o.id%3===1;
      path([[-22,43],[-7,16,6,-21]],null,'#787941',1.88);
      for(let i=0;i<(leaf?11:4);i++){
        const side=i%2?1:-1;
        at(-15+i*(leaf?2.25:4),31-i*(leaf?5:7),side*(1.04-i*.042),()=>{
          const len=leaf?29-i*.8:29;
          path([[0,0],[-13,-18,-2,-len,0,-len],[4,-len+3,12,-10,0,0]],
            grad(-7,0,9,0,'#747943','#a7a258','#5f7135','#37471e'),'#42512491',.66);
          line(0,0,0,-len+4,'#ddd0869d',.81);
          for(let j=1;j<5;j++)line(0,-j*4,4,-j*4-3,'#dfd58c6d',.74);
        });
      }
      if(!leaf){
        const count=9+o.shade;
        for(let i=0;i<count;i++){
          const l=26+12*r();
          at(0,0,i*T/count+r()*.11,()=>{
            path([[0,0],[-10,-10,-11,-l-4,-2,-l],[0,-l+3,5,-l-6,8,-l+2],[10,-l*.5,6,-8,0,0]],
              grad(0,0,3,-l,shade[2],shade[1],shade[0]),shade[2]+'83',.75);
            for(let j=-1;j<=1;j++)line(0,-3,3*j,-l+5,shade[2]+'72',.62);
          });
        }
        oval(0,0,9.7,9.7,'#9d5e1d');
        for(let i=0;i<30;i++){
          const a=i*2.4,u=sqrt(i/30)*9;
          oval(u*cos(a),u*sin(a),1.72,1.43,i%3?'#f2be49':'#71431d');
        }
      }else oval(7,-20,4,6,'#c58c4b');
    },scale);
  }
  function scene(){
    if(!paper)paper=fibers();
    bg(['#8f6b40','#d3b587','#796245'],.12);
    if(!done){trough();mesh()}
    let hint='',sub='',foot='';
    const handleY=midY-goal;
    if(phase==='lift'){
      for(let i=0;i<2;i++){
        const x=35+i*350,y=midY-(i?right:left);
        line(x-14,handleY,x+14,handleY,'#6b370b',7);line(x-14,handleY,x+14,handleY,'#ffdd73',4);
        arrow(pos(x,y-4),pos(x,handleY+4));ring(x,y,17);
      }
      arrow(pos(210,midY),pos(210,handleY),'#754819');ring(210,midY,21,'#7c4c22');
      hint='扶住纸帘，上提到两侧金线';sub='抄纸 · 保持两边齐平';foot='双指抬两端，也能单指从中间上提';
    }else if(phase==='sway'){
      const sign=swings%2?-1:1;
      arrow(pos(210-sign*99,handleY),pos(210+sign*99,handleY),'#835322');
      hint='沿箭头轻摇，让纸浆铺平';sub='匀浆 '+(swings+1)+' / '+(2+(k>2?1:0));foot='看深浅，先把厚的一侧摇匀';
    }else if(phase==='drain'){
      api.box(65,622,290,17,7,'#75471d','#fbddb3',1.6);
      const a=.28-.021*k;api.box(65+193*(1-a),623,386*a,15,7,'#ffd271');
      line(65+drain*193,615,65+drain*193,648,'#fffdf9',5);
      hint='按住滤水，指针到黄区松手';sub='滤水 · 留住湿润的纤维';foot='水滴减少后，小心观察指针';
    }
    for(const q of herbs)if(q.fixed&&!done)herb(q,q.x,q.y,.93-press*.04);
    if(phase==='flowers'&&!done){
      const q=herbs[idx];
      for(const o of herbs)if(!o.fixed){
        const p=o===q&&drag?drag.last:o.from;
        shadow(p.x+3,p.y+14,47,34,.37);herb(o,p.x,p.y);
      }
      if(!drag)ring(q.from.x,q.from.y,42);
      ring(q.to.x,q.to.y,24,'#805322');
      hint='把花叶拖入湿纸上的圆圈';sub='入纸 '+(idx+1)+' / '+herbs.length;foot='捏住下方的花叶，轻放到纸上';
    }else if((phase==='lift'||phase==='sway')&&!done){
      for(const q of herbs){shadow(q.from.x+5,652,44,26,.4);herb(q,q.from.x,q.from.y,.9)}
    }
    if(veil>0&&!done){
      c.save();c.globalAlpha=.23;c.beginPath();c.rect(66,handleY-119,288,veil*238);c.clip();
      c.drawImage(paper,68,handleY-117,284,230);c.restore();
    }
    if(phase==='veil'&&!done){
      arrow(pos(210,handleY-94),pos(210,handleY+102),'#72492f');
      hint='从上往下覆一层薄浆';sub='封纸';foot='薄浆包住花叶，留住原来的颜色';
    }
    if(phase==='press'&&!done){
      const x=93+press*234;
      api.box(x-5,handleY-139,10,278,5,'#774720');
      api.box(x-18,handleY-108,36,217,11,grad(x-18,0,x+18,0,'#9d5d2d','#eabd82','#f9d795','#965e36'));
      if(!drag)arrow(pos(120,handleY),pos(322,handleY),'#5f3821');
      hint='将滚筒推到右边压平';sub='压纸';foot='沿纸面缓缓向右推';
    }
    if(phase==='peel'&&!done){
      const y=handleY+106;
      if(peel>0)path([[67,y],[67,y-peel*194],[67+peel*207,y]],grad(67,y,212,y-102,'#dbcea7','#fef3da','#a88e6b'));
      arrow(pos(87,y),pos(321,handleY-91),'#6e4722');
      hint='从左下角向右上揭开纸页';sub='揭纸';foot='沿纸角斜着提起';
    }
    if(done){
      const f=ease((t-finishAt)/.52);
      at(210,348,-.06*f,()=>{
        shadow(3,13,197,153,.65);
        c.drawImage(paper,-157,-128,314,256);
        for(let i=-157;i<157;i++){
          const v=1+sin(i*3)+sin(i*.27)*.8;
          line(i,-127,i,-129-v,'#eee2c7',1.23);line(i,127,i,129+v,'#f5edd0',1.18);
        }
        for(const q of herbs)if(q.fixed)herb(q,(q.x-210)*1.1,(q.y-handleY)*1.1);
        c.save();c.globalAlpha=.17;c.drawImage(paper,-157,-128,314,256);c.restore();
      },1+.045*f);
    }
    head(hint,done?'花草手抄纸':sub);ribbon(done?'花叶与纤维相依，透出一层纸光':foot);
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
    if(phase==='lift'){liftInput(type,x,y,id);return}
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
