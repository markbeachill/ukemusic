// What My Practice's home screen shows above the catalogue (4.87): the beginner's path, a
// suggested session for today, the last seven days, and a line of progress for each card.
// Pure functions over the catalogue and practice.json (unit tested); nothing is saved here.
const { EXERCISES, DEFAULT_ROUTINES, exercise } = require('./practice-catalog');

/** A colour for each category: its cards, its pictures and its exercise screen. Buttons stay the app's own colour. */
const COLOURS = {
  warmup: '#b45309', chords: '#4f46e5', rhythm: '#0e7490', picking: '#7c3aed', melody: '#be185d', noodle: '#15803d', routine: '#475569'
};

/** Getting started: a suggested order, one new thing at a time (nothing is locked). `why` is what the step is for. */
const PATH = [
  { id: 'downs', name: 'Your first strum', why: 'Steady down-strums on one chord, then four.' },
  { id: 'chord-change', name: 'Your first change', why: 'Two chords, back and forth, without stopping.' },
  { id: 'down-up', name: 'Add the up-strum', why: 'Down on the beat, up in between.' },
  { id: 'shape-drill', name: 'Four chords', why: 'C, Am, F and G: enough for hundreds of songs.' },
  { id: 'island', name: 'The island strum', why: 'The strum most ukulele songs use.' },
  { id: 'spider-1234', name: 'Wake up the fingers', why: 'One finger for each fret, string by string.' },
  { id: 'one-minute', name: 'Count your changes', why: 'How many clean changes in a minute? Beat it tomorrow.' },
  { id: 'single-string', name: 'Pick single notes', why: 'One string at a time, two fingers taking turns.' },
  { id: 'c-major', name: 'Your first scale', why: 'Eight notes: where tunes come from.' },
  { id: 'noodle-three', name: 'Make something up', why: 'Three notes over a backing: your own tune.' }
];

/** Has this exercise been done properly? The app can't hear, so: a clean mark, a score, or a minute of it. */
function done(progress, id) {
  const p = progress?.exercises?.[id];
  if (!p) return false;
  const mode = exercise(id)?.mode;
  if (mode === 'oneminute') return (p.scores || []).length > 0;
  if (mode === 'noodle' || mode === 'metronome') return (p.seconds || 0) >= 60;
  return (p.clean || 0) > 0;
}

/** The path with each step's state: 'done', 'next' (the one to do now) or 'later' */
function pathState(progress) {
  let next = false;
  return PATH.map((step, index) => {
    const e = exercise(step.id);
    const isDone = done(progress, step.id);
    const state = isDone ? 'done' : (next ? 'later' : 'next');
    if (!isDone) next = true;
    return { ...step, number: index + 1, title: e.title, cat: e.cat, state };
  });
}

const daysBetween = (a, b) => Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / 86400000);

/**
 * A short session for today: three exercises, about eight minutes.
 * While the path isn't finished: the last step done (to keep it), then the next two.
 * After that: a warm-up, something for chords or rhythm, something for picking, melody or noodling,
 * each the one you've left longest (never tried first). The same all day; different tomorrow.
 */
function suggest(progress, today) {
  const path = pathState(progress);
  const todo = path.filter((s) => s.state !== 'done');
  let steps;
  let name;
  let reason;
  if (todo.length) {
    const lastDone = [...path].reverse().find((s) => s.state === 'done');
    steps = [
      ...(lastDone ? [{ id: lastDone.id, minutes: 2 }] : []),
      { id: todo[0].id, minutes: 3 },
      ...(todo[1] ? [{ id: todo[1].id, minutes: lastDone ? 2 : 3 }] : [])
    ];
    name = 'Today’s practice';
    reason = `Getting started: ${path.length - todo.length} of ${path.length} done. Next: ${todo[0].name.toLowerCase()}.`;
  } else {
    const day = Math.abs(daysBetween('2026-01-01', today));
    const pick = (cats, offset) => {
      const pool = EXERCISES.filter((e) => cats.includes(e.cat) && e.mode !== 'metronome');
      const age = (e) => {
        const last = progress?.exercises?.[e.id]?.last_date;
        return last ? daysBetween(last, today) : 9999;
      };
      const oldest = Math.max(...pool.map(age));
      const longest = pool.filter((e) => age(e) === oldest);
      return longest[(day + offset) % longest.length];
    };
    steps = [
      { id: pick(['warmup'], 0).id, minutes: 2 },
      { id: pick(['chords', 'rhythm'], 1).id, minutes: 3 },
      { id: pick(['picking', 'melody', 'noodle'], 2).id, minutes: 3 }
    ];
    name = 'Today’s practice';
    reason = 'A warm-up, something for the chords and rhythm, and something for the tune: the ones you’ve left longest.';
  }
  return {
    name,
    reason,
    minutes: steps.reduce((sum, s) => sum + s.minutes, 0),
    steps: steps.map((s) => ({ ...s, title: exercise(s.id).title, cat: exercise(s.id).cat, today: progress?.exercises?.[s.id]?.last_date === today }))
  };
}

/** The last seven days, oldest first: { key, letter, seconds, today } */
function week(progress, today) {
  const out = [];
  for (let back = 6; back >= 0; back -= 1) {
    const d = new Date(`${today}T12:00:00Z`);
    d.setUTCDate(d.getUTCDate() - back);
    const key = d.toISOString().slice(0, 10);
    out.push({ key, letter: 'SMTWTFS'[d.getUTCDay()], seconds: progress?.days?.[key] || 0, today: back === 0 });
  }
  return out;
}

/** For a card: 'new', 'tried' or 'clean', and how many of the catalogue have been tried */
function cardState(progress, id) {
  const p = progress?.exercises?.[id];
  if (!p || !(p.seconds || p.clean || (p.scores || []).length)) return 'new';
  return done(progress, id) ? 'clean' : 'tried';
}
function tried(progress) {
  return EXERCISES.filter((e) => cardState(progress, e.id) !== 'new').length;
}

// ── 5.3: My Practice ──
// One routine list that you build (myRoutine in practice.json): each item an exercise with its
// settings and minutes, or a song's plan; a tick (on) puts it in the run, and the ticked ones
// play one after another, top to bottom. "Done today" is kept apart from the tick. The app
// suggests; you choose. History comes from the log of sessions (src/practice-progress.js).

const sameSettings = (a, b) => JSON.stringify(a || {}) === JSON.stringify(b || {});
let keyCount = 0;
/** A new item's key: the exercise and a short random part, so two of the same exercise stay apart */
function newKey(id) {
  keyCount += 1;
  return `${id}:${Date.now().toString(36).slice(-4)}${keyCount.toString(36)}${Math.random().toString(36).slice(2, 5)}`;
}

/**
 * The first My routine, for someone who hasn't got one yet: what Today's practice would have
 * given (the Getting started steps while on the path, else a warm-up, chords or rhythm, and a
 * tune), ticked; then the steps of the routines kept before 5.3, unticked, each once, so nothing
 * made there is lost (the two the app came with are left out unless you changed them).
 */
function startingRoutine(progress, today) {
  const items = suggest(progress, today).steps.map((st) => ({ key: newKey(st.id), id: st.id, minutes: st.id === 'one-minute' ? 1 : st.minutes, on: true }));
  for (const r of (progress && progress.routines) || []) {
    if (DEFAULT_ROUTINES.some((d) => d.name === r.name && sameSettings(d.steps, r.steps))) continue;   // the app's own, unchanged
    for (const st of r.steps || []) {
      if (!exercise(st.id)) continue;
      if (items.some((it) => it.id === st.id && sameSettings(it.settings, st.settings))) continue;
      items.push({ key: newKey(st.id), id: st.id, minutes: st.minutes || 2, on: false, ...(st.settings ? { settings: st.settings } : {}) });
    }
  }
  return items;
}

/** A step of a song's plan, by name: its label (the change, the strum…), else the exercise and its place */
const stepKey = (st, i) => st.label || `${st.id}#${i}`;
/**
 * A song's plan as kept (progress.songPlans), by title, with only the steps you've ticked (an entry's
 * `off` lists the ones you haven't); null when it's gone
 */
function songPlanOf(progress, title, { all = false } = {}) {
  const p = ((progress && progress.songPlans) || []).find((x) => x.title === title);
  if (!p) return null;
  if (all || !Array.isArray(p.off) || !p.off.length) return p.routine;
  return { ...p.routine, steps: p.routine.steps.filter((st, i) => !p.off.includes(stepKey(st, i))) };
}
const planMinutes = (plan) => (plan && plan.steps ? plan.steps.reduce((n, st) => n + (Number(st.minutes) || 2), 0) : 0);

/** How long an item takes, in minutes */
function itemMinutes(progress, item) {
  if (item.song) return planMinutes(songPlanOf(progress, item.song));
  return Number(item.minutes) || 2;
}

/**
 * The run: the ticked items in order, each as routine steps (a song's item brings its plan's
 * steps, marked with the item's key). `skipDone`: leave out what's done today (carry on).
 * -> { steps: [{ id, minutes, settings?, label?, ..., item }], minutes }
 */
function runSteps(progress, items, { today = '', skipDone = false } = {}) {
  const done = progress && progress.doneToday && progress.doneToday.date === today ? progress.doneToday.items || {} : {};
  const steps = [];
  for (const item of items || []) {
    if (!item.on) continue;
    if (skipDone && done[item.key]) continue;
    if (item.song) {
      const plan = songPlanOf(progress, item.song);
      if (!plan) continue;
      plan.steps.forEach((st, i) => steps.push({ ...st, item: item.key, songTitle: item.song, last: i === plan.steps.length - 1 }));
    } else if (exercise(item.id)) {
      steps.push({ id: item.id, minutes: item.minutes, ...(item.settings ? { settings: item.settings } : {}), item: item.key, last: true });
    }
  }
  return { steps, minutes: steps.reduce((n, st) => n + (Number(st.minutes) || 2), 0) };
}

const DAY = 86400000;
const dayDiff = (a, b) => Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / DAY);

/**
 * Suggestions for My routine, at most `max`, each with its reason; you add it or wave it away
 * ("Not now" hides it for a week: progress.dismissed[key] = date).
 * -> [{ key, kind, text, add: item to add | null, tick: key of an item to tick | null }]
 */
function suggestions(progress, today, { max = 2 } = {}) {
  const items = (progress && progress.myRoutine) || [];
  const dismissed = (progress && progress.dismissed) || {};
  const hidden = (key) => dismissed[key] && dayDiff(dismissed[key], today) < 7;
  const out = [];
  const push = (s) => { if (!hidden(s.key) && !out.some((x) => x.key === s.key)) out.push(s); };
  // 1. your slowest change (the best one-minute score of each pair; the lowest best, under 30)
  const scores = (progress && progress.exercises && progress.exercises['one-minute'] && progress.exercises['one-minute'].scores) || [];
  const best = new Map();
  for (const sc of scores) if (sc.label && !/\(/.test(sc.label)) best.set(sc.label, Math.max(best.get(sc.label) || 0, sc.count));
  const slow = [...best].filter(([, n]) => n < 30).sort((a, b) => a[1] - b[1])[0];
  if (slow) {
    const [from, to] = slow[0].split('>');
    const split = (c) => { const m = String(c).match(/^([A-G][#b]?)(.*)$/); return m ? [m[1], m[2]] : [c, '']; };
    const [fr, ft] = split(from); const [tr, tt] = split(to);
    const settings = { prFromRoot: fr, prFromType: ft, prToRoot: tr, prToType: tt };
    const has = items.some((it) => ['one-minute', 'change-beat'].includes(it.id) && it.settings && it.settings.prFromRoot === fr && it.settings.prFromType === ft && it.settings.prToRoot === tr && it.settings.prToType === tt && it.on);
    if (!has) push({ key: `slow:${slow[0]}`, kind: 'change', text: `${from} → ${to} is your slowest change (best ${slow[1]} in a minute). Add Changes on the beat for it?`, add: { id: 'change-beat', minutes: 3, settings: { ...settings, prTempo: '60' }, on: true }, tick: null });
  }
  // 2. the next Getting started step, while you're on the path
  const next = pathState(progress).find((st) => st.state === 'next');
  if (next && !items.some((it) => it.id === next.id && it.on)) {
    const there = items.find((it) => it.id === next.id);
    push({ key: `path:${next.id}`, kind: 'path', text: `Getting started, next: ${next.name.toLowerCase()} (${exercise(next.id).title}). ${next.why}`, add: there ? null : { id: next.id, minutes: next.id === 'one-minute' ? 1 : 3, on: true }, tick: there ? there.key : null });
  }
  // 3. a song you're working on that isn't in the run
  const plans = (progress && progress.songPlans) || [];
  const song = plans.find((p) => !items.some((it) => it.song === p.title && it.on));
  if (song) {
    const there = items.find((it) => it.song === song.title);
    push({ key: `song:${song.title}`, kind: 'song', text: `Add ${song.title} to your routine? Its plan is ${song.routine.steps.length} steps, about ${planMinutes(song.routine)} minutes.`, add: there ? null : { song: song.title, on: true }, tick: there ? there.key : null });
  }
  // 4. something in the list you haven't played for a fortnight
  const age = (id) => { const last = progress && progress.exercises && progress.exercises[id] && progress.exercises[id].last_date; return last ? dayDiff(last, today) : null; };
  const stale = items.filter((it) => it.id && !it.on && age(it.id) !== null && age(it.id) >= 14).sort((a, b) => age(b.id) - age(a.id))[0];
  if (stale) push({ key: `stale:${stale.key}`, kind: 'stale', text: `You haven't played ${exercise(stale.id).title} for ${age(stale.id)} days. Tick it for today?`, add: null, tick: stale.key });
  return out.slice(0, max);
}

/** The history by day, newest first: [{ date, seconds, lines: [{ id, seconds, tempo, score, label, clean, song }] }] */
function historyDays(progress, { days = 30 } = {}) {
  const byDay = new Map();
  for (const e of (progress && progress.log) || []) {
    if (!byDay.has(e.date)) byDay.set(e.date, new Map());
    const day = byDay.get(e.date);
    const k = `${e.song || ''}|${e.id}|${e.label || ''}`;
    const line = day.get(k) || { id: e.id, seconds: 0, tempo: null, score: null, label: e.label || '', clean: 0, song: e.song || '', time: e.time || '' };
    if (e.seconds) line.seconds += e.seconds;
    if (e.tempo) line.tempo = Math.max(line.tempo || 0, e.tempo);
    if (typeof e.score === 'number') line.score = Math.max(line.score ?? 0, e.score);
    if (e.clean) { line.clean += 1; line.tempo = Math.max(line.tempo || 0, e.clean); }
    day.set(k, line);
  }
  return [...byDay].sort((a, b) => (a[0] < b[0] ? 1 : -1)).slice(0, days).map(([date, lines]) => {
    const list = [...lines.values()].sort((a, b) => (a.time < b.time ? -1 : 1));
    return { date, seconds: list.reduce((n, l) => n + l.seconds, 0), lines: list };
  });
}

/**
 * An exercise's trend: its best result on each day it was played, oldest first (the last `count`).
 * A one-minute pair (label 'C>F') is its own line. -> [{ date, value, kind: 'score' | 'tempo' }]
 */
function trend(progress, id, { label = null, count = 20 } = {}) {
  const byDay = new Map();
  for (const e of (progress && progress.log) || []) {
    if (e.id !== id || (label !== null && (e.label || '') !== label)) continue;
    const value = typeof e.score === 'number' ? e.score : (e.clean || e.tempo || null);
    if (value === null) continue;
    const kind = typeof e.score === 'number' ? 'score' : 'tempo';
    const was = byDay.get(e.date);
    if (!was || value > was.value) byDay.set(e.date, { date: e.date, value, kind });
  }
  return [...byDay.values()].sort((a, b) => (a.date < b.date ? -1 : 1)).slice(-count);
}

module.exports = { COLOURS, PATH, done, pathState, suggest, week, cardState, tried, newKey, startingRoutine, stepKey, songPlanOf, planMinutes, itemMinutes, runSteps, suggestions, historyDays, trend };
