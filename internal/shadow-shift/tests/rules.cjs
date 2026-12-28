'use strict';
const assert=require('node:assert/strict');
const {advance,solve}=require('./model.cjs');
const {levels,chapters}=globalThis.ShiftLevels;
const {create}=globalThis.ShiftGame;
const G=globalThis.ShiftSpace,A=globalThis.ShiftLights;
const nearly=(a,b,eps=1e-6)=>assert(Math.abs(a-b)<eps,a+' != '+b);
assert.equal(levels.length,36);assert.equal(chapters.length,6);
assert.equal(new Set(levels.map(l=>l.name)).size,36);
assert.equal(new Set(levels.map(l=>l.task)).size,5);
const events=[];
const g=create((key)=>events.push(key)),s=g.s;
for(const l of levels){
 assert.equal(s,g.reset(l.id));assert.equal(l.chapter,Math.floor((l.id-1)/6));
 assert.equal(new Set(l.people.map(p=>p.id)).size,l.people.length);
 for(const a of s.actors)assert.equal(g.bodyAt(...a.face),a.i);
 // Blind taps cannot solve a puzzle before the cast has been seen.
 g.tap(...s.actors[l.target].face);
 assert.equal(s.phase,'ready');assert.equal(s.mistakes,0);
 const plan=solve(l.id).p;assert(plan.proof,'visible witness '+l.id);
 assert(s.actors.every(a=>a.front.shapes.every(p=>Number.isFinite(p.x0+p.x1+p.y0+p.y1))));
 if(l.task==='circle'){
  assert(s.goal[0]>18&&s.goal[0]<402&&s.goal[1]>18&&s.goal[1]<418);
  assert.equal(g.bodyAt(...s.goal),-1,'chalk ring uncovered '+l.id)
 }
}
const sun={d:[-.74,-1.51,1]},lamp={at:[185,-300,388]};
for(const l of [sun,lamp]){
 const m=G.project([130,181,0],l);nearly(m[0],130);nearly(m[1],181*G.V)
}
// Every limb of the point-light projection lies on a ray tangent to the
// original ellipsoid. The sphere provides a closed-form distance check.
const sphere={kind:'orb',p:[204,147,45],u:[15,0,0],v:[0,15,0],w:[0,0,15],cast:true};
for(const l of [sun,lamp]){
 const path=G.trace([sphere],l).shapes[0];
 assert.equal(path.poly.length,18);
 for(const p of path.poly){
  const ground=[p[0],p[1]/G.V,0];
  const ray=l.d||G.sub(ground,l.at);
  const d=G.len(G.cross(G.sub(sphere.p,ground),ray))/G.len(ray);
  nearly(d,15,.00001)
 }
}
// Reflected paths have equal angles at the glass pane.
g.reset(25);
for(const h of [.15,.42,.7,.92]){
 const mirror=A.sources(s.L,h,2)[0],p=[159,356,72];
 const [x,y,z]=A.mirrorPath(mirror,p),spot=[x,y/G.V,z];
 const incoming=G.norm(G.sub(spot,mirror.physical)),leaving=G.norm(G.sub(p,spot));
 nearly(incoming[0],-leaving[0]);nearly(incoming[1],leaving[1]);nearly(incoming[2],leaving[2])
}
g.toggle(1);advance(g,.91);assert(!s.evidence.length);g.tap(...s.actors[s.L.target].face);
assert.notEqual(s.phase,'win');
g.toggle(1);g.toggle(0);advance(g,.92);assert(s.evidence.length);
g.reset(13);assert(s.auto);const old=s.angle;
advance(g,1);assert.notEqual(s.angle,old);g.traffic();const held=s.angle;advance(g,1);assert.equal(s.angle,held);
g.reset(1);g.adjust(.43);advance(g,1);assert(s.evidence.length);
const miss=s.actors.find(a=>a.i!==s.L.target).face;
g.tap(...miss);assert.equal(s.mistakes,1);assert(g.instruction().length>5);
g.tap(...miss);g.tap(...miss);assert.equal(s.phase,'review');advance(g,2);assert.equal(s.phase,'lose');
g.reset(1);g.hint();g.adjust(.43);advance(g,.91);g.tap(...s.actors[s.L.target].face);
assert.equal(s.phase,'win');assert.equal(s.stars,2);
g.reset(5);g.adjust(.78);advance(g,1);g.tap(...s.evidence[0].spot);assert(s.locked);
const angle=s.angle;g.adjust(.31);assert.equal(angle,s.angle);
g.tap(...s.actors[s.L.target].face);assert.equal(s.stars,3);
g.reset(36);g.adjust(.42);advance(g,1);assert(!s.evidence.length);
g.adjust(.99);advance(g,.95);assert(s.evidence.length);assert(s.exit>.9);
for(const key of ['start','hint','lightOn','lightOff','wrong','review','win','lock'])assert(events.includes(key),key);
console.log('All 36 layouts, geometric rays, reflection law, lamp state, traffic freeze, clues, lock, scoring and escape passed');
