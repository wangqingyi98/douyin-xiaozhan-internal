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
  const petalsColor=[
    ['#fffdf0','#fff0ca','#ead3aa','#bf8b57','#764625'],
    ['#fff4d6','#ffd395','#ec974a','#bb612e','#73341b'],
    ['#fff6e8','#f4c0ad','#da8178','#99483d','#612c20'],
    ['#f8fbd3','#d6e7aa','#b1c17a','#778147','#41401f'],
    ['#fff1fa','#e6bfdb','#c68eb5','#865976','#4f334a'],
    ['#fffef4','#fff0c8','#efc687','#bf8057','#743e2a']
  ];
  let stage,count,petals,steps,idx,steam,pressure,lift,joystick,palette,fruit,grain;
  const origin=pos(210,372);
  const polar=(a,r)=>pos(origin.x+r*cos(a),origin.y+r*sin(a));
  function init(){
    stage='task';idx=steam=pressure=lift=0;grain=0;fruit=pos(211,628);palette=petalsColor[k];
    count=6+2*(k%3);joystick=null;
    petals=Array.from({length:count},(_,i)=>({a:i*T/count-PI/2+(k%2?PI/count:0),opened:1,angle:0,crimp:1,pinch:0}));
    const targets=2+Math.floor(k/3)+(ch===5?1:0);
    steps=[];
    for(let i=0;i<targets;i++){
      const j=i%2===0?i/2:count/2+(i-1)/2,p=petals[j];
      p.opened=0;
      steps.push({kind:'cut',j,start:polar(p.a,136),end:polar(p.a,76)});
    }
    if(ch>=1)for(let i=0;i<targets-1;i++){
      const j=steps[i].j,p=petals[j];p.crimp=0;
      steps.push({kind:'comb',j,start:polar(p.a,61),end:polar(p.a,124)});
    }
    if(ch>=2){
      const j=steps[1].j,p=petals[j];
      steps.push({kind:'pinch',j,start:polar(p.a,110),end:polar(p.a+.35,125)});
    }
    if(ch>=3)steps.push({kind:'place',start:fruit,end:origin});
    else steps.push({kind:'seed',start:origin,end:origin});
  }
  function state(){return {stage,idx,steps,task:steps[idx],pressure,steam,lift}}
  function begin(p){
    if(stage==='rise'){drag=null;return}
    if(stage==='fire'){pressure=0;sfx('hiss');return}
    if(stage==='lid'){if(p.y<276){drag=null;tell('从蒸笼下边缘往上拖');return}sfx('slide');return}
    const q=steps[idx];
    if(dist(p,q.start)>39-k*1.5){drag=null;bad('先按住箭尾的亮圈');return}
    joystick=p;sfx(q.kind==='cut'?'tick':'tap');
  }
  function motion(p,old){
    if(stage==='lid'){lift=cl((drag.start.y-p.y)/270);return}
    if(stage!=='task')return;
    joystick=p;
    const q=steps[idx],obj=petals[q.j];
    if(q.kind==='cut'){
      obj.opened=cl(1-dist(q.end,p)/60);
      obj.angle=cl((p.y-q.end.y)*cos(obj.a)-(p.x-q.end.x)*sin(obj.a),-20,20)*.003;
    }
    if(q.kind==='comb')obj.crimp=cl(1-dist(q.end,p)/64);
    if(q.kind==='pinch')obj.pinch=cl(1-dist(q.end,p)/42);
  }
  function cancel(){
    joystick=null;pressure=0;lift=0;
    if(stage==='task'){
      const q=steps[idx],p=petals[q.j];
      if(q.kind==='cut'){p.opened=0;p.angle=0}
      if(q.kind==='comb')p.crimp=0;
      if(q.kind==='pinch')p.pinch=0;
    }
  }
  function release(p){
    joystick=null;
    if(stage==='fire'){
      if(abs(1-pressure)>.29-.023*k){pressure=0;bad('停在蒸汽表的绿区');return}
      stage='rise';sfx('hiss');return;
    }
    if(stage==='lid'){
      if(lift<.67){lift=0;bad('沿箭头再往上揭一点');return}
      lift=1;sfx('splash');win('蒸开 '+count+' 瓣');return;
    }
    const q=steps[idx];
    if(dist(q.end,p)>29-k*1.25-ch*.68){cancel();bad('顺着箭头，落到亮点上');return}
    if(q.kind==='cut'||q.kind==='comb')sfx('zip');else sfx('stamp');
    if(q.kind==='cut')petals[q.j].opened=1;
    if(q.kind==='comb')petals[q.j].crimp=1;
    if(q.kind==='pinch')petals[q.j].pinch=1;
    burst(p.x,p.y,'#fff1cf',8,35);idx++;
    if(idx===steps.length){stage=ch>=4?'fire':'rise';sfx('hiss')}
  }
  function update(dt){
    grain+=dt*1.8;
    if(stage==='fire'&&drag)pressure=min(1.5,pressure+dt*(.69+k*.072));
    if(stage==='rise'){
      steam=cl(steam+dt*.98);
      if(steam>=1){if(ch===5)stage='lid';else win('蒸开 '+count+' 瓣')}
    }
  }
  function basket(){
    shadow(6,22,207,208,.71);
    const bamboo=grad(-165,-140,175,166,'#874318','#dd9e50','#805128','#f7c883','#78411d');
    oval(0,15,184,181,grad(-176,0,177,0,'#67411c','#be8746','#7c4623','#c88442','#63310f'));
    oval(0,0,185,185,bamboo,'#6b3919',1.4);
    oval(0,0,170,170,'#9b652f','#713d1e',3);
    layer('weave',-172,-172,344,344,()=>oval(0,0,170,170,'#fff'),()=>{
    for(let i=-10;i<=10;i++){
      const x=i*18;
      wash(grad(x-9,0,x+10,0,'#cd8e44','#ffd393','#e9b46c','#ba7539'),x-8,-181,16,362);
      line(x+4,-181,x+3,181,'#7b421436',1);
    }
    for(let j=-8;j<=8;j++)for(let i=-6;i<=6;i++){
      const y=j*22,x=i*36+(j%2)*18;
      wash(grad(x-10,0,x+11,0,'#a36936','#e9b870','#a96d35'),x-9,y-7,18,14);
    }
    });
    oval(0,0,175,175,null,'#fee6a2',2);oval(0,0,180,180,null,'#a76637',1.4);
    for(let i=0;i<5;i++){
      const a=i*T/5;
      at(177*cos(a),177*sin(a),a,()=>{
        for(let j=-7;j<9;j+=3)line(-8,j,8,j,'#823916',2.6);
      });
    }
  }
  function date(x,y,scale=1){
    at(x,y,-.34,()=>{
      shadow(2,7,29,21,.56);oval(0,2,17,25,glow(-8,-11,37,'#ef8f61','#b23925','#761613','#410f08'));
      for(let i=-4;i<=4;i++){
        path([[i*2,-20],[i*3.7+2,-12,i*3.7-2,6,i*2,21]],null,'#4c100e5d',1.2);
      }
      oval(-7,-9,3,8,'#ffdbb579',null,1,.31);oval(0,22,3,1.7,'#422216');
    },scale);
  }
  function bun(){
    const rp=rand(n*124),scale=1+.078*ease(steam);
    const [cream,light,mid,dark,edge]=palette;
    at(210,372,0,()=>{
      shadow(3,13,158,151,.68);
      oval(0,0,125,121,glow(-45,-48,176,cream,light,mid,dark));
      for(const p of petals){
        const f=p.opened,w=(count===6?39:count===8?32:26)*(1-p.pinch*.22),l=117+26*f;
        at(0,0,p.a+p.angle,()=>{
          const shape=[[18,2],[42,-w*.4,87,-w*1.6,l-18,-w*.76],[l+3,-w*.34,l+5,-w*.18,l+p.pinch*9,0],[l-1,w*.45,l-14,w*1.13,l-36,w],[80,w,58,w*.27,18,2]];
          c.save();c.translate(1.6,2.8);path(shape,'#69351454');c.restore();
          path(shape,glow(92,-w*.4,64,cream,light,mid,dark),edge+'57',1.1);
          if(p.opened>0){
            const u=138-59*f;
            path([[l-2,0],[111,-14,u+13,-9,u,0],[u+17,4,112,-6,l-2,0]],
              grad(u,0,l,0,dark,mid,cream));
            path([[u,0],[u+19,-7,l-10,-6,l,0]],null,cream,2.2);
          }
          if(p.crimp>0){
            for(let j=1;j<=4;j++){
              const y=j*w*.145;
              path([[60,y*.41],[83,y,65+54*p.crimp,y*.61]],null,dark+'88',1.72);
              path([[60,y*.41+1.5],[83,y+2,65+54*p.crimp,y*.61+1.5]],null,cream+'c2',1.15);
            }
          }
          if(p.pinch)path([[113,0],[130,-9,145,2]],null,cream,3);
        c.save();const contain=insideContour(shape);
        for(let j=0;j<68;j++){const px=48+rp()*102,py=(rp()-.5)*w*2.2,dw=1.5*rp(),dh=1.2*rp();if(contain(px,py))wash(j%3?'#81451c19':'#fff9d84a',px,py,dw,dh)}
          c.restore();
        });
      }
      for(let i=0;i<count;i++){
        const a=i*T/count+PI/count;
        at(cos(a)*54,sin(a)*54,a,()=>{
          path([[-17,0],[12,-24,31,0],[12,21,-17,0]],grad(0,-15,0,12,'#93ad68','#d9e5a3','#7a9050','#5d6940'));
          line(-14,0,22,0,'#677740',1.3);
          for(let j=-6;j<14;j+=5)line(j,0,j+6,-6,'#667b4659',1);
        });
      }
      for(let i=0;i<10;i++){
        const a=T*i/10;
        const x=cos(a)*41,y=sin(a)*39;
        oval(x,y,16,18,glow(x-7,y-8,25,'#fff6d2','#ffe3a4','#d8a469','#9c6539'),null,1,a);
      }
      oval(0,0,33,33,glow(-6,-9,46,'#956033','#ca975b','#ffebbc'));
      if(stage!=='task')date(0,0,1.22);
      else oval(0,0,15,21,'#8f571c4e','#fbe3ae79',1,-.3);
    },scale);
  }
  function steamPuffs(){
    for(let i=0;i<19;i++){
      const p=(i*.146+grain*.31)%1,x=89+i*13+sin(i*1.3+grain)*18,y=452-p*301+i%3*26;
      const r=17+p*46;
      c.save();c.globalAlpha=steam*(1-p)*.46;oval(x,y,r,r,glow(x,y,r,'#fff9e5db','#f9fbff00'));c.restore();
    }
  }
  function toolAt(p,q){
    const a=atan2(q.end.y-q.start.y,q.end.x-q.start.x);
    at(p.x,p.y,a,()=>{
      if(q.kind==='cut'){
        const s=drag?.1:.24+.044*sin(t*4);
        for(const f of [-1,1])at(-36,0,f*s,()=>{
          path([[36,0],[-5,-5],[-25,0],[-6,4]],grad(0,-5,0,5,'#625b4e','#fff8e3','#918977'),'#554a39',1);
          oval(-35,0,16,9,null,'#8b3225',5);oval(-35,0,14,7,null,'#f07d5e',1.5);
        });
        oval(-36,0,4,4,'#d7ab5e','#472817',1);
      }else{
        api.box(-47,-18,25,36,6,'#a36131','#5c331b');
        for(let j=-14;j<=14;j+=4)line(-24,j,1,j,'#e5bd7b',2.7);
      }
    });
  }
  function scene(){
    bg(['#9e6034','#f1c886','#ba7b48'],.13);
    at(210,372,0,basket);
    if(drag||stage==='rise')bun();
    else reuse('bun',[n,idx,steam,...petals.map(p=>p.angle)].join('-'),29,186,362,372,bun);
    let hint='',sub='',foot='';
    const q=steps[idx];
    if(stage==='task'){
      const p=joystick||q.start;
      sub='第 '+(idx+1)+' / '+steps.length+' 步 · '+count+' 瓣花馍';
      hint={cut:'从外向里划，剪开花瓣',comb:'从花心向外梳出细纹',pinch:'顺箭头捏出弯花尖',place:'把红枣拖到花心',seed:'点一下花心，嵌入红枣'}[q.kind];
      foot={cut:'沿箭头划到金点再松手',comb:'梳齿顺着花瓣推过面团',pinch:'只捏花尖，沿着箭头弯折',place:'红枣落在中间的凹槽里',seed:'一颗红枣，点出花蕊'}[q.kind];
      if(q.kind==='place'||q.kind==='seed'){
        oval(210,632,51,26,'#7b512a','#c79864',3);oval(210,627,47,23,'#f1deba','#f9f1da',2);
        date(q.kind==='place'?p.x:210,q.kind==='place'?p.y:623);
        if(q.kind==='place'&&!drag)arrow(pos(210,589),pos(210,518));
      }
      if(q.kind==='cut'||q.kind==='comb')toolAt(p,q);
      if(q.kind!=='seed'){
        if(q.kind!=='place')arrow(q.start,q.end,'#6e3615');
        ring(q.start.x,q.start.y,18,'#693417');
      }
      ring(q.end.x,q.end.y,12,'#854519');oval(q.end.x,q.end.y,5.6,5.6,'#fff9c5','#7e431d',1.35);
    }else if(stage==='fire'){
      hint='按住添汽，指针进绿区松手';sub='蒸汽渐起';foot='观察画面下方的蒸汽表';
      api.box(63,614,294,18,8,'#543521','#f1c586',1.6);
      const a=.29-.023*k;
      api.box(63+(1-a)*196,615,a*392,16,6,'#9cc879');line(63+pressure*196,608,63+pressure*196,638,'#fffdef',5);
    }else{
      steamPuffs();hint='花馍慢慢蒸开';sub='蒸制 · '+Math.floor(steam*100)+'%';foot='面团蓬松，花瓣舒展开来';
      if(stage==='lid'&&!done){
        c.save();c.globalAlpha=(1-lift)*.91;at(210,372-218*lift,0,basket);c.restore();
        arrow(pos(210,511),pos(210,281));hint='向上推开蒸笼盖';sub='准备出笼';foot='托住下沿，向上拖动';
      }
    }
    head(hint,done?'红枣花馍 · 出笼':sub);ribbon(done?'热气腾腾，花开正好':foot);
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
