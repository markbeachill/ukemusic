// 5.4.0: Changes on the beat hears whether you're in time (feedback steps 1 to 3 of
// docs/explanation/my-practice-plan.md), one tick box for the microphone, and My Practice through Dropbox.
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\r\n/g, '\n');
function test(name, fn) {
  try { fn(); console.log(`✓ ${name}`); } catch (error) { console.error(`✗ ${name}`); throw error; }
}

const PP = require('../src/practice-progress');
const T = require('../src/training');
const CE = require('../src/chord-ear');
const near = (a, b, d = 1e-6) => Math.abs(a - b) < d;

test('a strum\'s start is found in the last stretch of sound, to the millisecond', () => {
  const rate = 48000;
  const s = new Float32Array(4096);
  for (let i = 0; i < s.length; i += 1) s[i] = (Math.random() - 0.5) * 0.002;   // the room
  const start = 2500;
  for (let i = start; i < s.length; i += 1) s[i] += 0.5 * Math.sin(i / 4) * Math.exp(-(i - start) / 9000);
  const back = CE.onsetBack(s, rate, 0.001);
  assert.ok(Math.abs(back - (s.length - start) / rate) <= 0.002, String(back));
});

test('timing: early, on time or late against the change, this device\'s delay taken off; the click is stray', () => {
  const o = { countIn: 4, tempo: 60, beats: 4, delay: 0.08, band: 0.06 };
  assert.strictEqual(T.strumTiming({ ...o, position: 2 }), null, 'the count-in');
  const on = T.strumTiming({ ...o, position: 4 + 4 + 0.08 + 0.03 });
  assert.strictEqual(on.slot, 1);
  assert.ok(near(on.error, 0.03));
  assert.strictEqual(on.verdict, 'on');
  assert.strictEqual(T.strumTiming({ ...o, position: 8.08 + 0.1 }).verdict, 'late');
  assert.strictEqual(T.strumTiming({ ...o, position: 8.08 - 0.1 }).verdict, 'early');
  assert.strictEqual(T.strumTiming({ ...o, position: 9.08 }).verdict, 'stray', 'beat 2: the click');
  assert.strictEqual(T.strumTiming({ ...o, position: 8.08 + 0.05, band: 0.025 }).verdict, 'late', 'a tighter band');
  // every beat: a change on each beat, slots counting beats
  assert.strictEqual(T.strumTiming({ ...o, beats: 1, position: 4 + 3 + 0.08 }).slot, 3);
});

test('the strum-along check: the delay is the strums\' middle; too few or all over the place is no answer', () => {
  const r = T.delayFromStrums([0.07, 0.08, 0.09, 0.075, 0.085, 0.4]);
  assert.ok(r && Math.abs(r.delay - 0.08) < 0.005, JSON.stringify(r));
  assert.strictEqual(T.delayFromStrums([0.08, 0.08, 0.08]), null, 'too few');
  assert.strictEqual(T.delayFromStrums([-0.2, 0, 0.15, 0.3, 0.45]), null, 'no agreement');
  assert.ok(T.delayFromStrums([0.24, 0.25, 0.26, 0.25, 0.25]).delay > 0.2, 'Bluetooth');
});

test('clean is heard: the chord due, in time, every string; an unplaced strum neither counts nor breaks a run', () => {
  assert.strictEqual(T.cleanStrum({ chord: 'C', due: 'C', verdict: 'on' }), true);
  assert.strictEqual(T.cleanStrum({ chord: 'F', due: 'C', verdict: 'on' }), false);
  assert.strictEqual(T.cleanStrum({ chord: 'C', due: 'C', verdict: 'late' }), false);
  assert.strictEqual(T.cleanStrum({ chord: 'C', due: 'C', verdict: 'on', strings: ['E string quiet'] }), false);
  assert.strictEqual(T.cleanStrum({ chord: null, due: 'C', verdict: 'on' }), null);
  let row = { count: 0 };
  for (const c of [true, true, null, true, true]) row = T.inRow(row.count, c, 5);
  assert.deepStrictEqual(row, { count: 4, done: false });
  assert.deepStrictEqual(T.inRow(4, true, 5), { count: 0, done: true });
  assert.deepStrictEqual(T.inRow(4, false, 5), { count: 0, done: false });
});

test('clean in a row moves the tempo up and partly back: 60, 64, 62, 66, 64, 68', () => {
  const tempos = [60];
  for (let move = 1; move <= 5; move += 1) tempos.push(T.tempoStep(tempos[tempos.length - 1], move));
  assert.deepStrictEqual(tempos, [60, 64, 62, 66, 64, 68]);
  assert.strictEqual(T.tempoStep(219, 1), 220);
  assert.match(T.timingAdvice([0.08, 0.07, 0.09, 0.06]), /late/);
  assert.match(T.timingAdvice([-0.08, -0.07, -0.09, -0.06]), /early/);
  assert.strictEqual(T.timingAdvice([0.01, -0.01, 0.02, 0]), null);
});

test('the screens: one microphone tick box, the timing check, the lane; desktop and web the same', () => {
  const markup = read('web/pr_markup.html');
  const js = read('web/pr_js.js');
  assert.match(markup, /<label class="pr-check pr-mic pr-listen-row" hidden[^>]*><input id="prListen" type="checkbox" checked> 🎤 Use the microphone/);
  assert.doesNotMatch(markup + js, /prListenToggle|Count by listening: /);
  for (const id of ['prDelayCheck', 'prDelayStart', 'prDelaySkip', 'prDelayRedo', 'prInRow', 'prBand']) assert.match(markup, new RegExp(`id="${id}"`));
  assert.match(js, /const DELAY_KEY = 'ukemusic\.micDelay';/, 'the delay is kept on the device, not in practice.json');
  // (5.5: and the strumming exercises: prNeedsTiming)
  assert.match(js, /prNeedsTiming\(\) && \$p\('prListen'\)\.checked && !prDelay\(\) && !pr\.delaySkipped\) \{ prDelayShow\(true\); return; \}/);
  assert.match(js, /const prNeedsTiming = \(\) => pr\.exId === 'change-beat' \|\| pr\.mode === 'strum';/);
  assert.match(js, /T\.strumTiming\(/);
  assert.match(js, /T\.tempoStep\(tempo, state\.moves\)/);
  assert.match(js, /class="pr-lane"/);
  assert.match(js, /CE\.onsetBack\(recent, ctx\.sampleRate, ear\.floor\)/);
  require('../tools/sync-practice').sync();
  assert.match(read('src/practice-help.js'), /'change-beat': 'With 🎤 Use the microphone ticked/);
});

test('practice through Dropbox: two copies merge, history from both, the routine as last changed; merging again changes nothing', () => {
  const a = PP.emptyProgress();
  PP.logSession(a, 'downs', { date: '2026-12-03', seconds: 120, time: '09:00' });
  PP.logScore(a, 'one-minute', { date: '2026-12-03', count: 20, label: 'C>F', time: '09:05' });
  a.myRoutine = [{ key: 'a', id: 'downs', on: true, minutes: 2 }];
  a.stamps = { myRoutine: '2026-12-03T09:00:00Z' };
  const b = PP.emptyProgress();
  PP.logSession(b, 'chord-change', { date: '2026-12-03', seconds: 60, time: '20:00' });
  PP.logClean(b, 'chord-change', { date: '2026-12-03', tempo: 80, context: 'C>F', time: '20:01' });
  b.myRoutine = [{ key: 'b', id: 'chord-change', on: true, minutes: 3 }];
  b.stamps = { myRoutine: '2026-12-03T20:00:00Z' };
  const m = PP.mergeProgress(a, b);
  assert.strictEqual(m.log.length, 4);
  assert.strictEqual(m.days['2026-12-03'], 180, 'both devices\' time that day');
  assert.strictEqual(m.exercises['one-minute'].scores[0].count, 20);
  assert.strictEqual(m.exercises['chord-change'].contexts['C>F'].best_tempo, 80);
  assert.strictEqual(m.myRoutine[0].id, 'chord-change', 'changed last');
  assert.deepStrictEqual(PP.mergeProgress(m, m), m);
  assert.deepStrictEqual(PP.mergeProgress(m, b).log, m.log);
  // a new device's first routine isn't a choice: it gives way
  const fresh = PP.emptyProgress();
  fresh.myRoutine = [{ key: 'x', id: 'island', on: true, minutes: 2 }];
  assert.strictEqual(PP.mergeProgress(fresh, m).myRoutine[0].id, 'chord-change');
  assert.strictEqual(PP.stampChanges({ ...fresh, myRoutine: undefined }, fresh, 'now').stamps.myRoutine, undefined);
  assert.strictEqual(PP.stampChanges(fresh, { ...fresh, myRoutine: [] }, 'now').stamps.myRoutine, 'now');
});

test('the desktop: saving merges what another computer put in the folder meanwhile, and Dropbox\'s conflicted copies', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'uke-540-'));
  let mine = PP.readProgress(dir);
  PP.logSession(mine, 'downs', { date: '2026-12-03', seconds: 100, time: '09:00' });
  mine = PP.writeProgress(dir, mine);
  // Dropbox brings the other computer's copy
  const theirs = JSON.parse(fs.readFileSync(path.join(dir, PP.FILE), 'utf8'));
  PP.logSession(theirs, 'island', { date: '2026-12-03', seconds: 50, time: '10:00' });
  fs.writeFileSync(path.join(dir, PP.FILE), JSON.stringify(theirs));
  PP.logSession(mine, 'downs', { date: '2026-12-03', seconds: 30, time: '11:00' });
  const saved = PP.writeProgress(dir, mine);
  assert.deepStrictEqual(saved.log.map((x) => x.time), ['09:00', '10:00', '11:00']);
  assert.strictEqual(saved.days['2026-12-03'], 180);
  const other = PP.emptyProgress();
  PP.logSession(other, 'stretch', { date: '2026-12-02', seconds: 40, time: '08:00' });
  fs.writeFileSync(path.join(dir, "practice (Mark's PC's conflicted copy 2026-12-03).json"), JSON.stringify(other));
  assert.ok(PP.readProgress(dir).log.some((x) => x.id === 'stretch'));
  fs.rmSync(dir, { recursive: true, force: true });
});

test('the web player\'s Dropbox sync carries practice.json, merged both ways', () => {
  const app = read('web/app.html');
  assert.match(app, /await attempt\('My Practice', async \(\) => \{ await syncPractice\(listing\); \}\);/);
  assert.match(app, /const file = CS\.joinPath\(cloudConf\.root, 'practice\.json'\);/);
  assert.match(app, /PPX\.merge\(mine, theirs\)/);
  assert.match(read('src/preload.js'), /merge: \(mine, theirs\) => practiceProgress\.mergeProgress\(mine, theirs\)/);
  assert.match(read('docs/user-guide-phone.md'), /keeps your songs, set lists and My Practice/);
});

test('5.4.0: version, release notes and handover', () => {
  const version = require('../package.json').version;
  const [maj, min] = version.split('.').map(Number);
  assert.ok(maj > 5 || (maj === 5 && min >= 4), version);   // 5.5.0 and later move on
  const lock = require('../package-lock.json');
  assert.strictEqual(lock.version, version);
  assert.strictEqual(lock.packages[''].version, version);
  const log = read('CHANGELOG.md');
  assert.match(log, /^## v5\.4\.0 · Changes on the beat hears whether you're in time/m);
  assert.ok(log.indexOf('## v5.4.0 ·') < log.indexOf('## v5.3.0 ·'));
  assert.match(read('HANDOVER.md'), /^\| 5\.4\.0 \|/m);
  assert.match(read('HANDOVER.md'), new RegExp(`^\\*\\*Version:\\*\\* ${version.replace(/\./g, '\\.')}`, 'm'));
});
