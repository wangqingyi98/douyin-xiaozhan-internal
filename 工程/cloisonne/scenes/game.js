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
  const jewels=[
    ['#ddffff','#3cd7d1','#117587','#073142','孔雀蓝'],
    ['#ffe29a','#ed8057','#c62d23','#681216','珊瑚红'],
    ['#fffbd5','#ffd479','#d58923','#6f360a','琥珀黄'],
    ['#b8f2ff','#27749f','#113460','#0b1833','靛蓝']
  ];
  let petals,total,idx,mode,active,dose,temp,fire,polish,pigment,origin,strokes,amount;
  const center=pos(210,363),point=(a,r,d=0)=>pos(210+cos(a)*r-d*sin(a),363+sin(a)*r+d*cos(a));
  function init(){
    total=6+k%3*2;idx=0;active=ch===0?0:-1;mode='wire';dose=temp=fire=polish=strokes=0;
    const count=min(1+ch+(k>3?1:0),5);
    const order=[0,total/2,1,total/2+1,total-1,total/2-1];
    petals=Array.from({length:total},(_,i)=>{
      const a=-PI/2+T*(i+k*.15)/total,j=order.indexOf(i),locked=j<0||j>=count;
      const to=point(a,118+(k%3)*3);
      return {i,a,rank:locked?99:j,start:point(a,64),to,shade:locked?(i+k+1)%3:ch===0?0:(i+k+ch)%3,
        open:locked,fill:locked?1:0,r:locked?dist(to,center):64,push:0};
    }).sort((a,b)=>a.rank-b.rank);
    amount=count;pigment=0;origin=null;
  }
  function state(){return {mode,active,idx,amount,target:petals[idx],dose,temp,polish,strokes,pigment,fire}}
  function here(){return petals[idx]}
  function target(){return (here().shade+pigment)%3}
  const bowl=i=>pos(103+i*107,620);
  function begin(p){
    if(mode==='fire')return;
    if(mode==='kiln'){temp=0;sfx('hiss');return}
    if(mode==='polish'){origin=p;sfx('slide');return}
    const q=here();
    if(mode==='wire'){
      if(dist(p,q.start)>37){drag=null;tell('从金珠处向外拉');return}
      origin={r:q.r,push:q.push};sfx('tick');return;
    }
    for(let i=0;i<3;i++)if(dist(p,bowl(i))<41){
      active=i;drag=null;sfx('drop');return;
    }
    if(dist(p,point(q.a,91))>42){drag=null;tell('点亮圈里的花瓣');return}
    if(active!==target()){
      drag=null;if(active===-1)tell('先点下方的釉碟');else{active=-1;bad('换成发光的釉碟')};return;
    }
    dose=0;sfx('splash',.42);
  }
  function motion(p,old){
    if(mode==='wire'){
      const q=here(),dx=p.x-drag.start.x,dy=p.y-drag.start.y;
      q.r=cl(64+dx*cos(q.a)+dy*sin(q.a),53,150);
      q.push=cl(-dx*sin(q.a)+dy*cos(q.a),-27,27);
    }else if(mode==='polish'){
      if(dist(p,center)<145){
        polish+=min(28,dist(p,old));
        if(dist(p,origin)>45){sfx('slide',.18);origin=p;strokes++}
        if(polish>460+k*57+120*(ch-4))win('烧磨 '+amount+' 瓣');
      }
    }
  }
  function cancel(){
    if(mode==='wire'&&origin){here().r=origin.r;here().push=origin.push}
    dose=0;temp=0;
  }
  function release(p){
    if(mode==='polish'||mode==='fire')return;
    if(mode==='kiln'){
      if(abs(temp-1)>.205-.011*k){temp=0;bad('等指针进入红金区再松手');return}
      mode='fire';sfx('hiss');return;
    }
    const q=here();
    if(mode==='wire'){
      const actual=point(q.a,q.r,q.push);
      if(dist(actual,q.to)>25-k*1.2-ch*.45){cancel();bad('把金珠拉进虚线圈');return}
      q.open=true;mode='fill';sfx('glass');return;
    }
    if(ch>=2&&abs(1-dose)>.25-.016*k-.013*(ch-2)){
      bad(dose>1?'釉料太满，提早松开':'釉料太少，再按久一点');dose=0;return;
    }
    q.fill=ch===5&&pigment===0?.48:1;q.dose=dose;dose=0;sfx('drop',.8);
    const spot=point(q.a,93);burst(spot.x,spot.y,jewels[target()][0],6,38);
    if(ch===5&&!pigment){pigment=1;active=-1;return}
    pigment=0;idx++;if(ch>0)active=-1;
    if(idx===amount){mode=ch>=3?'kiln':'fire';temp=0;sfx('hiss')}
    else mode='wire';
  }
  function update(dt){
    if(mode==='fill'&&drag)dose=min(1.48,dose+dt*(1.12+k*.074));
    if(mode==='kiln'&&drag)temp=min(1.5,temp+dt*(.78+k*.046));
    if(mode==='fire'){
      fire+=dt;
      if(fire>=.92){
        if(ch>=4){mode='polish';sfx('good');return}
        win('点蓝 '+amount+' 瓣');
      }
    }
  }
  function cell(shape,col,shine=1){
    path(shape,col,'#321507',6);path(shape,null,'#af641c',4.45,true);path(shape,null,'#ffda78',2.25,true);
    c.save();c.translate(-.6,-.78);path(shape,null,'rgba(255,246,201,'+shine*.82+')',.83,true);c.restore();
  }
  function floral(p){
    at(210,363,p.a,()=>{
      const width=total===6?35:total===8?28:22;
      const len=p.r,u=p.push/2;
      const shape=[[22,0],[46,-width*.15,84,-width*1.27,len-12,-width*.66+u],[len+8,-width*.42+u,len+15,u,len,p.push],[len+8,width*.67+u,len-20,width*.76+u,len-36,width*.65+u],[67,width*.78,46,width*.15,22,0]];
      const shade=jewels[p.shade];
      const select=mode==='fill'&&p===here();
      cell(shape,grad(44,0,len,0,'#693923','#c88943','#683d2a'));
      const fraction=select&&drag?max(p.fill,cl(dose)):p.fill;
      if(fraction>0){
        layer('enamel',12,-52,160,104,()=>path(shape,'#fff'),()=>{

        const color=glow(len*.65,-width*.43,len*.64,shade[0],shade[1],shade[2],shade[3]);
        wash(color,12,-52,160,104);
        if(ch===5&&p.rank!==99){
          const tint=jewels[(p.shade+1)%3];
          wash(grad(63,0,len+4,0,tint[1]+'00',tint[1],tint[2]),52,-48,131,96);
        }
        const rp=rand(p.i*47+13);
        for(let i=0;i<53;i++){
          const x=28+rp()*102,y=(rp()-.5)*width*1.5;
          oval(x,y,.34+rp(),.42+rp(),i%2?'#fffcd15a':'#0a16243c');
        }
        path([[52,-3],[84,-width*.85,117,-width*.66,119,-3]],null,'#fff6dac2',2.2);
        oval(82,-width*.27,10,2.4,'#fff9daaa',null,1,-.29);
        },20,-50,20+122*fraction,50);cell(shape,null,.92);
      }
      const leaf=[[72,0],[93,-6,119,-12,138,0],[114,12,95,9,72,0]];
      at(0,0,PI/total,()=>cell(leaf,grad(73,-8,124,9,'#031c3e','#1fa3ab','#124c56')));
    });
  }
  function plaque(){
    shadow(215,390,203,189,.7);
    for(let i=0;i<3;i++){
      const r=179-i*4;
      oval(210,371-i*4,r,r,grad(30,250,370,460,'#623615','#f7b858','#772e12','#fce6a8','#6e390f','#db8b35'),'#582e10',1);
    }
    oval(210,363,164,164,glow(161,277,258,'#2a7691','#143e68','#07132c'),'#79330b',2);
    oval(210,363,158,158,null,'#ffce72',3);
    const rp=rand(n);
    for(let i=0;i<96;i++){
      const a=T*i/96,p=point(a,151);
      oval(p.x,p.y,2.5,2.5,glow(p.x-1,p.y-1,3.3,'#fff5b0','#efae3e','#865020'));
      if(i%3===0){
        const q=point(a,167);
        oval(q.x,q.y,4,5.7,i%2?'#86341a':'#186571','#ffe9aa',1,a);
      }
      const q=point(a,rp()*145);
      oval(q.x,q.y,.75,.74,'#ffe5ac83');
    }
    petals.forEach(floral);
    for(let i=0;i<total;i++){
      const a=T*i/total;
      const x=210+cos(a)*23,y=363+sin(a)*23;
      oval(x,y,11,8.1,glow(x-2,y-4,13,'#fff289','#fb8138','#7e2218'),'#ffdc74',2,a);
    }
    oval(210,363,17,17,glow(204,357,24,'#fff7ad','#efa941','#b24712'),'#ffdd73',2);
    oval(204,357,5,3.2,'#fff7e091');
    if(mode==='polish'||mode==='fire'){
      const tint=mode==='fire'?'rgba(255,105,12,'+max(0,sin(fire*PI/.92))*.52+')':'rgba(230,214,165,'+.33*cl(1-polish/(460+k*57+120*(ch-4)))+')';oval(210,363,173,173,tint);



    }
    if(done){
      const x=(t-finishAt)*550;
      oval(210,363,170,170,grad(x-217,300,x-40,240,'#fffbee00','#fffafc6f','#fffbee00'));
    }
  }
  function cups(){
    for(let i=0;i<3;i++){
      const b=bowl(i),pal=jewels[i];
      shadow(b.x,b.y+26,52,19,.7);
      at(b.x,b.y,0,()=>{
        path([[-42,0],[-36,40,36,40,42,0]],grad(-42,0,42,0,'#6f6751','#eee4bb','#aa987a','#524329'));
        oval(0,0,42,24,grad(-42,-20,42,26,'#f5eada','#93846c','#fdedcc'),'#f2dcad',1.4);
        oval(0,0,36,19,grad(0,-17,0,18,pal[3],pal[2],pal[1],pal[2]));
        oval(-11,-6,12,3.2,'#fffbebad',null,1,-.27);
        if(active===i)oval(0,0,44,27,null,'#ffe6a6',2.1);
      });
      if(mode==='fill'&&target()===i&&active!==i)ring(b.x,b.y,45);
      text(pal[4],b.x,675,13,'#fff4cf',92);
    }
  }
  function scene(){
    bg(['#4b2d17','#76512d','#38241c'],.22);
    wash(grad(0,485,0,738,'#1c0a0400','#211108bd'),0,485,420,275);
    if(done||mode==='fire'||mode==='polish'||(drag&&(mode==='wire'||mode==='fill')))plaque();
    else reuse('plaque',[n,mode,idx,pigment,...petals.map(q=>q.r+'-'+q.push)].join('/'),10,164,400,406,plaque);
    let hint='',info='花瓣 '+min(amount,idx+1)+' / '+amount,foot='';
    const q=here();
    if(mode==='wire'||mode==='fill')cups();
    if(mode==='wire'){
      const cur=point(q.a,q.r,q.push);
      arrow(cur,q.to);ring(q.to.x,q.to.y,18);
      oval(cur.x,cur.y,9,9,glow(cur.x-4,cur.y-4,12,'#fff9c6','#f8c052','#914315'),'#ffecb4',1.6);
      hint='向外拖动金珠，弯出花瓣';foot='把铜丝拉到光圈里再松手';info+=' · 掐丝';
    }else if(mode==='fill'){
      const p=point(q.a,92);
      ring(p.x,p.y,22);
      hint=active!==target()?'选下方的'+jewels[target()][4]:ch>=2?'按住花瓣，釉满一圈松手':'轻点光圈，给花瓣点蓝';
      foot=active!==target()?'先选釉色，再点花瓣':ch>=2?'金线走满一圈，及时松开':'让釉料流进铜丝围成的格子';
      info+=ch===5?' · 双釉 '+(pigment+1)+'/2':' · 点蓝';
      if(drag&&ch>=2){
        c.beginPath();c.arc(p.x,p.y,31,-PI/2,-PI/2+T*min(1,dose));paint(null,'#4b2213',8);paint(null,dose>1.25-.016*k-.013*(ch-2)?'#ff583c':'#ffd376',5.5);
      }
    }else if(mode==='kiln'){
      hint='按住烧蓝，指针到金区松手';info='铜胎进炉 · 控制火候';foot='釉色熔合后就可以磨光';
      api.box(60,618,300,18,8,grad(60,0,360,0,'#30232d','#e25825','#fff3a1','#be3513'),'#eeb677',1);
      const a=.205-.011*k;
      api.box(260-200*a,611,400*a,32,7,'#fae87359','#ffe98b',2.5);
      line(60+temp*200,608,60+temp*200,646,'#fffde9',4);
      if(drag)oval(210,363,185,185,glow(210,363,190,'#ff540000','#ff501046','#ff6a155a'));
    }else if(mode==='fire'){
      hint='窑火渐退，釉色凝定';info='烧蓝';foot='高温让釉料熔融在铜丝之间';
    }else{
      hint='来回擦亮整块珐琅';info='磨光 '+Math.floor(cl(polish/(460+k*57+120*(ch-4)))*100)+'%';foot='横向往返擦过花心';
      if(!done){
        const x=drag?drag.last.x:126,y=drag?drag.last.y:370;
        at(x,y,-.23,()=>{
          shadow(0,8,65,39);api.box(-50,-27,100,54,18,grad(-9,-27,8,27,'#f3e1b5','#bc9464','#6b4826'),'#a67f52',1);
          for(let j=-22;j<20;j+=3)line(-40,j,39,j+1,'#fff2bb40',1.5);
        });if(!drag)arrow(pos(175,368),pos(307,368));
      }
    }
    head(hint,done?'掐丝珐琅 · 花盘':info);ribbon(done?'铜丝与釉色交织成花':foot);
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
