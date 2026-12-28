/* Hand-authored broths, cooling routes, crossings, boil patterns and utensil sequences.
   Coordinates are in 356 table units, with the origin at the centre of the pan. */
(function(root){
'use strict';
const chapters=[
 ['虾滑入锅','靠近冻豆腐，蓝圈转满就降温。'],
 ['麻辣沸点','看红圈预警，避开翻涌的滚油。'],
 ['鸳鸯过桥','从缺口换锅。白汤升温慢，水流反着转。'],
 ['筷下留虾','筷尖会追你，红圈锁定后往外滑。'],
 ['冰火接力','按数字顺序降温。先认准亮着的那块。'],
 ['漏勺来了','躲开漏勺，最后一块降温后还要逃过一捞。']
].map(([name,hint])=>({name,hint}));
const anchors={
 a:[-94,-91],b:[1,-126],c:[94,-91],d:[-126,-4],e:[-60,-40],f:[60,-40],
 g:[126,-4],h:[-102,78],i:[0,117],j:[102,78],k:[-62,54],l:[64,56],m:[0,0]
};
const bridges={mid:[0],top:[-65],low:[65],both:[-71,71]};
const levels=[];
// A cube letter is a seat. Later seats surface as earlier cubes dissolve.
// f = a feint, x = a committed chopstick pinch, o = a lifting strainer.
function dish(name,hint,route,start,heat,spin,extra={}){
 const id=levels.length+1,chapter=Math.floor((id-1)/6);
 const L={id,chapter,name,hint,route,start,heat,spin,visible:3,charge:.82,
  bubbles:'',wave:0,reach:.36,ordered:false,drift:4,gate:'',pat:'',gap:3.6,grace:1.1,
  final:chapter===5,...extra};
 if(!route.length||[...route,start,...L.bubbles].some(k=>!anchors[k]))throw Error('Bad route '+id);
 L.gates=bridges[L.gate]||[];L.total=route.length;
 levels.push(Object.freeze(L))
}
// 1–6. Move, rest, read the ring and learn where another cube enters.
dish('火锅里别装熟','拖虾滑，贴住两块冻豆腐','ac','i',7,.08,{drift:2,charge:.72});
dish('来回冰一下','贴住豆腐，等蓝圈转满','dj','c',8,.17,{drift:7});
dish('三口冰镇','任选顺序，靠近三块豆腐','bgh','m',9,-.24);
dish('豆腐会漂','跟住正在漂动的冻豆腐','hcg','a',9,.28,{drift:14,wave:1});
dish('一块接一块','豆腐化掉后，新的会冒上来','ehcj','g',9.8,-.3,{visible:2,drift:9});
dish('翻滚的红汤','借回流穿过四块冻豆腐','adgj','i',10,.47,{wave:2,drift:12});
// 7–12. Pulsing heat pockets and nonuniform currents.
dish('滚油冒泡','绕开沸腾的红圈','cgah','i',10,.12,{bubbles:'m',visible:2});
dish('小火快跑','小火山快喷时，先绕开','hdjb','f',10.4,-.32,{bubbles:'ek',wave:1});
dish('辣浪来回','留意回头浪，别被冲进滚油','bjhcg','m',10.5,.25,{bubbles:'fl',wave:3});
dish('大火收汁','等油花散开，抄近路降温','cjak','d',11,-.34,{bubbles:'mf',drift:14,charge:1});
dish('豆腐接龙','看新豆腐从哪边冒出来','fhdaj','j',10.6,.42,{visible:2,bubbles:'bc',wave:2});
dish('麻辣漩涡','看准空档穿过三处沸点','abjgh','m',11.8,-.53,{bubbles:'efk',drift:13,wave:1});
// 13–18. The curved divider collides with the player except at the marked cuts.
dish('鸳鸯开锅','从中间的缺口游到白汤','acg','h',9.6,.31,{gate:'mid',drift:3});
dish('从上面走','从上边的缺口换锅','dcjh','a',10,.32,{gate:'top',visible:2});
dish('小桥在下','先找下边的缺口，白汤升温慢','hgfk','d',10.8,-.31,{gate:'low',bubbles:'e'});
dish('双桥会','上下两个缺口，挑近的走','acjgk','h',11,-.45,{gate:'both',drift:10,wave:1});
dish('海底热浪','避开红圈，别被回流推走','kgahc','j',11.7,.42,{gate:'mid',bubbles:'ej',visible:2,wave:3});
dish('白汤也会烫','白汤降速，红汤穿桥','ajgchd','k',12.2,-.47,{gate:'both',bubbles:'ef',drift:11,wave:2});
// 19–24. An incoming pair follows briefly, then commits to the marked patch.
dish('试试熟没熟','红圈一停，马上游出去','dgac','i',9.4,.18,{pat:'x',gap:4.4,grace:1.05});
dish('虚晃一筷','虚线是假动作，实线才会夹','bjhdg','c',10.5,-.23,{pat:'fx',gap:3.1,grace:.65});
dish('别等夹紧','锁定之后，再从侧面溜走','hjcad','e',10.7,.39,{pat:'xx',gap:3.05,drift:10,wave:1});
dish('隔锅偷夹','筷子会越过隔板，走桥换边','dgjac','h',10,.25,{gate:'mid',pat:'xfx',gap:3.25});
dish('油上加筷','躲筷尖时绕开红油沸点','ahbcjg','m',11.3,-.39,{pat:'fx',gap:2.85,bubbles:'fl',wave:2});
dish('两双筷子','两边轮着夹你，别停在原地','achjgd','k',11.4,.4,{pat:'xxf',gap:2.72,gate:'both',bubbles:'e',drift:12});
// 25–30. Ordered targets create a different route-planning problem.
dish('按号降温','先贴 1 号，再找亮起的下一块','adgj','i',9,.21,{ordered:true});
dish('冰火之字路','按数字走，别撞上辣油','hgcda','k',10.2,-.34,{ordered:true,bubbles:'m',drift:8});
dish('上桥下桥','换锅时从最近的缺口钻过','acjhd','k',10,.32,{ordered:true,gate:'both',wave:1});
dish('借我一块冰','筷子锁定，先躲开再回去','jakgb','e',10.8,-.3,{ordered:true,pat:'xfx',gap:3.42});
dish('绕个回字','找上方缺口，按顺序走完两锅','dacjgh','k',10.7,.34,{ordered:true,gate:'top',bubbles:'ef',wave:1});
dish('大厨催单','一边认数字，一边防真夹','agdhjc','k',10.9,-.38,{ordered:true,gate:'both',pat:'fxx',gap:3.35,bubbles:'l'});
// 31–36. A final lift is always telegraphed after the last cube.
dish('漏勺探底','吸完冷气，再躲开最后一捞','acj','h',9,.22,{pat:'o',gap:5,grace:.64});
dish('大圈别停','漏勺落下前，离开大圈','agdhc','j',10.2,-.26,{pat:'o',gap:3.75,wave:3,bubbles:'m'});
dish('先夹再捞','小圈是筷子，大圈是漏勺','jacdh','g',10.6,.39,{pat:'xo',gap:3.46,drift:13});
dish('鸳鸯大捞','借白汤绕开漏勺，从桥下过','cjhadg','k',10.7,-.33,{gate:'low',pat:'ofo',gap:3.36,bubbles:'e'});
dish('有序逃离','按号降温，躲过假夹与真捞','dachjg','k',10.3,.38,{gate:'both',pat:'fox',gap:3.34,ordered:true,wave:2});
dish('压锅的虾滑','六次接力，最后一捞先离开红圈','aghdcj','k',10.9,-.43,{gate:'both',pat:'xofxo',gap:3.03,ordered:true,bubbles:'ef',wave:1,drift:8});
root.HotpotDishes={levels,chapters,anchors}
})(globalThis);
