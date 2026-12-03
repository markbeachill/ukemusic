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

function readProgress(songsFolder) {
  if (!songsFolder) return emptyProgress();
  try {
    const data = JSON.parse(fs.readFileSync(progressFile(songsFolder), 'utf8'));
    const base = emptyProgress();
    return normalise({ ...base, ...data, exercises: data.exercises || {}, days: data.days || {}, routines: Array.isArray(data.routines) ? data.routines : base.routines });
  } catch (_err) {
    return emptyProgress();
  }
}

function writeProgress(songsFolder, data) {
  if (!songsFolder) return false;
  fs.mkdirSync(songsFolder, { recursive: true });
  fs.writeFileSync(progressFile(songsFolder), `${JSON.stringify(data, null, 2)}\n`, 'utf8');
  return true;
}

module.exports = { emptyProgress, normalise, cleanItem, logEntry, markDone, doneToday, LOG_MAX, SONG_PLANS, markStarted, logSession, logClean, logScore, bestScore, streak, todaySeconds, formatMinutes, readProgress, writeProgress, FILE };
