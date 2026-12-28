'use strict';
const assert=require('node:assert/strict');
const {signal}=require('./model.cjs');
const {create,rotation}=globalThis.SpinGame;
const {levels,chapters}=globalThis.SpinLevels;
assert.equal(chapters.length,6);assert.equal(levels.length,36);
assert.equal(new Set(levels.map(l=>l.name)).size,36);
const log=[];const g=create((type,x,y,amplitude)=>{assert(Number.isFinite(x+y+amplitude));log.push(type)}),s=g.s;
const run=(n,hz=60)=>{for(let i=0;i<n;i++)g.tick(1/hz)};
for(const l of levels){
 assert.equal(g.reset(l.id),s);assert.equal(l.chapter,Math.floor((l.id-1)/6));
 run(25);assert.equal(s.clock,0);assert.equal(s.phase,'ready');
 assert.equal(s.stains+s.misses+s.progress,0);
 assert(s.water.every(x=>Number.isFinite(x)));
 assert(l.steps.every(step=>step!==0&&Math.abs(step)<l.rails));
 if(l.turn)assert(rotation(l,0)*rotation(l,l.turn)<0);
 g.down();g.tick(.2);g.cancel();assert.equal(s.mode,'hang');assert(!s.down);assert.equal(s.charge,0)
}
g.reset(1);g.down();run(3);assert.equal(g.up(),false);
assert.equal(s.tosses,0);assert(s.alertTime>0);
g.down();run(11);assert(g.up());assert.equal(s.mode,'fly');run(43);
assert(s.misses>0);assert.equal(s.mode,'rescue');
run(42);assert.equal(s.mode,'hang');assert.equal(s.progress,0);
for(let i=0;i<2;i++){g.down();run(10);g.up();run(78)}
run(56);assert.equal(s.phase,'lose');assert.equal(s.reason,'miss');
g.reset(1);g.down();run(15*60);assert.equal(s.reason,'time');assert.equal(s.phase,'lose');
g.reset(36);
// Intentionally hit a real sock and check the resulting strike.
let found=false;
for(let i=0;i<600;i++){
 if(s.mode==='hang'&&!s.down)g.down();
 if(s.mode==='hang'&&s.ready&&s.blocked)g.up();
 g.tick(1/60);if(s.stains){found=true;break}
}
assert(found);assert(s.dyed>0);assert(log.includes('dye'));
g.reset(36);g.down();run(150);assert(s.boost);assert(log.includes('brake'));
let belt=false,flight=null;
g.reset(36);
for(let i=0;i<1950&&s.phase!=='win';i++){
 const a=signal(s);
 if(a==='up'){
  flight={x:s.plan.at(-1).x,y:s.plan.at(-1).y};belt||=s.belt
 }
 if(a)g[a]();
 g.tick(1/60);
 if(s.justCaught&&flight){
  assert(Math.hypot(s.p.x-flight.x,s.p.y-flight.y)<8);
  flight=null
 }
}
assert.equal(s.phase,'win');assert(belt);assert.equal(s.stars,3);
for(const type of ['splash','start','short','green','throw','catch','miss','dunk','lose','win'])assert(log.includes(type),type);
function sample(hz){
 const q=create(),x=q.reset(26);
 q.down();for(let j=0;j<hz/2;j++)q.tick(1/hz);
 q.up();for(let j=0;j<hz;j++)q.tick(1/hz);
 return JSON.stringify(x)
}
assert.equal(sample(30),sample(120));assert.equal(sample(60),sample(90));
console.log('36 levels: idle, hold/cancel, missed grips, lifeline, timeout, dye, extra loft, reverse, buckle, flight prediction and fixed steps passed');
