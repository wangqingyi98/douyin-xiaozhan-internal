'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const data = require('./catalog.json');
const root=path.resolve(__dirname,'../..');
const guide=fs.readFileSync(path.join(__dirname,'README.md'),'utf8');
assert.equal(data.length,24);
assert.equal(new Set(data.map(x=>x.title)).size,24);
assert.equal(new Set(data.map(x=>x.path)).size,24);
assert.equal(data.filter(x=>x.status==='已投稿').length,6);
assert.equal(data.filter(x=>x.status==='草稿').length,18);
let stations=0;
for(const x of data){
  const base=path.resolve(root,x.path);
  assert.ok(base.startsWith(root+path.sep));
  assert.ok(guide.includes('['+x.title+'](../../'+x.path+'/)'));
  if(x.type==='小站工程'){
    const cfg=JSON.parse(fs.readFileSync(path.join(base,'openplay.json'),'utf8'));
    for(const file of ['main.js','index.html',cfg.detailEntry])assert.ok(fs.existsSync(path.join(base,file)),x.title+' '+file);
    stations++;
  }else{
    assert.equal(x.path,'arcade');
    assert.equal(JSON.parse(fs.readFileSync(path.join(base,'games.json'),'utf8')).length,12);
  }
}
assert.equal(stations,23);
console.log('24 titles, 23 station projects, one 12-game web collection');
