export const art={"lake":"detail/assets/lake.jpg","luna":"detail/assets/luna.png","seasons":"detail/assets/seasons.jpg"};
export const sounds={"air0":"detail/assets/air0.mp3","air1":"detail/assets/air1.mp3","air2":"detail/assets/air2.mp3","air3":"detail/assets/air3.mp3","beat3":"detail/assets/beat3.mp3","beat4":"detail/assets/beat4.mp3","beat5":"detail/assets/beat5.mp3","beat6":"detail/assets/beat6.mp3","beat7":"detail/assets/beat7.mp3","begin":"detail/assets/begin.mp3","done":"detail/assets/done.mp3","ink0":"detail/assets/ink0.mp3","ink1":"detail/assets/ink1.mp3","ink2":"detail/assets/ink2.mp3","tap":"detail/assets/tap.mp3","tool0":"detail/assets/tool0.mp3","tool1":"detail/assets/tool1.mp3","tool2":"detail/assets/tool2.mp3","touch0":"detail/assets/touch0.mp3","touch1":"detail/assets/touch1.mp3","touch2":"detail/assets/touch2.mp3","touch3":"detail/assets/touch3.mp3","win":"detail/assets/win.mp3"};
export function create(host){
const root={};const {canvas,ctx,W,H,dpr,images}=host;
(function(root){
'use strict';
const {sin,cos,PI,hypot}=Math,TAU=2*PI;
const chapters=[
 ['一叶扁舟','沿着缺口填泥、来回磨平，最后描上一层金。','#d3a355'],
 ['长街灯火','一道缝分成几笔。可以松手，也可以从任一头接着补。','#cf7b60'],
 ['松间有风','月面会随风慢转，按下就会慢下来。','#509782'],
 ['海上生花','顺着弯曲的海浪描金，转弯时慢一点。','#4e95ba'],
 ['雪落长桥','先擦开裂口上的霜，再用瓷泥修补。','#81aac7'],
 ['月宫来信','试试把金线换成别的颜色，给喜欢的人留一张明信片。','#bb6677']
].map(([name,help,color])=>({name,help,color}));
const levels=[];
// Original centre lines in a 300 by 300 porcelain disc. An array of strokes
// is useful for branching paths, closed medallions and tiny finishing marks.
const n=v=>Math.round(v*10)/10;
function point(x,y){return n(x)+' '+n(y)}
function polar(x,y,r,a){return point(x+r*cos(a),y+r*sin(a))}
function oval(x,y,r,sy=r){
 const k=.55228475;
 return 'M'+point(x+r,y)+' C'+point(x+r,y+k*sy)+' '+point(x+k*r,y+sy)+' '+point(x,y+sy)
 +' C'+point(x-k*r,y+sy)+' '+point(x-r,y+k*sy)+' '+point(x-r,y)
 +' C'+point(x-r,y-k*sy)+' '+point(x-k*r,y-sy)+' '+point(x,y-sy)
 +' C'+point(x+k*r,y-sy)+' '+point(x+r,y-k*sy)+' '+point(x+r,y)
}
function star(x,y,r,k=4,angle=-PI/2,inner=.4){
 return Array.from({length:2*k},(_,i)=>(i?'L':'M')+polar(x,y,r*(i%2?inner:1),angle+PI*i/k)).join(' ')+'Z'
}
function branch(x,y,r,k,m,angle=0,spread=.25){
 const list=[];
 for(let i=0;i<m;i++){
  const a=TAU*i/m+angle;
  list.push('M'+polar(x,y,k,a)+'Q'+polar(x,y,r*.87,a-spread*1.52)+' '+polar(x,y,r,a)+'Q'+polar(x,y,r*.78,a+spread*1.66)+' '+polar(x,y,k,a))
 }
 return list
}
function design(name,verse,path,extra={}){
 const id=levels.length+1,chapter=(id-1)/6|0;
 levels.push({id,chapter,name,verse,paths:Array.isArray(path)?path:[path],width:extra.width||[15,11,10,9.5,9.3,9.4][chapter],
  speed:extra.speed??(chapter===2?(.104+.021*(id-13))*(id%2?1:-1):chapter===3?.048*sin(id):chapter===5?.041*(id%2?1:-1):0),
  rough:extra.rough??(chapter===0?1:.32),frost:chapter===4,sky:extra.sky??chapter,hint:extra.hint||chapters[chapter].help,ink:extra.ink??0})
}
// The first split is ceramic. Later repairs gradually turn into pictures.
design('一线月光','补一线月光，照归来的船。','M49 35L83 84L116 93L103 128L148 142L170 177L209 161L208 194L242 212L267 248',
 {width:21,rough:1.18,hint:'把瓷泥沿着裂缝抹开'});
design('月牙','今夜有月牙，也有圆满。','M188 42C48 23 38 242 172 245Q232 246 260 193C133 247 86 78 188 42',{rough:.41});
design('潮声','听湖心潮起，晚风正好。','M10 173Q53 117 96 159T182 160T267 159L299 133',{width:19,rough:.5});
design('流星','借星光，许一个小小的愿。',[star(185,113,68,5,-1.23,.5),'M148 166Q134 214 57 238M174 163Q153 225 110 242'],{rough:.18,width:14});
design('纸船','一叶小舟，装得下远方。',['M33 166L116 152L145 190L188 150L264 160L216 216L86 216Z','M116 152L144 59L188 150'],{rough:.31});
design('山外山','翻过一座山，又见一轮月。',['M14 191L95 88L137 141L180 71L280 192L197 185L148 210L76 193L14 191','M95 185L137 141','M154 113L171 127L187 109L212 124'],{width:12});
// Festival
design('一盏灯','灯在心头，夜路不长。',[oval(150,142,83,75),'M116 72Q80 145 116 211M184 72Q220 145 184 211','M112 71L113 55L187 55L188 71M124 214L124 226L176 226L176 214M150 226L150 259'],{width:9.6,rough:.16});
design('写给你','把想说的话，藏进一枚邮戳。',['M55 83L246 83L246 218L55 218Z','M55 83L150 168L246 83M55 218L119 142M246 218L181 142'],{rough:.13});
design('纸鸢','风替我见你。',['M132 34L219 104L132 193L52 105Z','M132 34L132 193C131 246 240 190 211 261','M52 105L219 104M132 193L97 213L92 188Z'],{rough:.19});
design('折纸鹤','飞过山海，去报一声平安。',['M24 122L97 132L194 55L176 136L242 92L274 113L243 115L175 201L128 217L24 122','M97 132L128 217L176 136L116 149L194 55','M114 148L128 217L175 201L176 136'],{rough:.12});
design('团扇','一把团扇，摇落满街灯影。',[oval(150,122,90),'M143 212L143 265L157 265L157 212','M76 138Q144 140 194 73M143 119Q175 107 206 131M115 135Q135 96 110 80'],{rough:.12,width:9.5});
design('窗前喜鹊','谁在窗前，捎来一声欢喜。',['M73 205Q121 168 104 112C94 55 168 45 195 89L230 102L200 115Q231 196 137 202L80 239L93 202Z','M101 113Q162 117 158 149Q146 181 91 181','M159 88L164 88','M44 221Q170 191 243 217M129 176L141 202M164 192L171 205'],{rough:.15,width:9.7});
// Wind
design('风车','给晚风一架小风车。',['M152 145L108 61L202 61Z','M151 148L236 103L236 197Z','M151 148L191 235L105 235Z','M151 148L64 194L64 101Z'],{rough:.13});
design('竹节','风掠过竹梢，留下一截清响。',['M83 257Q152 143 155 33','M128 161Q203 172 230 103Q165 100 128 161','M141 123Q69 132 65 73Q134 70 141 123','M150 99Q224 89 220 54Q181 56 150 99'],{rough:.2});
design('山间云','云慢慢转，山还在那里。',['M49 195Q19 131 92 127C85 26 215 44 211 112C296 107 283 219 215 209L67 207Q53 207 49 195','M119 151Q156 168 169 137Q179 96 131 99','M83 182L218 182'],{rough:.42});
design('枫叶','捡一片秋天，留到明年。',['M151 36L177 86L202 65L196 133L235 109L233 141L263 145L203 189L215 215L155 204L104 220L110 198L40 145L70 132L60 99L118 129L102 69L126 84Z','M152 264L152 102M152 176L96 143M152 161L202 130'],{rough:.13,width:9});
design('松果','山林把好梦藏在松果里。',['M155 49Q252 93 213 187Q190 229 145 244Q63 198 81 119Q97 62 155 49','M86 134Q148 169 184 77M117 206Q189 173 212 116M115 77Q144 145 213 168M83 148Q121 153 186 225','M155 49Q160 30 183 31'],{rough:.24,width:9});
design('林间鹿','借一双鹿角，挂满星辰。',['M91 120C60 185 113 243 148 246Q237 214 208 118Q154 103 91 120Z','M109 116Q69 100 59 68M85 102Q120 82 96 40M188 116Q229 102 241 68M217 101Q184 75 200 40','M91 138Q25 162 41 106Q72 109 91 138M212 135Q264 157 253 107Q227 112 212 135','M109 162Q118 181 126 164M170 162Q180 178 191 163M135 211L162 211L148 221Z'],{width:8.3,rough:.13});
// Ocean
design('潮汐','有人在等退潮，也有人在等你。',['M27 164Q76 231 127 117C200 -16 299 170 223 167Q222 113 184 139C168 202 82 251 27 164','M69 231Q137 260 215 186M154 242Q191 239 238 201'],{rough:.13});
design('水母灯','深海也有一盏小灯。',['M62 140C66 12 231 12 238 140Q217 173 192 144Q171 176 148 144Q120 176 101 144Q80 166 62 140','M87 157C57 220 131 188 101 243M140 155C110 190 172 211 137 257M176 156C210 190 147 208 193 237M213 156Q199 181 230 207'],{rough:.12,ink:2});
design('扇贝','沙粒慢慢长成了珍珠。',['M111 213Q8 148 53 120Q53 71 87 87Q108 41 149 67Q190 42 203 86Q245 70 241 114Q292 134 193 213Q196 249 150 234Q97 242 111 213','M53 120L137 219L87 87M150 67L150 222M203 86L166 219L241 114'],{rough:.11,width:8.6});
design('蓝鲸','替浪花，向你问好。',['M40 164Q48 101 114 104Q156 101 197 162Q226 182 230 133Q183 111 195 77Q241 83 241 111Q263 95 275 103Q279 132 248 142Q251 216 168 219C95 226 31 208 40 164','M41 164Q98 191 150 151Q163 182 186 181Q162 198 136 179','M78 150L82 150M103 91Q87 60 61 75M114 84Q117 38 157 49'],{rough:.11,ink:2});
design('锦鲤','把好运放进水里，送到你身边。',['M238 64C127 63 110 210 184 212C113 220 11 104 155 47Q231 33 238 64','M184 212Q251 201 247 247Q209 219 187 235Q122 266 99 237Q144 242 184 212','M154 48Q166 79 202 71M111 79Q49 58 54 139Q77 105 88 116M165 128Q222 153 225 111Q194 128 183 95M205 58L209 58'],{rough:.15,width:8.4});
design('鱼戏莲叶','两尾鱼，绕过一池月色。',['M43 151C39 69 109 48 190 90Q223 116 240 72L246 127L188 111Q65 94 43 151','M249 151C259 224 203 247 120 211Q99 200 70 242L57 194L117 192Q220 219 249 151','M92 82L99 112M196 188L211 216M70 108L72 109M225 193L227 191',oval(151,151,26)],{rough:.11,width:8.2});
// Snow
design('初雪','轻轻一擦，初雪就化了。',Array.from({length:6},(_,i)=>{
 const a=PI*i/3+.1,q=polar(150,150,67,a);
 return 'M150 150L'+polar(150,150,115,a)+'M'+polar(150,150,96,a-.33)+'L'+q+'L'+polar(150,150,96,a+.33)
}),{width:9.2,rough:.12,ink:2});
design('猫在窗边','猫等一扇窗，我等你回来。',['M72 121L77 55L115 96Q150 84 181 97L224 55L228 131C272 264 33 271 72 121','M94 145Q109 129 124 149M176 149Q191 130 207 145M143 168L155 168L149 177Z','M124 180Q142 194 149 177Q162 195 176 180','M25 142L86 163M30 199L86 178M217 163L274 142M217 178L269 199'],{rough:.1,width:8.1});
design('冬日暖茶','我温着一盏茶。',['M59 124L216 124Q225 226 149 229Q62 234 59 124M216 138C274 88 268 201 208 188','M52 229Q145 255 232 229M99 109C137 87 76 75 109 55M151 99C114 74 174 59 149 34M185 99Q202 79 182 59'],{rough:.17,ink:1});
design('雪上灯','雪大，灯还亮着。',['M88 208L114 95L188 95L213 208Z','M71 95L150 51L225 95L71 95M150 51L150 31M75 216L221 216L206 237L92 237Z','M148 196C120 191 114 156 148 117Q154 146 176 160Q186 188 148 196'],{rough:.12});
design('桥上梅花','今夜的梅花，落在桥上。',['M34 217C52 76 251 76 268 217L237 217C202 132 90 130 63 217Z','M25 198Q157 3 277 198M69 146L77 170M115 108L119 132M150 92L150 126M191 109L188 132M227 141L214 157',...branch(103,70,25,4,5,-1.6,.38)],{width:7.4,rough:.15});
design('雪夜归人','归途尽头，屋里有盏暖灯。',['M36 142L153 54L263 142L235 142L235 225L67 225L67 142Z','M70 140L150 77L232 140M129 225L129 155Q148 138 171 155L171 225','M184 76L184 47L207 47L207 96M39 226Q72 211 95 230Q192 261 259 216','M86 159L110 159L110 193L86 193ZM191 159L215 159L215 193L191 193Z'],{width:8,rough:.15});
// Gifts
design('桂花开','月与桂花，都是给你的。',[...branch(150,150,110,24,5,-PI/2,.4),oval(150,150,24),'M110 200Q79 241 41 216Q72 184 110 200M195 187Q235 235 265 195Q230 168 195 187'],{rough:.13,width:8.7});
design('蝶梦','若是好梦，愿它飞得慢一些。',['M150 116C54 2 16 93 91 153C25 161 89 289 150 192','M150 116C246 2 284 93 209 153C275 161 211 289 150 192',oval(150,153,11,54),'M150 113Q144 71 119 60M150 113Q156 68 181 60M90 153L139 143L94 202M210 153L161 143L206 202'],{rough:.15,sky:6,ink:1,width:8});
design('狐狸藏星','狐狸在尾巴里，藏了一颗星。',['M73 136L58 56L106 88Q133 76 167 93L206 47L200 126Q215 172 139 189Q77 180 73 136','M75 126Q121 125 138 177Q160 132 201 120M93 131Q106 157 114 137M159 136Q173 151 182 122M126 165L147 164L138 177Z','M86 178Q44 229 134 239Q262 254 260 121Q230 177 133 200Q108 203 120 222M199 183Q227 208 220 222'],{width:7.9,rough:.11});
design('仙鹤','白鹤穿云，带来一封远方的信。',['M34 155Q61 154 120 169Q77 110 108 49Q126 116 166 133Q211 133 220 93Q201 59 225 52Q246 45 250 78L262 120L235 89Q239 233 109 214L34 155','M109 214L64 242M124 218L86 248M77 189Q104 193 169 161L145 177L174 173Q169 209 107 214','M125 111Q166 103 189 75Q192 115 165 133M229 68L232 68'],{width:7.5,rough:.09,sky:6});
design('捣药兔','一小勺好梦，日日平安。',['M69 156Q64 120 100 103C34 35 87 7 134 101C167 -3 205 51 161 108Q235 142 154 168L132 169Q189 223 117 240L70 240Q37 205 69 156','M120 145Q181 163 188 193M102 177Q164 168 170 195M166 195L248 195Q241 246 209 246Q180 244 166 195M213 192L241 130L254 138L225 193','M145 131L149 131M90 202Q110 184 119 212L100 236'],{width:7.8,rough:.12});
design('玉兔抱月','愿你所盼，皆得圆满。',['M101 162C71 144 64 111 91 97C16 71 45 31 122 83C96 -6 159 20 152 92Q199 114 180 153Q152 177 101 162','M98 162Q28 201 93 237L139 239Q164 237 143 220L122 212Q136 194 134 168M97 211Q87 181 69 199M72 219Q45 221 43 194Q42 171 74 181','M109 119Q112 136 125 127M155 124Q164 133 171 114M136 139L142 139M132 169Q148 197 171 187','M226 119C155 135 185 233 245 199C208 264 134 201 160 146Q180 110 226 119',star(230,156,19,4) ],{speed:.063,width:7,rough:.08,sky:5});
root.MoonBook={levels,chapters}
})(root);
const MoonBook=root.MoonBook;

;
(function(root){
'use strict';
const {levels}=MoonBook;
const {sin,cos,hypot,sqrt,PI,max,min,abs}=Math;
const clamp=(v,a=0,b=1)=>max(a,min(v,b));
const lerp=(a,b,t)=>a+(b-a)*t;
const phases=['填缝','磨平','描金','扫霜'];
const how=['沿深色缺口抹上瓷泥','在补好的地方来回轻擦','沿细线慢慢镶上金箔','把月面上的白霜拂开'];
const inks=[['鎏金','#874617','#e99319','#ffd659','#fffcdb'],['玫瑰金','#79221b','#c14f46','#f89266','#ffefc7'],['青金','#15385b','#157c8a','#47cbcf','#f4fff2']];
// Interpret the small absolute SVG vocabulary in patterns.js without relying on a DOM.
// Flatten each curve, then resample it by distance so pressure has uniform density.
function readPath(data){
 const a=data.match(/[A-Za-z]|-?\d*\.?\d+/g);let i=0,x=0,y=0,cx=0,cy=0,last='';
 const out=[];let p=null;
 function line(x1,y1){
  if(!Number.isFinite(x1+y1))throw Error('Bad coordinate in '+data);
  if(!p){p=[];out.push(p)}
  if(!p.length||x1!==x||y1!==y)p.push([x1,y1]);x=x1;y=y1
 }
 function num(){return +a[i++]}
 while(i<a.length){
  let verb=a[i++];
  if(verb==='M'){p=null;line(num(),num())}
  else if(verb==='L')line(num(),num());
  else if(verb==='Z')line(...p[0]);
  else if(verb==='Q'||verb==='T'||verb==='C'){
   const cubic=verb==='C',x0=x,y0=y;
   let u,v;
   if(verb==='T'){
    const prior=last==='Q'||last==='T';
    u=prior?2*x-cx:x;v=prior?2*y-cy:y
   }else{u=num();v=num()}
   cx=u;cy=v;
   const m=cubic?num():0,n=cubic?num():0,tx=num(),ty=num();
   const length=hypot(x-u,y-v)+(cubic?hypot(m-u,n-v)+hypot(tx-m,ty-n):hypot(tx-u,ty-v));
   const ns=clamp(Math.ceil(length/2),5,190);
   for(let j=1;j<=ns;j++){
    let k=j/ns,r=1-k;
    if(cubic)line(r*r*r*x0+3*r*r*k*u+3*r*k*k*m+k*k*k*tx,r*r*r*y0+3*r*r*k*v+3*r*k*k*n+k*k*k*ty);
    else line(r*r*x0+2*r*k*u+k*k*tx,r*r*y0+2*r*k*v+k*k*ty)
   }
  }else throw Error('Unknown path token '+verb);
  last=verb
 }
 return out
}
function flatten(path,dist=3.9){
 let points=[path[0]],pending=dist;
 for(let i=1;i<path.length;i++){
  let [x,y]=path[i-1],[u,v]=path[i],len=hypot(u-x,v-y);
  while(len>pending+.001){
   const t=pending/len;
   x=lerp(x,u,t);y=lerp(y,v,t);points.push([x,y]);
   len-=pending;pending=dist
  }
  pending-=len;
 }
 const end=path[path.length-1];
 if(hypot(points[points.length-1][0]-end[0],points[points.length-1][1]-end[1])>1.2||points.length===1)points.push(end);
 else points[points.length-1]=end;
 return points
}
function model(L){
 let marks=[],lines=[];
 const raw=L.paths.flatMap(readPath);
 for(const [k,item] of raw.entries()){
  const knots=flatten(item);
  const line=[],closed=hypot(item[0][0]-item[item.length-1][0],item[0][1]-item[item.length-1][1])<.7;
  for(let j=0;j<knots.length;j++){
   const [x0,y0]=knots[j],i=marks.length,seed=j+L.id*11+k*91;
   const shift=L.rough*(j===0||j===knots.length-1?0:1);
   const x=x0-150+shift*(1.6*sin(seed*3.6)+1.25*cos(seed*.91));
   const y=y0-150+shift*(1.8*sin(seed*2.19)+1.04*cos(seed*.99));
   const factor=min(1,(L.id===1?152:144)/max(1,hypot(x,y)));
   const end=closed?1:.82+.18*clamp(min(j,knots.length-j-1)/3);
   const w=L.width*end*(.93+.127*sin(seed*.32)+.111*cos(seed*.63)+shift*.127*sin(j*2.4));
   const q={x:x*factor,y:y*factor,k,i,j,w,done:0,fill:0,smooth:0,gold:0,ice:L.frost?1:0,alive:-9};
   line.push(q);marks.push(q)
  }
  lines.push(line)
 }
 return {lines,marks}
}
function unturn(s,x,y){
 const c=cos(s.spin),v=sin(s.spin);
 return [c*x+v*y,-v*x+c*y]
}
function turn(s,x,y){
 const c=cos(s.spin),v=sin(s.spin);
 return [c*x-v*y,v*x+c*y]
}
function toolSize(s){
 const x=[23,32,17,35][s.tool];
 return x+max(0,2-s.L.chapter)*2+(s.assist?6:0)
}
function field(tool){return ['fill','smooth','gold','frost'][tool]}
function studio(emit=()=>{}){
 const s={};let nextGlint=0;
 function reset(id,ink,sky){
  const L=levels[clamp(Math.round(id)||1,1,36)-1],pattern=model(L);
  Object.assign(s,{...pattern,L,level:L.id,phase:'ready',ink:clamp((ink??L.ink)|0,0,2),sky:clamp((sky??L.sky)|0,0,6),
   modes:L.frost?[3,0,1,2]:[0,1,2],tool:L.frost?3:0,step:0,stars:0,elapsed:0,time:0,stageTime:0,phaseTime:0,
   progress:0,moved:0,valid:0,amount:0,held:false,spin:0,stamp:-1,change:0,still:0,motion:0,
   x:0,y:0,ang:.6,version:0,brushed:0,distance:0,precise:0,last:0,assist:false,helpAt:-8,
   contact:false,tip:null,confetti:[],sweep:null,historyAt:0,grade:0,bursts:0});
  nextGlint=0;return s
 }
 function lift(){s.held=false;s.contact=false;s.sweep=null}
 function changeInk(n){
  s.ink=(n+3)%3;s.version++;emit('ink',s.ink)
 }
 function sky(){s.sky=(s.sky+1)%7;s.version++;emit('sky',s.sky)}
 function archive(id,ink,sky,stars){
  reset(id,ink,sky);
  for(const q of s.marks){q.done=q.fill=q.smooth=q.gold=1;q.ice=0}
  s.phase='win';s.stars=clamp(stars,1,3);s.progress=1;s.step=s.modes.length-1;s.tool=2;s.version++;return s
 }
 function score(){
  const ratio=s.distance?clamp(s.precise/s.distance):1;
  return ratio>.68?3:ratio>.38?2:1
 }
 function complete(){
  const fieldName=field(s.tool);
  for(const q of s.marks){
   if(s.tool===3)q.ice=0;else q[fieldName]=1;
   q.done=1
  }
  s.progress=1;s.version++;s.change=.47;s.contact=false;s.phase='turn';s.phaseTime=0;emit('done',s.step)
 }
 function next(){
  s.phaseTime=0;s.stageTime=0;
  if(s.step===s.modes.length-1){
   s.phase='win';s.stars=score();s.held=false;s.spin=0;s.grade=Math.round(100*s.precise/max(1,s.distance));s.version++;
   emit('win',s.stars);return
  }
  s.tool=s.modes[++s.step];s.progress=0;s.phase='play';s.sweep=null;
  s.version++;s.still=0;s.last=0;
  for(const q of s.marks)q.done=0;
  emit('tool',s.tool)
 }
 function particle(q){
  if(s.confetti.length>=65)return;
  const ix=s.bursts++*13.41;
  const [x,y]=turn(s,q.x,q.y);
  s.confetti.push({x,y,t:s.time,u:sin(ix)*34,v:-18-cos(ix*.367)*24,tool:s.tool,ix});
 }
 function touch(x,y,d,angle,initial){
  if(s.phase!=='play')return;
  const [u,v]=unturn(s,x,y),r=toolSize(s),mode=s.tool,fieldName=field(mode);
  const action=mode===1?d/26:mode===3?d/12:mode===0?d/4:d/2.5;
  const use=initial?(mode===1?.05:mode===3?.1:.9):action;
  let changed=0,near=0,best=99,hit=null;
  for(const q of s.marks){
   let b=r+.19*q.w;
   const dx=q.x-u,dy=q.y-v;
   if(abs(dx)>b||abs(dy)>b)continue;
   const z=sqrt(dx*dx+dy*dy)/b;if(z>1)continue;
   near++;
   if(z<best){hit=q;best=z}
   if(q.done>=1)continue;
   const amount=clamp(q.done+use*(1-z*z)**1.25);
   const delta=amount-q.done;
   if(delta<=0)continue;
   changed+=delta;q.done=amount;
   if(mode===3)q.ice=1-amount;else q[fieldName]=amount;
   if(amount>=.995&&q.alive<0&&q.i%3===0){q.alive=s.time;particle(q)}
  }
  s.contact=near>0;
  s.x=x;s.y=y;s.ang=angle;
  if(d>0&&hypot(u,v)<175){
   s.distance+=d;
   if(near)s.precise+=d;
   s.motion=clamp(d/.68,0,1);s.moved+=d
  }
  if(changed>0){
   s.still=0;s.valid+=changed;s.brushed+=d;s.tip=hit;
   const before=s.progress;
   s.progress=clamp(s.progress+changed/s.marks.length);
   s.version++;s.last=s.time;
   if(nextGlint<s.time){nextGlint=s.time+.104;emit('touch',mode,clamp(best))}
   if(Math.floor(before*5)<Math.floor(s.progress*5))emit('beat',Math.floor(s.progress*5));
   if(s.progress>.893){
    let whole=0,longest=0;
    for(const line of s.lines){
     let gap=0,any=false;
     for(const q of line){
      if(q.done>.66){any=true;gap=0}
      else{gap++;longest=max(longest,gap)}
     }
     if(any)whole++
    }
    if(s.progress>.97||whole>=s.lines.length-1&&longest<7&&s.progress>.922)complete()
   }
  }
 }

 function press(x,y){
  if(s.phase==='win'||!Number.isFinite(x+y)||hypot(x,y)>190)return;
  if(s.phase==='ready'){s.phase='play';s.phaseTime=0;emit('begin')}
  s.x=x;s.y=y;s.held=true;s.motion=0;s.stamp=s.time;s.still=0;
  touch(x,y,0,s.ang,true)
 }
 function move(x,y){
  if(!s.held||s.phase==='win'||!Number.isFinite(x+y))return;
  if(s.phase==='turn'){s.x=x;s.y=y;return}
  x=clamp(x,-220,220);y=clamp(y,-230,230);
  const px=s.x,py=s.y,dx=x-px,dy=y-py,d=hypot(dx,dy);
  if(d<.12)return;
  const times=Math.ceil(d/4.2),dir=Math.atan2(dy,dx);
  for(let i=1;i<=times&&s.phase==='play';i++)
   touch(lerp(px,x,i/times),lerp(py,y,i/times),d/times,dir,false)
 }
 function tip(){
  const left=s.marks.filter(q=>q.done<.9);
  return left[0]||s.marks[s.marks.length-1]
 }
 function hint(){
  if(s.phase==='win')return;
  s.helpAt=s.time;s.assist=true;emit('hint',s.tool)
 }
 function tick(dt){
  if(!Number.isFinite(dt)||dt<=0)return;
  const h=clamp(dt,0,.11);s.time+=h;s.phaseTime+=h;s.stageTime+=h;s.motion*=Math.exp(-h*9);
  if(s.phase==='play'){
   s.elapsed+=h;s.still+=h;
   if(s.L.speed)s.spin+=s.L.speed*h*(s.held?.045:1);
  }else if(s.phase==='turn'){
   s.change-=h;
   if(s.change<=0)next()
  }
  if(s.confetti.length)s.confetti=s.confetti.filter(p=>s.time-p.t<.86)
 }
 reset(1);return {s,press,move,lift,hint,tip,reset,tick,archive,changeInk,sky}
}
root.Kintsugi={studio,phases,how,clamp,lerp,model,turn,unturn,readPath,toolSize,inks}
})(root);
const Kintsugi=root.Kintsugi;

;
(function(root){
'use strict';
const {clamp,lerp,turn,inks,phases,how}=Kintsugi,PI=Math.PI,TAU=2*PI,{sin,cos,abs,hypot}=Math;
const cream='#fff3ca',pale='#fdeab1',gold='#f6ce7d',blue='#0a1f3e';
function layout(H,dpr,t,b){
 const top=17+t,bottom=19+b,span=H-top-bottom,short=span<748;
 const R=clamp(span*.219,133,164),cy=Math.round(top+span*.47);
 return {H,dpr,top,bottom,span,R,cy,short,scale:R/150,title:top+span*.139,lower:H-bottom-69,caption:top+span*.767}
}
function tile(w,h){const can=document.createElement('canvas');can.width=Math.round(w);can.height=Math.round(h);return can}
function ramp(g,colors){colors.forEach((x,j)=>g.addColorStop(j/(colors.length-1),x));return g}
function disk(c,x,y,r,color){c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=color;c.fill()}
function egg(c,x,y,w,h,color,rot=0){c.beginPath();c.ellipse(x,y,w,h,rot,0,TAU);c.fillStyle=color;c.fill()}
function glow(c,x,y,w,h,color){
 if(w<.05||h<.05)return;
 c.save();c.translate(x,y);c.scale(w,h);
 disk(c,0,0,1,ramp(c.createRadialGradient(0,0,0,0,0,1),[color,color.slice(0,7)+'00']));
 c.restore()
}
function ring(c,x,y,r,f,l,d,k){c.beginPath();c.arc(x,y,r,f,l);c.strokeStyle=k;c.lineWidth=d;c.stroke()}

 class Trace {
  constructor(){this.data=[]}
  moveTo(x,y){this.data.push(0,x,y)}
  lineTo(x,y){this.data.push(1,x,y)}
  quadraticCurveTo(x,y,u,v){this.data.push(2,x,y,u,v)}
  closePath(){this.data.push(3)}
  begin(c){
   c.beginPath();const a=this.data;
   for(let i=0;i<a.length;){
    const op=a[i++];
    if(op===0)c.moveTo(a[i++],a[i++]);
    else if(op===1)c.lineTo(a[i++],a[i++]);
    else if(op===2)c.quadraticCurveTo(a[i++],a[i++],a[i++],a[i++]);
    else c.closePath()
   }
  }
 }
 const tools=new Map();
 function glyph(d){
  let p=tools.get(d);if(p)return p;
  p=new Trace();
  const tokens=d.match(/[MLQZ]|-?\d*\.?\d+/g);
  let j=0;const number=()=>Number(tokens[j++]);
  while(j<tokens.length){
   const op=tokens[j++];
   if(op==='M')p.moveTo(number(),number());
   else if(op==='L')p.lineTo(number(),number());
   else if(op==='Q')p.quadraticCurveTo(number(),number(),number(),number());
   else if(op==='Z')p.closePath()
  }
  tools.set(d,p);return p
 }
 function rect(c,x,y,w,h,r,fill,edge,d=1){
  c.beginPath();c.roundRect(x,y,w,h,Math.min(r,w/2,h/2));
  if(fill){c.fillStyle=fill;c.fill()}
  if(edge){c.lineWidth=d;c.strokeStyle=edge;c.stroke()}
 }
 function path(c,d,paint,edge=0){
  const p=typeof d==='string'?glyph(d):d;
  if(!p.data.length)return;
  p.begin(c);
  if(edge){c.lineWidth=edge;c.strokeStyle=paint;c.stroke()}
  else{c.fillStyle=paint;c.fill()}
 }
function text(c,label,x,y,size,ink,bold=700,shadow){
 c.font=(bold==='banner'?'400 ':bold+' ')+size+'px '+(bold==='banner'?host.font:host.sans);
 c.textAlign='center';c.textBaseline='middle';
 if(shadow){c.strokeStyle=shadow[0];c.lineWidth=shadow[1];c.strokeText(label,x,y)}
 c.fillStyle=ink;c.fillText(label,x,y)
}
function sparkle(c,x,y,r,ink,a=0,five=false){
 c.save();c.translate(x,y);c.rotate(a);
 const p=c,n=five?5:4;c.beginPath();
 for(let i=0;i<2*n;i++){
  const q=PI*i/n-PI/2,rad=r*(i%2?(five?.54:.25):1);
  if(!i)p.moveTo(cos(q)*rad,sin(q)*rad);else p.lineTo(cos(q)*rad,sin(q)*rad)
 }
 p.closePath();if(five){c.strokeStyle='#b06b24';c.lineWidth=2;c.stroke()}c.fillStyle=ink;c.fill();c.restore()
}

function vgrad(c,y,h,colors){return ramp(c.createLinearGradient(0,y,0,y+h),colors)}

function sky(c,pics,v,H){
 c.fillStyle='#03112d';c.fillRect(0,0,420,H);
 const image=v===0?pics.lake:pics.seasons;
 if(v===0){
  const y=H*.404;
  c.drawImage(image,0,0,1024,591,0,0,420,y+1);
  c.drawImage(image,0,590,1024,946,0,y,420,H-y)
 }else{
  const x=((v-1)%2)*512+2,y=Math.floor((v-1)/2)*512+2;
  const z=H*.477;
  c.drawImage(image,x,y,508,172,0,0,420,z+1);
  c.drawImage(image,x,y+171,508,337,0,z,420,H-z)
 }
 c.fillStyle=vgrad(c,0,.23*H,['#030f2264','#03132500']);c.fillRect(0,0,420,H*.23)
}
function backdrop(pics,G,v){
 const b=buffer('night',420*G.dpr,G.H*G.dpr),c=b.getContext('2d',{alpha:false});
 c.setTransform(G.dpr,0,0,G.dpr,0,0);sky(c,pics,v,G.H);
 c.fillStyle=vgrad(c,.74*G.H,.26*G.H,['#03122900','#03152952','#030f2ab5']);
 c.fillRect(0,.74*G.H,420,.26*G.H);
 return b
}

 let porcelainTex=null;
 const buffers={};
 function buffer(key,w,h){
  w=Math.round(w);h=Math.round(h);
  const slot=buffers[key];
  if(slot&&slot.width===w&&slot.height===h)return slot;
  return buffers[key]=tile(w,h)
 }
 function roundSurface(side,key,radius){
  const cv=buffer(key,side,side);
  const g=cv.getContext('2d');
  g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,side,side);
  disk(g,side/2,side/2,radius,'#fff');
  return cv
 }
 function maskSurface(c,mask){
  c.save();c.setTransform(1,0,0,1,0,0);
  c.globalAlpha=1;c.globalCompositeOperation='destination-in';
  c.drawImage(mask,0,0);c.globalCompositeOperation='source-over';c.restore()
 }
 function disc(c,pics){
  if(!porcelainTex){
   const side=720;
   porcelainTex=tile(side,side);const g=porcelainTex.getContext('2d');
   g.fillStyle='#ffe5a0';g.fillRect(0,0,side,side);
   g.drawImage(pics.luna,32,39,1170,1170,0,0,side,side);
   const mask=roundSurface(side,'porcelainMask',side/2-.23);
   maskSurface(g,mask);buffers.porcelainMask=null
  }
  c.drawImage(porcelainTex,-150.2,-150.2,300.4,300.4);
  ring(c,0,0,149.82,0,TAU,.85,'#fff9e5')
 }
function outline(s,yes=()=>true){
 const p=new Trace();
 for(const a of s.lines){
  let before=null;
  for(let j=0;j<a.length;j++){
   const q=a[j];if(!yes(q)){before=null;continue}
   if(!before){p.moveTo(q.x,q.y);p.lineTo(q.x+.04,q.y+.04)}else p.lineTo(q.x,q.y);
   before=q
  }
 }
 return p
}
function ribbon(s,test,width){
 const p=new Trace();
 for(const a of s.lines){
  const left=[],right=[];
  function finish(){
   if(!left.length)return;
   const first=left[0],last=left[left.length-1];
   p.moveTo(first.x+first.dx,first.y+first.dy);
   for(const u of left)p.lineTo(u.x+u.dx,u.y+u.dy);
   p.quadraticCurveTo(last.x+last.dy*2,last.y-last.dx*2,last.x-last.dx,last.y-last.dy);
   for(let i=left.length-1;i>=0;i--){const u=left[i];p.lineTo(u.x-u.dx,u.y-u.dy)}
   p.quadraticCurveTo(first.x-first.dy*2,first.y+first.dx*2,first.x+first.dx,first.y+first.dy);p.closePath();
   left.length=0
  }
  for(let j=0;j<a.length;j++){
   const q=a[j];if(!test(q)){finish();continue}
   const u=a[Math.max(0,j-1)],v=a[Math.min(a.length-1,j+1)];
   const dx=v.x-u.x,dy=v.y-u.y,h=Math.max(.05,hypot(dx,dy));
   const w=q.w*width*.5;
   left.push({x:q.x,y:q.y,dx:-w*dy/h,dy:w*dx/h})
  }
  finish()
 }
 return p
}
function translatePath(c,p,x,y,k,w){
 c.save();c.translate(x,y);path(c,p,k,w);c.restore()
}
function crater(c,s){
 const p=ribbon(s,()=>true,1),q=outline(s),w=s.L.width;
 c.lineCap='round';c.lineJoin='round';
 translatePath(c,p,-1.2,2.5,'#fffdf3',4);
 path(c,p,'#9963439d',3);
 path(c,p,vgrad(c,-138,276,['#85593d','#754629','#331d2e']));
 path(c,q,'#633e32',w*.52);
 const q1=ribbon(s,()=>true,.73);
 translatePath(c,q1,0,1,vgrad(c,-138,276,['#41252c','#1e2031','#08182a','#0b2c4a']));
 path(c,q,'#030f2d',w*.34);
 for(const m of s.marks){
  const i=m.i;
  if(i%4===2)disk(c,m.x+sin(i)*m.w*.17,m.y+.13,1.03,'#fff3af9a');
  if(i%11===1)sparkle(c,m.x,m.y,Math.min(m.w*.19,2.9),'#fff2cd');
  if(i%5===1)disk(c,m.x+m.w*.4*cos(i),m.y+m.w*.39*sin(i),.89,'#ffde8369')
 }
}
function porcelain(c,s,pics,old){
 c.save();c.lineJoin='round';c.lineCap='round';
 if(old)c.drawImage(old,-160,-160,320,320);else disc(c,pics);
 const w=s.L.width,base=outline(s);
 
 if(!old&&(s.tool===0||s.tool===3))crater(c,s);
 if(s.tool===3){
  const p=outline(s,a=>a.ice>.08);
  path(c,p,'#f9fdffb0',w*2.27);
  translatePath(c,p,-.6,1,'#a8d4e6e6',w*1.59);
  path(c,p,'#d8f1fb',w*1.17);
  for(const q of s.marks){
   if(q.ice<=0)continue;
   c.globalAlpha=q.ice;
   const a=q.i*.89;
   for(let j=0;j<3;j++)disk(c,q.x+7*cos(a+j*1.9),q.y+7*sin(a+j*1.9),.75+.67*sin(q.i*2.67+j),j%2?'#8eb7db':'#fdffff');
   if(q.i%7===1)sparkle(c,q.x,q.y,6,'#fff',a)
  }
  c.globalAlpha=1;
 }else{
  if(s.tool===0){
   const p=outline(s,a=>a.fill>.18);
   const cover=ribbon(s,a=>a.fill>.32,1.24);
   path(c,cover,'#824931aa',3.7);
   path(c,cover,'#ba866d');
   translatePath(c,cover,-.6,-1,'#e4b792');
   path(c,p,'#ffd3ae',w*.5);
   translatePath(c,p,0,-2,'#fff5ce8c',w*.19);
   for(let m of s.marks)if(m.fill>.5&&m.i%2===1){
    const u=sin(m.i*2.05);
    egg(c,m.x+w*.3*u,m.y+w*.21*cos(m.i),1.8,.85,u<0?'#f1cc9b':'#fff6d0',m.i)
   }
  }else{
   // Raised clay, a matte sanded band and a thin ochre mordant.
   if(s.tool===1){
    const fill=outline(s,a=>a.smooth<.92);
    path(c,fill,'#b9885e',w*1.31);
    translatePath(c,fill,-.5,-1.25,'#e4b38b',w*1.19);
    translatePath(c,fill,-.5,-1.1,'#ffe5be',w*.65);
    for(const a of s.marks)if(a.smooth<.9&&a.i%2===0){
     const f=a.i*2.68;
     egg(c,a.x+sin(f)*w*.28,a.y+cos(f)*w*.25,1.7,.84,'#b58b6a9e',f)
    }
   }
   const flat=s.tool===1?outline(s,a=>a.smooth>.6):base;
   path(c,flat,'#fff2ce',w*1.07);
   path(c,flat,'#c9a779',Math.min(5.7,w*.52));
   translatePath(c,flat,-.35,.61,'#80522c',2);
   if(s.tool===2){
    if(s.phase!=='win'){
     c.setLineDash([1,8]);translatePath(c,base,0,-.2,'#fff4bd',2.2);c.setLineDash([])
    }
    const p=outline(s,a=>a.gold>.43);metal(c,s,p)
   }
  }
 }
 c.restore()
}
function metal(c,s,p){
 const [,edge,base,liquid,bright]=inks[s.ink],w=clamp(s.L.width*.47,4.25,6.8);
 const gleam=ramp(c.createLinearGradient(-120,-100,120,100),[liquid,base,bright,liquid,base,liquid,bright,base,liquid]);
 translatePath(c,p,.36,1.2,'#6d411d89',w+1.9);
 path(c,p,edge,w+1.1);path(c,p,base,w);translatePath(c,p,-.18,-.36,gleam,w*.72);
 translatePath(c,p,-.76,-.81,bright+'eb',w*.163);
 for(let m of s.marks){
  if(m.gold>.43&&m.i%3===0){
   disk(c,m.x+1.6*cos(m.i),m.y+sin(m.i),.43+.31*abs(sin(m.i*.317)),bright);
   if(m.i%6===0)disk(c,m.x+4.56*cos(m.i),m.y+4.7*sin(m.i),.47,base)
  }
 }
}

 function bake(s,pics,d=2,init=false,old=null){
  const side=Math.round(320*d),scale=side/320;
  const v=buffer(init?'raw':'front',side,side),c=v.getContext('2d');
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,side,side);
  c.setTransform(scale,0,0,scale,side/2,side/2);
  if(init){disc(c,pics);crater(c,s)}
  else porcelain(c,s,pics,old);
  let mask=buffers.moonMask;
  if(!mask||mask.width!==side)mask=roundSurface(side,'moonMask',150.16*scale);
  maskSurface(c,mask);
  return v
 }
function brush(c,tool,scale=1,theta=0,ink=0){
 c.save();c.scale(scale,scale);c.rotate(theta);c.lineJoin='round';c.lineCap='round';
 const wooden=ramp(c.createLinearGradient(-7,0,7,0),['#351b28','#a45431','#faa857','#913d26','#431a1f']);
 const brass=ramp(c.createLinearGradient(-7,0,7,0),['#875124','#ffd36a','#fff1b4','#d79e4e','#613821']);
 const steel=ramp(c.createLinearGradient(-13,0,13,0),['#9a8993','#e8f3f6','#ffeecc','#b2bace','#6b6478']);
 if(tool===1)glow(c,3,5,38,31,'#21193270');else{rect(c,-3.1,tool===2?-121:-96,10.2,tool===2?107:82,4,'#18122f44');glow(c,2,-4,21,16,'#28162857')}
 if(tool===1){
  egg(c,0,0,32,24,'#352b30a0');
  egg(c,0,-2,29.8,22,'#707486');egg(c,0,-4,29,21,'#66687b');egg(c,0,-7,28.4,19.9,vgrad(c,-26,34,['#ece3c6','#d9bb92','#827467']));
  
  egg(c,0,-8,25,16,'#f3dfb4');
  for(let i=-3;i<=3;i++)rect(c,-17,-9+i*3,34,1.18,.51,'#b4875e8a');
  rect(c,-14,-23,28,23,8,vgrad(c,-23,23,['#f4dc8d','#e7b26d','#7e4026']),'#854421');
  rect(c,-12,-22,24,16,7,vgrad(c,-23,18,['#ffc06f','#bd6336']));rect(c,-7,-20,14,2,1,'#fff1c1af')
 }else{
  const top=tool===2?-124:-99;
  rect(c,-5.1,top,10.2,-top-17,4,wooden,'#57301f');
  
  rect(c,-5.6,top+4,11.2,5,2,brass);
  rect(c,-5.65,top+11,11.3,2,1,brass);
  rect(c,-5.8,-44,11.6,15,1.6,brass);
  rect(c,-6,-50,12,3,1,brass);
  if(tool===0){
   path(c,'M-5 -35L5 -35L5 -24Q17 -21 15 -14L12 3L-12 3L-15 -15Q-16 -21 -5 -24Z',steel);
   path(c,'M-14 -10Q-4 -14 3 -9Q10 -10 14 -6L12 3L-12 3Z','#e4ae7d');
   path(c,'M-12 -9Q-7 -12 -1 -9L7 -9','#fff5bf',2)
  }else if(tool===2){
   path(c,'M-6 -31Q-12 -17 0 2Q11 -16 6 -31Z',vgrad(c,-32,33,['#d4c295','#fff6cc','#c3914e','#824328']));
   path(c,'M-6 -13Q-3 -3 0 2Q5 -5 6 -15Z',inks[ink][2]);path(c,'M-3 -12L0 1',inks[ink][4],1.4)
  }else{
   path(c,'M-6 -36Q-25 -11 -28 0Q-3 10 28 0Q23 -13 6 -36Z',vgrad(c,-33,35,['#c88d57','#f7d9a7','#fff9db']));
   for(let j=-5;j<=5;j++)path(c,'M'+(j*1.6)+' -29L'+(j*4.5)+' 1','#985c3157',1.25);
   rect(c,-10,-34,20,6,2,brass)
  }
 }
 c.restore()
}
function follower(c,s,G) {
 const z=G.scale,t=s.time;
 c.save();c.translate(210,G.cy);c.scale(z,z);
 const a=s.held&&s.phase==='play';
 if(a&&hypot(s.x,s.y)<189){
  const {x,y}=s;c.translate(x,y);
  const r=Kintsugi.toolSize(s);
  if(s.tool!==1){ring(c,0,0,r,0,TAU,.89,'#ae6d35a6');ring(c,0,0,r+1,0,TAU,.65,'#fff6c8aa')}
  if(s.contact)glow(c,0,0,32,32,'#fff4989c');
  brush(c,s.tool,.86+sin(t*14)*.012,s.tool===1?.24+.16*sin(t*7):x>73?-.52:.59,s.ink)
 }else if((s.phase==='ready'||s.still>2.1||s.time-s.helpAt<3)&&s.phase!=='turn'&&s.phase!=='win'){
  const mark=s.marks.find(m=>m.done<.78)||s.marks[s.marks.length-1];
  const p=s.lines[mark.k];
  const u=s.phase==='ready'?(1-cos(t*2.4))*.5:0;
  const m=p[Math.min(mark.j+Math.floor(u*10),p.length-1)];
  const [x,y]=turn(s,m.x,m.y);
  c.translate(x,y);glow(c,0,0,24,24,'#ffd05799');
  ring(c,0,0,14+3*sin(5*t),0,TAU,2.5,'#965622a8');
  ring(c,0,0,13+3*sin(5*t),0,TAU,1.8,'#fff7cf');
  disk(c,0,0,3.8,'#fffceb');
  if(s.phase==='ready'){
   c.translate(0,-3+2*sin(t*4));
   brush(c,s.tool,.85,x>32?-.67:.83,s.ink)
  }else sparkle(c,0,0,8,'#fff7d7',t*.7)
 }
 c.restore()
}
function dust(c,s,G){
 const t=s.time;
 for(const m of s.confetti){
  const f=t-m.t;
  if(f<0||f>.82)continue;
  c.save();c.globalAlpha=clamp(1-f*1.25);
  const d=G.scale,x=210+(m.x+f*m.u)*d,y=G.cy+(m.y+f*m.v+17*f*f)*d;
  const color=m.tool===2?inks[s.ink][3]:m.tool===3?'#c3fff9':'#fff1ad';
  if(m.ix%3>1.7)sparkle(c,x,y,(1-f)*5,color,f*3);
  else disk(c,x,y,1.65-.86*f,color);c.restore()
 }
}
function stamp(c,x,y,r,label){
 c.save();c.translate(x,y);c.rotate(.057);c.scale(r/28,r/28);
 rect(c,-13,-25,26,50,4,'#a52c21','#ffc877',1.3);rect(c,-10.5,-22.5,21,45,3,null,'#ffda95b2',.8);
 text(c,label[0],0,-9,18.6,'#ffdeb0','banner');
 text(c,label[1],0,11,18.6,'#ffdeb0','banner');c.restore()
}
function heading(c,label,y,size,seal='金缮'){
 const x=194;size=Math.min(332/label.length,size);
 text(c,label,x,y+2,size,'#010d2596','banner');
 const g=vgrad(c,y-size*.5,size,['#ffefc6','#fffce0','#f5c069']);
 text(c,label,x,y,size,g,'banner',['#1a24405e',2]);
 stamp(c,Math.min(391,x+label.length*size/2+24),y,size*.51,seal)
}
function orbit(c,s,G){
 const t=s.time,w=G.R,x=210,y=G.cy;
 c.save();
 glow(c,x,y,w*1.43,w*1.43,'#ffde8980');glow(c,x,y,w*1.2,w*1.2,'#ffda5fb6');
 ring(c,x,y,w+12,PI*.09,PI*.64,.82,'#f9ce79aa');
 ring(c,x,y,w+12,PI*.71,PI*1.31,.82,'#f9ce79aa');
 ring(c,x,y,w+12,PI*1.41,PI*1.99,.82,'#f9ce79aa');
 for(let i=0;i<5;i++){
  const u=TAU*i/5+t*.078;
  sparkle(c,x+cos(u)*(w+12),y+sin(u)*(w+12),i?4.2:7.7,'#ffea96',u);
 }
 c.restore()
}
function spark(c,s,G){
 const t=s.time;
 for(let i=0;i<42;i++){
  const x=210+sin(3+i*3.72)*203+sin(.3*t+i)*6,y=(i*131+810-t*4)%(G.H*.91);
  c.save();c.globalAlpha=.54+.32*sin(i*7+t*1.72);
  if(i%5)disk(c,x,y,1.06,'#ffe297');
  else sparkle(c,x,y,3.2+1.21*cos(i+3*t),'#fff2ba',.67*t);
  c.restore()
 }
}
function panel(c,s,G){
 const {L,phase,tool,progress,time}=s;
 const y=G.title,ready=phase==='ready',win=phase==='win';
 const y0=G.cy-G.R;
 const label=ready&&s.level===1?'给月亮补个洞':L.name;
 const titleY=Math.min(y+10,y0-64);
 const h=G.short?41:49;
 if(win||ready){
  heading(c,label,titleY,win?h+4:h,win?'圆满':'金缮');
  const sub=win?L.verse:ready&&L.frost?'月面结了霜，先拂去白霜':ready&&abs(L.speed)>.08?'按下手指，让月亮转慢些':how[tool];
  text(c,sub,210,titleY+(G.short?34:42),Math.min(17.2,348/sub.length),cream,600,['#07193599',4]);
 }else{
  const head=(s.step+1)+' / '+s.modes.length+'    '+phases[tool]+'    '+Math.floor(progress*100)+'%';
  const gap=G.short?33:41;
  text(c,head,210,titleY-7,G.short?21:23,pale,800,['#06142cab',3.3]);
  const ty=titleY+gap-12;
  const msg=phase==='turn'?(tool===2?'金线合拢了':'换下一件工具'):s.still>2.6?'顺着闪光处继续':how[tool];
  text(c,msg,210,ty,16,cream,600,['#12254199',3])
 }
 if(win)return;
 const arc=G.R+7;
 ring(c,210,G.cy,arc,-PI*.5,PI*1.5,1.25,'#9eacbb5c');
 if(progress>.001){
  ring(c,210,G.cy,arc,-PI*.5,progress*TAU-PI*.5,3.2,'#fdcb67');
  const a=progress*TAU-PI*.5;sparkle(c,210+arc*cos(a),G.cy+arc*sin(a),8,'#fffadc',0)
 }
 const mid=Math.max(G.cy+G.R+43,G.caption);
 if(ready){
  const cap=tool===3?'轻扫月面，拂去白霜':'按住缺口，滑动修补';
  rect(c,93,mid-20,234,41,23,'#071832de','#e2bd6fba',1.2);
  text(c,cap,210,mid+1,17,cream,700);
  for(let d of [-1,1])sparkle(c,210+d*100,mid,5.5,gold,.24)
 }
 const num=s.modes.length,wide=num===4?85:108;
 const ty=G.lower+11;
 rect(c,17,ty-47,386,101,24,'#061831cf','#e9bf715c',1.1);
 for(let i=0;i<num;i++){
  const x=210+wide*(i-(num-1)/2),a=s.modes[i],hot=a===tool;
  c.save();
  if(hot){
   glow(c,x,ty-6,52,52,'#e59f5c50');
   ring(c,x,ty-8,28,0,TAU,1.15,'#ffcb72');ring(c,x,ty-8,24.6,0,TAU,.86,'#ffce8639')
  }else c.globalAlpha=.79;
  c.save();c.translate(x-(a===1?0:10),ty+(a===1?-6:6));
  brush(c,a,a===1?.67:a===2?.33:.4,a===1?-.26:.58,s.ink);
  c.restore();text(c,phases[a],x,ty+33,15.3,hot?cream:'#e1dabf',600);
  if(i<s.step){disk(c,x+20,ty-23,8,'#ffd782');c.translate(x+20,ty-23);path(c,'M-3 0L-1 3L4 -3',blue,1.8)}
  c.restore();
  if(i<num-1){
   c.save();c.translate(x+wide/2,ty-7);path(c,'M-3 -5L3 0L-3 5','#f4cf917b',1.5);c.restore()
  }
 }
 if(!ready){
  const label=tool===2?'点这里换金色':s.assist?'已放宽笔触':'找不到缺口？';
  const width=tool===2?192:151;
  rect(c,210-width/2,mid-18,width,36,18,'#06182cdb','#f4d38b95');
  if(tool===2){
   disk(c,210-width/2+23,mid,7,inks[s.ink][3]);text(c,inks[s.ink][0]+' · 换色',224,mid+1,15.7,cream)
  }else text(c,label,210,mid+1,15.5,cream)
 }
}

function card(pics,s){
 const w=1080,h=1620,d=w/420,H=h/d;
 const a=buffer('postcard',w,h),c=a.getContext('2d',{alpha:false});c.setTransform(d,0,0,d,0,0);c.lineJoin='round';c.lineCap='round';
 sky(c,pics,s.sky,H);
 const y=217,r=112;
 glow(c,210,y,r*1.5,r*1.5,'#ffd78396');glow(c,210,y,r*1.21,r*1.21,'#ffdb97ed');
 ring(c,210,y,r+10,.34,5.55,.57,'#ffe79ca9');
 for(let i=0;i<7;i++){
  const a=(i+.37)*.931;
  sparkle(c,210+(r+10)*cos(a),y+(r+10)*sin(a),i%3?2.6:4.5,cream,a)
 }
 c.save();c.translate(210,y);c.scale(r/150,r/150);
 disc(c,pics);metal(c,s,outline(s));c.restore();
 heading(c,s.L.name,55,32.5,'月出');
 c.fillStyle=vgrad(c,H-135,135,['#07142700','#071023b9']);c.fillRect(0,H-135,420,135);
 rect(c,10,10,400,H-20,1,null,'#ffe2a888',.74);
 text(c,s.L.verse,210,H-47,Math.min(20,343/s.L.verse.length),cream,'banner',['#07152a66',1.5]);
 for(let i=0;i<3;i++)sparkle(c,188+i*22,H-81,i===1?4.2:2.5,gold,0);
 return a
}
function create(pics){
 let cacheG,cacheSky=-1,cacheVersion=-1,cacheMarks,bg,moon,base,k,last=-1;
 function render(c,s,G){
  if(!bg||G!==cacheG||cacheSky!==s.sky){
   cacheSky=s.sky;cacheG=G;bg=backdrop(pics,G,s.sky)
  }
  const d=G.dpr<=1?1.65:2.12;
  if(!moon||cacheMarks!==s.marks||k!==d){
   cacheMarks=s.marks;k=d;cacheVersion=-1;base=bake(s,pics,d,true)
  }
  if(s.version!==cacheVersion){
   cacheVersion=s.version;moon=bake(s,pics,d,false,s.tool===3||s.tool===0?base:null)
  }
  c.save();c.lineCap='round';c.lineJoin='round';host.drawWorld(c,bg,0,0,420,G.H);
  spark(c,s,G);orbit(c,s,G);
  c.save();c.translate(210,G.cy);c.scale(G.scale,G.scale);c.rotate(s.spin);
  c.drawImage(moon,-160,-160,320,320);
  if(s.phase==='win'||s.tool===2){
   for(let i=0;i<4;i++){
    const idx=(Math.round(46*s.time)+Math.round(s.marks.length*.23*i))%s.marks.length,a=s.marks[idx];
    if(a.gold>.6)sparkle(c,a.x,a.y,5.5+2.3*sin(i+s.time*5),inks[s.ink][4],s.time)
   }
  }
  c.restore();
  panel(c,s,G);follower(c,s,G);dust(c,s,G);c.restore()
 }
 return {render,card:s=>card(pics,s)}
}
root.MoonPaint={layout,create,card}
})(root);
const MoonPaint=root.MoonPaint;


const {levels,chapters}=MoonBook,{inks,turn,clamp}=Kintsugi;
const {abs,max,min,hypot,floor}=Math;
const keep=host.data;
keep.inks=levels.map((l,i)=>clamp((keep.inks?.[i]??l.ink)|0,0,2));
keep.skies=levels.map((l,i)=>clamp((keep.skies?.[i]??l.sky)|0,0,6));
keep.records=levels.map((_,i)=>clamp(keep.records?.[i]|0,0,100));
let held=null,lastTouch=-1,liveAir=-1,album=null,touchCount=0;
const tones=[261.6256,293.6647,329.6276,391.9954,440,523.251,587.33,659.255,783.99,880];
const rootNote=[0,1,4,6];
const G=MoonPaint.layout(H,dpr,0,0);
const caption=max(G.cy+G.R+43,G.caption);
const art=MoonPaint.create(images);
function stopAir(){
 if(liveAir>=0)host.loop('air'+liveAir,0);
 liveAir=-1
}
function trigger(name,value){
 if(name==='touch'){
  if(s.time-lastTouch<.25)return;
  lastTouch=s.time;
  const start=rootNote[value];
  host.fx(name+value,1,tones[start+touchCount++%3]/tones[start])
 }else if(name==='beat')host.fx(name+((value+2)%9));
 else if(name==='tool'||name==='ink')host.fx(name+value);
 else if(name==='hint'||name==='sky')host.fx('tap');
 else{if(name==='begin')touchCount=0;host.fx(name)}
}
function event(name,value){
 trigger(name,value);
 if(name==='done'){host.buzz();stopAir()}
 if(name==='win'){
  const i=s.level-1;
  keep.records[i]=max(keep.records[i],s.grade);
  keep.inks[i]=s.ink;keep.skies[i]=s.sky;
  host.commit()
 }
}
const play=Kintsugi.studio(event),s=play.s;
function cancel(){held=null;play.lift();stopAir()}
function sound(){
 const gain=(s.held&&s.phase==='play')?(.012+.073*s.motion)*(s.contact?1:.4):0;
 if(!gain){stopAir();return}
 if(liveAir!==s.tool)stopAir();
 liveAir=s.tool;
 host.loop('air'+liveAir,gain/.78,.81+.24*s.motion)
}
function applyLook(p,kind){
 const a=p.s;
 if(kind==='ink')p.changeInk(a.ink+1);
 else p.sky();
 if(a.phase==='win'){
  const i=a.level-1;keep.inks[i]=a.ink;keep.skies[i]=a.sky;
  if(p!==play&&a.level===s.level&&s.phase==='win'){
   s.ink=a.ink;s.sky=a.sky;s.version++
  }
  host.commit()
 }
}
function postcard(a){host.present(art.card(a),a.L.name+' · '+inks[a.ink][0])}
function openAlbum(n){
 if(!keep.best[n-1]&&!(s.phase==='win'&&s.level===n)){host.showBoard();return}
 cancel();
 if(!album)album=Kintsugi.studio(trigger);
 album.archive(n,keep.inks[n-1],keep.skies[n-1],keep.best[n-1]||s.stars);
 host.showBoard()
}
function shift(by){
 const current=album.s.level;
 for(let i=1;i<36;i++){
  const n=(current-1+by*i+36)%36+1;
  if(keep.best[n-1]){openAlbum(n);return}
 }
}
function buttons(){
 const n=album.s.level,canMove=keep.best.some((a,i)=>a&&i!==n-1);
 const title='月册  '+String(n).padStart(2,'0')+' / 36';
 const list=[
  {x:18,w:117,y:H-75,label:'换墨 · '+inks[album.s.ink][0],choose:()=>applyLook(album,'ink')},
  {x:143,w:116,y:H-75,label:'换天 '+(album.s.sky+1)+' / 7',choose:()=>applyLook(album,'sky')},
  {x:267,w:135,y:H-75,label:'看明信片',choose:()=>postcard(album.s),main:true},
  {x:canMove?141:122,w:canMove?138:176,y:H-137,label:'返回原局',choose:()=>{album=null;host.showBoard()}}
 ];
 if(canMove){
  list.push({x:22,w:110,y:H-137,label:'上一幅',choose:()=>shift(-1)});
  list.push({x:288,w:110,y:H-137,label:'下一幅',choose:()=>shift(1)})
 }
 return {title,list}
}
function albumControls(){
 const {title,list}=buttons();
 const cy=G.cy+G.R+(H-137-G.cy-G.R)*.53;
 host.box(131,cy-17,158,34,17,'#061831d9','#e0be7ca8',.93);
 host.text(title,210,cy,16.1,'#ffeab7',700,144);
 for(const b of list){
  host.box(b.x,b.y,b.w,47,23.5,b.main?'#ffda88':'#061831e8',b.main?'#fff4b9':'#d5b779ab',1.06);
  host.text(b.label,b.x+b.w*.5,b.y+23.5,b.main?17:15.6,b.main?'#352311':'#ffebbb',700,b.w-12)
 }
}
return {
 reset(n){cancel();album=null;lastTouch=-1;play.reset(n,keep.inks[n-1],keep.skies[n-1])},
 tick(dt){
  if(album){album.tick(dt);return}
  play.tick(dt);sound()
 },
 draw(){
  ctx.save();ctx.setTransform(dpr,0,0,dpr,0,0);
  art.render(ctx,album?album.s:s,G);
  if(album)albumControls();
  ctx.restore()
 },
 input(type,X,Y,key){
  if(type==='cancel'){cancel();return}
  if(album){
   if(type==='down'){
    const b=buttons().list.find(v=>X>=v.x-3&&X<=v.x+v.w+3&&Y>=v.y-4&&Y<=v.y+51);
    if(b)b.choose()
   }
   return
  }
  if(s.phase==='win')return;
  const x=(X-210)/G.scale,y=(Y-G.cy)/G.scale;
  if(type==='down'){
   if(held!==null)return;
   if(abs(Y-caption)<24&&abs(X-210)<118){
    if(s.phase==='ready'){
     const m=play.tip();play.press(...turn(s,m.x,m.y));play.lift()
    }else if(s.tool===2)applyLook(play,'ink');else play.hint();
    return
   }
   if(Y>G.lower-38||hypot(x,y)>187){play.hint();return}
   held=key;play.press(x,y);return
  }
  if(held===null||held!==key)return;
  play.move(x,y);
  if(type==='up')cancel()
 },
 phase(){return album?'ready':s.phase==='turn'?'play':s.phase},
 stars(){return s.stars||0},
 summary(){return s.L.name+' · '+inks[s.ink][0]+' · 贴合 '+s.grade+'%'},
 levelName(n){return levels[n-1].name},
 chapterName(i){return chapters[i].name},
 extra(){return [
  {label:'换墨 · '+inks[s.ink][0],act(){applyLook(play,'ink');postcard(s)}},
  {label:'换天 '+(s.sky+1)+' / 7',act(){applyLook(play,'sky');postcard(s)}},
  {label:'看明信片',act(){postcard(s)}},
  {label:'我的月册',act(){openAlbum(s.level)}}
 ]},
 collection(n){openAlbum(n)},
 suspend:cancel,dispose(){cancel();album=null}
}

}
