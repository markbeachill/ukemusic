// 5.2.0: the offline copy fetches only what changed, Check for new versions, the Library screen,
// About moves to the foot of Settings' list, the song's column hidden at first, and zoom for the sheet.
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\r\n/g, '\n');
function test(name, fn) {
  try { fn(); console.log(`✓ ${name}`); } catch (error) { console.error(`✗ ${name}`); throw error; }
}

const DESKTOP = read('index.html');
const MAIN = read('main.js');
const updates = require('../src/app-updates');
const web = require('../src/web-songs');
const F = require('../src/feature-levels');

test('the starter songs file has no build time, so the same songs make the same file', () => {
  const songs = [{ title: 'Amazing Grace', content: '[C]Amazing', settings: {} }];
  const a = JSON.stringify(web.buildWebSongs(songs, { appVersion: '5.2.0', exported: '' }));
  const b = JSON.stringify(web.buildWebSongs(songs, { appVersion: '5.2.0', exported: '' }));
  assert.strictEqual(a, b);
  assert.match(read('web/make.js'), /buildWebSongs\(songs, \{ appVersion: version, exported: '' \}\)/);
});

test('the offline copy knows each file\'s fingerprint and keeps the files that haven\'t changed', () => {
  const make = read('web/make.js');
  assert.match(make, /const hashes = Object\.fromEntries\(files\.map\(\(f\) => \[f, fingerprint\(f\)\]\)\);/);
  assert.match(make, /replace\('__FILES__', JSON\.stringify\(hashes\)\)/);
  const sw = read('web/sw-template.js');
  assert.match(sw, /const HASHES = __FILES__;/);
  assert.match(sw, /if \(o\.hashes\[file\] !== HASHES\[file\]\) continue;/, 'an unchanged file comes from the old copy');
  assert.match(sw, /await cache\.put\(LIST, new Response\(JSON\.stringify\(HASHES\)/, 'each copy keeps its list');
  assert.match(sw, /event\.waitUntil\(fillCopy\(\)\.then\(\(\) => self\.skipWaiting\(\)\)\)/);
  // the template still runs once filled in
  const filled = sw.replace('__VERSION__', 'x').replace('__FILES__', JSON.stringify({ './': 'a', 'index.html': 'a' }));
  const listeners = {};
  new Function('self', 'caches', filled)({ addEventListener: (k, fn) => { listeners[k] = fn; }, location: { origin: 'https://example.com' } }, {});
  assert.deepStrictEqual(Object.keys(listeners).sort(), ['activate', 'fetch', 'install']);
});

test('versions compare as numbers, and GitHub\'s answer becomes plain words', () => {
  assert.deepStrictEqual(updates.parseVersion('v5.2.0'), [5, 2, 0]);
  assert.strictEqual(updates.parseVersion('latest'), null);
  assert.strictEqual(updates.compareVersions('5.2.0', 'v5.10.0'), -1);
  assert.strictEqual(updates.compareVersions('5.2.0', '5.2.0'), 0);
  assert.strictEqual(updates.compareVersions('5.2.1', '5.2.0'), 1);
  const newer = updates.versionCheck('5.2.0', { tag_name: 'v5.3.0' });
  assert.ok(newer.ok && newer.newer && newer.latest === '5.3.0' && newer.url === updates.DOWNLOAD_PAGE, JSON.stringify(newer));
  assert.strictEqual(newer.message, 'ukemusic 5.3.0 is out (you have 5.2.0).');
  const same = updates.versionCheck('5.2.0', { tag_name: 'v5.2.0' });
  assert.ok(same.ok && !same.newer);
  assert.strictEqual(same.message, 'You have the newest version (5.2.0).');
  assert.ok(updates.versionCheck('5.3.0', { tag_name: 'v5.2.0' }).newer === false, 'a build newer than the release is up to date');
  assert.strictEqual(updates.versionCheck('5.2.0', {}).ok, false);
  assert.strictEqual(updates.tagFromUrl('https://github.com/markbeachill/ukemusic/releases/tag/v5.2.0'), 'v5.2.0');
  assert.strictEqual(updates.tagFromUrl('https://github.com/markbeachill/ukemusic/releases'), '');
  assert.strictEqual(updates.RELEASES_API, 'https://api.github.com/repos/markbeachill/ukemusic/releases/latest');
});

test('Help → Check for New Versions and the About box ask, only when pressed', () => {
  assert.match(MAIN, /\{ label: 'Check for New Versions…', click: \(\) => sendMenuAction\('check-version'\) \}/);
  assert.match(MAIN, /handle\('app:checkNewVersion', async \(\) => \{/);
  assert.match(read('src/preload.js'), /checkNewVersion: \(\) => ipcRenderer\.invoke\('app:checkNewVersion'\)/);
  assert.match(DESKTOP, /<button id="aboutCheckButton" type="button"[^>]*>Check for new versions<\/button>/);
  assert.match(DESKTOP, /case 'check-version':   \/\/ 5\.2\n\s*openAbout\(\);\n\s*checkNewVersion\(\);/);
  assert.ok(!/checkNewVersion\(\);\n\s*\}\)\(\)/.test(DESKTOP), 'no check at start');
});

test('About is at the foot of Settings\' list, not a button in its header', () => {
  assert.ok(!DESKTOP.includes('id="aboutButton"'));
  assert.ok(DESKTOP.includes("about.id = 'settingsAbout'"));
  assert.ok(DESKTOP.includes("about.addEventListener('click', () => window.ukemusicAbout());"));
});

test('Library, beside Settings, opens a screen; the folder and the switcher are gone from the top', () => {
  const bar = DESKTOP.match(/<header class="library-bar">[\s\S]*?<\/header>/)[0];
  assert.match(bar, /<button id="libLibraryButton" class="appbar-button" type="button" data-icon="folder"[^>]*>Library<\/button>\n\s*<button id="libSettingsButton"/);
  assert.ok(!/data-feature/.test(bar.match(/<button id="libLibraryButton"[^>]*>/)[0]), 'in the simple view too');
  assert.ok(!bar.includes('libFolder') && !DESKTOP.includes('id="libSwitch"'));
  const screen = DESKTOP.match(/<dialog id="libraryScreen"[\s\S]*?<\/dialog>/)[0];
  for (const id of ['libFolder', 'libOpenFolder', 'libScreenList', 'libScreenNew', 'libScreenAdd', 'libScreenOpenPack', 'libScreenShare', 'libScreenChordPro', 'libScreenFit', 'libExportAll']) assert.ok(screen.includes(`id="${id}"`), id);
  assert.match(screen, /<button id="libOpenFolder" type="button"/, 'Open library folder is for everyone');
  assert.match(screen, /<section class="ls-group" data-feature="libraries">\n\s*<h3>Your libraries<\/h3>/);
  assert.ok(!DESKTOP.includes('function openLibraryMenu'), 'the old menu has gone');
  assert.match(DESKTOP, /document\.getElementById\('libLibraryButton'\)\.addEventListener\('click', openLibraryScreen\);/);
});

test('reading a song, the column beside the sheet is hidden until you press Show', () => {
  assert.ok(DESKTOP.includes('if (songPanelChoice() === null) setSongPanelClosed(true, { remember: false });'));
});

test('zoom the chord sheet on screen: − 100% + and Ctrl + mouse wheel; the song keeps its size', () => {
  assert.match(DESKTOP, /<span class="sheet-zoom" role="group" aria-label="Zoom the chord sheet" data-feature="sheetZoom">/);
  for (const id of ['sheetZoomOut', 'sheetZoomReset', 'sheetZoomIn']) assert.ok(DESKTOP.includes(`id="${id}"`), id);
  assert.ok(DESKTOP.includes("if (body) body.style.zoom = sheetZoom === 100 ? '' : String(sheetZoom / 100);"));
  assert.ok(DESKTOP.includes("localStorage.setItem('ukemusic.sheetZoom', String(sheetZoom))"), 'kept on this computer, not with the song');
  assert.ok(DESKTOP.includes('const per = probe.getBoundingClientRect().width / 40 / zoom;'), 'long lines split to fit the zoomed width');
  assert.ok(DESKTOP.includes('setSheetZoom(sheetZoom + (event.deltaY < 0 ? 10 : -10));'));
  assert.strictEqual(F.FEATURES.find((f) => f.id === 'sheetZoom').level, 'simple');
});

test('5.2.0: version, release notes and handover (after 5.1.0)', () => {
  assert.strictEqual(require('../package.json').version, '5.2.0');
  const lock = require('../package-lock.json');
  assert.strictEqual(lock.version, '5.2.0');
  assert.strictEqual(lock.packages[''].version, '5.2.0');
  const log = read('CHANGELOG.md');
  assert.match(log, /^## v5\.2\.0 · /m);
  assert.ok(log.indexOf('## v5.2.0 ·') < log.indexOf('## v5.1.0 ·'), 'newest first');
  assert.match(read('HANDOVER.md'), /^\| 5\.2\.0 \|/m);
  assert.match(read('HANDOVER.md'), /^\*\*Version:\*\* 5\.2\.0/m);
});
