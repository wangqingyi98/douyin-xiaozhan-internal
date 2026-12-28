'use strict';
const assert=require('node:assert/strict');
require('../src/levels.js');require('../src/model.js');
const {levels}=BagBook,events=new Set();
const model=BagGame.create(e=>events.add(e)),s=model.s;
assert.equal(levels.length,36);
assert.equal(new Set(levels.map(L=>L.rows)).size,36);
const results={plays:0,three:0,hooks:0,release:0,worst:0};
function solve(L,fps,delay){
 model.reset(L.id);
 const rows=L.rows.split(' ');
 assert.ok(rows.length===5&&rows.every(r=>r.length===5));
 assert.equal(rows[0][Number(L.route[0])-1],'@');
 const points=[];
 for(let i=0;i<delay*fps;i++)model.tick(1/fps);
 for(let i=1;i<L.path.length;i++){
  const from=L.path[i-1],to=L.path[i];
  if(from.x!==to.x)points.push({x:from.x,y:to.y});
  points.push(to);
 }
 let target;
 model.press(s.x,s.y);
 while(s.phase==='play'){
  if(!target||Math.hypot(s.x-target.x,s.y-target.y)<8){
   target=points.shift();assert.ok(target,'unreached door, level '+L.id);
  }
  let aim=target;
  const a=s.snag;
  if(a&&a.time>.15)aim={x:s.x-a.dx*42,y:s.y-a.dy*42};
  if(s.items.some(q=>q.near)&&!a)model.lift();
  else{
   if(!s.down)model.press(s.x,s.y);
   model.move(aim.x,aim.y);
  }
  model.tick(1/fps);
  assert.ok(s.strap.every(n=>Number.isFinite(n.x+n.y)));
  assert.ok(s.x>=53&&s.x<=367&&s.y>=36);
 }
 assert.equal(s.phase,'leaving',[L.id,L.route,fps,delay,s.x,s.y].join('/'));
 assert.equal(s.escaped,s.hooks);
 for(let j=0;j<fps;j++)model.tick(1/fps);
 assert.equal(s.phase,'win');assert.ok(s.score<=L.seconds*1000&&s.score>0);
 results.plays++;results.three+=s.stars===3?1:0;results.hooks+=s.hooks;
 results.release+=s.escaped;results.worst=Math.max(results.worst,Math.round(s.elapsed*1000));
}
for(const L of levels)for(const fps of [24,30,60,90,120])for(const delay of [0,.43,.84,1.38,2.17])solve(L,fps,delay);
model.reset(7);
assert.equal(model.press(210,440),false);assert.equal(s.phase,'ready');
model.press(s.x,s.y);model.move(s.x,376);
for(let j=0;j<120;j++)model.tick(1/60);
assert.ok(s.snag);assert.equal(s.phase,'play');const a=s.snag;
assert.ok(Math.hypot(s.x-a.x,s.y-a.y)<=a.limit+.1);
model.interrupt();model.tick(.1);assert.ok(s.snag);assert.equal(s.down,false);
model.press(s.x,s.y);model.move(s.x-a.dx*36,s.y-a.dy*36);model.tick(.088);
assert.equal(s.snag,null);assert.equal(s.escaped,1);
model.reset(25);model.press(s.x,s.y);model.move(s.x,213);
for(let i=0;i<100;i++)model.tick(1/60);
const dog=s.items.find(q=>q.kind==='leash');
assert.ok(dog.near);assert.ok(dog.clock<0);model.lift();
for(let i=0;i<60;i++)model.tick(1/60);
assert.ok(dog.clock>=0);
model.reset(1);model.press(s.x,s.y);model.lift();
for(let i=0;i<200;i++)model.tick(.1);
assert.equal(s.phase,'lose');assert.equal(s.stars,0);assert.equal(s.score,0);
assert.ok(['snag','free','box','woof','leash','rush','win','lose','shut','tick','clear'].every(e=>events.has(e)));
console.log(results,'events',events.size);
