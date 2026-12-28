(function(root){
'use strict';
const chapters=[
 ['草莓初愿','躲开蓝色风带，留住最后一团火。','#ec647b'],
 ['青柠抹茶','滑到冷掉的灯芯，停一停，等它复燃。','#609c68'],
 ['黑森林','五根蜡烛，还有人偷偷换了吹气的位置。','#a45354'],
 ['芒果派对','浅色虚线是假动作，看清蓝色风带。','#ed9b28'],
 ['海盐奶油','金星灯芯也要点亮，侧风会把火吹偏。','#36a3bd'],
 ['星空许愿','连着吹、转向吹，一起守到许愿结束。','#8a57aa']
].map(([name,help,color])=>({name,help,color}));
// Each group is a separate breath. Digits are the threatened wicks, starting
// at the left. @ locks on at inhale, ? is a feint, / a moving sweep.
const levels=[];
function cake(name,n,need,pace,pattern,extra={}){
 const id=levels.length+1,chapter=(id-1)/6|0;
 const pause=extra.fuse??(chapter===1?.24:chapter>=4?.16:.12);
 const xs=n===3?[88,210,332]:[65,137,210,283,355];
 const wind=[];let t=1.79;
 const score=pattern.split(' ');
 score.forEach((row,beat)=>{
  const fake=row[0]==='?',echo=row[0]==='+';
  if(fake||echo)row=row.substring(1);
  const columns=row.split('/');
  const dir=extra.direction||((beat+id)%2?1:-1);
  columns.forEach((mask,k)=>{
   const step=chapter<3?.49:chapter===3?.45:.41;
   const hold=echo?.48:columns.length>1?.4:extra.long?.91:.69;
   const at=t+k*step;
   const warn=Math.min(pace-.16,columns.length>1?1.05:1.28);
   wind.push({at,until:at+hold,warn:at-warn,mask,fake,dir,beat,k,echo});
  });
  t+=pace+(columns.length-1)*(chapter<3?.49:chapter===3?.45:.41)+(fake?-.51:0)
 });
 const stop=wind.at(-1).until+.16;
 const L={id,name,chapter,n,need,xs,wind,stop,pause,gold:extra.gold||0,
  breeze:extra.breeze||0,grace:extra.grace||clamp(1.33+need*(pause+.6),2.95,5.6),
  pace,beats:score.length,help:extra.help||chapters[chapter].help};
 levels.push(L)
}
function clamp(x,a,b){return Math.max(a,Math.min(x,b))}
// 1. Learn to dodge on a strawberry cake.
cake('第一口风',3,1,2.79,'2 1 @',{help:'看到蓝风，滑到另一根蜡烛上'});
cake('哥哥吹左边',3,1,2.5,'12 3 1 2',{direction:1,help:'风从左边来，第一口先往右跳'});
cake('留一手',3,2,2.43,'2 13 @ 2',{help:'滑过灯芯借火，最后要亮两根'});
cake('两边夹击',3,1,2.34,'13 23 12 13 2',{help:'两边吹来时，回中间'});
cake('会转弯的风',3,2,2.19,'@ 1/2 3 @ 12');
cake('全家一起吹',3,3,2.21,'2 13 @ 3/2 1 23',{help:'最后一口过后，补亮三根'});
// 2. Sharing light. A cold wick needs a little extra time.
cake('借你一点光',3,2,2.41,'2 @ 13 3',{help:'在灯芯上停一下，才能把火留下'});
cake('刚才谁灭了',3,3,2.34,'1 3 @ 2 1/2',{help:'小火苗可以把你救回来'});
cake('冰凉的灯芯',3,2,2.32,'@ 12 @ 23 2',{fuse:.36,help:'这杯奶油很凉，停久一点再走'});
cake('排队许愿',3,3,2.16,'1/2 3/2 @ 1 3',{fuse:.27});
cake('滑到另一头',3,2,2.04,'12 23 12 23 13 @',{long:true,help:'长风要吹完，才能回去补火'});
cake('薄荷气泡',3,3,1.98,'@ 13 1/2 3/2 13 @ 23',{fuse:.34});
// 3. Five different wicks and targeted gusts.
cake('多了两根',5,3,2.5,'23 45 12 34 135',{help:'现在有五根，分一点火给旁边'});
cake('左邻右舍',5,3,2.19,'123 345 24 135 23/45');
cake('他在追我',5,3,2.09,'@ @ 135 @ 24 @',{help:'风会瞄准你，吸气后再换位置'});
cake('回旋气流',5,4,2.13,'12/23/34 45/34/23 15 234 13',{help:'看风扫过来，提前跨过去'});
cake('过生日的人呢',5,3,1.97,'234 125 345 1245 @ 1234',{long:true});
cake('黑森林接力',5,5,2.08,'@ 24 15 45/34 123 24 @',{help:'五根一起亮，才算许愿成功'});
// 4. Bluffing, reversals and the second breath.
cake('假装深呼吸',5,3,2.21,'?23 45 ?45 12 @ 35',{help:'虚线风是装的，实线才会吹灭'});
cake('先别跳',5,3,2.02,'?135 24 @ ?24 135 12/34');
cake('再补一口',5,4,2.02,'@ +34 ?12 23 +45 14 234',{help:'小心短风，连着来了两口'});
cake('风向反了',5,3,1.97,'12/34 5/3 ?24 135 @ 45/23 1');
cake('谁抢了蜡烛',5,4,1.93,'?345 12 @ 1234 2345 ?23 24 @',{fuse:.22});
cake('真假许愿',5,5,1.88,'@ ?13 245 15/24 3 ?5 234 135 @');
// 5. The golden wick and the side wind.
cake('主角是金星',5,3,2.2,'3 12 45 @ 24 15',{gold:3,breeze:1,help:'结束时，带星星的蜡烛必须亮着'});
cake('海边有风',5,3,2.12,'123 345 135 24 @ 1234',{gold:5,breeze:2});
cake('只差一根',5,4,2.05,'15 234 345 12 45/23 124',{gold:1,breeze:1});
cake('向右倒',5,4,2.01,'@ 34 12/34 135 1/3/5 24',{gold:4,direction:1,breeze:3});
cake('风车转起来',5,4,1.95,'2/3/4 15 @ 345 ?23 12 24 135',{gold:2,breeze:4});
cake('海盐龙卷风',5,5,1.94,'?15 234 23/45 @ 13/25 1245 3 @',{gold:3,breeze:3,fuse:.22});
// 6. Finale.
cake('今晚有烟花',5,4,2.06,'123 @ +45 135 24 1/2/3 @ 145',{breeze:2,gold:2});
cake('别抢着吹',5,5,1.92,'@ 2345 ?34 1234 35/24 @ 234 15 24',{breeze:1});
cake('连吹不换气',5,4,1.85,'134 +25 +345 13 @ 12/34 235 +14 345',{gold:4,long:true,breeze:3});
cake('星星排好队',5,5,1.88,'1/2/3/4 5/4/3/2 ?24 135 @ 23/45 134',{breeze:4,fuse:.28});
cake('谁吹灭了月亮',5,5,1.82,'?123 345 1245 @ 1/3/5 24 @ 345 123 135',{gold:1,breeze:4,long:true});
cake('再许一个愿',5,5,1.82,'3 15 234 @ 12/34 135 ?45 1234 2345 45/23 @ 1245',{gold:3,breeze:4,fuse:.24,help:'十余次吹气之后，让五根烛光一起亮'});
root.Wishes={levels,chapters}
})(globalThis);
