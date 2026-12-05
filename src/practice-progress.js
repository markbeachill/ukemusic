// Practice progress, kept in practice.json in the songs folder: time practised per exercise
// and per day, last and best tempo, "that was clean" marks, one-minute-change scores, and
// your routines. The app can't hear you, so "clean" is your own say-so.
// 5.3: My Practice: one routine list (myRoutine: items you tick to play), what's done today, a
// log of every session (the history), and suggestions you've waved away (dismissed).
// Pure functions (unit tested) plus read/write for the file.

const fs = require('fs');
const path = require('path');
const { DEFAULT_ROUTINES } = require('./practice-catalog');

const FILE = 'practice.json';

function emptyProgress() {
  return { version: 2, exercises: {}, days: {}, recent: [], preferences: {}, routines: JSON.parse(JSON.stringify(DEFAULT_ROUTINES)) };
}

function normalise(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('Invalid practice backup');
  const object = (x) => x && typeof x === 'object' && !Array.isArray(x);
  if (!object(data.exercises) || !object(data.days) || !Array.isArray(data.routines)) throw new Error('Invalid practice backup');
  return { ...emptyProgress(), ...data, version: 2,
    recent: [...new Set((Array.isArray(data.recent) ? data.recent : []).filter((x) => typeof x === 'string'))].slice(0, 3),
    preferences: object(data.preferences) ? data.preferences : {},
    // 4.99.6: Practise a song: the last six songs' plans (src/song-practice.js)
    // (5.3: Songs I'm working on: twelve; an entry's `off` lists the steps you've unticked)
    songPlans: (Array.isArray(data.songPlans) ? data.songPlans : []).filter((p) => p && typeof p.title === 'string' && p.routine && Array.isArray(p.routine.steps)).slice(0, SONG_PLANS),
    // 5.3: My Practice (src/practice-plan.js makes the first list when there isn't one)
    ...(Array.isArray(data.myRoutine) ? { myRoutine: data.myRoutine.map(cleanItem).filter(Boolean).slice(0, 40) } : {}),
    log: (Array.isArray(data.log) ? data.log : []).filter((x) => object(x) && typeof x.id === 'string' && /^\d{4}-\d\d-\d\d$/.test(x.date || '')).slice(-LOG_MAX),
    doneToday: object(data.doneToday) && typeof data.doneToday.date === 'string' && object(data.doneToday.items) ? data.doneToday : { date: '', items: {} },
    dismissed: object(data.dismissed) ? data.dismissed : {},
    routines: data.routines.filter((r) => r && typeof r.name === 'string' && Array.isArray(r.steps)).map((r) => ({ name: r.name, steps: r.steps.filter((s) => s && typeof s.id === 'string').map((s) => ({ id: s.id, minutes: s.id === 'one-minute' ? 1 : Math.max(1, Math.min(30, Number(s.minutes) || 1)), ...(object(s.settings) ? { settings: s.settings } : {}) })) })) };
}

const LOG_MAX = 3000;
const SONG_PLANS = 12;
const isObject = (x) => x && typeof x === 'object' && !Array.isArray(x);
/** 5.3: one item of My routine: an exercise ({ id, minutes, settings }) or a song's plan ({ song: title }); on = in the run */
function cleanItem(item) {
  if (!isObject(item)) return null;
  const key = typeof item.key === 'string' && item.key ? item.key : null;
  const on = item.on !== false;
  if (typeof item.song === 'string' && item.song) return { key: key || `song:${item.song}`, song: item.song, on };
  if (typeof item.id !== 'string' || !item.id) return null;
  return { key: key || `${item.id}:${Math.random().toString(36).slice(2, 8)}`, id: item.id, on,
    minutes: item.id === 'one-minute' ? 1 : Math.max(1, Math.min(30, Number(item.minutes) || 2)),
    ...(isObject(item.settings) ? { settings: item.settings } : {}) };
}

/** 5.3: one line of the history: { date, time, id, seconds?, tempo?, score?, label?, clean?, song? } (the last 3000 kept) */
function logEntry(data, entry) {
  if (!entry || !entry.id || !entry.date) return data;
  data.log = Array.isArray(data.log) ? data.log : [];
  const line = { date: entry.date, time: entry.time || '', id: entry.id };
  for (const k of ['seconds', 'tempo', 'score', 'label', 'clean', 'song', 'step']) if (entry[k] !== undefined && entry[k] !== null && entry[k] !== '') line[k] = entry[k];
  if (line.seconds !== undefined) line.seconds = Math.round(line.seconds);
  data.log.push(line);
  if (data.log.length > LOG_MAX) data.log = data.log.slice(-LOG_MAX);
  return data;
}

/** 5.3: an item of My routine finished today, at a time ('09:12'); a new day starts empty */
function markDone(data, key, { date, time = '' }) {
  if (!key) return data;
  if (!data.doneToday || data.doneToday.date !== date) data.doneToday = { date, items: {} };
  data.doneToday.items[key] = time || '✓';
  return data;
}
function doneToday(data, date) {
  return data && data.doneToday && data.doneToday.date === date ? { ...data.doneToday.items } : {};
}

function markStarted(data, id) {
  if (!id) return data;
  data.recent = [id, ...(data.recent || []).filter((x) => x !== id)].slice(0, 3);
  return data;
}

function entry(data, id) {
  data.exercises[id] = data.exercises[id] || { seconds: 0, sessions: 0, last_tempo: null, best_tempo: null, last_date: null, clean: 0, scores: [] };
  return data.exercises[id];
}

/** Time spent on an exercise (seconds), at a tempo, on a date ('2026-10-16') */
function logSession(data, id, { date, seconds, tempo = null, time = '', song = '', step = '' }) {
  const s = Math.max(0, Math.round(Number(seconds) || 0));
  if (!s) return data;
  logEntry(data, { date, time, id, seconds: s, tempo, song, step });
  const e = entry(data, id);
  e.seconds += s;
  e.sessions += 1;
  e.last_date = date;
  if (tempo) e.last_tempo = tempo;
  data.days[date] = (data.days[date] || 0) + s;
  return data;
}

/** "That was clean" at a tempo: the best tempo goes up; returns the tempo to try next (+5) */
function logClean(data, id, { date, tempo, context = '', settings = {}, time = '' }) {
  const e = entry(data, id);
  logEntry(data, { date, time, id, clean: tempo });
  e.clean += 1;
  e.last_date = date;
  e.last_tempo = tempo;
  e.best_tempo = Math.max(e.best_tempo || 0, tempo);
  if (context) {
    e.contexts = e.contexts || {};
    const result = e.contexts[context] || { clean: 0, best_tempo: 0 };
    e.contexts[context] = { clean: result.clean + 1, best_tempo: Math.max(result.best_tempo, tempo), date, settings };
    e.last_context = context;
  }
  return Math.min(220, tempo + 5);
}

/** A one-minute-changes score; the last 30 are kept */
function logScore(data, id, { date, count, label = '', time = '' }) {
  const e = entry(data, id);
  logEntry(data, { date, time, id, score: count, label });
  e.scores.push({ date, count, label });
  if (e.scores.length > 30) e.scores = e.scores.slice(-30);
  e.last_date = date;
  return data;
}

function bestScore(data, id, label = null) {
  const scores = (data.exercises[id]?.scores || []).filter((s) => label === null || s.label === label);
  return scores.length ? Math.max(...scores.map((s) => s.count)) : null;
}

/** Days in a row with some practice, counting back from today (or yesterday, if not yet today) */
function streak(data, today) {
  const day = new Date(`${today}T12:00:00Z`);
  const key = (d) => d.toISOString().slice(0, 10);
  if (!data.days[key(day)]) day.setUTCDate(day.getUTCDate() - 1);
  let count = 0;
  while (data.days[key(day)] > 0) {
    count += 1;
    day.setUTCDate(day.getUTCDate() - 1);
  }
  return count;
}

function todaySeconds(data, today) {
  return data.days[today] || 0;
}

/** "3 min", "1 h 5 min" */
function formatMinutes(seconds) {
  const m = Math.round(seconds / 60);
  if (seconds > 0 && m < 1) return 'under 1 min';
  if (m < 60) return `${m} min`;
  return `${Math.floor(m / 60)} h ${m % 60} min`;
}

function progressFile(songsFolder) {
  return path.join(songsFolder, FILE);
}

// ── 5.4: one practice history on every device ──
// practice.json sits in the songs folder. With the songs folder in Dropbox the desktop's copy
// travels by itself, and the web player's Dropbox sync carries it too. Two devices can change it
// between syncs, so a copy is never simply replaced: the two are merged. History (the log, time
// per day, scores, best tempos) is the union of both; what you choose (the routine, song plans,
// settings) comes from whichever side changed it last (`stamps`, set as it's saved).
const CHOSEN = ['myRoutine', 'routines', 'songPlans', 'preferences', 'recent', 'dismissed'];
const lineKey = (x) => JSON.stringify([x.date, x.time || '', x.id, x.seconds ?? null, x.tempo ?? null, x.score ?? null, x.label ?? null, x.clean ?? null, x.song ?? null, x.step ?? null]);

/** Mark which of the chosen parts changed since `before` (the copy last read or saved) */
function stampChanges(before, after, now = new Date().toISOString()) {
  if (!after) return after;
  after.stamps = isObject(after.stamps) ? { ...after.stamps } : {};
  for (const k of CHOSEN) {
    // made from nothing (the first routine on a new device) isn't a choice: it gives way to one
    if (before && before[k] !== undefined && JSON.stringify(before[k]) !== JSON.stringify(after[k] ?? null)) after.stamps[k] = now;
  }
  return after;
}

function mergeExercise(a, b) {
  if (!a) return JSON.parse(JSON.stringify(b));
  if (!b) return JSON.parse(JSON.stringify(a));
  const newer = String(b.last_date || '') > String(a.last_date || '') ? b : a;
  const max = (k) => { const v = Math.max(Number(a[k]) || 0, Number(b[k]) || 0); return v || (a[k] ?? b[k] ?? null); };
  const out = { ...a, ...b, seconds: max('seconds'), sessions: max('sessions'), clean: max('clean'), best_tempo: max('best_tempo'),
    last_date: newer.last_date ?? null, last_tempo: newer.last_tempo ?? null };
  if (newer.last_context !== undefined) out.last_context = newer.last_context;
  const scores = new Map();
  for (const sc of [...(a.scores || []), ...(b.scores || [])]) scores.set(JSON.stringify([sc.date, sc.count, sc.label || '']), sc);
  out.scores = [...scores.values()].sort((x, y) => String(x.date).localeCompare(String(y.date))).slice(-30);
  if (a.contexts || b.contexts) {
    out.contexts = {};
    for (const k of new Set([...Object.keys(a.contexts || {}), ...Object.keys(b.contexts || {})])) {
      const x = (a.contexts || {})[k], y = (b.contexts || {})[k];
      if (!x || !y) { out.contexts[k] = x || y; continue; }
      const later = String(y.date || '') > String(x.date || '') ? y : x;
      out.contexts[k] = { ...later, clean: Math.max(x.clean || 0, y.clean || 0), best_tempo: Math.max(x.best_tempo || 0, y.best_tempo || 0) };
    }
  }
  return out;
}

/** Two copies of practice.json made one; merging again changes nothing */
function mergeProgress(mine, theirs) {
  const a = normalise(mine), b = normalise(theirs);
  const out = { ...b, ...a };
  const logs = new Map();
  for (const x of [...b.log, ...a.log]) logs.set(lineKey(x), x);
  out.log = [...logs.values()].sort((x, y) => `${x.date} ${x.time || ''}`.localeCompare(`${y.date} ${y.time || ''}`)).slice(-LOG_MAX);
  // time per day: the larger copy, or the sessions both logged, if more
  const logged = {};
  const totals = new Map();
  for (const x of logs.values()) {
    if (x.seconds) logged[x.date] = (logged[x.date] || 0) + x.seconds;
    const total = totals.get(x.id) || { seconds: 0, sessions: 0, clean: 0 };
    if (x.seconds) { total.seconds += x.seconds; total.sessions += 1; }
    if (x.clean) total.clean += 1;
    totals.set(x.id, total);
  }
  out.days = {};
  for (const d of new Set([...Object.keys(a.days), ...Object.keys(b.days)])) out.days[d] = Math.max(a.days[d] || 0, b.days[d] || 0, logged[d] || 0);
  out.exercises = {};
  for (const id of new Set([...Object.keys(a.exercises), ...Object.keys(b.exercises)])) {
    const exercise = mergeExercise(a.exercises[id], b.exercises[id]);
    const total = totals.get(id);
    if (total) for (const k of ['seconds', 'sessions', 'clean']) exercise[k] = Math.max(exercise[k] || 0, total[k]);
    out.exercises[id] = exercise;
  }
  const sa = isObject(a.stamps) ? a.stamps : {}, sb = isObject(b.stamps) ? b.stamps : {};
  out.stamps = {};
  for (const k of CHOSEN) {
    const fromB = String(sb[k] || '') > String(sa[k] || '');
    const pick = fromB ? b : a;
    if (pick[k] !== undefined) out[k] = JSON.parse(JSON.stringify(pick[k])); else delete out[k];
    const stamp = fromB ? sb[k] : sa[k];
    if (stamp) out.stamps[k] = stamp;
  }
  // done today: the later day, or both lists on the same day
  const da = a.doneToday || { date: '', items: {} }, dbt = b.doneToday || { date: '', items: {} };
  out.doneToday = da.date === dbt.date ? { date: da.date, items: { ...dbt.items, ...da.items } } : JSON.parse(JSON.stringify(da.date > dbt.date ? da : dbt));
  return out;
}

const same = (x, y) => JSON.stringify(x) === JSON.stringify(y);
const lastSeen = new Map();   // the copy last read or saved, by folder: to see what changed
/** Dropbox's "practice (… conflicted copy …).json", left when two computers saved at once */
function conflictedCopies(songsFolder) {
  try {
    return fs.readdirSync(songsFolder).filter((n) => /^practice \(.*conflicted copy.*\)\.json$/i.test(n));
  } catch (_e) { return []; }
}

function readFileProgress(file) {
  const data = JSON.parse(fs.readFileSync(file, 'utf8'));
  const base = emptyProgress();
  return normalise({ ...base, ...data, exercises: data.exercises || {}, days: data.days || {}, routines: Array.isArray(data.routines) ? data.routines : base.routines });
}

function readProgress(songsFolder) {
  if (!songsFolder) return emptyProgress();
  let data;
  try {
    data = readFileProgress(progressFile(songsFolder));
  } catch (_err) {
    data = emptyProgress();
  }
  for (const name of conflictedCopies(songsFolder)) {
    try { data = mergeProgress(data, readFileProgress(path.join(songsFolder, name))); } catch (_e) { /* not a practice file */ }
  }
  lastSeen.set(songsFolder, JSON.parse(JSON.stringify(data)));
  return data;
}

/** Saves, merged with whatever another device put there since it was read; returns what was saved */
function writeProgress(songsFolder, data) {
  if (!songsFolder) return false;
  fs.mkdirSync(songsFolder, { recursive: true });
  const before = lastSeen.get(songsFolder);
  let out = stampChanges(before, JSON.parse(JSON.stringify(data)));
  let onDisk = null;
  try { onDisk = readFileProgress(progressFile(songsFolder)); }
  catch (error) { if (error.code !== 'ENOENT') throw error; }
  if (onDisk && before && !same(onDisk, before)) out = mergeProgress(out, onDisk);
  const file = progressFile(songsFolder);
  const text = `${JSON.stringify(out, null, 2)}\n`;
  if (typeof fs.renameSync === 'function') require('./safe-write').writeFileSafe(file, text);
  else fs.writeFileSync(file, text, 'utf8'); // web storage replaces the whole value
  lastSeen.set(songsFolder, JSON.parse(JSON.stringify(out)));
  return out;
}

module.exports = { emptyProgress, normalise, cleanItem, logEntry, markDone, doneToday, LOG_MAX, SONG_PLANS, markStarted, logSession, logClean, logScore, bestScore, streak, todaySeconds, formatMinutes, readProgress, writeProgress, mergeProgress, stampChanges, FILE };
