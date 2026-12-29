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
  const dyes=[
    ['靛蓝',[13,41,77],[31,98,141],'#194e79'],
    ['黛青',[8,48,57],[28,126,128],'#1a7879'],
    ['绛红',[99,27,39],[179,56,66],'#902e37']
  ];
  const X=43,Y=204,A=334;
  let mode,spots,idx,rounds,folds,fold,grip,ur,drip,depth,hue,texture,white,cached,goal,cnt,selected,preview,swirl,unfold,hand;
  function init(){
    folds=ch===0?0:ch===5?2:1;fold=0;rounds=ch===5?2:1;
    cnt=ch===0?1+(k>=4):ch===5?2:2+(k>=3);
    mode=folds?'fold':ch>=3?'pick':'bind';
    idx=grip=ur=drip=depth=swirl=unfold=0;selected=0;hand=null;
    hue=ch<3?0:(k+ch)%3;goal=.78+k*.018;
    const layouts=cnt===1?[[.5,.5]]:cnt===2?[[.29,.38],[.71,.59]]:[[.27,.41],[.52,.65],[.74,.34]];
    spots=layouts.map(([u,v],j)=>{
      const x=X+A*u,y=Y+A*v;
      return {x,y,u,v,from:pos(x-60,y+1),to:pos(x+60,y+1),
        tied:false,free:false,force:0,shift:0,petals:5+(k+j)%5};
    });
    texture=white=cached=preview=null;
  }
  function state(){
    return {mode,spots,layout:spots.map(actual),idx,folds,fold,ur,hue,goal,selected,depth,swirl,rounds,drip};
  }
  const target=()=>spots[idx];
  const foldStart=()=>fold?pos(365,374):pos(210,208);
  const foldEnd=()=>fold?pos(62,374):pos(210,524);
  function begin(p){
    hand=p;
    if(mode==='rest'||mode==='open'){drag=null;return}
    if(mode==='pick'){
      const id=[0,1,2].find(i=>dist(p,pos(103+i*107,638))<43);
      drag=null;if(id===undefined){tell('选择下方发亮的染碗');return}
      if(id!==hue){bad('要选'+dyes[hue][0]+'色');return}
      selected=id;mode='bind';sfx('splash');return;
    }
    if(mode==='fold'){
      if(dist(p,foldStart())>55){drag=null;tell('从箭尾向对边折');return}
      sfx('slide');return;
    }
    const q=target();
    if(mode==='bind'){
      if(dist(p,pos(q.x-60,actual(q).y))>40){drag=null;bad('从左侧的棉线圈起手');return}
      grip=0;sfx('zip');return;
    }
    if(mode==='wind'){
      if(dist(p,pos(actual(q).x,actual(q).y-42))>38){drag=null;tell('从线包上面的点顺时针绕');return}
      ur=atan2(p.y-actual(q).y,p.x-actual(q).x);swirl=0;sfx('zip');return;
    }
    if(mode==='dip'){depth=0;sfx('splash');return}
    if(mode==='cut'){
      if(dist(p,pos(actual(q).x,actual(q).y+42))>45){drag=null;tell('从棉线下方向上划');return}
      sfx('tick');
    }
  }
  function motion(p,old){
    hand=p;
    const q=target();
    if(mode==='fold')grip=cl(1-dist(p,foldEnd())/310);
    if(mode==='bind')grip=cl((p.x-drag.start.x)/120,0,1.45);
    if(mode==='dip')depth=cl((p.y-drag.start.y)/253);
    if(mode==='wind'){
      const a=atan2(p.y-actual(q).y,p.x-actual(q).x);
      if(dist(p,actual(q))>21)swirl=cl(swirl+atan2(sin(a-ur),cos(a-ur)),0,T);
      ur=a;
    }
    if(mode==='cut')grip=cl((drag.start.y-p.y)/85);
  }
  function cancel(){grip=depth=swirl=0;hand=null}
  function tie(){
    target().tied=true;sfx('stamp');grip=swirl=0;idx++;
    if(idx>=spots.length)mode='dip';else mode='bind';
  }
  function release(p){
    const q=target();
    hand=null;
    if(mode==='fold'){
      const enough=grip>.78;grip=0;
      if(!enough){bad('把布边一直拖到对边');return}
      fold++;sfx('slide');if(fold===folds)mode=ch>=3?'pick':'bind';return;
    }
    if(mode==='bind'){
      const tol=ch<2?.33:.205-k*.013;
      if(abs(grip-1)>tol||abs(p.y-actual(q).y)>36-k*1.8){const tooMuch=grip>1;cancel();bad(tooMuch?'拉得过紧，回到金点':'把棉线拉到金点再松手');return}
      q.force=grip;q.shift=cl(p.y-actual(q).y,-14,14);grip=0;
      if(ch>=4){mode='wind';sfx('tick')}else tie();
    }else if(mode==='wind'){
      if(swirl<4.68+k*.16){cancel();bad('沿虚线多绕一点');return}
      tie();
    }else if(mode==='dip'){
      if(depth<.76){cancel();bad('向下拉，整包浸入染缸');return}
      mode='rest';drip=0;depth=1;sfx('splash');
    }else if(mode==='cut'){
      if(grip<.65||abs(p.x-actual(q).x)>36){grip=0;bad('纵向划断发亮的棉线');return}
      grip=0;q.free=true;sfx('zip');burst(q.x,q.y,'#fff3cc',7,43);
      if(++idx>=spots.length){mode='open';unfold=0;sfx('slide')}
    }
  }
  function update(dt){
    if(mode==='rest'){
      drip+=dt;
      depth=1-ease((drip-.45)/.86);
      if(drip>=1.39){
        if(rounds>1){rounds--;mode='dip';depth=0;tell('再浸一次，让颜色更深')}
        else{idx=0;mode='cut';sfx('good')}
      }
    }
    if(mode==='open'){
      unfold=cl(unfold+dt*1.37);
      if(unfold>=1)win('拆开 '+spots.length+' 个结');
    }
  }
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
  function surface(dyed,small=false){
    // Fibre-level resist follows each knot, fold and the tension of the player's pull.
    const size=small?96:dyed?374:282,{el,g,image}=pixels(size),data=image.data,rp=rand(230+n);
    const pal=dyes[hue],foldY=folds>=1,foldX=folds===2;
    let row=0;
    function next(amount){
    const end=min(size,row+amount);
    for(let j=row,i=row*size*4;j<end;j++)for(let h=0;h<size;h++,i+=4){
      const x=h/size,y=j/size;
      const a=foldX?abs(x-.5)*2:x,b=foldY?abs(y-.5)*2:y;
      let white=0,shadow=0;
      if(dyed)for(const z of spots){
        const u=a-z.u,v=b-z.v;
        const radius=(cnt===1?.335:cnt===2?.21:.153)*(z.force||1);
        if(u*u+v*v>radius*radius*2.55)continue;
        const ang=atan2(v,u);
        const ripple=.026*sin(ang*23+sin(ang*18))+.016*cos(ang*37)+.006*sin(ang*101);
        const r=hypot(u,v)/radius*(1+.135*cos(ang*z.petals+z.shift*.035)+ripple);
        const p=r+.034*sin(a*166+b*92)*cos(b*245-a*29)+(rp()-.5)*.084;
        const fan=sin(ang*z.petals*2+sin(ang*6));
        const vein=cl(1-abs(fan)*2.3)*cl(1.35-r);
        white=max(white,cl((.22-p)*10),cl(1-abs(p-.35)*12),cl(1-abs(p-.72)*7),cl(1-abs(p-.94)*14),cl(1-abs(p-1.11)*20),vein*.81);
        shadow+=.18*sin(ang*28+u*7)*cl(1.25-r);
      }
      const warp=sin(x*67+y*7)*.057+sin(x*22+y*19+.39*sin(y*6))*.056;
      const wav=sin(x*44+y*3+sin(x*18)*.5)*7+sin(y*33-x*8)*2;
      const thread=(((h>>1)+(j>>1))%2?h%2:j%2)?6:-6;
      let creases=0;
      if(!dyed&&mode!=='fold'){
        for(const z of spots){
          const du=x-z.u,dv=y-z.v,d=hypot(du,dv),a=atan2(dv,du);
          creases+=cl(1-d/.38)**2*(sin(17*a+4*d)*32+sin(a*31-8*d)*18);
        }
      }
      const grain=wav+(rp()+rp()-1)*22+thread+creases;
      const m=.43+warp+shadow+.11*sin(56*a+cos(17*b))+.09*cos(b*28-a*21);
      const keep=dyed?cl(white*1.14):1;
      data[i]=mix(mix(pal[1][0],pal[2][0],m),246,keep)+grain;
      data[i+1]=mix(mix(pal[1][1],pal[2][1],m),238,keep)+grain;
      data[i+2]=mix(mix(pal[1][2],pal[2][2],m),217,keep)+grain;
      data[i+3]=255;
    }
    row=end;if(row>=size)g.putImageData(image,0,0);
    return row>=size;
    }
    if(dyed&&!small)return {el,next,ready:false};
    next(size);return el;
  }
  function bundle(q,wet){
    const r=cnt===1?61:42;
    at(q.x,q.y,0,()=>{
      shadow(8,13,r*1.63,r*1.15,.61);
      const pal=wet?['#668ca3','#42677e','#123e61','#0b2138']:['#fff7e6','#eee0c8','#bdab8a','#86775c'];
      for(let i=0;i<15;i++){
        const a=i*T/15+sin(i)*.12;
        at(0,0,a,()=>{
          const l=r*(1.09+.35*sin(i*23+n));
          c.save();c.globalAlpha=.36;
          path([[0,-8],[l*.5,-17,l*.8,-9,l,0],[l*.65,5,l*.8,9,0,11]],grad(0,-8,0,12,pal[3],pal[1],pal[0],pal[2]),null);
          c.restore();
        });
      }
      oval(0,0,r*.66,r*.63,glow(-18,-16,r,pal[0],pal[1],pal[2],pal[3]));
      for(let j=-3;j<=3;j++){
        const xx=j*r*.16;
        oval(xx,-r*.05,r*.145,r*(.59-.026*j*j),grad(xx-r*.15,0,xx+r*.17,0,pal[2],pal[1],pal[0],pal[1]),null,1,j*.08);
      }
      for(let i=0;i<8;i++)path([[-r*.58+i*r*.15,0],[-r*.66+i*r*.19,-r*.42,-r*.52+i*r*.14,-r*.47]],null,pal[3]+'4a',.81);
      const amount=q.tied||mode==='wind'&&q===target()?1:q===target()&&mode==='bind'?min(1,grip):0;
      if(amount){
        const h=6,dx=r*.73;
        for(let j=-3;j<=3;j++){
          const to=-dx+2*dx*amount;
          path([[-dx,j*1.85],[(-dx+to)/2,j*2+h,to,j*1.8]],null,j%2?'#cdb074':'#fff6d6',2.6);
        }
        if(amount===1){
          path([[r*.26,-2],[r*.74,-24,r,18,r*.17,5]],null,'#fcf1ce',3);
          line(r*.24,3,r*.74,14,'#f4e4ba',2.7);
        }
      }
    });
  }
  function sheet(){
    if(!white)white=surface(false);
    if(!preview)preview=surface(true,true);
    const dyed=mode==='cut'||mode==='open'||mode==='rest'||drip>=1;
    if(dyed&&!texture)texture=surface(true);
    if(dyed&&!texture.ready)texture.ready=texture.next(mode==='rest'?20:mode==='cut'?40:374);
    const unfolded=mode==='open'?ease(unfold):0;
    const scale=1-.24*depth;
    const fx=(fold>=2?.70:1)+(fold>=2?.30*unfolded:0);
    const fy=(fold>=1?.76:1)+(fold>=1?.24*unfolded:0);
    c.save();c.translate(210,371+210*depth);c.scale(scale*fx,scale*fy);c.translate(-210,-371);
    c.save();for(let skirt=16;skirt>=1;skirt-=2)wash('#25140411',X-skirt,Y+10-skirt,A+2*skirt,A+2*skirt);
    wash('#c9b7a2',X,Y,A,A);c.restore();
    c.drawImage(white,X,Y,A,A);
    if(dyed){
      c.save();c.globalAlpha=mode==='rest'?cl(drip*2.5):1;
      c.drawImage(texture.ready?texture.el:preview,X,Y,A,A);c.restore();
    }
    for(let i=0;i<A;i+=1.5){
      const d=2+2*sin(i*.13)+2*sin(i);
      line(X+i,Y-2-d,X+i+.7,Y+1,dyed?'#27445c':'#f6f1d8',1.05);
      line(X+i,Y+A-1,X+i+.8,Y+A+1+d,dyed?'#27445c':'#e7d4b6',1.2);
    }
    if(mode==='fold'){
      const f=fold===1;
      c.save();c.setLineDash([6,5]);line(f?210:X,f?Y:371,f?210:X+A,f?Y+A:371,'#8e673f',1.5);c.restore();
      if(grip>0){
        if(f)wash(grad(210,0,366-280*grip,0,'#f9efd5','#d4b487'),366-280*grip,Y,280*grip,A);
        else wash(grad(0,Y,0,Y+300*grip,'#d2b688','#fff8e4'),X,Y,A,300*grip);
      }
    }
    if(mode!=='fold')for(const q of spots)if(!q.free)bundle(q,dyed);
    c.restore();
  }
  function actual(q){
    return pos(210+(q.x-210)*(fold>=2?.7:1),371+(q.y-371)*(fold>=1?.76:1));
  }
  function bowl(x,y,index,scale=1){
    const pal=dyes[index];
    at(x,y,0,()=>{
      shadow(0,20,50,23,.47);
      oval(0,6,45,28,'#67452d');oval(0,0,45,25,'#d1b98e','#78644b',2);
      oval(0,0,40,21,grad(0,-19,0,24,'#12182a',pal[3],'#17111d'));
      oval(0,-2,31,13,null,'#b5d3f14d',1.25);oval(-15,-8,12,2,'#e6f4fd72',null,1,-.24);
    },scale);
  }
  function scene(){
    bg(['#433126','#976840','#462b1a'],.21);
    if(mode==='dip'||mode==='rest')bowl(210,585,hue,4.08);
    sheet();
    let hint='',sub='',foot='';
    const q=target();
    if(mode==='fold'){
      const a=foldStart(),b=foldEnd();ring(a.x,a.y,17,'#80542d');arrow(a,b,'#825127');
      hint=fold?'再把右边折向左边':'将上边向下折叠';sub='叠布 '+(fold+1)+' / '+folds;foot='从箭尾拖到对面布边';
    }else if(mode==='pick'){
      hint='选择'+dyes[hue][0]+'色染碗';sub='选染液';foot='轻点发亮的染碗';
      for(let i=0;i<3;i++){
        bowl(103+107*i,638,i);if(i===hue)ring(103+107*i,638,45);
        text(dyes[i][0],103+107*i,681,14);
      }
    }else if(mode==='bind'){
      const p=actual(q),a=pos(q.x-60,p.y),b=pos(q.x+60,p.y);
      ring(a.x,a.y,16,'#794d25');arrow(a,b,'#80451b');
      oval(b.x,b.y,9,9,'#c88327','#fff1b2',2);
      if(drag)line(a.x,a.y,hand.x,hand.y,'#ddba79',4);
      hint='从左向右拉棉线，扎住布结';sub='第 '+(idx+1)+' / '+spots.length+' 结';foot='从左圈拉到金点，松手扎紧';
    }else if(mode==='wind'){
      const p=actual(q);ring(p.x,p.y,42,'#733d1e',false);
      c.beginPath();c.arc(p.x,p.y,42,-PI/2,-PI/2+swirl);paint(null,'#ffe8a1',5);
      oval(p.x,p.y-42,7,7,'#ce833a','#fff6d8',2);
      hint='由顶点顺时针绕扎一圈';sub='加固棉线';foot='沿布结外围绕一周再松手';
    }else if(mode==='dip'||mode==='rest'){
      if(depth>.12){
        path([[31,580],[72,563,317,580,389,574],[367,705,64,707,31,580]],grad(0,571,0,670,dyes[hue][3],'#16192d','#9a734c'));
        for(let i=0;i<5;i++){
          const r=(t*26+27*i)%139;oval(210,584,r+21,(r+21)*.2,null,'#daf7ff50',1.35);
        }
      }
      if(mode==='dip'&&!drag)arrow(pos(210,340),pos(210,596),'#ffe4ad');
      hint=mode==='dip'?'把扎好的布向下拉进染缸':'提布沥水，等颜色渗开';sub='浸染 · '+dyes[hue][0];foot='线扎得越紧，留白越明显';
    }else if(mode==='cut'){
      const p=actual(q);arrow(pos(p.x,p.y+42),pos(p.x,p.y-42));ring(p.x,p.y+42,14);
      hint='由下向上划断棉线';sub='拆结 '+(idx+1)+' / '+spots.length;foot='解开绳结，看看布里的花';
    }else{
      hint='展开布面，花纹显出来了';sub='晕色 · '+dyes[hue][0];foot='各道褶皱都留着染液的痕迹';
    }
    if(mode==='bind'||mode==='fold'||mode==='cut'||mode==='wind'){
      at(110,626,-.19,()=>{
        api.box(-49,-26,98,52,6,grad(0,-30,0,29,'#824117','#cd944c','#905725','#5f3618'));
        api.box(-39,-29,78,58,11,grad(0,-30,0,29,'#aa8a57','#f4e6c2','#fcf0d8','#997643'));
        for(let j=-35;j<38;j+=2.5)line(j,-25,j+2,25,'#8d61344b',.99);
      });
      path([[142,620],[205,690,255,580,193,608],[169,621,237,653,293,585]],null,'#eddcad',2.2);
      at(314,619,.12,()=>{shadow(1,6,52,43);c.drawImage(preview,-39,-39,78,78)});
    }
    head(hint,sub);ribbon(foot);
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
