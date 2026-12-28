(function(root){
'use strict';
const chapters=[
 ['抓紧啦','按住蓄力。指针进绿区就松手，毛衣会伸出袖口抓住下一处。'],
 ['掉色红袜','红袜子碰不得。轨迹变红时继续按，等下一次绿灯。'],
 ['泡沫派对','泡沫会挡住凸条，亮绿的提示灯仍然看得见。'],
 ['突然反转','听见两声短响，滚筒就要反转。看准绿灯再松手。'],
 ['极速脱水','甩干时滚筒加速，最后抓住牛仔裤腰上的铜扣。'],
 ['救救毛衣','红袜、泡沫和反转轮流来。抓好裤腰带，冲出滚筒！']
].map(([name,tip])=>({name,tip}));
const levels=[];
// Each digit is an authored route instruction, not a random difficulty seed.
// 1/2/3 move that many drum bars forward.  A/B move one/two bars back.
function level(name,hint,seconds,rails,route,speed,extras={}){
 const id=levels.length+1,chapter=Math.floor((id-1)/6);
 const steps=Array.from(route,x=>x==='A'?-1:x==='B'?-2:Number(x));
 levels.push({id,chapter,name,hint,seconds,rails,steps,speed,
  period:1.92-.0145*id,half:Math.max(.119,.201-.0023*id),start:-1.96+Math.sin(id*2.88)*.41,
  water:98,foam:.15,socks:0,turn:0,pulse:.08,belt:chapter>=4,current:0,...extras});
}
level('别开机呀','按住蓄力，指针进绿区就松手',14,4,'11',.69,{start:-1.98,period:2.25,half:.237});
level('挂稳一点','松手后等袖口抓稳，再按住',15,4,'111',.91,{period:2.12});
level('跨过一格','看准亮绿的凸条，跨过中间',16,5,'121',.96,{start:-1.37});
level('反手一抓','目标换边了，别急着松手',16,4,'1A21',-1.05);
level('长袖子','目标越远，袖子要拉得越长',17,6,'1321',1.11,{water:78,pulse:.31});
level('顺水推舟','水流加快，亮绿就跳',18,5,'12A12',1.15,{current:.39,pulse:.43,water:69});
level('谁的红袜','轨迹变红会染色，等下一次绿灯',19,4,'111',.83,{socks:1});
level('差点撞上','继续按住，等袜子游过去',20,5,'1121',1.05,{socks:1,water:77});
level('擦肩而过','短跳绕边，长跳穿过滚筒',20,6,'1131',1.2,{socks:1,pulse:.38});
level('红色旋风','注意逆着水流漂来的袜子',21,5,'12A21',-1.09,{socks:1,current:-.69});
level('找一双','两只袜子会交叉，轨迹变绿再跳',23,5,'211A',1.15,{socks:2,water:71});
level('别染成粉色','三次失手，毛衣就泡坏了',24,6,'12131',1.3,{socks:2,pulse:.29,current:.4});
level('泡泡浴','泡沫盖住凸条时看亮灯',19,4,'121A',1.14,{water:46,foam:.71});
level('水涨起来了','水位变高，泡泡会把目标遮住',20,6,'12112',1.18,{water:19,foam:.86,current:.58});
level('小小暗流','留心泡沫后面的红袜',21,5,'A212',-1.21,{water:35,foam:.74,socks:1,pulse:.51});
level('白浪翻滚','水面在晃，袖口要抓准',23,6,'13121',1.37,{water:24,foam:1,socks:1,current:.87});
level('水下接力','水下也能跳，看清绿灯就松手',23,5,'12A12',1.43,{water:12,foam:.93,socks:1,pulse:.51,current:-.48});
level('泡沫躲猫猫','两只红袜躲在泡泡里',25,6,'12121',-1.37,{water:26,foam:1,socks:2,pulse:.46});
level('电机换向','听到两声短响，滚筒要反转了',19,4,'112A',1.38,{turn:3.5});
level('反向弯道','抓住凸条，等亮绿再放手',20,5,'1A21B',1.58,{turn:2.74,water:59});
level('换个方向','逆着滚筒飞也能抓住',21,5,'21A21',-1.66,{turn:2.21,socks:1});
level('先慢后快','滚筒减速时，红袜还会漂',23,6,'12A21',1.79,{turn:2.69,socks:1,foam:.62,water:62});
level('来个回马枪','小心快要折回的红袜',23,6,'31A12',1.92,{turn:1.99,socks:2,pulse:.37});
level('忽左忽右','连续换向，看准袖口落点',25,5,'12A21B',-1.87,{turn:2.17,socks:2,foam:.63,water:41});
level('抓住裤腰带','最后一跳，抓住发亮的铜扣',20,5,'1121',1.98,{water:115,period:1.76});
level('快到起飞','裤腰带会随滚筒摆动',21,6,'12311',-2.15,{water:123,pulse:.26});
level('甩干模式','甩干很快，按稳再跳',22,6,'1A213',2.28,{water:115,socks:1,current:.9});
level('金色搭扣','铜扣亮绿，就是脱身的机会',23,5,'1212A1',2.42,{water:99,socks:1,pulse:.28});
level('衣角飞起来了','水还没干，先避开红袜',25,6,'2A1211',-2.45,{water:75,socks:2,foam:.47,current:.73});
level('急刹车','听见提示就准备转身',26,6,'1312A1',2.68,{water:107,socks:2,turn:3.11});
level('最后一桶','泡沫和裤腰带一起来了',23,6,'12A21',1.86,{socks:2,water:17,foam:.93,turn:3.15});
level('救命浪花','当心迎面漂来的那只红袜',25,5,'1B121A',-1.91,{socks:2,water:38,foam:.71,turn:2.42,current:-.94});
level('反复横跳','反转后还要连跳两格',26,6,'31A212',2.38,{socks:2,turn:2.17,water:66,foam:.65,pulse:.41});
level('洗衣大作战','把握短暂的绿灯，先避开袜子',27,5,'12AB112',2.41,{socks:2,turn:2.48,water:39,foam:.88,current:.64});
level('还有一只','三只红袜，耐心等安全轨迹',30,6,'112A21',-2.67,{socks:3,water:83,turn:3.55,pulse:.27});
level('终于能晒了','最后八跳，抓住铜扣就能晒太阳',32,6,'11213A21',2.72,{socks:2,turn:2.16,water:36,foam:.92,current:1,pulse:.55});
root.SpinLevels={levels,chapters};
})(globalThis);
