'use strict';
// Independent black-box checks for gestures, geometry, collisions and currents.
const assert=require('node:assert/strict');
const {aim}=require('./model.cjs');
const {levels,chapters}=globalThis.PearlLevels;
const steps=120,allEvents=new Set();
const {cos,sin,hypot,max,abs}=Math;
let calls=[];
const game=PearlPlay.create((type,strength,detail)=>{
 assert(Number.isFinite(strength+detail.x+detail.y)&&strength>=0&&strength<=1,type);
 allEvents.add(type);calls.push(type)
}),s=game.s;
function reset(n){
 calls=[];game.reset(n);assert.equal(game.s,s);assert.equal(s.phase,'ready');
 assert.equal(s.remaining,s.L.duration);assert.equal(s.elapsed,0);
 assert.equal(s.pearl.capture,0);assert.equal(s.stars,0);assert(!s.down)
}
assert.equal(chapters.length,6);assert.equal(levels.length,36);
assert.equal(new Set(levels.map(l=>l.name)).size,36);
assert.equal(new Set(levels.map(l=>l.hint)).size,36);
for(let n=1;n<=36;n++){
 reset(n);assert.equal(s.level,n);assert.equal(s.L.id,n);assert.equal(s.L.chapter,Math.floor((n-1)/6));
 assert(s.L.duration>=9&&s.L.duration<=22);
 for(let i=0;i<15;i++)game.tick(.2);
 assert.equal(s.phase,'ready');assert.equal(s.remaining,s.L.duration);assert.deepEqual(calls,[]);
 assert(!game.press(Infinity,NaN));assert(!game.move(2,2));assert.equal(s.phase,'ready');
 for(const b of s.ice){
  assert(hypot(b.x,b.y)+1.3*b.r<180);
  assert(hypot(b.x-s.pearl.x,b.y-s.pearl.y)>1.29*b.r+s.pearl.r);
 }
}
reset(1);
for(const v of [NaN,Infinity,-1,0])game.tick(v);
assert.equal(s.time,0);
game.press(0,98);game.move(1e5,-1e5);game.tick(1/120);
assert(hypot(s.pearl.x,s.pearl.y-98)<1,'teleport on touch');
const released={x:s.pearl.x,y:s.pearl.y};game.lift();game.tick(.04);
assert(!s.down&&!game.move(12,45));assert(hypot(released.x-s.pearl.x,released.y-s.pearl.y)>.1);
function path(fps){
 reset(36);game.press(0,98);
 for(let i=0;i<fps;i++){game.move(112,-39);game.tick(1/fps)}
 return [s.phase,s.elapsed,s.pearl.x,s.pearl.y,s.pearl.stretch,...s.ice.flatMap(b=>[b.x,b.y,b.spin])]
}
const baseline=path(120);
for(const fps of [15,20,24,30,48,60,90,144])assert.deepEqual(path(fps),baseline);
console.log('Ready, release inertia, finite gestures and deterministic replay passed');
let peakSpin=0,peakStretch=1,edge=0,maxOverlap=0,flowPeak=0,shielded=0,closePasses=0;
const data={};
for(let n=1;n<=36;n++){
 reset(n);game.press(s.pearl.x,s.pearl.y);
 const p=s.pearl;
 for(let i=0;i<steps*23&&s.phase==='play';i++){
  if(!(i%2))game.move(...aim(s));
  const lastX=p.x,lastY=p.y;
  game.tick(1/steps);
  assert(hypot(p.x-lastX,p.y-lastY)<5);
  assert(Number.isFinite(p.x+p.y+p.angle+p.stretch+p.trap));
  assert(p.stretch>=1&&p.stretch<=1.451);
  peakStretch=max(peakStretch,p.stretch);edge=max(edge,hypot(p.x,p.y)+p.r-180);
  assert.equal(game.flow(50,15,data),data);
  assert(Number.isFinite(data.x+data.y));flowPeak=max(flowPeak,hypot(data.x,data.y));
  for(const b of s.ice){
   const c=cos(b.angle),v=sin(b.angle),k=b.r-b.corner;
   peakSpin=max(peakSpin,abs(b.spin));assert(Number.isFinite(b.x+b.y+b.spin+b.vx+b.vy));
   for(let l=-1;l<=1;l+=2)for(let j=-1;j<=1;j+=2){
    edge=max(edge,hypot(b.x+k*(l*c-j*v),b.y+k*(j*c+l*v))+b.corner-180)
   }
   const x=p.x-b.x,y=p.y-b.y;
   const gap=hypot(max(0,abs(x*c+y*v)-k),max(0,abs(y*c-x*v)-k))-b.corner-p.r;
   maxOverlap=max(maxOverlap,-gap);
  }
  let open=0;
  for(const a of s.straws){
   assert([a.power,a.blocked,a.warning,a.mask,a.lift].every(q=>q>=0&&q<=1));
   if(a.power>.6&&a.blocked>.8)shielded++;
   if(a.power>.6&&a.mask<.1)open++
  }
  if(open&&p.trap>.1)closePasses++;
 }
 assert.equal(s.phase,'win','route '+n);
 assert.equal(s.remaining,0);
 assert.equal(s.stars,s.closeCalls===0?3:s.closeCalls<=2?2:1);
 const prior=s.stars;
 for(let k=0;k<12;k++)game.tick(.2);
 assert.equal(s.stars,prior);assert.equal(calls.filter(x=>x==='win').length,1);assert(!game.press(10,60))
}
assert(edge<.5&&maxOverlap<1.2,JSON.stringify({edge,maxOverlap}));
assert(peakSpin>.7&&peakStretch>1.22&&flowPeak>100&&shielded>50&&closePasses>1);
console.log('Contact and currents passed',JSON.stringify({peakSpin,peakStretch,flowPeak,edge,maxOverlap,shielded,closePasses}));
reset(1);game.press(0,98);
let onset=-1;
for(let i=0;i<steps*10&&s.phase==='play';i++){
 game.tick(1/steps);if(s.pearl.trap>0&&onset<0)onset=s.elapsed
}
assert.equal(s.phase,'caught');assert.equal(s.loss,'straw');
assert(onset>0&&s.elapsed-onset>.28);assert(calls.indexOf('warn')>=0&&calls.indexOf('warn')<calls.indexOf('slurp'));
let capture=0;
for(let i=0;i<steps;i++){game.tick(1/steps);assert(s.pearl.capture>=capture);capture=s.pearl.capture}
assert.equal(s.phase,'lose');assert.equal(capture,1);assert.equal(s.stars,0);
assert(calls.indexOf('caught')<calls.indexOf('lose'));
reset(31);game.press(0,98);let reminded=false;
for(let k=0;k<1200&&s.phase==='play';k++){
 if(s.rim){
  if(s.rim.warning>.5)reminded=true;
  if(s.rim.power>.5)assert(reminded);
  game.move(cos(s.rim.angle)*170,sin(s.rim.angle)*170)
 }else game.move(...aim(s));
 game.tick(1/60)
}
assert(s.rim&&reminded);assert.equal(s.loss,'rim');assert.equal(s.phase,'caught');
assert(s.straws.every(q=>q.lift===1&&q.power===0));
for(const name of ['start','warn','slurp','bump','ice','block','shake','tilt','gulp','caught','lose','win'])assert(allEvents.has(name),name);
console.log('Loss, forewarning, escape window and withdrawal sequences passed');
let staticTests=0;
for(let n=1;n<=36;n++){
 for(let i=-1;i<16;i++){
  reset(n);game.press(0,98);
  if(i>=0)game.move(171*cos(i*Math.PI/8),171*sin(i*Math.PI/8));
  for(let j=0;j<23*30&&s.phase==='play';j++)game.tick(1/30);
  assert.equal(s.phase,'caught','stationary hold '+n+' / '+i);staticTests++
 }
}
console.log('Static holds cannot clear the cup, tested',staticTests,'positions');
