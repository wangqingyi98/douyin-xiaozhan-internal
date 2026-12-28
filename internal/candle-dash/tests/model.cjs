'use strict';
const assert=require('node:assert/strict');
require('../src/levels.js');require('../src/game.js');
function route(s,style=0){
 const {L,elapsed:t,lamps,n}=s;
 const risk=lamps.map(q=>Math.max(0,q.gust));
 const until=lamps.map(()=>9);
 for(const w of s.wind){
  if(w.ended||!w.ids||w.fake)continue;
  for(let id of w.ids){
   until[id]=Math.min(until[id],w.at-t);risk[id]+=Math.max(0,.7-w.at+t)*1.6
  }
 }
 const good=lamps.filter(q=>until[q.i]>.51);
 const here=lamps[s.lane];
 if(until[here.i]>.49&&(!here.lit||!s.finishReady))return here.x;
 let safe=good.length?good:[...lamps];
 function score(q){
  let n=q.i===L.gold-1&&!q.lit?6:0;
  return (q.lit?0:4)+n-Math.abs(q.x-s.x)*.006-risk[q.i]*8+Math.min(1.76,until[q.i])*.7+(style%2?.12*q.i:-.12*q.i);
 }
 return safe.sort((a,b)=>score(b)-score(a))[0].x
}
function simulate(n,fps=30,style=0,mode='pilot'){
 const p=WickRun.create(),s=p.reset(n);
 const step=1/fps;let guard=0;
 p.move(210);p.lift();
 while(s.phase==='play'&&guard++<fps*50){
  if(mode==='pilot'){p.move(route(s,style));p.lift()}
  p.tick(step);assert(Number.isFinite(s.vx+s.x+s.hop+s.glow+s.elapsed));
 }
 return {n,phase:s.phase,seconds:+s.elapsed.toFixed(2),reason:s.reason,stars:s.stars,lights:s.lit,saves:s.saves}
}
if(require.main===module){
 assert.equal(Wishes.levels.length,36);
 const cases=[],fail=[];
 for(let n=1;n<=36;n++){
  const l=Wishes.levels[n-1];assert(l.wind.every(w=>w.mask==='@'||[...w.mask].every(v=>v>=1&&v<=l.n)));
  assert.equal(simulate(n,60,0,'still').phase,'lose','idle passed '+n);
  for(let fps of [20,30,60,120]){
   let r=simulate(n,fps,0);if(r.stars<3)r=simulate(n,fps,1);cases.push(r);
   if(r.phase!=='win'||r.stars<3)fail.push([fps,r])
  }
 }
 console.log('levels=36','runs='+cases.length,'failures='+fail.length,'idle losses=36');
 if(fail.length)console.log(fail.slice(0,10));
 assert.equal(fail.length,0)
}
module.exports={route,simulate};
