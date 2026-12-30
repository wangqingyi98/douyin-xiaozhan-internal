'use strict';
// Run with node test.cjs. Read-only snapshots choose inputs, the game handles all scoring.
const fs=require('node:fs'),assert=require('node:assert/strict');
const createGame=new Function(fs.readFileSync(__dirname+'/game.js','utf8')+'\nreturn createGame')();
const meta=JSON.parse(fs.readFileSync(__dirname+'/meta.json','utf8'));
assert.equal(meta.levels.length,36);assert.equal(new Set(meta.levels).size,36);assert.equal(meta.chapters.length,6);
const tones={};let result,now,id,actions,logs=[];
const api={ctx:{},W:960,H:540,sfx(name){tones[name]=(tones[name]||0)+1},note(){tones.tone=(tones.tone||0)+1},buzz(){},
 finish(stars,summary){assert.equal(result,null,'duplicate finish');assert.ok(Number.isInteger(stars)&&stars>=0&&stars<=3);assert.ok([...summary].length<=22,summary);result={stars,summary,seconds:+now.toFixed(2)}}};
const g=createGame(api);
function start(n){result=null;now=0;id=0;actions=[];g.reset(n);assert.ok(!g.isActive());g.step(0);for(let i=0;i<120;i++)g.step(1/30);assert.equal(result,null,'game ended while idle')}
function wait(s,rate=60){for(let i=0;i<Math.round(s*rate);i++){now+=1/rate;g.step(1/rate)}}
function event(type,x,y,k=id){g.input(type,x,y,k);actions.push([+now.toFixed(3),type,Math.round(x),Math.round(y),k])}
function tap(x,y,d=.06667){event('down',x,y,++id);wait(d);event('up',x,y)}
function complete(n){wait(1);assert.ok(result&&result.stars>0,'Stage '+n+' '+JSON.stringify(result)+'\n'+JSON.stringify(actions.slice(-12)));let clicks=actions.filter(e=>e[1]==='down').length;assert.ok(clicks>=1);logs.push({n,level:meta.levels[n-1],...result,clicks});if(process.env.ACTIONS)console.log(n,JSON.stringify(actions))}
function report(){assert.equal(logs.length,36);console.table(logs);console.log(JSON.stringify({id:meta.id,won:logs.length,stars:logs.reduce((s,l)=>s+l.stars,0),sounds:tones}))}
function drag(x,y,u,v,d=.82,hold=0){
  event('down',x,y,++id);const frames=Math.max(1,Math.round(60*d));
  for(let i=1;i<=frames;i++){event('move',x+(u-x)*i/frames,y+(v-y)*i/frames);wait(1/60)}
  if(hold)wait(hold);event('up',u,v)
}
function around(points,d=1){
  event('down',points[0].x,points[0].y,++id);for(let p of points){event('move',p.x,p.y);wait(d/points.length)}
  event('up',points.at(-1).x,points.at(-1).y)
}

start(1);for(let i=0;i<6;i++)drag(252,374,494,374,.09);assert.equal(result.stars,0);
start(1);event('down',252,374,++id);wait(.24);event('move',310,374);event('cancel',310,374);assert.equal(g.inspect().progress,0);
for(let n=1;n<=36;n++){
  start(n);
  for(let j=0;j<4&&!result;j++){
    let s=g.inspect();if(s.power!==s.heat)tap(664+s.heat*89,371);
    let {start:{x,y},span,seconds}=g.inspect();event('down',x,y,++id);
    for(let p=0;p<2;p++){
      let count=Math.round(seconds[p]*60);
      for(let k=1;k<=count;k++){wait(1/60);event('move',x+span*.5*(p+k/count),y)}
    }
    event('up',x+span,y);wait(.32)
  }
  complete(n)
}report()

