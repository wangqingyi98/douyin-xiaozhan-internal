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

  const honey='#f7d99a',dark='#301e11',ox=318,oy=274;
  let fish,back,pieces,held,selected,drag,press,progress;
  const shapes=[
    [-47,-31,[-3,-62,34,-15,58,44],[20,32,-12,32,-34,13],[-49,1,-51,-13,-47,-31]],
    [-12,-14,[23,-39,43,-19,44,-7],[36,31,2,50,-22,22],[-36,1,-39,-17,-12,-14]],
    [0,-49,[-20,-22,-40,8,0,47],[40,3,19,-24,0,-49]],
    [-59,18,[-36,-33,12,-46,60,-34],[32,5,-8,35,-59,18]],
    [-59,29,[-38,6,-33,-25,-13,-44],[2,-12,50,8,59,24],[22,14,-9,16,-59,29]],
    [-59,-38,[5,-8,22,-15,56,-32],[23,-4],[50,33],[3,15,-21,12,-59,36],[-30,0]],
    [-60,-2,[-23,-54,24,-42,61,7],[18,48,-32,35,-60,-2]],
    [-57,2,[0,-22,34,-37,57,-47],[41,-5,21,33,-49,38],[-38,19]],
    [-46,31,[-34,-13,-6,-31,30,-48],[6,-14,32,15,46,26],[11,19,-9,30,-46,31]],
    [-62,-17,[0,-10,31,-12,62,-23],[47,21,2,35,-39,21]],
    [-49,29,[-33,-20,15,-28,60,-47],[47,-17,23,4,12,31],[4,22,2,19,-9,34],[-11,22,-25,43,-25,30],[-29,38,-51,56,-49,29]],
    [-63,2,[25,-15],[59,-14],[18,1]]
  ];
  function reset(n){
    init(n);fish=ch>=3;back=null;pieces=[];held=selected=drag=null;press=progress=0;
    function add(id,x,y,s=1,a=0,d=1,h=0){
      let i=pieces.length;
      pieces.push({id,x,y,s,a,d,h,i,start:{x:692+145*(i%2),y:213+153*floor(i/2)},turns:ch<2?0:(row+ch+i)%4,ok:false})
    }
    let v=row*3;
    if(ch===0){
      add(0,262,227,1,-v*.01);add(0,374,227,1,v*.01,-1,1);
      add(1,268,309,1.12,-.18);add(1,368,309,1.12,.18,-1,1)
    }else if(ch===1){
      add(2,290,202,.83,-.73,1,0);add(2,349,217,.83,.81,1,2);
      add(3,246,328,1.25,.98,1,2);add(3,376,349,1.2,-.24,1,1)
    }else if(ch===2){
      add(4,279,211,1.25,-.3,1,1);add(7,342,305,1,.28,-1,0);add(5,201,275,.89,.2,1,2);add(6,369,246,.83,-.23,1,1)
    }else if(ch===3){
      add(5,207,290,1.16,-.25,1,0);add(6,309,269,1.25,-.12,1,1);
      add(8,305,207,.84,.14,1,2);add(2,342,315,.58,.44,1,0)
    }else if(ch===4){
      add(8,300,221,1.44,-.12,1,1);add(9,260,340,1.22,.07,1,0);
      add(8,390,248,1.08,.16,-1,2);add(9,387,339,1.15,-.26,-1,1)
    }else{
      add(10,292,215,1.25,-.12,1,1);add(6,337,281,1.23,.13,1,1);
      add(10,313,325,1.03,2.7,-1,0);add(11,463,234,.82,.34,-1,2)
    }
    let want=2+(row>=2)+(row>=4);
    pieces.forEach((p,i)=>{p.ok=i>=want;p.fixed=p.ok;if(p.ok)p.turns=0})
  }
  function ready(p){return hypot(held.x-p.x,held.y-p.y)<43&&p.turns===0}
  function input(type,x,y,k){
    if(done)return;
    if(type==='down'){
      if(owner!==null)return;
      let p=pieces.find(v=>!v.ok&&hypot(x-v.start.x,y-v.start.y)<68);
      if(!p)return;
      owner=k;active=true;held={x,y};selected=p;press=0;drag=false;notice=null;api.sfx('slide',.49);return
    }
    if(k!==owner)return;
    if(type==='cancel'){owner=held=selected=null;return}
    let p=selected;held={x,y};
    if(hypot(x-p.start.x,y-p.start.y)>20)drag=true;
    if(!ready(p))press=0;
    if(type==='up'){
      if(!drag){
        if(ch>=2){p.turns=(p.turns+3)%4;api.sfx('tick');say('已顺转四分之一圈',.72)}else say('从拼片中心拖到画中空位')
      }else if(ready(p)&&(ch<4||press>=.31)){
        p.ok=true;progress++;api.sfx('stamp',.51);sparks(p.x,p.y,fish?'#c0e6df':honey,12);
        if(pieces.every(v=>v.ok))finish(true,'贴好 '+progress+' 片'+(fish?'鱼皮':'麦秆')+'，拼画完成')
      }else miss(p.turns?'方向还差一点，轻点拼片转向':hypot(x-p.x,y-p.y)<43?'先按住，等金条满了再放手':'取片时会点亮要贴的位置',7);
      owner=held=selected=null
    }
  }
  function step(dt){tick(dt);if(owner!==null&&ready(selected))press+=dt}
  function inspect(){return {done,pieces:pieces.map(v=>({start:{...v.start},turns:v.turns,x:v.x,y:v.y,ok:v.ok})),dwell:ch>=4?.31:0,errors}}
  function makeCut(p){
    return layer(156,136,()=>{
      let r=seed(level*71+p.i),col=fish?[['#46392f','#a0744f','#c5a88d'],['#817767','#e8d8b4','#fff9e1'],['#234951','#498080','#add2bc']][p.h]:[['#955016','#df9732','#fbe895'],['#623315','#b77227','#f0bd65'],['#a77621','#e0c470','#fff4b9']][p.h];
      at(78,68);P(G(-55,116,...col),dark,2,...shapes[p.id]);c.clip();
      if(fish){
        for(let j=-8;j<=8;j++)for(let i=-5;i<6;i++){
          let x=i*15+j%2*7,y=j*8;
          at(x,y,1,-.1);
          P(G(-7,12,col[(i+j)%4?1:2]+'70',col[0]+'99'),'#2a241854',.85,-8,-6,[-5,5,6,5,8,-6]);
          L('#fff2c384',.85,-7,-3,[-2,4,4,3,7,-3]);end()
        }
        grain(-61,-55,122,110,620,'#f5ddbe2f','#53402338')
      }else{
        at(0,0,1,.45+(p.id%3)*.22);
        for(let i=-12;i<=12;i++){
          let x=i*7;
          R(x,-95,7.2,190,0,X(x,7,col[0],col[1],col[2],col[1]));
          for(let k=0;k<8;k++){let a=x+r()*6;
            L(k%2?'#4a301562':'#fff4c069',r()*.77,a,r()*70-101,[a+.4,81*r()])}
        }end()
      }
      c.fillStyle=X(-68,136,'#45190978','#f6f2b515','#ffe9b553','#58251062');c.fillRect(-73,-60,146,120);
      P(null,'#fff0c192',2.3,...shapes[p.id]);
      if(p.id===0||p.id===1){
        for(let i=0;i<5;i++){let x=29-i*14,y=i<2?-7:-9-i*2;
          L('#42220f',1.6,56,42,[x+7,15,x,y]);
          O(x,y,5,8,'#a55219','#5a3016',1.6,-.73);D(x-1,y-1,2,honey)}
      }
      if(p.id===2||p.id===3)L('#7b451b',1.4,p.id===2?0:-55,p.id===2?47:19,[6,-5,p.id===2?1:59,p.id===2?-45:-34]);
      end()
    })
  }
  function background(){
    return layer(W,H,()=>{
      let r=seed(level);
      cast(342,339,329,161);R(55,78,526,391,12,G(78,391,'#b4824a','#381d10','#a8692f','#412411'),'#291608',3);
      R(62,85,512,376,8,null,'#efc47f',1.55);
      R(69,92,498,362,4,V(296,238,297,...(fish?['#4b6e65','#213f3d','#122826']:['#59411f','#332215','#231810'])),'#130b06',2.2);
      at(0,0);c.clip();grain(73,93,491,361,7454,'#efeaad15','#251d171e');
      D(437-vary(),172,49,fish?'#ffdea754':'#fed87d54');
      function vary(){return row*18}
      for(let j=0;j<3;j++){
        let a=[];for(let i=0;i<24;i++)a.push([40+i*25,280+j*43+sin(i+j)*22+r()*18]);
        P(fish?'#c0dac524':'#ddb4681c',null,0,52,460,...a,[610,457])
      }
      if(fish){
        for(let i=0;i<11;i++){
          let y=367+i*8;
          for(let j=0;j<9;j++){let x=70+j*61+i%2*24;
            L(i%2?'#cfcd955e':'#deca84a2',1+r()*1.25,x,y,[x+15,y-9,x+32,y+9,x+56,y])}
        }
      }
      for(let i=0;i<14;i++){
        let x=i%2?99+r()*68:473+r()*61,y=201+r()*185;
        L(fish?'#b7b28a':'#bd9548',1.35,x,458,[x-18,322,x,y]);
        for(let j=0;j<4;j++){let u=x+(j%2?-8:8),v=y+j*9;
          O(u,v,fish?2.8:4.6,13,fish?'#c9b288':silk(u-6,12),null,1,j%2?-.6:.6)}
      }
      if(ch===1)L('#ead080',7,312,421,[312,351,328,229,297,146]);
      if(ch===1){for(let j=0;j<12;j++){let x=299+j%2*13,y=134+j*6;O(x,y,6,11,X(x-6,12,'#9f6027','#f5da81','#955422'),dark,.71,j%2?.6:-.6)}}
      if(ch===2){P(X(202,153,'#9a5a28','#f7dd93','#bd803a'),dark,1.3,195,269,[247,255,292,201,369,243],[328,273,289,290,195,269]);P('#d6932e',dark,1,411,230,[451,231],[412,244])}
      if(ch===3)P(G(221,89,'#efe2af','#aa8765','#684934'),dark,1.8,367,231,[412,186,473,243],[431,294,368,286]);
      if(ch===4)L('#dab679',7.2,349,343,[335,143]);
      if(ch===5){D(422,221,18,'#dac496');L('#dac496',16,375,281,[415,278,405,242,425,222]);L('#d1c191',4,269,283,[137,312]);L('#d1c191',4,267,288,[140,339])}
      end();
      R(606,127,318,319,19,G(127,319,'#ba8846','#4b2f19'),'#2d190f',2);
      R(615,136,300,300,13,G(136,300,'#493424','#30221a','#51392b'),'#d3ad70',1.3);
      grain(620,143,292,287,3738);L('#bd915e',1.1,765,153,[765,423]);L('#bd915e',1.1,631,287,[901,287]);
    })
  }
  function draw(){
    bench();if(!back){back=background();for(let p of pieces){let cut=makeCut(p);p.image=layer(156,136,()=>{c.shadowColor='#130908ab';c.shadowBlur=4;c.shadowOffsetY=4;c.shadowOffsetX=1.5;c.drawImage(cut,0,0,156,136)})}}c.drawImage(back,0,0,W,H);
    for(let p of pieces){
      at(p.x,p.y,p.s*p.d,p.a,p.s);
      if(p.ok){c.drawImage(p.image,-78,-68,156,136)}
      else{
        c.setLineDash([5,6]);P(p===selected?'#e9c57898':'#d6d7a520',p===selected?'#fff4bc':'#ecd09ab8',p===selected?2.75:1.43,...shapes[p.id])
      }
      end();
      if(!p.ok&&selected!==p){
        at(p.start.x,p.start.y,.93*p.d,p.a-p.turns*PI/2,.93);
        c.drawImage(p.image,-78,-68,156,136);end()
      }
    }
    if(pieces[2].fixed&&pieces[3].fixed){
      R(628,308,271,107,8,'#39261b','#a07848',1.3);
      at(691,366,.75,-.34);
      if(!fish){for(let j=0;j<7;j++)R(j*9-31,-41+j%3*5,9,78,3,silk(j*9-31,9))}
      else{for(let j=0;j<4;j++)for(let k=0;k<5;k++)P(G(k*12-39,20,'#ead7b5','#826949'),'#503c27',.8,-39+18*j,k*12-37,[-39+18*j,k*12-12,-21+18*j,k*12-12,-21+18*j,k*12-37])}
      end();T(fish?'鱼皮':'麦秆',804,341,21,honey);T(fish?'细密鳞痕':'纵向纤维',804,378,17,'#e7c796')
    }
    if(ch===0){
      for(let j of [-1,1]){L('#dcac52',2,318,217,[318+j*7,166,318+j*31,175]);D(318+j*31,175,4,honey)}
      for(let i=0;i<11;i++)O(318,229+i*9,11-i*.55,10,silk(307,22),dark,1.1);
      D(318,211,15,V(310,207,22,'#ffdb7d','#89531f','#41220d'),dark)
    }
    if(ch===3||ch===5||ch===2){
      let x=ch===2?390:423,y=ch===3?236:ch===5?221:235;
      D(x,y,12,'#e1bf84',dark,1.5);D(x,y,7.7,'#1b1814');D(x+2,y-2,2,'#ffeed0')
    }
    if(held){
      let p=selected;at(held.x,held.y,p.s*p.d,p.a-p.turns*PI/2,p.s);
      c.drawImage(p.image,-78,-68,156,136);end();if(ready(p)&&ch>=4)bar(p.x-49,p.y+59,98,press/.31,honey)
    }
    R(604,72,321,43,9,'#281b13eb','#ebc07e',1.6);T((fish?'赫哲族鱼皮画':'麦秆画')+'   '+progress+' / '+pieces.filter(p=>!p.fixed).length,765,94,20,honey);
    caption(done?(fish?'鱼皮留鳞痕，拼成江上风光':'麦秆随光明暗，拼成金色小景'):ch<2?'把右边的拼片拖进画中同形的缺口':ch<4?'轻点拼片转向，再拖进对应轮廓':'轻点转向，拖入缺口按到金条满再松手');dust()
  }
  return {reset,step,draw,input,inspect,isActive(){return active&&!done}}
}

