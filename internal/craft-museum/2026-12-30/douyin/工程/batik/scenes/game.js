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
      c.drawImage(im,(W-w)/2,(H-h)/2,w,h);wash('rgba(20,7,3,'+darken+')');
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
  const origin=pos(210,370);
  let mode,guide,design,traces,cursor,idx,angle,depth,bath,ice,cracks,heat,dots,tip,honey,cotton,blue,hot,pen,grain;
  const polar=(a,r)=>pos(210+cos(a)*r,370+sin(a)*r);
  function init(){
    idx=cursor=angle=depth=bath=ice=heat=dots=0;design=5+k%4;
    cracks=[];traces=[];pen=[];honey=hot=null;grain=0;
    guide=[];mode=ch>=2?'heat':'draw';
    const count=1+(k>1||ch>=1?1:0)+(ch>=3?1:0);
    for(let j=0;j<count;j++){
      const path=[];
      for(let i=0;i<=25;i++){
        const u=i/25,a=-PI/2;
        const x=210+(j===0?(ch?sin(PI*u)*14:0):j===1?-29*sin(PI*u):34*sin(PI*u));
        const y=370-(j===0?34+96*u:j===1?41+69*u:55+60*u);
        path.push(pos(x,y));
      }
      guide.push(path);
    }
  }
  function state(){return {mode,guide,idx,angle,depth,bath,ice,heat,dots,cursor,design}}
  function begin(p){
    if(mode==='draw'){
      if(dist(p,guide[idx][0])>30){drag=null;bad('要从铜刀尖下的小圆点起笔');return}
      pen=[p];cursor=1;sfx('hiss',.35);
    }else if(mode==='heat'){
      if(dist(p,pos(210,630))>48){drag=null;tell('按住下方铜盏');return}
      heat=0;sfx('hiss');
    }else if(mode==='wax'){
      const q=polar(-PI/2+dots*T/design+PI/design,92);
      drag=null;
      if(dist(p,q)>32){bad('在亮圈里滴蜡');return}
      dots++;sfx('drop');
      if(dots>=2+k%3)mode=ch===5?'turn':'crush';
    }else if(mode==='turn'){
      tip=atan2(p.y-370,p.x-210);angle=0;sfx('slide');
    }else if(mode==='crush'){
      const a=ice?pos(210,505):pos(92,370);
      if(dist(p,a)>54){drag=null;tell('从标记的一端揉起');return}
      depth=0;sfx('stamp');
    }else if(mode==='wash'){
      if(p.y<405){drag=null;tell('从下往上带过布面');return}
      bath=0;sfx('splash');
    }
  }
  function motion(p,old){
    if(mode==='draw'){
      const line=guide[idx],tol=23-ch*1.15-k*.7;
      while(cursor<line.length&&dist(p,line[cursor])<tol)cursor++;
      if(dist(p,pen.at(-1))>2.1&&pen.length<215)pen.push(p);
    }
    if(mode==='turn'){
      const a=atan2(p.y-370,p.x-210);
      if(dist(p,origin)>49)angle=cl(angle+atan2(sin(a-tip),cos(a-tip)),-.8,3.9);tip=a;
    }
    if(mode==='crush')depth=cl((ice?drag.start.y-p.y:p.x-drag.start.x)/226);
    if(mode==='wash')bath=cl((drag.start.y-p.y)/269);
  }
  function cancel(){pen=[];cursor=depth=bath=angle=heat=0}
  function branch(p,q,w,rp,steps){
    const path=[p];const count=Math.floor(dist(p,q)/11)+3;
    for(let j=1;j<=count;j++){
      const v=j/count;
      path.push(pos(mix(p.x,q.x,v)+8*rp()-4,mix(p.y,q.y,v)+13*rp()-6.5));
    }
    cracks.push([path.map(a=>[a.x,a.y]),w]);
    if(steps>0)for(let j=0;j<3;j++){
      const start=path[Math.floor((.18+rp()*.65)*path.length)],a=atan2(q.y-p.y,q.x-p.x)+(rp()>.5?1:-1)*(.51+rp());
      branch(start,pos(start.x+cos(a)*51,start.y+sin(a)*53),w*.56,rp,steps-1);
    }
  }
  function release(p){
    if(mode==='draw'){
      const line=guide[idx];
      if(cursor<line.length||dist(p,line.at(-1))>27){
        cancel();bad('顺着虚线画到末端');return;
      }
      traces.push(pen);pen=[];cursor=0;idx++;sfx('drop');
      if(idx>=guide.length)mode=ch>=4?'wax':'crush';
      else if(ch>=2&&k>=3)mode='heat';
    }else if(mode==='heat'){
      if(abs(heat-1)>.27-.017*k){heat=0;bad('铜盏外圈走满时松开');return}
      mode='draw';sfx('tick');
    }else if(mode==='turn'){
      if(abs(angle-1.57)>.44-.031*k){angle=0;bad('顺时针从顶端转到右侧');return}
      mode='crush';sfx('glass');
    }else if(mode==='crush'){
      const rp=rand(Math.floor(100*dist(drag.start,p)+n*197));
      if(depth<.74){depth=0;bad('沿箭头完整揉过布面');return}
      for(let j=0;j<3;j++){
        const u=ice?pos(115+j*84+rp()*27,513):pos(75,273+j*82+rp()*36);
        const v=ice?pos(u.x+70*rp()-35,221):pos(346,u.y+55*rp()-32);
        branch(u,v,.87+rp()*.9,rp,2);
      }
      ice++;depth=0;sfx('glass');if(ice>=(ch>=3?2:1))mode='wash';
    }else if(mode==='wash'){
      if(bath<.76){bath=0;bad('从布底一直向上抬');return}
      bath=1;burst(210,290,'#eae1c7',12);win('冰裂 '+ice+' 道');
    }
  }
  function update(dt){
    if(mode==='heat'&&drag)heat=min(1.6,heat+dt*(.93+k*.06));
    grain+=dt;
  }
  function cloth(dyed){
    const size=380,el=api.surface(size,size),g=el.getContext('2d'),rp=rand(281);
    const data=g.createImageData(size,size),px=data.data;
    for(let y=0,i=0;y<size;y++){
      const line=(rp()-.5)*5+sin(y*.053)*2.45;
      for(let x=0;x<size;x++,i+=4){
        const twill=((x>>1)+(y>>1))%2?x%2:y%2;
        const v=(rp()+rp()-1)*19+(twill?5:-5)+6*sin(.061*x+sin(y*.009))+line+2*sin(x*.22);
        px[i]=(dyed?17:246)+v;px[i+1]=(dyed?55:234)+v;px[i+2]=(dyed?92:209)+v;
        px[i+3]=255;
      }
    }
    g.putImageData(data,0,0);return el;
  }
  function wax(p,width,dyed,fill=false){
    if(dyed){
      path(p,fill?'#f1e5cacc':null,'#f6ecd8e8',width,fill);
      path(p,null,'#fff7e7a0',max(1,width*.33),fill);
    }else{
      c.save();c.translate(1,1.5);path(p,fill?'#6e35155b':null,'#7b481b67',width+1,fill);c.restore();
      path(p,fill?'#deaa53db':null,'#d5983ee6',width,fill);
      c.save();c.translate(-.72,-.72);path(p,null,'#ffe2a0',max(1.2,width*.39),fill);c.restore();
    }
  }
  function pattern(dyed){
    const col=dyed?'#fff5df':'#e8b568';
    for(let j=0;j<design;j++)at(210,370,j*T/design,()=>{
      const arc=PI/design;
      const w=design<7?49:36;
      wax([[0,-26],[-12,-41,-w,-53,-w*.64,-88],[-w*.5,-105,-13,-108,0,-136],[18,-113,w*.79,-91,w*.67,-78],[w*.44,-49,8,-46,0,-26]],4.7,dyed);
      wax([[1,-122],[-8,-105,-22,-96,-26,-72],[-15,-84,0,-94,1,-122]],3.6,dyed,true);
      wax([[1,-122],[18,-99,31,-94,28,-68],[10,-83,5,-87,1,-122]],3.6,dyed,true);
      for(let i=0;i<3;i++){
        const z=22-i*6;
        wax([[-z,-68+i*8],[-z-3,-58+i*8,-6,-55+i*9]],3.3,dyed);
        wax([[z,-68+i*8],[z+3,-58+i*8,6,-55+i*9]],3.3,dyed);
      }
      at(0,0,arc,()=>{
        wax([[0,-67],[-28,-101,-22,-119,0,-134],[13,-122,21,-96,0,-67]],3.7,dyed);
        for(let i=0;i<5;i++)oval(-5,-95-i*5,2.3,2.3,col);
        if(j<dots)oval(0,-92,10,12,dyed?'#f6eddb':glow(-3,-96,13,'#ffefaa','#e1aa4b','#9b5724'));
      });
      for(const p of traces)wax(p.map(q=>[q.x-210,q.y-370]),5.7,dyed);
      if(pen.length>1)wax(pen.map(q=>[q.x-210,q.y-370]),5.7,dyed);
    });
    for(let i=0;i<60;i++){
      const a=i*T/60,x=210+142*cos(a),y=370+142*sin(a);
      oval(x,y,3.5,i%2?2:5,col,null,1,a-.64);
    }
    oval(210,370,24,24,dyed?'#f3e8cf':'#e7ae4f',col,2);
    for(let i=0;i<8;i++){
      const p=polar(i*T/8,14);oval(p.x,p.y,3,4,dyed?'#173457':'#966322');
    }
    oval(210,370,7,7,dyed?'#173457':'#ac6522');
  }
  function knife(p){
    at(p.x,p.y,.74,()=>{
      c.save();shadow(1,-64,14,70,.32);
      api.box(-7,-116,14,95,6,grad(-7,0,7,0,'#69421c','#e8b36d','#774019'));c.restore();
      for(let i=0;i<7;i++)line(-9,-53+i*3,9,-53+i*3,i%2?'#805430':'#e6c58d',2.4);
      path([[0,0],[-16,-8],[-13,-35],[17,-37],[15,-16]],grad(-15,0,16,0,'#7c441e','#fff191','#bf762c','#986033'),'#7b461e',1.4);
      line(2,-30,1,-1,'#7f4122',1.7);
      oval(1,-1,2.4,4,'#e39932');
    });
  }
  function scene(){
    bg(['#463724','#b47e4c','#53331a'],.19);
    if(!cotton)cotton=cloth(false);
    if(!blue&&(mode==='crush'||mode==='wash'))blue=cloth(true);
    shadow(218,397,218,213,.74);
    oval(210,380,184,184,'#57371b');
    oval(210,370,184,184,grad(47,171,348,512,'#ab6b35','#ffdb95','#97612f','#c18e51','#73441b'),'#edbe7c',1.7);
    oval(210,370,174,174,null,'#724523',4);
    layer('cotton',41,201,338,338,()=>oval(210,370,168,168,'#fff'),()=>{
    c.drawImage(mode==='wash'?blue:cotton,42,202,336,336);
    if(mode==='crush'&&drag){
      const x=drag.last.x;
      wash(grad(x-41,0,x+41,0,'#68341500','#50351650','#fff6c2b0','#ffffff00'));
    }
    c.save();c.translate(210,370);c.rotate(angle);c.translate(-210,-370);
    if(pen.length)pattern(false);
    else reuse('wax',[n,dots,idx,...traces.map(a=>a.length)].join('/'),55,215,310,310,()=>pattern(false));
    if(mode==='wash'&&bath>0){
      layer('bath',42,202,336,336,null,()=>{
      c.drawImage(blue,42,202,336,336);
      reuse('clean',[n,dots,idx,...traces.map(a=>a.length)].join('/'),55,215,310,310,()=>pattern(true));},42,545-352*bath);
    }
    if(ice>0){
      for(const [p,w] of cracks)path(p,null,mode==='wash'?'#153658e8':'#714f279a',w);
    }
    c.restore();});
    let hint='',sub='',foot='';
    if(!done&&mode==='draw'){
      const pathGuide=guide[idx],touch=drag?drag.last:pathGuide[0];
      c.save();c.setLineDash([4,4]);path(pathGuide.map(p=>[p.x,p.y]),null,'#61371e',3);c.restore();
      ring(touch.x,touch.y,14,'#61300e');
      if(!drag)oval(pathGuide.at(-1).x,pathGuide.at(-1).y,6,6,'#803916','#fffce9',2);
      knife(touch);
      hint='从刀尖沿虚线向上绘蜡';sub='花瓣纹 · 第 '+(idx+1)+' / '+guide.length+' 笔';foot='一笔带出同样的放射纹';
    }else if(mode==='heat'){
      hint='按住铜盏，金圈走满时松开';sub='温蜡';foot='蜡变软了，才好画出细线';
    }else if(mode==='wax'){
      const p=polar(-PI/2+dots*T/design+PI/design,92);ring(p.x,p.y,17,'#643412');knife(p);
      hint='轻点亮圈，补一滴蜡';sub='点蜡 '+(dots+1)+' / '+(2+k%3);foot='让叶心也能保留白色';
    }else if(mode==='turn'){
      c.save();c.setLineDash([5,5]);c.beginPath();c.arc(210,370,135,-PI/2,0);paint(null,'#783610',3);c.restore();
      const q=polar(angle-PI/2,135);ring(q.x,q.y,13,'#814725');ring(345,370,17,'#814725');
      hint='从顶端顺时针转到右边';sub='调整蜡纹方向';foot='沿圆弧转四分之一圈';
    }else if(mode==='crush'){
      const a=ice?pos(210,505):pos(92,370),b=ice?pos(210,235):pos(328,370);
      arrow(a,b,'#582d11');ring(a.x,a.y,19,'#814218');
      hint=ice?'再向上揉一次，交错出裂纹':'沿箭头揉布，让蜡层裂开';sub='冰裂纹';foot='裂缝会让染液渗进花纹';
    }else if(!done){
      arrow(pos(210,499),pos(210,232));hint='向上划过布面，热水退蜡';sub='染色完成 · 退蜡';foot='从底部向上带过整幅布';
      if(drag){
        for(let i=0;i<14;i++){
          const x=88+i*18,y=530-bath*315+9*sin(t*4+i);
          oval(x,y,24,24,glow(x,y,24,'#fffdf68b','#ffffff00'));
        }
      }
    }
    shadow(210,652,83,34);
    oval(210,637,55,31,grad(155,0,264,0,'#803819','#f2c37d','#663214'));
    oval(210,626,55,29,'#955221','#f6db91',3);
    oval(210,627,46,21,glow(197,620,56,'#fff098','#efa934','#ae5a1d'));
    oval(193,620,12,3,'#fff8d5b7',null,1,-.26);
    if(mode==='heat'){
      ring(210,627,53);c.beginPath();c.arc(210,627,53,-PI/2,T*cl(heat)-PI/2);paint(null,heat>1.2?'#fc6850':'#ffcf57',5.8);
    }else if(mode!=='draw'&&mode!=='wax')knife(pos(255,652));
    head(hint,done?'冰裂蜡染 · 蓝地白花':sub);ribbon(done?'蜡尽花开，细看枝脉般的冰裂纹':foot);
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
