'use strict';
const assert=require('node:assert/strict');
global.BleepLines=require('../assets/takes.json');
require('../src/reception.js');require('../src/console.js');
function pilot(s,delay=.062){
 return [0,1].map(k=>{
  const q=s.track.find(q=>q.lane===k&&s.elapsed>=q.at+delay&&s.elapsed<q.end-.028);
  return !!(q&&q.red&&q.flip)
 })
}
function simulate(n,hz,delay=0,mode=1){
 const fired=[],g=BleepDesk.create((name,l,q)=>{if(name==='speak')fired.push(q.index)});
 const s=g.reset(n);g.begin();let guard=0;
 while(s.phase==='play'&&guard<hz*48){
  const a=pilot(s,delay);
  for(let k=0;k<2;k++)g.set(k,mode===1?a[k]:mode===2);
  g.tick(1/hz);guard++;
 }
 assert(guard<hz*48);
 if(mode===1){
  assert.equal(fired.length,s.L.items.length);
  assert.equal(new Set(fired).size,fired.length)
 }
 return {n,phase:s.phase,stars:s.stars,ratio:s.ratio}
}
if(require.main===module){
 const levels=BleepBook.levels;assert.equal(levels.length,36);
 const tests=[],all=new Set();let count=0;
 for(let l of levels){
  for(let q of l.items)all.add(q.key);
  for(let g of l.groups)assert(g.filter(q=>q.red).length<=1,'two simultaneous reds '+l.id);
  assert(l.items.every(q=>Number.isFinite(q.end)&&q.meter.length>=14&&q.span>.47));
  assert.equal(simulate(l.id,30,0,0).phase,'lose','idle '+l.id);
  assert.equal(simulate(l.id,30,0,2).phase,'lose','hold '+l.id);
  for(let hz of [20,24,30,60,90,120]){
   const r=simulate(l.id,hz,.038);tests.push(r);
   assert.equal(r.stars,3,JSON.stringify(r));assert.equal(simulate(l.id,hz,.17).phase,'win');
  }
  count+=l.items.length;
 }
 assert.equal(all.size,64,'unused lines');
 console.log('levels',levels.length,'cues',count,'takes',all.size,'timing routes',tests.length,'late routes',tests.length,'min score',Math.round(1000*Math.min(...tests.map(r=>r.ratio)))/10);
}
module.exports={pilot,simulate};
