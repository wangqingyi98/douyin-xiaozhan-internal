'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {attempt}=require('./model.cjs');
const {create,nearest}=globalThis.YolkGame;
const {levels,chapters}=globalThis.YolkLevels;
assert.equal(levels.length,36);assert.equal(chapters.length,6);
assert.equal(new Set(levels.map(x=>x.name)).size,36);
const events=[];
const g=create((type,strength,x,y)=>{
 assert(Number.isFinite(strength+x+y));assert(strength>=0&&strength<=1);
 events.push(type)
});
const s=g.s;
const run=(frames,hz=60)=>{for(let i=0;i<frames;i++)g.tick(1/hz)};
for(const level of levels){
 assert.equal(g.reset(level.id),s);
 assert.equal(level.chapter,Math.floor((s.level-1)/6));
 assert(s.marks.length>=2&&s.marks.length<=6);
 for(const b of s.strips)assert(nearest(b,s.p.x,s.p.y).gap>=0);
 run(130,30);assert.equal(s.phase,'ready');assert.equal(s.clock,0);
 assert.equal(s.count,0);assert.equal(s.heat,0);
 assert(s.g.profile.every(x=>Number.isFinite(x)&&x>=53&&x<=169));
 g.tilt(NaN,1);g.tick(Infinity);assert.equal(s.phase,'ready');
 g.tilt(1,0);
 const x=s.p.x;g.tick(1/120);
 assert(Math.abs(s.p.x-x)<1);assert.equal(s.phase,'play');
 run(210);assert(Number.isFinite(s.p.x+s.p.y+s.p.z));
}
g.reset(1);const radius=s.g.profile[0];g.tilt(.7,.6);run(15);
assert(s.p.x>5&&s.p.y>5);assert(s.p.x>s.g.x);assert(s.p.stretch>1.02);
assert(Math.abs(s.g.profile[0]-radius)>1);
g.neutral();run(46);assert(Math.abs(s.tx)+Math.abs(s.ty)<.02);
g.reset(1);g.tilt(.1,0);g.neutral();run(12*60+59);assert.equal(s.phase,'lose');assert.equal(s.reason,'time');
g.reset(1);g.tilt(1,0);run(180);assert.equal(s.reason,'hot');assert.equal(s.phase,'lose');
g.reset(25);g.tilt(0,-1);run(140);assert(s.p.y>41&&s.count===0);
assert(g.toss());assert(!g.toss());run(19);assert(s.p.z>35);assert.equal(s.tosses,1);
run(28);assert(s.p.y<-44);assert.equal(s.p.z,0);
g.reset(24);g.tilt(.08,0);g.neutral();run(550);assert(s.hits>0);assert(s.peak>0);
for(const type of ['start','warn','steel','hit','clang','crisp','hop','land','wall','fry','lose'])assert(events.includes(type),type);
// Constant input repeated at different frame rates must have identical states.
const trial=rate=>{
 const x=create();const y=x.reset(32);
 x.tilt(-.28,.37);for(let n=0;n<rate;n++)x.tick(1/rate);
 x.toss();x.neutral();for(let n=0;n<rate;n++)x.tick(1/rate);
 return JSON.stringify(y)
};
assert.equal(trial(30),trial(120));assert.equal(trial(60),trial(90));
const first=attempt(1,0,60,0).s;assert.equal(first.stars,3);assert.equal(first.phase,'win');
assert.deepEqual(fs.readdirSync(path.resolve(__dirname,'../dist')),['index.html']);
console.log('36 levels: idle, activation, collision, membrane lag, heat, timeout, toss, sound events and deterministic integration passed');
