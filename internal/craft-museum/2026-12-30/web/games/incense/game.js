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
  let need,put,grind,turns,phase,molds,pressed,herbs,bowlImage,powder,cast,plates,powderDust
  const X=471,Y=291,ys=[177,291,405],SX=798
  const stock=['檀香','桂花','陈皮','玫瑰','艾叶','丁香']
  const colors=['#b57235','#efba33','#ba5219','#bd3542','#6f8a43','#743619']
  const stamps=['梅花','菱花','莲瓣','如意','双鱼','星斗']
  function plan(){
    herbs=[ch,(ch+1+j)%6,(ch+2+(j%3))%6]
    while(new Set(herbs).size!==3){
      if(herbs[1]===herbs[0])herbs[1]=(herbs[1]+1)%6
      else herbs[2]=(herbs[2]+1)%6
    }
    need=[1+(ch+j)%3,1+(2*ch+floor(j/2))%2,ch+j?1+j%3:0]
    put=[0,0,0];phase=0;grind=0
    turns=1+floor((ch+j)/4)
    molds=[(ch+1+j%4)%6,(ch+5)%6];molds.splice((ch+j+1)%3,0,ch)
    pressed=[xy(X,Y)]
    let n=4+floor((ch+j)/2)
    for(let i=0;i<n;i++){
      let a=TAU*i/n+ch*.41
      pressed.push(xy(X+77*cos(a),Y+77*sin(a)))
    }
    powder=cast=plates=null
  }
  function add(i){
    if(put[i]>=need[i]){spoil('这味已够，先看看还差几份');return}
    put[i]++;powder=null
    ping(116,ys[i],'drop')
    if(put.every((a,k)=>a===need[k]))phase=1
  }
  function grindAlong(x,y){
    let r=hypot(x-X,y-Y)
    if(r<31||r>183){drag.angle=null;return}
    let a=Math.atan2(y-Y,x-X),previous=grind
    if(drag.angle!=null){
      let diff=a-drag.angle
      let d=Math.atan2(sin(diff),cos(diff))
      if(abs(d)<1)grind=clamp(grind+abs(d),0,turns*TAU)
    }
    drag.angle=a;drag.x=x;drag.y=y
    if(floor(grind*1.7)>floor(previous*1.7))api.sfx('hat',.16)
    if(grind>=turns*TAU-.06){
      phase=2;drag=null;ping(X,Y,'good')
    }
  }
  function smooth(x,y){
    let n=pressed.length
    pressed=pressed.filter(p=>hypot(x-p.x,y-p.y)>42)
    if(n!==pressed.length)ping(x,y,'stamp')
    if(!pressed.length)finish(true,stamps[ch]+'香牌 · '+put.reduce((a,b)=>a+b,0)+' 份香材')
  }
  function input(type,x,y,k=1){
    if(done)return
    if(type==='down'&&!drag){
      let i=ys.findIndex(v=>abs(v-y)<53)
      let d=hypot(x-X,y-Y)
      if(phase===0&&i>=0&&x>50&&x<265){active=true;add(i)}
      else if(phase===1&&d<181){
        drag={k,x,y,angle:null};grindAlong(x,y)
      }else if(phase===2&&d<156){phase=3;ping(X,Y,'splash')}
      else if(phase===3&&i>=0&&abs(x-SX)<107){
        if(molds[i]===ch){phase=4;ping(x,y,'stamp')}
        else spoil('印纹不合，找「'+stamps[ch]+'」模')
      }else if(phase===4&&d<160){drag={k,x,y};smooth(x,y)}
    }else if(drag&&drag.k===k){
      if(type==='move'){
        if(phase===1)grindAlong(x,y)
        else if(phase===4){
          let {x:a,y:b}=drag,steps=max(1,Math.ceil(hypot(x-a,y-b)/15))
          for(let i=1;i<=steps&&!done;i++)smooth(mix(a,x,i/steps),mix(b,y,i/steps))
          if(drag){drag.x=x;drag.y=y}
        }
      }
      if(type==='cancel'||type==='up')drag=null
    }
  }
  function ornament(k,size,f){
    at(0,0,0,size/40)
    if(k===0){
      for(let i=0;i<5;i++){
        at(0,0,TAU*i/5)
        oval(0,-21,14,16,null,f,3)
        line([0,0,0,-19],f,1.9);D(0,-20,3,f)
        end()
      }
      D(0,0,5,f)
    }else if(k===1){
      for(let i=0;i<4;i++){
        at(0,0,TAU*i/4)
        line([0,0,-15,-19,0,-39,15,-19,0,0],f,3)
        line([0,-12,-6,-20,0,-28,6,-20,0,-12],f,2)
        end()
      }
    }else if(k===2){
      for(let i=-2;i<=2;i++){
        at(0,25,i*.54)
        let h=64-abs(i)*12
        path([0,0,[-18,-h*.51,0,-h],[18,-h*.51,0,0]],null,f,3);end()
      }
      line([-31,31,[0,18,31,31]],f,3)
    }else if(k===3){
      line([-35,9,[-27,-11,-17,-8],[-24,-33,1,-34],[28,-35,26,-12],[47,-2,31,17],[19,27,12,12],[29,6,11,-5],[-2,19,-33,10]],f,4)
      line([4,-7,[-16,5,-11,-16],[2,-31,13,-17]],f,3)
      line([-21,19,[6,16,26,33]],f,3.5)
    }else if(k===4){
      for(let i=0;i<2;i++){
        at(0,0,PI*i)
        path([-27,-8,[-30,-39,12,-43,28,-11],[4,-21,-4,11,-27,-8]],null,f,3)
        D(-18,-18,3.2,f)
        line([29,-9,35,-23,38,-2,25,-8],f,3);end()
      }
    }else {
      star(0,0,37,null,7,0,f,3)
      star(0,0,12,f,7)
      for(let i=0;i<7;i++)D(37*sin(TAU*i/7),37*cos(TAU*i/7),3,f)
    }
    end()
  }
  function raw(i,x,y,d,r){
    let col=colors[i]
    at(x,y,TAU*r(),d)
    if(i===0)B(-9,-3,20,6,2,col,'#673619',1)
    else if(i===1)for(let k=0;k<4;k++)D(3*cos(k*PI/2),3*sin(k*PI/2),3,col,'#7f4712',.6)
    else if(i===2)arc(0,0,9,.4,2.8,col,5)
    else if(i===3||i===4){
      oval(0,0,5,10,col,'#6b2a1b',1);line([0,-6,0,8],i===4?'#9aab6b':'#ea6d68',1.2)
    }else{line([0,0,0,9],col,4);D(0,-3,4,col,'#451611',1)}
    end()
  }
  function dishes(){
    let r=rng(41)
    for(let i=0;i<3;i++){
      let y=ys[i]
      soft(113,y+13,85,66)
      D(110,y,52,grad(y-52,104,'#f9eaca','#e8eece','#8a9377'),ink,2)
      D(110,y,45,grad(y-48,95,'#4a3523','#c69f6c','#ecd3a2'),'#627c68',2)
      for(let n=0;n<82;n++){
        let a=r()*TAU,d=sqrt(r())*35
        raw(herbs[i],110+cos(a)*d,y+sin(a)*d,.56+r()*.5,r)
      }
    }
  }
  function ingredients(){
    if(!plates)plates=layer(176,378,()=>{at(-18,-108);dishes();end()},min(1.5,api.dpr||1))
    c.drawImage(plates,18,108,176,378)
    for(let i=0;i<3;i++){
      let y=ys[i]
      B(161,y-33,99,66,8,'#381916de',put[i]===need[i]?jade:'#efb269',1.3)
      T(stock[herbs[i]],210,y-13,18,cream)
      T(put[i]+' / '+need[i]+' 份',210,y+13,17,put[i]===need[i]?jade:gold)
    }
  }
  function carvings(){
    for(let k=0;k<3;k++){
      const y=ys[k]
      let sel=molds[k]===ch
      at(SX,y)
      soft(6,8,123,66)
      B(-103,-46,202,95,14,grad(-46,94,'#935225','#a66432','#622713','#341010'),ink,2.3)
      B(-100,-45,194,85,10,grad(-43,89,'#be7740','#904723'),'#e8985b',1.4)
      let r=rng(k+10)
      for(let n=0;n<48;n++){
        let v=r()*82-43
        line([-94,v,[20,v+r()*14,87,v]],n%2?'#50171540':'#faad6352',.8)
      }
      at(-44,-2)
      D(0,0,37,'#63301c','#dda163',2)
      ornament(molds[k],31,'#ffcb79')
      end()
      end()
    }
  }
  function dies(){
    if(!cast)cast=layer(286,380,()=>{at(-652,-104);carvings();end()},min(1.5,api.dpr||1))
    c.drawImage(cast,652,104,286,380)
    for(let k=0;k<3;k++){
      at(SX,ys[k])
      T(stamps[molds[k]],42,-2,20,cream)
      if(phase>=4&&molds[k]===ch)B(-103,-46,202,95,12,null,jade,3)
      end()
    }
  }
  function mortar(){
    soft(X+19,Y+19,240,201)
    if(!bowlImage)bowlImage=layer(360,360,()=>{
      let g=c.createRadialGradient(118,68,11,165,173,181)
      ;['#eee4cb','#e0d2ba','#7f8477','#4e443e'].forEach((s,i)=>g.addColorStop(i/3,s))
      D(180,180,175,g,ink,1.8)
      D(180,180,165,grad(14,310,'#d2c6b3','#fff5d3','#e0ceae'),'#fcf8dc',2)
      let h=c.createRadialGradient(191,218,19,174,190,157)
      h.addColorStop(0,'#a99572');h.addColorStop(.75,'#8d7556');h.addColorStop(1,'#3e362d')
      D(180,180,143,h,'#765d45',1.3)
      c.save();D(180,180,174,'#0000000b');c.clip()
      noise(360,360,17000,29,['#30241b2d','#fff5c52b'])
      c.restore()
      for(let n=0;n<3;n++)D(180,180,99+n*7,null,'#ffffff1d',1)
    },min(api.dpr||1,1.5))
    c.drawImage(bowlImage,X-180,Y-180,360,360)
    if(!powder)powder=layer(278,278,()=>{
      let r=rng(129)
      let total=put.reduce((a,b)=>a+b,0)
      for(let i=0;i<put.length;i++){
        if(!put[i])continue
        for(let n=0;n<put[i]*69;n++){
          let a=r()*TAU,d=sqrt(r())*(total>1?59:73),R=total>1?49:0
          raw(herbs[i],139+cos(i*TAU/3)*R+cos(a)*d,139+sin(i*TAU/3)*R+sin(a)*d,.6+r()*.75,r)
        }
      }
    })
    if(!put.some(Boolean)){
      T('点左边小碟',X,Y-8,22,cream,780)
      T('配齐香材',X,Y+21,19,cream)
    }
    const u=grind/(turns*TAU)
    at(X,Y,u*2.67)
    c.globalAlpha=1-.85*u;c.drawImage(powder,-139,-139,278,278)
    if(u>0){
      c.globalAlpha=u
      if(!powderDust)powderDust=layer(230,230,()=>{
        at(115,115)
        D(0,0,111,grad(-119,239,'#a46026','#c88236','#a3541c'),'#7d3e19',3)
        let r=rng(111)
        for(let k=0;k<660;k++){
          let d=sqrt(r())*110,a=r()*TAU
          D(d*cos(a),d*sin(a),r()*2,k%2?'#77260c66':'#fac87370')
        }
        end()
      })
      c.drawImage(powderDust,-115,-115,230,230)
    }
    end()
    if(phase===1){
      D(X,Y,130,null,'#3519117a',8)
      arc(X,Y,130,-PI*.5,-PI*.5+u*TAU,jade,8)
      if(!drag){
        arc(X,Y,85,-1.68,3.1,cream,3)
        arrow(X-84,Y+2,X-70,Y-51,cream)
      }
    }
    if(phase===0||phase===1){
      let x=drag?drag.x:X+78,y=drag?drag.y:Y-21
      at(x,y,-.71)
      soft(59,15,131,40)
      B(-15,-26,185,52,25,grad(-27,54,'#5e533d','#e3d4b0','#c9ba9a','#82785e','#524a3a'),'#51422d',1)
      oval(160,0,19,25,'#eee5c4','#938975',2)
      oval(158,-2,14,17,null,'#ad9a74',2)
      end()
    }else if(phase===2)badge('加黏粉和水',X,Y,146,'#693323')
    else {
      D(X,Y,116,grad(Y-115,223,'#ce9758','#8f5229','#593018'),'#8c5723',4)
      badge('选「'+stamps[ch]+'」模',X,Y,164)
    }
  }
  let crumbs
  function mold(){
    at(X,Y)
    soft(0,10,219,208)
    if(!won){
      D(0,0,163,metal(-160,320),ink,4);D(0,0,150,'#692c14',ink,3)
    }else{
      line([0,-128,-42,-169,57,-176,0,-128],'#a91319',7)
      D(0,-141,20,'#c0864d','#723515',4)
      D(0,-141,9,'#371823')
    }
    D(0,0,139,grad(-139,278,'#e3a964','#a65e2b','#743317'),'#3d1d15',2.5)
    D(0,-2,131,grad(-130,250,'#e0a769','#be7d46','#905126'),'#efa259',2)
    D(0,0,111,null,'#623117',3)
    D(0,2,111,null,'#e4ab64',2)
    for(let i=0;i<18+j*2;i++){
      let a=i*TAU/(18+j*2),x=121*cos(a),y=121*sin(a)
      D(x,y,4,'#723516','#e0a66a',1.5)
    }
    at(0,4);ornament(ch,92,'#f1bd77');end()
    ornament(ch,92,'#703216')
    if(!crumbs)crumbs=layer(270,270,()=>{
      at(135,135)
      let r=rng(11)
      for(let i=0;i<920;i++){
        let d=sqrt(r())*131,a=r()*TAU
        D(d*cos(a),d*sin(a),.3+r(),i%2?'#411c132e':'#efbf7654')
      }
      end()
    })
    c.drawImage(crumbs,-135,-135,270,270)
    end()
    for(let p of pressed){D(p.x,p.y,25,'#603219c9');target(p.x,p.y,20)}
    if(drag){
      at(drag.x,drag.y,-.15)
      B(-64,-14,128,28,8,metal(-14,28),ink,2)
      end()
    }
  }
  function picture(){
    ingredients();dies()
    if(phase<4)mortar();else mold()
    let u=phase===0?put.reduce((a,b)=>a+b,0)+' / '+need.reduce((a,b)=>a+b,0)+' 份':phase===1?floor((grind+.06)/TAU)+' / '+turns+' 圈':phase===4?'余 '+pressed.length+' 处':stamps[ch]+'印'
    heads(['配香','研末','和泥','挑模','压印'][phase],['点左边小碟，一次一份，配齐目标份数','按住钵内绕圈研磨，填满青色环','点钵心，加入黏粉与水和成香泥','在右侧选出「'+stamps[ch]+'」木模','划过每个金圈，把香泥按平压实'][phase],u,phase<3?'香材与份数仅供游戏演示。研细合匀后，再用黏粉和水调和。':'压实后脱模，香牌还需阴干。纹样来自模具里的凹凸变化。')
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
    picture()
    c.restore()
  }
  function inspect(){return {level,done,won,errors,need:need.slice(),put:put.slice(),turns,phase,mold:molds.indexOf(ch),pressed:pressed.map(p=>({...p}))}}
  return {reset,step,draw,input,inspect,isActive:()=>active}
}

