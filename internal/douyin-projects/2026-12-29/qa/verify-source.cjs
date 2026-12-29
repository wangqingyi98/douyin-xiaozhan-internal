'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const dir = path.resolve(__dirname, '..');
const read = f => fs.readFileSync(path.join(dir, f));
const digest = f => crypto.createHash('sha256').update(read(f)).digest('hex');
const catalog = JSON.parse(read('qa/verification.json')).projects;
assert.equal(new Set(catalog.map(g=>g.id)).size, 4);
let total = 0;
for(const g of catalog){
  const cfg = JSON.parse(read(g.id + '/openplay.json'));
  assert.equal(g.version, '0.0.1');
  assert.ok(g.check.ok);
  assert.equal(digest(g.cover), g.cover_sha256);
  for(const f of ['main.js','index.html',cfg.detailEntry,'.dy/dy.d.ts',...(cfg.subPackages || []).map(p=>p.entry)]){
    assert.ok(g.source[f], g.id + '/' + f);
  }
  for(const [f,sha] of Object.entries(g.source)){
    assert.ok(!/\.douyin-interact-bridge-cli|\.\.\/|\.env$|^uploads\//i.test(f));
    assert.equal(digest(g.id+'/'+f), sha, g.id+'/'+f);
    total++;
  }
  console.log(g.title, g.version, Object.keys(g.source).length, 'project files');
}
assert.equal(total, 373);
console.log('Verified 4 project snapshots and 4 covers');
