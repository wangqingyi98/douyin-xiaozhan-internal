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

  const cx=405,cy=273,cream='#fff4d0',green='#4f5b22';
  let mode,bowl,foam,head,prev,work,recipe,pace,phase,petals,idx,hold,aged,drips,swirl,motion;
  function reset(n){
    init(n);mode='whisk';bowl=foam=null;work=phase=idx=hold=aged=swirl=motion=0;head={x:cx-96,y:cy};prev=null;drips=[];
    recipe=[['x'],['x'],['o'],['y'],['x','y'],['y','o']][ch];if(recipe[0]==='y')head={x:cx,y:cy-94};
    pace=level===1?315:380+row*30;
    let amount=1+(ch>0)+(row>=3)+(ch>=3)+(ch>=5);
    petals=Array.from({length:amount},(_,i)=>{
      let a=TAU*i/amount-.5*PI+row*.28,r=amount===1?0:(63+row*2);
      return {x:cx+cos(a)*r,y:cy+sin(a)*r,a,seconds:.3+.09*((i+row)%4),time:null}
    })
  }
  function point(){return petals[idx]||petals.at(-1)}
  function stroke(){return recipe[phase]||recipe.at(-1)}
  function clockLimit(){return petals.length*4.2+8-ch*.6}
  function input(type,x,y,k){
    if(done)return;
    if(type==='down'){
      if(owner!==null)return;
      if(mode==='whisk'){
        if(hypot(x-cx,y-cy)>161)return;
        head={x,y};prev={x,y};api.sfx('splash',.28)
      }else{
        let p=point();if(hypot(x-p.x,y-p.y)>37)return;
        hold=0;api.sfx('drop',.6)
      }
      owner=k;notice=null;active=true;return
    }
    if(k!==owner)return;
    if(type==='cancel'){owner=null;prev=null;hold=0;return}
    if(mode==='whisk'){
      let d=max(1,hypot(x-cx,y-cy)/132);
      head={x:cx+(x-cx)/d,y:cy+(y-cy)/d};
      let dx=head.x-prev.x,dy=head.y-prev.y,amount=stroke()==='x'?abs(dx):stroke()==='y'?abs(dy):abs(dx*(head.y-cy)-dy*(head.x-cx))/86;
      let dist=hypot(dx,dy);
      work+=min(amount,dist*1.23,52);
      if(dist>.3){
        motion=min(1,motion+dist*.023);
        if(work>40&&tapTime<=0){api.sfx('hat',.2);tapTime=.157}
        swirl+=.002*(dx*head.y*.09+dy*.32);
        if(drips.length<44)drips.push({x:head.x,y:head.y,vx:-dx*.69,vy:-dy*.6,r:2.7+3*sin(clock*13)**2,t:.74})
      }
      prev=head;if(type==='up')owner=null;
      if(work>=pace){
        phase++;work=0;api.sfx('splash',.59);
        if(phase===recipe.length){mode='pour';owner=null;aged=0;api.sfx('bell',.46)}
      }
    }else if(type==='up'){
      owner=null;let p=point();
      if(hold<p.seconds*.73){miss('水量还不够，按到金圈填满');hold=0;return}
      if(hold>p.seconds+(ch<2?1.2:.69)){miss('水多了，金圈满后就松手');hold=0;return}
      p.time=clock;idx++;api.sfx('drop');api.note(484+idx*59,.38,.43);hold=0;
      if(idx===petals.length)finish(true,'汤花成纹，点出 '+idx+' 朵')
    }
  }
  function step(dt){
    tick(dt);motion=max(0,motion-dt*1.45);swirl+=dt*(.038+motion*.29);
    for(let p of drips){p.x+=dt*p.vx;p.y+=dt*p.vy;p.t-=dt;p.r*=Math.exp(-dt*.9)}drips=drips.filter(v=>v.t>0);
    if(mode==='pour'&&!done){
      aged+=dt;if(owner!==null)hold+=dt;
      if(aged>=clockLimit())finish(false,'茶纹已散，趁汤花细密时注水')
    }
  }
  function inspect(){return {done,mode,phase,stroke:stroke(),index:idx,work,pace,target:{...point()},errors}}
  function rim(){
    return layer(478,440,()=>{
      let r=seed(973);at(239,220);cast(10,29,236,184);D(0,0,199,V(-90,-88,301,'#6e5030','#43301f','#1b1411'),'#1d110d',3.3);
      for(let i=0;i<20;i++)D(0,0,178+i,null,i%3?'#dab77536':'#331c0dc9',.87);
      D(0,0,183,V(-83,-143,324,'#ac7755','#4e443c','#282326','#121818'),'#e6bb7e',2.2);
      for(let j=0;j<560;j++){
        let a=TAU*r(),u=163+r()*14;
        L(j%3?'#bd89536c':'#f3c78b90',r()*1.2,u*cos(a),u*sin(a),[(u-r()*31)*cos(a+.016*r()),(u-r()*31)*sin(a+.016*r())])
      }
      D(0,0,171,null,'#f6f2db71',1.7);D(0,0,156,V(-44,-98,241,'#bac76c','#92a04d','#607324','#3d4819'),'#181a0d',3);
      for(let i=0;i<890;i++){
        let a=r()*TAU,d=144+r()*10,x=d*cos(a),y=d*sin(a),s=.35+r()**3*3.45;D(x,y,s,'#fef7c599','#faf5c985',.49)
      }
      for(let i=0;i<16;i++){
        let a=r()*TAU,d=r()*137;D(d*cos(a),d*sin(a),r()*4,'#788124b3','#d3d1926d',.88)
      }
      end()
    })
  }
  function brew(){
    return layer(320,320,()=>{
      let r=seed(level*77);at(160,160);
      D(0,0,153,V(-59,-48,227,'#fffce1','#e7e0bc','#aeae66','#808745'));
      const tile=layer(100,100,()=>{
        for(let j=0;j<1100;j++){
          let x=r()*100,y=r()*100,v=.35+r()**4*2;
          D(x,y,v,j%6?'#fffde163':'#90954c86',j%4?'#fffdd325':'#fffed993',.42)
        }
      });
      at(0,0);c.clip();for(let i=-2;i<2;i++)for(let j=-2;j<2;j++){
        at((i+.5)*100,(j+.5)*100,1,floor(r()*4)*PI*.5);c.drawImage(tile,-50,-50,100,100);end()
      }end();
      for(let j=0;j<101;j++){
        let a=r()*TAU,d=r()*142,v=r()*4.1,x=d*cos(a),y=d*sin(a);
        D(x,y,v,'#767b3d73','#fff4bc98',.71);D(x-v*.38,y-v*.38,v*.37,'#fff9dcc5')
      }
      end()
    })
  }
  function flower(x,y,s,a,size){
    at(x,y,s*size,a);
    let n=[5,6,7,8,9,10][row];
    for(let j=0;j<n;j++){
      at(0,0,1,j*TAU/n);
      if(ch===2||ch===4){
        P(G(-47,43,'#596323','#87853d','#405120'),null,0,-2,-1,[-12,-33,3,-47,11,-46],[17,-29,-5,-26,2,-1]);
        L('#f2ebbc',.9,1,-8,[-6,-33,6,-41])
      }else{
        P(G(-46,40,'#5b6526','#8c9048','#4d5a23'),'#7b8448',.6,0,-2,[-9,-19,-13,-39,0,-46],[12,-34,10,-24,0,-2]);
        L('#f2e9b9',1,0,-9,[4,-23,0,-38])
      }
      D(0,-52,2.1,'#4b541f');D(9,-47,1,'#78833a');end()
    }
    D(0,0,9,'#f0ecc1',green,1.6);D(0,0,4,green);end()
  }
  function whisk(x,y){
    at(x,y,.82,-.93+.11*motion*cos(clock*27));
    cast(38,12,86,27);
    R(50,-15,140,30,8,G(-15,30,'#744322','#e6b774','#ffe4a2','#aa6e33','#75461d'),'#593616',1.46);
    for(let i=0;i<16;i++)L(i%2?'#50291640':'#fff4bd70',.68,82,-14+i*1.78,[179,-15+i*1.81]);
    for(let i=0;i<43;i++){
      let m=(i-21)/21;
      L(i%3?'#95591c':'#623c1a',2.6,76,11*m,[42,9*m,37,46*m,5,47*m],[-13,44*m,-16,34*m,-6,28*m]);
      L(i%3?'#ffe196':'#eab959',1.31,76,11*m-.68,[42,9*m,37,46*m,5,47*m],[-13,44*m,-16,34*m,-6,28*m])
    }
    R(55,-13,11,26,2,G(-13,26,'#3b2412','#5b3016','#170e07'),'#281608',.9);R(63,-14,2,28,1,'#c69748');end()
  }
  function kettle(x,y){
    at(x,y,.87,-.2);cast(8,37,109,72);
    L('#3e2314',12,-49,-32,[-84,-135,73,-133,50,-35]);L('#e4ac69',3,-53,-35,[-82,-133,67,-131,50,-36]);
    P(G(-15,61,'#2b1e14','#ba712f','#f6cf7e','#4d331c','#915126'),'#261911',2.3,-51,-14,[-98,22,-127,-21,-154,-16],[-148,-4],[-125,-3,-129,38,-53,42]);
    O(0,5,81,65,V(-35,-23,117,'#ffe1a3','#bb6d34','#894625','#442617','#1b110d'),'#271508',2);
    for(let i=0;i<16;i++)O(0,5,9+i*4.3,62,null,i%2?'#ffd49529':'#3b150b37',.88);
    O(0,-43,51,19,G(-62,39,'#fee4a7','#895029','#401d0b'),'#2c170c',1.73);
    O(0,-53,40,13,G(-66,26,'#f7ba72','#874c23'),'#ffc670',1);
    D(0,-65,11,V(-6,-69,17,'#f5e9c1','#bc863d','#402011'));
    O(-149,-11,6,9,'#291a10','#fbd789',1.6,-.65);end()
  }
  function draw(){
    bench();if(!bowl){bowl=rim();foam=brew()}c.drawImage(bowl,cx-239,cy-220,478,440);
    let mix=mode==='whisk',pct=mix?(phase+work/pace)/recipe.length:1;
    at(cx,cy,1,swirl);c.globalAlpha=.07+pct*.93;c.drawImage(foam,-160,-160,320,320);end();
    if(mix){
      at(cx,cy,1,swirl);for(let i=0;i<9;i++){
        c.beginPath();c.arc(0,0,28+13*i,i*.67,i*.67+.54+motion*1.72);ink(null,'#fffac57d',1.22+i*.23)
      }end();
      for(let p of drips){D(p.x,p.y,p.r,'#fffde69b','#fff8c2d1',.6)}
      at(cx,cy,1,stroke()==='y'?PI*.5:0);c.setLineDash([5,10]);
      if(stroke()==='o')D(0,0,96,null,cream,3.5);else L(cream,3.6,-98,0,[99,0]);end();
      for(let j of [-1,1]){
        at(cx,cy,1,stroke()==='y'?PI*.5:0);at(93*j,0,1,stroke()==='o'?PI*.5*j:j>0?0:PI);
        P(cream,'#786327',1.3,13,0,[-3,-11],[-3,11]);end();end()
      }
      whisk(head.x,head.y);if(owner===null)pulse(head.x,head.y,32)
    }else{
      for(let p of petals){
        if(p.time===null)continue;
        at(0,0);c.globalAlpha=clamp(1-(clock-p.time)/clockLimit()*.8,.18,1);
        flower(p.x,p.y,min(1,.1+(clock-p.time)*5),p.a,petals.length===1?2.46:petals.length>3?.97:1.3);end()
      }
      if(!done){
        let p=point();pulse(p.x,p.y,27,'#8f6c29');D(p.x,p.y,16,'#5f6d2b',cream,2);star(p.x,p.y,11,cream);
        if(hold>0){c.beginPath();c.arc(p.x,p.y,24,-PI/2,-PI/2+TAU*min(1,hold/p.seconds));ink(null,hold>=p.seconds?'#81e49b':'#ffcd4e',6);
          let u=(clock*3)%1;D(p.x,p.y,13+u*31,null,'#ffffee70',2)
        }
      }
    }
    kettle(773,232);
    if(!mix&&!done&&hold>0){
      let p=point();L('#d2ead386',6.8,644,249,[531,189,p.x+41,p.y-76,p.x,p.y]);L('#fffdddb7',1.5,644,249,[531,189,p.x+41,p.y-76,p.x,p.y])
    }
    R(636,336,257,96,14,'#2b2216ed','#d9b070',1.6);
    T(mix?'击拂   '+(phase+1)+' / '+recipe.length:done?'茶汤成画':'注水   '+idx+' / '+petals.length,765,364,21,cream);
    bar(664,397,201,mix?pct:max(0,1-aged/clockLimit()),mix?'#ffdb88':'#b7d480');
    let guide=stroke()==='o'?'在盏中画圈':stroke()==='y'?'在盏中上下划':'在盏中左右划';
    caption(done?'汤花作纸，清水成纹':mix?guide+'，把汤花打细密':hold>point().seconds+(ch<2?1.2:.69)?'水多了，松开后重试':hold>=point().seconds?'水量刚好，现在松开':'按住亮点注水，金圈转满就松手，汤花会散');dust()
  }
  return {reset,step,draw,input,inspect,isActive(){return active&&!done}}
}

