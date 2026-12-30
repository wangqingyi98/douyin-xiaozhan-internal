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
  // Seven wide warp groups stand in for fine bamboo filaments.

  // Hand-authored row masks for motifs and final lattice characters.
  const jacquard=[
    [85,42,85,42,85,42,85],[127,34,127,34,127,34,127],[73,36,18,9,68,34,17],[8,20,34,65,34,20,8],[8,40,24,10,12,8,8],[99,54,28,8,28,54,99],
    [17,42,68,17,42,68,17],[65,34,20,8,8,20,34],[8,20,34,65,127,65,65],[1,3,6,12,24,48,96],[34,119,34,85,34,119,34],[8,20,42,85,42,20,8],
    [20,62,42,119,42,62,20],[4,28,22,12,60,104,8],[54,119,54,8,54,119,54],[8,28,54,99,54,28,8],[8,8,62,8,8,62,8],[34,119,85,34,20,8,8],
    [0,8,20,18,41,69,127],[8,28,62,127,34,34,127],[14,24,48,48,48,24,14],[8,28,62,28,62,127,8],[0,34,85,8,34,85,0],[8,12,14,8,127,62,0],
    [127,65,93,85,93,65,127],[54,73,73,54,73,73,54],[34,85,93,54,8,28,8],[8,42,62,119,62,42,8],[73,42,8,119,8,42,73],[65,99,119,62,119,99,65],
    [8,8,73,73,73,73,127],[127,73,73,127,73,73,127],[62,34,34,62,34,34,62],[8,127,73,73,127,8,8],[8,8,127,28,42,73,8],[127,8,8,62,8,8,127]
  ]
  const cx=378,x0=216,delta=54
  let row,first,last,mask,sel,dir,shuttle,shades,weaveAt,board,boardState
  function design(){
    boardState=null;mask=jacquard[level-1].slice()
    first=ch===0?3:ch===1?2:ch===2?3:ch===3?4:5
    last=ch===0?3:ch===1?1:ch===2?1:ch===3?1:ch===4?1:0
    row=first
    shades=[['#482318','#8c462c'],['#1e3d42','#407175'],['#723432','#ae5349'],['#234638','#628553'],['#573755','#8b5774'],['#302c28','#6b5849']][ch]
    sel=0;dir=ch>=3&&j%2?-1:1;weaveAt=-5
  }
  function X(i){return x0+i*delta}
  function Y(i,k){return 205+k*32+13*(1-((i-3)/3.5)**2)}
  function shuttleX(){return dir>0?102:637}
  function send(){
    const z=mask[row]
    if(sel!==z){
      let k=0;while(((z^sel)>>k&1)===0)k++
      spoil('第 '+(k+1)+' 根挑压不符，改好再穿纬');return
    }
    weaveAt=t;api.sfx('slide');ping(cx,318,'bell')
    row--
    if(row<last)finish(true,'图样完整 · 编好 '+(first-last+1)+' 行')
    else{dir=ch>=1?-dir:1;sel=0}
  }
  function input(type,x,y,k=1){
    if(done)return
    if(type==='cancel'){if(drag&&drag.k===k)drag=null;return}
    if(type==='down'&&!drag){
      if(y>=429&&abs(x-shuttleX())<=80){active=true;drag={k,x,start:x};api.sfx('tap');return}
      if(y>174&&y<428&&x>=187&&x<=568){
        active=true
        const i=clamp(round((x-x0)/delta),0,6)
        sel^=1<<i
        ping(X(i),Y(i,row),'tick');flash=null
      }
    }else if(drag&&drag.k===k){
      drag.x=x
      if(type==='up'){
        if((x-drag.start)*dir>366)send()
        else say('顺箭头把竹梭拉到另一端')
        drag=null
      }
    }
  }
  function tile(x,y,w,h,up,mini=false){
    let z=up?['#b47735','#ffda88','#f6c674','#c9823e']:[shades[0],shades[1],shades[1],shades[0]]
    at(x,y)
    const g=c.createLinearGradient(up?-w*.5:0,up?0:-h*.5,up?w*.5:0,up?0:h*.5)
    z.forEach((a,i)=>g.addColorStop(i/3,a))
    B(-w*.5,-h*.5,w,h,mini?1:3,g,'#311b15aa',mini?.7:1.2)
    if(!mini){
      for(let i=1;i<5;i++){
        let a=i/5-.5
        line(up?[a*w,-h*.48,a*w,h*.48]:[-w*.48,a*h,w*.48,a*h],i%2?'#ffdfb144':'#49221147',1)
      }
      line(up?[-w*.45,-h*.48,w*.45,-h*.48]:[-w*.48,-h*.44,-w*.48,h*.44],'#ffedb980',1)
    }
    end()
  }
  function mug(){
    soft(405,425,310,52)
    oval(581,282,82,89,null,'#4b321c',33)
    oval(580,278,79,86,null,grad(193,178,'#fffdf2','#efd9b2','#b59268'),28)
    oval(580,275,77,84,null,'#fff9e7b9',4)
    const g=c.createLinearGradient(155,0,606,0)
    ;['#815a40','#d6bb99','#fef2db','#fff9e5','#dcc7a5','#866248'].forEach((v,i)=>g.addColorStop(i*.2,v))
    oval(cx,427,177,23,g,ink,1.4)
    path([157,150,188,420,[227,464,531,465,568,422],599,150],g,ink,2)
    oval(cx,150,221,46,'#fff7de','#65503c',2)
    oval(cx,149,209,38,grad(109,77,'#513126','#b98958','#eed6ae','#a98362'),'#d5c2a3',3)
    oval(cx,162,162,24,'#45301f66')
    for(let i=0;i<7;i++){
      let x=X(i)
      B(x-26,187,52,228,5,g,'#aa8157',1)
      for(let k=0;k<7;k++)tile(x,Y(i,k),53.5,31.9,!!((mask[k]>>i)&1))
    }
    for(let i=0;i<7&&!done;i++){
      let x=X(i),y=Y(i,row)
      for(let k=last;k<row;k++){
        tile(x,Y(i,k),53.5,31.9,true)
        B(x-27,Y(i,k)-16,54,32,3,'#71290969')
      }
      tile(x,y,53.5,35,0)
    }
    for(let s of [-1,1]){
      const x=cx+s*200
      for(let i=0;i<35;i++)B(x-8,185+i*6.7,16,6.5,1,metal(185+i*6.7,7),'#6c3c1b',.7)
    }
    for(let y of [181,412]){
      for(let i=0;i<4;i++){
        const z=y+4*i
        line([166+(y>400?16:0),z-10,[cx,z+31,588-(y>400?14:0),z-10]],'#633017',5.1)
        line([166+(y>400?16:0),z-11,[cx,z+29,588-(y>400?14:0),z-11]],'#e5ab63',3.4)
      }
    }
    const shadow=c.createLinearGradient(179,0,577,0)
    ;['#23130375','#fffad52d','#ffebbc0a','#2211007a'].forEach((v,i)=>shadow.addColorStop(i/3,v))
    B(183,193,388,217,14,shadow)
    if(!done){
      const y=Y(3,row)
      path([157,y-15,179,y,157,y+15],gold,ink,1.6)
      path([603,y-15,581,y,603,y+15],gold,ink,1.6)
    }
  }
  function diagram(){
    at(806,285,.025)
    soft(7,19,175,189)
    B(-125,-150,251,313,10,grad(-150,303,'#6a3722','#b87242','#5b301f'),ink,2)
    B(-115,-141,231,291,7,grad(-141,291,'#f4dfb6','#ffdca5','#ebc992'),'#ffe8b9',1.6)
    // The two captions use the main canvas font.
    for(let k=0;k<7;k++)for(let i=0;i<7;i++){
      let x=(i-3)*28,y=-86+28*k
      tile(x,y,28,28,mask[k]>>i&1,true)
      if(k===row&&!done&&((mask[k]>>i)&1))path([x-6,y+3,x,y-4,x+6,y+3],null,ink,2.4)
    }
    if(!done)B(-101,-101+28*row,202,30,2,null,'#d2552d',3.1)
    end()
  }
  function woven(){
    let key=done?-1:row
    const d=min(api.dpr||1,1.5)
    if(boardState!==key){
      if(!board)board=api.surface(round(880*d),round(393*d))
      const main=c
      c=board.getContext('2d')
      c.save();c.clearRect(0,0,board.width,board.height)
      c.scale(d,d);c.translate(-80,-95);c.lineJoin=c.lineCap='round'
      mug();diagram()
      c.restore();c=main;boardState=key
    }
    c.drawImage(board,80,95,880,393)
    if(!done){
      for(let i=0;i<7;i++){
        const x=X(i),y=Y(i,row)
        if((sel>>i)&1){
          tile(x,y,53.5,35,true)
          path([x-7,y+2,x,y-6,x+7,y+2],null,ink,2.5)
        }
        B(x-26,y-18,52,36,4,null,cream,2)
      }
    }
    at(806,285,.025)
    T('挑压样谱',0,-117,21,ink)
    T('浅挑起 · 深压下',0,131,16,ink,800)
    end()
  }
  function shuttleDraw(){
    let x=drag?clamp(drag.x,85,655):shuttleX()
    if(!done){
      line([104,465,637,465],'#3e201c',11)
      arrow(shuttleX(),465,739-shuttleX(),465)
      if(drag)line([shuttleX(),465,x,465],gold,5)
    }
    at(done?377:x,465,0,dir,1)
    soft(3,8,98,32)
    path([-79,0,[-29,-34,35,-31,79,0],[36,28,-23,33,-79,0]],grad(-23,45,'#804319','#ffc163','#723619'),ink,2)
    B(-32,-12,65,24,11,shades[0],ink,1)
    for(let k=0;k<13;k++)line([-25+4*k,-10,-22+4*k,10],shades[1],2)
    path([48,-7,59,0,48,7],cream)
    end()
    if(!done)badge(sel===mask[row]?'送纬':'先挑丝',800,472,125,sel===mask[row]?'#21513c':'#41231b')
  }
  function reset(n){
    level=n;ch=floor((n-1)/6);j=(n-1)%6;t=errors=finalAge=0
    done=won=active=false;drag=flash=burst=null
    design()
  }
  function step(dt){
    t+=dt
    if(flash&&flash.until<t)flash=null
    if(done)finalAge+=dt
    
  }
  function draw(){
    c.save();c.lineCap=c.lineJoin='round';desk()
    woven();shuttleDraw()
    heads('竹丝扣瓷',sel===mask[row]&&!done?'对上了！顺箭头横拖竹梭送纬':'点杯身竖丝，照样谱红框把浅格挑起',min(first-row,first-last+1)+' / '+(first-last+1)+' 行','浅色竖丝是经，深色横丝是纬。再点一次就能压下竖丝。')
    c.restore()
  }
  function inspect(){return {level,done,won,errors,row,first,last,sel,dir,mask:[...mask],shuttle:shuttleX()}}
  return {reset,step,draw,input,inspect,isActive:()=>active}
}

