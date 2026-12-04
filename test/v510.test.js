// 5.1.0: One-minute changes hears which chord you strum (not just that you strummed), the
// "count by listening" choice is kept, and Free Practice has a chord listener test.
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\r\n/g, '\n');
function test(name, fn) {
  try { fn(); console.log(`✓ ${name}`); } catch (error) { console.error(`✗ ${name}`); throw error; }
}

const E = require('../src/chord-ear');
const { instrument } = require('../src/instruments');
const LIBS = { soprano: require('../src/chords.json'), baritone: require('../src/chords-baritone.json'), guitar: require('../src/chords-guitar.json') };

// A made-up strum: each string's note with its overtones, dying away, a little out of tune, with
// hiss; the sound from 0.08 s after the strum, as the app looks at it (8192 samples at 48 kHz)
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
function strum(inst, chord, { rate = 48000, n = 8192, start = 0.08, noise = 0.05, detune = 0.15 } = {}) {
  const ins = instrument(inst);
  const shape = LIBS[ins.sameShapesAs || inst].chords[chord];
  const notes = shape.frets.map((f, i) => (f < 0 ? null : ins.strings[i] + f + (ins.soundShift || 0))).filter((m) => m !== null);
  const out = new Float32Array(n);
  for (const m of notes) {
    const f0 = 440 * 2 ** ((m - 69 + (rnd() - 0.5) * detune) / 12);
    const amp = 0.5 + rnd() * 0.5;
    for (let h = 1; h <= 8; h += 1) {
      const a = amp * (h === 1 ? 1 : 0.7 / h);
      const phase = rnd() * 6.28;
      for (let i = 0; i < n; i += 1) { const t = start + i / rate; out[i] += a * Math.exp(-t * (1.5 + h)) * Math.sin(2 * Math.PI * f0 * h * t + phase); }
    }
  }
  for (let i = 0; i < n; i += 1) out[i] += (rnd() - 0.5) * noise * 2;
  return E.chromaOf(E.spectrumOf(out), rate);
}

test('a baritone\'s C and F are told apart, strum after strum (what Mark tried: strumming only C counted changes)', () => {
  const heard = [];
  for (let i = 0; i < 12; i += 1) heard.push(E.identify(strum('baritone', 'C'), ['C', 'F']).name);
  assert.deepStrictEqual(heard, new Array(12).fill('C'));
  assert.strictEqual(E.countChanges(heard, 'C', 'F'), 0, 'only Cs: no changes');
  const both = [];
  for (let i = 0; i < 12; i += 1) both.push(E.identify(strum('baritone', i % 2 ? 'F' : 'C'), ['C', 'F']).name);
  assert.strictEqual(E.countChanges(both, 'C', 'F'), 11);
});

test('C and F on a ukulele and a guitar too', () => {
  for (const inst of ['soprano', 'guitar']) {
    for (const chord of ['C', 'F']) assert.strictEqual(E.identify(strum(inst, chord), ['C', 'F']).name, chord, `${inst} ${chord}`);
  }
});

test('the chord listener test names nearly every major, minor and 7th chord on each instrument', () => {
  for (const inst of ['soprano', 'baritone', 'guitar']) {
    let right = 0; let wrong = 0; let total = 0;
    for (const chord of E.TEST_CHORDS) {
      if (!LIBS[inst].chords[chord]) continue;
      total += 1;
      const r = E.identify(strum(inst, chord), E.TEST_CHORDS);
      if (r.name === chord) right += 1;
      else if (r.name) wrong += 1; // a wrong chord, said to be sure
    }
    assert.ok(right >= total - 3, `${inst}: ${right} of ${total}`);
    assert.ok(wrong <= 1, `${inst}: ${wrong} sure but wrong`);
  }
});

test('silence and hiss aren\'t a chord', () => {
  assert.strictEqual(E.identify(new Array(12).fill(0), ['C', 'F']).name, null);
  const hiss = new Float32Array(8192).map(() => (rnd() - 0.5) * 0.1);
  assert.strictEqual(E.identify(E.chromaOf(E.spectrumOf(hiss), 48000), E.TEST_CHORDS).sure, false);
});

test('ukulele shapes on a baritone sound a fourth lower: the names are shifted', () => {
  assert.strictEqual(E.shiftChord('C', -5), 'G');
  assert.strictEqual(E.shiftChord('F', -5), 'C');
  assert.strictEqual(E.shiftChord('G7', -5), 'D7');
  assert.strictEqual(E.shiftChord('F/A', -5), 'C/E');
  assert.strictEqual(E.shiftChord('Am', 0), 'Am');
  // the C shape on a baritone, with ukulele shapes, is heard as a G
  const chroma = strum('ukeonbaritone', 'C');
  assert.strictEqual(E.identify(chroma, [E.shiftChord('C', -5), E.shiftChord('F', -5)]).name, 'G');
});

test('changes are counted between the pair only, passing over strums it wasn\'t sure of', () => {
  assert.strictEqual(E.countChanges(['C', 'C', 'C'], 'C', 'F'), 0);
  assert.strictEqual(E.countChanges(['C', 'F', 'C', 'F'], 'C', 'F'), 3);
  assert.strictEqual(E.countChanges(['C', null, 'F', null, 'F', 'C'], 'C', 'F'), 2);
  assert.strictEqual(E.countChanges([null, 'F', 'C'], 'C', 'F'), 1);
  assert.strictEqual(E.heardSummary(['C', 'F', null, 'C']), 'C 2 · F 1 · not sure 1');
});

test('strings are named as players name them', () => {
  assert.deepStrictEqual(E.stringNames(instrument('baritone').strings), ['D', 'G', 'B', 'E']);
  assert.deepStrictEqual(E.stringNames(instrument('soprano').strings), ['G', 'C', 'E', 'A']);
  assert.deepStrictEqual(E.stringNames(instrument('guitar').strings), ['low E', 'A', 'D', 'G', 'B', 'high E']);
  assert.deepStrictEqual(E.stringNames(instrument('ukeonbaritone').strings, -5), ['D', 'G', 'B', 'E'], 'as they sound on the baritone');
});

// A strum of chosen notes (MIDI), as strum() makes them
function notesStrum(notes) {
  const rate = 48000; const n = 8192; const out = new Float32Array(n);
  for (const m of notes) {
    const f0 = 440 * 2 ** ((m - 69 + (rnd() - 0.5) * 0.15) / 12);
    for (let h = 1; h <= 8; h += 1) {
      const a = h === 1 ? 1 : 0.7 / h; const phase = rnd() * 6.28;
      for (let i = 0; i < n; i += 1) { const t = 0.08 + i / rate; out[i] += a * Math.exp(-t * (1.5 + h)) * Math.sin(2 * Math.PI * f0 * h * t + phase); }
    }
  }
  for (let i = 0; i < n; i += 1) out[i] += (rnd() - 0.5) * 0.1;
  const mags = E.spectrumOf(out);
  return { mags, chroma: E.chromaOf(mags, rate) };
}

test('after the minute: a quiet string, or an extra note, is named (baritone C and F)', () => {
  const strings = instrument('baritone').strings;
  const shapes = { C: { frets: [2, 0, 1, 0] }, F: { frets: [3, 2, 1, 1] } };
  for (const s of Object.values(shapes)) s.notes = E.shapeNotes(s.frets, strings);
  assert.deepStrictEqual(shapes.C.notes, [52, 55, 60, 64]); // E3 G3 C4 E4
  const check = (chord, notes) => { const { mags, chroma } = notesStrum(notes); return { chord, ...E.checkStrum(mags, 48000, shapes[chord].notes, chord, chroma) }; };
  const clean = check('C', shapes.C.notes);
  assert.deepStrictEqual([clean.quiet, clean.extra], [[], []], 'a clean C');
  const muted = check('F', [53, 60, 65]); // the G string (A) muted
  assert.deepStrictEqual(muted.quiet, [1]);
  const open = check('C', [52, 55, 59, 64]); // the B string not pressed: B, not C
  assert.ok(open.extra.includes('B'), JSON.stringify(open));
  const checks = [clean, clean, muted, muted, muted, open, open, open, check('F', shapes.F.notes)];
  const words = E.advice(checks, shapes, E.stringNames(strings));
  assert.ok(words.some((w) => w.startsWith('F: the G string (fret 2, A) was quiet in 3 of 4 strums.')), words.join('\n'));
  assert.ok(words.some((w) => w.startsWith('C: an extra B was heard in 3 of 5 strums (the B string may be sounding open')), words.join('\n'));
  assert.deepStrictEqual(E.advice([clean, clean, clean], shapes, E.stringNames(strings)), [], 'nothing to say when it was clean');
});

const pr = read('web/pr_js.js');
const markup = read('web/pr_markup.html');

test('One-minute changes listens for the two chords and counts a change only when the chord changes', () => {
  assert.ok(pr.includes('prEarStart({ listenFor: [CE.shiftChord(ex.from, shift), CE.shiftChord(ex.to, shift)] })'));
  assert.ok(pr.includes('const prHeardChanges = (om) => CE.countChanges(om.heard, om.from, om.to);'));
  assert.ok(!pr.includes('om.ear.strums - 1'), 'no longer one change per strum');
});

test('"Count by listening" is kept for every exercise, also in Today\'s practice and a song\'s plan', () => {
  assert.ok(pr.includes('pr.progress.preferences.micListen = $p(\'prListen\').checked;'));
  assert.ok(/const listen = pr\.progress\?\.preferences\?\.micListen;\n\s+if \(typeof listen === 'boolean'\) \$p\('prListen'\)\.checked = listen;/.test(pr));
  // the saving doesn't go through prSaveSettings, which a routine skips
  const save = pr.slice(pr.indexOf('function prListenSave()'), pr.indexOf('function prListenShow()'));
  assert.ok(!save.includes('pr.routine'));
});

test('One-minute changes fits a PC window: the chords beside the count, what it heard and the advice beside them', () => {
  const big = markup.slice(markup.indexOf('<div id="prBig"'), markup.indexOf('<div id="prFret"'));
  for (const id of ['prBigMain', 'prScoreEntry', 'prHeard', 'prAdvice']) assert.ok(big.includes(`id="${id}"`), id);
  assert.ok(markup.indexOf('<div class="pr-duo">') < markup.indexOf('<div class="pr-shapes">'));
  assert.ok(pr.includes("practiceEl.dataset.mode = mode;"));
  assert.match(read('web/pr_css.css'), /\.practice\[data-mode="oneminute"\] \.pr-duo \{ display: flex;/);
  assert.ok(pr.includes('CE.advice(om.checks, shapes, CE.stringNames(prTuning(), prSoundShift()))'));
});

test('every exercise fits a PC window and a phone: That was clean by Start, the name once', () => {
  const go = markup.slice(markup.indexOf('<div class="pr-go">'), markup.indexOf('</aside>'));
  assert.ok(go.includes('id="prClean"') && go.indexOf('id="prClean"') < go.indexOf('id="prStart"'), 'That was clean above Start and Stop');
  const mobile = markup.slice(markup.indexOf('id="prMobileGo"'));
  assert.ok(mobile.includes('id="prMobileClean"'), 'and in the phone\'s bar');
  assert.ok(pr.includes("$p('prMobileClean').addEventListener('click', prMarkClean);"));
  assert.ok(pr.includes("practiceEl.classList.toggle('pr-running', $p('prStop').disabled === false);"));
  const css = read('web/pr_css.css');
  // 5.10: the aim keeps one look before Start and while playing (it shrank, moving everything under it: test/v5100.test.js)
  assert.ok(!css.includes('.practice.pr-running .pr-goal'), 'the aim, the same while playing');
  assert.ok(css.includes('#practice.pr-under-home[data-view="player"] { top: 0; }'), 'a phone: no app header in an exercise');
  assert.ok(css.includes('@media (min-width: 761px) and (max-height: 820px)'), 'smaller pictures on a short window');
  assert.ok(css.includes('.practice[data-mode="blues"] .pr-area-pic { flex-direction: row; flex-wrap: wrap;'), 'the 12 bars beside the chords (5.10: in the picture)');
  // the stage's chord diagrams have no name under them (it's big above); the Chords by key sheet keeps it
  assert.ok(pr.includes('hide_name: !named'));
  assert.ok(pr.includes("diagram: (name) => prDiagram(name, null, null, { named: true })"));
  const svg = require('../src/diagram-svg').renderDiagramSvg;
  const def = { name: 'C', frets: [0, 0, 0, 3], fingers: [0, 0, 0, 3], base_fret: 1, barre: null };
  assert.ok(svg(def, {}).includes('class="name"'));
  assert.ok(!svg(def, { hide_name: true }).includes('class="name"'));
  // the hand picture goes after the count-in
  assert.ok(pr.includes('prDrawSpider(ex, i, { sounding: audible, handAway: true });'));
  // 5.10: its room above the board stays after the count-in (taking it away moved everything under the board)
  assert.ok(!pr.includes("fb.svg.setAttribute('viewBox', `0 ${top} ${fb.width} ${fb.height - top}`)"));
  // the beat and where you are come before the tab
  assert.ok(markup.indexOf('id="prWhere"') < markup.indexOf('id="prTab"') && markup.indexOf('id="prBeats"') < markup.indexOf('id="prTab"'));
});

test('Free Practice has the chord listener test, in both apps', () => {
  for (const id of ['prEarTestButton', 'prEarTest', 'prEarTestStart', 'prEarTestStop', 'prEarTestClear', 'prEarTestChords', 'prEarTestList']) {
    assert.ok(markup.includes(`id="${id}"`), id);
  }
  const desktop = read('index.html');
  assert.ok(desktop.includes('id="prEarTest"') && desktop.includes('function prEarTestStart()'), 'copied into the desktop app');
  assert.ok(read('src/preload.js').includes('chordEar: {'));
});

test('5.1.0: version, release notes and handover', () => {
  // the version itself is checked by the latest release's test (5.2.0: test/v520.test.js)
  assert.match(read('CHANGELOG.md'), /^## v5\.1\.0 · /m);
  assert.match(read('HANDOVER.md'), /^\| 5\.1\.0 \|/m);
});
