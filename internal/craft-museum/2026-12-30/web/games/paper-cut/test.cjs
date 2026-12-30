'use strict'
const assert=require('node:assert/strict')
const fs=require('node:fs')
const createGame=new Function(fs.readFileSync(__dirname+'/game.js','utf8')+'\nreturn createGame')()
const meta=require('./meta.json')
let trace=[],replays={};let result=undefined,hits=0,steps=0
const noop=()=>{}
const game=createGame({W:960,H:540,dpr:1,sfx:noop,note:noop,buzz:noop,finish(stars,summary){
  assert.equal(result,undefined,'Only one finish event')
  assert.ok(Number.isInteger(stars)&&stars>=0&&stars<=3)
  assert.ok(typeof summary==='string'&&summary.length<=22)
  result={stars,summary}
}})
const S=()=>game.inspect()
function reset(n){trace=[];result=undefined;game.reset(n);game.step(0);assert.equal(result,undefined);assert.equal(game.isActive(),false)}
function step(sec){trace.push(sec);for(let i=0;i<Math.round(sec*60);i++){game.step(1/60);steps++}}
function event(type,x,y,k=1){assert.ok(Number.isFinite(x)&&Number.isFinite(y));assert(x>=-1&&x<=961&&y>=58&&y<=540,"off canvas "+x+" "+y);trace.push([type,x,y,k]);game.input(type,x,y,k);hits++}
function tap(x,y){event('down',x,y);event('up',x,y)}
function gesture(x,y,tx,ty,duration=250){
  event('down',x,y)
  const f=Math.max(1,Math.round(duration*.06))
  for(let i=1;i<=f;i++){
    event('move',x+(tx-x)*i/f,y+(ty-y)*i/f);step(1/60)
  }
  event('up',tx,ty)
}
function demo(){
  for(let a of meta.actions){
    if(a.type==='tap')tap(a.x,a.y)
    else gesture(a.x,a.y,a.x+(a.dx||0),a.y+(a.dy||0),a.duration)
  }
}
assert.equal(meta.chapters.length,6)
assert.equal(meta.levels.length,36)
assert.equal(new Set(meta.levels).size,36)
function hold(x,y,d){event('down',x,y);step(d);event('up',x,y)}
function walk(list,d=.1){
  event('down',list[0].x,list[0].y)
  for(let i=1;i<list.length;i++){event('move',list[i].x,list[i].y);step(d)}
  event('up',list.at(-1).x,list.at(-1).y)
}
function verify(solve,lose){
  let wins=0,retries=0
  reset(1);demo();step(.5);assert(game.isActive())
  for(let n=1;n<=36;n++){
    reset(n);step(6);assert(!result)
    lose(n);assert(result&&result.stars===0,'missing loss on '+n+' '+JSON.stringify(S()).slice(0,880));retries++;step(1)
    reset(n)
    solve(n)
    assert(result&&result.stars===3,'failed at '+n+' '+JSON.stringify(S()).slice(0,1680))
    wins++;replays[n]=trace;step(1);assert(result.stars===3)
  }
  if(process.env.SAVE_TRACE)fs.writeFileSync(__dirname+'/trace.json',JSON.stringify(replays))
  console.log(JSON.stringify({id:meta.id,wins,retries,hits,steps}))
}
verify(n=>{
  for(let i=0;i<3&&S().phase===0;i++){
    const {from:a,to:b}=S().fold
    gesture(a.x,a.y,b.x,b.y,520)
  }
  for(let i=0;i<8&&S().phase===1;i++){
    let a=S().guide
    walk(a,.19)
    assert(S().cuts===i+1,'miss on level '+n)
  }
  assert(S().lengths.every(l=>l>6))
  tap(742,434)
},n=>{for(let i=0;i<3;i++)gesture(538,292,401,188)})
