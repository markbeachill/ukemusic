// 5.5.0: the strumming exercises hear your strum (steps 4 and 5 of docs/explanation/my-practice-plan.md):
// every stroke, against the strokes asked for: played, missed or added; accents and chucks.
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\r\n/g, '\n');
function test(name, fn) {
  try { fn(); console.log(`✓ ${name}`); } catch (error) { console.error(`✗ ${name}`); throw error; }
}

const SE = require('../src/strum-ear');
const parse = require('../src/parser');
const { buildSchedule } = require('../src/playback-schedule');
const { loadChordLibrary } = require('../src/chord-library');
const PL = require('../src/practice-catalog');

// a made strum: four strings a few ms apart, a short scrape at the start; a chuck is gone at once
let seed = 7;
const noise = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 * 2 - 1; };
function strums(list, { rate = 48000, length }) {
  const out = new Float32Array(Math.round(rate * length));
  const notes = [392, 262, 330, 523];
  for (const { time, kind } of list) {
    const amp = kind === 'U' ? 0.25 : kind === 'A' ? 0.9 : 0.5;
    for (let s = 0; s < 4; s += 1) {
      const off = Math.round((time + s * 0.004) * rate);
      for (let i = 0; i < rate * 1.2 && off + i < out.length; i += 1) {
        const t = i / rate;
        const env = kind === 'X' ? Math.exp(-t * 60) : Math.exp(-t * 2.5);
        const tone = kind === 'X' ? noise() : Math.sin(2 * Math.PI * notes[s] * t);
        out[off + i] += amp * 0.3 * (tone * env + (i < rate * 0.003 ? noise() * 0.6 : 0));
      }
    }
  }
  for (let i = 0; i < out.length; i += 1) out[i] += noise() * 0.001;
  return out;
}
function hear(samples, rate = 48000, block = 128) {
  const tracker = SE.onsetTracker({ sampleRate: rate });
  const found = [];
  for (let i = 0; i < samples.length; i += block) found.push(...tracker.push(samples.subarray(i, i + block), i / rate));
  return found;
}
const pattern = (p, tempo, bars, start = 0.2) => {
  const eighth = 30 / tempo;
  const list = [];
  for (let b = 0; b < bars; b += 1) [...p].forEach((k, i) => { if (k !== '-') list.push({ time: start + (b * 8 + i) * eighth, kind: k }); });
  return list;
};

test('every stroke is heard, eighths at 200 bpm included, each to within a few ms; nothing between', () => {
  for (const [p, tempo] of [['D-DU-UDU', 90], ['D-DU-UDU', 200], ['DUDUDUDU', 180], ['D-X-D-X-', 100]]) {
    const asked = pattern(p, tempo, 2);
    const heard = hear(strums(asked, { length: asked[asked.length - 1].time + 1 }));
    assert.strictEqual(heard.length, asked.length, `${p} at ${tempo}`);
    heard.forEach((h, i) => assert.ok(Math.abs(h.time - asked[i].time) < 0.01, `${p} at ${tempo}: ${h.time} for ${asked[i].time}`));
  }
});

test('a chuck dies away at once; a strum rings', () => {
  const heard = hear(strums([{ time: 0.2, kind: 'D' }, { time: 0.7, kind: 'X' }, { time: 1.2, kind: 'U' }, { time: 1.7, kind: 'X' }], { length: 2.6 }));
  assert.deepStrictEqual(heard.map(SE.isChuck), [false, true, false, true]);
  assert.strictEqual(SE.isChuck({ decay: null, zcr: 0.5 }), false, 'cut short by the next stroke: not known');
});

test('the strokes asked for come from the schedule: a grid of eighths, swing kept on the eighth, rests left out', () => {
  const text = PL.planText([{ chords: ['C'], pattern: 'D-DU-UDU' }, { chords: ['C'], pattern: 'D-X-D-X-' }, { chords: ['G'], pattern: 'D>DDD' }]);
  const schedule = buildSchedule(parse(text, { useDelimiters: false }), { library: loadChordLibrary('soprano'), tempo: 60, beatsPerBar: 4, countIn: true });
  const asked = SE.expectedStrokes(schedule);
  const show = (bar) => asked.filter((s) => s.bar === bar).map((s) => `${s.slot}${s.stroke}${s.accent ? '>' : ''}`).join(' ');
  assert.strictEqual(show(0), '0D 2D 3U 5U 6D 7U');
  assert.strictEqual(show(1), '0D 2X 4D 6X');
  assert.strictEqual(show(2), '0D> 2D 4D 6D');
  assert.ok(asked.every((s) => s.slots === 8 && s.time >= schedule.countInDuration));
  const swung = { countInDuration: 0, tempo: 60, beatsPerBar: 4, bars: [{ time: 0, duration: 4, beats: 4 }], events: [{ time: 0, kind: 'strum', direction: 'down', barIndex: 0 }, { time: 0.62, kind: 'strum', direction: 'up', barIndex: 0 }] };
  assert.deepStrictEqual(SE.expectedStrokes(swung).map((s) => [s.slot, s.slots]), [[0, 8], [1, 8]]);
});

test('graded: played, missed, added; drift per bar; a quiet room says it couldn\'t hear', () => {
  const asked = [0, 0.5, 0.75, 1.25, 1.5, 1.75].map((time, i) => ({ time, bar: 0, slot: [0, 2, 3, 5, 6, 7][i], slots: 8, stroke: 'DDUUDU'[i], accent: false }));
  const heard = [{ time: 0.01, peak: 0.1 }, { time: 0.52, peak: 0.1 }, { time: 0.77, peak: 0.08 }, { time: 1.0, peak: 0.1 }, { time: 1.52, peak: 0.1 }, { time: 1.77, peak: 0.08 }];
  const g = SE.gradeRhythm({ expected: asked, heard });
  assert.deepStrictEqual(g.strokes.map((s) => s.result), ['hit', 'hit', 'hit', 'missed', 'hit', 'hit']);
  assert.deepStrictEqual(g.extra.map((h) => h.time), [1.0]);
  assert.strictEqual(g.bars[0].hits, 5);
  assert.ok(Math.abs(g.bars[0].drift - 0.018) < 0.002);
  const quiet = SE.gradeRhythm({ expected: asked, heard: heard.map((h) => ({ ...h, peak: 0.001 })).slice(0, 2) });
  assert.strictEqual(quiet.quiet, true);
  assert.ok(quiet.strokes.filter((s) => !s.heard).every((s) => s.result === 'unheard'));
});

test('accents must stand out, chucks must be damped; advice names what keeps happening', () => {
  const asked = [{ time: 0, bar: 0, slot: 0, slots: 8, stroke: 'D', accent: true }, { time: 1, bar: 0, slot: 2, slots: 8, stroke: 'X', accent: false }, { time: 2, bar: 0, slot: 4, slots: 8, stroke: 'D', accent: false }, { time: 3, bar: 0, slot: 6, slots: 8, stroke: 'D', accent: false }];
  const ok = SE.gradeRhythm({ expected: asked, heard: [{ time: 0, peak: 0.3 }, { time: 1, peak: 0.1, decay: 0.1, zcr: 0.4 }, { time: 2, peak: 0.15 }, { time: 3, peak: 0.15 }] });
  assert.strictEqual(ok.strokes[0].accentOk, true);
  assert.strictEqual(ok.strokes[1].chuckOk, true);
  const weak = SE.gradeRhythm({ expected: asked, heard: [{ time: 0, peak: 0.15 }, { time: 1, peak: 0.1, decay: 0.9, zcr: 0.05 }, { time: 2, peak: 0.15 }, { time: 3, peak: 0.15 }] });
  assert.strictEqual(weak.strokes[0].accentOk, false);
  assert.strictEqual(weak.strokes[1].chuckOk, false);
  const missedUp = [];
  for (let b = 0; b < 4; b += 1) for (const [slot, stroke] of [[0, 'D'], [2, 'D'], [3, 'U'], [4, 'D']]) missedUp.push({ bar: b, slot, slots: 8, stroke, result: slot === 3 ? 'missed' : 'hit', heard: slot === 3 ? null : {}, error: 0 });
  assert.match(SE.rhythmAdvice(missedUp), /miss the up on the & of 2/);
  const late = missedUp.map((s) => ({ ...s, result: 'hit', heard: {}, error: 0.05 }));
  assert.match(SE.rhythmAdvice(late), /dragging/);
  assert.strictEqual(SE.slotName(5, 8), 'the & of 3');
  assert.strictEqual(SE.slotName(5, 16), 'the e of 2');
});

test('the screens: strumming listens with the same tick box; the app plays the click, not the strum; desktop and web the same', () => {
  const js = read('web/pr_js.js');
  const markup = read('web/pr_markup.html');
  assert.match(markup, /<div id="prRhythm" class="pr-heard pr-rhythm" hidden aria-live="polite"><\/div>/);
  assert.match(markup, /<input id="prStrumToo" type="checkbox" \/> Play the strum too while it listens/);
  assert.match(markup, /🎤 Use the microphone <span class="muted">\(it hears what you play\)<\/span>/);
  assert.match(js, /listenRow\.hidden = !\(e\.mode === 'oneminute' \|\| e\.id === 'change-beat' \|\| e\.mode === 'strum'\)/);
  assert.match(js, /return pr\.mode === 'strum' && \$p\('prListen'\)\.checked && Boolean\(prDelay\(\)\) && Boolean\(SE\);/);
  assert.match(js, /if \(!\$p\('prStrumToo'\)\.checked\) events = events\.filter\(\(e\) => !\(\(e\.kind === 'strum' \|\| e\.kind === 'chuck'\) && e\.barIndex >= 0 && !listenBar\(e\.barIndex\)\)\);/);
  assert.match(js, /new AudioWorkletNode\(ctx, 'uke-strokes'\)/);
  assert.match(js, /ctx\.createScriptProcessor\(1024, 1, 1\)/, 'a fallback without AudioWorklet');
  assert.match(js, /state\.clickLevel = Math\.max\(state\.clickLevel, stroke\.peak\)/, 'the click, heard in the count-in, is left out');
  assert.match(SE.WORKLET_SOURCE, /registerProcessor\('uke-strokes', UkeStrokes\)/);
  assert.match(read('src/preload.js'), /strumEar: \{\n    WORKLET_SOURCE: require\('\.\/strum-ear'\)\.WORKLET_SOURCE,/);
  require('../tools/sync-practice').sync();
});

test('the worklet\'s own code runs: the tracker, as text, hears the same strokes', () => {
  const asked = pattern('D-DU-UDU', 120, 1);
  const samples = strums(asked, { length: 2.5 });
  const posted = [];
  const registered = {};
  const scope = {
    sampleRate: 48000, currentFrame: 0,
    AudioWorkletProcessor: class { constructor() { this.port = { postMessage: (m) => posted.push(m) }; } },
    registerProcessor: (name, cls) => { registered[name] = cls; }
  };
  // eslint-disable-next-line no-new-func
  new Function('scope', `with (scope) { ${SE.WORKLET_SOURCE} }`)(scope);   // the worklet's globals, read live
  const node = new registered['uke-strokes']();
  // the worklet sees 128 samples at a time, its clock (currentFrame) moving on
  for (let i = 0; i + 128 <= samples.length; i += 128) {
    scope.currentFrame = i;
    assert.strictEqual(node.process([[samples.subarray(i, i + 128)]]), true);
  }
  assert.strictEqual(posted.length, asked.length);
  posted.forEach((m, i) => assert.ok(Math.abs(m.time - asked[i].time) < 0.01));
});

test('5.5.0: version, release notes, handover, the guide', () => {
  const version = require('../package.json').version;
  const [maj, min] = version.split('.').map(Number);
  assert.ok(maj > 5 || (maj === 5 && min >= 5), version);   // 5.6.0 and later move on
  const lock = require('../package-lock.json');
  assert.strictEqual(lock.version, version);
  assert.strictEqual(lock.packages[''].version, version);
  const log = read('CHANGELOG.md');
  assert.match(log, /^## v5\.5\.0 · The strumming exercises hear your strum/m);
  assert.ok(log.indexOf('## v5.5.0 ·') < log.indexOf('## v5.4.0 ·'));
  assert.match(read('HANDOVER.md'), /^\| 5\.5\.0 \|/m);
  assert.match(read('HANDOVER.md'), new RegExp(`^\\*\\*Version:\\*\\* ${version.replace(/\./g, '\\.')}`, 'm'));
  assert.match(read('docs/user-guide.md'), /\*\*Hearing your strum\*\* \(every Strumming & rhythm exercise\)/);
  assert.match(read('src/practice-help.js'), /the app plays only the click and hears each stroke/);
});
