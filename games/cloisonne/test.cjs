'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const createGame=new Function(fs.readFileSync(__dirname+'/game.js','utf8')+'\nreturn createGame')();
const meta=require('./meta.json');
assert.equal(new Set(meta.levels).size,36);assert.equal(meta.levels.length,36);
assert.equal(new Set(meta.chapters).size,6);assert(meta.hint.length<=16&&meta.cta.length<=7&&meta.tips.every(x=>x.length<=21),meta.id);
let result,elapsed=0;
const game=createGame({W:420,H:760,sfx(){},buzz(){},finish(stars,summary){
 assert(!result,'finish more than once');assert(Number.isInteger(stars)&&stars>=0&&stars<=3);
 assert(summary.length<=22,summary);result={stars,summary};
}});
const reset=n=>{elapsed=0;result=null;game.reset(n);game.step(0)};
const S=()=>game.inspect(),pt=(x,y)=>({x,y});
function tick(dt=1/60){game.step(dt);elapsed+=dt}
function wait(s){const m=Math.max(1,Math.ceil(s*60));for(let i=0;i<m;i++)tick(s/m)}
function input(type,p,id=1){
 assert(p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=0&&p.x<=420&&p.y>=57&&p.y<=750,type+' '+JSON.stringify(p));game.input(type,p.x,p.y,id);
}
function to(a,b,d=.4){
 const steps=Math.max(1,Math.ceil(d*60));
 for(let i=1;i<=steps;i++){tick(d/steps);input('move',pt(a.x+(b.x-a.x)*i/steps,a.y+(b.y-a.y)*i/steps))}
}
function swipe(a,b,d=.5,hold=0){input('down',a);to(a,b,d);wait(hold);input('up',b);wait(.12)}
function tap(p,d=.08){input('down',p);wait(d);input('up',p);wait(.12)}
function trail(list,d=.48){input('down',list[0]);for(let i=1;i<list.length;i++)to(list[i-1],list[i],d/(list.length-1));input('up',list.at(-1));wait(.16)}
function replay(){reset(1);for(const a of meta.actions)swipe(pt(a.x,a.y),pt(a.x+(a.dx||0),a.y+(a.dy||0)),(a.duration||80)/1000);wait(1.2);assert.equal(result?.stars,3,JSON.stringify({result,s:S()}))}
function all(play,fail){
 const times=[];
 for(let i=1;i<=36;i++){
  reset(i);wait(15);assert(!result&&!game.isActive());input('down',pt(202,342));input('cancel',pt(204,346));assert(!result);
  reset(i);play();wait(1.1);assert.equal(result?.stars,3,'level '+i+' '+JSON.stringify([result,S()]));times.push(+elapsed.toFixed(1));
 }
 replay();
 for(let m=1;m<=4;m++){
  reset(1);for(let i=0;i<m;i++)fail();if(m<4)play();wait(1.1);
  assert.equal(result?.stars,Math.max(0,3-Math.min(m,2))*(m<4?1:0),JSON.stringify([m,result,S()]));
 }
 console.log(meta.title,'36/36 passed, all stars, errors, cancel & first gestures, seconds',Math.min(...times),Math.max(...times));
}

function play(){
 let limit=40;
 while(!result&&limit--){
  const s=S(),q=s.target;
  if(s.mode==='wire')swipe(q.start,q.to);
  if(s.mode==='fill'){
   const i=(q.shade+s.pigment)%3;
   if(s.active!==i)tap(pt(103+i*107,620));
   tap(pt(210+91*Math.cos(q.a),363+91*Math.sin(q.a)),s.ch<2?.11:1/(1.12+s.k*.074));
  }
  if(s.mode==='kiln')tap(pt(210,627),1/(.78+s.k*.046));
  if(s.mode==='fire')wait(1.02);
  if(s.mode==='polish')swipe(pt(90,361),pt(335,365));
 }
}
all(play,()=>tap(pt(210,299)));
