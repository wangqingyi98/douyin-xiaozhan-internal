'use strict';
const assert=require('node:assert/strict');
require('../src/levels.js');require('../src/game.js');
assert.equal(SipBook.levels.length,36);
assert.equal(new Set(SipBook.levels.map(L=>L.steps.map(z=>z.full).join(' '))).size,36);
let passes=0,total=0,shortest=Infinity;
const events=new Set();
const g=SipPlay.create(e=>events.add(e)),s=g.s;
for(const fps of [24,30,60,90,120])for(const L of SipBook.levels){
 g.reset(L.id);
 const dt=1/fps;
 let ring=0;
 while(s.phase!=='win'&&s.t<45){
  if(s.phase==='ready'&&s.pt>.24)g.press(s.goal);
  if(s.asking){
   ring+=dt;
   if(ring>.175){g.move(s.goal);ring=0}
  }
  if(s.phase==='sip'&&s.full&&s.clock>=s.finishTime+.162){
   shortest=Math.min(shortest,s.edge-s.clock);
   g.lift();
  }
  g.tick(dt);
  assert.ok([s.x,s.y,s.fill,s.shadow].every(Number.isFinite));
  assert.ok(s.phase!=='hit','Unexpected slap at '+[L.id,s.a.full,s.phase,s.pt,s.y].join('/'));
 }
 assert.equal(s.phase,'win');assert.equal(s.stars,3);assert.equal(s.turn,L.total);
 passes++;total+=s.turn;
}
function until(f){for(let i=0;i<760;i++){if(f())return;g.tick(1/60)}assert.fail('Time out: '+s.phase)}
g.reset(2);g.press(2);g.tick(.1);assert.equal(s.phase,'ready');g.move(0);assert.equal(s.phase,'land');
g.interrupt();assert.equal(s.phase,'ready');assert.equal(s.miss,0);assert.equal(s.down,false);
g.press(0);until(()=>s.phase==='sip');g.lift();until(()=>s.phase==='ready');
assert.equal(s.miss,1);assert.equal(s.turn,0);
g.press(0);until(()=>s.full);g.lift();until(()=>s.phase==='ready');assert.equal(s.turn,1);
g.press(2);until(()=>s.clock>s.edge+.01);g.lift();until(()=>s.phase==='lose');
assert.equal(s.missed,false);assert.equal(s.turn,1);
g.reset(7);g.press(s.goal);until(()=>s.asking);until(()=>s.phase==='lose');assert.equal(s.missed,true);
g.reset(36);g.press(s.goal);until(()=>s.asking);g.move(s.goal);g.interrupt();assert.equal(s.phase,'ready');assert.equal(s.goal,0);
for(const key of ['land','wrong','bubble','arrow','move','early','lift','hand','paw','both','smack','full','safe','win','lose'])assert.ok(events.has(key),key);
console.log('Passed',passes,'plays,',total,'sips across 24/30/60/90/120 fps; tightest spare time',Math.round(shortest*1000),'ms;',events.size,'events.');
