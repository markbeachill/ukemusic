// 5.3.0: My Practice: your own routine (one list you tick), the songs you're working on, your
// history (a log of sessions), suggestions you choose; a song's Practise opens it on the song's plan;
// and a new exercise, Changes on the beat.
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\r\n/g, '\n');
function test(name, fn) {
  try { fn(); console.log(`✓ ${name}`); } catch (error) { console.error(`✗ ${name}`); throw error; }
}

const PP = require('../src/practice-progress');
const PLN = require('../src/practice-plan');
const PL = require('../src/practice-catalog');
const T = require('../src/training');
const SP = require('../src/song-practice');
const TODAY = '2026-12-03';

test('the first routine: what Today\'s practice would have been, ticked, then your own old routines, unticked', () => {
  const fresh = PP.emptyProgress();
  const first = PLN.startingRoutine(fresh, TODAY);
  assert.ok(first.length >= 2 && first.every((it) => it.on && it.key && PL.exercise(it.id)));
  assert.deepStrictEqual(first.map((it) => it.id), PLN.suggest(fresh, TODAY).steps.map((s) => s.id));
  // the two routines the app came with are left out; one you made comes in, each step once, unticked
  const mine = { ...fresh, routines: [...fresh.routines, { name: 'Mine', steps: [{ id: 'island', minutes: 4 }, { id: 'island', minutes: 4 }, { id: 'blues', minutes: 3, settings: { prBluesKey: 'A' } }] }] };
  const items = PLN.startingRoutine(mine, TODAY);
  const extra = items.slice(first.length);
  assert.deepStrictEqual(extra.map((it) => [it.id, it.on, it.minutes]), [['island', false, 4], ['blues', false, 3]]);
  assert.deepStrictEqual(extra[1].settings, { prBluesKey: 'A' });
  assert.strictEqual(new Set(items.map((it) => it.key)).size, items.length, 'every item its own key');
});

test('the run: the ticked items in order; done today left out to carry on; a song brings its ticked steps', () => {
  const data = PP.emptyProgress();
  data.songPlans = [{ title: 'Danny Boy', routine: { name: 'Practise Danny Boy', steps: [{ id: 'shape-drill', minutes: 1, label: 'Shapes' }, { id: 'one-minute', minutes: 1, label: 'Hard change: G7 → C' }, { id: 'change-beat', minutes: 2, label: 'Hard change: C → F' }] }, off: ['Hard change: G7 → C'] }];
  const items = [
    { key: 'a', id: 'spider-1234', minutes: 2, on: true },
    { key: 'b', id: 'island', minutes: 3, on: false },
    { key: 's', song: 'Danny Boy', on: true },
    { key: 'c', id: 'one-minute', minutes: 1, on: true, settings: { prFromRoot: 'Am' } }
  ];
  const run = PLN.runSteps(data, items, { today: TODAY });
  assert.deepStrictEqual(run.steps.map((s) => s.label || s.id), ['spider-1234', 'Shapes', 'Hard change: C → F', 'one-minute']);
  assert.strictEqual(run.minutes, 2 + 1 + 2 + 1);
  assert.deepStrictEqual(run.steps.map((s) => [s.item, Boolean(s.last)]), [['a', true], ['s', false], ['s', true], ['c', true]]);
  assert.strictEqual(run.steps[1].songTitle, 'Danny Boy');
  assert.deepStrictEqual(run.steps[3].settings, { prFromRoot: 'Am' });
  PP.markDone(data, 'a', { date: TODAY, time: '09:12' });
  assert.deepStrictEqual(PLN.runSteps(data, items, { today: TODAY, skipDone: true }).steps.map((s) => s.item), ['s', 's', 'c']);
  assert.deepStrictEqual(PP.doneToday(data, TODAY), { a: '09:12' });
  assert.deepStrictEqual(PP.doneToday(data, '2026-12-04'), {}, 'a new day starts empty');
  PP.markDone(data, 'c', { date: '2026-12-04', time: '08:00' });
  assert.deepStrictEqual(data.doneToday, { date: '2026-12-04', items: { c: '08:00' } });
  assert.strictEqual(PLN.itemMinutes(data, items[2]), 3, 'a song item: its ticked steps');
  assert.strictEqual(PLN.songPlanOf(data, 'Danny Boy', { all: true }).steps.length, 3);
});

test('suggestions: your slowest change, the next step, a song; Not now hides one for a week', () => {
  const data = PP.emptyProgress();
  data.myRoutine = PLN.startingRoutine(data, TODAY);
  PP.logScore(data, 'one-minute', { date: '2026-12-01', count: 22, label: 'Am>F' });
  PP.logScore(data, 'one-minute', { date: '2026-12-02', count: 38, label: 'C>F' });
  data.songPlans = [{ title: 'Amazing Grace', routine: { name: 'n', steps: [{ id: 'shape-drill', minutes: 2 }] } }];
  let list = PLN.suggestions(data, TODAY, { max: 5 });
  const slow = list.find((s) => s.kind === 'change');
  assert.match(slow.text, /Am → F is your slowest change \(best 22 in a minute\)/);
  assert.deepStrictEqual([slow.add.id, slow.add.settings.prFromRoot, slow.add.settings.prToRoot], ['change-beat', 'A', 'F']);
  assert.strictEqual(slow.add.settings.prFromType, 'm');
  assert.ok(list.some((s) => s.kind === 'song' && s.add.song === 'Amazing Grace'));
  assert.strictEqual(PLN.suggestions(data, TODAY).length, 2, 'two at a time');
  data.dismissed = { [slow.key]: '2026-12-01' };
  list = PLN.suggestions(data, TODAY, { max: 5 });
  assert.ok(!list.some((s) => s.key === slow.key), 'not for a week');
  assert.ok(PLN.suggestions(data, '2026-12-09', { max: 5 }).some((s) => s.key === slow.key), 'back after a week');
  // in the run already: not suggested
  data.dismissed = {};
  data.myRoutine.push({ key: 'x', id: 'change-beat', on: true, minutes: 3, settings: slow.add.settings });
  assert.ok(!PLN.suggestions(data, TODAY, { max: 5 }).some((s) => s.kind === 'change'));
});

test('history: every session logged, by day, and a trend of the best each day', () => {
  const data = PP.emptyProgress();
  PP.logSession(data, 'spider-1234', { date: '2026-12-02', time: '09:00', seconds: 125, tempo: 70 });
  PP.logSession(data, 'spider-1234', { date: '2026-12-02', time: '18:00', seconds: 60, tempo: 75 });
  PP.logClean(data, 'island', { date: '2026-12-02', time: '18:10', tempo: 85 });
  PP.logScore(data, 'one-minute', { date: '2026-12-03', time: '09:15', count: 30, label: 'C>F' });
  PP.logScore(data, 'one-minute', { date: '2026-12-02', time: '09:15', count: 24, label: 'C>F' });
  PP.logSession(data, 'change-beat', { date: '2026-12-03', time: '09:20', seconds: 90, tempo: 60, song: 'Danny Boy' });
  assert.strictEqual(data.log.length, 6);
  assert.deepStrictEqual(data.log[0], { date: '2026-12-02', time: '09:00', id: 'spider-1234', seconds: 125, tempo: 70 });
  const days = PLN.historyDays(data);
  assert.deepStrictEqual(days.map((d) => d.date), ['2026-12-03', '2026-12-02']);
  const spider = days[1].lines.find((l) => l.id === 'spider-1234');
  assert.deepStrictEqual([spider.seconds, spider.tempo], [185, 75]);
  assert.deepStrictEqual(days[1].lines.find((l) => l.id === 'island'), { id: 'island', seconds: 0, tempo: 85, score: null, label: '', clean: 1, song: '', time: '18:10' });
  assert.strictEqual(days[0].lines.find((l) => l.id === 'change-beat').song, 'Danny Boy');
  assert.deepStrictEqual(PLN.trend(data, 'one-minute', { label: 'C>F' }).map((p) => [p.date, p.value]), [['2026-12-02', 24], ['2026-12-03', 30]]);
  assert.deepStrictEqual(PLN.trend(data, 'spider-1234').map((p) => p.value), [75]);
  // kept through a save and a load; only the last 3000
  const again = PP.normalise(JSON.parse(JSON.stringify({ ...data, myRoutine: [{ id: 'island', minutes: 99 }, { song: 'Danny Boy', on: false }, { nonsense: true }] })));
  assert.strictEqual(again.log.length, 6);
  assert.deepStrictEqual(again.myRoutine.map((it) => [it.id || it.song, it.on, it.minutes]), [['island', true, 30], ['Danny Boy', false, undefined]]);
  const big = PP.emptyProgress();
  for (let i = 0; i < PP.LOG_MAX + 10; i += 1) PP.logEntry(big, { date: TODAY, id: 'downs', seconds: 1 });
  assert.strictEqual(big.log.length, PP.LOG_MAX);
  assert.ok(!('myRoutine' in PP.normalise(PP.emptyProgress())), 'no list until the app makes the first one');
});

test('Changes on the beat: one strum a change, every bar, 2 beats or every beat; no click on 1', () => {
  const e = PL.exercise('change-beat');
  assert.deepStrictEqual([e.cat, e.mode, e.title, e.set.prChangeStrum, e.set.prEvery, e.set.prClickOne], ['chords', 'change', 'Changes on the beat', 'D', 'bar', false]);
  assert.strictEqual(PL.exerciseFor(e, 'baritone').set.prFromRoot, 'G', 'baritone and guitar start with G to C');
  assert.strictEqual(PL.EXERCISES.length, 43);
  const schedule = { tempo: 60, countInDuration: 4, beatsPerBar: 4, bars: [{ time: 4, duration: 4, beats: 4 }, { time: 8, duration: 4, beats: 4 }], events: [{ time: 4, kind: 'strum' }] };
  schedule.bars.unshift({ time: 0, duration: 4, beats: 4 });
  const clicks = T.addClicks(schedule).filter((x) => x.kind === 'click');
  const kept = T.dropDownbeatClicks({ ...schedule, events: T.addClicks(schedule) }).filter((x) => x.kind === 'click');
  assert.strictEqual(clicks.length - kept.length, 2, 'beat 1 of each bar after the count-in');
  assert.ok(kept.some((x) => x.time === 0 && x.accent), 'the count-in keeps its 1');
  // which chord is due at a moment: every bar from C, alternating
  const due = (position, beats = 4, offset = 0) => T.expectedChange({ position, countIn: 4, tempo: 60, beats, from: 'C', to: 'F', offset });
  assert.strictEqual(due(1), null, 'the count-in');
  assert.deepStrictEqual([due(4.05).chord, due(7.9).chord, due(8.1).chord, due(12).chord], ['C', 'F', 'F', 'C']);
  assert.deepStrictEqual([due(6, 2).chord, due(5, 1).chord], ['F', 'F']);
  assert.strictEqual(due(4, 4, 1).chord, 'F', 'started from bar 2');
  // a song plan's "to a beat" is Changes on the beat
  const plan = SP.songPlan({ title: 'T', ir: [], changes: [{ from: 'C', to: 'F' }], planText: '2 min  Change C to F to a beat' });
  assert.deepStrictEqual(plan.steps.map((s) => s.id), ['change-beat']);
});

test('the screens: My Practice in both apps; the old preview dialog and Routines category gone', () => {
  const markup = read('web/pr_markup.html');
  const js = read('web/pr_js.js');
  for (const id of ['prMine', 'prRoutineList', 'prPlayRoutine', 'prAddExercise', 'prAddSong', 'prSuggestions', 'prSongPlanCards', 'prWeek', 'prTrend', 'prHistoryDays', 'prRunDone', 'prTabRoutine', 'prTabSongs', 'prTabHistory', 'prClickOne', 'prBeatHeard']) assert.ok(markup.includes(`id="${id}"`), id);
  assert.match(markup, /<option value="beat">every beat<\/option>/);
  assert.ok(!/prPlanPreview|prTodayCard|prRoutines"/.test(markup));
  assert.ok(!/Free Practice/.test(markup + js), 'it\'s My Practice');
  assert.match(js, /PLN\.runSteps\(pr\.progress, items, \{ today, skipDone: true \}\)/);
  assert.match(js, /if \(prSessionSeconds\(\) >= 20\) prStepDone\(r, r\.routine\.steps\[r\.step\]\);/);
  assert.match(js, /PLN\.COLOURS|prColour/);
  assert.match(js, /\.filter\(\(c\) => c\.id !== 'routine'\)/);
  assert.match(js, /T\.dropDownbeatClicks\(schedule\)/);
  assert.match(js, /back\.addEventListener\('click', (closePractice|\(\) => \{ const song = r\.routine\.song; closePractice\(\);)/);   // 5.8: the song, by the app
  assert.match(read('web/pr_css.css'), /\.pr-mine\[data-tab="routine"\] \.pr-mine-panel:not\(\[data-panel="routine"\]\)/);
  require('../tools/sync-practice').sync();   // the desktop copy matches
  assert.match(read('src/preload.js'), /dropDownbeatClicks: \(schedule\) => training\.dropDownbeatClicks\(schedule\)/);
  assert.match(read('src/preload.js'), /markDone: \(data, key, o\) => practiceProgress\.markDone\(data, key, o\)/);
  // Both song practice and the desktop's right-click open the exercise
  const desktop = read('index.html');
  assert.ok(js.includes("['change-beat', 'To a beat']"));
  assert.match(desktop, /contextRuns\.set\('practise-beat', \(\) => practiseChange\('change-beat'/);
  assert.match(desktop, /aria-label="My Practice"/);
  assert.ok(!/>Free Practice</.test(desktop + read('web/app.html')), 'no button or heading says Free Practice');
});

test('the docs say how it works, and the plan is kept', () => {
  assert.match(read('docs/user-guide.md'), /\*\*My routine\*\* is your own list/);
  assert.match(read('docs/user-guide-phone.md'), /(Three|Four) tabs: \*\*(Routine|Today)\*\*/);   // 5.6: four
  assert.ok(fs.existsSync(path.join(ROOT, 'docs', 'explanation', 'my-practice-plan.md')));
  assert.match(read('CHANGELOG.md'), /^## v5\.3\.0 · My Practice/m);
});
