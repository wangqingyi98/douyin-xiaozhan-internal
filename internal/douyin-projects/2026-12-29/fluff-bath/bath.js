import { applyEyeMatte } from './matte.js';
'use strict';
const {sin,cos,abs,PI,exp,min,max,round,hypot,sqrt,floor}=Math,TAU=PI*2;
const sat=v=>max(0,min(1,v)),lim=(v,a,b)=>max(a,min(b,v)),lerp=(a,b,w)=>a+(b-a)*w;
function smooth(a,b,v){v=sat((v-a)/(b-a));return v*v*(3-2*v)}
function rng(seed){return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}}
function shade(g,x,y,r,arr,x0=x,y0=y){
 const s=g.createRadialGradient(x0,y0,0,x,y,r);
 for(let i=0;i<arr.length;i++)s.addColorStop(i/(arr.length-1),arr[i]);return s
}
function linear(g,x,y,u,v,...items){const s=g.createLinearGradient(x,y,u,v);items.forEach((c,i)=>s.addColorStop(i/(items.length-1),c));return s}
function disk(g,x,y,a,b,c,r=0){if(a<=0||b<=0)return;g.beginPath();g.ellipse(x,y,a,b,r,0,TAU);inkFill(g,c)}
function aura(g,x,y,a,b,c,r=0){
 if(a<.01||b<.01)return;g.save();g.translate(x,y);g.rotate(r);g.scale(a,b);
 disk(g,0,0,1,1,shade(g,0,0,1,[c,c.slice(0,7)+'00']));g.restore()
}
const paths=new Map();
function form(g,d,c,w=0,stroke=null){
 let k=d;
 if(typeof d==='string'){k=paths.get(d);if(!k){k=new Path2D(d);if(paths.size<190)paths.set(d,k)}}
 if(c){inkFill(g,c,k)}
 if(w){g.strokeStyle=stroke;g.lineWidth=w;g.lineJoin=g.lineCap='round';g.stroke(k)}
}
function bend(g,x,y,u,v,a,b,c,w=2){g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(u,v,a,b);g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.stroke()}
function arc(g,x,y,rx,ry,start,end,clr,w,r=0){g.lineWidth=w;g.lineCap='round';g.strokeStyle=clr;g.beginPath();g.ellipse(x,y,rx,ry,r,start,end);g.stroke()}
function rect(g,x,y,w,h,r,c,s,b=1){g.beginPath();g.roundRect(x,y,w,h,r);if(c){inkFill(g,c)}if(s){g.strokeStyle=s;g.lineWidth=b;g.stroke()}}
function glint(g,x,y,size,c='#fffef7',angle=0){
 if(size<.05)return;
 g.save();g.translate(x,y);g.rotate(angle);g.scale(size,size);
 form(g,'M0 -1 C.13 -.24 .21 -.16 .86 0 C.21 .17 .13 .23 0 1 C-.13 .23 -.21 .17 -.86 0 C-.21 -.16 -.13 -.24 0 -1',c);g.restore()
}
function heart(g,x,y,z,a,c='#ff8193'){
 g.save();g.translate(x,y);g.rotate(a);g.scale(z,z);
 form(g,'M0 .81 C-.3 .52 -1 .1 -.94 -.38 C-.89 -.92 -.3 -.99 0 -.55 C.3 -.99 .89 -.92 .94 -.38 C1 .1 .3 .52 0 .81',c);
 form(g,'M-.75 -.36 Q-.72 -.66 -.44 -.6',null,.105,'#fff9');g.restore()
}
function paw(g,x,y,z,a,c){g.save();g.translate(x,y);g.rotate(a);g.scale(z,z);
 form(g,'M0 -.1 C-.4 -.1 -.94 .62 -.58 .8 C-.36 .95 -.14 .75 0 .77 C.14 .75 .36 .95 .58 .8 C.94 .62 .4 -.1 0 -.1Z',c);
 for(let s of [-1,1]){disk(g,s*.27,-.54,.212,.293,c,.16*s);disk(g,s*.73,-.22,.187,.256,c,.42*s)}
 g.restore()
}
const cnFont='sans-serif';
function label(g,str,x,y,size,c,weight=800,stroke=null,width=0,align='center'){
 g.font=weight+' '+size+'px '+cnFont;g.fillStyle=c;g.textAlign=align;g.textBaseline='middle';g.lineJoin='round';
 if(stroke&&width){g.strokeStyle=stroke;g.lineWidth=width;g.strokeText(str,x,y)}
 g.fillText(str,x,y)
}
function surface(w,h,d=1){return makeSurface(w,h,d)}
function imagePlate(g,img,size){g.drawImage(img,-size,-size,size*2,size*2)}
function fade(g,k,f){if(k<=0)return;g.save();g.globalAlpha*=sat(k);f();g.restore()}
function drop(g,x,y,size,angle=0){
 if(size<.1)return;
 g.save();g.translate(x,y);g.rotate(angle);g.scale(size,size);
 disk(g,0,.19,.82,.99,'#38211636');
 form(g,'M0 -1.58 Q-.19 -.98 -.52 -.43 C-1.78 1.43 1.69 1.56 .54 -.42 Q.21 -.89 0 -1.58',linear(g,0,-1,0,1,'#fff4','#6cabcc80','#b8ecffe0'),.065,'#fff6');
 bend(g,-.36,.04,-.47,-.2,-.14,-.72,'#fff',.22);
 arc(g,0,.07,.51,.54,.64,1.9,'#fff',.145);g.restore()
}
function leaf(g,x,y,scale,a){
 g.save();g.translate(x,y);g.rotate(a);g.scale(scale,scale);
 form(g,'M0 0 C-19 -35 22 -45 37 -39 C39 -14 27 -1 0 0',linear(g,6,-43,14,0,'#f7ffac','#b9dc42','#64a12d','#467524'));
 form(g,'M0 0 C4 -13 17 -25 37 -39 Q40 -4 0 0','#5894276b');
 bend(g,0,0,11,-20,32,-35,'#feffba9e',1.55);
 bend(g,-4,-12,-3,-24,13,-31,'#fff8c979',2.3);g.restore()
}

;
const assets={room:null,clay:null,coats:[]};
const boards=new WeakMap();
// Keep solid paint opaque on the native renderer. Opacity lives on the draw
// call so that the next gradient cannot inherit a translucent brush color.
const opacityTable=new Map();
function inkFill(g,paint,path){
 let style=paint,strength=1;
 if(typeof paint==='string'&&paint[0]==='#'&&(paint.length===5||paint.length===9)){
   let info=opacityTable.get(paint);
   if(!info){
     const n=paint.length===5?4:7;
     info={color:paint.slice(0,n),alpha:parseInt(paint.slice(n),16)/(n===4?15:255)};
     opacityTable.set(paint,info)
   }
   style=info.color;strength=info.alpha
 }
 const alpha=g.globalAlpha;
 if(strength!==1)g.globalAlpha=alpha*strength;
 g.fillStyle=style;
 if(path)g.fill(path);else g.fill();
 if(strength!==1)g.globalAlpha=alpha
}
function makeSurface(w,h,d=1){
 const c=document.createElement('canvas');
 c.width=round(w*d);c.height=round(h*d);
 const context=c.getContext('2d');
 if(!context)throw new Error('无法取得画布');
 boards.set(context,c);
 context.scale(d,d);return context
}
function board(ctx){return boards.get(ctx)}
function readPng(path){
 return new Promise((resolve,reject)=>{
   const i=new Image();
   i.onload=()=>resolve(i);
   i.onerror=()=>reject(new Error('图片未载入 '+path));i.src=path
 })
}
const pending=new Map(),seen=[];
function prime(id){
 const i=seen.indexOf(id);
 if(i!==-1)seen.splice(i,1);seen.push(id);
 if(ears[id]&&assets.coats[id])return Promise.resolve(id);
 if(pending.has(id))return pending.get(id);
 const base=(id===0?'assets/':'detail/assets/')+'p'+id;
 const p=Promise.all([readPng(base+'_0.png'),readPng(base+'_1.png'),readPng(base+'_ear.png')]).then(all=>{
  assets.coats[id]=[all[0],all[1]];ears[id]=all[2];
  pending.delete(id);return id
 }).catch(err=>{pending.delete(id);throw err});
 pending.set(id,p);return p
}
function releaseOld(keep){
 for(let i=0;i<seen.length&&seen.length>9;){
   const id=seen[i];
   if(!id||pending.has(id)||keep.includes(id)){i++;continue}
   seen.splice(i,1);assets.coats[id]=null;ears[id]=null
 }
}
function loadRoom(){
 return Promise.all([readPng('assets/onsen.png'),readPng('assets/clay.png'),prime(0),readPng('assets/foam.png'),readPng('assets/iris.png')]).then(all=>{
  assets.room=all[0];assets.clay=all[1];assets.foam=all[3];assets.iris=all[4]
 })
}
function poster(g,v,reason){
 g.save();g.setTransform(v.scale,0,0,v.scale,0,0);
 const h=v.fullHeight;
 if(assets.room)g.drawImage(assets.room,0,0,420,h);
 else{
   rect(g,0,0,420,h,0,linear(g,0,0,230,h,'#fff0bc','#bce5c9','#8ccfbe'));
   for(let i=0;i<12;i++)bubble(g,20+(i*119)%386,h*(.13+.08*(i%9)),9+(i*19)%34)
 }
 logo(g,213,h*.29,1.54);
 if(assets.clay){
  g.save();g.translate(210,h*.49);g.scale(.84,.84);imagePlate(g,assets.clay,144);
  const s={...restPose(0),dirty:1,fluff:0,open:0,grin:0};
  face(g,0,s);
  for(let side of [-1,1])foot(g,0,side,s);g.translate(-14,-102);sprig(g,0);g.restore()
 }
 cap(g,210,h*.68,236,53,26,'#fffff7','#fff6d9','#cead77');
 label(g,reason||'正在放洗澡水…',210,h*.68,18,'#6c482b',800);
 g.restore()
}
function paintRoom(g,z) {
 const view=z.screen;
 if(!view){g.drawImage(assets.room,0,0,420,z.h);return}
 g.save();g.setTransform(1,0,0,1,0,0);
 const W=view.screenWidth,H=view.screenHeight,room=assets.room;
 const ratio=room.height;
 const a=Math.floor(ratio*.26),b=Math.floor(ratio*.753);
 const t=Math.floor(view.offY+view.k*z.h*.26),d=Math.floor(view.offY+view.k*z.h*.753);
 g.drawImage(room,0,0,room.width,a,0,0,W,t+1);
 g.drawImage(room,0,a,room.width,b-a,0,t,W,d-t+1);
 g.drawImage(room,0,b,room.width,ratio-b,0,d,W,H-d);
 g.restore()
}
const washBoards=new Map();
function washBoard(key){
 let a=washBoards.get(key);
 if(!a){
  a=makeSurface(304,304,2);a.translate(152,152);washBoards.set(key,a)
 }else{
  a.globalCompositeOperation='source-over';a.globalAlpha=1;a.clearRect(-152,-152,304,304)
 }
 return a
}
let irisLayer;
function eyeLens(g,u,paint){
 if(!irisLayer)irisLayer=makeSurface(100,100);
 const a=irisLayer;
 a.save();a.clearRect(0,0,100,100);a.translate(50,50);a.scale(46/u,46/u);
 paint(a);a.restore();
 applyEyeMatte(a,assets.iris);
 const d=u*100/46;g.drawImage(board(a),-d/2,-d/2,d,d)
}

;
// All joint positions below are in the pet's space. The scene composites these
// in depth order: tail and ears / fur / travelling wash masks / face / front paws.
const friends=[
 {name:'麦芽',species:'橘猫',line:'刚吹成一朵小橘云，又想踩水了。',fur:'#f8aa49',edge:'#be6427',toe:'#fff3d8',ink:'#974621',iris:'#a16424',tint:'#ffdd8d',mood:'呼噜呼噜……'},
 {name:'枫糖',species:'赤狐',line:'尾巴晒得暖烘烘，刚好抱着睡。',fur:'#ed7529',edge:'#ab421d',toe:'#67372b',ink:'#904126',iris:'#966127',tint:'#ffb88e',mood:'尾巴摇起来啦'},
 {name:'桃酥',species:'垂耳兔',line:'两只耳朵都藏着甜甜的泡泡香。',fur:'#ffebda',edge:'#d59185',toe:'#fff4e9',ink:'#ba666e',iris:'#92465b',tint:'#ffc8d0',mood:'耳朵软软的吧？'},
 {name:'布丁',species:'水豚',line:'只要头顶桔子稳，泡多久都行。',fur:'#cd8c43',edge:'#8b4a27',toe:'#9b5e37',ink:'#603722',iris:'#805134',tint:'#ffcf97',mood:'橘子可别滚掉啦'},
 {name:'青柠',species:'小绒龙',line:'本来想喷火，打了个梅子汽水嗝。',fur:'#70d7b0',edge:'#268a7e',toe:'#e4f9de',ink:'#267567',iris:'#21767d',tint:'#9cead2',mood:'嗝，一颗小泡泡！'},
 {name:'竹团',species:'熊猫',line:'洗了三遍，黑眼圈还是没掉。',mood:'黑眼圈是天生的！',fur:'#fff7df',edge:'#433b49',toe:'#514557',ink:'#362735',iris:'#735441',tint:'#b1e5b7'},
 {name:'豆皮',species:'柴犬',line:'尾巴卷成圈，刚好挂一块香皂。',mood:'摸摸我的卷尾巴！',fur:'#f2a351',edge:'#b45a29',toe:'#fff0ce',ink:'#753c28',iris:'#864a26',tint:'#ffd48e'},
 {name:'阿栗',species:'小浣熊',line:'睡前先把小石子挨个洗一遍。',mood:'这次轮到我洗你啦',fur:'#9da1a2',edge:'#464458',toe:'#4d4554',ink:'#3f3948',iris:'#887042',tint:'#abc9db'},
 {name:'奶盖',species:'奶牛',line:'一抬头，鼻尖又多了圈奶泡。',mood:'哞！鼻子好痒呀',fur:'#fff9ed',edge:'#413546',toe:'#544351',ink:'#5d3946',iris:'#75442d',tint:'#ffc5c3'},
 {name:'桉桉',species:'考拉',line:'吹到一半，抱着香香的毛巾睡着了。',mood:'再抱五分钟……',fur:'#adb8c9',edge:'#697494',toe:'#bfc8d2',ink:'#403c56',iris:'#85604b',tint:'#c2decd'},
 {name:'鹿茸',species:'小鹿',line:'两根小树枝上，挂满亮晶晶的水珠。',mood:'角角也要摸一摸',fur:'#db8949',edge:'#94452b',toe:'#704231',ink:'#643d31',iris:'#ad642d',tint:'#ffc895'},
 {name:'桃桃',species:'小猪',line:'鼻子一翘，吹出一个心形泡泡。',mood:'哼唧，挠到痒痒了',fur:'#ffb3b3',edge:'#ce6c72',toe:'#f28c84',ink:'#8f4852',iris:'#855352',tint:'#ffc4d5'},
 {name:'云朵',species:'绵羊',line:'数到第三个卷卷，就把自己哄睡了。',mood:'你也想枕着我吗？',fur:'#fff0d6',edge:'#ce9973',toe:'#9a6954',ink:'#805347',iris:'#724235',tint:'#feead2'},
 {name:'虎糖',species:'小虎',line:'认真练了半天的吼声，听起来像喵。',mood:'嗷呜……喵？',fur:'#ffa633',edge:'#ab5425',toe:'#ffe9bf',ink:'#623427',iris:'#995423',tint:'#ffca6e'},
 {name:'可可',species:'小熊',line:'洗干净的爪子，等着接第一滴蜂蜜。',mood:'掌心有蜂蜜香',fur:'#a56036',edge:'#65351e',toe:'#895033',ink:'#4e2b23',iris:'#95632e',tint:'#e9ba88'},
 {name:'太阳',species:'小狮子',line:'吹风机关掉了，鬃毛还在跳舞。',mood:'我的鬃毛乱啦！',fur:'#ffb747',edge:'#c36620',toe:'#ffe3a2',ink:'#6a3824',iris:'#9d5b28',tint:'#ffca73'},
 {name:'咕咕',species:'猫头鹰',line:'今天的值夜任务是守护你的好梦。',mood:'咕，听见心跳了',fur:'#aa7643',edge:'#673739',toe:'#f7ac43',ink:'#563129',iris:'#c48128',tint:'#dec4ab'},
 {name:'冰仔',species:'企鹅',line:'偷偷用浴缸边缘练了一次滑冰。',mood:'要一起滑冰吗？',fur:'#3e5479',edge:'#252944',toe:'#ffac46',ink:'#29334e',iris:'#5c759e',tint:'#a5d9fa'},
 {name:'米粒',species:'小鸡',line:'一抖翅膀，洒下一小场太阳雨。',mood:'叽！手心好暖和',fur:'#ffda52',edge:'#ea9024',toe:'#ff9f32',ink:'#994828',iris:'#98541c',tint:'#ffe27a'},
 {name:'雪球',species:'海豹',line:'左拍拍右拍拍，给香喷喷的自己鼓掌。',mood:'拍拍小鳍，真开心',fur:'#e4eef5',edge:'#7189a7',toe:'#a7bdcf',ink:'#434957',iris:'#607b99',tint:'#c3e8f1'},
 {name:'团栗',species:'水獭',line:'捧着最喜欢的鹅卵石，漂进梦里。',mood:'石头借你摸一下',fur:'#985939',edge:'#633324',toe:'#804727',ink:'#523122',iris:'#956438',tint:'#eab785'},
 {name:'松针',species:'刺猬',line:'小刺全都梳整齐，才肯滚成一颗球。',mood:'放心摸，刺收好啦',fur:'#bc824a',edge:'#693b30',toe:'#ffe6c4',ink:'#5b3826',iris:'#784331',tint:'#e8be94'},
 {name:'蓝莓',species:'小象',line:'长鼻子卷了卷，喷出彩虹小水花。',mood:'卷住你的手指！',fur:'#99b5dd',edge:'#596da0',toe:'#b8cfe9',ink:'#4c5075',iris:'#596e9e',tint:'#b8ccfa'},
 {name:'秋柿',species:'小熊猫',line:'举起小爪子，想要一个大大的拥抱。',mood:'抱紧我的大尾巴',fur:'#df652c',edge:'#912815',toe:'#533032',ink:'#643026',iris:'#854726',tint:'#ffae83'},
 {name:'麻薯',species:'仓鼠',line:'两边脸颊鼓鼓的，一边藏了一颗瓜子。',mood:'瓜子分你一半！',fur:'#edb565',edge:'#bf7842',toe:'#ffa99b',ink:'#a3523d',iris:'#98541f',tint:'#ffcf94'},
 {name:'榛果',species:'小松鼠',line:'刚吹松的大尾巴，可以当成一床被子。',mood:'给你留了一颗松果',fur:'#c36a2c',edge:'#833f24',toe:'#f6c883',ink:'#733622',iris:'#83492f',tint:'#f6b17b'},
 {name:'拿铁',species:'暹罗猫',line:'整张脸都像蘸过一小口浓咖啡。',mood:'呼噜噜……别停',fur:'#ebd6b3',edge:'#4b3339',toe:'#59373c',ink:'#3d2736',iris:'#3685bf',tint:'#b9dafa'},
 {name:'霜花',species:'雪豹',line:'圆圆的斑点里，藏着没融化的雪。',mood:'小雪花落在手上啦',fur:'#d2dae2',edge:'#556071',toe:'#f3f6f7',ink:'#424355',iris:'#427e89',tint:'#d6e7ff'},
 {name:'星砂',species:'独角兽',line:'发梢还挂着几颗没来得及许愿的星。',mood:'给你一颗小星星',fur:'#ffeefd',edge:'#b786d5',toe:'#be91e7',ink:'#784782',iris:'#8955b2',tint:'#ead0fd'},
 {name:'晚安',species:'小蝙蝠',line:'天刚黑，就裹着两扇小翅膀飞来了。',mood:'小翅膀收好啦',fur:'#8871ad',edge:'#463358',toe:'#5e4173',ink:'#483154',iris:'#9861ba',tint:'#d4c2f2'}
];

function horn(g,dir){
 g.save();g.scale(dir,1);
 form(g,'M39 -63 Q29 -77 30 -105 C20 -111 23 -124 29 -123 C36 -122 35 -111 41 -109 C45 -116 42 -136 51 -134 C64 -130 54 -108 53 -102 Q61 -111 65 -106 C71 -98 55 -87 51 -86 L56 -65Z',linear(g,27,-112,57,-97,'#ffe38e','#fff6bf','#ffc156','#cb7632'));
 bend(g,45,-99,53,-117,50,-128,'#ffffda',2.6);
 bend(g,40,-93,41,-101,34,-108,'#fff6b6',2);
 g.restore()
}
const ears=[];

// x and y hinge, rest angle, ear size, and optional y shift on the inflated coat.
const jointMap=[
 [61,-53,.1,1], [55,-51,.025,.93], [59,-48,.048,.8], [73,-33,.28,.89],
 [85,-37,.03,1.015,16], [66,-50,.06,.95], [63,-49,.02,.94], [74,-32,.18,1.06],
 [65,-52,.05,.99], [59,-56,.11,.96], [66,-56,.09,.99], [56,-55,.08,1],
 [78,6,.07,.76,0], [84,10,.22,.932,0], [84,26,.17,.96,0], [75,-38,.16,.95],
 [63,-52,.18,.99], [84,-21,.067,1.02,14], [58,-53,.02,.84], [60,-53,.12,.93],
 [60,-51,.01,.89], [52,-45,-.09,.91], [62,-55,.13,.99], [48,-51,.19,.82],
 [57,-43,.048,.98]
];
function velvetJoint(g,id,dir,t,fluff,pet,open,wind,fold,wobble,twitch){
 const [x,y,angle,size,up=25]=jointMap[id-5];
 const limb=id>=17&&id<=19;
 if(id===8||id===10){
   // Horns have a fixed root. The soft ears beneath them turn independently.
   g.save();g.translate(37+fluff*14,-61-37*fluff+(1-open)*31);g.scale(.86+fluff*.14,open*(id===8?1.16:1.02));
   if(id===8){
    form(g,'M-15 14 Q-22 -17 15 -46 Q22 -52 24 -47 Q18 -29 26 2Z',linear(g,0,-42,16,7,'#fffcdb','#ffe4a1','#d08a53','#9c6443'));
    bend(g,13,-38,0,-23,-3,-10,'#fff9e2',3)
    bend(g,4,-33,11,-29,19,-30,'#c4906070',1.34);
    bend(g,-1,-25,6,-20,19,-21,'#bc795376',1.46)
   }else{
    const shape='M-8 19 Q-6 -7 -16 -23 Q-24 -38 -18 -42 Q-12 -46 -4 -30 C2 -44 -12 -74 1 -76 C14 -78 10 -46 14 -42 C28 -51 28 -68 37 -66 C48 -64 42 -36 15 -25 Q12 -9 16 18Z';
    form(g,shape,linear(g,-12,-68,13,-7,'#ffe8b5','#cf8148','#a8572c','#73361d'),1.2,'#a26132');
    bend(g,1,-68,5,-52,3,-21,'#ffeeaa8e',3);bend(g,14,-36,30,-48,35,-58,'#ffcd867a',2)
   }g.restore()
 }
 const hinge=angle+wobble+(limb?.09:1)*twitch+.17*fold;
 const wave=limb?(.28*sin(3.1*t+dir*.29)+pet*.42*cos(14*t)):0;
 g.translate(x+(limb?23:22)*fluff,y-up*fluff+(1-open)*19);
 g.rotate(hinge+wave+(1-open)*.49);
 g.scale(size*(.64+.36*open)*(1+fluff*.101),size*open*(1+.12*fluff)*(1-fold*.088));
 
 g.drawImage(ears[id],-66,-140,162,210)
}
function farSide(g,id,t,fluff,pet,open){
 const p=friends[id],s=.81+.19*fluff;
 if(id===29) {
   // A small, jointed pair of scalloped wings.
   for(let b of [-1,1]){
     const f=sin(t*4.6+b*.16), a=.056+.22*f-.24*pet;
     g.save();g.scale(b,1);g.translate(65+29*fluff,32+5*fluff);
     g.rotate(a+.43*(1-open));g.scale(open*s,open*s);
     const membrane='M-21 8 Q15 -80 78 -80 Q63 -51 76 -33 Q55 -38 53 -5 Q39 -14 27 22 Q14 8 -18 39Z';
     form(g,membrane,linear(g,35,-75,16,23,'#563064','#b26394','#ed91b6','#694176'),2,'#5a345c');
     for(const [x,y] of [[75,-33],[53,-5],[27,22]])bend(g,35,-54,35+.87*(x-35),-29,x,y,'#633664',2.6);
     bend(g,4,-11,32,-78,77,-79,'#51385d',5);bend(g,6,-17,32,-79,76,-80,'#ad88dbaa',1.7);
     g.restore()
   }return
 }
 if(![6,7,8,10,11,13,15,23,25,26,27,28].includes(id))return;
 g.save();g.translate(-64-32*fluff,46+18*fluff);
 g.rotate(.08*sin(t*2.94)+pet*.26+.41*(1-open));g.scale(s,open*s);
 if(id===6){
   // Soft inward curl; the cream tip sits visibly outside the round cheek.
   g.translate(-6,14);
   form(g,'M25 17 Q-55 40 -79 -3 C-107 -53 -61 -88 -30 -61 C-8 -37 -32 -12 -58 -28 Q-45 -4 11 -22Z',
     linear(g,-78,-57,-39,17,'#ffcc72','#ffab3d','#c36726','#ed8623'));
   form(g,'M-77 -21 C-89 -58 -49 -83 -30 -61 C-5 -31 -32 -11 -56 -27 Q-39 -27 -43 -43 Q-65 -51 -77 -21Z',
     linear(g,-72,-62,-37,-27,'#fffcef','#fff2cf','#ffda8d'));
   for(let i=0;i<9;i++){
     bend(g,-87+i,-20-i*.65,-80+i,-56-i,-54+i,-60+i,i%2?'#fdf5c184':'#ffc2695f',.78);
     bend(g,-79+i,-3,-62+i,26-i,-23+i,17-i,'#ffde9f8a',1.02)
   }
 }else if(id===11){
   g.translate(-12,12);
   for(let j=0;j<2;j++){
     let col=j?'#ffa5a4':'#d36c71',w=11-j*3;
     bend(g,27,18,-75,32,-69,-35,col,w);
     arc(g,-50,-35,19,20,PI,TAU+.14,col,w);
     bend(g,-31,-33,-29,-12,-52,-24,col,w)
   }
   arc(g,-50,-35,19,20,3.21,5.61,'#ffe3d9',2.3)
 }else if(id===25) {
   const brush='M17 24 C-92 26 -98 -71 -75 -123 C-54 -182 -2 -183 -2 -141 Q-3 -123 -16 -111 Q-27 -135 -48 -81 C-63 -33 0 -4 23 -23 Z';
   form(g,brush,linear(g,-69,-148,-18,-26,'#f8b85e','#bc5c28','#81321f','#cc742d'),1.2,'#bb6532');
   form(g,'M-67 -110 C-54 -158 -23 -171 -8 -152 Q-14 -143 -16 -134 Q-39 -138 -49 -87 Q-62 -58 -37 -32 Q-77 -50 -67 -110','#ffce7a');
   for(let j=0;j<14;j++){
      let x=-82+j*.8;
      bend(g,x,-82+j*2,x+5,-146+j,x+42,-157+j,j%3?'#ffe48a82':'#9b3b2747',.92)
   }
 }else if(id===7||id===23||id===13||id===27||id===26){
   const panda=id===23,cat=id===26,thick=panda||id===7;
   const start=panda?'#a63121':id===7?'#494557':id===13?'#663225':cat?'#402634':'#3b4757';
   const light=panda?'#fe9440':id===7?'#b7bfd1':id===13?'#ffad47':cat?'#684342':'#e3eaf0';
   // Partial rings follow a bent tail rather than sliding on a rigid tube.
   let x=1,y=7;
   for(let i=1;i<34;i++){
     const u=i/33,q=1-u;
     let X=-105*q*u+(-62+5*sin(t*3+u*3))*u*u,
       Y=7+9*sin(u*4)-u*u*(thick?103:83),k=thick?21+3.5*sin(PI*u):13;
     let tint=cat?start:((i+1)%10<5?start:light);
     let c=linear(g,X-k,Y,X+k,Y,p.edge,tint,tint,p.edge);
     bend(g,x,y,(x+X)/2,(y+Y)/2,X,Y,c,k*2);
     x=X;y=Y
   }
 }else if(id===28) {
   for(let k=0;k<3;k++){
     const c=['#fd91c6','#c997f0','#89e6ea'][k];
     bend(g,4,1,-72,-20+k*9,-78,-90+k*22,c,17);
     bend(g,4,-3,-70,-22+k*9,-76,-91+k*22,'#fff2f19e',3)
   }
 }else{
   let tuft=id===15?'#d66926':id===10?'#fff0d7':'#513944';
   bend(g,0,0,-65,14,-59,-39,p.fur,id===10?20:10);
   disk(g,-57,-44,14,19,shade(g,-58,-45,21,[tuft,tuft,p.edge],-64,-52),.2)
 }
 g.restore()
}

function ear(g,id,dir,t,fluff,pet,open,wind,fold=0) {
 if(open<=.005)return;
 const rabbit=id===2,dragon=id===4,fox=id===1,capy=id===3;
 const wobble=cos(t*2.8+dir*1.2)*.032+sin(t*5)*pet*.29+.07*wind*dir;
 const twitch=.22*Math.pow(max(0,cos(t*2.05+dir)),45)*sin(t*32);
 g.save();g.scale(dir,1);
 if(id>=5){velvetJoint(g,id,dir,t,fluff,pet,open,wind,fold,wobble,twitch);g.restore();return}
 if(dragon){g.save();g.translate(fluff*12,-fluff*28+(1-open)*62);g.scale(.97,open);horn(g,1);g.restore()}
 g.translate((capy?62:dragon?78:rabbit?60:56)+(capy?18:24)*fluff, (capy?-62:dragon?-38:rabbit?-58:-48) -fluff*(capy?32:dragon?22:20)+(1-open)*21);
 const folded=(1-open)*(rabbit?.82:.52);
 let angle=capy?.35:dragon?.42:fox?-.11:.008;
 if(rabbit) angle=dir>0?1.31+sin(t*2)*.033:.21;
 // Ears tip back as the body accelerates, dangling as it lands.
 const bendBack=fold*(rabbit?.16:fox?.13:.045);
 g.rotate(angle+folded+twitch+wobble+bendBack);g.scale(.8+.2*open,(.15+.85*open)*(fox?.87:rabbit?.82:1)*(1+.18*fluff)*(1-bendBack));
 
 g.drawImage(ears[id],-66,-140,162,210);g.restore()
}
function tail(g,id,t,fluff,pet,open){
 if(open<.01||id===3)return;
 if(id>=5){farSide(g,id,t,fluff,pet,open);return}
 g.save();g.translate(-46-fluff*40,63+20*fluff);g.rotate(.04+.12*sin(t*2.7)+pet*.28+.5*(1-open));g.scale(.85+.14*fluff,open);
 if(id===2){
   disk(g,-41,-9,34,34,shade(g,-41,-9,37,['#fff','#fff6f2','#eab7ab'],-54,-23))
 }else if(id===1){
   form(g,'M30 -14 C-34 -19 -18 -69 -91 -86 C-72 -64 -119 -45 -98 -5 Q-66 46 11 22 Z',linear(g,-88,-69,-35,12,'#ffe8b2','#f39639','#d96420','#bd401b'));
   form(g,'M-91 -86 C-72 -64 -112 -43 -102 -16 Q-95 -40 -76 -45 L-78 -38 Q-68 -55 -40 -51 Q-55 -73 -91 -86','#fff3dc');
 }else{
   let p=friends[id];
   form(g,'M9 10 Q-79 15 -74 -61 Q-72 -83 -53 -78 Q-39 -75 -46 -52 Q-50 -16 16 -20 Z',linear(g,-74,-50,-37,-28,p.fur,p.fur,p.edge));
   if(id===0){
    bend(g,-69,-38,-60,-43,-46,-44,p.edge,8);
    bend(g,-69,-55,-59,-58,-47,-56,p.edge,6);
    form(g,'M-74 -63 C-77 -88 -41 -86 -44 -65 Q-58 -72 -74 -63','#ffefc9');
   }else{
    for(let i=0;i<3;i++){let x=-64+i*2,y=-28-i*18;
     disk(g,x-10,y,9,5,'#ffc665',.46)}
   }
 }g.restore()
}
function gemEye(g,dir,x,y,size,open,lookX,lookY,iris,smile){
 g.save();g.translate(dir*x,y);
 const u=size;
 aura(g,0,.5,u*1.65,u*1.59,'#56270977');
 if(open<.21){
    let m=smile?-1:1;
    bend(g,-u*.81,m*-1,0,m*u*.62,u*.81,-1*m,'#43221c',3.9);
    g.restore();return
 }
 g.scale(1,open);
 disk(g,0,0,u*1.04,u*1.09,linear(g,0,-u,0,u,'#36201d','#5f3122','#fff6ca'));
 disk(g,0,0,u,u*1.021,shade(g,0,0,u*1.07,['#fff8e1','#eed3a3','#5b392c'],0,u*.48));
 let fx=lookX*u*.132-.035*u*dir,fy=lookY*u*.1;
 eyeLens(g,u,(g)=>{g.translate(fx,fy);
 disk(g,0,0,u*.948,u,linear(g,0,-u,0,u,'#160e16','#281717','#40271c',iris));
 disk(g,0,-u*.14,u*.78,u*.82,shade(g,0,0,u,['#0c090f','#251417','#361c15'],.3*u,-.45*u));
 arc(g,0,u*.052,u*.824,u*.80,.82,2.25,'#ffd879bd',1.1);
 disk(g,-u*.12,-u*.56,.82*u,.37*u,linear(g,0,-.97*u,0,-u*.29,'#fffae94d','#fff8eb04'),-.06);
 disk(g,-.32*u,-.41*u,.32*u,.277*u,'#fffdf6',-.54);
 disk(g,.325*u,-.17*u,.106*u,.1*u,'#ffffffed');
 disk(g,.41*u,.534*u,.163*u,.109*u,'#fff2c2ed',-.5);
 disk(g,.13*u,.683*u,.05*u,.05*u,'#fffef7');
 });g.restore()
}

// Extra tufts, forelocks, horns and manes stay at their attachment points as
// the ears twitch, the eyes follow the tool and the body springs up.
function crest(g,id,s){
 const {t,fluff:f,wind,dirty,open,pet}=s;
 const scale=.76+.24*f, clear=1-dirty;
 if(clear<.02||open<.16)return;
 const glimmer=sin(t*2.6);
 g.save();g.globalAlpha*=smooth(.16,.88,open)*clear;
 g.scale(scale,scale);
 if(id===12){
   // Smaller curls between the ends of the spiral horns.
   for(let i=0;i<19;i++){
     const a=-3.47+i*.2113,r=22+4.7*sin(i*7.39+t*.28);
     const x=107*cos(a),y=(101+6*sin(i*3.7))*sin(a)+2*sin(2*t+i);
     disk(g,x,y,r,r,shade(g,x,y,r,['#fffef8','#fff9ec','#ffefcf','#f1d4a9'],x-6,y-8));
     arc(g,x+1,y+1,r*.60,r*.59,.28,4.85,'#d8a77668',2.1,a+i);
     arc(g,x+1,y,r*.51,r*.51,.24,4.19,'#fffded',2.76,a+i);
     for(let j=0;j<10;j++){
       let u=sin(j*27+i)*1.2+a,h=cos(u)*r,k=sin(u)*r;
       bend(g,x+h*.77,y+k*.77,x+h,y+k,x+h*1.11+3,y+k*1.11,'#fffceea8',.8)
     }
   }
   for(let i=0;i<5;i++){
     let x=-49+i*24,y=-71+7*cos(i*2.64);
     disk(g,x,y,20,20,shade(g,x,y,22,['#fffef4','#fff9eb','#ebceab'],x-6,y-8));
     arc(g,x,y,9,9,1.19,5.85,'#d7a87587',1.84)
   }
 }else if(id===18) {
   g.translate(0,-109);g.rotate(.13*glimmer+wind*.31+.15*pet);
   for(let j=1;j>=-1;j--){
     g.save();g.translate(j*10,-4);g.rotate(j*.66);
     const h=j?23:35;
     disk(g,0,-h*.39,11,h*.72,shade(g,0,-8,26,['#ffed9e','#ffbc41','#ec6c20'],-4,-21));
     arc(g,0,-h*.47,7,h*.48,3.6,4.79,'#fffdb9',2);g.restore()
   }
 }else if(id===28){
   g.save();g.translate(-2,-90);
   form(g,'M-18 0Q-12 -24 -8 -47 Q-1 -86 5 -51 Q12 -20 18 2Z',linear(g,-16,-24,15,-27,'#db8640','#ffe88b','#fff7ba','#fdba49','#da7f3c'),1.37,'#dc794b');
   for(let j=0;j<4;j++) {
     const y=-6-j*12,w=15-2.5*j;
     bend(g,-w,y,-4,y-2,w-3,y-11,'#d57e3c',2.6);
     bend(g,-w+1,y-2,-4,y-4,w-4,y-13,'#fff7b8',1.65)
   }
   glint(g,6,-41,7+glimmer*3,'#fffbe7',.24);g.restore();
   g.translate(-4,-93);g.rotate(.14*wind);
   for(let i=2;i>=0;i--){
     g.save();g.translate((i-1)*29,1);g.rotate((i-1)*.61-.18);
     const cols=[['#ffacc7','#ffdcd7','#e178b6'],['#e3adff','#ede0ff','#a166d5'],['#a0eff3','#ecfbff','#56c9df']][i];
     form(g,'M-28 4C-28 -38 31 -31 28 7Q24 33 -13 43Q-6 30 -11 18Q-28 19 -28 4Z',linear(g,-25,0,23,21,...cols),1.22,cols[2]);
     bend(g,-20,-6,-12,-18,6,-14,'#fff9fcaa',3);g.restore()
   }
 }else if(id===9||id===22||id===8){
   g.translate(0,-92-6*f);
   g.rotate(.18*wind-.12);
   const cols=id===9?['#bfcbd9','#ebf3f7','#acc2d1']:id===22?['#869ccc','#bee0ff','#769ad5']:['#f9ecdc','#fffbe7','#e0c6b2'];
   for(let i=-1;i<=1;i++){
     g.save();g.rotate(i*.74);
     form(g,'M-12 13Q-17 -15 10 -28Q2 -14 16 -2L11 15Z',linear(g,-5,-24,7,16,...cols));
     g.restore()
   }
 }else if(id===13){
   // The short broken third stripe reads as the tiger's 王 forehead mark.
   for(let i=0;i<3;i++){
     const y=-81+16*i,w=[20,14,27][i];
     bend(g,-w,y-2,0,y+6,w,y-2,'#562e27',6.8-i*.64)
   }
 }else if(id===15){
   for(let i=-1;i<=1;i++){
     g.save();g.rotate(.32*i+.057*glimmer+.02*wind);g.translate(0,-93);
     form(g,'M-21 13Q-32 -6 -3 -28Q5 -36 15 -24Q27 -7 11 12L-4 23Z',linear(g,-22,-15,9,21,'#f1952c','#ffa435','#ea7221','#ac4620'));
     bend(g,-17,2,-23,-7,-5,-21,'#ffd06c',1.7);g.restore()
   }
 }
 g.restore()
}
function beak(g,id,happy,surprise){
 const owl=id===16,chick=id===18;
 g.save();g.translate(0,owl?12:10);g.scale(chick?1.34:owl?.95:1.08,owl?1.36:1);
 const wide=4.3*max(happy,surprise);
 if(wide>.1)disk(g,0,2,12,wide*1.6,'#9d432b');
 disk(g,0,2.7+wide,11.82,6.31,linear(g,0,3,0,12,'#ffd885','#ff9d26','#b65720'));
 form(g,'M-15 0 C-16 -11 -2 -13 5 -10 Q15 -9 15 0 Q4 4 0 6 Q-9 4 -15 0Z',
   linear(g,0,-11,0,6,'#ffe69c','#ffbf33','#ed8115'),.76,'#be5c1d');
 bend(g,-9,-6,-5,-9,0,-8,'#fffcde',1.53);
 g.restore()
}
function trunk(g,t,pet,wind,grin){
 g.save();g.translate(0,3);
 for(let b of [-1,1]){
   g.save();g.scale(b,1);
   form(g,'M14 12 Q33 16 38 9 Q33 31 12 21Z',linear(g,19,12,36,29,'#fffcee','#fff5cf','#d7ab8e'),.7,'#c6906e');g.restore()
 }
 const swing=.2*sin(2.8*t)+.34*pet+.26*wind;
 g.rotate(swing);
 const body='M-16 2 Q-12 -8 10 -4 C17 0 17 13 15 25 C14 48 25 45 26 33 Q34 28 43 35 C46 63 -6 72 -12 44 Q-16 23 -16 2Z';
 form(g,body,linear(g,-12,20,28,20,'#87a9d9','#c3e8ff','#91b9e0','#6086bd','#a9cdf5'),1.05,'#6c8cb7');
 for(let i=0;i<3;i++){
   let y=9+9*i;
   bend(g,-10,y,-5,y+3,8,y+1,'#5075a9bb',1.45);
   bend(g,-9,y+2,-5,y+5,7,y+3,'#dbf1ffad',1.1)
 }
 disk(g,35,34,12,9,linear(g,34,26,33,42,'#ebf6ff','#90b1df','#6885bc'),.13);
 disk(g,34,33,7.5,4.8,'#425e95',.15);
 arc(g,34,34,7.5,4.8,0,2.9,'#a0bed9',1.4,.15);g.restore()
}
function newMuzzle(g,id,s,happy,d){
 const p=friends[id], y=15+.26*d,k=max(happy,s.surprise);
 g.save();
 if(id>=16&&id<=18){
   beak(g,id,happy,s.surprise);g.restore();return
 }
 if(id===22){
   trunk(g,s.t,s.pet,s.wind,happy);g.restore();return
 }
 const pork=id===11||id===8,equine=id===28;
 if(pork||equine){
    const w=equine?26:id===8?33:25;
    const C=equine?['#fff3fc','#fbd7eb','#d29ccb']:['#ffd3bc','#ff9d9d','#d96572'];
    disk(g,0,y,w,equine?17:19,shade(g,0,y,w*.94,C,-7,y-10));
    arc(g,0,y,w-5,13,3.82,4.54,'#ffefdf',2.07);
    for(let b of [-1,1]){
       disk(g,b*w*.418,y-1,4,equine?4.05:6.35,equine?'#995784':'#a54552',-.12*b);
       arc(g,b*w*.418,y-1,4.6,equine?4.6:6.72,.18,2.73,'#ffe2cf',1.27)
    }
    g.translate(0,19)
 }else if(id===9){
   disk(g,0,3,15,21,shade(g,0,3,23,['#6c6371','#352d37','#1b1826'],-5,-12));
   disk(g,-4,-7,4.5,2.6,'#e8e5f08c',-.35);
   g.translate(0,10)
 }else {
   let w=({5:9,6:10.7,7:9.5,10:9.1,12:6.5,13:8.8,14:11.1,15:10.7,19:7.5,20:10,21:10.7,23:8.5,24:5.3,25:6.9,26:7.15,27:8.5,29:6.8})[id]||8;
   let pink=[12,13,24,27,29].includes(id),brown=id===14||id===15||id===20;
   const palette=pink?['#ffc0a5','#f77d78','#af4355']:brown?['#a16842','#642f22','#341b1c']:['#735052','#3a2431','#1d1323'];
   if(id===14||id===21||id===20||id===19||id===6){
     const cream=id===19?'#ffffff':id===14?'#f9d29b':'#fff2dc';
     for(const b of [-1,1]){
       const h=id===14?19:15;
       disk(g,b*10,y-2,18,h,shade(g,b*10,y-2,h*1.3,[cream,cream,id===19?'#bfced9':'#dbab80'],b*9,4))
     }
   }
   if([6,7,13,15,19,20,23,27].includes(id)){
     for(let b of [-1,1])for(let i=0;i<3;i++)
       disk(g,b*(16+(i%2)*5),9+i*3.4,1.1,1.24,'#7e514386')
   }
   g.save();g.translate(0,5+.24*d);
   if(id===21||id===20){
     disk(g,0,0,w,w*.78,shade(g,0,0,w,palette,-4,-6));disk(g,-3.5,-2.5,2.9,1.29,'#ffefdab5',-.3);
   }else{
     g.scale(w,w*.75);
     form(g,'M0 .99 C-.39 .9 -1.02 .07 -1 -.31 Q-.99 -.98 0 -.91 Q1.06 -.95 1 -.33 C1 .07 .4 .84 0 .99Z',linear(g,0,-1,0,1,...palette),.053,p.ink);
     disk(g,-.3,-.51,.261,.14,'#fff8eaac',-.12)
   }g.restore();
   bend(g,0,9,0,9,0,y+2,p.ink,2.24)
 }
 g.translate(0,y);
 const ink=id===26?'#2b1a29':p.ink;
 if(s.surprise>.3){
   disk(g,0,5,7,8,'#66242e');disk(g,0,8,4,2,'#f68e9e');
 }else{
   const cheerful=[6,8,9,11,14,28].includes(id);
   if(k>.30){
      const h=5+9*smooth(.22,.73,k);
      disk(g,0,1+h*.52,9,h*.75,'#6e2b2f');
      disk(g,0,2+h*.8,6.9,h*.37,'#ff8490');
      if(id===6)disk(g,0,6+h*.66,6.5,8,'#ff7790')
   }
   if(id===24||id===25){
     for(let b of [-1,1])rect(g,b*2.8-2.48,1,4.96,8,1.34,'#fffef7','#ad6d56',.72)
   }else if(id===29){
     for(let b of [-1,1]){g.save();g.scale(b,1);form(g,'M7 3L10 11Q15 8 15 0Z','#fff5db',.74,'#783e73');g.restore()}
   }
   if(cheerful)bend(g,-12,-.2,0,10.4+1.1*k,12,-.2,ink,2.57);
   else for(let b of [-1,1])bend(g,0,0,b*6,7.5,b*13,.24,ink,2.54)
 }
 g.restore()
}

function face(g,id,s) {
 const {t,lookX,lookY,pet,grin,dirty,fluff,blink,surprise,soak}=s;
 if(id>=5)crest(g,id,s);
 const capy=id===3,fox=id===1,bunny=id===2,dragon=id===4;
 let z=sat(1-dirty),p=friends[id], happy=max(grin,pet);
 g.save();g.translate(lookX*(5+6*z),lookY*(5+4*z)+3+fluff*6);
 g.rotate(.034*lookX);
 let d=fluff*6,dx=36+d+(capy?5*z:0),dy=-8+(capy?5*z:0);
 if(id>=5){
   dx+=z*({8:5,9:4,10:1,11:4,14:-3,16:-1,17:-2,18:-4,19:5,20:3,21:-3,22:5,24:-3,29:-3}[id]||0);
   dy+=z*({8:-3,11:-2,15:-2,16:-1,18:1,19:2,20:1,22:-2,24:-5,28:-3}[id]||0)
 }
 for(let b of [-1,1]){
  g.save();g.translate(b*(50+d),16);g.scale(b,1);
  aura(g,0,1,25,15,dirty>.3?'#ff9d81c9':'#ff736dbd');
  aura(g,1,1,14,9,'#ff878440');
  for(let i=0;i<3;i++)bend(g,-8+i*6,3,-6+i*6,0,-5+i*6,-2,'#fff1dfba',1.8);
  g.restore();
  if(dirty>.01)fade(g,dirty,()=>{g.save();g.scale(b,1);
   bend(g,24,-36,33,-29,45,-31,'#573021cd',4.4);
   bend(g,24,-37,33,-30,45,-32,'#fff1ce65',1.5);g.restore()});
 }
 if(capy)fade(g,z,()=>{
   disk(g,0,21,32,30,shade(g,0,22,33,['#ad7050','#965636','#63331f'],-9,6));
   disk(g,-5,29,21,15,shade(g,-6,29,29,['#bc8151','#a56840','#63331f']));
 });
 if(!capy&&z>0&&(![8,9,11,16,17,18,22,26,28,29].includes(id))){
   fade(g,z*(fox||bunny?.95:.63),()=>{
     for(let b of [-1,1]){
       aura(g,10*b,14,24,19,'#fff6e8ed');
       aura(g,10*b,14,17,14,'#fff8edfe');
     }
   })
 }
 for(let dir of [-1,1]){
   let squish=lim(1-blink,0,1),o=1-(capy?.51*z:0);
   let eyeRadius=17.7+surprise*2.3+1.34*dirty+1.3*fluff-5*(capy?z:0);
   if(id>=5){
     eyeRadius+=z*({5:-2.1,6:-2.4,7:-.6,8:-2,9:-3.1,10:1.1,11:-3,12:-2.2,13:-1.03,14:-3.3,15:-1.7,16:4.4,17:-1.4,18:-2.4,19:-2.4,20:-2.7,21:-2.4,22:-2.3,23:-1.4,24:-1.8,25:-1.3,26:1,27:.4,28:1.5,29:1.2}[id]||0);
     if(id===6||id===14)o-=.13*z;
     if([5,7,8,16,23,26,29].includes(id)&&z>.1&&grin<=.62&&blink<.79){
       fade(g,z*smooth(.21,.87,squish),()=>{
        const c=id===16?'#b16e24':id===26?'#88cefd':'#ffeed4';
        arc(g,dir*dx,dy,eyeRadius+1.7,eyeRadius*(.37+.63*squish)+1.95,0,TAU,c+'a5',id===16?3.4:1.5)
       })
     }
     if((id===10||id===28)&&z>.5&&squish>.45&&grin<=.62){
       fade(g,z*squish,()=>{for(let i=0;i<2;i++)bend(g,dir*(dx+11+i*3),dy-13+i*5,dir*(dx+18+i*3),dy-13+i*5,dir*(dx+19+i*3),dy-18+i*5,p.ink,1.76)})
     }
   }
   if(pet>.55&&dir>0)squish=0;
   if(grin>.62)squish=.01;
   gemEye(g,dir,dx,dy,eyeRadius,squish*o,lookX,lookY,p.iris,happy>.24);
   if(squish<.21&&z>.5&&[5,7,8,23,26].includes(id)){
     g.save();g.translate(dir*dx,dy);
     const m=happy>.24?-1:1;
     bend(g,-eyeRadius*.81,-m,0,m*eyeRadius*.62,eyeRadius*.81,-m,'#220f19',4.3);
     bend(g,-eyeRadius*.74,-m-1.6,0,m*eyeRadius*.62-1.8,eyeRadius*.74,-m-1.6,'#ffd3ad9b',1.17);
     g.restore()
   }
 }
 if(id>=5&&z>.42){
   const v=smooth(.42,.73,z);
   if(v<1)fade(g,1-v,()=>{disk(g,0,17,4,4.7,'#482420');disk(g,0,19,2.5,1.3,'#f58d7c')});
   fade(g,v,()=>newMuzzle(g,id,s,happy,d));
   if([13,19,20,23,24,25,26,27].includes(id))fade(g,v*.89,()=>{
     const size=id===24||id===25?.8:1;
     for(let dir of [-1,1]){
       g.save();g.scale(dir,1);
       for(let i=-1;i<=1;i++){
         const ax=(id===20||id===19?26:50)+d,ay=16+5*i,bx=(98+19*fluff)*size,by=19+18*i;
         bend(g,ax,ay,ax+24,14+10*i,bx,by,'#4727297d',1.48);
         bend(g,ax,ay-1,ax+24,13+10*i,bx,by-1,'#fffaecbd',1.1)
       }
       g.restore()
     }
   });
   g.restore();return
 }
 let noseSize=(capy?10:fox?7:bunny?5:6)*z;
 if(noseSize>0){
   g.save();g.translate(0,(capy?10:5)+d*.31);g.scale(noseSize,noseSize*.82);
   let clr=(id===0||bunny)?['#ffbaa2','#eb7a74','#994242']:['#985345','#4f2720','#24151a'];
   form(g,'M0 .9 Q-.45 .76 -.94 -.05 C-1.23 -.82 -.5 -.89 0 -.89 C.92 -.93 1.32 -.57 .87 .11 Q.31 .92 0 .9Z',linear(g,0,-1,0,1,...clr));
   disk(g,-.34,-.48,.293,.115,'#fff9',-.22);g.restore()
 }
 const ink=dirty>.47?'#48251e':capy?'#3c201c':'#5f3025';
 g.save();g.translate(0,capy?lerp(15,25,z):14+d*.28);
 if(dirty>.34||surprise>.41){
    let r=3.3+1.3*(.5+.5*sin(t*3))+surprise*3.4;
    disk(g,0,3,r,r*1.18,'#482420');
    disk(g,0,r*.62+3,r*.62,r*.28,'#f58d7c');
 } else {
   if(happy>.25){
     let r=smooth(.15,.61,happy);
     g.save();g.scale(.85+r*.22,r+.19);
     form(g,'M-10 3 Q0 -4 10 3 Q9 16 0 16 Q-9 16 -10 3','#662522',1.5,ink);
     form(g,'M-7 11 Q0 5 7 11 Q0 20 -7 11','#ff8a89');g.restore()
   }
   if(!dragon)bend(g,0,-5,0,0,0,1,ink,2.15);
   if(capy){bend(g,-12,4,0,1+3*grin,12,4,ink,2.37)}
   else{
     for(let b of [-1,1]){
       if(dragon) {form(g,b>0?'M8 4 L11 9 Q14 8 14 2':'M-8 4 L-11 9 Q-14 8 -14 2','#fffef3',.85,'#978567')}
       bend(g,0,0,b*6,8,b*13,0,ink,2.7)
     }
   }
 }
 g.restore();
 if((id===0||fox)&&z>0){
   fade(g,z*.69,()=>{for(let b of [-1,1]){g.save();g.scale(b,1);for(let i=0;i<2;i++){
     bend(g,60+d,10+8*i,81+d,6+12*i,100+28*fluff, i*20+2,'#72462b99',1.38);
     bend(g,60+d,9+8*i,81+d,5+12*i,100+28*fluff, i*20+1,'#fff8e0cc',1.03)
   }g.restore()}})
 }
 g.restore()
}

function smallFeet(g,id,b,s,k){
 const {fluff:f,pet,t}=s,p=friends[id], yy=75+32*f-4*pet+2*sin(t*2.61+b);
 if(id===20&&b===-1){
   disk(g,0,yy-16,22,15,shade(g,0,yy-16,22,['#adc8cb','#8298a6','#445771'],-8,yy-22),-.12);
   arc(g,0,yy-17,15,9,3.56,4.23,'#fff5e5c7',2.7)
 }
 let x=44+15*f, y=yy,rot=.11+.26*f;
 if(id===20){x=31+3*f;y-=10;rot=-.32}
 if(id===24){x=23+7*f;y-=12;rot=-.26}
 g.save();g.translate(b*x,y);g.rotate(b*(rot+.09*sin(t*2.4))+.14*pet*sin(t*12));g.scale(k*b,k);
 aura(g,1,4,34,24,'#56331479');
 const dark=[5,7,8,10,12,14,20,23,26,29].includes(id);
 if(id===17||id===18||id===16){
   for(let i=-1;i<=1;i++){
     const x=i*11,y=i===0?4:0;
     disk(g,x,y,8.5,16,shade(g,x,y,17,['#fff090','#ffb93d','#d97721'],x-2,y-8),-i*.255);
     bend(g,x-4,y-7,x-3,y-11,x+1,y-10,'#fff3a8',1.54)
   }
 }else if([8,10,11,12,28].includes(id)){
   const cleft=id!==28;
   let dark=id===11?'#b74b4c':id===28?'#8f5db4':'#412a2b';
   const shape=cleft?'M-19 11Q-21 -16 -12 -20Q-1 -26 12 -21Q22 -18 21 11Q17 20 6 18L1 7L-4 19Q-16 20 -19 11Z':
     'M-21 11Q-21 -16 -14 -20Q-1 -25 14 -20Q21 -17 21 11Q19 21 -1 20Q-19 21 -21 11Z';
   form(g,shape,linear(g,-19,-15,17,12,dark,p.toe,p.toe,dark),1,dark);
   let wool=id===12?'#fff6de':id===8?'#fffaf0':p.fur;
   form(g,'M-18 -1 Q-24 -28 0 -27 Q19 -26 20 -3 Q14 -7 9 -3 L5 -8 L-2 -1 L-6 -4 Q-10 -7 -18 -1Z',
      linear(g,-16,-20,3,2,'#fff1e4',wool,wool));
   bend(g,-12,0,-14,4,-11,9,'#fff2f16f',2);
   if(id===28)glint(g,9,8,4,'#fff9b5')
 }else if(id===19){
    form(g,'M-19 -9 C-12 -35 19 -29 25 -11 Q29 5 13 20 Q7 24 -1 10 Q-4 21 -13 17 Q-26 12 -19 -9Z',
       linear(g,-19,-17,12,16,'#e7f6fd','#aac8e7','#82acca'));
    bend(g,-4,9,-6,-3,4,-8,'#63849b95',1.85)
 }else{
   const w=id===24?14:23,h=id===24?14:19,c=id===22?'#647ead':dark?'#3b2530':p.edge;
   disk(g,0,-2,w+1,h+2,shade(g,0,-1,w+1,[p.toe,p.toe,c],-4,-8));
   for(let i=-1;i<=1;i++){
      const xx=i*w*.56, y=h*.48+(i?0:3);
      disk(g,xx,y,w*.42,h*.45,shade(g,xx,y,h*.5,[p.toe,p.toe,c],xx-1,y-3));
      if(id===22)disk(g,xx,y+1,5.7,5.8,'#e6eff8');
      if(id===9||id===21||id===29)disk(g,xx,y+4,2.1,3.4,'#ffeac7',.16)
   }
   aura(g,-7,-9,16,8,'#fff6ec4b')
 }
 g.restore()
}

function foot(g,id,b,s){
 const {fluff,pet,t,dirty}=s,p=friends[id];
 const k=.81+.22*fluff;
 if(id>=5&&dirty<=.54){smallFeet(g,id,b,s,k);return}
 g.save();g.translate(b*(44+15*fluff)-b*2*s.lookX,72+32*fluff-4*pet+2.1*sin(t*2.68+b));
 g.rotate(b*(.1+.06*sin(t*1.3)+.21*fluff)+pet*.24*sin(t*10));g.scale(k,k);
 let muddy=dirty>.54;
 const mid=muddy?'#b47854':p.toe,dark=muddy?'#643825':id===3?'#623522':id===1?'#311a1b':id===4?'#90bca3':'#d39b76';
 aura(g,1,5,33,24,'#522506a1');
 const path='M-24 1 C-24 -27 17 -33 24 -5 C28 10 17 18 8 16 C3 21 -4 21 -9 16 C-18 18 -24 12 -24 1Z';
 form(g,path,shade(g,0,-2,25,[mid,mid,dark],-4,-11));
 aura(g,-7,-10,18,10,muddy?'#ffc38e68':'#ffffef88',-.48);
 for(let i of [-1,1]){
  aura(g,i*8.75,14,2.6,5,muddy?'#65301d93':'#a16b4e75',i*.09);
  bend(g,i*8.6,16,i*9.6,11,i*8,7,muddy?'#693721bb':'#7d3f2761',1.52);
  bend(g,i*7.35,15,i*8.2,11,i*7,7,muddy?'#e9aa704d':'#fffae4a5',.82)
 }
 if(muddy){
   arc(g,-5,-4,11,10,3.84,4.33,'#ffdfbccc',2.2);
   disk(g,-15,-7,1.32,1.35,'#fff0df94')
 }else{
   for(let i=0;i<32;i++){
    let x=sin(i*17.44)*21,y=-(sqrt(1-x*x/(22*22)))*20+cos(i*24);
    bend(g,x,y+4,x-.75,y+2,x-1.6,y-1,i%2?'#fce8c45b':'#af805032',.78)
   }
 }
 g.restore()
}
function sprig(g,t,tilt=0){
 g.save();g.rotate(tilt+.07*sin(3.4*t));aura(g,0,0,19,6,'#391e1893');
 bend(g,-1,0,3,-7,-3,-20,'#546625',4.2);
 bend(g,-2,0,2,-7,-4,-20,'#bddb4a',2.3);
 leaf(g,-2,-16,.83,.19+.03*sin(4*t));g.scale(-1,1);leaf(g,-1,-10,.64,.55-.08*cos(3.8*t));g.restore()
}
function mandarin(g,x,y,r) {
 g.save();g.translate(x,y);g.scale(r/22,r/22);
 aura(g,0,18,33,9,'#692f169d');
 disk(g,0,0,24,21,shade(g,0,1,25,['#ffdc5f','#ffb51d','#f6740b','#cd5028'],-8,-10));
 arc(g,0,1,19,17,3.57,4.17,'#fff7adb3',2.3);
 disk(g,0,-19,6,2.4,'#c87713');leaf(g,0,-18,.46,.49);g.restore()
}
function earsAndTail(g,id,s){
 const {t,pet,fluff,wind,open}=s;
 tail(g,id,t,fluff,pet,open);
 for(let dir of [-1,1])ear(g,id,dir,t,fluff,pet,open,wind,s.fold||0)
}
function restPose(t=0){
 return {t,idle:true,lookX:0,lookY:0,pet:0,grin:.28,dirty:0,open:1,fluff:1,wind:0,blink:0,surprise:0,soak:0};
}
function portrait(g,id,t,coats,s=restPose(t)){
 earsAndTail(g,id,s);
 imagePlate(g,coats[id][1],170);
 face(g,id,s);
 for(let dir of [-1,1])foot(g,id,dir,s);
 if(id===3)mandarin(g,2,-140,23);
}

;
/* Local, persistent lather cells + short-lived spray. Geometry is in pet-local pixels. */
const BathFoam=(function () {
  'use strict';
  const TAU = Math.PI * 2;
  const clamp = n => Math.max(0, Math.min(1, n));
  const bounded = n => Math.min(1, Math.max(-1, n));
  const CELLS = 5;
  const SPRAY_LIMIT = 86;
  const FLOAT_LIMIT = 11;
  const TILE = 128;


  function randomSource(seed) {
    let s = (seed | 0) || 1;
    return function rand() {
      s ^= s << 13;
      s ^= s >>> 17;
      s ^= s << 5;
      return (s >>> 0) / 4294967296;
    };
  }

  function stamp(g,id,x,y,r,ry=r) {
    g.drawImage(assets.foam,(id & 3)*TILE,(id >> 2)*TILE,TILE,TILE,
      x-r*1.3,y-ry*1.3,r*2.6,ry*2.6);
  }

  class BathFoam {
    constructor(seed=1) {

      this.reset(seed);
    }
    reset(seed=1) {
      const rand = this.rand = randomSource(seed);
      this.cells = [];
      this.drops = [];
      this.bubbles = [];
      this.stage = 'mud';
      this.progress = 0;
      this.dew = 0;
      this.air = .3;
      this.froth = .55;
      // Jittered hex packing follows the head; shrink individual cells near the face.
      for (let j = -7; j <= 6; j++) {
        for (let i = -7; i <= 7; i++) {
          const x = (i + (j & 1)*.5)*17.5 + (rand() - .5)*9;
          const y = j*15.4 + (rand() - .5)*8;
          const crest = clamp(1-Math.abs(x)/46)*clamp(-y/66);
          const dist = Math.hypot(x,y*1.1);
          const edge = 97 + 7*crest - dist;
          if (edge < -1 || y > 89) continue;
          const toEye = Math.hypot(Math.abs(x)-36, y+5) - 15.2;
          const toMouth = Math.hypot(.84*x,y-15) - 14.2;
          const r = Math.min(13 + 5*crest + rand()*7, edge + (y < -74 ? 17 + 4*crest : 13),
            101 - y, toEye*.95, toMouth*.96);
          if (r < 4.1) continue;
          const shade = Math.min(3,Math.max(0,Math.floor(.8+dist*.012+y*.015+x*.005+(rand()-.5)*.7)));
          this.cells.push({
            x,y,r, fill:0, size:0, pushX:0, pushY:0, slide:0, spent:false,
            id: (shade ? 12+(shade-1)*CELLS : 0) + Math.floor(rand()*CELLS), phase:rand()*TAU,
            order:rand()*.8 + .3*r/20 - .1*y/110,
            trim:rand(), glint:rand(), vanish:.876 + rand()*.089
          });
        }
      }
      this.cells.sort((a,b)=>a.order-b.order);
    }
    // Lifetimes, travel and fall speeds are measured in seconds.
    _drop(x,y,vx,vy,r,id,life) {
      if (this.drops.length >= SPRAY_LIMIT) return;
      this.drops.push({x,y,vx,vy,r,id,life,max:life});
    }
    _float(x,y,vx,vy,r) {
      if (this.bubbles.length >= FLOAT_LIMIT) return;
      const rand = this.rand;
      const life = 1.14 + rand() * 1.41;
      this.bubbles.push({
        x,y,vx:vx + (rand()-.5)*47, vy:-24-rand()*38 + vy, r, life,max:life,
        phase:rand()*TAU, id:rand() < .38 ? 7 : 6
      });
    }
    _burst(x,y,r) {
      const rand = this.rand;
      for(let j = 0; j < 5; ++j) {
        const a = (j + rand()*.58)*TAU/5;
        const dx = Math.cos(a), dy = Math.sin(a), speed = 42 + rand()*49;
        this._drop(x + dx*r, y + dy*r, dx*speed, dy*speed - 24,
          .87 + rand() * 1.55, j === 1 ? 10 : 11, .16 + rand()*.13);
      }
    }
    work(stage,x,y,amount=1,vx=0,vy=0) {
      if (!(amount > 0) || !Number.isFinite(x+y)) return;
      const rand = this.rand;
      const fx = bounded(vx/500), fy = bounded(vy/500);
      const speed = clamp(Math.hypot(fx,fy));
      const mix = Math.min(4,amount);
      if (stage === 'soap' || stage === 'rinse') {
        const scrub = stage === 'soap';
        let newLather = 0;
        for (const c of this.cells) {
          const dx = c.x-x, dy = c.y-y;
          const d2 = dx*dx + dy*dy;
          if (d2 > 56*56 || (!scrub && !c.fill)) continue;
          const d = Math.sqrt(d2);
          const strength = clamp((49-d)/18);
          if (scrub) {
            if (!strength) continue;
            const was = c.fill;
            c.fill = Math.min(1, c.fill + (.12 + .46*mix) * strength);
            newLather += c.fill - was;
            c.spent = false;
            const spring = .37*strength;
            c.pushX += (fx*4 + dx*.088 - c.pushX)*spring;
            c.pushY += (fy*4 + dy*.088 - c.pushY)*spring;
          } else {
            const rinse = clamp((47 + c.r*.38-d)/13);
            if (!rinse) continue;
            c.fill = Math.max(0,c.fill - (.36+1.38*mix)*rinse);
            c.pushX += (fx*5 + .14*dx - c.pushX)*rinse*.57;
            c.pushY += (4+fy*2.8 - c.pushY)*rinse*.54;
            if (!c.fill && !c.spent) {
              c.spent = true;
              if (c.size > .47 && c.trim < .24) this._burst(c.x,c.y,c.r*.46);
              if (c.size > .47 && c.trim > .89) this._float(c.x,c.y,fx*22,0,c.r*.5);
            }
          }
        }
        if (scrub) {
          this.air += mix*(.026+.05*speed) + newLather*.075;
          if (this.air >= 1) {
            this.air %= 1;
            this._float(x+(rand()-.5)*43,y-rand()*28,fx*22,fy*6,4.3+rand()*10.2);
          }
          this.froth += mix*(.3+.85*speed) + newLather*.21;
          const n = Math.min(5, Math.floor(this.froth));
          this.froth %= 1;
          for(let j=0; j<n; ++j) {
            const a = rand()*TAU;
            this._drop(x+Math.cos(a)*15,y+Math.sin(a)*11, Math.cos(a)*64 + fx*61,
              Math.sin(a)*48-48 + fy*18, 1.2 + rand()*2.1, 11, .24+rand()*.21);
          }
          return;
        }
        for (const b of this.bubbles) {
          if (b.life > .12 && (b.x-x)**2+(b.y-y)**2 < 37*37) b.life = .095;
        }
      }
      if (stage !== 'mud' && stage !== 'rinse' && stage !== 'dry') return;
      const drying = stage === 'dry';
      const left = 1 - this.progress;
      this.dew += mix*(drying ? (.143+.32*speed)*(.17+.83*left) : 1.22+.75*speed);
      const count = Math.min(9,Math.floor(this.dew));
      this.dew %= 1;
      for (let j = 0; j < count; ++j) {
        const dx = rand()*2-1, dy = rand();
        const muddy = stage === 'mud' && rand() < .045 + .24*left;
        const id = muddy ? 9 : !drying && rand()<.21 ? 11 : 8;
        this._drop(x+dx*19,Math.min(97,y + (rand()-.55)*18),
          dx*(drying?135:95)+fx*(drying?134:75),
          (drying ? -20 : -37) - dy*(drying?65:143) + fy*44,
          (drying?1.45:1.04) + rand()**2*(muddy?3.2:3.18),
          id,(drying?.28:.27)+rand()*.28);
      }
    }
    update(dt, stage, progress=0) {
      dt = Math.min(.1, Math.max(0,dt));
      const stageChanged = stage !== this.stage;
      this.stage = stage;
      this.progress = clamp(progress);
      if (stage !== 'soap' && stage !== 'rinse' && stageChanged) {
        for (const c of this.cells) c.fill=c.size=c.pushX=c.pushY=c.slide=0;
        this.bubbles.length=0;
        this.drops.length=0;
        this.dew=0;
      }
      if (stage === 'soap' || stage === 'rinse') {
        const decay = Math.exp(-dt*10.3);
        const grow = 1 - Math.exp(-dt*15.3);
        const shrink = 1 - Math.exp(-dt*20.3);
        for (const c of this.cells) {
          if (stage === 'rinse' && progress > c.vanish) c.fill = 0;
          if (!c.fill && c.size < .01) {
            c.size=c.slide=c.pushX=c.pushY=0;
            continue;
          }
          c.pushX *= decay;
          c.pushY *= decay;
          if (!c.fill) c.slide += dt * 98;
          else c.slide *= decay;
          c.size += (Math.sqrt(c.fill) - c.size)*(c.fill?grow:shrink);
        }
      }
      if (stage === 'burst' || stage === 'done') return;
      for (let i=this.bubbles.length-1; i>=0; --i) {
        const b = this.bubbles[i];
        b.life -= dt;
        if (stage === 'rinse' && progress>.88) b.life=Math.min(b.life,.17);
        b.vx *= Math.exp(-dt*1.08);
        const drift = b.y>-47 && b.y<60 && Math.abs(b.x)<64 ?
          (b.x<0?-1:1)*clamp(1-Math.abs(b.y+4)/61)*84 : 0;
        b.x += (drift+b.vx + 11*Math.sin(4*b.life+b.phase))*dt;
        b.y += b.vy*dt;
        if (b.life<=0 || b.y < -192 || Math.abs(b.x)>191) {
          this._burst(b.x,b.y,b.r);
          this.bubbles.splice(i,1);
        }
      }
      let keep=0;
      for (const p of this.drops) {
        p.life -= dt;
        p.vy += dt*(p.id === 11 || p.id === 10 ? 205 : 534);
        p.x += p.vx*dt;
        p.y += p.vy*dt;
        if (p.life>0 && p.y<=105 && Math.abs(p.x)<205) this.drops[keep++]=p;
      }
      this.drops.length=keep;
    }
    draw(g,t=0) {
      const foam = this.stage === 'soap' || this.stage === 'rinse';
      if (!foam && !this.drops.length && !this.bubbles.length) return;
      g.save();
      const alpha = g.globalAlpha;
      if (foam) {
        // Keep shadows under the whole bank, then light the individual lobes.
        for (const c of this.cells) {
          if (c.size<.035) continue;
          const wiggle = Math.sin(t*2.3+c.phase);
          c.cx = c.x+c.pushX + .73*wiggle;
          c.cy = c.y+c.pushY + c.slide + .81*Math.sin(t*2.8+c.phase);
          c.cr = c.r*c.size*(1 + .024*wiggle);
          stamp(g,5,c.cx+.8,c.cy+2.65,c.cr*1.12);
        }
        for (const c of this.cells) {
          if (c.size>=.035) stamp(g,c.id,c.cx,c.cy,c.cr,c.cr*(.99+Math.min(.2,c.slide*.024)));
        }
        for (const c of this.cells) {
          if (c.size<.22) continue;
          if (c.trim<.18) {
            const br = c.cr*(.3+c.trim*2.5);
            const x = c.cx + Math.cos(c.phase)*c.cr*.45;
            const y = c.cy - .31*c.cr;
            stamp(g,c.trim<.15?6:7,x,y,br);
          }
          if (c.glint<.115) {
            const s = Math.sin(2.38*t+c.phase);
            if (s>.45) stamp(g,10,c.cx-.33*c.cr,c.cy-.47*c.cr,(s-.45)*.99*c.cr);
          }
        }
      }
      for (const b of this.bubbles) {
        const wobble = Math.sin(5*t + b.phase);
        const grow = clamp((b.max-b.life)*8);
        const inflate = 1 + clamp(1-b.life*9)*.14;
        const r = b.r*grow*inflate;
        const eyeDist=Math.hypot(Math.abs(b.x)-36,b.y+5);
        g.globalAlpha = alpha*clamp((b.y+193)/22)*(.2+.8*clamp((eyeDist-10)/(b.r+9)));
        stamp(g,b.id,b.x,b.y,r*(1+.041*wobble),r*(1-.041*wobble));
        if (r > 8) {
          const glint = Math.max(0,Math.sin(5.7*t+b.phase));
          if (glint > .05) stamp(g,10,b.x-.62*r,b.y-.66*r,r*.43*glint);
        }
      }
      for (const p of this.drops) {
        const shrink = clamp(p.life/p.max*1.75);
        const r = p.r*(.5+.5*shrink);
        g.globalAlpha = alpha*shrink;
        const stretch = p.id===8 || p.id===9 ? Math.min(.76,Math.abs(p.vy)*.0033) : 0;
        stamp(g,p.id,p.x,p.y,r,r*(1+stretch));
      }
      g.restore();
    }
  }

  return BathFoam;
})();

;
// Some cosmetic effects run once per frame. Cleaning is distance-sampled,
// independent of the number of events delivered by the pointing device.
const STEPS=['mud','soap','rinse','dry','burst','done'];
class CoatWash {
  constructor(id,lane='session') {
    this.id=id;
    this.mask=this.mat=this.cut=null;this.lane=lane;
    this.clay=assets.clay;
    this.hair=assets.coats[id];

    this.foam=new BathFoam(1758+id);
    let r=rng(12+id);
    this.dew=Array.from({length:23},(_,i)=>{
       let a=i*2.4+.04,rho=i<12?.91:.6+.12*r();
       return {x:cos(a)*rho*102,y:sin(a)*rho*86-5,ph:TAU*r(),size:1.75+2.6*r(),rate:.42+.47*r()}
    });
    // Seed damp tufts around the silhouette as individual tangent bundles.
    this.tips=Array.from({length:136},(_,i)=>{
      let a=(i+r())*TAU/136;
      return {a,ph:r()*TAU,h:7+8*r(),amp:.45+.5*r(),light:r()>.5,
        x:cos(a)*95,y:sin(a)*83,dry:0,now:0,press:0,tilt:0}
    });
    this.start('mud');
  }
  start(stage) {
    const j=STEPS.indexOf(stage);
    this.stage=stage;this.progress=0;this.nextAim=null;this.refresh=0;
    if(j>3)return;
    if(j===3){this.mask=washBoard(this.lane);this.cut=null;this.mat=washBoard('mat')}
    let rx=[108,89,88,97][j],ry=[94,83,82,87][j];
    this.radius=[44,42,47,45][j];
    this.grains=[];
    for(let y=-100;y<=100;y+=8)for(let x=-108;x<=108;x+=8){
      let d=(x/rx)**2+(y/ry)**2;
      if(d<1)this.grains.push({x,y,n:0})
    }
    this.factor=[.91,.946,.948,.943][j];
    this.total=0;
  }
  nearest(x,y){
    let best=Infinity,v=0;
    for(const q of this.grains){
      const d=(q.x-x)**2+(q.y-y)**2;
      if(d<best){best=d;v=q.n}
    }
    return v
  }
  stamp(x,y,r,k){
    if(this.stage==='mud'&&!this.cut){
      this.cut=washBoard(this.lane);imagePlate(this.cut,this.clay,144)
    }
    const g=this.stage==='dry'?this.mask:this.cut;
    if(g===this.mask)this.refresh=1;
    g.save();
    g.globalAlpha=sat(k);
    if(g===this.cut)g.globalCompositeOperation='destination-out';
    const brush=g.createRadialGradient(x,y,0,x,y,r);
    brush.addColorStop(0,'#fff');brush.addColorStop(.48,'#fffffffa');brush.addColorStop(.8,'#ffffffb0');brush.addColorStop(1,'#fff0');
    g.fillStyle=brush;g.fillRect(x-r,y-r,r*2,r*2);g.restore()
  }
  brush(x,y,k,vx,vy){
    if(this.progress>=1||!Number.isFinite(x+y+k))return 0;
    const stage=this.stage,r=this.radius,before=this.progress;
    // On the rounded sides the stream runs down the surface to the contact
    // ring. Don't leave a punched-out patch in front of empty air.
    const reach=hypot(x/92,y/80);
    if(stage==='mud'&&reach>1){
      const clamped=max(1,reach);x/=clamped;y/=clamped;
      k*=1-.66*smooth(1.15,1.67,reach)
    }
    for(const a of this.grains) {
      let ds=(x-a.x)**2+(y-a.y)**2;
      if(ds>r*r||a.n>=1)continue;
      let n=min(1,a.n+k*.615*smooth(1,.36,ds/(r*r)));
      this.total+=n-a.n;a.n=n
    }
    this.progress=sat(this.total/(this.factor*this.grains.length));
    if(stage==='mud'){
      // Mud is thicker than the animal. Extend each wet stroke radially
      // off the silhouette so disconnected ribbons cannot hang in the air.
      this.stamp(x,y,45,k*.825);
      if(reach>.41){
        const strength=1.72*k*smooth(.41,.67,reach);
        for(const m of [1.22,1.51,1.84]) this.stamp(x*m,y*m,min(75,46*m),strength)
      }
    }
    if(stage==='dry'){
      this.stamp(x*1.14,y*1.155,r*1.26,k*.67);
      for(const f of this.tips){
        let d=hypot(f.x-x,f.y-y);
        if(d<54) {
          f.dry=sat(f.dry+smooth(54,22,d)*k*.24);
          f.press=max(f.press,smooth(60,25,d));
          f.tilt=lim(.26*vx/500+.5*cos(f.a)*vy/500,-.8,.8)
        }
      }
    }
    this.foam.work(stage,x,y,k,vx,vy);
    return this.progress-before
  }
  update(dt) {
    this.foam.update(dt,this.stage,this.progress);
    if(this.stage!=='dry'&&this.stage!=='burst'&&this.stage!=='done')return;
    if(this.refresh) {
      const g=this.mat;g.clearRect(-152,-152,304,304);
      g.drawImage(board(this.mask),-152,-152,304,304);
      g.globalCompositeOperation='source-in';imagePlate(g,this.hair[1],139.4);
      g.globalCompositeOperation='source-over';this.refresh=0
    }
    for(const f of this.tips) {
      f.press*=exp(-dt*4.5);
      f.now=lerp(f.now,max(f.dry,this.stage==='dry'?smooth(.8,1,this.progress):1),1-exp(-dt*9.7))
    }
  }
  // Find a missed patch, preferentially in a dense group rather than an edge pixel.
  aim(){
    let best=null,highest=-1;
    for(const q of this.grains) {
      if(q.n>.98)continue;
      let sum=0;
      for(const p of this.grains)if((p.x-q.x)**2+(p.y-q.y)**2<800)sum+=1-p.n;
      if(sum>highest){highest=sum;best=q}
    }
    return best||{x:0,y:0}
  }
  fringes(g,t,s){
    let col=friends[this.id].fur;
    for(let f of this.tips){
       if(f.now<.03)continue;
       const stretch=1+.22*s.fluff,shag=s.fluff*.6+1,
         a=f.a,fx=cos(a),fy=sin(a),
         x=(f.x*1.03)*stretch,y=f.y*1.08*stretch,
         w=(.17*sin(t*3.3+f.ph)+f.press*(.8*cos(t*24+f.ph)+f.tilt)+s.wind*.17)*f.amp;
       let c=this.id<2&&fy>.1?'#fff1d6':col,
           length=shag*f.now*(f.h+8+4.5*f.press);
       g.globalAlpha=.55+.28*f.press;
       g.strokeStyle=f.light?'#ffe9cd':c;
       for(let n=-1;n<=1;n++){
         let off=n*1.2;g.lineWidth=n===0?1:.68;
         bend(g,x-fy*off,y+fx*off,x+fx*length*.65,y+fy*length*.65,x+(length-abs(n)*3)*(fx-w*fy)-fy*off,y+(length-abs(n)*3)*(fy+w*fx)+fx*off,g.strokeStyle,g.lineWidth)
       }
    }g.globalAlpha=1
  }
  body(g,s){
    const {t,fluff,dirty,soak}=s,stage=this.stage,p=this.progress;
    g.save();
    earsAndTail(g,this.id,s);
    if(stage==='dry'||stage==='burst'||stage==='done')this.fringes(g,t,s);
    if(stage==='burst'||stage==='done'){
      imagePlate(g,this.hair[1],139.4+30.6*fluff)
    }else{
      imagePlate(g,this.hair[0],165);
      if(stage==='dry'){
        g.drawImage(board(this.mat),-152,-152,304,304);
        fade(g,smooth(.78,1,p),()=>imagePlate(g,this.hair[1],139.4));
      }
    }
    if(stage==='mud'){
       fade(g,1-smooth(.79,1,p),()=>this.cut?g.drawImage(board(this.cut),-152,-152,304,304):imagePlate(g,this.clay,144));
       const sprout=1-max(smooth(.32,.69,p),smooth(.025,.31,this.nearest(-14,-76)));
       if(sprout>.01)fade(g,sprout,()=>{
         g.translate(-14-45*(1-sprout),-103+51*(1-sprout)**2);
         sprig(g,t,-1.85*(1-sprout))
       })
    }
    if(soak>.02){
      for(let d of this.dew){
        const a=(t*d.rate*.87+d.ph)%1;
        let x=d.x+sin(a*2.8)*2.4,y=d.y+19*a*a;
        if(y>86||abs(x)<56&&y>-30&&y<30)continue;
        let vis=stage==='mud'?this.nearest(x,y):stage==='dry'?1-this.nearest(x,y):1;
        const k=smooth(0,.17,a)*smooth(1,.7,a)*soak*vis;
        if(k>.05)drop(g,x,y,d.size*k,.075*cos(d.ph))
      }
    }
    face(g,this.id,s);
    for(let b of [-1,1]){
       let mud=stage==='mud'?(1-max(smooth(.55,.87,p),this.nearest(b*43,69))):0;
       if(mud<.99)foot(g,this.id,b,{...s,dirty:0});
       if(mud>.01)fade(g,mud,()=>foot(g,this.id,b,{...s,dirty:1}))
    }
    this.foam.draw(g,t);
    if(this.id===3 && fluff>.25)fade(g,smooth(.3,.8,fluff),()=>mandarin(g,3+2*sin(t*2),-114-26*fluff,21.5+2*fluff));
    g.restore()
  }
}

;
function cap(g,x,y,w,h,r,top,base,edge,stroke='#fffced',line=1.8,depth=4){
 g.save();g.translate(x,y);
 rect(g,-w/2-1,-h/2+depth+3,w+2,h,r+1,'#60311223');
 rect(g,-w/2,-h/2+depth,w,h,r,edge);
 
 rect(g,-w/2,-h/2,w,h,r,linear(g,0,-h/2,0,h/2,top,base),stroke,line);
 g.restore()
}
function logo(g,x,y,k=1) {
 g.save();g.translate(x,y);g.scale(k,k);
 // A four-letter sign, hand-set on a short convex baseline.
 let word='毛球澡堂';
 const angles=[-.125,-.035,.03,.115], colors=['#c76b30','#c76b30','#227d74','#227d74'];
 for(let layer=0;layer<3;layer++){
   for(let i=0;i<4;i++){
     g.save();g.translate((i-1.5)*35.8,abs(i-1.5)*3.2);
     g.rotate(angles[i]);
     let c=layer===0?'#794d36a3':layer===1?'#fffbed':colors[i];
     label(g,word[i],0,layer===0?3.5:0,34.6,c,950,c,layer===2?1.45:9);
     g.restore()
   }
 }
 g.save();g.translate(-84,5);g.rotate(-.36);
 paw(g,0,2.3,16.9,0,'#8856368e');paw(g,0,0,16.3,0,'#fffaed');paw(g,0,0,13.7,0,'#ff9942');g.restore();
 for(const [bx,by,r] of [[82,-4,8],[76,-15,4],[91,-14,3.1]]){
  disk(g,bx,by,r,r,shade(g,bx,by,r,['#f7fffc','#b8f2fb','#65cfe9'],-2+bx,by-3));
  arc(g,bx,by,r,r,0,TAU,'#fffef5',1.8);disk(g,bx-r*.29,by-r*.37,r*.25,r*.215,'white')
 }
 g.restore()
}
function journalIcon(g){
 g.save();g.rotate(-.115);
 rect(g,-11,-11,21,25,4,'#8e5130');rect(g,-10,-10,19.5,22.5,3,'#fff4d4');
 rect(g,-11,-12,21,22,4,linear(g,0,-12,0,11,'#ffb954','#f88540'),'#c86537',1.2);
 bend(g,-6.8,-11,-6.8,0,-6.8,9,'#c7612b',1.4);
 paw(g,1.6,-1,6.3,.14,'#fff9e8');g.restore()
}
function bubble(g,x,y,r){
 disk(g,x,y,r,r,shade(g,x,y,r,['#bdeff603','#fffef912','#adc6f23f','#fff7ed70'],x-r*.22,y-r*.24));
 arc(g,x,y,r,r,.11,TAU,'#f6fffec7',r*.074);
 arc(g,x,y,r*.945,r*.942,.11,1.8,'#ffd4ef9c',r*.117);
 arc(g,x,y,r*.83,r*.83,.57,2.09,'#ccfdff99',r*.095);
 arc(g,x,y,r*.77,r*.77,3.75,4.46,'#fffeff',r*.114);
 disk(g,x-r*.54,y-r*.21,r*.082,r*.107,'#fffeff')
}
function scenery(g,z) {
 const {h,t,water,cy,px,idx,stage,stroke}=z;
 paintRoom(g,z);
 const f=water,ip=z.power;
 for(let i=0;i<12;i++){
   let k=t*(.16+(i%3)*.03)+i*1.342;
   let a=sin(k*3.1);
   if(a>0)glint(g,25+((i*139.4+sin(k)*6)%365),(.457+((i*9)%13)*.0112)*h,(1.8+i%4*1.2)*a,'#fffdf3dc',.1*sin(t))
 }
 // The waterline reflects and follows the body, independently of the paws.
 g.save();g.translate(210+px*.43,f);
 const r=z.fluff;
 aura(g,0,-3,167+20*r,36+2*r,'#256b5fb1');
 aura(g,0,0,132+19*r,23,'#21574d73');
 for(let i=0;i<3;i++){
    let a=(t*(.37+.05*ip)+i/3)%1,v=sin(a*PI);
    fade(g,v*.69,()=>{
     arc(g,0,-4,103+r*26+a*75,17+a*22,.05,3.11,'#f5ffeb',1+.7*ip);
     arc(g,0,-4,100+r*26+a*75,15+a*22,3.17,6.25,'#e5fff9',1);
     arc(g,0,-3,108+r*26+a*75,20+a*22,.83,1.83,'#f6fff5',2.2)
    })
 }
 g.restore();
 for(let i=0;i<9;i++){
   let v=(t*(.026+(i%4)*.006)+i*.213)%1, a=sin(v*PI);
   let x=(i%2?350:35)+sin(t*.8+3*i)*12+((i*13)%39);
   let y=water-58-v*(water-108)+sin(t*1.2+i*17)*9;
   if(i%2===0||z.idx>0)fade(g,.82*a,()=>bubble(g,x,y,4.9+(i*7.2)%13));
 }
}
function waterLine(g,z) {
 const {h,t,water,fluff,px,idx}=z;
 const x=210+px*.46;
 g.save();g.translate(x,water);
 if(z.jump<10) {
   let alpha=1-sat(z.jump/11);
   fade(g,alpha*.85,()=>{
     let d=80+fluff*12;
     for(let b of [-1,1]){
       for(let i=0;i<13;i++){
         let w=sin(i*60)*.5+.5,r=1.7+w**2*5.8;
         let xx=b*(d+i*2.8),yy=-11+sin(t*3+i*.51)*1.6+cos(i*16)*6;
         bubble(g,xx,yy,r)
       }
     }
     const level=sin(t*2)*1.2,extent=86+fluff*25;
     g.save();g.translate(0,level);
     // The front edge partially submerges the very bottom of the coat.
     g.beginPath();g.ellipse(0,-13,extent,14,.0,.08,PI-.08);g.quadraticCurveTo(-extent+8,21,0,22);g.quadraticCurveTo(extent-8,21,extent,-12);
     g.fillStyle=linear(g,0,-10,0,22,'#73d5ca65','#74cec3cb','#8edaca00');g.fill();g.restore();
     arc(g,0,-13+level,extent,14,.14,3,'#f3fff8cc',2.2);
     arc(g,1,-12+level,extent+3,17,.21,2.88,'#dafff0ad',1.1);
   })
 }
 g.restore()
}
function drawEffects(g,z) {
 for(let p of z.fx) {
  let u=sat(p.time/p.life);
  fade(g,min(1,(1-u)*4),()=>{
   const a=p.rot+u*p.spin,r=p.size*(1-smooth(.68,1,u));
   if(p.type==='love')heart(g,p.x,p.y,r,a,p.color);
   else if(p.type==='twinkle'){glint(g,p.x,p.y,r,p.color,a);glint(g,p.x,p.y,r*.43,'#fffff5',a)}
   else if(p.type==='bubble')bubble(g,p.x,p.y,r);
   else if(p.type==='blob'){
     disk(g,p.x,p.y,r*.87,r*1.22,shade(g,p.x,p.y,r*1.12,['#e8a16f','#af693c','#74351e'],p.x-.3*r,p.y-.43*r),a);
     disk(g,p.x-r*.3,p.y-r*.45,r*.25,r*.14,'#ffe5bdce',-.6)
   }else if(p.type==='drop')drop(g,p.x,p.y,r,a);
   else {g.translate(p.x,p.y);g.rotate(a);rect(g,-r*.3,-r*.66,r*.62,r*1.3,r*.2,p.color)}
  })
 }
}

export { inkFill, assets, board, surface, friends, prime, releaseOld, loadRoom, readPng, poster, CoatWash, STEPS, restPose, portrait, face, foot, sprig, imagePlate, sin, cos, PI, TAU, abs, exp, max, min, lim, sat, lerp, sqrt, round, floor, hypot, smooth, rng, shade, linear, disk, aura, form, bend, arc, rect, glint, heart, paw, label, fade, drop, leaf, logo, journalIcon, cap, bubble, scenery, waterLine, drawEffects };
