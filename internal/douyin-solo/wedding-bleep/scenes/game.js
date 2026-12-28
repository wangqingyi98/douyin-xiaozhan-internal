export const art={"cast":"detail/assets/cast.png","stage":"detail/assets/stage.jpg"};
export const sounds={"begin":"detail/assets/begin.mp3","bleep0":"detail/assets/bleep0.mp3","bleep1":"detail/assets/bleep1.mp3","cut":"detail/assets/cut.mp3","flip":"detail/assets/flip.mp3","lose":"detail/assets/lose.mp3","ok0":"detail/assets/ok0.mp3","ok1":"detail/assets/ok1.mp3","oops":"detail/assets/oops.mp3","open":"detail/assets/open.mp3","reset":"detail/assets/reset.mp3","talk":"detail/assets/talk.mp3","tap":"detail/assets/tap.mp3","win":"detail/assets/win.mp3"};
export function create(host){
const root={};const {canvas,ctx,W,H,dpr,images}=host;
const BleepLines={"a1":["我也说两句！",0.24,1.385,"00023455565473344995222223489937895334211466554465211000"],"a2":["哎呀，真般配！",1.753,1.37,"0011222222211211001487344310499975421125789998769953200"],"a3":["看着他长大的！",3.251,1.525,"0001111377555532001399300169762112210699999999921456443221000"],"a4":["今天真精神！",4.904,1.385,"00113665541137766655520015998853239966798112566444431000"],"a5":["新娘真漂亮！",6.417,1.405,"000111222234356876554114995111111179899997355666544321000"],"a6":["祝你们呀！",7.95,0.955,"000147999887544421234433468999985421000"],"a7":["和和美美！",9.033,1.055,"0001258999733999992224455542255455667631000"],"a8":["岁岁平安！",10.216,1.08,"00135999410149765321100344445579999965321000"],"a9":["红包拿好！",11.424,1.135,"0013553322987777523699999311288888866899852100"],"a10":["来，合个影！",12.687,1.13,"0013699999999974110244325888632344211345432100"],"a11":["亲家好！",13.945,0.785,"00011577855999992112996432101000"],"a12":["常回家吃饭！",14.858,1.25,"00011157865621374440379889111116920179999999642100"],"a13":["都来吃糖！",16.236,1.175,"00143344566997441011143022379999999999985321000"],"a14":["干杯！",17.539,0.705,"00049997232115557888876321000"],"a15":["我就说嘛！",18.372,0.995,"0002344212655641111895688426999999742100"],"a16":["好日子到了！",19.495,1.355,"0001589998766564522233451111111039999999874358775421000"],"a17":["前任也来了？",20.978,1.335,"000111111344322234479999996578652233311000255769962000"],"a18":["小美坐哪桌？",22.441,1.33,"000112567675258736741001999964444101010001444588873000"],"a19":["这孩子又胖了！",23.899,1.555,"000139882100013221122343212344325866101111699799763222333211000"],"a20":["小时候还尿床！",25.582,1.6,"0001144466641111797995477658612666461112899967211001445456564100"],"a21":["假发歪了！",27.31,1.005,"00011463221100019999993125655676535631000"],"a22":["红包里是欠条！",28.443,1.57,"000333111079899982363222113510011221126854342101233457786442100"],"a23":["红包能找零吗？",30.141,1.61,"00089999211678999933445675210199777776642323663111299999987651000"],"a24":["桌上的花能拿吗？",31.879,1.725,"000325867511376565213552110025799998212443432223323344452115543321100"],"a25":["打包盒给我！",33.732,1.395,"00056787811499999931245668810274359997995765432234553100"],"a26":["我都吃三轮了！",35.255,1.57,"000127654006999710111112444510000554541159846674565689999531100"],"a27":["赶紧催一催！",36.953,1.35,"000547777211015986521010499997433511001899654555432100"],"a28":["月薪多少？",38.431,1.35,"000112499899211149993322198545899541126686542222332100"],"a29":["房贷还完了吗？",39.909,1.575,"000376655111999887431100299988864879766544545761159987754432100"],"a30":["隔壁桌菜更好！",41.612,1.695,"00015542149997741159678540001389964213796567511168764334446777652000"],"a31":["我抢到捧花啦！",43.435,1.71,"000223556994012115996311479951023676456313889999997349977788775321000"],"a32":["我还有半小时！",45.273,1.63,"001235796111798447899510009999995157998985111112256768999999442000"],"a33":["我来相个亲！",47.031,1.505,"0001122356985445999999463111166944553341011179997555544321000"],"a34":["谁把麦给我的？",48.664,1.64,"000111111134348830599994122999999711134544322354542100022221110000"],"p1":["恭喜恭喜！",50.432,1.205,"0005996578521112344421179834563111124334333321000"],"p2":["新婚快乐！",51.765,1.265,"000001222320046432210001124579733336555689999732100"],"p3":["好般配！",53.158,0.885,"000115999920005999931011238999741000"],"p4":["亲一个！",54.171,0.95,"00022222122321111245111489999999943100"],"p5":["百年好合！",55.249,1.3,"0018995533232399842113999977311101133225678899983100"],"p6":["一家人！",56.677,1.01,"00012232111597558778969788888777996432000"],"p7":["吃糖吃糖！",57.815,1.355,"0001222698711115995331112278401139999999999999864211000"],"p8":["好日子！",59.298,0.96,"000123599854422321000001256544353211000"],"p9":["谢谢大家！",60.386,1.195,"000125998301574410699997200136999999999999962100"],"p10":["干杯干杯！",61.709,1.175,"00079779811487899999993048989804999999987434200"],"p11":["笑一个！",63.012,1.025,"00000002999997633222221014699999999632100"],"p12":["我会说！",64.165,1.065,"0014555532123210354457731147678999976442100"],"p13":["前任前任！",65.358,1.3,"0001029999853129966676401001113466322113998667523100"],"p14":["小美小美！",66.786,1.37,"0000019988999991139998996200009866898980278643334222100"],"p15":["又胖了！",68.284,0.99,"0002269999910001257666521122555444432100"],"p16":["还尿床！",69.402,1.045,"000134432335579985211101443453445655322100"],"p17":["假发歪了！",70.575,1.19,"000287778996000597999841158866554229999864222100"],"p18":["戒指是借的！",71.893,1.345,"001125996510001223411122100001134469967411768765532100"],"p19":["退货退货！",73.366,1.135,"0008799994589999972005988999338999999999631000"],"p20":["欠条欠条！",74.629,1.195,"001599991117889954200299891126799888888998762100"],"p21":["打包打包！",75.952,1.18,"001221111210334589963026456652059999999999742000"],"p22":["外卖到了！",77.26,1.03,"000497541156643000699999989721695543221000"],"p23":["伴郎更帅！",78.418,1.185,"001698974112655321000266421110000259999867521000"],"p24":["又迟到了！",79.731,1.225,"0004455441000012333115999999989436678765644321100"],"p25":["再来一次！",81.084,1.055,"0004999889859999863234751011124444484331000"],"p26":["给我瓜子！",82.267,1.175,"00023334326789994210049999972000111123454451100"],"p27":["走错厅了！",83.57,1.1,"00135875410269776410123596432358999989853100"],"p28":["这段剪掉！",84.798,1.06,"0002699701978531000236340000249999999531000"],"p29":["话筒没关！",85.986,1.01,"00179998214665421112222210147998876431000"],"p30":["导播救命！",87.124,1.215,"0004999999851147999610017988831244689877532221000"]}
;
(function(root){
'use strict';
// a = aunt, p = parrot. A plus ties two microphones to the same beat.
// A '>' marks a last-minute edit. The right hand side is the spoken take.
const chapters=[
 ['亲戚发言','红句按住消音，绿句松手让祝福通过。','#f26d69'],
 ['我再说两句','碰到连续的红句，可以一直按到下一句祝福。','#ee8e36'],
 ['鹦鹉学舌','鹦鹉会模仿亲戚，别让漏网的话再说一遍。','#249980'],
 ['临时改词','带改字的提词卡会翻面，认准开口前的最后一版。','#9781d2'],
 ['双麦同传','左边管阿姨，右边管鹦鹉。只消红色那一路。','#3f95c0'],
 ['婚礼大联播','两支麦克风抢着说，还会临时换词。手指可左右滑。','#c94573']
].map(([name,help,color])=>({name,help,color}));
const levels=[];
function stage(name,clue,pattern,speed=1){
 const id=1+levels.length,ch=Math.floor((id-1)/6),duet=ch>=4;
 let t=[1.53,1.32,1.27,1.33,1.5,1.39][ch];
 const lead=[1.4,1.16,1,.96,1.18,1.02][ch];
 const groups=[],items=[];
 const beats=pattern.split(' ');
 const gap=[.65,.43,.39,.45,.6,.36][ch]-(id-1)%6*.025;
 for(let i=0;i<beats.length;i++){
  const pair=beats[i].split('+');let longest=0;
  const group=[];
  for(let j=0;j<pair.length;j++){
   const codes=pair[j].split('>'),key=codes[codes.length-1];
   const actor=key[0]==='a'?1:2,lane=duet?actor-1:0;
   const [text,offset,len,meter]=BleepLines[key];
   const pitch=(ch===5&&i%3===2?.052:0)+(i%2?.006:-.017)+speed;
   const delay=duet&&pair.length>1&&((id+i)%2===j)?(ch===5?.23+.086*(i%3):.13):0;
   const at=t+delay,span=len/pitch,end=at+span;
   const q={index:items.length,i,actor,lane,key,text,red:isRed(key),at,end,offset,len,meter,pitch,span,
     prev:codes.length>1?codes[0]:null,lock:at-(ch===5?.51:.61)};
   items.push(q);group.push(q);
   longest=Math.max(longest,span+delay)
  }
  groups.push(group);
  t+=longest+gap+(ch===1&&group[0].red?-.14:0)
 }
 const red=items.filter(q=>q.red).length;
 const tries=Math.min(red,ch===0?1:ch<3?2:ch===3?2:3);
 const length=Math.max(...items.map(q=>q.end))+.16;
 levels.push({id,chapter:ch,name,clue,help:chapters[ch].help,groups,items,duet,lead,length,tries,red,gap})
}
function isRed(key){return Number(key.slice(1))> (key[0]==='a'?16:12)}
stage('谁也来了','第一次上岗，记得拦住「前任」。','a1 a17 a2',.91);
stage('红包找零','祝福放行，找零就免了吧。','a9 a23 a6 a7',.94);
stage('老照片','有些童年故事不必全场都知道。','a3 a20 a4 a19 a2',.97);
stage('年终关怀','今天不查工资条。','a11 a28 a7 a29 a14',.99);
stage('镜头拉近','摄影师随时都在特写。','a10 a21 a5 a24 a13',1);
stage('一桌熟人','拦住打听座位的阿姨。','a17 a2 a18 a12 a33 a14',1.01);
stage('两句的长度','连着两句不该播，按住别松。','a1 a32 a34 a6 a8');
stage('百元大钞','红包里面，好像夹了张纸。','a9 a22 a23 a11 a12 a14');
stage('开席五分钟','阿姨已经掏出了打包袋。','a13 a26 a25 a2 a30 a24 a14',1.02);
stage('长辈的关心','三连问来了，看准最后一个字。','a6 a28 a29 a27 a8 a7 a12',1.04);
stage('捧花归谁','阿姨要给自己征婚了。','a11 a31 a33 a10 a21 a4 a5',1.03);
stage('还没说完','还有半小时？先把麦克风看好。','a1 a32 a28 a4 a17 a18 a34 a2 a14',1.07);
stage('谁教你的','鹦鹉第一次登台，听听它学会了什么。','p12 p1 p13 p2 p26 p5',.97);
stage('左右学舌','每句话刚说完，肩膀上就有回声。','a3 a20 p16 a19 p15 a2 p3');
stage('红包会说话','别让鹦鹉念出红包里的内容。','a9 a22 p20 p19 a11 p6 p10',1.01);
stage('伴郎笑了','摄影师数到三，鹦鹉先开了口。','a10 p11 a21 p17 p23 a5 p4 p9',1.03);
stage('上错菜了','谁叫的外卖？喜糖先发出去。','p22 a13 p7 a30 p26 a25 p21 a14',1.06);
stage('前任回音壁','阿姨讲悄悄话，鹦鹉开了扩音。','p12 a17 p13 a18 p14 a34 p29 p2 p9',1.08);
stage('临场发挥','卡片说改就改，等它翻过来。','a1 a2>a17 a5 a20>a4 a21 a7');
stage('忘了关麦','蓝紫色改词记号出现时，先看再按。','p1 p5>p29 p30 p12 p18>p3 p25 p9',1.02);
stage('借来的戒指','戒指要交换，台词也要交换。','a2 p5>p18 a23>a9 p19 p4 a5>a28 p5',1.03);
stage('花拿错了','抢到捧花的阿姨想把整桌花带走。','a31 a24>a10 p11 a5>a24 a33 p27>p3 p2',1.06);
stage('导播看我','鹦鹉在给你发暗号。','p9>p27 p29 a8>a34 p30>p1 a15 p7>p26 p25 p8',1.08);
stage('走错宴会厅','没关系，祝福一样能用。','a11 p3>p27 a17>a5 p24 p2 a6>a32 p28 p29>p9 a14',1.11);
stage('一左一右','每边一支麦，只按亮红的那一边。','a1+p1 a17+p2 a2+p13 a14+p10',.96);
stage('同桌翻译','好话留在耳边，秘密留在后台。','a11+p6 a20+p7 a4+p16 a19+p3 a12+p9');
stage('一手一张票','一个要找零，一个要退货。','a9+p20 a23+p1 a8+p19 a22+p6 a7+p5',1.01);
stage('合影倒计时','镜头、笑容、假发，都就位了吗？','a10+p11 a21+p4 a5+p17 a2+p23 a33+p2 a14+p10',1.03);
stage('喜糖先行','宴会厅里飞过一只饿鹦鹉。','a13+p26 a30+p7 a26+p8 a2+p22 a25+p3 a14+p21',1.05);
stage('亲戚接力赛','阿姨一直问，鹦鹉也一直抢答。','a28+p1 a29+p6 a7+p18 a19+p3 a8+p24 a11+p13 a14+p10',1.07);
stage('全场听得见','留心提词翻面，左边右边都可能换词。','a1+p1 a2>a17+p2 a5+p3>p13 a18+p14>p6 a7+p9');
stage('迟到的伴郎','进错厅的伴郎，偏偏坐在第一排。','p12 a11+p3>p27 a2>a19+p6 a10+p24 a4+p23 a17>a5+p11 p2',1.03);
stage('把捧花还我','鹦鹉抢词时，划到另一根推子。','a31+p1 a2+p19 a33+p11 a24>a5+p3>p25 a12>a24+p8 a13+p7 a14+p10',1.06);
stage('谁叫了外卖','阿姨没说完，送餐员已经到了。','p22 a13+p26 a26+p7 a5>a30+p1 a21>a8+p21 a25+p6 a14+p10>p29 p9',1.08);
stage('这段能剪吗','快到片尾，拦住最后一次即兴发挥。','a1+p12 a34+p3 a4+p5>p29 a15>a32+p2 a6+p28 a8+p30 a33+p7 a14+p26>p10',1.1);
stage('全场大合唱','让祝福播到最后一个字。','a11+p1 a17+p2 a18>a2+p14 a9+p6>p20 a7>a23+p5 a4+p23 a5>a34+p8 a10+p29 a16+p30>p3 a14+p10',1.12);
root.BleepBook={chapters,levels,isRed}
})(root);

;
const BleepBook=root.BleepBook
;
(function(root){
'use strict';
const {levels,isRed}=BleepBook;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(x,b));
function create(emit=()=>{}){
 const s={};
 function reset(n){
  const L=levels[clamp(Math.round(n)||1,1,36)-1];
  Object.assign(s,{L,level:L.id,phase:'ready',time:0,elapsed:0,phaseTime:0,buttons:[false,false],damage:0,by:0,
   combo:0,longest:0,correct:0,secrets:0,total:0,ratio:1,stars:0,hearts:L.tries,reaction:['',''],flashAt:[-5,-5],fail:'',
   track:L.items.map(q=>({...q,started:false,issued:false,marked:false,over:false,score:0,flip:!q.prev}))});
  return s
 }
 function begin(){
  if(s.phase!=='ready')return;
  s.phase='play';s.phaseTime=0;s.elapsed=0;emit('begin',0)
 }
 function set(lane,state){
  lane=Number(lane);if(s.phase!=='play'||lane<0||lane>(s.L.duet?1:0)||!Number.isInteger(lane))return;
  if(s.buttons[lane]===!!state)return;
  s.buttons[lane]=!!state;emit(state?'cut':'open',lane)
 }
 function release(){set(0,false);set(1,false)}
 function finish(win){
  s.phase=win?'win':'lose';s.phaseTime=0;s.buttons[0]=s.buttons[1]=false;
  s.stars=!win?0:s.damage===0&&s.ratio>=.883?3:s.ratio>.74?2:1;
  emit(s.phase,s.stars)
 }
 function grade(q){
  const a=clamp(q.score/q.span);
  const pass=a>=(q.red?.59:.57);
  s.total++;s.by+=a;s.ratio=s.by/s.total;
  if(pass){
   s.correct++;s.combo++;s.longest=Math.max(s.longest,s.combo);
   if(q.red)s.secrets++
  }else{
   s.damage++;s.hearts--;s.combo=0;
   s.fail=q.red?'漏播「'+q.text.replace(/[！？]/g,'')+'」':'误消「'+q.text.replace(/[！？]/g,'')+'」'
  }
  s.reaction[q.lane]=pass?(q.red?'拦住了':'漂亮'):(q.red?'漏了':'误消');
  s.flashAt[q.lane]=s.time;
  emit(pass?'ok':'oops',q.lane,q)
 }
 function step(dt){
  if(!Number.isFinite(dt)||dt<=0)return;
  const v=Math.min(.22,dt);
  s.time+=v;s.phaseTime+=v;
  if(s.phase!=='play')return;
  const start=s.elapsed,end=start+v;
  s.elapsed=end;
  for(const q of s.track){
   if(q.over)continue;
   if(!q.issued&&end>=q.at-s.L.lead){q.issued=true;emit('cue',q.lane,q)}
   if(!q.flip&&end>=q.lock){q.flip=true;emit('flip',q.lane,q)}
   if(!q.started&&end>=q.at){q.started=true;emit('speak',q.lane,q)}
   if(!q.started)continue;
   // Integrate the part of the current frame that overlaps the spoken syllables.
   const share=Math.max(0,Math.min(end,q.end)-Math.max(start,q.at));
   if(s.buttons[q.lane]===q.red)q.score+=share;
   if(end+1e-7>=q.end){
    q.over=true;grade(q);
    if(s.hearts<1){finish(false);return}
   }
  }
  if(end>=s.L.length)finish(true)
 }
 reset(1);
 return {s,reset,begin,set,release,tick:step}
}
function peek(s,lane){
 const q=s.track.find(e=>e.lane===lane&&!e.over);
 if(!q)return null;
 const next=s.track.find(e=>e.lane===lane&&e.i>q.i);
 const now=s.elapsed,key=q.flip?q.key:q.prev;
 return {q,lane,next:next?(next.flip?next.key:next.prev):null,text:BleepLines[key][0],red:isRed(key),pending:!q.flip,
  wait:q.at-now,f:clamp((now-q.at)/q.span),mouth:now>q.at?+q.meter[Math.min(q.meter.length-1,Math.floor((now-q.at)*q.pitch*40))]/9:0}
}
root.BleepDesk={clamp,create,peek}
})(root);

;
const BleepDesk=root.BleepDesk
;
(function(root){
'use strict';
const {clamp,peek}=BleepDesk,PI=Math.PI,TAU=PI*2,{sin,cos,abs}=Math;
const col={cream:'#fff6d9',gold:'#ffce64',rose:'#c32643',ink:'#320e20',cool:'#68fcd2',red:'#ff3851'};
function layout(H,dpr,t,b){
 const top=t+17,bottom=b+18,span=H-top-bottom,short=span<750;
 return {H,dpr,top,bottom,span,short,head:top+43,deck:top+Math.round(span*.604),live:top+Math.round(span*.535),unit:clamp(span/840,.73,1.14)}
}
function tile(w,h){const can=document.createElement('canvas');can.width=Math.round(w);can.height=Math.round(h);return can}
function ramp(g,colors){colors.forEach((x,j)=>g.addColorStop(j/(colors.length-1),x));return g}
function disk(c,x,y,r,color){c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=color;c.fill()}
function egg(c,x,y,w,h,color,rot=0){c.beginPath();c.ellipse(x,y,w,h,rot,0,TAU);c.fillStyle=color;c.fill()}
function glow(c,x,y,w,h,color){
 if(w<.05||h<.05)return;
 c.save();c.translate(x,y);c.scale(w,h);
 disk(c,0,0,1,ramp(c.createRadialGradient(0,0,0,0,0,1),[color,color.slice(0,7)+'00']));
 c.restore()
}
function ring(c,x,y,r,f,l,d,k){c.beginPath();c.arc(x,y,r,f,l);c.strokeStyle=k;c.lineWidth=d;c.stroke()}
function rect(c,x,y,w,h,r,fill,edge,d=1){
 const p=new Path2D();r=Math.min(r,h/2,w/2);
 p.moveTo(x+r,y);p.arcTo(x+w,y,x+w,y+h,r);p.arcTo(x+w,y+h,x,y+h,r);p.arcTo(x,y+h,x,y,r);p.arcTo(x,y,x+w,y,r);p.closePath();
 if(fill){c.fillStyle=fill;c.fill(p)}if(edge){c.lineWidth=d;c.strokeStyle=edge;c.stroke(p)}return p
}
function path(c,d,paint,edge=0){const p=typeof d==='string'?new Path2D(d):d;
 if(edge){c.lineWidth=edge;c.strokeStyle=paint;c.stroke(p)}
 else{c.fillStyle=paint;c.fill(p)}
}
function text(c,label,x,y,size,ink,bold=700,shadow){
 c.font=bold==='banner'?'400 '+size+'px '+host.font:bold+' '+size+'px '+host.sans;
 c.textAlign='center';c.textBaseline='middle';
 if(shadow){c.strokeStyle=shadow[0];c.lineWidth=shadow[1];c.strokeText(label,x,y)}
 c.fillStyle=ink;c.fillText(label,x,y)
}
function sparkle(c,x,y,r,ink,a=0,five=false){
 c.save();c.translate(x,y);c.rotate(a);
 const p=new Path2D(),n=five?5:4;
 for(let i=0;i<2*n;i++){
  const q=PI*i/n-PI/2,rad=r*(i%2?(five?.54:.25):1);
  if(!i)p.moveTo(cos(q)*rad,sin(q)*rad);else p.lineTo(cos(q)*rad,sin(q)*rad)
 }
 p.closePath();if(five)path(c,p,'#b06b24',2);path(c,p,ink);c.restore()
}

function vgrad(c,y,h,colors){return ramp(c.createLinearGradient(0,y,0,y+h),colors)}
function big(c,str,y,size,st=1){
 const paint=vgrad(c,y-size*.54,size,st?['#fff7de','#ffffec','#ffd675','#ffa838']:['#fffbea','#ffe7a7','#ffd47f']);
 
 text(c,str,210,y+6,size,'#ac122b','banner',['#710b29',10]);
 text(c,str,210,y+4,size,'#ae1927','banner',['#ae1927',7]);
 text(c,str,210,y-1,size,paint,'banner',['#fff0b2',1.6])
}
function mic(c,x,y,scale,off=false,color='#fff6d7'){
 c.save();c.translate(x,y);c.scale(scale,scale);
 rect(c,-6,-17,12,21,6,color);
 path(c,'M-11 -6V-2A11 11 0 0 0 11 -2V-6M0 9V16M-6 16H6',color,3);
 if(off){path(c,'M-15 -15L15 15','#9d0a2c',6.9);path(c,'M-15 -15L15 15',color,3.4)}
 c.restore()
}
function stand(c,x,y,r,t){
 c.save();c.translate(x,y);c.scale(r,r);c.rotate(-.146+sin(t*6)*.017);
 rect(c,-6,16,12,119,5,vgrad(c,12,73,['#280b11','#595160','#4d3d47']));
 rect(c,-8,34,16,8,3,'#e5a44a');
 rect(c,-21,-34,42,63,20,ramp(c.createLinearGradient(-22,0,22,0),['#683121','#ffca57','#ffeaa1','#ce752a','#934724','#ffa761']),'#54252b',1.4);
 for(let j=0;j<6;j++){
  const w=j===0?12:j<2?15:17;
  rect(c,-w,-27+7.8*j,w*2,4,2.45,'#54252b');
  rect(c,-w+4,-23+7.8*j,w*2-9,1.1,.55,'#fff1c2ab')
 }
 path(c,'M-27 -1V7Q-27 34 0 34T27 7V-1','#672231',7);
 path(c,'M-27 -1V7Q-27 34 0 34T27 7V-1','#ed9045',4.8);
 path(c,'M-27 -1V7Q-27 31 0 32T26 7V-1','#ffe39e',1.4);
 for(const d of [-1,1]){
  disk(c,d*24,-4,5,'#7e2730');disk(c,d*24,-4,3.65,'#ffdf81')
 }
 c.restore()
}
function back(pics,G){
 const w=420,H=G.H,d=G.dpr;
 const bg=tile(w*d,H*d),c=bg.getContext('2d',{alpha:false});c.scale(d,d);
 let h=Math.max(H*.87,630),b=h*2/3;
 c.fillStyle='#771931';c.fillRect(0,0,w,H);
 c.drawImage(pics.stage,0,0,w,h);
 c.fillStyle=vgrad(c,0,172,['#420518a8','#630d1629','#67122400']);c.fillRect(0,0,w,172);
 return bg
}
// Illustrated portraits only provide the unvoiced pose. Visemes are drawn at
// the measured 40 Hz speech envelope, independently for the two tracks.
const face=[
 [0,511,145,925,257,544],[513,512,144,925,772,551],[1034,502,195,925,1293,596]
];
function doll(c,atlas,i,x,y,h,t,vis=0,turn=0,level=0){
 const [sx,sw,sy,bottom,mx,my]=face[i],sh=bottom-sy;
 const a=h/sh,bob=sin(t*2.9+i*2)*.009+vis*.014;
 c.save();c.translate(x,y+2);c.rotate(turn+sin(t*2+i)*.016+sin(t*10)*vis*.018);
 c.scale(a,a*(1+bob));c.translate(-mx,-bottom);
 c.drawImage(atlas,sx,sy,sw,sh,sx,sy,sw,sh);
 c.translate(mx,my);
 if(vis>.012){
  if(i===2){
   const y=vis*30;
   egg(c,0,-8,33,9+y*.58,'#ae481f');
   path(c,'M-37 -16Q0 15 37 -16Q25 '+(y+14)+' 0 '+(y+9)+'Q-25 '+(y+9)+' -37 -16','#d86522');
   path(c,'M-33 -18Q0 6 33 -18Q22 '+(y+4)+' 0 '+(y+3)+'Q-25 '+(y+6)+' -33 -18','#59232e');
   egg(c,0,-1+y*.7,13,5+vis*4,'#fa8c82')
  }else{
   c.scale(1+vis*.155,1);const o=7+vis*38;
   let p=new Path2D();
   p.moveTo(-31,-4);p.quadraticCurveTo(-2,13-16*vis,31,-4);
   p.bezierCurveTo(30,o*1.12,-16,o*1.46,-31,-4);p.closePath();
   path(c,p,'#863118',5);path(c,p,'#5c1c25');c.save();
   if(vis>.09)egg(c,1,1+o*.61,10+6*vis,1.6+4.5*vis,'#ff7878');
   if(vis>.44)egg(c,0,4,18,2.4,'#fffbe6');c.restore()
  }
 }
 c.restore()
}
function heart(c,x,y,r,on){
 c.save();c.translate(x,y);c.scale(r/10,r/10);const d='M0 9Q-11 2 -10 -5Q-7 -13 0 -7Q8 -13 10 -5Q11 1 0 9Z';
 path(c,d,on?'#ffdc9e':'#f0d2b173',1.9);path(c,d,on?'#ff5460':'#763141');
 if(on)egg(c,-5.5,-4.8,1.3,2.3,'#fff7de',.5);c.restore()
}
function confetti(c,s,G,win){
 const t=s.time;
 for(let i=0;i<(win?50:17);i++){
  const x=212+Math.cos(i*19.6)*196+Math.cos(t*1.8+i)*15;
  const y=(i*49+(win?140:21)*t)%(G.deck+46)-24;
  if(!win&&x>65&&x<361)continue;
  const color=['#fff3bb','#ffc53e','#ff8991','#fff3ed','#ffe095'][i%5];
  if(i%3===0)sparkle(c,x,y,4.6+sin(3*t+i)*1.9,color,i+.4*t);
  else{c.save();c.translate(x,y);c.rotate(t*2+i*3);c.fillStyle=color;c.fillRect(-2,-5,4,10);c.restore()}
 }
}
function lineup(c,atlas,G,s,base,ready){
 const h0=base-G.head,H=h0*(ready?.655:.67),t=s.time;
 const rdy=s.phase==='ready';
 c.save();
 const guide=G.head+h0*(G.short?.193:.195);
 if(rdy&&s.level===1){
  c.save();c.translate(210,guide);c.rotate(-.067);c.translate(-210,0);
  big(c,'婚礼直播',-h0*.079,clamp(h0*.125,34,51),0);
  big(c,'消音师',h0*.063,clamp(h0*.208,58,80));
  sparkle(c,63,5,10,'#fff1a8',.26);sparkle(c,354,-13,9,'#ffeb85',.2);
  c.restore()
 }else{
  const win=s.phase==='win',head=rdy?s.L.name:win?(s.level===36?'完美收官':'完美救场'):'直播翻车';
  const sub=rdy?s.L.clue:win?'拦住 '+s.secrets+' 句口误  ·  最多连中 '+s.longest+' 句':s.fail;
  big(c,head,guide-h0*.066,Math.min(335/head.length,clamp(h0*.145,38,64)));
  let size=Math.min(16.5,353/sub.length);
  const w=Math.min(396,size*sub.length+28),y=guide+h0*.069;
  rect(c,(420-w)/2,y-16,w,32,16,'#4f0a22dc','#ffbf735e');
  text(c,sub,210,y+.5,size,'#fff5cd',800)
 }
 const a=H;
 glow(c,210,base-113,212,215,'#ffdc8d7b');
 doll(c,atlas,1,101,base+11,a*.873,t,0,-.155);
 doll(c,atlas,2,324,base+3,a*.783,t,0,.149);
 doll(c,atlas,0,210,base+27,a*1.035,t,s.phase==='win'?.54+.23*sin(t*6):.085*(1+sin(t*4)),-.018);
 stand(c,210,base-a*.153,clamp(G.unit*.96,.72,1),t);
 c.restore()
}
function concert(c,atlas,G,s,base,info){
 const {L,time:t,elapsed:e}=s;
 const H=base-G.head-70;
 const y=G.head+34;
 rect(c,20,y-19,380,41,20,'#43091bd9','#ffe3b458');
 disk(c,42,y+1,5+sin(t*6)*.8,'#ff3d46');
 text(c,'直播中',76,y+2,15,'#ffecd6',900);
 const x=345-(L.tries-1)*12.5;
 for(let i=0;i<L.tries;i++)heart(c,x+i*25,y+2,9.2,i<s.hearts);
 rect(c,119,y-3,154,8,4,'#fff9dd34');
 rect(c,119,y-3,Math.max(3,154*e/L.length),8,4,'#ffbf44');
 const ready=info[0]?.q||s.track.at(-1);
 if(L.duet){
  const h=Math.min(H,312);
  for(let i=0;i<2;i++){
   const inf=info[i],x=105+210*i;
   const body=inf&&inf.wait<.042;
   if(body)glow(c,x,base-h*.52,132,h*.72,inf.red?'#ffc0a8ae':'#fffbbb9f');
   doll(c,atlas,1+i,x,base+13,h*(i?.94:1),t,inf?.mouth||0,i?.054:-.054);
   stand(c,x+(i?-14:14),base-28,.72,t)
  }
 }else{
  const i=ready.actor,h=Math.min(H+7,373);
  const mode=info[0];
  const f=mode&&mode.wait>0?clamp((mode.wait-.25)/.33):0;
  const left=i===1?1:-1;
  if(L.chapter>=2)doll(c,atlas,3-i,210-left*147,base+16,h*.49,t,0,-left*.12);
  glow(c,210,base-h*.43,188,h*.69,'#ffeaa580');
  doll(c,atlas,i,210+(L.chapter>=2?left*24:0),base+16,h*(i===1?1:.963)*(1-.053*f),t,mode?.mouth||0,-left*.023);
  stand(c,210+(L.chapter>=2?left*21:0),base-38,.97,t);
  if(mode&&mode.wait<0&&mode.red&&!s.buttons[0]){
   c.save();c.translate(102,base-h*.76);c.rotate(-.19);
   text(c,'!',0,0,37,'#ffe96b',900,['#7a1938',5]);c.restore()
  }
 }
 for(let i=0;i<(L.duet?2:1);i++){
  const q=s.time-s.flashAt[i],msg=s.reaction[i];
  if(q>.64||!msg)continue;
  const x=L.duet?105+210*i:68,yy=base-26-q*56;
  c.save();c.globalAlpha=clamp(1-(q-.42)/.22);
  rect(c,x-39,yy-15,78,30,15,msg==='误消'||msg==='漏了'?'#9a1239':'#0e6d5c','#fff5c994');
  text(c,msg,x,yy+1,15,'#fff5d8');c.restore()
 }
}

function desk(c,s,G,base){
 const H=G.H-base;
 rect(c,-4,base,428,H+45,24,vgrad(c,base,H,['#c53946','#a72133','#65152c','#380e22']),'#501324',3);
 rect(c,-3,base+1,426,63,26,vgrad(c,base,33,['#fff7ba','#e39649','#8b2433','#ab2237']));
 rect(c,0,base+9,420,H+45,23,vgrad(c,base+5,H,['#7a1935','#561631','#341629','#240f23']),'#571329',2);
 rect(c,8,base+16,404,H+38,18,null,'#ffe6c237',1.2);
 for(const x of [21,399]){
  disk(c,x,base+29,5.2,'#240f21');disk(c,x,base+28,4.3,'#9f7061');
  c.save();c.translate(x,base+28);c.rotate(x>210?.5:-.35);rect(c,-3,-.83,6,1.73,.8,'#3e1928');c.restore()
 }
}
function meter(c,x,y,h,t,hot=0){
 rect(c,x-12,y,24,h,10,'#210f1e','#ffe0a848');
 const n=11,w=14,a=(h-15)/n;
 const lit=Math.floor((.56+.22*cos(t*7+x)+.14*sin(t*17+x)+hot*.13)*n);
 for(let i=0;i<n;i++){
  const color=i<7?'#56e2bf':i<9?'#ffcb5b':'#ff5365';
  rect(c,x-w*.5,y+h-8-(i+1)*a,w,Math.min(a*.66,9),2,i<lit?color:'#542937');
 }
}
function button(c,x,y,w,h,pushed,t,label,small=false){
 c.save();
 const rx=h*.45,oy=pushed?7:sin(t*4)*.5+1;
 rect(c,x-w*.5-4,y-h*.5-4,w+8,h+19,rx+5,'#220d1b','#c57b686b',1.5);
 rect(c,x-w*.5,y-h*.5+9,w,h,rx,vgrad(c,y-h/2,h,['#de4151','#9a1226','#720c23']),'#521122',2.1);
 c.translate(0,oy);
 const fill=pushed?['#ab1f37','#9a1230','#790a24']:['#ff8367','#fc3b41','#df1229'];
 rect(c,x-w*.5,y-h*.5,w,h,rx,vgrad(c,y-h*.5,h,fill),'#ffc967',2);
 rect(c,x-w*.5+4,y-h*.5+3,w-8,h-7,rx-3,null,'#ffeadc83',1.5);
 rect(c,x-w*.5+9,y-h*.5+5,w-18,h*.42,rx-6,vgrad(c,y-h*.5,h*.42,['#fff8dd30','#ff978500']));
 if(small){
  mic(c,x-w*.31,y-1,.65,pushed);text(c,label,x+w*.083,y+1,19,'#fff7e4',900,['#9b113349',3])
 }else{
  mic(c,x-w*.296,y-1,1.03,pushed||label==='按住消音');
  text(c,label,x+w*.083,y+1,27,'#fff8e7',900,['#a3243197',3])
 }
 c.restore()
}
function cue(c,s,G,info,lane,x,y,w,h){
 const small=s.L.duet,btn=s.buttons[lane];
 rect(c,x,y,w,h,15,'#240c1a','#854059',1.5);
 if(!info){text(c,'收麦',x+w*.5,y+h/2,21,'#ffcf7d');return}
 const {q,pending,wait,f,red}=info,flash=pending&&q.lock-s.elapsed<.65;
 const ink=red?'#ff8d85':'#71ffdb',back=red?'#68192e':'#164649';
 const top=wait>.02;
 const fill=red?'#ff5b66':'#57d6ad';
 const inset=5;
 rect(c,x+inset,y+inset,w-10,h-10,11,back,ink,wait<=0?1.8:.9);
 const name=q.actor===1?'阿姨':'鹦鹉';
 const title=pending?'将改词':red?(btn?'消音中':'按住消音'):(btn?'快松手':'放行');
 const font=small?14:15;
 const sub=top?wait.toFixed(1)+' 秒':f>.98?'完毕':'发言中';
 const cx=x+w/2,cy=y+h*.24;
 if(!small){
  const next=info.next,text2=next?'下一句  '+BleepLines[next][0]:'最后一句';
  text(c,text2,cx,y+h+14,15,next&&BleepBook.isRed(next)?'#ffada3':'#bfeee0');
 }
 const l0=small?x+29:x+48,r0=small?x+w-33:x+w-49;
 text(c,small?name:name+' 说',l0,cy,font,'#ffe9c7',700);
 text(c,title,cx+(small?-3:0),cy,small?14:18,flash?'#fff4ad':ink,800);
 text(c,sub,r0,cy,font,'#fff6ce');
 if(small){
  const next=info.next,edit=s.track.find(k=>k.lane===lane&&k.i>q.i);
  const subtitle=!next?'最后一句':!edit.flip?'待改  '+BleepLines[next][0]:'下句  '+BleepLines[next][0];
  const color=!next?'#ebd6ba':!edit.flip?'#e4b6ff':BleepBook.isRed(next)?'#ffaba5':'#a6f1dc';
  text(c,subtitle,cx,y+h+14,Math.min(14.4,(w-4)/subtitle.length),color)
 }
 const msg=info.text;
 const size=Math.min(small?24:32,(w-24)/msg.length,h*.31);
 c.save();
 const flip=q.prev?clamp(abs(s.elapsed-q.lock)*11.5,.1,1):1;
 c.translate(cx,y+h*.558);c.scale(1,flip);
 text(c,msg,0,0,size,'#fff9e6',900);
 c.restore();
 const xx=x+15,yy=y+h*.822;
 rect(c,xx,yy,w-30,6,3,'#151025a6');
 const v=top?1-clamp(wait/s.L.lead):1-f;
 rect(c,xx,yy,Math.max(3,(w-30)*v),6,3,top?'#ffd77f':fill);
 if(pending)rect(c,x+9,y+4,w-18,3,2,'#dfb8ff')
}
function booth(c,s,G,base,info){
 desk(c,s,G,base);
 const t=s.time,h=G.H-base-G.bottom;
 if(s.phase==='ready'){
   const by=base+h*.64;
  for(let side of [39,381])meter(c,side,base+.21*h,h*.56,t);
  const y=base+h*.14,H=.22*h;
  rect(c,65,y,290,H,15,'#180f20','#eb98587a',1.6);
  if(!s.L.duet){
   rect(c,72,y+7,135,H-14,9,'#61172c');
   rect(c,212,y+7,136,H-14,9,'#174343');
   text(c,'按住消音',140,y+H*.5+1,18,'#ff9994',900);text(c,'松手放行',280,y+H*.5+1,18,'#78ffe0',900);
  }else{
   text(c,'左麦  阿姨     |     右麦  鹦鹉',210,y+H*.5,18,'#eaffc6')
  }
  button(c,210,by,255,Math.min(h*.337,102),false,t,'开始直播');
  text(c,s.L.duet?'左右滑动，拦住红色那一路':'别让婚礼上的悄悄话播出去',210,base+h*.952,15,'#ffdbb1');
 }else if(s.phase==='play'){
  const live=s.L.duet;
  const cardH=Math.min(141,h*.362);
  const top=base+(G.short?30:36);
  const y=base+h*.721+(live?0:4),bh=Math.min(h*.242,90);
  for(let k=0;k<(live?2:1);k++){
   const x=live?112+196*k:210,w=live?185:364;
   const inf=info[k];
   cue(c,s,G,inf,k,x-w/2,top,w,cardH);
   const on=s.buttons[k];
   if(!live)for(let cx of [46,374])meter(c,cx,y-bh*.48,bh+9,t,on?1:0);
   if(on)glow(c,x,y,w*.63,bh*.91,'#f8415639');
   button(c,x,y,live?166:258,bh,on,t,on?'哔——':live?(k?'右麦消音':'左麦消音'):'按住消音',live)
  }
  text(c,(s.combo>=2?s.combo+' 连中  ·  ':'')+'已拦 '+s.secrets+' / '+s.L.red+' 句'+(live?'    只按红色那边':''),210,base+h*.938,16,'#ffe6c3');
 }else{
  const stars=s.phase==='win';
  const rate=stars?(s.damage?'婚礼顺利收官':'祝福都送到啦'):'拦住红句，也要留下绿句';
  if(h>260){
   const yy=base+50;
   text(c,rate,210,yy,19,'#ffe299');
   for(let j of [-1,1]){sparkle(c,210+147*j,yy,7,'#f9cd65',.05);sparkle(c,210+124*j,yy,4,'#ffe6af',.22)}
  }
 }
}
function create(pics){
 let cache,last;
 function render(c,s,G){
  if(last!==G){cache=back(pics,G);last=G}
  c.save();c.lineJoin='round';c.lineCap='round';
  host.drawWorld(c,cache,0,0,420,G.H);
  const ready=s.phase==='ready',live=s.phase==='play',win=s.phase==='win';
  const base=live?G.live:G.deck;
  if(!live)confetti(c,s,G,win);
  const info=live?[peek(s,0),s.L.duet?peek(s,1):null]:[null,null];
  if(live)concert(c,pics.cast,G,s,base,info);else lineup(c,pics.cast,G,s,base,ready);
  booth(c,s,G,base,info);
  c.restore()
 }
 return {render}
}
root.WeddingStage={layout,create}
})(root);

;
function mount(root,host){
 const {ctx,H,dpr,images}=host;
 const {levels,chapters}=root.BleepBook;
 const fingers=new Map();
 const play=root.BleepDesk.create((name,lane)=>{
  if(name!=='cue'&&name!=='speak')host.fx(name==='ok'?'ok'+lane:name);
  if(name==='oops'||name==='win'||name==='cut')host.buzz()
 });
 const s=play.s,art=root.WeddingStage.create(images),G=root.WeddingStage.layout(H,dpr,0,0);
 function mix(){
  host.speak(s);
  for(let i=0;i<2;i++)host.loop('bleep'+i,s.buttons[i]?.08:0,1)
 }
 function sync(){
  const pressed=[false,false];
  for(const lane of fingers.values())pressed[lane]=true;
  for(let j=0;j<2;j++)play.set(j,pressed[j]);
  mix()
 }
 function stop(){fingers.clear();play.release()}
 function input(type,x,y,k){
  if(type==='down'){
   if(y<G.head-6)return;
   if(s.phase==='ready'){play.begin();return}
   if(s.phase!=='play')return;
   fingers.set(k,s.L.duet&&x>210?1:0);sync()
  }else if(fingers.has(k)){
   if(type==='move'){
    const lane=fingers.get(k);
    if(!s.L.duet||!(lane===0&&x>222||lane===1&&x<198))return;
    fingers.set(k,1-lane)
   }else fingers.delete(k);
   sync()
  }
 }
 return {
  reset(n){fingers.clear();play.reset(n)},
  tick(dt){play.tick(dt);mix()},
  draw(){art.render(ctx,s,G)},phase:()=>s.phase,stars:()=>s.stars,
  levelName:n=>levels[n-1].name,chapterName:i=>chapters[i].name,
  summary:()=>s.phase==='win'?'守住了 '+s.secrets+' 个秘密，连对 '+s.longest+' 句':s.fail+'，红句才消音！',
  input,suspend:stop,dispose:stop
 }
}
;
return mount(root,host)
}
