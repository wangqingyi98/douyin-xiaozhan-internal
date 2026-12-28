'use strict';
const assert=require('node:assert/strict');
require('../src/levels.js');require('../src/game.js');
const {create,nearest,clamp}=globalThis.YolkGame;
function pilot(id=0){
 let target=-1;
 const g=.018+(id%3-1)*.0035,d=.0034+(Math.floor(id/3)%3-1)*.00064;
 return s=>{
  let p=s.p,z=Infinity,mark=s.marks[target];
  if(!mark||mark.collected){
   mark=null;
   for(const q of s.marks){
    if(q.collected)continue;
    const ix=s.marks.indexOf(q),mode=id%7;
    const dist=mode===1?ix:mode===2?-ix:mode===3?Math.hypot(q.x-p.x,(q.y-p.y)*2.1):mode===4?Math.hypot((q.x-p.x)*2.1,q.y-p.y):Math.hypot(q.x-p.x,q.y-p.y);
    if(dist<z){z=dist;mark=q;target=ix}
   }
  }
  if(!mark)return {x:0,y:0,jump:false};
  let dx=mark.x-p.x,dy=mark.y-p.y,jump=false;
  for(const b of s.strips){
   const q=nearest(b,p.x,p.y),side=(p.y-b.y)*b.u-(p.x-b.x)*b.v;
   if(q.gap>25||p.z>0)continue;
   if((dx*q.x+dy*q.y)<-5&&((mark.y-b.y)*b.u-(mark.x-b.x)*b.v)*side<=0){
    if(b.length>220||id%3!==2)jump=true;
    else {
      const sign=(((mark.x+p.x)/2-b.x)*b.u+((mark.y+p.y)/2-b.y)*b.v)>0?1:-1;
      dx=b.x+b.u*sign*(b.h+b.r+46)-p.x;dy=b.y+b.v*sign*(b.h+b.r+46)-p.y
    }
   }
  }
  if(id%2===1&&s.tools.some(u=>u.active&&(p.x-u.x)*u.nx+(p.y-u.y)*u.ny>5&&(p.x-u.x)*u.nx+(p.y-u.y)*u.ny<67&&Math.abs((p.y-u.y)*u.nx-(p.x-u.x)*u.ny)<59&&u.speed>0))jump=true;
  const x=(dx*g-p.vx*d)-s.L.drift*.39*Math.sin(s.t*2.58),y=(dy*g-p.vy*d)-s.L.drift*.25*Math.cos(s.t*2.16);
  const v=Math.max(1,Math.hypot(x,y));
  return {x:x/v,y:y/v,jump:jump&&s.cool<=0&&p.z<=0}
 }
}
function attempt(level,id=0,hz=60,ready=.12,record=false){
 const game=create(),s=game.reset(level),bot=pilot(id),steps=[];
 for(let i=0;i<Math.round(hz*ready);i++)game.tick(1/hz);
 for(let i=0;i<hz*(s.L.seconds+1)&&['ready','play'].includes(s.phase);i++){
  const a=bot(s);if(record)steps.push(a);
  game.tilt(a.x,a.y);if(a.jump)game.toss();
  game.tick(1/hz);
  assert(Number.isFinite(s.p.x+s.p.y+s.p.z+s.tx+s.ty+s.heat));
  assert(Math.abs(s.p.x)<134.51&&Math.abs(s.p.y)<137.51);
 }
 return {s,steps}
}
module.exports={pilot,attempt};
if(require.main===module){
 const full=process.argv.includes('--full');
 const results=[];
 for(const hz of full?[30,60,90,120]:[60])for(const ready of full?[0,.4]:[0]){
  let star=0,won=0,first=0;
  const failed=[];
  for(let l=1;l<=36;l++){
   let best={stars:-1},id=0;
   for(let i=0;i<54&&best.stars<3;i++){
    const {s}=attempt(l,i,hz,ready);
    if(!i&&s.stars)first++;
    if(s.stars>best.stars){best=s;id=i}
   }
   if(best.stars<3)failed.push(l);
   if(best.stars===3)star++;
   if(best.stars)won++;
   if(!full)console.log('Lv',l,best.stars+'*',best.reason, best.clock.toFixed(2)+'s', 'heat',best.peak.toFixed(2),'collected',best.count,'route',id,'jumps',best.tosses);
  }
  const result={hz,ready,won,first,perfect:star,lessThanPerfect:failed};results.push(result);console.log(result);
 }
 assert(results.every(r=>r.won===36));
}
