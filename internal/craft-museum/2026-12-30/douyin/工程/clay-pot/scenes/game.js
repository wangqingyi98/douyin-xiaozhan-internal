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
      c.drawImage(im,(W-w)/2,(H-h)/2,w,h);c.save();c.globalAlpha*=darken;wash('#140703');c.restore();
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
  let mode,zones,idx,turn,spin,target,tool,guide,cursor,ink,fill,polish,crack,rotation,kick,pal,face,ribbons;
  const clay=[
    ['#3d1910','#824127','#ba7050','#df9f72','#8e4a2e','#54241b','#250e08'],
    ['#14141a','#353941','#76767a','#b9b8af','#434549','#1d1c20','#08090b'],
    ['#361a18','#6e342b','#954c39','#bf7655','#733827','#4d211f','#280d0d']
  ];
  const yTop=248,yBase=506;
  function radius(v,complete=false){
    const shape=k%3;
    let r=shape===0?91+33*sin(v*PI)-13*v:shape===1?76+53*pow(max(0,sin(v*PI)),.77)-9*v:104-31*v+33*sin(v*PI);
    r-=19*Math.exp(-pow((v-.09)*13,2));
    for(const z of zones)r+=(complete?0:z.need-z.amount)*Math.exp(-pow((v-z.v)*8,2));
    return r;
  }
  function init(){
    mode='beat';idx=turn=spin=cursor=ink=fill=polish=rotation=kick=0;crack=[];tool=null;
    face=Math.floor(ch/2);pal=clay[face];ribbons=[];
    const count=ch===0?2+(k>=3):min(4,2+(k>=2?1:0)+(ch>=2&&k>=4?1:0));
    zones=Array.from({length:count},(_,i)=>({v:[.3,.71,.49,.15][i],side:i%2?-1:1,need:17+(k+i)%4*2,amount:0}));
    guide=Array.from({length:17},(_,i)=>{
      const v=i/16;
      return pos(142+v*136,374+(-1)**k*32*sin(v*PI*(1+(k%3)*.5)+.25)-15*v);
    });
    refresh();
  }
  function refresh(){
    if(idx<zones.length){
      const z=zones[idx];
      target=pos(210+z.side*(radius(z.v)-14),yTop+z.v*(yBase-yTop));
    }
  }
  function state(){return {mode,idx,target,guide,cursor,ink,polish,zones,turn,fill}}
  function enterNext(){
    if(idx<zones.length){mode='beat';refresh();return}
    if(face===0){win('拍合 '+zones.length+' 处');return}
    if(face===1){mode=ch===2?'buff':'carve';idx=0;target=pos(165,366);return}
    mode='draw';target=guide[0];sfx('slide');
  }
  function begin(p){
    if(mode==='beat'||mode==='carve'){
      if(dist(p,target)>37-1.5*k){bad(mode==='beat'?'对准亮圈落拍':'在发亮位置镂孔');drag=null;return}
      tool=target;kick=1;ink=0;sfx(mode==='beat'?'hit':'tick');return;
    }
    if(mode==='turn'){rotation=turn;sfx('slide');return}
    if(mode==='draw'){
      if(dist(p,guide[0])>35){drag=null;tell('从左侧金点开始刻');return}
      crack=[p];cursor=1;sfx('zip');return;
    }
    if(mode==='slip'){
      if(dist(p,guide[0])>38){drag=null;tell('从刻痕左端推入白泥');return}
      fill=0;sfx('stamp');
    }
  }
  function motion(p,old){
    if(mode==='turn'){turn=rotation+(p.x-drag.start.x)*.011;return}
    if(mode==='buff'||mode==='clear'){
      if(p.y>300&&p.y<468&&abs(p.x-210)<103){
        const d=min(24,abs(p.x-old.x));
        const prev=polish;polish+=d;
        if(Math.floor(prev/72)!==Math.floor(polish/72))sfx('slide',.39);
        if(d>2&&ribbons.length<96)ribbons.push([p.x,p.y,d]);
        if(polish>310+45*k){win(face===1?'黑陶磨亮':'刻填修净');return}
      }
    }else if(mode==='draw'){
      if(cursor>=guide.length)return;
      while(cursor<guide.length&&dist(p,guide[cursor])<24-k*1.2){
        if(cursor%4===0)sfx('tick',.36);
        cursor++;
      }
      if(dist(crack.at(-1),p)>3&&crack.length<250)crack.push(p);
    }else if(mode==='slip'){
      if(abs(p.y-372)<74)fill=max(fill,cl((p.x-141)/137));
    }
  }
  function cancel(){
    if(mode==='turn')turn=rotation;
    if(mode==='draw'){crack=[];cursor=0}
    if(mode==='slip')fill=0;
    tool=null;ink=0;
  }
  function release(p){
    tool=null;
    if(mode==='beat'){
      const z=zones[idx];
      const diff=dist(p,target);if(diff>42){bad('用木拍轻点，不用拖');return}
      z.amount=z.need+cl((p.x-target.x)*z.side*.22,-5,5);
      burst(target.x,target.y,pal[3],9,41);sfx('hit');idx++;
      if(idx<zones.length&&ch>=1)mode='turn';else enterNext();
    }else if(mode==='turn'){
      if((p.x-drag.start.x)*(idx%2?1:-1)<92+k*7){cancel();bad('沿底盘箭头多转一点');return}
      enterNext();sfx('tick');
    }else if(mode==='carve'){
      if(abs(ink-1)>.28-k*.02){bad(ink<1?'按久一点再松开':'提早松手，别穿过头');ink=0;return}
      crack.push(target);burst(target.x,target.y,'#9c9588',10);ink=0;
      if(++idx>=2+Math.floor(k/2)){mode='buff';return}
      target=pos(165+idx*31,366+sin(idx*2)*26);
    }else if(mode==='draw'){
      if(cursor<guide.length||dist(p,guide.at(-1))>32){cancel();bad('沿金线完整刻过一遍');return}
      sfx('stamp');
      if(ch===4)win('刻成一枝');else mode='slip';
    }else if(mode==='slip'){
      if(fill<.89){cancel();bad('要把整条刻痕填满');return}
      fill=1;mode='clear';sfx('slide');
    }
  }
  function update(dt){
    kick=max(0,kick-5*dt);
    if(mode==='carve'&&drag)ink=min(1.6,ink+dt*(1.2+.07*k));
  }
  function spindle(){
    shadow(210,593,193,56,.81);
    for(let i=0;i<4;i++){
      const w=[126,105,167,174][i],y=[593,572,552,535][i];
      path([[210-w,y],[210-w,y+17],[210-w,y+63,210+w,y+63,210+w,y+17],[210+w,y]],
        grad(210-w,y,210+w,y,'#24150e','#a37743','#4a311b','#a57742','#2b170f','#683d1c'));
      oval(210,y,w,w*.245,grad(80,y-12,340,y+18,'#6d431f','#bc965c','#673c20'),'#321a11',1.4);
    }
    for(let i=0;i<23;i++)oval(210,535,42+i*5.9,10+i*1.47,null,i%2?'#45200770':'#ffd69238',1);
    for(let i=0;i<20;i++){
      const a=i*T/20+turn;
      line(210+cos(a)*149,535+sin(a)*36,210+cos(a)*171,535+sin(a)*42,'#321e13',1.1);
    }
    shadow(210,522,145,37,.8);
  }
  function clayBody(){
    const lip=radius(0),base=radius(1),dark=face===1;
    let outline=[];
    for(let i=0;i<=48;i++)outline.push([210-radius(i/48),yTop+i*(yBase-yTop)/48]);
    outline.push([210-base,yBase+40,210+base,yBase+40,210+base,yBase]);
    for(let i=47;i>=0;i--)outline.push([210+radius(i/48),yTop+i*(yBase-yTop)/48]);
    path(outline,grad(78,360,342,360,...pal));layer('body',40,188,340,388,()=>path(outline,'#fff'),()=>{
    const rp=rand(137+n);
    for(let i=0;i<62;i++){
      const v=i/61,y=yTop+v*(yBase-yTop),r=radius(v);
      path([[210-r,y],[210-r,y+33,210+r,y+33,210+r,y]],null,i%2?'#f7e7c017':'#17080619',.42+rp()*.96);
    }
    wash(grad(210,yTop,210,532,'#230e0a88','#ddd0af18','#a5613007','#180704a7'),72,235,283,315);
    for(let i=0;i<2100;i++){
      const x=80+rp()*264,y=233+rp()*302;
      wash(i%3?'#18090939':'#ffead846',x,y,1.46*rp()+.18,.4+rp()*.92);
    }
    if(dark){
      const f=.28+.72*cl(polish/(310+45*k));
      c.save();c.globalAlpha=f;
      path([[142,291],[101,313,99,458,161,471],[126,408,135,340,161,304]],
        grad(108,313,158,471,'#fffdf8cf','#a4bdd233','#fbfdff17'));
      path([[255,283],[338,354,287,482,256,482],[294,365,268,312,255,283]],
        grad(260,310,315,466,'#e3eeee05','#becfea87','#161b2000'));
      c.restore();
      for(const p of ribbons)oval(p[0],p[1],min(24,p[2]+8),3,'#ffffff0c');
    }
    });
    c.beginPath();c.ellipse(210,yBase+6,base,22,0,0,PI);paint(null,pal[5],3);
    c.beginPath();c.ellipse(210,yBase+3,base,22,0,0,PI);paint(null,pal[2],1.4);
    for(let i=0;i<2;i++)oval(210,yTop+8-i*7,lip+3,26,grad(210-lip,0,210+lip,0,...pal),pal[0],1.1);
    oval(210,yTop,lip-8,19,grad(0,yTop-20,0,yTop+19,pal[4],pal[5],pal[6],'#120805'),pal[3],1.2);
    if(face===0){
      for(let i=0;i<3;i++){
        const y=281+i*7,r=radius((y-yTop)/(yBase-yTop));
        path([[210-r,y],[210-r-2,y+32,210+r+2,y+32,210+r,y]],null,i===1?pal[3]:pal[5],2);
      }
    }
    if(face===1&&ch===3)for(const p of crack){
      oval(p.x,p.y,12,18,grad(0,p.y-12,0,p.y+16,'#0b0b0e','#19191e','#5f6066'),'#baa992',1.6,.35);
    }
    if(face===2){
      const points=guide.map(p=>[p.x,p.y]);
      if(crack.length>1){
        const cuts=crack.map(p=>[p.x,p.y]);
        path(cuts,null,'#d4a676',8);path(cuts,null,'#462113',5.3);
        if(fill){
        layer('cut',88,285,197,204,null,()=>{
          path(cuts,null,'#ffe6be',mode==='clear'?5+15*(1-cl(polish/(310+k*45))):14);
        },88,285,146+139*fill,489);
        }
      }
      if(mode==='draw'&&!done){
        c.save();c.setLineDash([4,5]);path(points,null,'#ffe99a',2);c.restore();
      }
      for(let i=2;i<15;i+=3){
        const p=guide[i],a=i%2?-.68:.68;
        oval(p.x,p.y+(i%2?-13:12),5,11,fill>i/16?'#f2ddb3':pal[4],pal[1],1.3,a);
      }
    }
  }
  function paddle(x,y,side){
    at(x,y,side*(.25+.17*kick),()=>{
      shadow(3,6,54,90,.52);
      api.box(-8,28,16,87,7,grad(-8,0,8,0,'#663819','#d59c60','#6b3319'),'#592812',1);
      api.box(-26,-51,52,108,13,grad(-26,-32,26,-22,'#94501c','#e7b981','#b47335','#e1ad6a','#8a451e'),'#532d19',1.6);
      for(let i=0;i<12;i++)line(-20+i*3.6,-43,-18+i*3.6,49,'#562d174f',.64);
      line(19,-41,21,39,'#f6d599a6',1.2);
      oval(0,99,3,3,'#291409');
    });
  }
  function scene(){
    bg(['#433227','#b78257','#57371e'],.18);
    if(mode==='turn'&&drag)spindle();
    else reuse('wheel',turn,15,474,390,194,spindle);
    if(drag&&['buff','clear','draw','slip'].includes(mode))clayBody();
    else reuse('body',[n,mode,idx,fill,polish,crack.length,...zones.map(z=>z.amount)].join('-'),49,209,322,339,clayBody);
    let hint='',sub='',foot='';
    if(!done&&mode==='beat'){
      const z=zones[idx];
      const x=cl(target.x+z.side*(drag?4:38),45,375);
      paddle(x,target.y,z.side);ring(target.x,target.y,22);
      oval(target.x,target.y,5,5,'#fff0ba');
      hint='轻点亮圈，木拍拍合泥身';sub=['紫砂拍身筒','黑陶修形','建水紫陶修坯'][face]+' · '+(idx+1)+' / '+zones.length;
      foot='每拍一下，器身就会收拢一点';
    }else if(!done&&mode==='turn'){
      const dir=idx%2?1:-1;
      arrow(pos(210-dir*87,579),pos(210+dir*87,579));
      hint='沿箭头划过转盘，换个面';sub='转到下一处凸起';foot='从箭尾滑到箭头';
    }else if(!done&&mode==='carve'){
      ring(target.x,target.y,21);c.beginPath();c.arc(target.x,target.y,26,-PI/2,T*min(ink,1)-PI/2);paint(null,ink>1.2?'#f8834c':'#fff3bd',5);
      hint='按住亮圈，走满一周松开';sub='镂孔 '+(idx+1)+' / '+(2+Math.floor(k/2));foot='掌握进刀深浅，再打磨光泽';
    }else if(!done&&(mode==='buff'||mode==='clear')){
      const x=drag?drag.last.x:127,y=drag?drag.last.y:394;
      at(x,y,.18,()=>{
        shadow(5,9,62,36);
        oval(0,0,49,25,glow(-19,-13,61,'#e7c89d','#a07e5c','#493628'),'#744a2e',1.2);
        oval(-13,-10,18,4,'#fff4d773');
      });
      if(!drag)arrow(pos(177,391),pos(292,391));
      hint=mode==='buff'?'横向来回磨亮黑陶':'横向刮平，露出白泥细纹';
      sub='磨光 '+Math.floor(cl(polish/(310+45*k))*100)+'%';foot='在器身中间反复划动';
    }else if(!done){
      const p=drag?drag.last:guide[0];
      at(p.x,p.y,-.48,()=>path([[0,0],[-6,-24],[-8,-100],[8,-100],[5,-21]],grad(-6,0,8,0,'#6b3b21','#d19b68','#683918'),'#58331d',1));
      if(mode==='slip')arrow(guide[0],guide.at(-1));
      ring(p.x,p.y,15);hint=mode==='draw'?'从左端沿金线刻出花枝':'从左向右推入白泥';
      sub='建水紫陶 · '+(mode==='draw'?'阴刻':'填泥');foot=mode==='draw'?'刀尖沿虚线，不要跳过转弯':'整条刻痕都要填到';
    }
    head(hint,done?['紫砂小罐','黑陶小罐','建水紫陶'][face]:sub);
    ribbon(done?'器身停稳，细看纹理':foot);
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
