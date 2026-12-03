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

test('5.2.1: the AI chat fills in the timing a web sheet leaves out (ready to practise first, tidy second)', () => {
  const pages = read('web/pages.js');
  const ai = pages.slice(pages.indexOf('<section id="ai">'));
  assert.match(ai, /<h2>Fill in what the chord sheet leaves out, with an AI chat<\/h2>/);
  assert.match(ai, /very often don't work in ukemusic as they are/);
  assert.ok(ai.indexOf('id="aiPracticePrompt"') < ai.indexOf('id="aiPrompt"'), 'ready to practise before tidy');
  assert.doesNotMatch(pages, /Tidy a chord sheet with an AI chat/);
  const app = read('web/app.html');
  assert.ok(app.indexOf('id="aiPracticeBtn"') < app.indexOf('id="aiPromptBtn"'));
  const html = read('index.html');
  assert.ok(html.indexOf('id="convertAiPractice"') < html.indexOf('id="convertAiPrompt"'));
  assert.match(read('web/features.js'), /AI prompts to fill in the bars, strum and tempo a chord sheet leaves out/);
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'docs', 'explanation', 'the-chord-sheet-gap.md')));
});
