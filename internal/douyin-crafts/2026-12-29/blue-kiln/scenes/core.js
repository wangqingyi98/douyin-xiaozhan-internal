// The 36 commissions and the clay, glaze, brush and kiln simulations are shared with the full atelier.
export function createKiln(app,lathe,pen,art,bank){
 const store=app.book;const progress=store.p.best;
const {max,min,abs,floor,round,pow,sin,cos,PI:P,exp,atan2,hypot}=Math,A=P*2;
const clamp=(v,a=0,b=1)=>max(a,min(b,v)),mix=(x,y,t)=>x+(y-x)*t;
const patterns=['fish','plum','lake','lotus'],motifs=['鱼藻','梅枝','山水','荷花','手绘','双纹'];
const SEG=84;
const forms=[
 ['玉壶春',310,[[0,55],[.018,54],[.09,42],[.21,32],[.29,35],[.42,62],[.54,96],[.66,117],[.74,119],[.83,108],[.9,85],[.95,61],[.966,60],[.978,65],[1,66]]],
 ['梅瓶',328,[[0,38],[.032,39],[.056,30],[.085,34],[.135,82],[.21,115],[.30,120],[.48,103],[.69,76],[.87,61],[.94,63],[.974,68],[1,68]]],
 ['胆瓶',333,[[0,34],[.013,35],[.041,31],[.33,28],[.405,32],[.47,48],[.57,90],[.68,115],[.76,118],[.86,104],[.944,67],[.969,53],[.99,54],[1,54]]],
 ['花钵',207,[[0,141],[.018,145],[.05,144],[.105,136],[.25,145],[.4,150],[.58,142],[.74,119],[.9,82],[.94,69],[.975,71],[1,72]]],
 ['茶盏',157,[[0,150],[.016,151],[.04,149],[.2,141],[.38,130],[.58,110],[.82,76],[.9,52],[.935,50],[.97,51],[1,52]]],
 ['葫芦瓶',330,[[0,30],[.025,31],[.069,25],[.11,36],[.216,70],[.285,76],[.356,68],[.45,40],[.5,49],[.642,110],[.75,124],[.81,121],[.884,99],[.95,64],[.972,58],[1,59]]]
];
const names=[
 ['锦鳞逐浪','一枝早春','远岫归帆','荷风入户','春水一笔','鱼过花间'],
 ['鱼跃新岁','疏影横窗','雨过江南','莲叶田田','落笔藏香','岁寒二友'],
 ['塘中月','瓶中雪','渡口晚风','荷塘小暑','长颈花枝','并蒂春秋'],
 ['游鱼听雨','梅香暖阁','山居小景','蜻蜓点水','庭前留白','山花烂漫'],
 ['鱼戏杯沿','梅雪煎茶','湖上一盏','青莲入盏','茶席印记','春夏同席'],
 ['年年有余','梅开两度','云落双峰','莲生双福','一线穿云','锦绣满堂']
];
const words=['壹','贰','叁','肆','伍'],stages=['拉坯','画坯','施釉','守火','开窑'];
const stories=[
 '双手改变转动中的坯体。这里用一根手指控制一圈泥，收一收颈，或把腹部推得更饱满。',
 '用含钴色料在坯上画花。你能绕着器身继续画，浓淡与方向都会保留下来。',
 '青花的纹样藏在透明釉下。这里用上滑代替实际施釉，未烧的釉层会暂时遮住笔迹。',
 '真实窑火涉及气氛和烧成制度。这里把守窑缩成几次添柴，只模拟节奏与色泽变化。',
 '开窑要等冷却。滑动器物，沿着釉面转一圈，找找自己刚才画下的那一笔。'
];
function pattern(i){
 const data=forms[i][2],out=[];
 for(let j=0;j<=SEG;j++){
  const f=j/SEG;
  const ix=data.findIndex(p=>p[0]>=f);
  if(ix===0){out.push(data[0][1]);continue}
  const a=data[ix-1],b=data[ix],l=data[max(0,ix-2)],r=data[min(data.length-1,ix+1)];
  const t=(f-a[0])/(b[0]-a[0]),d=b[0]-a[0];
  let p1=(b[1]-l[1])/(b[0]-l[0])*d*.87,p2=(r[1]-a[1])/(r[0]-a[0])*d*.87;
  if((a[1]-l[1])*(b[1]-a[1])<=0)p1=0;if((b[1]-a[1])*(r[1]-b[1])<=0)p2=0;
  out.push((1-t)*(1-t)*((1+2*t)*a[1]+t*p1)+t*t*((3-2*t)*b[1]+(t-1)*p2))
 }
 return out
}
const templates=forms.map((f,i)=>pattern(i));
const orders=Array.from({length:36},(_,i)=>{
 const f=floor(i/6),motif=i%6;
 const band=round(SEG*(.16+((5*i+f)%12)*.05)),r=templates[f][band];
 const shift=(r>134?-1:r<40?1:(i%2?-1:1))*(12+((i*5)%9));
 return {id:i,form:f,band,shift,target:r+shift,tolerance:i<6?8:i<18?7:6,motif,title:names[f][motif],zone:[.63,.41,.56,.67,.5,.5][motif],request:motif===4?'画一笔自己的纹样':motif===5?'在器身印两种不同纹样':'把'+motifs[motif]+'印在'+(motif===1?'上半部':motif===3?'下半部':'器腹')}
});
let s,order=null,gesture=null,clock=0,toastUntil=0,completeTimer=0;
const signatureId=()=>String(Date.now())+'-'+String(Math.random()).slice(2,8);
let message='',painting=false,soundAt=-1,photo=null;
const save=()=>app.save('kiln');
function renderUI(){app.invalidate()}
function updateMeter(){}
function cue(name,gain=.58,rate=1){
 if(painting||store.mute)return;
 if(name==='slide'&&clock-soundAt<.23)return;if(name==='slide')soundAt=clock;
 bank.fx(name,gain,rate)
}
function toast(txt,seconds=1.7){if(painting)return;message=txt;toastUntil=clock+seconds;renderUI()}
function start(id=null){
 order=id===null?null:orders[id];gesture=null;message='';toastUntil=0;photo=null;
 const shape=order?.form??0;
 s={id:signatureId(),stage:0,form:shape,h:forms[shape][1],radii:templates[shape].slice(),angle:0,
  trim:0,spin:1,auto:true,yaw:.51,glaze:0,heat:0,fired:0,rough:0,hue:.51,via:null,brush:order?.motif<5?order.motif:0,
  history:[],marks:[],pressed:false,flame:.16,good:0,excess:0,fireTime:0,cooling:0,quality:0,saved:false,done:false,
  stretches:0,strokes:0,click:0,signature:store.signature||'',rate:0,phase:0,guideT:0,pulse:0};
 pen.clearRect(0,0,1024,512);lathe.markShape();lathe.markPaint();completeTimer=0;renderUI()
}
function setShape(form){
 if(form!==s.form){s.marks=[];s.history=[];pen.clearRect(0,0,1024,512);lathe.markPaint()}
 s.form=form;s.radii=templates[form].slice();s.h=forms[form][1];s.stretches=0;s.angle=0;s.guideT=0;s.auto=true;s.spin=1;lathe.markShape();cue('drop',.52,.86);renderUI()
}
function reqOk(){
 if(!order)return true;
 const m=order.motif,marks=s.marks;
 if(m===5)return new Set(marks.filter(k=>k.tool<4).map(k=>k.tool)).size>=2;
 return marks.some(k=>k.tool===m&&(m===4||abs(k.v-order.zone)<.235))
}
function bodyOK(){
 if(!order)return true;
 const ideal=templates[order.form];
 const err=s.radii.reduce((sum,r,i)=>sum+abs(ideal[i]-r),0)/ideal.length;
 return s.form===order.form&&abs(s.radii[order.band]-order.target)<=order.tolerance&&err<20&&abs(s.h-forms[order.form][1])<30
}
// Record wrap-around UV positions. Repainting replaces pixel snapshots and also powers 3D collection views.
function beginMark(p){
 const a=[s.brush,round(p.u*4096),round(p.v*2048)];
 s.history.push(a);if(s.brush===4)s.marks.push({u:p.u,v:p.v,tool:4});
 stroke(p,p);s.strokes++
}
function addMark(prev,p){
 const a=s.history[s.history.length-1];
 if(!prev.visible)a.push(-1,-1);
 const x=round(p.u*4096),y=round(p.v*2048);
 if(a[a.length-2]===x&&a[a.length-1]===y)return;
 a.push(x,y);stroke(prev.visible?prev:p,p)
}
function repaint(){
 const tool=s.brush,when=s.click;
 pen.clearRect(0,0,1024,512);s.marks=[];s.strokes=0;painting=true;
 try{
  for(const a of s.history){
   s.brush=a[0];
   if(s.brush===6){bands();continue}
   if(s.brush<4){printMotif(a[1]/4096,a[2]/2048,a[3]/10);continue}
   let prev=null;
   for(let i=1;i+1<a.length;i+=2){
    if(a[i]===-1){prev=null;continue}
    const p={u:a[i]/4096,v:a[i+1]/2048};
    if(i===1&&s.brush===4)s.marks.push({...p,tool:4});
    stroke(prev||p,p);prev=p
   }
   s.strokes++
  }
 }finally{s.brush=tool;s.click=when;painting=false;lathe.markPaint()}
}
function undo(){
 if(!s.history.length){toast('没有更多笔迹了');return}
 s.history.pop();repaint();cue('tap',.4);renderUI()
}
function repeat(u,fn){for(const j of [-1,0,1])fn((u+j)*1024)}
function bands(){
 if(!painting)s.history.push([6]);
 pen.save();pen.fillStyle='rgba(16,48,104,.86)';
 for(const [y,w] of [[12,4],[20,2],[475,2],[483,5]])pen.fillRect(0,y,1024,w);
 pen.restore();s.marks.push({tool:6,u:.5,v:.1});lathe.markPaint();cue('slide',.32,.91);toast('圈出上下两组弦纹')
}
function printMotif(u,v,r){
 if(!painting)s.history.push([s.brush,round(u*4096),round(v*2048),round(r*10)]);
 const a=art[patterns[s.brush]],sz=clamp(133/r*160,152,310);
 const vh=clamp(173/s.h*512,219,358);
 const vv=clamp(v,vh/1024+.011,1-vh/1024-.011);
 pen.save();pen.globalAlpha=.94;
 repeat(u,x=>pen.drawImage(a,x-sz/2,vv*512-vh/2,sz,vh));pen.restore();
 s.marks.push({u,v:vv,tool:s.brush});s.click=clock;s.strokes++;lathe.markPaint();cue('stamp',.37,1.13)
}
function stroke(a,b){
 let du=b.u-a.u;if(du>.5)du--;if(du<-.5)du++;
 const dv=b.v-a.v,dist=hypot(du*1024,dv*512);
 const radius=clamp(5.5-.095*dist,1.8,5.7);
 const steps=max(1,Math.ceil(dist/2));
 pen.save();
 pen.fillStyle=s.brush===5?'#101010':'rgba(12,37,99,.61)';
 pen.globalCompositeOperation=s.brush===5?'destination-out':'source-over';
 for(let j=1;j<=steps;j++){
  const f=j/steps;
  repeat(a.u+du*f,x=>{pen.beginPath();pen.ellipse(x,(a.v+dv*f)*512,s.brush===5?20:radius,s.brush===5?19:radius*.91,0,0,A);pen.fill()})
 }
 pen.restore();lathe.markPaint()
}
function tidy(amt){
 for(let k=0;k<amt;k++){
  let a=s.radii.slice();
  for(let j=2;j<SEG-3;j++)s.radii[j]=.24*a[j-1]+.52*a[j]+.24*a[j+1]
 }
 lathe.markShape()
}
function go(stage){
 gesture=null;s.pressed=false;message='';toastUntil=-1;s.stage=stage;s.guideT=0;s.click=clock;
 if(stage===0){s.trim=0;s.glaze=s.heat=0;s.auto=true}
 if(stage===1){s.trim=1;s.glaze=0;s.auto=false;s.yaw=0;s.spin=0;tidy(2)}
 if(stage===2){s.auto=true;s.yaw=0;s.glaze=0}
 if(stage===3){s.auto=false;s.glaze=1;s.fireTime=0;s.flame=.14;s.excess=s.good=s.heat=s.cooling=0}
 if(stage===4){
  const front=s.marks.find(x=>x.tool<5);
  s.fired=1;s.heat=0;s.auto=false;s.spin=0;s.yaw=.5;
  s.angle=(.5-(front?.u??.5))*A-.135;s.done=true;s.quality=1+(s.excess<1.15?1:0)+(s.excess<.38&&s.fireTime<17?1:0);
  if(order){progress[order.id]=max(progress[order.id],s.quality);save()}app.buzz();cue('win',.48)
 }
 if(stage!==4)cue('bell',.37,1+stage*.09);
 renderUI()
}
function advance(){
 if(s.stage===0){
  if(order&&!bodyOK()){
   toast(s.form!==order.form?'请选 '+forms[order.form][0]:abs(s.h-forms[order.form][1])>=30?'高度偏差太多，点还原再试试':abs(s.radii[order.band]-order.target)<=order.tolerance?'轮廓偏差太多，点还原再试试':'在金线处推拉，调到绿灯再画');return
  }
  go(1)
 }else if(s.stage===1){
  if(!s.marks.some(x=>x.tool<5)){toast('先在瓶身留一笔');return}
  if(!reqOk()){toast(order.request);return}
  go(2)
 }else if(s.stage===2){
  if(s.glaze<.93){toast('从器底向上抹到瓶口');return}
  go(3)
 }else if(s.stage===3&&s.cooling>1.5)go(4)
}
function stampText(){
 const t=String(s.signature||'').trim();return t?Array.from(t).slice(0,4).join(''):'青花'
}
function workName(){return s.title|| (order?order.title:forms[s.form][0]+' · '+(motifs[s.marks.find(v=>v.tool<5)?.tool]||'手绘'))}
function collect(){
 if(!s.done||photo)return;
 const entry={id:s.id,title:workName(),form:s.form,h:s.h,
  radii:s.radii.map(x=>round(x*100)/100),hue:s.hue,rough:s.rough,angle:s.angle,
  signature:s.signature,quality:s.quality,history:s.history};
 if(JSON.stringify(entry).length>30000){toast('这件笔迹很多，点留影后可截屏保存',2.5);return}
 store.shelf=store.shelf.filter(x=>x.id!==s.id);store.shelf.unshift(entry);store.shelf.length=min(12,store.shelf.length);
 store.signature=s.signature;save();s.saved=true;
 cue('bell');app.buzz();toast('收进瓷架了');renderUI()
}
function openPhoto(i){
 if(i===null){s.auto=false;s.spin=0;s.yaw=0;return}
 const item=store.shelf[i];if(!item||photo)return;
 photo={s,order};order=null;gesture=null;message='';toastUntil=0;
 s={...s,...item,stage:4,fired:1,glaze:1,trim:1,spin:0,auto:false,heat:0,yaw:0,marks:[],saved:true,done:true,click:clock-1};
 lathe.markShape();repaint();renderUI()
}
function closePhoto(){
 if(!photo)return;
 s=photo.s;order=photo.order;photo=null;
 lathe.markShape();repaint();renderUI()
}
function choose(id){
 start(id);store.free=id===null;
 store.p.level=store.free?1:id+1;save()
}
function act(action,index){
 switch(action){
 case 'free':choose(null);break;
 case 'order':choose(index);break;
 case 'form':setShape(index);break;
 case 'resetshape':setShape(s.form);break;
 case 'brush':toastUntil=0;s.brush=index;s.auto=false;s.yaw=0;s.spin=0;break;
 case 'spin':s.auto=!s.auto;s.yaw=0;break;
 case 'undo':undo();break;
 case 'bands':bands();break;
 case 'back':go(max(0,s.stage-1));break;
 case 'next':advance();break;
 case 'again':choose(order?(order.id+1)%36:null);break;
 case 'collect':collect();break;
 case 'photo':openPhoto(index);break;
 case 'return':closePhoto();break;
 case 'sign':s.signature=index;store.signature=index;save();if(s.saved)collect();break;
 case 'sound':store.mute=!store.mute;app.save('mute');if(!store.mute)cue('bell',.38);else bank.stop();break
 }
 renderUI()
}
function fire(on){
 if(s.stage!==3||s.cooling)return;
 s.pressed=on;if(on)cue('hiss',.44,.74)
}
function changeGlaze(p){
 const value=clamp((414-p.y+17)/s.h);
 if(gesture&&!gesture.soaked){
  if(value>s.glaze+.19){if(!gesture.advised){gesture.advised=true;toast('从器底的亮线处开始往上提')}return}
  gesture.soaked=true;toastUntil=0
 }
 if(value>s.glaze){s.glaze=value;if(value>.96)s.glaze=1;updateMeter();cue('slide',.19,.63)}
}
function pointer(type,x,y,key){
 if(s.stage===3)return;
 const e={type:'pointer'+type,pointerId:key};
 const p={x,y:y-145,...lathe.map(s,x,y-145)};
 if(e.type==='pointerdown'){
  if(gesture)return;

  const side=Math.sign(p.x-210)||1;
  let kind='rotate';
  if(s.stage===0&&p.v>-.11&&p.v<1.055&&abs(p.x-210)<p.r+39)kind='shape';
  if(s.stage===1&&p.visible)kind=s.brush<=3?'print':'ink';
  if(s.stage===2)kind='glaze';
  gesture={id:e.pointerId,kind,p,side,down:p,startH:s.h,radii:s.radii.slice(),prevT:clock,moved:0,swirl:s.auto};s.yaw=0;
  if(kind==='ink'||kind==='print'||kind==='rotate'){
   s.auto=false;
   if(kind!=='rotate')s.spin=0;
  }
  if(kind==='ink'){
   beginMark(p)
  }
  if(kind==='glaze')changeGlaze(p);
  if(kind==='shape')cue('slide',.32,.68);
  s.guideT=9;
  return
 }
 const f=gesture;if(!f||e.pointerId!==f.id)return;
 if(e.type==='pointercancel'){
  if(f.kind==='shape'){s.radii=f.radii;s.h=f.startH;lathe.markShape()}
  if(f.kind==='ink')undo();
  gesture=null;return
 }
 const dx=p.x-f.p.x,dy=p.y-f.p.y;f.moved+=hypot(dx,dy);
 const dt=clamp(clock-f.prevT,.01,.07);f.prevT=clock;
 if(f.kind==='shape'){
  if(f.moved>1.4){
   let center=clamp(p.v,.01,.953);
   const sigma=clamp(23/s.h,.059,.145);
   const push=clamp(dx*f.side*.86,-66,66);
   for(let i=0;i<=SEG;i++){
    let v=i/SEG,z=(v-center)/sigma;
    let weight=exp(-z*z*.5)-.135*exp(-z*z*.097);
    const foot=clamp((1-v)*13);
    s.radii[i]=clamp(s.radii[i]+push*weight*foot,18,163)
   }
   if(abs(dy)>abs(dx)*.72){
    const diff=dy*(1-center)*.69,nh=clamp(s.h-diff,115,354);
    const mul=pow(s.h/nh,.27);
    for(let i=0;i<SEG-2;i++)s.radii[i]=clamp(s.radii[i]*mul,18,163);
    s.h=nh
   }
   tidy(1);s.stretches++;cue('slide',.16,.92)
  }
 }else if(f.kind==='rotate'){
  s.angle+=dx*.012;if(abs(dx)>.01)s.yaw=clamp(dx*.012/dt,-4,4)
 }else if(f.kind==='ink'&&p.visible){
  addMark(f.p,p);
  if(f.moved>5)cue('slide',.135,1.7)
 }else if(f.kind==='glaze')changeGlaze(p);
 f.p=p;
 if(e.type==='pointerup'){
  if(f.kind==='print')printMotif(f.down.u,clamp(f.down.v),f.down.r);
  if(f.kind==='shape'){tidy(3);if(f.moved<4)toast('左右推拉改变轮廓，上下拖动调高度')}
  if(f.kind==='glaze'&&s.glaze>=.93){s.glaze=1;cue('good');toast('釉已铺满，可以入窑了')}
  if(f.kind==='rotate'&&f.moved<3&&s.stage===1)toast('把纹样印在器身上');
  if(f.kind==='ink'&&s.brush===5){
   // A fully erased decoration must be drawn again before glazing.
   const data=pen.getImageData(0,0,1024,512).data;let any=false;
   for(let j=3;j<data.length;j+=4)if(data[j]>32){any=true;break}
   if(!any)s.marks=[]
  }
  gesture=null
 }
}
function step(dt){
 clock+=dt;s.guideT+=dt;if(clock>toastUntil)message='';
 const targetSpin=s.auto?(s.stage===4?.205:s.stage===2?.77:.63):0;
 s.spin=mix(s.spin,targetSpin,1-exp(-dt*5.85));
 if(!gesture||gesture.kind==='shape'||gesture.kind==='glaze'){s.angle+=(s.spin+s.yaw)*dt;s.yaw*=exp(-3.75*dt)}
 if(abs(s.angle)>A)s.angle%=A;
 if(s.stage===3){
  if(s.cooling){
   const before=s.cooling;s.cooling+=dt;
   s.heat=clamp(1-s.cooling*.71);
   if(before<=1.5&&s.cooling>1.5){renderUI();cue('good',.48)}
   return
  }
  if(s.pressed||s.fireTime){
   s.fireTime+=dt;s.flame=clamp(s.flame+dt*(s.pressed?.46:-.354),.09,1);
   if(s.flame>=.43&&s.flame<=.74)s.good+=dt;
   else if(s.flame>.74)s.excess+=dt;
   if(s.good>=3){
    s.cooling=.001;s.pressed=false;s.good=3;s.hue=clamp(.25+s.excess*.56,.19,.94);s.rough=clamp(s.excess);
    renderUI();cue('bell',.6,.83);return
   }
  }
  s.heat=clamp(.24+s.flame*.63+.025*sin(clock*21));updateMeter()
 }
}
function stop(){
 if(gesture)pointer('cancel',gesture.p.x,gesture.p.y+145,gesture.id);
 s.pressed=false;gesture=null
}
function restore(){start(store.free?null:store.p.level-1)}
restore();
return {forms,stages,orders,stories,templates,patterns,motifs,SEG,progress,
 get s(){return s},get order(){return order},get clock(){return clock},get gesture(){return gesture},get toast(){return clock<toastUntil?message:''},
 step,act,bodyOK,reqOk,fire,pointer,stop,restore,cue,workName,stampText}
}