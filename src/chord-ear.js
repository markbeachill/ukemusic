// 5.1: hearing which chord is strummed, from the microphone.
//
// The app listens for a strum (a sudden rise in loudness), then looks at the sound a moment later,
// once the strings ring: it finds the notes in it (the peaks of its spectrum), adds them up by note
// name (C, C#, D… whatever the octave: a "chroma"), and compares that with the notes of each chord
// it's listening for. A chord's notes are the same whatever the instrument or tuning (a C chord is
// C, E and G on a ukulele, a baritone or a guitar), so nothing here depends on the instrument.
// What does is the name: your ukulele shapes on a baritone sound a fourth lower, so the apps shift
// the names they listen for by the instrument's soundShift (shiftChord).
//
// Plain functions, used by Free Practice in both apps (one-minute changes and the chord listener
// test); test/v510.test.js runs them on made-up strums.

const { parseChordName, chordPitchClasses, NOTE_INDEX } = require('./chord-names');

const NOTE_NAMES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
// The chord listener's test listens for these: every major, minor and seventh chord
const TEST_CHORDS = ['', 'm', '7'].flatMap((suffix) => NOTE_NAMES.map((root) => root + suffix));

/** In-place radix-2 FFT of re/im (length a power of two). */
function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i += 1) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = -2 * Math.PI / len;
    const wr = Math.cos(ang); const wi = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let cr = 1; let ci = 0;
      for (let k = 0; k < len / 2; k += 1) {
        const a = i + k; const b = a + len / 2;
        const tr = re[b] * cr - im[b] * ci; const ti = re[b] * ci + im[b] * cr;
        re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti;
        const nr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nr;
      }
    }
  }
}

/** Magnitudes (linear) of a block of samples, Hann-windowed: what an AnalyserNode gives, without the dB. */
function spectrumOf(samples) {
  let n = 1;
  while (n < samples.length) n <<= 1;
  const re = new Float64Array(n); const im = new Float64Array(n);
  for (let i = 0; i < samples.length; i += 1) re[i] = samples[i] * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (samples.length - 1)));
  fft(re, im);
  const mags = new Float32Array(n / 2);
  for (let k = 0; k < n / 2; k += 1) mags[k] = Math.hypot(re[k], im[k]);
  return mags;
}

/** An AnalyserNode's getFloatFrequencyData (dB) → linear magnitudes. */
function fromDecibels(db) {
  const mags = new Float32Array(db.length);
  for (let k = 0; k < db.length; k += 1) mags[k] = Number.isFinite(db[k]) ? 10 ** (db[k] / 20) : 0;
  return mags;
}

/**
 * The notes in a sound, by name: 12 numbers (C first), the loudest 1. `mags` has one value per
 * frequency bin (bin k is k × sampleRate / fftSize Hz; fftSize = 2 × mags.length). Only the peaks
 * count, and only ones close to a note: the hum of the room and the thump of a strum aren't notes.
 */
function chromaOf(mags, sampleRate, { minHz = 70, maxHz = 1400 } = {}) {
  const binHz = sampleRate / (2 * mags.length);
  const lo = Math.max(2, Math.floor(minHz / binHz));
  const hi = Math.min(mags.length - 2, Math.ceil(maxHz / binHz));
  let top = 0;
  for (let k = lo; k <= hi; k += 1) top = Math.max(top, mags[k]);
  const chroma = new Array(12).fill(0);
  if (top <= 0) return chroma;
  for (let k = lo; k <= hi; k += 1) {
    const m = mags[k];
    if (m < top * 0.04 || m <= mags[k - 1] || m < mags[k + 1]) continue;
    // where the peak really is, between the bins (a parabola through the three, in dB)
    const a = Math.log(mags[k - 1] + 1e-12); const b = Math.log(m + 1e-12); const c = Math.log(mags[k + 1] + 1e-12);
    const denom = a - 2 * b + c;
    const shift = denom ? Math.max(-0.5, Math.min(0.5, (0.5 * (a - c)) / denom)) : 0;
    const hz = (k + shift) * binHz;
    const midi = 69 + 12 * Math.log2(hz / 440);
    const near = Math.round(midi);
    if (Math.abs(midi - near) > 0.35) continue;
    // a note's own (lowest) sound counts more than its overtones, which are higher and add notes
    // the chord doesn't have (a C's third overtone is a G, its fifth an E… and its sixth a G again)
    chroma[((near % 12) + 12) % 12] += Math.sqrt(m / top) * (hz < 520 ? 1 : 0.6);
  }
  const most = Math.max(...chroma);
  return most > 0 ? chroma.map((v) => v / most) : chroma;
}

/** "C" moved by some semitones: shiftChord('C', -5) → 'G', shiftChord('F/A', -5) → 'C/E'. */
function shiftChord(name, semitones) {
  const p = parseChordName(name);
  if (!p || !semitones || p.rootIndex === undefined) return name;
  const move = (note) => NOTE_NAMES[(((NOTE_INDEX[note] + semitones) % 12) + 12) % 12];
  return move(p.root) + p.suffix + (p.bass ? `/${move(p.bass)}` : '');
}

/** How well a chroma matches each chord: [{ name, score }] best first; score 0–1. Unknown chords are left out. */
function scoreChords(chroma, names) {
  const len = Math.hypot(...chroma) || 1;
  const out = [];
  for (const name of [...new Set(names)]) {
    const set = chordPitchClasses(name);
    if (!set) continue;
    // the chord's notes, the root a little more (a C and an Am7 share their notes)
    const template = new Array(12).fill(0);
    for (const pc of set) template[pc] = 1;
    template[set[0]] = 1.2;
    const tlen = Math.hypot(...template);
    let dot = 0;
    for (let i = 0; i < 12; i += 1) dot += chroma[i] * template[i];
    out.push({ name, score: dot / (len * tlen) });
  }
  return out.sort((x, y) => y.score - x.score);
}

/**
 * Which of `names` the chroma sounds like, or null when it's not sure: { name, score, next, sure }.
 * `sure` is false when the best is weak, or hardly better than the next.
 */
function identify(chroma, names, { minScore = 0.72, margin = 0.04 } = {}) {
  if (!chroma.some((v) => v > 0)) return { name: null, score: 0, next: null, sure: false };
  const ranked = scoreChords(chroma, names);
  const best = ranked[0];
  if (!best) return { name: null, score: 0, next: null, sure: false };
  const next = ranked[1] || null;
  const sure = best.score >= minScore && (!next || best.score - next.score >= margin);
  return { name: sure ? best.name : null, guess: best.name, score: best.score, next: next ? next.name : null, sure };
}

/** The loudest notes in a chroma, by name, loudest first (at most `count`, each at least a third of the loudest). */
function notesHeard(chroma, count = 5) {
  return chroma.map((v, i) => [v, i]).filter(([v]) => v >= 0.33).sort((a, b) => b[0] - a[0]).slice(0, count).map(([, i]) => NOTE_NAMES[i]);
}

/** 5.4: how long ago a strum began (s), from the last stretch of sound (`samples`, the newest last):
 * from the loudest millisecond, back to where the sound rose out of the room (`floor`, its level) */
function onsetBack(samples, sampleRate, floor = 0.004) {
  const block = Math.max(1, Math.round(sampleRate / 1000));
  const n = Math.floor(samples.length / block);
  if (!n) return 0;
  const start = samples.length - n * block;
  const rms = new Float64Array(n);
  let peak = 0, at = n - 1;
  for (let b = 0; b < n; b += 1) {
    let sum = 0;
    for (let i = start + b * block, end = i + block; i < end; i += 1) sum += samples[i] * samples[i];
    rms[b] = Math.sqrt(sum / block);
    if (rms[b] > peak) { peak = rms[b]; at = b; }
  }
  const rise = Math.max(floor * 3, peak * 0.15);
  let b = at;
  while (b > 0 && rms[b - 1] > rise) b -= 1;
  return ((n - b) * block) / sampleRate;
}

/**
 * The changes in what was heard: one each time the chord heard is the other one of the pair.
 * `heard` is the chord heard at each strum, null where it wasn't sure; those are passed over.
 * Strumming C, C, C counts nothing; C, F, C, F counts 3.
 */
function countChanges(heard, from, to) {
  let last = null;
  let changes = 0;
  for (const name of heard) {
    if (name !== from && name !== to) continue;
    if (last && name !== last) changes += 1;
    last = name;
  }
  return changes;
}

/** "C 12 · F 11 · not sure 2": how many strums were each chord. */
function heardSummary(heard) {
  const counts = new Map();
  for (const name of heard) counts.set(name, (counts.get(name) || 0) + 1);
  return [...counts].sort((a, b) => (a[0] === null) - (b[0] === null) || b[1] - a[1]).map(([name, n]) => `${name ?? 'not sure'} ${n}`).join(' · ');
}

// ── 5.1: what went wrong in a strum ──
// The chord shape says which note each string should play. A moment after the strum, each string's
// note (or the octave above it, which a small microphone often hears better) should be in the sound;
// one that's much quieter than the rest is probably muted or buzzing. A strong note that isn't in the
// chord at all is something extra: a string sounding open that should be pressed, or a finger a fret
// out. It's a hint, not a verdict: a note two strings share, or one hidden under another's overtones,
// can't be told apart, so it says "may".

const midiName = (midi) => NOTE_NAMES[((Math.round(midi) % 12) + 12) % 12];

/** The note each string of a shape plays (MIDI; null = not played). `frets` as in the chord library. */
function shapeNotes(frets, strings, shift = 0) {
  return strings.map((open, i) => (frets[i] === undefined || frets[i] === null || frets[i] < 0 ? null : open + frets[i] + shift));
}

/** What players call each string: D G B E; where two share a name, low E and high E. */
function stringNames(strings, shift = 0) {
  const names = strings.map((m) => midiName(m + shift));
  return names.map((n, i) => {
    const same = names.map((x, j) => (x === n ? j : -1)).filter((j) => j >= 0);
    if (same.length < 2) return n;
    const low = same.reduce((a, j) => (strings[j] < strings[a] ? j : a), same[0]);
    return `${i === low ? 'low' : 'high'} ${n}`;
  });
}

/**
 * One strum checked against the shape that was meant: { quiet: [string indexes], extra: [note names] }.
 * `notes` from shapeNotes; `chroma` from chromaOf (the same sound).
 */
function checkStrum(mags, sampleRate, notes, chordName, chroma, { quietBelow = 0.08, extraAbove = 0.5 } = {}) {
  const binHz = sampleRate / (2 * mags.length);
  const peakNear = (hz) => {
    const lo = Math.max(1, Math.floor((hz * 2 ** (-0.4 / 12)) / binHz));
    const hi = Math.min(mags.length - 1, Math.ceil((hz * 2 ** (0.4 / 12)) / binHz));
    let most = 0;
    for (let k = lo; k <= hi; k += 1) most = Math.max(most, mags[k]);
    return most;
  };
  let top = 0;
  const from = Math.floor(70 / binHz); const to = Math.min(mags.length - 1, Math.ceil(1400 / binHz));
  for (let k = from; k <= to; k += 1) top = Math.max(top, mags[k]);
  const quiet = [];
  if (top > 0) {
    notes.forEach((m, i) => {
      if (m === null) return;
      const hz = 440 * 2 ** ((m - 69) / 12);
      const level = Math.max(peakNear(hz), 0.8 * peakNear(2 * hz)) / top;
      if (level < quietBelow) quiet.push(i);
    });
  }
  const inChord = new Set(chordPitchClasses(chordName) || []);
  const extra = (chroma || []).map((v, pc) => [v, pc]).filter(([v, pc]) => v >= extraAbove && !inChord.has(pc)).map(([, pc]) => NOTE_NAMES[pc]);
  return { quiet, extra };
}

/**
 * After a minute: what went wrong most often, in words. `checks` is one { chord, quiet, extra } a
 * strum; `shapes` gives each chord's { frets, notes } (notes as they sound) and `names` the strings.
 * Only what happened in at least `share` of a chord's strums (and twice or more) is said.
 */
function advice(checks, shapes, names, { share = 0.3 } = {}) {
  const out = [];
  for (const chord of Object.keys(shapes)) {
    const mine = checks.filter((c) => c.chord === chord);
    const n = mine.length;
    if (!n) continue;
    const often = (count) => count >= 2 && count / n >= share;
    const { frets, notes } = shapes[chord];
    notes.forEach((m, i) => {
      if (m === null) return;
      const count = mine.filter((c) => c.quiet.includes(i)).length;
      if (!often(count)) return;
      const where = frets[i] > 0 ? `fret ${frets[i]}, ${midiName(m)}` : `open, ${midiName(m)}`;
      out.push(`${chord}: the ${names[i]} string (${where}) was quiet in ${count} of ${n} strums. ${frets[i] > 0 ? 'Press it firmly, just behind the fret, with the tip of your finger.' : 'Is a finger leaning on it? Arch your fingers.'}`);
    });
    const extras = new Map();
    for (const c of mine) for (const note of c.extra) extras.set(note, (extras.get(note) || 0) + 1);
    for (const [note, count] of extras) {
      if (!often(count)) continue;
      let why = 'something extra was ringing';
      const open = notes.findIndex((m, i) => m !== null && frets[i] > 0 && midiName(m - frets[i]) === note);
      const slip = notes.findIndex((m) => m !== null && (midiName(m + 1) === note || midiName(m - 1) === note));
      if (open >= 0) why = `the ${names[open]} string may be sounding open: press it down fully`;
      else if (slip >= 0) why = `the ${names[slip]} string may be a fret out`;
      out.push(`${chord}: an extra ${note} was heard in ${count} of ${n} strums (${why}).`);
    }
  }
  return out;
}

/** A chord the listener knows the notes of. */
const isKnownChord = (name) => Boolean(chordPitchClasses(name));

module.exports = { onsetBack, shapeNotes, stringNames, checkStrum, advice, isKnownChord, NOTE_NAMES, TEST_CHORDS, fft, spectrumOf, fromDecibels, chromaOf, shiftChord, scoreChords, identify, notesHeard, countChanges, heardSummary };
