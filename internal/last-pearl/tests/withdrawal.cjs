'use strict';
const assert=require('node:assert/strict');
const {aim}=require('./model.cjs');require('../src/art.js');
let lifts=0,blocked=0,seconds=0;
const game=PearlPlay.create(),s=game.s,dt=1/120;
const notice=()=>PearlArt.showNotice(s)[0];
function step(){
 game.tick(dt);
 if(s.straws.some(m=>m.lift>0)){
  for(const q of s.straws){assert.equal(q.power,0);assert.equal(q.warning,0)}
  if(!s.rim)assert.equal(s.pearl.trap,0);
  lifts++;assert.notEqual(s.loss,'straw')
 }
 if(s.phase==='play'&&s.straws.length>1&&!s.rim&&s.danger>.48&&s.straws.some(q=>q.blocked>.55&&q.power>.07)){
  assert(['快躲开！','快挣脱！'].includes(notice()));blocked++
 }
}
function orbit(n,speed,r,release=Infinity){
 game.reset(n);for(let k=0;k<30;k++)game.tick(dt);game.press(0,r);
 while(s.phase==='play'&&s.elapsed<Math.min(11,s.L.duration)){
  const t=s.elapsed;if(t<release)game.move(-r*Math.sin(t*speed),r*Math.cos(t*speed));else game.lift();
  step();seconds+=dt
 }
}
orbit(22,1.21,154);
assert(blocked>=12,'did not reach the partially obstructed dual straw');
orbit(34,2.15,143,7.11);assert(s.elapsed>7.65,'old mouth caught the pearl during withdrawal');
for(let n=31;n<=36;n++){
 game.reset(n);game.press(0,98);
 while(s.phase==='play'){game.move(...aim(s));step()}
 assert(s.rim,'failed to reach rim '+n);
}
console.log('withdrawal samples',lifts,'dual hazard samples',blocked);
