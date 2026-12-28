/* Orthographic pan coordinates, +Y towards the cook. The five-by-five anchors are:
   a b c d e   / f g h i j / k l m n o / p q r s t / u v w x y. */
(function(root){
'use strict';
const chapters=[
 ['试试火候','轻推锅柄，滚过葱圈。贴着锅边太久会烫熟。'],
 ['锅铲出动','看到橙色斜线就让开。碰到锅铲也有机会逃。'],
 ['培根弹床','碰到培根会弹开。借力转弯，绕到另一边。'],
 ['左右夹击','两把铲子轮流扫锅，留心它们停顿的间隙。'],
 ['颠锅练习','按右下角的颠锅键，跳过培根和锅铲。'],
 ['早餐高峰','葱圈会滑动。抓准时机颠锅，别让蛋黄熟透。']
].map(([name,description])=>({name,description}));
const levels=[];
const spot=code=>{
 const i=code.charCodeAt(0)-97;
 return {x:[-109,-62,0,62,109][i%5],y:[-116,-63,0,63,116][Math.floor(i/5)]}
};
function add(name,hint,seconds,start,picks,bacon=[],tools=[],o={}){
 const id=levels.length+1;
 levels.push({id,chapter:Math.floor((id-1)/6),name,hint,seconds,start:spot(start),
  targets:[...picks].map(spot),bacon:bacon.map(([x,y,length,deg=0])=>({x,y,length,angle:deg*Math.PI/180})),
  tools:tools.map(([side,lane,period,delay,reach])=>({side,lane,period,delay,reach})),
  grip:1,fire:1,glide:0,drift:0,...o});
}
// First steps: shortest routes, flowing arcs, slippery oil and a sloping pan.
add('别煎我呀','滚过两枚葱圈，别让自己煎熟',12,'m','fy');
add('兜个圈子','松手放平，留点距离减速',13,'u','ace');
add('三角早饭','沿着三角形收齐葱圈',13,'h','kwj');
add('多放了油','油越多，打滑越远',14,'p','beox',[],[],{grip:.61});
add('锅边烫烫','贴边会升温，回到中间能降温',14,'m','aeuy',[],[],{fire:1.4});
add('手抖一下','锅在轻轻晃，逆着坡度修正',15,'c','kjwox',[],[],{drift:.56});
// Side, lane, operation period, initial rest, maximum penetration.
add('师傅来了','看到斜线，先离开左侧',14,'w','bep',[],[['L',-25,4,.58,236]]);
add('横扫锅底','趁铲子收回，穿过中间',14,'a','oyc',[],[['R',34,3.7,.16,288]]);
add('从天而降','当心从上面落下的铲子',15,'p','cews',[],[['U',49,3.76,.51,252]]);
add('铲子回头了','停一下，让锅铲先走',15,'e','ukjs',[],[['L',58,3.08,.09,296]],{grip:.86});
add('多一勺油','油多路滑，小心下方的锅铲',16,'g','tacu',[],[['D',-52,3.22,.66,309]],{grip:.63,fire:1.2});
add('锅柄没握稳','锅会自己晃，先救近处的葱',16,'y','akcwq',[],[['U',0,3.54,.26,329]],{drift:.68});
// Short crispy strips act as elastic bumpers. A path around them remains open.
add('借个力','培根会反弹，绕过两头',16,'w','yac',[[0,0,145]]);
add('街角漂移','轻轻碰一下斜放的培根',16,'f','pyoe',[[0,6,146,54]],[],{grip:.77});
add('中间有条路','绕过中间的培根，别碰锅沿',17,'c','fabw',[[0,-10,130,90]]);
add('芭蕾转圈','跟着两片斜培根转弯',18,'a','ueym',[[-80,-18,96,57],[77,17,96,56]],[],{fire:1.15});
add('能屈能伸','擦着培根转向，躲过铲尖',17,'o','cbuy',[[0,5,135,-24]],[['L',-78,3.68,.68,263]]);
add('弯弯绕绕','别在铲子和培根之间停太久',19,'a','cpyoe',[[-66,-29,103,22],[66,31,103,22]],[['R',-65,3.6,.21,247]],{drift:.33});
// Crossing, relay, converging and alternating sweeps.
add('双铲开工','两边交替来，先往中间靠',16,'m','aeuy',[],[['L',-52,4.5,.49,274],['R',53,4.5,2.6,274]]);
add('十字路口','在十字交叉前通过',16,'u','feoxt',[],[['U',33,4.32,.4,276],['R',-10,4.32,2.5,302]]);
add('关门之前','两侧合拢时，从上方绕',17,'c','wakt',[],[['L',7,3.56,.46,191],['R',7,3.56,.46,191]]);
add('前后都烫','两边都来时，别慌着转向',18,'k','euyb',[[67,0,89,90]],[['U',-46,4,.18,208],['D',-46,4,1.61,215]]);
add('反手一铲','一快一慢，别跟错节奏',18,'w','jaukx',[[0,0,115,23]],[['R',74,3.33,.54,269],['L',-84,4.11,1.16,266]],{grip:.8});
add('厨房协奏曲','趁两把铲子都移开再出发',20,'b','eptwu',[[-67,1,99,55],[67,-1,99,55]],[['D',80,4.1,.21,278],['U',-81,3.39,1.3,265]],{drift:.47});
// Full-width strips need a toss. Tapping in front of a strip adds a normal impulse.
add('第一次颠锅','靠近培根，点右下角颠锅',15,'w','ac',[[0,0,328]]);
add('横着飞过去','贴近竖培根，颠到另一侧',15,'k','ey',[[0,0,333,90]]);
add('飞往下一站','先吃同侧的，少颠一次锅',18,'c','euyb',[[0,0,333,24]]);
add('飞过两条街','连续颠锅，别落在培根上',20,'c','kow',[[0,-57,325],[0,57,325]]);
add('半空中擦肩','跳过培根，别落在铲子上',19,'u','aey',[[0,0,325]],[['R',-85,3.89,.3,292]]);
add('双重保险','在两把锅铲之间起跳',22,'p','euyb',[[0,0,334,90]],[['U',-84,3.79,.1,258],['D',84,3.86,1.79,276]],{fire:1.22});
// Moving garnish and mixed techniques.
add('葱圈开溜','葱圈滑起来了，往前预判',17,'m','apeyc',[],[['R',9,3.83,.29,269]],{glide:15});
add('油多不怕','先减速，再借培根折返',19,'c','jyawk',[[0,0,146,48]],[['L',-65,3.73,.3,275]],{grip:.58,glide:11});
add('厨房地震','锅一直在动，找准倾斜方向',20,'t','acuoy',[],[['L',-61,3.72,.73,284],['D',49,3.79,.25,288]],{drift:.96,glide:13});
add('高空飞蛋','颠到对面，别沿着锅边停',21,'x','akcey',[[0,4,321,-21]],[['L',41,3.37,.6,279]],{glide:10,fire:1.2});
add('火上加油','先躲铲子，等培根口有空再颠',22,'m','aeuyk',[[0,-56,324],[0,56,324]],[['R',96,4,.33,273],['L',-100,4.33,1.39,292]],{glide:8,grip:.84});
add('今天不加蛋','六枚葱圈，晨间最后一次大逃亡',25,'c','aeyuwb',[[0,0,332]],[['L',-76,3.77,.58,290],['R',68,3.53,1.77,284]],{glide:15,drift:.55,fire:1.2});
root.YolkLevels={chapters,levels};
})(globalThis);
