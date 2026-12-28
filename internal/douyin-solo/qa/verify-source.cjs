'use strict';
// No network, no CLI authentication. Check content and references in a clean clone.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const base=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(base,file),'utf8');
const json=file=>JSON.parse(read(file));
const digest=f=>crypto.createHash('sha256').update(fs.readFileSync(path.join(base,f))).digest('hex');
const catalog=json('catalog.json'),report=json('qa/verification.json');
assert.equal(catalog.length,12);
assert.equal(new Set(catalog.map(x=>x.id)).size,12);
assert.equal(new Set(catalog.map(x=>x.title)).size,12);
let levels=0,audio=0,tests=0,steps=0;
for(const g of catalog){
 const id=g.id,entry=report.games.find(v=>v.id===id);
 assert.ok(entry&&entry.title===g.title);
 const cfg=json(id+'/openplay.json'),src=read(id+'/scenes/game.js');
 assert.equal(g.levels,36);
 assert.equal(cfg.detailEntry,'scenes/detail.js');
 assert.equal(cfg.customDetailEntryButton,true);
 assert(!cfg.subPackages&&!/round\d\d\/assets\//.test(src));
 assert.ok(read(id+'/main.js').includes("const id='"+id+"'"));
 assert.ok(read(id+'/index.html').includes('<title>'+g.title+'</title>'));
 assert.ok(read(id+'/scenes/detail.js').includes("from './game.js'"));
 assert.ok(read(id+'/scenes/feed.js').includes(g.hint));
 const m=src.split(/\r?\n/).slice(0,2).map(s=>JSON.parse(s.split('=',2)[1].replace(/;$/,'')));
 assert.equal(Object.keys(m[1]).length,entry.mp3);
 for(const part of m)for(const item of Object.values(part)){
  assert.match(item,/^detail\/assets\/[^/]+$/);
  assert.ok(entry.source[item],'Missing media '+id+'/'+item)
 }
 assert.equal(digest(g.cover),entry.cover_sha256);
 const header=fs.readFileSync(path.join(base,g.cover));
 assert.equal(header.readUInt32BE(16),900);assert.equal(header.readUInt32BE(20),1600);
 for(const [f,sha]of Object.entries(entry.source)){
  assert(!f.includes('..')&&!f.includes('.douyin-interact-bridge-cli'));
  assert.equal(digest(id+'/'+f),sha,'Changed source '+id+'/'+f)
 }
 assert.equal(entry.qa.cold[0].startup,'passed');
 for(const [kind,runs] of Object.entries(entry.qa)){
  if(kind==='cold')continue;
  const actions=json('qa/'+(kind==='both'?'actions':'extra')+'/'+id+'.json').steps;
  assert.equal(actions[0].scene,'feed');assert.equal(actions.at(-1).scene,'feed-return');
  assert.deepEqual(runs.map(x=>x.dpr).sort(),[1,2]);
  for(const run of runs){
    assert.equal(run.startup,'passed');assert.equal(run.actions,'passed');
    assert.equal(run.round_trip,'passed');assert.equal(run.steps,actions.length);
    assert.ok(run.sent_events>=run.steps*2);steps+=run.steps;tests++
  }
 }
 assert.equal(entry.status,'未投稿');assert.equal(entry.content_match,true);
 levels+=g.levels;audio+=entry.mp3
}
assert.equal(levels,432);assert.equal(audio,187);
console.log('Verified',catalog.length,'independent projects,',levels,'levels,',audio,'MP3 files,',tests,'touch runs and',steps,'recorded steps.');
