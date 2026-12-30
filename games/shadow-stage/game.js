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
  let pose,acts,beat,back,tools,robe,second
  const dark='#341217',silk='#ffeabb'
  const shirt=['#ad2421','#15635a','#3a4b73','#9a2643','#24465a','#971828']
  function plan(){
    pose=[xy(-125,24),xy(117,-8),xy(480,291)]
    robe=shirt[ch];second=shirt[(ch+1+j%3)%6];back=null
    const cuts=[[0,61],[-40,97],[40,97],[0,14]]
    const joints=[[-25,-21],[25,-21],[-1,-50]]
    acts=[];beat=0
    for(let i=0;i<1+floor((ch+floor(j/2))/2.25);i++)acts.push({kind:0,from:xy(480+cuts[i][0],291+cuts[i][1])})
    for(let i=0;i<1+floor((ch+j)/4);i++)acts.push({kind:1,from:xy(480+joints[i][0],291+joints[i][1])})
    let rods=[0,1,2,1,0,2,1,0,1]
    let sample=pose.map(p=>({...p}))
    for(let i=0;i<2+ch+(j>=3?1:0);i++){
      const k=rods[i],from=sample[k]
      const h=(i+ch+j)%4
      const to=k===2?xy(i===2?575-8*j:387+6*j,287-3*(j%3)):
        xy((k*2-1)*(93+5*h),from.y<-22?35+h*7:-93+9*h)
      sample[k]=to
      acts.push({kind:2,k,to})
    }
  }
  function control(k,p=pose){
    let a=p[k],b=p[2]
    return k===2?xy(b.x,b.y-50):xy(b.x+a.x,b.y+a.y)
  }
  function cue(){
    let a=acts[beat]
    if(!a)return null
    if(a.kind<2)return {...a,from:{...a.from}}
    let b=pose[2]
    return {kind:2,k:a.k,from:control(a.k),to:a.k===2?xy(a.to.x,a.to.y-50):xy(a.to.x+b.x,a.to.y+b.y)}
  }
  function advance(x,y){
    ping(x,y,beat<acts.length-1?'stamp':'bell')
    api.note([392,440,523,587,659][beat%5],.18,.33)
    beat++
    if(beat===acts.length)finish(true,'影人亮相 · '+acts.filter(a=>a.kind===2).length+' 式')
  }
  function input(type,x,y,k=1){
    if(done)return
    let a=cue()
    if(type==='down'&&!drag){
      if(y<111||y>476||x<80||x>880)return
      active=true
      if(hypot(x-a.from.x,y-a.from.y)>38){spoil(a.kind===2?'先捏住金圈里的签头':'只点金圈里的落针处');return}
      if(a.kind===2)drag={k,x,y}
      else advance(a.from.x,a.from.y)
    }else if(drag&&k===drag.k){
      if(type==='move'){drag.x=x;drag.y=y}
      if(type==='up'){
        drag=null
        if(hypot(x-a.to.x,y-a.to.y)<47){pose[a.k]=acts[beat].to;advance(a.to.x,a.to.y)}
        else if(hypot(x-a.from.x,y-a.from.y)>24)spoil('把签头送到青圈里再放手')
      }
      if(type==='cancel')drag=null
    }
  }
  function theatre(){
    if(!back)back=layer(960,540,()=>{
      B(39,97,882,404,10,grad(98,400,dark,'#934125',dark),metal(100,380),4)
      B(60,110,840,370,3,grad(105,365,'#bc6937','#fed993','#eb9844'),dark,3)
      c.save();c.clip()
      glow(480,297,363,'#fffae3','#fff7cb00')
      D(675,193,49,'#fff0beaa')
      for(let n=0;n<3;n++){
        let p=[50,470]
        for(let x=50;x<=915;x+=4)p.push(x,315+n*65+44*sin(x/43+n+ch)+9*sin(x/13)+3*cos(x/4))
        p.push(911,484);path(p,['#944d352a','#74311d35','#742e1945'][n])
      }
      at(730,396,0,.8)
      for(let n=0;n<3;n++){
        let b=-60*n
        B(-46,b-59,92,63,0,'#77262490')
        for(let k=0;k<7;k++)B(k*12-39,b-41,5,31,1,'#ffdc83a8')
        path([-81,b-75,[-35,b-53,0,b-99],[31,b-54,81,b-75],53,b-44,-53,b-44],'#5d211dee')
      }
      line([0,-205,0,-234],dark,4);end()
      noise(960,540,31000,24,['#a65c271b','#fff9d731']);c.restore()
      for(let side of [-1,1]){
        at(480,99,0,side,1)
        for(let i=0;i<5;i++){
          let x=348+i*17
          path([x-113,-2,x+35,-2,x+23,383,x-18,383,[x+13,261,x+8,230],[x-49,186,x-80,94,x-113,-2]],grad(0,390,i%2?'#701320':'#b32922','#671123','#922220'),dark,2)
          line([x-98,8,[x-37,142,x-19,175,x+11,231],[x,285,x-9,365]],'#ed74453d',6)
        }
        B(343,218,87,15,7,metal(218,15),dark,2)
        line([351,228,327,285],'#66202b',4)
        path([327,274,333,291,323,323,308,318,318,287],gold,dark,1)
        D(327,274,7,rust,gold,2)
        end()
      }
      B(41,474,878,18,5,metal(474,25),dark,2)
    },min(api.dpr||1,1.5))
    c.drawImage(back,0,0,960,540)
    for(let i=0;i<15;i++){
      let x=176+(i*257+t*9)%594,y=145+(i*113)%295+11*sin(t+i)
      D(x,y,1.2+i%3,'#fff6b8ad')
    }
  }
  function floret(x,y,r,col=silk){
    for(let i=0;i<8;i++){
      let a=i*PI/4
      oval(x+cos(a)*r*.68,y+sin(a)*r*.68,r*.34,r*.14,col,null,0,a)
    }
    D(x,y,r*.22,col)
  }
  function joint(x,y){D(x,y,7,dark);D(x,y,4,gold);D(x,y,1.8,dark)}
  function segment(a,b,col,w,flared){
    let len=hypot(a.x-b.x,a.y-b.y)
    at(a.x,a.y,Math.atan2(b.y-a.y,b.x-a.x))
    let z=flared?w*1.4:w*.89
    path([0,-w,[len*.5,-w*.86,len,-z],len,z,[len*.55,w*1.2,0,w],[-w*1.2,0,0,-w]],col,dark,3)
    line([len-6,-z+1,len-6,z-1],gold,4)
    floret(len*.48,0,w*.8)
    for(let u=5;u<len-8;u+=9)D(u,-w+4,1.9,silk)
    end()
  }
  function arms(s,hand){
    let shoulder=xy(s*25,-21)
    let dx=hand.x-shoulder.x,dy=hand.y-shoulder.y,d=max(1,hypot(dx,dy))
    let h=s*sqrt(max(0,65*65-d*d*.25))
    let elbow=xy(shoulder.x+dx*.5-dy*h/d,shoulder.y+dy*.5+dx*h/d)
    segment(shoulder,elbow,robe,21,false)
    segment(elbow,hand,second,15,true)
    joint(elbow.x,elbow.y);joint(shoulder.x,shoulder.y)
    at(hand.x,hand.y,0,s,1)
    path([0,-7,10,-6,19,-17,22,-14,17,-5,31,-9,33,-6,24,4,7,7,0,5],'#b54423',dark,2)
    if(s>0&&(ch===3||ch===1)){
      at(14,0,.32+sin(t*2)*.09)
      path([0,14,-47,-61,[0,-90,47,-61]],'#b9291b',dark,3)
      for(let x=-44;x<=44;x+=11)line([0,11,x,-62],gold,1.9)
      end()
    }
    if(s>0&&ch===4){
      at(13,0,.85)
      path([-5,-15,-6,-113,0,-137,6,-112,5,-15],silk,dark,2)
      line([0,19,0,-18],dark,7);line([-13,-17,13,-17],dark,6)
      end()
    }
    end()
  }
  function head(){
    at(0,-49,sin(t*2)*.025)
    path([-15,4,-14,-23,[-41,-63,2,-79,29,-58],36,-43,49,-30,39,-28,38,-21,31,-18,37,-15,34,-7,9,-10,10,7],'#e67c37',dark,3)
    path([-24,-14,[-58,-42,-25,-93,35,-67],[19,-49,-13,-39,-7,-25],-13,-12],dark)
    path([3,-38,25,-43,30,-37,25,-32],silk,dark,1.8)
    D(23,-38,3.6,dark)
    line([2,-43,13,-49,27,-47],dark,3)
    line([29,-19,34,-19],'#991623',3.5)
    if(ch===2||ch===4)path([34,-10,40,13,19,47,22,11,8,-12],dark)
    for(let i=0;i<3+ch%3;i++){
      const x=-33+i*15,y=-58-12*sin(i*.7)
      D(x,y,12,i%2?second:robe,dark,2);floret(x,y,9)
    }
    for(let i=0;i<2+ch%2;i++){
      const x=-29+i*8
      line([x,-60,[x-23,-29,x-36+sin(t*2+i)*7,10]],dark,4)
      for(let n=0;n<6;n++)D(x-6*n,-46+n*9,2.8,gold)
    }
    if(ch===5||ch===4)for(let i=0;i<2;i++){
      let x=-157+12*sin(t*2+i)
      line([-18,-70,[-58,-135+i*22,x,-103+i*19,x+6,-40+i*14]],dark,5)
      line([-18,-70,[-58,-135+i*22,x,-103+i*19,x+6,-40+i*14]],gold,1.4)
    }
    end()
  }
  function picture(){
    theatre()
    let p=pose.slice(),a=cue()
    if(drag){
      let b=pose[2]
      if(a.k===2)p[2]=xy(clamp(drag.x,281,676),clamp(drag.y+50,266,298))
      else {
        let s=a.k*2-1,dx=drag.x-b.x-25*s,dy=drag.y-b.y+21,r=min(1,130/max(1,hypot(dx,dy)))
        p[a.k]=xy(25*s+dx*r,-21+dy*r)
      }
    }
    for(let i=0;i<3;i++){
      let v=control(i,p),x=v.x+(i===2?13:(i*2-1)*96)
      line([v.x,v.y,x,477],'#501916b8',5)
      line([v.x-1,v.y,x-1,477],'#ffba6e6f',1.4)
    }
    let b=p[2]
    at(b.x,b.y+sin(t*2)*1.6)
    for(let i=-1;i<=1;i+=2){
      path([i*31,95,i*46,95,i*44,136,i*62,134,i*69,148,i*20,148],dark)
      line([i*24,144,i*64,144],gold,2)
    }
    path([-35,-35,32,-35,41,5,31,21,78,119,[4,141,-80,119],-30,20,-42,0],robe,dark,3.6)
    line([-21,-33,20,5,16,24],gold,5)
    line([-34,20,34,20],dark,13);line([-34,20,34,20],gold,5)
    for(let i=-2;i<=2;i++){
      line([i*13,29,i*29,119],dark,2)
      for(let k=0;k<9;k++)D(i*(14+k*1.75)+7,31+10*k,2.2,gold)
    }
    line([-70,112,[0,136,68,112]],gold,4)
    for(let i=0;i<beat;i++){
      let a=acts[i]
      if(a.kind===0){
        let x=a.from.x-480,y=a.from.y-291
        D(x,y,21,second,dark,2);floret(x,y,19)
      }
    }
    arms(-1,p[0]);arms(1,p[1]);head();joint(0,-50)
    for(let i=0;i<beat;i++){
      let q=acts[i];if(q.kind===1)star(q.from.x-480,q.from.y-291,8,silk,4,PI/4,dark,2)
    }
    end()
    if(a&&!done){
      let f=a.from
      D(f.x,f.y,25,'#32121a73',dark,2)
      target(f.x,f.y,23)
      if(a.kind<2){
        let n=a.kind?'缀结':'镂花'
        badge(n,f.x-175,f.y,90)
        line([f.x-129,f.y,f.x-34,f.y],dark,1.9)
        if(a.kind===0)floret(f.x,f.y,18);else star(f.x,f.y,12,cream,4,PI/4)
      }else{
        let end=a.to
        D(end.x,end.y,30,'#17503fa8',dark,1.5);target(end.x,end.y,29,jade)
        arrow(f.x,f.y,end.x,end.y,dark)
        badge(a.k===2?'主签':a.k?'右手签':'左手签',232,436,114)
      }
    }
  }
  function labels(){
    let a=cue(),k=a?a.kind:2
    heads(['刻皮','缀结','演影'][k],['点金圈，镂出影人衣上的团花','点金圈，用线缀结活动关节','捏住金圈里的签头，拖进青圈'][k],beat+' / '+acts.length+' 步',['皮料过稿后刻出花纹，让灯光从细密的孔眼中透过。','肩、肘等处要留出活动余地，影人才能屈伸。','颈前主签带动全身，两支手签分别控制左右手。'][k])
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
    
  }
  function draw(){
    c.save();c.lineCap=c.lineJoin='round';desk()
    picture();labels()
    c.restore()
  }
  function inspect(){return {level,done,won,errors,beat,next:cue()}}
  return {reset,step,draw,input,inspect,isActive:()=>active}
}

