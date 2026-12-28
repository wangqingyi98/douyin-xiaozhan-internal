(function(root){
'use strict';
const {levels,poses,actions}=root.ShiftLevels;
const G=root.ShiftSpace,M=root.ShiftModels,Lamp=root.ShiftLights;
const {H,W,clamp,smooth,occupied,project,trace,translated,V}=G;
const {min,max,abs,hypot,cos,sin}=Math;
const decoys={
 case:'脚边那块方影来自公文包，腿还是直的。',
 cup:'这位端着杯子站得很稳。看看另一双膝盖。',
 bag:'提袋也会投出方影，但下面没有交叉的凳腿。',
 phones:'耳边有一副耳机。把目光移到影子的膝盖。',
 book:'手上那本书没动。找坐在小凳子上的身影。',
 umbrella:'那根长线是收起的伞，和凳腿不一样。',
 cap:'帽檐翘起来了，双腿却没有弯。',
 parcel:'胸前的是一只纸箱，留意膝盖旁的凳子。'
};
function renderItem(p,i){
 const body=M.human(p);
 return {i,person:p,who:M.cast[p.id],body,face:body.eye,front:trace(body.forms,null)}
}
function furniture(item){
 const model=M.prop(item);
 return {item,model,front:trace(model.forms,null)}
}
function create(event=()=>{}){
 const s={};
 let target,rest,hidden,version='',elapsedPose=0;
 function phase(name){s.phase=name;s.age=0}
 function note(value,time=2){s.message=value;s.messageTime=time}
 function sideways(lamp,seat){
  if(!lamp||seat<.001)return s.actors[s.L.target].body;
  // The illicit shadow turns its stool sideways to the main light. Its
  // ankles remain at the commuter's shoes. The whole body is then cast
  // through every active light with a single shared articulated posture.
  const point=project([target.x,target.y/V,61*target.k],lamp);
  const dx=point[0]-target.x,dy=point[1]-target.y;
  const sign=lamp.kind==='sun'?(target.x<210?-1:1):Math.sign(dx)||1;
  let turn=Math.atan2(-dy*sign,-dx*sign/V);
  turn=target.yaw+Math.atan2(sin(turn-target.yaw),cos(turn-target.yaw));
  return M.human({...target,turn},seat,s.L.pose)
 }
 function reset(id=1){
  const L=levels[clamp(id|0,1,36)-1];
  target=L.people[L.target];rest=M.human(target,1,L.pose);
  const actors=L.people.map(renderItem),props=L.props.map(furniture);
  elapsedPose=0;version='';hidden=null;
  Object.assign(s,{id:L.id,level:L.id,L,actors,props,angle:L.angle,mask:L.mask,phase:'ready',time:0,age:0,
   seconds:0,switched:false,seat:0,exit:0,started:false,seen:false,locked:false,
   auto:L.light==='car',autoT:0,mistakes:0,hints:0,stars:0,selected:-1,wrong:-1,shake:0,replay:0,
   flashes:0,missSpot:null,lockPoint:null,focus:null,goal:null,goalTime:0,prompt:'',message:'',
   messageTime:0,lights:[],passes:[],evidence:[],hintPulse:0,answer:null});
  if(L.task==='circle'){
   const lamp=Lamp.sources(L,L.goal,L.goalMask||1)[0];
   s.goal=project(sideways(lamp,1).head,lamp)
  }
  geometry();return s
 }
 function bodyAt(x,y,pad=0){
  let index=-1,best=-999;
  for(const a of s.actors){
   if(a.person.y>best&&occupied(a.front,x,y,pad)){index=a.i;best=a.person.y}
  }
  for(const f of s.props)if(f.item.y>best&&occupied(f.front,x,y,pad))return -2;
  return index
 }
 function shadowAt(x,y,pad=0){
  const result=[];
  for(const pass of s.passes){
   if(!Lamp.lit(pass.light,x,y,2))continue;
   if(pass.obstacles.some(h=>occupied(h,x,y)))continue;
   for(const q of pass.shadows){
    if(occupied(q.region,x,y,pad))result.push(q)
   }
  }
  return result
 }
 function canSee(q){
  const h=q.head;
  if(!Lamp.lit(q.light,h[0],h[1],-1))return null;
  const candidates=[h,[h[0]+8,h[1]],[h[0]-8,h[1]],[h[0],h[1]+7],[h[0],h[1]-7],q.hip,q.knee];
  for(const spot of candidates){
   const [x,y]=spot;
   if(!Lamp.lit(q.light,x,y,-1)||bodyAt(x,y,1)!==-1)continue;
   const hits=shadowAt(x,y,0);
   if(hits.length&&hits.some(a=>a===q)&&hits.every(a=>a.i===q.i))return spot
  }
  return null
 }
 function pose(){
  const L=s.L,seat=s.seat;
  if(!seat)return s.actors[L.target].body;
  if(L.task==='exit'&&s.exit>.02){
   const d=s.exit;
   const body=M.human({...target,walk:9*sin(d*18)},seat*(1-smooth(d*4)),'rest');
   const dx=d*99,dy=(-33*d-5.9*abs(sin(d*16)))/V;
   const shift=p=>[p[0]+dx,p[1]+dy,p[2]];
   return {forms:translated(body.forms,dx,dy),head:shift(body.head),hip:shift(body.hip),knee:shift(body.knee),foot:shift(body.foot)}
  }
  return sideways(s.lights.find(l=>Lamp.relevant(L,l)),seat)
 }
 function geometry(){
  const {L}=s;
  const newVersion=[s.angle.toFixed(5),s.mask,s.seat.toFixed(3),s.exit.toFixed(3)].join('/');
  if(newVersion===version)return;
  version=newVersion;
  s.lights=Lamp.sources(L,s.angle,s.mask);hidden=pose();
  s.passes=s.lights.map(light=>{
   const shadows=s.actors.map((a,i)=>{
    const special=i===L.target&&Lamp.relevant(L,light);
    const obj=special?hidden:a.body;
    return {i,light,special,region:trace(obj.forms,light),head:project(obj.head,light),hip:project(obj.hip,light),
     knee:project(obj.knee,light),foot:project(obj.foot,light)}
   });
   return {light,shadows,obstacles:s.props.map(o=>trace(o.model.forms,light))}
  });
  s.evidence=[];
  if(s.seat>.75&&(L.task!=='exit'||s.exit>.5)){
   for(const pass of s.passes){
    const q=pass.shadows[L.target];if(!q.special)continue;
    const spot=canSee(q);if(spot)s.evidence.push({q,spot})
   }
  }
  if(s.evidence.length)s.seen=true;
  s.revision=(s.revision||0)+1
 }
 function begin(){
  if(s.phase==='ready'){phase('play');event('start')}
  return s.phase==='play'&&!s.locked
 }
 function adjust(u){
  if(!Number.isFinite(u)||!begin())return;
  const d=abs(s.angle-u);
  s.auto=false;s.angle=clamp(u);
  if(d>.005)s.switched=true;
  geometry()
 }
 function toggle(index){
  if(s.L.light==='sun'||!begin()||!(index===0||index===1))return;
  s.mask^=1<<index;s.switched=true;
  if(!s.mask||s.L.light==='mirror'&&!(s.mask&2)){s.seat=0;elapsedPose=0}
  event(s.mask&(1<<index)?'lightOn':'lightOff',index);
  s.messageTime=0;geometry()
 }
 function traffic(){
  if(s.L.light!=='car'||!begin())return;
  s.auto=!s.auto;s.switched=true;
  if(s.auto)s.autoT=Math.asin(clamp((s.angle-.5)/.48,-1,1));
  event('click');geometry()
 }
 function win(q){
  s.stars=max(1,3-s.mistakes-s.hints);
  s.auto=false;s.selected=s.L.target;
  s.answer=q||s.evidence[0]?.q||s.passes.find(p=>Lamp.relevant(s.L,p.light))?.shadows[s.L.target];
  s.messageTime=0;s.shake=0;phase('win');event('win')
 }
 function mistake(index,x,y){
  s.mistakes++;s.wrong=index;s.shake=.52;s.flashes=2.25;s.missSpot=[x,y];
  const a=s.actors[index];
  note(a?decoys[a.who.prop]:'换一个角度，沿着鞋尖再看一次。',2.68);
  if(s.mistakes>=3){s.auto=false;phase('review');event('review')}
  else event('wrong')
 }
 function inaccessible(){
  if(!s.mask)return '先点亮一盏灯，看看地上的影子。';
  if(s.L.light==='mirror'&&!(s.mask&2))return '打开反光。玻璃那侧才看得出动作。';
  if(!s.switched)return s.L.light==='sun'?'先左右拖一拖太阳，看谁的腿弯了。':'先换个角度，或者切换一盏灯。';
  if(s.seat<.75)return '再等一瞬，看看影子会不会动。';
  if(s.L.task==='exit'&&s.exit<.5)return '把太阳再往右推，看看谁先离开原地。';
  return s.L.light==='car'?'移动光束，让影子露出来。':'影子被挡住了，换个方向照。'
 }
 function guard(){
  if(s.locked)return true;
  if(!s.switched||!s.mask||!s.evidence.length){
   note(inaccessible(),1.91);event('hint');return false
  }
  return true
 }
 function tap(x,y){
  if(!Number.isFinite(x+y)||!['ready','play'].includes(s.phase))return;
  if(s.L.task==='circle'){
   note('拖动光源，让坐下的头影在白圈里停一会儿。');return
  }
  if(!guard())return;
  const body=bodyAt(x,y,8);
  const owner=s.locked||s.L.task==='owner'||s.L.task==='exit';
  const hits=shadowAt(x,y,0);
  if(owner){
   if(body<0){
    note(hits.length?'顺着这道影子找鞋尖，点它的主人。':'点人物的脸或衣服。');return
   }
   if(body===s.L.target)win();
   else mistake(body,x,y);
   return
  }
  if(bodyAt(x,y,1)>=0){note('这一步请点地上的影子。');return}
  const found=hits.length?hits:shadowAt(x,y,7);
  if(!found.length){note('点地上的人影，试试头影或弯曲的膝盖。');return}
  const q=found.find(h=>h.special);
  if(found.some(h=>h.i!==found[0].i)){
   note('这里有重影。把光源错开，点没有重叠的部分。');return
  }
  if(!q){
   if(found[0].i===s.L.target){note('这是直射的影子。看蓝色的反光。');return}
   mistake(found[0].i,x,y);return
  }
  if(s.L.task==='link'){
   s.lockPoint=[x,y];s.locked=true;s.messageTime=0;s.auto=false;
   event('lock')
  }else win(q)
 }
 function hint(){
  if(!['ready','play'].includes(s.phase))return;
  s.hints+=1;s.hintPulse=3.5;event('hint');
  if(s.locked){note('从标记处往回找，点影子脚边的上班族。',3.5);return}
  if(s.hints===1){
   if(s.switched&&s.seat>.6&&s.L.task!=='circle'&&s.L.task!=='exit')s.replay=.45;
   note(s.L.clue,4.65);return
  }
  if(s.L.task==='exit'){note('让太阳滑到最右端，看看哪双鞋下空了。',4.5);return}
  if(s.L.task==='circle'){
   const at=s.L.goal<.33?'左边':s.L.goal>.66?'右边':'中段';
   const lamp=s.L.goalMask?Lamp.names[s.L.light][s.L.goalMask===2?1:0]:'太阳';
   note('用'+lamp+'，把滑块向'+at+'挪一挪。',4);return
  }
  const group=target.y<180?'上方':target.y<278?'中间':'下方';
  note('留意广场'+group+'那排人的膝盖。',4.2)
 }
 function tick(delta){
  if(!Number.isFinite(delta)||delta<0)return;
  const dt=min(.22,delta),L=s.L;
  s.time+=dt;s.age+=dt;s.flashes=max(0,s.flashes-dt);s.shake=max(0,s.shake-dt);
  s.hintPulse=max(0,s.hintPulse-dt);s.messageTime=max(0,s.messageTime-dt);
  if(s.phase==='review'&&s.age>1.83)phase('lose');
  if(!['play','ready'].includes(s.phase))return;
  if(s.auto&&!s.locked){
   s.autoT+=dt*(L.speed||.85);
   s.angle=.5+.48*sin(s.autoT);
   if(s.time>.66){begin();s.switched=true}
  }
  if(s.phase==='play')s.seconds+=dt;
  if(s.switched&&s.mask&&(s.L.light!=='mirror'||s.mask&2)&&(!s.locked||s.seat<1)){
   if(s.replay>0){s.replay=max(0,s.replay-dt);elapsedPose=max(0,elapsedPose-dt*1.91)}
   else elapsedPose=min(.66,elapsedPose+dt);
   s.seat=smooth(elapsedPose/.66)
  }
  if(L.task==='exit')s.exit+=clamp(smooth((s.angle-.73)/.23)-s.exit,-dt*1.48,dt*1.26);
  geometry();
  if(L.task==='circle'){
   const p=s.evidence.find(({q})=>hypot(q.head[0]-s.goal[0],q.head[1]-s.goal[1])<17.4);
   s.goalTime=p?s.goalTime+dt:0;
   if(s.goalTime>=.37)win(p.q)
  }
 }
 function instruction(){
  if(s.phase==='win')return s.L.task==='exit'?'下班铃还没响，影子已经走了。':M.cast[target.id].label+'的影子'+poses[s.L.pose]+'了。';
  if(s.phase==='review'||s.phase==='lose')return s.message;
  if(s.messageTime>0)return s.message;
  if(s.locked)return '沿这道影子找到脚尖，点它的主人。';
  if(!s.mask)return '先点亮一盏路灯，再看看谁偷偷坐下。';
  if(s.L.light==='mirror'&&!(s.mask&2))return '试试打开反光。玻璃能照出另一面。';
  if(s.L.task==='exit')return '拖到傍晚，点出谁的影子提前下班。';
  if(s.L.task==='circle')return '把坐下的头影移进白圈，停一下。';
  if(!s.switched&&s.L.light==='sun'){
   if(s.L.task==='owner')return '先拖动太阳观察影子\n谁坐下了？点一下本人';
   if(s.L.task==='link')return '拖动太阳，先点坐影，再找主人。';
   return '拖动太阳，点一下坐下的影子。'
  }
  if(!s.switched&&s.L.light==='mirror')return '切换灯光，注意蓝色反光里的坐姿。';
  if(s.L.task==='link')return '先点坐下的影子，再找它的主人。';
  if(s.L.task==='shadow')return '点一下坐在小凳上的影子。';
  return '谁的影子坐下了？点一下本人。'
 }
 reset(1);
 return {s,reset,adjust,toggle,traffic,tap,hint,tick,instruction,bodyAt,shadowAt}
}
root.ShiftGame={create};
})(globalThis);
