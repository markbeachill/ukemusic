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

/** A chord the listener knows the notes of. */
const isKnownChord = (name) => Boolean(chordPitchClasses(name));

module.exports = { isKnownChord, NOTE_NAMES, TEST_CHORDS, fft, spectrumOf, fromDecibels, chromaOf, shiftChord, scoreChords, identify, notesHeard, countChanges, heardSummary };
