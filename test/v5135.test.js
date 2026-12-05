const assert = require('node:assert/strict');
const fs = require('node:fs');
const test = require('node:test');
const parseSong = require('../src/parser');
const { songPlan } = require('../src/song-practice');
const { SONGS_PAGE } = require('../web/pages');
const read = (file) => fs.readFileSync(require('node:path').join(__dirname, '..', file), 'utf8').replace(/\r\n/g, '\n');

test('the song plan keeps all ranked changes available even with a custom plan', () => {
  const ir = parseSong('--START MUSIC--\n[C]First [F]second [G7]third [C]fourth\n--END MUSIC--');
  const changes = [{ from: 'G7', to: 'C', count: 1, tip: 'Lift the first finger.' }, { from: 'C', to: 'F', count: 1 }, { from: 'F', to: 'G7', count: 1 }];
  const plan = songPlan({ ir, changes, planText: '2 min  Shapes' });
  assert.equal(plan.steps.length, 1);
  assert.deepEqual(plan.drills.chords, ['C', 'F', 'G7']);
  assert.deepEqual(plan.drills.changes.map((change) => change.from), ['G7', 'C', 'F']);
  assert.equal(plan.drills.changes[0].tip, changes[0].tip);
});

test('Adding songs explains AI Helper before the other ways in and keeps the prompts in the apps', () => {
  const page = SONGS_PAGE.body();
  assert.match(page, /<section id="ai">[\s\S]*AI Helper[\s\S]*Paste what the chat wrote[\s\S]*More ways in/);
  assert.doesNotMatch(page, /id="ai(?:Practice)?Prompt"|data-copy=/);
});

test('Written key is separate from the playing key, with Auto and the existing Suggest dialog', () => {
  const desktop = read('index.html');
  assert.match(desktop, /data-ribbon-panel="thissong"[\s\S]*id="writtenKeySelect"[^>]*data-config-path="song.key"[\s\S]*Written key[\s\S]*Key to play in/);
  assert.match(desktop, /writtenKeySuggest'\)\.addEventListener\('click', \(\) => openKeyDialog\(\)\)/);
});
