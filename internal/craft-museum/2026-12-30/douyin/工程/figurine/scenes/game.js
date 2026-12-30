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
  const colors=[
    ['#ffcf85','#e74f37','#8e1d20','#4e1015','丹红'],
    ['#ace8d8','#309d96','#12625e','#0a3538','湖绿'],
    ['#fff1a3','#efbe47','#b57714','#633512','藤黄'],
    ['#ffdcdb','#ed9198','#b33661','#711c3c','桃粉'],
    ['#bee6ff','#518ec0','#294c86','#16294c','石青'],
    ['#fff8d8','#edd8a8','#b49465','#61482c','米白']
  ];
  const skin=['#ffecc1','#efb180','#c77952','#7b3728'];
  const hair=['#776052','#3e302a','#211915','#100d11'];
  let mode,items,idx,touch,press,roll,stretch,palette,lineArt,guide,stepAt,coat,painted,form;
  function init(){
    mode=ch===0?'place':'roll';idx=touch=press=roll=stretch=stepAt=0;painted=false;
    coat=[0,1,4,3,1,0][k];palette=-1;lineArt=[];form=ch%2;
    const count=2+(k>=3?1:0)+(ch>=2?1:0);
    const mapping=[[123,246],[297,246],[210,455],[210,195]];
    items=Array.from({length:count},(_,i)=>({
      id:i,from:pos(count===2?118+i*184:count===3?88+i*122:67+i*95,627),
      to:pos(...mapping[i]),col:[(coat+3)%5,0,2,(coat+2)%5][i],
      shape:[0,1,2,0][i],fixed:false,ratio:1,press:0,tilt:0
    }));
    guide=Array.from({length:17},(_,i)=>pos(156+i*6.75,290-8*abs(sin(i*PI/6))-.55*k*cos(i*PI/8)));
  }
  const part=()=>items[idx];
  function state(){return {mode,idx,items,part:part(),roll,stretch,press,guide,palette,coat,stepAt}}
  function complete(){
    if(idx<items.length){mode=ch===0?'place':'roll';roll=0;stretch=0;return}
    if(ch<3){win('拼好 '+items.length+' 件');return}
    if(!painted){mode='color';return}
    if(ch>=4){mode='paint';return}
    win('点彩完成');
  }
  function begin(p){
    if(mode==='color'){
      for(let i=0;i<3;i++){
        const q=pos(109+101*i,624);
        if(dist(p,q)<=42){palette=i;sfx('tap');drag=null;return}
      }
      drag=null;
      if(dist(p,pos(210,402))>51){tell('把颜色点在衣领处');return}
      if(palette<0){tell('先选下方的颜料碟');return}
      if(palette!==coat%3){bad('按亮圈选衣领颜料');return}
      painted=true;sfx('drop');burst(210,402,colors[palette][0]);complete();return;
    }
    if(mode==='paint'){
      if(dist(p,guide[0])>31){drag=null;tell('从左侧眉头起笔');return}
      stepAt=1;lineArt=[p];sfx('tick');return;
    }
    if(mode==='seal'){
      if(dist(p,part().to)>41){drag=null;tell('按住刚放好的饰件');return}
      press=0;sfx('stamp');return;
    }
    if(dist(p,part().from)>54){drag=null;tell('从底部发亮的面团开始');return}
    touch=p;sfx('tap');
  }
  function motion(p,q){
    if(mode==='roll'){
      const before=roll;
      roll+=min(26,abs(p.x-q.x)+abs(p.y-q.y)*.4);
      const goal=96+k*12+ch*8;part().ratio=1.5-.5*cl(roll/goal);
      if(roll>=goal){roll=goal;if(before<goal)sfx('pop',.3)}
    }
    if(mode==='stretch'){
      stretch=cl(part().from.y-p.y,-13,121);
      part().ratio=1+stretch/145;
    }
    if(mode==='paint'){
      while(stepAt<guide.length&&dist(p,guide[stepAt])<20-k*.75)stepAt++;
      if(dist(p,lineArt.at(-1))>2&&lineArt.length<180)lineArt.push(p);
    }
  }
  function cancel(){
    if(mode==='paint'){stepAt=0;lineArt=[]}
    if(mode==='stretch'){stretch=0;part().ratio=1}
    if(mode==='seal')press=0;
  }
  function release(p){
    if(mode==='roll'){
      if(roll<96+k*12+ch*8){tell('还差一点，继续来回搓');return}
      mode=ch>=2?'stretch':'place';sfx('good');return;
    }
    if(mode==='stretch'){
      if(abs(stretch-64)>24-k*1.7){cancel();bad('轻拉到光圈就停');return}
      mode='place';sfx('tick');return;
    }
    if(mode==='paint'){
      if(stepAt<guide.length||dist(p,guide.at(-1))>28){cancel();bad('沿眉线从左画到右');return}
      win('眉眼点睛');return;
    }
    const obj=part();
    if(mode==='place'){
      if(dist(p,obj.to)>39-k*2-ch*1.1){bad('对齐人偶上的空位');return}
      obj.fixed=true;obj.tilt=cl((p.x-obj.to.x)*.012,-.33,.33);
      obj.x=obj.to.x+(p.x-obj.to.x)*.25;obj.y=obj.to.y+(p.y-obj.to.y)*.25;
      sfx('pop');burst(obj.x,obj.y,colors[obj.col][0],7,38);
      if(ch===5){mode='seal';press=0;return}
    }
    if(mode==='seal'){
      if(abs(press-1)>.25-.019*k){press=0;bad('按压到金圈走满松手');return}
      obj.press=press;press=0;sfx('stamp');
    }
    idx++;complete();
  }
  function update(dt){if(mode==='seal'&&drag)press=min(1.55,press+dt*(1+k*.08))}
  function lump(x,y,w,h,p,a=0){
    at(x,y,a,()=>{
      const f=glow(-w*.34,-h*.52,max(w,h)*1.65,p[0],p[1],p[2],p[3]);
      oval(0,1.8,w,h,p[3]+'ab');
      oval(0,0,w,h,f,p[2]+'70',.8);
      oval(-w*.22,-h*.48,w*.41,h*.19,'#ffefd020',null,1,-.19);
    });
  }
  function blossom(x,y,size,col,n=7){
    at(x,y,0,()=>{
      for(let i=0;i<n;i++){
        const a=T*i/n;
        lump(cos(a)*.62*size,sin(a)*.62*size,.35*size,.49*size,colors[col],a+PI/2);
      }
      lump(0,0,.39*size,.38*size,colors[2]);
    });
  }
  function texture(){
    const rp=rand(2411);
    for(let i=0;i<1500;i++){
      const x=rp()*190-95,y=rp()*190-95;
      if(x*x+y*y>8600)continue;
      wash(i%2?'#7b40121c':'#fffef42b',210+x,311+y,.38+rp(),.52+rp());
    }
  }
  function figurine(){
    shadow(210,563,173,37,.68);
    oval(210,548,132,35,grad(80,0,342,0,'#4e2b1b','#bd8546','#552a14','#a06c32','#332015'));
    oval(210,538,132,31,grad(80,518,340,546,'#865939','#cf985e','#745137'),'#e6c28c',2);
    for(let side of [-1,1]){
      lump(210+side*47,523,45,22,hair,side*.18);
      lump(210+side*45,507,44,21,colors[coat],side*.18);
      lump(210+side*47,503,26,7,colors[2],side*.18);
    }
    lump(210,446,89,73,colors[coat]);
    c.save();c.lineCap='round';
    for(let d of [-1,1]){
      path([[210+d*22,391],[210+d*41,446,210+d*43,494]],null,'#57231780',11);
      path([[210+d*22,391],[210+d*41,446,210+d*43,494]],null,'#f8cf76',5);
      lump(210+d*85,442,35,51,colors[coat],d*.48);
      lump(210+d*68,467,33,19,colors[5],d*.47);
      lump(210+d*54,464,23,19,skin,d*.28);
      lump(210+d*50,455,9,8,skin,d*.28);
    }
    c.restore();
    for(let j=0;j<4;j++)lump(177+j*22,491+5*sin(j*1.12),4.2,4,colors[2]);
    const collarShade=painted?colors[coat%3]:colors[5];
    for(let d of [-1,1])lump(210+d*23,403,35,13,collarShade,-d*.57);
    for(let d of [-1,1]){
      lump(210+d*79,235,45,50,hair,d*.4);
      for(let j=0;j<5;j++)lump(210+d*(70+j*5),233,16,41-j*1.6,hair,d*.43);
      lump(210+d*93,322,20,24,skin);
      lump(210+d*97,326,8,12,colors[3]);
    }
    lump(210,276,109,100,hair);
    lump(210,310,97,92,skin);
    for(let d of [-1,1]){
      lump(210+d*48,234,58,30,hair,d*.54);
      for(let j=0;j<6;j++){
        path([[210+d*(11+j*5),205+j*2],[210+d*(29+j*7),241+j,210+d*(75+j*4),248+j*6]],null,'#a5826339',1.5);
      }
    }
    if(k===1||k===4){
      for(let j=0;j<7;j++)lump(210+(j-3)*19,203+Math.abs(j-3)*5,13,26,colors[2],(j-3)*.16);
      lump(210,190,16,18,colors[0]);
    }else if(k===2||k===5){
      for(let d of [-1,1]){
        lump(210+72*d,198,27,30,colors[2]);
        lump(210+72*d,198,17,21,colors[0]);
      }
      lump(210,206,83,27,colors[2]);lump(210,206,64,15,colors[0]);
    }else{
      lump(210,220,69,14,colors[coat]);lump(210,211,34,19,colors[2]);
    }
    texture();
    for(const d of [-1,1]){
      const x=210+d*40;
      oval(x+d*20,341,33,20,glow(x+d*20,341,32,'#e452448a','#fb795e46','#e7634900'));
      if(ch<4)path([[x-14,289],[x,278,x+16,290]],null,'#49261f',3.6);
      if(k===3||k===4)path([[x-14,319],[x,303,x+15,317]],null,'#49251e',4);
      else{
        lump(x,316,8.7,11.5,hair);
        oval(x-2.4,312.2,2.7,3.7,'#fff9ef');oval(x+2.2,320,1.5,1.5,'#c0824a');
      }
      if(d===1)oval(x+31,357,1.3,1.3,'#7d441e');
    }
    if(mode==='paint'){
      if(!done){c.save();c.setLineDash([4,5]);path(guide.map(p=>[p.x,p.y]),null,'#995835',1.7);c.restore()}
      if(lineArt.length>1){
        for(const d of [-1,1]){
          const q=lineArt.filter(p=>d*(p.x-210)>17).map(p=>[p.x,p.y]);
          if(q.length>1)path(q,null,'#4e261d',3.9);
        }
      }
    }
    lump(210,333,9,6,skin);
    path([[191,352],[207,367,226,357,230,351],[214,357,210,352,191,352]],'#a82520','#92231a',1.1);
    oval(210,360,9,2.1,'#ff8676');
  }
  function accessory(o,x,y,held){
    const moving=held&&mode==='place';
    const ratio=o.ratio*(mode==='seal'&&o===part()?1+press*.09:1);
    at(x,y,o.tilt+(moving?.14*sin(5*t):0),()=>{
      shadow(3,moving?18:7,47,24,moving?.5:.48);
      if(!o.fixed&&(mode==='roll'||mode==='stretch')&&o===part()){
        lump(0,0,mode==='roll'?29*ratio:22,mode==='roll'?26/ratio:26*ratio,colors[o.col],mode==='roll'?roll*.016:0);
        return;
      }
      if(o.shape===0)blossom(0,0,o.id===3?19:27,o.col,k%2?8:6);
      if(o.shape===1){
        for(let d of [-1,1])lump(d*13,0,15,12,colors[coat],d*.36);
        for(let d of [-1,1])lump(d*7,19,6,17,colors[o.col],-d*.36);
        lump(0,0,10,10,colors[2]);
      }
      if(o.shape===2){
        lump(0,0,21,19,colors[2]);lump(0,0,14,14,colors[0]);
        for(let j=0;j<5;j++)lump(cos(T*j/5)*8,sin(T*j/5)*8,3.2,4.5,colors[2],T*j/5);
      }
    },moving?1.11:1);
  }
  function scene(){
    bg(['#a85d35','#e6bb8b','#78462a'],.16);
    if(mode==='paint')figurine();
    else reuse('doll',[n,coat,painted].join('-'),35,151,350,465,figurine);
    wash(grad(0,535,0,730,'#14090200','#2314095c','#1b0e07bd'),0,535,W,225);
    let hint='',sub='',foot='';
    const q=part();
    for(const o of items)if(o.fixed)accessory(o,o.x,o.y,false);
    if(idx<items.length){
      shadow(210,661,197,29,.66);
      api.box(21,599,378,71,27,grad(20,598,20,665,'#c1905b','#8a5930','#ba7c46','#623418'),'#c69a69',1.6);
      for(const o of items)if(!o.fixed){
        const held=drag&&o===q;
        const p=held&&mode==='place'?drag.last:held&&mode==='roll'?pos(cl(drag.last.x,54,366),627):o.from;
        accessory(o,p.x,p.y,held);
      }
      sub=(form?'泥塑':'面塑')+' · 第 '+(idx+1)+' / '+items.length+' 件';
      if(mode==='place'){
        hint='把发亮的饰件拖到空位';foot='对准人偶上的光圈，松手拼合';
        if(!drag){ring(q.from.x,q.from.y,36);arrow(pos(q.from.x,581),pos(q.from.x,532))}
        ring(q.to.x,q.to.y,25);
      }else if(mode==='roll'){
        hint='在面团上左右搓，搓成圆球';foot='来回横划，进度满了再松手';sub+=' · '+Math.floor(roll/(96+k*12+ch*8)*100)+'%';
        if(!drag){ring(q.from.x,q.from.y,38);arrow(q.from,pos(q.from.x+(q.from.x>210?-85:85),627))}
      }else if(mode==='stretch'){
        hint='向上捏长，拉到光圈松手';foot='搓圆后，捏出饰件的轮廓';
        ring(q.from.x,563,18);arrow(q.from,pos(q.from.x,563));
      }else if(mode==='seal'){
        hint='按住饰件，金圈走满松开';foot='轻压饰件，让它牢牢贴合';
        ring(q.to.x,q.to.y,25);c.beginPath();c.arc(q.to.x,q.to.y,30,-PI/2,T*cl(press)-PI/2);paint(null,press>1.18?'#fa6357':'#ffe98d',5);
      }
    }else if(mode==='color'){
      hint=palette<0?'选发光的颜色，准备点彩':'轻点衣领，给人偶上色';sub='衣领 · '+colors[coat%3][4];foot='先点颜料碟，再点衣领';
      for(let i=0;i<3;i++){
        const x=109+i*101;
        lump(x,625,38,24,colors[5]);lump(x,622,31,16,colors[i]);if(i===coat%3)ring(x,622,37);
        text(colors[i][4],x,668,14);
      }
      ring(210,402,25);
    }else if(mode==='paint'&&!done){
      hint='沿眉间虚线画出一双眉';foot='从左向右划，保持连贯';sub='开脸点睛';ring(156,guide[0].y,13);
      if(drag)at(drag.last.x,drag.last.y,.46,()=>{
        line(0,-17,0,-105,'#a25729',9);line(-1,-18,-1,-103,'#e6bc7a',2);
        path([[0,0],[-10,-24],[8,-24]],'#45271f');
      });
    }
    head(hint,done?'眉开眼笑 · 手作人偶':sub);ribbon(done?'小小饰件，添了喜气':foot);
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
