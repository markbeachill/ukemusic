// 5.8.3: My Practice's four tabs are all as wide as the tabs above them (Today, Songs and History
// were 860px, with their padding on top, so on a phone they went past the screen's edge), and a
// song's page has one button for the song: Back to the song, or Open the song from the list.
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\r\n/g, '\n');
function test(name, fn) {
  try { fn(); console.log(`✓ ${name}`); } catch (error) { console.error(`✗ ${name}`); throw error; }
}

const css = read('web/pr_css.css');
const markup = read('web/pr_markup.html');
const js = read('web/pr_js.js');

test('every tab is as wide as the tabs, padding included', () => {
  assert.doesNotMatch(css, /\.pr-routine-panel, \.pr-song-plans, \.pr-history \{ max-width/);
  assert.doesNotMatch(css, /\.pr-(routine-panel|song-plans|history)[^{]*\{[^}]*max-width: 860px/);
  assert.match(css, /\.pr-mine-panel \{ box-sizing: border-box; \}/);
});

test('a song\'s page: no ← Song practice, the song\'s button by its title', () => {
  assert.doesNotMatch(markup, /prSongBackList|← Song practice|pr-song-nav/);
  assert.doesNotMatch(js, /prSongBackList/);
  assert.doesNotMatch(css, /pr-song-nav/);
  assert.match(markup, /<div class="pr-song-head"><h2 id="prSongTitle"><\/h2><span id="prSongMeta" class="muted"><\/span><button type="button" id="prSongBackSong">/);
  assert.match(css, /\.pr-song-head #prSongBackSong \{ margin-left: auto;/);
});

test('Back to the song when you came from it, Open the song from the list', () => {
  assert.match(js, /\$p\('prSongBackSong'\)\.textContent = pr\.fromSong === p\.title \? 'Back to the song' : 'Open the song';/);
  assert.match(js, /pr\.fromSong = plan\.title;/);
  // the Songs tab, pressed again on a song's page, is the way back to the list
  assert.match(js, /if \(b\.dataset\.tab === 'songs' && pr\.mineTab === 'songs' && pr\.openSong\) \{ prShowSong\(null\); return; \}/);
});

test('the desktop app has the same My Practice (synced)', () => {
  const desk = read('index.html');
  assert.ok(desk.includes("pr.fromSong === p.title ? 'Back to the song' : 'Open the song'"));
  assert.ok(!desk.includes('prSongBackList'));
  assert.ok(desk.includes('.pr-mine-panel { box-sizing: border-box; }'));
});

test('opening another song from My Practice still asks about unsaved changes (desktop)', () => {
  const desk = read('index.html');
  const start = desk.indexOf('async function openFromLibrary(');
  assert.match(desk.slice(start, start + 600), /confirmLoseChanges\(\)/);
});

test('the web player opens one of its own songs from My Practice', () => {
  const web = read('web/app.html');
  const start = web.indexOf('window.ukemusicOpenSong = (song) => {');
  const body = web.slice(start, web.indexOf('};', start));
  assert.match(body, /if \(!getSong\(song\.id\)\)/);
  assert.doesNotMatch(body, /songs\.has\(/);
});

test('the guides say how to get back', () => {
  for (const f of ['docs/user-guide.md', 'docs/user-guide-phone.md']) {
    const text = read(f);
    assert.doesNotMatch(text, /← Song practice/, f);
    assert.match(text, /\*\*Open the song\*\*/, f);
  }
});

test('the version is 5.8.3', () => {
  assert.match(require('../package.json').version, /^5\.(8|9|\d\d)\./);   // 5.8.3 or later
  assert.match(read('CHANGELOG.md'), /^## v5\.8\.3 · /m);
  assert.match(read('HANDOVER.md'), /^\| 5\.8\.3 \|/m);
});

console.log('v5.8.3 tests passed');
