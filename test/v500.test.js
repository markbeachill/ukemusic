// 5.0.0: the checks before a major version (code, UI and website reviews).
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\r\n/g, '\n');
function test(name, fn) {
  try { fn(); console.log(`✓ ${name}`); } catch (error) { console.error(`✗ ${name}`); throw error; }
}

const header = require('../src/song-header');
const parse = require('../src/parser');

const SONG = '--START MUSIC--\n{tempo: 90}\n{D-DU-UDU}\n[[Verse]]\n[C]Hello [G]there\n{time: 3/4}\n[[Waltz]]\n[F]one two [C]three\n--END MUSIC--\n';

test('a {time} line after the words start is a time change there, not the song\'s time', () => {
  const h = header.readSongHeader(SONG);
  assert.strictEqual(h.tempo, 90);
  assert.strictEqual(h.time, null, 'the song itself has no time line in its head');
  assert.strictEqual(h.strum, 'D-DU-UDU');
  const rhythms = parse(SONG, { rhythmEnabled: true }).filter((n) => n.type === 'rhythm').map((n) => n.content);
  assert.deepStrictEqual(rhythms, ['D-DU-UDU', '3/4'], 'played and shown like {3/4}');
});

test('the Time box writes the song\'s own {time} at the top and leaves the change alone', () => {
  const out = header.setSongHeader(SONG, { time: 4 });
  assert.ok(out.startsWith('--START MUSIC--\n{tempo: 90}\n{time: 4/4}\n{D-DU-UDU}\n'), out);
  assert.ok(out.includes('[G]there\n{time: 3/4}\n[[Waltz]]'), out);
  assert.strictEqual(header.readSongHeader(out).time, '4/4');
});

test('a {time} in the head is still the song\'s time, and hidden from the sheet', () => {
  const song = '--START MUSIC--\n{time: 3/4}\n{D-DU}\n[[V]]\n[C]x\n--END MUSIC--\n';
  assert.strictEqual(header.readSongHeader(song).time, '3/4');
  assert.deepStrictEqual(parse(song, { rhythmEnabled: true }).filter((n) => n.type === 'rhythm').map((n) => n.content), ['D-DU']);
});

test('an older song.ini time still moves into the head when the text only has a change further down', () => {
  const moved = header.moveSettingsIntoText(SONG, { song: { beats_per_bar: 6 } });
  assert.deepStrictEqual(moved.moved, ['time']);
  assert.strictEqual(header.readSongHeader(moved.text).time, '6/8');
  assert.ok(moved.text.includes('{time: 3/4}\n[[Waltz]]'));
});

test('greyed buttons say why (UI review A4)', () => {
  const html = read('index.html');
  for (const id of ['stopButton', 'pickStopButton', 'removeVersionButton', 'rekeyButton', 'historyRestore', 'aiReviewUse', 'titleOk']) {
    assert.match(html, new RegExp(`id="${id}" data-why-disabled="[^"]{8,}"`), id);
  }
  assert.ok(html.includes("new MutationObserver((changes) => { for (const c of changes) why(c.target); })"));
  assert.ok(html.includes("'This song has no tab of its own to learn in steps'"));
});

test('a ribbon tab folds its groups when it is shown (UI review E4)', () => {
  const html = read('index.html');
  const start = html.indexOf('function showRibbon(');
  const show = html.slice(start, html.indexOf('\n        }\n', start));
  assert.ok(show.includes('foldRibbon();'), 'showRibbon folds the tab it shows');
});

test('ribbon tooltips are 80 characters or fewer (UI review D1)', () => {
  const html = read('index.html');
  const ribbon = html.slice(html.indexOf('<nav class="ribbon'), html.indexOf('</nav>', html.indexOf('<nav class="ribbon')));
  const long = [...ribbon.matchAll(/title="([^"]*)"/g)].map((m) => m[1]).filter((t) => t.length > 80);
  assert.deepStrictEqual(long, []);
});

test('"New here? Open Amazing Grace and press Play." in both apps until a song is played (UI review D5)', () => {
  const html = read('index.html');
  assert.ok(html.includes('id="libFirstHint"') && html.includes("if (playing && typeof endFirstHint === 'function') endFirstHint();"));
  const web = read('web/app.html');
  assert.ok(web.includes('id="firstHint"') && web.includes("if (!local.get('firstHintDone', false)) endFirstHint();"));
  assert.ok(web.includes("!$('instrumentAsk').hidden"), 'not beside the first-visit question');
});

test('the website says how to open the Mac app on macOS 15 and later', () => {
  const home = read('site/index.html');
  assert.ok(home.includes('<em>Open Anyway</em>') && home.includes('xattr -cr /Applications/ukemusic.app'));
});

test('the iPhone UI review opens ⋯ before the buttons kept there', () => {
  const web = read('tools/ui-review/web.js');
  assert.ok(web.includes("await extra('#accompanimentBtn')") && web.includes("await extra('#sessionBtn')"));
});

test('the Session screen picture allows for Windows display scaling', () => {
  const tool = read('tools/site-pictures.js');
  assert.ok(tool.includes("await shot('session-setlist', win, { x: 0, y: 0, width: want[0], height: want[1] });"));
});

test('5.0.0: version, release notes and handover', () => {
  assert.strictEqual(require('../package.json').version, '5.0.0');
  const lock = require('../package-lock.json');
  assert.strictEqual(lock.version, '5.0.0');
  assert.strictEqual(lock.packages[''].version, '5.0.0');
  assert.match(read('CHANGELOG.md'), /^## v5\.0\.0 · /m);
  assert.match(read('HANDOVER.md'), /^\| 5\.0\.0 \|/m);
});
