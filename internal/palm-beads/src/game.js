(() => {
'use strict';
const $=id=>document.getElementById(id);
const app=$('app'),surface=$('surface'),sound=BeadAudio;
const clamp=(v,lo=0,hi=1)=>Math.min(hi,Math.max(lo,v));
const now=()=>performance.now()/1000, dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const names={open:'双眼款',wink:'眨眼款'};
const key='palm-beads-1.3/',fallback=Object.create(null);
let persistent=true;
function write(k,v){
  fallback[k]=v;
  try{localStorage.setItem(key+k,v)}catch{persistent=false;$('storeLabel').textContent='本次打开期间保留进度'}
}
function read(k){
  if(k in fallback)return fallback[k];
  try{return localStorage.getItem(key+k)}catch{return null}
}
let field,plan,phase='load',entered=0,flights=[],stars=[],history=[],trail=[],stroke=null,focus=null;
let count=0,left=0,heat=0,thermal=new Set(),peel=0,iron,enabled=read('sound')!=='0';
let at=0,lastMove=0,held=0,calendar=0,uiKey='',dirtyUI=true,tempTimer=0,wakeTimer=0;
let playback=null,ghost=null;
const pressed=()=>!!stroke||!!ghost;
const detailCell=()=>plan.dots.find(c=>!c.kind);
const dotScreen=()=>{const c=detailCell();return c?field.screenPos(c.u,c.v-3):null};
function notify(message,ms=1800){
  const el=$('toast');el.hidden=!message;el.textContent=message;clearTimeout(tempTimer);
  if(message)tempTimer=setTimeout(()=>{el.hidden=true},ms);
}
function setSound(value){
  enabled=value;sound.setEnabled(enabled);
  $('sound').setAttribute('aria-pressed',enabled);
  $('sound').ariaLabel=$('sound').title=enabled?'关闭声音':'打开声音';
  $('sound').querySelector('use').setAttribute('href',enabled?'#soundOn':'#soundOff');
  write('sound',enabled?'1':'0');
}
function save(){
  if(!plan||playback)return;
  const snapshot={history,trail,peel,phase,iron:[iron.x,iron.y,iron.a]};
  if(phase==='iron')snapshot.temper=plan.cells.map(c=>Math.round(c.heat*255));
  write(plan.name,JSON.stringify(snapshot));
}
function stage(p,t=now()){
  phase=p;entered=t;app.dataset.state=p;dirtyUI=true;lastMove=t;
  if(['cool','finish','done'].includes(p)){ghost=null;sound.stop()}
  if(p==='cover')sound.sheet();
  if(p==='finish')sound.finish();
  if(p==='peel'&&peel<.045)peel=.045;
  if(p==='done')peel=1;
  wake();
}
function change(name,reset=false,recording=false){
  stopContact();sound.stop();notify('');
  if(!recording)playback=null;
  ghost=null;
  plan=BeadField.build(name);flights=[];stars=[];thermal.clear();stroke=null;
  count=heat=peel=0;left=plan.regular;trail=[];history=[];
  iron={x:259,y:260,a:-.42,lift:.86};let target='lay';
  if(!reset){
    let record;
    try{record=JSON.parse(read(name))}catch{}
    if(record&&Array.isArray(record.history)){
      for(const group of record.history){
        if(!Array.isArray(group))continue;
        const valid=[];
        for(const i of group){
          const c=plan.map[i];if(!c||c.kind||c.dot>=0&&left)continue;
          valid.push(i);c.kind=2;count++;if(c.dot<0)left--;
        }
        if(valid.length)history.push(valid);
      }
      if(left===0)target='detail';
      if(count===plan.total){
        target='ready';
        if(Array.isArray(record.trail))trail=record.trail;
        if(record.phase==='iron'||record.phase==='cover'){
          target='iron';
          if(record.iron?.length===3) [iron.x,iron.y,iron.a]=record.iron;
          let sum=0;
          plan.cells.forEach((c,k)=>{c.heat=c.h=clamp((record.temper?.[k]||0)/255);sum+=c.heat});
          heat=sum/plan.total;
          if(heat>=.999999)target='peel';
        }
        if(['peel','cool'].includes(record.phase))target='peel';
        if(['finish','done'].includes(record.phase))target='done';
        if(['peel','done'].includes(target)){
          heat=1;peel=clamp(record.peel||0,.045,1);
        }
      }
    }
  }
  if(!recording)write('current',name);
  app.dataset.replay=recording?'1':'0';
  for(const choice of Object.keys(names))$(choice).setAttribute('aria-pressed',choice===name);
  field.resetCam();field.setup(plan);stage(target);save();refresh();
}
function setStats(n,unit,p){
  const value=String(n);
  if($('counter').textContent!==value)$('counter').textContent=value;
  if($('unit').textContent!==unit)$('unit').textContent=unit;
  $('track').firstElementChild.style.transform='scaleX('+clamp(p)+')';
  $('track').setAttribute('aria-valuenow',String(Math.round(p*100)));
}
const icon=(id)=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
function refresh(){
  if(!plan)return;
  const n=plan.total,detail=plan.dots.filter(c=>c.kind).length;
  const step=['iron','cover','cool'].includes(phase)?2:['peel','finish','done'].includes(phase)?3:1;
  let title='',advice='',cta='',pic='',action=false,undo=false,see=false,replay=false,pr=count/n;
  const num=v=>v.toLocaleString('en-US');
  if(step===1)setStats(num(count),'/ '+num(n)+' 颗',pr);
  if(step===2)setStats(heat>=1?100:Math.floor(heat*100),'%',heat);
  if(step===3){
    if(phase==='done')setStats(num(n),'颗',1);
    else{let k=phase==='finish'?1:clamp((peel-.045)/.85);setStats(Math.round(k*100),'%',k)}
  }
  if(phase==='lay'){
    title='滑动铺豆';undo=true;see=true;
    advice=count?'在浅色底稿上来回滑动，豆子会自动配色。':'轻点放一颗，沿图案滑动就能连续铺豆。';
    if(pr>.82&&left>0)advice='沿着圆圈补上空位，最后三颗留给你点睛。';
    if(pr>=.88&&left>0){
      action=true;see=false;cta='补齐 '+left+' 颗';pic='shineIcon';
    }
    if(!left)advice='等豆子落稳，就可以给昔涟点睛了。';
  }else if(phase==='detail'){
    const label=plan.name==='open'?['左眼高光','右眼高光','嘴角']:['眨眼','眼睛高光','嘴角'];
    title=detail>=2?'画上微笑':plan.name==='wink'&&detail===0?'勾出笑眼':'点亮'+label[Math.min(detail,2)];undo=true;see=true;
    advice='轻点圆圈，亲手放好最后三颗。';
    if(detail===2)advice='再点一下嘴角，给她一个微笑。';
  }else if(phase==='ready'){
    title='拼好了';advice='铺上熨烫纸，就可以把豆子熨成一片。';
    undo=action=true;pic='paperIcon';cta='铺上熨烫纸';
  }else if(phase==='cover'){
    title='铺好熨烫纸';advice='等熨斗放稳，再按住来回移动。';
  }else if(phase==='iron'){
    title='滑动熨斗';advice=heat>.69?'把熨斗移到圆圈上，熨平剩下的豆子。':'按住来回滑动，熨过的豆子会慢慢融在一起。';
    undo=true;see=true;
  }else if(phase==='cool'){
    title='熨好了';advice='稍等一下，等豆子冷却定型。';
  }else if(phase==='peel'){
    title=peel<.08?'揭开熨烫纸':'沿着纸边揭开';
    advice=peel<.08?'按住右下角的圆圈，慢慢向左上方拖。':'从圆圈处继续往左上方拖，松手可以停下。';
    undo=true;see=true;
  }else if(phase==='finish'){
    title='揭开啦';advice='把作品从底板上取下来。';
  }else{
    title='昔涟 · '+names[plan.name];advice='轻点作品放大，或回放刚才的制作过程。';
    action=true;pic='saveIcon';cta='保存作品';replay=true;
  }
  if(playback){
    title='制作回放';advice=step===1?'铺豆和点睛':step===2?'铺纸和熨烫':'揭纸和取下作品';
    action=true;pic='closeIcon';cta='退出回放';replay=see=undo=false;
  }
  const stateKey=JSON.stringify([title,advice,cta,step,!!history.length,!!trail.length,phase==='peel'&&peel>.045,!!playback,phase,plan.name]);
  if(!dirtyUI&&stateKey===uiKey)return;
  dirtyUI=false;uiKey=stateKey;
  $('goal').textContent=title;$('advice').textContent=advice;
  $('preview').hidden=!see;$('action').hidden=!action;$('undo').hidden=!undo;$('replay').hidden=!replay;
  $('undo').disabled=phase==='iron'?!trail.length:phase==='peel'?peel<=.045:!history.length;
  $('action').querySelector('span').textContent=cta;
  if(pic)$('action').querySelector('use').setAttribute('href','#'+pic);
  $('caption').textContent=playback?'回放中':'轻松拼';
  for(const id of ['open','wink','reset'])$(id).disabled=!!playback;
  document.querySelectorAll('.steps>div').forEach((el,i)=>{
    const k=i+1,ok=k<step||phase==='done';
    el.className=ok?'ok':k===step?'now':'';
    el.querySelector('b').innerHTML=ok?icon('tick'):String(k);
  });
}
function put(c,group,t,delay=0){
  if(!c||c.kind)return;
  c.kind=1;c.t=t+delay;c.duration=c.dot>=0?.152:.124+.033*c.seed;
  c.landed=false;group.push(c.i);flights.push(c);
  if(c.dot<0)left--;
}
function settle(t){
  if(!flights.length)return;
  let hits=0,pan=0,changed=[];
  flights=flights.filter(c=>{
    if(!c.kind)return false;
    const age=t-c.t-c.duration;
    if(age<0)return true;
    if(!c.landed){
      c.landed=true;count++;hits++;pan+=c.u;
      if(c.dot>=0){sound.accent();stars.push({c,at:t})}
    }
    if(age<.078)return true;
    c.kind=2;changed.push(c);return false;
  });
  if(hits)sound.drop(hits,pan/(hits*1000));
  if(changed.length)field.redraw(changed);
  if(!flights.length&&!left){
    if(phase==='lay')stage('detail',t);
    else if(phase==='detail'&&count===plan.total)stage('ready',t);
    save();
  }
}
function placeNear(p,group,t){
  let target=null,d=28**2;
  for(const c of plan.cells)if(!c.kind&&c.dot<0){
    const v=(c.u-p.x)**2+(c.v-p.y)**2;
    if(v<d){d=v;target=c}
  }
  if(target)put(target,group,t);
}
function sweep(a,b,group,t){
  const dx=b.x-a.x,dy=b.y-a.y,len=dx*dx+dy*dy,r=84;
  const x0=Math.min(a.x,b.x)-r,x1=Math.max(a.x,b.x)+r,y0=Math.min(a.y,b.y)-r,y1=Math.max(a.y,b.y)+r;
  const add=[];
  for(const c of plan.cells){
    if(c.kind||c.dot>=0||c.u<x0||c.u>x1||c.v<y0||c.v>y1)continue;
    const k=len?clamp(((c.u-a.x)*dx+(c.v-a.y)*dy)/len):0;
    const d=(c.u-a.x-k*dx)**2+(c.v-a.y-k*dy)**2;
    if(d<r*r)add.push([c,Math.sqrt(d)*.00089+.051*c.seed+k*Math.min(.085,Math.sqrt(len)*.00035)]);
  }
  for(const [c,dt] of add.sort((a,b)=>a[1]-b[1]))put(c,group,t,dt);
}
function fill(){
  if(phase!=='lay'||count/plan.total<.88||!left)return;
  const group=[],t=now();
  for(const c of plan.cells)if(!c.kind&&c.dot<0)put(c,group,t,.32*c.v/1000+.09*c.seed);
  if(group.length)history.push(group);save();wake();
}

function hotPoint(x,y,a,instant=false){
  const cs=Math.cos(a),sn=Math.sin(a);
  for(const c of plan.cells){
    let dx=c.u-x,dy=c.v-y;
    if(c.heat>=1||Math.abs(dx)>198||Math.abs(dy)>198)continue;
    let u=(cs*dx+sn*dy)/10.5, v=(-sn*dx+cs*dy)/10.5;
    const sd=Math.max(Math.hypot(Math.hypot(u,1.95)+24,v-9)-35.7,v-16.2+.012*u*u);
    if(sd>1.35)continue;
    const h=clamp((1.35-sd)/1.8);
    if(h<=c.heat)continue;
    c.heat=h;if(instant)c.h=h;else thermal.add(c);
  }
}
function ironTo(p,t,isNew=false,store=true,angle){
  const a=iron.x,b=iron.y,prev=iron.a,x=clamp(p.x,-30,1030),y=clamp(p.y,-35,1035);
  const dx=x-a,dy=y-b;
  const length=Math.hypot(dx,dy);
  const next=angle??(isNew?-.42:prev+(-.36+.16*clamp(dx/20,-1,1)-prev)*.21);
  if(!isNew&&length>10){
    for(let i=11;i<length;i+=11)hotPoint(a+dx*i/length,b+dy*i/length,prev+(next-prev)*i/length);
  }
  hotPoint(x,y,next);
  iron.x=x;iron.y=y;iron.a=next;
  if(store&&stroke){
    const g=stroke.group;
    if(!g.length||Math.hypot(g[g.length-1][0]-x,g[g.length-1][1]-y)>1.9)
      g.push([Math.round(x),Math.round(y),+next.toFixed(3)]);
  }
  if(isNew||length>.2)sound.rub(isNew?.14:clamp(length/Math.max(1,(t-lastMove)*1680),.09,1),x/1000);
}
function warm(t,dt){
  iron.lift+=((pressed()?0:.86)-iron.lift)*Math.min(1,dt*19);
  if(!thermal.size)return;
  const changed=[];
  for(const c of thermal){
    const old=c.h;
    c.h=clamp(c.h+dt*6.35,0,c.heat);
    if(c.h===c.heat)thermal.delete(c);
    if(Math.round(c.h*12)!==Math.round(old*12)||c.h===c.heat)changed.push(c);
  }
  if(changed.length){field.redraw(changed);field.mask(changed)}
  heat=plan.cells.reduce((k,c)=>k+c.h,0)/plan.total;
  if(heat>.999999&&!thermal.size&&!playback){
    heat=1;stopContact();stage('cool',t);save();
  }
}
function recountHeat(){
  thermal.clear();
  for(const c of plan.cells)c.heat=c.h=0;
  for(const pass of trail){
    let prev=null;
    for(let [x,y,a] of pass){
      if(prev){
        let dx=x-prev[0],dy=y-prev[1],len=Math.hypot(dx,dy);
        for(let i=11;i<len;i+=11)hotPoint(prev[0]+dx*i/len,prev[1]+dy*i/len,prev[2]+(a-prev[2])*i/len,true);
      }
      hotPoint(x,y,a,true);prev=[x,y,a];
    }
  }
  let v=trail.at(-1)?.at(-1)||[259,260,-.42];
  iron={x:v[0],y:v[1],a:v[2],lift:.86};
  heat=plan.cells.reduce((k,c)=>k+c.h,0)/plan.total;
  field.setup(plan);
}
function undo(){
  stopContact();
  if(playback)return;
  if(phase==='peel'){
    peel=.045;stage('peel');save();return;
  }
  if(phase==='iron'){
    if(!trail.length)return;
    trail.pop();recountHeat();save();wake();return;
  }
  if(!history.length||!['lay','detail','ready'].includes(phase))return;
  const group=history.pop();
  for(const i of group){
    const c=plan.map[i];if(c.landed||c.kind===2)count--;if(c.dot<0)left++;
    c.kind=0;c.landed=false;
  }
  flights=flights.filter(c=>c.kind);stars=[];field.redraw();
  stage(left?'lay':'detail');save();
}
function position(e){
  const r=surface.getBoundingClientRect();
  return {x:(e.clientX-r.left)*1000/r.width,y:(e.clientY-r.top)*1000/r.height};
}
function down(e){
  if(e.button!==0||!e.isPrimary||stroke||playback||!field||!plan)return;
  e.preventDefault();sound.unlock();
  const p=position(e),t=now(),group=[];
  if(phase==='done'||phase==='ready'){inspectWork();return}
  if(!['lay','detail','iron','peel'].includes(phase))return;
  if(phase==='detail'&&(!dotScreen()||flights.length||dist(p,dotScreen())>92))return;
  if(phase==='peel'&&dist(p,PressArt.getHandle(peel))>177){
    notify('按住圆圈向左上方拖动',1350);return;
  }
  surface.setPointerCapture(e.pointerId);
  stroke={id:e.pointerId,mode:phase,start:p,prev:p,p0:peel,moving:false,group};
  if(phase==='lay')placeNear(p,group,t);
  if(phase==='detail')put(detailCell(),group,t);
  if(phase==='iron')ironTo(p,t,true);
  if(phase==='peel')notify('');
  held=lastMove=t;wake();
}
function move(e){
  if(!stroke||e.pointerId!==stroke.id||stroke.mode!==phase)return;
  const t=now(),p=position(e),s=stroke;
  if(dist(p,s.prev)<.1)return;
  if(phase==='lay'){
    if(!s.moving&&dist(p,s.start)<7.3)return;
    s.moving=true;sweep(s.prev,p,s.group,t);
  }else if(phase==='iron')ironTo(p,t);
  else if(phase==='peel'){
    const q=clamp(s.p0-((p.x-s.start.x)*.661+(p.y-s.start.y)*.75)/1170,.045,1);
    if(Math.abs(q-peel)>.0001)sound.peel(clamp(Math.abs(q-peel)/Math.max(t-lastMove,.011),.12,1),q);
    peel=q;
    if(peel>=.894){stopContact();stage('finish');save();return}
  }
  s.prev=p;lastMove=t;wake();
}
function stopContact(e){
  if(!stroke||e&&stroke.id!==e.pointerId)return;
  const s=stroke;stroke=null;
  if(surface.hasPointerCapture(s.id))surface.releasePointerCapture(s.id);
  if(s.group.length){
    if(s.mode==='iron')trail.push(s.group);else history.push(s.group);
  }
  if(s.mode==='iron'||s.mode==='peel')sound.stop();
  if(s.mode==='lay'&&!s.group.length&&now()-held>.23&&phase==='lay'&&left){
    notify(count?'沿着浅色空位滑动':'在图案上滑动试试',1150);
  }
  lastMove=now();save();wake();
}
surface.addEventListener('pointerdown',down);
surface.addEventListener('pointermove',move);
surface.addEventListener('pointerup',e=>{move(e);stopContact(e)});
surface.addEventListener('pointercancel',stopContact);
surface.addEventListener('lostpointercapture',stopContact);
surface.addEventListener('contextmenu',e=>e.preventDefault());
window.addEventListener('blur',()=>{stopContact();sound.stop()});
window.addEventListener('pagehide',()=>{stopContact();save()});
function zoom(final,title){
  if(!field||playback)return;
  stopContact();openBeadView(field.picture(final),title+' · '+names[plan.name]);
}
function inspectWork(){zoom(phase==='done',phase==='done'?'我的作品':'当前拼豆')}
function download(){
  const filename='昔涟-'+names[plan.name]+'-掌心拼豆.png';
  const pic=field.picture(true,true);
  pic.toBlob(blob=>{
    if(!blob){notify('没有生成图片，请重试');return}
    const url=URL.createObjectURL(blob);
    const a=document.createElement('a');a.download=filename;a.href=url;
    document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
    notify('作品已生成 · 1,600 × 2,000',1400);
  },'image/png');
}
let confirmReset=false;
function dialog(reset){
  if(!plan||playback)return;
  stopContact();
  confirmReset=reset;
  $('promptTitle').textContent=reset?'重新开始？':'掌心拼豆 · 昔涟';
  $('promptInfo').textContent=reset?'会清除「'+names[plan.name]+'」这幅图的进度，另一幅图会保留。':
    '在图案上滑动，自动铺好对应颜色的豆子。按住熨斗来回移动，最后从右下角慢慢揭开纸。两款图纸可分别续玩。\n\n图纸《昔涟-2》  @在我羽翼丰满时\n实物参考  @fjw071018\n\n供个人离线体验。';
  $('cancel').hidden=!reset;$('confirm').textContent=reset?'重新开始':'知道了';
  $('prompt').showModal();
}
function button(id,fn){
  $(id).addEventListener('click',()=>{
    if(!plan)return;
    if(id!=='sound'){sound.unlock();sound.ui()}
    fn();
  });
}
button('reset',()=>dialog(true));button('about',()=>dialog(false));
button('confirm',()=>{$('prompt').close();if(confirmReset)change(plan.name,true)});
button('cancel',()=>$('prompt').close());
button('sound',()=>{setSound(!enabled);if(enabled){sound.unlock();sound.ui()}});
button('preview',()=>zoom(true,'成品参考'));button('zoom',inspectWork);
button('undo',undo);button('replay',startReplay);
button('action',()=>{
  if(playback){endReplay();return}
  stopContact();
  if(phase==='lay')fill();
  else if(phase==='ready'){stage('cover');save()}
  else if(phase==='done')download();
});
for(const id of Object.keys(names))button(id,()=>{
  if(playback||id===plan.name)return;
  stopContact();save();change(id);
});

function startReplay(){
  if(phase!=='done'||playback)return;
  const order=history.flat().filter(i=>plan.map[i].dot<0);
  const path=[];
  for(const pass of trail)pass.forEach(([x,y,a],j)=>path.push({x,y,a,first:j===0}));
  if(!order.length||!path.length){notify('没有完整的制作记录');return}
  save();playback={order,path,from:now(),last:0,ip:0,detail:0};
  change(plan.name,true,true);
}
function endReplay(){
  if(!playback)return;
  playback=null;ghost=null;change(plan.name);
}
function tickReplay(t){
  const r=playback,e=t-r.from;
  if(phase==='lay'){
    const limit=Math.floor(clamp(e/5.6)*r.order.length);
    while(r.last<limit)put(plan.map[r.order[r.last++]],[],t,Math.random()*.04);
  }else if(phase==='detail'){
    if(t-entered>.48+r.detail*.51&&r.detail<3){put(plan.dots[r.detail],[],t);r.detail++}
  }else if(phase==='ready'&&t-entered>.5)stage('cover',t);
  else if(phase==='iron'){
    const limit=Math.round(clamp((t-entered)/4.25)*r.path.length);
    while(r.ip<limit){
      let v=r.path[r.ip++];ghost=v;ironTo(v,t,v.first,false,v.a);lastMove=t;
    }
    if(r.ip===r.path.length&&t-entered>4.55){heat=1;stage('cool',t)}
  }else if(phase==='peel'){
    const q=clamp((t-entered-.26)/1.8);
    peel=.045+.875*q;
    if(q>0){ghost={};sound.peel(.42,peel)}
    if(q>=1)stage('finish',t);
  }else if(phase==='done'&&t-entered>.36)endReplay();
}
function wake(){
  clearTimeout(wakeTimer);
  if(!calendar&&field&&plan&&!document.hidden)calendar=requestAnimationFrame(loop);
}
function loop(){
  calendar=0;
  const t=now(),dt=clamp(t-at,.001,.084);at=t;
  if(playback)tickReplay(t);
  settle(t);
  if(phase==='cover'&&t-entered>=1){stage('iron',t);save()}
  if(phase==='iron')warm(t,dt);
  if(phase==='cool'&&t-entered>.72){stage('peel',t);save()}
  if(phase==='finish'&&t-entered>1.65){stage('done',t);save()}
  stars=stars.filter(o=>t-o.at<.57);
  const age=t-entered;
  field.render({phase,age,iron,count,left,heat,peel,flights,stars,target:detailCell(),busy:pressed(),idle:t-lastMove},t,dt);
  refresh();
  const active=playback||pressed()||flights.length||thermal.size||stars.length||age<.94||
     ['cover','finish','cool'].includes(phase);
  if(active)wake();
  else if(['peel','iron','detail'].includes(phase)||phase==='lay'&&(!count||count>plan.total*.81))
    wakeTimer=setTimeout(wake,phase==='iron'?68:31);
}
function inspect(){
  if(!plan)return {phase:'load'};
  return {phase,name:plan.name,count,total:plan.total,remaining:left,heat,peel,
    dot:phase==='detail'?dotScreen():null,handle:phase==='peel'?PressArt.getHandle(peel):null,replay:!!playback};
}
// The paper and the iron extend beyond the square of the pegboard. Keep the
// interactive square stationary while fitting the surrounding linen to the display.
function fitLayout(){
  const bench=$('bench');
  app.style.removeProperty('max-width');bench.style.removeProperty('height');
  if(!getComputedStyle(document.documentElement).getPropertyValue('--board').trim()){
    let over=Math.max(0,app.offsetHeight-window.innerHeight+1);
    if(over>1){
      const w=bench.clientWidth,h=bench.clientHeight;
      const need=h-over,extra=Math.max(0,w-need);
      if(extra>0)app.style.maxWidth=Math.max(296,app.clientWidth-extra-3)+'px';
      bench.style.height=Math.max(bench.clientWidth,Math.min(need,bench.clientWidth*1.25))+'px';
    }
  }
  if(field){field.resize();wake()}
}
async function start(){
  window.BeadImages={};
  await Promise.all(Object.entries(BeadSources).map(async([id,src])=>{
    const img=new Image();img.src=src;
    await img.decode();BeadImages[id]=img;
  }));
  $('bench').style.backgroundImage='url("'+BeadSources.linen+'")';
  for(const id of Object.keys(names)){
    const g=$(id).querySelector('canvas').getContext('2d');
    g.imageSmoothingQuality='high';g.drawImage(BeadImages[id+'Cast'],-3,-5,160,160);
  }
  fitLayout();field=BeadField.make();setSound(enabled);
  change(read('current')==='wink'?'wink':'open');
  $('loading').hidden=true;
  window.workshop=Object.freeze({inspect});
  if(window.ResizeObserver)new ResizeObserver(()=>{field.resize();wake()}).observe($('bench'));
  window.addEventListener('resize',fitLayout);
  document.fonts?.ready.then(fitLayout);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){stopContact();save();sound.stop();if(calendar)cancelAnimationFrame(calendar);calendar=0}
    else wake();
  });
  wake();
}
start().catch(err=>{$('loading').textContent='载入失败，请用新版浏览器重新打开';console.error(err)});
})();