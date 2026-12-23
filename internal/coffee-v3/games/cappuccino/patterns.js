'use strict';
// Private pour guides, expressed in a 100-unit square.
const designs=[
 ['小猫','M16 50 Q13 40 17 14 L39 29 Q50 26 61 29 L83 14 Q87 41 84 50 C92 95 8 95 16 50Z M29 48q5 -7 10 0 M61 48q5 -7 10 0 M47 54h6l-3 3z M50 58q-6 9 -12 2 M50 58q6 9 12 2 M26 56l-18 -4 M26 61L9 66 M74 56l18 -4 M74 61l17 5'],
 ['小狗','M24 42 Q16 28 34 24 Q50 14 66 24 Q84 28 76 42 L80 61 C83 94 17 94 20 61Z M28 26 C1 22 5 74 19 62 M72 26 C99 22 95 74 81 62 M36 43v4 M64 43v4 M43 55Q50 50 57 55Q50 67 43 55Z M50 60q-7 9 -13 1 M50 60q7 9 13 1 M44 65q6 20 12 0'],
 ['玫瑰','M51 45Q63 40 53 35 Q37 30 39 46 C42 61 75 49 65 30 C52 11 24 30 30 50 C40 76 86 54 74 24 Q64 19 54 22 M37 23Q18 15 16 42 Q12 71 52 68 Q94 60 82 34L75 31 M17 43Q28 41 49 57 M50 67Q55 78 46 91 M51 81Q33 86 24 71Q43 68 51 81 M52 76 Q76 56 82 68 Q72 78 52 76'],
 ['小兔','M28 41 C8 5 38 1 43 39 H57 C62 1 92 5 72 41 C115 101 -15 101 28 41Z M37 57v3 M63 57v3 M44 65q3 4 6 0 q3 4 6 0'],
 ['熊猫','M24 34 C4 23 31 2 38 24 M76 34 C96 23 69 2 62 24 M16 53 A34 31 0 1 0 84 53 A34 31 0 1 0 16 53 M41 40 C27 34 18 65 34 58 Q48 52 41 40 M59 40 C73 34 82 65 66 58 Q52 52 59 40 M46 59h8l-4 4z M43 67q7 6 14 0'],
 ['小狐狸','M18 17L40 34Q50 29 60 34L82 17L77 46L85 60L50 84L15 60L23 46Z M16 60Q38 53 50 78Q62 53 84 60 M31 48l9 5 M69 48l-9 5 M46 75h8'],
 ['星月','M55 13A37 37 0 1 0 87 66A36 36 0 0 1 55 13Z M69 19L73 31L85 35L73 39L69 51L65 39L53 35L65 31Z'],
 ['向日葵','M50 30 C28 -11 72 -11 50 30 C90 0 100 42 63 42 C110 54 77 84 60 55 C73 97 27 97 40 55 C23 84 -10 54 37 42 C0 42 10 0 50 30 M37 42a13 13 0 1 0 26 0a13 13 0 1 0 -26 0 M50 80v11'],
 ['蝴蝶','M50 44 C-6 -18 8 71 36 52 C5 66 33 103 50 60 C67 103 95 66 64 52 C92 71 106 -18 50 44 L50 67 M50 40Q46 23 39 20 M50 40Q54 23 61 20 M25 32l12 11 M75 32L63 43'],
 ['小恐龙','M29 79 Q18 82 9 61Q24 70 32 51 L41 25 Q49 9 75 25 Q97 42 78 49 H63 Q54 50 56 60 L71 56 L67 67 L54 68 L57 83 H46 L43 75 L34 84 H24Z M58 29v3 M66 41h15 M36 39L26 33L34 51L21 49L27 58'],
 ['小幽灵','M19 75 V44 A31 31 0 0 1 81 44 V75L70 68L60 80L50 71L40 80L30 68Z M37 40v7 M63 40v7 M43 54q7 11 14 0'],
 ['纸飞机','M8 42L86 19L64 83L46 62L31 77L30 52Z M30 52L86 19L46 62 M31 77L40 55L86 19'],
 ['爱心','M50 83C-32 25 32 1 50 32C68 1 132 25 50 83Z M50 74C3 41 24 15 44 39'],
 ['郁金香','M50 86V48 M50 54Q19 53 21 17L38 31L50 13L62 31L79 17Q81 53 50 54 M50 81Q22 77 18 54 Q36 54 50 81 M50 76Q82 70 83 51Q59 54 50 76'],
 ['麦穗','M50 91V34 M50 34Q36 22 50 9Q64 22 50 34 M50 52Q28 49 24 29Q46 31 50 52 M50 52Q72 49 76 29Q54 31 50 52 M50 76Q28 73 22 53Q44 55 50 76 M50 76Q72 73 78 53Q56 55 50 76']
];
const stencil=layer(400), baseFoam=layer(400), art=layer(400);
let designName='', cropImage=null, origin={x:0,y:0}, cropDrag=null, marks=0;
// Keep edits isolated until the player taps Apply.
const draft=layer(400), grey=new Float32Array(160000);
let loadId=0, previewRAF=0;
const crop=$('crop'), preview=crop.getContext('2d',{willReadFrequently:true});
function trace(g,d){
  g.save();g.scale(g.canvas.width/100,g.canvas.width/100);
  g.strokeStyle='#582a11';g.lineWidth=3.55;g.lineCap='round';g.lineJoin='round';g.stroke(new Path2D(d));g.restore();
}
for(const [title,pathData] of designs){
  const b=document.createElement('button'),g=layer(160);
  circle(g,80,80,80,'#b4692c');circle(g,80,80,74,'#ffedcc');trace(g,pathData);
  b.append(g.canvas,title);
  b.onclick=()=>{
    stencil.clearRect(0,0,400,400);trace(stencil,pathData);
    portraitPath=null;designName=title;$('menu').close();enterArt(4);
  };
  $('gallery').append(b);
}
// Compress the chosen drawing into a few local targets. Never draw the source
// mask (even as a ghost) while the user is pouring.
let route=[], waypoint=0, dwell=0, reveal=0;
function guidePath(data){
  const cells=[];
  for(let y=0;y<400;y+=4)for(let x=0;x<400;x+=4){
    const weight=data[4*(y*400+x)+3]/255;
    if(weight>.02)cells.push({x:(x-200)*.61,y:(y-200)*.61,weight});
  }
  const anchors=[];
  for(let i=0;i<6;i++){
    // Start upper left and go clockwise. Position follows actual ink density.
    const a=i*Math.PI/3-Math.PI*5/6;
    let vx=0,vy=0,m=0;
    for(const p of cells){
      const z=Math.atan2(p.y,p.x)-a;
      const w=p.weight*Math.max(0,Math.cos(z)-.83);
      vx+=w*p.x;vy+=w*p.y;m+=w;
    }
    const x=m?vx/m:58*Math.cos(a),y=m?vy/m:58*Math.sin(a);
    const r=Math.max(.001,Math.hypot(x,y)),scale=Math.min(92,Math.max(51,r))/r;
    anchors.push({x:x*scale,y:y*scale,h:1.4,time:.26});
  }
  return [{x:0,y:0,h:7,time:.68},...anchors,{x:0,y:-62,h:1.4,time:.16},{x:0,y:94,h:6,time:.14}];
}
function startStencil(){
  const pixels=stencil.getImageData(0,0,400,400).data;
  if(portraitPath)selectStroke(0);
  route=portraitPath?[]:guidePath(pixels);waypoint=0;dwell=0;reveal=0;
  baseFoam.clearRect(0,0,400,400);
  const edge=baseFoam.createRadialGradient(195,202,128,200,200,200);
  edge.addColorStop(0,'#fff3db');edge.addColorStop(.82,'#f9ddaf');edge.addColorStop(1,'#b5672822');
  circle(baseFoam,200,200,198,edge);
  art.clearRect(0,0,400,400);
  art.drawImage(stencil.canvas,0,0);
  // Break up the uniform edge of the print with tiny pores in the foam.
  const img=art.getImageData(0,0,400,400);
  for(let i=3;i<img.data.length;i+=4)img.data[i]*=.80+Math.random()*.20;
  art.putImageData(img,0,0);
  $('pour').disabled=true;setHeight(portraitPath?1.5:7);cueText();
}
function heightOK(){return route[waypoint].h>4?manualHeight>=4:manualHeight<=3}
function cueText(){
  if(portraitPath)return traceHint();
  if(waypoint>=route.length)return;
  const high=route[waypoint].h>4;
  const action=waypoint===0?'按住金圈，先混匀':waypoint===8?'提壶向下收线':'贴近杯面，跟住金圈';
  note(designName+' · '+(heightOK()?action:high?'升至 4 cm 以上':'降至 3 cm 以下'));
  $('message').textContent=heightOK()?'在圈内停留至亮起，再移向下一点':'拖动高度滑杆或滚动鼠标滚轮';
  $('pour').textContent='注奶 '+(waypoint+1)+' / '+route.length;
}
function drawCue(){
  if(portraitPath)return traceCue();
  const p=route[waypoint];if(!p)return;
  const x=239+p.x*R/C,y=250+p.y*R/C;
  ctx.save();ctx.translate(x,y);
  if(waypoint>0){
    const prev=route[waypoint-1];
    const dx=(prev.x-p.x)*R/C,dy=(prev.y-p.y)*R/C;
    ctx.setLineDash([3,6]);ctx.strokeStyle='#fff6dcbd';ctx.lineWidth=2;
    ctx.beginPath();ctx.moveTo(dx,dy);ctx.lineTo(0,0);ctx.stroke();ctx.setLineDash([]);
  }
  circle(ctx,0,0,23,'#2c130b79');
  ctx.lineWidth=3;ctx.strokeStyle=heightOK()?'#ffcc65':'#ef8554';ctx.stroke();
  ctx.strokeStyle='#faffef';ctx.lineWidth=5;ctx.beginPath();
  ctx.arc(0,0,23,-Math.PI/2,-Math.PI/2+TAU*sat(dwell/p.time));ctx.stroke();
  ctx.font='bold 21px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='white';ctx.fillText(waypoint+1,0,0);
  ctx.restore();
}
function follow(dt){
  const p=route[waypoint];if(!p)return;
  if(heightOK()&&Math.hypot(pos.x-p.x,pos.y-p.y)<31)dwell+=dt;
  progress((waypoint+sat(dwell/p.time))/route.length);
  if(dwell<p.time)return;
  dwell=0;waypoint++;
  if(waypoint===route.length)return finishStencil();
  if(route[waypoint].h!==p.h)setHeight(route[waypoint].h);
  cueText();
}
function finishStencil(){
    pointer=null;sound(false);reveal=.001;note('收线完成 · 等奶泡浮起来');
    $('message').textContent='';$('pour').textContent='显影中';wake();
}
function showStencil(){
  const f=reveal*reveal*(3-2*reveal);
  ctx.save();ctx.translate(239,250);
  ctx.beginPath();ctx.arc(0,0,R-2,0,TAU);ctx.clip();
  ctx.globalAlpha=.90*f;
  ctx.drawImage(baseFoam.canvas,-R,-R,R*2,R*2);
  ctx.globalAlpha=sat((f-.12)/.88);
  const size=R*(.94+.06*f);
  ctx.drawImage(art.canvas,-size,-size,size*2,size*2);
  ctx.globalAlpha=.72*f;ctx.drawImage(topcoat.canvas,-R,-R,2*R,2*R);ctx.restore();
}
$('patterns').onclick=()=>{leave();$('menu').showModal()};
$('close').onclick=()=>$('menu').close();
function discardEdit(){
  loadId++;cancelAnimationFrame(previewRAF);previewRAF=0;
  cropImage?.close();cropImage=null;cropDrag=null;$('file').value='';
  $('choices').hidden=false;$('edit').hidden=true;
  $('privacy').textContent='图片只在本机处理，支持 PNG、JPG 和 WebP。';
  preview.clearRect(0,0,400,400);draft.clearRect(0,0,400,400);
}
$('back').onclick=discardEdit;
$('menu').onclose=()=>{if(!$('menu').open)discardEdit()};
function queuePreview(){
  if(!previewRAF)previewRAF=requestAnimationFrame(extract);
}
function extract(){
  cancelAnimationFrame(previewRAF);previewRAF=0;
  if(!cropImage)return;
  const {width:w,height:h}=cropImage;
  const scale=400/Math.min(w,h)*Number($('zoom').value);
  preview.fillStyle='white';preview.fillRect(0,0,400,400);
  preview.drawImage(cropImage,200+origin.x-w*scale/2,200+origin.y-h*scale/2,w*scale,h*scale);
  const image=preview.getImageData(0,0,400,400),data=image.data;

  for(let i=0;i<grey.length;i++)grey[i]=.299*data[i*4]+.587*data[i*4+1]+.114*data[i*4+2];
  const edge=$('edge').checked,inv=$('negative').checked,t=Number($('contrast').value);
  for(let i=0;i<grey.length;i++){
    let v=sat(.5+(t-grey[i])/58);
    if(edge){
      const x=i%400;
      v=(x<2||x>397||i<800||i>159199)?0:sat((Math.abs(grey[i-2]-grey[i+2])+Math.abs(grey[i-800]-grey[i+800])-(246-t)*.42)/48);
    }
    if(inv)v=1-v;
    if((i%400-200)**2+((i/400|0)-200)**2>185**2)v=0;
    const k=i*4;data[k]=81;data[k+1]=39;data[k+2]=13;data[k+3]=v*255;
  }
  draft.putImageData(image,0,0);
  preview.fillStyle='#fff2d6';preview.fillRect(0,0,400,400);preview.drawImage(draft.canvas,0,0);
}
$('file').onchange=async e=>{
  const file=e.target.files[0];if(!file)return;
  e.target.value='';
  const id=++loadId;
  try{
    if(!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error();
    const decoded=await createImageBitmap(file);
    if(id!==loadId||!$('menu').open){decoded.close();return}
    cropImage?.close();cropImage=decoded;origin={x:0,y:0};
    $('choices').hidden=true;$('edit').hidden=false;$('zoom').value=1;$('contrast').value=136;
    $('negative').checked=$('edge').checked=false;
    $('privacy').textContent='拖动取景，调节缩放和深浅。文件仅在本机处理。';
    extract();$('menu').scrollTop=0;
  }catch{if(id===loadId)$('privacy').textContent='无法读取该图片，请换一张 PNG、JPG 或 WebP。'}
};
for(const id of ['zoom','contrast','negative','edge'])$(id).oninput=queuePreview;
crop.onpointerdown=e=>{
  crop.setPointerCapture(e.pointerId);
  cropDrag={id:e.pointerId,x:e.clientX,y:e.clientY,scale:400/crop.clientWidth};
};
crop.onpointermove=e=>{
  if(cropDrag?.id!==e.pointerId)return;
  origin.x+=(e.clientX-cropDrag.x)*cropDrag.scale;origin.y+=(e.clientY-cropDrag.y)*cropDrag.scale;
  cropDrag.x=e.clientX;cropDrag.y=e.clientY;queuePreview();
};
crop.onpointerup=crop.onpointercancel=()=>cropDrag=null;
$('apply').onclick=()=>{
  if(!cropImage)return;
  extract();
  const pixels=draft.getImageData(0,0,400,400).data;
  if(!pixels.some((v,i)=>i%4===3&&v>50)){$('privacy').textContent='图案为空，请调整取景或深浅';return}
  stencil.clearRect(0,0,400,400);stencil.drawImage(draft.canvas,0,0);
  portraitPath=null;designName='自选图片';$('menu').close();enterArt(4);
};
