/* Each receipt specifies individual garnish seats, a current profile, which
   ingredients to keep, and a timed script of incoming hands. Coordinates are
   local to the liquid, with the positive y axis toward the customer. */
(function(root){
'use strict';
const chapters=[
 ['一葱不留','按住葱圈往外划，越过碗沿松手。'],
 ['汤面打转','葱圈跟着汤转，筷子夹稳再划。胡萝卜花要留着。'],
 ['又撒一把','厨师会回来撒葱，照着手来的方向往外划，就能赶走他。'],
 ['香菜也挑','看清每单忌口。左手和右手会轮流往面里撒料。'],
 ['左右分碟','葱从左边划出，香菜从右边划出。划错了会掉回碗里。'],
 ['端走我的碗','端住碗边推向另一侧，或上划小盘盖碗。挡完最后一把再上菜。']
].map(([title,detail])=>({title,detail}));
const seats={
 a:[-99,-91],b:[-43,-122],c:[38,-119],d:[112,-79],
 e:[-126,-26],f:[-56,-44],g:[5,-66],h:[68,-33],i:[129,-8],
 j:[-122,46],k:[-64,27],l:[1,1],m:[57,27],n:[119,57],
 o:[-83,97],p:[-24,74],q:[35,86],r:[92,101],s:[-12,132]
};
const orders=[];
function add(name,hint,onion,seconds,swirl,opts={}){
 const id=orders.length+1,chapter=(id-1)/6|0;
 const item={id,chapter,name,hint,onion,seconds,swirl,herb:'',carrot:'',wave:0,tempo:1,avoid:'o',drops:[],split:false,defense:'',...opts};
 const letters=item.onion+item.herb+item.carrot;
 if(new Set(letters).size!==letters.length||[...letters].some(k=>!seats[k]))throw Error('Seat conflict in '+id);
 item.title=chapters[chapter].title;
 item.push=item.defense.includes('p');item.lid=item.defense.includes('l');
 item.drops=item.drops.map(([at,side,type,n,turn=1])=>({at,side,type,n,turn}));
 orders.push(Object.freeze(item))
}
// 1–6. Reading the edge and building a continuous pick-and-flick motion.
add('客人说了不要葱','按住葱圈，划出碗沿再松手','emr',24,.13);
add('清汤也有葱','从近的那边划出去','jhcq',24,-.24);
add('面里藏着呢','清掉全部葱圈，别动胡萝卜','dkps',25,.32,{carrot:'hm'});
add('绕到另一头','夹住转动的葱圈，顺势往外带','aifqo',26,-.44,{carrot:'l'});
add('别碰小花','只要葱圈，留下胡萝卜花','cempn',25,.38,{carrot:'fqr',wave:1});
add('这一碗真绿','快划也能甩出去，记得松手','aehkqs',25,-.52,{carrot:'dr',wave:1});
// 7–12. Different current reversals, small vortices and heavier obstacles.
add('逆时针开转','追着葱圈下筷，别碰小花','cfiop',23,-.82,{carrot:'admr'});
add('又转回去了','汤会回旋，夹稳再划','edkqgn',24,.66,{carrot:'hps',wave:2});
add('一圈接一圈','看准内圈，先挑中间的葱','cgljrm',24,.89,{carrot:'afn',wave:1});
add('大汤勺搅过','涌浪推着葱走，往空处下筷','abdmkoq',25,-.71,{carrot:'girs',wave:3});
add('双涡清汤','两股水流方向相反','ceifnps',24,.94,{carrot:'bglq',wave:4});
add('贴边快转','先夹贴边的大圈，留小花','acdfhilq',25,-1.14,{carrot:'epnr',wave:2,tempo:1.35});
// 13–18. Chef cycles. Fields are the arrival time, hand side, herb type,
// quantity and optional animation speed. An early clear calls the cook sooner.
add('还要撒葱','厨师来了，朝他来的方向划走','emn',24,.34,{drops:[[3,1,'o',3]]});
add('左手偷撒','朝左划走左手，别让他撒葱','bhkq',23,-.41,{carrot:'e',drops:[[2.3,-1,'o',3]]});
add('刚说完就撒','清完要等一等，厨师会再来','dgjos',26,.58,{carrot:'eq',wave:2,drops:[[2.2,1,'o',2],[6.8,1,'o',3]]});
add('一左一右','左右轮着来，手指往碗外推','bimp',25,.65,{carrot:'akr',wave:1,drops:[[1.8,-1,'o',3],[5.9,1,'o',3]]});
add('师傅手真快','先赶走厨师再慢慢夹','adhks',25,-.76,{carrot:'fqr',wave:3,drops:[[1.6,1,'o',3,1.25],[4.9,-1,'o',3,1.28]]});
add('加量不加价','数好三次加料，别漏掉最后一把','fgjpr',28,.84,{carrot:'ci',wave:4,drops:[[1.7,-1,'o',2],[5,1,'o',3],[8,-1,'o',3,1.32]]});
// 19–24. Read the order: o = spring onion, h = cilantro, oh = both.
add('也不要香菜','夹走香菜叶，葱圈留下','cgk',24,-.34,{herb:'eimr',avoid:'h',drops:[[3.5,-1,'h',3]]});
add('葱花可以留','只挑香菜，别夹葱花','afqs',24,.58,{herb:'djmh',avoid:'h',carrot:'l',wave:1,drops:[[2.4,1,'h',2],[6.3,-1,'h',2]]});
add('两样都不要','葱和香菜都挑走','dmq',27,.51,{herb:'egr',avoid:'oh',carrot:'ik',drops:[[2.8,-1,'h',3],[6.6,1,'o',2]]});
add('留点香菜','这单只去葱，香菜要留着','bgiop',24,-.71,{herb:'ahjr',avoid:'o',carrot:'m',wave:3,drops:[[2.1,1,'o',3],[5.9,-1,'o',2]]});
add('香菜接力','两只手轮流撒，夹走两种绿叶','cjk',26,.79,{herb:'eno',avoid:'oh',carrot:'fq',wave:2,drops:[[1.9,-1,'h',2],[4.8,1,'h',2],[7.6,-1,'h',2]]});
add('招牌双拼','两样都挑干净，小花留给客人','agim',27,-.86,{herb:'djp',avoid:'oh',carrot:'els',wave:4,drops:[[1.3,1,'o',2],[4.7,-1,'h',3],[7.4,1,'o',2,1.3]]});
// 25–30. Different outgoing edges. The direction check uses the gesture,
// so a piece on the far side can still be flicked to its own plate.
function sort(name,onion,herb,time,spin,opts={}){
 add(name,'葱圈往左划，香菜往右划',onion,time,spin,{herb,avoid:'oh',split:true,...opts})
}
sort('请分两个碟','ekp','dim',29,.26,{carrot:'r'});
sort('碟别放反','dgo','acf',28,-.42,{carrot:'in',wave:1});
sort('手忙筷乱','ajql','gns',29,.61,{carrot:'em',wave:2,drops:[[3.5,1,'o',2]]});
sort('换手加料','eirs','fko',31,-.69,{carrot:'bh',wave:3,drops:[[2,-1,'o',2],[5.7,1,'h',2]]});
sort('先左后右','bgkn','afms',31,.77,{carrot:'ijq',wave:4,drops:[[1.8,1,'h',3],[5.1,-1,'o',2,1.2]]});
sort('两碟爆满','afik','cgmr',32,-.86,{carrot:'eoq',wave:2,drops:[[1.2,-1,'h',2],[4.5,1,'o',2],[7.9,-1,'o',2,1.28]]});
// 31–36. Protect the whole bowl. Heavy pours cannot be swatted away.
function rush(name,hint,onion,herb,time,spin,defense,drops,opts={}){
 add(name,hint,onion,time,spin,{herb,avoid:'oh',defense,drops,...opts})
}
rush('端走就是了','抓碗沿，往厨师的反方向推','diq','e',27,.43,'p',[[2.2,1,'o',5]]);
rush('再往右推','厨师从左来，抓住碗沿往右推','eko','gn',29,-.59,'p',[[1.9,-1,'h',4],[6.1,1,'o',4]],{wave:2,carrot:'i'});
rush('拿小盘盖上','等手伸来，上划小盘盖住面','hr','efn',29,.56,'l',[[2.1,1,'o',5],[6.7,-1,'h',4]],{carrot:'qs'});
rush('这个盖得住','两只手一起撒，快上划小盘','agh','op',30,-.6,'l',[[2.5,-1,'h',3],[2.8,1,'o',3],[7.3,1,'h',4]],{wave:3,carrot:'ir'});
rush('推一把盖一下','推碗躲单手，上划小盘挡双手','ajm','dns',32,.66,'pl',[[1.8,1,'o',4],[4.9,-1,'h',3],[5.1,1,'o',3],[8.5,-1,'h',4]],{wave:4,carrot:'f'});
rush('拜托别撒了','葱左香菜右，推碗或上划小盘','dhp','ekn',36,-.78,'pl',[[1.5,-1,'h',4],[4.8,1,'o',3],[5,-1,'h',3],[7.8,1,'o',4,1.18],[11.3,-1,'h',3],[11.6,1,'o',3]],{wave:2,carrot:'bqm',split:true});
root.NoodleOrders={orders,chapters,seats};
})(globalThis);
