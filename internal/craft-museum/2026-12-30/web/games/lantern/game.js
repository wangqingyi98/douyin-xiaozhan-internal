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
  const X=431,Y=286,dark='#561117'
  const tints=['#e3401a','#d12858','#c0221c','#de4117','#ed7d1e','#b31d56']
  let fish,ties,knots,stage,marks,dots,travel,where,offset,shine,grain
  const helper=(x,y)=>xy(x+X,y+Y)
  function plan(){
    fish=ch%2===0;ties=[];knots=stage=dots=travel=shine=0;grain=null
    let n=2+floor((ch+j)/3)
    for(let i=0;i<n;i++){
      let f=i/(n-1)
      if(fish){
        let x=-133+234*f,h=108-31*f
        ties.push({from:helper(x,-h),to:helper(x+9,h-5)})
      }else if(ch===1){
        let x=-134+268*f
        ties.push({from:helper(x,-116+abs(x)*.55),to:helper(x*.42,95)})
      }else{
        let x=-115+230*f,h=ch===3?103:124-.33*abs(x)
        ties.push({from:helper(x,-h),to:helper(x,h)})
      }
    }
    marks=[]
    for(let i=0;i<2+floor((ch+j)/2);i++){
      if(fish)marks.push(helper(-176+i*315/(1+floor((ch+j)/2)),i%2?32:-19))
      else {
        let a=TAU*i/(2+floor((ch+j)/2))
        marks.push(helper(116*sin(a),-64*cos(a)))
      }
    }
    where=[helper(0,0)]
    for(let i=0;i<1+floor((j+ch)/3);i++)where.push(helper((i%2?-1:1)*(92+5*j),((i%3)-1)*29))
    offset=xy(0,0)
  }
  function clue(){
    if(stage===0)return ties[knots]
    if(stage===1)return {from:helper(-210,0),to:helper(209,0)}
    if(stage===2)return {from:marks[dots]}
    if(stage===3)return {from:helper(0,0)}
    let p=min(travel,where.length-2)
    return {from:where[p],to:where[p+1]}
  }
  function input(type,x,y,k=1){
    if(done)return
    const a=clue(),u=a.from,v=a.to
    if(type==='down'&&!drag){
      if(y<110||y>466||x<99||x>769)return
      active=true
      if(hypot(x-u.x,y-u.y)>43){spoil('跟着金圈走，先对准手边这一处');return}
      if(stage===2){
        ping(x,y,'drop');dots++
        if(dots===marks.length)stage=3
      }else{drag={k,x,y};if(stage===3)api.sfx('hiss',.34)}
    }else if(drag&&k===drag.k){
      if(type==='cancel'){drag=null;return}
      if(type==='move'){drag.x=x;drag.y=y}
      if(type==='up'){
        drag=null
        if(stage===3)return
        if(hypot(x-v.x,y-v.y)>55){
          if(hypot(x-u.x,y-u.y)>22)spoil('牵到青圈里再松手')
          return
        }
        if(stage===0){
          ping(x,y,'zip');knots++
          if(knots===ties.length)stage=1
        }else if(stage===1){stage=2;ping(x,y,'slide')}
        else if(stage===4){
          ping(x,y,'bell');travel++;offset=xy(v.x-X,v.y-Y)
          if(travel===where.length-1)finish(true,(fish?'鱼灯':'花灯')+'点亮 · '+knots+' 处扎结')
        }
      }
    }
  }
  function tick(dt){
    if(done)return
    if(stage===3){
      shine=norm(shine+dt*(drag?1.55:-.81))
      if(shine===1){stage=4;drag=null;ping(X,Y,'bell')}
    }
  }
  const bodyPath=[-249,-8,[-231,-109,-77,-159,97,-89],[170,-56,185,-34,206,-30],209,34,[130,65,96,108,-18,112],[-166,122,-231,61,-249,-8]]
  function tassel(x,y,len){
    at(x,y,.054*sin(t*2+x))
    line([0,-4,0,len*.44],gold,2)
    D(0,len*.3,6,'#c5281a',gold,1.6)
    for(let i=-3;i<=3;i++)line([i,len*.44,i*1.9,len],i%2?'#f87232':'#b91926',2.4)
    B(-6,len*.38,12,6,2,metal(len*.38,6))
    end()
  }
  function shinePaper(p){
    c.save()
    path(p,tints[ch],dark,3)
    c.clip()
    let g=c.createRadialGradient(-48,-26,10,0,0,239)
    g.addColorStop(0,shine>.6?'#fff6c2':'#ffda84')
    g.addColorStop(.42,shine>.6?'#ffad43':'#ed813a')
    g.addColorStop(.81,tints[ch]);g.addColorStop(1,'#7e0f16')
    B(-264,-177,548,355,0,g)
    c.drawImage(grain,-271,-167,548,336)
    c.restore()
  }
  function carp(){
    at(187,0,.11*sin(t*2.2))
    let a=[-15,-24,[42,-73,86,-124,132,-107],[123,-58,77,-26,67,-7],[94,19,135,72,123,107],[63,109,30,53,-15,26]]
    path(a,grad(-104,210,'#a90e25',tints[ch],'#ffbd43',tints[ch],'#970623'),dark,3)
    for(let h of [-1,1])for(let i=0;i<8;i++){
      line([0,i*h*3,[60,h*(14+i*4),h<0?119:109,h*(55+i*6)]],i%2?'#ffd984bd':'#921420ac',2.3)
    }
    end()
    path([-88,-68,[-57,-128,27,-170,84,-157],[53,-126,86,-86,129,-58]],grad(-155,111,'#a51123','#febc54'),dark,3)
    for(let i=0;i<8;i++)line([-61+17*i,-88,[6+14*i,-119,36+4*i,-146]],'#8b181c',2)
    shinePaper(bodyPath)
    c.save();path(bodyPath,'#ffcc5504');c.clip()
    for(let k=0;k<14;k++){
      let x=-100+23*k
      for(let i=-4;i<=4;i++){
        let y=28*i+(k%2?14:0)
        at(x,y)
        path([-7,-14,[27,-12,27,10,-7,14],[5,7,6,-6,-7,-14]],k%2?'#fad87290':'#b82715b0')
        arc(-3,0,18,-1.15,1.15,'#92171279',1.3)
        end()
      }
    }
    for(let i=-3;i<=3;i++){
      let x=i*59
      line([x-19,-139,[x+28,-4,x-13,145]],'#6715165b',3)
    }
    c.restore()
    line([-108,-105,[-65,-50,-56,48,-107,101]],dark,5)
    line([-103,-105,[-59,-50,-50,48,-102,100]],gold,3)
    path([-235,-30,[-183,-73,-116,-91,-103,-52],[-150,-45,-179,-23,-201,14]],'#f7d58085')
    D(-175,-27,37,'#8f0e1d',gold,3)
    D(-175,-27,29,'#fff2be',dark,2)
    D(-184,-27,21,'#31111a')
    D(-191,-35,7,'#fffde0')
    path([-238,-19,[-283,-21,-281,3,-247,6],[-272,32,-248,43,-215,11],[-243,14,-228,2,-238,-19]],'#cc231f',dark,2.4)
    line([-244,13,[-271,50,-210,42,-176,77],[-143,94,-157,112]],gold,3)
    if(ch===4){
      line([-200,-63,[-212,-148,-74,-84,-27,-147]],gold,6)
      line([-219,-58,[-218,-121,-157,-118,-133,-154]],gold,5)
    }
    at(-72,31,sin(t*2)*.12)
    path([0,0,[48,-12,111,47,115,100],[37,92,1,55,0,0]],grad(0,98,'#f0b63e',tints[ch],'#8b1621'),dark,3)
    for(let j=0;j<6;j++)line([4,9,[29+j*9,54-j*5,59+j*10,86+j*2]],'#ffbf6485',2)
    end()
    tassel(-126,94,75)
  }
  function lotuses(){
    for(let s of [-1,1])line([s*131,-21,s*32,-172],gold,2.7)
    for(let k=0;k<2;k++)for(let i=-3;i<=3;i++){
      let a=i*.4+sin(t*1.4)*.022
      at(0,97,a,(k?.72:1))
      let z=215-abs(i)*9
      path([0,0,[-90,-43,-63,-z*.73,0,-z],[75,-z*.66,86,-46,0,0]],grad(-z,z,k?'#ffe3ca':'#8b1644','#ee4a59',shine>.5?'#ffe598':'#f8b661','#b6213c'),dark,2.6)
      for(let q=-2;q<=2;q++)line([0,0,[q*35,-z*.35,q*20,-z*.71,0,-z+7]],q%2?'#f7bd796f':'#97373565',1.7)
      end()
    }
    B(-65,81,130,22,9,metal(80,25),dark,2)
    tassel(0,104,75)
  }
  function palace(){
    for(let s of [-1,1])line([s*121,-103,0,-180],gold,3)
    if(ch===3){
      path([-189,-91,[-62,-106,0,-142],[71,-94,189,-91],146,-76,-146,-76],grad(-147,73,'#501129','#cc321a'),dark,3)
      for(let i=-1;i<=1;i++){
        let x=i*104
        at(x,0)
        B(-53,-91,106,185,2,grad(-95,189,'#c72523','#ffbe56',shine>.25?'#fff6bc':'#ffc467','#b82724'),dark,5)
        B(-45,-82,90,164,1,null,'#812629',2)
        for(let s of [-1,1]){
          for(let k=-1;k<=1;k++)line([k*24-8,s*76,k*24-8,s*51,k*24+9,s*51,k*24+9,s*67,k*24-3,s*67],dark,3)
        }
        D(0,0,34,null,dark,2.5)
        star(0,0,26,'#952527',6)
        end()
      }
      for(let y of [-104,93])B(-171,y,342,16,4,metal(y,16),dark,1)
      for(let i=-2;i<=2;i++)tassel(i*76,108,67-10*abs(i))
    }else{
      oval(0,0,188,134,grad(-134,270,'#952136','#ffc761','#fa7c5a','#950c30'),dark,4)
      for(let k=0;k<14;k++){
        at(0,0,TAU*k/14,1.32,1)
        path([0,0,[-44,-31,-41,-81,0,-136],[41,-84,44,-33,0,0]],grad(-126,127,k%2?'#99123b':'#e33639','#ff9051','#fff4aa'),dark,1.5)
        for(let h of [-1,1])line([0,-7,[26*h,-61,15*h,-94,0,-128]],'#ef693678',1.8)
        end()
      }
      for(let y of [-142,127])B(-65,y,130,17,7,metal(y,17),dark,2)
      D(0,0,41,'#fec677',dark,3)
      star(0,0,33,tints[ch],8)
      tassel(0,141,41)
    }
  }
  function render(){
    if(!grain)grain=layer(548,336,()=>noise(548,336,18800,42,['#7b211627','#ffefba43']))
    B(0,59,960,481,0,'rgba(18,8,23,'+(.2+shine*.57)+')')
    if(shine>.1){
      for(let i=0;i<33;i++){
        let x=36+(i*491)%893,y=110+(i*169)%367
        glow(x,y,3+9*(1+sin(i*133+t*.85)),'#d65c3075','#bb1e1700')
      }
    }
    let dx=offset.x,dy=offset.y
    if(drag&&stage===4){dx=clamp(drag.x-X,-139,139);dy=clamp(drag.y-Y,-41,41)}
    at(X+dx,Y+dy+shine*sin(t*3)*6,shine*.056*sin(t*2.32))
    soft(14,112,fish?315:232,65)
    if(shine>0)glow(0,0,343,'rgba(255,130,40,'+(.36*shine)+')','#fd5b2000')
    if(fish)line([0,37,10,190],'#dfae68',10)
    if(stage<2){
      if(fish){
        path(bodyPath,'#8d332982',gold,4)
        for(let i=0;i<3;i++){
          let h=(i-1)*42
          line([-241,0,[-173,h*1.9,113,h*1.5,207,3]],'#eab254',3)
        }
      }else{
        let a=ch===1?163:190,b=ch===1?112:129
        oval(0,0,a,b,'#63151a98',gold,4)
        for(let i=-1;i<=1;i++)oval(0,i*46,a-16*abs(i),15,null,'#e4a559',3)
      }
    }
    c.save()
    if(stage===0||stage===1){
      c.beginPath()
      let boundary=stage===0?-97:drag?mix(-97,338,norm((drag.x-X+210)/420)):-97
      c.rect(-330,-186,330+boundary,375)
      c.clip()
    }
    if(fish)carp();else if(ch===1)lotuses();else palace()
    c.restore()
    if(stage<2&&fish){
      at(187,0,.11*sin(t*2.2))
      path([-15,-24,[42,-73,86,-124,132,-107],[123,-58,77,-26,67,-7],[94,19,135,72,123,107],[63,109,30,53,-15,26]],'#bb271e96',gold,3.5)
      for(let h of [-1,1])for(let i=0;i<4;i++)line([0,i*h*5,[60,h*(14+i*9),h<0?119:109,h*(55+i*13)]],gold,2.3)
      end()
    }
    if(stage<2){
      for(let i=0;i<=knots&&i<ties.length;i++){
        let q=ties[i],a=q.from,b=q.to
        if(i===knots&&!drag)break
        let x=a.x-X,y=a.y-Y,u=i===knots?drag.x-X:b.x-X,v=i===knots?drag.y-Y:b.y-Y
        line([x,y,[x+23,-14,u,v]],dark,7)
        line([x,y,[x+23,-14,u,v]],'#f9c678',4.6)
        D(x,y,6,tints[ch],gold,1)
        D(u,v,6,tints[ch],gold,1)
      }
    }
    for(let i=0;i<dots;i++){
      let p=marks[i]
      if(fish&&i===0)D(-175,-27,32,null,cream,3)
      else{
        at(p.x-X,p.y-Y)
        for(let h=0;h<6;h++){
          let a=TAU*h/6
          oval(11*cos(a),11*sin(a),7,4,i%2?'#b52b29':'#feedd6',dark,1,a)
        }
        D(0,0,6,gold,dark,1.4);end()
      }
    }
    if(shine>0){
      c.save();c.globalAlpha=.56*shine;c.globalCompositeOperation='lighter'
      glow(-43,0,134,'#ffb23bd6','#fa981000');glow(64,-16,112,'#ff933ad6','#fa981000')
      c.restore()
    }
    end()
    let a=clue(),f=a.from,v=a.to
    if(!done){
      if(v){
        D(v.x,v.y,23,'#143c2bdd');target(v.x,v.y,24,jade)
        arrow(f.x,f.y,v.x,v.y,cream)
      }
      D(f.x,f.y,24,'#7d1d18ca');target(f.x,f.y,23)
      if(stage===3){
        arc(f.x,f.y,29,-PI*.5,TAU*shine-PI*.5,jade,5)
        T('按',f.x,f.y,19,cream)
      }
      badge(fish?'汪满田鱼灯':'秦淮灯彩',834,151,159)
    }
    heads(['扎篾','裱纸','上彩','点灯','游灯'][stage],['从金圈牵出竹篾，扎到青圈里','从左向右铺平纸面','点金圈，给灯身添花上彩','按住灯心，直到整盏灯亮起','拖着灯从金圈游到青圈'][stage],[knots+' / '+ties.length+' 道','顺纹裱贴',dots+' / '+marks.length+' 处',round(shine*100)+' %',travel+' / '+(where.length-1)+' 程'][stage],fish?'汪满田鱼灯以竹篾为骨、棉纸为鳞。游灯时，鱼尾跟着步伐摆动。':'秦淮花灯讲究骨架和裱糊。光透过彩纸，层层花瓣就有了深浅。')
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
    render()
    c.restore()
  }
  function inspect(){return {level,done,won,errors,stage,next:JSON.parse(JSON.stringify(clue())),dots,shine,knots,travel}}
  return {reset,step,draw,input,inspect,isActive:()=>active}
}

