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
  let rub,acts,act,colours,baseBlock,sample,prints,inks,designKey
  const X=365,Y=292,black='#201719',paper='#fff2ca'
  const words=['福','乐','安','顺','满','春']
  const phaseNames=['平底刀','木版上色','对准纸角','刷印纸背','揭纸','湿纸上碑','轻捶入纹','纸上扑墨']
  function plan(){
    rub=ch===2||ch===5;act=0;acts=[]
    const p=(kind,a,b,x,y,layer=0)=>acts.push({kind,from:xy(a,b),to:x?xy(x,y):null,layer})
    const offset=(i,mode)=>p(mode,152+94+(j+i)%4*19,155+57+(j*3+i)%4*12,152,155,i)
    if(rub){
      colours=[black];offset(0,5)
      let n=ch===2?3+j:6+j
      for(let i=0;i<n;i++){
        let a=TAU*i/n+.2
        p(6,X+125*cos(a),Y+87*sin(a))
      }
      let rows=ch===5||j>2?3:2,cols=3+floor(j/3)
      for(let k=0;k<rows;k++)for(let l=0;l<cols;l++)p(7,X+((k%2?cols-1-l:l)-(cols-1)*.5)*343/(cols-1),Y+(k-(rows-1)*.5)*207/(rows-1))
      p(4,569,424,199,192)
    }else{
      let n=ch===0?1+floor(j/2):ch===3?3+floor(j/3):1+floor(j/4)
      colours=[black,['#b82118','#c74925','#c53522'][j%3],'#df951b','#277365'].slice(0,n)
      if(ch===1||ch===4){
        for(let i=0;i<2+floor(j/2)+(ch===4?2:0);i++){
          let dir=i%2===0?1:-1,x=dir>0?182:551,y=169+floor(i/2)*109
          p(0,x,y,x+dir*(61+j*2),y+38-(i%3)*35)
        }
      }
      for(let i=0;i<n;i++){
        p(1,i%2?590:152,292,i%2?152:590,292,i)
        offset(i,2);p(3,X,155,X,434,i);p(4,569,424,199,192,i)
      }
    }
    baseBlock=sample=null;prints=[];inks=[]
    designKey=words[j]
  }
  function current(){return acts[min(act,acts.length-1)]}
  function next(a){
    ping(a.from.x,a.from.y,['zip','slide','drop','hat','slide','splash','stamp','tap'][a.kind])
    act++
    if(act===acts.length)finish(true,rub?'传拓成纸 · '+acts.filter(x=>x.kind===7).length+' 拍':'木版刷印 · '+colours.length+' 版')
  }
  function input(type,x,y,k=1){
    if(done)return
    let a=current(),u=a.from,v=a.to
    if(type==='down'&&!drag){
      if(x<99||x>634||y<106||y>475)return
      active=true
      if(hypot(x-u.x,y-u.y)>(v?42:48)){spoil('从金圈指示的地方动手');return}
      if(v)drag={k,x:u.x,y:u.y,progress:0}
      else next(a)
    }else if(drag&&drag.k===k){
      if(type==='cancel'){drag=null;return}
      let dx=v.x-u.x,dy=v.y-u.y
      let t=norm(((x-u.x)*dx+(y-u.y)*dy)/(dx*dx+dy*dy))
      drag.progress=t
      drag.x=x;drag.y=y
      if(type==='up'){
        let d=hypot(v.x-x,v.y-y)
        drag=null
        if((a.kind===2||a.kind===5)?d<35:(t>.72&&d<86))next(a)
        else if(hypot(x-u.x,y-u.y)>20)spoil(a.kind===2||a.kind===5?'纸角偏了，再对一次':'顺箭头方向一气刷到底')
      }
    }
  }
  function art(layer,mono=null,upto=Infinity){
    const outline=mono||colours[0],edge=layer<0||layer===0||mono?outline:null
    const paintFor=i=>mono||i>upto?null:layer===i||layer<0?colours[i]:null
    const red=paintFor(1),amber=paintFor(2),green=paintFor(3)
    const brush=(pts,w=3.7)=>line(pts,edge,w)
    if(rub){
      if(ch===2){
        B(-139,-121,278,242,12,null,edge,7);B(-130,-112,260,224,5,null,edge,2)
        c.save();c.fillStyle=edge;c.font='900 208px '+(api.font||'serif');c.textAlign='center';c.textBaseline='middle'
        c.fillText(designKey,0,4,214);c.restore()
        for(let s of [-1,1])for(let i=-1;i<=1;i++){
          at(171*s,i*74,PI/4)
          B(-18,-18,36,36,4,null,edge,4)
          D(0,0,9,null,edge,3);end()
        }
      }else{
        D(0,0,124,null,edge,6);D(0,0,114,null,edge,2)
        for(let s of [-1,1]){
          at(0,0,0,s,1)
          for(let i=0;i<5;i++){
            brush([8,31-i*8,[47,15-i*7,72,-10-i*11],[95,20-i*12,41,42-i*3]],4)
          }
          for(let i=0;i<4;i++)brush([0,16,[4+9*i,52,17+12*i,69],[7+12*i,91,0,101]],4)
          for(let i=0;i<4+j;i++)D(147+i%2*21,85-170*i/(3+j),8,null,edge,4)
          end()
        }
        brush([-13,18,[-18,-54,-1,-87],[17,-99,31,-85],46,-77,19,-70,[4,-52,12,-19]],6)
        D(12,-83,3,edge)
      }
      return
    }
    B(-196,-125,392,250,5,null,edge,3)
    for(let sx of [-1,1])for(let sy of [-1,1]){
      at(sx*188,sy*117,0,-sx,-sy)
      brush([0,41,0,0,47,0,47,10,17,10,17,19,28,19,28,23,3,23],2.5)
      end()
    }
    if(ch===0){
      at(0,0,(j-2)*.049)
      path([-107,-1,[-135,-28,-148,-72,-167,-65],[-176,-30,-149,-12,-150,0],[-147,32,-176,38,-169,72],[-132,64,-112,27,-107,-1]],red,edge,4)
      path([-97,-23,[-34,-101,50,-90,113,-36],[167,-31,164,8,135,24],[45,87,-59,82,-113,18]],amber,edge,4)
      path([74,-53,[156,-51,175,-3,144,19],[104,50,51,53,74,-53]],red,edge,4)
      D(113,-24,15,edge&&!mono?paper:null,edge,3);D(116,-24,8,edge)
      for(let k=0;k<6;k++)for(let i=0;i<3;i++)arc(-75+24*k,-25+i*23+7*(k%2),14,-1.41,1.41,edge,2.7)
      path([-57,-58,[-17,-123,52,-110,76,-63],[13,-85,-12,-67,-57,-58]],red,edge,3)
      path([58,13,[30,26,22,68,-13,88],[32,96,57,61,58,13]],red,edge,3)
      brush([133,3,[173,3,171,24],[171,36,160,37]],3)
      for(let i=0;i<4;i++)brush([-93+58*i,85,[-72+58*i,73,-55+58*i,89],[-44+58*i,101,-29+58*i,88]],3)
      end()
    }else if(ch===1||ch===3){
      let n=6+j
      for(let s of [-1,1]){
        at(0,0,0,s,1)
        for(let i=-1;i<=1;i++){
          at(54,0,i*.52)
          path([0,2,[38,-37,73,-37,106,0],[78,32,44,38,0,2]],green,edge,3)
          brush([0,2,98,0],2.4)
          for(let k=0;k<4;k++)brush([21+k*13,0,44+k*13,-14],2)
          end()
        }
        end()
      }
      for(let k=0;k<2;k++)for(let i=0;i<n;i++){
        at(0,0,TAU*(i+k*.5)/n,k?.62:1)
        path([0,0,[-24,-15,-39,-69,-26,-90],[-9,-111,0,-93],[20,-120,29,-83],[32,-36,15,-12,0,0]],k?amber:red,edge,3.5)
        brush([0,-22,[-13,-52,-4,-78]],2.5);end()
      }
      D(0,0,26,red,edge,4)
      for(let i=0;i<10;i++)D(16*cos(i*PI/5),16*sin(i*PI/5),3,edge)
    }else{
      for(let i=0;i<3;i++){
        let x=-141+i*100
        brush([x-41,38,[x-4,-99,x+24,-85+i*9],[x+36,-109,x+82,3]],4)
        for(let k=0;k<6;k++)brush([x+k*12,1,[x+k*10+2,-21,x+k*7+15,-33]],2)
      }
      D(130,-57,26,red,edge,4)
      path([-116,36,[-35,57,99,51,145,30],87,70,-76,70],red,edge,4)
      path([-33,37,-33,-57,[10,-3,76,29]],edge&&!mono?paper:null,edge,4)
      for(let i=0;i<6;i++)brush([-151+48*i,91,[-98+48*i,82,-63+48*i,92]],2)
    }
  }
  function plank(){
    return layer(488,360,()=>{
      at(244,180)
      B(-237,-174,474,350,10,grad(-174,340,...(rub?['#302728','#454547','#1a2227']:['#4d2218','#682d15','#301111'])),ink,2)
      B(-232,-168,464,329,5,grad(-162,331,...(rub?['#777a7e','#505864','#777574']:['#da9451','#b7763b','#cd8041'])),rub?'#c8c7ba':'#e3a263',2)
      let r=rng(82)
      if(!rub)for(let i=0;i<190;i++){
        let y=r()*306-150
        line([-228,y,[-111,y+r()*34,105,y-r()*16,220,y+3]],i%3?'#5725102a':'#ffd78a59',r()*1.8)
      }
      at(0,3,0,rub?1:-1,1);art(-1,rub?'#a5a3a1':'#592514');end()
      at(0,0,0,rub?1:-1,1);art(-1,rub?'#272226':'#edb777');end()
      end()
      noise(488,360,rub?20800:13000,424,['#19131329','#ffedc029'])
    },min(1.5,api.dpr||1))
  }
  function printed(i,flip){
    let cache=flip?inks:prints
    if(!cache[i])cache[i]=layer(448,302,()=>{
      at(224,151,0,flip?-1:1,1)
      if(!flip){
        B(-224,-151,448,302,0,rub?'#2a2323':paper)
        if(rub)art(-1,paper)
        else art(-1,null,i)
      }else if(!rub)art(i)
      end()
      if(!flip)noise(448,302,rub?19076:5602,289,['#5a270e18','#fff0c12a'])
    },min(api.dpr||1,1.5))
    return cache[i]
  }
  function sheetOffset(a,d){
    let v=a.to
    return xy((d?d.x:a.from.x)-v.x,(d?d.y:a.from.y)-v.y)
  }
  function picture(){
    let a=current(),k=a.kind,u=drag?drag.progress:0
    if(!baseBlock)baseBlock=plank()
    soft(X+14,Y+23,355,206)
    c.drawImage(baseBlock,X-244,Y-180,488,360)
    at(774,276,.039)
    soft(8,12,172,145,.5)
    B(-147,-122,294,252,4,grad(-121,249,'#3c1c17','#a55824','#582014'),ink,2)
    B(-141,-116,282,236,2,paper,gold,1)
    T(rub?'拓片样稿':'年画样稿',0,-93,20,ink)
    c.drawImage(printed(colours.length-1,false),-134,-70,268,181)
    end()
    if(won){
      let z=norm(finalAge/.48)
      at(X+25*z,Y,z*-.04,1+.09*z)
      c.shadowColor='#2d160d';c.shadowBlur=12;c.shadowOffsetY=4
      c.drawImage(printed(colours.length-1,false),-224,-151,448,302);end()
    }else{
      if(k===0||ch===1||ch===4){
        for(let i=0;i<act;i++)if(acts[i].kind===0){
          let v=acts[i].from,w=acts[i].to
          line([v.x,v.y,w.x,w.y],'#693213',7);line([v.x,v.y+2,w.x,w.y+2],'#efa362',3)
        }
      }
      if(!rub&&k!==0){
        let w=448*(k===1?u:1)
        if(w>0){
          c.save();c.beginPath();c.rect(a.layer%2?589-w:141,141,w,302);c.clip()
          c.drawImage(printed(a.layer,true),141,141,448,302);c.restore()
        }
      }
      if(k>1){
        let d=(k===2||k===5)?sheetOffset(a,drag):xy(0,0)
        at(X+d.x,Y+d.y,0,1,k===4?max(.04,1-u):1)
        c.globalAlpha=k===2||k===5?.73:.94
        B(-224,-151,448,302,0,grad(-152,300,paper,rub?'#c7c2aa':'#f0ddb5',paper),'#ad7043',1)
        if(rub){
          c.globalAlpha=k===5?.18:.31
          art(-1,'#7f766d')
          let impacts=acts.slice(0,act).filter(q=>q.kind===6)
          if(impacts.length){
            c.save();c.beginPath()
            for(let q of impacts){c.moveTo(q.from.x-X+69,q.from.y-Y);c.arc(q.from.x-X,q.from.y-Y,69,0,TAU)}
            c.clip();c.globalAlpha=.92;art(-1,'#635748');c.restore()
          }
          let p=acts.slice(0,act).filter(q=>q.kind===7)
          if(p.length){
            c.globalAlpha=1;c.save();c.beginPath()
            for(let q of p){
              c.moveTo(q.from.x-X+141,q.from.y-Y)
              c.arc(q.from.x-X,q.from.y-Y,141,0,TAU)
            }
            c.clip();c.drawImage(printed(0,false),-224,-151,448,302);c.restore()
          }
        }else if(a.layer>0||k===3||k===4){
          c.globalAlpha=.38
          at(0,0,0,-1,1)
          c.drawImage(printed(max(0,a.layer-(k===2?1:0)),false),-224,-151,448,302)
          end()
        }
        end()
      }
      let f=a.from
      if(a.to){
        let dest=a.to
        D(dest.x,dest.y,25,'#205546bc');target(dest.x,dest.y,23,jade)
        arrow(f.x,f.y,dest.x,dest.y,ink)
      }
      if(k===1||k===3){
        let x=mix(f.x,a.to.x,u),y=mix(f.y,a.to.y,u)
        at(x,y,k===1?0:PI*.5)
        B(-16,-57,33,114,3,grad(-55,108,'#624124','#efa74a','#7c361b'),ink,2)
        for(let i=0;i<37;i++)line([5,-53+3*i,30,-53+i*3],i%2?'#896033':cream,2.3)
        B(-7,-35,15,70,5,'#511d11',gold,1);end()
      }
      if(k===6||k===7){
        D(f.x,f.y,28,k===6?'#9c6335':'#201c1a',gold,3)
        D(f.x-5,f.y-5,15,k===6?'#e0a357':'#584039',ink,2)
      }
      D(f.x,f.y,23,'#772c16a8');target(f.x,f.y,23)
      if(!a.to)T(k===6?'捶':'扑',f.x,f.y,18,cream)
    }
    badge(rub?(k>=7||k===4?'稍干再拓':'石上湿纸'):(a.layer+1)+' / '+colours.length+' 版',778,443,162)
    heads(phaseNames[k],['沿金圈到青圈，铲去纹样外的木料','拖动金圈里的刷子，刷遍凸起的版面','拖金圈到青圈，让纸与版对齐','顺箭头刷纸背，把版色转印上去','捏住右下角，向左上方揭起印纸','拖湿纸角到青圈，贴上石面','轻点金圈，把湿纸捶进凹纹','点金圈，在稍干的纸面用拓包扑墨'][k],act+' / '+acts.length+' 步',rub?'传拓先把湿纸捶进字口，再在纸面轻扑墨。凹下的字纹便会留白。':'木版保留凸起的图文。版上刷色，纸背刷印，每换一版要重新对准。')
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
  function inspect(){return {level,done,won,errors,act,steps:acts.length,next:JSON.parse(JSON.stringify(current())),rubbing:rub}}
  return {reset,step,draw,input,inspect,isActive:()=>active}
}

