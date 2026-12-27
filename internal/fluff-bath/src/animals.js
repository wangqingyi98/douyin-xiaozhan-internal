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
function earArt(id) {
 const p=friends[id],g=surface(162,210,id<5?2.5:2);g.translate(66,140);
 const R=rng(456+id);
 if(id>=5){buildEar(g,id,p,R);return g.canvas}
 if(id===0||id===1){
   const fox=id===1;
   const shape=fox?'M-52 -12 C-42 -54 -5 -100 38 -111 Q60 -114 60 -90 C63 -55 55 -6 30 21Z':'M-47 -15 Q-40 -49 19 -74 Q42 -85 46 -66 C51 -40 52 7 35 29 Z';
   form(g,shape,fox?linear(g,21,-20,8,-104,'#c2431e','#fb9541','#ffb05e','#77392b','#432620'):linear(g,14,-17,-4,-85,'#cb632d','#ffb257','#ffce6c','#fff2b9'),1.2,'#fff1bdba');
   g.save();g.clip(new Path2D(shape));
   for(let i=0;i<750;i++){
     let x=R()*112-50,y=R()*144-116,w=R()*12;
     bend(g,x,y,x+4,y-w,x+5,y-w-2,R()<.42?'#ffe5ad42':'#67332326',.2+R()*.8);
   }g.restore();
   form(g,fox?'M-23 -21 Q1 -72 38 -84 Q50 -84 47 -49 Q48 -9 24 9 Z':'M-21 -24 Q-10 -49 25 -59 C40 -64 40 -18 35 6 Z',
    linear(g,4,-69,35,0,fox?'#913f39':'#d77365','#fd9d8c','#ffdfbd','#ffe6c6'),2,'#fff2c383');
   g.save();g.translate(13,-20);
   for(let i=0;i<270;i++){
     let x=R()*42-24,y=R()*18,h=R()**2*(fox?30:18);
     bend(g,x,y,x+7,y-h*.6,x+10+4*R(),y-h,(i%3===0?'#fffceee6':'#ffedc1c9'),.2+R()*1.1);
   }g.restore()
 } else if(id===2){
   form(g,'M-38 38 C-43 -7 -58 -94 -20 -115 C2 -127 19 -117 30 -96 C48 -58 32 -3 14 33Z',linear(g,-49,-73,32,-51,'#fdcabc','#fff3e9','#fffdf8','#ffebd7','#e6a790'),1.25,'#fffbef');
   form(g,'M-22 12 C-28 -23 -34 -100 -10 -101 Q15 -107 14 -53 Q13 -21 2 22Z',linear(g,-25,-55,13,-52,'#f4b398','#ffbeb3','#ff917f','#d98578'));
   for(let i=0;i<610;i++){
     let u=TAU*R(),x=-7+cos(u)*(20+R()*16),y=-45+sin(u)*(55+R()*19);
     bend(g,x,y,x+.1,y-3,x+.9,y-8,R()>.38?'#fffaf18a':'#fdc2b858',.55)
   }
 } else if(id===3) {
   disk(g,0,-12,25,27,shade(g,0,-12,28,['#ffd589','#da9151','#783f2e'],-7,-24));
   disk(g,-4,-10,14,18,shade(g,-4,-7,17,['#b96445','#723a2e','#5e2e25'],0,0),.45);
   arc(g,-1,-13,20,23,-3,-1.23,'#ffdd9490',2);
   for(let i=0;i<125;i++){let u=TAU*R(),x=cos(u)*(22+R()*4),y=-12+sin(u)*(22+R()*3);
    bend(g,x,y,x+.5,y-1,x+2,y-3,'#ffd99385',.6)}
 } else {
   form(g,'M-35 9 Q-23 -40 28 -44 Q48 -44 54 -58 C67 -16 53 42 -19 28 Z',linear(g,0,-60,6,22,'#457f79','#72d3b6','#abeecd','#238979'),1.2,'#93dcb6');
   form(g,'M-22 12 Q-9 -28 23 -29 Q45 -31 49 -40 Q40 21 -22 12',linear(g,31,-33,39,14,'#4ca79c','#9eeccc','#ffed9d'));
   bend(g,4,4,35,-2,47,-37,'#fffeb5b7',1.7)
 }
 return g.canvas
}

// Sprites below are source-only, transparent and joint-relative. A single
// high-resolution plate is mirrored at the hinge, not at the body centre.
function buildEar(g,id,p,R) {
 const inner1='#ffdabd',inner2='#df8080',cream='#fff2cf';
 let edge=p.edge,base=p.fur;
 function fuzzy(x,y,rx,ry,width,hi,lo,angle=0){
   g.save();g.translate(x,y);g.rotate(angle);
   for(let i=0;i<330;i++){
     let a=TAU*R(),u=cos(a),v=sin(a),k=.92+.073*R(),l=width*(.35+.7*R());
     let X=u*rx*k,Y=v*ry*k;
     bend(g,X,Y,X+u*l*.56,Y+v*l*.44,X+u*l,Y+v*l,(i%3?hi:lo),.25+.87*R())
   }
   g.restore()
 }
 function bowl(rx,ry,b,c,ic,is,fluff=5,a=.16) {
   let x=7,y=-19;
   disk(g,x,y,rx,ry,shade(g,x,y,ry+3,[c,c,b],x-10,y-18),a);
   fuzzy(x,y,rx,ry,fluff,c+'a0',b+'7e',a);
   disk(g,x-3,y+2,rx*.66,ry*.65,shade(g,x-3,y+2,ry*.65,[ic,is,b],x+1,y+12),a);
   arc(g,x-2,y+4,rx*.67,ry*.65,.54,2.84,c+'bd',2.1,a);
   arc(g,x-2,y-2,rx*.88,ry*.88,3.58,4.61,'#fff8e488',1.15,a);
   for(let i=0;i<108;i++){
     const u=R()*1.53+.65,h=2+R()*10,X=x-3+rx*.7*cos(u),Y=y+2+ry*.64*sin(u);
     bend(g,X,Y,X-1,Y-h*.51,X-1+5*(R()-.5),Y-h,i%3?c+'c8':'#fff7d874',.3+R()*.91);
   }
 }
 function blade(sh,b,c,h,sh2,d,e){
   form(g,sh,linear(g,-39,-12,41,-72,b,c,h),.9,h);
   if(sh2)form(g,sh2,linear(g,28,-69,6,9,e,d,c),1.2,h+'ba')
 }
 function sprigs(x,y,n,col='#fff6e2',dir=1){
   for(let i=0;i<120;i++){
     const X=x+(R()-.5)*n,Y=y-3+8*R(),h=R()**2*22,v=h*(.28+R()*.42)*dir;
     bend(g,X,Y,X+v*.47,Y-h*.75,X+v,Y-h,col+(i%4?'92':'d5'),.42+R());
   }
 }
 if(id===5) {
   bowl(38,36,'#25202f','#524856','#463545','#29202c',6);
 }else if([6,7,23,26,28,29].includes(id)){
   let sh='M-41 -3 C-37 -35 -10 -66 20 -81 C36 -90 52 -85 53 -66 Q57 -12 30 20Z',
       inlay='M-21 -18 Q-4 -52 24 -61 C46 -71 38 -26 26 0Z';
   let high=cream,inside=inner1,shade=inner2;
   if(id===6) {
     sh='M-44 -5 Q-39 -40 11 -73 C27 -84 39 -77 45 -60 Q57 -14 23 17Z';
     inlay='M-25 -19 Q-15 -38 15 -54 C35 -65 33 -27 25 -5Z';high='#ffc266';inside=cream;shade='#dc8559'
   }
   if(id===7){high='#f1f5ee';base='#666376';inside='#ab9da3';shade='#493445'}
   if(id===23){high='#fffbec';inside='#eda95a';shade='#753836';base='#fff0d0'}
   if(id===26){
     edge='#261b30';base='#58393b';high='#3e2931';inside='#d39d8d';shade='#8a5256';
     sh='M-51 -6 Q-35 -46 15 -95 Q36 -116 47 -92 Q61 -67 40 29Z';
     inlay='M-25 -26 Q-5 -61 25 -77 Q35 -74 31 -5 Z'
   }
   if(id===28){high='#fff4f9';base='#eaceef';inside='#ffa1cc';shade='#9a6cd7';
     sh='M-22 24 Q-43 -55 14 -88 Q54 -56 24 13Z';
     inlay='M-11 1 Q-23 -40 13 -65 Q35 -33 10 4 Z'}
   if(id===29){
     sh='M-38 24 C-42 -44 -18 -54 61 -98 C41 -55 72 -1 13 34Z';
     inlay='M-24 -1 Q-8 -38 41 -67 Q43 -8 10 13Z';
     high='#624287';inside='#e595ab';shade='#ad6397';base='#74568f'
   }
   blade(sh,edge,base,high,inlay,inside,shade);
   sprigs(8,-10,34,id===26?'#d8a790':id===29?'#b985ae':'#fff6df');
   if(id===29) {
      for(let j=0;j<3;j++)bend(g,-14+6*j,-6,0,-3-11*j,9+6*j,-5-16*j,'#9f527f',2)
   }else{
      for(let i=0;i<142;i++){
        let x=-14+R()*39,y=-13+R()*7,l=R()*8;
        bend(g,x,y,x+1,y-l/2,x+1.4,y-l,i%4?base+'bb':'#fff9d78d',.67)
      }
   }
 }else if(id===8 || id===10){
   blade('M-41 4 C-18 -44 38 -65 78 -39 Q72 7 16 13Z',edge,id===8?'#514352':'#b76c32',id===8?'#685364':'#e8a45b',
         'M-18 -8 Q17 -42 58 -33 Q46 -4 -2 1Z',id===8?'#ef9a86':'#fff0ce',id===8?'#c85f73':'#f7c17a');
   bend(g,1,-8,12,-22,51,-28,'#fff3c99e',2);sprigs(5,-9,22,id===8?'#ffcaae':'#fff6d3')
 }else if(id===9){
   bowl(54,51,'#78859a','#c6d3df','#e5b9ba','#a56780',10,.39);
   fuzzy(4,-19,43,41,10,'#fffefada','#bfcdd880',.39);
   fuzzy(4,-17,39,41,13,'#fdfcffbf','#d6e8efb0',.09);
   sprigs(-11,7,31);sprigs(17,6,22,cream,-1);
 }else if(id===11){
   blade('M-29 22 Q-35 -38 -3 -59 Q35 -71 59 -12 Q42 -23 30 11Z',edge,'#fc9d9c','#ffd5b6',
    'M-20 -11 Q-23 -37 0 -46 L26 -8Z','#ea8990','#bd5464');
   form(g,'M-9 -56 Q23 -76 55 -39 Q66 -18 68 4 Q71 17 56 17 Q32 12 13 -33Q4 -55 -9 -56',
      linear(g,34,-54,29,12,'#ffd2b7','#ff9a9e','#e06b7a'),1.25,'#ffd6bd');
   bend(g,16,-56,38,-51,44,-40,'#fff0e6a6',2.3)
 }else if(id===12){
   bowl(38,34,'#833d28','#d8904d','#ac6636','#c0834b',1);
   for(let i=0;i<12;i++){let t=i*.37-2.5;
     bend(g,7+36*cos(t),-19+33*sin(t),7+31*cos(t+.046),-19+25*sin(t+.046),7+24*cos(t+.14),-19+22*sin(t+.14),'#b36c32a3',1.75)}
   arc(g,8,-18,21,20,1.92,6.32,'#924d27',5.2);
   arc(g,9,-17,18,17,2.02,6.23,'#ffbd6b',7);
   arc(g,9,-17,12,11,-.15,3.46,'#804526',4.3);
   arc(g,9,-17,9,8,.32,3.01,'#ffb972',3.4);
   form(g,'M4 18 Q45 26 57 -7 Q54 31 19 40Z',linear(g,30,0,32,38,'#bf8265','#edb391','#ffdfb6'))
 }else if(id===13){bowl(34,31,'#38242a','#64362b','#ffe7bd','#f1afa0',6);arc(g,8,-21,31,28,3.1,4.99,'#ffc45d',3)}
 else if(id===14){bowl(37,37,'#6e371f','#bd713a','#e5ab74','#733223',6)}
 else if(id===15){bowl(27,26,'#bd601f','#f5ac3d','#ffce7f','#ba622e',5)}
 else if(id===16){
   form(g,'M-48 5 Q-24 -31 16 -44 Q35 -50 52 -65 L47 -45 L58 -53 L51 -33 L59 -37 Q52 -8 26 15Z',linear(g,24,-8,8,-61,'#b86c34','#7e422d','#583025'));
   form(g,'M-27 -11 Q-17 -26 36 -45 L19 -19Z','#f9d697');
   sprigs(-1,-4,31,'#f7c679')
 }else if(id===17||id===18||id===19){
   // Feathered wings and tiny lateral flippers, animated at their roots.
   if(id===17){
     form(g,'M-21 -21 Q5 -45 29 -20 Q67 23 71 55 Q58 69 22 48 Q-10 34 -21 -21Z',
       linear(g,4,-31,54,57,'#8897bc','#5874a2','#28375a','#233555'));
     bend(g,26,-17,51,16,60,36,'#8aa5c3ab',3.4);
   }else if(id===18){
     form(g,'M-24 4Q13 -26 36 -28 Q61 -29 44 -9 Q69 -13 57 5Q52 13 38 14Q56 28 31 30 Q9 33 -24 4',
       linear(g,4,-32,21,30,'#fff7ac','#ffdb4f','#f8a622'),1.2,'#ffdf62');
     bend(g,14,1,26,-5,44,-9,'#f9af24',2);bend(g,12,13,29,13,42,14,'#f9b126',2)
   }else {
     form(g,'M-18 -26Q4 -25 36 -11 C65 -5 67 15 50 13 Q65 25 51 29Q48 30 39 26Q52 49 30 39 Q19 37 -14 7Z',
       linear(g,14,-18,28,34,'#effaff','#b2cbe2','#779dbb'),1.25,'#a0bfd9');
     for(let j=0;j<2;j++)bend(g,24,-1+j*9,41,2+j*13,51-11*j,11+j*14,'#779cb9',1.7)
   }
 }else if(id===20){bowl(25,24,'#61341f','#9a592c','#ffdc9f','#8b4225',5)}
 else if(id===21){bowl(22,24,'#6c312a','#a75b36','#efaa8d','#9a5141',6)}
 else if(id===22){
   form(g,'M-32 30 C-57 -16 -27 -75 20 -74 C69 -71 83 -29 65 2 Q57 10 56 28 Q50 61 13 52 Q-28 43 -32 30Z',
    linear(g,4,-72,37,48,'#bddbf3','#aac9eb','#6f8fc0'),1.44,'#ccdef6');
   form(g,'M-10 23 Q-25 -48 17 -56 Q65 -57 52 -13 Q38 10 43 19 Q34 49 -10 23Z',
    linear(g,6,-56,12,30,'#c1819e','#efb0b7','#f5c1c1','#cc99bc'),1.6,'#ffdfdd');
   bend(g,6,-15,40,-25,46,-39,'#cf889c85',2.5);bend(g,4,-9,29,-2,41,12,'#d88b9c95',1.7)
 }else if(id===24){bowl(30,29,'#c38056','#f5d3a7','#ffbca7','#cf8573',6)}
 else if(id===25){
   blade('M-36 -7 Q-35 -54 -1 -79L6 -68L25 -86L27 -71L38 -81Q53 -24 11 18Z','#7b321f','#b34b22','#6e2c22',
   'M-19 -2Q-26 -31 12 -51 Q25 -12 -19 -2','#ffce89','#c67045');
   sprigs(-1,-6,26,'#fed49c');
   for(let i=0;i<62;i++){
     let x=R()*32,y=-66+R()*10;
     bend(g,x,y,x+8,y-13,x+R()*16,y-R()*30,i%3?'#6b3119bb':'#a54423d9',.37+R())
   }
 }else if(id===27){
   bowl(33,32,'#536374','#c0ced7','#ffddd3','#c78785',8,.26);
   arc(g,8,-16,28,32,3.21,5.17,'#3e4b60',4.8);sprigs(-2,2,24,'#fdfbf2')
 }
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
 if(!ears[id])ears[id]=earArt(id);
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
 if(!ears[id])ears[id]=earArt(id);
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
 g.save();g.beginPath();g.ellipse(0,0,u,u*1.03,0,0,TAU);g.clip();g.translate(fx,fy);
 disk(g,0,0,u*.948,u,linear(g,0,-u,0,u,'#160e16','#281717','#40271c',iris));
 disk(g,0,-u*.14,u*.78,u*.82,shade(g,0,0,u,['#0c090f','#251417','#361c15'],.3*u,-.45*u));
 arc(g,0,u*.052,u*.824,u*.80,.82,2.25,'#ffd879bd',1.1);
 disk(g,-u*.12,-u*.56,.82*u,.37*u,linear(g,0,-.97*u,0,-u*.29,'#fffae94d','#fff8eb04'),-.06);
 disk(g,-.32*u,-.41*u,.32*u,.277*u,'#fffdf6',-.54);
 disk(g,.325*u,-.17*u,.106*u,.1*u,'#ffffffed');
 disk(g,.41*u,.534*u,.163*u,.109*u,'#fff2c2ed',-.5);
 disk(g,.13*u,.683*u,.05*u,.05*u,'#fffef7');
 g.restore();g.restore()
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


