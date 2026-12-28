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
   const codes=pair[j].split('>'),key=codes.at(-1);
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
})(globalThis);
