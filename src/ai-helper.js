// The AI Helper (5.7): what a song still lacks for playing along (its strum, tempo, time and chord
// lengths), so the helper can copy the AI prompt with "F. Fill in what's missing" already chosen.
//
//   missing(text) -> { strum, tempo, time, lengths, items, words }
//     strum    true when the song has no strum pattern at all (none at the top, none named, none later)
//     tempo    true when it has no {tempo: N} line at the top of the music
//     time     true when nothing sets its time: no {time: 3/4}, no time in front of its first strum
//     lengths  true when it has chords but not one written length ([C x2], [Em:2], [C][], a line of
//              bars | C | G |): every chord one bar, which a sheet from the web usually means
//     items    the ones missing, in order: ['strum', 'tempo', 'time', 'lengths']
//     words    the same in words for the prompt: ['strum', 'tempo', 'time', 'chord lengths']
//
// Pure: no fs, no DOM; the desktop app and the web player (through src/preload.js), and the tests.
const { readSongHeader, isPatternLine } = require('./song-header');

const NAMED_STRUM_RE = /\{\s*[A-Za-z][\w ]*:\s*[^}]*[DUXM][^}]*\}/; // {Verse: D-DU-UDU}
const CHORD_RE = /\[([^\[\]]+)\]/g;
const LENGTH_RE = /:\s*\d|x\s*\d+\s*$/i;  // [Em:2], [C x3], [Cx3]
const WORDS = { strum: 'strum', tempo: 'tempo', time: 'time', lengths: 'chord lengths' };

function musicOf(text) {
  const lines = String(text ?? '').split(/\r?\n/);
  const start = lines.indexOf('--START MUSIC--');
  const end = lines.indexOf('--END MUSIC--');
  return start !== -1 && end > start ? lines.slice(start + 1, end) : lines;
}

function missing(text) {
  const head = readSongHeader(text);
  const lines = musicOf(text);
  const hasStrum = Boolean(head.strum) || lines.some((l) => isPatternLine(l) || NAMED_STRUM_RE.test(l));
  let chords = 0;
  let lengths = false;
  for (const line of lines) {
    if (/^\s*\{/.test(line)) continue;                   // a directive, not words and chords
    if (/^\s*(\[\[[^\]]*\]\]\s*)?\|/.test(line) || /(^|[^\[])\[\]/.test(line)) lengths = true; // a line of bars, or [C][]
    for (const m of line.matchAll(CHORD_RE)) {
      if (m[0].startsWith('[[') || line[m.index - 1] === '[') continue; // a heading
      chords += 1;
      if (LENGTH_RE.test(m[1])) lengths = true;
    }
  }
  const out = {
    strum: !hasStrum,
    tempo: head.tempo === null,
    time: head.time === null,
    lengths: chords > 0 && !lengths
  };
  out.items = Object.keys(WORDS).filter((k) => out[k]);
  out.words = out.items.map((k) => WORDS[k]);
  return out;
}

module.exports = { missing, WORDS };
