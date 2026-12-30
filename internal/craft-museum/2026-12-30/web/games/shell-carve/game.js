function createGame(api){
  const {text:T} = api
  let c=api.ctx
  function B(x,y,w,h,r,f,s=null,z=1){
    r=Math.min(w*.5,h*.5,r)
    if(!r){if(f){c.fillStyle=f;c.fillRect(x,y,w,h)}
      if(s){c.strokeStyle=s;c.lineWidth=z;c.strokeRect(x,y,w,h)}return}
    c.beginPath();c.moveTo(x+r,y)
    c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r)
    c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r)
    c.closePath();paint(f,s,z)
  }
  function D(x,y,r,f,s=null,z=1){
    c.beginPath();c.arc(x,y,r,0,TAU);paint(f,s,z)
  }
  const {PI, sin,cos,abs,min,max,hypot,floor,round,pow,sqrt} = Math
  const TAU=PI*2, clamp=(v,a,b)=>min(b,max(a,v)), mix=(a,b,k)=>a+(b-a)*k
  function paint(f,s,w=2){
    if(f){c.fillStyle=f;c.fill()}
    if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke()}
  }
  function oval(x,y,rx,ry,f,s,w=2,r=0){
    c.beginPath();c.ellipse(x,y,rx,ry,r,0,TAU);paint(f,s,w)
  }
  function path(a,f,s,w=2){
    c.beginPath();c.moveTo(a[0],a[1])
    for(let i=2;i<a.length;){
      const v=a[i++]
      if(Array.isArray(v)) {if(v.length===4)c.quadraticCurveTo(...v);else c.bezierCurveTo(...v)}
      else c.lineTo(v,a[i++])
    }
    if(f)c.closePath()
    paint(f,s,w)
  }
  function line(a,s,w){path(a,null,s,w)}
  function arc(x,y,r,a,b,s,w){
    c.beginPath();c.arc(x,y,r,a,b);paint(null,s,w)
  }
  function at(x,y,r=0,s=1,v=s){c.save();c.translate(x,y);if(r)c.rotate(r);c.scale(s,v)}
  function end(){c.restore()}
  function grad(y,h,...cols){
    const g=c.createLinearGradient(0,y,0,y+h)
    cols.forEach((q,i)=>g.addColorStop(i/(cols.length-1),q));return g
  }
  function glow(x,y,r,a,b){
    const g=c.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,a);g.addColorStop(1,b||'rgba(255,255,255,0)')
    D(x,y,r,g)
  }
  function star(x,y,r,f,n=4,rot=0,s=null,w=2){
    let pts=[]
    for(let i=0;i<2*n;i++){
      let a=i*PI/n+rot-PI*.5,z=i%2?r*(n===4?.34:.55):r
      pts.push(x+z*cos(a),y+z*sin(a))
    }
    path(pts,f,s,w)
  }
  function rng(seed){
    let v=seed|0
    return ()=>{v=(Math.imul(1664525,v)+1013904223)>>>0;return v/4294967296}
  }
  const cream='#fff1ce',ink='#29191c',gold='#ffca72',jade='#b2f5c9',rust='#c95537'
  const norm=v=>clamp(v,0,1),xy=(x,y)=>({x,y})
  let level,ch,j,t,done,active,drag,errors,flash,burst,won,finalAge,base
  function soft(x,y,w,h,opacity=.78){
    at(x,y,0,1,h/w)
    c.save();c.globalAlpha=opacity
    glow(0,0,w,'#170805','#1c080800');c.restore();end()
  }
  function metal(y,h){return grad(y,h,'#914c24','#ffe8a5','#c98940','#fff6bc','#935322')}
  function layer(w,h,fn,d=1){
    const src=api.surface(round(w*d),round(h*d)),old=c
    c=src.getContext('2d');c.scale(d,d);c.lineCap=c.lineJoin='round';fn();c=old
    return src
  }
  function noise(w,h,num,seed=11,tint=['#340e0029','#ffefa12e']){
    const q=rng(seed)
    for(let i=0;i<num;i++)B(q()*w,q()*h,.5+1.9*q(),1+q(),0,tint[i%2])
  }
  function desk(){
    if(!base)base=layer(960,540,()=>{
      const pic=api.images&&api.images.scene
      if(pic)c.drawImage(pic,0,0,960,540)
      else{
        B(0,0,960,540,0,grad(0,540,'#41251e','#9f643b','#42231f'))
        const r=rng(15)
        for(let i=0;i<450;i++){let y=r()*540,x=r()*930;line([x,y,[x+99,y+7,x+217,y-4,x+367,y+1]],i%2?'#260e0840':'#f4bc6623',r()*2)}
        noise(960,540,6000)
      }
      B(0,55,960,493,0,'#170a0c1f')
      let g=c.createRadialGradient(480,283,141,480,285,542)
      g.addColorStop(0,'#100a0600');g.addColorStop(1,'#160b0c85');B(0,0,960,540,0,g)
    },min(1.5,api.dpr||1))
    c.drawImage(base,0,0,960,540)
  }
  function badge(txt,x,y,w,f='#261719df',color=cream){
    B(x-w/2,y-18,w,36,15,f,'#ffe59c72',1.3)
    T(txt,x,y,17,color,730,w-16)
  }
  function target(x,y,r=25,col=gold){
    D(x,y,r+6+3*sin(t*4),null,col+'78',2)
    D(x,y,r,'#30171236',col,2.1)
    for(let i=0;i<4;i++)arc(x,y,r-3,i*PI/2+t*.7,i*PI/2+t*.7+.32,cream,2)
  }
  function arrow(x,y,x2,y2,col=gold){
    at(x,y,Math.atan2(y2-y,x2-x))
    let length=hypot(x2-x,y2-y)
    c.setLineDash([5,9]);c.lineDashOffset=-t*23
    line([0,0,length-13,0],col,3.3)
    c.setLineDash([]);path([length,0,length-18,-9,length-14,0,length-18,9],col,ink,1)
    end()
  }
  function say(txt,happy=false,sec=1.35){flash={txt,happy,until:t+sec}}
  function spoil(txt){
    if(done)return
    errors++;api.buzz();api.sfx('bad');say(txt)
    if(errors>=3)finish(false,txt)
  }
  function ping(x,y,n='tick'){
    burst={x,y,at:t};api.sfx(n,.78)
  }
  function finish(success,summary){
    if(done)return
    won=success;done=true;drag=null;finalAge=0
    api.finish(success?max(1,3-errors):0,summary)
  }
  function heads(tag,how,right,foot){
    B(0,54,960,66,0,grad(54,66,'#140a0bf5','#231114bf','#24101600'))
    B(20,65,125,35,9,'#8f3b27','#f5c374',1.2)
    T(tag,82,82,19,cream,800,112)
    T(done?(won?'作品完成':'再试一次'):flash?flash.txt:how,398,82,21,done&&won?jade:flash?flash.happy?jade:'#ffb393':cream,800,484)
    T(right,756,82,18,gold,740,186)
    for(let i=0;i<3;i++){
      const x=875+i*26
      path([x,72,x+8,82,x,92,x-8,82],i<3-errors?gold:'#483331',i<3-errors?cream:'#a58062',1.4)
    }
    if(foot){
      B(0,473,960,67,0,grad(473,64,'#17090c00','#201112c9','#201212ed'))
      T(foot,480,511,18,cream,620,905)
    }
    if(burst&&t-burst.at<.55){
      let u=(t-burst.at)/.55
      for(let i=0;i<9;i++){
        let a=i*TAU/9,d=(22+i%3*6)*(1+u)
        star(burst.x+d*cos(a),burst.y+d*sin(a),6*(1-u),gold,4,u)
      }
    }
  }
  const X=420,Y=284
  let motifs,part,egg,blank,permanent
  function room(i){return (.72+.105*((i*3+j+ch)%6))}
  function windowSize(){return .279-.021*ch-.009*j}
  function point(){return motifs[min(part,motifs.length-1)]}
  function stylus(){let p=point();return xy(X+p.x,Y+p.y)}
  function plan(){
    blank=permanent=null;egg=ch%2===0;part=0;motifs=[]
    let add=(x,y,name,fn)=>motifs.push({x,y,name,fn})
    let fill=(p,...a)=>path(a,p)
    let petal=(x,y,r,w,h,p)=>{
      at(x,y,r)
      fill(p,0,0,[-w,-.35*h,-w*.7,-h,0,-h],[w*.6,-h,w,-.36*h,0,0])
      for(let k=-1;k<=1;k++)D(k*.31*w,-h-8,3-abs(k)*.7,p)
      end()
    }
    let leaf=(x,y,s,f)=>{
      at(x,y,0,s,1)
      fill(f,0,0,[1,-34,26,-48,52,-46],[48,-30,40,-14,0,0])
      D(53,-56,3.8,f)
      end()
    }
    if(ch===0){
      let n=3+j
      for(let i=0;i<n;i++){
        let a=TAU*i/n
        add(round(sin(a)*72),-round(cos(a)*75),'花瓣',p=>petal(15*sin(a),-15*cos(a),a,31-j*2,84,p))
      }
    }else if(ch===1){
      let n=2+j
      add(0,35,'花枝',p=>line([-23,110,[27,36,-14,19,6,-78]],p,7))
      for(let i=0;i<n;i++){
        let y=79-146*i/(n-1),x=i%2?2:-1,s=i%2?1:-1
        add(s*27,y-23,'新叶',p=>leaf(x,y,s,p))
      }
    }else if(ch===2){
      add(0,6,'蝶身',p=>{
        oval(0,4,8,55,p);D(0,-55,9,p)
        for(let a of [-1,1]){
          line([0,-61,[6*a,-77,28*a,-86]],p,3);D(28*a,-86,4,p)
        }
      })
      for(let k of [1,-1])for(let s of [-1,1]){
        add(s*53,-42*k,k>0?'上翅':'下翅',p=>{
          at(0,0,0,s,k)
          let w=k>0?89:62+j*3
          fill(p,14,-8,[14,-42,60,-83,w,-83],[w-3,-43,74,-8,14,-8])
          for(let i=0;i<5;i++)D(34+14*i,-12-i*i*2.8,3,p)
          end()
        })
      }
      for(let i=0;i<j;i++){
        let x=(i%2?1:-1)*(i>=4?103:56),y=i>=4?0:i>1?100:-100
        add(x,y,'星点',p=>star(x,y,11,p))
      }
    }else if(ch===3){
      add(-13,-29,'鱼身',p=>{
        at(-8,-12,.41)
        fill(p,0,-82,[49,-32,44,30,0,71],[-42,30,-49,-32,0,-82]);end()
      })
      add(-34,82,'双尾',p=>{petal(-33,58,PI-.62,15,60,p);petal(-33,58,PI+.48,17,52,p)})
      for(let s of [-1,1])add(s*56,9,'鱼鳍',p=>petal(s*39,0,s*(PI*.5+.51),15,38,p))
      for(let i=0;i<=j;i++){
        let x=(i%2?1:-1)*(48+i%3*8),y=-98+i*34
        add(x,y,'水泡',p=>D(x,y,6+i%3*2,null,p,3))
      }
    }else if(ch===4){
      add(0,49,'船舷',p=>fill(p,-96,29,[-12,54,94,26],53,59,-59,59))
      add(0,-16,'帆影',p=>{fill(p,1,25,1,-85,[31,-18,76,20]);fill(p,-8,24,-8,-63,[-30,-12,-60,19])})
      add(-59,-71,'弦月',p=>fill(p,-50,-107,[-104,-87,-74,-24,-31,-44],[-67,-54,-67,-82,-50,-107]))
      for(let i=0;i<2+j;i++){
        let x,y
        if(i<3){x=49+i*19;y=-88+8*i*i}
        else{x=-51+35*(i-3);y=88+8*(i%2)}
        add(x,y,'星光',p=>star(x,y,10,p))
      }
    }else{
      let n=2+floor(j*.5)
      for(let i=0;i<n;i++){
        let u=61-45*i,w=73-i*8
        add(0,u,'飞檐',p=>{
          fill(p,-w,u-4,[-w*.44,u+3,-9,u-17],0,u-27,[16,u-1,w,u-4],w*.73,u+9,-w*.69,u+9)
          for(let k=-1;k<=1;k++)B(k*w*.49-3,u+12,6.5,20,2,p)
        })
      }
      add(0,103,'台阶',p=>{line([-59,97,59,97],p,6);line([-49,106,49,106],p,5)})
      for(let i=0;i<=j;i++){
        let s=i%2?1:-1,y=-101+62*floor(i*.5)
        add(s*59,y,'云头',p=>{at(55*s,y);line([-18,1,[-12,-5,-4,1],[0,-13,8,-1],21,0],p,4);end()})
      }
    }
  }
  function outline(){
    if(egg)path([0,-176,[-66,-176,-140,-76,-140,38],[-140,218,140,218,140,38],[140,-76,66,-176,0,-176]],'#f2c288')
    else path([3,-178,[-143,-87,-141,52,-4,173],[137,57,143,-78,3,-178]],'#87402a')
  }
  function surface(){
    return layer(334,374,()=>{
      at(167,185)
      outline();c.clip()
      let g=c.createRadialGradient(-59,-83,7,-12,-35,205)
      let cs=egg?['#fff6d6','#ffe6be','#edc796','#ca915e','#754025','#ad633b']:['#edab66','#bc6c3a','#a55227','#742b15','#391312','#9c4421']
      cs.forEach((q,i)=>g.addColorStop([0,.31,.59,.79,.95,1][i],q))
      B(-160,-188,320,374,0,g)
      const r=rng(16+level)
      if(egg){
        for(let i=0;i<11100;i++)D(r()*301-154,r()*367-183,r()**4*1.45+.15,i%2?'#8b3d1b31':'#fffbdf68')
        for(let i=0;i<108;i++)D(r()*309-157,r()*367-183,.7+r()**3*2,'#83351a47')
        glow(-44,-83,62,'#fffdf45c','#fff8ca00')
      }else{
        for(let i=0;i<280;i++){
          let a=2*r()-1,p=[]
          for(let h=-182;h<183;h+=7){
            let x=a*112*(1-(h/192)**2)+sin(.057*h+a*9)*6+4*r()
            p.push(x,h)
          }
          line(p,i%4?'#340a0828':'#ffb26459',r()*3)
        }
        for(let i=0;i<1300;i++)oval(230*r()-115,364*r()-180,r()*2,1+r()*3,'#38111244')
      }
      end()
    },min(api.dpr||1,1.5))
  }
  function carve(a){
    at(0,3)
    a.fn(egg?'#fff6de':'#2c0c06');end()
    at(-1,-2);a.fn(egg?'#7a391e':'#f4a756');end()
    a.fn(egg?'#fff9c9':grad(-126,262,'#622510','#c56f33','#85441b','#a05926','#401006'))
    if(egg)glow(a.x,a.y,32,'#fff7bd87','#ffbd3600')
  }
  function support(){
    soft(X+38,449,247,48)
    at(X,433)
    oval(0,26,147,19,'#230e11',ink,3)
    B(-147,9,294,17,7,metal(9,17),ink,2)
    oval(0,9,147,17,'#541919','#2a0c0b',2)
    path([-123,-19,123,-19,94,11,[7,24,-94,11]],grad(-19,36,'#d07435','#631d18','#2f090f'),ink,2)
    oval(0,-18,124,17,'#381317',gold,3.5)
    end()
  }
  function tool(x,y){
    at(x,y,clamp((126-y)/182,-.88,-.21)+sin(t*3)*.025)
    path([0,0,30,-7,83,-8,83,8,29,6],metal(-7,15),ink,1)
    B(78,-12,113,24,12,grad(-12,24,'#5c2517','#df9955','#94401c','#542212'),ink,1.4)
    B(73,-13,14,26,3,metal(-13,26),ink,1)
    for(let i=0;i<4;i++)B(132+i*8,-11,3,23,1,metal(-11,22))
    end()
  }
  function plate(){
    if(!blank)blank=surface()
    support();at(X,Y)
    c.drawImage(blank,-167,-185,334,374)
    if(egg)glow(0,10,199,'#fca52e42','#f55d1500')
    for(let i=0;i<motifs.length;i++){
      let m=motifs[i]
      if(i<part)carve(m)
      else{
        c.save();c.globalAlpha=.6
        m.fn(egg?'#9e5437':'#ffdf9b')
        c.restore()
      }
    }
    if(ch===0){
      D(0,0,11,'#803418',gold,2);D(0,0,8,'#fff8cc')
    }else if(ch===3&&part>0){
      D(16,-57,7,gold,'#2c0c06',2);D(16,-57,4,'#2c0c06')
      for(let i=0;i<5;i++)arc(-3-5*i,-28+i*13,14,.35,2.22,'#edaa68',2)
    }
    if(won&&egg){
      c.save();c.globalCompositeOperation='lighter'
      for(let m of motifs)glow(m.x,m.y,52,'#ffb44975','#ff980000')
      c.restore()
    }
    end()
    at(X,434)
    path([-126,-18,[0,11,126,-18],95,10,[0,32,-95,10]],grad(-19,39,'#442019','#972e1a','#44191b'),ink,2)
    path([-126,-18,[0,14,126,-18],120,-5,[0,25,-120,-5]],metal(-19,28),ink,1.5)
    end()
    if(!done){
      let f=stylus()
      target(f.x,f.y,21,egg?'#a83621':'#ffd487')
      if(drag){
        let m=point(),k=norm(drag.dt/room(part))
        at(X,Y);c.globalAlpha=k;carve(m);end()
        for(let i=0;i<18;i++){
          let u=(5*t+i*.307)%1
          D(f.x-24*u*(.5+sin(i)),f.y+(sin(u*PI)*-17+31*u),2*(1-u),cream)
        }
      }
      tool(f.x+(drag?sin(t*48)*2:1),f.y)
    }
  }
  function dial(){
    let q=room(min(part,motifs.length-1)),e=windowSize(),v=drag?drag.dt:won?q:0
    at(758,296)
    soft(14,20,163,154)
    D(0,0,118,metal(-122,235),ink,3)
    D(0,0,109,grad(-109,216,'#521f16','#311915','#5c3222'),ink,3)
    const ang=q=>PI*(.8+q*.79)
    arc(0,0,86,ang(0),ang(q-e),'#aa7462',18)
    arc(0,0,86,ang(q-e),ang(q+e),'#76edbf',18)
    arc(0,0,86,ang(q+e),ang(1.78),'#e46c41',18)
    for(let i=0;i<33;i++){
      const a=ang(i*1.78/32),d=i%4===0?70:82
      line([d*cos(a),d*sin(a),94*cos(a),94*sin(a)],ink,1.5)
    }
    let a=ang(min(v,1.78))
    at(0,0,a);path([-16,-4,97,0,-16,5],cream,ink,1);end()
    D(0,0,9,gold,ink,2)
    T(won?'已完成':drag&&abs(v-q)<=e?'松 手':'刀 深',0,43,22,jade,760)
    T(won?'成品':point().name,0,72,17,cream)
    end()
  }
  function input(type,x,y,k=1){
    if(done)return
    let a=stylus()
    if(type==='down'&&!drag&&x>275&&x<561&&y>109&&y<456){
      active=true
      if(hypot(x-a.x,y-a.y)>44){spoil('先找到闪动的刻点');return}
      drag={k,dt:0};api.sfx('hiss',.3)
    }else if(drag&&k===drag.k){
      if(type==='cancel')drag=null
      else if(type==='up'){
        let u=drag.dt;drag=null
        if(u<room(part)-windowSize()){say('刻得浅了，青区内再松手');return}
        if(u>room(part)+windowSize()){spoil(egg?'刻得过深，壳面裂了':'刀已越线，损了凸纹');return}
        part++;ping(a.x,a.y,'glass')
        if(part===motifs.length)finish(true,(egg?'透光蛋雕':'橄榄核雕')+' · '+part+' 处')
      }
    }
  }
  function tick(dt){
    if(done||!drag)return
    drag.dt+=dt
    if(drag.dt>room(part)+windowSize()){drag=null;spoil(egg?'按得太久，蛋壳裂开':'越过青区，凸纹受损')}
  }
  function picture(){
    plate();dial()
    badge(egg?'空蛋壳':'橄榄核',131,285,114)
    heads(egg?'透光蛋雕':'橄榄核雕','按住闪动刻点，右边指针进青区时松手',part+' / '+motifs.length+' 处',egg?'沿着薄壳减去材料，内里的光会从刀口透出。':'顺着橄榄核的轮廓雕去底子，留下纹饰的高低变化。')
  }
  function reset(n){
    level=n;ch=floor((n-1)/6);j=(n-1)%6;t=errors=finalAge=0
    done=won=active=false;drag=flash=burst=null
    plan()
  }
  function step(dt){
    t+=dt
    if(flash&&flash.until<t)flash=null
    if(done)finalAge+=dt
    tick(dt)
  }
  function draw(){
    c.save();c.lineCap=c.lineJoin='round';desk()
    picture()
    c.restore()
  }
  function inspect(){return {level,done,won,errors,point:stylus(),target:room(part),tolerance:windowSize(),part,material:egg?'shell':'pit'}}
  return {reset,step,draw,input,inspect,isActive:()=>active}
}

