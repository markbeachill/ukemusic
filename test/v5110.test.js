// 5.11.0: the song plan editor (Start again at the top, Steps | Text with the help only with the
// text, Speed, + Add step that knows the plan, the step added lit) and the microphone's timing
// check over the stage, so it moves nothing; the steadiness check sees it.
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\r\n/g, '\n');
function test(name, fn) {
  try { fn(); console.log(`✓ ${name}`); } catch (error) { console.error(`✗ ${name}`); throw error; }
}
const SP = require('../src/song-practice');
const parse = require('../src/parser');

test('both apps: Start again at the top, Steps | Text, the help inside the text', () => {
  for (const f of ['index.html', 'web/app.html']) {
    const s = read(f);
    const head = s.indexOf('class="plan-head"');
    const reset = s.indexOf('id="planReset"');
    const practise = s.indexOf('id="planPractise"');
    assert(head > 0 && reset > head && reset < practise, `${f}: Start again in the head, before Practise`);
    assert.match(s, /↺ Start again with automatic choices<\/button>/, f);
    assert.match(s, /<button id="planModeSteps" type="button" aria-pressed="true">Steps<\/button><button id="planModeText" type="button" aria-pressed="false">Text<\/button>/, f);
    const box = s.slice(s.indexOf('<details id="planTextBox"'), s.indexOf('</details>', s.indexOf('<details id="planTextBox"')));
    assert.match(box, /<h4>Writing the plan as text<\/h4>/, f);
    assert.match(box, /id="planText"/, f);
    assert.doesNotMatch(s, /<p class="(note|details-hint)">One line per step:/, `${f}: the old help at the foot is gone`);
    assert.match(s, /function syncPlanMode\(\)/, f);
    assert.match(s, /\.plan-text-box > summary \{ display: none; \}/, f);
    assert.match(s, /planText: (\$\('planText'\)\.value|planText\.value) \}\);/, `${f}: + Add step knows the plan`);
    assert.match(s, /fresh: planFresh,/, f);
  }
});

test('Speed, with bpm or %, and what a speed does to a change', () => {
  const rows = read('src/plan-rows.js');
  assert.match(rows, /'Speed ', tempo, el\('span', \{ className: 'plan-row-unit', textContent: ' bpm or %' \}\)/);
  assert.match(rows, /CHANGE_KINDS\.includes\(s\.kind\) && !s\.beat/);
  assert.match(rows, /plan-row-new/);
});

const SONG = '{title: T}\n--START MUSIC--\n[[Verse 1]]\n[C]a [F]b [G7]c [C]d\n[[Verse 2]]\n[C]a [F]b [G7]c [C]d\n[[Chorus]]\n[Am]e [F]f [C]g [G7]h\n';
const ir = parse(SONG);
const changes = [{ from: 'G7', to: 'C' }, { from: 'C', to: 'F' }, { from: 'Am', to: 'F' }, { from: 'F', to: 'G7' }, { from: 'C', to: 'G7' }];

test('+ Add step: a change already in the plan isn\'t offered, and a second Hard changes is the next two', () => {
  const before = SP.stepChoices({ ir, changes }).map((c) => c.label);
  assert(before.includes('Change G7 to C (one minute)'));
  assert(before.includes('Hard changes (the two hardest, one minute each)'));
  const after = SP.stepChoices({ ir, changes, planText: '1 min  Hard changes 2' }).map((c) => c.label);
  assert(!after.includes('Change G7 to C (one minute)'), 'G7 → C is in the plan');
  assert(!after.includes('Change C to F (one minute)'), 'C → F is in the plan');
  assert(after.includes('Change Am to F (one minute)'));
  assert(after.includes('Hard changes (the next two hardest, one minute each)'));
  // and it is the next two
  const plan = SP.songPlan({ ir, changes, planText: '1 min  Hard changes 2\n1 min  Hard changes 2' });
  assert.deepStrictEqual(plan.steps.map((s) => `${s.from}>${s.to}`), ['G7>C', 'C>F', 'Am>F', 'F>G7']);
});

test('+ Add step: sections with the same chords are one choice', () => {
  assert.deepStrictEqual(SP.sectionGroups(ir), [{ name: 'Verse 1', same: ['Verse 2'] }, { name: 'Chorus', same: [] }]);
  const labels = SP.stepChoices({ ir, changes }).filter((c) => c.label.startsWith('Section')).map((c) => c.label);
  assert.deepStrictEqual(labels, ['Section: Verse 1 (same chords as Verse 2)', 'Section: Chorus']);
});

test('the timing check sits over the stage, at the foot on a phone', () => {
  const css = read('web/pr_css.css');
  assert.match(css, /\.practice \.pr-area-panel \{ position: relative; \}/);
  assert.match(css, /\.practice \.pr-area-heard > \.pr-delay \{ position: absolute;/);
  assert.match(css, /\.practice \.pr-area-heard > \.pr-delay \{ position: fixed; left: 8px; right: 8px; bottom: 8px;/);
  assert(read('index.html').includes('/* ── 5.11: the microphone\'s timing check over the stage'), 'synced');
});

test('the steadiness check opens the timing check and watches the aim', () => {
  const src = read('tools/practice-steady.js');
  assert.match(src, /const STAYS = \['prGoal', 'prListen'\];/);
  assert.match(src, /localStorage\.removeItem\('ukemusic\.micDelay'\)/);
  assert.match(src, /The microphone's first timing check moved/);
  assert.match(src, /took away/);
});

test('the version is 5.11.0', () => {
  const { version } = require('../package.json');
  assert.match(version, /^5\.(1[1-9]|[2-9]\d)\./);
  const lock = require('../package-lock.json');
  assert.strictEqual(lock.version, version);
  assert.strictEqual(lock.packages[''].version, version);
  assert.match(read('CHANGELOG.md'), /^## v5\.11\.0 · /m);
  assert.match(read('HANDOVER.md'), /^\| 5\.11\.0 \|/m);
});
