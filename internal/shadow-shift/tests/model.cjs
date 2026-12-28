'use strict';
const assert=require('node:assert/strict');
for(const p of ['space','models','levels','lights','game'])require('../src/'+p+'.js');
const {create}=globalThis.ShiftGame;
const {levels}=globalThis.ShiftLevels;
function setLights(g,desired){
 for(let i=0;i<2;i++)if((desired^g.s.mask)&(1<<i))g.toggle(i)
}
function advance(g,seconds,hz=30){for(let i=0;i<Math.ceil(seconds*hz);i++)g.tick(1/hz)}
function readPlan(l,g,hz){
 const s=g.s;
 const options=l.light==='sun'?[1]:l.light==='mirror'?[2]:[1,2,3];
 const candidates=l.task==='exit'?[1]:[.89,.1,.46,.66,.29,.8,.19,.04,.96,.53];
 if(l.task==='circle'){
  setLights(g,l.goalMask||1);g.adjust(l.goal);advance(g,1.34,hz);
  return {light:l.goalMask||1,angle:l.goal,proof:!!s.evidence.length}
 }
 for(const angle of candidates)for(const mask of options){
  if(s.phase==='win')break;
  setLights(g,mask);g.adjust(angle);advance(g,.83,hz);
  if(!s.evidence.length)continue;
  const [x,y]=s.evidence[0].spot;
  if(g.bodyAt(x,y,2)>=0)continue;
  return {light:mask,angle,proof:true}
 }
 return {proof:false}
}
function solve(id,hz=30,delay=0){
 const g=create(),s=g.reset(id);
 advance(g,delay,hz);
 const p=readPlan(s.L,g,hz);
 if(s.L.task!=='circle'&&p.proof){
  const aim=s.evidence[0].spot;
  if(['shadow','link'].includes(s.L.task))g.tap(...aim);
  if(s.phase!=='win')g.tap(...s.actors[s.L.target].face)
 }
 return {s,p}
}
module.exports={setLights,advance,readPlan,solve};
if(require.main===module){
 const full=process.argv.includes('--full'),all=[];
 for(const hz of full?[30,60,90,120]:[30])for(const delay of full?[0,.44]:[0]){
  const issues=[];
  for(let i=1;i<=36;i++){
   const {s,p}=solve(i,hz,delay);
   if(s.stars!==3)issues.push(i);
   if(!full)console.log(i,s.phase,s.stars,p.angle,p.light,s.goal?.map(Math.round),s.evidence[0]?.q?.head?.map(Math.round),s.message)
  }
  all.push({hz,delay,issues});console.log({hz,delay,cleared:36-issues.length,issues})
 }
 assert(all.every(p=>p.issues.length===0))
}
