'use strict';
const assert=require('node:assert/strict');
require('../src/dishes.js');
require('../src/physics.js');
const pilot=require('./pilot.cjs');
const {create,R}=Hotpot,{levels,chapters}=HotpotDishes;
assert.equal(levels.length,36);assert.equal(new Set(levels.map(f=>f.name)).size,36);
assert.equal(chapters.length,6);
let victories=0, longest=0, overallPeak=0, clamps=0;
for(const [hz,wait] of [[20,0],[30,2.5],[60,0],[90,2.5]]){
 for(const L of levels){
  const events=[],p=create(name=>events.push(name)),s=p.reset(L.id),drive=pilot();
  assert.equal(L.chapter,Math.floor((L.id-1)/6));
  assert.equal(s.level,L.id);
  for(let i=0;i<wait*hz;i++)p.tick(1/hz);
  assert.equal(s.heat,42);assert.equal(s.phase,'ready');assert.equal(s.elapsed,0);
  const used=new Set();let prev=0;
  for(let k=0;k<45*hz&&s.phase!=='lose'&&s.phase!=='win';k++){
   const dest=drive(s);
   if(!k)p.press(dest.x,dest.y);else p.move(dest.x,dest.y);
   p.tick(1/hz);
   assert(Number.isFinite(s.heat)&&s.heat>=6&&s.heat<=100);
   assert(Number.isFinite(s.body.x+s.body.y));assert(Math.hypot(s.body.x,s.body.y)<R);
   assert(s.count>=prev&&s.count-prev<=1);prev=s.count;
   if(s.lastCold&&!used.has(s.lastCold.id)){
    used.add(s.lastCold.id);if(L.ordered)assert.equal(s.lastCold.id,used.size)
   }
  }
  assert.equal(s.phase,'win','level '+L.id+' @ '+hz+'Hz '+s.reason);
  assert.equal(s.count,L.total);assert.equal(used.size,L.total);
  assert(s.stars>=1&&s.stars<=3);assert.equal(events.filter(n=>n==='frost').length,L.total);
  assert.equal(events.filter(n=>n==='win').length,1);
  if(L.final){
   assert(events.lastIndexOf('scoop')>events.lastIndexOf('frost'));
   assert(events.lastIndexOf('win')>events.lastIndexOf('scoop'));
   clamps++
  }
  overallPeak=Math.max(overallPeak,s.peak);longest=Math.max(longest,s.elapsed);victories++;
 }
}
function advance(p,t){for(let k=0;k<t*120;k++)p.tick(1/120)}
function stationary(id,t){
 const events=[],p=create(name=>events.push(name)),s=p.reset(id);
 p.press(s.body.x,s.body.y);advance(p,t);
 return {s,events}
}
for(const [id,reason] of [[1,'boil'],[19,'pinch'],[31,'net']]){
 const {s,events}=stationary(id,14);
 assert.equal(s.phase,'lose');assert.equal(s.reason,reason);assert(events.includes('caught'));
}
{
 const {s}=stationary(20,2.19);assert.equal(s.attack.fake,true);assert(s.attack.done);assert.equal(s.phase,'play');
}
{
 const p=create(),s=p.reset(25),f=s.pads[1];p.press(f.x,f.y);advance(p,1.33);assert(s.wrong>0);assert.equal(s.count,0);
 p.lift(true);assert.equal(s.target.on,false);p.reset(25);assert.equal(s.heat,42);assert.equal(s.phase,'ready');
 assert.equal(p.press(NaN,10),false);p.tick(Infinity);assert.equal(s.time,0)
}
{
 const p=create(),s=p.reset(13);
 assert(Hotpot.white(s.L,85,100));assert(!Hotpot.white(s.L,-30,0));
 assert(!Hotpot.passage(s.L,65));assert(Hotpot.passage(s.L,0));
 p.press(122,78);advance(p,.8);assert(!s.white);assert(s.stuck);
}
console.log('PASS',victories,'complete touch routes,',clamps,'final scoops. Longest',longest.toFixed(2),'s. Peak',overallPeak.toFixed(1)+'%.');
console.log('PASS heat, feints, chopsticks, skimmer, divider, order, cancellation, reset and invalid input');
