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

  const cx=350,cy=284,tx=758,ty=277,inks=['#273537','#ba3e2b','#376355'],ivory='#fff3d4';
  const toHand=([x,y])=>({x:tx-x,y:ty+y}),toBottle=([x,y])=>({x:cx+x,y:cy+y});
  let art,strokes,stage,idx,tip,paint,paths,ready,width;
  function reset(n){
    init(n);art=null;strokes=[];paths=[];stage=idx=0;tip=null;paint=0;width=[151,171,162,175,148,164][row];
    let dx=row%3*10,dy=row%2*24;
    function add(col,size,...p){strokes.push({col,size,p});paths.push([])}
    if(ch===0){
      add(0,5,[-70,-32+dy],[ -5,-12+dy],[53,-51+dy]);
      if(row>=1)add(0,3.6,[8,-67],[38,-56],[82,-73]);
      if(row>=3)add(0,3.1,[-83,26],[-49,37],[-20,29]);
    }else if(ch===1){
      add(0,8,[-86,85],[-55,42],[-59,17],[-11,9],[37,-29],[78,-39+dx]);
      add(0,4,[-55,39],[-12,48],[31,27],[72,25]);
      if(row>=2)add(0,4,[-14,10],[-23,-29-dx],[6,-76]);
      if(row>=4)add(1,10,[45,-38+dx])
    }else if(ch===2){
      for(let j=0;j<3+floor(row/2);j++){let a=j*2.14+row*.32;add(1,14,[70*cos(a),62*sin(a)])}
      if(row>1)add(2,5,[-46,79],[4,55],[18,13])
    }else if(ch===3){
      for(let j=0;j<3+floor(row/2);j++){
        let x=-51+j*23,y=25-j*7,d=j%2?1:-1;
        add(j===2?0:2,11,[x,y],[x+13,y+31*d],[x+31+dx,y+57*d])
      }
    }else if(ch===4){
      add(1,10,[-78,-6],[-43,-41-dx],[-8,-36-dx],[35,-19],[74,32]);
      add(1,8,[-78,-6],[-39,8],[-2,7],[32,-8],[75,27]);
      add(0,7,[-60,-10]);
      if(row>=2)add(1,6,[38,-12],[78,-32],[95,-21]);
      if(row>=4)add(2,4,[-65,45],[-23,54],[44,50])
    }else{
      add(0,6,[-83,45],[-51,62],[-13,67],[42,60],[87,39]);
      add(0,4,[-78,46],[0,43],[84,40]);add(0,4,[-11,45],[-15,-42-dx]);
      add(1,8,[-13,-38-dx],[19,-20],[47,21],[-8,25]);
      if(row>=3)add(2,4,[-80,82],[-22,91],[52,80])
    }
    choose()
  }
  function choose(){ready=stage<strokes.length&&paint===strokes[stage].col;idx=0;tip=null}
  function stroke(){return strokes[stage]||strokes.at(-1)}
  function complete(){
    let q=stroke();api.sfx('drop',.52);api.note(368+stage*62,.16,.36);let p=toBottle(q.p.at(-1));sparks(p.x,p.y,'#efc98c',7);stage++;owner=null;choose();
    if(stage===strokes.length)finish(true,'壶内反绘 '+stage+' 笔，丹青入画')
  }
  function input(type,x,y,k){
    if(done)return;
    let q=stroke(),last=q.p.length-1,u=toHand(q.p[idx]);
    if(type==='down'){
      if(owner!==null)return;
      let i=inks.findIndex((v,i)=>hypot(x-668-i*90,y-440)<31);
      if(i>=0){paint=i;ready=paint===q.col;api.sfx('drop');active=true;notice=null;return}
      if(hypot(x-u.x,y-u.y)>37)return;
      if(!ready){say('先蘸'+['墨','朱砂','石绿'][q.col]+'色');return}
      active=true;notice=null;owner=k;tip={x,y};if(!idx)paths[stage]=[q.p[0]];
      if(last===0)complete();else api.sfx('slide',.38);return
    }
    if(owner!==k)return;
    if(type==='cancel'){paths[stage]=[];choose();owner=null;return}
    tip={x,y};let v=toHand(q.p[idx+1]),len=hypot(u.x-v.x,u.y-v.y);
    if(hypot(x-v.x,y-v.y)<(len<36?13:22)){
      paths[stage].push(q.p[++idx]);api.sfx('tick',.27);
      if(idx===last){complete();return}
    }else if(hypot(x-v.x,y-v.y)+hypot(x-u.x,y-u.y)>len+(ch<2?74:54)){
      owner=null;tip=null;miss('弯笔偏了，从亮圈接着描');return
    }
    if(type==='up'){tip=owner=null}
  }
  function inspect(){return {done,stage,idx,ready,color:stroke().col,path:stroke().p.map(toHand),errors}}
  function step(dt){tick(dt)}
  function bottle(){
    let d=width;
    P(X(-d,d*2,'#617f79d6','#c8e0dbe6','#a9bcb1aa','#eef0d4c8','#bddaddba','#eafcf0e6','#3b5d5cdb'),'#26433f',3,-50,-181,
       [-48,-148,-d+9,-152,-d,-78],[-d-13,37,-d+10,121,-d+35,147],[-d+62,174,d-62,174,d-35,147],
       [d-10,121,d+13,37,d,-78],[d-9,-152,48,-148,50,-181]);
  }
  function picture(){
    return layer(W,H,()=>{
      let r=seed(level*807);cast(cx,453,254,39);R(cx-121,438,242,32,13,G(438,32,'#a2b0a3','#eeeee0','#617774','#263d3e'),'#294345',1.8);
      at(cx,cy);bottle();at(0,0);c.clip();
      let d=width;
      c.fillStyle=V(-26,-31,195,'#fffce3ed','#f1eedbe4','#c7d5c8c5','#6f928e76');c.fillRect(-209,-195,418,401);
      D(65-10*row,-76,26,'#d46c5194');
      for(let j=0;j<6;j++){
        let y=-58+27*j,points=[];for(let i=-188;i<202;i+=4){
          let v=y+cos(i/46+j*1.9)*18+sin(i*.072+j)*12+sin(i*.18-j)*3+r()*5;points.push([i,v])
        }
        P(G(y-32,76,j%2?'#54756f7e':'#3854575c','#eef1df40'),null,0,-196,y+50,...points,[200,y+72])
      }
      for(let j=0;j<119;j++){
        let x=r()*311-156,y=63+r()*80;
        L(j%3?'#f8f4dcad':'#42665557',r()*1.3+.3,x,y,[x+6+r()*39,y-r()*2])
      }
      function branch(x,y,g,depth,a){
        at(x,y,g,a);L('#303a39',4.2,0,0,[-6,-17,4,-31,0,-48]);L('#b07f5aab',1,1,-3,[-2,-17,7,-29,2,-46]);
        if(depth>0){branch(0,-44,.76,depth-1,.3);branch(3,-29,.74,depth-1,-.85)}
        else{for(let j=0;j<7;j++){let u=r()*41-20,v=-43+r()*31-15;
          if(ch===1||ch===2){for(let i=0;i<5;i++)D(u+cos(i*1.257)*6,v+sin(i*1.257)*6,6,r()>.4?'#cd6452dc':'#b43830be');D(u,v,3,'#ffdd88')}
          else O(u,v,14,5,r()>.4?'#1b5049ad':'#355f48d8',null,1,r()*1.5)}}
        end()
      }
      for(let j=0;j<10;j++){
        let x=-146+r()*86,y=137+r()*22;
        P(G(y-49,55,'#536458','#142e2a'),null,0,x-49,y,[x-24,y-17,x-17,y-23],[x-12,y-r()*54],[x+12,y-23],[x+39,y+19])
      }
      branch(-84,122,1.11,4,-.26);branch(131,149,1.1,3,.44);
      if(ch===3)L('#315a4a',7,-93,107,[-50,34,28,0,87,-79]);
      if(ch===2)for(let z of strokes)if(z.p.length===1)L('#553429',3.4,-99,100,[-30,66,0,18,...z.p[0]]);
      if(ch===0||ch===4){
        at(11,91,.72);P('#382c23',null,0,-46,0,[0,11,51,-2],[30,12],[-25,13]);L('#40342c',2,-3,0,[-7,-39]);
        P('#936242',null,0,-7,-39,[22,-17,17,-5],[-3,-7]);end()
      }
      grain(-d,-172,d*2,335,2962,'#fffaec30','#717e6027');
      end();end()
    })
  }
  function mark(col,size,points){
    if(!points.length)return;
    if(points.length===1){
      let [x,y]=points[0];if(col===1){for(let j=0;j<5;j++)D(x+6*cos(j*TAU/5),y+6*sin(j*TAU/5),6,'#bf4535e1');D(x,y,3,'#f5cb83')}
      else D(x,y,size*.62,inks[col]);return
    }
    for(let j=1;j<points.length;j++){
      let [x,y]=points[j-1],[u,v]=points[j],a=Math.atan2(v-y,u-x),len=hypot(x-u,y-v);
      at(x,y,1,a);
      let b=size*(ch===3?1.26:.72);
      P(G(-b,2*b,inks[col]+'90',inks[col],inks[col]+'bf'),null,0,0,-b*.26,[len*.43,-b,len*.89,-b*.37,len,-.08],[len*.55,b*.51,len*.32,b*.75,0,b*.35]);
      L(inks[col],1.2,0,0,[len,0]);end()
    }
  }
  function draw(){
    bench();if(!art)art=picture();c.drawImage(art,0,0,W,H);
    let q=stroke(),u=toHand(q.p[idx]),pos=tip||u,v={x:tx-pos.x,y:pos.y-ty};
    at(cx,cy);
    if(ch===5&&stage>=2){
      P(G(39,29,'#a27a4bb9','#322620df'),null,0,-83,45,[-51,62],[-13,67],[42,60],[87,39],[0,43]);
      for(let j=0;j<6;j++)L('#ece2c66b',1.3,-48+j*18,46,[-41+j*18,55])
      if(stage>=4){
        P(G(-48,74,'#a4362ecb','#df714a9e','#eca97374'),null,0,-13,-38-row%3*10,[19,-20],[47,21],[-8,25]);
        for(let i=0;i<5;i++)L('#6f422786',1.1,-9,-19+i*9,[15+i*6.7,-18+i*9])
      }
    }else if(ch===4&&stage>=2){
      P(G(-51,71,'#e05b34b5','#f6b68179','#f4d5b539'),null,0,-78,-6,...strokes[0].p.slice(1),...strokes[1].p.slice(1,-1).reverse());
      for(let j=0;j<11;j++)L('#ad552766',1,-40+j*6,-25,[-33+j*6,-13,-39+j*6,-4]);
      P('#ba3e2baf',null,0,-11,-26,[7,-61,35,-58],[12,-42,15,-29])
    }
    for(let j=0;j<strokes.length;j++)mark(strokes[j].col,strokes[j].size,paths[j]);
    if(!done){
      if(paths[stage].length&&tip)mark(paint,q.size,[q.p[idx],[v.x,v.y]]);
      let x=v.x,y=v.y;
      L('#542d1ca1',4,-8,-174,[x+13,y-19]);L('#d4a279cc',1.4,-7,-174,[x+14,y-20]);
      L('#6c6f64',2.7,x+13,y-20,[x+21,y-10,x+6,y-4]);P(inks[paint],null,0,x,y,[x+5,y-12,x+12,y-7],[x+12,y-2,x,y]);
      D(x,y,10,null,'#cc783bb7',1.1)
    }
    at(0,0);let d=width;
    L('#fcffffac',6.3,-57,-166,[-d+7,-133,-d,-102,-d+7,12]);L('#e9ffffa9',2.7,-d+4,-79,[-d,62,-d+32,129]);
    L('#f6ffffab',7,d-18,52,[d-25,125,d-52,139]);L('#f3ffef99',2,-101,150,[0,177,103,150]);
    O(-d+45,-113,31,8,'#fffffa7c',null,0,-.48);O(d-25,21,7,32,'#fbfcffc9',null,0,.08);end();
    R(-58,-195,116,23,5,X(-58,116,'#385b5b','#f5fff4','#becdc2','#7b928d','#ebfff8','#2c5551'),'#254d48',1.8);
    O(0,-195,58,9,'#dcece6','#314646',2);O(0,-195,44,5.7,'#35494c','#819892',1);
    if(done==='win'){R(-49,-203,98,19,8,silk(-49,98));O(0,-205,44,13,V(-10,-212,51,'#fff9e0','#cb5933','#680f15'))}
    else {L('#743b1c',8,-14,-216,[-8,-194]);L('#df9b69',2,-16,-216,[-10,-194])}
    end();
    cast(tx,300,197,198);R(592,94,332,300,12,G(94,300,'#805532','#422c1e','#805232'),'#36211a',2);
    R(600,102,316,284,8,V(737,176,231,'#fff8de','#f5e7bd','#c5a777'),'#dac496',2);
    for(let j=0;j<11;j++)L('#aa754222',1,612+j*29,166,[612+j*29,377]);
    for(let j=0;j<8;j++)L('#aa754222',1,610,166+j*29,[904,166+j*29]);
    T('反手运笔   '+stage+' / '+strokes.length,tx,133,20,'#4b3324');
    at(tx,ty,-1,0,1);for(let j=0;j<strokes.length;j++)mark(strokes[j].col,strokes[j].size,paths[j]);end();
    if(!done){
      let a=q.p.map(toHand);
      for(let i=idx+1;i<a.length;i++){
        at(0,0);c.setLineDash([3,6]);L('#946032',2.4,a[i-1].x,a[i-1].y,[a[i].x,a[i].y]);end();D(a[i].x,a[i].y,4.5,inks[q.col])
      }
      if(q.p.length>1)star(a.at(-1).x,a.at(-1).y,13,'#b4412c','#fff4dc',1.2);
      if(ready){pulse(u.x,u.y,18,'#a9502d');D(u.x,u.y,7,inks[q.col]);if(tip)D(tip.x,tip.y,8,inks[paint])}
    }
    for(let i=0;i<3;i++){
      let x=668+i*90;cast(x,448,42,31);D(x,440,31,V(x-14,431,42,'#fffaf2','#e9e4d5','#766c58'),'#4d493f',1.4);
      D(x,440,23,V(x-8,426,36,inks[i],inks[i],'#201e1b'));L('#fff4d678',2,x-17,440,[x-14,426,x-3,425]);
      if(!done&&!ready&&i===q.col)pulse(x,440,33);if(i===paint)T(['墨','朱','绿'][i],x,440,17,ivory)
    }
    caption(done?'壶中小景，落笔成画':!ready?'轻点下方的'+['墨','朱砂','石绿'][q.col]+'色颜料':q.p.length===1?'轻点右侧圆心，壶里点上花蕊或鱼眼':'在右边从圆环沿虚线拖到星光，壶里左右反向');dust()
  }
  return {reset,step,draw,input,inspect,isActive(){return active&&!done}}
}

