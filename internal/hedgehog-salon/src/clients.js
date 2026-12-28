/* Six collections and thirty-six individual appointments.
   l/r = soft left/right wave, L/R = tight curl, | = brush upright.
   A triplet of clips is ordered left, crest, right. Dots mean bare fur. */
(function(root){
'use strict';
const chapters=[
 ['第一次烫发','按住头顶的一撮刺，沿箭头拖动。看到金色提示就松手。'],
 ['分区造型','五撮刺各有方向。向上梳能把卷弯的刺理直。'],
 ['卷度练习','短拖做小弯，拖得更远会卷起来。放手时刺会回弹。'],
 ['喷嚏预警','沿做好的卷发刷一遍定型喷雾。没定型的卷遇到喷嚏会竖起来。'],
 ['戴上发饰','看清照片上的发饰，把它拖到左耳、头顶或右耳。'],
 ['星光造型','分区卷发、及时定型，再把两个发饰放到照片上相同的位置。']
].map(([name,hint])=>({name,hint}));
const accessories=['红蝴蝶结','雏菊','金星','樱桃','薄荷结','粉花','蝴蝶','小皇冠','弯月'];
const slots=[{x:-102,y:-61,name:'左耳'},{x:0,y:-78,name:'头顶'},{x:102,y:-61,name:'右耳'}];
const bends={l:-.52,r:.52,L:-1,R:1,'|':0};
const clients=[];
function book(name,title,coat,pattern,lengths,opts={}){
 const id=clients.length+1,chapter=(id-1)/6|0;
 if(pattern.length!==lengths.length||![3,5,7].includes(pattern.length)||[...pattern].some(x=>bends[x]==null))throw Error('Invalid cut '+name);
 const L={id,chapter,name,title,coat,pattern,lengths,initial:'|'.repeat(pattern.length),gust:0,clips:'...',accent:id%6,...opts};
 if(L.initial.length!==pattern.length)throw Error('Bad fringe '+id);
 L.target=[...pattern].map(k=>bends[k]);L.start=[...L.initial].map(k=>bends[k]);
 L.pins=[...L.clips].map(k=>k==='.'?-1:Number(k));
 const picks=[...new Set(L.pins.filter(n=>n>=0))];
 for(let j=0;picks.length<3;j++){const n=(id*7+j*5)%9;if(!picks.includes(n))picks.push(n)}
 L.tray=[0,1,2].map(n=>picks[(id+n)%3]);L.fixed=!!L.gust;L.dress=L.clips!=='...';
 clients.push(Object.freeze(L))
}
// A wider part and a short forelock give the first six customers quite
// different silhouettes even before tight rolls or accessories are introduced.
book('栗子','两边翘翘',0,'l|r','343');
book('奶糖','向右看齐',1,'rrr','432');
book('芝麻','左边的风',2,'lll','234');
book('桃酥','小小浪花',0,'lrl','453');
book('云朵','反手小卷',1,'rlr','344',{initial:'l|l'});
book('松露','留撮呆毛',2,'r|l','363',{initial:'lll'});
// Independent side locks, partings and mismatched starting directions.
book('琥珀','海鸥展翅',0,'ll|rr','23532');
book('米糕','斜分刘海',1,'lrrrr','25543',{initial:'||l||'});
book('乌龙','小狮子头',2,'lrlrl','35453');
book('团团','贝壳分线',1,'rr|ll','34443',{initial:'|lr|r'});
book('核桃','散步的风',0,'lllrr','43245',{initial:'r||l|'});
book('墨点','双层波纹',2,'rl|rl','54545',{initial:'llrrr'});
// Changing lengths mean a short side curl and a crest roll require a
// different radius at release. Uppercase requests are full tight curls.
book('可可','左旋蜗牛',0,'L|r','653');
book('泡芙','奶油卷卷',1,'lRR','365');
book('小满','两颗毛球',2,'LrR','646');
book('柚子','小羊刘海',1,'Ll|rR','44344',{initial:'||l||'});
book('焦糖','半边蛋卷',0,'LlrRR','64555');
book('炭烧','海浪拍岸',2,'rLRlr','35543',{initial:'l|l|l'});
// Sneeze clock begins after the first successful curl, not during reading.
book('花生','鼻子痒痒',0,'l|r','454',{gust:10.4});
book('雪球','蓬松雪球',1,'Rlr','653',{gust:9.3});
book('胡椒','一阵花粉',2,'Lr|lR','55655',{gust:8.5});
book('枫糖','午后微风',0,'rRllr','36554',{gust:8.1,initial:'l||r|'});
book('布丁','双卷奶霜',1,'LrRrL','54646',{gust:7.8});
book('月饼','夜风吹过',2,'RllRR','64356',{gust:7.3,initial:'||rll'});
// A second interaction: choose the right clip and place it, as pictured.
book('小莓','丝绒蝴蝶结',0,'lr|rr','34454',{clips:'0..'});
book('铃兰','雏菊晨光',1,'llRrl','34543',{clips:'..1'});
book('星星','亮晶晶',2,'rLLrr','35554',{clips:'.2.',initial:'l|||l'});
book('樱桃','两颗樱桃',0,'RLr|l','56543',{clips:'..3',gust:9.4});
book('抹茶','薄荷奶绿',1,'lRrlL','44354',{clips:'4..',gust:8.6});
book('蔷薇','花园舞会',2,'Lr|Rl','55354',{clips:'..5',gust:8.2,initial:'r|l||'});
// Seven-part finishes with two pins. The two outer tufts always fit a
// narrow phone, including outward gestures on the outermost curl.
book('蝴蝶','蓝蝶双飞',1,'llr|lrr','2346432',{clips:'6.6',gust:10.5});
book('蜂蜜','小小王子',0,'LllRrrR','4536544',{clips:'.72',gust:9.6});
book('晚安','星月相伴',2,'rLr|lRl','3546435',{clips:'8.2',gust:9.1});
book('软糖','樱花游园',1,'lRLrlRr','3653453',{clips:'5.3',gust:8.8,initial:'r|||l|l'});
book('榛果','红毯之夜',0,'LlRRlrL','5445545',{clips:'07.',gust:8.3,initial:'r|ll||r'});
book('银河','星光加冕',2,'LRlRrLR','4646544',{clips:'.78',gust:7.9,initial:'r|l|r|l'});
root.SalonClients={clients,chapters,slots,accessories}
})(globalThis);
