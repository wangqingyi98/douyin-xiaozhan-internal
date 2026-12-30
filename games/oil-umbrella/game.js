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
  const X=408,Y=291,center=xy(X,Y)
  const pigments=['#a92329','#195858','#e3841e','#263043']
  const hues=['#ffeac0','#ffffd7','#ffd4b0','#fcdfbb','#e8d9ae','#f0dbab']
  const palette=[[735,225],[835,225],[735,340],[835,340]]
  let count,gaps,put,seams,phase,flowers,dye,painted,oil,stock
  const pos=(a,r)=>xy(X+r*sin(a),Y-r*cos(a))
  function plan(){
    count=16+ch*2+j*2
    let n=1+floor((ch+j+1)/3)
    gaps=Array.from({length:n},(_,i)=>floor(i*count/n)+(j?j:0))
    put=0;phase=0;dye=null;painted=[];oil=0;stock=null
    seams=Array.from({length:n+1},(_,i)=>pos((i+.31+j*.11)*TAU/(n+1),144))
    n=3+floor((j+ch)/2)
    flowers=Array.from({length:n},(_,i)=>{
      const a=TAU*(i+.5)/n+j*.25,r=107+9*sin(i*PI*.83)
      return {...pos(a,r),a}
    })
  }
  function clue(){
    if(phase===0)return {from:center,to:pos(gaps[put]*TAU/count,173)}
    if(phase===1)return {from:seams[0]}
    if(phase===2)return {from:flowers[painted.length]}
    if(phase===3)return {from:pos(oil,136)}
    return {from:xy(786,399),to:xy(786,181)}
  }
  function input(type,x,y,k=1){
    if(done)return
    let a=clue(),f=a.from
    if(type==='down'&&!drag){
      if(phase===2){
        let idx=palette.findIndex(([u,v])=>hypot(x-u,y-v)<49)
        if(idx>=0){dye=idx;ping(x,y,'drop');return}
      }
      if(phase===3&&hypot(x-X,y-Y)>57&&hypot(x-X,y-Y)<193){
        drag={k,x,y,last:Math.atan2(y-Y,x-X)};return
      }
      if(phase===4&&abs(x-786)>76||phase!==4&&hypot(x-X,y-Y)>201)return
      active=true
      if(hypot(f.x-x,f.y-y)>43){
        if(phase===2&&dye===null)say('先点右边喜欢的颜色')
        else if(phase<3)spoil('对准伞面上闪动的金圈')
        return
      }
      if(phase===0||phase===4)drag={k,x,y}
      else if(phase===1){
        seams.shift();ping(x,y,'stamp')
        if(!seams.length)phase=2
      }else if(phase===2){
        if(dye===null){say('先点右边的颜料碟');return}
        painted.push(dye);ping(x,y,'splash')
        if(painted.length===flowers.length)phase=3
      }
    }else if(drag&&drag.k===k){
      if(type==='cancel'){drag=null;return}
      if(type==='move'){
        drag.x=x;drag.y=y
        if(phase===3){
          let angle=Math.atan2(y-Y,x-X),d=angle-drag.last
          d=Math.atan2(sin(d),cos(d));drag.last=angle
          if(abs(d)<.8&&hypot(x-X,y-Y)>56&&hypot(x-X,y-Y)<206)oil+=abs(d)
          if(oil>=TAU-.1){phase=4;drag=null;ping(x,y,'good')}
        }
      }else if(type==='up'){
        drag=null
        if(phase===3)return
        if(hypot(x-a.to.x,y-a.to.y)<51){
          if(phase===0){put++;ping(x,y,'zip');if(put===gaps.length)phase=1}
          else{api.sfx('splash');finish(true,count+' 根竹骨 · 雨伞撑开')}
        }else if(hypot(x-f.x,y-f.y)>30)spoil(phase===0?'伞骨要对齐亮着的末端':'往上推到顶，让伞托扣紧')
      }
    }
  }
  function motif(col,index){
    let accent=pigments[(index+2)%4]
    if(ch===0){
      line([-46,20,[-11,10,19,-41,49,-36]],'#48211c',4.2)
      line([-13,3,[-6,-20,-22,-32]],'#48211c',2.4)
      for(let k=0;k<4;k++){
        let x=[-20,8,35,-31][k],y=[-19,-2,-31,22][k]
        at(x,y,.48*k,k===0?1.22:k===3?.58:.82)
        for(let i=0;i<5;i++){
          at(0,0,TAU*i/5)
          oval(0,-11,8.4,9.8,col,'#48130f38',.7)
          D(0,-6,1.75,gold);end()
        }
        D(0,0,4,'#f7b734');end()
      }
    }else if(ch===1){
      for(let i=-1;i<=1;i++){
        let x=i*17
        line([x-15,44,x+11,-45],col,5.2)
        for(let k=0;k<3;k++){
          let a=x-11+k*9,b=28-k*31
          line([a-4,b-1,a+4,b+1],ink,1.4)
          let s=(i+k)%2?1:-1
          path([a,b,[a+s*9,b-15,a+s*36,b-9],[a+s*17,b-12,a,b]],col)
          path([a,b,[a+s*18,b-6,a+s*26,b+11],[a+s*17,b+9,a,b]],col)
        }
      }
    }else if(ch===2){
      oval(0,25,46,12,'#28634c')
      for(let i=-3;i<=3;i++){
        at(0,23,i*.43)
        let h=62-abs(i)*8
        path([0,0,[-23,-h*.59,0,-h],[25,-h*.47,0,0]],col,cream,1.6)
        end()
      }
      oval(0,14,11,4,gold)
    }else if(ch===3){
      at(0,0,.4)
      path([-27,-3,[-38,-14,-43,-22,-57,-17],[-47,1,-60,19,-54,18],[-41,23,-34,11,-27,6]],col)
      path([-37,0,[-2,-28,33,-25,51,1],[24,30,-15,16,-37,0]],col)
      D(32,-5,5,cream);D(33,-5,2.8,ink)
      for(let i=0;i<4;i++)arc(-16+i*9,0,9,-1.12,1.12,cream,1.5)
      path([-23,3,-38,24,4,13],accent);end()
    }else if(ch===4){
      line([-6,12,-46,33],ink,2)
      path([-21,18,[11,23,21,-2,32,-25],[15,-31,3,-8,-21,18]],'#fff9dc',ink,1.6)
      path([-5,11,[-55,-19,-29,-51],[10,-18,12,-10,-5,11]],col,ink,1.4)
      for(let k=0;k<4;k++)line([-7,4,-29+k*3,-20-k*6],cream,1.1)
      D(32,-25,6,'#ba1911')
      path([32,-23,54,-18,36,-27],ink)
    }else{
      line([-46,4,[-33,-23,-14,-13],[-12,-42,18,-31],[32,-28,27,-10],[52,-14,48,14],[35,26,25,14]],col,5)
      line([-34,16,[-19,-5,-4,13],[0,33,39,27]],col,4)
      line([7,-15,[-4,-10,8,1],[39,2,7,19]],col,3)
      D(-24,-26,7,accent)
    }
  }
  function canopy(){
    if(!stock)stock=layer(384,384,()=>{
      at(192,192)
      let pts=[]
      for(let i=0;i<count;i++){
        let a=i*TAU/count,b=a+TAU/count
        let x=184*sin(a),y=-184*cos(a),u=184*sin(b),v=-184*cos(b)
        path([0,0,x,y,u,v],i%2?hues[ch]:'#e7c778','#67422354',1)
        pts.push(x,y)
      }
      c.save();path(pts,'#fbe5aa35','#853222',6);c.clip()
      glow(-29,-54,209,'#fffde294','#ef952600')
      at(-192,-192);noise(384,384,12600,33,['#4c220a1f','#fff6dd49']);end()
      c.restore()
      D(0,0,165,null,'#96381e',2)
      D(0,0,161,null,'#e69335',1.5)
      for(let i=0;i<count;i++){
        let a=TAU*i/count
        at(0,0,a)
        line([0,0,0,-183],'#69412271',2)
        line([1,0,1,-182],'#ffffe891',1.2)
        D(0,-172,3.3,'#89301e')
        end()
      }
      end()
    },min(1.5,api.dpr||1))
    c.drawImage(stock,-192,-192,384,384)
  }
  function frame(){
    let open=phase!==4?1:won?1:.15+.85*(drag?norm((399-drag.y)/218):0)
    soft(X+13,Y+22,243*open,213)
    at(X,Y,won?.07*sin(2.6*finalAge):0,open,1)
    for(let i=0;i<count;i++){
      let a=i*TAU/count
      if(gaps.slice(put).includes(i)){
        if(phase===0){
          at(0,0,a)
          c.setLineDash([4,7]);line([0,0,0,-182],ink,2.3)
          end()
        }
        continue
      }
      at(0,0,a)
      B(-3,-190,6,191,2,'#b87735','#5d3419',1.4)
      line([-1,-183,-1,0],'#fbd087',2)
      B(-5,-192,10,14,3,metal(-191,12),ink,1.1)
      B(-4,-99,8,11,1,'#963521',ink,1.2)
      end()
    }
    if(phase===0){
      for(let r of [84,92,110]){
        let p=[]
        for(let i=0;i<=count;i++)if(!gaps.slice(put).includes(i%count)){
          let a=i*TAU/count
          p.push(r*sin(a),-r*cos(a))
        }
        if(p.length)line(p.concat(p.slice(0,2)),r===84?'#f8d489':'#a53323',3)
      }
      if(drag)line([0,0,drag.x-X,drag.y-Y],'#66381d',7)
    }else{
      canopy()
      if(phase===1){
        for(let p of seams)D(p.x-X,p.y-Y,9,'#96471c55','#fff7b6',2)
      }
      for(let i=0;i<painted.length;i++){
        let p=flowers[i]
        at(p.x-X,p.y-Y,p.a,.97)
        motif(pigments[painted[i]],painted[i]);end()
      }
      if(phase>=3){
        let u=min(TAU,oil)
        if(u>.01){
          c.save();c.beginPath();c.moveTo(0,0);c.arc(0,0,182,-PI*.5,u-PI*.5)
          c.closePath();c.clip()
          B(-182,-182,364,364,0,grad(-182,365,'#ffe08610','#fff9d565','#ef990724','#ffd2314a'))
          c.restore()
        }
      }
    }
    D(0,0,29,'#58291a',ink,2)
    D(0,0,23,metal(-23,46),'#bd5028',2)
    D(0,0,15,'#982e20',ink,1.5)
    D(-2,-3,7,'#dd8457')
    end()
    if(won){
      for(let i=0;i<43;i++){
        let d=36+((i*137+t*(47+i))%137),a=i*21.16,v=pos(a,d)
        D(v.x,v.y,i%3+3,'#9fc4ba96','#fffcde',1.3)
      }
    }
  }
  function tools(){
    if(phase===4){
      soft(793,329,52,167)
      B(778,125,16,345,5,metal(125,345),ink,2)
      B(767,424,38,47,11,grad(424,51,'#c5662a','#712815'),ink,2)
      let y=won?181:drag?clamp(drag.y,181,399):399
      B(760,y-16,52,32,8,metal(y-15,30),ink,2)
      for(let s of [-1,1])line([786+9*s,y,786+s*(80-(y-181)*.28),146],'#9a512a',6)
      return
    }
    if(phase===0){
      at(738,277,.24)
      for(let i=0;i<5;i++){
        at(i*18,0,(i-2)*.065)
        B(-4,-108,11,247,4,grad(-102,242,'#d89b4b','#ffe2a4','#a96129'),ink,1.4)
        for(let k=0;k<4;k++)B(-4,-69+k*56,11,4,2,'#70401c')
        end()
      }
      B(-19,-5,116,22,5,grad(-5,24,'#63151b','#b53529','#661114'),ink,1.6)
      end()
      badge('竹骨',769,453,112)
    }else{
      for(let i=0;i<4;i++){
        const [x,y]=palette[i]
        soft(x+2,y+6,67,60)
        D(x,y,44,'#e6dec7','#38576a',2)
        D(x,y,38,'#cbc8b3','#7b8474',2)
        D(x,y,34,pigments[i])
        arc(x,y,30,3.63,4.34,'#fffada8f',2)
        if(i===dye)D(x,y,47,null,jade,3)
      }
      badge(phase===2?'点碟蘸色':'国色四碟',783,428,148)
    }
  }
  function picture(){
    frame();tools()
    if(!done){
      if(phase===3){
        D(X,Y,134,null,'#381d168a',7)
        arc(X,Y,134,-PI*.5,oil-PI*.5,jade,7)
      }
      let q=clue(),f=q.from,v=q.to
      if(v){
        D(v.x,v.y,22,'#205847b8');target(v.x,v.y,23,jade)
        arrow(f.x,f.y,v.x,v.y,ink)
      }
      D(f.x,f.y,24,'#7927188f');target(f.x,f.y,23)
      if(phase===2&&dye!==null)D(f.x,f.y,13,pigments[dye],cream,2)
    }
    heads(['穿骨','裱纸','绘伞','刷油','试撑'][phase],['从伞心拖出竹骨，送到边沿的青圈','点金圈，顺次把伞纸压合在骨上',dye===null?'先点右侧颜料碟，选一种喜欢的颜色':'点伞面金圈落笔，也可换色再画','手指沿着伞面绕一圈刷油','桐油已干，上推右侧伞托把伞撑开'][phase],[put+' / '+gaps.length+' 根','余 '+seams.length+' 处',painted.length+' / '+flowers.length+' 笔',round(100*norm(oil/TAU))+' %',won?'滴水滚落':'向上推'][phase],['穿绞连起伞骨，骨架展开后，各根竹篾共同支撑伞面。','伞纸沿骨架一层层裱合，伞骨间要留出收拢的余量。','花色由你搭配，笔触顺着展开的扇面排布。','绘好的伞面刷上桐油，充分晾干后再试撑。','竹骨张开，伞面绷起，雨珠沿伞沿滚落。'][phase])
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
  function inspect(){return {level,done,won,errors,phase,next:JSON.parse(JSON.stringify(clue())),painted:painted.slice(),put,oil}}
  return {reset,step,draw,input,inspect,isActive:()=>active}
}

