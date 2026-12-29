'use strict';
// Runs on a clean checkout with Node.js. No login, network access or local CLI state.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const here = path.resolve(__dirname, '..');
const bytes = file => fs.readFileSync(path.join(here, file));
const read = file => bytes(file).toString('utf8');
const json = file => JSON.parse(read(file));
const digest = file => crypto.createHash('sha256').update(bytes(file)).digest('hex');
const catalog = json('catalog.json');
const report = json('qa/verification.json');
const kiln = json('qa/36-commissions.json');
assert.equal(report.date, '2026-12-29');
assert.equal(report.tag, 'douyin-crafts-' + report.date);
assert.equal(catalog.length, 4);
assert.equal(new Set(catalog.map(g => g.id)).size, 4);
assert.equal(report.games.length, 4);
let total = 0;
for (const game of catalog) {
  const {id, title, levels, cover, actions} = game;
  const row = report.games.find(r => r.id === id);
  assert.ok(row && row.title === title && row.version === game.version);
  assert.equal(game.date, report.date);
  assert.equal(row.stage, '处理成功');
  assert.equal(row.publish_status, '未投稿');
  assert.equal(game.chapters.length, 6);
  assert.equal(levels.length, 36);
  assert.equal(row.source_files, Object.keys(row.files).length);
  for (const [name, sha] of Object.entries(row.files)) {
    const file = id + '/' + name;
    assert.equal(digest(file), sha, file);
    total++;
  }
  assert.equal(digest(cover), row.cover_sha256);
  assert.equal(digest(actions), row.actions_sha256);
  const cfg = json(id + '/openplay.json');
  assert.equal(cfg.detailEntry, 'scenes/detail.js');
  assert.equal(cfg.customDetailEntryButton, true);
  assert.ok(read(id + '/index.html').includes('<title>' + title + '</title>'));
  assert.ok(read(id + '/main.js').includes("const id='" + id + "'"));
  const feed = read(id + '/scenes/feed.js');
  const detail = read(id + '/' + cfg.detailEntry);
  assert.ok([title, game.cta, game.hint].every(t => feed.includes(t)));
  for (const m of detail.matchAll(/["'](detail\/assets\/[^"']+)["']/g)) {
    assert.ok(row.files[m[1]], m[1]);
  }
  const test = json(actions).steps;
  assert.equal(test.length, 12);
  assert.equal(test[0].scene, 'feed');
  assert.equal(test.at(-1).scene, 'feed-return');
  assert.deepEqual(row.feed_runs.map(x => x.dpr), [1, 2]);
  for (const run of row.feed_runs) {
    assert.equal(run.steps, test.length);
    assert.ok(run.events >= run.steps * 2);
    for (const status of [run.actions, run.round_trip, run.startup, row.cold_start_dpr1, row.check, row.pack]) {
      assert.equal(status, 'passed');
    }
  }
  if (id === 'blue-kiln') {
    assert.equal(digest('qa/actions/blue-kiln-open.json'), row.opening.action_sha256);
    assert.equal(row.opening.actions, 'passed');
    assert.ok(kiln.free && kiln.results.every(x => x.stars === 3 && x.restored));
    assert.deepEqual(levels, kiln.results.map(x => x.title));
    const core = read(id + '/scenes/core.js');
    assert.ok(levels.every(name => core.includes(name)));
  } else {
    assert.ok(detail.includes(JSON.stringify(levels)), id);
  }
  console.log('OK', title, game.version, levels.length, 'levels');
}
assert.equal(total, 142);
console.log('Verified', total, 'source files, 4 covers, 5 action scripts and 144 levels');