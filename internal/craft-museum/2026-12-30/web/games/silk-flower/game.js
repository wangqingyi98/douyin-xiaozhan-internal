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
  let stage,twist,turns,nicks,snipped,spots,palette,petals,N,holes,tilt
  const hues=[
    ['#f2a1af','#db4465','#8e1e40'],['#fff7d4','#ebbb9a','#904f47'],
    ['#feb3da','#d75399','#711b49'],['#ffe484','#ee982d','#ac4323'],
    ['#ff9282','#de3031','#771933'],['#cbbffb','#8273bc','#46386e']
  ]
  const H=xy(653,294)
  let arrangement,plank,fibres
  function design(){
    stage=twist=snipped=0
    turns=1+(ch>=2?1:0)+(ch>=4&&j>2?1:0)
    N=[5,6,8,12,9,7][ch]+(j%3)
    palette=hues[ch];tilt=level===1?0:(j-2)*.18
    nicks=Array.from({length:1+(ch>0?1:0)+(ch>2?1:0)+(ch>4?1:0)},(_,i,a)=>0)
    nicks=nicks.map((_,i)=>round(295+(i-(nicks.length-1)*.5)*(ch>4?68:78)+j*4))
    if(ch===2||ch===5)nicks.reverse()
    holes=min(1+floor((level-1)/5),N-2)
    spots=Array.from({length:N},(_,i)=>{
      const a=tilt+i*TAU/N,r=112
      return {x:H.x+sin(a)*r,y:H.y-cos(a)*r,i,a,filled:true}
    })
    for(let i=0;i<holes;i++)spots[floor(i*N/holes)].filled=false
    petals=[];fibres=[];arrangement=null
  }
  const twistY=()=>twist%2?200:388
  function input(type,x,y,k=1){
    if(done)return
    if(type==='cancel'){if(drag&&drag.k===k)drag=null;return}
    if(type==='down'&&!drag){
      active=true
      if(stage===0){
        if(abs(x-117)>81||abs(y-twistY())>82){say('从铜环起手，沿箭头搓动');return}
        drag={k,x,y,sy:y,p:0};api.sfx('slide')
      }else if(stage===1){
        if(abs(x-261)>90||abs(y-299)>171)return
        if(abs(y-nicks[snipped])>27){spoil('剪偏了，对准金色横线');return}
        ping(260,y,'snare')
        if(++snipped===nicks.length){stage=2;api.sfx('zip')}
      }else if(hypot(x-259,y-299)<96)drag={k,x,y}
    }else if(drag&&k===drag.k){
      drag.x=x;drag.y=y
      if(!stage){
        let p=norm((drag.sy-y)*(twist%2?-1:1)/171)
        if(floor(p*6)!==floor(drag.p*6))api.sfx('tick',.39)
        drag.p=p
      }
      if(type==='up'){
        if(!stage){
          if(drag.p>.78){
            ping(118,y,'pop');twist++;if(twist>=turns)stage=1
          }else say('这一趟再搓长一些')
        }else{
          const g=spots.find(i=>!i.filled&&hypot(i.x-x,i.y-y)<56)
          if(g){
            g.filled=true;ping(g.x,g.y,'bell')
            if(spots.every(i=>i.filled))finish(true,N+' 片绒瓣 · 打尖 '+snipped+' 次')
          }else say('拖到虚线花瓣的中心')
        }
        drag=null
      }
    }
  }
  function bloomTex(i){
    if(petals[i])return petals[i]
    const shade=i===1?hues[(ch+2+j)%6]:palette
    return petals[i]=layer(160,206,()=>{
      const q=rng(level*241+i)
      at(80,192)
      const radius=u=>{
        const v=pow(max(0,sin(PI*u)),[.44,.66,.79,.58,.46,.74][ch])
        return v*([56,43,45,23,55,57][ch]+2*j)*(.71+.53*u)*(1+.09*sin(21*u+j))
      }
      for(let m=0;m<590;m++){
        const u=m/592,y=-177*u
        let w=radius(u)
        const left=-w-q()*6,right=w+q()*5
        line([left,y+q()*4,[0,y+6*u-1.4,right,y+q()*4]],shade[m%4?1:2],1.25)
      }
      for(let m=0;m<1400;m++){
        let u=q(),y=-177*u,w=radius(u),x=w*(q()*2-1)
        let edge=abs(x)/(w||1)
        const color=x<-w*.1&&edge<.86?shade[0]:x>w*.59?shade[2]:shade[floor(q()*3)]
        line([x,y,[x+sin(x*.1)*3,y-8,x*(.93+q()*.12),y-6-10*q()]],color+(m%3?'99':'63'),.55+.89*q())
      }
      line([0,0,[4,-46,-8,-103,0,-160]],shade[0]+'aa',2.8)
      end()
    },1.45)
  }
  function petal(x,y,a,z,i=0){
    at(x,y,a,z);c.drawImage(bloomTex(i),-80,-192,160,206);end()
  }
  function leaf(x,y,a,z){
    at(x,y,a,z)
    path([0,0,[-64,-53,-33,-116,1,-163],[48,-83,38,-40,0,0]],grad(-169,175,'#94bc83','#3c7965','#184431'),'#2c4a34',2)
    for(let i=0;i<27;i++)for(let k of [-1,1])line([0,-17-i*4,[k*15,-27-i*4,k*27*sin((i+4)*.096),-33-i*4]],i%2?'#bade985e':'#12583b9c',1.2)
    line([0,8,-1,-151],'#bcd891',2);end()
  }
  function fixedFlower(){
    const {x,y}=H
    soft(x+8,y+23,250,191)
    at(x,y)
    for(let k of [-1,1]){
      at(0,0,-1.1+k*.11)
      B(-6,1,12,255,6,metal(1,254),'#5d2e19',1)
      end()
    }
    for(let i=0;i<3+j%2;i++)leaf(0,0,.7+i*1.72+tilt,1.08+i*.045)
    if(ch>=2||j>=3)for(let i=0;i<N;i++)petal(0,0,tilt+(i+.5)*TAU/N,.94,1)
    for(let s of spots){
      at(0,0,s.a)
      if(s.filled)petal(0,-5,0,.86+.024*sin(j+s.i))
      else{
        c.setLineDash([5,6])
        path([0,-38,[-64,-92,-42,-138,0,-161],[54,-135,51,-77,0,-38]],'#291512aa','#fff0ba',2.2)
        c.setLineDash([])
        if(stage!==2)star(0,-111,11,gold)
      }
      end()
    }
    if(ch>=4)for(let i=0;i<N;i++)petal(0,0,(i+.54)*TAU/N,.42,1)
    D(0,0,34,grad(-34,68,'#ffd66f','#884320'))
    for(let i=0;i<36;i++){
      let a=i*2.399,r=sqrt(i)*6.2
      D(r*cos(a),r*sin(a),5.4,'#e6a935','#71331b',1)
      D(r*cos(a)-1.4,r*sin(a)-2.4,2.1,'#fff1a2')
    }
    end()
  }
  function flower(){
    const key=(stage===2?100:0)+spots.filter(p=>p.filled).length
    if(!arrangement||arrangement.key!==key){
      const image=layer(580,443,()=>{
        at(-375,-71);fixedFlower();end()
      },min(api.dpr||1,1.5))
      arrangement={key,image}
    }
    c.drawImage(arrangement.image,375,71,580,443)
    if(stage===2)for(let p of spots)if(!p.filled)target(p.x,p.y,25)
    if(j>1)for(let k of [0,1]){
      let x=827+37*k,y=361+22*k
      at(x,y,sin(t*2+k)*.085)
      line([0,-69,0,55],'#d49d4e',3)
      for(let l=0;l<5;l++){D(0,l*14,6,'#e1c390','#8b6036',1);D(-1.7,l*14-2,2,cream)}
      oval(0,71,8,15,'#84ab7e','#fff6ad',1)
      end()
    }
  }
  function slab(){
    soft(228,350,239,204)
    at(240,290,-.025)
    B(-166,-174,335,369,15,grad(-170,360,'#5c301c','#ae6b36','#642e25'),'#3c1b15',3)
    B(-159,-169,321,348,9,grad(-169,340,'#cc9d69','#a76e40','#cc935a'),'#e0b582',2)
    let rand=rng(180)
    for(let k=0;k<68;k++){let y=rand()*342-165;line([-150,y,[0,y+5,140,y]],'#4d211627',1)}
    end()
  }
  // Keep the hundreds of individual strands in two endpoint textures.
  // During rolling we compress both textures continuously while animating the copper pair.
  function threadLayer(progress){
    let key=snipped?1+snipped:progress
    if(!fibres[key])fibres[key]=layer(220,302,()=>{
      at(-150,-144)
      let r=rng(645+level)
      for(let i=0;i<610;i++){
        let u=i/610,y=158+u*272
        let w=mix(90,51+7*sin(PI*u),progress),cut=nicks.some((m,k)=>k<snipped&&abs(y-m)<31)
        if(cut)w*=.38+abs(y-nicks.find((m,k)=>k<snipped&&abs(y-m)<31))/50
        const d=i*.35+progress*18
        line([258-w-r()*7,y,[261,y+sin(d)*progress*20,260+w+r()*7,y+progress*3*cos(d)]],palette[(i+1)%5===0?2:i%5===1?0:1],1.45)
      }
      end()
    },min(api.dpr||1,1.45))
    return fibres[key]
  }
  function silkStrip(progress){
    const width=mix(1,.64,progress)
    if(progress<1){
      at(260,295,0,width,1)
      c.drawImage(threadLayer(0),-110,-151,220,302)
      end()
    }
    if(progress>0){
      at(260,295,0,width/.64,1)
      c.globalAlpha=progress
      c.drawImage(threadLayer(1),-110,-151,220,302)
      end()
    }
    for(let i=0;i<2;i++){
      let p=[]
      for(let y=133;y<=451;y+=2)p.push(260+(9-progress*4)*sin((y-132)*(.075+.19*progress)+i*PI+18*progress),y)
      line(p,'#723827',3.8);line(p,'#ffce85',2)
    }
  }
  function work(){
    if(!plank)plank=layer(478,440,()=>{at(0,-85);slab();end()},min(api.dpr||1,1.5))
    c.drawImage(plank,0,85,478,440)
    if(stage<2){
      const progress=stage?1:(twist+(drag?drag.p:0))/turns
      silkStrip(progress)
      if(!stage){
        const y=twistY(),k=drag?drag.p:0,v=mix(y,588-y,k)
        line([118,171,118,418],'#63301f',12)
        line([118,171,118,418],'#cc965e',5)
        arrow(118,y,118,588-y)
        D(118,v,27,metal(v-27,54),'#512419',3);D(118,v,14,'#533020',cream,2)
        target(118,v,32)
        badge('滚绒 '+twist+' / '+turns,249,148,130)
      }else{
        nicks.forEach((v,k)=>{
          if(k<snipped)return
          line([184,v,340,v],snipped===k?gold:'#fff3bc6b',3)
          if(snipped===k)target(260,v,29)
        })
        const y=nicks[snipped]
        for(let k of [-1,1]){
          let b=k*(.19+.045*sin(t*7))
          at(163,y,b)
          oval(-39,0,23,14,null,'#8a3e1e',10)
          oval(-39,-2,23,14,null,cream,4)
          path([-18,3,0,-7,76,-3,9,6],grad(-8,16,'#f2e6c7','#8c8583'),'#55382c',1.3)
          end()
        }
        D(163,y,6,gold,'#5c321f',1.6)
      }
    }else{
      if(!won){
        const a=drag?drag:xy(258,300)
        if(!drag)arrow(316,304,398,300)
        petal(a.x,a.y+77,0,.9)
        if(!drag)target(259,300,61)
      }
      badge('成瓣 '+spots.filter(s=>s.filled).length+' / '+N,229,155,153)
    }
    if(won){
      for(let i=0;i<5;i++)petal(239,301,i*TAU/5,.58,1)
      D(239,301,16,metal(285,32))
    }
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
    work();flower()
    heads(['滚绒','打尖','传花'][stage],['沿金箭头拖动铜环，搓紧绒条','点绒条上的金线，修出花瓣尖','拖动左边的绒瓣，补上花心外空位'][stage],N+' 瓣花簪',
      ['铜丝夹住排匀的蚕丝，滚成细密的绒条','打尖时修去多余绒毛，花瓣的长短随剪口变化','绒条经修剪定形后，再把花瓣围拢成花'][stage])
    c.restore()
  }
  function inspect(){return {level,done,won,errors,stage,twist,turns,nicks:[...nicks],snipped,spots:spots.map(z=>({...z})),N}}
  return {reset,step,draw,input,inspect,isActive:()=>active}
}

