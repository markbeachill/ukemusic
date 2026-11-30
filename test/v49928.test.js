// 4.99.28: the song's text is the one place for its tempo, time and strum
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { test } = require('node:test');
const H = require('../src/song-header');
const lib = require('../src/song-library');
const { parse } = require('../src/parser');
const { renderHtml } = require('../src/renderer-html');
const { buildSchedule, defaultPattern } = require('../src/playback-schedule');
const lc = require('../src/chord-library');

const read = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8').replace(/\r\n/g, '\n');
const SONG = '--START MUSIC--\n{tempo: 84}\n{time: 3/4}\n{D>DD}\n[[Verse 1]]\nA[C]mazing [F]grace\n--END MUSIC--\n';

test('the song\'s tempo, time and strum are read from its text', () => {
  assert.deepEqual(H.readSongHeader(SONG), { tempo: 84, beats: 3, time: '3/4', strum: 'D>DD', display: [] });
  // no {time}: the time in front of the first pattern is the song's
  assert.equal(H.readSongHeader('--START MUSIC--\n{6/8 D>DDD>DD}\n[Am]x\n--END MUSIC--').beats, 6);
  // a pattern after the words start isn't the song's strum
  assert.equal(H.readSongHeader('--START MUSIC--\n[C]x\n{D-DU}\n--END MUSIC--').strum, null);
  // out of range: not used
  assert.equal(H.readSongHeader('{tempo: 999}').tempo, null);
  assert.deepEqual(H.readSongHeader('{x_display: strum-plus}').display, ['strum-plus']);
});

test('the controls change the lines where they are, or add them at the top', () => {
  const changed = H.setSongHeader(SONG, { tempo: 96, time: 4, strum: 'D-DU-UDU' });
  assert.equal(changed, '--START MUSIC--\n{tempo: 96}\n{time: 4/4}\n{D-DU-UDU}\n[[Verse 1]]\nA[C]mazing [F]grace\n--END MUSIC--\n');
  const plain = '--START MUSIC--\n[C]x\n--END MUSIC--\n';
  assert.equal(H.setSongHeader(plain, { tempo: 120, time: '6/8', strum: 'D>DDD>DD' }), '--START MUSIC--\n{tempo: 120}\n{time: 6/8}\n{D>DDD>DD}\n[C]x\n--END MUSIC--\n');
  assert.equal(H.setSongHeader(SONG, { tempo: null }), SONG.replace('{tempo: 84}\n', ''));
  // a time or feel in front of the old strum stays
  assert.equal(H.setSongHeader('{3/4 swing D-DUDU}\nx', { strum: 'D-D-D-' }), '{3/4 swing D-D-D-}\nx');
  // \r\n stays \r\n
  assert.equal(H.setSongHeader('[C]x\r\n', { tempo: 90 }), '{tempo: 90}\r\n[C]x\r\n');
});

test('the lines take no room on the sheet, and playback uses them', () => {
  const ir = parse(SONG);
  assert.ok(!ir.some((n) => /tempo|time/.test(String(n.content))), 'no node for {tempo} or {time}');
  assert.ok(!ir.some((n) => n.warnings && n.warnings.length));
  const head = H.readSongHeader(SONG);
  const s = buildSchedule(ir, { library: lc.getBuiltInLibrary('soprano'), tempo: head.tempo, beatsPerBar: head.beats, countIn: false });
  assert.equal(s.tempo, 84);
  assert.equal(s.beatsPerBar, 3);
  assert.doesNotMatch(renderHtml(ir, {}), /tempo: 84|x_display/);
});

test('an older song.ini moves into the text once, and the text wins', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'uke49928-'));
  const folder = path.join(root, 'Old Song');
  fs.mkdirSync(folder);
  fs.writeFileSync(path.join(folder, 'Old Song-song.txt'), '--START MUSIC--\n[[Verse]]\n[C]one\n--END MUSIC--\n');
  fs.writeFileSync(path.join(folder, 'song.ini'), '[song]\ntempo = 72\nbeats_per_bar = 3\nkey = C\nsettings_format = 2\n[playback]\ndefault_strum = island\nswing = swing\n');
  const song = lib.readSong(folder);
  assert.equal(song.content, '--START MUSIC--\n{tempo: 72}\n{time: 3/4}\n{D-DUDU}\n[[Verse]]\n[C]one\n--END MUSIC--\n');
  const ini = fs.readFileSync(path.join(folder, 'song.ini'), 'utf8');
  assert.doesNotMatch(ini, /tempo|beats_per_bar|default_strum/);
  assert.match(ini, /key = C/);
  assert.match(ini, /swing = swing/);
  assert.equal(lib.songHistory(folder).length, 1, 'the song as it was is kept');
  // once: reading again changes nothing
  assert.equal(lib.readSong(folder).content, song.content);
  assert.equal(lib.songHistory(folder).length, 1);
  // the text wins: a song whose words have their own time and strum keeps them
  fs.writeFileSync(path.join(folder, 'song.ini'), '[song]\ntempo = 72\nbeats_per_bar = 4\n[playback]\ndefault_strum = island\n');
  fs.writeFileSync(path.join(folder, 'Old Song-song.txt'), '--START MUSIC--\n{3/4 D-DUDU}\n[C]one\n--END MUSIC--\n');
  assert.equal(lib.readSong(folder).content, '--START MUSIC--\n{tempo: 72}\n{3/4 D-DUDU}\n[C]one\n--END MUSIC--\n');
  fs.rmSync(root, { recursive: true, force: true });
});

test('moveSettingsIntoText: a song\'s own strum becomes its first pattern', () => {
  const r = H.moveSettingsIntoText('[C]x', { song: { tempo: 100, key: 'C' }, playback: { default_strum: 'custom', custom_strum: 'D-D-DUDU' } }, { pattern: defaultPattern });
  assert.equal(r.text, '{tempo: 100}\n{D-D-DUDU}\n[C]x');
  assert.deepEqual(r.settings, { song: { key: 'C' } });
  assert.deepEqual(r.moved, ['tempo', 'strum']);
});

test('{x_display: strum-plus}: the strum again under each heading, only where strums are shown', () => {
  const text = '--START MUSIC--\n{x_display: strum-plus}\n{D-DU-UDU}\n[[Verse 1]]\n[C]one\n\n[[Chorus]]\n[F]two\n\n[[Bridge]]\n{D-D-D-D-}\n[G]three\n--END MUSIC--';
  const reminders = (ir) => ir.filter((n) => n.reminder).map((n) => n.content);
  assert.deepEqual(reminders(parse(text)), ['D-DU-UDU'], 'not straight after the strum, not where a section has its own');
  assert.deepEqual(reminders(parse(text, { rhythmEnabled: false })), []);
  assert.deepEqual(reminders(parse(text.replace('{x_display: strum-plus}\n', ''))), []);
  assert.match(renderHtml(parse(text), { strumStyle: 'compact' }), /strum-recall/);
});

test('both apps: the controls write the song\'s lines, and song.ini doesn\'t keep them', () => {
  const desktop = read('index.html');
  assert.ok(desktop.includes("const TEXT_SETTINGS = { 'song.tempo': 'tempo', 'song.beats_per_bar': 'time' };"));
  assert.ok(desktop.includes('setSongText({ [TEXT_SETTINGS[dotted]]: value });'));
  assert.ok(desktop.includes('setSongText({ strum: pattern });'));
  assert.ok(desktop.includes('{tempo: 100}\n{time: 4/4}\n{D-DU-UDU}'), 'a new song starts with the lines');
  const web = read('web/app.html');
  assert.ok(web.includes("setSongText({ tempo: t });"));
  assert.ok(web.includes('moveSettingsIntoText(song);'));
  for (const p of ['song.tempo', 'song.beats_per_bar', 'playback.default_strum', 'playback.custom_strum']) {
    assert.ok(!lib.SONG_SETTING_PATHS.includes(p), p);
    assert.ok(lib.MOVED_TO_TEXT_PATHS.includes(p), p);
  }
  // the songs that come with ukemusic have them in their text
  const pd = path.join(__dirname, '..', 'public domain songs', 'Public Domain Songs');
  for (const name of fs.readdirSync(pd)) {
    const ini = path.join(pd, name, 'song.ini');
    if (fs.existsSync(ini)) assert.doesNotMatch(fs.readFileSync(ini, 'utf8'), /^\s*(tempo|beats_per_bar)\s*=/m, name);
  }
  assert.match(read('WRITING.md'), /## The song's tempo, time and strum/);
});
