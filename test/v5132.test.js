// 5.13.2: regressions found in the full code review.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const { test } = require('node:test');

const root = path.join(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8').replace(/\r\n/g, '\n');
const scratch = (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'uke5132-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
};
const between = (source, start, end) => {
  const at = source.indexOf(start);
  const stop = source.indexOf(end, at + start.length);
  assert.ok(at >= 0 && stop > at, start);
  return source.slice(at, stop);
};
const web = read('web/app.html');
const desktop = read('index.html');

test('a failed replacement leaves the original and the complete recovery copy', () => {
  const files = new Map([['song.txt', 'original']]);
  const io = {
    writeFileSync: (file, text) => { assert.notEqual(file, 'song.txt'); files.set(file, text); },
    renameSync: () => { throw Object.assign(new Error('locked'), { code: 'EACCES' }); },
  };
  const module = { exports: {} };
  vm.runInNewContext(read('src/safe-write.js'), {
    module, require: (name) => name === 'fs' ? io : path, process: { pid: 1 }, Buffer, Atomics: { wait() {} }
  });
  assert.throws(() => module.exports.writeFileSafe('song.txt', 'new words'), /locked/);
  assert.deepEqual([...files.values()], ['original', 'new words']);
});

test('closing after a notes write failure keeps the window open and permits retry', async () => {
  const notes = between(desktop, '        async function flushNotes()', '        // Add a dated line');
  const close = between(desktop, "case 'flush-and-close': {", "            case 'file-save-and-close':");
  const state = { song: { folder: 'Trial' } };
  let fail = true, closed = false, pending = true;
  const context = vm.createContext({
    notesWrite: null, notesPending: true, notesTimer: 0, notesEditor: { value: 'My notes' },
    notesStatus: {}, clearTimeout() {}, state,
    window: {
      ukemusic: {
        writeNotes: async () => { if (fail) throw new Error('disk full'); },
        setNotesPending: (value) => { pending = value; }
      },
      ukemusicLogError() {},
      close() { closed = true; },
    }
  });
  const handler = vm.runInContext(notes + '\n(async () => { switch (1) { ' + close.replace("case 'flush-and-close':", 'case 1:') + ' } })', context);
  await handler();
  assert.equal(closed, false);
  assert.equal(pending, true);
  fail = false;
  await handler();
  assert.equal(closed, true);
  assert.equal(pending, false);
});

test('legacy web songs migrate alongside existing records and survive a failed write', async () => {
  const source = between(web, '    if (await idb.open()) {', '    // 4.69: the built-in songs');
  const disk = new Map([['present', { id: 'present' }]]);
  let legacy = [{ id: 'new' }, { id: 'present' }], fail = true;
  const migrate = () => vm.runInNewContext('(async () => {' + source + '})()', {
    songs: new Map(), clean: (song) => song,
    local: { get: () => legacy }, localStorage: { removeItem: () => { legacy = []; } },
    idb: { open: async () => true, all: async () => [...disk.values()],
      put: async (song) => { if (fail) throw new Error('quota'); disk.set(song.id, song); } }
  });
  await migrate();
  assert.equal(legacy.length, 2);
  assert.equal(disk.size, 1);
  fail = false;
  await migrate();
  assert.equal(legacy.length, 0);
  assert.deepEqual([...disk.keys()], ['present', 'new']);
});

test('Dropbox retries failed archives without dropping a new deletion queued mid-sync', async () => {
  const CS = require('../src/cloud-sync');
  const source = between(web, '  async function cloudSync(', '  let browsePath');
  const root = '/Songs', folder = '/Songs/Trial';
  const listing = [{ tag: 'file', path: folder + '/Trial-song.txt', rev: '1' }];
  const info = CS.songFolders(listing, root).get(folder.toLowerCase());
  const pending = { folder, revs: info.revs };
  const newDeletion = { folder: '/Songs/Later', revs: {} };
  const cloudConf = { root, deleted: [pending] };
  let tries = 0;
  const sync = vm.runInNewContext(source + '\ncloudSync', {
    CS, cloudConf, cloud: {}, songs: new Map(), navigator: { onLine: true }, view: {}, edit: {},
    cloudOn: () => true, dbxList: async () => listing, setCloudState() {}, renderLibrary() {}, toast() {},
    saveCloud() {}, syncSetlists: async () => {}, syncPractice: async () => {},
    dbxMove: async () => {
      if (++tries === 1) throw new Error('temporary failure');
      cloudConf.deleted.push(newDeletion);
    }
  });
  await sync();
  assert.deepEqual(Array.from(cloudConf.deleted), [pending]);
  await sync();
  assert.deepEqual(Array.from(cloudConf.deleted), [newDeletion]);
});

test('case-only setlist rename and a colliding ChordPro import preserve existing lists', (t) => {
  const dir = scratch(t), library = path.join(dir, 'library'), source = path.join(dir, 'import');
  const group = path.join(source, 'Gig');
  fs.mkdirSync(library);
  fs.mkdirSync(group, { recursive: true });
  const setlists = require('../src/setlists');
  setlists.writeSetlist(library, 'Gig', ['Original']);
  const renamed = setlists.writeSetlist(library, 'gig', ['Original'], { oldName: 'Gig' });
  assert.deepEqual(renamed.songs, ['Original']);
  fs.writeFileSync(path.join(source, 'one.cho'), '{title: First trial}\n[C]Made-up words');
  fs.writeFileSync(path.join(group, 'two.cho'), '{title: Second trial}\n[G]Made-up words');
  require('../src/chordpro-import').importFolder(source, library);
  assert.deepEqual(setlists.readSetlist(library, 'gig').songs, ['Original']);
  assert.deepEqual(setlists.readSetlist(library, 'Gig (2)').songs, ['Second trial']);
});

test('web imports distinguish similar titles and changed saved settings', () => {
  const { planImport } = require('../src/song-files');
  const current = { title: 'A-B', text: '[C]Made-up words', settings: { playback: { custom_strum: 'DDDD' } } };
  const changed = { ...current, settings: { playback: { custom_strum: 'D-DU-UDU' } } };
  const other = { ...current, title: 'A B' };
  const plan = planImport([current], [changed, other]);
  assert.deepEqual(plan.add, [other]);
  assert.deepEqual(plan.update.map((item) => item.what), [['details']]);
  assert.deepEqual(plan.missing, []);
});

test('the web Session screen keeps each available song with its own key, capo, and instrument', () => {
  const sessionSong = between(web, '  function sessionSong(', '  let session =');
  const open = between(web, '  function openSession({ stand', '  const queueDialog');
  const song = { id: 'here', title: 'Here', text: 'Trial' };
  let options, hidesCommon;
  vm.runInNewContext(sessionSong + open + "\nopenSession({ list: [{ id: 'gone', shift: 5 }, { id: 'here', shift: 0 }] });", {
    stop() {}, closeSession() {}, getSong: (id) => id === 'here' ? song : null, view: {}, look: {},
    prefs: () => ({ transpose: 3, capo: 2, instrument: 'guitar' }), played: (text) => text, parserOptions: {},
    songKey: () => null, hideCommon: () => true, library: () => ({}), U: { sessionSongFromText: (_text, input) => { options = input; return {}; }, sessionCss: () => '' },
    UkeSessionScreen: { create: () => ({ show: ({ songs }) => { hidesCommon = songs[0].hideCommon; } }) },
    UkeSongUI: { enterOverlay() {} }, $: () => ({ setAttribute() {} }), document: { addEventListener() {} },
    isDark: () => false, innerWidth: 800, innerHeight: 600, sessionKeys() {}
  });
  assert.equal(options.semitones, 0);
  assert.equal(options.capo, 2);
  assert.equal(options.instrument, 'guitar');
  assert.equal(hidesCommon, true);
});

test('an unreadable practice file survives and distinct practice sessions count toward a merged total', (t) => {
  const dir = scratch(t), pp = require('../src/practice-progress');
  const file = path.join(dir, pp.FILE), damaged = '{"log":[{"id":"old"}],';
  fs.writeFileSync(file, damaged);
  assert.throws(() => pp.writeProgress(dir, pp.readProgress(dir)), SyntaxError);
  assert.equal(fs.readFileSync(file, 'utf8'), damaged);
  const a = pp.emptyProgress(), b = pp.emptyProgress();
  const date = '2026-12-05';
  pp.logSession(a, 'downs', { date, seconds: 30, time: '09:00' });
  pp.logSession(b, 'downs', { date, seconds: 45, time: '09:02' });
  const together = pp.mergeProgress(a, b);
  assert.equal(together.exercises.downs.sessions, 2);
  assert.equal(together.exercises.downs.seconds, 75);
  assert.deepEqual(pp.mergeProgress(together, a).exercises, together.exercises);
  assert.deepEqual(require('../src/practice-plan').trend({ log: [{ date, id: 'one-minute', score: 0 }] }, 'one-minute'), [{ date, value: 0, kind: 'score' }]);
});

test('a pending playback request cannot restart after Stop', async () => {
  const window = { setInterval: () => 1, requestAnimationFrame: () => 1 };
  vm.runInNewContext(read('src/playback-audio.js'), { window, setTimeout: () => 1 });
  const player = new window.UkePlayer();
  let finish;
  const audio = { state: 'suspended', currentTime: 0, resume: () => new Promise((resolve) => {
    finish = () => { audio.state = 'running'; resolve(); };
  }) };
  player.ensureContext = () => audio;
  const start = player.play({ events: [], bars: [], duration: 1 });
  player.stop();
  finish();
  await start;
  assert.equal(player.playing, false);
});

test('timed tab preserves its meter, and chord spellings transpose', () => {
  const fence = String.fromCharCode(96).repeat(3);
  const bar = '|0-----|0-----|0-----|0-----|';
  const tune = [fence + 'tab 3/4', ...['A', 'E', 'C', 'G'].map((s) => s + bar), fence, '[C]Words'].join('\n');
  const { songSlots } = require('../src/playback-schedule');
  const { slots } = songSlots(require('../src/parser')(tune));
  assert.deepEqual(slots.map((slot) => slot.beats), [3, 3, 3, 3, 4]);
  assert.equal(require('../src/transpose').transposeChord('Cb/Fb', 1), 'C/F');
});

test('copying lyrics, picking exports, full strum lists, and release notes', () => {
  const { convertChordSheet } = require('../src/chord-sheet');
  const chart = convertChordSheet('C             G\nChorus of voices singing').text;
  assert.equal(chart.replace(/\[[A-G]\]/g, ''), 'Chorus of voices singing');
  const prompt = require('../src/ai-prompt').practicePrompt({ text: '[C]A made-up price is $$5' });
  assert.ok(prompt.includes('[C]A made-up price is $$5'));
  assert.equal(require('../src/exports-map').namedFor('Trial (pick in G).pdf', 'Trial'), true);
  const strums = require('../src/my-strums');
  const full = Array.from({ length: strums.MAX }, (_, i) => ({ name: 'Trial ' + i, beats: 4, pattern: 'DDDD' }));
  assert.equal(strums.saveStrum(full, { name: 'New', beats: 4, pattern: 'DUDU' }), null);
  assert.equal(strums.saveStrum(full, { name: 'Trial 0', beats: 4, pattern: 'DUDU' }).at(-1).pattern, 'DUDU');
  const { notesFor } = require('../tools/release-notes');
  assert.equal(notesFor('## v5.13.2-rc.1\nPreview\n## v5.13.2\nStable', 'v5.13.2'), 'Stable');
});

test('Stage PDF does not split off a one-line or blank continuation', () => {
  const source = read('src/two-pager.js');
  assert.match(source, /visible\(lines\.slice\(hi\)\) < 2/);
});

