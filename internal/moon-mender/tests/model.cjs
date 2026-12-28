'use strict';
const assert=require('node:assert/strict');
require('../src/patterns.js');require('../src/kintsugi.js');
function plan(s){
 // Draw from end to end using normal coordinates. Deliberately leave and
 // re-enter between strokes, including when the object has turned.
 const ret=[];
 for(let line of s.lines){
  for(let run=0;run<(s.tool===1?2:1);run++){
   let list=run?[...line].reverse():[...line];
   const path=list.filter((q,i)=>!i||i===line.length-1||i%3===0);
   ret.push(path.map(q=>[q.x,q.y]))
  }
 }
 return ret
}
function test(n,hz=60,reverse=false){
 const {turn,studio}=Kintsugi;const updates=[];
 const p=studio(name=>updates.push(name)),s=p.reset(n);
 assert(s.lines.length>0&&s.marks.length>8);
 assert(s.marks.every(q=>Number.isFinite(q.x+q.y)&&Math.hypot(q.x,q.y)<=152.01));
 const t=1/hz;let g=0,rounds=0;
 p.tick(t);p.press(0,0);p.lift();
 for(let k=0;k<20;k++)p.tick(t);assert.equal(s.step,0);
 while(s.phase!=='win'&&rounds<9){
  let routes=plan(s);if(reverse)routes.reverse();const tool=s.tool;
  for(const path of routes){
   if(s.phase==='turn'||tool!==s.tool)break;
   if(reverse)path.reverse();
   for(let i=0;i<path.length;i++){
    const xy=turn(s,...path[i]);
    if(i===0)p.press(...xy);else p.move(...xy);
    p.tick(t);g++;
    if(s.phase==='turn')break
   }
   p.lift();p.tick(t);
  }
  while(s.phase==='turn')p.tick(t);
  rounds++
 }
 assert.equal(s.phase,'win',JSON.stringify({n,tool:s.tool,rounds,prog:s.progress,remaining:s.marks.filter(q=>q.done<.8).length}));
 assert.equal(updates.filter(x=>x==='win').length,1);
 assert.equal(updates.filter(x=>x==='done').length,s.modes.length);
 assert(s.marks.every(q=>q.ice===0&&q.gold===1&&q.smooth===1&&q.fill===1));
 assert.equal(s.stars,3);
 return {n,g,rounds,score:s.grade}
}
if(require.main===module){
 let all=[];assert.equal(MoonBook.levels.length,36);
 for(let n=1;n<=36;n++)for(let hz of [20,30,60,120])for(let reverse of [false,true])all.push(test(n,hz,reverse));
 console.log('levels',36,'routes',all.length,'min precision',Math.min(...all.map(e=>e.score)),'max strokes sampled',Math.max(...all.map(e=>e.g)));
 const p=Kintsugi.studio(),s=p.reset(36);p.press(6,17);for(let i=0;i<280;i++)p.tick(.05);assert(s.progress<.3);
 p.lift();p.hint();p.changeInk(2);assert.equal(s.ink,2);p.archive(36,1,2,3);assert.equal(s.phase,'win');
}
module.exports={plan,test};
