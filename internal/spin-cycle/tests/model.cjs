'use strict';
const assert=require('node:assert/strict');
require('../src/levels.js');require('../src/game.js');
const {create}=globalThis.SpinGame;
function signal(s,team=0){
 if(!['ready','play'].includes(s.phase))return '';
 if(s.mode==='hang'&&!s.down)return 'down';
 if(s.down&&s.clear&&Math.abs(s.charge-s.goal)<s.half*(.34+.19*(team%4)))return 'up';
 return ''
}
function play(id,hz=60,ready=.14,variant=0){
 const g=create(),s=g.reset(id);let last=-1;
 for(let i=0;i<Math.round(hz*ready);i++)g.tick(1/hz);
 let worst=0;
 for(let i=0;i<hz*(s.L.seconds+1)&&['ready','play'].includes(s.phase);i++){
  const action=signal(s,variant);
  if(action!=='down'||s.phase==='ready'||s.modeAge>.031*(variant%5)){
   if(action)g[action]();
  }
  g.tick(1/hz);
  if(s.progress>last){last=s.progress}
  worst=Math.max(worst,Math.hypot(s.p.x,s.p.y));
  assert(Number.isFinite(s.p.x+s.p.y+s.p.angle+s.p.spin+s.clock));
 }
 return {s,worst}
}
module.exports={signal,play};
if(require.main===module){
 const full=process.argv.includes('--full');
 const list=[];
 for(const hz of full?[30,60,90,120]:[60])for(const ready of full?[0,.38]:[0]){
  let first=0,success=0,perfect=0,longest=0;
  const problems=[];
  for(let id=1;id<=36;id++){
   let best;
   for(let variant=0;variant<18;variant++){
    const result=play(id,hz,ready,variant),s=result.s;
    if(!variant&&s.phase==='win')first++;
    if(!best||best.stars<s.stars)best=s;
    if(s.stars===3)break
   }
   if(best.stars)success++;
   if(best.stars===3)perfect++;else problems.push(id);
   longest=Math.max(longest,best.clock);
   if(!full)console.log(id,best.reason,best.stars,best.clock.toFixed(1),best.progress+'/'+best.L.steps.length,'hits',best.stains,'miss',best.misses)
  }
  const r={hz,ready,first,success,perfect,problems,longest:+longest.toFixed(2)};console.log(r);list.push(r)
 }
 assert(list.every(r=>r.success===36))
}
