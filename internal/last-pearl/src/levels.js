/* Angles increase clockwise. All authored courses use the same 180-unit glass. */
(function(root){
'use strict';
const chapters=[
 ['第一口','吸管一靠近，就往侧面闪。'],
 ['借冰藏身','把方冰隔在中间，堵住吸管口。'],
 ['谁在摇杯','跟着水流拐弯，避开回来的浪。'],
 ['双管夹击','看准哪根先吸，从另一头溜走。'],
 ['杯底失衡','杯子要歪了，提前往高处游。'],
 ['拔管直喝','吸管拔走后，躲开亮起的杯沿。']
].map(([name,description])=>({name,description}));
// x, y, half-side, angle. Distinct gaps, masses and lines of sight around the player.
const beds={
 gate:[[-97,-4,35,.37],[103,31,30,-.5],[-64,-109,29,-.27]],
 coast:[[-108,44,31,.16],[77,-25,33,-.39],[-57,-77,31,.35]],
 hook:[[-95,3,32,.37],[96,72,30,.27],[87,-49,33,-.49]],
 bridge:[[-107,-50,29,-.19],[-24,5,35,.25],[102,12,37,-.56]],
 raft:[[-105,55,32,.37],[107,40,34,-.58],[-16,-6,37,.24],[-75,-99,29,.16]],
 loose:[[-118,4,31,-.27],[115,7,29,.22],[-51,-92,32,.64],[83,89,29,-.62]],
 creek:[[-88,80,32,.34],[88,75,31,-.35],[-95,-44,33,-.36],[86,-52,31,.29]],
 bar:[[-98,8,32,.32],[-9,13,35,-.19],[86,17,34,.27],[85,-93,27,-.44]],
 eye:[[-92,68,32,.17],[84,79,31,.28],[2,-1,30,-.43],[-98,-34,32,.48],[107,-46,29,.2]],
 pair:[[-113,24,33,-.58],[103,34,33,.39],[0,-15,29,-.12]],
 cape:[[-89,77,31,.22],[103,66,32,-.41],[-94,-9,30,-.51],[62,-5,31,.23]],
 isle:[[-100,31,33,-.47],[98,39,33,.24],[-7,3,34,.23],[6,-103,27,-.48]],
 bay:[[-92,73,32,.3],[90,80,31,-.43],[-115,-28,29,-.32],[104,-19,30,.42],[3,4,32,.34]],
 arch:[[-117,-27,30,.23],[0,-8,37,.18],[110,-4,33,-.49]]
};
// Each route changes how the moving tip seeks the player, not just its speed.
// Name, hint, duration, ice bed, route, sip period, tracking speed, optional modifiers.
const levels=[];
function cup(name,hint,duration,bed,route,period,speed,extras={}){
 const id=levels.length+1,chapter=Math.floor((id-1)/6);
 levels.push({id,chapter,name,hint,duration,bed,route,period,speed,layout:beds[bed],
  suction:1,thirst:.54,shake:0,tilt:0,duo:'',drink:0,withdraw:1,spin:0,offset:0,
  ...extras});
}
cup('别吸我呀','拖着珍珠跑，别贴着管口',9,'gate','follow',3.25,104,{suction:.78,thirst:.49});
cup('绕个弯','横着躲，别顺着吸管逃',10,'coast','hook',3.05,117,{suction:.83});
cup('等它换气','趁吸力变弱钻过空隙',10,'hook','follow',2.7,122,{suction:1.08,thirst:.42});
cup('吸管扫过来','吸管走弧线，往反方向绕',11,'bridge','arc',3.3,132,{spin:.38});
cup('回马枪','当心吸管回头，再闪一次',11,'gate','zig',2.55,138,{offset:.22});
cup('一大口','长吸开始前就要动起来',12,'loose','follow',3.45,139,{thirst:.69,suction:1.08});
cup('挡箭冰','让大冰块挡住管口',11,'bridge','follow',3.2,140,{thirst:.63,suction:1.15});
cup('浮冰筏','推着方冰一起走',12,'raft','hook',3.1,148,{suction:1.1});
cup('沿岸漂移','绕过两侧的浮冰，别挤在杯壁',12,'loose','coast',2.9,149,{spin:.5});
cup('一线生机','冰缝太窄，就从旁边绕',13,'creek','lead',3.1,153,{suction:1.14});
cup('拆冰墙','慢推冰角，给自己开条路',13,'bar','zig',2.8,158,{thirst:.61});
cup('碎冰满杯','趁冰堵住吸管，赶快换位置',14,'eye','arc',2.8,166,{suction:1.21,spin:-.47});
cup('左右晃晃','跟着浪头，往旁边闪',12,'gate','follow',3.15,147,{shake:1});
cup('打个旋儿','沿着漩涡转，少走直线',13,'raft','arc',3,154,{shake:2,spin:.86});
cup('风向变了','水流会掉头，留出回旋余地',13,'hook','zig',2.9,164,{shake:3});
cup('浪过冰桥','趁涌浪推开冰块，穿过中央',14,'bar','lead',2.95,165,{shake:4,thirst:.57});
cup('反着搅','绕开冰块，小心第二股浪',14,'creek','hook',2.8,171,{shake:2,spin:-1.04,suction:1.14});
cup('摇匀再喝','摇杯时小心冰，停下来防吸管',15,'eye','coast',2.64,178,{shake:5,thirst:.59,suction:1.18});
cup('来分一口','两根吸管会轮流吸',13,'pair','follow',3.3,133,{duo:'relay',thirst:.43,suction:.94});
cup('双人舞','先避开靠近你的那根',14,'cape','arc',3.25,143,{duo:'tango',spin:.42});
cup('十字交叉','两根吸管交叉时从侧边跑',15,'isle','zig',3.1,148,{duo:'cross',thirst:.53});
cup('一快一慢','快管停下，还有慢管在吸',15,'pair','hook',2.87,154,{duo:'drift',shake:1});
cup('守株待兔','一根守在外围，另一根会追你',16,'bay','coast',2.87,161,{duo:'sentry',suction:1.16});
cup('干杯','两根一起吸，先找冰掩护',16,'isle','lead',3.03,155,{duo:'sync',shake:3,thirst:.57});
cup('杯子歪了','看倾斜方向，提前往高处游',14,'bridge','follow',3,155,{tilt:1,thirst:.58});
cup('杯底绕圈','低处在变，沿着杯底横移',15,'gate','coast',3,167,{tilt:2,spin:.48});
cup('逆流而上','别让浪把你送到吸管边',15,'loose','zig',2.91,174,{tilt:3,shake:4});
cup('一边倒','杯底一倾斜，朝斜上方躲',16,'eye','arc',3.15,181,{tilt:4,suction:1.23,thirst:.61});
cup('冰山滑下来','避开滑来的冰和另一根吸管',17,'bay','hook',3.05,149,{tilt:1,duo:'relay',shake:1});
cup('天旋地转','绕开吸管，跟着斜面转弯',18,'isle','lead',2.86,156,{tilt:2,duo:'drift',spin:-.78});
cup('拔管了','吸管拔走后，远离发亮的杯沿',15,'gate','follow',2.9,165,{drink:1,withdraw:.46});
cup('换个方向喝','亮边会换位置，提前回到杯心',16,'loose','lead',2.83,167,{drink:2,withdraw:.41,shake:1});
cup('杯沿追来啦','亮边会追你，别贴边不动',17,'creek','arc',2.76,181,{drink:3,withdraw:.4,spin:.6});
cup('倒着也能喝','杯子一歪就往另一边躲',18,'bar','zig',2.95,172,{tilt:3,drink:4,withdraw:.43,shake:3});
cup('你一口我一口','两根吸管拔起后，留意两侧',20,'bay','hook',2.89,173,{duo:'tango',drink:5,withdraw:.49,shake:2});
cup('最后一滴','先躲双管，再逃出大口吞咽',22,'isle','lead',2.84,158,{duo:'cross',drink:6,withdraw:.47,shake:4,tilt:2,suction:1.02,thirst:.51});
root.PearlLevels={chapters,levels};
})(globalThis);
