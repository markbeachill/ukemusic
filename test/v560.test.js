// 5.6.0: My Practice in four tabs (Today, Exercises, Songs, History), + Add from the catalogue
// (as often as you like), songs added from where songs are, and a song's steps changed in My Practice.
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\r\n/g, '\n');
function test(name, fn) {
  try { fn(); console.log(`✓ ${name}`); } catch (error) { console.error(`✗ ${name}`); throw error; }
}
const markup = read('web/pr_markup.html');
const js = read('web/pr_js.js');
const css = read('web/pr_css.css');
const desk = read('index.html');
const web = read('web/app.html');

test('four tabs on every screen, each with its own panel; Getting started and the catalogue in Exercises', () => {
  const tabs = [...markup.matchAll(/role="tab" id="(prTab\w+)" data-tab="(\w+)"[^>]*>([^<]+)</g)].map((m) => [m[1], m[2], m[3]]);
  assert.deepStrictEqual(tabs, [['prTabRoutine', 'routine', 'Today'], ['prTabExercises', 'exercises', 'Exercises'], ['prTabSongs', 'songs', 'Songs'], ['prTabHistory', 'history', 'History']]);
  for (const t of ['routine', 'exercises', 'songs', 'history']) assert.match(css, new RegExp(`\\.pr-mine\\[data-tab="${t}"\\] \\.pr-mine-panel:not\\(\\[data-panel="${t}"\\]\\)`));
  assert.match(css, /^\.pr-mine-tabs \{ display: flex; position: sticky;/m, 'not only on a phone');
  const ex = markup.slice(markup.indexOf('id="prExercises"'), markup.indexOf('id="prSongPlans"'));
  for (const id of ['prCats', 'prPathSection', 'prPath', 'prCards', 'prTourButton', 'prGuidePrint', 'prEarTestButton']) assert.ok(ex.includes(`id="${id}"`), id);
  assert.ok(markup.slice(markup.indexOf('id="prHistory"')).includes('id="prExport"'), 'Keep your practice safe is in History');
  assert.doesNotMatch(markup + js, /prAddBox|function prAddForm/);
  assert.match(js, /if \(!pr\.cat\) pr\.cat = pr\.pathDone \? 'warmup' : 'start';/);
});

test('+ Add: every time a new item in the routine (each its own settings), and the card counts them', () => {
  assert.match(js, /function prAddItem\(id, minutes = 3\) \{/);
  assert.match(js, /const item = \{ key: PLN\.newKey\(id\), id, minutes: id === 'one-minute' \? 1 : minutes, on: true,/);
  assert.match(js, /const prInRoutineText = \(n\) => \(n \? `✓ In my routine\$\{n > 1 \? ` ×\$\{n\}` : ''\}` : ''\);/);
  assert.match(js, /card\.append\(open, prAddFoot\(e\.id, e\.title\)\);/);
  assert.match(js, /li\.append\(b, prAddFoot\(st\.id, st\.name\)\);/, 'Getting started too');
  assert.match(js, /prOpen\(id, \{ settings: item\.settings \|\| \{\}, item: item\.key \}\)/, 'Add and set it up… opens it to save its settings');
  assert.match(js, /\$p\('prAddExercise'\)\.addEventListener\('click', \(\) => \{ prMineTab\('exercises'\);/);
  assert.match(js, /\$p\('prAddSong'\)\.addEventListener\('click', \(\) => \{ prMineTab\('songs'\);/);
});

test('a song\'s steps: Change steps opens the app\'s plan editor in My Practice; Done saves and takes it back', () => {
  assert.match(markup, /<dialog id="prPlanDialog" class="pr-plan-dialog"/);
  assert.match(js, /ok = await window\.ukemusicEditSongPlan\(p\.routine\.song, \$p\('prPlanHost'\)\);/);
  assert.match(js, /plan = window\.ukemusicSongPlanDone \? await window\.ukemusicSongPlanDone\(\) : null;/);
  assert.match(js, /el !== \$p\('prPlanDialog'\)/, 'not made inert with the page behind');
  assert.doesNotMatch(js, /'Edit plan'/);
  for (const [f, s, pane] of [['index.html', desk, 'planPane'], ['web/app.html', web, 'editPlanPanel']]) {
    assert.match(s, /window\.ukemusicEditSongPlan = async \(song, host\) => \{/, f);
    assert.match(s, /window\.ukemusicSongPlanDone = async \(\) => \{/, f);
    assert.match(s, /window\.ukemusicShowSongs = /, f);
    assert.ok(s.includes(`= { parent: ${pane === 'planPane' ? 'planPane' : 'planPanel'}.parentElement,`), f);
  }
});

test('the song\'s Practice tab opens My Practice on the song, not the plan screen in the song', () => {
  assert.match(desk, /if \(tab === 'plan'\) \{ practiseSongPlan\(\); return; \}/);
  assert.doesNotMatch(desk, /document\.getElementById\('planPane'\)\.hidden = !planTab;/);
  assert.match(web, /\$\('editTabPlan'\)\.addEventListener\('click', async \(\) => \{ await flushEdit\(\); practiseSongPlan\(\); \}\);/);
  assert.doesNotMatch(web, /showEditTab\('editTabPlan'\)/);
});

test('Practise beside each song in the song list, in both apps', () => {
  assert.match(desk, /rowButtons\.append\(practiseButton\(song\), rowMenuButton\(song, 0\)\);/);
  assert.match(desk, /menuButton\(menu, 'Practise in My Practice',/);
  assert.match(desk, /async function practiseFromLibrary\(folder, shift = 0\) \{\n\s*await openFromLibrary\(folder, shift\);/);
  assert.match(web, /<button class="song-practise" type="button" data-id="\$\{esc\(s\.id\)\}"/);
  assert.match(web, /for \(const b of \$\('songList'\)\.querySelectorAll\('\.song-practise'\)\)/);
  assert.match(read('tools/site-pictures.js'), /\.song-row/, 'the pictures still open songs by their row');
});

test('5.6.0: version, release notes, handover and the guides', () => {
  const version = require('../package.json').version;
  const [maj, min] = version.split('.').map(Number);
  assert.ok(maj > 5 || (maj === 5 && min >= 6), version);
  const lock = require('../package-lock.json');
  assert.strictEqual(lock.version, version);
  assert.strictEqual(lock.packages[''].version, version);
  const log = read('CHANGELOG.md');
  assert.match(log, /^## v5\.6\.0 · My Practice in four tabs/m);
  assert.ok(log.indexOf('## v5.6.0 ·') < log.indexOf('## v5.5.0 ·'));
  assert.match(read('HANDOVER.md'), /^\| 5\.6\.0 \|/m);
  assert.match(read('docs/user-guide.md'), /Four tabs, the same on a computer and a phone: \*\*Today\*\*, \*\*Exercises\*\*, \*\*Songs\*\* and \*\*History\*\*\./);
  assert.match(read('docs/user-guide-phone.md'), /- Four tabs: \*\*Today\*\*/);
  assert.match(read('src/practice-help.js'), /Four tabs: Today, Exercises, Songs and History\./);
});

console.log('v5.6.0 tests passed');
