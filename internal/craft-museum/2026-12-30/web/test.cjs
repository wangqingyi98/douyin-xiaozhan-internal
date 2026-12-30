'use strict';
const {all,root,put,read}=require('./tools/arts-list.cjs'),fs=require('node:fs'),assert=require('node:assert/strict');
const levels=Array.from({length:36},(_,i)=>i+1),noop=()=>{};
function testRuns(g){
 const results=new Map();
 function observe(factory,api){
  let run,n,finish=api.finish;
  const model=factory({...api,finish(stars,...rest){finish(stars,...rest);if(stars===3&&!results.has(n)&&levels.includes(n))results.set(n,run)}});
  return {...model,
   reset(level){run=[];n=level;return model.reset(level)},
   step(dt){if(run&&levels.includes(n))run.push(dt);return model.step(dt)},
   input(...a){if(run&&levels.includes(n))run.push(a);return model.input(...a)}
  }
 }
 // Local tests construct a factory with new Function(game.js + return createGame).
 // Observe public calls only. A successful run uses the test's own win check.
 function RecordFunction(...args){
  const fn=new Function(...args);
  if(!args.at(-1).includes('return createGame'))return fn;
  return (...values)=>{const factory=fn(...values);return api=>observe(factory,api)}
 }
 const deps=name=>{
   if(name==='./meta.json')return g.meta;
   if(name==='node:fs'||name==='fs')return {readFileSync:fs.readFileSync};
   if(name.includes('assert'))return require(name);
   throw new Error('Unexpected test dependency '+name)
 };
 new Function('require','__dirname','Function','console','process',read(g.folder+'/test.cjs'))(deps,g.folder,RecordFunction,{log:noop,table:noop,error:noop},{env:{}});
 return results
}

const rec=[];let count=0;
for(const g of all){
 const runs=testRuns(g);
 assert.equal(new Set(g.meta.chapters).size,6,g.id);
 assert.equal(new Set(g.meta.levels).size,36,g.id);
 for(let n of levels){
   assert(runs.get(n)?.some(e=>typeof e!=='number'),g.id+' level '+n+' has no 3-star solution');
   count++
 }
 const track=runs.get(1);
 rec.push({id:g.id,title:g.meta.title,wide:g.wide,n:g.no,duration:track.filter(e=>typeof e==='number').reduce((a,v)=>a+v,0),track})
}
if(process.argv.includes('--record'))put(root+'/craft/timelines.json',JSON.stringify(rec));
console.log('通过',all.length,'款',count,'关，全部有三星操作路径')