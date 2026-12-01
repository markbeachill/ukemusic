// The song's own settings live in its text (4.99.28): the song file is the one place they're
// kept, so the sheet, playback and the controls can never disagree with it.
//
//   --START MUSIC--
//   {tempo: 84}              the tempo (40–240 beats a minute)
//   {time: 3/4}              the time (2/4, 3/4, 4/4 or 6/8)
//   {x_display: strum-plus}  a display switch for the whole song (ChordPro's custom directive)
//   {D-DU-UDU}               the song's strum: its first pattern, before the words start
//   [[Verse 1]]
//   …
//
// {tempo} and {time} are ChordPro's own directives, so the lines mean the same in other apps.
// The controls (Song → Tempo, Time, This song → Strum) rewrite these lines; song.ini no longer
// keeps them. moveSettingsIntoText moves them out of an older song.ini into the text.
// Pure: no fs, no DOM; used by the desktop app, the web player and the tests.

const TEMPO_RE = /^\s*\{\s*tempo\s*:\s*(\d+(?:\.\d+)?)\s*\}\s*$/i;
const TIME_RE = /^\s*\{\s*time\s*:\s*(\d{1,2})\s*\/\s*(\d{1,2})\s*\}\s*$/i;
const DISPLAY_RE = /^\s*\{\s*x_display\s*:\s*([^}]*?)\s*\}\s*$/i;
const CUSTOM_RE = /^\s*\{\s*x_[\w-]*\s*(?::[^}]*)?\}\s*$/i; // any {x_…: …}: ChordPro's custom directives
const PATTERN_RE = /^\s*\{([^{}:]*)\}\s*$/;                  // {D-DU-UDU}, {3/4 D-DUDU}, {swing D-DU-UDU}
const TIME_PREFIX_RE = /^\s*(\d{1,2})\s*\/\s*(\d{1,2})\s+/;
const BEATS = [2, 3, 4, 6];
const DISPLAYS = ['strum-plus'];

const lineBreak = (text) => (/\r\n/.test(String(text || '')) ? '\r\n' : '\n');

/** {tempo: 84}, {time: 3/4} or {x_display: …}: a line that only says how the song goes */
function isHeaderDirective(line) {
  return TEMPO_RE.test(line) || TIME_RE.test(line) || DISPLAY_RE.test(line);
}

/** 5.0: {time: 3/4} as a time change ('3/4'), for a line after the song's head; else null */
function timeChange(line) {
  const m = String(line).match(TIME_RE);
  return m ? `${Number(m[1])}/${Number(m[2])}` : null;
}

/** 5.0: the index of the first line after the song's head (see headEnd), for the parser */
function songHeadEnd(text) {
  const { lines, from, to } = musicLines(text);
  return { lines, from, head: headEnd(lines, from, to) };
}

/** Any custom directive line, {x_…}: the sheet doesn't show it */
function isCustomDirective(line) {
  return CUSTOM_RE.test(line);
}

/** A strum pattern line (not a named one, not {stop}): {D-DU-UDU}, {3/4 D-DUDU} */
function isPatternLine(line) {
  const m = String(line).match(PATTERN_RE);
  if (!m) return false;
  const body = m[1].trim().replace(TIME_PREFIX_RE, '').replace(/^(light\s+swing|swing|shuffle|straight)\s*/i, '');
  return /^[DUXMBbduxm>\-\s↓↑✕⇣|]+$/.test(body) && /[DUXMBbduxm↓↑✕⇣]/.test(body);
}

/** 3 -> '3/4', 6 -> '6/8' */
function timeLabel(beats) {
  const n = Number(beats);
  return `${n}/${n === 6 ? 8 : 4}`;
}

/** '3/4' -> 3, '6/8' -> 6; anything else -> null */
function beatsFromTime(time) {
  const m = String(time ?? '').match(/^\s*(\d{1,2})\s*\/\s*(\d{1,2})/);
  const n = m ? Number(m[1]) : Number(time);
  return BEATS.includes(n) ? n : null;
}

/** The lines of the text, and where the music starts and ends (between the music lines) */
function musicLines(text) {
  const lines = String(text ?? '').split(/\r?\n/);
  const start = lines.indexOf('--START MUSIC--');
  const end = lines.indexOf('--END MUSIC--');
  if (start !== -1 && end > start) return { lines, from: start + 1, to: end };
  return { lines, from: 0, to: lines.length };
}

/**
 * The head of the song: the lines at the top of the music that only say how it goes (blank,
 * {tempo}, {time}, {x_…} and strum patterns), up to the first line of words, chords or headings.
 */
function headEnd(lines, from, to) {
  let i = from;
  while (i < to && (!lines[i].trim() || isHeaderDirective(lines[i]) || isCustomDirective(lines[i]) || isPatternLine(lines[i]))) i += 1;
  return i;
}

/**
 * The song's settings from its text:
 *   { tempo: 84 | null, beats: 3 | null, time: '3/4' | null, strum: 'D-DU-UDU' | null, display: ['strum-plus'] }
 * tempo and time: the first {tempo} and {time} lines in the song's head (5.0: before the words
 * start; a {time} further down is a time change from there). With no {time}, a
 * time in front of the song's first pattern ({3/4 D-DUDU}) is the song's time.
 * strum: the song's first pattern, if it comes before the words start.
 */
function readSongHeader(text) {
  const { lines, from, to } = musicLines(text);
  const out = { tempo: null, beats: null, time: null, strum: null, display: [] };
  const head = headEnd(lines, from, to);
  for (let i = from; i < to; i += 1) {
    const line = lines[i];
    let m;
    // 5.0: the song's tempo and time are the ones in its head; a {time: 3/4} further down is a
    // time change there (the parser makes it one, like {3/4}), not the whole song's time
    if (i >= head && !DISPLAY_RE.test(line)) continue;
    if (out.tempo === null && (m = line.match(TEMPO_RE))) {
      const n = Math.round(Number(m[1]));
      if (n >= 40 && n <= 240) out.tempo = n;
    } else if (out.time === null && (m = line.match(TIME_RE))) {
      const beats = beatsFromTime(`${m[1]}/${m[2]}`);
      if (beats) { out.beats = beats; out.time = timeLabel(beats); }
    } else if ((m = line.match(DISPLAY_RE))) {
      for (const word of m[1].toLowerCase().split(/[\s,]+/)) if (DISPLAYS.includes(word) && !out.display.includes(word)) out.display.push(word);
    }
  }
  for (let i = from; i < head; i += 1) {
    if (!isPatternLine(lines[i])) continue;
    const body = lines[i].match(PATTERN_RE)[1].trim();
    out.strum = body;
    if (out.beats === null) {
      const t = body.match(TIME_PREFIX_RE);
      const beats = t ? beatsFromTime(`${t[1]}/${t[2]}`) : null;
      if (beats) { out.beats = beats; out.time = timeLabel(beats); }
    }
    break;
  }
  return out;
}

/**
 * The text with the song's settings changed. changes: any of
 *   tempo: 84 (null takes the line out), time: '3/4' or 3 (null takes it out),
 *   strum: 'D-DU-UDU' (the song's first pattern; null takes it out),
 *   display: 'strum-plus' (null takes the line out)
 * A setting's line is changed where it is; a new one goes at the top of the music, in the
 * order tempo, time, display, strum. The rest of the text is left exactly as it was.
 */
function setSongHeader(text, changes = {}) {
  const nl = lineBreak(text);
  const source = String(text ?? '');
  const { lines, from, to } = musicLines(source);
  const hadMusicLines = from > 0;
  const head = headEnd(lines, from, to);
  const order = ['tempo', 'time', 'display', 'strum'];
  const lineFor = {
    tempo: (v) => `{tempo: ${Math.max(40, Math.min(240, Math.round(Number(v))))}}`,
    time: (v) => `{time: ${timeLabel(beatsFromTime(v) || 4)}}`,
    display: (v) => `{x_display: ${String(v).trim()}}`,
    strum: (v) => `{${String(v).trim()}}`
  };
  const find = {
    tempo: (i) => i < head && TEMPO_RE.test(lines[i]),   // 5.0: only in the song's head
    time: (i) => i < head && TIME_RE.test(lines[i]),
    display: (i) => DISPLAY_RE.test(lines[i]),
    strum: (i) => i < head && isPatternLine(lines[i])
  };
  const valid = {
    tempo: (v) => Number.isFinite(Number(v)) && Number(v) > 0,
    time: (v) => Boolean(beatsFromTime(v)),
    display: (v) => Boolean(String(v).trim()),
    strum: (v) => isPatternLine(`{${String(v).trim()}}`)
  };
  const out = lines.slice();
  const remove = new Set();
  const insert = [];
  for (const name of order) {
    if (!(name in changes)) continue;
    const value = changes[name];
    let at = -1;
    for (let i = from; i < to; i += 1) if (find[name](i)) { at = i; break; }
    if (value === null || value === undefined || value === '') {
      if (at !== -1) remove.add(at);
      continue;
    }
    if (!valid[name](value)) continue;
    let line = lineFor[name](value);
    if (name === 'strum' && at !== -1) {
      // keep a time or feel in front of the old pattern unless the new one has its own
      const old = lines[at].match(PATTERN_RE)[1].trim();
      const keep = old.match(/^((?:\d{1,2}\s*\/\s*\d{1,2}\s+)?(?:(?:light\s+swing|swing|shuffle|straight)\s+)?)/i)[1];
      if (keep && !/^(\d|light|swing|shuffle|straight)/i.test(String(value).trim())) line = `{${keep}${String(value).trim()}}`;
    }
    if (at !== -1) out[at] = line;
    else insert.push(line);
  }
  // new lines go after any {tempo}/{time}/{x_display} lines already at the top
  let insertAt = from;
  while (insertAt < head && isHeaderDirective(out[insertAt])) insertAt += 1;
  const result = [];
  for (let i = 0; i < out.length; i += 1) {
    if (i === insertAt) result.push(...insert);
    if (!remove.has(i)) result.push(out[i]);
  }
  if (insertAt >= out.length) result.push(...insert);
  if (!hadMusicLines && !source.trim() && insert.length) return insert.join(nl) + nl;
  return result.join(nl);
}

/**
 * An older song: its tempo, time and own strum were in song.ini. Move them into the text (a
 * value the text already has stays as the text has it) and take them out of the settings.
 *   ini: the song's settings as read from song.ini, before anything was filled in
 *   pattern(beats, style, custom): the strum for a strum setting (playback-schedule's defaultPattern)
 * -> { text, settings, moved: ['tempo', 'time', 'strum'] }
 */
function moveSettingsIntoText(text, ini = {}, { pattern = null } = {}) {
  const settings = JSON.parse(JSON.stringify(ini || {}));
  const song = settings.song || {};
  const playback = settings.playback || {};
  const now = readSongHeader(text);
  const changes = {};
  const moved = [];
  const tempo = Math.round(Number(song.tempo));
  if (song.tempo !== undefined && now.tempo === null && tempo >= 40 && tempo <= 240) { changes.tempo = tempo; moved.push('tempo'); }
  const beats = beatsFromTime(song.beats_per_bar);
  if (song.beats_per_bar !== undefined && now.beats === null && beats) { changes.time = beats; moved.push('time'); }
  if (playback.default_strum !== undefined && now.strum === null && typeof pattern === 'function') {
    const strum = pattern(beats || now.beats || 4, playback.default_strum, playback.custom_strum || '');
    if (strum) { changes.strum = strum; moved.push('strum'); }
  }
  delete song.tempo;
  delete song.beats_per_bar;
  delete playback.default_strum;
  delete playback.custom_strum;
  if (settings.playback && !Object.keys(settings.playback).length) delete settings.playback;
  const out = moved.length ? setSongHeader(text, changes) : String(text ?? '');
  return { text: out, settings, moved };
}

module.exports = {
  readSongHeader,
  setSongHeader,
  moveSettingsIntoText,
  isHeaderDirective,
  isCustomDirective,
  timeChange,
  songHeadEnd,
  isPatternLine,
  beatsFromTime,
  timeLabel,
  DISPLAYS
};
