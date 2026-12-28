(function(root){
'use strict';
const {levels,isRed}=BleepBook;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(x,b));
function create(emit=()=>{}){
 const s={};
 function reset(n){
  const L=levels[clamp(Math.round(n)||1,1,36)-1];
  Object.assign(s,{L,level:L.id,phase:'ready',time:0,elapsed:0,phaseTime:0,buttons:[false,false],damage:0,by:0,
   combo:0,longest:0,correct:0,secrets:0,total:0,ratio:1,stars:0,hearts:L.tries,reaction:['',''],flashAt:[-5,-5],fail:'',
   track:L.items.map(q=>({...q,started:false,issued:false,marked:false,over:false,score:0,flip:!q.prev}))});
  return s
 }
 function begin(){
  if(s.phase!=='ready')return;
  s.phase='play';s.phaseTime=0;s.elapsed=0;emit('begin',0)
 }
 function set(lane,state){
  lane=Number(lane);if(s.phase!=='play'||lane<0||lane>(s.L.duet?1:0)||!Number.isInteger(lane))return;
  if(s.buttons[lane]===!!state)return;
  s.buttons[lane]=!!state;emit(state?'cut':'open',lane)
 }
 function release(){set(0,false);set(1,false)}
 function finish(win){
  s.phase=win?'win':'lose';s.phaseTime=0;s.buttons[0]=s.buttons[1]=false;
  s.stars=!win?0:s.damage===0&&s.ratio>=.883?3:s.ratio>.74?2:1;
  emit(s.phase,s.stars)
 }
 function grade(q){
  const a=clamp(q.score/q.span);
  const pass=a>=(q.red?.59:.57);
  s.total++;s.by+=a;s.ratio=s.by/s.total;
  if(pass){
   s.correct++;s.combo++;s.longest=Math.max(s.longest,s.combo);
   if(q.red)s.secrets++
  }else{
   s.damage++;s.hearts--;s.combo=0;
   s.fail=q.red?'漏播「'+q.text.replace(/[！？]/g,'')+'」':'误消「'+q.text.replace(/[！？]/g,'')+'」'
  }
  s.reaction[q.lane]=pass?(q.red?'拦住了':'漂亮'):(q.red?'漏了':'误消');
  s.flashAt[q.lane]=s.time;
  emit(pass?'ok':'oops',q.lane,q)
 }
 function step(dt){
  if(!Number.isFinite(dt)||dt<=0)return;
  const v=Math.min(.22,dt);
  s.time+=v;s.phaseTime+=v;
  if(s.phase!=='play')return;
  const start=s.elapsed,end=start+v;
  s.elapsed=end;
  for(const q of s.track){
   if(q.over)continue;
   if(!q.issued&&end>=q.at-s.L.lead){q.issued=true;emit('cue',q.lane,q)}
   if(!q.flip&&end>=q.lock){q.flip=true;emit('flip',q.lane,q)}
   if(!q.started&&end>=q.at){q.started=true;emit('speak',q.lane,q)}
   if(!q.started)continue;
   // Integrate the part of the current frame that overlaps the spoken syllables.
   const share=Math.max(0,Math.min(end,q.end)-Math.max(start,q.at));
   if(s.buttons[q.lane]===q.red)q.score+=share;
   if(end+1e-7>=q.end){
    q.over=true;grade(q);
    if(s.hearts<1){finish(false);return}
   }
  }
  if(end>=s.L.length)finish(true)
 }
 reset(1);
 return {s,reset,begin,set,release,tick:step}
}
function peek(s,lane){
 const q=s.track.find(e=>e.lane===lane&&!e.over);
 if(!q)return null;
 const next=s.track.find(e=>e.lane===lane&&e.i>q.i);
 const now=s.elapsed,key=q.flip?q.key:q.prev;
 return {q,lane,next:next?(next.flip?next.key:next.prev):null,text:BleepLines[key][0],red:isRed(key),pending:!q.flip,
  wait:q.at-now,f:clamp((now-q.at)/q.span),mouth:now>q.at?+q.meter[Math.min(q.meter.length-1,Math.floor((now-q.at)*q.pitch*40))]/9:0}
}
root.BleepDesk={clamp,create,peek}
})(globalThis);
