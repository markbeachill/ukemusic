// 5.2.1: what an update keeps, explained under More in the web player and in the phone guide;
// and the update path still leaves the user's own data alone.
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\r\n/g, '\n');
function test(name, fn) {
  try { fn(); console.log(`✓ ${name}`); } catch (error) { console.error(`✗ ${name}`); throw error; }
}

const APP = read('web/app.html');
const GUIDE = read('docs/user-guide-phone.md');
const SW = read('web/sw-template.js');

test('More says updates keep your things, and links to the guide', () => {
  const note = APP.match(/<p id="keptNote"[^>]*>([\s\S]*?)<\/p>/);
  assert.ok(note, 'the note is there');
  assert.match(note[1], /Updates never change your songs, settings or practice/);
  assert.match(note[1], /back up or use Dropbox/);
  assert.match(note[1], /user-guide-phone\.html#guide-what-updates-keep/);
});

test('the phone guide explains what is kept, what can lose it and the safety net', () => {
  for (const h of ['### What updates keep', '### When you can lose them', '### Your safety net']) assert.ok(GUIDE.includes(h), h);
  assert.match(GUIDE, /private window/);
  assert.match(GUIDE, /Each browser and each device keeps its own copy/);
  assert.match(GUIDE, /Settings are kept only on this device, and so is My Practice without Dropbox/);
});

test('an update only ever deletes the offline copy\'s own caches', () => {
  assert.match(SW, /k\.startsWith\('ukemusic-'\) && k !== CACHE && k !== FONTS/);
  assert.doesNotMatch(SW, /indexedDB|localStorage/);
  assert.doesNotMatch(APP, /store\.clear\(\)|localStorage\.clear\(\)|deleteDatabase/);
});

test('5.2.1: version, release notes and handover (after 5.2.0)', () => {
  // 5.3.0 and later: the version moves on; 5.2.1's notes stay.
  const atLeast = (v) => { const [a, b, c] = v.split('.').map(Number); return a * 1e6 + b * 1e3 + c >= 5002001; };
  const version = require('../package.json').version;
  assert.ok(atLeast(version), version);
  const lock = require('../package-lock.json');
  assert.strictEqual(lock.version, version);
  assert.strictEqual(lock.packages[''].version, version);
  const log = read('CHANGELOG.md');
  assert.match(log, /^## v5\.2\.1 · Practising a change is One-minute changes/m);
  assert.ok(log.indexOf('## v5.2.1 ·') < log.indexOf('## v5.2.0 ·'), 'newest first');
  assert.match(read('HANDOVER.md'), /^\| 5\.2\.1 \|/m);
  assert.match(read('HANDOVER.md'), new RegExp('^\\*\\*Version:\\*\\* ' + version.replace(/\./g, '\\.'), 'm'));
});

test('5.2.1: the AI chat fills in the timing a web sheet leaves out (ready to practise first, tidy second)', () => {
  const pages = read('web/pages.js');
  const ai = pages.slice(pages.indexOf('<section id="ai">'));
  assert.match(ai, /<h2>Fill in what the chord sheet leaves out, with an AI chat<\/h2>/);
  assert.match(ai, /very often don't work in ukemusic as they are/);
  assert.ok(ai.indexOf('id="aiPracticePrompt"') < ai.indexOf('id="aiPrompt"'), 'ready to practise before tidy');
  assert.doesNotMatch(pages, /Tidy a chord sheet with an AI chat/);
  const app = read('web/app.html');
  assert.ok(app.indexOf('id="aiPracticeBtn"') < app.indexOf('id="aiPromptBtn"'));
  const html = read('index.html');
  assert.ok(html.indexOf('id="convertAiPractice"') < html.indexOf('id="convertAiPrompt"'));
  assert.match(read('web/features.js'), /AI prompts to fill in the bars, strum and tempo a chord sheet leaves out/);
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'docs', 'explanation', 'the-chord-sheet-gap.md')));
});

test('5.2.1: practising a change is One-minute changes (listening), the beat when asked for', () => {
  const SP = require('../src/song-practice');
  const changes = [{ from: 'F', to: 'G7' }, { from: 'C', to: 'F' }];
  const plan = SP.songPlan({ title: 'T', ir: [], changes });
  const hard = plan.steps.filter((s) => s.kind === 'Hard change');
  assert.deepStrictEqual(hard.map((s) => [s.id, s.minutes, s.from, s.to]), [['one-minute', 1, 'F', 'G7'], ['one-minute', 1, 'C', 'F']]);
  // "to a beat", "in time" or a tempo: to the click, for the minutes written (5.3: Changes on the beat, not Chord switching)
  const beat = SP.songPlan({ title: 'T', ir: [], changes, planText: '2 min  Hard changes 2 to a beat\n3 min  Change C to F at 70\n1 min  Change G7 to C in time' });
  assert.deepStrictEqual(beat.steps.map((s) => [s.id, s.minutes]), [['change-beat', 2], ['change-beat', 2], ['change-beat', 3], ['change-beat', 1]]);
  assert.strictEqual(beat.steps[2].settings.prTempo, 70);
  // the plan's rows keep the words when a row is rewritten
  assert.strictEqual(SP.parsePlan('2 min  Hard changes 2 to a beat').steps[0].what, 'Hard changes 2 to a beat');
  assert.ok(SP.stepChoices({ changes }).some((c) => /to a beat/.test(c.line)));
  // Learn → Changes and the right-click: one minute first, the beat second
  const html = read('index.html');
  assert.match(html, /textContent: 'Practise', className: 'primary' }\);\s*\n[^\n]*\n\s*minute\.addEventListener\('click', \(\) => \{[^}]*practiseChange\('one-minute'/);
  assert.match(html, /contextRuns\.set\('practise', \(\) => practiseChange\('one-minute'/);
  assert.match(html, /contextRuns\.set\('practise-beat', \(\) => practiseChange\('change-beat'/);
  // counting by listening is on unless turned off
  assert.match(read('web/pr_markup.html'), /<input id="prListen" type="checkbox" checked>/);
});
