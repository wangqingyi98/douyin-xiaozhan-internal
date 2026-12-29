import {createAudioBank} from './sound.js';
import {makeLathe} from './lathe.js';
import {createKiln} from './core.js';
const pictures={"fish":"detail/assets/fish.png","furnace":"detail/assets/furnace.jpg","lake":"detail/assets/lake.png","lotus":"detail/assets/lotus.png","plum":"detail/assets/plum.png","studio":"detail/assets/studio.jpg"},sounds={"tap":"detail/assets/tap.mp3","slide":"detail/assets/slide.mp3","drop":"detail/assets/drop.mp3","stamp":"detail/assets/stamp.mp3","bell":"detail/assets/bell.mp3","hiss":"detail/assets/hiss.mp3","good":"detail/assets/good.mp3","win":"detail/assets/win.mp3","tick":"detail/assets/tick.mp3"};
export function createDetail(app){
 const {ctx:table,rect,text,thumb}=app;
 const {max,min,abs,floor,round,pow,sin,cos,PI:P,exp,atan2,hypot}=Math,A=P*2;
 const clamp=(v,a=0,b=1)=>max(a,min(b,v)),mix=(x,y,t)=>x+(y-x)*t;
 function layer(w,h){const node=document.createElement('canvas');node.width=w;node.height=h;return node}
 const paint=layer(1024,512),pen=paint.getContext('2d');
 const veil=layer(525,1025),dust=veil.getContext('2d');
 dust.setTransform(1.25,0,0,1.25,0,0);
 const store=app.book,bank=createAudioBank(sounds,()=>store.mute),art={},lathe=makeLathe(app,paint);
 const game=createKiln(app,lathe,pen,art,bank);
 const {forms,stages,stories,templates,orders,patterns,motifs,SEG,progress,bodyOK,reqOk,workName,stampText}=game;
 const words2=n=>String(n).padStart(2,'0');
 let s,order,clock,gesture,ready=false,loading=false,fail=false,face='sans-serif';
 let menu='',orderPage=0,returnMenu='',draft='',focus=null,photo=false,hot=null,buttons=[];
 let scale=1,left=0,top=0,key='',prevOverlay='',lastOverlay=-1,dirty=true,playing=false;
 let lastFrame=-1,loadedKey='';
 function sync(){s=game.s;order=game.order;clock=game.clock;gesture=game.gesture}
 function invalidate(){dirty=true;app.invalidate()}
 function load(){
  if(loading||ready)return;loading=true;fail=false;
  Promise.all([app.font('detail/assets/ui.ttf','Kiln').then(f=>face=f),...Object.keys(pictures).map(id=>app.image(pictures[id]).then(pic=>{art[id]=pic}))])
  .then(()=>{ready=true;loading=false;invalidate()}).catch(()=>{fail=true;loading=false;invalidate()})
 }
 function resume(){playing=true;bank.resume();lastFrame=-1;sync();invalidate()}
 function suspend(){playing=false;bank.suspend();focus=null;hot=null;game.stop();dirty=true}
 function restored(clean){if(clean&&!focus&&!menu&&!photo)game.restore();sync();invalidate()}
 function draw(dt){
  if(!ready){
   table.fillStyle='#241710';table.fillRect(0,0,420,app.H);
   if(app.hero)thumb(table,app.hero,0,.5*app.H-240,420,398);
   text(table,fail?'轻触重试':'正在打开窑房…',210,app.H*.5+192,20,'#ffe3ad',600,300,'center',app.sans);
   return false
  }
  if(!menu&&playing)game.step(dt);
  sync();
  const safe=app.safe;
  const sc=min(1,(420-2*max(0,safe.left-9,420-safe.right-9))/420,(safe.bottom-safe.top-6)/820);
  scale=max(.35,sc);left=210-210*scale;top=(safe.top+safe.bottom-820*scale)/2;
  const fresh=[app.H,app.pixel,scale,top,s.stage,menu,photo,s.auto,s.cooling>0,s.cooling>1.5,!!s.pressed,store.mute].join('/');
  if(key!==fresh){key=fresh;dirty=true;lastOverlay=-1}
  const glow=s.stage===3&&(s.cooling>0&&s.cooling<1.65||s.pressed||s.fireTime>0&&!s.cooling);
  if(glow&&(clock-lastFrame>=.15||lastFrame<0))dirty=true;
  if(dirty){
   buttons=[];
   table.fillStyle='#241710';table.fillRect(0,0,420,app.H);
   thumb(table,s.stage===3?art.furnace:art.studio,0,0,420,app.H,.52);
   table.fillStyle=linear(table,0,0,0,app.H,'#120905cf','#28160511','#1b0f0802','#180a0352','#100907f5');table.fillRect(0,0,420,app.H);
   table.save();table.translate(left,top);table.scale(scale,scale);
   if(!menu){
    drawScene();
    if(photo)portrait();else controls()
   }else gallery();
   table.restore();lastFrame=clock
  }
  app.present(app.sheet,0,dirty);
  if(menu){dirty=false;return false}
  app.viewRect(left,top+145*scale,420*scale,464*scale);
  lathe.draw(s);
  const helper=!photo&&(s.stage===0&&(order||s.guideT<6&&!s.stretches||gesture)||s.stage===2||s.stage===3||s.stage===4&&clock-s.click<.82||game.toast);
  if(helper){
   const changed=dirty||lastOverlay<0||game.toast!==prevOverlay||clock-lastOverlay>=(gesture||s.pressed||s.fireTime>=.01?.029:.051);
   if(changed){overlay();if(s.stage===2||s.stage===3)meter();if(game.toast)flash(game.toast);prevOverlay=game.toast;lastOverlay=clock}
   app.present(veil,1,changed,left,top,420*scale,820*scale)
  }else lastOverlay=-1;
  dirty=false;
  return !!(s.auto||abs(s.yaw)+abs(s.spin)>.002||gesture||game.toast||s.stage===2&&s.glaze<.975||s.stage===3&&s.cooling<1.55||s.stage===4&&clock-s.click<.82)
 }
 function inside(b,x,y){return x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h}
 function activate(b){
  const {name,value}=b;
  if(name!=='sound')game.cue('tap',.29);
  switch(name){
   case 'orders':orderPage=order?floor(order.id/18):0;menu='orders';break;
   case 'shelf':case 'about':menu=name;break;
   case 'close':menu='';break;
   case 'page':orderPage=value;break;
   case 'stamp':draft=s.signature||'';menu='stamp';break;
   case 'letter':if(draft.length<4)draft+=value;break;
   case 'remove':draft=draft.slice(0,-1);break;
   case 'clear':draft='';break;
   case 'apply':game.act('sign',draft);menu='';break;
   case 'look':photo=true;returnMenu=menu;menu='';game.act('photo',value);break;
   case 'exit':photo=false;menu=returnMenu;returnMenu='';game.act('return');break;
   default:menu='';game.act(name,value);break
  }
  sync();hot=null;buttons=[];invalidate()
 }
 function input(type,sx,sy,k){
  if(!ready){if(fail&&type==='up')load();return}
  sync();
  const x=(sx-left)/scale,y=(sy-top)/scale;
  if(type==='down'){
   if(focus)return;
   app.touch();const b=buttons.find(btn=>inside(btn,x,y));
   if(b){
    focus={id:k,b,x,y};hot=b.id;
    if(b.name==='stoke'){game.fire(true);app.buzz()}
    invalidate();return
   }
   if(menu||s.stage===3||y<162||y>630)return;
   focus={id:k,x,y};game.pointer(type,x,y,k);app.invalidate();return
  }
  if(!focus||focus.id!==k)return;
  const f=focus;
  if(type==='cancel'||type==='up')focus=null;
  if(f.b){
   if(f.b.name==='stoke'){
    if(!focus){game.fire(false);hot=null;invalidate()}
    return
   }
   const valid=inside(f.b,x,y)&&hypot(x-f.x,y-f.y)<24;
   hot=valid&&focus?f.b.id:null;
   if(type==='up'&&valid)activate(f.b);
   else invalidate()
  }else{
   game.pointer(type,x,y,k);if(type!=='move')dirty=true;app.invalidate()
  }
 }
 function init(){load();return {draw,input,suspend,resume,restored,get ready(){return ready}}}
function linear(c,x1,y1,x2,y2,...colors){
 const g=c.createLinearGradient(x1,y1,x2,y2);colors.forEach((color,j)=>g.addColorStop(j/(colors.length-1),color));return g
}
function ellipse(c,x,y,a,b,fill,stroke,width=1){
 if(!(a>0&&b>0))return;
 c.beginPath();c.ellipse(x,y,a,b,0,0,A);
 if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
}
function soft(c,x,y,w,h,color){
 c.save();c.translate(x,y);c.scale(1,h/w);
 const g=c.createRadialGradient(0,0,0,0,0,w);g.addColorStop(0,color);g.addColorStop(.4,color);g.addColorStop(1,'rgba(18,9,4,0)');
 ellipse(c,0,0,w,w,g);c.restore()
}
let cachedWheel=null,emberLight=null;
function fireGlow(){
 if(!emberLight){
  emberLight=layer(420,658);
  const brush=emberLight.getContext('2d');
  const spot=brush.createRadialGradient(205,451,23,205,451,306);
  spot.addColorStop(0,'#ffb12ad1');spot.addColorStop(1,'#fe480800');
  brush.fillStyle=spot;brush.fillRect(0,0,420,658)
 }
 table.save();table.globalAlpha=clamp(s.heat);table.drawImage(emberLight,0,0);table.restore()
}
function drawWheel(){
 if(cachedWheel){table.drawImage(cachedWheel,0,0,420,820);return}
 const cv=document.createElement('canvas');cv.width=630;cv.height=1230;
 const c=cv.getContext('2d');c.scale(1.5,1.5);
 soft(c,219,610,236,57,'#110904cb');
 c.save();c.translate(210,559);
 const wood=linear(c,-191,0,190,0,'#362016','#76472f','#a57958','#613d28','#462617','#6c462e','#221310');
 c.fillStyle=wood;
 for(let j=0;j<38;j++){
  let w=161+j*.37;
  if(j>29)w=178;
  ellipse(c,0,63-j,w,34,wood,j%4===0?'#1d0c0566':null,.68)
 }
 ellipse(c,0,26,193,36,'#3d2416','#1d0c06',1.5);
 c.fillStyle=linear(c,-192,0,191,0,'#241a13','#ac8961','#654a30','#443220','#21170f','#553b20','#23170e');c.fillRect(-193,2,386,21);
 for(let j=22;j>=5;j--)ellipse(c,0,j,193,35,c.fillStyle,j===17||j===7?'#20140c':null,1.5);
 const metal=linear(c,-200,0,181,0,'#c9955f','#e9c58a','#8b714a','#dbb575','#795330','#51381f');
 ellipse(c,0,4,194,35,metal,'#342112',1.5);
 ellipse(c,0,1,194,35,'#6b4e31',metal,3);
 const pad=linear(c,-150,-18,150,31,'#b08d68','#caac86','#8e6b4b','#61472f','#705339');
 ellipse(c,0,0,189,33.8,pad);
 for(let j=0;j<91;j++){
  let r=20+j*1.83;
  ellipse(c,0,0,r,r*.178,null,j%5===0?'#3c2516a8':j%2?'#fcd39340':'#2b1c1050',j%5===0?.85:.42)
 }
 c.restore();cachedWheel=cv;table.drawImage(cv,0,0,420,820)
}
function drawScene(){
 
 if(s.stage!==3){
  drawWheel();
  table.save();table.translate(210,559);table.scale(1,.182);
  for(let i=0;i<15;i++){
   const r=134+(i*29)%55,a=s.angle+i*1.32;
   table.beginPath();table.arc(0,0,r,a,a+.09+(i%5)*.025);table.strokeStyle=i%2?'#ffe6ae62':'#38231252';table.lineWidth=1.65;table.stroke()
  }table.restore()
 }else{
  fireGlow();
  table.fillStyle='rgba(16,9,6,'+(s.cooling?clamp(s.cooling*.39,0,.69):.29-s.heat*.23)+')';
  table.fillRect(0,0,420,820);
  // A round refractory setter remains in the kiln, in place of the wooden turntable.
  const setter=linear(table,36,0,392,0,'#815132','#c9975c','#e7b072','#b06732','#944f28');
  ellipse(table,210,578,163,24,'#774423');table.fillStyle=setter;table.fillRect(47,560,326,18);
  ellipse(table,210,560,163,25,setter,'#ffbf86',1);
  ellipse(table,210,561,141,20,'#47211166')
 }
 const radius=s.radii[SEG];soft(table,212,563,radius*1.78,23,'#221008bd');
 soft(table,211,561,radius*1.2,15,'#211109af')
}
function guideArrow(c,x,y,angle,amount=1){
 c.save();c.translate(x,y);c.rotate(angle);
 c.strokeStyle='#fff1ca';c.lineWidth=2.6;c.lineCap=c.lineJoin='round';c.globalAlpha=amount;
 c.beginPath();c.moveTo(-11,0);c.lineTo(10,0);c.moveTo(4,-6);c.lineTo(10,0);c.lineTo(4,6);c.stroke();c.restore()
}
function overlay(){
 const c=dust;c.clearRect(0,0,420,820);
 if(s.stage===0&&order){
  const v=order.band/SEG,r=s.radii[order.band],to=order.target,match=bodyOK(),dir=to>r?1:-1;
  const y=559-(1-v)*s.h*.9879,paint=match?'#9bffc3':'#ffda83';
  c.save();c.lineCap='round';
  ellipse(c,210,y,to,to*.155,null,'#21150e80',3.7);ellipse(c,210,y,to,to*.155,null,paint,2);
  
  for(let a of [-1,1]){
   const x=210+to*a;
   c.beginPath();c.moveTo(x,y-16);c.lineTo(x,y+16);c.lineWidth=5;c.strokeStyle='#31180b87';c.stroke();
   c.lineWidth=3;c.strokeStyle=paint;c.stroke();
   if(!match)guideArrow(c,210+a*min(192,max(to,r)+21+3*sin(clock*4)),y,dir*a>0?0:P)
  }
  const gy=to<69?y-38:y;
  rect(c,156,gy-15,108,30,13,'#28180de2');
  text(c,match?'轮廓合适':s.form!==order.form?'选'+forms[order.form][0]:abs(to-r)<=order.tolerance?'还原再试':dir<0?'向里收':'向外推',210,gy+.5,15,paint,400,105,'center',face);
  c.restore()
 }
 if(s.stage===0&&!order&&s.guideT<6&&!gesture&&!s.stretches){
  const v=.55,r=s.radii[round(SEG*v)],y=559-(1-v)*s.h*.988;
  const pulse=.75+.22*sin(3.4*clock);
  for(let a of [-1,1]){
   const x=210+(r+21+4*sin(3.4*clock))*a;
   ellipse(c,x,y,18,18,'#42281986','#fff3cf9c',1);
   guideArrow(c,x,y,a>0?P:0,pulse)
  }
 }
 if(s.stage===2&&s.glaze<.975){
  const y=559-s.h*.9879*s.glaze,r=s.radii[round((1-s.glaze)*SEG)];
  ellipse(c,210,y,r+3,(r+3)*.155,null,'#fff1c7c4',1.9);
  const v=(clock*.61)%1;
  for(let j=0;j<3;j++)guideArrow(c,210,535-v*max(80,s.h-50)-j*13,-P/2,.6*sin(v*P));
  for(let i=1;i<=9&&s.glaze>.02;i++){
   let a=i*.32,q=sin(i*23+clock*.9);
   ellipse(c,210+r*cos(a),y+.155*r*sin(a)+q+4,2.7,5.4+q*2,'#ffe9bdd5')
  }
 }
 if(s.stage===3){
  if(!s.cooling){
   for(let i=0;i<42;i++){
    let z=(i*.73+clock*(.34+(i%6)*.057))%1;
    const x=(i%2===0?54:370)+27*sin(i*4.1+2*z)+(i%2===0?1:-1)*z*37;
    const y=565-z*325;
    c.fillStyle='rgba(255,213,116,'+clamp(s.heat*1.2*(1-z))+')';
    c.fillRect(x,y,1+(i%3)*.5,3+i%4)
   }
  }else{
   // Cooling closes the view briefly; the vessel is revealed only after the player opens the kiln.
   const a=clamp(s.cooling*1.65,0,.98);
   c.globalAlpha=a;
   const g=linear(c,0,237,0,612,'#22140f','#462821','#663621','#281610');
   c.fillStyle=g;c.beginPath();c.moveTo(22,628);c.lineTo(22,340);c.bezierCurveTo(22,106,398,106,398,340);c.lineTo(398,628);c.closePath();c.fill();
   c.save();
   for(let y=173,j=0;y<621;y+=32,j++){
    const half=184*Math.sqrt(1-Math.pow(clamp((340-y)/167),2));
    for(let x=-31-(j%2)*45;x<430;x+=92){
     const light=sin(j*4+x)*.038;
     const l=max(x,210-half),w=min(x+90,210+half)-l;
     if(w<4)continue;
     c.fillStyle=light>0?'rgba(237,149,92,'+light*2+')':'rgba(20,9,3,'+(-light)*3+')';c.fillRect(l,y,w,30);
     c.strokeStyle='#180e08a1';c.lineWidth=2;c.strokeRect(l,y,w,30)
    }
   }c.restore();
   text(c,s.cooling>1.5?'可 开 窑':'冷 却 中',210,398,26,'#ffd799',600,256,'center',face);c.globalAlpha=1
  }
 }
 if(s.stage===4){
  const a=clock-s.click;
  if(a<.82){
   c.fillStyle='rgba(255,236,194,'+(.86*(1-a/.82)**2)+')';c.fillRect(0,0,420,820)
  }
 }
 if(gesture?.kind==='shape'){
  const p=gesture.p;
  ellipse(c,p.x,145+p.y,18,18,'#ffead131','#ffecd4b0',1)
 }
}
const paper='#fff1d7',gold='#ffdda0',dark='#402317',rust='#913e22',softWhite='#f4e1c7',coffee='#22150fd9',rim='#e7bd833c';
function label(str,x,y,font=17,color=paper,w=385,align='center',c=table){
 text(c,str,x,y,font,color,400,w,align,face)
}
function hit(name,x,y,w,h,value){
 const id=name+'/'+String(value??'');
 buttons.push({id,name,x,y,w,h,value});return id===hot
}
function pill(name,str,x,y,w,h,style='sub',value=null,size=18){
 if(y>=723){x=210+(x-210)*.864;w*=.864}
 const down=hit(name,x,y,w,h,value);
 const bright=style==='primary'||style==='fire',tan=style==='dark',white=style==='light',sel=style==='chosen';
 const y2=y+(down?2:0);
 if(bright)rect(table,x,y2+3,w,h,h/2,'#8a421d');
 const fill=down?'#eca959':bright?linear(table,x,y2,x,y2+h,'#ffebb5',style==='fire'?'#ffad54':'#efbb74'):tan?'#76391e':white?'#ead8bf':sel?'#67401e':coffee;
 rect(table,x,y2,w,h,h*.49,fill,bright?'#fff0c6':white?'#cfb89d':sel?'#ffda94':'#f2c98762',1.2);
 label(str,x+w/2,y2+h*.5,size,bright||white||down?dark:paper,w-12)
}
function silhouette(i,x,y,size,col,c=table,profile=templates[i],ht=forms[i][1]){
 const r=size/352;
 c.save();c.translate(x,y);c.scale(r,r);
 const y0=170-ht;
 c.beginPath();
 for(let j=0;j<=SEG;j++)c.lineTo(-profile[j],y0+j*ht/SEG);
 for(let j=SEG;j>=0;j--)c.lineTo(profile[j],y0+j*ht/SEG);
 c.closePath();c.fillStyle=col;c.fill();
 ellipse(c,0,y0,profile[0]-3,5,'#965932',col,4);c.restore()
}
function paintTool(i,x,y){
 const c=table;
 if(i<4){
  rect(c,x-21,y-20,42,42,8,'#f8e3bb');c.drawImage(art[patterns[i]],x-20,y-19,40,40);return
 }
 c.save();c.translate(x,y);c.rotate(.72);
 if(i===4){
  rect(c,-3.5,-25,7,33,3.5,'#b78446',gold,1.2);c.fillStyle='#fbedd2';
  c.beginPath();c.moveTo(-4,5);c.quadraticCurveTo(-11,10,0,24);c.quadraticCurveTo(10,13,4,5);c.fill();
  c.fillStyle='#234f85';c.beginPath();c.moveTo(-4,17);c.lineTo(0,24);c.lineTo(4,17);c.fill()
 }else{
  rect(c,-10,-20,20,38,4,paper);rect(c,-10,2,20,16,3,'#bd7961')
 }
 c.restore()
}
function iconSound(x,y){
 const c=table;const down=hit('sound',x-22,y-22,44,44);
 ellipse(c,x,y,20,20,down?'#8e4b21':coffee,'#f2c98762');
 c.save();c.translate(x,y);c.strokeStyle=gold;c.lineWidth=1.9;c.lineCap=c.lineJoin='round';
 c.beginPath();c.moveTo(-11,-3);c.lineTo(-6,-3);c.lineTo(-1,-8);c.lineTo(-1,8);c.lineTo(-6,3);c.lineTo(-11,3);c.closePath();c.stroke();
 if(store.mute){c.beginPath();c.moveTo(4,-3);c.lineTo(10,3);c.moveTo(4,3);c.lineTo(10,-3);c.stroke()}
 else for(const r of [7,11]){c.beginPath();c.arc(0,0,r,-.69,.69);c.stroke()}
 c.restore()
}
function controls(){
 const k=s.stage,c=table;
 c.fillStyle=linear(c,0,-80,0,218,'#140c09e8','#130a07b7','#1a0f0ace','#22151000');c.fillRect(-100,-120,620,345);
 c.fillStyle=linear(c,0,617,0,847,'#170c0500','#150c09b6','#180f0af7');c.fillRect(-100,617,620,330);
 const pressed=hit('about',12,5,157,49);
 label('一 窑 青 花',13,30,23,pressed?gold:paper,116,'left');
 rect(c,138,17,24,27,4,'#a13d1d','#ffc58d');label('窑',150,30,14,paper,19);
 pill('orders','委托',216,8,68,44,'sub',null,16);pill('shelf','瓷架',290,8,66,44,'sub',null,16);
 iconSound(386,30);
 for(let i=0;i<5;i++){
  const x=46+82*i;
  if(i===k)rect(c,x-32,62,64,32,6,gold);
  label(stages[i],x,78,16,i===k?dark:i<k?gold:'#b7a394',54);
  if(i<4){c.fillStyle=i<k?'#f6ce80b9':'#ffffff45';c.fillRect(x+34,77,14,1)}
 }
 let guide='',sub='';
 if(k===0){
  guide=order?'对准金线调器形，变绿后去画花':'按住器身，向内收或向外拉';
  sub=order?'委托 '+words2(order.id+1)+'　'+order.title+' · '+forms[order.form][0]:'先选器形，或直接从眼前这件开始'
 }else if(k===1){
  guide=s.brush<4?'轻点器身，印上'+motifs[s.brush]:s.brush===4?'在器身上直接落笔':'擦掉不想留下的笔迹';
  sub=order?order.request+'　·　划空处转动':'左右划空处转动，换个角度接着画'
 }else if(k===2){
  guide='从器底往上滑，施一层透明釉';sub='纹样会先隐去，烧好后再显色'
 }else if(k===3){
  guide=s.cooling?(s.cooling>1.5?'窑已冷却，来看看成色':'收火，等窑冷却'):'按住添柴，松手让火势回落';
  sub=s.cooling?'冷却过程已加快':'把白针稳在金色区内，累计 3 秒'
 }else{
  guide='开窑了，转一转看釉色';
  sub=order?'委托完成　'+order.title+'　'+'★'.repeat(s.quality):'你亲手做的第 '+(store.shelf.filter(x=>x.id!==s.id).length+1)+' 件青花'
 }
 for(const [v,y,f] of [[guide,119,21.5],[sub,150,14.5]]){
  label(v,210,y+1.8,f,'#251309eb',382);label(v,210,y,f,paper,382)
 }
 if(k===0||k===1||k===4)pill('spin',s.auto?'停转':'转动',324,578,79,42,'sub',null,15);
 if(k===1)pill('bands','加弦纹',17,578,88,42,'sub',null,15);
 if(k<2){
  for(let i=0;i<6;i++){
   const x=13+i*66.6,y=651,w=59,selected=(k===0?s.form:s.brush)===i,pressed=hit(k?'brush':'form',x-1,y-1,w+3,86,i);
   rect(c,x,y,w,83,11,pressed?'#864d2d':selected?'#55371daf':'#261a12d1',selected?'#ffdda0':'#e0b98863',selected?1.8:1);
   if(k===0)silhouette(i,x+w/2,y+28,43,selected?'#ffe9ba':'#dcb98a');
   else paintTool(i,x+w/2,y+28);
   label(k===0?forms[i][0]:i===5?'橡皮':motifs[i],x+w/2,y+65,14,selected?gold:softWhite,w-7);
   if(order&&k===0&&order.form===i)ellipse(c,x+w-7,y+9,3.7,3.7,'#9cf2ba')
  }
 }
 if(k===0){
  pill('resetshape','还原',13,750,127,53);
  pill('next','修坯，去画花  →',149,750,258,53,'primary')
 }else if(k===1){
  pill('back','拉坯',13,750,88,53);pill('undo','撤销',110,750,90,53);pill('next','去施釉  →',209,750,198,53,'primary')
 }else if(k===2){
  pill('back','改画',13,750,127,53);pill('next','送入窑中  →',149,750,258,53,'primary')
 }else if(k===3){
  if(s.cooling){
   label('开窑后，转动器身看看自己的落笔',210,699,17,gold);
   if(s.cooling>1.5)pill('next','开  窑',20,750,380,53,'primary',null,22);
   else{rect(c,20,750,380,53,26,'#301b14',rim);label('正在冷却…',210,776,19)}
  }else pill('stoke',s.pressed?'添 柴 中':'按 住 添 柴',20,747,380,56,'fire',null,21)
 }else if(k===4){
  label(workName(),17,677,22,paper,210,'left');
  label((s.hue>.72?'暖玉色':s.hue<.38?'清透青白':'温润白釉')+'  ·  '+forms[s.form][0],17,710,15,gold,195,'left');
  label('落款',257,695,15,paper,46);pill('stamp',s.signature||'至多四字',285,670,119,50,'sub',null,16);
  pill('again',order?'下一单':'再做一件',13,750,124,53,'sub',null,17);
  pill('look','留影',145,750,99,53);
  pill('collect',s.saved?'更新收藏':'收进瓷架',253,750,154,53,'primary')
 }
}
function meter(){
 const c=dust,k=s.stage;if(k===3&&s.cooling)return;
 const fire=k===3,x=34,y=707,w=352;
 rect(c,17,649,386,86,13,'#22130dcf',rim);
 label(fire?(!s.fireTime?'等你添柴':s.flame<.43?'火小了，按住添柴':s.flame>.74?'火旺了，快松手':'正合适'):'釉层覆盖',x,676,17,paper,230,'left',c);
 label(fire?s.good.toFixed(1)+' / 3 秒':round(s.glaze*100)+'%',x+w,676,17,gold,120,'right',c);
 rect(c,x,y-5,w,11,5,'#56321e','#946844');
 if(fire){
  rect(c,x+w*.43,y-6,w*.31,13,4,'#fbb850');
  rect(c,x+w*s.flame-3,y-13,6,27,3,'#fff9ec','#512711',1)
 }else rect(c,x,y-5,w*s.glaze,11,5,'#ffe5be')
}
function flash(msg){
 const c=dust;
 rect(c,52,576,316,41,20,'#221209f2','#ffd79675');
 label(msg,210,596,16,gold,300,'center',c)
}
function portrait(){
 const c=table;
 label('一  窑  青  花',210,70,27,paper);
 label('手 艺 体 验 馆',210,109,15,gold);
 label(workName(),25,678,24,paper,258,'left');
 label(forms[s.form][0]+'    /    釉下青花',25,711,15,gold,270,'left');
 const sig=Array.from(stampText());rect(c,323,653,68,68,4,'#ad3824','#fed49d',1.2);rect(c,327,657,60,60,2,null,gold,1);
 if(sig.length<=2)label(sig.join(''),357,687,23,paper,50);
 else sig.forEach((ch,i)=>label(ch,370-floor(i/2)*26,674+(i%2)*26,22,paper,23));
 pill('exit',returnMenu?'回到瓷架':'返回',17,755,105,44,'sub',null,16);
 label('左右转动器身，可用手机截屏留念',398,777,14,softWhite,249,'right')
}
function gallery(){
 const c=table;
 c.fillStyle='#1009049c';c.fillRect(-110,-160,640,1140);
 rect(c,12,15,396,790,21,linear(c,10,15,325,811,'#fff7e9','#f7ead5','#f5e7d0'),'#f9e0b4',1.7);
 const title={orders:'三十六份委托',shelf:'我的瓷架',stamp:'给青花留个款',about:'一窑青花'}[menu];
 label(title,31,57,25,dark,280,'left');
 pill('close','×',340,34,46,46,'light',null,24);
 c.fillStyle='#d7bea4';c.fillRect(31,94,358,1);
 if(menu==='orders'){
  label('已完成 '+progress.filter(Boolean).length+' / 36 单，选择新委托会重新拉坯',31,119,15.5,dark,358,'left');
  pill('free','自由拉坯',30,145,360,47,'dark');
  for(let f=0;f<3;f++){
   const i=f+orderPage*3,y=216+f*166;
   label(words2(i+1)+'  ·  '+forms[i][0],31,y,17,dark,300,'left');
   for(let j=0;j<6;j++){
    const o=orders[i*6+j],x=30+122*(j%3),t=y+19+floor(j/3)*62;
    const done=progress[o.id],selected=o===order,down=hit('order',x,t,115,56,o.id);
    rect(c,x,t,115,56,9,down?'#efc580':selected?'#f3d7a6':'#fffaf1',selected?'#aa6b26':'#dccdb8',1.2);
    label(o.title,x+57.5,t+17,15.4,dark,105);
    label(done?'★'.repeat(done):motifs[o.motif],x+57.5,t+40,13.5,done?'#ae5216':'#916c49',105)
   }
  }
  for(let i=0;i<2;i++)pill('page',i?'第 19 至 36 单':'第 1 至 18 单',30+i*185,729,175,52,orderPage===i?'dark':'light',i,16)
 }else if(menu==='shelf'){
  if(!store.shelf.length){
   silhouette(0,210,317,192,'#45657c');
   label('第一件瓷器会是什么样子？',210,483,22,dark,338);
   label('亲手开窑后，点「收进瓷架」就能留下来',210,527,16,rust,348)
  }else{
   label('最近的十二件作品，轻点一件就能转着看',210,125,16,dark,356);
   store.shelf.slice(0,12).forEach((o,i)=>{
    const x=30+(i%3)*122,y=157+floor(i/3)*138;
    const down=hit('look',x,y,115,128,i);
    rect(c,x,y,115,128,10,down?'#e4c690':'#fffaf1','#decbb3',1);
    silhouette(o.form,x+57.5,y+46,77,'#48657c',c,o.radii,o.h);
    label(o.title,x+57.5,y+97,15,dark,105);
    label(o.signature||'青花',x+57.5,y+116,12,rust,106)
   })
  }
  pill('close','回到窑边',32,729,356,52,'dark')
 }else if(menu==='stamp'){
  label('选一至四字落款，也可以留空',210,128,16,dark,344);
  for(let k=0;k<4;k++){
   const x=70+72*k;rect(c,x,164,64,66,7,'#9f371e','#d17b56');rect(c,x+4,168,56,58,4,null,gold);
   label(draft[k]||'·',x+32,197,28,paper,50)
  }
  const chars=Array.from('青花一窑春秋山水云月风雪江南雨荷鱼莲清欢如意平安喜乐无忧自在小白陶瓷雅制');
  chars.forEach((ch,i)=>{
   const x=30+61*(i%6),y=264+floor(i/6)*59;
   const down=hit('letter',x,y,54,52,ch);
   rect(c,x,y,54,52,8,down?'#e6bf7c':'#fffaf1','#cfb89d');label(ch,x+27,y+26,21,dark,46)
  });
  pill('clear','清空',30,639,174,48,'light');pill('remove','退一字',216,639,174,48,'light');
  pill('apply','盖印',30,723,360,56,'dark')
 }else{
  label('手艺与简化',31,130,21,rust,352,'left');
  const lines=['先在坯上画纹样，再施一层透明釉。','入窑前，笔迹会变淡。等窑冷却，','就能看见釉下的青花。','','自由拉坯时，可以挑一种喜欢的器形，','一根手指推拉、落笔，划空处转动。','点「委托」，依照金线和图样完成心愿。','','守火时，按住添柴，松开让火慢慢回落。','火针在金色区累计停留三秒即可。','越少过火、用时越短，星级就越高。','','这是一款手艺体验游戏。火力、时长和','釉色为简化模拟，不能用作烧成指导。'];
  lines.forEach((v,i)=>{if(v)label(v,31,177+36*i,17,dark,357,'left')});
  pill('close','回到窑边',30,725,360,52,'dark')
 }
}
return init()
}
