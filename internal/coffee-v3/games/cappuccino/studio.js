'use strict';
// Controls shared by the free pour, portrait and stencil stations.
const workspace=document.querySelector('main'),historyInk=[];
let tool='pour', pendingStroke=null, pinCount=0;
const pressed=(id,v)=>$(id).setAttribute('aria-pressed',String(!!v));
function toolLabels(){
  $('height').style.setProperty('--amount',((manualHeight-.5)/9.5*100)+'%');
  pressed('low',tool==='pour'&&manualHeight<=3);
  pressed('high',tool==='pour'&&manualHeight>=4);
  pressed('pin',tool==='pin');
  if(kind!=='manual'||done||station!==4)return;
  const pin=tool==='pin';
  $('artControls').hidden=pin;$('pinTips').hidden=!pin;
  if(pin){
    note('挑花针 · 从奶白处划进咖啡');
    $('message').textContent='针尖只带动奶泡，不会加奶';
  }else if(manualHeight>=4){
    note('提壶混合 · 转一圈，卷起油脂');
    $('message').textContent='想画白色花纹，换「贴面铺白」';
  }else if(manualHeight>2.4){
    note('中位注奶 · 试试左右轻摆');
    $('message').textContent='降低奶缸，白色的奶纹会更厚';
  }else{
    note('按住杯面倒奶，移动画出奶纹');
    $('message').textContent=amount?'慢移铺开，快划变细 · 试试挑花针':'先倒一团奶泡，再用挑花针拉出花瓣';
  }
}
function syncStudio(){
  const art=station===4,closed=art&&done,play=art&&!done;
  const blossom=kind==='flower',free=kind==='manual',portrait=isRole(),auto=kind==='guided';
  workspace.dataset.mode=closed?'served':!art?'prep':portrait?'role':kind;
  $('loading').hidden=ready;
  $('steps').hidden=art;
  $('tools').hidden=!(play&&free);
  $('level').hidden=closed||(play&&free);
  $('mini').hidden=true;
  $('readout').hidden=art;
  $('artControls').hidden=!(play&&!auto&&!blossom&&!portrait&&tool!=='pin');
  $('pinTips').hidden=!(play&&free&&tool==='pin');
  $('results').hidden=!closed;
  $('undo').hidden=!(play&&(free||portrait||blossom));
  $('undo').disabled=blossom?!flower.canUndo:!historyInk.length||!!reveal||!play;
  $('again').hidden=!(closed&&(blossom||portrait||kind==='stencil'||auto));
  pressed('blossom',art&&blossom);
  pressed('free',art&&free);
  pressed('roles',art&&portrait);
  pressed('patterns',art&&!portrait&&!free&&!blossom);
  pressed('fromBeans',!art);
  if(art)toolLabels();
  portraitDesk.sync();
}
function freshHistory(){
  tool='pour';historyInk.length=0;pendingStroke=null;pinCount=0;
}
function armUndo(){
  if(kind!=='manual')return;
  pendingStroke={state:flow.save(),index:strokeIndex,offset:traced,height:manualHeight,tool,pinCount};
}
function commitUndo(){
  if(!pendingStroke)return;
  if(historyInk.length===10)historyInk.shift();
  historyInk.push(pendingStroke);pendingStroke=null;
  $('undo').disabled=false;
}
function undoInk(){
  if(kind==='flower')return flower.undo();
  if(isRole())return portraitDesk.undo();
  if(station!==4||done||reveal||!historyInk.length||pointer!==null)return;
  const s=historyInk.pop();
  cancelAnimationFrame(artRAF);artRAF=0;sound(false);
  samples.length=0;pendingStroke=null;pourSpeed=0;
  tool=s.tool;pinCount=s.pinCount;
  clearBloom();flow.restore(s.state);
  setHeight(s.height);syncStudio();shade();paint();chime(547,.105,.035);
}
$('undo').onclick=undoInk;
window.addEventListener('keydown',e=>{
  if(document.querySelector('dialog[open]')||station!==4||done)return;
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'&&!e.shiftKey){
    e.preventDefault();undoInk();
  }
});
function switchTool(next,height){
  if(!ready||station!==4||kind!=='manual'||done)return;
  if(pointer!==null)lift();
  tool=next;
  if(next==='pin'&&!amount){
    note('杯里还没有奶泡，先按住杯面倒奶');
    $('message').textContent='画一团白色奶泡，就能用针尖把它拉开';
    tool='pour';return;
  }
  if(height)setHeight(height);
  syncStudio();paint();chime(next==='pin'?960:next==='pour'&&height<2?524:660,.12,.032);
}
$('low').onclick=()=>switchTool('pour',1.4);
$('high').onclick=()=>switchTool('pour',7);
$('pin').onclick=()=>switchTool('pin');
$('blossom').onclick=()=>{
  if(!ready||station===4&&kind==='flower'&&!done)return;
  if(station!==4)go(4);
  enterArt(5);
};
$('again').onclick=()=>{if(done){if(isRole())portraitDesk.resume();else enterArt(pattern)}};
$('free').onclick=()=>{
  if(!ready||station===4&&kind==='manual'&&!done)return;
  go(4);
};
$('fromBeans').onclick=()=>{if(ready&&station===4)go(0)};
function stylus(x,y,speed){
  ctx.save();ctx.translate(x,y);ctx.rotate(.69+speed*.085);
  ctx.shadowColor='#1f0c0a9a';ctx.shadowOffsetX=4;ctx.shadowOffsetY=5;ctx.shadowBlur=4;
  ctx.fillStyle=grad(ctx,-2,0,2,0,['#7e7361','#fff7ed','#a49a91']);
  ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-2.2,-41);ctx.lineTo(2.2,-41);ctx.closePath();ctx.fill();
  ctx.fillStyle=grad(ctx,-5,0,5,0,['#56230e','#a95d26','#ffd18e','#b77234','#643419']);
  ctx.beginPath();ctx.roundRect(-5,-138,10,101,5);ctx.fill();
  ctx.shadowColor='transparent';
  for(let i=0;i<5;i++){ctx.fillStyle='#603315ac';ctx.fillRect(-5,-44-3*i,10,1)}
  circle(ctx,0,0,1.35,'#fdf5db');ctx.strokeStyle='#3e230e88';ctx.lineWidth=.5;ctx.stroke();ctx.restore();
}
// Quiet glass overtones and a filtered stream. Audio is opt-in.
function chime(freq,duration=.25,level=.045,delay=0){
  if(!enabled||!audio)return;
  const ac=audio.ctx,t=ac.currentTime+delay;
  for(const [multiple,loud,span] of [[1,level,duration],[2.36,level*.21,duration*.55]]){
    const o=ac.createOscillator(),a=ac.createGain();
    o.type='sine';o.frequency.value=freq*multiple;
    a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(loud,t+.006);
    a.gain.exponentialRampToValueAtTime(.0001,t+span);
    o.connect(a).connect(ac.destination);o.start(t);o.stop(t+span+.01);
  }
}
let lastBubble=0;
function pourSound(){
  if(!audio||!enabled)return;
  const t=audio.ctx.currentTime,needle=tool==='pin';
  audio.filter.frequency.setTargetAtTime(needle?400+550*pourSpeed:670+manualHeight*148+370*pourSpeed+140*Math.sin(t*13),t,.028);
  audio.gain.gain.setTargetAtTime(needle?.013+.075*pourSpeed:.12+.036*pourSpeed+.016*Math.cos(t*22),t,.033);
  if(!needle&&t>lastBubble){
    lastBubble=t+rand(.075,.245);
    const ac=audio.ctx,o=ac.createOscillator(),a=ac.createGain();
    o.frequency.setValueAtTime(rand(320,555),t);o.frequency.exponentialRampToValueAtTime(rand(730,995),t+.038);
    a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(rand(.006,.025),t+.003);
    a.gain.exponentialRampToValueAtTime(.0001,t+.061);
    o.connect(a).connect(ac.destination);o.start(t);o.stop(t+.07);
  }
}
