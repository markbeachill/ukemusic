// 5.2.1: what an update keeps, explained under More in the web player and in the phone guide;
// and the update path still leaves the user's own data alone.
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\r\n/g, '\n');
function test(name, fn) {
  try { fn(); console.log(`✓ ${name}`); } catch (error) { console.error(`✗ ${name}`); throw error; }
}

const APP = read('web/app.html');
const GUIDE = read('docs/user-guide-phone.md');
const SW = read('web/sw-template.js');

test('More says updates keep your things, and links to the guide', () => {
  const note = APP.match(/<p id="keptNote"[^>]*>([\s\S]*?)<\/p>/);
  assert.ok(note, 'the note is there');
  assert.match(note[1], /Updates never change your songs, settings or practice/);
  assert.match(note[1], /back up or use Dropbox/);
  assert.match(note[1], /user-guide-phone\.html#guide-what-updates-keep/);
});

test('the phone guide explains what is kept, what can lose it and the safety net', () => {
  for (const h of ['### What updates keep', '### When you can lose them', '### Your safety net']) assert.ok(GUIDE.includes(h), h);
  assert.match(GUIDE, /private window/);
  assert.match(GUIDE, /Each browser and each device keeps its own copy/);
  assert.match(GUIDE, /Settings and Free Practice history are kept only on this device/);
});

test('an update only ever deletes the offline copy\'s own caches', () => {
  assert.match(SW, /k\.startsWith\('ukemusic-'\) && k !== CACHE && k !== FONTS/);
  assert.doesNotMatch(SW, /indexedDB|localStorage/);
  assert.doesNotMatch(APP, /store\.clear\(\)|localStorage\.clear\(\)|deleteDatabase/);
});

test('5.2.1: version, release notes and handover (after 5.2.0)', () => {
  assert.strictEqual(require('../package.json').version, '5.2.1');
  const lock = require('../package-lock.json');
  assert.strictEqual(lock.version, '5.2.1');
  assert.strictEqual(lock.packages[''].version, '5.2.1');
  const log = read('CHANGELOG.md');
  assert.match(log, /^## v5\.2\.1 · Minor updates/m);
  assert.ok(log.indexOf('## v5.2.1 ·') < log.indexOf('## v5.2.0 ·'), 'newest first');
  assert.match(read('HANDOVER.md'), /^\| 5\.2\.1 \|/m);
  assert.match(read('HANDOVER.md'), /^\*\*Version:\*\* 5\.2\.1/m);
});
