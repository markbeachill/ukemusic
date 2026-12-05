// 5.12.0: Stage PDF on 1 or 2 pages fills the page: bigger text when nothing breaks, the room
// left shared out between the lines, plain words with bold chords.
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\r\n/g, '\n');
function test(name, fn) {
  try { fn(); console.log(`✓ ${name}`); } catch (error) { console.error(`✗ ${name}`); throw error; }
}
const desk = read('index.html');
const main = read('main.js');
const src = read('src/two-pager.js');

test('the text grows past the Stage size, up to 40px, while nothing new breaks', () => {
  const tp = require('../src/two-pager');
  assert.strictEqual(typeof tp.breaksIn, 'function');
  assert.match(main, /const STAGE_GROW_PX = 40;/);
  assert.match(main, /growPx: \$\{Math\.max\(maxPx, STAGE_GROW_PX\)\}/);
  assert.match(src, /growPx = maxPx, spreadEm = 0\.6/);
  assert.match(src, /if \(px >= maxPx && growPx > maxPx\) px = grow\(step, px, n\);/);
  assert.match(src, /breaksIn\(find\(step\), colWOf\(step\), probe\) <= base/);
});

test('the room left is shared out between the lines, keeping the same pages', () => {
  assert.match(src, /document\.documentElement\.style\.setProperty\('--tp-spread', String\(spread\)\);/);
  assert.match(src, /return ps\.length \* 10 \+ ps\[ps\.length - 1\]\.cols\.length;/);
  assert.match(src, /small, spread\n/);
  assert.match(desk, /html\[data-two-pager\] \.tp-page \.line-group \{ margin-bottom: calc\(var\(--stage-size\) \* var\(--tp-spread, 0\)\); \}/);
});

test('plain words and bold chords (Heavy keeps all bold); the strum box on one line', () => {
  assert.match(desk, /:not\(\[data-stage-format="heavy"\]\) \.chord-table \.lyric-row td \{ font-weight: 400 !important; \}/);
  assert.match(desk, /html\[data-two-pager\] \.inline-line \.ichord, [^{]*\{ font-weight: 800 !important; \}/);
  assert.ok(!/font-weight: 600 !important/.test(desk.slice(desk.indexOf('const TWO_PAGER_CSS'), desk.indexOf('function twoPagerDocument'))));
  assert.match(desk, /html\[data-two-pager\] \.strum-box, html\[data-two-pager\] \.strum-box \* \{ white-space: nowrap; \}/);
  assert.match(src, /querySelectorAll\('\.tp-col, \.tp-head'\)/);
});

test('hidden lines take no room; long parts break at the foot of a column', () => {
  assert.match(src, /const shown = \(el\) => el === marker \|\| el\.getClientRects\(\)\.length > 0;/);
  assert.match(src, /if \(!shown\(kids\[i\]\)\) \{ out\.push\(0\); continue; \}/);
  assert.match(src, /const LONG_PART = 0\.35;/);
  assert.match(src, /h > H \* LONG_PART && b\.matches\('\.song-section'\) \? splitAt\(b, colW, colRoom, probe\) : null/);
  assert.match(src, /if \(lo < 2 \|\| visible\(lines\.slice\(0, lo\)\) < 2\) return null;/);
});

test('the changelog says so', () => {
  assert.match(read('CHANGELOG.md'), /^## v5\.12\.0 · Stage PDFs on 1 or 2 pages fill the page/m);
  const [maj, min] = require('../package.json').version.split('.').map(Number);
  assert.ok(maj > 5 || (maj === 5 && min >= 12), 'at least 5.12.0');
});
