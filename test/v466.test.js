// 4.66: a features table (one list, web/features.js), and "Add songs from the web" as the main way in
const assert = require('assert');
const fs = require('fs');
const path = require('path');

function test(name, fn) {
  try { fn(); console.log(`✓ ${name}`); } catch (error) { console.error(`✗ ${name}`); throw error; }
}
const ROOT = path.join(__dirname, '..');
// Windows checks files out with \r\n line endings (core.autocrlf): read them as \n, as the build writes them
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\r\n/g, '\n');
const FEATURES = require('../web/features');
const pages = require('../web/pages');
const home = read('site/index.html');
const readme = read('README.md');
const html = read('index.html');
const app = read('web/app.html');

test('features: getting songs in comes first; every row says what each app does', () => {
  assert.strictEqual(FEATURES.SECTIONS[0].title, 'Get songs in');
  assert.strictEqual(FEATURES.SECTIONS[0].rows[0].f, 'Paste a chord sheet from any website');
  for (const s of FEATURES.SECTIONS) {
    assert.ok(s.link && s.rows.length, s.title);
    for (const r of s.rows) {
      for (const app of ['web', 'desktop']) assert.ok(r[app] === true || r[app] === false || (typeof r[app] === 'string' && r[app]), `${r.f}: ${app}`);
    }
  }
});

test('features: works offline and no account are features, and on the home page', () => {
  const rows = FEATURES.SECTIONS.flatMap((s) => s.rows);
  for (const f of ['Works offline', 'No account needed, no adverts', 'Free and open source']) {
    const row = rows.find((r) => r.f === f);
    assert.ok(row && row.home && row.web && row.desktop, f);
  }
});

test('features: what the web player lacks is marked, not hidden', () => {
  const rows = FEATURES.SECTIONS.flatMap((s) => s.rows);
  for (const f of ['Songbook PDFs of a setlist, with a cover and contents'])   // 4.99.11: Loop a part is in the web player too (Repeat it)
  assert.strictEqual(rows.find((r) => r.f === f).web, false, f);
  // 4.90: setlists are in the web player too
  assert.ok(FEATURES.featureList('web').some((f) => f.startsWith('Setlists')));
  assert.ok(FEATURES.featureList('desktop').some((f) => f.startsWith('Setlists')));
});

test('home page and README tables are up to date with web/features.js', () => {
  assert.strictEqual(pages.withFeatures(home, 'home'), home, 'run node web/make.js');
  assert.strictEqual(pages.withFeatures(readme, 'readme'), readme, 'run node web/make.js');
  assert.match(home, /<div class="f-list f-routes">/);  // 4.99.13: the four routes // 4.68: cards on the home page; 4.95: a plain list
  assert.match(readme, /\| Paste a chord sheet from any website \| ✓ \| ✓ \|/);
});

test('home page: structured data lists each app\'s features', () => {
  assert.ok(home.includes(`"featureList": ${JSON.stringify(FEATURES.featureList('desktop'))}`));
  assert.ok(home.includes(`"featureList": ${JSON.stringify(FEATURES.featureList('web'))}`));
});

test('the start: what it is, free, offline, no account (4.95: plain words)', () => {
  const h1 = 'ukemusic: chord sheets, play-along and practice for the ukulele';
  assert.ok(home.includes(`<h1>${h1}</h1>`));
  assert.ok(readme.includes(h1));
  assert.match(home, /Works offline\. No account and no adverts\./);
});

test('site: Features first in the menu; songs page is "Add songs"', () => {
  assert.strictEqual(pages.FEATURES_PAGE.file, 'features.html');
  assert.match(home, /<a class="opt" href="features\.html">Features<\/a>/);
  assert.match(home, />Add songs</);
  assert.ok(!/>Your songs<\/a>/.test(home));
});

test('songs page: paste from a website first, then the other ways in', () => {
  const src = read('web/pages.js');
  const i = src.indexOf("title: 'Add songs from the web'");
  assert.ok(i > 0);
  const page = src.slice(i);
  const order = ['Paste from a website', 'Get the song ready to play with AI Helper', 'More ways in', 'Your club'].map((t) => page.indexOf(t));
  assert.ok(order.every((n, k) => n > 0 && (k === 0 || n > order[k - 1])), order.join(','));
});

test('web player: Paste from a website (4.94: the first of New song\'s choices) makes a song in your instrument', () => {
  assert.ok(app.indexOf('id="pasteSongBtn"') > app.indexOf('<dialog id="newWayDialog"') && app.indexOf('id="pasteSongBtn"') < app.indexOf('id="writeSongBtn"'));
  assert.match(app, /<dialog id="pasteSongDialog">/);
  assert.match(app, /U\.songFiles\.songFromText\(`\$\{title\}\.txt`, raw\)/);
  assert.match(app, /instrument: myInstrument\(\)/);
});

test('desktop library: Paste from a website, the first of New song\'s choices (4.94)', () => {
  assert.ok(html.indexOf('id="libPaste"') > html.indexOf('<dialog id="newSongDialog"') && html.indexOf('id="libPaste"') < html.indexOf('id="libWrite"'));
  assert.match(html, /id="libNew" class="library-new" type="button" aria-haspopup="dialog"/);
  assert.match(html, /getElementById\('libPaste'\)\?\.addEventListener\('click', \(\) => \{ newSongDialog\.close\(\); fromLibrary\(pasteNewSong\); \}\)/);
});

console.log('v4.66 tests passed');
