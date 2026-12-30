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
  let paints=[[735,225],[835,225],[735,340],[835,340]]
  for(let i=0;i<32&&!S().done;i++){
    let {next:a,phase}=S(),p=a.from
    if(phase===3){
      walk(Array.from({length:41},(_,i)=>({x:408+136*Math.sin(Math.PI*i/20),y:291-136*Math.cos(Math.PI*i/20)})),.05)
      assert.equal(S().phase,4)
    }else if(a.to)gesture(p.x,p.y,a.to.x,a.to.y,390)
    else {
      if(phase===2)tap(...paints[(n+i)%4])
      tap(p.x,p.y)
    }
  }
  assert(new Set(S().painted).size>1)
},n=>{for(let i=0;i<3;i++)gesture(408,291,385,407)})
