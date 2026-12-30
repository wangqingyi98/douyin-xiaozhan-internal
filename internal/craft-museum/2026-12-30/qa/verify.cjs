'use strict';
// Checks only the supplied files. A new build in web/build never affects this check.
const fs = require('node:fs'), path = require('node:path');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const root = path.resolve(__dirname, '..');
const read = p => fs.readFileSync(path.join(root,p));
const json = p => JSON.parse(read(p).toString('utf8').replace(/^\uFEFF/,''));
const digest = p => crypto.createHash('sha256').update(read(p)).digest('hex');
const gallery=json('catalog.json'), manifests=json('qa/files.json');
const dy=json('qa/douyin.json'), tests=json('qa/web.json');
const groups=json('web/craft/groups.json');
const counts={play:144,web:434,douyin:862};
for(const [dir,n] of Object.entries(counts)){
  const items=Object.entries(manifests[dir]);
  assert.equal(items.length,n,dir);
  for(const [rel,hash] of items)assert.equal(digest(dir+'/'+rel),hash,rel);
}
assert.equal(gallery.date,'2026-12-30');
assert.equal(gallery.games.length,40);
assert.equal(new Set(gallery.games.map(g=>g.id)).size,40);
assert.equal(gallery.games.filter(g=>g.wide).length,20);
assert.equal(dy.games.length,20);
assert.equal(groups.length,40);
assert.equal(tests.rebuilt.length,40);
assert.deepEqual(tests.smoke.failed,[]);
assert.deepEqual(tests.smoke.passed,groups.map(g=>g.id).sort());
for(const g of gallery.games){
  const {id,source,play,levels,wide}=g;
  const m=json(source+'meta.json');
  const item=groups.find(q=>q.id===id);
  assert.equal(m.id,id);
  assert.equal(m.title,g.title);
  assert.equal(wide,item.wide);
  assert.equal(item.no,g.no);
  assert.deepEqual(m.levels,levels);
  assert.equal(new Set(levels).size,36);
  assert.equal(m.chapters.length,6);
  assert.equal(digest(play),tests.rebuilt.find(q=>q.id===id).sha256);
  assert.ok(fs.existsSync(path.join(root,g.cover)));
  assert.ok(fs.existsSync(path.join(root,g.replay.split('?')[0])));
  const profiles=tests.prior.filter(t=>t.id===id);
  assert.deepEqual(profiles.map(t=>t.profile).sort(),['desk','landscape','portrait']);
  assert.ok(profiles.every(t=>t.ok&&t.stars===3));
  const site=dy.games.find(s=>s.id===id);
  if(wide){assert.equal(site,undefined);assert.equal(g.douyin,null);continue}
  assert.equal(g.douyin,'douyin/工程/'+id+'/');
  assert.equal(json(g.douyin+'openplay.json').detailEntry,'scenes/detail.js');
  assert.equal(site.title,g.title);
  assert.equal(site.rebuild,'passed');
  assert.equal(site.levels,36);
  assert.equal(site.coldDetailDpr1,'passed');
  assert.equal(site.runs.length,2);
  assert.equal(site.sha256,digest(g.package));
  assert.equal(site.action_sha256,digest(g.actions));
  for(const run of site.runs){
    assert.equal(run.interaction,'passed');
    assert.equal(run.roundTrip,'passed');
    assert.deepEqual(run.stepsPassed,json(g.actions).steps.map(t=>t.id));
  }
}
console.log('Verified 40 games, 1440 levels, 20 Douyin projects and 1440 packaged files.');