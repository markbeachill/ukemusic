// 5.8.0: a song's own page in My Practice (Songs → the song): its steps, each with a switch (off =
// skipped) and ▶ (just that one), Practise all, Edit in place, back to the list or to the song; and
// buttons that match across My Practice's home.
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

test('Songs: a list of songs, and a page for each song', () => {
  const songs = markup.slice(markup.indexOf('id="prSongPlans"'), markup.indexOf('id="prHistory"'));
  for (const id of ['prSongList', 'prSongPlanCards', 'prSongPage', 'prSongBackList', 'prSongBackSong', 'prSongTitle', 'prSongPlayAll', 'prSongEdit', 'prSongSteps', 'prSongRoutine', 'prSongEditBox', 'prPlanHost', 'prSongEditDone', 'prSongRemove']) assert.ok(songs.includes(`id="${id}"`), id);
  assert.match(songs, /id="prSongBackList">← Song practice</);
  assert.match(songs, /id="prSongBackSong">Back to the song</);
  assert.match(songs, /id="prSongPlayAll" class="primary">/);
  assert.match(js, /row\.className = 'pr-song-row';/);
  assert.match(js, /row\.addEventListener\('click', \(\) => prShowSong\(p\.title\)\);/);
  assert.match(js, /\$p\('prSongList'\)\.hidden = Boolean\(pr\.openSong\);/);
  assert.match(js, /if \(preview\) \{\n\s*prShowSong\(plan\.title\);/, 'a song\'s Practise goes straight to its page');
  assert.match(js, /if \(item\.song\) \{ prShowSong\(item\.song\); return; \}/, 'and from Today');
});

test('a step: a switch (off is skipped, and stays skipped) and ▶ (just that one, then back to the page)', () => {
  assert.match(js, /className: 'pr-switch' \}\);\n\s*sw\.setAttribute\('role', 'switch'\);/);
  assert.match(js, /if \(sw\.checked\) now\.delete\(key\); else now\.add\(key\);/);
  assert.match(js, /pr\.routine = \{ routine: plan, step: i, only: true, back: true, songTitle: title \};/);
  assert.match(js, /if \(r\.only\) \{ prRoutineEnd\(!r\.back\); return; \}/);
  assert.match(js, /if \(r && r\.songTitle && !r\.mine && prSongEntry\(r\.songTitle\)\) prShowSong\(r\.songTitle\);/, 'a song\'s run ends on its page');
  assert.match(js, /\$p\('prRoutineSkip'\)\.textContent = r\.only \? 'Done' : 'Next step ▶';/);
  assert.match(css, /\.practice input\.pr-switch:checked \{ background: var\(--accent\); \}/);
});

test('Edit in place: the app\'s plan editor in the page; Done saves; Remove is in Edit; no dialog', () => {
  assert.doesNotMatch(markup + js + css, /prPlanDialog|pr-plan-dialog/);
  assert.match(js, /ok = await window\.ukemusicEditSongPlan\(p\.routine\.song, \$p\('prPlanHost'\)\);/);
  assert.match(js, /\$p\('prSongEditDone'\)\.addEventListener\('click', prSongEditDone\);/);
  assert.match(js, /if \(pr\.planEditing\) prSongEditDone\(\);   \/\/ 5\.8: an edit in progress is saved/);
  const box = markup.slice(markup.indexOf('id="prSongEditBox"'));
  assert.ok(box.indexOf('id="prSongRemove"') > 0 && box.indexOf('id="prSongRemove"') < box.indexOf('</section>'), 'Remove is in Edit');
  assert.doesNotMatch(js, /'Change steps'/);
});

test('Back to the song: each app opens the song, in its key', () => {
  assert.match(desk, /window\.ukemusicOpenSong = async \(song\) => \{/);
  assert.match(desk, /await openFromLibrary\(song\.folder, Number\.isFinite\(song\.transpose\) \? song\.transpose : null\);/);
  assert.match(web, /window\.ukemusicOpenSong = \(song\) => \{/);
  assert.match(js, /closePractice\(\);\n\s*window\.ukemusicOpenSong\(song\);/);
  assert.ok(desk.includes('id="prSongPage"') && desk.includes('function prRenderSongPage('), 'the desktop app has the shared code');
});

test('buttons that match: one height (34, 44 on a phone), outlined, one filled for the main action', () => {
  assert.match(css, /\.practice \.pr-home \{ --pr-btn-h: 34px; \}/);
  assert.match(css, /@media \(max-width: 760px\) \{\n\s*\.practice \.pr-home \{ --pr-btn-h: 44px; \}/);
  assert.match(css, /min-height: var\(--pr-btn-h\); padding: 0 14px; border: 1\.5px solid var\(--border\); border-radius: 8px;/);
  assert.doesNotMatch(js, /textContent: `Back to \$\{pr\.fromSong\}`/);
});

test('5.8.0: version, release notes, handover and the guides', () => {
  const version = require('../package.json').version;
  const [maj, min] = version.split('.').map(Number);
  assert.ok(maj > 5 || (maj === 5 && min >= 8), version);
  const lock = require('../package-lock.json');
  assert.strictEqual(lock.version, version);
  assert.strictEqual(lock.packages[''].version, version);
  const log = read('CHANGELOG.md');
  assert.match(log, /^## v5\.8\.0 · /m);
  assert.ok(log.indexOf('## v5.8.0 ·') < log.indexOf('## v5.7.0 ·'));
  assert.match(read('HANDOVER.md'), /^\| 5\.8\.0 \|/m);
  assert.match(read('docs/user-guide.md'), /\*\*← Song practice\*\*/);
  assert.match(read('docs/user-guide-phone.md'), /\*\*← Song practice\*\*/);
});

console.log('v5.8.0 tests passed');
