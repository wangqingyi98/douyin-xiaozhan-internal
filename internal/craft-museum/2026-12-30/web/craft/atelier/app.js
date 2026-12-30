(async()=>{
'use strict';
const $=id=>document.getElementById(id),el=(name,tag='div')=>{const q=document.createElement(tag);q.className=name;return q};
const {max,min,abs,floor,round,pow,sin,cos,PI:P,exp,atan2,hypot}=Math,A=P*2;
const clamp=(v,a=0,b=1)=>max(a,min(b,v)),mix=(x,y,t)=>x+(y-x)*t;
const game=$('game'),area=$('surface'),controls=$('controls'),floating=$('floating'),modal=$('modal'),target=$('pot');
const table=$('table').getContext('2d'),dust=$('dust').getContext('2d');
table.scale(2,2);dust.scale(2,2);
document.documentElement.style.setProperty('--room','url("'+files.images.studio+'")');
document.documentElement.style.setProperty('--fire','url("'+files.images.furnace+'")');
const nextSvg='<svg width="18" height="18" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.9"><path d="M3 11h16m-6-6 6 6-6 6"/></svg>';
const paint=document.createElement('canvas');paint.width=1024;paint.height=512;
const pen=paint.getContext('2d',{willReadFrequently:true});
const patterns=['fish','plum','lake','lotus'],motifs=['鱼藻','梅枝','山水','荷花','手绘','双纹'];
const art={};
await Promise.all(Object.keys(files.images).map(k=>new Promise((resolve,reject)=>{
 const image=new Image();image.onload=()=>{art[k]=image;resolve()};image.onerror=()=>reject(Error('图案读取失败'));image.src=files.images[k]
})));
const lathe=makeLathe(target,paint),SEG=84;
const forms=[
 ['玉壶春',310,[[0,55],[.018,54],[.09,42],[.21,32],[.29,35],[.42,62],[.54,96],[.66,117],[.74,119],[.83,108],[.9,85],[.95,61],[.966,60],[.978,65],[1,66]]],
 ['梅瓶',328,[[0,38],[.032,39],[.056,30],[.085,34],[.135,82],[.21,115],[.30,120],[.48,103],[.69,76],[.87,61],[.94,63],[.974,68],[1,68]]],
 ['胆瓶',333,[[0,34],[.013,35],[.041,31],[.33,28],[.405,32],[.47,48],[.57,90],[.68,115],[.76,118],[.86,104],[.944,67],[.969,53],[.99,54],[1,54]]],
 ['花钵',207,[[0,141],[.018,145],[.05,144],[.105,136],[.25,145],[.4,150],[.58,142],[.74,119],[.9,82],[.94,69],[.975,71],[1,72]]],
 ['茶盏',157,[[0,150],[.016,151],[.04,149],[.2,141],[.38,130],[.58,110],[.82,76],[.9,52],[.935,50],[.97,51],[1,52]]],
 ['葫芦瓶',330,[[0,30],[.025,31],[.069,25],[.11,36],[.216,70],[.285,76],[.356,68],[.45,40],[.5,49],[.642,110],[.75,124],[.81,121],[.884,99],[.95,64],[.972,58],[1,59]]]
];
const names=[
 ['锦鳞逐浪','一枝早春','远岫归帆','荷风入户','春水一笔','鱼过花间'],
 ['鱼跃新岁','疏影横窗','雨过江南','莲叶田田','落笔藏香','岁寒二友'],
 ['塘中月','瓶中雪','渡口晚风','荷塘小暑','长颈花枝','并蒂春秋'],
 ['游鱼听雨','梅香暖阁','山居小景','蜻蜓点水','庭前留白','山花烂漫'],
 ['鱼戏杯沿','梅雪煎茶','湖上一盏','青莲入盏','茶席印记','春夏同席'],
 ['年年有余','梅开两度','云落双峰','莲生双福','一线穿云','锦绣满堂']
];
const words=['壹','贰','叁','肆','伍'],stages=['拉坯','画坯','施釉','守火','开窑'];
const stories=[
 '双手改变转动中的坯体。这里用一根手指控制一圈泥，收一收颈，或把腹部推得更饱满。',
 '用含钴色料在坯上画花。你能绕着器身继续画，浓淡与方向都会保留下来。',
 '青花的纹样藏在透明釉下。这里用上滑代替实际施釉，未烧的釉层会暂时遮住笔迹。',
 '真实窑火涉及气氛和烧成制度。这里把守窑缩成几次添柴，只模拟节奏与色泽变化。',
 '开窑要等冷却。滑动器物，沿着釉面转一圈，找找自己刚才画下的那一笔。'
];
function pattern(i){
 const data=forms[i][2],out=[];
 for(let j=0;j<=SEG;j++){
  const f=j/SEG;
  const ix=data.findIndex(p=>p[0]>=f);
  if(ix===0){out.push(data[0][1]);continue}
  const a=data[ix-1],b=data[ix],l=data[max(0,ix-2)],r=data[min(data.length-1,ix+1)];
  const t=(f-a[0])/(b[0]-a[0]),d=b[0]-a[0];
  let p1=(b[1]-l[1])/(b[0]-l[0])*d*.87,p2=(r[1]-a[1])/(r[0]-a[0])*d*.87;
  if((a[1]-l[1])*(b[1]-a[1])<=0)p1=0;if((b[1]-a[1])*(r[1]-b[1])<=0)p2=0;
  out.push((1-t)*(1-t)*((1+2*t)*a[1]+t*p1)+t*t*((3-2*t)*b[1]+(t-1)*p2))
 }
 return out
}
const templates=forms.map((f,i)=>pattern(i));
const orders=Array.from({length:36},(_,i)=>{
 const f=floor(i/6),motif=i%6;
 const band=round(SEG*(.16+((5*i+f)%12)*.05)),r=templates[f][band];
 const shift=(r>134?-1:r<40?1:(i%2?-1:1))*(12+((i*5)%9));
 return {id:i,form:f,band,shift,target:r+shift,tolerance:i<6?8:i<18?7:6,motif,title:names[f][motif],zone:[.63,.41,.56,.67,.5,.5][motif],request:motif===4?'画一笔自己的纹样':motif===5?'在器身印两种不同纹样':'把'+motifs[motif]+'印在'+(motif===1?'上半部':motif===3?'下半部':'器腹')}
});
function shapeIcon(i){
 const a=templates[i],h=forms[i][1],points=[];
 for(let j=0;j<=SEG;j+=2)points.push([180-a[j],(350-h)+j/SEG*h]);
 for(let j=SEG;j>=0;j-=2)points.push([180+a[j],(350-h)+j/SEG*h]);
 return '<svg width="44" height="44" viewBox="0 0 360 370"><path d="M'+points.map(q=>q.map(round).join(' ')).join(' L')+'Z" fill="currentColor"/><ellipse cx="180" cy="'+(350-h)+'" rx="'+(a[0]-4)+'" ry="6" fill="#825737"/></svg>'
}
let store={orders:Array(36).fill(0),shelf:[],mute:false,signature:''},persistent=true;
const recordKey='craft-kiln.one.v2';
try{const old=JSON.parse(localStorage.getItem(recordKey));
 if(old&&old.orders?.length===36&&Array.isArray(old.shelf))store=old
}catch{persistent=false}
function save(){
 try{localStorage.setItem(recordKey,JSON.stringify(store));persistent=true}
 catch{persistent=false}
}
let s,order=null,timer=0,gesture=null,clock=0,last=0,toastUntil=0,modalScreen='',completeTimer=0;
const signatureId=()=>String(Date.now())+'-'+String(Math.random()).slice(2,8);
let sound=null;const sounds={};let soundAt=-1;
function audio(){
 if(store.mute||sound)return;const Context=window.AudioContext||window.webkitAudioContext;
 if(!Context)return;
 try{
  sound=new Context();
  for(const [id,data] of Object.entries(files.sounds)){
   const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0));
   sounds[id]=sound.decodeAudioData(bytes.buffer).catch(()=>null)
  }
 }catch{}
}
function cue(name,gain=.58,rate=1){
 if(!sound||store.mute||!sounds[name])return;
 if(name==='slide'&&clock-soundAt<.27)return;if(name==='slide')soundAt=clock;
 sounds[name].then(b=>{if(!b||store.mute)return;const player=sound.createBufferSource(),g=sound.createGain();player.buffer=b;g.gain.value=gain;player.playbackRate.value=rate;player.connect(g);g.connect(sound.destination);player.start();player.onended=()=>{player.disconnect();g.disconnect()}}).catch(()=>{})
}
function toast(txt,seconds=1.7){$('status').textContent=txt;$('status').classList.add('lit');toastUntil=clock+seconds}
function resize(){
 const solo=innerWidth<=890||innerHeight<=670,pad=solo?0:34;
 const v=min((innerHeight-pad)/820,(innerWidth-(solo?0:466))/420,solo?1.53:1.36);
 $('mount').style.width=v*420+'px';$('mount').style.height=v*820+'px';game.style.transform='scale('+v+')'
}
window.addEventListener('resize',resize);resize();
function start(id=null){
 order=id===null?null:orders[id];gesture=null;
 const shape=order?.form??0;
 s={id:signatureId(),stage:0,form:shape,h:forms[shape][1],radii:templates[shape].slice(),angle:0,
  trim:0,spin:1,auto:true,yaw:.51,glaze:0,heat:0,fired:0,rough:0,hue:.51,via:null,brush:order?.motif<5?order.motif:0,
  history:[],marks:[],pressed:false,flame:.16,good:0,excess:0,fireTime:0,cooling:0,quality:0,saved:false,done:false,
  stretches:0,strokes:0,click:0,signature:store.signature||'',rate:0,phase:0,guideT:0,pulse:0};
 pen.clearRect(0,0,1024,512);lathe.markShape();lathe.markPaint();completeTimer=0;renderUI()
}
function setShape(form){
 s.form=form;s.radii=templates[form].slice();s.h=forms[form][1];s.stretches=0;s.angle=0;s.guideT=0;s.auto=true;s.spin=1;lathe.markShape();cue('drop',.52,.86);renderUI()
}
function reqOk(){
 if(!order)return true;
 const m=order.motif,marks=s.marks;
 if(m===5)return new Set(marks.filter(k=>k.tool<4).map(k=>k.tool)).size>=2;
 return marks.some(k=>k.tool===m&&(m===4||abs(k.v-order.zone)<.235))
}
function bodyOK(){
 if(!order)return true;
 const ideal=templates[order.form];
 const err=s.radii.reduce((sum,r,i)=>sum+abs(ideal[i]-r),0)/ideal.length;
 return s.form===order.form&&abs(s.radii[order.band]-order.target)<=order.tolerance&&err<20&&abs(s.h-forms[order.form][1])<30
}
function undoSnapshot(){
 s.history.push({pixels:pen.getImageData(0,0,1024,512),marks:s.marks.slice()});
 if(s.history.length>10)s.history.shift()
}
function undo(){
 const x=s.history.pop();if(!x){toast('没有更多笔迹了');return}
 pen.putImageData(x.pixels,0,0);s.marks=x.marks;lathe.markPaint();cue('tap',.4);renderUI()
}
function repeat(u,fn){for(const j of [-1,0,1])fn((u+j)*1024)}
function bands(){
 undoSnapshot();
 pen.save();pen.fillStyle='rgba(16,48,104,.86)';
 for(const [y,w] of [[12,4],[20,2],[475,2],[483,5]])pen.fillRect(0,y,1024,w);
 pen.restore();s.marks.push({tool:6,u:.5,v:.1});lathe.markPaint();cue('slide',.32,.91);toast('圈出上下两组弦纹')
}
function printMotif(u,v,r){
 undoSnapshot();
 const a=art[patterns[s.brush]],sz=clamp(133/r*160,152,310);
 const vh=clamp(173/s.h*512,219,358);
 const vv=clamp(v,vh/1024+.011,1-vh/1024-.011);
 pen.save();pen.globalAlpha=.94;
 repeat(u,x=>pen.drawImage(a,x-sz/2,vv*512-vh/2,sz,vh));pen.restore();
 s.marks.push({u,v:vv,tool:s.brush});s.click=clock;s.strokes++;lathe.markPaint();cue('stamp',.37,1.13)
}
function stroke(a,b){
 let du=b.u-a.u;if(du>.5)du--;if(du<-.5)du++;
 const dv=b.v-a.v,dist=hypot(du*1024,dv*512);
 const radius=clamp(5.5-.095*dist,1.8,5.7);
 const steps=max(1,Math.ceil(dist/2));
 pen.save();
 pen.fillStyle=s.brush===5?'#101010':'rgba(12,37,99,.61)';
 pen.globalCompositeOperation=s.brush===5?'destination-out':'source-over';
 for(let j=1;j<=steps;j++){
  const f=j/steps;
  repeat(a.u+du*f,x=>{pen.beginPath();pen.ellipse(x,(a.v+dv*f)*512,s.brush===5?20:radius,s.brush===5?19:radius*.91,0,0,A);pen.fill()})
 }
 pen.restore();lathe.markPaint()
}
function tidy(amt){
 for(let k=0;k<amt;k++){
  let a=s.radii.slice();
  for(let j=2;j<SEG-3;j++)s.radii[j]=.24*a[j-1]+.52*a[j]+.24*a[j+1]
 }
 lathe.markShape()
}
function go(stage){
 gesture=null;s.pressed=false;$('status').classList.remove('lit');toastUntil=-1;s.stage=stage;s.guideT=0;s.click=clock;
 if(stage===0){s.trim=0;s.glaze=s.heat=0;s.auto=true}
 if(stage===1){s.trim=1;s.glaze=0;s.auto=false;s.yaw=0;s.spin=0;tidy(2)}
 if(stage===2){s.auto=true;s.glaze=0}
 if(stage===3){s.auto=false;s.glaze=1;s.fireTime=0;s.flame=.14;s.excess=s.good=s.heat=s.cooling=0}
 if(stage===4){
  const front=s.marks.find(x=>x.tool<5);
  s.fired=1;s.heat=0;s.auto=false;s.spin=0;s.yaw=.5;
  s.angle=(.5-(front?.u??.5))*A-.135;s.done=true;s.quality=1+(s.excess<1.15?1:0)+(s.excess<.38&&s.fireTime<17?1:0);
  if(order){store.orders[order.id]=max(store.orders[order.id],s.quality);save()}cue('win',.48)
 }
 if(stage!==4)cue('bell',.37,1+stage*.09);
 renderUI()
}
function advance(){
 if(s.stage===0){
  if(order&&!bodyOK()){
   toast(s.form!==order.form?'请选 '+forms[order.form][0]:abs(s.h-forms[order.form][1])>=30?'高度偏差太多，点还原再试试':abs(s.radii[order.band]-order.target)<=order.tolerance?'轮廓偏差太多，点还原再试试':'在金线处推拉，调到绿灯再画');return
  }
  go(1)
 }else if(s.stage===1){
  if(!s.marks.some(x=>x.tool<5)){toast('先在瓶身留一笔');return}
  if(!reqOk()){toast(order.request);return}
  go(2)
 }else if(s.stage===2){
  if(s.glaze<.93){toast('从器底向上抹到瓶口');return}
  go(3)
 }else if(s.stage===3&&s.cooling>1.5)go(4)
}
function about(){
 show('手艺与简化','<p>以景德镇青花瓷为灵感的互动体验。真实生产中，从原料加工到选瓷，涉及许多不同的手艺人。</p><h3>青花为什么在釉下？</h3><p>先在胎体上用含钴色料描绘纹样，再施透明釉、高温烧成。这里把修坯并入拉坯后的自动整理，用手势模拟绘画和施釉。</p><h3>游戏做了哪些简化？</h3><p>火力区间、烧成时长、星级和成色是游戏规则。冷却经过快进。窑室画面、图样与转盘是原创示意，不能用作烧成指导。自由创作可以随心改变轮廓，做委托时请按要求选器形、落纹样。</p><p>瓷架和落款存在当前浏览器。重要的作品建议另存为图片。</p><p>资料出处　<a href="https://www.ihchina.cn/project_details/14270/" target="_blank" rel="noopener noreferrer">中国非物质文化遗产网</a>　<a href="https://www.dpm.org.cn/lemmas/239391.html" target="_blank" rel="noopener noreferrer">故宫博物院</a></p>')
}

function btn(action,label,cls='',data=''){return '<button type="button" data-act="'+action+'" class="'+cls+'" '+data+'>'+label+'</button>'}
function openOrders(){
 const count=store.orders.filter(Boolean).length;
 let content='<p>已完成 '+count+' / 36 单。选一件器形，照客人的心愿落笔。选择新委托会重新开始制作。</p>'+btn('free','自由拉坯','solid');
 forms.forEach(([name],i)=>{
  content+='<h3>'+words2(i+1)+' · '+name+'</h3><div class="g">'+orders.slice(i*6,i*6+6).map((o,j)=>{
   const value=store.orders[o.id];
   return btn('order',o.title+'<b>'+(value?'★'.repeat(value):motifs[o.motif])+'</b>',(value?'done ':'')+(order?.id===o.id?'chosen':''),'data-val="'+o.id+'"')
  }).join('')+'</div>'
 });
 show('三十六份委托',content)
}
const words2=n=>String(n).padStart(2,'0');
function escapeText(s){
 const tmp=document.createElement('span');tmp.textContent=s;
 return tmp.innerHTML.replaceAll('"','&quot;').replaceAll("'",'&#39;')
}
function show(title,html){
 gesture=null;s.pressed=false;
 modal.hidden=false;modalScreen=title;
 modal.innerHTML='<section class="sheet" role="dialog" aria-modal="true" aria-label="'+escapeText(title)+'"><div class="bar"><h2>'+escapeText(title)+'</h2>'+btn('close','×','close','aria-label="关闭"')+'</div>'+html+'</section>';modal.querySelector('.close').focus({preventScroll:true})
}
function close(){modal.hidden=true;modal.innerHTML='';modalScreen='';last=0}
function showShelf(){
 const cards=store.shelf.map((x,i)=>btn('photo','<img alt="已收藏的青花器" src="'+escapeText(x.pic)+'">'+escapeText(x.title)+'<b>'+escapeText(x.date)+'</b>','','data-val="'+i+'"')).join('');
 show('我的瓷架',cards?'<p>最近的十二件作品 · 点开可以保存图片。</p><div class="g photos">'+cards+'</div>':'<p>第一件瓷器会是什么样子？<br>亲手开窑后，点「收进瓷架」就能留下来。</p>'+btn('close','回到窑边','solid'))
}
function stampText(){
 const t=String(s.signature||'').trim();return t?Array.from(t).slice(0,4).join(''):'青花'
}
function workName(){return order?order.title:forms[s.form][0]+' · '+(motifs[s.marks.find(v=>v.tool<5)?.tool]||'手绘')}
function capture(full){
 const poster=document.createElement('canvas');poster.width=full?1000:520;poster.height=full?1250:650;
 const c=poster.getContext('2d'),f=poster.width/500;c.scale(f,f);
 c.drawImage(art.studio,0,143,621,776,0,0,500,625);
 const shade=c.createLinearGradient(0,0,0,625);
 shade.addColorStop(0,'#180f09bc');shade.addColorStop(.45,'#35292120');shade.addColorStop(.82,'#19100b87');shade.addColorStop(1,'#100c0bc9');
 c.fillStyle=shade;c.fillRect(0,0,500,625);
 c.save();c.translate(250,501);c.scale(1,.16);
 const g=c.createRadialGradient(0,3,13,0,3,186);g.addColorStop(0,'#170f0abd');g.addColorStop(1,'#190d0900');c.fillStyle=g;c.fillRect(-200,-200,400,400);c.restore();
 const r=clamp(360/s.h,1.02,1.31);
 lathe.draw(s);c.drawImage(target,250-210*r,498-414*r,420*r,464*r);
 c.fillStyle='#ffeac5';c.textBaseline='middle';c.textAlign='left';c.font='600 22px SimSun,serif';c.fillText('一 窑 青 花',32,43);
 c.font='600 28px SimSun,serif';c.fillText(workName(),32,565,320);
 c.font='14px Body,sans-serif';c.fillStyle='#ffe1b0';c.fillText('手 艺 体 验 馆    /    '+forms[s.form][0],32,595);
 c.fillStyle='#b34227';c.fillRect(403,530,66,66);c.strokeStyle='#ffe0aa';c.strokeRect(407,534,58,58);
 const sig=Array.from(stampText());c.textAlign='center';c.fillStyle='#fff0cf';
 if(sig.length<=2){c.font='bold 25px SimSun,serif';c.fillText(sig.join(''),436,565,52)}
 else{c.font='bold 23px SimSun,serif';sig.forEach((t,i)=>c.fillText(t,449-floor(i/2)*26,551+(i%2)*26,24))}
 return poster.toDataURL(full?'image/png':'image/jpeg',.87)
}
function download(data,title){
 const a=document.createElement('a');a.href=data;a.download='一窑青花-'+title+(data.includes('image/png')?'.png':'.jpg');
 document.body.appendChild(a);a.click();a.remove();cue('tick')
}
function collect(){
 if(!s.done)return;
 const entry={id:s.id,title:workName(),date:new Date().toLocaleDateString('zh-CN'),pic:capture(false)};
 store.shelf=store.shelf.filter(item=>item.id!==entry.id);store.shelf.unshift(entry);store.shelf.length=min(12,store.shelf.length);
 store.signature=s.signature;save();s.saved=true;
 cue('bell');toast(persistent?'收进瓷架了':'本轮已收藏，建议另存图片');renderUI()
}
function showPhoto(i){
 const entry=store.shelf[i];if(!entry)return;
 show(entry.title,'<img class="preview" alt="瓷器留影" src="'+escapeText(entry.pic)+'">'+btn('savepic','保存这张留影','solid','data-val="'+i+'"')+btn('shelf','‹ 回到瓷架','source'))
}
function soundButton(){
 $('sound').innerHTML='<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9h4l5-5v16l-5-5H3Z"/>'+(store.mute?'<path d="M16 9l6 6m0-6-6 6"/>':'<path d="M16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>')+'</svg>';
 $('sound').setAttribute('aria-pressed',String(!store.mute))
}
function renderUI(){
 const k=s.stage;
 game.classList.toggle('burning',k===3);
 $('stageNo').textContent=words[k];$('stageName').textContent=stages[k];$('stageStory').textContent=stories[k];
 Array.from($('steps').children).forEach((q,i)=>q.className=i===k?'current':i<k?'past':'');
 soundButton();floating.innerHTML='';
 let str='',instruction='',sub='';
 const row=html=>'<div class="row">'+html+'</div>';
 const basic=(text,back='上一步')=>row(btn('back',back,'soft')+btn('next',text+nextSvg,'primary wide'));
 const icon=i=>i===4?'<svg viewBox="0 0 44 44"><path d="M13 30L34 5Q36 3 39 6L20 33" fill="#b78446" stroke="#ffdf9f" stroke-width="2"/><path d="M14 27Q6 27 6 40Q24 38 20 32Z" fill="#fae8c9"/><path d="M6 40L9 34L12 39" fill="#1e4390"/></svg>':'<svg viewBox="0 0 44 44"><path d="M7 27L26 6L40 19L21 38L14 38L5 30Z" fill="#f6dcb9"/><path d="M7 27L15 18L29 31L21 38H14L5 30Z" fill="#af7560"/><path d="M21 38H38" stroke="#f2d1b7" stroke-width="2"/></svg>';
 if(k===0){
  instruction='按住器身，向内收或向外拉';
  sub=order?'委托 '+words2(order.id+1)+'　'+order.title+' · '+forms[order.form][0]:'先选器形，或直接从眼前这件开始';
  if(order)instruction='对准金线调器形，变绿后去画花';
  str='<div class="choices">'+forms.map(([label],i)=>btn('form',shapeIcon(i)+label+(order?.form===i?'<em>所需</em>':''),'choice'+(s.form===i?' selected':''),'data-val="'+i+'" aria-pressed="'+(s.form===i)+'"')).join('')+'</div>'+row(btn('resetshape','还原','soft')+btn('next','修坯，去画花'+nextSvg,'primary wide'));
  floating.innerHTML=btn('spin',s.auto?'Ⅱ　停转':'↻　转动','spin-btn')
 }else if(k===1){
  instruction=s.brush<4?'轻点器身，印上'+motifs[s.brush]:s.brush===4?'在器身上直接落笔':'擦掉不想留下的笔迹';
  sub=order?order.request+'　·　左右划空处可转动':'左右划空处转动，换个角度接着画';
  str='<div class="choices">'+patterns.concat(['brush','erase']).map((id,i)=>btn('brush',(i<4?'<img alt="" src="'+files.images[id]+'">':icon(i))+(i===5?'橡皮':motifs[i]),'choice'+(s.brush===i?' selected':''),'data-val="'+i+'" aria-pressed="'+(s.brush===i)+'"')).join('')+'</div>'+row(btn('back','拉坯','soft')+btn('undo','撤销','soft')+btn('next','去施釉'+nextSvg,'primary wide'));
  floating.innerHTML=btn('spin',s.auto?'Ⅱ　停转':'↻　转动','spin-btn')+btn('bands','加弦纹','spin-btn extra')
 }else if(k===2){
  instruction='从器底往上滑，施一层透明釉';sub='坯上的纹样先隐去，烧好后会再显色';
  str='<div class="meter"><div class="label"><span>釉层覆盖</span><span id="percent">0%</span></div><div class="track"><i class="fill" id="coat" style="width:0%"></i></div></div>'+basic('送入窑中','改画')
 }else if(k===3){
  if(s.cooling>0){
   instruction=s.cooling>1.5?'窑已冷却，来看看成色':'收火，等窑冷却';sub='冷却过程已加快';
   str='<div class="caption">开窑后可转动器身，查看自己的落笔。</div>'+row(btn('next',s.cooling>1.5?'开 窑':'正在冷却…','primary',s.cooling>1.5?'':'disabled'))
  }else{
   instruction='按住添柴，松手让火势回落';sub='把白针稳在金色区内，累计 3 秒';
   str='<div class="meter"><div class="label"><span id="fireText">等你添柴</span><span id="fireCount">0.0 / 3 秒</span></div><div class="track"><i class="zone"></i><i class="pin" id="needle"></i></div></div>'+row(btn('stoke','按 住 添 柴','primary hot','id="stoke"'))
  }
 }else{
  instruction='开窑了，转一转看釉色';
  sub=order?'委托完成　'+order.title+'　'+'★'.repeat(s.quality):'你亲手做的第 '+(store.shelf.filter(x=>x.id!==s.id).length+1)+' 件青花';
  const desc=s.hue>.72?'暖玉色':s.hue<.38?'清透青白':'温润白釉';
  str='<div class="signature"><div><strong>'+workName()+'</strong><small>'+desc+'　·　'+forms[s.form][0]+'</small></div><label>图上落款<input id="mark" maxlength="4" aria-label="作品图片落款" placeholder="至多四字" value="'+escapeText(s.signature)+'"></label></div>'+
  row(btn('again',order?'下一单':'再做一件','soft')+btn('download','存图片','soft')+btn('collect',s.saved?'更新收藏':'收进瓷架','primary'));
  floating.innerHTML=btn('spin',s.auto?'Ⅱ　停转':'↻　转动','spin-btn')
 }
 $('guide').textContent=instruction;$('brief').textContent=sub;controls.innerHTML=str;
 if($('mark'))$('mark').addEventListener('input',e=>{s.signature=e.target.value});
 if($('stoke'))bindFire($('stoke'));
 updateMeter()
}
function updateMeter(){
 if(s.stage===2){
  $('percent').textContent=round(s.glaze*100)+'%';$('coat').style.width=(s.glaze*100).toFixed(2)+'%'
 }
 if(s.stage===3&&!s.cooling&&$('needle')){
  $('fireText').textContent=!s.fireTime?'等你添柴':s.flame<.43?'火小了，按住添柴':s.flame>.74?'火旺了，快松手':'正合适';
  $('fireCount').textContent=s.good.toFixed(1)+' / 3 秒';
  $('needle').style.left=clamp(s.flame,.005,.995)*100+'%'
 }
}
function bindFire(b){
 function fire(on){
  if(s.stage!==3||s.cooling)return;
  if(on){audio();s.pressed=true;cue('hiss',.44,.74);b.classList.add('firing')}
  else{s.pressed=false;b.classList.remove('firing')}
 }
 b.addEventListener('pointerdown',event=>{if(s.pressed)return;try{b.setPointerCapture(event.pointerId)}catch{}fire(true)});
 for(let type of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(type,()=>fire(false));
 b.addEventListener('keydown',e=>{if(e.code==='Space'||e.code==='Enter'){e.preventDefault();if(!e.repeat)fire(true)}});
 b.addEventListener('keyup',e=>{if(e.code==='Space'||e.code==='Enter')fire(false)})
}
document.addEventListener('click',e=>{
 const q=e.target.closest('button');if(!q){if(e.target===modal)close();return}
 const act=q.dataset.act,index=Number(q.dataset.val);
 if(act!=='stoke'){audio();cue('tap',.24)}
 switch(act){
  case 'about':about();break;
  case 'orders':openOrders();break;
  case 'shelf':showShelf();break;
  case 'photo':showPhoto(index);break;
  case 'savepic':{const z=store.shelf[index];download(z.pic,z.title);break}
  case 'close':close();break;
  case 'free':close();start();break;
  case 'order':close();start(index);break;
  case 'form':setShape(index);break;
  case 'resetshape':setShape(s.form);break;
  case 'brush':toastUntil=0;s.brush=index;s.auto=false;s.yaw=0;renderUI();break;
  case 'spin':s.auto=!s.auto;s.yaw=0;renderUI();break;
  case 'undo':undo();break;
  case 'bands':bands();break;
  case 'back':go(max(0,s.stage-1));break;
  case 'next':advance();break;
  case 'again':if(order)start((order.id+1)%36);else start();break;
  case 'collect':collect();break;
  case 'download':download(capture(true),workName());break;
  case 'sound':store.mute=!store.mute;soundButton();save();if(!store.mute){audio();cue('bell',.38)}break;
 }
});
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.hidden)close()});

function locate(e){
 const rect=target.getBoundingClientRect();
 const x=(e.clientX-rect.left)/rect.width*420,y=(e.clientY-rect.top)/rect.height*464;
 return {x,y,...lathe.map(s,x,y)}
}
function changeGlaze(p){
 const value=clamp((414-p.y+17)/s.h);
 if(gesture&&!gesture.soaked){
  if(value>s.glaze+.19){if(!gesture.advised){gesture.advised=true;toast('从器底的亮线处开始往上提')}return}
  gesture.soaked=true;toastUntil=0
 }
 if(value>s.glaze){s.glaze=value;if(value>.96)s.glaze=1;updateMeter();cue('slide',.19,.63)}
}
function pointer(e){
 if(!modal.hidden||s.stage===3)return;
 e.preventDefault();const p=locate(e);
 if(e.type==='pointerdown'){
  if(gesture)return;
  audio();try{area.setPointerCapture(e.pointerId)}catch{}
  const side=Math.sign(p.x-210)||1;
  let kind='rotate';
  if(s.stage===0&&p.v>-.11&&p.v<1.055&&abs(p.x-210)<p.r+39)kind='shape';
  if(s.stage===1&&p.visible)kind=s.brush<=3?'print':'ink';
  if(s.stage===2)kind='glaze';
  gesture={id:e.pointerId,kind,p,side,down:p,startH:s.h,radii:s.radii.slice(),prevT:clock,moved:0,swirl:s.auto};s.yaw=0;
  if(kind==='ink'||kind==='print'||kind==='rotate'){
   s.auto=false;
   if(floating.firstElementChild)floating.firstElementChild.textContent='↻　转动'
  }
  if(kind==='ink'){
   undoSnapshot();
   if(s.brush===4)s.marks.push({u:p.u,v:p.v,tool:4});stroke(p,p);s.strokes++
  }
  if(kind==='glaze')changeGlaze(p);
  if(kind==='shape')cue('slide',.32,.68);
  s.guideT=9;
  return
 }
 const f=gesture;if(!f||e.pointerId!==f.id)return;
 if(e.type==='pointercancel'||e.type==='lostpointercapture'){
  if(f.kind==='shape'){s.radii=f.radii;s.h=f.startH;lathe.markShape()}
  if(f.kind==='ink')undo();
  gesture=null;return
 }
 const dx=p.x-f.p.x,dy=p.y-f.p.y;f.moved+=hypot(dx,dy);
 const dt=clamp(clock-f.prevT,.01,.07);f.prevT=clock;
 if(f.kind==='shape'){
  if(f.moved>1.4){
   let center=clamp(p.v,.01,.953);
   const sigma=clamp(23/s.h,.059,.145);
   const push=clamp(dx*f.side*.86,-66,66);
   for(let i=0;i<=SEG;i++){
    let v=i/SEG,z=(v-center)/sigma;
    let weight=exp(-z*z*.5)-.135*exp(-z*z*.097);
    const foot=clamp((1-v)*13);
    s.radii[i]=clamp(s.radii[i]+push*weight*foot,18,163)
   }
   if(abs(dy)>abs(dx)*.72){
    const diff=dy*(1-center)*.69,nh=clamp(s.h-diff,115,354);
    const mul=pow(s.h/nh,.27);
    for(let i=0;i<SEG-2;i++)s.radii[i]=clamp(s.radii[i]*mul,18,163);
    s.h=nh
   }
   tidy(1);s.stretches++;cue('slide',.16,.92)
  }
 }else if(f.kind==='rotate'){
  s.angle+=dx*.012;if(abs(dx)>.01)s.yaw=clamp(dx*.012/dt,-4,4)
 }else if(f.kind==='ink'&&p.visible){
  if(f.p.visible)stroke(f.p,p);else stroke(p,p);
  if(f.moved>5)cue('slide',.135,1.7)
 }else if(f.kind==='glaze')changeGlaze(p);
 f.p=p;
 if(e.type==='pointerup'){
  if(f.kind==='print')printMotif(f.down.u,clamp(f.down.v),f.down.r);
  if(f.kind==='shape'){tidy(3);if(f.moved<4)toast('左右推拉改变轮廓，上下拖动调高度')}
  if(f.kind==='glaze'&&s.glaze>=.93){s.glaze=1;cue('good');toast('釉已铺满，可以入窑了')}
  if(f.kind==='rotate'&&f.moved<3&&s.stage===1)toast('把纹样印在器身上');
  if(f.kind==='ink'&&s.brush===5){
   // A fully erased decoration must be drawn again before glazing.
   const data=pen.getImageData(0,0,1024,512).data;let any=false;
   for(let j=3;j<data.length;j+=4)if(data[j]>32){any=true;break}
   if(!any)s.marks=[]
  }
  gesture=null
 }
}
for(const event of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture'])area.addEventListener(event,pointer,{passive:false});
area.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('visibilitychange',()=>{last=0;s.pressed=false;gesture=null;$('stoke')?.classList.remove('firing')});
function step(dt){
 clock+=dt;s.guideT+=dt;if(clock>toastUntil)$('status').classList.remove('lit');
 const targetSpin=s.auto?(s.stage===4?.205:s.stage===2?.77:.63):0;
 s.spin=mix(s.spin,targetSpin,1-exp(-dt*5.85));
 if(!gesture||gesture.kind==='shape'||gesture.kind==='glaze'){s.angle+=(s.spin+s.yaw)*dt;s.yaw*=exp(-3.75*dt)}
 if(abs(s.angle)>A)s.angle%=A;
 if(s.stage===3){
  if(s.cooling){
   const before=s.cooling;s.cooling+=dt;
   s.heat=clamp(1-s.cooling*.71);
   if(before<=1.5&&s.cooling>1.5){renderUI();cue('good',.48)}
   return
  }
  if(s.pressed||s.fireTime){
   s.fireTime+=dt;s.flame=clamp(s.flame+dt*(s.pressed?.46:-.354),.09,1);
   if(s.flame>=.43&&s.flame<=.74)s.good+=dt;
   else if(s.flame>.74)s.excess+=dt;
   if(s.good>=3){
    s.cooling=.001;s.pressed=false;s.good=3;s.hue=clamp(.25+s.excess*.56,.19,.94);s.rough=clamp(s.excess);
    renderUI();cue('bell',.6,.83);return
   }
  }
  s.heat=clamp(.24+s.flame*.63+.025*sin(clock*21));updateMeter()
 }
}
function linear(c,x1,y1,x2,y2,...colors){
 const g=c.createLinearGradient(x1,y1,x2,y2);colors.forEach((color,j)=>g.addColorStop(j/(colors.length-1),color));return g
}
function ellipse(c,x,y,a,b,fill,stroke,width=1){
 if(!(a>0&&b>0))return;
 c.beginPath();c.ellipse(x,y,a,b,0,0,A);
 if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
}
function soft(c,x,y,w,h,color){
 c.save();c.translate(x,y);c.scale(1,h/w);
 const g=c.createRadialGradient(0,0,0,0,0,w);g.addColorStop(0,color);g.addColorStop(.4,color);g.addColorStop(1,'rgba(18,9,4,0)');
 ellipse(c,0,0,w,w,g);c.restore()
}
let cachedWheel=null;
function drawWheel(){
 if(cachedWheel){table.drawImage(cachedWheel,0,0,420,820);return}
 const cv=document.createElement('canvas');cv.width=840;cv.height=1640;
 const c=cv.getContext('2d');c.scale(2,2);
 soft(c,219,610,236,57,'#110904cb');
 c.save();c.translate(210,559);
 const wood=linear(c,-191,0,190,0,'#362016','#76472f','#a57958','#613d28','#462617','#6c462e','#221310');
 c.fillStyle=wood;
 for(let j=0;j<38;j++){
  let w=161+j*.37;
  if(j>29)w=178;
  ellipse(c,0,63-j,w,34,wood,j%4===0?'#1d0c0566':null,.68)
 }
 ellipse(c,0,26,193,36,'#3d2416','#1d0c06',1.5);
 c.fillStyle=linear(c,-192,0,191,0,'#241a13','#ac8961','#654a30','#443220','#21170f','#553b20','#23170e');c.fillRect(-193,2,386,21);
 for(let j=22;j>=5;j--)ellipse(c,0,j,193,35,c.fillStyle,j===17||j===7?'#20140c':null,1.5);
 const metal=linear(c,-200,0,181,0,'#c9955f','#e9c58a','#8b714a','#dbb575','#795330','#51381f');
 ellipse(c,0,4,194,35,metal,'#342112',1.5);
 ellipse(c,0,1,194,35,'#6b4e31',metal,3);
 const pad=linear(c,-150,-18,150,31,'#b08d68','#caac86','#8e6b4b','#61472f','#705339');
 ellipse(c,0,0,189,33.8,pad);
 for(let j=0;j<91;j++){
  let r=20+j*1.83;
  ellipse(c,0,0,r,r*.178,null,j%5===0?'#3c2516a8':j%2?'#fcd39340':'#2b1c1050',j%5===0?.85:.42)
 }
 c.restore();cachedWheel=cv;table.drawImage(cv,0,0,420,820)
}
function drawScene(){
 table.clearRect(0,0,420,820);
 if(s.stage!==3){
  drawWheel();
  table.save();table.translate(210,559);table.scale(1,.182);
  for(let i=0;i<15;i++){
   const r=134+(i*29)%55,a=s.angle+i*1.32;
   table.beginPath();table.arc(0,0,r,a,a+.09+(i%5)*.025);table.strokeStyle=i%2?'#ffe6ae62':'#38231252';table.lineWidth=1.65;table.stroke()
  }table.restore()
 }else{
  const light=table.createRadialGradient(205,451,23,205,451,306);
  light.addColorStop(0,'rgba(255,177,42,'+s.heat*.82+')');light.addColorStop(1,'rgba(254,72,8,0)');
  table.fillStyle=light;table.fillRect(0,0,420,658);
  table.fillStyle='rgba(16,9,6,'+(s.cooling?clamp(s.cooling*.39,0,.69):.29-s.heat*.23)+')';
  table.fillRect(0,0,420,820);
  // A round refractory setter remains in the kiln, in place of the wooden turntable.
  const setter=linear(table,36,0,392,0,'#815132','#c9975c','#e7b072','#b06732','#944f28');
  ellipse(table,210,578,163,24,'#774423');table.fillStyle=setter;table.fillRect(47,560,326,18);
  ellipse(table,210,560,163,25,setter,'#ffbf86',1);
  ellipse(table,210,561,141,20,'#47211166')
 }
 const radius=s.radii[SEG];soft(table,212,563,radius*1.78,23,'#221008bd');
 soft(table,211,561,radius*1.2,15,'#211109af')
}
function guideArrow(c,x,y,angle,amount=1){
 c.save();c.translate(x,y);c.rotate(angle);
 c.strokeStyle='#fff1ca';c.lineWidth=2.6;c.lineCap=c.lineJoin='round';c.globalAlpha=amount;
 c.shadowColor='#221005a6';c.shadowBlur=4;
 c.beginPath();c.moveTo(-11,0);c.lineTo(10,0);c.moveTo(4,-6);c.lineTo(10,0);c.lineTo(4,6);c.stroke();c.restore()
}
function overlay(){
 const c=dust;c.clearRect(0,0,420,820);
 if(s.stage===0&&order){
  const v=order.band/SEG,r=s.radii[order.band],to=order.target,match=bodyOK(),dir=to>r?1:-1;
  const y=559-(1-v)*s.h*.9879,paint=match?'#9bffc3':'#ffda83';
  c.save();c.lineCap='round';c.setLineDash([5,5]);
  ellipse(c,210,y,to,to*.155,null,'#21150e80',3.7);ellipse(c,210,y,to,to*.155,null,paint,2);
  c.setLineDash([]);
  for(let a of [-1,1]){
   const x=210+to*a;
   c.beginPath();c.moveTo(x,y-16);c.lineTo(x,y+16);c.lineWidth=5;c.strokeStyle='#31180b87';c.stroke();
   c.lineWidth=3;c.strokeStyle=paint;c.stroke();
   if(!match)guideArrow(c,210+a*min(192,max(to,r)+21+3*sin(clock*4)),y,dir*a>0?0:P)
  }
  c.fillStyle='#28180de2';c.beginPath();c.roundRect(156,y-15,108,30,13);c.fill();
  c.fillStyle=paint;c.textAlign='center';c.textBaseline='middle';c.font='15px Body,sans-serif';
  c.fillText(match?'轮廓合适':s.form!==order.form?'选'+forms[order.form][0]:abs(to-r)<=order.tolerance?'还原再试':dir<0?'向里收':'向外推',210,y+.5);
  c.restore()
 }
 if(s.stage===0&&!order&&s.guideT<6&&!gesture&&!s.stretches){
  const v=.55,r=s.radii[round(SEG*v)],y=559-(1-v)*s.h*.988;
  const pulse=.75+.22*sin(3.4*clock);
  for(let a of [-1,1]){
   const x=210+(r+21+4*sin(3.4*clock))*a;
   ellipse(c,x,y,18,18,'#42281986','#fff3cf9c',1);
   guideArrow(c,x,y,a>0?P:0,pulse)
  }
 }
 if(s.stage===2&&s.glaze<.975){
  const y=559-s.h*.9879*s.glaze,r=s.radii[round((1-s.glaze)*SEG)];
  ellipse(c,210,y,r+3,(r+3)*.155,null,'#fff1c7c4',1.9);
  const v=(clock*.61)%1;
  for(let j=0;j<3;j++)guideArrow(c,210,535-v*max(80,s.h-50)-j*13,-P/2,.6*sin(v*P));
  for(let i=1;i<=9&&s.glaze>.02;i++){
   let a=i*.32,q=sin(i*23+clock*.9);
   ellipse(c,210+r*cos(a),y+.155*r*sin(a)+q+4,2.7,5.4+q*2,'#ffe9bdd5')
  }
 }
 if(s.stage===3){
  if(!s.cooling){
   for(let i=0;i<42;i++){
    let z=(i*.73+clock*(.34+(i%6)*.057))%1;
    const x=(i%2===0?54:370)+27*sin(i*4.1+2*z)+(i%2===0?1:-1)*z*37;
    const y=565-z*325;
    c.fillStyle='rgba(255,213,116,'+clamp(s.heat*1.2*(1-z))+')';
    c.fillRect(x,y,1+(i%3)*.5,3+i%4)
   }
  }else{
   // Cooling closes the view briefly; the vessel is revealed only after the player opens the kiln.
   const a=clamp(s.cooling*1.65,0,.98);
   c.globalAlpha=a;
   const g=linear(c,0,237,0,612,'#22140f','#462821','#663621','#281610');
   c.fillStyle=g;c.beginPath();c.moveTo(22,628);c.lineTo(22,340);c.bezierCurveTo(22,106,398,106,398,340);c.lineTo(398,628);c.closePath();c.fill();
   c.save();c.clip();
   for(let y=153,j=0;y<640;y+=32,j++){
    for(let x=-31-(j%2)*45;x<430;x+=92){
     const light=sin(j*4+x)*.038;
     c.fillStyle=light>0?'rgba(237,149,92,'+light*2+')':'rgba(20,9,3,'+(-light)*3+')';c.fillRect(x,y,90,30);
     c.strokeStyle='#180e08a1';c.lineWidth=2;c.strokeRect(x,y,90,30)
    }
   }c.restore();
   c.fillStyle='#ffd799';c.font='bold 26px SimSun,serif';c.textAlign='center';c.fillText(s.cooling>1.5?'可 开 窑':'冷 却 中',210,398);c.globalAlpha=1
  }
 }
 if(s.stage===4){
  const a=clock-s.click;
  if(a<.82){
   c.fillStyle='rgba(255,236,194,'+(.86*(1-a/.82)**2)+')';c.fillRect(0,0,420,820)
  }
 }
 if(gesture?.kind==='shape'){
  const p=gesture.p;
  ellipse(c,p.x,145+p.y,18,18,'#ffead131','#ffecd4b0',1)
 }
}
let lastUi=-1;
function frame(ms){
 const dt=last?clamp((ms-last)/1000,0,.05):.016;last=ms;
 if(modal.hidden&&!document.hidden){
  step(dt);drawScene();lathe.draw(s);overlay()
 }
 requestAnimationFrame(frame)
}
start();$('loading').remove();
if(new URLSearchParams(location.search).get('test')==='1'){
 window.workshopRead=()=>({stage:s.stage,shape:s.form,height:s.h,radius:s.radii.slice(),angle:s.angle,mode:lathe.mode,marks:s.marks.slice(),flame:s.flame,glaze:s.glaze,hot:s.heat,held:s.pressed,time:s.fireTime,good:s.good,cooling:s.cooling,stars:s.quality,order:order?.id,request:order?{band:order.band,goal:order.target,offset:order.shift,tolerance:order.tolerance,ok:bodyOK(),decorated:reqOk()}:null,orderDone:store.orders.filter(Boolean).length,items:store.shelf.length})
}
requestAnimationFrame(frame)
})().catch(e=>{const v=document.getElementById('loading');if(v)v.innerHTML='<h2>工坊没有打开</h2><p>重新打开此文件试试</p>';console.error(e)});
