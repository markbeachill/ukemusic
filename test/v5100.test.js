// 5.10.0: one layout for every My Practice exercise: five areas, each keeping its size from opening
// the exercise to Stop, so nothing jumps (measured by npm run practice-steady); the routine note one
// size; a song's Edit and Done in one place; nothing cut off.
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\r\n/g, '\n');
function test(name, fn) {
  try { fn(); console.log(`✓ ${name}`); } catch (error) { console.error(`✗ ${name}`); throw error; }
}

const markup = read('web/pr_markup.html');
const css = read('web/pr_css.css');
const js = read('web/pr_js.js');
const stage = markup.slice(markup.indexOf('<main class="practice-stage">'), markup.indexOf('</main>'));
// the markup between an area's opening tag and the next area's
const area = (name) => {
  const at = stage.indexOf(`<div class="pr-area pr-area-${name}">`);
  assert(at >= 0, `no ${name} area`);
  const next = stage.indexOf('<div class="pr-area pr-area-', at + 10);
  return stage.slice(at, next < 0 ? undefined : next);
};

test('the stage is five areas, in order', () => {
  const order = ['aim', 'mic', 'pic', 'panel', 'tips'].map((n) => stage.indexOf(`pr-area-${n}"`));
  assert(order.every((x) => x > 0), 'every area is there');
  assert.deepStrictEqual([...order].sort((a, b) => a - b), order, 'in this order');
});

test('each part is in its area', () => {
  const where = { aim: ['prGoal', 'prSaveStatus'], mic: ['prListen'], pic: ['prNowName', 'prNextName', 'prBig', 'prGrid', 'prFret', 'prLegend', 'prFingerNow'], panel: ['prSteps', 'prBeats', 'prBeatHeard', 'prRhythm', 'prDelayCheck', 'prWhere', 'prTab', 'prPlanNote'], tips: ['prTips'] };
  for (const [name, ids] of Object.entries(where)) for (const id of ids) assert.match(area(name), new RegExp(`id="${id}"`), `${id} in the ${name} area`);
  // where you are comes before the tab, so it's on a phone's screen while playing
  assert(area('panel').indexOf('id="prWhere"') < area('panel').indexOf('id="prTab"'));
});

test('one grid for every exercise, the old per-exercise grid gone', () => {
  assert.match(css, /\.practice \.practice-stage \{ display: grid; grid-template-columns: minmax\(0, 1fr\); grid-template-areas: "aim" "mic" "pic" "panel" "tips";/);
  assert.doesNotMatch(css, /grid-template-areas: "goal goal"/);
  assert.doesNotMatch(css, /\.practice-stage > #prSteps \{ grid-area/);
  // side by side on a wide window, in columns that don't change with what's in them
  assert.match(css, /grid-template-columns: minmax\(0, 1fr\) minmax\(0, 1\.3fr\); grid-template-areas: "aim aim" "mic mic" "pic panel" "tips tips";/);
});

test('nothing changes size on Start', () => {
  // the aim and the key to the dots used to shrink and go while playing
  assert.doesNotMatch(css, /\.pr-running \.pr-goal/);
  assert.doesNotMatch(css, /\.pr-running \.pr-legend/);
  // what the microphone heard has its room while the microphone is ticked, before Start too
  assert.match(css, /\[data-mode="strum"\]:has\(\.pr-listen-row:not\(\[hidden\]\) #prListen:checked\) \.pr-area-heard \{ min-height:/);
  assert.match(css, /\.practice \.pr-where \{ min-height: 1\.4em;/);
  // a strum exercise's result doesn't stay on the next exercise
  assert.match(js, /if \(\$p\('prRhythm'\)\) \$p\('prRhythm'\)\.hidden = true;/);
});

test('the routine note is one size whatever it says', () => {
  assert.match(css, /\.practice \.pr-area-panel \.pr-plan-note \{ width: min\(640px, 100%\);/);
  assert.match(css, /\.practice \.pr-plan-note:has\(\.pr-mine-note\) \{ min-height: 52px;/);
  assert.match(js, /say\.textContent = 'Added to your routine\.';/);
  assert.doesNotMatch(js, /Changes you make now: Save to my routine/);
});

test('a song\'s Edit becomes Done in the same place', () => {
  assert.match(markup, /<div class="pr-song-actions"><button type="button" id="prSongPlayAll" class="primary">▶ Practise all<\/button><strong id="prSongEditTitle" class="pr-song-edit-title" hidden>Editing<\/strong><button type="button" id="prSongEdit">Edit<\/button><button type="button" id="prSongEditDone" class="primary" hidden>Done<\/button><\/div>/);
  assert.doesNotMatch(markup, /pr-song-edit-head/);
  assert.match(js, /\$p\('prSongEditDone'\)\.hidden = !editing;/);
  assert.match(js, /\$p\('prSongHint'\)\.textContent = editing \? 'Change the steps below, then press Done\.'/);
});

test('nothing cut off', () => {
  assert.match(js, /\$p\('prProgKey'\)\.replaceChildren\(\.\.\.PL\.KEYS\.map\(\(k\) => new Option\(`in \$\{k\}`, k\)\)\);/);
  assert.match(css, /\.pr-pair:has\(#prProgression, #prNoodleBacking\) select:first-child \{ flex: 1 1 100%; \}/);
  assert.match(js, /\['ladder', 'Rhythm ladder \(5 steps\)'\]/);
  assert.match(css, /\.practice \.practice-bar \.pr-title \{ white-space: normal;/);
});

test('the desktop app has the same My Practice (synced)', () => {
  const desk = read('index.html');
  assert(desk.includes('<div class="pr-area pr-area-panel">'));
  assert(desk.includes('/* ── 5.10: one stage for every exercise ──'));
});

test('the version is 5.10.0', () => {
  const { version } = require('../package.json');
  assert.match(version, /^5\.(1\d|[2-9]\d)\./);
  const lock = require('../package-lock.json');
  assert.strictEqual(lock.version, version);
  assert.strictEqual(lock.packages[''].version, version);
  assert.match(read('CHANGELOG.md'), /^## v5\.10\.0 · /m);
  assert.match(read('HANDOVER.md'), /^\| 5\.10\.0 \|/m);
  assert.match(read('AGENTS.md'), /five areas \(aim, microphone, picture, panel, tips/);
});
