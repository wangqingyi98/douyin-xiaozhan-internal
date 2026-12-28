/* The dew stations are ordered from the cuff to the wrist, left to right.
   A pair such as LC means "start at L, then slide to C without lifting".
   Digits select sip lengths, followed by l/r palm, p/q paw, x pincer or
   f/g decoy palm. The final sign is the direction of the fan. */
(function(root){
'use strict';
const chapters=[
 ['晚安，借一口','按住亮起的露珠，变绿就松手起飞。'],
 ['顺路再尝尝','看见箭头，按住滑到下一颗露珠。'],
 ['风扇开了','风会吹偏起飞方向，肚子越圆越要早松手。'],
 ['猫也没睡','猫爪会试探。看露珠的绿光再松手。'],
 ['左右夹击','双掌从两边合拢，喝够就要马上起飞。'],
 ['最后的夜宵','连换几处落脚点，躲过手掌和猫爪。']
].map(([name,hint],i)=>({name,hint,i}));
const stations=['左边','中间','右边'], letters='LCR';
const menu=[
 ['只尝一口','先按住，喝够一口再溜。','C2r'],
 ['左手的小秘密','挪个地方，来两口。','L1l R3r'],
 ['小口慢慢喝','第一个露珠要多喝一会。','R4r C1l'],
 ['别惊醒他','光点换了位置，手掌也换了方向。','C2l L3r C1r'],
 ['夜宵加一份','三颗露珠，有大有小。','L3l C1r R4l'],
 ['多谢款待','肚子越来越重，喝够就松。','R2l C3l L1r C2r'],
 ['沿着袖口','看到箭头，按住从左滑到中间。','LC4r R2l'],
 ['最后两厘米','这次从右边出发。','RC3l CL4r'],
 ['直达对面','沿箭头划到另一边，不必在中间停。','LR4l L2r RC3r'],
 ['往返两趟','一口向左，一口向右。','CL3r CR3l C1r'],
 ['忽大忽小','短的一口，也要看准绿灯。','R1l LC3l R2r CL4r'],
 ['枕边绕一圈','最后一口要横跨两边。','LC3r CR4l RC3r LR4l'],
 ['风从哪边来','风扇会把你吹向右边。','L2r+ C4l+ R2r+'],
 ['逆着风飞','逆风滑动要花更长时间。','CR3r- L2l- RL4l+'],
 ['忽左忽右','风向会随位置改变。','R3r- CL4l+ LC3l+ C1r-'],
 ['再蹭一点风','顶着风横滑，尽快跟上箭头。','LR3l- RL4r+ C2l+'],
 ['扇叶打个转','顺风飘到下一颗，别贪杯。','RC3r- R1r- CL4l+ CR2r+'],
 ['窗台上的风','越喝越沉。亮绿就飞，不要等风停。','C1l+ LC3r- RC4r+ LR3l- L2l+'],
 ['小猫醒了','毛茸茸的大爪子来了。','C3q L2p R4q'],
 ['假装没看见','第一次影子会缩回去，露珠变绿再飞。','L4f C2p R4g'],
 ['肉垫轻一点','猫从左右两边伸爪。','R1q CL4p R2p LC3q'],
 ['猫爪也会扑空','短的一口快松开。假动作要等绿光。','C4f RL3q L1p C3g'],
 ['借个顺风','这只猫会躲在风扇后面。','LC3p+ C4g- R2q+ CR3p-'],
 ['第二只爪子','看清哪颗露珠正在亮。','R4f+ CL3q+ RC3p- L2q C4g-'],
 ['两只手都来了','双手一起拍，喝够立刻飞。','C3x L1r R3x'],
 ['从指缝溜走','手掌合得很快，起飞别犹豫。','RC3x C2l L3x+ C2x-'],
 ['夹缝里的甜','听见风声也别松，等绿光。','R3x- LC3p+ C1l- RL4x+'],
 ['手忙脚乱','先骗过一只手，再骗过一双手。','C4g L1x RC3f R2x LR4x'],
 ['礼貌地拒绝','越靠后，躲开双掌的时间越短。','L3r- CL3x+ R4f+ RC3p C1x-'],
 ['夜间杂技','横滑穿过两只手，喝够就飞。','LC4x- C1x+ RL3x- L2q+ CR3x-'],
 ['就借一小会','先等试探的手缩回去。','R4g- L2x CL4p+ R3q-'],
 ['风里来客','带着越来越圆的肚子顶风飞。','CL3x+ R1l RC3q- L2x- CR4g+'],
 ['打个招呼','露珠够甜，猫爪够软，松手要快。','L4f RC3p C2x+ LR4q- R1x'],
 ['不是说好一口','左右都要喝，顺序也别忘了。','R2r- LC3x+ R4g+ CL3p- C1x+ LR4x-'],
 ['天快亮了','手掌、猫爪、风扇交替出现。','C4f+ R1x LC3q- L2p+ RC3x+ RL4g-'],
 ['谢谢，不续杯了','最后六口，喝饱后鞠个躬再走。','LC4p- R2x+ C4g- RL4q+ CR3x- C1x+']
];
const levels=menu.map(([name,hint,seq],i)=>{
 const chapter=Math.floor(i/6),id=i+1;
 const parsed=seq.split(' ').map((part,k)=>{
  const [,a,b,d,g,f]=/^([LCR])([LCR]?)([1-4])([lrpqxfg])([+-]?)$/.exec(part);
  const from=letters.indexOf(a),to=b?letters.indexOf(b):from;
  const wind=f==='+'?1:f==='-'?-1:0;
  const paw=g==='p'||g==='q',duo=g==='x',fake=g==='f'||g==='g';
  const side=g==='l'||g==='p'||g==='f'?-1:1;
  const need=[0,.52,.79,1.02,1.31][+d]+(id===1?.16:0);
  const windowTime=[.67,.57,.51,.47,.43,.389][chapter]-.017*(i%3)-(duo?.033:0);
  const slide=to===from?0:.136+.077*Math.abs(to-from)-.038*Math.sign(to-from)*wind;
  const reaction=b?.46-.02*chapter:0;
  const hand=duo?'双掌':paw?'猫爪':fake?'试探':'手掌';
  return {from,to,wind,paw,duo,fake,side,slide,need,windowTime,reaction,hand,
   at:need*.384,index:k,full:part};
 });
 return {id,name,hint,chapter,steps:parsed,total:parsed.length};
});
root.SipBook={chapters,stations,levels};
})(globalThis);
