// 5.5: hearing a strum pattern (docs/explanation/my-practice-plan.md, part B, steps 4 and 5).
//
// The chord ear (src/chord-ear.js) looks at the microphone every 20 ms and hears at most one strum
// every 0.28 s: enough for one strum a bar, not for eighth notes. This hears every stroke:
//
//   onsetTracker   runs on every block of sound as it arrives (in an AudioWorklet, so nothing is
//                  missed while the page is busy). A stroke is a sharp rise in the sound's "edge"
//                  (the change from one sample to the next, which a strum's attack is full of and
//                  a ringing chord isn't), at least 70 ms after the last. For each it measures how
//                  loud (peak), how fast it dies away (decay: a chuck is gone in tens of ms) and
//                  how noisy (zcr: a chuck is mostly the click of the strings, few notes).
//   expectedStrokes  the strokes the exercise asks for, from the schedule the app plays
//   gradeRhythm    which were played, missed or added, how early or late, accents and chucks
//
// Pure: no audio here. The worklet runs onsetTracker's own source (WORKLET_SOURCE). Unit tested.

/** Strokes from blocks of samples: push(samples, startTime) -> the strokes finished in it */
function onsetTracker({ sampleRate = 48000, minGap = 0.07, hop = 128 } = {}) {
  const state = {
    floor: 0.0005,        // the room's edge level, between strokes
    history: [],          // the edge level of the last 16 blocks (about 40 ms)
    prevEdge: 0,
    window: [],           // the last four blocks' edge energy
    levels: [],           // the last 16 blocks' loudness: what was still ringing when a stroke began
    last: -1,             // the last stroke's time
    open: null,           // a stroke being measured: { time, peak, early, late, zc, n, until }
    prev: 0,              // the last sample (for the edge)
    t: 0
  };
  const measureFor = 0.09;   // s: long enough to see a chuck die away
  // decay: how much of the stroke's own sound (above what was ringing before it) is left at 60-90 ms
  const finish = (o, complete = true) => {
    const early = Math.max(0, o.early - o.base);
    const late = Math.max(0, o.late - o.base);
    return { time: o.time, peak: o.peak, rise: Math.max(0, o.peak - o.base), decay: !complete ? null : early > 0 ? Math.min(1, late / early) : 0, zcr: o.n ? o.zc / o.n : 0 };
  };
  function hopDone(edge, rms, zc, n, time) {
    const done = [];
    const o = state.open;
    if (o) {
      const since = time - o.time;
      o.peak = Math.max(o.peak, rms);
      if (since < 0.025) { o.zc += zc; o.n += n; o.early = Math.max(o.early, rms); } else if (since >= 0.06) o.late = Math.max(o.late, rms);
      if (since >= measureFor) {
        done.push(finish(o));
        state.open = null;
      }
    }
    const threshold = Math.max(state.floor * 4, 0.002);
    // against the edge 10 to 40 ms before (the ring of the last stroke), not the moment before,
    // which may already be the start of this one
    const h = state.history;
    const before = h.length >= 6 ? h.slice(0, h.length - 3).reduce((a, b) => a + b, 0) / (h.length - 3) : 0;
    if (edge > threshold && edge > before * 1.5 && edge > state.prevEdge * 1.1 && time - state.last >= minGap) {
      if (state.open) {   // a new stroke before the last was measured: it ends here
        done.push(finish(state.open, time - state.open.time >= 0.06 + 0.003));   // cut short: its decay isn't known
      }
      state.last = time;
      const lv = state.levels;
      const base = lv.length >= 6 ? lv.slice(0, lv.length - 3).reduce((a, b) => a + b, 0) / (lv.length - 3) : 0;
      state.open = { time, peak: rms, early: rms, late: 0, zc, n, base };
    }
    // the room: follows a quieter edge at once, a louder one only slowly (a ringing chord isn't the room)
    state.floor = edge < state.floor ? state.floor * 0.9 + edge * 0.1 : state.floor * 1.0005;
    h.push(edge);
    state.levels.push(rms);
    if (state.levels.length > 16) state.levels.shift();
    if (h.length > 16) h.shift();
    state.prevEdge = edge;
    return done;
  }
  function push(samples, startTime) {
    const out = [];
    for (let i = 0; i + hop <= samples.length; i += hop) {
      let edge = 0, sum = 0, zc = 0;
      for (let j = i; j < i + hop; j += 1) {
        const x = samples[j];
        const d = x - state.prev;
        edge += d * d;
        sum += x * x;
        if ((x >= 0) !== (state.prev >= 0)) zc += 1;
        state.prev = x;
      }
      const time = startTime + i / sampleRate;
      // the edge over the last four blocks (about 10 ms): a ringing chord's beating evens out
      const w = state.window;
      w.push(edge / hop);
      if (w.length > 4) w.shift();
      const smooth = Math.sqrt(w.reduce((a, b) => a + b, 0) / w.length);
      for (const s of hopDone(smooth, Math.sqrt(sum / hop), zc, hop, time)) out.push(s);
    }
    return out;
  }
  return { push, state };
}

/** The worklet: onsetTracker on every block, each stroke posted with its time on the context's clock */
const WORKLET_SOURCE = `
const onsetTracker = ${onsetTracker.toString()};
class UkeStrokes extends AudioWorkletProcessor {
  constructor() { super(); this.tracker = onsetTracker({ sampleRate, hop: 128 }); }
  process(inputs) {
    const input = inputs[0] && inputs[0][0];
    if (input) for (const s of this.tracker.push(input, currentFrame / sampleRate)) this.port.postMessage(s);
    return true;
  }
}
registerProcessor('uke-strokes', UkeStrokes);
`;

/** A chuck: the strings damped as they're struck, so the sound is gone almost at once */
function isChuck(stroke) {
  return Boolean(stroke) && stroke.decay !== null && stroke.decay !== undefined && (stroke.decay < 0.3 || (stroke.zcr > 0.15 && stroke.decay < 0.6));
}

/** The strokes an exercise asks for, from the schedule it plays (after the count-in):
 * [{ time, bar, slot, slots, stroke: 'D' | 'U' | 'X' | 'M', accent }] with each bar's grid of
 * eighths (or sixteenths, when a stroke falls between eighths) */
function expectedStrokes(schedule) {
  const countIn = schedule.countInDuration || 0;
  const out = [];
  for (const e of schedule.events || []) {
    if (e.time < countIn - 1e-6 || e.cue || e.tune || e.barIndex < 0) continue;
    if (e.kind === 'chuck') out.push({ time: e.time, stroke: 'X', accent: false, barIndex: e.barIndex });
    else if (e.kind === 'strum' && !e.picked && !e.tabNote) out.push({ time: e.time, stroke: e.muted ? 'M' : (e.direction === 'up' ? 'U' : 'D'), accent: Boolean(e.accent), barIndex: e.barIndex });
  }
  const bars = (schedule.bars || []).filter((b) => b.time >= countIn - 1e-6);
  for (const s of out) {
    let bi = 0;
    for (let i = 0; i < bars.length; i += 1) if (bars[i].time <= s.time + 1e-6) bi = i;
    const bar = bars[bi] || { time: countIn, duration: (60 / schedule.tempo) * (schedule.beatsPerBar || 4) };
    const beats = bar.beats || schedule.beatsPerBar || 4;
    const beat = bar.duration / beats;
    const eighths = (s.time - bar.time) / (beat / 2);
    // a sixteenth sits half way between eighths; a swung up-stroke is only a little late, still an eighth
    const fine = Math.abs((eighths % 1) - 0.5) < 0.1;
    s.bar = bi;
    s.barTime = bar.time;
    s.slots = beats * (fine ? 4 : 2);
    s.slot = fine ? Math.round((s.time - bar.time) / (bar.duration / s.slots)) : Math.round(eighths) * (s.slots / (beats * 2));
  }
  // a bar's grid is as fine as its finest stroke
  const finest = {};
  for (const s of out) finest[s.bar] = Math.max(finest[s.bar] || 0, s.slots);
  for (const s of out) if (s.slots < finest[s.bar]) { s.slot *= finest[s.bar] / s.slots; s.slots = finest[s.bar]; }
  return out;
}

/** What was played against what was asked. `heard` are strokes { time (s, on the music's clock,
 * this device's delay taken off), peak, decay }. A stroke counts within `window` s of one asked for.
 * -> { strokes: [{ ...expected, heard, error, result: 'hit' | 'missed' | 'unheard', accentOk, chuckOk }],
 *      extra: [heard], bars: { [bar]: { hits, asked, drift } }, quiet } */
function gradeRhythm({ expected, heard, window = 0.07, quietBelow = 0.004 }) {
  const used = new Set();
  const strokes = expected.map((s) => ({ ...s }));
  // nearest first, so a stroke between two isn't taken by the wrong one
  const pairs = [];
  strokes.forEach((s, i) => heard.forEach((h, j) => { const d = Math.abs(h.time - s.time); if (d <= window) pairs.push([d, i, j]); }));
  pairs.sort((a, b) => a[0] - b[0]);
  const taken = new Set();
  for (const [, i, j] of pairs) {
    if (taken.has(i) || used.has(j)) continue;
    taken.add(i); used.add(j);
    strokes[i].heard = heard[j];
    strokes[i].error = heard[j].time - strokes[i].time;
  }
  const peaks = heard.map((h) => h.peak).sort((a, b) => a - b);
  const typical = peaks.length ? peaks[Math.floor(peaks.length / 2)] : 0;
  const quiet = typical > 0 && typical < quietBelow;
  for (const s of strokes) {
    if (s.heard) s.result = 'hit';
    // a light up-stroke on a quiet uke may not be heard: say so, not "missed"
    else s.result = quiet || (s.stroke === 'U' && typical > 0 && typical < quietBelow * 3) ? 'unheard' : 'missed';
  }
  // accents: louder than the bar's other strokes; chucks: damped
  const byBar = {};
  for (const s of strokes) (byBar[s.bar] = byBar[s.bar] || []).push(s);
  const bars = {};
  for (const [bar, list] of Object.entries(byBar)) {
    const plain = list.filter((s) => s.heard && !s.accent && s.stroke !== 'X').map((s) => s.heard.peak).sort((a, b) => a - b);
    const mid = plain.length ? plain[Math.floor(plain.length / 2)] : null;
    for (const s of list) {
      if (s.accent && s.heard && mid) s.accentOk = s.heard.peak >= mid * 1.3;
      if (s.stroke === 'X' && s.heard) s.chuckOk = isChuck(s.heard);
    }
    const hits = list.filter((s) => s.heard);
    bars[bar] = { asked: list.length, hits: hits.length, drift: hits.length ? hits.reduce((a, s) => a + s.error, 0) / hits.length : null };
  }
  const extra = heard.filter((_, j) => !used.has(j));
  return { strokes, extra, bars, quiet };
}

/** Advice from the strokes so far: the slot most often missed, a drift, accents, chucks; null if none */
function rhythmAdvice(strokes, { names = null } = {}) {
  const graded = strokes.filter((s) => s.result);
  if (graded.length < 8) return null;
  const missed = {};
  for (const s of graded) {
    const key = `${s.stroke}@${s.slot}/${s.slots}`;
    missed[key] = missed[key] || { n: 0, of: 0, s };
    missed[key].of += 1;
    if (s.result === 'missed') missed[key].n += 1;
  }
  const worst = Object.values(missed).filter((m) => m.of >= 2 && m.n / m.of >= 0.5).sort((a, b) => b.n / b.of - a.n / a.of)[0];
  if (worst) return `You often miss the ${worst.s.stroke === 'U' ? 'up' : worst.s.stroke === 'X' ? 'chuck' : 'down'} on ${slotName(worst.s.slot, worst.s.slots, names)}: keep the hand moving down and up, and let it touch the strings there.`;
  const hits = graded.filter((s) => s.heard).slice(-16);
  if (hits.length >= 8) {
    const mean = hits.reduce((a, s) => a + s.error, 0) / hits.length;
    if (mean > 0.035) return 'You’re dragging (behind the click): lighten the hand and let it fall on the beat.';
    if (mean < -0.035) return 'You’re rushing (ahead of the click): relax, and let the click lead.';
  }
  const acc = graded.filter((s) => s.accentOk !== undefined);
  if (acc.length >= 3 && acc.filter((s) => s.accentOk).length / acc.length < 0.5) return 'The accents don’t stand out yet: play the others lighter, rather than the accent harder.';
  const ch = graded.filter((s) => s.chuckOk !== undefined);
  if (ch.length >= 3 && ch.filter((s) => s.chuckOk).length / ch.length < 0.5) return 'The chucks still ring: let the side of the hand land on the strings as you strum.';
  return null;
}

/** A slot's count: in eighths 1 & 2 & 3 & 4 &, in sixteenths 1 e & a */
function slotName(slot, slots, names = null) {
  if (names && names[slot]) return names[slot];
  const perBeat = slots / 4 > 0 ? Math.round(slots / 4) : 2;
  const beat = Math.floor(slot / perBeat) + 1;
  const part = slot % perBeat;
  if (perBeat === 2) return part ? `the & of ${beat}` : `beat ${beat}`;
  if (perBeat === 4) return part === 0 ? `beat ${beat}` : `the ${['', 'e', '&', 'a'][part]} of ${beat}`;
  return `beat ${beat}`;
}

module.exports = { onsetTracker, WORKLET_SOURCE, isChuck, expectedStrokes, gradeRhythm, rhythmAdvice, slotName };
