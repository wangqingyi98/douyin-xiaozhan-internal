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
  const palettes=[
    ['#102f46','#186778','#5eaba5','#ffefd2','#c38b3d','#0d263e','碧海流金'],
    ['#40151b','#9e3026','#e2663b','#f6e4ca','#d2a049','#531416','朱砂云霞'],
    ['#172c59','#284d8f','#84baff','#fffbf1','#cf9840','#142856','青山暮雪'],
    ['#102f28','#255642','#6aa27e','#f8edcf','#cda963','#0b3029','黛绿山林'],
    ['#311b42','#753c66','#ce7990','#ffdebf','#edb958','#31192d','紫藤暮光'],
    ['#201a12','#494239','#aaa28c','#fff9da','#c28c42','#19150f','乌金千里']
  ];
  const center=pos(210,345);
  let mode,pal,index,total,drops,lines,guide,stroke,track,spin,prev,choose,fluid,oldFluid,dirty,fx,fy,ripple,flow,tip,depth,raise,rate,rotation,mark,ox,oy,shimmer,coats;
  function init(){
    pal=palettes[k];mode=ch>=2?'pick':'drop';index=0;total=1+(k>=3?1:0)+(ch>=2?1:0);
    drops=[];lines=[];guide=[];track=[];stroke=spin=flow=depth=raise=rate=rotation=ox=oy=0;
    choose=-1;dirty=true;fluid=oldFluid=null;ripple=2;shimmer=0;coats=0;
    mark=Array.from({length:total},(_,i)=>pos([210,268,136][i]+sin(k*2+i)*17,[337,286,400][i]+8*(cos(k+i)-1)));
    const count=ch?2:1;
    for(let j=0;j<count;j++){
      const points=Array.from({length:25},(_,i)=>{
        const u=i/24;
        if(j===0)return pos(93+234*u,345+(ch?sin(u*PI*2)*36:0));
        return pos(210+cos(u*PI*2)*30,232+226*u);
      });guide.push(points);
    }
  }
  const colorId=()=>((index+k+ch)%3);
  function state(){return {mode,index,total,mark,guide,stroke,choose,color:colorId(),depth,raise,rate,rotation,spin,coats}}
  function splash(p){fx=p.x;fy=p.y;ripple=0;sfx('drop');burst(p.x,p.y,pal[3],5,19)}
  function begin(p){
    if(mode==='pick'){
      const i=[0,1,2].find(j=>dist(p,pos(104+j*106,621))<44);drag=null;
      if(i===undefined){tell('轻点下方的漆盏');return}
      if(i!==colorId()){bad('先取发亮的漆色');return}
      choose=i;mode='drop';sfx('tick');return;
    }
    if(mode==='drop'){
      drag=null;
      if(dist(p,mark[index])>44-k*2.3-ch*.8){bad('漆滴要落入水面的亮圈');return}
      drops.push({x:(p.x-210)/163,y:(p.y-345)/163,tint:colorId(),r:.216+.024*((k+index)%3)});
      dirty=true;splash(p);index++;
      if(index===total)mode='comb';else mode=ch>=2?'pick':'drop';
    }else if(mode==='comb'){
      if(dist(p,guide[stroke][0])>41){drag=null;tell('从虚线的金点开始梳');return}
      track=[p];tip=1;sfx('splash',.38);
    }else if(mode==='spin'||mode==='turn'){
      prev=atan2(p.y-345,p.x-210);spin=0;sfx('slide');
    }else if(mode==='dip'){
      if(p.y<475){drag=null;tell('按住下方扇柄向上推');return}
      depth=0;sfx('splash');
    }else if(mode==='lift'){
      if(p.y<383){drag=null;tell('从扇柄处往下提');return}
      raise=0;rate=0;sfx('splash',.53);
    }else if(mode==='gild'){
      drag=null;
      const q=pos(210+cos(coats*2.1)*89,345+sin(coats*2.1)*89);
      if(dist(p,q)>32){tell('在扇面亮圈处点金');return}
      burst(q.x,q.y,'#f8dc7c',14,75);sfx('coin');coats++;if(coats===3)win('点金漆扇');
    }
  }
  function motion(p,old){
    if(mode==='comb'){
      const line=guide[stroke];
      while(tip<line.length&&dist(p,line[tip])<34-k*1.6-ch*.86)tip++;
      if(dist(track.at(-1),p)>3&&track.length<186)track.push(p);
    }else if(mode==='spin'||mode==='turn'){
      const a=atan2(p.y-345,p.x-210);
      if(dist(p,center)>31)spin=cl(spin+atan2(sin(a-prev),cos(a-prev)),0,T+.2);
      prev=a;
    }else if(mode==='dip'){
      depth=cl((drag.start.y-p.y)/193);ox=cl((p.x-drag.start.x)*.36,-29,29);
    }else if(mode==='lift'){
      raise=cl((p.y-drag.start.y)/166);oy=cl((p.x-drag.start.x)*.12,-18,18);
    }
  }
  function cancel(){
    track=[];spin=0;
    if(mode==='dip'){depth=0;ox=0}
    if(mode==='lift'){raise=0;rate=0}
  }
  function release(p){
    if(mode==='comb'){
      const route=guide[stroke];
      if(tip<route.length||dist(p,route.at(-1))>41){cancel();bad('沿虚线梳完整条水纹');return}
      const row=track.reduce((a,v)=>a+(stroke?v.x-210:v.y-345),0)/track.length;
      const bias=track.reduce((a,v,i)=>a+(stroke?v.x-210:v.y-345)*sin(i/track.length*T),0)/track.length;
      lines.push({axis:stroke,offset:row/163,power:cl(.52+(t-drag.age)*.34,.5,1.09),bias:cl(bias/48,-.8,.8)});
      track=[];stroke++;dirty=true;sfx('slide');
      if(stroke>=guide.length)mode=ch>=4?'spin':'dip';
    }else if(mode==='spin'){
      if(spin<4.65+k*.17){cancel();bad('顺时针再绕一点');return}
      flow=spin;dirty=true;spin=0;mode='dip';sfx('splash');
    }else if(mode==='turn'){
      if(abs(spin-PI/2)>.39-.024*k){cancel();bad('从上方转四分之一圈');return}
      rotation=spin;spin=0;mode='lift';sfx('glass');
    }else if(mode==='dip'){
      if(depth<.73){cancel();bad('把扇面推入水中央');return}
      depth=1;mode=ch===5?'turn':'lift';splash(center);
    }else if(mode==='lift'){
      if(raise<.77){cancel();bad('握住扇柄，再往下拉一点');return}
      if(ch>=3&&abs(rate-1)>.36-k*.026){const early=rate<1;cancel();bad(early?'提慢一点，等金圈走满':'下次快一点，别停留太久');return}
      raise=1;sfx('good');burst(195,380,'#ffedac',14,57);
      if(ch===5)mode='gild';else win(pal[6]+'扇');
    }
  }
  function update(dt){
    ripple+=dt;shimmer+=dt;if(drag&&mode==='lift')rate+=dt*(1+k*.052);
  }
  // Inverse advection of the floating pigment film. The user's comb paths
  // displace coordinates before a second swirl pass stretches the veins.
  // Fixed roles for the preview, base weave and finished film. Each is fully repainted before display.
  const pool=new Map();
  function pixels(size){
    let item=pool.get(size);
    if(!item){
      const el=api.surface(size,size),g=el.getContext("2d");
      item={el,g,image:g.createImageData(size,size)};pool.set(size,item)
    }
    return item
  }
  function marble(w){
    const {el,g,image}=pixels(w),d=image.data;
    const rgb=pal.slice(0,6).map(col=>[1,3,5].map(i=>parseInt(col.slice(i,i+2),16)));
    const ramp=[0,1,2,1,0,3,3,4,0,0,1,2,2,3,1,0,4,3,2,1,1,5];
    const palette=ramp.map(i=>rgb[i]);
    const rp=rand(n*315);
    const vortex=flow||0;
    let row=0;
    function advance(count){
    const end=min(w,row+count);
    for(let y=row,i=4*w*row;y<end;y++)for(let x=0;x<w;x++,i+=4){
      let u=x/w*2-1,v=y/w*2-1;
      if(u*u+v*v>1.12){d[i]=d[i+1]=d[i+2]=0;d[i+3]=255;continue}
      if(vortex){
        const r=u*u+v*v,a=vortex*.84/(1+r*6);
        const z=u*cos(a)-v*sin(a);v=v*cos(a)+u*sin(a);u=z;
      }
      for(const line of lines){
        let a=line.axis?v:u,b=line.axis?u:v;
        const gap=b-line.offset-line.bias*sin(a*3.6)*.53;
        const influence=1/(1+gap*gap*9);
        b+=sin(a*18+sin(gap*7)*.51)*line.power*.119*influence;
        a-=influence*line.power*.62;
        u=line.axis?b:a;v=line.axis?a:b;
      }
      const jitter=.08*sin(v*7+u*4)+.047*cos(v*18-u*4);
      const dx=u+.38,dy=v-.17,a=2.38/(1+5*(dx*dx+dy*dy));
      let p=dx*cos(a)-dy*sin(a)-.38+jitter,q=dy*cos(a)+dx*sin(a)+.17;
      let shade=null,f=0;
      for(let j=drops.length-1;j>=0;j--){
        const e=drops[j],aa=p-e.x,bb=q-e.y,r=aa*aa+bb*bb,rad=e.r*e.r;
        if(r<rad){shade=rgb[[3,2,4][e.tint]];f=cl((1-r/rad)*8);break}
        const sc=sqrt(max(0,1-rad/r));p=e.x+aa*sc;q=e.y+bb*sc;
      }
      const u1=p-.38,v1=q+.25,b=-2.05/(1+(u1*u1+v1*v1)*3.81);
      const v2=v1*cos(b)+u1*sin(b);
      const u2=u1*cos(b)-v1*sin(b);
      const z=4.7*v2+1.7*u2+1.05*sin(u2*4+v2*2+k*.41)+.47*sin(v2*7+u2*6)+.13*sin(u2*14-v2*11);
      const st=(z+25)*3.42;
      const j=Math.floor(st)%ramp.length,fade=ease((st-Math.floor(st)-.29)*2.4);
      const c1=palette[j],c2=palette[(j+1)%palette.length];
      const shine=6*cos(17*u+4*v)+5*sin(v*38+u*23)+4*sin(z*54)+9*(rp()-.5);
      for(let m=0;m<3;m++){
        let value=mix(c1[m],c2[m],fade);
        if(shade)value=mix(value,shade[m],f);
        d[i+m]=value+shine;
      }
      d[i+3]=255;
    }
    row=end;if(row===w)g.putImageData(image,0,0);
    return row===w;
    }
    return {advance,el};
  }
  function vessel(){
    shadow(212,377,207,201,.78);
    oval(210,354,182,182,grad(32,174,396,506,'#b27535','#f5c66a','#502d14','#d4a957','#643618'),'#4e2814',2);
    oval(210,345,180,180,grad(36,204,347,439,'#ffdb97','#805327','#eec27a','#5b3317'),'#ffe4aa',1.6);
    oval(210,345,170,170,'#29291f','#754b22',2);
    layer('basin',46,181,328,328,()=>oval(210,345,163,163,'#fff'),()=>{
    c.save();c.translate(210,345);if(mode==='spin'&&drag)c.rotate(spin*.16);c.translate(-210,-345);
    c.drawImage(fluid,47,182,326,326);c.restore();
    oval(210,345,165,165,glow(210,345,165,'#18122600','#13162400','#12081922','#20100e69'));
    if(ripple<1.3){
      for(let j=0;j<3;j++){
        const r=max(1,ripple*86-j*15);
        oval(fx,fy,r,r,null,'rgba(255,229,169,'+cl(1-r/100)*.76+')',1.6);
      }
    }
    for(let j=0;j<4;j++){
      c.beginPath();c.arc(210,345,146+j*4+sin(t*2.2+j),PI*1.06+j*.04,PI*1.51-j*.026);
      paint(null,'#fff5dd5b',1.1+1.6*(j%2));
    }
    });
    oval(210,345,163,163,null,'#efd49994',1.43);
    for(let i=0;i<112;i++){
      const a=T*i/112;
      line(210+cos(a)*173,345+sin(a)*173,210+cos(a)*178,345+sin(a)*178,'#45291566',1.1);
    }
  }
  function lacquerBowl(x,i){
    const col=pal[[3,2,4][i]];
    at(x,621,0,()=>{
      shadow(3,23,54,22,.64);
      oval(0,5,42,25,grad(-41,0,41,0,'#92602e','#fed585','#73431f'));
      oval(0,0,42,21,'#392113','#e1bb75',1.5);oval(0,0,37,18,col);
      oval(-14,-6,11,3,'#fffcf7a1',null,1,-.25);oval(0,0,34,15,null,'#5232157a',1);
    });
  }
  function fan(x,y,r,filled){
    const f=cl(filled);
    at(x,y,0,()=>{
      shadow(4,9,r*1.26,r*1.24,.73);
      const handleH=r+105;
      api.box(-8,r*.66,16,handleH-r*.66,7,grad(-8,0,8,0,'#482610','#b77937','#eac37b','#9b6229','#522e14'),'#513316',1.2);
      for(let j=0;j<5;j++)line(-9,r+13+j*3,8,r+13+j*3,j%2?'#5b3214':'#fff1a8',1.6);
      oval(0,handleH,8,8,glow(-3,handleH-3,10,'#ffd68f','#ae3620','#411409'));
      for(let j=-6;j<=6;j++)path([[0,handleH+4],[j*1.24,handleH+16,j*1.72+sin(t*3)*3,handleH+31]],null,j%2?'#bc4a2d':'#ffb060',1.6);
      oval(0,0,r+4,r+4,grad(-r,-r,r,r,'#623c1b','#dab26d','#925d2e','#ffdfa7','#753a14'));
      layer('basin',-164,-164,328,328,()=>oval(0,0,r,r,'#fff'),()=>{oval(0,0,r,r,'#f6edda');
      if(f>0){
        layer('marbling',-162,-162,324,324,null,()=>{
        c.rotate(rotation+(mode==='turn'?spin:0));
        c.drawImage(fluid,-r*1.24+ox*.97,-r*1.24+oy,2.48*r,2.48*r);
        },-r,-r,r,-r+2*r*f);
      }
      for(let i=0;i<35;i++){
        const a=T*i/35;line(0,r+6,cos(a)*r,sin(a)*r,'#fff5cb22',.74);
      }
      for(let i=0;i<r*2;i+=2.3)line(-r,i-r,r,i-r,'#fff5d626',.72);
      wash(grad(-r*.71,-r*.66,r*.75,r*.76,'#fffef72d','#ffefe000','#34151a19'),-r,-r,r*2,r*2);
      for(let i=0;i<coats;i++){
        const rp=rand(350+i),a=i*2.1;
        for(let j=0;j<81;j++){
          const x=89*cos(a)+(rp()-.5)*47,y=89*sin(a)+(rp()-.5)*52;
          oval(x,y,.48+rp()*2.16,.55+rp()*1.5,j%2?'#ffde7c':'#fff7bd');
        }
      }
      });oval(0,0,r-2,r-2,null,'#ffe6a9bd',1.23);
      const cap=grad(-14,0,17,0,'#73411b','#f1c982','#92541e');
      path([[-15,r-4],[-5,r-14,7,r-14,14,r-4],[8,r+9],[-8,r+9]],cap,'#7b4c24',1.2);
    });
  }
  function scene(){
    if(dirty){
      const preview=marble(148);preview.advance(148);fluid=preview.el;
      oldFluid=marble(368);dirty=false;
    }
    if(oldFluid&&oldFluid.advance(done?368:30)){fluid=oldFluid.el;oldFluid=null}
    bg(['#3a2119','#5b3021','#251511'],.16);
    const final=done||mode==='gild';
    if(!final)vessel();
    let hint='',sub=pal[6],foot='';
    if(mode==='pick'||mode==='drop'||mode==='comb'||mode==='spin'){
      for(let i=0;i<3;i++)lacquerBowl(104+106*i,i);
    }
    if(final){
      const finish=done?ease((t-finishAt)/.45):1;
      fan(210,345,148+7*finish,1);
      if(!done){
        const q=pos(210+cos(coats*2.1)*89,345+sin(coats*2.1)*89);
        ring(q.x,q.y,24);hint='点下光圈，撒上金粉';sub+=' · '+(coats+1)+' / 3';foot='三处点金，提亮扇面';
      }
    }else if(mode==='pick'){
      ring(104+106*colorId(),621,43);hint='轻点发亮的漆盏取色';sub+=' · 配色';foot='先取漆，再去水面落色';
    }else if(mode==='drop'){
      const q=mark[index];
      ring(q.x,q.y,28);oval(q.x,q.y,7,7,pal[[3,2,4][colorId()]],'#fff7d4',1.7);
      at(q.x+1,q.y-23,.42,()=>{
        api.box(-6,-98,12,77,6,grad(-7,0,7,0,'#512719','#cd9857','#6f3c19'));
        path([[-6,-25],[0,0],[6,-25]],'#d6b677');
        oval(0,2,5,7,pal[[3,2,4][colorId()]],'#ffebbc',.8);
      });
      hint='轻点水面亮圈，滴入漆色';sub+=' · '+(index+1)+' / '+total;foot='滴落的位置会改变水纹';
    }else if(mode==='comb'){
      const route=guide[stroke];
      c.save();c.setLineDash([6,6]);path(route.map(p=>[p.x,p.y]),null,'#2a1715de',4.3);path(route.map(p=>[p.x,p.y]),null,'#fff5cd',2.4);c.restore();
      if(drag&&track.length>1)for(let i=-3;i<=3;i++)path(track.map(p=>[p.x+(stroke?i*6:0),p.y+(stroke?0:i*6)]),null,pal[(i+3)%5]+'c7',2.3);
      const q=drag?drag.last:route[0];ring(q.x,q.y,17);
      at(q.x,q.y,stroke?0:-PI/2,()=>{
        for(let j=-3;j<=3;j++)line(j*6,-24,j*6,3,'#efcd86',2);
        api.box(-24,-39,48,19,5,grad(-24,0,24,0,'#97602f','#eec48a','#74451f'),'#68401c');
      });
      hint='从木梳沿虚线梳开漆纹';sub+=' · 梳水 '+(stroke+1)+' / '+guide.length;foot=stroke?'从上往下梳':'从左到右梳，漆色会跟着流';
    }else if(mode==='spin'||mode==='turn'){
      if(mode==='turn')fan(210,345,110,.74);
      c.save();c.setLineDash([6,6]);c.beginPath();c.arc(210,345,108,-PI/2,mode==='turn'?0:PI*1.49);paint(null,'#fff0c8',3);c.restore();
      ring(210,237,19);if(mode==='turn')ring(318,345,17);
      hint=mode==='spin'?'顺时针绕一周，漆纹打旋':'从上往右转四分之一圈';sub+=' · 转纹';foot='从亮圈起手，绕着扇心顺时针转';
    }else if(mode==='dip'){
      fan(210+ox*.5,507-162*depth,89+19*depth,.52*depth);
      if(!drag)arrow(pos(210,651),pos(210,441),'#fff2b9');
      hint='按住下方扇柄，向上推入水';sub+=' · 入水';foot='让扇面贴上水里的漆膜';
    }else if(mode==='lift'){
      fan(210,345+raise*66,108+shake()*raise,.52+raise*.48);
      if(!drag)arrow(pos(210,495),pos(210,664));
      if(ch>=3){
        c.beginPath();c.arc(210,350,129,-PI/2,T*cl(rate)-PI/2);paint(null,'#44271d',8);paint(null,rate>1.36-k*.026?'#ffa167':'#fff2ae',5);
      }
      hint='沿扇柄往下拉，提扇离水';sub+=' · 提扇';foot=ch>=3?'放慢手势，外圈走满松开':'顺着箭头把扇提起来';
    }
    head(hint,sub);ribbon(done?'漆纹落在扇面上，每把都不同':foot);
  }
  function shake(){return 14+sin(t*5)*1.2}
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
