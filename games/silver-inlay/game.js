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
  const X=425,Y=292
  let strokes,groove,stage,flow,chill,shine,remain,polished,metalLayers
  const rel=(x,y)=>xy(X+x,Y+y)
  const radial=(a,r)=>rel(r*cos(a),r*sin(a))
  function plan(){
    strokes=[];groove=stage=flow=chill=shine=0
    metalLayers=[];polished=[]
    let push=(...a)=>strokes.push(a.map(p=>rel(...p)))
    if(ch===0){
      push([-112,33],[-50,-62-j*5])
      push([-50,-62-j*5],[18+3*j,39])
      push([-1,12],[47,-43+j*4],[111,36])
      if(j>=1)push([-91,58],[0,65+j*2],[71,56])
      if(j>=3)push([30,-82],[57,-103],[84,-82],[55,-62],[30,-82])
      if(j>=5)push([-116,-28],[-106,-56],[-85,-61])
    }
    if(ch===1){
      const n=2+floor(j/2)
      for(let i=0;i<n;i++){
        let a=TAU*i/n+j*.17
        strokes.push([[-72,-26],[74,-26],[74,-98],[-8,-98],[-8,-56],[39,-56]].map(([x,y])=>rel(x*cos(a)-y*sin(a),x*sin(a)+y*cos(a))))
      }
    }
    if(ch===2){
      push([-72,84],[-29,46],[2,4],[20,-54],[17,-110])
      for(let i=0;i<2+j;i++){
        let s=i%2?-1:1,x=-45+10*i,y=64-19*i
        push([x,y],[x+s*52,y-9],[x+s*79,y-47],[x+s*28,y-34],[x,y])
      }
    }
    if(ch===3){
      push([-59,0],[-12,-43],[51,-42],[111,4],[54,48],[-17,45],[-59,0])
      push([-59,0],[-105,-49],[-111,43],[-59,0])
      push([47,-40],[29,3],[47,43])
      for(let i=0;i<j;i++){
        let x=20-i*13
        push([x,-23],[x-16,2],[x,22])
      }
    }
    if(ch===4){
      let n=2+floor(j/2)
      for(let k=0;k<n;k++){
        let a=TAU*k/n+j*.22
        let p=radial(a,52)
        strokes.push(Array.from({length:9},(_,i)=>{
          let b=TAU*i/8+a
          return xy(p.x+61*cos(b),p.y+61*sin(b))
        }))
      }
    }
    if(ch===5){
      let n=4+j
      for(let i=0;i<n;i++){
        let a=i*TAU/n-j*.16
        strokes.push([radial(a,25),radial(a-1.94/n,76),radial(a,123),radial(a+1.94/n,76),radial(a,25)])
      }
    }
    remain=[rel(0,0)]
    for(let i=0;i<8;i++)remain.push(radial(i*PI/4,99))
  }
  function pts(a){return a.flatMap(p=>[p.x,p.y])}
  function dist(a,b){return hypot(a.x-b.x,a.y-b.y)}
  function marks(){
    if(stage!==0)return []
    return strokes[groove].map(p=>({...p}))
  }
  function trace(p){
    let route=strokes[groove],q=drag.last,n=max(1,Math.ceil(dist(p,q)/7))
    for(let i=1;i<=n&&drag.next<route.length;i++){
      let point=xy(mix(q.x,p.x,i/n),mix(q.y,p.y,i/n))
      let u=route[drag.next-1],v=route[drag.next]
      let d=dist(u,v)
      let rate=norm(((point.x-u.x)*(v.x-u.x)+(point.y-u.y)*(v.y-u.y))/max(1,d*d))
      let foot=xy(mix(u.x,v.x,rate),mix(u.y,v.y,rate))
      if(dist(point,foot)>35)drag.bad=true
      if(dist(point,v)<min(20,d*.45)){
        drag.next++;api.sfx('tick',.53)
      }
    }
    drag.last=p
  }
  function buff(p){
    let q=drag.last,n=max(1,Math.ceil(dist(q,p)/9))
    for(let i=1;i<=n;i++){
      let m=xy(mix(q.x,p.x,i/n),mix(q.y,p.y,i/n))
      remain=remain.filter(v=>{
        let ok=dist(v,m)>46
        if(!ok){polished.push(v);api.sfx('hat',.37)}
        return ok
      })
    }
    drag.last=p
    if(remain.length===0)finish(true,'乌铜显银 · '+strokes.length+' 道纹')
  }
  function input(type,x,y,k=1){
    if(done||stage===2)return
    let p=xy(x,y)
    if(type==='down'&&!drag){
      if(stage===0){
        if(hypot(x-X,y-Y)>189)return
        active=true
        if(dist(p,strokes[groove][0])>39){spoil('从金圈起刀，沿亮线走');return}
        drag={k,next:1,last:strokes[groove][0],bad:false}
      }else if(stage===1){
        if(hypot(x-769,y-278)>79)return
        drag={k};api.sfx('hiss',.4)
      }else if(stage===3&&hypot(x-X,y-Y)<202){drag={k,last:p};buff(p)}
    }else if(drag&&k===drag.k){
      if(type==='cancel'){drag=null;return}
      if(stage===0){
        trace(p)
        let path=strokes[groove]
        if(type==='up'){
          let d=drag;drag=null
          if(d.bad||d.next!==path.length||dist(p,path.at(-1))>37){
            if(d.bad||d.next>1||dist(p,path[0])>24)spoil('刻刀偏了，依次经过每个点')
            return
          }
          ping(x,y,'glass');groove++
          if(groove===strokes.length)stage=1
        }
      }else if(stage===3){buff(p);if(type==='up')drag=null}
      else if(type==='up')drag=null
    }
  }
  function tick(dt){
    if(done)return
    if(stage===1&&drag){
      let prev=flow
      flow=norm(flow+dt/(1+.12*strokes.length))
      if(floor(flow*10)>floor(prev*10))api.sfx('drop',.31)
      if(flow>=1){stage=2;drag=null;api.sfx('hiss',.6)}
    }else if(stage===2){
      chill=norm(chill+dt*1.1)
      if(chill>=1){stage=3;api.sfx('bell',.53)}
    }
  }
  function finishMetal(black){
    const colors=black?['#1b1e24','#4c5053','#12151a','#474542','#202128','#373436','#0b1015']:['#632818','#f9aa72','#76290f','#bc6636','#63321a','#e59860','#653119']
    return layer(392,392,()=>{
      at(196,196)
      let g=c.createLinearGradient(-88,-172,152,167)
      colors.forEach((q,i)=>g.addColorStop(i/6,q))
      D(0,0,182,g,ink,3)
      D(0,0,173,null,black?'#889198':'#ffbc7a',3)
      D(0,0,168,null,'#2f150d',2)
      D(0,0,145,null,black?'#94989b':'#ee9958',2)
      c.save();D(0,0,168,'#28100b23');c.clip()
      let r=rng(91)
      for(let i=0;i<756;i++){
        let h=r()*355-175,x=r()*301-170
        line([x,h,x+29+r()*85,h+1],i%2?'#fff1ba13':'#130b161a',r()*1.46)
      }
      at(-196,-196)
      noise(392,392,12490,97,['#22100a20','#ffdea720'])
      end();c.restore()
      for(let i=0;i<56;i++){
        let a=TAU*i/56
        at(0,0,a)
        path([0,-164,-6,-157,0,-150,6,-157],black?'#888b89':'#df8255',ink,1.1)
        if(i%2===0)D(8,-155,1.9,black?'#c7c9cb':'#f0bf85')
        end()
      }
      end()
    },min(api.dpr||1,1.6))
  }
  function pathLength(points,percent){
    let a=norm(percent)*(points.length-1),k=floor(a)
    let b=points.slice(0,k+1)
    if(k+1<points.length){
      let u=points[k],v=points[k+1]
      b.push(xy(mix(u.x,v.x,a-k),mix(u.y,v.y,a-k)))
    }
    return pts(b)
  }
  function plate(){
    soft(X+11,Y+15,269,212)
    D(X,Y+8,182,'#2d1610',ink,3)
    if(!metalLayers[0])metalLayers[0]=finishMetal(false)
    c.drawImage(metalLayers[0],X-196,Y-196,392,392)
    if(stage===3){
      if(!metalLayers[1])metalLayers[1]=finishMetal(true)
      c.save()
      if(!won){
        c.beginPath()
        for(let p of polished){c.moveTo(p.x+86,p.y);c.arc(p.x,p.y,86,0,TAU)}
        c.clip()
      }
      c.drawImage(metalLayers[1],X-196,Y-196,392,392);c.restore()
    }
    let silver=grad(Y-117,234,'#cde8fd','#fafffa','#74777b','#f1ffff','#e5f5ff','#9eaaab','#fff')
    for(let i=0;i<strokes.length;i++){
      let a=strokes[i],d=pts(a)
      if(i<groove){
        at(1,2);line(d,'#ffa971',9);end()
        line(d,'#28100e',10)
        if(flow*strokes.length>i){
          let b=pathLength(a,flow*strokes.length-i)
          line(b,stage===1?'#ff9b36':'#727980',8)
          line(b,stage===1?'#fff5ce':silver,5.2)
          if(stage===1&&flow*strokes.length<i+1)glow(b.at(-2),b.at(-1),38,'#ffd381df','#ff870000')
        }
      }else{
        line(d,'#33120b89',5)
        if(i===groove){
          line(d,cream,2.5)
          for(let k=1;k<a.length;k++)D(a[k].x,a[k].y,k===a.length-1?8:6,drag&&drag.next>k?jade:cream,ink,1.3)
        }
      }
    }
    if(ch===3)D(X+72,Y-9,7,null,won?cream:'#35150f',4)
    if(stage===0&&!done){
      let a=strokes[groove],b=drag?drag.last:a[0]
      if(drag)line(pts(a.slice(0,drag.next).concat([b])),drag.bad?'#e9722d':ink,7)
      else{D(b.x,b.y,24,'#77301abd');target(b.x,b.y,23)}
      let first=Math.atan2(a[1].y-a[0].y,a[1].x-a[0].x)
      at(b.x,b.y,first<0?.31:-.48)
      path([0,0,18,-9,71,-6,71,7,19,9],silver,ink,1.4)
      B(53,-13,138,26,12,grad(-14,28,'#652817','#c27638','#853717','#542212'),ink,1.7)
      B(50,-14,16,28,5,metal(-14,28),ink,1.2)
      end()
    }
    if(stage===3&&!won){
      for(let p of remain){
        D(p.x,p.y,19,'#290e15a0',gold,1.8)
        star(p.x,p.y,8,cream)
      }
      if(drag){
        at(drag.last.x,drag.last.y,-.24)
        B(-46,-28,92,56,16,grad(-28,56,'#d7caa9','#958268','#604836'),ink,1)
        for(let k=0;k<9;k++)line([-33,-19+k*5,33,-19+k*5],'#665449',1)
        end()
      }
    }
    if(won){
      c.save();D(X,Y,180,'#00000001');c.clip()
      at(X-270+finalAge*600,Y,.33)
      let g=c.createLinearGradient(-64,0,64,0)
      g.addColorStop(0,'#fffadc00');g.addColorStop(.5,'#fffadc4d');g.addColorStop(1,'#fffadc00')
      B(-64,-290,128,580,0,g);end();c.restore()
    }
  }
  function vial(){
    at(769,278)
    soft(5,17,125,113)
    D(0,0,94,metal(-94,188),ink,3)
    D(0,0,85,grad(-84,167,'#251b1b','#684526','#412b22'),ink,3)
    D(0,0,67,'#1a1213','#945930',3)
    if(stage===1){
      glow(0,0,95,'#ffb82eb5','#f66e0b00')
      target(0,0,74)
    }
    let g=c.createRadialGradient(-19,-26,0,3,9,50)
    ;['#fcffff','#becee3','#fffdf2','#7c7c86','#f8fdff','#58606c'].forEach((f,i)=>g.addColorStop(i/5,f))
    at(0,0,0,1-flow*.78)
    path([0,-53,[-11,-25,-44,-16,-44,13],[-44,64,45,64,44,12],[42,-15,13,-28,0,-53]],g,cream,1.3)
    end()
    if(stage===1||stage===2)arc(0,0,74,-PI*.5,TAU*(stage===1?flow:chill)-PI*.5,stage===1?cream:jade,6)
    end()
    badge(['备银','按住走银','等待冷却','磨光显纹'][stage],769,404,151)
  }
  function picture(){
    plate();vial()
    heads(['阴刻','走银','冷却','磨光'][stage],['从金圈起刀，沿白线依次经过圆点','按住右侧银滴，看熔银沿凹槽流动','待银料冷却，稍后可磨光','来回擦过金圈，磨光器面显出银纹'][stage],[groove+' / '+strokes.length+' 道',round(flow*100)+' %',round(chill*100)+' %','余 '+remain.length+' 处'][stage],stage<2?'先在铜面刻出阴纹，熔银沿着凹槽流走。此处仅作工艺原理示意。':'银料冷却后把器面磨平。底铜逐渐呈乌黑，嵌在纹路中的银线更显明亮。')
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
  function inspect(){return {level,done,won,errors,stage,guide:marks(),groove,flow,chill,targets:remain.map(p=>({...p}))}}
  return {reset,step,draw,input,inspect,isActive:()=>active}
}

