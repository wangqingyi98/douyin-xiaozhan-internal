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
  let folds,stepFold,guides,holes,h,scale,ox,oy,red,grain
  const cx=365,cy=292,dark='#681014'
  const map=(p)=>xy(ox+p.x*scale,oy+p.y*scale)
  const local=(x,y)=>xy((x-ox)/scale,(y-oy)/scale)
  const dist=(a,b)=>hypot(a.x-b.x,a.y-b.y)
  const mirror=(a)=>a.map(v=>xy(v[0],v[1]))
  function design(){
    folds=[
      {from:xy(538,292),to:xy(190,292)},
      {from:xy(281,461),to:xy(281,123)},
      {from:xy(205,273),to:xy(349,128)}
    ].slice(0,ch===0?1:ch<4?2:3)
    grain=null
    red=['#c12b23','#b72036','#d32a2c','#a81630','#bb211b','#a00929'][ch]
    stepFold=0;holes=[]
    h=ch?176:352;scale=352/h;ox=cx-88*scale;oy=116
    let v=9*(j%3),u=4*j
    guides=[]
    if(ch===0){
      guides.push([[176,64+u],[119-v,98],[74-v,180-u],[131-v,166],[176,134+u]])
      if(j>1)guides.push([[176,207],[124,225],[103-v,298],[165,264],[176,247]])
      if(j>3)guides.push([[0,116],[29,154],[0,202]])
    }else if(ch<4){
      guides.push(ch===2?[[176,53+u],[129-v,34],[91-v,48],[68-v,95],[113-v,63],[139-v,63],[176,86+u]]:j%2?
        [[176,39+v],[118,41-v],[71,75],[126+v,71],[176,109]]:[[176,54-v],[136-v,87],[176,115+v]])
      guides.push(j%2?[[45,176],[52,130-v],[84+u,103],[80+v,176]]:[[29,176],[59,114-v],[107+floor(u*.4),176]])
      if(ch===3||j>=4)guides.push([[0,23+v],[30+v,47],[0,81+v]])
      if(ch===3&&j>=2)guides.push([[121,176],[143,148],[157,176]])
    }else{
      guides.push([[176,74+v],[132-v,56],[94-v,60],[132,79+v],[176,118+v]])
      guides.push(j%2?[[62,62],[64,23],[98+v,13],[76,47],[75,75]]:[[22,22],[46,14],[55+v,55+v]])
      guides.push([[127,127],[145,109+v*.4],[152+v*.45,152+v*.45]])
      if(ch===5||j>=3)guides.push([[127-u*.4,0],[144-v*.35,29],[158+u*.25,0]])
      if(ch===5&&j>=3)guides.push([[176,18],[161,35],[176,49]])
    }
    guides=guides.map(mirror)
  }
  function phase(){return stepFold<folds.length?0:holes.length<guides.length?1:2}
  const guide=()=>phase()===1?guides[holes.length].map(map):[]
  function clippedPoint(x,y){
    let p=local(x,y)
    p.x=clamp(p.x,0,176);p.y=clamp(p.y,0,h)
    if(ch>=4&&p.y>p.x)p.x=p.y=(p.x+p.y)*.5
    return p
  }
  function stroke(x,y){
    let a=guide(),u=drag.last,v=xy(x,y)
    let n=max(1,Math.ceil(dist(u,v)/6))
    for(let i=1;i<=n;i++){
      let p=xy(mix(u.x,x,i/n),mix(u.y,y,i/n))
      if(drag.next<a.length){
        let dest=a[drag.next]
        let e=a[drag.next-1],z=norm(((p.x-e.x)*(dest.x-e.x)+(p.y-e.y)*(dest.y-e.y))/max(1,dist(dest,e)**2))
        const q=xy(mix(e.x,dest.x,z),mix(e.y,dest.y,z))
        if(dist(p,q)>39)drag.bad=true
        if(dist(p,dest)<19){drag.next++;api.sfx('tick',.4)}
      }
      let m=clippedPoint(p.x,p.y)
      if(dist(m,drag.path[drag.path.length-1])>2.4)drag.path.push(m)
    }
    drag.last=v
  }
  function input(type,x,y,k=1){
    if(done)return
    const wh=phase(),p=xy(x,y)
    if(type==='down'&&!drag){
      if(wh===2){
        if(x>=633&&x<=877&&y>389&&y<476){
          ping(768,427,'slide');finish(true,(1<<folds.length)+' 层剪纸 · '+holes.length+' 剪')
        }
        return
      }
      if(y<112||y>484||x<101||x>606)return
      active=true
      let start=wh===0?folds[stepFold].from:guide()[0]
      if(dist(p,start)>40){spoil('从标着金圈的起点下剪');return}
      drag={k,x,y,last:start,next:1,path:[local(start.x,start.y)],bad:false}
    }else if(drag&&k===drag.k){
      if(type==='cancel'){drag=null;return}
      if(wh===1)stroke(x,y)
      drag.x=x;drag.y=y
      if(type==='up'){
        let d=drag;drag=null
        if(wh===0){
          const f=folds[stepFold]
          if(dist(p,f.to)<53){stepFold++;ping(f.to.x,f.to.y,'slide')}
          else if(dist(p,f.from)>34)spoil('折向青圈，对齐纸边再松手')
          return
        }
        if(d.bad||d.next<guide().length||dist(p,guide().at(-1))>36){
          if(d.path.length>4)spoil('沿白线依次剪过每个圆点')
          return
        }
        d.path.push(guides[holes.length].at(-1))
        holes.push(d.path);ping(x,y,'zip')
      }
    }
  }
  function cutPath(stroke){
    let q=[]
    for(let p of stroke)q.push(p.x,p.y)
    return q
  }
  function paper(w,h,holesHere,tri=false){
    c.save()
    if(tri)path([0,0,w,0,w,h],red)
    else path([0,0,w,0,w,h,0,h],red)
    c.clip()
    c.drawImage(grain,0,0,w,h)
    B(0,0,w,h,0,grad(0,h,'#ff743847','#9b00030a','#66041055'))
    line([1,h-2,1,1,w-1,1],'#ffcf8b75',2)
    for(let g of holesHere)path(cutPath(g),cream,dark,.65)
    c.restore()
  }
  function stampView(cuts,depth){
    return layer(352,352,()=>{
      for(let r=0;r<=(ch?1:0);r++)for(let i=0;i<2;i++){
        at(i?352:0,r?352:0,0,i?-1:1,r?-1:1)
        paper(176,h,[],false)
        for(let pass=0;pass<(ch>=4?2:1);pass++){
          c.save();if(pass)c.transform(0,1,1,0,0,0)
          c.globalCompositeOperation='destination-out'
          for(let cut of cuts)path(cutPath(cut),'#000','#000',.92)
          c.restore()
        }
        end()
      }
    },depth)
  }
  let thumb=null,lastCount=-1,template=null
  function folded(){
    let u=drag?norm(dist(xy(drag.x,drag.y),folds[stepFold].from)/dist(folds[stepFold].from,folds[stepFold].to)):0
    at(189,116)
    let w=stepFold===0?352:176,z=stepFold<2?352:176
    c.save();c.shadowColor='#29100da9';c.shadowBlur=13;c.shadowOffsetY=8
    B(0,0,stepFold===0?176:w,stepFold===1?176:z,0,dark)
    c.restore()
    if(stepFold===0){
      paper(176,352,[])
      at(176,0,0,cos(PI*u)||.001,1);paper(176,352,[]);end()
    }else if(stepFold===1){
      paper(176,176,[])
      at(0,176,0,1,cos(PI*u)||.001);paper(176,176,[]);end()
    }else{
      paper(176,176,[],true)
      c.save()
      let a=(1+cos(PI*u))*.5
      c.transform(a,1-a,1-a,a,0,0)
      path([0,0,0,176,176,176],grad(0,176,'#cf2d21','#951a23'),dark,1)
      c.restore()
    }
    c.setLineDash([6,8])
    line(stepFold===0?[176,0,176,352]:stepFold===1?[0,176,176,176]:[0,0,176,176],cream,2)
    end()
    let a=folds[stepFold],f=a.from,e=a.to
    D(e.x,e.y,25,'#19554cb9');target(e.x,e.y,25,jade)
    arrow(f.x,f.y,e.x,e.y,dark)
    D(f.x,f.y,23,'#881010c7');target(f.x,f.y,25)
  }
  function scissors(x,y,a){
    at(x,y,a,.88)
    for(let s of [-1,1]){
      at(0,0,s*(.15+.1*sin(t*10)))
      path([0,0,-63,-1,-92,12*s,-86,24*s,-52,6*s],metal(-9,24),ink,1)
      oval(-94,s*16,17,10,null,'#351515',8)
      oval(-94,s*16,17,10,null,'#c28d45',4)
      end()
    }
    D(-48,0,5,gold,ink,1.5);end()
  }
  function cutting(){
    let tri=ch>=4
    at(ox,oy,0,scale)
    for(let i=4;i>=0;i--){
      at(i,i*1.14)
      if(i)path(tri?[0,0,176,0,176,h]:[0,0,176,0,176,h,0,h],i%2?dark:'#eb4c29')
      else paper(176,h,holes,tri)
      end()
    }
    end()
    let a=guide()
    if(!a.length||done)return
    let points=cutPath(a)
    line(points,'#591218',5);line(points,cream,2)
    for(let i=1;i<a.length;i++){
      const p=a[i]
      D(p.x,p.y,8,drag&&i<drag.next?jade:cream,dark,2)
    }
    let f=a[0]
    if(!drag){
      target(f.x,f.y,19);scissors(f.x,f.y,.05+PI)
    }else{
      if(drag.path.length>1)line(cutPath(drag.path.map(map)),drag.bad?'#2a1012':jade,4)
      scissors(drag.x,drag.y,Math.atan2(drag.y-f.y,drag.x-f.x))
    }
  }
  function picture(){
    if(!grain)grain=layer(352,352,()=>{
      noise(352,352,14900,29,['#35060119','#ffbc691f'])
      let r=rng(27)
      for(let i=0;i<131;i++)line([r()*342,r()*352,[r()*354,r()*352,r()*352,r()*341]],'#ffda7810',.42)
    })
    if(!template)template=stampView(guides,1.3)
    if(holes.length!==lastCount){thumb=stampView(holes,1.4);lastCount=holes.length}
    if(!won){
      at(742,257,.042)
      soft(7,18,166,187,.46)
      B(-127,-136,254,275,4,grad(-131,255,'#f3d6a1','#ffe8c2','#e7bd7a'),'#80411e',2)
      B(-119,-128,238,259,1,null,'#ba6942',1.6)
      T(phase()===2?'试展效果':'窗花样稿',0,-103,19,dark)
      c.drawImage(phase()===2?thumb:template,-96,-78,192,192)
      end()
      if(phase()===0)folded()
      else cutting()
      if(phase()===2)badge('展  纸',748,434,176,'#8b1624')
      else{
        badge('折成 '+(1<<folds.length)+' 层  ·  剪 '+guides.length+' 刀',747,435,204)
        if(phase()===0)scissors(112,358,1.27)
      }
    }else{
      let u=norm(finalAge/.66),z=1-pow(1-u,3)
      at(mix(365,480,z),292,0,mix(.42,1,z),mix(ch?.5:1,1,z))
      c.shadowColor='#47170c80';c.shadowBlur=10;c.shadowOffsetY=6
      c.drawImage(thumb,-176,-176,352,352);end()
    }
  }
  function labels(){
    let m=phase()
    heads(['折纸','剪花','展纸'][m],m===0?['捏住右边金圈，向左边青圈对折','捏住下边金圈，向上对折','捏住金圈，沿斜线对折'][stepFold]:m===1?'从金圈起剪，沿白线依次经过圆点':'点「展纸」，打开折叠的窗花',m===0?stepFold+' / '+folds.length+' 折':holes.length+' / '+guides.length+' 剪',won?'你的每一道剪痕都沿折线翻映到了纸的另一面。':['对准纸边压折痕，折了几次就决定了图案怎样相连。','折好的纸已放大。剪痕会按你的手势保留，留心别剪断连接处。','剪掉一块，打开后每一层都会留下相同的空隙。'][m])
  }
  function reset(n){
    level=n;ch=floor((n-1)/6);j=(n-1)%6;t=errors=finalAge=0
    done=won=active=false;drag=flash=burst=null
    design();lastCount=-1;thumb=template=null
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
  function inspect(){return {level,done,won,errors,phase:phase(),guide:guide(),fold:phase()===0?JSON.parse(JSON.stringify(folds[stepFold])):null,cuts:holes.length,lengths:holes.map(s=>s.length)}}
  return {reset,step,draw,input,inspect,isActive:()=>active}
}

