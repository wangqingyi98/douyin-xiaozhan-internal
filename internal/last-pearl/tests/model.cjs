'use strict';
// Browser-friendly path generator. It reads elapsed time and visible hazards,
// never the future trajectory or internal state of the motion solver.
const assert=require('node:assert/strict');
require('../src/levels.js');require('../src/physics.js');
const {levels}=globalThis.PearlLevels,{create}=globalThis.PearlPlay;
function aim(s,variant=0){
 const rates={17:-1.94,18:-1.94,23:-1.68,24:-1.94,28:-1.94,29:2.35,32:-1.53,33:-2.18,36:-1.94};
 const choices=[rates[s.level]||1.94,s.level===36?1.94:-1.94,1.8,2.35,-2.35,1.67,-1.8,2.1,-2.16,1.57,-1.57,1.88];
 const rate=choices[variant%choices.length];
 let radius=variant>=choices.length?161:s.level===32?161:154;
 let angle=1.571+rate*s.elapsed;
 if(s.rim){
  // Cross the cup towards its high side as soon as the rim lights up.
  angle=s.rim.angle+Math.PI;radius=135;
  if(variant>=2*choices.length){angle+=rate>0?.62:-.62;radius=145}
 }
 return [radius*Math.cos(angle),radius*Math.sin(angle)]
}
function solve(level,{fps=60,idle=0,variant=0,trace=false}={}){
 const events={},log=[];
 const game=create(e=>events[e]=(events[e]||0)+1),s=game.s;
 game.reset(level);
 const dt=1/fps;
 for(let i=0;i<Math.round(idle*fps);i++)game.tick(dt);
 const p=s.pearl;
 assert(game.press(p.x,p.y));
 let worst=0,heat=0;
 for(let f=0;f<(s.L.duration+1)*fps&&s.phase==='play';f++){
  const [x,y]=aim(s,variant);game.move(x,y);game.tick(dt);
  assert(Number.isFinite(p.x+p.y+p.vx+p.vy+p.stretch));
  worst=Math.max(worst,p.trap);heat=Math.max(heat,s.danger);
  if(trace)log.push([s.elapsed,x,y,p.x,p.y,p.stretch,p.trap])
 }
 game.lift();
 const result={level,fps,idle,variant,phase:s.phase,stars:s.stars,seconds:+s.elapsed.toFixed(3),
  blocks:s.blocks,closeCalls:s.closeCalls,peak:+worst.toFixed(3),danger:+heat.toFixed(3),events};
 if(trace)result.log=log;
 return result
}
function best(level,opts={}){
 let top=null;
 for(let variant=0;variant<36;variant++){
  const proof=solve(level,{...opts,variant});
  if(!top||proof.stars>top.stars)top=proof;
  if(proof.stars===3)break
 }
 return top
}
module.exports={aim,solve,best};
if(require.main===module){
 const tests=[[60,0],[30,.62],[90,1.26],[120,.92],[20,1.95],[24,.17]];
 const runs=[],cases=process.argv.includes('--quick')?tests.slice(0,1):tests;
 for(const l of levels){
  const group=cases.map(([fps,idle])=>best(l.id,{fps,idle}));
  runs.push(...group);
  console.log(String(l.id).padStart(2,'0'),l.name,group.map(x=>x.stars).join(' '),'paths',group.map(x=>x.variant).join(','));
 }
 const misses=runs.filter(r=>r.stars!==3||r.phase!=='win'||r.events.win!==1||r.events.caught);
 const result={levels:levels.length,runs:runs.length,firstTry:runs.filter(r=>r.variant===0).length,failures:misses.length};
 console.log(result);
 if(process.env.PEARL_REPORT)require('node:fs').writeFileSync(process.env.PEARL_REPORT,JSON.stringify({result,runs},null,2));
 if(misses.length)console.log(misses.slice(0,6));
 assert.equal(misses.length,0)
}
